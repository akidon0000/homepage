import { GlassButton, GlassTabs } from '@/components/liquid-glass'

import { UI, type Lang } from '../content'

type Props = { lang: Lang; setLang: (l: Lang) => void }

// 言語の切り替えの置き方を見比べる。?toggle=a（上のバーの右端）、b（わたしのカードの右上）、c（タブバーの上の丸いボタン）
export type ToggleSpot = 'a' | 'b' | 'c'
export const toggleSpot = (): ToggleSpot => {
  const v = new URLSearchParams(window.location.search).get('toggle')
  return v === 'b' || v === 'c' ? v : 'a'
}

const OPTIONS = [
  { value: 'ja', label: 'JA', 'aria-label': '日本語' },
  { value: 'en', label: 'EN', 'aria-label': 'English' },
] as const

/** 言語の切り替え。日本語と英語は対等なので、オンとオフのスイッチではなく、2 つから選ぶ形にする。高さは隣の丸いボタンと同じ 40px */
export function LangToggle({ lang, setLang }: Props) {
  return <GlassTabs<Lang> aria-label={UI[lang].language} value={lang} onValueChange={setLang} options={OPTIONS} className="[&_[aria-checked=false]]:text-neutral-700" />
}

/** 言語の切り替えを、タブバーの上に浮かぶ丸いボタンにしたもの（?toggle=c） */
export function FloatingLangButton({ lang, setLang }: Props) {
  return (
    <div className="fixed right-4 bottom-[calc(max(14px,env(safe-area-inset-bottom))+84px)] z-30 rounded-full border border-white/70 bg-white/40 p-1 shadow-[0_10px_34px_rgba(0,0,0,.14),inset_0_1px_0_rgba(255,255,255,.9)] backdrop-blur-[14px] backdrop-saturate-[1.7] sm:right-8">
      <GlassButton size="lg" className="w-12 !px-0 font-semibold" aria-label={UI[lang].switchLang} onClick={() => setLang(lang === 'ja' ? 'en' : 'ja')}>
        {lang === 'ja' ? 'EN' : 'JA'}
      </GlassButton>
    </div>
  )
}
