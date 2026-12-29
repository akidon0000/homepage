import { startTransition, useEffect, useRef, useState } from 'react'

import { prefersReducedMotion } from './browser'
import type { Lang } from './content'
import { Hello } from './Hello'
import { Home } from './Home'
import { tabFromHash } from './home/tabs'
import { whenShadersReady } from './shaders'

const SEEN = 'akidon-hello-seen'

// 初めて来たときだけ「こんにちは」から始める。#make のように節を指す住所で来た人は、その節をすぐ見せる。?hello を付けると、いつでも見られる。
const firstVisit = () => {
  if (new URLSearchParams(location.search).has('hello')) return true
  if (tabFromHash()) return false
  try { return !sessionStorage.getItem(SEEN) } catch { return true }
}

/** 最初の言語。ブラウザの言語が日本語なら日本語、ほかは英語 */
const firstLang = (): Lang => (navigator.language.toLowerCase().startsWith('ja') ? 'ja' : 'en')

/**
 * すべてのガラスに、後ろの絵を撮り直させる。ガラスは 1 度撮った絵を使い回すので、見えない間に撮った空の絵のままだと、スクロールするまで白い板に見える。
 * 部品に頼む口はない。画面の大きさが変わると撮り直すので、その知らせを送る。
 */
const retakeGlass = () => window.dispatchEvent(new Event('resize'))

export function App() {
  /** あいさつを見せているか。false ならホーム */
  const [hello, setHello] = useState(firstVisit)
  const [entering, setEntering] = useState(false)
  const [lang, setLang] = useState<Lang>(firstLang)

  // あいさつが描かれ、ガラスのシェーダーができてから、裏のホームを細切れに組み立てる（同時に組み立てると、出だしがかくつく）
  const [built, setBuilt] = useState(!hello)
  useEffect(() => {
    if (built) return
    return whenShadersReady(() => requestAnimationFrame(() => requestAnimationFrame(() => startTransition(() => setBuilt(true)))))
  }, [built])

  useEffect(() => { document.documentElement.lang = lang }, [lang])

  // 画面が切り替わったあとの始末。最初の表示では何もしない
  const shown = useRef(hello)
  useEffect(() => {
    if (shown.current === hello) return
    shown.current = hello
    // フォーカスを新しい画面の頭へ移す（前の画面のボタンと一緒に消えて、読み上げの位置が失われるため）
    document.getElementById(hello ? 'hello-start' : tabFromHash() ?? 'me-title')?.focus({ preventScroll: true })
    if (hello) return
    // 1 回目は波が抜けるころ、2 回目は、要素が流れ込む動き（Home の enter）が終わったあと
    const timers = (prefersReducedMotion() ? [60] : [1000, 1900]).map((ms) => window.setTimeout(retakeGlass, ms))
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [hello])

  const done = () => {
    try { sessionStorage.setItem(SEEN, '1') } catch { /* 保存できなくても進む */ }
    setEntering(true)
    setHello(false)
  }
  const replay = () => {
    window.history.replaceState(null, '', location.pathname + location.search)
    window.scrollTo(0, 0)
    setEntering(false)
    setHello(true)
  }
  // ホームは、あいさつの裏で先に組み立てておく（見えない枠の中）。波の途中で組み立てると、重くて波が固まる。
  // 枠は同じ場所のまま、見た目だけを切り替える（場所を替えると、組み立て直しになる）
  return (
    <>
      <div
        className={hello ? 'invisible fixed inset-0 overflow-hidden' : undefined}
        inert={hello}
        aria-hidden={hello || undefined}
      >
        {(built || !hello) && <Home active={!hello} entering={entering} lang={lang} setLang={setLang} onReplay={replay} />}
      </div>
      {hello && <Hello lang={lang} onDone={done} />}
      {/* dev に出したものは、本番と見分けられるように角に帯を出す（make deploy ENV=dev が VITE_DEPLOY_ENV を渡す） */}
      {import.meta.env.VITE_DEPLOY_ENV === 'dev' && (
        <div className="pointer-events-none fixed top-3 -left-9 z-50 w-32 -rotate-45 bg-orange-600 py-1 text-center text-xs font-bold tracking-widest text-white shadow">DEV</div>
      )}
    </>
  )
}
