// ナビの検索とコーヒーのドロップダウン。apple.com の検索とバッグの開き方に倣う（wiki-design スキル）。
(() => {
  // 検索の対象。ページや作品を足したら、ここにも足す。
  const ITEMS = [
    { title: "アクセシビリティ", kind: "ページ", url: "accessibility.html", words: "a11y voiceover dynamic type iosdevuk" },
    { title: "発表と記事", kind: "ページ", url: "talks.html", words: "登壇 記事 スライド talk" },
    { title: "コミュニティ活動", kind: "ページ", url: "community.html", words: "イベント 勉強会 connpass 運営 登壇" },
    { title: "道具づくり", kind: "ページ", url: "tools.html", words: "oss ツール cli tool" },
    { title: "トクメモ＋", kind: "ページ", url: "tokumemo.html", words: "tokumemo 徳島大学 大学 譲渡" },
    { title: "AXSimulator", kind: "道具", url: "accessibility.html#axsimulator", words: "ax-simulator voiceover シミュレーター" },
    { title: "iOSDevUK Accessibility Challenge", kind: "取り組み", url: "accessibility.html#iosdevuk", words: "mythconf コンペ" },
    { title: "iSimCameraTool", kind: "道具", url: "tools.html", words: "カメラ simulator homebrew" },
    { title: "XprojGen", kind: "道具", url: "tools.html", words: "xcode プロジェクト mint" },
    { title: "LocalLLMChat", kind: "アプリ", url: "localllm.html", words: "llm mlx チャット ai qwen" },
    { title: "プロフィール", kind: "ページ", url: "about.html", words: "matsuyama akihiro dan akiyama あきどん 経歴 about sansan" },
    { title: "アクセシビリティ実装ガイド", kind: "記事", url: "https://github.com/akidon0000/iosdc2026-pamphlet", words: "iosdc 2026 パンフレット" },
    { title: "トクメモ＋を作って、手放した話", kind: "記事", url: "https://github.com/akidon0000/iosdc2025-pamphlet", words: "iosdc 2025 パンフレット" },
    { title: "extension DC", kind: "運営", url: "community.html#organize", words: "イベント swift" },
    { title: "Kanagawa.swift、TamaRiver.swift", kind: "運営", url: "community.html#organize", words: "勉強会 地域 region" },
    { title: "iOS・Swift しわしわ輪読会", kind: "運営", url: "community.html#organize", words: "輪読会 オンライン" },
    { title: "try! Swift Tokyo", kind: "スタッフ", url: "community.html#staff", words: "tryswift オーガナイザー 2026 2027 カンファレンス" },
    { title: "iOSDC Japan", kind: "スタッフ", url: "community.html#staff", words: "iosdc コアスタッフ 当日スタッフ 2023 2024 2025 カンファレンス" },
    { title: "神山.swift", kind: "運営と登壇", url: "community.html#talk", words: "kamiyama 合宿" },
    { title: "Speaker Deck", kind: "発表", url: "https://speakerdeck.com/akidon0000", words: "スライド 登壇" },
    { title: "Qiita", kind: "記事", url: "https://qiita.com/akidon0000", words: "記事" },
    { title: "GitHub", kind: "つながる", url: "https://github.com/akidon0000", words: "コード" },
  ];
  const QUICK = ["アクセシビリティ", "発表と記事", "コミュニティ活動", "道具づくり"];

  const nav = document.querySelector(".gn");
  const curtain = document.querySelector(".curtain");
  const buttons = [...document.querySelectorAll(".gn [aria-controls]")];
  const input = document.getElementById("q");
  const results = document.getElementById("search-results");
  const label = document.getElementById("search-label");
  let current = null;

  const external = (url) => /^https?:/.test(url);
  const render = (list) => {
    results.innerHTML = "";
    for (const it of list) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = it.url;
      if (external(it.url)) { a.target = "_blank"; a.rel = "noopener"; }
      a.textContent = it.title + " ";
      const small = document.createElement("small");
      small.textContent = it.kind;
      a.append(small);
      li.append(a);
      results.append(li);
    }
  };
  const search = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) {
      label.textContent = "クイックリンク";
      render(QUICK.map((t) => ITEMS.find((it) => it.title === t)));
      return;
    }
    const hits = ITEMS.filter((it) => (it.title + " " + it.kind + " " + it.words).toLowerCase().includes(q)).slice(0, 8);
    label.textContent = hits.length ? "見つかったもの" : "見つかりませんでした";
    render(hits);
  };

  const close = () => {
    if (!current) return;
    const btn = buttons.find((b) => b.getAttribute("aria-controls") === current.id);
    current.classList.remove("open");
    current.setAttribute("aria-hidden", "true");
    btn.setAttribute("aria-expanded", "false");
    nav.classList.remove("open");
    curtain.classList.remove("open");
    current = null;
    btn.focus();
  };
  const open = (panel, btn) => {
    if (current) close();
    current = panel;
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    btn.setAttribute("aria-expanded", "true");
    nav.classList.add("open");
    curtain.classList.add("open");
    const first = panel.querySelector("input, a, button");
    if (first) setTimeout(() => first.focus(), 50);
  };

  for (const btn of buttons) {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    btn.addEventListener("click", () => (current === panel ? close() : open(panel, btn)));
  }
  curtain.addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  input.addEventListener("input", search);
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const first = results.querySelector("a");
    if (first) first.click();
  });
  search();
})();

// 流れる写真の一時停止ボタン（ADR 0010）。押すと止まり、もう一度押すと再開する。
(function () {
  document.querySelectorAll("[data-marquee-toggle]").forEach(function (btn) {
    var strip = btn.closest(".ctrl").previousElementSibling;
    btn.addEventListener("click", function () {
      var paused = strip.classList.toggle("paused");
      btn.setAttribute("aria-label", paused ? "写真の流れを再開" : "写真の流れを一時停止");
    });
  });
})();
