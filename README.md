# homepage

あきどん（@akidon0000）の個人ホームページ。タイル型の製品サイトの作法に倣ったデザインの静的サイト。

## 手元で見る

```bash
make serve   # http://localhost:8765
make sync    # ナビとフッターを index.html から全ページへ写す
make check   # デザインの決まりと、ナビとフッターのずれを確かめる
```

## 公開

`main` に入ると dev（https://dev.akidon0000.com 、許可した人だけ）に、`v` で始まるタグを push すると本番（https://akidon0000.com ）に出る。手順は [wiki-repo](.apm/skills/wiki-repo/SKILL.md) の「公開する」にある。

## デザインの決まり

見た目はタイル型の製品サイトの作法に倣い、文言は控えめに短く書く（[ADR 0004](Docs/adr/0004-follow-tiled-product-site-layout-with-modest-copy.md)）。決まりの中身は [wiki-design](.apm/skills/wiki-design/SKILL.md) にあり、機械で確かめられる部分は `Tools/check_design.py` が PR ごとに GitHub Actions で確かめる。

## スキル

スキルは [apm](https://microsoft.github.io/apm/) で管理する。正本は `.apm/skills/<名前>/` にあり、`apm install` で `.claude/skills/`、`.agents/skills/` などに展開する（展開先は git に入れない）。clone した直後は、次で apm を入れて展開する。

```bash
make setup
```

| スキル | 中身 |
| --- | --- |
| [write-adr](.apm/skills/write-adr/SKILL.md) | 設計判断を `Docs/adr/` に ADR として書く |
| [write-wiki](.apm/skills/write-wiki/SKILL.md) | 手順を wiki-* スキルに書く |
| [wiki-git](.apm/skills/wiki-git/SKILL.md) | ブランチ、コミット、PR の決まりと、コミットの前に流す検証 |
| [wiki-repo](.apm/skills/wiki-repo/SKILL.md) | リポジトリの構成、フォルダの名前、記録の基準、スキルの足し方 |
| [wiki-design](.apm/skills/wiki-design/SKILL.md) | ページの見た目と文言の決まり、検査の流し方 |
| [update-reach](.apm/skills/update-reach/SKILL.md) | 登壇と記事の反響の数字を集め直して `reach.json` を更新する（定期実行向け） |
| [update-photos](.apm/skills/update-photos/SKILL.md) | X の画像つき投稿から写真を集め直して `photos.json` を更新する（ログインした Chrome が要る） |
| [auto-create-documentation](.apm/skills/auto-create-documentation/SKILL.md) | 変更のあと、判断と手順をどこに残すかを決めて書く |
| [auto-create-pr](.apm/skills/auto-create-pr/SKILL.md) | コミット、push、PR の作成をまとめて行う |

設計判断の記録（ADR）は [Docs/adr/](Docs/adr/README.md) にある。

## ライセンス

[Apache License 2.0](LICENSE)。Copyright 2026 akidon0000
