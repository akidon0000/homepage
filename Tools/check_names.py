#!/usr/bin/env python3
"""手本にした会社の名前が、リポジトリのどこにもないことを確かめる（ADR 0011）。

使い方: python3 Tools/check_names.py
名前はハッシュで照合するので、このコードにも名前は書かない。
"""
from __future__ import annotations

import hashlib
import re
import sys
from pathlib import Path
from typing import List, Tuple

ROOT = Path(__file__).resolve().parent.parent
SKIP = {".git", "apm_modules", ".claude", ".agents", ".cursor", ".codex", "node_modules", "dist", ".wrangler"}
LOGO_GLYPH = "\uf8ff"  # 私用領域にある、手本の会社のロゴ文字

BANNED_NAME_HASHES = {
    "3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b",
    "70ba620b50e6496c39f14e573672e8da1cab6ca9e3db807feb830d937f7aa972",
}
WORD = re.compile(r"[A-Za-z][A-Za-z0-9]*")


def banned_words(text: str) -> List[Tuple[int, str]]:
    """禁じた名前に当たる語の位置と語を返す。-、.、/ で区切った語も 1 語ずつ見る。"""
    return [(m.start(), m.group(0)) for m in WORD.finditer(text)
            if hashlib.sha256(m.group(0).lower().encode()).hexdigest() in BANNED_NAME_HASHES]


def check(root: Path) -> List[str]:
    hits: List[str] = []
    for f in root.rglob("*"):
        rel = f.relative_to(root)
        if not f.is_file() or set(rel.parts) & SKIP or f.name == "apm.lock.yaml":
            continue
        try:
            text = f.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        hits += [f"{rel}: {w}" for _, w in banned_words(f"{text} {rel}")]
        if LOGO_GLYPH in text:
            hits.append(f"{rel}: ロゴ文字")
    return hits


if __name__ == "__main__":
    found = check(ROOT)
    print("\n".join(found) if found else "OK: 手本にした会社の名前はない")
    sys.exit(1 if found else 0)
