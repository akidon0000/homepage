import { useEffect, useRef, useState } from 'react'

import { GlassSlideToConfirm } from '@/components/liquid-glass'

import { xImage } from '../browser'
import { LINKS, UI, type Lang } from '../content'
import photoData from '../photos.json'
import { SectionTitle, SideArrows } from './parts'

// 写真は X の自分の投稿から集めたもの（Tools/collect_photos.py が photos.json に書く。[投稿の id, 日付, 画像の id]、新しい順）
const PHOTOS = photoData as [post: string, date: string, media: string][]
const PER_PAGE = 9
const PAGES = Math.ceil(PHOTOS.length / PER_PAGE)
const day = (d: string) => d.replaceAll('-', '/')

/** 1 枚を大きく見せる。矢印のキーと左右の矢印で隣へ、Esc か外側を押すと閉じる */
function PhotoViewer({ index, lang, onMove, onClose }: { index: number; lang: Lang; onMove: (index: number) => void; onClose: () => void }) {
  const t = UI[lang]
  const [post, date, media] = PHOTOS[index]
  const canGo = (d: number) => index + d >= 0 && index + d < PHOTOS.length
  const go = (d: number) => { if (canGo(d)) onMove(index + d) }
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === 'ArrowRight') go(1)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })
  return (
    <div role="dialog" aria-modal="true" aria-label={day(date)} className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-md" onClick={onClose}>
      <div key={index} className="swap relative w-full max-w-xl overflow-hidden rounded-[28px] bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <img src={xImage(media, 'large')} alt="" className="max-h-[66vh] w-full bg-neutral-100 object-contain" />
        <div className="flex items-center justify-between gap-3 p-4">
          <p className="text-[14px] text-neutral-600 tabular-nums">{day(date)}</p>
          <a href={`${LINKS.x}/status/${post}`} target="_blank" rel="noopener" className="text-[14px] text-[#0a6cff] underline-offset-2 hover:underline">{t.viewOnX} ›</a>
        </div>
        <button type="button" aria-label={t.close} onClick={onClose} className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-white/85 text-lg shadow backdrop-blur">×</button>
        <SideArrows labels={t.viewerArrows} canGo={canGo} go={go} sides={['left-3', 'right-3']} iconSize={20} className="top-[30vh] grid size-10 bg-white/85 shadow backdrop-blur active:scale-90" />
      </div>
    </div>
  )
}

/** 旅。3 行の格子を縦の列で並べ、横にそのままスクロールできる。3 列ごとに止まるので、見た目は 3×3 のページになる */
export function Trips({ lang }: { lang: Lang }) {
  const t = UI[lang]
  const [open, setOpen] = useState<number | null>(null)
  const [page, setPage] = useState(0)
  const rail = useRef<HTMLUListElement>(null)
  return (
    <div className="space-y-4">
      <SectionTitle>{t.tabs.trip}</SectionTitle>
      <div className="mx-auto max-w-[560px] rounded-[28px] bg-white/75 p-2 backdrop-blur sm:p-3">
        <div className="relative">
          <ul
            ref={rail}
            onScroll={(e) => setPage(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            className="grid snap-x snap-mandatory auto-cols-[calc((100%-4px)/3)] grid-flow-col grid-rows-3 gap-0.5 overflow-x-auto overscroll-x-contain rounded-[20px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label={t.tabs.trip}
          >
            {PHOTOS.map(([, date, media], n) => (
              <li key={media} className={`aspect-square ${n % 3 === 0 ? 'snap-start' : ''}`}>
                <button type="button" onClick={() => setOpen(n)} aria-label={day(date)} className="group block size-full overflow-hidden focus-visible:ring-4 focus-visible:ring-[#3291FF] focus-visible:outline-none focus-visible:ring-inset">
                  <img src={xImage(media, 'small')} alt="" loading="lazy" decoding="async" data-tone="mixed" className="size-full object-cover transition duration-300 group-hover:scale-105" />
                </button>
              </li>
            ))}
          </ul>
          <SideArrows
            labels={t.photoArrows}
            canGo={(d) => (d < 0 ? page > 0 : page < PAGES - 1)}
            go={(d) => { const r = rail.current; r?.scrollBy({ left: d * r.clientWidth, behavior: 'smooth' }) }}
            className="top-1/2 hidden size-9 bg-white/85 shadow backdrop-blur sm:grid"
          />
        </div>
        <p className="pt-2 text-center text-[12px] text-neutral-500 tabular-nums" aria-hidden>{Math.min(page + 1, PAGES)} / {PAGES}</p>
        <div className="px-1 pt-2 pb-1">
          <GlassSlideToConfirm size="md" successLabel={t.following} resetAfter={2400} onConfirm={() => { window.open(LINKS.x, '_blank', 'noopener') }}>
            {t.follow}
          </GlassSlideToConfirm>
        </div>
      </div>
      {open !== null && <PhotoViewer index={open} lang={lang} onMove={setOpen} onClose={() => setOpen(null)} />}
    </div>
  )
}
