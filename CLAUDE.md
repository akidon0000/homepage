# homepage の作業メモ

- 読み手: このリポジトリで作業するエージェント
- 目的: 毎回調べ直していた手順を残す

## デザインを崩さない

- `Site/` はガラスの UI の React のサイト（ADR 0015）。手を付ける前に `wiki-design` スキルと `Site/README.md` を読む。
- 文言は控えめに短く、公開している事実だけを書く。手本にした会社の名前は、コード・コメント・ドキュメント・コミット・PR のどこにも書かない（ADR 0011）。
- `Site/` を直したら、コミットの前に `make check` を流す。通らなければコミットしない。
- 決まりそのものを変えるときは、新しい ADR を書き、`wiki-design` を同じ変更で直す。

## 記録の置き場

- 決めたことは `Docs/adr/`、手順は wiki-* スキル（`wiki-git`、`wiki-repo`、`wiki-design`）にある。変更のあとは `auto-create-documentation` で記録先を決める。
- スキルの正本は `.apm/skills/<名前>/`。直すときはそこを編集し、`apm install`（初回は `make setup`）で `.claude/skills/` などへ展開し直す。展開先は git に入れない。
