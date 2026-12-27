// 下のタブバーの、選ばれたときの塗りつぶしのアイコン。
// 線のアイコン（Hugeicons）と同じ図形データから作るので、向き、大きさ、形は線のときと変わらない。
// 閉じた図形だけを塗りつぶし、細い線は太らせ、中の細かい線は塗りから抜く（iOS の「fill」の記号と同じ考え方）。
// 無料のアイコンのセットには、塗りつぶし版がないため。
import type { IconSvgElement } from '@hugeicons/react'
import { Airplane01Icon, Calendar01Icon, HammerIcon, UserIcon } from '@hugeicons/core-free-icons'
import { createElement, type JSX, type ReactNode } from 'react'

import type { Tab } from './tabs'

type Spec = {
  icon: IconSvgElement
  /** 塗りつぶす図形（番号） */
  fill: number[]
  /** 太らせる線（番号 → 線の太さ） */
  thick?: Record<number, number>
  /** 塗りから抜く図形（番号）。塗りの上にあると見えなくなる、中の線 */
  cut?: number[]
}

const SPEC: Record<Tab, Spec> = {
  me: { icon: UserIcon, fill: [0, 1] },
  work: { icon: Calendar01Icon, fill: [1], thick: { 0: 2.2 }, cut: [2, 3] },
  make: { icon: HammerIcon, fill: [0, 1] },
  trip: { icon: Airplane01Icon, fill: [0] },
}

function Filled({ id, spec }: { id: string; spec: Spec }) {
  const cut = new Set(spec.cut ?? [])
  const parts = (pick: (i: number) => boolean, over: (i: number) => Record<string, unknown>): ReactNode[] =>
    spec.icon.flatMap(([tag, { key: _key, ...attrs }], i) => (pick(i) ? [createElement(tag, { ...attrs, key: i, ...over(i) })] : []))

  const solid = parts((i) => !cut.has(i), (i) => ({
    fill: spec.fill.includes(i) ? 'currentColor' : 'none',
    ...(spec.thick?.[i] ? { strokeWidth: spec.thick[i] } : {}),
  }))

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden>
      {cut.size > 0 ? (
        <>
          <defs>
            <mask id={`cut-${id}`}>
              <rect width="24" height="24" fill="#fff" />
              {parts((i) => cut.has(i), () => ({ fill: 'none', stroke: '#000', strokeWidth: 1.8 }))}
            </mask>
          </defs>
          <g mask={`url(#cut-${id})`}>{solid}</g>
        </>
      ) : (
        solid
      )}
    </svg>
  )
}

export const FILLED_TAB_ICON: Record<Tab, () => JSX.Element> = {
  me: () => <Filled id="me" spec={SPEC.me} />,
  work: () => <Filled id="work" spec={SPEC.work} />,
  make: () => <Filled id="make" spec={SPEC.make} />,
  trip: () => <Filled id="trip" spec={SPEC.trip} />,
}
