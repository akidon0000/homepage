// サイトに載せる中身。公開している事実だけを書く（Site/ と同じ情報）。
export type Lang = 'ja' | 'en'
export type Depth = 'one' | 'plain' | 'deep'

export const PROFILE = {
  name: { ja: 'Dan Akiyama', en: 'Dan Akiyama' },
  aka: { ja: 'Akihiro Matsuyama · あきどん', en: 'Akihiro Matsuyama · Akidon' },
  role: { ja: 'Software Engineer · Sansan, Inc.', en: 'Software Engineer · Sansan, Inc.' },
  // 経歴。古い順
  career: [
    {
      date: { ja: '2025年3月', en: 'Mar 2025' },
      text: {
        ja: '徳島大学大学院 創成科学研究科 理工学専攻 応用化学システムコース 修了',
        en: 'Completed the Applied Chemistry System course, Graduate School of Technology, Industrial and Social Sciences, Tokushima University',
      },
    },
    { date: { ja: '2025年4月', en: 'Apr 2025' }, text: { ja: 'Sansan, Inc. 入社', en: 'Joined Sansan, Inc.' } },
  ] as { date: Record<Lang, string>; text: Record<Lang, string> }[],
  handle: '@akidon0000',
  avatar: 'https://github.com/akidon0000.png?size=320',
}

// 自己紹介の長さ: ひとこと → ふつう → くわしく
export const ABOUT: Record<Lang, Record<Depth, string[]>> = {
  ja: {
    one: ['iOS アプリを作っています。'],
    plain: [
      '誰でも使えるアプリを目指してアクセシビリティを学び、Swift の勉強会を開いたり、カンファレンスを手伝ったりしています。',
    ],
    deep: [
      '徳島大学で化学を学びながら、学生向けのアプリ「トクメモ＋」を作りました。学生団体で運営し、卒業を前に徳島県の企業へ引き継いでいます。',
      '2025年3月に、徳島大学大学院 創成科学研究科 理工学専攻 応用化学システムコースを修了しました。研究室は、物質機能化学の安澤研究室（B3研究室）です。',
      '誰でも使えるアプリを目指して、アクセシビリティを学んでいます。2026 年は iOSDevUK で、Accessibility Challenge での取り組みについて話しました。',
      'iOSDC Japan では当日スタッフからコアスタッフになり、2027 年は try! Swift Tokyo のオーガナイザーを務めます。',
    ],
  },
  en: {
    one: ['I build iOS apps.'],
    plain: [
      'I am learning accessibility so that anyone can use what I make, and I run Swift meetups and help out at conferences.',
    ],
    deep: [
      'While studying chemistry at Tokushima University, I made TokuMemo+, an app for students. A student group ran it, and before graduating I handed it over to a company in Tokushima.',
      'In March 2025 I completed the Applied Chemistry System course of the Graduate School of Technology, Industrial and Social Sciences at Tokushima University, in the Yasuzawa Laboratory (Lab B3), which studies functional materials chemistry.',
      'I am learning accessibility so that anyone can use what I make. In 2026 I spoke at iOSDevUK about my work for the Accessibility Challenge.',
      'At iOSDC Japan I went from day staff to core staff, and in 2027 I am one of the organizers of try! Swift Tokyo.',
    ],
  },
}

export const UI = {
  ja: {
    tabs: { me: 'わたし', work: '活動', make: 'つくる', trip: '旅' },
    depth: { one: 'ひとこと', plain: 'ふつう', deep: 'くわしく' },
    english: 'English',
    englishSub: '英語で読む',
    size: '文字の大きさ',
    timeline: '年表をたどる',
    timelineHint: 'つまみを動かすと、その年のことが出てきます。',
    make: '作ったもの',
    makeHint: '選ぶと、中身が変わります。',
    trip: '旅をたどる',
    tripHint: 'つまみで写真の列を動かせます。',
    follow: 'スライドして X でつながる',
    following: 'X を開きます',
    copy: 'ID をコピー',
    copied: '@akidon0000 をコピーしました',
    replay: '最初のあいさつをもう一度',
    github: 'GitHub で見る',
    community: '開いている勉強会',
    career: '経歴',
  },
  en: {
    tabs: { me: 'Me', work: 'Events', make: 'Make', trip: 'Trips' },
    depth: { one: 'Short', plain: 'Normal', deep: 'Detailed' },
    english: 'English',
    englishSub: 'Read in English',
    size: 'Text size',
    timeline: 'Timeline',
    timelineHint: 'Move the thumb to see each year.',
    make: 'Things I made',
    makeHint: 'Pick one to read about it.',
    trip: 'Trips',
    tripHint: 'Move the thumb to scroll the photos.',
    follow: 'Slide to follow on X',
    following: 'Opening X',
    copy: 'Copy ID',
    copied: 'Copied @akidon0000',
    replay: 'Play the greeting again',
    github: 'View on GitHub',
    community: 'Meetups I run',
    career: 'Career',
  },
} as const

export type Year = { year: string; yearEn?: string; short?: string; title: Record<Lang, string>; text: Record<Lang, string>; role?: Record<Lang, string>; photo?: string; next?: boolean }
export const TIMELINE: Year[] = [
  { year: '学生のころ', title: { ja: 'トクメモ＋', en: 'TokuMemo+' }, text: { ja: '徳島大学で化学を学びながら、学生向けのアプリを作る。', en: 'Built an app for students while studying chemistry at Tokushima University.' } },
  { year: '2023', title: { ja: 'iOSDC Japan 2023', en: 'iOSDC Japan 2023' }, text: { ja: '初めての iOSDC。当日スタッフとして参加。', en: 'My first iOSDC, as day staff.' }, role: { ja: '当日スタッフ', en: 'Day staff' }, photo: 'https://pbs.twimg.com/media/F4-_pR2bwAAfzYF?format=jpg&name=medium' },
  { year: '2024', title: { ja: 'iOSDC Japan 2024', en: 'iOSDC Japan 2024' }, text: { ja: 'コアスタッフに。泊まりがけの神山.swift も開く。', en: 'Became core staff, and ran Kamiyama.swift, an overnight meetup.' }, role: { ja: 'コアスタッフ', en: 'Core staff' }, photo: 'https://pbs.twimg.com/media/GHvoqzIaUAAIorG?format=jpg&name=medium' },
  { year: '2025年3月', yearEn: 'Mar 2025', short: '25/3', title: { ja: '徳島大学大学院を修了', en: 'Finished graduate school' }, text: { ja: '創成科学研究科 理工学専攻 応用化学システムコース。物質機能化学の安澤研究室（B3研究室。いまは無い研究室）で、化学を専攻。', en: 'Applied Chemistry System course at Tokushima University, in the Yasuzawa Laboratory (Lab B3, which no longer exists), studying functional materials chemistry.' }, role: { ja: '修了', en: 'Graduated' } },
  { year: '2025', title: { ja: 'Okinawa.swift', en: 'Okinawa.swift' }, text: { ja: 'iOSDC Japan 2025 もコアスタッフ。沖縄のコラボ合宿にも参加。', en: 'Core staff at iOSDC Japan 2025 again, and joined a dev camp in Okinawa.' }, role: { ja: 'コアスタッフ', en: 'Core staff' }, photo: 'https://assets.st-note.com/img/1764380227-ftwd4FVpxX51e7q60TRWbu3U.jpg?width=800' },
  { year: '2026', title: { ja: 'iOSDevUK 2026', en: 'iOSDevUK 2026' }, text: { ja: 'イギリスでアクセシビリティについて話す。try! Swift Tokyo 2026 は当日スタッフ。', en: 'Talked about accessibility in the UK. Day staff at try! Swift Tokyo 2026.' }, role: { ja: '登壇', en: 'Speaker' }, photo: 'https://pbs.twimg.com/media/HRxYROcaQAA8t_J?format=jpg&name=medium' },
  { year: '2027', title: { ja: 'try! Swift Tokyo 2027', en: 'try! Swift Tokyo 2027' }, text: { ja: '3 月 2 日から 4 日、立川ステージガーデン。オーガナイザーを務める。', en: 'March 2–4 at Tachikawa Stage Garden, as an organizer.' }, role: { ja: 'オーガナイザー', en: 'Organizer' }, next: true },
]

export const COMMUNITY = ['extension DC', 'Kanagawa.swift', 'TamaRiver.swift', 'iOS・Swift しわしわ輪読会']

export type Tool = { id: string; name: string; kind: string; text: Record<Lang, string>; detail: Record<Lang, string>; href: string; color: string }
export const TOOLS: Tool[] = [
  { id: 'ax', name: 'AXSimulator', kind: 'macOS', color: '#0a84ff',
    text: { ja: 'VoiceOver の読み上げ順を、シミュレーターに重ねて見せる。', en: 'Overlays the VoiceOver reading order on the Simulator.' },
    detail: { ja: '読み上げの順番がずれていても、実機を持たずに気づけます。アクセシビリティを学ぶなかで作りました。', en: 'You can spot a wrong reading order without a device. I made it while learning accessibility.' },
    href: 'https://github.com/akidon0000/ax-simulator' },
  { id: 'cam', name: 'iSimCameraTool', kind: 'CLI', color: '#ff9f0a',
    text: { ja: 'シミュレーターに、Mac のカメラの映像を映す。', en: 'Shows the Mac camera feed in the iOS Simulator.' },
    detail: { ja: 'カメラを使う画面を、実機なしで試せます。Homebrew で入れられます。', en: 'Try camera screens without a device. Install it with Homebrew.' },
    href: 'https://github.com/akidon0000/iSimCameraTool' },
  { id: 'gen', name: 'XprojGen', kind: 'CLI', color: '#30d158',
    text: { ja: 'SwiftUI のプロジェクトを、決まった形で生成する。', en: 'Generates a SwiftUI project in a fixed shape.' },
    detail: { ja: 'R.swift と SwiftLint を入れた状態の Xcode プロジェクトを作ります。Mint で動きます。', en: 'Creates an Xcode project with R.swift and SwiftLint set up. Runs with Mint.' },
    href: 'https://github.com/akidon0000/XprojGen' },
  { id: 'llm', name: 'LocalLLMChat', kind: 'iOS', color: '#bf5af2',
    text: { ja: 'LLM を iPhone の中だけで動かして話す。', en: 'Chat with an LLM that runs only on the iPhone.' },
    detail: { ja: 'MLX のモデルと端末内の基盤モデルを切り替えて試せます。iPhone 17 Pro では Qwen3.5 2B の 4bit がいちばん釣り合いがよさそうでした。', en: 'Switch between MLX models and the on-device foundation model. On iPhone 17 Pro, Qwen3.5 2B at 4 bit felt like the best balance.' },
    href: 'https://github.com/akidon0000/LocalLLMChat' },
]

export type Trip = { place: Record<Lang, string>; date: string; note: Record<Lang, string>; photo: string; href: string }
export const TRIPS: Trip[] = [
  { place: { ja: '東京', en: 'Tokyo' }, date: '2023/09/02', note: { ja: 'iOSDC Japan 2023', en: 'iOSDC Japan 2023' }, photo: 'https://pbs.twimg.com/media/F4-_pR2bwAAfzYF?format=jpg&name=medium', href: 'https://x.com/akidon0000/status/1697786317298631145' },
  { place: { ja: '神山', en: 'Kamiyama' }, date: '2024/03/03', note: { ja: '神山.swift', en: 'Kamiyama.swift' }, photo: 'https://pbs.twimg.com/media/GHvoqzIaUAAIorG?format=jpg&name=medium', href: 'https://x.com/akidon0000/status/1764259509877571812' },
  { place: { ja: '沖縄へ向かう機内', en: 'On the way to Okinawa' }, date: '2025/11/20', note: { ja: 'Okinawa.swift', en: 'Okinawa.swift' }, photo: 'https://assets.st-note.com/img/1764119857-fcxKITFsyDBA1UE9o8C7u2XP.jpg?width=800', href: 'https://note.com/akidon0000/n/n40c0c54c05a1' },
  { place: { ja: '沖縄', en: 'Okinawa' }, date: '2025/11/22', note: { ja: 'Okinawa.swift', en: 'Okinawa.swift' }, photo: 'https://assets.st-note.com/img/1764380227-ftwd4FVpxX51e7q60TRWbu3U.jpg?width=800', href: 'https://note.com/akidon0000/n/n40c0c54c05a1' },
  { place: { ja: 'シンガポール', en: 'Singapore' }, date: '2026/01/20', note: { ja: 'iOS Conf SG', en: 'iOS Conf SG' }, photo: 'https://pbs.twimg.com/media/G_GALi0XAAAaEeC?format=jpg&name=medium', href: 'https://x.com/akidon0000/status/2013531465896861942' },
  { place: { ja: 'Sakura.swift', en: 'Sakura.swift' }, date: '2026/04/11', note: { ja: 'Sakura.swift #1', en: 'Sakura.swift #1' }, photo: 'https://pbs.twimg.com/media/HFnUhVoakAQL1rQ?format=jpg&name=medium', href: 'https://x.com/akidon0000/status/2042897582184370415' },
  { place: { ja: 'ロンドン', en: 'London' }, date: '2026/09/06', note: { ja: 'iOSDevUK へ向かう途中', en: 'On the way to iOSDevUK' }, photo: 'https://pbs.twimg.com/media/HRiobDKakAANE-Q?format=jpg&name=medium', href: 'https://x.com/akidon0000/status/2096610816959058092' },
  { place: { ja: '大英博物館', en: 'British Museum' }, date: '2026/09/06', note: { ja: 'ロンドン', en: 'London' }, photo: 'https://pbs.twimg.com/media/HRipDYtbYAECwfT?format=jpg&name=medium', href: 'https://x.com/akidon0000/status/2096611513058439485' },
  { place: { ja: 'アベリストウィス', en: 'Aberystwyth' }, date: '2026/09/09', note: { ja: 'iOSDevUK 2026 で登壇', en: 'Spoke at iOSDevUK 2026' }, photo: 'https://pbs.twimg.com/media/HRxYROcaQAA8t_J?format=jpg&name=medium', href: 'https://x.com/akidon0000/status/2097648588796874901' },
]

export const LINKS = {
  github: 'https://github.com/akidon0000',
  x: 'https://x.com/akidon0000',
  note: 'https://note.com/akidon0000',
  speakerdeck: 'https://speakerdeck.com/akidon0000',
}

// 初めの「こんにちは」。いろいろな言葉で順に出す。
export const GREETINGS = [
  { text: 'こんにちは', lang: 'ja' },
  { text: 'hello', lang: 'en' },
  { text: 'bonjour', lang: 'fr' },
  { text: 'hola', lang: 'es' },
  { text: '你好', lang: 'zh' },
  { text: '안녕하세요', lang: 'ko' },
  { text: 'ciao', lang: 'it' },
  { text: 'hallo', lang: 'de' },
  { text: 'olá', lang: 'pt' },
  { text: 'merhaba', lang: 'tr' },
  { text: 'xin chào', lang: 'vi' },
  { text: 'สวัสดี', lang: 'th' },
]
