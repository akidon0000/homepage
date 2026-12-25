import { TRIPS } from '../content'

/**
 * 上のバーのぼかし。上端（0%）で約 6px、上から 70% の高さで約 3.6px（上端の 60%）、下の端（100%）で約 1.2px（上端の 20%）。
 * ぼかしの強さの違う 3 枚を重ねる。2 枚目は上から 70% まで全開で下に向かって消え、3 枚目は上端で全開、70% で消える。
 * 重なるぼかしは二乗して足し合わさる: √(1.2² + 3.4² + 4.8²) ≒ 6（上端）、√(1.2² + 3.4²) ≒ 3.6（70%）、1.2（下の端）。
 * ガラスのエンジンはマスクを読めないので、この層は読み飛ばす（data-glass-skip）。ガラスは、ぼかす前の後ろのページを曲げる。
 */
const EDGE_BLUR = [
  { px: 1.2, mask: 'none' },
  { px: 3.4, mask: 'linear-gradient(to bottom, #000 0%, #000 70%, transparent 100%)' },
  { px: 4.8, mask: 'linear-gradient(to bottom, #000 0%, transparent 70%)' },
] as const

export function EdgeBlur() {
  return (
    <div aria-hidden data-glass-skip className="pointer-events-none absolute inset-0 -z-10">
      {EDGE_BLUR.map((l) => (
        <div
          key={l.px}
          className="absolute inset-0"
          style={{ backdropFilter: `blur(${l.px}px)`, WebkitBackdropFilter: `blur(${l.px}px)`, maskImage: l.mask, WebkitMaskImage: l.mask }}
        />
      ))}
    </div>
  )
}

/** 背景の写真の壁。ページと一緒にスクロールし、それ自体は動かない（ガラスが後ろの絵を使い回せて、ちらつかない）。上に白いもやを掛けて文字を読みやすくする */
export function PhotoWall() {
  const photos = [...TRIPS, ...TRIPS, ...TRIPS, ...TRIPS]
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-0 overflow-hidden">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4 p-4 opacity-90">
        {photos.map((x, n) => <img key={x.photo + n} src={x.photo} alt="" loading="lazy" className="aspect-[3/4] w-full rounded-[28px] object-cover" />)}
      </div>
      <div className="absolute inset-0 bg-[#f4f2ee]/[.86]" />
    </div>
  )
}
