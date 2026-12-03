---
title: "支援の受け口は GitHub Sponsors にし、ナビのコーヒーのアイコンから案内する"
status: Accepted
proposed: 2026-12-03
accepted: 2026-12-03
supersedes:
---

# 支援の受け口は GitHub Sponsors にし、ナビのコーヒーのアイコンから案内する

## Decision（決定事項）

> **「コーヒーを1杯おごる」支援の受け口は GitHub Sponsors（https://github.com/sponsors/akidon0000）にする。** ナビの右端、apple.com でバッグがある位置にコーヒーのアイコンを置き、押すと開くドロップダウンから案内する。サイトの中では支払いを扱わない。

## Context（経緯・背景情報）

apple.com のナビには検索とバッグのアイコンがある。バッグの位置に、作ったものへの支援を受ける入口を置きたい。支払いはサイトの外のサービスに任せ、静的なサイトのままにする。

## Consideration（比較・検討内容）

| 案 | 概要 | 判定 |
|----|------|------|
| 案1: 現状維持（支援の入口を置かない） | ナビのバッグの位置が空く | 不採用 |
| 案2: Buy Me a Coffee | 「コーヒーをおごる」そのものの仕組み。手数料がかかる | 不採用 |
| 案3: GitHub Sponsors | コードを置いている GitHub で完結し、手数料がない。審査と受け取り口座の登録が要る | 採用 |
| 案4: Ko-fi、OFUSE | Ko-fi は海外向け、OFUSE は円で受け取れる | 不採用 |

## Consequences（結果）

- GitHub Sponsors の登録（審査と口座）は akidon0000 が行う。登録が済むまで、ボタンの先は GitHub Sponsors の案内のページになる。
- 支援を受けるサービスを変えるときは、新しい ADR を書き、`Site/` のリンクを同じ変更で直す。
- サイトは閲覧者の情報を集めないので、プライバシーポリシーはまだ置かない（ADR 0005）。

## References（参照）

- 手順と決まり: `.apm/skills/wiki-design/SKILL.md` の「ナビのドロップダウン」
- 関連 ADR: 0004、0005
