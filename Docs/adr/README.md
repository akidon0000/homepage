# ADR（設計判断の記録）

- 読み手: homepage で作業する人とエージェント
- 目的: 採用・不採用の判断と、その理由を後から辿れるようにする

判断は、理由と一緒に Markdown でリポジトリに残す。今の手順は `.apm/skills/wiki-*` に書く（0002）。確定していない判断は書かない。書き方の手順は `write-adr` スキルにある。

## 一覧

この表は、ADR を追加する変更と同じ変更で更新する。

| ID | タイトル | 状態 | 概要 | 本文 |
|----|----------|------|------|------|
| 0001 | Agent Skills は apm で管理し、正本を .apm/skills/ に置く | Accepted | 正本は `.apm/skills/`、展開先は git の外。`CLAUDE.md` は手で書いて git に入れる | [0001-manage-agent-skills-with-apm.md](0001-manage-agent-skills-with-apm.md) |
| 0002 | 判断は Docs/adr/ に、手順は wiki-* スキルに置く | Accepted | 判断と手順の置き場を分け、記録と PR のスキルを入れる | [0002-keep-decisions-in-adr-and-procedures-in-skills.md](0002-keep-decisions-in-adr-and-procedures-in-skills.md) |
| 0003 | 直下のフォルダは大文字で始まるキャメルケースにする | Accepted | `Docs`、`Tools` など。`.` で始まるフォルダは対象外 | [0003-name-folders-in-upper-camel-case.md](0003-name-folders-in-upper-camel-case.md) |
| 0004 | 見た目はタイル型の製品サイトの作法に倣い、文言は控えめに短く書く | Superseded | ナビ、全幅と 2 列のタイル、青い丸ボタン。数字や受賞で誇示しない。`Tools/check_design.py` で確かめる | [0004-follow-tiled-product-site-layout-with-modest-copy.md](0004-follow-tiled-product-site-layout-with-modest-copy.md) |
| 0005 | 手本から借りるのは構成と配色だけにし、名前・ロゴ・素材・コードは使わない | Accepted | コピーライトは自分の名前。フォントは埋め込まない。個人のサイトに要らない法務の項目は置かない | [0005-borrow-layout-not-brand-assets.md](0005-borrow-layout-not-brand-assets.md) |
| 0006 | 支援の受け口は GitHub Sponsors にし、ナビのコーヒーのアイコンから案内する | Accepted | 買い物袋の位置にコーヒーのアイコン。支払いはサイトの外に任せる | [0006-accept-support-through-github-sponsors.md](0006-accept-support-through-github-sponsors.md) |
| 0007 | 型を再現する下層のページは、手本の配色をそのページだけで使う | Superseded | ページごとのパレット。手本の色の上の文字は WCAG を満たす。コードは等幅フォント | [0007-allow-page-palettes-for-reproduced-pages.md](0007-allow-page-palettes-for-reproduced-pages.md) |
| 0008 | トップの「あきどん」のタイルだけ、背景の写真を右へ流す | Superseded | 例外は index.html の drift だけ。prefers-reduced-motion で止める | [0008-drift-photos-behind-top-tile.md](0008-drift-photos-behind-top-tile.md) |
| 0009 | トクメモ＋の「徳島大学生の7割」だけは、割合を出してよい | Superseded | 例外は index.html と tokumemo.html のこの言い回しだけ | [0009-allow-tokumemo-share-phrase.md](0009-allow-tokumemo-share-phrase.md) |
| 0010 | 流れる写真は反転した帯を持つカードの形にし、一時停止ボタンを付ける | Superseded | 正方形の写真とぼかした帯の説明。drift を使うページには一時停止ボタンが要る | [0010-reflected-photo-cards-with-pause.md](0010-reflected-photo-cards-with-pause.md) |
| 0011 | 手本にした会社の名前は、リポジトリのどこにも書かない | Accepted | 型の名前で呼び、寸法と色は数字で残す。検査は名前をハッシュで照合する | [0011-do-not-name-the-model-company.md](0011-do-not-name-the-model-company.md) |
| 0012 | ガラスの UI で触って読むホームページを、Glass/ に React で作る | Superseded | Liquid Glass UI（MIT）を写して使う。名前を含む 2 ファイルは取り込まない | [0012-glass-site-with-liquid-glass-ui.md](0012-glass-site-with-liquid-glass-ui.md) |
| 0013 | 自己紹介にも、「徳島大学生の7割以上」だけは割合を出してよい | Superseded | 例外は about.html のこの言い回しだけ。ADR 0009 の例外に足す | [0013-allow-share-phrase-in-about.md](0013-allow-share-phrase-in-about.md) |
| 0014 | Site/ を Cloudflare Workers で公開し、dev と本番を分ける | Accepted | `main` で dev、`v*` のタグで本番。dev は Access で許可した人だけに見せる | [0014-publish-site-on-cloudflare-workers.md](0014-publish-site-on-cloudflare-workers.md) |
| 0015 | ガラスの UI のサイトを Site/ に置き換えて公開する | Accepted | `Glass/` を `Site/` に改名し、`Site/dist/` を公開する。タイル型の決まりと検査はやめる | [0015-publish-glass-site-as-site.md](0015-publish-glass-site-as-site.md) |
| 0016 | あいさつの波は、引き寄せの動きを外し、シェーダーを先に作ってから出す | Accepted | 波が出るところで止まった原因と直し方。止まりは、キャッシュが空の Safari を録画して調べる | [0016-start-wave-without-gather.md](0016-start-wave-without-gather.md) |

### 状態

- **Accepted**: 採用済み。今も有効
- **Superseded**: 後の ADR で置き換えた。内容は履歴として残す

## 配置

```text
Docs/adr/
  README.md              # この一覧と書き方
  TEMPLATE/NNNN-slug.md  # 新しい ADR の雛形
  NNNN-slug.md           # 1 件 1 ファイル
```

- 番号は、既存の最大番号 + 1 にする（4 桁、ゼロ埋め）。`TEMPLATE/` は数えない。
- slug は短い kebab-case の英語にする。
- 本文は日本語だけで書く。

## 書き方

1. `TEMPLATE/NNNN-slug.md` をコピーして書く。
2. Decision → Context → Consideration → Consequences → References の順に書く。
3. Consideration には、必ず現状維持の案を入れる。
4. 一覧の表に行を足す。状態を変えたときは、その行も直す。

既存の決定を覆すときは、新しい ADR の `supersedes` に旧い番号を書く。旧い ADR の `status` を `Superseded` にし、置き換え先へのリンクを References に足す。内容は消さない。
