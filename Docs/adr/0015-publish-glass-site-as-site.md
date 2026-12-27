---
title: "ガラスの UI のサイトを Site/ に置き換えて公開する"
status: Accepted
proposed: 2026-12-27
accepted: 2026-12-27
supersedes: 0004, 0007, 0008, 0009, 0010, 0012, 0013
---

# ガラスの UI のサイトを Site/ に置き換えて公開する

## Decision（決定事項）

> **`Glass/` の React のサイトを `Site/` に改名し、これまでの静的な HTML を消す。公開するのは `Site/` をビルドした `Site/dist/` で、dev と本番の分け方は ADR 0014 のままにする。**

- React 19、Vite、Tailwind CSS v4 と、Liquid Glass UI（MIT）のファイルを写した `Site/src/components/liquid-glass/` で作る。
- タイル型の見た目の決まりと、その検査（`check_design.py`、`sync_chrome.py`）はやめる。見た目と文言の決まりは `Site/README.md` と `wiki-design` に書く。
- 文言は控えめに短く、公開している事実だけを書く。割合は「学内の 7 割以上の学生に利用される」の 1 つだけを出す。
- 手本にした会社の名前を書かない決まり（ADR 0011）は続け、`Tools/check_names.py` で確かめる。

## Context（経緯・背景情報）

手直しを重ねてきたのは `Glass/` で、公開されていた `Site/` は古くなっていた。`Glass` という名前は、サイトの置き場の名前に向かない。

## Consideration（比較・検討内容）

| 案 | 概要 | 判定 |
|----|------|------|
| 案1: 現状維持 | 公開は静的な `Site/`、`Glass/` は試作のまま。古い内容が公開され続ける | 不採用 |
| 案2: `Glass/` の名前のまま、公開先だけ差し替える | 使わない `Site/` と検査が残り、名前も残る | 不採用 |
| 案3: `Glass/` を `Site/` に改名し、古いサイトを消す | サイトが 1 つになる。古いサイトは git の履歴にある | 採用 |

## Consequences（結果）

- 公開のたびに `npm ci` とビルドが要る。`make deploy` がまとめて行う。
- タイル型の下層ページ（`about.html` などの URL）はなくなる。
- 色、装飾、文言を機械で確かめる仕組みはなくなり、レビューで確かめる。
- `Site/src/components/liquid-glass/` は手で直さない。更新は上流から写し直し、`UPSTREAM` を書き換える。`@ui-sdk/core` と `@ui-sdk/react` は `0.1.0-beta.13` に固定する。上流の `glass-dialog.tsx` と `glass-accordion.tsx` は取り込まない（ADR 0011）。
- 本番は、`v` で始まるタグを push するまで古いサイトのままになる。

## References（参照）

- 関連 ADR: 0005、0006、0011、0014（続ける）、0004、0007〜0010、0012、0013（置き換える）
