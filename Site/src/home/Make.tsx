import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'

import { langOf, TOOLS, UI, type Lang, type Tool } from '../content'
import { RAIL, SectionTitle, SideArrows, SURFACE, useRail } from './parts'

// 高さは下限だけを決める。文字を大きくしても切れず、並んだタイルは、いちばん高いものにそろう
const TILE = `group flex h-full min-h-[340px] flex-col justify-between gap-6 ${SURFACE} p-6 transition-transform duration-300 focus-visible:ring-4 focus-visible:ring-focus focus-visible:outline-none focus-visible:ring-inset`

/** タイルには種類、名前、ひと言だけを載せる（詳しいことはリンク先で読む）。リンクが無いものは、押せない面にして、詳しいことをその場に書く */
function ToolTile({ tool, lang }: { tool: Tool; lang: Lang }) {
  const summary = (
    <div>
      <p className="text-[12px] font-semibold tracking-wide text-link">{tool.kind}</p>
      <p lang={langOf(tool.name)} className="mt-1 text-[30px] leading-[1.1] font-semibold tracking-tight break-words">{tool.name}</p>
      <p className="mt-3 text-[16px] leading-snug text-neutral-600">{tool.text[lang]}</p>
    </div>
  )
  if (!tool.href) return <div className={TILE}>{summary}<p className="text-[14px] leading-relaxed text-neutral-600">{tool.detail[lang]}</p></div>
  return (
    <a href={tool.href} target="_blank" rel="noopener" className={`${TILE} hover:-translate-y-0.5`}>
      {summary}
      <span className="flex items-center justify-between text-[14px] font-medium text-link">
        {tool.cta?.[lang] ?? UI[lang].github}
        <span className="grid size-9 place-items-center rounded-full bg-neutral-900 text-white transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden>
          <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
        </span>
      </span>
    </a>
  )
}

/** つくる。作ったものは増えていく。iOS のストアのように、角の丸いタイルを横に並べ、次のタイルを少し見せて、スナップで止める */
export function Make({ lang }: { lang: Lang }) {
  const t = UI[lang]
  const { ref, read, go, canGo } = useRail<HTMLUListElement>()
  return (
    <div className="space-y-5">
      <SectionTitle>{t.tabs.make}</SectionTitle>
      <div className="relative">
        <ul ref={ref} onScroll={read} className={`${RAIL} -mx-4 auto-cols-[78%] grid-rows-1 gap-3 scroll-pl-4 px-4 pb-2 sm:-mx-8 sm:auto-cols-[300px] sm:scroll-pl-8 sm:px-8`}>
          {TOOLS.map((tool) => <li key={tool.id} className="snap-start"><ToolTile tool={tool} lang={lang} /></li>)}
        </ul>
        <SideArrows labels={t.makeArrows} canGo={canGo} go={go} sides={['-left-4', '-right-4']} className="top-1/2 hidden size-11 sm:block" />
      </div>
    </div>
  )
}
