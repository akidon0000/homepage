import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, Copy01Icon, Github01Icon, NewTwitterIcon } from '@hugeicons/core-free-icons'
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react'

import { GlassBadge, GlassButton, GlassButtonGroup, GlassButtonGroupItem, GlassCard, GlassSlideToConfirm, GlassTabs } from '@/components/liquid-glass'
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast'

import { ABOUT, COMMUNITY, LINKS, PROFILE, TIMELINE, TOOLS, TRIPS, UI, type Depth, type Lang } from './content'

type Tab = 'me' | 'work' | 'make' | 'trip'
const TABS: Tab[] = ['me', 'work', 'make', 'trip']
// 文字の大きさ（iOS の本文 17pt を基準に、Large から AX まで）
const SIZES = [{ name: 'S', scale: 0.88 }, { name: 'M', scale: 1 }, { name: 'L', scale: 1.15 }, { name: 'XL', scale: 1.35 }, { name: 'AX', scale: 1.65 }]

/** 入りの演出: ホームに来たときだけ、要素が右から順に流れ込む */
const enter = (on: boolean, i: number) => (on ? { className: 'enter-x', style: { ['--d' as string]: `${120 + i * 90}ms` } as CSSProperties } : { className: '', style: undefined })

export function Home({ entering, onReplay }: { entering: boolean; onReplay: () => void }) {
  const [tab, setTab] = useState<Tab>('me')
  const [lang, setLang] = useState<Lang>('ja')
  const t = UI[lang]
  const index = TABS.indexOf(tab)

  useEffect(() => { document.documentElement.lang = lang }, [lang])

  const e = (i: number) => enter(entering, i)
  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <PhotoWall />

      <header className="sticky top-0 z-20 bg-[#f4f2ee]/75 px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3 backdrop-blur-xl sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-3">
          <div {...e(0)} className={`${e(0).className} flex items-center gap-3`}>
            <img src={PROFILE.avatar} alt="" className="size-9 rounded-full object-cover ring-2 ring-white" />
            <span className="text-[17px] font-semibold tracking-tight">akidon</span>
          </div>
          <nav aria-label={lang === 'ja' ? 'ページ' : 'Pages'} {...e(1)} className={`${e(1).className} order-3 w-full sm:order-none sm:mx-auto sm:w-auto`}>
            <GlassTabs
              aria-label={lang === 'ja' ? 'ページ' : 'Pages'}
              size="lg"
              value={tab}
              onValueChange={(v) => v && setTab(v as Tab)}
              options={TABS.map((v) => ({ value: v, label: t.tabs[v] }))}
            />
          </nav>
          <div {...e(2)} className={`${e(2).className} ml-auto flex items-center gap-2 sm:ml-0`}>
            <IconLink href={LINKS.github} label="GitHub" icon={Github01Icon} />
            <IconLink href={LINKS.x} label="X" icon={NewTwitterIcon} />
            <IconLink href={LINKS.note} label="note" image="icons/note.png" />
            <IconLink href={LINKS.speakerdeck} label="Speaker Deck" image="icons/speakerdeck.png" />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl overflow-clip">
        {/* 4 つのページを横に並べ、タブで横に滑らせる */}
        <div className="track flex" style={{ transform: `translateX(${-index * 100}%)` }}>
          {TABS.map((v) => (
            <section key={v} aria-label={t.tabs[v]} inert={v !== tab} className="w-full shrink-0 px-4 py-6 sm:px-8 sm:py-10">
              {v === 'me' && <Me lang={lang} setLang={setLang} enterAt={entering ? e : null} />}
              {v === 'work' && <Work lang={lang} />}
              {v === 'make' && <Make lang={lang} />}
              {v === 'trip' && <Trips lang={lang} active={tab === 'trip'} />}
            </section>
          ))}
        </div>
      </main>

      <footer {...e(6)} className={`${e(6).className} relative z-10 mx-auto max-w-6xl px-4 pt-4 pb-[max(32px,env(safe-area-inset-bottom))] sm:px-8`}>
        <div className="flex flex-col items-stretch gap-4 rounded-[28px] bg-white/70 p-5 backdrop-blur sm:flex-row sm:items-center sm:p-6">
          <div className="w-full sm:max-w-sm">
            <GlassSlideToConfirm size="md" successLabel={t.following} resetAfter={2400} onConfirm={() => { window.open(LINKS.x, '_blank', 'noopener') }}>
              {t.follow}
            </GlassSlideToConfirm>
          </div>
          <div className="flex items-center gap-2 sm:ml-auto">
            <GlassButton
              icon={<HugeiconsIcon icon={Copy01Icon} />}
              iconPosition="start"
              onClick={async () => {
                try { await navigator.clipboard.writeText(PROFILE.handle) } catch { /* 写せなくても知らせる文は出す */ }
                toast({ title: t.copied })
              }}
            >
              {t.copy}
            </GlassButton>
            <button type="button" onClick={onReplay} className="rounded-full px-3 py-2 text-[13px] text-neutral-500 hover:text-neutral-900 focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:outline-none">
              {t.replay}
            </button>
          </div>
        </div>
        <p className="mt-4 text-center text-[12px] text-neutral-500">Copyright © 2026 akidon0000.</p>
      </footer>

      <GlassToaster title={lang === 'ja' ? 'お知らせ' : 'Notifications'} />
    </div>
  )
}

/* ---------- わたし ---------- */
function Me({ lang, setLang, enterAt }: { lang: Lang; setLang: (l: Lang) => void; enterAt: ((i: number) => { className: string; style?: CSSProperties }) | null }) {
  const t = UI[lang]
  const [depth, setDepth] = useState<Depth>('plain')
  const [size, setSize] = useState(1)
  const at = (i: number) => enterAt?.(i) ?? { className: '', style: undefined }
  const body = ABOUT[lang][depth]
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div {...at(3)}>
        <GlassCard live className="rounded-[36px] p-7 sm:p-10">
          <div className="flex items-center gap-5">
            <img src={PROFILE.avatar} alt={lang === 'ja' ? 'あきどんの写真' : 'Photo of Akidon'} className="size-20 rounded-full object-cover sm:size-24" />
            <div className="min-w-0">
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight sm:text-[40px]">{PROFILE.name[lang]}</h1>
              <p className="mt-1 text-[15px] text-neutral-600 [word-break:keep-all]">{PROFILE.aka[lang]}</p>
            </div>
          </div>
          <p className="mt-5 text-[15px] font-medium text-neutral-800">{PROFILE.role[lang]}</p>
          <div key={`${lang}-${depth}`} className="swap mt-6 space-y-3" style={{ fontSize: `${17 * SIZES[size].scale}px`, lineHeight: 1.65 }} aria-live="polite">
            {body.map((p) => <p key={p}>{p}</p>)}
          </div>
        </GlassCard>
      </div>

      <aside {...at(4)} className={`${at(4).className} space-y-5 rounded-[28px] bg-white/75 p-5 backdrop-blur sm:p-6`} aria-label={lang === 'ja' ? '説明を変える' : 'Change the description'}>
        <Control label={lang === 'ja' ? '説明の長さ' : 'Length'}>
          <GlassTabs
            aria-label={lang === 'ja' ? '説明の長さ' : 'Length'}
            value={depth}
            onValueChange={(v) => v && setDepth(v as Depth)}
            options={(['one', 'plain', 'deep'] as Depth[]).map((v) => ({ value: v, label: t.depth[v] }))}
          />
        </Control>
        <Switch theme="light" label={t.english} description={t.englishSub} checked={lang === 'en'} onChange={(on) => setLang(on ? 'en' : 'ja')} />
        <RangeSlider theme="light" label={`${t.size}  ${SIZES[size].name}`} showValue={false} min={0} max={SIZES.length - 1} step={1} value={size} onChange={setSize} />
      </aside>
    </div>
  )
}

/* ---------- 活動（年表） ---------- */
function Work({ lang }: { lang: Lang }) {
  const t = UI[lang]
  const [i, setI] = useState(TIMELINE.length - 2)
  const y = TIMELINE[i]
  const yearLabel = y.year === '学生のころ' && lang === 'en' ? 'Student days' : y.year
  return (
    <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start">
      <aside className="space-y-4 rounded-[28px] bg-white/75 p-5 backdrop-blur sm:p-6">
        <h2 className="text-[22px] font-semibold tracking-tight">{t.timeline}</h2>
        <p className="text-[14px] text-neutral-600">{t.timelineHint}</p>
        <RangeSlider theme="light" label={yearLabel} showValue={false} min={0} max={TIMELINE.length - 1} step={1} value={i} onChange={setI} size="lg" color="#ff9f0a" />
        <div className="flex justify-between text-[11px] text-neutral-500 tabular-nums" aria-hidden>
          {TIMELINE.map((x) => <span key={x.year}>{x.year === '学生のころ' ? (lang === 'ja' ? '学生' : 'Uni') : x.year.slice(2)}</span>)}
        </div>
        <div className="border-t border-neutral-900/10 pt-4">
          <p className="text-[12px] font-semibold text-neutral-500">{t.community}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {COMMUNITY.map((c) => <li key={c} className="rounded-full bg-neutral-900/5 px-3 py-1 text-[13px]">{c}</li>)}
          </ul>
        </div>
      </aside>

      <div className="relative">
        <GlassCard live className="overflow-hidden rounded-[36px]">
          <div key={i} className="swap">
            {y.photo
              ? <img src={y.photo} alt={y.title[lang]} className="h-56 w-full object-cover sm:h-80" />
              : <div className="flex h-56 items-end bg-[#111] p-7 sm:h-80"><span className="text-[64px] leading-none font-semibold tracking-tight text-white sm:text-[96px]">2027</span></div>}
            <div className="p-7 sm:p-9">
              <p className="text-[15px] font-semibold text-[#c26a00] tabular-nums">{yearLabel}</p>
              <h3 className="mt-1 text-[28px] leading-tight font-semibold tracking-tight sm:text-[34px]">{y.title[lang]}</h3>
              <p className="mt-3 text-[17px] leading-relaxed text-neutral-700">{y.text[lang]}</p>
              {y.role && <span className="mt-5 inline-block rounded-full bg-neutral-900 px-3 py-1 text-[13px] font-medium text-white">{y.role[lang]}</span>}
            </div>
          </div>
        </GlassCard>
        {y.next && <GlassBadge className="absolute -top-2.5 -right-1 bg-orange-500 text-white">Next</GlassBadge>}
      </div>
    </div>
  )
}

/* ---------- つくる ---------- */
function Make({ lang }: { lang: Lang }) {
  const t = UI[lang]
  const [id, setId] = useState(TOOLS[0].id)
  const tool = TOOLS.find((x) => x.id === id)!
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[22px] font-semibold tracking-tight">{t.make}</h2>
          <p className="mt-1 text-[14px] text-neutral-600">{t.makeHint}</p>
        </div>
        <div className="overflow-x-auto pb-1">
          <GlassButtonGroup aria-label={t.make} size="lg">
            {TOOLS.map((x) => (
              <GlassButtonGroupItem key={x.id} aria-pressed={x.id === id} onClick={() => setId(x.id)} className={x.id === id ? 'font-semibold' : 'text-neutral-600'}>
                {x.name}
              </GlassButtonGroupItem>
            ))}
          </GlassButtonGroup>
        </div>
      </div>

      <GlassCard live className="overflow-hidden rounded-[36px]">
        <div key={id} className="swap grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="relative flex min-h-56 items-end p-7 sm:min-h-80" style={{ background: `radial-gradient(120% 120% at 0% 0%, ${tool.color}, #111 70%)` }}>
            <div>
              <span className="rounded-full bg-white/20 px-3 py-1 text-[12px] font-semibold text-white">{tool.kind}</span>
              <p className="mt-3 text-[34px] leading-none font-semibold tracking-tight text-white sm:text-[44px]">{tool.name}</p>
            </div>
          </div>
          <div className="p-7 sm:p-9">
            <p className="text-[21px] leading-snug font-semibold tracking-tight">{tool.text[lang]}</p>
            <p className="mt-4 text-[16px] leading-relaxed text-neutral-700">{tool.detail[lang]}</p>
            <div className="mt-7">
              <GlassButton asChild material="tinted" size="lg" className="bg-neutral-900 text-white" icon={<HugeiconsIcon icon={ArrowRight01Icon} />}>
                <a href={tool.href} target="_blank" rel="noopener">{t.github}</a>
              </GlassButton>
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}

/* ---------- 旅（つまみで写真の列を動かす） ---------- */
const PHOTO_W = 300
const GAP = 16
function Trips({ lang, active }: { lang: Lang; active: boolean }) {
  const t = UI[lang]
  const [v, setV] = useState(TRIPS.length - 1)
  const [w, setW] = useState(1000)
  useEffect(() => {
    const on = () => setW(Math.min(window.innerWidth - 32, 1152 - 64))
    on(); window.addEventListener('resize', on); return () => window.removeEventListener('resize', on)
  }, [])
  const full = TRIPS.length * (PHOTO_W + GAP) - GAP
  const offset = useMemo(() => Math.max(0, Math.min(full - w, v * (PHOTO_W + GAP) - (w - PHOTO_W) / 2)), [v, w, full])
  const trip = TRIPS[v]
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[22px] font-semibold tracking-tight">{t.trip}</h2>
          <p className="mt-1 text-[14px] text-neutral-600">{t.tripHint}</p>
        </div>
        <div className="w-full sm:max-w-sm">
          <RangeSlider theme="light" label={trip.date} showValue={false} min={0} max={TRIPS.length - 1} step={1} value={v} onChange={setV} size="lg" color="#30d158" />
        </div>
      </div>

      <div className="relative overflow-clip rounded-[36px]">
        <ul className="track flex gap-4" style={{ transform: `translateX(${-offset}px)` }} aria-label={t.trip}>
          {TRIPS.map((x, n) => (
            <li key={x.photo + n} className="shrink-0" style={{ width: PHOTO_W }}>
              <button type="button" onClick={() => setV(n)} tabIndex={active ? 0 : -1} aria-label={`${x.place[lang]}、${x.date}`} aria-current={n === v} className="block w-full rounded-[28px] focus-visible:ring-4 focus-visible:ring-[#30d158] focus-visible:outline-none">
                <img src={x.photo} alt="" loading="lazy" className={`h-[380px] w-full rounded-[28px] object-cover transition duration-500 ${n === v ? 'scale-100 opacity-100' : 'scale-[.94] opacity-60'}`} />
              </button>
            </li>
          ))}
        </ul>
        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex justify-center sm:inset-x-auto sm:left-6">
          <GlassCard live className="pointer-events-auto w-full max-w-xs rounded-[24px] px-5 py-4">
            <div key={v} className="swap">
              <p className="text-[12px] text-neutral-600 tabular-nums">{trip.date}</p>
              <p className="text-[20px] font-semibold tracking-tight">{trip.place[lang]}</p>
              <a href={trip.href} target="_blank" rel="noopener" className="mt-1 inline-block text-[14px] text-[#0a6cff] underline-offset-2 hover:underline">{trip.note[lang]} ›</a>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}

/* ---------- 部品 ---------- */
type IconLinkProps = { href: string; label: string } & ({ icon: Parameters<typeof HugeiconsIcon>[0]['icon']; image?: never } | { image: string; icon?: never })

/** アイコンだけのリンク。GitHub と X は線のアイコン、note と Speaker Deck はそれぞれのサイトのアイコンの画像を使う */
function IconLink({ href, label, icon, image }: IconLinkProps) {
  return (
    <GlassButton asChild className="w-10 !px-0" aria-label={label}>
      <a href={href} target="_blank" rel="noopener" aria-label={label}>
        {image
          ? <img src={`${import.meta.env.BASE_URL}${image}`} alt="" width={22} height={22} className="size-[22px] rounded-md object-cover" />
          : icon && <HugeiconsIcon icon={icon} />}
      </a>
    </GlassButton>
  )
}

function Control({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-[13px] font-semibold text-neutral-600">{label}</p>
      {children}
    </div>
  )
}

/** 背景の写真の壁。ゆっくり流れ、ガラスが曲げるものになる。上に白いもやを掛けて文字を読みやすくする */
function PhotoWall() {
  const rows = [TRIPS.slice(0, 5), TRIPS.slice(4), TRIPS.slice(2, 7)]
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
      <div className="absolute inset-0 flex flex-col justify-center gap-4 opacity-90">
        {rows.map((row, r) => (
          <div key={r} data-glass-marquee className="flex w-max gap-4" style={{ ['--glass-marquee-duration' as string]: `${90 + r * 25}s`, animationDirection: r % 2 ? 'reverse' : undefined } as CSSProperties}>
            {[0, 1].map((half) => (
              <div key={half} className="flex gap-4">
                {row.map((x, n) => <img key={half + x.photo + n} src={x.photo} alt="" className="h-[30vh] w-[22vh] rounded-[28px] object-cover" />)}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-[#f4f2ee]/[.86]" />
    </div>
  )
}
