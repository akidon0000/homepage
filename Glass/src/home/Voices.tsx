import { useState } from 'react'

import { ACTIVITY, FEATURED, UI, type Lang, type Row } from '../content'
import reachData from '../reach.json'
import { PanelTitle } from './parts'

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
      {rows.map((x) => (
        <li key={`${x.href}|${x.title}`} className="pl-1 leading-snug">
          <a href={x.href} target="_blank" rel="noreferrer" className="text-[16px] font-medium text-[#0a6cff] underline-offset-2 hover:underline">{x.title}</a>
          <span className="mt-0.5 block text-[12px] text-neutral-500">{rowNote(x, lang)}</span>
        </li>
      ))}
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
  return (
    <div className="space-y-4 rounded-[28px] bg-white/75 p-5 backdrop-blur sm:p-6">
      <PanelTitle>{t.voices}</PanelTitle>
      <LinkList rows={FEATURED_ROWS} lang={lang} />
      {open && <div className="swap border-t border-neutral-900/10 pt-4"><LinkList rows={OTHER_ROWS} lang={lang} /></div>}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="text-[14px] font-medium text-[#0a6cff] transition-opacity hover:opacity-70">
        {open ? t.voiceLess : `${t.voiceMore}（${OTHER_ROWS.length}）`}
      </button>
    </div>
  )
}
