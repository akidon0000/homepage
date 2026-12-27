import { useRef, useState, type PointerEvent } from 'react'

import { GlassBadge } from '@/components/liquid-glass'
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'

import { TIMELINE, UI, type Lang, type Year } from '../content'
import { PanelTitle, SideArrows } from './parts'

const LAST = TIMELINE.length - 1

/** 横へ払う操作。左へ払うと 1、右へ払うと -1 を渡す。縦のスクロールは邪魔しない（使う側に touch-pan-y を付ける） */
function useSwipe(onSwipe: (d: -1 | 1) => void) {
  const from = useRef<{ x: number; y: number } | null>(null)
  return {
    onPointerDown: (e: PointerEvent) => { from.current = { x: e.clientX, y: e.clientY } },
    onPointerUp: (e: PointerEvent) => {
      if (!from.current) return
      const dx = e.clientX - from.current.x
      const dy = e.clientY - from.current.y
      from.current = null
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.5) onSwipe(dx < 0 ? 1 : -1)
    },
    onPointerCancel: () => { from.current = null },
  }
}

/** 1 年分のカード。写真がない年は、年を大きく出す */
function YearCard({ year, label, lang }: { year: Year; label: string; lang: Lang }) {
  return (
    <>
      {year.photo
        ? <img src={year.photo} alt={year.title[lang]} draggable={false} data-tone="mixed" className="h-44 w-full object-cover sm:h-72" />
        : <div data-tone="dark" className="flex h-44 items-end bg-[#111] p-6 sm:h-72"><span className={`leading-none font-semibold tracking-tight text-white ${label.length > 6 ? 'text-[36px] sm:text-[56px]' : 'text-[56px] sm:text-[96px]'}`}>{label}</span></div>}
      <div className={`overflow-hidden p-5 sm:p-7 ${lang === 'ja' ? 'h-[232px]' : 'h-[318px] sm:h-[260px]'}`}>
        <p className="text-[14px] font-semibold text-[#0a6cff] tabular-nums">{label}</p>
        <h3 className="mt-1 text-[24px] leading-tight font-semibold tracking-tight sm:text-[30px]">{year.title[lang]}</h3>
        <p className="mt-2 text-[16px] leading-relaxed text-neutral-700">{year.text[lang]}</p>
        {year.role && <span className="mt-4 inline-block rounded-full bg-neutral-900 px-3 py-1 text-[13px] font-medium text-white">{year.role[lang]}</span>}
        {year.press && (
          <p className="mt-3 text-[13px] text-neutral-600">
            {UI[lang].kinds.press}：
            {year.press.map((x, k) => (
              <span key={x.href}>{k > 0 && ' ・ '}<a href={x.href} target="_blank" rel="noreferrer" className="text-[#0a6cff] underline-offset-2 hover:underline">{x.label}</a></span>
            ))}
          </p>
        )}
      </div>
    </>
  )
}

/** 活動の年表。スライダー、左右の矢印、スワイプで年を動かす */
export function Timeline({ lang }: { lang: Lang }) {
  const t = UI[lang]
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const year = TIMELINE[i]
  const label = (lang === 'en' && year.yearEn) || year.year
  const go = (n: number) => {
    const to = Math.min(LAST, Math.max(0, n))
    if (to === i) return
    setDir(to > i ? 1 : -1)
    setI(to)
  }
  const swipe = useSwipe((d) => go(i + d))
  return (
    <div className="relative">
      <section className="space-y-4 rounded-[28px] bg-white/75 p-5 backdrop-blur sm:p-6">
        <PanelTitle>{t.timeline}</PanelTitle>
        {/* スライダーの上に、その年の中身が出る。高さは固定で、年を変えても動かない */}
        <div className="relative touch-pan-y select-none" {...swipe}>
          <div key={i} className={`overflow-hidden rounded-[22px] bg-white/70 ${dir > 0 ? 'swap-next' : 'swap-prev'}`}>
            <YearCard year={year} label={label} lang={lang} />
          </div>
          <SideArrows
            labels={t.yearArrows}
            canGo={(d) => i + d >= 0 && i + d <= LAST}
            go={(d) => go(i + d)}
            className="top-44 grid size-8 bg-white/80 text-neutral-900 shadow-[0_4px_14px_rgba(0,0,0,.18),inset_0_0_0_1px_rgba(255,255,255,.8)] backdrop-blur-md duration-200 ease-out hover:bg-white active:scale-90 sm:top-72"
          />
        </div>
        <div className="flex items-start gap-3">
          <span className="mt-[34px] shrink-0 text-[12px] text-neutral-500" aria-hidden>{t.past}</span>
          <div className="min-w-0 flex-1 [&>*]:max-w-none">
            <RangeSlider theme="light" label={label} showValue={false} min={0} max={LAST} step={1} value={i} onChange={go} size="sm" restFrost={0} color="#6b6b70" />
            {/* 目盛りの点。ガラスの玉の中心は、両端で 16.5px 内側に止まり、その間を等間隔に動く（RangeSlider の LOCAL PATCH）。点も同じ範囲に等間隔で置く */}
            <div className="relative -mt-1 h-3" aria-hidden>
              {TIMELINE.map((x, k) => (
                <span key={x.year} className="absolute top-0 size-[5px] -translate-x-1/2 rounded-full bg-neutral-900/45" style={{ left: `calc(16.5px + ${k / LAST} * (100% - 33px))` }} />
              ))}
            </div>
          </div>
          <span className="mt-[34px] shrink-0 text-right text-[12px] text-neutral-500" aria-hidden>{t.now}</span>
        </div>
      </section>
      {year.next && <GlassBadge className="absolute -top-2.5 -right-1 bg-[#0a6cff] text-white">Next</GlassBadge>}
    </div>
  )
}
