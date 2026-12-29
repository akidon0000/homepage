.PHONY: setup check test serve build deploy

# apm のインストールと、Agent Skills の展開。スキルの正本は .apm/skills/、展開先（.claude/skills/ など）は git に入れない。
setup:
	brew install apm
	apm install

# 手本にした会社の名前（ADR 0011）と型を確かめ、ビルドできることを確かめる。
check: build
	python3 Tools/check_names.py
	cd Site && npm run check

# 検査そのもののテスト。
test:
	python3 -m unittest discover -s Tools

# 手元で見る。http://127.0.0.1:8768
serve:
	cd Site && npm ci && npm run dev

build:
	cd Site && npm ci && npm run build

# Site/dist を公開する（ADR 0014、0015）。ふだんは GitHub Actions が流す。ENV は dev か production。DRY=1 で、送らずに設定だけ確かめる。dev だけ、角に DEV の帯が出る。
deploy: export VITE_DEPLOY_ENV = $(ENV)
deploy: build
	@case "$(ENV)" in dev|production) ;; *) echo "ENV=dev か ENV=production を付ける"; exit 1;; esac
	npx --yes wrangler@4.177.0 deploy --env $(ENV) $(if $(DRY),--dry-run)
