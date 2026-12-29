import { HugeiconsIcon } from '@hugeicons/react'
import { Coffee02Icon } from '@hugeicons/core-free-icons'
import { useState } from 'react'

import { GlassButton } from '@/components/liquid-glass'

import { LINKS, PROFILE, UI, type Lang } from './content'
import { EdgeBlur, PhotoWall } from './home/Backdrop'
import { FloatingLangButton, LangToggle, toggleSpot } from './home/LangToggle'
import { Make } from './home/Make'
import { Me } from './home/Me'
import { SectionTitle } from './home/parts'
import { TabBar } from './home/TabBar'
import type { Tab } from './home/tabs'
import { Timeline } from './home/Timeline'
import { Trips } from './home/Trips'
import { useActiveSection } from './home/useActiveSection'
import { Voices } from './home/Voices'

/** ホーム。節を縦に並べ、タブは「目次」。押すとその節へ飛び、スクロールに合わせてレンズが動く */
export function Home({ active, entering, lang, setLang, onReplay }: { active: boolean; entering: boolean; lang: Lang; setLang: (l: Lang) => void; onReplay: () => void }) {
  const [tab, go] = useActiveSection(active)
  const [spot] = useState(toggleSpot)
  const t = UI[lang]

  // 入りの演出: あいさつからホームに来たときだけ、要素が波と同じ左から順に流れ込む
  const enter = (order: number, className = '') =>
    entering ? { className: `enter-x ${className}`, style: { '--d': `${120 + order * 90}ms` } } : { className }
  // 節の枠。id はタブの名前と同じで、#work などの行き先になる。tabIndex は、飛んだときに読み上げとキーの位置も移すため
  const section = (id: Tab) => ({ id, tabIndex: -1, 'aria-label': t.tabs[id], className: 'scroll-mt-24 py-6 outline-none sm:py-10' })
  const toggle = <LangToggle lang={lang} setLang={setLang} />
  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <PhotoWall />

      <header className="sticky top-0 z-20 px-4 pt-[max(12px,env(safe-area-inset-top))] pb-4 sm:px-8">
        <EdgeBlur />
        <div className="mx-auto flex max-w-6xl items-center gap-x-4">
          <button
            type="button"
            onClick={() => go('me')}
            aria-label={t.top}
            {...enter(0, 'flex min-w-0 cursor-pointer items-center gap-3 rounded-full py-0.5 pr-3 focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none')}
          >
            <img src={PROFILE.avatar} alt="" className="size-9 shrink-0 rounded-full object-cover ring-2 ring-white" />
            <span className="text-[17px] font-semibold tracking-tight">akidon</span>
          </button>
          <div {...enter(2, 'ml-auto flex items-center gap-2')}>
            <GlassButton asChild className="w-10 !px-0">
              <a href={LINKS.sponsors} target="_blank" rel="noopener" aria-label={t.coffee}>
                <HugeiconsIcon icon={Coffee02Icon} />
              </a>
            </GlassButton>
            {spot === 'a' && toggle}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-8">
        <section {...section('me')}>
          <div {...enter(3)}><Me lang={lang} toggle={spot === 'b' && toggle} /></div>
        </section>
        <section {...section('work')}>
          <div {...enter(4, 'space-y-4')}>
            <SectionTitle>{t.tabs.work}</SectionTitle>
            <Timeline lang={lang} />
            <Voices lang={lang} />
          </div>
        </section>
        <section {...section('make')}>
          <Make lang={lang} />
        </section>
        <section {...section('trip')}>
          <Trips lang={lang} />
        </section>
      </main>

      <footer {...enter(6, 'relative z-10 mx-auto max-w-6xl px-4 pt-4 pb-[calc(108px+env(safe-area-inset-bottom))] sm:px-8')}>
        <p className="text-center">
          <GlassButton className="!h-11" onClick={onReplay}>{t.replay}</GlassButton>
        </p>
        <p className="mt-3 text-center text-[12px] text-neutral-700">Copyright © 2026 akidon0000.</p>
      </footer>

      {/* iOS のタブバーのように、どの画面の幅でも、画面の下に浮かせる */}
      <nav aria-label={t.pages} className="fixed inset-x-0 bottom-[max(21px,env(safe-area-inset-bottom))] z-30 flex justify-center px-[21px]">
        <TabBar tab={tab} go={go} lang={lang} />
      </nav>
      {spot === 'c' && <FloatingLangButton lang={lang} setLang={setLang} />}
    </div>
  )
}
