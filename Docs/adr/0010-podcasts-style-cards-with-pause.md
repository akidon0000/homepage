---
title: "流れる写真は Podcasts のページのカードの形にし、一時停止ボタンを付ける"
status: Accepted
proposed: 2026-12-04
accepted: 2026-12-04
supersedes:
---

# 流れる写真は Podcasts のページのカードの形にし、一時停止ボタンを付ける

## Decision（決定事項）

> **トップの流れる写真（ADR 0008）は、apple.com/jp/apple-podcasts/ のカードの形にする。** 正方形の写真の下に、同じ写真を上下反転してぼかした帯を置き、そこに説明と出典（X の投稿、note の記事）を白い文字で載せる。列の右下に一時停止ボタンを置き、押すと止まり、もう一度押すと再開する。

## Context（経緯・背景情報）

ADR 0008 で写真を流すことにしたが、止める手段はマウスを載せたときとフォーカスしたときだけで、スマホでは止められなかった。WCAG 2.2.2（一時停止、停止、非表示）は、5 秒を超えて自動で動くものに止める手段を求める。apple.com の Services、Podcasts、Arcade のページも、流れる列ごとに一時停止ボタンを置いている。

## Consideration（比較・検討内容）

| 案 | 概要 | 判定 |
|----|------|------|
| 案1: 角丸の写真だけを流す（ADR 0008 のまま） | 写真が何かわからず、スマホでは止められない | 不採用 |
| 案2: Services の形（16:9 の写真と、下に文字） | 写真が横長に切られ、縦長の写真が見づらい | 不採用 |
| 案3: Podcasts の形（正方形と、ぼかした帯の説明）と一時停止ボタン | 写真の中身と出典がわかり、どの端末でも止められる | 採用 |

## Consequences（結果）

- `Tools/check_design.py` は、`drift` を使うページに一時停止ボタン（`data-marquee-toggle`）が無ければ違反にする。
- ボタンの動きは `common.js` に置く。`aria-label` を「一時停止」と「再開」で切り替える。
- 視差効果を減らす設定のときは、列が動かないのでボタンも隠す。

## References（参照）

- 手本: https://www.apple.com/jp/apple-podcasts/ 、https://www.apple.com/jp/services/
- WCAG 2.2 達成基準 2.2.2: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- 関連 ADR: 0008（トップのタイルの背景を流す例外）
