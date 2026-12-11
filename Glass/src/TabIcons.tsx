// 下のタブバーの、選ばれたときの塗りつぶしのアイコン。iOS の「fill」の記号と同じく、選ばれたときだけ塗りつぶす。
// 色は currentColor（選ばれたタブの黒）。24 × 24。選ばれていないときは、線のアイコン（Hugeicons）を使う。
import type { SVGProps } from 'react'

import type { Tab } from './Home'

const base: SVGProps<SVGSVGElement> = { viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true }

/** わたし: 頭と肩 */
function Me(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="7.2" r="4.2" />
      <path d="M12 13.6c-4.5 0-8 2.3-8 5.4v.9c0 .6.5 1.1 1.1 1.1h13.8c.6 0 1.1-.5 1.1-1.1V19c0-3.1-3.5-5.4-8-5.4z" />
    </svg>
  )
}

/** 活動: カレンダー。上の帯と下の面のあいだに、細い切れ目 */
function Work(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path
        fillRule="evenodd"
        d="M7 2.6a1 1 0 0 1 2 0V4h6V2.6a1 1 0 1 1 2 0V4h.5A3.5 3.5 0 0 1 21 7.5v10a3.5 3.5 0 0 1-3.5 3.5h-11A3.5 3.5 0 0 1 3 17.5v-10A3.5 3.5 0 0 1 6.5 4H7V2.6zM3 9.1h18v1.6H3V9.1z"
      />
    </svg>
  )
}

/** つくる: 角丸の四角から、コードの記号（< / >）を抜く */
function Make(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <defs>
        <mask id="tab-icon-make">
          <rect width="24" height="24" fill="#fff" />
          <path d="M9.4 9 6.4 12l3 3M14.6 9l3 3-3 3M13 8.2l-2 7.6" fill="none" stroke="#000" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </mask>
      </defs>
      <rect x="2.5" y="3.5" width="19" height="17" rx="4.5" mask="url(#tab-icon-make)" />
    </svg>
  )
}

/** 旅: 飛行機 */
function Trip(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M21 15.6v-1.7l-7.6-4.8V4.2a1.4 1.4 0 0 0-2.8 0v4.9L3 13.9v1.7l7.6-2.3v4.4l-1.9 1.4v1.4l3.3-.9 3.3.9v-1.4l-1.9-1.4v-4.4L21 15.6z" />
    </svg>
  )
}

export const FILLED_TAB_ICON: Record<Tab, (props: SVGProps<SVGSVGElement>) => React.JSX.Element> = { me: Me, work: Work, make: Make, trip: Trip }
