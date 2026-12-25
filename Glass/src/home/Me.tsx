import type { ReactNode } from 'react'

import { GlassCard } from '@/components/liquid-glass'

import { ABOUT, PROFILE, UI, type Lang } from '../content'

/** わたし。自己紹介と経歴。toggle は、言語の切り替えをこのカードに置くときだけ渡す */
export function Me({ lang, toggle }: { lang: Lang; toggle?: ReactNode }) {
  const t = UI[lang]
  return (
    <GlassCard className="rounded-[36px] p-7 sm:p-10">
      {toggle && <div className="-mt-1 mb-4 flex justify-end sm:-mt-3">{toggle}</div>}
      <div className="flex items-center gap-5">
        <img src={PROFILE.avatar} alt={t.avatar} className="size-20 rounded-full object-cover sm:size-24" />
        <div className="min-w-0">
          <h1 className="text-[30px] leading-tight font-bold tracking-tight sm:text-[48px]">{PROFILE.name[lang]}</h1>
          <p className="mt-1 text-[15px] text-neutral-700 [word-break:keep-all]">{PROFILE.aka[lang]}</p>
          <p className="mt-2 text-[15px] text-neutral-700">{PROFILE.role[lang]}</p>
        </div>
      </div>
      <div key={lang} className="swap mt-6 space-y-3 text-[17px] leading-[1.65]" aria-live="polite">
        {ABOUT[lang].map((p) => <p key={p}>{p}</p>)}
      </div>
      <div className="mt-8 border-t border-neutral-900/10 pt-5">
        <h2 className="text-[13px] font-semibold text-neutral-500">{t.career}</h2>
        <ol className="mt-3 space-y-3">
          {PROFILE.career.map((c) => (
            <li key={c.date.ja} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 text-[15px] leading-snug">
              <time className="text-neutral-500 tabular-nums">{c.date[lang]}</time>
              <span className="font-medium text-neutral-900">{c.text[lang]}</span>
            </li>
          ))}
        </ol>
      </div>
    </GlassCard>
  )
}
