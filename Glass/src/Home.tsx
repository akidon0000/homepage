import { HugeiconsIcon } from '@hugeicons/react'
import { Airplane01Icon, ArrowRight01Icon, Calendar01Icon, CodeIcon, Copy01Icon, Github01Icon, NewTwitterIcon, UserIcon } from '@hugeicons/core-free-icons'
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react'

import { GlassBadge, GlassButton, GlassButtonGroup, GlassButtonGroupItem, GlassCard, GlassSlideToConfirm, GlassTabs } from '@/components/liquid-glass'
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast'

import { ACCENT } from './theme'
import { ABOUT, COMMUNITY, LINKS, PROFILE, TIMELINE, TOOLS, TRIPS, UI, type Depth, type Lang } from './content'

type Tab = 'me' | 'work' | 'make' | 'trip'
// ページは縦に並べ、タブは「目次」。押すとその節へ飛び、スクロールに合わせてレンズが動く
const TABS: Tab[] = ['me', 'work', 'make', 'trip']
const ID: Record<Tab, string> = { me: 'me', work: 'work', make: 'make', trip: 'trip' }
// タブバーのアイコン（iOS のタブバーと同じく、アイコンと言葉を並べる）
const TAB_ICON = { me: UserIcon, work: Calendar01Icon, make: CodeIcon, trip: Airplane01Icon }
// 文字の大きさ（iOS の本文 17pt を基準に、Large から AX まで）
const SIZES = [{ name: 'S', scale: 0.88 }, { name: 'M', scale: 1 }, { name: 'L', scale: 1.15 }, { name: 'XL', scale: 1.35 }, { name: 'AX', scale: 1.65 }]

/** 入りの演出: ホームに来たときだけ、要素が右から順に流れ込む */
const enter = (on: boolean, i: number) => (on ? { className: 'enter-x', style: { ['--d' as string]: `${120 + i * 90}ms` } as CSSProperties } : { className: '', style: undefined })

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** 画面のどの節にいるか。上から 35% の線を越えた最後の節。いちばん下まで来たら最後の節 */
function useActiveSection(): [Tab, (t: Tab) => void] {
  const [active, setActive] = useState<Tab>('me')
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const line = window.innerHeight * 0.35
      let cur: Tab = 'me'
      for (const t of TABS) {
        const el = document.getElementById(ID[t])
        if (el && el.getBoundingClientRect().top <= line) cur = t
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = TABS[TABS.length - 1]
      setActive(cur)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf) }
  }, [])
  // 住所の # を、いまの節に合わせる（先頭では付けない）
  useEffect(() => {
    const want = active === 'me' ? window.location.pathname + window.location.search : `#${ID[active]}`
    if (active === 'me' ? window.location.hash : window.location.hash !== want) window.history.replaceState(null, '', want)
  }, [active])
  const go = (t: Tab) => {
    const el = document.getElementById(ID[t])
    if (!el) return
    if (t === 'me') window.scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' })
    else el.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' })
    setActive(t)
  }
  return [active, go]
}

export function Home({ entering, onReplay }: { entering: boolean; onReplay: () => void }) {
  const [tab, go] = useActiveSection()
  const [lang, setLang] = useState<Lang>('ja')
  const t = UI[lang]

  useEffect(() => { document.documentElement.lang = lang }, [lang])
  // 最初から #work などが付いていたら、その節へ（読み込みが済んでから）
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) return
    const target = TABS.find((x) => ID[x] === id)
    if (!target) return
    const timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 60)
    return () => window.clearTimeout(timer)
  }, [])

  const e = (i: number) => enter(entering, i)
  const pages = lang === 'ja' ? 'ページ' : 'Pages'
  const tabs = (
    <GlassTabs aria-label={pages} size="lg" value={tab} onValueChange={(v) => v && go(v as Tab)} options={TABS.map((v) => ({ value: v, label: t.tabs[v], icon: <HugeiconsIcon icon={TAB_ICON[v]} /> }))} />
  )
  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <PhotoWall />

      <header className="sticky top-0 z-20 border-b border-black/5 bg-[#f4f2ee]/55 px-4 pt-[max(12px,env(safe-area-inset-top))] pb-4 sm:px-8">
        <EdgeBlur />
        <div className="mx-auto flex max-w-6xl items-center gap-x-4">
          <button
            type="button"
            {...e(0)}
            onClick={() => go('me')}
            aria-label={lang === 'ja' ? 'akidon、ホームのいちばん上へ' : 'akidon, back to the top'}
            className={`${e(0).className} flex min-w-0 cursor-pointer items-center gap-3 rounded-full py-0.5 pr-3 focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:outline-none`}
          >
            <img src={PROFILE.avatar} alt="" className="size-9 shrink-0 rounded-full object-cover ring-2 ring-white" />
            <span className="text-[17px] font-semibold tracking-tight">akidon</span>
          </button>
          <div {...e(2)} className={`${e(2).className} ml-auto flex items-center gap-2`}>
            <IconLink href={LINKS.github} label="GitHub" icon={Github01Icon} />
            <IconLink href={LINKS.x} label="X" icon={NewTwitterIcon} />
            <IconLink href={LINKS.note} label="note" image="icons/note.png" />
            <IconLink href={LINKS.speakerdeck} label="Speaker Deck" image="icons/speakerdeck.png" />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-8">
        <section id={ID.me} aria-label={t.tabs.me} className="scroll-mt-24 py-6 sm:py-10">
          <Me lang={lang} setLang={setLang} enterAt={entering ? e : null} />
        </section>
        <section id={ID.work} aria-label={t.tabs.work} className="scroll-mt-24 py-6 sm:py-10">
          <Work lang={lang} />
        </section>
        <section id={ID.make} aria-label={t.tabs.make} className="scroll-mt-24 py-6 sm:py-10">
          <Make lang={lang} />
        </section>
        <section id={ID.trip} aria-label={t.tabs.trip} className="scroll-mt-24 py-6 sm:py-10">
          <Trips lang={lang} active />
        </section>
      </main>

      <footer {...e(6)} className={`${e(6).className} relative z-10 mx-auto max-w-6xl px-4 pt-4 pb-[calc(104px+env(safe-area-inset-bottom))] sm:px-8`}>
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

      {/* iOS のタブバーのように、どの画面の幅でも、画面の下に浮かせる */}
      <nav aria-label={pages} className="fixed inset-x-0 bottom-[max(14px,env(safe-area-inset-bottom))] z-30 flex justify-center"><div className="rounded-full bg-[#ebe8e1] p-1.5 shadow-[0_10px_30px_rgba(0,0,0,.14)]">{tabs}</div></nav>

      <GlassToaster title={lang === 'ja' ? 'お知らせ' : 'Notifications'} />
    </div>
  )
}

/* ---------- わたし ---------- */
function Me({ lang, setLang, enterAt }: { lang: Lang; setLang: (l: Lang) => void; enterAt: ((i: number) => { className: string; style?: CSSProperties }) | null }) {
  const t = UI[lang]
  const [depth, setDepth] = useState<Depth>('deep')
  const [size, setSize] = useState(1)
  const at = (i: number) => enterAt?.(i) ?? { className: '', style: undefined }
  const body = ABOUT[lang][depth]
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div {...at(3)}>
        <GlassCard className="rounded-[36px] p-7 sm:p-10">
          <div className="flex items-center gap-5">
            <img src={PROFILE.avatar} alt={lang === 'ja' ? 'あきどんの写真' : 'Photo of Akidon'} className="size-20 rounded-full object-cover sm:size-24" />
            <div className="min-w-0">
              <h1 className="text-[30px] leading-tight font-bold tracking-tight sm:text-[48px]">{PROFILE.name[lang]}</h1>
              <p className="mt-1 text-[15px] text-neutral-600 [word-break:keep-all]">{PROFILE.aka[lang]}</p>
              <p className="mt-2 text-[15px] font-medium text-neutral-800">{PROFILE.role[lang]}</p>
            </div>
          </div>
          <div key={`${lang}-${depth}`} className="swap mt-6 space-y-3" style={{ fontSize: `${17 * SIZES[size].scale}px`, lineHeight: 1.65 }} aria-live="polite">
            {body.map((p) => <p key={p}>{p}</p>)}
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
  const yearLabel = lang === 'en' ? (y.yearEn ?? (y.year === '学生のころ' ? 'Student days' : y.year)) : y.year
  return (
    <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start">
      <aside className="space-y-4 rounded-[28px] bg-white/75 p-5 backdrop-blur sm:p-6">
        <h2 className="text-[22px] font-semibold tracking-tight">{t.timeline}</h2>
        <p className="text-[14px] text-neutral-600">{t.timelineHint}</p>
        <RangeSlider theme="light" label={yearLabel} showValue={false} min={0} max={TIMELINE.length - 1} step={1} value={i} onChange={setI} size="lg" color={ACCENT} />
        <div className="flex justify-between text-[11px] text-neutral-500 tabular-nums" aria-hidden>
          {TIMELINE.map((x) => <span key={x.year}>{x.short ?? (x.year === '学生のころ' ? (lang === 'ja' ? '学生' : 'Uni') : x.year.slice(2))}</span>)}
        </div>
        <div className="border-t border-neutral-900/10 pt-4">
          <p className="text-[12px] font-semibold text-neutral-500">{t.community}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {COMMUNITY.map((c) => <li key={c} className="rounded-full bg-neutral-900/5 px-3 py-1 text-[13px]">{c}</li>)}
          </ul>
        </div>
      </aside>

      <div className="relative">
        <GlassCard className="overflow-hidden rounded-[36px]">
          <div key={i} className="swap">
            {y.photo
              ? <img src={y.photo} alt={y.title[lang]} className="h-56 w-full object-cover sm:h-80" />
              : <div className="flex h-56 items-end bg-[#111] p-7 sm:h-80"><span className="text-[64px] leading-none font-semibold tracking-tight text-white sm:text-[96px]">2027</span></div>}
            <div className="p-7 sm:p-9">
              <p className="text-[15px] font-semibold text-[#0a6cff] tabular-nums">{yearLabel}</p>
              <h3 className="mt-1 text-[28px] leading-tight font-semibold tracking-tight sm:text-[34px]">{y.title[lang]}</h3>
              <p className="mt-3 text-[17px] leading-relaxed text-neutral-700">{y.text[lang]}</p>
              {y.role && <span className="mt-5 inline-block rounded-full bg-neutral-900 px-3 py-1 text-[13px] font-medium text-white">{y.role[lang]}</span>}
            </div>
          </div>
        </GlassCard>
        {y.next && <GlassBadge className="absolute -top-2.5 -right-1 bg-[#0a6cff] text-white">Next</GlassBadge>}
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

      <GlassCard className="overflow-hidden rounded-[36px]">
        <div key={id} className="swap grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="relative flex min-h-56 items-end p-7 sm:min-h-80" style={{ background: `radial-gradient(120% 120% at 0% 0%, ${ACCENT}, #111 70%)` }}>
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
          <RangeSlider theme="light" label={trip.date} showValue={false} min={0} max={TRIPS.length - 1} step={1} value={v} onChange={setV} size="lg" color={ACCENT} />
        </div>
      </div>

      <div className="relative overflow-clip rounded-[36px]">
        <ul className="track flex gap-4" style={{ transform: `translateX(${-offset}px)` }} aria-label={t.trip}>
          {TRIPS.map((x, n) => (
            <li key={x.photo + n} className="shrink-0" style={{ width: PHOTO_W }}>
              <button type="button" onClick={() => setV(n)} tabIndex={active ? 0 : -1} aria-label={`${x.place[lang]}、${x.date}`} aria-current={n === v} className="block w-full rounded-[28px] focus-visible:ring-4 focus-visible:ring-[#3291FF] focus-visible:outline-none">
                <img src={x.photo} alt="" loading="lazy" className={`h-[380px] w-full rounded-[28px] object-cover transition duration-500 ${n === v ? 'scale-100 opacity-100' : 'scale-[.94] opacity-60'}`} />
              </button>
            </li>
          ))}
        </ul>
        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex justify-center sm:inset-x-auto sm:left-6">
          <GlassCard className="pointer-events-auto w-full max-w-xs rounded-[24px] px-5 py-4">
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
function EdgeBlur() {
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
function PhotoWall() {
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
