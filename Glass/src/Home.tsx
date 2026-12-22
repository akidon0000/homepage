import { HugeiconsIcon } from '@hugeicons/react'
import { Airplane01Icon, ArrowLeft01Icon, ArrowRight01Icon, Calendar01Icon, Coffee02Icon, Github01Icon, HammerIcon, UserIcon } from '@hugeicons/core-free-icons'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'

import { GlassBadge, GlassButton, GlassButtonGroup, GlassButtonGroupItem, GlassCard, GlassLayer, GlassLens, type GlassOptics, GlassSlideToConfirm } from '@/components/liquid-glass'
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'
import { Switch } from '@/components/liquid-glass/controls/Switch'

import { FILLED_TAB_ICON } from './TabIcons'
import { ACCENT, SWITCH_ON } from './theme'
import reach from './reach.json'
import photoData from './photos.json'
import { ABOUT, EVENTS, LINKS, PROFILE, STAFF, TIMELINE, TOOLS, TRIPS, UI, VOICES, type Duty, type Lang } from './content'

export type Tab = 'me' | 'work' | 'make' | 'trip'
// ページは縦に並べ、タブは「目次」。押すとその節へ飛び、スクロールに合わせてレンズが動く
const TABS: Tab[] = ['me', 'work', 'make', 'trip']
const ID: Record<Tab, string> = { me: 'me', work: 'work', make: 'make', trip: 'trip' }
// タブバーのアイコン（iOS のタブバーと同じく、アイコンと言葉を並べる）
const TAB_ICON = { me: UserIcon, work: Calendar01Icon, make: HammerIcon, trip: Airplane01Icon }
/** 入りの演出: ホームに来たときだけ、要素が右から順に流れ込む */
const enter = (on: boolean, i: number) => (on ? { className: 'enter-x', style: { ['--d' as string]: `${120 + i * 90}ms` } as CSSProperties } : { className: '', style: undefined })

// English のトグルの置き方を見比べる。?toggle=a（上のバーの右端）、b（わたしのカードの右上）、c（タブバーの上の丸いボタン）
type ToggleSpot = 'a' | 'b' | 'c'
const toggleSpot = (): ToggleSpot => {
  const v = new URLSearchParams(window.location.search).get('toggle')
  return v === 'b' || v === 'c' ? v : 'a'
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * 画面のどの節にいるか。上から 50%（画面の真ん中）の線を越えた最後の節。いちばん下まで来たら最後の節。
 * タブを押して動かしているあいだは、タップしたタブに固定する。固定しないと、なめらかなスクロールの途中で、
 * 通り過ぎる節のタブへ、レンズが一瞬戻ったり動いたりする。固定は、スクロールが止まったあと、
 * 利用者が自分でスクロールしたとき（止まった位置から離れたとき）に外す。
 */
function useActiveSection(): [Tab, (t: Tab) => void] {
  const [active, setActive] = useState<Tab>('me')
  // lock: タップしたタブ。settledY: スクロールが止まった位置（動いている間は null）
  const lock = useRef<{ tab: Tab; settledY: number | null } | null>(null)
  const settle = useRef(0)

  // スクロールが止まった（0.16 秒、動きがない）位置を記録する
  const armSettle = () => {
    window.clearTimeout(settle.current)
    settle.current = window.setTimeout(() => { if (lock.current) lock.current.settledY = window.scrollY }, 160)
  }

  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const held = lock.current
      if (held) {
        // 止まったあと、自分でスクロールして離れたら外す。それまでは、タップしたタブのまま
        if (held.settledY !== null && Math.abs(window.scrollY - held.settledY) > 8) lock.current = null
        else { setActive(held.tab); if (held.settledY === null) armSettle(); return }
      }
      const line = window.innerHeight * 0.5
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
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf); window.clearTimeout(settle.current) }
  }, [])
  // 住所の # を、いまの節に合わせる（先頭では付けない）
  useEffect(() => {
    const want = active === 'me' ? window.location.pathname + window.location.search : `#${ID[active]}`
    if (active === 'me' ? window.location.hash : window.location.hash !== want) window.history.replaceState(null, '', want)
  }, [active])
  const go = (t: Tab) => {
    const el = document.getElementById(ID[t])
    if (!el) return
    lock.current = { tab: t, settledY: null }
    armSettle()
    if (t === 'me') window.scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' })
    else el.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' })
    setActive(t)
  }
  return [active, go]
}

export function Home({ entering, onReplay }: { entering: boolean; onReplay: () => void }) {
  const [tab, go] = useActiveSection()
  const [lang, setLang] = useState<Lang>('ja')
  const spot = useMemo(toggleSpot, [])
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
  const toggle = <LangToggle lang={lang} setLang={setLang} />
  const pages = lang === 'ja' ? 'ページ' : 'Pages'
  const tabs = <TabBar tab={tab} go={go} label={pages} t={t} />
  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <PhotoWall />

      <header className="sticky top-0 z-20 border-b border-black/5 bg-[#f4f2ee]/55 px-4 pt-[max(12px,env(safe-area-inset-top))] pb-4 sm:px-8">
        <EdgeBlur />
        <div className="mx-auto flex max-w-6xl items-center gap-x-4">
          <button
            type="button"
            {...e(0)}
            onClick={onReplay}
            aria-label={lang === 'ja' ? 'akidon、最初のあいさつをもう一度' : 'akidon, replay the greeting'}
            className={`${e(0).className} flex min-w-0 cursor-pointer items-center gap-3 rounded-full py-0.5 pr-3 focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:outline-none`}
          >
            <img src={PROFILE.avatar} alt="" className="size-9 shrink-0 rounded-full object-cover ring-2 ring-white" />
            <span className="text-[17px] font-semibold tracking-tight">akidon</span>
          </button>
          <div {...e(2)} className={`${e(2).className} ml-auto flex items-center gap-2`}>
            <GlassButton asChild className="w-10 !px-0" aria-label={lang === 'ja' ? 'コーヒーをおごる（GitHub Sponsors）' : 'Buy me a coffee (GitHub Sponsors)'}>
              <a href={LINKS.sponsors} target="_blank" rel="noopener" aria-label={lang === 'ja' ? 'コーヒーをおごる（GitHub Sponsors）' : 'Buy me a coffee (GitHub Sponsors)'}>
                <HugeiconsIcon icon={Coffee02Icon} />
              </a>
            </GlassButton>
            {spot === 'a' && toggle}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-8">
        <section id={ID.me} aria-label={t.tabs.me} className="scroll-mt-24 py-6 sm:py-10">
          <Me lang={lang} toggle={spot === 'b' ? toggle : null} enterAt={entering ? e : null} />
        </section>
        <section id={ID.work} aria-label={t.tabs.work} className="scroll-mt-24 py-6 sm:py-10">
          <Work lang={lang} />
        </section>
        <section id="voices" aria-label={t.voices} className="scroll-mt-24 py-6 sm:py-10">
          <Voices lang={lang} />
        </section>
        <section id="organizing" aria-label={t.organizing} className="scroll-mt-24 py-6 sm:py-10">
          <Organizing lang={lang} />
        </section>
        <section id={ID.make} aria-label={t.tabs.make} className="scroll-mt-24 py-6 sm:py-10">
          <Make lang={lang} />
        </section>
        <section id={ID.trip} aria-label={t.tabs.trip} className="scroll-mt-24 py-6 sm:py-10">
          <Trips lang={lang} />
        </section>
      </main>

      <footer {...e(6)} className={`${e(6).className} relative z-10 mx-auto max-w-6xl px-4 pt-4 pb-[calc(108px+env(safe-area-inset-bottom))] sm:px-8`}>
        <p className="text-center text-[12px] text-neutral-500">Copyright © 2026 akidon0000.</p>
      </footer>

      {/* iOS のタブバーのように、どの画面の幅でも、画面の下に浮かせる */}
      <nav aria-label={pages} className="fixed inset-x-0 bottom-[max(21px,env(safe-area-inset-bottom))] z-30 flex justify-center px-[21px]">{tabs}</nav>

      {spot === 'c' && (
        <div className="fixed right-4 bottom-[calc(max(14px,env(safe-area-inset-bottom))+84px)] z-30 rounded-full border border-white/70 bg-white/40 p-1 shadow-[0_10px_34px_rgba(0,0,0,.14),inset_0_1px_0_rgba(255,255,255,.9)] backdrop-blur-[14px] backdrop-saturate-[1.7] sm:right-8">
          <GlassButton size="lg" className="w-12 !px-0 font-semibold" aria-label={lang === 'ja' ? 'English にする' : '日本語にする'} aria-pressed={lang === 'en'} onClick={() => setLang(lang === 'ja' ? 'en' : 'ja')}>
            {lang === 'ja' ? 'EN' : 'JA'}
          </GlassButton>
        </div>
      )}

    </div>
  )
}

/* ---------- わたし ---------- */
function Me({ lang, toggle, enterAt }: { lang: Lang; toggle: ReactNode; enterAt: ((i: number) => { className: string; style?: CSSProperties }) | null }) {
  const t = UI[lang]
  const at = (i: number) => enterAt?.(i) ?? { className: '', style: undefined }
  const body = ABOUT[lang]
  return (
    <div className="grid gap-6">
      <div {...at(3)}>
        <GlassCard className="rounded-[36px] p-7 sm:p-10">
          {toggle && <div className="-mt-1 mb-4 flex justify-end sm:-mt-3">{toggle}</div>}
          <div className="flex items-center gap-5">
            <img src={PROFILE.avatar} alt={lang === 'ja' ? 'あきどんの写真' : 'Photo of Akidon'} className="size-20 rounded-full object-cover sm:size-24" />
            <div className="min-w-0">
              <h1 className="text-[30px] leading-tight font-bold tracking-tight sm:text-[48px]">{PROFILE.name[lang]}</h1>
              <p className="mt-1 text-[15px] text-neutral-700 [word-break:keep-all]">{PROFILE.aka[lang]}</p>
              <p className="mt-2 text-[15px] text-neutral-700">{PROFILE.role[lang]}</p>
            </div>
          </div>
          <div key={lang} className="swap mt-6 space-y-3 text-[17px] leading-[1.65]" aria-live="polite">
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

    </div>
  )
}

/* ---------- 活動（年表） ---------- */
function Work({ lang }: { lang: Lang }) {
  const t = UI[lang]
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const y = TIMELINE[i]
  const go = (n: number) => {
    const to = Math.min(TIMELINE.length - 1, Math.max(0, n))
    if (to === i) return
    setDir(to > i ? 1 : -1)
    setI(to)
  }
  const yearLabel = lang === 'en' ? (y.yearEn ?? (y.year === '学生のころ' ? 'Student days' : y.year)) : y.year
  // スワイプで隣のカードへ。左へ払うと次（新しい年）、右へ払うと前。縦のスクロールは邪魔しない（touch-action: pan-y）
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const onSwipeEnd = (e: React.PointerEvent) => {
    const s0 = swipe.current
    swipe.current = null
    if (!s0) return
    const dx = e.clientX - s0.x
    const dy = e.clientY - s0.y
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(i + (dx < 0 ? 1 : -1))
  }
  return (
    <div className="relative">
      <section className="space-y-4 rounded-[28px] bg-white/75 p-5 backdrop-blur sm:p-6">
        <h2 className="text-[22px] font-semibold tracking-tight">{t.timeline}</h2>
        {/* スライダーの上に、その年の中身が出る。高さは固定で、年を変えても動かない */}
        <div
          className="relative touch-pan-y select-none"
          onPointerDown={(e) => { swipe.current = { x: e.clientX, y: e.clientY } }}
          onPointerUp={onSwipeEnd}
          onPointerCancel={() => { swipe.current = null }}
        >
          <div key={i} className={`overflow-hidden rounded-[22px] bg-white/70 ${dir > 0 ? 'swap-next' : 'swap-prev'}`}>
            {y.photo
              ? <img src={y.photo} alt={y.title[lang]} draggable={false} data-tone="mixed" className="h-44 w-full object-cover sm:h-72" />
              : <div data-tone="dark" className="flex h-44 items-end bg-[#111] p-6 sm:h-72"><span className={`leading-none font-semibold tracking-tight text-white ${yearLabel.length > 6 ? 'text-[36px] sm:text-[56px]' : 'text-[56px] sm:text-[96px]'}`}>{yearLabel}</span></div>}
            <div className={`overflow-hidden p-5 sm:p-7 ${lang === 'ja' ? 'h-[232px]' : 'h-[318px] sm:h-[260px]'}`}>
              <p className="text-[14px] font-semibold text-[#0a6cff] tabular-nums">{yearLabel}</p>
              <h3 className="mt-1 text-[24px] leading-tight font-semibold tracking-tight sm:text-[30px]">{y.title[lang]}</h3>
              <p className="mt-2 text-[16px] leading-relaxed text-neutral-700">{y.text[lang]}</p>
              {y.role && <span className="mt-4 inline-block rounded-full bg-neutral-900 px-3 py-1 text-[13px] font-medium text-white">{y.role[lang]}</span>}
            </div>
          </div>
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              type="button"
              aria-label={d < 0 ? (lang === 'ja' ? '前の年' : 'Previous') : (lang === 'ja' ? '次の年' : 'Next')}
              disabled={i + d < 0 || i + d > TIMELINE.length - 1}
              onClick={() => go(i + d)}
              className={`absolute top-44 grid size-8 sm:top-72 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-neutral-900 shadow-[0_4px_14px_rgba(0,0,0,.18),inset_0_0_0_1px_rgba(255,255,255,.8)] backdrop-blur-md transition duration-200 ease-out hover:bg-white active:scale-90 disabled:pointer-events-none disabled:opacity-0 ${d < 0 ? 'left-2' : 'right-2'}`}
            >
              <HugeiconsIcon icon={d < 0 ? ArrowLeft01Icon : ArrowRight01Icon} size={18} />
            </button>
          ))}
        </div>
        <div className="flex items-start gap-3">
          <span className="mt-[34px] shrink-0 text-[12px] text-neutral-500" aria-hidden>{lang === 'ja' ? '昔' : 'Old'}</span>
          <div className="min-w-0 flex-1 [&>*]:max-w-none">
            <RangeSlider theme="light" label={yearLabel} showValue={false} min={0} max={TIMELINE.length - 1} step={1} value={i} onChange={go} size="sm" restFrost={0} color="#6b6b70" />
            {/* 目盛りの点。ガラスの玉の中心は、両端で 16.5px 内側に止まり、その間を等間隔に動く（RangeSlider の LOCAL PATCH）。点も同じ範囲に等間隔で置く */}
            <div className="relative -mt-1 h-3" aria-hidden>
              {TIMELINE.map((x, k) => (
                <span key={x.year} className="absolute top-0 size-[5px] -translate-x-1/2 rounded-full bg-neutral-900/45" style={{ left: `calc(16.5px + ${k / (TIMELINE.length - 1)} * (100% - 33px))` }} />
              ))}
            </div>
          </div>
          <span className="mt-[34px] shrink-0 text-right text-[12px] text-neutral-500" aria-hidden>{lang === 'ja' ? '今' : 'New'}</span>
        </div>
      </section>
      {y.next && <GlassBadge className="absolute -top-2.5 -right-1 bg-[#0a6cff] text-white">Next</GlassBadge>}
    </div>
  )
}

/* ---------- 登壇と記事 ---------- */
// 種類を選ぶと、新しい順に 3 件。残りは「ほかも見る」で開く。
// 反響の数字は Tools/collect_reach.py が reach.json に書く（取れなかった分、0 の分は出さない）
type Reach = Record<string, { likes?: number; bookmarks?: number; views?: number }>
const VOICES_SHOWN = 3
function Voices({ lang }: { lang: Lang }) {
  const t = UI[lang]
  const [gid, setGid] = useState(VOICES[0].id)
  const [open, setOpen] = useState(false)
  const g = VOICES.find((x) => x.id === gid)!
  const rest = g.items.length - VOICES_SHOWN
  const items = open ? g.items : g.items.slice(0, VOICES_SHOWN)
  return (
    <div className="space-y-4 rounded-[28px] bg-white/75 p-5 backdrop-blur sm:p-6">
      <h2 className="text-[22px] font-semibold tracking-tight">{t.voices}</h2>
      <div>
        <GlassButtonGroup aria-label={t.voices} size="md" className="w-full !gap-0.5">
          {VOICES.map((x) => (
            <GlassButtonGroupItem key={x.id} aria-pressed={x.id === gid} onClick={() => { setGid(x.id); setOpen(false) }} className={`flex-auto !px-0.5 text-[11.5px] whitespace-nowrap sm:text-[14px] ${x.id === gid ? 'font-semibold' : 'text-neutral-600'}`}>
              {t.voiceGroups[x.id]}
            </GlassButtonGroupItem>
          ))}
        </GlassButtonGroup>
      </div>
      <ul key={gid} className="swap min-h-[266px] divide-y divide-neutral-900/10">
        {items.map((x) => (
          <li key={x.href}>
            <a href={x.href} target="_blank" rel="noreferrer" className="flex gap-4 py-3 transition-colors hover:text-[#0a6cff]">
              <span className="w-[4.5rem] shrink-0 pt-0.5 text-[13px] text-neutral-500 tabular-nums">{x.date.replace('-', '/')}</span>
              <span className="min-w-0">
                <span className="line-clamp-2 min-h-[2.75em] text-[16px] leading-snug font-medium">{x.title}</span>
                <span className="mt-0.5 flex gap-x-3 text-[12px] text-neutral-500 [&>span]:shrink-0">
                  {x.source && <span className="!shrink min-w-0 truncate">{x.source}</span>}
                  {(reach as Reach)[x.deck ?? x.href]?.views && <span>{(reach as Reach)[x.deck ?? x.href].views!.toLocaleString()} views</span>}
                  {(reach as Reach)[x.deck ?? x.href]?.likes && <span aria-label={`いいね ${(reach as Reach)[x.deck ?? x.href].likes}`}>♥ {(reach as Reach)[x.deck ?? x.href].likes}</span>}
                  {(reach as Reach)[x.deck ?? x.href]?.bookmarks && <span aria-label={`ブックマーク ${(reach as Reach)[x.deck ?? x.href].bookmarks}`}>B! {(reach as Reach)[x.deck ?? x.href].bookmarks}</span>}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      {/* 「ほかも見る」が無い切り替えでも、同じ高さを取る */}
      {rest <= 0 && <span aria-hidden className="block h-6" />}
      {rest > 0 && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="text-[14px] font-medium text-[#0a6cff] transition-opacity hover:opacity-70">
          {open ? t.voiceLess : `${t.voiceMore}（${rest}）`}
        </button>
      )}
    </div>
  )
}

/* ---------- スタッフと運営 ---------- */
function DutyList({ title, items, lang }: { title: string; items: Duty[]; lang: Lang }) {
  return (
    <div>
      <h3 className="text-[15px] font-semibold tracking-tight text-neutral-700">{title}</h3>
      <ul className="mt-1 divide-y divide-neutral-900/10">
        {items.map((x) => (
          <li key={x.title}>
            <a href={x.href} target="_blank" rel="noreferrer" className="flex items-baseline gap-4 py-3 transition-colors hover:text-[#0a6cff]">
              <span className="w-[4.5rem] shrink-0 text-[13px] text-neutral-500 tabular-nums">{x.date.replace('-', '/')}</span>
              <span className="min-w-0">
                <span className="block text-[16px] leading-snug font-medium">{x.title}</span>
                <span className="mt-0.5 block text-[12px] text-neutral-500">{x.role[lang]}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
function Organizing({ lang }: { lang: Lang }) {
  const t = UI[lang]
  return (
    <div className="space-y-5 rounded-[28px] bg-white/75 p-5 backdrop-blur sm:p-6">
      <h2 className="text-[22px] font-semibold tracking-tight">{t.organizing}</h2>
      <DutyList title={t.staffTitle} items={STAFF} lang={lang} />
      <DutyList title={t.eventsTitle} items={EVENTS} lang={lang} />
    </div>
  )
}

/* ---------- つくる ---------- */
function Make({ lang }: { lang: Lang }) {
  const t = UI[lang]
  // 作ったものは増えていく。iOS のストアのように、角の丸いタイルを横に並べ、次のタイルを少し見せて、スナップで止める。
  // タイルには種類、名前、ひと言だけを載せる（詳しいことはリンク先で読む）
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[22px] font-semibold tracking-tight">{t.make}</h2>
        <p className="mt-1 text-[14px] text-neutral-600">{t.makeHint}</p>
      </div>
      <ul className="-mx-4 grid snap-x snap-mandatory auto-cols-[78%] grid-flow-col grid-rows-1 gap-3 overflow-x-auto overscroll-x-contain scroll-pl-4 px-4 pb-2 [scrollbar-width:none] sm:-mx-8 sm:auto-cols-[300px] sm:scroll-pl-8 sm:px-8 [&::-webkit-scrollbar]:hidden">
        {TOOLS.map((tool) => {
          const Tag = (tool.href ? 'a' : 'div') as 'a' // リンクが無いものは、押せない面にする
          return (
          <li key={tool.id} className="snap-start">
            <Tag
              {...(tool.href ? { href: tool.href, target: '_blank', rel: 'noopener', 'aria-label': `${tool.name}、${tool.kind}。${tool.text[lang]}` } : {})}
              className={`group flex h-[340px] flex-col justify-between rounded-[28px] bg-white/80 p-6 backdrop-blur transition-transform duration-300 focus-visible:ring-4 focus-visible:ring-[#3291FF] focus-visible:outline-none ${tool.href ? 'hover:-translate-y-0.5' : ''}`}
            >
              <div>
                <p className="text-[12px] font-semibold tracking-wide text-[#0a6cff]">{tool.kind}</p>
                <p className="mt-1 text-[30px] leading-[1.1] font-semibold tracking-tight break-words">{tool.name}</p>
                <p className="mt-3 text-[16px] leading-snug text-neutral-600">{tool.text[lang]}</p>
              </div>
              {tool.href && (
                <span className="flex items-center justify-between text-[14px] font-medium text-[#0a6cff]">
                  {tool.cta?.[lang] ?? t.github}
                  <span className="grid size-9 place-items-center rounded-full bg-neutral-900 text-white transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden>
                    <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
                  </span>
                </span>
              )}
            </Tag>
          </li>
        )})}
      </ul>
    </div>
  )
}

/* ---------- 旅（X に投稿した写真のフォトライブラリ） ---------- */
// 写真は X の自分の投稿から集めたもの（Glass/src/photos.json、[投稿の id, 日付, 画像の id]、新しい順）。
// 3 行の格子を縦の列で並べ、横にそのままスクロールできる。3 列ごとに止まるので、見た目は 3×3 のページになる。
const PHOTOS = photoData as [string, string, string][]
const PER_PAGE = 9
const thumb = (m: string, size: 'small' | 'large') => `https://pbs.twimg.com/media/${m}?format=jpg&name=${size}`
function Trips({ lang }: { lang: Lang }) {
  const t = UI[lang]
  const [open, setOpen] = useState<number | null>(null)
  const [page, setPage] = useState(0)
  const rail = useRef<HTMLUListElement>(null)
  const pages = Math.ceil(PHOTOS.length / PER_PAGE)
  const slide = (d: number) => { const r = rail.current; if (r) r.scrollBy({ left: d * r.clientWidth, behavior: 'smooth' }) }
  const step = (d: number) => setOpen((o) => (o === null ? o : Math.min(PHOTOS.length - 1, Math.max(0, o + d))))
  useEffect(() => {
    if (open === null) return
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowLeft') step(-1)
      if (e.key === 'ArrowRight') step(1)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [open])
  const cur = open === null ? null : PHOTOS[open]
  const day = (d: string) => d.replaceAll('-', '/')
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[22px] font-semibold tracking-tight">{t.trip}</h2>
        <p className="mt-1 text-[14px] text-neutral-600">{t.tripHint}</p>
      </div>
      <div className="mx-auto max-w-[560px] rounded-[28px] bg-white/75 p-2 backdrop-blur sm:p-3">
        <div className="relative">
          <ul
            ref={rail}
            onScroll={(e) => setPage(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            className="grid snap-x snap-mandatory auto-cols-[calc((100%-4px)/3)] grid-flow-col grid-rows-3 gap-0.5 overflow-x-auto overscroll-x-contain rounded-[20px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label={t.trip}
          >
            {PHOTOS.map(([post, date, media], n) => (
              <li key={media} className={`aspect-square ${n % 3 === 0 ? 'snap-start' : ''}`}>
                <button type="button" onClick={() => setOpen(n)} aria-label={day(date)} className="group block size-full overflow-hidden focus-visible:ring-4 focus-visible:ring-[#3291FF] focus-visible:outline-none focus-visible:ring-inset">
                  <img src={thumb(media, 'small')} alt="" loading="lazy" decoding="async" data-tone="mixed" className="size-full object-cover transition duration-300 group-hover:scale-105" />
                </button>
              </li>
            ))}
          </ul>
          {([-1, 1] as const).map((d) => (
            <button key={d} type="button" aria-label={d < 0 ? (lang === 'ja' ? '前の写真' : 'Previous') : (lang === 'ja' ? '次の写真' : 'Next')} disabled={d < 0 ? page <= 0 : page >= pages - 1} onClick={() => slide(d)} className={`absolute top-1/2 hidden size-9 -translate-y-1/2 place-items-center rounded-full bg-white/85 shadow backdrop-blur transition disabled:pointer-events-none disabled:opacity-0 sm:grid ${d < 0 ? 'left-2' : 'right-2'}`}>
              <HugeiconsIcon icon={d < 0 ? ArrowLeft01Icon : ArrowRight01Icon} size={18} />
            </button>
          ))}
        </div>
        <p className="pt-2 text-center text-[12px] text-neutral-500 tabular-nums" aria-hidden>{Math.min(page + 1, pages)} / {pages}</p>
        <div className="px-1 pt-2 pb-1">
          <GlassSlideToConfirm size="md" successLabel={t.following} resetAfter={2400} onConfirm={() => { window.open(LINKS.x, '_blank', 'noopener') }}>
            {t.follow}
          </GlassSlideToConfirm>
        </div>
      </div>

      {cur && open !== null && (
        <div role="dialog" aria-modal="true" aria-label={day(cur[1])} className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-md" onClick={() => setOpen(null)}>
          <div key={open} className="swap relative w-full max-w-xl overflow-hidden rounded-[28px] bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <img src={thumb(cur[2], 'large')} alt="" className="max-h-[66vh] w-full bg-neutral-100 object-contain" />
            <div className="flex items-center justify-between gap-3 p-4">
              <p className="text-[14px] text-neutral-600 tabular-nums">{day(cur[1])}</p>
              <a href={`https://x.com/${LINKS.x.split('/').pop()}/status/${cur[0]}`} target="_blank" rel="noopener" className="text-[14px] text-[#0a6cff] underline-offset-2 hover:underline">{lang === 'ja' ? 'X の投稿を見る' : 'View on X'} ›</a>
            </div>
            <button type="button" aria-label={lang === 'ja' ? '閉じる' : 'Close'} onClick={() => setOpen(null)} className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-white/85 text-lg shadow backdrop-blur">×</button>
            {([-1, 1] as const).map((d) => (
              <button key={d} type="button" aria-label={d < 0 ? (lang === 'ja' ? '新しい写真' : 'Newer') : (lang === 'ja' ? '古い写真' : 'Older')} disabled={open + d < 0 || open + d > PHOTOS.length - 1} onClick={() => step(d)} className={`absolute top-[30vh] grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/85 shadow backdrop-blur transition active:scale-90 disabled:pointer-events-none disabled:opacity-0 ${d < 0 ? 'left-3' : 'right-3'}`}>
                <HugeiconsIcon icon={d < 0 ? ArrowLeft01Icon : ArrowRight01Icon} size={20} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------- 部品 ---------- */
/** 下のタブバーの見た目。後ろの明るさ（light、写真などの mixed、dark）に合わせて、面と文字の色を替える */
type Tone = 'light' | 'mixed' | 'dark'
const SKIN: Record<Tone, { bar: string; idle: string; on: string; travel: string; highlight: string }> = {
  // iOS 26 のタブバーに寄せる: 面は一枚のすりガラス。縁は細い白い線だけで、外側にぼかしの輪は付けない。選ばれた所は、ぼかさず、わずかに沈める
  light: { bar: 'bg-white/45 shadow-[inset_0_0_16px_rgba(255,255,255,.6),inset_0_-1px_2px_rgba(0,0,0,.07)]', idle: 'text-neutral-800 hover:text-neutral-900', on: 'text-neutral-900', travel: '[[data-glass-traveling]_&]:text-neutral-500', highlight: 'bg-[rgba(120,120,128,.16)] shadow-[inset_0_0_0_1px_rgba(255,255,255,.35)]' },
  // 写真など、明るさがまちまちの後ろ: 白を少し濃くして、どの色の上でも読めるようにする
  mixed: { bar: 'bg-white/60 shadow-[inset_0_0_16px_rgba(255,255,255,.6),inset_0_-1px_2px_rgba(0,0,0,.08)]', idle: 'text-neutral-800 hover:text-neutral-900', on: 'text-neutral-900', travel: '[[data-glass-traveling]_&]:text-neutral-500', highlight: 'bg-[rgba(70,76,110,.24)] shadow-[inset_0_0_0_1px_rgba(255,255,255,.25)]' },
  dark: { bar: 'bg-white/60 shadow-[inset_0_0_16px_rgba(255,255,255,.6),inset_0_-1px_2px_rgba(0,0,0,.08)]', idle: 'text-neutral-800 hover:text-neutral-900', on: 'text-neutral-900', travel: '[[data-glass-traveling]_&]:text-neutral-500', highlight: 'bg-[rgba(70,76,110,.24)] shadow-[inset_0_0_0_1px_rgba(255,255,255,.25)]' },
}

/**
 * タブバーの後ろにあるものの明るさ。data-tone="dark" か "mixed" の印が付いた所と、バーの重なる面積で決める。
 * 暗い所が 4 割以上なら dark、暗い所と写真の所とで 3 割以上なら mixed、それ以外は light。
 */
function useToneBehind(ref: RefObject<HTMLElement | null>): Tone {
  const [tone, setTone] = useState<Tone>('light')
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const bar = ref.current?.getBoundingClientRect()
      if (!bar) return
      const area = bar.width * bar.height
      const sum = { dark: 0, mixed: 0 }
      document.querySelectorAll<HTMLElement>('[data-tone]').forEach((n) => {
        const r = n.getBoundingClientRect()
        const w = Math.min(r.right, bar.right) - Math.max(r.left, bar.left)
        const h = Math.min(r.bottom, bar.bottom) - Math.max(r.top, bar.top)
        if (w > 0 && h > 0) sum[n.dataset.tone === 'dark' ? 'dark' : 'mixed'] += w * h
      })
      setTone(sum.dark / area > 0.4 ? 'dark' : (sum.dark + sum.mixed) / area > 0.3 ? 'mixed' : 'light')
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf) }
  }, [ref])
  return tone
}

/** タブバーのガラス。録画の iOS に合わせて、後ろの絵は縁で曲がり、面は白っぽく、細い明るい縁の線が回る */
const BAR_TINT: Record<Tone, number> = { light: 0.3, mixed: 0.5, dark: 1 }
const BAR_SHADOW = '0 10px 30px rgba(0, 0, 0, 0.13)'
const BAR_OPTICS: GlassOptics = {
  // radial: 縁から中心へ吸い付く。曲がりを大きくして、縁に入ったばかりの絵が折り返して（上下が反転して）映るようにする
  bendMode: 'radial',
  borderColor: '#ffffff',
  borderAlpha: 0.7,
  borderWidth: 1,
  outlineAlpha: 0,
  // 縁の帯は、ぼかさずくっきり曲げる。中央だけをぼかす（録画の iOS は、縁に入った文字がくっきり歪み、中央では柔らかく読める）
  frostMix: 0.9,
  frostEdge: 0,
  clearBlur: 1.2,
  clearBlurEdge: 0.3,
  saturation: 1,
  refraction: 1.6,
  // 縁から 8px は、縁の外の絵を縁で折り返して（上下反転して）見せる。その内側は、反転せずそのまま
  fold: 8,
  bendDepth: 0.6,
  bendCurve: 10,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
}

/**
 * 下のタブバー。iOS と同じく、アイコンの下に言葉を置く縦並びにする。
 * GlassTabs は項目の高さが固定なので、自前の並びに、ガラスのレンズ（GlassLens）だけを付ける。
 * レンズの決まり: 入れ物は relative isolate で data-glass-host、最初の子が GlassLens、項目は role="tab"、選ばれた項目の中に data-glass-highlight。
 */
function TabBar({ tab, go, label, t }: { tab: Tab; go: (t: Tab) => void; label: string; t: (typeof UI)[Lang] }) {
  const ref = useRef<HTMLDivElement>(null)
  const tone = useToneBehind(ref)
  const skin = SKIN[tone]
  const move = (from: number, step: number) => {
    const next = TABS[(from + step + TABS.length) % TABS.length]
    go(next)
    requestAnimationFrame(() => document.getElementById(`tab-${next}`)?.focus())
  }
  return (
    <div className="relative w-full max-w-[400px]">
      {/* 面は本物のガラス（GlassLayer）。縁で後ろの絵が曲がる。描画できるまで、と WebGL2 が無いときは、CSS の面が代わりに出る */}
      <div ref={ref} data-glass-host="" className={`relative isolate rounded-full backdrop-blur-[6px] backdrop-brightness-[1.05] backdrop-saturate-[1.3] transition-[background-color] duration-300 ${skin.bar}`}>
        {/* ガラスの層は、入れ物の最初の子 */}
        <GlassLayer material="clear" tint={BAR_TINT[tone]} blur={6} swell={false} slack={{ y: 16 }} optics={import.meta.env.DEV ? { ...BAR_OPTICS, ...(window as unknown as { __BAR?: GlassOptics }).__BAR } : BAR_OPTICS} />
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ zIndex: -2, boxShadow: BAR_SHADOW }} />
        <div role="tablist" aria-label={label} data-glass-host="" className="relative isolate flex w-full items-center rounded-full p-1">
        <GlassLens value={tab} />
        {TABS.map((v, i) => {
          const selected = v === tab
          return (
            <button
              key={v}
              id={`tab-${v}`}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => go(v)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') { e.preventDefault(); move(i, 1) }
                if (e.key === 'ArrowLeft') { e.preventDefault(); move(i, -1) }
              }}
              className={`relative inline-flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-full py-1.5 text-[10px] leading-none font-semibold whitespace-nowrap transition-colors duration-200 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] sm:text-[11px] [&_svg]:size-[26px] [&_svg]:shrink-0 [[data-glass-moving]_&]:transition-none ${
                selected ? `${skin.on} ${skin.travel}` : skin.idle
              }`}
            >
              {selected && <span aria-hidden data-glass-highlight="" className={`absolute inset-0 rounded-full ${skin.highlight} [[data-glass-moving]_&]:opacity-0`} />}
              <span className="relative z-20 flex">{selected ? (() => { const Filled = FILLED_TAB_ICON[v]; return <Filled /> })() : <HugeiconsIcon icon={TAB_ICON[v]} />}</span>
              <span className="relative z-20">{t.tabs[v]}</span>
            </button>
          )
        })}
        </div>
      </div>
    </div>
  )
}

/** 言語の切り替え。小さなトグルボタンに「EN」を添える。押すとページ全体が英語になる */
function LangToggle({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <div title={lang === 'ja' ? 'English にする' : '日本語にする'}>
      <Switch theme="light" size="sm" color={SWITCH_ON} labelSide="left" label="EN" checked={lang === 'en'} onChange={(on) => setLang(on ? 'en' : 'ja')} />
    </div>
  )
}

/** アイコンだけのリンク。GitHub と X は線のアイコン、note と Speaker Deck はそれぞれのサイトのアイコンの画像を使う */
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
