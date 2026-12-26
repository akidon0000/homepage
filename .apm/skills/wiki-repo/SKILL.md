---
name: wiki-repo
description: homepage のリポジトリの構成、フォルダの名前の付け方、ADR と手順を更新する基準、Agent Skills（apm）の足し方と名前の付け方、確かめられていない事項（要確認）。構成を変える、フォルダを足す、スキルを足す・名前を変える、ドキュメントを更新するときに読む。
---

# wiki-repo

リポジトリの保守をまとめる。判断の理由は `Docs/adr/` にある。

## リポジトリの保守

- 読み手: このリポジトリの構成を変える人、記録を更新するエージェント
- 目的: リポジトリの構成と、ADR と wiki スキルを更新する基準を示す

### 構成

| 領域 | 場所 | 内容 |
|------|------|------|
| サイト | `Site/` | 公開するページ（`index.html` と下層の 5 ページ）と、共通の `common.css`、`common.js`。デザインの決まりは `wiki-design` |
| 道具 | `Tools/` | デザインの決まりの検査（`check_design.py`）、ナビとフッターを全ページへ写す `sync_chrome.py`、それぞれのテスト、登壇と記事の反響を集める `collect_reach.py`（[update-reach](../update-reach/SKILL.md)）、X の写真を取り込む `collect_photos.py`（[update-photos](../update-photos/SKILL.md)） |
| CI | `.github/workflows/` | PR と `main` への push で `make test` と `make check` を流す（`design-check.yml`）。`Site/` を公開する（`deploy.yml`） |
| 公開の設定 | `wrangler.jsonc` | Cloudflare Workers の dev と本番（ADR 0014） |
| 意思決定 | `Docs/adr/` | 長く残る判断と理由 |
| 自前のスキル | `.apm/skills/` | エージェントが使う手順の正本 |
| 外部スキルの定義 | `apm.yml`、`apm.lock.yaml` | 取り込み元と版、展開先のエージェント |
| 初期設定 | `Makefile` | `make setup` で apm を入れ、スキルを展開する |
| エージェントの入口 | `CLAUDE.md` | 最初に読む短いメモ。手順の本体は wiki-* に置き、ここからは名前で指す。手で書き、git に入れる |
| ライセンス | `LICENSE` | Apache License 2.0 |

### フォルダの名前

- リポジトリの直下のフォルダは、大文字で始まるキャメルケースにする（例: `Docs`、`Tools`、`Sources`）（ADR 0003）。
- `.` で始まるフォルダ（`.apm`、`.github` など）は、ツールが決める名前なので対象外。
- 新しいフォルダを足すときは、この形にする。

### ADR に残す変更

次のどれかに当たる判断は、ADR にする（[write-adr](../write-adr/SKILL.md)）。

- アーキテクチャと、モジュールの境界（どのモジュールに何を置くか、依存の向き）
- 外部依存の採用と不採用
- 守るべき規則（グラウンドルール）の変更
- 条件が変わったら見直す割り切り（再評価の条件を伴うもの）

ファイルを動かしただけで、意味も運用も変わらない変更は ADR にしない。

### wiki-* に残す変更

作業者が辿るパス、コマンド、ワークフローが変わるときは、該当する `wiki-*` スキルを更新する（[write-wiki](../write-wiki/SKILL.md)）。

- Git と PR の決まり、コミットの前の検証（`wiki-git`）
- リポジトリの構成、フォルダの名前、スキルの足し方（`wiki-repo`）
- ページの見た目と文言の決まり、検査の流し方（`wiki-design`）

### 変更の記録

PR を作る前に [auto-create-documentation](../auto-create-documentation/SKILL.md) を呼ぶ。手で変更するときも、同じ基準で記録する。

- 判断は ADR に、手順は wiki-* に書く。
- 文は、採用した内容と理由を肯定の形で書く。選ばなかった案との比較は ADR の Consideration に書く。禁止の決まりは禁止のまま書く。
- 迷ったものは、この skill の「要確認」に書く。ADR には書かない。
- 記録しないときは、理由を一文で最後の報告に書く。

## 公開する

- 読み手: `Site/` を dev か本番に出す人
- 目的: 出し方と、最初に一度だけ要る設定を示す（理由は ADR 0014）

### 出す

| 環境 | 出し方 |
|------|------|
| dev（https://dev.akidon0000.com ） | `main` にマージする |
| 本番（https://akidon0000.com ） | dev で確かめてから、`main` のコミットにタグを付けて push する |

```bash
git switch main && git pull --ff-only
git tag v1.0.0 && git push origin v1.0.0
```

設定だけ確かめるときは、`make deploy ENV=dev DRY=1` を流す（送らない）。

### 最初の設定

1. Cloudflare の Zero Trust で、`dev.akidon0000.com` の Access アプリケーション（Self-hosted）を作り、見てよい人のメールアドレスを許可する。dev に最初に出す前に行う。
2. Cloudflare で、「Edit Cloudflare Workers」の API トークンを作る。対象は、自分のアカウントと `akidon0000.com` だけにする。
3. GitHub の環境 `dev` と `production` のそれぞれに、`CLOUDFLARE_API_TOKEN` と `CLOUDFLARE_ACCOUNT_ID` を登録する。

   ```bash
   for e in dev production; do
     gh secret set CLOUDFLARE_API_TOKEN --env $e
     gh secret set CLOUDFLARE_ACCOUNT_ID --env $e
   done
   ```

dev を見てよい人を増やすときは、1 の Access の許可にメールアドレスを足す。

## Agent Skills

- 読み手: スキルを足す・直す・名前を変える人
- 目的: スキルの正本、取り込み、生成先、命名の決まりを示す

### 正本と生成先

| パス | 役割 |
|------|------|
| `.apm/skills/` | 自前のスキルの正本。編集とコミットはここで行う |
| `apm.yml` | 取り込む外部スキルと、展開先のエージェント（`cursor`、`claude`、`codex`） |
| `apm.lock.yaml` | 解決済みの版と、生成したファイルの記録。コミットする |
| `.agents/`、`.claude/`、`.cursor/`、`.codex/` など | `apm install` が生成する。Git 管理外（`.gitignore`） |

ほかのリポジトリからは、`apm.yml` の `dependencies.apm` に `akidon0000/homepage/.apm/skills/<名前>#<コミット>` と書いて取り込む。

### 命名の決まり

- 接頭辞（`wiki-`、`auto-`、`write-`）の違いと、新しいスキルの名前の付け方は [guideline.md](guideline.md) にある。
- 利用者が頼む作業そのものを表すスキルは、接頭辞を付けず、作業の名前にする。
- `auto-` は、作業の途中で他のスキルの手順から呼ばれ、利用者が直接呼ぶことを想定しないスキルに付ける（例: `auto-create-documentation`、`auto-create-pr`）。
- 旧い名前は残さない。名前を変えたら、[名前を変える](#名前を変える)の手順で、旧い名前の展開先と `apm.lock.yaml` の行を消す。

### スキルを足す・変える

1. `.apm/skills/<名前>/SKILL.md` を作るか、直す。
2. `apm install` を実行する（初回は `make setup`）。
3. `.claude/skills/<名前>/SKILL.md` と `.agents/skills/<名前>/SKILL.md` が生成されたことを確かめる。名前を変えたときは、旧い名前が残っていないことも確かめる。
4. `apm audit --ci` が通ることを確かめる。
5. `git status` で、コミットするファイルに想定外のものがないか確かめる。`apm.lock.yaml` が変わっていれば、一緒にコミットする。

### 名前を変える

`git mv` で `.apm/skills/` の名前を変えて `apm install` を実行すると、旧い名前の展開先と `apm.lock.yaml` の行は自動で消える（「stale ... cleaned」とログに出る）。

1. `git mv .apm/skills/<旧い名前> .apm/skills/<新しい名前>`
2. 旧い名前を参照している他のスキル・Docs を直す（`rg <旧い名前>` で洗い出す）。
3. `apm install` を実行する。
4. `rg '<旧い名前>' apm.lock.yaml` が何も返さず、`apm audit --ci` が通ることを確かめる。

`apm.lock.yaml` を消して `apm install` で作り直す方法は使わない。作り直すと、既存の展開先が「apm の管理外」として扱われる。

## 要確認

記録すべきか迷った判断と、確かめられなかった事実を箇条書きにする。確かめて決まったら、ADR か該当ページに移し、ここから消す。

- `AGENTS.md`（Codex 向け）: `apm install` では生成されない。Codex は `CLAUDE.md` を読まないので、`CLAUDE.md` のメモが Codex に届かない。
