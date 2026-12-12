// Tools/make_greetings.py が作る。手で直さない。
// あいさつの画像（public/greetings/<lang>.svg）の幅と高さ。単位は、字の大きさ（em）。
export const GREETING_SIZE: Record<string, { w: number; h: number }> = {
  ja: { w: 5.0, h: 1.448 },
  en: { w: 2.219, h: 1.448 },
  fr: { w: 3.606, h: 1.448 },
  es: { w: 1.988, h: 1.448 },
  zh: { w: 2.0, h: 1.448 },
  ko: { w: 4.1, h: 1.0 },
  it: { w: 1.93, h: 1.448 },
  de: { w: 2.251, h: 1.448 },
  pt: { w: 1.4, h: 1.448 },
  tr: { w: 4.1, h: 1.448 },
  vi: { w: 3.956, h: 1.448 },
  th: { w: 2.759, h: 1.3 },
}
