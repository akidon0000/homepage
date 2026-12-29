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
      {/* 線で区切らず、地の色を下へ向かって消す。カードが、上のバーの下へ溶けていく。濃くすると、上のガラスのボタンの後ろが白く消えるので、薄く保つ */}
      <div className="absolute inset-0 bg-gradient-to-b from-paper/55 via-paper/35 to-transparent" />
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

/**
 * 壁に並べる写真。広い画面でもページの終わりまで届くよう、10 周分にする。
 * もや越しなので、小さい版（長い辺が約 360px。写真は X か note にある）で足りる。大きい版だと、ガラスが後ろの絵を撮るときの展開が重く、ホームに入る瞬間に止まる。
 */
const WALL = Array.from({ length: 10 }, () => TRIPS.map((x) => x.photo.replace('name=medium', 'name=360x360').replace('width=800', 'width=360'))).flat()

/**
 * 背景の写真の壁。ページと一緒にスクロールし、それ自体は動かない（ガラスが後ろの絵を使い回せて、ちらつかない）。上に白いもやを掛けて文字を読みやすくする。
 * もやは、写真の色が見える濃さにとどめる。濃くすると、ガラスの後ろが白一色になり、曲がりも縁も見えなくなる。
 * crossOrigin を付けると、ガラスはこの写真をそのまま使える。付けないと、同じ写真をもう一度読んで展開する。
 */
export function PhotoWall() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-0 overflow-hidden">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4 p-4 opacity-90 sm:grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">
        {WALL.map((src, n) => <img key={n} src={src} crossOrigin="anonymous" alt="" loading="lazy" className="aspect-[3/4] w-full rounded-[28px] object-cover" />)}
      </div>
      <div className="absolute inset-0 bg-paper/[.74]" />
    </div>
  )
}
