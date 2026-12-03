#!/usr/bin/env python3
"""ナビとフッター（chrome）を index.html から全ページへ写す。

各ページの <!-- chrome:top --> 〜 <!-- /chrome:top --> と
<!-- chrome:footer --> 〜 <!-- /chrome:footer --> を、index.html の同じ部分で置き換える。
ナビのいまのページへのリンクには aria-current="page" を付ける。

使い方: python3 Tools/sync_chrome.py [Site]      # 写す
        python3 Tools/sync_chrome.py --check [Site]  # ずれていれば終了コード 1
"""
from __future__ import annotations

import re
import sys
from pathlib import Path
from typing import Dict, List

BLOCKS = ("top", "footer")


def block_re(name: str) -> re.Pattern:
    return re.compile(rf"<!-- chrome:{name} -->.*?<!-- /chrome:{name} -->", re.S)


def strip_current(html: str) -> str:
    return html.replace(' aria-current="page"', "")


def with_current(block: str, page: str) -> str:
    block = strip_current(block)
    return block.replace(f'<a href="{page}">', f'<a href="{page}" aria-current="page">', 1)


def source_blocks(root: Path) -> Dict[str, str]:
    src = (root / "index.html").read_text(encoding="utf-8")
    out = {}
    for name in BLOCKS:
        m = block_re(name).search(src)
        if not m:
            raise SystemExit(f"index.html に chrome:{name} の印がない")
        out[name] = strip_current(m.group(0))
    return out


def synced(html: str, page: str, blocks: Dict[str, str]) -> str:
    for name in BLOCKS:
        if not block_re(name).search(html):
            raise SystemExit(f"{page} に chrome:{name} の印がない")
        html = block_re(name).sub(lambda _: with_current(blocks[name], page), html, count=1)
    return html


def main(argv: List[str]) -> int:
    check = "--check" in argv
    args = [a for a in argv[1:] if a != "--check"]
    root = Path(args[0] if args else "Site")
    blocks = source_blocks(root)
    stale = []
    for path in sorted(root.glob("*.html")):
        html = path.read_text(encoding="utf-8")
        new = synced(html, path.name, blocks)
        if new != html:
            stale.append(path)
            if not check:
                path.write_text(new, encoding="utf-8")
    if check and stale:
        for p in stale:
            print(f"{p}: ナビかフッターが index.html とずれている。make sync で直す")
        return 1
    print(("ずれなし" if check else "写した") + f": {len(list(root.glob('*.html')))} ページ")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
