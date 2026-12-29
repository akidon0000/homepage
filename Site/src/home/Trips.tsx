import { HugeiconsIcon } from '@hugeicons/react'
import { NewTwitterIcon } from '@hugeicons/core-free-icons'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'

import { GlassButton } from '@/components/liquid-glass'

import { xImage } from '../browser'
import { LINKS, UI, type Lang } from '../content'
import photoData from '../photos.json'
import { INNER, RAIL, SectionTitle, SideArrows, SURFACE, TextLink, useRail } from './parts'

// 写真は X の自分の投稿から集めたもの（Tools/collect_photos.py が photos.json に書く。[投稿の id, 日付, 画像の id]、新しい順）
const PHOTOS = photoData as [post: string, date: string, media: string][]
const ROWS = 3
const day = (d: string) => d.replaceAll('-', '/')
/** 写真の読み上げの名前。同じ日の写真を区別できるよう、何枚目かを付ける */
const nameOf = (n: number, lang: Lang) => `${UI[lang].photo} ${n + 1} / ${PHOTOS.length}${lang === 'ja' ? '、' : ', '}${day(PHOTOS[n][1])}`

/** 1 枚を大きく見せる。矢印のキーと左右の矢印で隣へ、Esc か外側を押すと閉じる。後ろを操作できなくするのは、ブラウザの dialog に任せる */
function PhotoViewer({ index, lang, onMove, onClose }: { index: number; lang: Lang; onMove: (index: number) => void; onClose: () => void }) {
  const t = UI[lang]
  const [post, date, media] = PHOTOS[index]
  const dialog = useRef<HTMLDialogElement>(null)
  const closer = useRef<HTMLButtonElement>(null)
  const canGo = (d: number) => index + d >= 0 && index + d < PHOTOS.length
  const go = (d: number) => {
    if (!canGo(d)) return
    onMove(index + d)
    // 端まで来ると、押していた矢印が消える。フォーカスを閉じるボタンに残す
    if (!canGo(d * 2)) closer.current?.focus()
  }
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
    closer.current?.focus()
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-label={t.photo}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(-1)
        if (e.key === 'ArrowRight') go(1)
      }}
      className="fixed inset-0 m-0 grid h-dvh max-h-none w-full max-w-none place-items-center bg-black/60 p-4 backdrop-blur-md backdrop:bg-transparent"
    >
      <div className="relative w-full max-w-xl overflow-hidden rounded-[28px] bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <img key={index} src={xImage(media, 'large')} alt={nameOf(index, lang)} className="swap max-h-[66vh] w-full bg-neutral-100 object-contain" />
        <div className="flex items-center justify-between gap-3 p-4">
          <p className="text-[14px] text-neutral-600 tabular-nums"><span aria-hidden>{day(date)}</span><span className="sr-only" aria-live="polite">{nameOf(index, lang)}</span></p>
          <TextLink href={`${LINKS.x}/status/${post}`} rel="noopener" className="text-[14px]">{t.viewOnX} ›</TextLink>
        </div>
        <button ref={closer} type="button" aria-label={t.close} onClick={onClose} className="absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-white/85 text-lg shadow backdrop-blur focus-visible:ring-4 focus-visible:ring-focus focus-visible:outline-none">×</button>
        <SideArrows labels={t.viewerArrows} canGo={canGo} go={go} sides={['left-3', 'right-3']} className="top-[30vh] size-11" />
      </div>
    </dialog>
  )
}

/** 旅。3 行の格子を縦の列で並べ、横にそのままスクロールできる。見た目は、スマホで 3×3、広い画面で 3×6 のページになる */
export function Trips({ lang }: { lang: Lang }) {
  const t = UI[lang]
  const [open, setOpen] = useState<number | null>(null)
  // 写真は 200 枚を超えるので、Tab で止まるのは 1 枚だけにし、写真の間は矢印のキーで動く
  const [cursor, setCursor] = useState(0)
  const { ref: rail, read, go, canGo, page, pages } = useRail<HTMLUListElement>()

  const focusPhoto = (n: number) => {
    const to = Math.min(PHOTOS.length - 1, Math.max(0, n))
    setCursor(to)
    const button = rail.current?.children[to]?.querySelector('button')
    button?.focus({ preventScroll: true })
    button?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowRight: ROWS, ArrowLeft: -ROWS, ArrowDown: 1, ArrowUp: -1, Home: -PHOTOS.length, End: PHOTOS.length }[e.key]
    if (step === undefined) return
    e.preventDefault()
    // 左右の端では、行を変えずに止まる
    if (Math.abs(step) === ROWS && (cursor + step < 0 || cursor + step >= PHOTOS.length)) return
    focusPhoto(cursor + step)
  }
  const onScroll = () => {
    read()
    const r = rail.current
    // 指や矢印のボタンで送ったあとは、見えている最初の写真から始められるようにする
    if (r && !r.contains(document.activeElement)) setCursor(Math.min(PHOTOS.length - 1, Math.round(r.scrollLeft / (r.scrollWidth / Math.ceil(PHOTOS.length / ROWS))) * ROWS))
  }
  const close = () => {
    const n = open
    setOpen(null)
    // 最後に見ていた写真へ、フォーカスを戻す
    if (n !== null) requestAnimationFrame(() => focusPhoto(n))
  }
  return (
    <div className="space-y-4">
      <SectionTitle>{t.tabs.trip}</SectionTitle>
      <div className={`${SURFACE} p-4`}>
        <div className="relative">
          <ul
            ref={rail}
            onScroll={onScroll}
            onKeyDown={onKeyDown}
            className={`${RAIL} auto-cols-[calc((100%-4px)/3)] grid-rows-3 gap-0.5 sm:auto-cols-[calc((100%-10px)/6)] ${INNER}`}
            aria-label={t.tabs.trip}
          >
            {PHOTOS.map(([, , media], n) => (
              <li key={media} className={`aspect-square ${n % ROWS === 0 ? 'snap-start' : ''}`}>
                <button type="button" tabIndex={n === cursor ? 0 : -1} onClick={() => { setCursor(n); setOpen(n) }} aria-label={nameOf(n, lang)} className="group relative block size-full overflow-hidden outline-none after:absolute after:inset-0 focus-visible:after:shadow-[inset_0_0_0_4px_var(--color-focus),inset_0_0_0_6px_#fff]">
                  <img src={xImage(media, 'small')} crossOrigin="anonymous" alt="" loading="lazy" decoding="async" data-tone="mixed" className="size-full object-cover transition duration-300 group-hover:scale-105" />
                </button>
              </li>
            ))}
          </ul>
          <SideArrows labels={t.photoArrows} canGo={canGo} go={go} className="top-1/2 hidden size-11 sm:block" />
        </div>
        <p className="pt-3 text-center text-[12px] text-neutral-600 tabular-nums" aria-hidden>{page + 1} / {pages}</p>
        <div className="flex justify-center pt-3 pb-1">
          <GlassButton asChild size="lg">
            <a href={LINKS.x} target="_blank" rel="noopener">
              <HugeiconsIcon icon={NewTwitterIcon} />
              {t.follow}
            </a>
          </GlassButton>
        </div>
      </div>
      {open !== null && <PhotoViewer index={open} lang={lang} onMove={setOpen} onClose={close} />}
    </div>
  )
}
