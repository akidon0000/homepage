"""sync_chrome.py が、ナビとフッターを写し、いまのページに印を付けることを確かめる。"""
import unittest

import sync_chrome as sc

TOP = '<!-- chrome:top --><nav><a href="index.html">top</a><a href="talks.html">発表と記事</a></nav><!-- /chrome:top -->'
FOOT = '<!-- chrome:footer --><footer><a href="talks.html">発表と記事</a></footer><!-- /chrome:footer -->'
BLOCKS = {"top": TOP, "footer": FOOT}


class SyncChromeTest(unittest.TestCase):
    def test_replaces_blocks_and_marks_current_page(self):
        page = "<body><!-- chrome:top --><nav>古い</nav><!-- /chrome:top --><main></main><!-- chrome:footer --><!-- /chrome:footer --></body>"
        out = sc.synced(page, "talks.html", BLOCKS)
        self.assertIn('<a href="talks.html" aria-current="page">発表と記事</a></nav>', out)
        self.assertNotIn("古い", out)
        self.assertIn("<main></main>", out)

    def test_current_mark_moves_between_pages(self):
        marked = sc.with_current(TOP, "talks.html")
        self.assertEqual(sc.with_current(marked, "index.html").count("aria-current"), 1)
        self.assertIn('<a href="index.html" aria-current="page">', sc.with_current(marked, "index.html"))

    def test_missing_marker_stops(self):
        with self.assertRaises(SystemExit):
            sc.synced("<body></body>", "x.html", BLOCKS)


if __name__ == "__main__":
    unittest.main()
