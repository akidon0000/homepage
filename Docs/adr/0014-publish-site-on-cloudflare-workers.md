---
title: "Site/ を Cloudflare Workers で公開し、dev と本番を分ける"
status: Accepted
proposed: 2026-12-26
accepted: 2026-12-26
supersedes:
---

# Site/ を Cloudflare Workers で公開し、dev と本番を分ける

## Decision（決定事項）

> **`Site/` を Cloudflare Workers の静的配信で公開する。`main` への push で dev に、`v` で始まるタグの push で本番に出す。dev は Cloudflare Access で、許可した人だけに見せる。**

| 環境 | URL | 出るとき | 見られる人 |
|----|------|------|------|
| dev | https://dev.akidon0000.com | `main` への push | Access で許可した人 |
| 本番 | https://akidon0000.com | `v*` のタグの push | 誰でも |

## Context（経緯・背景情報）

公開先が決まっておらず、`Site/` と `Glass/` のどちらを公開するかも ADR 0012 で保留していた。本番に出す前に実際の URL で確かめる場所が要り、そこは許可した人だけに見せたい。`akidon0000.com` の DNS は Cloudflare にある。

## Consideration（比較・検討内容）

| 案 | 概要 | 判定 |
|----|------|------|
| 案1: 現状維持 | 手元の `make serve` でしか見られない | 不採用 |
| 案2: GitHub Pages | 1 つのリポジトリに 1 サイトなので、dev と本番を分けにくい | 不採用 |
| 案3: Vercel | 無料のプランでもログインによる保護はあるが、通れるのは権限のある Vercel の利用者。DNS とは別のサービスが増える | 不採用 |
| 案4: Cloudflare Workers と Access | DNS と同じ場所で、独自ドメイン、証明書、閲覧の制限がそろう。Access は 50 人まで無料 | 採用 |

## Consequences（結果）

- 設定は `wrangler.jsonc`、公開は `.github/workflows/deploy.yml` にある。独自ドメイン以外の URL（workers.dev とプレビュー）は、Access を通らない入口になるので無効にする。
- Access の設定は Cloudflare の管理画面にあり、git には残らない。外れたことに気づけるよう、dev に出すたびに、ログインなしで開けないことを CI で確かめる。
- 本番のタグは、`main` にあるコミットだけに付ける。CI で確かめる。
- リポジトリは公開しているので、Access で隠れるのは dev のページだけで、コードは誰でも読める。
- `Glass/` は公開しない。公開するときは、新しい ADR で決める。

## References（参照）

- 手順: `wiki-repo` スキルの「公開する」
- Workers の独自ドメイン: https://developers.cloudflare.com/workers/configuration/routing/custom-domains/
- Vercel の保護: https://vercel.com/docs/deployment-protection
- 関連 ADR: 0012（`Glass/` を作り、どちらを公開するかを保留した）
- 公開する中身（`Site/dist/`）と `Glass/` の扱いは [ADR 0015](0015-publish-glass-site-as-site.md) で改めた
