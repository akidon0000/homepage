import { useEffect, useRef, useState } from 'react'

import { ACTIVITY, FEATURED, langOf, UI, type Lang, type Row } from '../content'
import reachData from '../reach.json'
import { PanelTitle, SURFACE, TextLink } from './parts'

// 反響の数字は Tools/collect_reach.py が reach.json に書く（取れなかった分、0 の分は出さない）
const reach: Record<string, { likes?: number; bookmarks?: number; views?: number }> = reachData

// 厳選は href で選ぶ。スタッフ・運営の行は、同じページ（神山.swift の運営と登壇、try! Swift Tokyo）を指すことがあるので、登壇・記事・取材の行だけから探す
const PICKABLE = ACTIVITY.filter((x) => x.kind !== 'staff' && x.kind !== 'organizer')
const FEATURED_ROWS = FEATURED.flatMap((href) => PICKABLE.find((x) => x.href === href) ?? [])
const OTHER_ROWS = ACTIVITY.filter((x) => !FEATURED_ROWS.includes(x))

const rowDate = (d: string) => (d.endsWith('-') ? `${d.slice(0, -1)}〜` : d.replace('-', '/'))

/** 行の下の灰色の字。種類 ・ 出どころ ・ 日付 ・ 閲覧数 */
function rowNote(row: Row, lang: Lang): string {
  const kind = UI[lang].kinds[row.kind]
  const sub = row.sub[lang]
  const views = reach[row.deck ?? row.href]?.views
  // 種類と出どころが同じ字のとき（運営）は、重ねて出さない
  return [kind, sub !== kind && sub, rowDate(row.date), views && `${views.toLocaleString()} views`].filter(Boolean).join(' ・ ')
}

function LinkList({ rows, lang }: { rows: Row[]; lang: Lang }) {
  return (
    <ul className="list-disc space-y-3 pl-5 marker:text-neutral-400">
      {rows.map((x) => {
        const note = rowNote(x, lang)
        return (
          <li key={`${x.href}|${x.title}`} className="pl-1 leading-snug">
            <TextLink href={x.href} lang={langOf(x.title)} className="text-[16px] font-medium">{x.title}</TextLink>
            <span className="mt-0.5 block text-[12px] text-neutral-600">
              <span lang={langOf(note)}>{note}</span>
              {x.deck && <> ・ <TextLink href={x.deck} className="font-medium whitespace-nowrap">{UI[lang].deck}<span className="sr-only">（<span lang={langOf(x.title)}>{x.title}</span>）</span></TextLink></>}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * 登壇と記事。厳選した何件かを、箇条書きのリンクで並べる。残り（登壇、記事、取材、スタッフ、運営）は「ほかも見る」で、同じ書き方のまま新しい順に開く。
 * 種類は行の灰色の字で見分ける。取材は、年表のカードからも見つけられる。
 */
export function Voices({ lang }: { lang: Lang }) {
  const t = UI[lang]
  const [open, setOpen] = useState(false)
  const more = useRef<HTMLDivElement>(null)
  // 開いた行はボタンより上に入る。読み飛ばさないよう、開いたら最初の行へフォーカスを移す
  useEffect(() => { if (open) more.current?.querySelector('a')?.focus({ preventScroll: true }) }, [open])
  return (
    <div className={`space-y-4 ${SURFACE} p-6`}>
      <PanelTitle>{t.voices}</PanelTitle>
      <LinkList rows={FEATURED_ROWS} lang={lang} />
      {open && <div ref={more} className="swap border-t border-neutral-900/10 pt-4"><LinkList rows={OTHER_ROWS} lang={lang} /></div>}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="text-[14px] font-medium text-link transition-opacity hover:opacity-70">
        {open ? t.voiceLess : `${t.voiceMore}（${OTHER_ROWS.length}）`}
      </button>
    </div>
  )
}
