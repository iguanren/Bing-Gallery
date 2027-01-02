/* 页面加载不恢复旧滚动位置，避免切换后停在中途 */
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

/* —— 悬浮按钮（语言切换 / 夜间模式 / 回到顶部）+ 运行天数 + 语言偏好：由公共脚本 site.js 统一初始化 —— */

/* 语言文案渲染：整块 .i18n-zh / .i18n-en 由 CSS 显隐驱动；
   data-en/data-zh 覆盖标题与 meta 文案，data-alt-* / data-aria-* 覆盖无障碍属性 */
var LANG = "en"; /* 当前语言，由 BGSite.init 按偏好 / 浏览器语言确定 */
var heroItem = null;       /* 当前展示的今日壁纸条目（来自 bg-meta，必要时由 data.json 兜底） */
var heroEl = null, imgEl = null;
var fpReady = false, fpLoading = false; /* 英文市场映射：已就绪 / 加载中 */

function applyLang(lang) {
  LANG = (lang === "en") ? "en" : "zh";
  /* 双语文本节点、<title> 与 <meta> 的 content */
  document.querySelectorAll("[data-en][data-zh]").forEach(function (el) {
    if (el.tagName === "META") el.setAttribute("content", el.dataset[LANG]);
    else if (el.tagName === "TITLE") document.title = el.dataset[LANG];
    else el.textContent = el.dataset[LANG];
  });
  /* 双语无障碍标签（aria-label + title）与图片替代文本 */
  document.querySelectorAll("[data-aria-en][data-aria-zh]").forEach(function (el) {
    var v = el.dataset[LANG === "zh" ? "ariaZh" : "ariaEn"];
    el.setAttribute("aria-label", v);
    el.setAttribute("title", v);
  });
  document.querySelectorAll("[data-alt-en][data-alt-zh]").forEach(function (el) {
    el.alt = el.dataset[LANG === "zh" ? "altZh" : "altEn"];
  });
  renderHeroCap();
  renderStats();
  /* 英文模式且 bg-meta 未携带英文版权时，才按需加载全量数据补映射 */
  if (LANG === "en" && heroItem && !heroItem.enCopyright) loadEnMap();
}

BGSite.init({ onLang: applyLang });

/* —— 今日壁纸版权描述 ——
   英文模式优先用 bg-meta 内联的 enCopyright（由 fetch_bing.py 按 OHR 指纹匹配英文市场），
   零网络请求；仅当旧版 bg-meta 缺该字段时，才退回 data.json 的同图指纹映射。 */
function capOf(item) {
  if (!item) return "";
  if (LANG === "en") {
    if (item.enCopyright) return item.enCopyright;
    var en = BGSite.enVariant(item);
    if (en && en.copyright) return en.copyright;
  }
  return item.copyright || "";
}

function renderHeroCap() {
  var cap = document.getElementById("about-hero-caption");
  if (cap && heroItem) cap.textContent = capOf(heroItem);
}

/* —— 数据概览：数字取自 bg-meta，随每日抓取自动更新 —— */
function renderStats() {
  var el = document.getElementById("about-stats");
  var m = BGSite.meta();
  if (!el) return;
  if (!m.count) {
    /* 构建元信息缺失时退回普通副标题，不让标题区留空 */
    el.textContent = (LANG === "zh")
      ? "一个安安静静的必应每日美图档案馆"
      : "A quiet archive of Bing's daily wallpapers";
    return;
  }
  var updated = /^\d{8}$/.test(m.today || "")
    ? m.today.slice(0, 4) + "-" + m.today.slice(4, 6) + "-" + m.today.slice(6, 8)
    : "";
  if (LANG === "zh") {
    el.textContent = "已收录 " + m.count + " 张壁纸" + (updated ? " · 更新至 " + updated : "");
  } else {
    var n = String(m.count).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    el.textContent = n + " wallpapers archived" + (updated ? " · updated through " + updated : "");
  }
}

/* —— 按需加载 data.json：仅在 bg-meta 缺英文版权或内联首屏图时才触发 —— */
function loadEnMap() {
  if (fpReady || fpLoading) return;
  fpLoading = true;
  fetch(BGSite.dataUrl())
    .then(function (r) {
      if (!r.ok) throw new Error("data.json " + r.status);
      return r.json();
    })
    .then(function (d) {
      var items = BGSite.hydrate(d.items || d.images || []);
      BGSite.buildFpMap(items); // 「指纹 → 英文条目」映射，供旧版 bg-meta 取英文版权
      fpReady = true;
      /* 内联块缺失时才按本地日期兜底挑一条（与 bg-meta 同口径：≤ 今日的最新一条） */
      if (!heroItem && imgEl) {
        function pad(n) { return (n < 10 ? "0" : "") + n; }
        var now = new Date();
        var todayStr = "" + now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate());
        for (var i = 0; i < items.length; i++) {
          if (!items[i].date || items[i].date <= todayStr) { heroItem = items[i]; break; }
        }
        if (heroItem) {
          var url = heroItem.hero || heroItem.full;
          if (url && imgEl.getAttribute("src") !== url) imgEl.src = url;
        }
      }
      renderHeroCap();
    })
    .catch(function () {
      fpLoading = false; /* 允许下次切语言时再试 */
      /* 数据拉不到时：内联首屏图已经显示就别动它；压根没图才把整块收起来 */
      if (!heroItem && heroEl) heroEl.style.display = "none";
    });
}

(function () {
  heroEl = document.getElementById("about-hero");
  imgEl = document.getElementById("about-hero-img");
  if (!heroEl || !imgEl) return;

  imgEl.addEventListener("load", function () { imgEl.classList.add("is-loaded"); });
  imgEl.addEventListener("error", function () { heroEl.style.display = "none"; });

  /* HTML 内联的当天首屏图：先秒开，不等任何数据往返 */
  var meta = BGSite.meta();
  if (meta.hero && meta.hero.hero) {
    heroItem = meta.hero;
    imgEl.src = meta.hero.hero;
  }
  renderHeroCap();
  renderStats();

  /* 只有真正需要全量数据时才发请求；正常情况下本页零 data.json 请求 */
  if (!heroItem || (LANG === "en" && !heroItem.enCopyright)) loadEnMap();
})();
