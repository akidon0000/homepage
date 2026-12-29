import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'

/** `liquid-glass/` のファイルは手で直さない決まりなので、中のシェーダーの文字列は、ビルドのときだけ外へ見せる（使うのは src/shaders.worker.ts） */
const exposeShaders: Plugin = {
  name: 'expose-glass-shaders',
  enforce: 'pre',
  transform(code, id) {
    if (!/\/liquid-glass\/(engine|glass-gather|controls\/glass\/runtime)\.ts$/.test(id)) return
    for (const name of ['VERTEX', 'FRAGMENT']) if (!code.includes(`\nconst ${name} = `)) this.error(`${id} に ${name} がない。src/shaders.worker.ts を直す`)
    return { code: `${code}\nexport { VERTEX, FRAGMENT }\n`, map: null }
  },
}

// Liquid Glass UI は `@/` の別名を前提にしている（docs/installation）。
export default defineConfig({
  base: './',
  plugins: [exposeShaders, tailwindcss(), react()],
  worker: { format: 'es', plugins: () => [exposeShaders] },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { host: '127.0.0.1', port: 8768, strictPort: true },
})
