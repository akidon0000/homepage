.PHONY: setup check test serve sync

# apm のインストールと、Agent Skills の展開。スキルの正本は .apm/skills/、展開先（.claude/skills/ など）は git に入れない。
setup:
	brew install apm
	apm install

# Site/ がデザインの決まり（ADR 0004、wiki-design スキル）を守り、全ページのナビとフッターがそろっているか確かめる。
check:
	python3 Tools/check_design.py Site
	python3 Tools/sync_chrome.py --check Site

# ナビとフッターを index.html から全ページへ写す。
sync:
	python3 Tools/sync_chrome.py Site

# 検査そのもののテスト。
test:
	python3 -m unittest discover -s Tools

# 手元で見る。http://localhost:8765
serve:
	python3 -m http.server 8765 --directory Site
