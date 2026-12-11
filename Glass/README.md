# Glass

ガラスの UI で自己紹介を触って読むホームページ。Liquid Glass UI（React、WebGL2）の部品で作る。決めた理由は [ADR 0012](../Docs/adr/0012-glass-site-with-liquid-glass-ui.md)。

## 動かす

```bash
cd Glass
npm install
npm run dev      # http://127.0.0.1:8768/ 。?hello を付けると、最初のあいさつから見られる
npm run build    # dist/ に静的なファイルを書き出す
```

## 作り

| ファイル | 中身 |
|---|---|
| `src/Hello.tsx` | 最初の「こんにちは」。いろいろな言葉のあいさつが順に出る。つまみを右へ滑らせると、左から色の波が来てホームへ移る（`GlassSlideToConfirm` と `sweepPage`） |
| `src/Home.tsx` | ホーム。わたし、活動、つくる、旅を縦に並べた 1 枚のページ。下のタブバーは、その節へ飛ぶ目次 |
| `src/content.ts` | 載せる中身。日本語と英語。公開している事実だけを書く |
| `src/components/liquid-glass/` | Liquid Glass UI のファイル（MIT。`LICENSE`、取り込んだコミットは `UPSTREAM`） |

ページごとの、ガラスの部品で変わるもの:

| ページ | 部品 | 変わるもの |
|---|---|---|
| わたし | スイッチ（English、本文の右のカード） | ページ全体の言葉 |
| わたし | （自己紹介の下の「経歴」の欄） | 学歴と職歴を古い順に。2025年3月 徳島大学大学院 修了、2025年4月 Sansan, Inc. 入社 |
| 活動 | スライダー（年表） | その年の出来事と写真。2027 年には Next のバッジ |
| つくる | ボタングループ | 道具の説明 |
| 旅 | スライダー | 写真の列が流れ、その日の場所と日付 |
| 下のタブバー | タブ（わたし・活動・つくる・旅） | 押すとその節へ飛び、スクロールに合わせてレンズが動く |
| 下の帯 | スライドで確定、ボタン | X を開く、ID をコピーして知らせる |

## 決まり

- `src/components/liquid-glass/` は手で直さない。上流の「ファイルをそのまま写す」決まりに従う。更新するときは上流から写し直し、`UPSTREAM` のコミットを書き換える。
- 上流のうち、コメントに手本の会社の名前を含む `glass-dialog.tsx` と `glass-accordion.tsx` は取り込まない（ADR 0011）。使いたくなったら、先に ADR を書く。
- `dark:` は `data-theme="dark"` のときだけ効く（`src/index.css`）。このサイトは明るい見た目に固定している。
