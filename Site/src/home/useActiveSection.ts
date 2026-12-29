import { useEffect, useRef, useState } from 'react'

import { prefersReducedMotion, watchViewport } from '../browser'
import { TABS, tabFromHash, type Tab } from './tabs'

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
 * enabled が false のあいだ（あいさつの裏に隠れているあいだ）は、節の位置が正しく測れないので、何もしない。
 */
export function useActiveSection(enabled: boolean): [Tab, (t: Tab) => void] {
  const [active, setActive] = useState<Tab>(() => tabFromHash() ?? 'me')
  // lock: タップしたタブ。settledY: スクロールが止まった位置（動いている間は null）
  const lock = useRef<{ tab: Tab; settledY: number | null } | null>(null)
  const settle = useRef(0)

  // スクロールが止まった（0.16 秒、動きがない）位置を記録する
  const armSettle = () => {
    window.clearTimeout(settle.current)
    settle.current = window.setTimeout(() => { if (lock.current) lock.current.settledY = window.scrollY }, 160)
  }

  const jump = (t: Tab, behavior: ScrollBehavior) => {
    lock.current = { tab: t, settledY: null }
    armSettle()
    if (t === 'me') window.scrollTo({ top: 0, behavior })
    else document.getElementById(t)?.scrollIntoView({ behavior, block: 'start' })
    setActive(t)
  }

  useEffect(() => {
    if (!enabled) return
    // 住所に #work などが付いていたら、その節から始める
    const start = tabFromHash()
    if (start) jump(start, 'auto')
    else lock.current = null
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
  }, [enabled])

  // 住所の # を、いまの節に合わせる（先頭では付けない）
  useEffect(() => {
    if (!enabled) return
    const { hash, pathname, search } = window.location
    const want = active === 'me' ? '' : `#${active}`
    if (hash !== want) window.history.replaceState(null, '', want || pathname + search)
  }, [active, enabled])

  const go = (t: Tab) => {
    jump(t, prefersReducedMotion() ? 'auto' : 'smooth')
    // ページの中のリンクと同じく、読み上げとキー操作の位置も、その節へ移す
    document.getElementById(t)?.focus({ preventScroll: true })
  }
  return [active, go]
}
