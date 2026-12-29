import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { GlassSlideToConfirm } from '@/components/liquid-glass'
import { sweepPage, warmSweep } from '@/components/liquid-glass/glass-sweep'

import { prefersReducedMotion, xImage } from './browser'
import { GREETINGS, UI, type Lang } from './content'
import { GREETING_SHAPE } from './greetings'
import { whenShadersReady } from './shaders'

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
/** 1 つの言葉を見せる時間（ms）。index.css の hello-in と同じ長さにする */
const STEP = 8000
/** 文字の枠の高さ（em）。どの言語でも同じにする（いちばん高い図形に合わせる）。言語が替わっても、下の名前が動かない */
const WORD_HEIGHT = Math.max(...Object.values(GREETING_SHAPE).map((v) => v.h))

/**
 * はじめるスライダー。つまみは本物のガラス（GlassSlideToConfirm）で、右端に着くと onConfirm が呼ばれる（スライダーの要素を渡す）。タップでも、つまみが自分で右端へ滑る。
 * 読み上げ、キー、音声操作には、ふつうのボタンとして見せる（スライダーのままだと、指 1 本の読み上げの操作で始められないため）。
 */
function StartSlide({ label, ready, onConfirm }: { label: string; ready: boolean; onConfirm: (slider?: Element | null) => unknown }) {
  const box = useRef<HTMLDivElement>(null)
  const slider = () => box.current?.querySelector<HTMLElement>('[role="slider"]')
  const from = useRef<{ x: number; y: number } | null>(null)
  useEffect(() => {
    const el = slider()
    if (!el) return
    // 部品の側の Tab の止まりは外し、上のボタンに任せる
    el.setAttribute('tabindex', '-1')
    // 波の部品も、あいさつの間に裏で用意しておく。つまみが着いてから作ると、波が出る前に固まる
    return warmSweep(el, 'left')
  }, [ready])
  // Enter を押し続けると、つまみが右端まで滑る部品なので、離したことを伝えないでおく
  const glide = () => slider()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
  return (
    <div data-theme="dark" className="relative">
      <button id="hello-start" type="button" onClick={ready ? glide : () => onConfirm()} className="peer pointer-events-none absolute inset-0 rounded-full text-transparent outline-none">{label}</button>
      <div
        ref={box}
        aria-hidden
        className="rounded-full bg-white/10 [&_[data-glass-slide=label]]:text-white ring-1 ring-white/20 peer-focus-visible:ring-4 peer-focus-visible:ring-white"
        onPointerDown={(e) => { from.current = { x: e.clientX, y: e.clientY } }}
        onClick={(e) => {
          const p = from.current
          from.current = null
          if (!p || Math.hypot(e.clientX - p.x, e.clientY - p.y) <= 6) glide()
        }}
      >
        {ready && <GlassSlideToConfirm size="lg" shimmer={false} fill={false} onConfirm={() => onConfirm(slider())}>{label}</GlassSlideToConfirm>}
      </div>
    </div>
  )
}

/**
 * 最初の「こんにちは」。いろいろな言葉のあいさつが順に浮かんでは消え、
 * ガラスのつまみを右へ滑らせると、左から色の波が来て、ホームが横から流れ込む。
 */
export function Hello({ lang, onDone }: { lang: Lang; onDone: () => void }) {
  const [i, setI] = useState(() => GREETINGS.findIndex((g) => g.lang === lang))
  const [still] = useState(prefersReducedMotion)

  // あいさつを順に切り替え、ひと回りしたら最初に戻って、ずっと巡る。
  // 動きを減らす設定のときは、最初の言葉のまま動かさない。
  useEffect(() => {
    if (still) return
    const id = window.setInterval(() => setI((n) => (n + 1) % GREETINGS.length), STEP)
    return () => window.clearInterval(id)
  }, [still])

  // つまみは、ガラスのシェーダーができてから出す（先に出すと、できるまで画面が固まる）。
  // 早くできても、文字のあとに出る順番は変えない。遅れても、できしだい出す
  const [born] = useState(() => performance.now())
  const [delay, setDelay] = useState<number | null>(null)
  useEffect(() => whenShadersReady(() => setDelay(Math.max(0, 900 - (performance.now() - born)))), [born])

  /** 着いたら、すぐ波を出す。keep（押したものを波の手前に残す）は渡さない。残すと、白い波の上に黒い枠が四角く浮く */
  const sweep = (slider: Element) => {
    const { top, height } = slider.getBoundingClientRect()
    return sweepPage({
      from: 'left',
      at: { x: 0, y: top + height / 2 },
      colors: WAVE,
      // 波の前にページが引き寄せられる動きは使わない（左端の暗い所の小さな動きで、止まって見えるだけだった）。
      // above を画面の下端にすると、引き寄せる範囲がなくなり、そのための写しも撮らない。gather は 0 にすると割り算が 0÷0 になりうるので 1
      above: window.innerHeight,
      tune: { gather: 1, hold: 0, strike: 0, snap: 0 },
      work: Promise.resolve(),
      change: () => flushSync(onDone),
    })
  }
  const enter = async (slider?: Element | null) => {
    if (slider && sweep(slider)) return
    // 波が出せないとき（動きを減らす設定、WebGL がない）: チェックを少し見せてから切り替える
    await new Promise((done) => window.setTimeout(done, 480))
    onDone()
  }

  const [backdrop] = useState(() => xImage(BACKDROPS[Math.floor(Math.random() * BACKDROPS.length)], '360x360'))
  const shape = GREETING_SHAPE[GREETINGS[i].lang]
  return (
    <main className="fixed inset-0 overflow-hidden bg-black text-white">
      {/* 背景は、旅の写真を大きくぼかしたもの。ゆっくり拡大して、止まった絵に見えないようにする。上から暗くして、文字の色を読みやすくする */}
      <div aria-hidden className="absolute inset-0">
        <img src={backdrop} alt="" className="hello-backdrop absolute top-3/8 left-3/8 size-1/4 object-cover" />
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/45" />
      </div>

      <div className="relative flex h-full flex-col items-center justify-center px-6">
        <h1 className="sr-only">{UI[lang].title}</h1>
        {/* 文字は輪郭の図形（SVG）にしてある。フォントも画像も読み込まないので、どのブラウザでも同じ書体で見える */}
        {/* 色の流れは、言語が替わっても止まらないよう、言語ごとに 1 つずつ、つねに置いておく（文字の側に置くと、替わるたびに 0 から始まって遅れて見える） */}
        <svg width="0" height="0" className="absolute" aria-hidden>
          <defs>
            {GREETINGS.map((g) => (
              <linearGradient key={g.lang} id={`hello-ink-${g.lang}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={GREETING_SHAPE[g.lang].vw} y2="0" spreadMethod="repeat">
                {INK.map((c, k) => <stop key={k} offset={k / (INK.length - 1)} stopColor={c} />)}
                {!still && <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to={`${GREETING_SHAPE[g.lang].vw} 0`} dur="4s" repeatCount="indefinite" />}
              </linearGradient>
            ))}
          </defs>
        </svg>
        <div className="grid place-items-center text-[clamp(56px,14vw,168px)]" style={{ height: `${WORD_HEIGHT}em` }}>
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
        <p className="rise mt-8 text-center text-[15px] text-white/70" style={{ '--d': '400ms' }}>
          Dan Akiyama · Akidon・Akihiro Matsuyama
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-[max(40px,env(safe-area-inset-bottom))] flex justify-center px-6">
        <div className={`w-full max-w-sm ${delay === null ? 'opacity-0' : 'rise'}`} style={{ '--d': `${delay ?? 0}ms` }}>
          <StartSlide label={UI[lang].start} ready={delay !== null} onConfirm={enter} />
        </div>
      </div>
    </main>
  )
}
