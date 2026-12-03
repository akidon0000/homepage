# homepage の作業メモ

- 読み手: このリポジトリで作業するエージェント
- 目的: 毎回調べ直していた手順を残す

## デザインを崩さない

- `Site/` の見た目と文言は、apple.com の作法に倣い、文言は控えめに短く書く（ADR 0004）。手を付ける前に `wiki-design` スキルを読む。
- グラデーション文字、独自のアクセント色、流れる文字帯、数字のカード、受賞や割合の誇示は足さない（例外はトクメモ＋の「徳島大学生の7割」だけ。ADR 0009）。頼まれても、まず ADR 0004 と食い違うことを伝える。
- `Site/` を直したら、コミットの前に `make check` を流す。通らなければコミットしない。
- 決まりそのものを変えるときは、新しい ADR を書き、`wiki-design` と `Tools/check_design.py` を同じ変更で直す。

## 記録の置き場

- 決めたことは `Docs/adr/`、手順は wiki-* スキル（`wiki-git`、`wiki-repo`、`wiki-design`）にある。変更のあとは `auto-create-documentation` で記録先を決める。
- スキルの正本は `.apm/skills/<名前>/`。直すときはそこを編集し、`apm install`（初回は `make setup`）で `.claude/skills/` などへ展開し直す。展開先は git に入れない。
