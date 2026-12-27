import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons'
import type { ReactNode } from 'react'

/** 節の見出し。下のタブと同じ名前にする */
export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-[22px] font-semibold tracking-tight">{children}</h2>
}

/** 白い面の中の小見出し */
export function PanelTitle({ children }: { children: ReactNode }) {
  return <h3 className="text-[17px] font-semibold tracking-tight">{children}</h3>
}

/** 前と次へ動かす、左右の丸い矢印。動けない側は消える。labels は [前, 次] の読み上げの名前 */
export function SideArrows({ labels, canGo, go, className, sides = ['left-2', 'right-2'], iconSize = 18 }: {
  labels: readonly [string, string]
  canGo: (d: -1 | 1) => boolean
  go: (d: -1 | 1) => void
  className: string
  sides?: [string, string]
  iconSize?: number
}) {
  return ([-1, 1] as const).map((d, n) => (
    <button
      key={d}
      type="button"
      aria-label={labels[n]}
      disabled={!canGo(d)}
      onClick={() => go(d)}
      className={`absolute -translate-y-1/2 place-items-center rounded-full transition disabled:pointer-events-none disabled:opacity-0 ${className} ${sides[n]}`}
    >
      <HugeiconsIcon icon={d < 0 ? ArrowLeft01Icon : ArrowRight01Icon} size={iconSize} />
    </button>
  ))
}
