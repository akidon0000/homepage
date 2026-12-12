---
name: update-reach
description: homepage の「登壇と記事」に出す反響の数字（Qiita・note のいいね、はてなブックマーク数、Speaker Deck の閲覧数）を集め直して reach.json を更新し、コミットして push する。「反響を更新して」「スキの数を更新」「登壇と記事の数字を最新にして」などの依頼や、定期実行（毎日 1 回）で使う。
---

# 反響の数字を更新する

`Glass/src/reach.json` は、登壇・記事・取材の各 URL の反響を保存したスナップショット。サイトはこれを読んで表示する。外部の API を、ページを開くたびには呼ばない。

## いつ使うか

- 「登壇と記事」の数字を最新にしたいとき。
- 定期実行（毎日 1 回）のとき。`/schedule` か `/loop` から、このスキルを指定して呼ぶ。
- `Glass/src/content.ts` の `VOICES` に項目を足したあと。新しい項目の数字が入る。

## 手順

1. `git fetch` して `git status -sb` で、behind でないことと、他の変更が無いことを確かめる。behind なら先に `git pull --rebase` する。
2. 実行する。

   ```bash
   python3 Tools/collect_reach.py
   ```

   取れなかった URL は標準エラーに「取れなかった」と出る。その行は、前の値を残す。
3. `git diff Glass/src/reach.json` で、変わった数字を見る。数字が急に下がった行、全部消えた行があれば、API の不調を疑い、コミットせずに報告する。
4. 差分があるときだけコミットして、`feat` 系ではなく、現在のブランチへ push する。差分が無ければ「変更なし」と報告して終える。

   ```bash
   git add Glass/src/reach.json
   git commit -m "反響の数字を更新する"
   git push
   ```

   コミットの末尾に、その会話の指定どおりの共同作者の行を付ける。

## 守ること

- 触るのは `Glass/src/reach.json` だけ。`content.ts` や画面のコードは、このスキルでは直さない。
- 数字の 0 と、取れなかった分は、ファイルに書かない（画面にも出さない）。
- 取れる数字は、Qiita・note のいいね、はてなブックマーク数、Speaker Deck の閲覧数（デッキのページ先頭の `N views`）。
- force push はしない。push 先は `akidon0000` のリポジトリだけ。

## 正本

- 集めるスクリプト: `Tools/collect_reach.py`
- 表示: `Glass/src/Home.tsx` の `Voices`
