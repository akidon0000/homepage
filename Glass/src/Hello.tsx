import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { GlassSlideToConfirm } from '@/components/liquid-glass'
import { pullPage, SWEEP, sweepFrom, sweepPage } from '@/components/liquid-glass/glass-sweep'

import { GREETINGS } from './content'

// 横から押し寄せる波の色（奥から手前へ: 濃い、鮮やか、明るい、淡い）
const WAVE = ['#0b3d91', '#2f7cf6', '#8ec5ff', '#e8f3ff'] as const
const STEP = 1500

/**
 * 最初の「こんにちは」。いろいろな言葉のあいさつが順に浮かんでは消え、
 * ガラスのつまみを右へ滑らせると、左から色の波が来て、ホームが横から流れ込む。
 */
export function Hello({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0)
  const [looped, setLooped] = useState(false)
  const slide = useRef<HTMLDivElement>(null)

  // あいさつを順に出す。ひと回りしたら、最後に日本語で止まる。
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still) { setLooped(true); return }
    const id = window.setInterval(() => {
      setI((n) => {
        if (n + 1 >= GREETINGS.length) { window.clearInterval(id); setLooped(true); return 0 }
        return n + 1
      })
    }, STEP)
    return () => window.clearInterval(id)
  }, [])

  // つまみを引くあいだ、ページが少しずつ寄ってくる（キットの pullPage）
  useEffect(() => {
    const pill = slide.current?.querySelector('[role="slider"]')
    if (pill) return pullPage(pill, 'left')
  }, [])

  const enter = async () => {
    const pill = slide.current?.querySelector('[role="slider"]')
    const work = new Promise((done) => window.setTimeout(done, SWEEP.gather))
    if (pill && sweepPage({ ...sweepFrom(pill, 'left'), under: null, colors: WAVE, work, change: () => flushSync(onDone) })) return work
    // 波が出せないとき（動きを減らす設定、WebGL がない）: チェックを少し見せてから切り替える
    await new Promise((done) => window.setTimeout(done, 480))
    onDone()
  }

  const g = GREETINGS[i]
  return (
    <main className="fixed inset-0 overflow-hidden bg-black text-white">
      {/* 背景の光。ガラスのつまみが曲げるものにもなる */}
      <div aria-hidden className="aurora absolute inset-0">
        <span style={{ left: '-10%', top: '-20%', width: '60vw', height: '60vw', background: 'radial-gradient(circle, rgba(47,124,246,.55), transparent 62%)', ['--dx' as string]: '12vw', ['--dy' as string]: '8vh' }} />
        <span style={{ right: '-15%', top: '10%', width: '55vw', height: '55vw', background: 'radial-gradient(circle, rgba(191,90,242,.45), transparent 62%)', ['--dx' as string]: '-10vw', ['--dy' as string]: '6vh' }} />
        <span style={{ left: '20%', bottom: '-30%', width: '70vw', height: '70vw', background: 'radial-gradient(circle, rgba(255,159,10,.32), transparent 62%)', ['--dx' as string]: '6vw', ['--dy' as string]: '-10vh' }} />
      </div>

      <button type="button" onClick={onDone} className="absolute top-5 right-5 z-10 rounded-full px-4 py-2 text-sm text-white/60 hover:text-white focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none">
        スキップ
      </button>

      <div className="relative flex h-full flex-col items-center justify-center px-6">
        <h1 className="sr-only">Dan Akiyama（Akihiro Matsuyama、あきどん）のページ</h1>
        <p
          key={looped ? 'hold' : i}
          lang={looped ? 'ja' : g.lang}
          aria-hidden
          className={`hello-word text-center font-semibold tracking-tight text-[clamp(56px,14vw,168px)] leading-none ${looped ? 'hold' : ''}`}
        >
          {looped ? 'こんにちは' : g.text}
        </p>
        <p className="rise mt-8 text-center text-[15px] text-white/70" style={{ ['--d' as string]: '400ms' }}>
          Dan Akiyama · Akihiro Matsuyama
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-[max(40px,env(safe-area-inset-bottom))] flex justify-center px-6">
        <div ref={slide} data-sweep-keep="" className="rise w-full max-w-sm" style={{ ['--d' as string]: '900ms' }}>
          <GlassSlideToConfirm size="lg" fill={false} successLabel="ようこそ" pendingLabel="ようこそ" onConfirm={enter}>
            スライドしてはじめる
          </GlassSlideToConfirm>
        </div>
      </div>
    </main>
  )
}
