#!/usr/bin/env python3
"""Site/ の HTML が、デザインの決まり（ADR 0004、wiki-design スキル）を守っているか確かめる。

使い方: python3 Tools/check_design.py [Site]
違反があれば一覧を出して終了コード 1 で終わる。
"""
from __future__ import annotations

import hashlib
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from typing import List, Tuple

# 手本の作法で使う色だけを許す（白・黒・グレーと青）。足すときは ADR を書いてから、ここと wiki-design を同時に直す。
PALETTE = {
    "#fff", "#ffffff", "#000", "#000000",
    "#1d1d1f",  # 本文の黒
    "#f5f5f7", "#fbfbfd",  # 面のグレー
    "#6e6e73", "#424245", "#86868b", "#a1a1a6",  # 補助の文字
    "#d2d2d7", "#e8e8ed",  # 罫線、ナビの文字
    "#0071e3", "#0077ed",  # ボタン
    "#06c", "#0066cc", "#2997ff",  # リンク（明るい面 / 暗い面）
}

# 下層のページで型を再現するときに、そのページだけで使える色（ADR 0007）。キーはファイル名。
PAGE_PALETTES = {
    # 「色の札とカード」の型: ベージュの地と、分野ごとの札の色
    "accessibility.html": {"#d9d6cc", "#3295c9", "#fcad00", "#50be3d", "#f26d5f"},
    # 「人物紹介」の型: 薄いグレーの帯
    "about.html": {"#eaeaea", "#fafafa"},
}

# font-family はシステムフォントだけ。コードを見せる所だけ、システムの等幅フォントを使ってよい。
FONT_PREFIXES = ("system-ui", "ui-monospace")

BANNED_CSS = [
    (r"background-clip\s*:\s*text", "グラデーション文字（background-clip: text）は使わない"),
    (r"text-stroke", "袋文字（text-stroke）は使わない"),
    (r"<marquee", "流れる文字は使わない"),
    (r"@font-face", "フォントファイルを埋め込まない（システムフォントを使う。ADR 0005）"),
]

# 常に動くアニメーションは使わない。例外は、トップの「あきどん」のタイルの背景で写真を流す drift だけ（ADR 0008）。
# 使うページは、視差効果を減らす設定（prefers-reduced-motion）で止める。
ALLOWED_MOTION = {"index.html": "drift"}
MOTION_MSG = "常に動くアニメーションは使わない（hover の transition だけにする。例外は ADR 0008）"


def check_motion(path: str, src: str) -> List[Violation]:
    out: List[Violation] = []
    allowed = ALLOWED_MOTION.get(Path(path).name)
    used = False
    for m in re.finditer(r"@keyframes\s+([\w-]+)", src):
        if m.group(1) != allowed:
            out.append((path, line_of(src, m.start()), MOTION_MSG))
        used = True
    for m in re.finditer(r"\banimation(?:-name)?\s*:\s*([^;}\"]+)", src):
        name = m.group(1).split()[0]
        if name == "none":
            continue
        if name != allowed:
            out.append((path, line_of(src, m.start()), MOTION_MSG))
        used = True
    if used and allowed and "prefers-reduced-motion" not in src:
        out.append((path, 1, "動かすページは prefers-reduced-motion で止める（ADR 0008）"))
    if used and allowed and not path.endswith(".css") and "data-marquee-toggle" not in src:
        out.append((path, 1, "流れるものには一時停止ボタン（data-marquee-toggle）を付ける（ADR 0010、WCAG 2.2.2）"))
    return out


# 法的な線引き（ADR 0005、0011）: 手本にした会社の名前、ロゴ、素材を使わない。
# 社名そのものをリポジトリに書かないため、小文字にした語の SHA-256 で持つ（社名と、その画像配信のドメイン名）。
BANNED_NAME_HASHES = {
    "3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b",
    "70ba620b50e6496c39f14e573672e8da1cab6ca9e3db807feb830d937f7aa972",
}
WORD = re.compile(r"[A-Za-z][A-Za-z0-9]*")
LOGO_GLYPH = "\uf8ff"  # 私用領域にある、手本の会社のロゴ文字


def banned_words(text: str) -> List[Tuple[int, str]]:
    """禁じた名前に当たる語の位置と語を返す。-、.、/ で区切った語も 1 語ずつ見る。"""
    return [(m.start(), m.group(0)) for m in WORD.finditer(text)
            if hashlib.sha256(m.group(0).lower().encode()).hexdigest() in BANNED_NAME_HASHES]

# 文言の決まり: 自信満々に見える言い方と、数字の誇示をしない。
BANNED_WORDS = [
    "優勝", "受賞", "No.1", "ナンバーワン", "最強", "圧倒的", "唯一", "世界初", "日本初",
    "爆", "神アプリ", "天才", "数字で見る", "トップクラス", "第一人者", "実績多数",
]
BANNED_TEXT_PATTERNS = [
    (r"\d\s*[%％]", "割合を誇示しない（%）"),
    (r"\d\s*割", "割合を誇示しない（割）"),
    (r"\d[\d,]*\s*\+", "件数を誇示しない（3,500+ のような書き方）"),
    (r"[!！]", "感嘆符は使わない"),
]
# 感嘆符を含む固有名詞。名前の一部なので、語調の決まり（感嘆符を使わない）からは外す。
PROPER_NOUNS = ["try! Swift"]

# 割合の例外（ADR 0009、0013）: トクメモ＋の利用の広がりを伝える、この言い回しだけは許す。キーはファイル名。
ALLOWED_PHRASES = {
    "index.html": ["徳島大学生の7割"],
    "tokumemo.html": ["徳島大学生の7割"],
    "about.html": ["徳島大学生の7割以上"],  # ADR 0013
}
EMOJI = re.compile("[\U0001F300-\U0001FAFF☀-➿⭐⭕]")

HEADING_LIMIT = {"h1": 20, "h2": 20, "h3": 30}  # 文字数の上限（見出しは短く）
RIBBON_LIMIT = 50
COMMUNITY_LIMIT = 6  # コミュニティのカードは厳選して 6 枚まで（wiki-design）

REQUIRED_CLASSES = [
    ("gn", "上部の黒い半透明ナビ（class=\"gn\"）"),
    ("hero", "全幅のタイル（class=\"hero\"）"),
    ("grid", "2 列のタイル（class=\"grid\"）"),
    ("tile", "2 列のタイルの中身（class=\"tile\"）"),
    ("pill", "丸いボタン（class=\"pill\"）"),
    ("dir", "フッターのサイトマップ（class=\"dir\"）"),
]

Violation = Tuple[str, int, str]


def line_of(src: str, offset: int) -> int:
    return src.count("\n", 0, offset) + 1


def css_segments(src: str) -> List[Tuple[int, str]]:
    segs = [(m.start(1), m.group(1)) for m in re.finditer(r"<style[^>]*>(.*?)</style>", src, re.S)]
    segs += [(m.start(1), m.group(1)) for m in re.finditer(r'style="([^"]*)"', src)]
    return segs


def check_css(path: str, src: str) -> List[Violation]:
    out: List[Violation] = []
    segments = [(0, src)] if path.endswith(".css") else css_segments(src)
    for start, css in segments:
        for m in re.finditer(r"#[0-9a-fA-F]{3,8}\b", css):
            if m.group(0).lower() not in PALETTE | PAGE_PALETTES.get(Path(path).name, set()):
                out.append((path, line_of(src, start + m.start()), f"パレットにない色 {m.group(0)}"))
        for m in re.finditer(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)", css):
            r, g, b = (int(x) for x in m.groups())
            if max(r, g, b) - min(r, g, b) > 2:
                out.append((path, line_of(src, start + m.start()), f"無彩色でない rgb {m.group(0)})"))
        for m in re.finditer(r"font-family\s*:\s*([^;}\"]+)", css):
            if not m.group(1).strip().startswith(FONT_PREFIXES):
                out.append((path, line_of(src, start + m.start()), "font-family は system-ui（コードは ui-monospace）から始める"))
        for m in re.finditer(r"(?:linear|radial|conic)-gradient\(([^;}]*)", css):
            if re.search(r"#[0-9a-fA-F]{3,8}|rgba?\(", m.group(1)):
                out.append((path, line_of(src, start + m.start()),
                            "グラデーションは写真を面の色へ溶かす var(--bg) と transparent だけにする"))
    for pat, msg in BANNED_CSS:
        for m in re.finditer(pat, src, re.I):
            out.append((path, line_of(src, m.start()), msg))
    out += check_motion(path, src)
    for pos, _ in banned_words(src):
        out.append((path, line_of(src, pos), "手本にした会社の名前やドメインを、文言・コード・コメント・URL に出さない（ADR 0011）"))
    if LOGO_GLYPH in src:
        out.append((path, line_of(src, src.index(LOGO_GLYPH)), "私用領域のロゴ文字（U+F8FF）を使わない（ADR 0005）"))
    return out


VOID_TAGS = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class TextCollector(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.stack: List[str] = []
        self.skip = 0
        self.texts: List[Tuple[int, str]] = []
        self.classes: set = set()
        self.class_count: dict = {}
        self.heading: List[list] = []  # [tag, line, text]
        self.ribbon: List[list] = []  # [line, text]
        self.open_heading = None  # (heading index, stack depth)
        self.open_ribbon = None  # (ribbon index, stack depth)

    def handle_starttag(self, tag, attrs):
        cls = (dict(attrs).get("class") or "").split()
        self.classes.update(cls)
        for c in cls:
            self.class_count[c] = self.class_count.get(c, 0) + 1
        if tag in VOID_TAGS:
            return
        self.stack.append(tag)
        if tag in ("style", "script"):
            self.skip += 1
        if tag in HEADING_LIMIT and self.open_heading is None:
            self.heading.append([tag, self.getpos()[0], ""])
            self.open_heading = (len(self.heading) - 1, len(self.stack))
        if "ribbon" in cls and self.open_ribbon is None:
            self.ribbon.append([self.getpos()[0], ""])
            self.open_ribbon = (len(self.ribbon) - 1, len(self.stack))

    def handle_endtag(self, tag):
        if tag in VOID_TAGS or tag not in self.stack:
            return
        while self.stack:
            if self.open_heading and len(self.stack) == self.open_heading[1]:
                self.open_heading = None
            if self.open_ribbon and len(self.stack) == self.open_ribbon[1]:
                self.open_ribbon = None
            top = self.stack.pop()
            if top in ("style", "script"):
                self.skip -= 1
            if top == tag:
                break

    def handle_data(self, data):
        if self.skip:
            return
        text = data.strip()
        if not text:
            return
        self.texts.append((self.getpos()[0], text))
        if self.open_heading:
            self.heading[self.open_heading[0]][2] += text
        if self.open_ribbon:
            self.ribbon[self.open_ribbon[0]][1] += text


def check_text(path: str, src: str) -> List[Violation]:
    p = TextCollector()
    p.feed(src)
    out: List[Violation] = []
    for line, text in p.texts:
        for w in BANNED_WORDS:
            if w in text:
                out.append((path, line, f"使わない言葉「{w}」: {text[:40]}"))
        plain = text
        for phrase in PROPER_NOUNS + ALLOWED_PHRASES.get(Path(path).name, []):
            plain = plain.replace(phrase, "")
        for pat, msg in BANNED_TEXT_PATTERNS:
            if re.search(pat, plain):
                out.append((path, line, f"{msg}: {text[:40]}"))
        if EMOJI.search(text):
            out.append((path, line, f"絵文字は使わない: {text[:40]}"))
        if "Copyright" in text and "akidon0000" not in text:
            out.append((path, line, f"コピーライトは自分の名前（akidon0000）で書く: {text[:40]}"))
    for tag, line, text in p.heading:
        if len(text) > HEADING_LIMIT[tag]:
            out.append((path, line, f"<{tag}> が {len(text)} 文字（上限 {HEADING_LIMIT[tag]}）: {text}"))
    for line, text in p.ribbon:
        if len(text) > RIBBON_LIMIT:
            out.append((path, line, f"お知らせ帯が {len(text)} 文字（上限 {RIBBON_LIMIT}）"))
    if p.class_count.get("ev", 0) > COMMUNITY_LIMIT:
        out.append((path, 1, f"コミュニティのカードが {p.class_count['ev']} 枚（上限 {COMMUNITY_LIMIT}）。厳選して減らす"))
    if path.endswith("index.html"):
        for cls, label in REQUIRED_CLASSES:
            if cls not in p.classes:
                out.append((path, 1, f"構成に {label} がない"))
    return out


def check_file(path: Path) -> List[Violation]:
    src = path.read_text(encoding="utf-8")
    if path.suffix == ".css":
        return check_css(str(path), src)
    return check_css(str(path), src) + check_text(str(path), src)


def main(argv: List[str]) -> int:
    root = Path(argv[1] if len(argv) > 1 else "Site")
    files = sorted([*root.rglob("*.html"), *root.rglob("*.css")]) if root.is_dir() else [root]
    if not files:
        print(f"{root} に HTML がない", file=sys.stderr)
        return 1
    violations = [v for f in files for v in check_file(f)]
    for path, line, msg in violations:
        print(f"{path}:{line}: {msg}")
    if violations:
        print(f"\nデザインの決まりに {len(violations)} 件違反している（ADR 0004、wiki-design スキル）", file=sys.stderr)
        return 1
    print(f"OK: {len(files)} ファイルがデザインの決まりを守っている")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
