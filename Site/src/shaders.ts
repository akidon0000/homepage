let drafted: Promise<void> | undefined

/**
 * ガラスと波のシェーダーを、画面を止めずに先に作っておく（1 回だけ）。できたら終わる。
 *
 * シェーダーは、できるまで画面が止まる。初めて開いた Safari では、開いた直後とつまみが着いた瞬間に、それぞれ 1 秒近く固まっていた。
 * 先にワーカーで同じものを作っておくと、部品が作るときはブラウザが覚えている結果が使われて、すぐ終わる。
 * 作っている間に画面の側もガラスを作ると順番待ちで止まるので、ガラスを使う部品は、これが終わってから組み立てる。
 */
function draftShaders(): Promise<void> {
  return (drafted ??= new Promise((resolve) => {
    // ワーカーで作れないブラウザでは、部品に任せる
    if (typeof Worker !== 'function' || typeof OffscreenCanvas !== 'function') return resolve()
    const worker = new Worker(new URL('./shaders.worker.ts', import.meta.url), { type: 'module' })
    const done = () => {
      worker.terminate()
      resolve()
    }
    worker.onmessage = done
    worker.onerror = done
    // 長くても 3 秒で打ち切る（つまみが出てこないままにしない）
    window.setTimeout(done, 3000)
  }))
}

/** シェーダーができたら run を呼ぶ。戻り値は待つのをやめる関数で、useEffect からそのまま返せる */
export function whenShadersReady(run: () => void): () => void {
  let waiting = true
  void draftShaders().then(() => { if (waiting) run() })
  return () => { waiting = false }
}
