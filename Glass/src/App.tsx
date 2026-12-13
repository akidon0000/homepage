import { useState } from 'react'

import { Hello } from './Hello'
import { Home } from './Home'

const SEEN = 'akidon-hello-seen'

// 初めて来たときだけ「こんにちは」から始める。?hello を付けると、いつでも見られる。
const firstVisit = () => {
  if (new URLSearchParams(location.search).has('hello')) return true
  try { return !sessionStorage.getItem(SEEN) } catch { return true }
}

export function App() {
  const [phase, setPhase] = useState<'hello' | 'home'>(() => (firstVisit() ? 'hello' : 'home'))
  const [entering, setEntering] = useState(false)
  const done = () => {
    try { sessionStorage.setItem(SEEN, '1') } catch { /* 保存できなくても進む */ }
    setEntering(true)
    setPhase('home')
    window.scrollTo(0, 0)
  }
  // ホームは、あいさつの裏で先に組み立てておく（見えない枠の中）。波の途中で組み立てると、重くて波が固まる。
  // 枠は同じ場所のまま、見た目だけを切り替える（場所を替えると、組み立て直しになる）
  const hello = phase === 'hello'
  return (
    <>
      <div
        className={hello ? 'invisible fixed inset-0 overflow-hidden' : undefined}
        inert={hello}
        aria-hidden={hello || undefined}
      >
        <Home entering={entering} onReplay={() => { window.scrollTo(0, 0); setEntering(false); setPhase('hello') }} />
      </div>
      {hello && <Hello onDone={done} />}
    </>
  )
}
