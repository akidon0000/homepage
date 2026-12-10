"""check_design.py が、決まりを破った HTML を見逃さないことを確かめる。

使い方: python3 -m unittest discover -s Tools
"""
import unittest
from pathlib import Path

import check_design as cd

ROOT = Path(__file__).resolve().parent.parent

BASE = """<!doctype html><html><head><style>
body{font-family:system-ui,sans-serif;color:#1d1d1f;background:#fff}
.img:after{background:linear-gradient(180deg,var(--bg) 0%,transparent 62%)}
.gn{background:rgba(22,22,23,.8)}
</style></head><body>
<nav class="gn"><a href="#a11y">アクセシビリティ</a></nav>
<div class="ribbon">記事を書きました。 <a href="#">読む</a></div>
<section class="hero"><h2>あきどん</h2><h3>iOS アプリを作っています。</h3><a class="pill" href="#">GitHub</a></section>
<section class="grid"><div class="tile"><h2>XprojGen</h2></div></section>
<footer><div class="dir"></div></footer>
</body></html>"""


def run(html: str):
    return cd.check_css("index.html", html) + cd.check_text("index.html", html)


class CheckDesignTest(unittest.TestCase):
    def assertCaught(self, html: str, needle: str):
        msgs = [m for _, _, m in run(html)]
        self.assertTrue(any(needle in m for m in msgs), f"「{needle}」が出ない: {msgs}")

    def test_base_passes(self):
        self.assertEqual(run(BASE), [])

    def test_css_file_is_checked(self):
        msgs = [m for _, _, m in cd.check_css("common.css", ".a{color:#ff5b2e}.b{-webkit-background-clip:text}")]
        self.assertTrue(any("パレットにない色" in m for m in msgs), msgs)
        self.assertTrue(any("グラデーション文字" in m for m in msgs), msgs)

    def test_site_passes(self):
        files = sorted([*(ROOT / "Site").rglob("*.html"), *(ROOT / "Site").rglob("*.css")])
        self.assertTrue(files)
        for f in files:
            self.assertEqual(cd.check_file(f), [], f)

    def test_color_outside_palette(self):
        self.assertCaught(BASE.replace("color:#1d1d1f", "color:#ff5b2e"), "パレットにない色")

    def test_colored_rgb(self):
        self.assertCaught(BASE.replace("rgba(22,22,23,.8)", "rgba(255,90,40,.8)"), "無彩色でない")

    def test_font(self):
        self.assertCaught(BASE.replace("system-ui,sans-serif", "'Noto Serif JP',serif"), "font-family")

    def test_gradient_text(self):
        self.assertCaught(BASE.replace("</style>", ".g{-webkit-background-clip:text;background-clip:text}</style>"),
                          "グラデーション文字")

    def test_colored_gradient(self):
        self.assertCaught(BASE.replace("var(--bg) 0%", "#0071e3 0%"), "グラデーション")

    def test_animation(self):
        self.assertCaught(BASE.replace("</style>", "@keyframes mq{to{opacity:0}}</style>"), "アニメーション")

    def test_drift_allowed_only_on_top_with_reduced_motion(self):
        drift = ".s{animation:drift 80s linear infinite}@keyframes drift{to{transform:none}}"
        stop = "@media(prefers-reduced-motion:reduce){.s{animation:none}}"
        toggle = '<button data-marquee-toggle>一時停止</button>'
        self.assertEqual(run(BASE.replace("</style>", drift + stop + "</style>").replace("</footer>", "</footer>" + toggle)), [])
        self.assertCaught(BASE.replace("</style>", drift + stop + "</style>"), "一時停止ボタン")
        self.assertCaught(BASE.replace("</style>", drift + "</style>"), "prefers-reduced-motion")
        self.assertTrue(any("アニメーション" in m for _, _, m in cd.check_css("talks.html", BASE.replace("</style>", drift + stop + "</style>"))))
        self.assertCaught(BASE.replace("</style>", ".s{animation:spin 1s}" + stop + "</style>"), "アニメーション")

    def test_boast_word(self):
        self.assertCaught(BASE.replace("iOS アプリを作っています。", "コンペで優勝しました。"), "優勝")

    def test_percent(self):
        self.assertCaught(BASE.replace("iOS アプリを作っています。", "学生の60%が利用。"), "割合")

    def test_count_plus(self):
        self.assertCaught(BASE.replace("iOS アプリを作っています。", "利用者 3,500+"), "件数")

    def test_exclamation(self):
        self.assertCaught(BASE.replace("記事を書きました。", "記事を書きました！"), "感嘆符")

    def test_emoji(self):
        self.assertCaught(BASE.replace("記事を書きました。", "記事を書きました 🎉"), "絵文字")

    def test_long_heading(self):
        self.assertCaught(BASE.replace("<h3>iOS アプリを作っています。</h3>", "<h3>" + "あ" * 31 + "</h3>"), "<h3>")

    def test_heading_ends_at_close_tag(self):
        # 見出しの後ろの文が見出しの文字数に足されないこと
        html = BASE.replace("</section>\n<section class=\"grid\">", "<p>" + "い" * 40 + "</p></section>\n<section class=\"grid\">", 1)
        self.assertEqual([m for _, _, m in run(html) if "<h" in m], [])

    def test_missing_structure(self):
        self.assertCaught(BASE.replace('class="grid"', 'class="list"'), "2 列のタイル")

    # 社名そのものをリポジトリに書かないため、文字コードから組み立てる（ADR 0011）。
    NAME = "".join(map(chr, [65, 112, 112, 108, 101]))
    CDN = "".join(map(chr, [109, 122, 115, 116, 97, 116, 105, 99]))

    def test_brand_name_in_text(self):
        self.assertCaught(BASE.replace("iOS アプリを作っています。", f"{self.NAME} 公式のページです。"), "手本にした会社の名前")

    def test_brand_name_in_font_and_comment(self):
        self.assertCaught(BASE.replace("system-ui,sans-serif", f"-{self.NAME.lower()}-system,sans-serif"), "手本にした会社の名前")
        self.assertCaught(BASE.replace("</style>", f"/* {self.NAME.lower()}.com に倣う */</style>"), "手本にした会社の名前")

    def test_brand_assets(self):
        self.assertCaught(BASE.replace("</style>", f".x{{background:url(https://is1-ssl.{self.CDN}.com/a.jpg)}}</style>"), "手本にした会社の名前")

    def test_logo_glyph(self):
        self.assertCaught(BASE.replace("akidon0000</a>", "\uf8ff</a>").replace('<a href="#a11y">アクセシビリティ', '<a href="#a11y">\uf8ff'), "ロゴ文字")

    def test_repo_has_no_brand_name(self):
        # Site だけでなく、ドキュメントやスキルにも社名を書かない（ADR 0011）
        skip = {".git", "apm_modules", ".claude", ".agents", ".cursor", ".codex", "node_modules", "dist"}
        hits = []
        for f in ROOT.rglob("*"):
            if not f.is_file() or set(f.relative_to(ROOT).parts) & skip or f.name == "apm.lock.yaml":
                continue
            try:
                text = f.read_text(encoding="utf-8")
            except (UnicodeDecodeError, OSError):
                continue
            hits += [f"{f.relative_to(ROOT)}: {w}" for _, w in cd.banned_words(text + " " + str(f.relative_to(ROOT)))]
        self.assertEqual(hits, [])

    def test_font_face(self):
        self.assertCaught(BASE.replace("</style>", "@font-face{font-family:x;src:url(sf.woff2)}</style>"), "フォントファイル")

    def test_copyright_owner(self):
        self.assertCaught(BASE.replace("</footer>", "<p>Copyright © 2026 Someone Inc.</p></footer>"), "コピーライト")

    def test_share_phrase_only_where_allowed(self):
        html = BASE.replace("iOS アプリを作っています。", "徳島大学生の7割が使うアプリ。")
        self.assertEqual(run(html), [])
        self.assertTrue(any("割合" in m for _, _, m in cd.check_text("talks.html", html)))
        self.assertCaught(BASE.replace("iOS アプリを作っています。", "学生の8割が使うアプリ。"), "割合")

    def test_proper_noun_with_exclamation(self):
        self.assertEqual(run(BASE.replace("iOS アプリを作っています。", "try! Swift Tokyo のスタッフ。")), [])
        self.assertCaught(BASE.replace("iOS アプリを作っています。", "すごい！"), "感嘆符")

    def test_community_limit(self):
        cards = "".join('<a class="ev" href="#"><h3>勉強会</h3></a>' for _ in range(7))
        self.assertCaught(BASE.replace("</footer>", "</footer>" + cards), "コミュニティのカード")

    def test_page_palette_only_on_its_page(self):
        paletted = BASE.replace("color:#1d1d1f", "color:#1d1d1f;background:#3295c9")
        self.assertEqual([m for _, _, m in cd.check_css("accessibility.html", paletted)], [])
        self.assertTrue(any("パレットにない色" in m for _, _, m in cd.check_css("index.html", paletted)))

    def test_monospace_for_code(self):
        css = "code{font-family:ui-monospace,Menlo,monospace}"
        self.assertEqual(cd.check_css("common.css", css), [])

    def test_urls_are_not_text(self):
        # リンク先の URL に含まれる語（award-winning など）は文言として数えない
        self.assertEqual(run(BASE.replace('href="#a11y"', 'href="https://example.com/award-winning-100%"')), [])


if __name__ == "__main__":
    unittest.main()
