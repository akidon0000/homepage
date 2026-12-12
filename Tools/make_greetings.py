#!/usr/bin/env python3
"""あいさつの文字を、輪郭の SVG にして Glass/public/greetings/ に書き出す。

文字を画像にしておけば、どのブラウザでも同じ書体で見える（フォントを読み込まない）。
使い方: Tools/make_greetings.py <フォント>...   （fonttools と brotli が要る）
フォントは優先順に並べる。あいさつごとに、全部の文字を持つ最初のフォントで描く。
GREETINGS（Glass/src/content.ts）の文字と言語コードを読み、<lang>.svg を作る。
"""
import re
import sys
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "Glass" / "public" / "greetings"


def main() -> None:
    fonts = [TTFont(path) for path in sys.argv[1:]]
    src = (ROOT / "Glass" / "src" / "content.ts").read_text()
    block = src[src.index("export const GREETINGS"):]
    block = block[: block.index("]\n")]
    OUT.mkdir(parents=True, exist_ok=True)
    sizes: dict[str, tuple[float, float]] = {}
    for text, lang in re.findall(r"text: '([^']+)', lang: '([^']+)'", block):
        font = next((f for f in fonts if all(ord(c) in f.getBestCmap() for c in text)), None)
        if font is None:
            raise SystemExit(f"どのフォントにも、「{text}」の文字がそろっていない")
        cmap = font.getBestCmap()
        glyphs = font.getGlyphSet()
        upm = font["head"].unitsPerEm
        asc, desc = font["hhea"].ascent, -font["hhea"].descent
        x = 0
        paths = []
        for ch in text:
            name = cmap[ord(ch)]
            pen = SVGPathPen(glyphs)
            glyphs[name].draw(TransformPen(pen, (1, 0, 0, -1, x, 0)))
            paths.append(pen.getCommands())
            x += glyphs[name].width
        d = "".join(paths)
        svg = (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 {-asc} {x} {asc + desc}" '
            f'width="{x}" height="{asc + desc}"><path fill="#fff" d="{d}"/></svg>\n'
        )
        (OUT / f"{lang}.svg").write_text(svg)
        # 画面では「字の大きさ（em）」に対する比で並べる。書体が違っても、字の大きさがそろう
        sizes[lang] = (round(x / upm, 3), round((asc + desc) / upm, 3))
        print(f"{lang}.svg  {text}  {len(svg) // 1024 or 1} KB  {(asc + desc) / upm:.3f}em")
    rows = "".join(f"  {lang}: {{ w: {w}, h: {h} }},\n" for lang, (w, h) in sizes.items())
    (ROOT / "Glass" / "src" / "greetings.ts").write_text(
        "// Tools/make_greetings.py が作る。手で直さない。\n"
        "// あいさつの画像（public/greetings/<lang>.svg）の幅と高さ。単位は、字の大きさ（em）。\n"
        f"export const GREETING_SIZE: Record<string, {{ w: number; h: number }}> = {{\n{rows}}}\n"
    )


if __name__ == "__main__":
    main()
