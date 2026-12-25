import { useEffect, useRef, useState } from 'react'

import { prefersReducedMotion, watchViewport } from '../browser'
import { TABS, type Tab } from './tabs'

/** 画面の真ん中の線を越えた最後の節。いちばん下まで来たら最後の節 */
function sectionInView(): Tab {
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) return TABS[TABS.length - 1]
  const line = window.innerHeight * 0.5
  return TABS.findLast((t) => (document.getElementById(t)?.getBoundingClientRect().top ?? Infinity) <= line) ?? 'me'
}

/**
 * 画面のどの節にいるか（sectionInView）と、その節へ動かす関数。
 * タブを押して動かしているあいだは、タップしたタブに固定する。固定しないと、なめらかなスクロールの途中で、
 * 通り過ぎる節のタブへ、レンズが一瞬戻ったり動いたりする。固定は、スクロールが止まったあと、
 * 利用者が自分でスクロールしたとき（止まった位置から離れたとき）に外す。
 */
export function useActiveSection(): [Tab, (t: Tab) => void] {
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
    const unwatch = watchViewport(() => {
      const held = lock.current
      if (held) {
        // 止まったあと、自分でスクロールして離れたら外す。それまでは、タップしたタブのまま
        if (held.settledY !== null && Math.abs(window.scrollY - held.settledY) > 8) lock.current = null
        else { setActive(held.tab); if (held.settledY === null) armSettle(); return }
      }
      setActive(sectionInView())
    })
    return () => { unwatch(); window.clearTimeout(settle.current) }
  }, [])

  // 住所の # を、いまの節に合わせる（先頭では付けない）
  useEffect(() => {
    const { hash, pathname, search } = window.location
    const want = active === 'me' ? '' : `#${active}`
    if (hash !== want) window.history.replaceState(null, '', want || pathname + search)
  }, [active])

  const go = (t: Tab) => {
    const el = document.getElementById(t)
    if (!el) return
    lock.current = { tab: t, settledY: null }
    armSettle()
    const behavior = prefersReducedMotion() ? 'auto' : 'smooth'
    if (t === 'me') window.scrollTo({ top: 0, behavior })
    else el.scrollIntoView({ behavior, block: 'start' })
    setActive(t)
  }
  return [active, go]
}
