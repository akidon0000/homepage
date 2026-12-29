/// <reference types="vite/client" />

import 'react'

declare module 'react' {
  interface CSSProperties {
    /** 動きが始まるまでの待ち時間。index.css の .rise と .enter-x が読む */
    '--d'?: string
  }
}
