/** 動きを減らす設定になっているか */
export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** スクロールと画面の大きさの変化を、1 フレームに 1 回だけ read に伝える。始めにも 1 回呼ぶ。戻り値は後片付け */
export function watchViewport(read: () => void): () => void {
  let raf = 0
  const on = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; read() }) }
  read()
  window.addEventListener('scroll', on, { passive: true })
  window.addEventListener('resize', on)
  return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf) }
}

/** X に投稿した画像の URL。id は画像の id */
export const xImage = (id: string, size: 'small' | 'large') => `https://pbs.twimg.com/media/${id}?format=jpg&name=${size}`
