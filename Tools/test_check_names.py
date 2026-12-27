"""check_names.py が、手本にした会社の名前を見逃さないことを確かめる。

使い方: python3 -m unittest discover -s Tools
"""
import tempfile
import unittest
from pathlib import Path

import check_names as cn

# 社名そのものをリポジトリに書かないため、文字コードから組み立てる（ADR 0011）。
NAME = "".join(map(chr, [65, 112, 112, 108, 101]))


class CheckNamesTest(unittest.TestCase):
    def test_caught(self):
        with tempfile.TemporaryDirectory() as d:
            Path(d, "a.ts").write_text(f"// {NAME.lower()}.com に倣う", encoding="utf-8")
            Path(d, "b.ts").write_text(cn.LOGO_GLYPH, encoding="utf-8")
            self.assertEqual(len(cn.check(Path(d))), 2)

    def test_repo_has_no_brand_name(self):
        self.assertEqual(cn.check(cn.ROOT), [])


if __name__ == "__main__":
    unittest.main()
