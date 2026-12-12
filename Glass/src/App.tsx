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
  return phase === 'hello' ? <Hello onDone={done} /> : <Home entering={entering} onReplay={() => { window.scrollTo(0, 0); setEntering(false); setPhase('hello') }} />
}
