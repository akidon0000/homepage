---
title: "ガラスの UI で触って読むホームページを、Glass/ に React で作る"
status: Superseded
proposed: 2026-12-10
accepted:
supersedes:
---

# ガラスの UI で触って読むホームページを、Glass/ に React で作る

## Decision（決定事項）

> **ガラスの UI で自己紹介を操作して読むホームページを、`Glass/` に React 19、Vite、Tailwind CSS v4 で作る。ガラスの部品は Liquid Glass UI（MIT）のファイルを `Glass/src/components/liquid-glass/` にそのまま写して使う。** いまの `Site/`（静的な HTML、ADR 0004）はそのまま残し、どちらを公開するかは別に決める。

## Context（経緯・背景情報）

`Site/` はタイル型の製品サイトの作法に倣い、控えめに作った。一方で、個性を出す試作（`Labs/`）を作るなかで、触って読む作りに手応えがあった。Liquid Glass UI は、ボタン、タブ、スライダー、スイッチ、ページ送りの波などを WebGL2 のガラスで描く部品集で、自己紹介を「操作すると説明が変わる」形にするのに向いている。

Liquid Glass UI は npm パッケージではなく、ファイルを写して使う。React 19、Tailwind CSS v4、`@/` の別名が前提で、静的な HTML には入れられない。

## Consideration（比較・検討内容）

| 案 | 概要 | 判定 |
|----|------|------|
| 案1: `Site/` に入れる | 静的な HTML のままでは React の部品を使えない。デザインの決まり（ADR 0004）とも合わない | 不採用 |
| 案2: ガラスの見た目を自分で CSS で作る | 上流は「エンジンを作り直さない」ことを決まりにしていて、見た目も届かない | 不採用 |
| 案3: 新しいリポジトリを作る | 決まりや記録が分かれ、公開の判断もしにくい | 不採用 |
| 案4: `Glass/` に React で作り、部品は写して使う | `Site/` を崩さず試せ、上流の決まりにも従える | 採用 |

## Consequences（結果）

- `Glass/src/components/liquid-glass/` は手で直さない。更新は上流から写し直し、取り込んだコミットを `UPSTREAM` に書く。`LICENSE`（MIT）を同じ場所に置く。
- 上流のうち、コメントに手本の会社の名前を含む `glass-dialog.tsx` と `glass-accordion.tsx` は取り込まない（ADR 0011）。`make test` の名前の検査が、取り込んだファイルにも効く。
- `Glass/node_modules/` と `dist/` は git に入れず、名前の検査からも外す。
- `@ui-sdk/core` と `@ui-sdk/react` はベータなので、上流が指定する版（`0.1.0-beta.13`）に固定する。
- デザインの検査（`Tools/check_design.py`）は `Site/` だけを見る。`Glass/` の見た目の決まりは `Glass/README.md` に書く。
- WebGL2 がない環境や、動きを減らす設定では、部品は CSS の見た目に戻り、ページ送りの波は出ない。

## References（参照）

- Liquid Glass UI: https://liquidglass.onemorethink.dev/docs （MIT、https://github.com/bilalgursen/liquid-glass ）
- 手順: `Glass/README.md`
- 関連 ADR: 0004（`Site/` の見た目）、0011（手本にした会社の名前を書かない）
- 置き換え先: [ADR 0015](0015-publish-glass-site-as-site.md)
