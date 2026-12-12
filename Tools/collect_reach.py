#!/usr/bin/env python3
"""登壇・記事の反響（Qiita・note のいいね、はてなブックマーク数、Speaker Deck の閲覧数）を集めて Glass/src/reach.json に書く。

公開されている API だけを使う。0 や取れなかった分は書かない。
使い方: python3 Tools/collect_reach.py
"""
import json
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "Glass/src/content.ts"
OUT = ROOT / "Glass/src/reach.json"


def get_json(url: str):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            return json.loads(r.read().decode("utf-8"))
    except Exception as e:  # 取れない行は数字なしで進む
        print(f"  取れなかった: {url} ({e})", file=sys.stderr)
        return None


def speakerdeck_views(url: str) -> int | None:
    """デッキのページ先頭にある `title="1,818 views"` を読む。"""
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            html = r.read().decode("utf-8", "ignore")
    except Exception as e:
        print(f"  取れなかった: {url} ({e})", file=sys.stderr)
        return None
    m = re.search(r'title="([\d,]+) views"', html)
    return int(m.group(1).replace(",", "")) if m else None


def urls() -> list[str]:
    text = CONTENT.read_text(encoding="utf-8")
    block = text[text.index("export const VOICES") : text.index("export type Tool")]
    return re.findall(r"(?:href|deck): '([^']+)'", block)


def main() -> None:
    # 取れなかった行は、前の値を残す（一時的な失敗で数字が消えないように）
    old: dict[str, dict[str, int]] = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    result: dict[str, dict[str, int]] = {}
    for u in urls():
        row: dict[str, int] = {}
        q = re.match(r"https://qiita\.com/[^/]+/items/(\w+)", u)
        if q:
            d = get_json(f"https://qiita.com/api/v2/items/{q.group(1)}")
            if d is None:
                if "likes" in old.get(u, {}):
                    row["likes"] = old[u]["likes"]
            elif d.get("likes_count"):
                row["likes"] = d["likes_count"]
            if row:
                result[u] = row
            print(u, row)
            continue
        m = re.match(r"https://note\.com/[^/]+/n/(\w+)", u)
        if m:
            d = get_json(f"https://note.com/api/v3/notes/{m.group(1)}")
            if d is None:
                if "likes" in old.get(u, {}):
                    row["likes"] = old[u]["likes"]
            elif d.get("data", {}).get("like_count"):
                row["likes"] = d["data"]["like_count"]
        if u.startswith("https://speakerdeck.com/"):
            v = speakerdeck_views(u)
            if v is None:
                if "views" in old.get(u, {}):
                    row["views"] = old[u]["views"]
            elif v > 0:
                row["views"] = v
            if row:
                result[u] = row
            print(u, row)
            continue
        b = get_json("https://bookmark.hatenaapis.com/count/entry?url=" + urllib.parse.quote(u, safe=""))
        if b is None:
            if "bookmarks" in old.get(u, {}):
                row["bookmarks"] = old[u]["bookmarks"]
        elif int(b) > 0:
            row["bookmarks"] = int(b)
        if row:
            result[u] = row
        print(u, row)
    OUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"書いた: {OUT.relative_to(ROOT)}（{len(result)} 件）")


if __name__ == "__main__":
    main()
