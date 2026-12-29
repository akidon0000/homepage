// サイトに載せる中身。公開している事実だけを書く。
export type Lang = 'ja' | 'en'
/** 題名などの、画面の言語とは限らない文字の言語。読み上げの声を合わせるために lang に付ける */
export const langOf = (text: string): Lang => (/[\u3040-\u30ff\u4e00-\u9fff]/.test(text) ? 'ja' : 'en')

export const PROFILE = {
  name: { ja: 'Dan Akiyama', en: 'Dan Akiyama' },
  aka: { ja: 'Akihiro Matsuyama · あきどん', en: 'Akihiro Matsuyama · Akidon' },
  role: { ja: 'Software Engineer', en: 'Software Engineer' },
  // 経歴。古い順
  career: [
    {
      date: { ja: '2025年3月', en: 'Mar 2025' },
      text: {
        ja: '徳島大学大学院 創成科学研究科 理工学専攻 修了',
        en: 'Completed the master’s program in Science and Technology, Graduate School of Technology, Industrial and Social Sciences, Tokushima University',
      },
    },
    { date: { ja: '2025年4月', en: 'Apr 2025' }, text: { ja: 'Sansan株式会社 入社', en: 'Joined Sansan, Inc.' } },
  ] as { date: Record<Lang, string>; text: Record<Lang, string> }[],
  avatar: 'https://github.com/akidon0000.png?size=320',
}

// 自己紹介の本文
export const ABOUT: Record<Lang, string[]> = {
  ja: [
    '大学在学中に、学生向けアプリ「トクメモ＋」を個人開発し、学内の 7 割以上の学生に利用されるまで拡大させました。この過程で学生団体を設立し、その後、県内の企業へ譲渡して、サービスを継続させるところまで手がけました。',
    'Sansan株式会社に入社後、Sansan アプリのモバイルエンジニアとして開発に従事。Realm のスレッド安全性の確保、Scene-based ライフサイクルへの移行、通信層の Kotlin Multiplatform 移行に取り組み、現在は新規事業サービスの PM として、デザインから開発、フィールドワークまでを一人で担っています。',
    '誰もが使えるアプリを目指して、アクセシビリティの実装に取り組んでいます。2026 年にはイギリスで開かれた iOSDevUK に登壇し、その知見を海外の開発者と共有しました。',
    '今では、コミュニティ活動として、try! Swift Tokyo のオーガナイザーを務めています。',
  ],
  en: [
    'While at university, I built TokuMemo+, an app for students, on my own and grew it until over 70% of students on campus were using it. Along the way I founded a student group, then handed the app over to a local company and saw the service continue.',
    'After joining Sansan, Inc., I have worked as a mobile engineer on the Sansan app: making Realm thread-safe, moving to the scene-based lifecycle, and migrating the networking layer to Kotlin Multiplatform. I am now the sole product manager of a new-business service, handling everything from design and development to fieldwork myself.',
    'I work on accessibility so that anyone can use what I make. In 2026 I spoke at iOSDevUK in the UK and shared what I learned with developers from abroad.',
    'Today, as part of my community work, I am an organizer of try! Swift Tokyo.',
  ],
}

export const UI = {
  ja: {
    tabs: { me: 'わたし', work: '活動', make: 'つくる', trip: '旅' },
    title: 'Dan Akiyama（Akihiro Matsuyama、あきどん）のページ',
    pages: 'ページ',
    top: 'akidon、ページの先頭へ',
    replay: '最初のあいさつをもう一度',
    start: 'スライドしてはじめる',
    language: '言語',
    links: 'リンク',
    coffee: 'コーヒーをおごる（GitHub Sponsors）',
    switchLang: 'English にする',
    avatar: 'あきどんの写真',
    career: '経歴',
    timeline: '歩みをたどる',
    past: '昔',
    now: '今',
    year: '年',
    yearArrows: ['前の年', '次の年'],
    voices: '登壇と記事',
    kinds: { talk: '登壇', article: '記事', press: '取材', staff: 'スタッフ', organizer: '運営' },
    voiceMore: 'ほかも見る',
    voiceLess: '閉じる',
    deck: 'スライド',
    makeArrows: ['前の作品', '次の作品'],
    photoArrows: ['前の写真', '次の写真'],
    photo: '写真',
    viewerArrows: ['新しい写真', '古い写真'],
    viewOnX: 'X の投稿を見る',
    close: '閉じる',
    follow: 'X でつながる',
    github: 'GitHub で見る',
  },
  en: {
    tabs: { me: 'Me', work: 'Events', make: 'Make', trip: 'Trips' },
    title: 'Dan Akiyama (Akihiro Matsuyama · Akidon)',
    pages: 'Pages',
    top: 'akidon, back to top',
    replay: 'Replay the greeting',
    start: 'Slide to start',
    language: 'Language',
    links: 'Links',
    coffee: 'Buy me a coffee (GitHub Sponsors)',
    switchLang: '日本語にする',
    avatar: 'Photo of Akidon',
    career: 'Career',
    timeline: 'Follow the journey',
    past: 'Old',
    now: 'New',
    year: 'Year',
    yearArrows: ['Previous year', 'Next year'],
    voices: 'Talks & writing',
    kinds: { talk: 'Talk', article: 'Article', press: 'Press', staff: 'Staff', organizer: 'Organizer' },
    voiceMore: 'Show more',
    voiceLess: 'Show less',
    deck: 'Slides',
    makeArrows: ['Previous apps', 'Next apps'],
    photoArrows: ['Previous photos', 'Next photos'],
    photo: 'Photo',
    viewerArrows: ['Newer', 'Older'],
    viewOnX: 'View on X',
    close: 'Close',
    follow: 'Follow on X',
    github: 'View on GitHub',
  },
} as const

export type Year = { year: string; yearEn?: string; title: Record<Lang, string>; text: Record<Lang, string>; role?: Record<Lang, string>; photo?: string; next?: boolean; press?: { label: string; href: string }[] }
export const TIMELINE: Year[] = [
  { year: '学生のころ', yearEn: 'Student days', title: { ja: 'トクメモ＋', en: 'TokuMemo+' }, text: { ja: '大学在学中に、学生向けのアプリを個人開発する。', en: 'Built an app for students on my own while at university.' }, press: [{ label: 'とくだいウェブ', href: 'https://www.tokushima-u.ac.jp/tokudaiweb/student-activities/extracurricular-activities/69283.html' }, { label: 'マイナビ 学生の窓口', href: 'https://gakumado.mynavi.jp/gmd/articles/76918' }] },
  { year: '2023', title: { ja: 'iOSDC Japan 2023', en: 'iOSDC Japan 2023' }, text: { ja: '初めての iOSDC。当日スタッフとして参加。', en: 'My first iOSDC, as day staff.' }, role: { ja: '当日スタッフ', en: 'Day staff' }, photo: 'https://pbs.twimg.com/media/F4-_pR2bwAAfzYF?format=jpg&name=medium' },
  { year: '2024', title: { ja: 'iOSDC Japan 2024', en: 'iOSDC Japan 2024' }, text: { ja: 'コアスタッフに。泊まりがけの神山.swift も開く。', en: 'Became core staff, and ran Kamiyama.swift, an overnight meetup.' }, role: { ja: 'コアスタッフ', en: 'Core staff' }, photo: 'https://pbs.twimg.com/media/GHvoqzIaUAAIorG?format=jpg&name=medium' },
  { year: '2025', title: { ja: 'Okinawa.swift', en: 'Okinawa.swift' }, text: { ja: 'iOSDC Japan 2025 もコアスタッフ。沖縄のコラボ合宿にも参加。', en: 'Core staff at iOSDC Japan 2025 again, and joined a dev camp in Okinawa.' }, role: { ja: 'コアスタッフ', en: 'Core staff' }, photo: 'https://assets.st-note.com/img/1764380227-ftwd4FVpxX51e7q60TRWbu3U.jpg?width=800' },
  { year: '2026', title: { ja: 'iOSDevUK 2026', en: 'iOSDevUK 2026' }, text: { ja: 'イギリスでアクセシビリティについて話す。try! Swift Tokyo 2026 は当日スタッフ。', en: 'Talked about accessibility in the UK. Day staff at try! Swift Tokyo 2026.' }, role: { ja: '登壇', en: 'Speaker' }, photo: 'https://pbs.twimg.com/media/HRxYROcaQAA8t_J?format=jpg&name=medium' },
  { year: '2027', title: { ja: 'try! Swift Tokyo 2027', en: 'try! Swift Tokyo 2027' }, text: { ja: '3 月 2 日から 4 日、立川ステージガーデン。オーガナイザーを務める。', en: 'March 2–4 at Tachikawa Stage Garden, as an organizer.' }, role: { ja: 'オーガナイザー', en: 'Organizer' }, next: true },
]

// スタッフと運営。日付は開催の年月（年だけ分かるものは年）。各グループは新しい順
export type Duty = { date: string; title: string; role: Record<Lang, string>; href: string }
export const STAFF: Duty[] = [
  { date: '2027-03', title: 'try! Swift Tokyo 2027', role: { ja: 'オーガナイザー', en: 'Organizer' }, href: 'https://tryswift.jp/' },
  { date: '2026', title: 'try! Swift Tokyo 2026', role: { ja: '当日スタッフ', en: 'Day staff' }, href: 'https://tryswift.jp/' },
  { date: '2025-09', title: 'iOSDC Japan 2025', role: { ja: 'コアスタッフ', en: 'Core staff' }, href: 'https://iosdc.jp/2025/' },
  { date: '2024-08', title: 'iOSDC Japan 2024', role: { ja: 'コアスタッフ', en: 'Core staff' }, href: 'https://iosdc.jp/2024/' },
  { date: '2023-09', title: 'iOSDC Japan 2023', role: { ja: '当日スタッフ', en: 'Day staff' }, href: 'https://iosdc.jp/2023/' },
]
export const EVENTS: Duty[] = [
  { date: '2026-10', title: 'Kanagawa.swift #3', role: { ja: '運営', en: 'Organizer' }, href: 'https://japan-region-swift.connpass.com/event/389036/' },
  { date: '2026-09', title: 'extension DC 2026', role: { ja: '運営', en: 'Organizer' }, href: 'https://extension-dc.connpass.com/event/391184/' },
  { date: '2026-08', title: 'TamaRiver.swift #2', role: { ja: '運営', en: 'Organizer' }, href: 'https://japan-region-swift.connpass.com/event/394189/' },
  { date: '2026-04', title: 'Sakura.swift #1', role: { ja: '運営', en: 'Organizer' }, href: 'https://sakuraswift.connpass.com/event/385856/' },
  { date: '2024-07', title: '神山.swift', role: { ja: '運営と登壇（泊まりがけ）', en: 'Organizer and speaker (overnight)' }, href: 'https://kamiyama-swift.connpass.com/event/319105/' },
  { date: '2024-', title: 'iOS・Swift しわしわ輪読会', role: { ja: '運営（オンライン、続いている）', en: 'Organizer (online, ongoing)' }, href: 'https://ios-swift-reading-circle.connpass.com/' },
]

// 登壇・記事・取材。公開されているものだけ。日付は公開日（登壇は資料の公開日）。各グループは新しい順。
// href は開く先（イベントのページがあればそこ）。deck は資料の Speaker Deck で、行に「スライド」のリンクを付け、views を数えるのにも使う
export type Item = { date: string; title: string; source: string; href: string; deck?: string }
export type VoiceGroup = 'conference' | 'meetup' | 'tech' | 'other' | 'press'
export const VOICES: { id: VoiceGroup; items: Item[] }[] = [
  {
    id: 'conference',
    items: [
      { date: '2026-09', title: 'My award-winning scheme for accessibility', source: 'iOSDevUK 2026', href: 'https://www.iosdevuk.com/speakers', deck: 'https://speakerdeck.com/akidon0000/iosdevuk-my-award-winning-scheme-for-accessibility' },
      { date: '2024-08', title: 'なぜデフォルトが青色！？ Tint Colorの理由に迫る', source: 'iOSDC Japan 2024', href: 'https://fortee.jp/iosdc-japan-2024/proposal/1b7698c6-31fb-433f-ba71-66ab19c4f14d', deck: 'https://speakerdeck.com/akidon0000/nazedehuorutogaqing-se-tint-colornoli-you-nipo-ru' },
    ],
  },
  {
    id: 'meetup',
    items: [
      { date: '2026-02', title: 'I went to go iOS Conf SG', source: 'Hakodate.swift #1', href: 'https://japan-region-swift.connpass.com/event/371217/', deck: 'https://speakerdeck.com/akidon0000/i-went-to-go-ios-conf-sg' },
      { date: '2026-01', title: 'SwiftDataを覗き見る', source: '横浜 iPhone 開発者勉強会 第30回', href: 'https://yidev4.connpass.com/event/377507/', deck: 'https://speakerdeck.com/akidon0000/lets-see-swiftdata' },
      { date: '2025-11', title: 'XcodePreview', source: 'Okinawa.swift 開発合宿', href: 'https://japan-region-swift.connpass.com/event/370422/', deck: 'https://speakerdeck.com/akidon0000/xcodepreview' },
      { date: '2025-10', title: 'SwiftDataを使って10万件のデータを読み書きする', source: '横浜 iPhone 開発者勉強会 第29回 第3部', href: 'https://yidev3.connpass.com/event/366947/', deck: 'https://speakerdeck.com/akidon0000/swiftdatawoshi-tute10mo-jian-notetawodu-mishu-kisuru' },
      { date: '2025-09', title: '個人開発で徳島大学生60％以上の心を掴んだアプリ、そして手放した話', source: 'iOSDC Japan 2025 提案の資料', href: 'https://fortee.jp/iosdc-japan-2025/proposal/dd064b81-9e76-496c-891f-ec02d35160e1', deck: 'https://speakerdeck.com/akidon0000/ge-ren-kai-fa-dede-dao-da-xue-sheng-60-percent-yi-shang-noxin-woguo-ndaapuri-sositeshou-fang-sitahua' },
      { date: '2025-07', title: 'iOS開発スターターキットの作り方', source: 'Sansan Mobile勉強会 #21', href: 'https://sansan.connpass.com/event/360227/', deck: 'https://speakerdeck.com/akidon0000/ioskai-fa-sutatakitutonozuo-rifang' },
      { date: '2025-05', title: '継続戦闘能力', source: 'Progate BAR 出張編（Sansan 主催）', href: 'https://sansan.connpass.com/event/353130/', deck: 'https://speakerdeck.com/sansantech/20250529-2' },
      { date: '2025-04', title: '個人開発の学生アプリが企業譲渡されるまで', source: 'Nagoya.swift #1', href: 'https://japan-region-swift.connpass.com/event/343345/', deck: 'https://speakerdeck.com/akidon0000/nagoya-swift-1' },
      { date: '2024-07', title: 'APIのない大学ログインWebサービスをWKWebViewとJavaScriptでアプリ化した話', source: '神山.swift', href: 'https://kamiyama-swift.connpass.com/event/319105/', deck: 'https://speakerdeck.com/akidon0000/apinonaida-xue-rokuinwebsahisuwowkwebviewtojavascriptteahurihua-sitahua' },
      { date: '2024-04', title: 'try!Swift Tokyo 2024 参加報告 LT', source: '徳島 カンファレンス動画鑑賞会 第24回', href: 'https://tokushima-app.connpass.com/event/313035/', deck: 'https://speakerdeck.com/akidon0000/tryswiftcan-jia-lt' },
    ],
  },
  {
    id: 'tech',
    items: [
      { date: '2026-09', title: '10年もののiOSアプリの通信層を止めずにKotlin Multiplatformへ移す5ステップ', source: 'Sansan Tech Blog', href: 'https://buildersbox.corp-sansan.com/entry/2026/09/30/110000' },
      { date: '2026-03', title: 'App-based ライフサイクルからScene-based ライフサイクルへの移行対応で見つけた既存バグと学び', source: 'Sansan Tech Blog', href: 'https://buildersbox.corp-sansan.com/entry/2026/03/09/100000' },
      { date: '2025-12', title: '10年ものプロダクトの技術負債: Realmのスレッド安全性を担保する', source: 'Sansan Tech Blog', href: 'https://buildersbox.corp-sansan.com/entry/2025/12/17/130000' },
      { date: '2024-09', title: '名刺の枠線が表示されない？〜枠線消失の原因について〜', source: 'Sansan Tech Blog', href: 'https://buildersbox.corp-sansan.com/entry/2024/09/30/110000' },
      { date: '2024-08', title: 'iOS開発における、ボタンなどのTintColorデフォルト値が青色である理由を考えてみた', source: 'Qiita', href: 'https://qiita.com/akidon0000/items/8451cc6e2e0b914337d7' },
      { date: '2023-12', title: 'GitHubとDiscordを連携させたい', source: 'Qiita', href: 'https://qiita.com/akidon0000/items/7804db3d0d7c6445967c' },
      { date: '2021-02', title: '[競技プログラミング] C++ チートシート 灰〜茶まで', source: 'Qiita', href: 'https://qiita.com/akidon0000/items/019c1a6bcb494f0252ea' },
    ],
  },
  {
    id: 'other',
    items: [
      { date: '2025-12', title: '生き急ぎと言われた新卒エンジニアの1年を振り返る', source: 'note', href: 'https://note.com/akidon0000/n/ncbf0ea9d4f61' },
      { date: '2025-12', title: 'Okinawa.swift & Swift Kotlin愛好会', source: 'note', href: 'https://note.com/akidon0000/n/n40c0c54c05a1' },
      { date: '2025-09', title: '10回目の iOSDC Japan 2025', source: 'note', href: 'https://note.com/akidon0000/n/n0630397cef81' },
      { date: '2025-04', title: 'Nagoya.swift#1 体験記', source: 'note', href: 'https://note.com/akidon0000/n/ncf3b4fb3b969' },
      { date: '2024-08', title: '学生の50％以上が使う大学非公認アプリを作った話', source: 'Qiita', href: 'https://qiita.com/akidon0000/items/5dab4e425796d6e32f8a' },
    ],
  },
  {
    id: 'press',
    items: [
      { date: '2026-02', title: '壁にぶつかってもあきらめたくない――大学非公認アプリを開発した徳島大学院生が、前向きに取り組み続けられる理由とは？', source: 'マイナビ 学生の窓口', href: 'https://gakumado.mynavi.jp/gmd/articles/76918' },
      { date: '2025-12', title: '二人に一人は使っている？学生発のアプリプロジェクト「トクメモ＋」の開発秘話に迫る', source: 'とくだいウェブ（徳島大学）', href: 'https://www.tokushima-u.ac.jp/tokudaiweb/student-activities/extracurricular-activities/69283.html' },
      { date: '2024-06', title: 'ビジネスをリードするエンジニアへの第一歩。Sansanのエンジニア職インターンシップとは', source: 'Sansan新卒採用note', href: 'https://note.com/sansan_newgrads/n/nb85012a199e8' },
    ],
  },
]

// 活動の一覧。登壇・記事・取材とスタッフ・運営を、種類で分けずに新しい順の 1 本にする（種類は行のラベルで見分ける）。
export type Kind = 'talk' | 'article' | 'press' | 'staff' | 'organizer'
export type Row = { date: string; title: string; sub: Record<Lang, string>; kind: Kind; href: string; deck?: string }
const KIND_OF: Record<VoiceGroup, Kind> = { conference: 'talk', meetup: 'talk', tech: 'article', other: 'article', press: 'press' }
export const ACTIVITY: Row[] = [
  ...VOICES.flatMap((g) => g.items.map((x): Row => ({ date: x.date, title: x.title, sub: { ja: x.source, en: x.source }, kind: KIND_OF[g.id], href: x.href, deck: x.deck }))),
  ...STAFF.map((x): Row => ({ date: x.date, title: x.title, sub: x.role, kind: 'staff', href: x.href })),
  ...EVENTS.map((x): Row => ({ date: x.date, title: x.title, sub: x.role, kind: 'organizer', href: x.href })),
].sort((a, b) => b.date.localeCompare(a.date))
// 上に並べる、厳選した 8 件（href で選ぶ）。残りは「ほかも見る」で開く。入れ替えるときは、ここの行を足し引きする
export const FEATURED: string[] = [
  'https://www.iosdevuk.com/speakers', // iOSDevUK 2026（イギリスでの登壇）
  'https://japan-region-swift.connpass.com/event/343345/', // 個人開発の学生アプリが企業譲渡されるまで（Nagoya.swift #1）
  'https://fortee.jp/iosdc-japan-2025/proposal/dd064b81-9e76-496c-891f-ec02d35160e1', // 学生アプリを個人開発し、手放した話（iOSDC Japan 2025）
  'https://fortee.jp/iosdc-japan-2024/proposal/1b7698c6-31fb-433f-ba71-66ab19c4f14d', // Tint Color の理由に迫る（iOSDC Japan 2024）
  'https://kamiyama-swift.connpass.com/event/319105/', // API のない大学ログイン Web サービスをアプリ化（神山.swift）
  'https://buildersbox.corp-sansan.com/entry/2026/09/30/110000', // 通信層を止めずに Kotlin Multiplatform へ移す（Tech Blog）
  'https://buildersbox.corp-sansan.com/entry/2026/03/09/100000', // Scene-based ライフサイクルへの移行（Tech Blog）
  'https://buildersbox.corp-sansan.com/entry/2025/12/17/130000', // Realm のスレッド安全性を担保する（Tech Blog）
]

export type Tool = { id: string; name: string; kind: string; text: Record<Lang, string>; detail: Record<Lang, string>; href?: string; cta?: Record<Lang, string> }
export const TOOLS: Tool[] = [
  { id: 'ax', name: 'AXSimulator', kind: 'macOS',
    text: { ja: 'VoiceOver の読み上げ順を、シミュレーターに重ねて見せる。', en: 'Overlays the VoiceOver reading order on the Simulator.' },
    detail: { ja: '読み上げの順番がずれていても、実機を持たずに気づけます。アクセシビリティを学ぶなかで作りました。', en: 'You can spot a wrong reading order without a device. I made it while learning accessibility.' },
    // リポジトリが非公開なので、リンクは付けない（公開したら href を足す）
  },
  { id: 'pip', name: 'pip-awake', kind: 'iOS',
    text: { ja: 'PiP で、iPhone の画面を点けたままにする。', en: 'Keeps the iPhone screen on with Picture in Picture.' },
    detail: { ja: '業務用の iPhone は、自動ロックが 1 分に固定されていることがあります。iOS は動画の再生中は画面を消さないので、経過時間と給電状況を映した映像を PiP で流し続けます。長時間の効果は、まだ確かめていません。', en: 'Work iPhones can have auto-lock fixed at one minute. iOS keeps the screen on while a video plays, so this keeps a clock video running in Picture in Picture. I have not yet confirmed the effect over long runs.' },
    href: 'https://github.com/akidon0000/pip-awake' },
  { id: 'llm', name: 'LocalLLMChat', kind: 'iOS',
    text: { ja: 'LLM を iPhone の中だけで動かして話す。', en: 'Chat with an LLM that runs only on the iPhone.' },
    detail: { ja: 'MLX のモデルと端末内の基盤モデルを切り替えて試せます。iPhone 17 Pro では Qwen3.5 2B の 4bit がいちばん釣り合いがよさそうでした。', en: 'Switch between MLX models and the on-device foundation model. On iPhone 17 Pro, Qwen3.5 2B at 4 bit felt like the best balance.' },
    href: 'https://github.com/akidon0000/LocalLLMChat' },
  { id: 'toku', name: 'トクメモ＋', kind: 'iOS',
    text: { ja: '徳島大学の学生向けに作った、学修サポートのアプリ。', en: 'A study-support app I built for Tokushima University students.' },
    detail: { ja: '学内の 7 割以上の学生に利用されるまで拡大させ、この過程で学生団体を設立。その後、県内の企業へ譲渡し、サービスを継続させました。', en: 'Built on my own while I was a student, and grown until over 70% of students on campus used it. I founded a student group along the way, then handed it over to a local company so the service could continue.' },
    href: 'https://www.tokushima-u.ac.jp/tokudaiweb/student-activities/extracurricular-activities/69283.html',
    cta: { ja: '開発秘話を読む', en: 'Read the story' } },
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
  sponsors: 'https://github.com/sponsors/akidon0000',
  x: 'https://x.com/akidon0000',
  note: 'https://note.com/akidon0000',
  speakerdeck: 'https://speakerdeck.com/akidon0000',
}

// 初めの「こんにちは」。いろいろな言葉で順に出す。
export const GREETINGS = [
  { text: 'こんにちは', lang: 'ja' },
  { text: '안녕하세요', lang: 'ko' },
  { text: '你好', lang: 'zh' },
  { text: 'hello', lang: 'en' },
  { text: 'hola', lang: 'es' },
]
