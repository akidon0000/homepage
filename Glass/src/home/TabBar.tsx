import { HugeiconsIcon } from '@hugeicons/react'
import { Airplane01Icon, Calendar01Icon, HammerIcon, UserIcon } from '@hugeicons/core-free-icons'
import { useEffect, useRef, useState, type RefObject } from 'react'

import { GlassLayer, GlassLens, type GlassOptics } from '@/components/liquid-glass'

import { watchViewport } from '../browser'
import { UI, type Lang } from '../content'
import { FILLED_TAB_ICON } from './TabIcons'
import { TABS, type Tab } from './tabs'

// タブバーのアイコン（iOS のタブバーと同じく、アイコンと言葉を並べる）
const TAB_ICON = { me: UserIcon, work: Calendar01Icon, make: HammerIcon, trip: Airplane01Icon }

/** タブバーの後ろの明るさ。写真などの明るさがまちまちの所は mixed */
type Tone = 'light' | 'mixed' | 'dark'
// iOS 26 のタブバーに寄せる: 面は一枚のすりガラス。縁は細い白い線だけで、外側にぼかしの輪は付けない。選ばれた所は、ぼかさず、わずかに沈める。
// 写真や暗い所の上では、白を少し濃くして、どの色の上でも読めるようにする
const ON_LIGHT = { bar: 'bg-white/45 shadow-[inset_0_0_16px_rgba(255,255,255,.6),inset_0_-1px_2px_rgba(0,0,0,.07)]', highlight: 'bg-[rgba(120,120,128,.16)] shadow-[inset_0_0_0_1px_rgba(255,255,255,.35)]' }
const ON_PHOTO = { bar: 'bg-white/60 shadow-[inset_0_0_16px_rgba(255,255,255,.6),inset_0_-1px_2px_rgba(0,0,0,.08)]', highlight: 'bg-[rgba(70,76,110,.24)] shadow-[inset_0_0_0_1px_rgba(255,255,255,.25)]' }
/** 後ろの明るさごとの、面と選ばれた所の見た目。tint はガラスの白さ */
const SKIN: Record<Tone, { bar: string; highlight: string; tint: number }> = {
  light: { ...ON_LIGHT, tint: 0.3 },
  mixed: { ...ON_PHOTO, tint: 0.5 },
  dark: { ...ON_PHOTO, tint: 1 },
}

/**
 * タブバーの後ろにあるものの明るさ。data-tone="dark" か "mixed" の印が付いた所と、バーの重なる面積で決める。
 * 暗い所が 4 割以上なら dark、暗い所と写真の所とで 3 割以上なら mixed、それ以外は light。
 */
function useToneBehind(ref: RefObject<HTMLElement | null>): Tone {
  const [tone, setTone] = useState<Tone>('light')
  useEffect(() => watchViewport(() => {
    const bar = ref.current?.getBoundingClientRect()
    if (!bar) return
    const area = bar.width * bar.height
    const sum = { dark: 0, mixed: 0 }
    document.querySelectorAll<HTMLElement>('[data-tone]').forEach((n) => {
      const r = n.getBoundingClientRect()
      const w = Math.min(r.right, bar.right) - Math.max(r.left, bar.left)
      const h = Math.min(r.bottom, bar.bottom) - Math.max(r.top, bar.top)
      if (w > 0 && h > 0) sum[n.dataset.tone === 'dark' ? 'dark' : 'mixed'] += w * h
    })
    setTone(sum.dark / area > 0.4 ? 'dark' : (sum.dark + sum.mixed) / area > 0.3 ? 'mixed' : 'light')
  }), [ref])
  return tone
}

/** タブバーのガラス。録画の iOS に合わせて、後ろの絵は縁で曲がり、面は白っぽく、細い明るい縁の線が回る */
const BAR_SHADOW = '0 10px 30px rgba(0, 0, 0, 0.13)'
const BAR_OPTICS: GlassOptics = {
  // radial: 縁から中心へ吸い付く。曲がりを大きくして、縁に入ったばかりの絵が折り返して（上下が反転して）映るようにする
  bendMode: 'radial',
  borderColor: '#ffffff',
  borderAlpha: 0.7,
  borderWidth: 1,
  outlineAlpha: 0,
  // 縁の帯は、ぼかさずくっきり曲げる。中央だけをぼかす（録画の iOS は、縁に入った文字がくっきり歪み、中央では柔らかく読める）
  frostMix: 0.9,
  frostEdge: 0,
  clearBlur: 1.2,
  clearBlurEdge: 0.3,
  saturation: 1,
  refraction: 1.6,
  // 縁から 8px は、縁の外の絵を縁で折り返して（上下反転して）見せる。その内側は、反転せずそのまま
  fold: 8,
  bendDepth: 0.6,
  bendCurve: 10,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
}

/**
 * 下のタブバー。iOS と同じく、アイコンの下に言葉を置く縦並びにする。
 * GlassTabs は項目の高さが固定なので、自前の並びに、ガラスのレンズ（GlassLens）だけを付ける。
 * レンズの決まり: 入れ物は relative isolate で data-glass-host、最初の子が GlassLens、項目は role="tab"、選ばれた項目の中に data-glass-highlight。
 */
export function TabBar({ tab, go, lang }: { tab: Tab; go: (t: Tab) => void; lang: Lang }) {
  const t = UI[lang]
  const ref = useRef<HTMLDivElement>(null)
  const skin = SKIN[useToneBehind(ref)]
  const move = (from: number, step: number) => {
    const next = TABS[(from + step + TABS.length) % TABS.length]
    go(next)
    requestAnimationFrame(() => document.getElementById(`tab-${next}`)?.focus())
  }
  return (
    <div className="relative w-full max-w-[400px]">
      {/* 面は本物のガラス（GlassLayer）。縁で後ろの絵が曲がる。描画できるまで、と WebGL2 が無いときは、CSS の面が代わりに出る */}
      <div ref={ref} data-glass-host="" className={`relative isolate rounded-full backdrop-blur-[6px] backdrop-brightness-[1.05] backdrop-saturate-[1.3] transition-[background-color] duration-300 ${skin.bar}`}>
        {/* ガラスの層は、入れ物の最初の子 */}
        <GlassLayer material="clear" tint={skin.tint} blur={6} swell={false} slack={{ y: 16 }} optics={import.meta.env.DEV ? { ...BAR_OPTICS, ...(window as unknown as { __BAR?: GlassOptics }).__BAR } : BAR_OPTICS} />
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ zIndex: -2, boxShadow: BAR_SHADOW }} />
        <div role="tablist" aria-label={t.pages} data-glass-host="" className="relative isolate flex w-full items-center rounded-full p-1">
          <GlassLens value={tab} />
          {TABS.map((v, i) => {
            const selected = v === tab
            const Filled = FILLED_TAB_ICON[v]
            return (
              <button
                key={v}
                id={`tab-${v}`}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => go(v)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') { e.preventDefault(); move(i, 1) }
                  if (e.key === 'ArrowLeft') { e.preventDefault(); move(i, -1) }
                }}
                className={`relative inline-flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-full py-1.5 text-[10px] leading-none font-semibold whitespace-nowrap transition-colors duration-200 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] sm:text-[11px] [&_svg]:size-[26px] [&_svg]:shrink-0 [[data-glass-moving]_&]:transition-none ${
                  selected ? 'text-neutral-900 [[data-glass-traveling]_&]:text-neutral-500' : 'text-neutral-800 hover:text-neutral-900'
                }`}
              >
                {selected && <span aria-hidden data-glass-highlight="" className={`absolute inset-0 rounded-full ${skin.highlight} [[data-glass-moving]_&]:opacity-0`} />}
                <span className="relative z-20 flex">{selected ? <Filled /> : <HugeiconsIcon icon={TAB_ICON[v]} />}</span>
                <span className="relative z-20">{t.tabs[v]}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
