.PHONY: setup check test serve sync deploy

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

# Site/ を公開する（ADR 0014）。ふだんは GitHub Actions が流す。ENV は dev か production。DRY=1 で、送らずに設定だけ確かめる。
deploy:
	@case "$(ENV)" in dev|production) ;; *) echo "ENV=dev か ENV=production を付ける"; exit 1;; esac
	npx --yes wrangler@4.177.0 deploy --env $(ENV) $(if $(DRY),--dry-run)
