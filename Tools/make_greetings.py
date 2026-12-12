#!/usr/bin/env python3
"""あいさつの文字を、輪郭の図形（SVG の path）にして Glass/src/greetings.ts に書き出す。

文字を図形にしておけば、どのブラウザでも同じ書体で見える（フォントも画像も読み込まない）。
使い方: Tools/make_greetings.py <フォント>...   （fonttools と brotli が要る）
フォントは優先順に並べる。あいさつごとに、全部の文字を持つ最初のフォントで描く。
GREETINGS（Glass/src/content.ts）の文字と言語コードを読む。
"""
import re
import sys
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent


def main() -> None:
    fonts = [TTFont(path) for path in sys.argv[1:]]
    src = (ROOT / "Glass" / "src" / "content.ts").read_text()
    block = src[src.index("export const GREETINGS"):]
    block = block[: block.index("]\n")]
    shapes: dict[str, dict] = {}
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
        # 画面では「字の大きさ（em）」に対する比で並べる。書体が違っても、字の大きさがそろう
        shapes[lang] = {"w": round(x / upm, 3), "h": round((asc + desc) / upm, 3), "box": f"0 {-asc} {x} {asc + desc}", "vw": x, "d": d}
        print(f"{lang}  {text}  {len(d) // 1024 or 1} KB  {(asc + desc) / upm:.3f}em")
    rows = "".join(
        f"  {lang}: {{ w: {v['w']}, h: {v['h']}, box: '{v['box']}', vw: {v['vw']}, d: '{v['d']}' }},\n"
        for lang, v in shapes.items()
    )
    (ROOT / "Glass" / "src" / "greetings.ts").write_text(
        "// Tools/make_greetings.py が作る。手で直さない。\n"
        "// あいさつの文字の輪郭。w / h は字の大きさ（em）に対する幅と高さ、box は viewBox、vw は box の幅、d は path。\n"
        "export const GREETING_SHAPE: Record<string, { w: number; h: number; box: string; vw: number; d: string }> = {\n"
        f"{rows}}}\n"
    )


if __name__ == "__main__":
    main()
