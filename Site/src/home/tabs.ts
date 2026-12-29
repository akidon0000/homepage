export type Tab = 'me' | 'work' | 'make' | 'trip'
/** タブの並び。ページの節の並びと同じで、タブの名前がそのまま節の id（#work など）になる */
export const TABS: Tab[] = ['me', 'work', 'make', 'trip']
/** 住所の # が指す節。なければ undefined */
export const tabFromHash = (): Tab | undefined => TABS.find((t) => t === window.location.hash.slice(1))
