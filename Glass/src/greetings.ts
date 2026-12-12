// Tools/make_greetings.py が作る。手で直さない。
// あいさつの画像（public/greetings/<lang>.svg）の幅と高さ。単位は、字の大きさ（em）。
export const GREETING_SIZE: Record<string, { w: number; h: number }> = {
  ja: { w: 5.0, h: 1.395 },
  ko: { w: 4.113, h: 1.0 },
  zh: { w: 1.84, h: 1.0 },
  en: { w: 2.397, h: 1.395 },
  es: { w: 2.074, h: 1.395 },
}
