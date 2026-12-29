import { HugeiconsIcon } from '@hugeicons/react'
import { Github01Icon, NewTwitterIcon } from '@hugeicons/core-free-icons'
import type { ReactNode } from 'react'

import { GlassButton, GlassCard } from '@/components/liquid-glass'

import { ABOUT, LINKS, PROFILE, UI, type Lang } from '../content'

const icon = (name: string) => <img src={`${import.meta.env.BASE_URL}icons/${name}.png`} alt="" className="size-5 rounded-[5px] object-contain" />
/** ほかの場所の自分。見に来た人がいちばん探すものなので、名前のすぐ下に置く */
const PLACES = [
  { name: 'GitHub', href: LINKS.github, icon: <HugeiconsIcon icon={Github01Icon} size={20} /> },
  { name: 'X', href: LINKS.x, icon: <HugeiconsIcon icon={NewTwitterIcon} size={20} /> },
  { name: 'Speaker Deck', href: LINKS.speakerdeck, icon: icon('speakerdeck') },
  { name: 'note', href: LINKS.note, icon: icon('note') },
]

/** カードのガラス。部品の既定（85% の白）より薄くして後ろの写真を透かし、縁に細い白い線を回す */
const RIM = { borderColor: '#ffffff', borderAlpha: 0.8, borderWidth: 1 }

/** わたし。自己紹介と経歴。toggle は、言語の切り替えをこのカードに置くときだけ渡す */
export function Me({ lang, toggle }: { lang: Lang; toggle?: ReactNode }) {
  const t = UI[lang]
  return (
    <GlassCard tint={0.7} optics={RIM} className="rounded-[36px] p-7 sm:p-10">
      {toggle && <div className="-mt-1 mb-4 flex justify-end sm:-mt-3">{toggle}</div>}
      <div className="flex items-center gap-5">
        <img src={PROFILE.avatar} alt={t.avatar} className="size-20 rounded-full object-cover sm:size-24" />
        <div className="min-w-0">
          <h1 id="me-title" tabIndex={-1} className="text-[30px] outline-none leading-tight font-bold tracking-tight sm:text-[48px]">{PROFILE.name[lang]}</h1>
          <p className="mt-1 text-[15px] text-neutral-700 [word-break:keep-all]">{PROFILE.aka[lang]}</p>
          <p className="mt-2 text-[15px] text-neutral-700">{PROFILE.role[lang]}</p>
        </div>
      </div>
      <ul aria-label={t.links} className="mt-6 flex flex-wrap gap-2">
        {PLACES.map((x) => (
          <li key={x.name}>
            <GlassButton asChild className="!h-11 !px-4 !text-[15px] [&_svg]:!size-5">
              <a href={x.href} target="_blank" rel="noopener">
                {x.icon}
                {x.name}
              </a>
            </GlassButton>
          </li>
        ))}
      </ul>
      <div key={lang} className="swap mt-6 space-y-3 text-[17px] leading-[1.65]" aria-live="polite">
        {ABOUT[lang].map((p) => <p key={p}>{p}</p>)}
      </div>
      <div className="mt-8 border-t border-neutral-900/10 pt-5">
        <h2 className="text-[13px] font-semibold text-neutral-600">{t.career}</h2>
        <ol className="mt-3 space-y-3">
          {PROFILE.career.map((c) => (
            <li key={c.date.ja} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 text-[15px] leading-snug">
              <time className="text-neutral-600 tabular-nums">{c.date[lang]}</time>
              <span className="font-medium text-neutral-900">{c.text[lang]}</span>
            </li>
          ))}
        </ol>
      </div>
    </GlassCard>
  )
}
