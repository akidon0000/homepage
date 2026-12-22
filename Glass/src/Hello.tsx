import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { sweepFrom, sweepPage } from '@/components/liquid-glass/glass-sweep'

import { GREETINGS } from './content'
import { GREETING_SHAPE } from './greetings'

// 横から押し寄せる波の色（奥から手前へ: 濃い、鮮やか、明るい、淡い）
const WAVE = ['#0b3d91', '#2f7cf6', '#8ec5ff', '#e8f3ff'] as const
// 文字の色（落ち着いた色）。最初と最後は同じ色にして、一周でつなぐ
const INK = ['#f2a98b', '#ec9bb4', '#c4a4ee', '#94b3f2', '#8fd0d6', '#f2a98b'] as const
// 背景の写真（自分の投稿。旅の写真と同じ置き場）。開くたびに 1 枚を選ぶ。ぼかすので、人の顔や看板が大きく写るものは入れない
const BACKDROPS = [
  'HXn-Of9bgAAFDJI', 'HSMHdTibkAAcdgq', 'HRg_-p3WQAAlsS4', 'HBsOaqRaUAAShQT', 'G_GALi0XAAAaEeC',
  'HXn-Of8a8AA65fR', 'HRiobDKakAANE-Q', 'HRhDGCiWgAEBTda', 'HRZBuglacAAXL6o', 'HRToUmzXsAMgxEI',
  'G6m_UgSbEAAidqH', 'G6m_UgUawAIoWxG', 'G6m_UgYakAAReJX', 'Gx65sWeakAAGkPp', 'HBsOaqXbAAA9tEq',
  'GHvoqzJaUAArzz1', 'GHvoqzGaUAAJ3St', 'F7VEsfKaYAAcPlH', 'F2S4ieNbEAEt58h', 'F3uMSMbaYAASCMM',
]
const STEP = 8000

/** 角を丸めた長方形のスライダー。つまみを右端まで滑らせると onConfirm が呼ばれる。 */
function RoundSlide({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  const track = useRef<HTMLDivElement>(null)
  const thumb = useRef<HTMLSpanElement>(null)
  const text = useRef<HTMLSpanElement>(null)
  const drag = useRef<{ x: number; at: number; moved: boolean } | null>(null)
  const done = useRef(false)
  const POS = useRef(0)

  const travel = () => (track.current?.clientWidth ?? 0) - 48 - 8
  const move = (p: number) => {
    const t = track.current
    if (!t || !thumb.current || !text.current) return
    POS.current = p
    thumb.current.style.transform = `translateX(${p * travel()}px)`
    text.current.style.opacity = String(Math.max(0, 1 - p * 1.6))
    t.setAttribute('aria-valuenow', String(Math.round(p * 100)))
  }
  const finish = () => {
    done.current = true
    thumb.current!.style.transition = 'transform .25s var(--ease-out)'
    move(1)
    onConfirm()
  }
  // タップやキーでは、つまみがゆっくり動き出し、だんだん速くなって右端へ行く
  const glide = () => {
    if (done.current) return
    done.current = true
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const from = POS.current
    const ms = still ? 0 : 650 * (1 - from)
    const t0 = performance.now()
    const tick = (now: number) => {
      const k = ms ? Math.min(1, (now - t0) / ms) : 1
      move(from + (1 - from) * k ** 2.6)
      if (k < 1) requestAnimationFrame(tick)
      else onConfirm()
    }
    thumb.current!.style.transition = ''
    requestAnimationFrame(tick)
  }
  const release = () => {
    if (!drag.current) return
    const { moved } = drag.current
    drag.current = null
    if (!moved) return glide()
    if (POS.current >= 0.9) return finish()
    thumb.current!.style.transition = 'transform .35s var(--ease-out)'
    text.current!.style.transition = 'opacity .35s var(--ease-out)'
    move(0)
  }

  return (
    <div
      ref={track}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      className="relative h-14 w-full cursor-grab touch-pan-y overflow-hidden rounded-full bg-white/10 ring-1 ring-white/20 select-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none"
      onPointerDown={(e) => {
        if (done.current) return
        e.currentTarget.setPointerCapture(e.pointerId)
        thumb.current!.style.transition = ''
        text.current!.style.transition = ''
        drag.current = { x: e.clientX, at: POS.current, moved: false }
      }}
      onPointerMove={(e) => {
        if (!drag.current || done.current) return
        if (Math.abs(e.clientX - drag.current.x) > 6) drag.current.moved = true
        move(Math.min(1, Math.max(0, drag.current.at + (e.clientX - drag.current.x) / travel())))
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={(e) => {
        if (done.current) return
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); glide() }
      }}
    >
      <span ref={text} className="absolute inset-0 flex items-center justify-center pl-12 text-[15px] font-medium text-white/80">
        {label}
      </span>
      <span ref={thumb} className="absolute top-1 left-1 grid size-12 place-items-center rounded-full bg-white text-neutral-900 shadow-[0_1px_2px_rgb(0_0_0/0.2),0_4px_12px_rgb(0_0_0/0.25)]">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M9 5l7 7-7 7" />
        </svg>
      </span>
    </div>
  )
}

/**
 * 最初の「こんにちは」。いろいろな言葉のあいさつが順に浮かんでは消え、
 * ガラスのつまみを右へ滑らせると、左から色の波が来て、ホームが横から流れ込む。
 */
export function Hello({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0)
  const slide = useRef<HTMLDivElement>(null)

  // あいさつを 5 秒ごとに切り替え、ひと回りしたら最初に戻って、ずっと巡る。
  // 動きを減らす設定のときは、日本語のまま動かさない。
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setI((n) => (n + 1) % GREETINGS.length), STEP)
    return () => window.clearInterval(id)
  }, [])

  const enter = async () => {
    const pill = slide.current?.querySelector('[role="slider"]')
    // 待たせない。つまみを引く動き（ページが傾く）は使っていないので、波の前に待つ時間は要らない
    const work = Promise.resolve()
    // keep を外す: 枠の中身を残すと、白い波の上に黒い枠が四角く浮く
    if (pill && sweepPage({ ...sweepFrom(pill, 'left'), keep: undefined, under: null, colors: WAVE, tune: { gather: 250, snap: 450 }, work, change: () => flushSync(onDone) })) return work
    // 波が出せないとき（動きを減らす設定、WebGL がない）: チェックを少し見せてから切り替える
    await new Promise((done) => window.setTimeout(done, 480))
    onDone()
  }

  const [backdrop] = useState(() => `https://pbs.twimg.com/media/${BACKDROPS[Math.floor(Math.random() * BACKDROPS.length)]}?format=jpg&name=small`)
  const shape = GREETING_SHAPE[GREETINGS[i].lang]
  return (
    <main className="fixed inset-0 overflow-hidden bg-black text-white">
      {/* 背景は、旅の写真を大きくぼかしたもの。ゆっくり拡大して、止まった絵に見えないようにする。上から暗くして、文字の色を読みやすくする */}
      <div aria-hidden className="absolute inset-0">
        <img src={backdrop} alt="" className="hello-backdrop absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/45" />
      </div>

      <div className="relative flex h-full flex-col items-center justify-center px-6">
        <h1 className="sr-only">Dan Akiyama（Akihiro Matsuyama、あきどん）のページ</h1>
        {/* 文字は輪郭の図形（SVG）にしてある。フォントも画像も読み込まないので、どのブラウザでも同じ書体で見える */}
        {/* 枠の高さは、どの言語でも同じ（いちばん高い図形に合わせる）。言語が替わっても、下の名前が動かない */}
        {/* 色の流れは、言語が替わっても止まらないよう、言語ごとに 1 つずつ、つねに置いておく（文字の側に置くと、替わるたびに 0 から始まって遅れて見える） */}
        <svg width="0" height="0" className="absolute" aria-hidden>
          <defs>
            {GREETINGS.map((g) => (
              <linearGradient key={g.lang} id={`hello-ink-${g.lang}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={GREETING_SHAPE[g.lang].vw} y2="0" spreadMethod="repeat">
                {INK.map((c, k) => <stop key={k} offset={k / (INK.length - 1)} stopColor={c} />)}
                <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to={`${GREETING_SHAPE[g.lang].vw} 0`} dur="4s" repeatCount="indefinite" />
              </linearGradient>
            ))}
          </defs>
        </svg>
        <div className="grid place-items-center text-[clamp(56px,14vw,168px)]" style={{ height: `${Math.max(...Object.values(GREETING_SHAPE).map((v) => v.h))}em` }}>
          <svg
            key={i}
            viewBox={shape.box}
            role="presentation"
            aria-hidden
            className="hello-word max-w-full"
            style={{ width: `${shape.w}em`, height: `${shape.h}em` }}
          >
            <path d={shape.d} fill={`url(#hello-ink-${GREETINGS[i].lang})`} />
          </svg>
        </div>
        <p className="rise mt-8 text-center text-[15px] text-white/70" style={{ ['--d' as string]: '400ms' }}>
          Dan Akiyama · Akidon・Akihiro Matsuyama
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-[max(40px,env(safe-area-inset-bottom))] flex justify-center px-6">
        <div ref={slide} className="rise w-full max-w-sm" style={{ ['--d' as string]: '900ms' }}>
          <RoundSlide label="スライドしてはじめる" onConfirm={enter} />
        </div>
      </div>
    </main>
  )
}
