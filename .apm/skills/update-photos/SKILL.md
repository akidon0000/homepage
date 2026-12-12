---
name: update-photos
description: homepage の「フォトライブラリ」に出す写真を、X の自分の投稿（画像つき）から集め直して photos.json を更新し、コミットして push する。「写真を更新して」「フォトライブラリを最新にして」「Xの写真を取り込んで」などの依頼で使う。ログインした Chrome（Claude in Chrome）が要る。
---

# フォトライブラリの写真を更新する

`Glass/src/photos.json` は、X の `@akidon0000` の画像つき投稿から集めた写真の一覧（`[投稿の id, 日付, 画像の id]`、新しい順）。サイトはこれを読んで、3×3 の格子に並べる。X の API は使えないので、ログイン済みの Chrome で検索結果を読んで集める。

## いつ使うか

- X に新しく写真を投稿したあと、サイトにも出したいとき。
- 定期実行には向かない（ログインした Chrome が要る）。

## 手順

1. `git fetch` して `git status -sb` で、behind でないことと、他の変更が無いことを確かめる。behind なら先に `git pull --rebase` する。
2. Claude in Chrome で、次の検索結果を新しいタブで開く。ログインしていなければ、ユーザーにログインを頼む（パスワードは扱わない）。

   `https://x.com/search?q=from%3Aakidon0000%20filter%3Aimages%20-filter%3Areplies&f=live`

3. ページで、次を実行する。ゆっくり下へ送りながら、投稿の id と画像の id を集める。新しい分だけでよいときは、`i<60` を小さくする（1 回に 10 件前後）。実行が 45 秒を超えるとクライアントは切れるが、ページの中では続くので、あとで `window.__s` を読む。

   ```js
   const out=new Map(); let still=0,last=0;
   for(let i=0;i<60&&still<4;i++){
     document.querySelectorAll('article').forEach(ar=>{
       const t=ar.querySelector('a[href*="/status/"] time'), a=t&&t.closest('a');
       const m=a&&a.getAttribute('href').match(/^\/akidon0000\/status\/(\d+)/); if(!m) return;
       const p=[...ar.querySelectorAll('[data-testid="tweetPhoto"] img')].map(i=>(i.src.match(/media\/([\w-]+)/)||[])[1]).filter(Boolean);
       if(p.length) out.set(m[1],p)});
     if(out.size===last) still++; else {still=0; last=out.size}
     window.scrollBy(0,2200); await new Promise(r=>setTimeout(r,1400));
   }
   window.__s=[...out].map(([id,p])=>id+':'+p.join('+')).join(';')
   ```

4. `window.__s` を読み出す。1 回の結果が約 1000 文字で切れるので、`;` の区切りで 900 文字ほどずつに分けて、何回かに分けて読む。
5. 読んだ文字列を、作業用のファイル（リポジトリの外）に書いて、取り込む。

   ```bash
   python3 Tools/collect_photos.py /path/to/raw.txt
   ```

   すでにある写真は残り、新しいものだけが足される。「新しく N 枚」と出る。
6. `git diff --stat Glass/src/photos.json` を見る。足された分が、投稿した写真と合っていれば、スマホ幅で描画して確かめる。
7. コミットして、現在のブランチへ push する。差分が無ければ「変更なし」と報告して終える。

   ```bash
   git add Glass/src/photos.json
   git commit -m "フォトライブラリの写真を更新する"
   git push
   ```

   コミットの末尾に、その会話の指定どおりの共同作者の行を付ける。

## 守ること

- 触るのは `Glass/src/photos.json` だけ。
- 集めるのは、自分の投稿（`-filter:replies`、`from:akidon0000`）の画像だけ。他人の投稿、返信、リポストは入れない。
- 投稿の日付は、id から割り出す（検索結果の表示には頼らない）。
- X の画面や API の仕様が変わって、集まる件数が急に減ったときは、コミットせずに報告する。
- force push はしない。push 先は `akidon0000` のリポジトリだけ。

## 正本

- 取り込むスクリプト: `Tools/collect_photos.py`
- 表示: `Glass/src/Home.tsx` の `Trips`
