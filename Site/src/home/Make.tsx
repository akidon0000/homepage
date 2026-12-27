import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon } from '@hugeicons/core-free-icons'

import { TOOLS, UI, type Lang, type Tool } from '../content'
import { SectionTitle } from './parts'

const TILE = 'group flex h-[340px] flex-col justify-between rounded-[28px] bg-white/80 p-6 backdrop-blur transition-transform duration-300 focus-visible:ring-4 focus-visible:ring-[#3291FF] focus-visible:outline-none'

/** タイルには種類、名前、ひと言だけを載せる（詳しいことはリンク先で読む）。リンクが無いものは、押せない面にする */
function ToolTile({ tool, lang }: { tool: Tool; lang: Lang }) {
  const summary = (
    <div>
      <p className="text-[12px] font-semibold tracking-wide text-[#0a6cff]">{tool.kind}</p>
      <p className="mt-1 text-[30px] leading-[1.1] font-semibold tracking-tight break-words">{tool.name}</p>
      <p className="mt-3 text-[16px] leading-snug text-neutral-600">{tool.text[lang]}</p>
    </div>
  )
  if (!tool.href) return <div className={TILE}>{summary}</div>
  return (
    <a href={tool.href} target="_blank" rel="noopener" aria-label={`${tool.name}、${tool.kind}。${tool.text[lang]}`} className={`${TILE} hover:-translate-y-0.5`}>
      {summary}
      <span className="flex items-center justify-between text-[14px] font-medium text-[#0a6cff]">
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
  return (
    <div className="space-y-5">
      <SectionTitle>{UI[lang].tabs.make}</SectionTitle>
      <ul className="-mx-4 grid snap-x snap-mandatory auto-cols-[78%] grid-flow-col grid-rows-1 gap-3 overflow-x-auto overscroll-x-contain scroll-pl-4 px-4 pb-2 [scrollbar-width:none] sm:-mx-8 sm:auto-cols-[300px] sm:scroll-pl-8 sm:px-8 [&::-webkit-scrollbar]:hidden">
        {TOOLS.map((tool) => <li key={tool.id} className="snap-start"><ToolTile tool={tool} lang={lang} /></li>)}
      </ul>
    </div>
  )
}
