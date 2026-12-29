import { useEffect, useRef, useState, type RefObject } from 'react'

import { GlassLayer, GlassLens, type GlassOptics } from '@/components/liquid-glass'

import { watchViewport } from '../browser'
import { UI, type Lang } from '../content'
import { TabIcon } from './TabIcons'
import { TABS, type Tab } from './tabs'

/** ガラスの後ろの絵をぼかす強さ（px）。16 以上にすると、面に細い横すじが出る */
const BAR_BLUR = 12

/**
 * タブバーのガラス。面は一様に強くぼかし、後ろの形は消して色だけを残す。曲がりは縁だけにわずかに残す（文字や写真の形が縁に映り込むと、うるさくなる）。
 * color はガラスの色、rim は縁の細い光の線の濃さ。
 */
const glass = (color: string, rim: number): GlassOptics => ({
  tintColor: color,
  borderColor: '#ffffff',
  borderAlpha: rim,
  borderWidth: 1,
  outlineAlpha: 0,
  bendMode: 'edge',
  refraction: 0.5,
  dispersion: 0,
  magnify: 0,
  frostMix: 1,
  frostEdge: 1,
  saturation: 1.7,
  light: 0,
  cursorLight: false,
  shadow: 0,
})

// 明るい所と写真の上は白いガラスに黒い文字、暗い所の上は黒いガラスに白い文字。sheen は、面の上から下への薄い光沢。
// highlight は選ばれた所で、面より一段だけ沈む（黒いガラスでは浮く）カプセル。色味は内側の影で重ねる。レンズは着くときに、背景色だけを透明度を無視して塗る（影は見ない）ので、背景色は、できあがりに近い色にする
const WHITE_GLASS = {
  ink: 'text-neutral-900',
  sheen: 'bg-[linear-gradient(to_bottom,rgba(255,255,255,.38),rgba(255,255,255,.06)_55%,rgba(255,255,255,.14))]',
  highlight: 'bg-[rgba(222,222,226,.2)] shadow-[inset_0_0_0_999px_rgba(20,20,30,.09)]',
  optics: glass('#ffffff', 0.85),
}
const BLACK_GLASS = {
  ink: 'text-white',
  sheen: 'bg-[linear-gradient(to_bottom,rgba(255,255,255,.12),rgba(255,255,255,0)_60%)]',
  highlight: 'bg-[rgba(92,92,96,.2)] shadow-[inset_0_0_0_999px_rgba(255,255,255,.17)]',
  optics: glass('#161616', 0.32),
}

/** タブバーの後ろの明るさ。写真などの明るさがまちまちの所は mixed */
type Tone = 'light' | 'mixed' | 'dark'
/** 後ろの明るさごとの見た目。bar は描画できるまでの面、tint はガラスの濃さ（文字が 4.5:1 以上で読める濃さ） */
const SKIN: Record<Tone, typeof WHITE_GLASS & { bar: string; tint: number }> = {
  light: { ...WHITE_GLASS, bar: 'bg-white/50', tint: 0.42 },
  mixed: { ...WHITE_GLASS, bar: 'bg-white/55', tint: 0.52 },
  dark: { ...BLACK_GLASS, bar: 'bg-[#161616]/60', tint: 0.62 },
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

/**
 * 下のタブバー。iOS と同じく、アイコンの下に言葉を置く縦並びにする。
 * GlassTabs は項目の高さが固定なので、自前の並びに、ガラスのレンズ（GlassLens）だけを付ける。
 * レンズの決まり: 入れ物は relative isolate で data-glass-host、最初の子が GlassLens、項目は role="tab"、選ばれた項目の中に data-glass-highlight。
 * 中身はページの中の目次なので、読み上げには aria-current の付いたボタンとして見せる。リンク（a）にはしない。iPhone の Safari が、長押しとドラッグをリンクのプレビューに取り、レンズが動かなくなる。レンズが探す role="tab" は、読み上げから隠した見た目の側（aria-hidden）にだけ付ける。
 */
export function TabBar({ tab, go, lang }: { tab: Tab; go: (t: Tab) => void; lang: Lang }) {
  const t = UI[lang]
  const ref = useRef<HTMLDivElement>(null)
  const skin = SKIN[useToneBehind(ref)]
  return (
    // 面は本物のガラス（GlassLayer。入れ物の最初の子に置く）。描画できるまで、と WebGL2 が無いときは、この入れ物の CSS の面が代わりに出る
    <div ref={ref} data-glass-host="" className={`relative isolate w-full max-w-[400px] rounded-full backdrop-blur-[12px] backdrop-saturate-[1.7] transition-[background-color] duration-300 ${skin.bar}`}>
      <GlassLayer material="clear" tint={skin.tint} blur={BAR_BLUR} swell={false} slack={{ y: 16 }} optics={skin.optics} />
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-2 rounded-[inherit] shadow-[0_8px_28px_rgba(0,0,0,.16),0_1px_3px_rgba(0,0,0,.08)]" />
      <span aria-hidden className={`pointer-events-none absolute inset-0 rounded-[inherit] ${skin.sheen}`} />
      <div data-glass-host="" className="relative isolate flex w-full items-center rounded-full p-1.5">
        <GlassLens value={tab} />
        {TABS.map((v) => {
          const selected = v === tab
          return (
            <button
              key={v}
              type="button"
              aria-label={t.tabs[v]}
              aria-current={selected ? 'location' : undefined}
              onClick={() => go(v)}
              className="flex min-w-0 flex-1 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <span
                aria-hidden
                role="tab"
                className={`relative inline-flex w-full flex-col items-center justify-center gap-1 rounded-full py-1.5 text-[11px] leading-none font-medium whitespace-nowrap transition-colors duration-300 select-none [&_svg]:size-[26px] [&_svg]:shrink-0 [[data-glass-moving]_&]:transition-none ${skin.ink}`}
              >
                {selected && <span data-glass-highlight="" className={`absolute inset-0 rounded-full ${skin.highlight} [[data-glass-moving]_&]:opacity-0`} />}
                {/* 線と塗りつぶしは、両方を常に置いて見せる方を切り替える。差し替えると、レンズが新しい絵を読み込むまでアイコンが消える */}
                <span className="relative z-20 grid *:flex *:[grid-area:1/1]">
                  <span className={selected ? 'invisible' : ''}><TabIcon tab={v} filled={false} /></span>
                  <span className={selected ? '' : 'invisible'}><TabIcon tab={v} filled /></span>
                </span>
                <span className="relative z-20">{t.tabs[v]}</span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
