import * as engine from '@/components/liquid-glass/engine'
import * as gather from '@/components/liquid-glass/glass-gather'
import * as control from '@/components/liquid-glass/controls/glass/runtime'
import { defaultStyle, newFront, rimLumps, waveFront } from '@/components/liquid-glass/glass-wave-model'
import { WaveRenderer } from '@/components/liquid-glass/glass-wave-renderer'

// ガラスと波のシェーダーを、画面と別の所で一度作る（src/shaders.ts から使う）。作った結果はブラウザが覚えている。

/** 部品の中のシェーダー。ファイルは手で直さず、vite.config.ts がビルドのときだけ外へ見せる */
type Shaders = { VERTEX: string; FRAGMENT: string }

const link = (gl: WebGL2RenderingContext, { VERTEX, FRAGMENT }: Shaders, attributes: string[] = []) => {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)
    if (!shader) return
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  // 部品が番号を決めている場所は、同じにする（違うと、別のものとして作り直される）
  attributes.forEach((name, i) => gl.bindAttribLocation(program, i, name))
  gl.linkProgram(program)
  // 尋ねると、できるまでここで待つ
  gl.getProgramParameter(program, gl.LINK_STATUS)
}

const SIZE = 64
const canvas = new OffscreenCanvas(SIZE, SIZE)
// WaveRenderer が取るものと同じ設定にする（同じキャンバスからは、同じものが返る）
const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: true, alpha: true, depth: false, stencil: false, preserveDrawingBuffer: false })
if (gl) {
  link(gl, engine as unknown as Shaders)
  link(gl, control as unknown as Shaders, ['aPos', 'aUv'])
  // 引き寄せの動きは使わないが、部品は波を出す前に必ずこれを作る。外すと、つまみが着いた瞬間に作ることになる
  link(gl, gather as unknown as Shaders)
  const wave = new WaveRenderer(canvas as unknown as HTMLCanvasElement, { alpha: true })
  // GPU の準備の残りは、初めて描くときに走る。波の 1 枚目が出たところで固まらないよう、誰も見ない 1 枚を描いておく
  const page = new OffscreenCanvas(SIZE, SIZE)
  page.getContext('2d')?.fillRect(0, 0, SIZE, SIZE)
  const style = defaultStyle('horizontal')
  wave.setScreen(page, SIZE, SIZE, style.blur, 'content')
  wave.setScreen(page, SIZE, SIZE, style.blur, 'revealed')
  const front = waveFront(0.3, { x: 0, y: 0, w: 8, h: 8 }, SIZE, SIZE, style, null, newFront())
  const dots = { data: new Float32Array([SIZE / 2, SIZE / 2, 10.5]), count: 1 }
  wave.prime(front, style, rimLumps(0, SIZE, SIZE, 0, style.rimPulse), dots, { floor: 0, gain: 1, round: true })
  // 読み出すと、描き終わるまでここで待つ
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
  gl.getExtension('WEBGL_lose_context')?.loseContext()
}
postMessage('done')
