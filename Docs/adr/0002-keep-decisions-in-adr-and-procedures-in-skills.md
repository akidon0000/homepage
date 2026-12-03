---
title: "判断は Docs/adr/ に、手順は wiki-* スキルに置く"
status: Accepted
proposed: 2026-12-03
accepted: 2026-12-03
supersedes:
---

# 判断は Docs/adr/ に、手順は wiki-* スキルに置く

## Decision（決定事項）

> **長く残る判断と理由は `Docs/adr/` に ADR として書く。作業者が辿る手順は wiki-* スキル（`wiki-git`、`wiki-repo`）に書く。** `CLAUDE.md` は入口として短いメモだけを置き、手順の本体はスキルの名前で指す。

書き方の手順は `write-adr`、`write-wiki`、記録先の振り分けは `auto-create-documentation`、PR の作り方は `auto-create-pr` に置く。

## Context（経緯・背景情報）

判断の理由がコミットのメッセージや会話にだけ残ると、後から探せない。手順が README や `CLAUDE.md` に散らばると、どれが今の手順か分からなくなる。

## Consideration（比較・検討内容）

| 案 | 概要 | 判定 |
|----|------|------|
| 案1: 現状維持（記録の置き場を決めない） | 書く場所を選ばなくてよいが、判断を後から探せない | 不採用 |
| 案2: すべて `CLAUDE.md` に書く | 1 か所で読めるが、長くなると毎回の読み込みが重く、Codex には届かない | 不採用 |
| 案3: 判断は ADR、手順は wiki-* スキル | 決めたことは一覧から辿れ、手順はスキルとして必要なときに読まれる | 採用 |

wiki-* のジャンルは、`wiki-git` と `wiki-repo` の 2 つから始める。ジャンルを足すときは ADR で決める。

## Consequences（結果）

- 決めたことは `Docs/adr/README.md` の一覧から辿れる。
- 変更のたびに、どこへ記録するかを `auto-create-documentation` の表で選ぶ手間が増える。
- `main` へ直接コミットせず、ブランチと PR で進める（`wiki-git`）。

## References（参照）

- 関連 ADR: 0001
