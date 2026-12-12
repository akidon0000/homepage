#!/usr/bin/env python3
"""X から集めた写真の一覧を、Glass/src/photos.json に取り込む。

標準入力か引数のファイルから、`投稿の id:画像の id+画像の id;投稿の id:...` の形の文字列を読む。
投稿の日付は、id（スノーフレーク）から日本時間で割り出す。すでにある写真は残し、新しいものを足して、新しい順に並べ直す。
使い方: python3 Tools/collect_photos.py raw.txt
"""
import datetime
import json
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "Glass" / "src" / "photos.json"
JST = datetime.timezone(datetime.timedelta(hours=9))


def day(post_id: int) -> str:
    ms = (post_id >> 22) + 1288834974657
    return datetime.datetime.fromtimestamp(ms / 1000, JST).strftime("%Y-%m-%d")


def parse(text: str) -> list[list[str]]:
    rows = []
    for chunk in text.replace("\n", ";").split(";"):
        chunk = chunk.strip()
        if not chunk:
            continue
        post, medias = chunk.split(":")
        for media in medias.split("+"):
            rows.append([post, day(int(post)), media])
    return rows


def main() -> None:
    text = Path(sys.argv[1]).read_text(encoding="utf-8") if len(sys.argv) > 1 else sys.stdin.read()
    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else []
    merged = {row[2]: row for row in old}
    added = 0
    for row in parse(text):
        if row[2] not in merged:
            added += 1
        merged[row[2]] = row
    # 新しい投稿が先。同じ投稿の中では、X に載っている順を保つ
    order = {}
    for row in parse(text) + old:
        order.setdefault(row[2], len(order))
    rows = sorted(merged.values(), key=lambda r: (-int(r[0]), order[r[2]]))
    OUT.write_text(json.dumps(rows, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    print(f"{len(rows)} 枚（新しく {added} 枚）", file=sys.stderr)


if __name__ == "__main__":
    main()
