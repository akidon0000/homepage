import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { useCallback, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'

import { GlassButton } from '@/components/liquid-glass'

import { prefersReducedMotion } from '../browser'

/**
 * 節の中身を載せる面。「わたし」だけは、最初に見える 1 枚なので本物のガラス（GlassCard）にし、角はこれと同じにする。ほかの節はこの面にそろえる。
 * 角は同心円にする: 外の角 36px − 余白 16px（p-4）＝ 中の角 20px（INNER）
 */
export const SURFACE = 'rounded-[36px] bg-white/70 shadow-[inset_0_0_0_1px_rgba(255,255,255,.7),0_10px_30px_rgba(0,0,0,.05)] backdrop-blur-md backdrop-saturate-150'
export const INNER = 'rounded-[20px]'

/** 節の見出し。下のタブと同じ名前にする */
export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-[22px] font-semibold tracking-tight">{children}</h2>
}

/** 白い面の中の小見出し */
export function PanelTitle({ children }: { children: ReactNode }) {
  return <h3 className="text-[17px] font-semibold tracking-tight">{children}</h3>
}

/** 文の中のリンク。新しいタブで開く。題名のように、画面の言語と違うかもしれない文字には lang も渡す */
export function TextLink({ className = '', ...rest }: ComponentProps<'a'>) {
  return <a target="_blank" rel="noreferrer" className={`text-link underline-offset-2 hover:underline ${className}`} {...rest} />
}

/** 横に送る列の見た目。列の幅と行の数は、使う側で足す。動きは useRail */
export const RAIL = 'grid snap-x snap-mandatory grid-flow-col overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'

/** 横に送る列（RAIL）の動き。1 画面ぶんずつの送りと、いま何枚目の画面かを返す */
export function useRail<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [at, setAt] = useState({ page: 0, pages: 1 })
  const read = useCallback(() => {
    const r = ref.current
    if (!r || !r.clientWidth) return
    const pages = Math.max(1, Math.ceil(r.scrollWidth / r.clientWidth - 0.02))
    const atEnd = r.scrollLeft + r.clientWidth >= r.scrollWidth - 2
    const page = atEnd ? pages - 1 : Math.min(pages - 1, Math.round(r.scrollLeft / r.clientWidth))
    setAt((was) => (was.page === page && was.pages === pages ? was : { page, pages }))
  }, [])
  useEffect(() => {
    if (!ref.current) return
    const seen = new ResizeObserver(read)
    seen.observe(ref.current)
    return () => seen.disconnect()
  }, [read])
  const go = (d: -1 | 1) => {
    const r = ref.current
    r?.scrollBy({ left: d * r.clientWidth, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }
  return { ref, read, go, canGo: (d: -1 | 1) => (d < 0 ? at.page > 0 : at.page < at.pages - 1), ...at }
}

/** 前と次へ動かす、左右の丸い矢印。ガラスのボタンで、後ろの写真が縁で曲がる。動けない側は消える。labels は [前, 次] の読み上げの名前。className は置き場所と大きさ */
export function SideArrows({ labels, canGo, go, className, sides = ['left-2', 'right-2'] }: {
  labels: readonly [string, string]
  canGo: (d: -1 | 1) => boolean
  go: (d: -1 | 1) => void
  className: string
  sides?: [string, string]
}) {
  return ([-1, 1] as const).map((d, n) => (
    <span key={d} className={`absolute -translate-y-1/2 transition-opacity ${canGo(d) ? '' : 'pointer-events-none opacity-0'} ${className} ${sides[n]}`}>
      <GlassButton aria-label={labels[n]} disabled={!canGo(d)} onClick={() => go(d)} tint={0.72} className="!size-full !px-0">
        <HugeiconsIcon icon={d < 0 ? ArrowLeft01Icon : ArrowRight01Icon} />
      </GlassButton>
    </span>
  ))
}
