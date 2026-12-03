---
title: "Agent Skills は apm で管理し、正本を .apm/skills/ に置く"
status: Accepted
proposed: 2026-12-03
accepted: 2026-12-03
supersedes:
---

# Agent Skills は apm で管理し、正本を .apm/skills/ に置く

## Decision（決定事項）

> **スキルの正本は `.apm/skills/<名前>/` に置き、`apm install` で各エージェントの置き場（`.claude/skills/`、`.agents/skills/` など）に展開する。展開先は git に入れない。** `CLAUDE.md` は手で書く作業メモとして git に入れ、apm からは作らない。

展開先のエージェントは `apm.yml` の `targets`（cursor、claude、codex）で決める。初回は `make setup` で apm を入れて展開する。

## Context（経緯・背景情報）

エージェント（Claude Code、Codex、Cursor）ごとにスキルの置き場が違う。手でコピーやリンクを保つと、片方だけ古くなる。ほかのリポジトリからスキルを取り込むときも、版を固定して取り込みたい。

## Consideration（比較・検討内容）

| 案 | 概要 | 判定 |
|----|------|------|
| 案1: 現状維持（スキルを置かない、または `.claude/skills/` に直接置く） | 手軽だが、Claude Code 以外のエージェントに届かない | 不採用 |
| 案2: 正本を 1 か所に置き、エージェントごとの置き場へ手でリンクする | リンクを手で保つ必要がある | 不採用 |
| 案3: `.apm/skills/` を正本にし、`apm install` で展開する | 展開先を `targets` で増やせる。外のスキルを版つきで取り込める | 採用 |

## Consequences（結果）

- Claude Code と Codex と Cursor が、同じスキルを読み込む。
- スキルを直したら `apm install` を流す必要がある。手順は `wiki-repo` の「スキルを足す・変える」。
- Codex 向けの `AGENTS.md` は作られないので、`CLAUDE.md` のメモは Codex に届かない（`wiki-repo` の要確認）。

## References（参照）

- コミット・PR: 最初のコミット
- 関連 ADR: 0002
