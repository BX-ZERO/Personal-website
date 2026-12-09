/* ==========================================================
   BXZERO — 交互
   视图切换、鼠标视差、时钟、占位链接提示
   ========================================================== */

(function () {
  "use strict";

  var root = document.documentElement;

  /* ---------- 视图切换 ---------- */

  var navItems = Array.prototype.slice.call(document.querySelectorAll(".nav-item"));
  var views = Array.prototype.slice.call(document.querySelectorAll(".view"));
  var lastView = "home";

  function show(name) {
    if (name === "write" && window.BXWriteBoot) window.BXWriteBoot();
    if (name === "home-edit" && window.BXHomeEditBoot) window.BXHomeEditBoot();
    if (name !== "post") lastView = name;
    views.forEach(function (v) {
      v.classList.toggle("is-on", v.id === "view-" + name);
    });
    navItems.forEach(function (a) {
      a.classList.toggle("is-active", a.dataset.view === name);
    });
    document.body.dataset.view = name;
    /* 筛选扇形钮只在首页出现 */
    var fabEl = document.getElementById("ch-fab");
    if (fabEl) fabEl.hidden = name !== "home";
    if (name === "home") renderHome();
    if (name === "account") renderAccount();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  Array.prototype.slice
    .call(document.querySelectorAll("[data-view]"))
    .forEach(function (el) {
      el.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        var name = el.dataset.view;
        if (location.hash === "#/" + name) show(name);
        else location.hash = "#/" + name;
      });
    });

  /* ---------- 鼠标视差 ---------- */

  var raf = 0;
  var tx = 0, ty = 0, cx = 0, cy = 0;

  window.addEventListener("pointermove", function (e) {
    tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ty = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!raf) raf = requestAnimationFrame(step);
  });

  function step() {
    cx += (tx - cx) * 0.06;
    cy += (ty - cy) * 0.06;
    root.style.setProperty("--mx", cx.toFixed(3));
    root.style.setProperty("--my", cy.toFixed(3));
    raf = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001
      ? requestAnimationFrame(step)
      : (raf = 0);
  }

  /* ---------- 时钟 ---------- */

  var clock = document.getElementById("clock");

  function pad(n) {
    return n < 10 ? "0" + n : "" + n;
  }

  function tick() {
    if (!clock) return;
    var d = new Date();
    clock.textContent = pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
  }

  tick();
  setInterval(tick, 1000);

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- 占位链接 ---------- */

  var tip = null;

  function toast(text) {
    if (!tip) {
      tip = document.createElement("div");
      tip.style.cssText = [
        "position:fixed", "left:50%", "bottom:42px", "transform:translateX(-50%) translateY(12px)",
        "padding:11px 20px", "font-size:12.5px", "letter-spacing:.16em",
        "color:#cfe9f5", "background:rgba(10,18,26,.94)",
        "border:1px solid rgba(53,216,255,.45)",
        "box-shadow:0 0 30px rgba(0,0,0,.6)",
        "opacity:0", "pointer-events:none", "transition:opacity .28s ease, transform .28s ease",
        "z-index:99", "clip-path:polygon(0 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%)"
      ].join(";");
      document.body.appendChild(tip);
    }
    tip.textContent = text;
    tip.style.opacity = "1";
    tip.style.transform = "translateX(-50%) translateY(0)";
    clearTimeout(tip._t);
    tip._t = setTimeout(function () {
      tip.style.opacity = "0";
      tip.style.transform = "translateX(-50%) translateY(12px)";
    }, 1800);
  }

  Array.prototype.slice
    .call(document.querySelectorAll("[data-todo]"))
    .forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        toast("链接待填 · " + a.dataset.todo);
      });
    });

  /* ---------- 主题 ---------- */

  var THEME_KEY = "bxz-theme";
  var SOUND_KEY = "bxz-sound-2";
  var themeBtn = document.getElementById("theme-toggle");
  var soundBtn = document.getElementById("sound-toggle");

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* file:// 下可能被禁 */ }
    try {
      document.cookie = key + "=" + encodeURIComponent(value) +
        "; max-age=31536000; path=/; SameSite=Lax";
    } catch (e) { /* cookie 也写不了就算了 */ }
  }

  function load(key) {
    try {
      var v = localStorage.getItem(key);
      if (v !== null) return v;
    } catch (e) { /* 继续试 cookie */ }
    try {
      var m = new RegExp("(?:^|; )" + key + "=([^;]*)").exec(document.cookie);
      return m ? decodeURIComponent(m[1]) : null;
    } catch (e) { return null; }
  }

  function applyTheme(t) {
    root.dataset.theme = t === "light" ? "light" : "dark";
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", root.dataset.theme === "light" ? "true" : "false");
    }
  }

  function applySound(s) {
    root.dataset.sound = s === "off" ? "off" : "on";
    if (soundBtn) {
      soundBtn.setAttribute("aria-pressed", root.dataset.sound === "off" ? "true" : "false");
    }
    Array.prototype.slice
      .call(document.querySelectorAll("audio:not([data-pl]), video"))
      .forEach(function (m) { m.muted = root.dataset.sound === "off"; });
  }

  /* 没手动选过就跟随系统；选过就一直用他选的 */
  function systemTheme() {
    try {
      if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) return "light";
    } catch (e) { /* 忽略 */ }
    return "dark";
  }

  function pickedTheme() {
    var saved = load(THEME_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  }

  applyTheme(pickedTheme() || systemTheme());
  applySound(load(SOUND_KEY) === "off" ? "off" : "on");

  try {
    var mqLight = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;
    if (mqLight && mqLight.addEventListener) {
      mqLight.addEventListener("change", function () {
        if (!pickedTheme()) applyTheme(systemTheme());
      });
    }
  } catch (e) { /* 忽略 */ }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.dataset.theme === "light" ? "dark" : "light";
      applyTheme(next);
      store(THEME_KEY, next);
    });
  }

  if (soundBtn) {
    soundBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (window.BXPlayer) window.BXPlayer.togglePanel();
    });
  }

  /* ---------- 动态渲染（数据在 moments.js） ---------- */

  var momentList = document.getElementById("moments-list");

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function inline(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>")
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }

  function renderBody(text) {
    return String(text || "")
      .split(/\n{2,}/)
      .filter(function (b) { return b.trim(); })
      .map(function (block) {
        return "<p>" + inline(block).replace(/\n/g, "<br>") + "</p>";
      })
      .join("");
  }

  function bodyToHtml(text) {
    var s = String(text || "");
    if (!s.trim()) return "";
    if (/<\/?(p|div|h[1-6]|ul|ol|li|blockquote|pre|img|br|strong|em|span|a|table|thead|tbody|tr|td|th|hr|figure|details|summary|sup|sub|code)\b/i.test(s)) return s;
    return renderBody(s);
  }

  function previewHtml(html) {
    var m = /<img\b[^>]*>/i.exec(html || "");
    if (!m) return html || "";
    var end = (m.index || 0) + m[0].length;
    return html.slice(0, end);
  }

  function firstImage(html) {
    var m = /<img[^>]+src="([^"]+)"/i.exec(html || "");
    return m ? m[1] : "";
  }

  function excerpt(html, limit) {
    var div = document.createElement("div");
    div.innerHTML = html;
    var text = (div.textContent || "").replace(/\s+/g, " ").trim();
    if (text.length <= limit) return text;
    return text.slice(0, limit) + "…";
  }

  function postHref(index) {
    return "#/post/" + index;
  }

  function renderMoments() {
    if (!momentList) return;
    var data = window.BX_MOMENTS;
    if (!Array.isArray(data) || !data.length) return;
    var sorted = data.map(function (m, i) { return { item: m, index: i }; }).sort(function (a, b) {
      return String(b.item.date || "").localeCompare(String(a.item.date || ""));
    });
    momentList.innerHTML = sorted.map(function (o) {
      var m = o.item;
      var href = postHref(o.index, m.title);
      var brief = excerpt(bodyToHtml(m.body), 120);
      return '<li class="moment" data-i="' + o.index + '">' +
        '<time class="moment-date" datetime="' + esc(m.date) + '">' + esc(String(m.date).replace(/-/g, ".")) + '</time>' +
        '<div class="moment-body">' +
        '<h3><a class="moment-link" href="' + href + '">' + inline(m.title) + "</a></h3>" +
        (brief ? "<p>" + esc(brief) + "</p>" : "") +
        "</div>" +
        "</li>";
    }).join("");
  }

  renderMoments();


  /* ---------- 首页：左侧时间线 ---------- */

  var homeFeed = document.getElementById("ch-feed");
  var chFilter = document.getElementById("ch-filter");
  var chCount = document.getElementById("ch-count");
  var chFab = document.getElementById("ch-fab");
  var chFabLabel = document.getElementById("ch-fab-label");
  var toolList = document.getElementById("tool-list");
  var HOME = window.BX_HOME || {};
  var tlItems = [];
  var feedFilter = "all";

  var KIND_LABEL = { post: "动态", tool: "工具", note: "随笔" };

  function buildTimeline() {
    var out = [];
    Array.prototype.forEach.call(HOME.entries || [], function (e) {
      out.push({
        date: String(e.date || ""),
        kind: e.kind || "note",
        title: e.title || "",
        desc: e.desc || "",
        href: e.href || ""
      });
    });
    var ms = window.BX_MOMENTS;
    if (Array.isArray(ms)) {
      ms.map(function (m, i) { return { item: m, index: i }; })
        .sort(function (a, b) { return String(b.item.date || "").localeCompare(String(a.item.date || "")); })
        .forEach(function (o) {
          var html = bodyToHtml(o.item.body);
          out.push({
            date: String(o.item.date || ""),
            kind: "post",
            title: o.item.title || "无标题",
            desc: excerpt(html, 150),
            cover: firstImage(html),
            bodyHtml: previewHtml(html),
            href: postHref(o.index, o.item.title),
            postIndex: o.index
          });
        });
    }
    out.sort(function (a, b) { return b.date.localeCompare(a.date); });
    return out;
  }

  var FILTER_LABEL = { all: "全部", pic: "图片", text: "文字" };

  function cardOf(it, i) {
    var hasPic = !!it.cover;
    var href = it.href || "";
    var dateText = esc(String(it.date || "").replace(/-/g, "."));
    var kindCn = KIND_LABEL[it.kind] || it.kind;
    var external = it.kind !== "post";
    var titleHtml = href
      ? '<a class="ch-title-link" href="' + esc(href) + '"' + (external ? ' target="_blank" rel="noopener"' : "") + ">" + esc(it.title || "（无标题）") + "</a>"
      : "<span>" + esc(it.title || "（无标题）") + "</span>";
    var foot =
      '<div class="ch-foot">' +
      '<span class="ch-who">' + dateText + "</span>" +
      '<span class="ch-meta">' + esc(kindCn) + "</span>" +
      "</div>";

    if (hasPic) {
      return '<article class="ch-card ch-card-pic in" data-i="' + i + '" data-f="pic">' +
        '<div class="ch-tag"><span class="ch-dot"></span>Pic.</div>' +
        '<a class="ch-shot" href="' + esc(href || "#") + '"' + (external ? ' target="_blank" rel="noopener"' : "") + ">" +
        '<img src="' + esc(it.cover) + '" alt="" loading="lazy">' +
        "</a>" +
        '<div class="ch-body"><h3>' + titleHtml + "</h3>" +
        (it.desc ? "<p>" + esc(it.desc) + "</p>" : "") +
        "</div>" +
        foot +
        "</article>";
    }

    var brief = it.desc ? esc(it.desc.slice(0, 56)) : "";
    /* 色块本身就是这张卡的脸面，标题与摘要在这一处说清就够了，
       下面再摆一遍正文区只是把同样的字重复两回 */
    var banTitle = href
      ? '<a class="ch-ban-link" href="' + esc(href) + '"' + (external ? ' target="_blank" rel="noopener"' : "") + ">" + esc(it.title || "（无标题）") + "</a>"
      : esc(it.title || "（无标题）");
    return '<article class="ch-card" data-i="' + i + '" data-f="text">' +
      '<div class="ch-tag"><span class="ch-dot"></span>Text.</div>' +
      '<div class="ch-ban' + (it.kind === "tool" ? " is-tool" : "") + '">' +
      '<div class="ch-ban-big">' + banTitle +
      (brief ? "<small>" + brief + "</small>" : "") +
      "</div>" +
      "</div>" +
      foot +
      "</article>";
  }

  function countOf(f) {
    return tlItems.filter(function (it) {
      return f === "all" || (it.cover ? "pic" : "text") === f;
    }).length;
  }

  function updateCount() {
    if (!chCount) return;
    var total = tlItems.length;
    chCount.textContent = feedFilter === "all"
      ? total + " 条"
      : countOf(feedFilter) + " / " + total + " 条";
  }

  /* 窄屏一列、宽屏两列；按顺序轮流塞进每一列，
     这样第一行就是 1、2 两张，从上往下读时间严格递减 */
  function colsNow() {
    return window.innerWidth <= 900 ? 1 : 2;
  }

  function paintFeed() {
    if (!homeFeed) return;
    var list = tlItems.filter(function (it) {
      return feedFilter === "all" || (it.cover ? "pic" : "text") === feedFilter;
    });
    if (!list.length) {
      homeFeed.innerHTML = '<p class="ch-empty">这里还没有内容。</p>';
      updateCount();
      return;
    }
    var n = colsNow();
    var buckets = [];
    var heights = [];
    for (var c = 0; c < n; c++) { buckets.push([]); heights.push(0); }
    /* 按估算高度往矮的那一列放，两列底部才差不多齐。
       交替分列（0,2,4 → 左 / 1,3,5 → 右）遇到图文混排会把一列
       提前堆满，另一列还空着一截，时间看着就跳了。
       图卡按 420 估、文字卡按 190 估，够用了。 */
    list.forEach(function (it) {
      var target = 0;
      for (var c = 1; c < n; c++) if (heights[c] < heights[target]) target = c;
      buckets[target].push(cardOf(it, tlItems.indexOf(it)));
      heights[target] += it.cover ? 420 : 190;
    });
    homeFeed.innerHTML = buckets.map(function (bk) {
      return '<div class="ch-col">' + bk.join("") + "</div>";
    }).join("");
    updateCount();
  }

  function applyFilter(f) {
    feedFilter = f;
    if (chFabLabel) chFabLabel.textContent = FILTER_LABEL[f] || "全部";
    if (chFilter) {
      Array.prototype.forEach.call(chFilter.querySelectorAll(".ch-f"), function (btn) {
        btn.classList.toggle("is-on", btn.dataset.f === f);
      });
    }
    paintFeed();
    wireCards();
  }

  /* 滚动进场 + 悬停微倾 */
  var feedIO = null;

  function wireCards() {
    if (!homeFeed) return;
    var cards = Array.prototype.slice.call(homeFeed.querySelectorAll(".ch-card"));
    if (window.IntersectionObserver) {
      if (!feedIO) {
        feedIO = new IntersectionObserver(function (list) {
          list.forEach(function (e) {
            if (!e.isIntersecting) return;
            var el = e.target;
            /* 同一批里错开 0/80/160/240ms，一张接一张冒出来 */
            var k = Number(el.dataset.k || 0) % 4;
            setTimeout(function () { el.classList.add("in"); }, k * 80);
            /* 露过一次就不再管它，往回滚不会重播 */
            feedIO.unobserve(el);
          });
        }, { rootMargin: "0px 0px -60px 0px", threshold: 0.08 });
      }
      cards.forEach(function (c, i) {
        c.classList.remove("in");
        c.dataset.k = String(i);
      });
      /* 先让「未进场」的初始姿态上屏一帧，再开始观察，
         否则浏览器会把初始态和 .in 合并成一次样式计算，动画不会播 */
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          cards.forEach(function (c) { feedIO.observe(c); });
        });
      });
      /* 兜底：观察器不回调时，1.2 秒后把已在视口里的补上 */
      setTimeout(function () {
        Array.prototype.forEach.call(homeFeed.querySelectorAll(".ch-card:not(.in)"), function (c) {
          if (c.getBoundingClientRect().top < window.innerHeight) c.classList.add("in");
        });
      }, 1200);
    }
    cards.forEach(function (card) {
      if (card.dataset.tilt) return;
      card.dataset.tilt = "1";
      var raf = 0;
      card.addEventListener("pointermove", function (e) {
        if (window.matchMedia("(hover: none)").matches) return;
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        if (raf) return;
        raf = requestAnimationFrame(function () {
          card.style.setProperty("--rx", (px * 5).toFixed(2) + "deg");
          card.style.setProperty("--ry", (-py * 5).toFixed(2) + "deg");
          raf = 0;
        });
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  function applySlab(id, val, dEn, dCn) {
    var el = document.getElementById(id);
    if (!el) return;
    var en = (val && val.en) || dEn;
    var cn = (val && val.cn) || dCn;
    el.innerHTML = '<span class="en">' + esc(en) + '</span><span class="cn">' + esc(cn) + "</span>";
  }

  function renderHome() {
    /* 下拉刷新会重新拉 home.js，所以每次都从全局取一遍 */
    HOME = window.BX_HOME || {};
    applySlab("slab-home", HOME.slab && HOME.slab.home, "INFORMATION", "情报");
    if (!homeFeed) return;
    tlItems = buildTimeline();
    tlItems.forEach(function (it) {
      if (!it.cover && it.kind === "post" && it.bodyHtml) {
        /* 正文里没图，就按文字卡处理 */
        it.cover = "";
      }
    });
    if (!tlItems.length) {
      homeFeed.innerHTML = '<p class="ch-empty">还没有条目。</p>';
      updateCount();
      return;
    }
    paintFeed();
    wireCards();
  }

  function renderTools() {
    applySlab("slab-tools", HOME.slab && HOME.slab.tools, "AVAILABLE", "可用");
    if (!toolList) return;
    var tools = HOME.tools || [];
    if (!tools.length) {
      toolList.innerHTML = '<li><span class="tool-row"><span class="tool-cn">还没有工具</span></span></li>';
      return;
    }
    toolList.innerHTML = tools.map(function (t) {
      return '<li><a class="tool-row" href="' + esc(t.href || "#") + '" target="_blank" rel="noopener">' +
        '<span class="tool-cn">' + esc(t.cn || "") + "</span>" +
        '<span class="tool-en">' + esc(t.en || "") + "</span>" +
        (t.desc ? '<span class="tool-desc">' + esc(t.desc) + "</span>" : "") +
        "</a></li>";
    }).join("");
  }

  if (chFilter) {
    chFilter.addEventListener("click", function (e) {
      var b = e.target.closest(".ch-f");
      if (!b) return;
      applyFilter(b.dataset.f);
    });
  }

  if (chFab) {
    var fabCore = document.getElementById("ch-fab-core");
    if (fabCore) fabCore.addEventListener("click", function () { chFab.classList.toggle("open"); });
    Array.prototype.forEach.call(chFab.querySelectorAll(".ch-fab-item"), function (b) {
      b.addEventListener("click", function () {
        applyFilter(b.dataset.f);
        chFab.classList.remove("open");
      });
    });
  }

  /* 窗口跨过 900px 时重排，避免一列/两列的分配错位 */
  var lastCols = colsNow();
  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var n = colsNow();
      if (n === lastCols) return;
      lastCols = n;
      if (document.body.dataset.view === "home") {
        paintFeed();
        wireCards();
      }
    }, 160);
  });

  renderHome();
  renderTools();

  /* ---------- 文章视图：改 hash 不换页，音乐就不会断 ---------- */

  var postBody = document.getElementById("post-body");
  var postBack = document.getElementById("post-back");
  var BASE_TITLE = document.title;

  function renderPost(index) {
    var data = window.BX_MOMENTS;
    if (!postBody) return false;
    if (!Array.isArray(data) || !data[index]) {
      postBody.innerHTML = '<p class="post-hint">这条动态不在了。</p>';
      document.title = BASE_TITLE;
      return false;
    }
    var m = data[index];
    document.title = BASE_TITLE + " — " + (m.title || "动态");
    postBody.innerHTML =
      '<div class="post-date">' + esc(String(m.date || "").replace(/-/g, ".")) + "</div>" +
      '<h1 class="post-title">' + inline(m.title || "（无标题）") + "</h1>" +
      '<div class="article">' + bodyToHtml(m.body) + "</div>" +
      '<section class="cmt" id="cmt-box"></section>';
    renderComments(m);
    return true;
  }

  /* ---------- 评论区 ---------- */

  function postKeyOf(m) {
    return String(m.date || "") + "|" + String(m.title || "无标题");
  }

  function fmtCommentTime(ts) {
    var d = new Date(ts);
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "." + p(d.getMonth() + 1) + "." + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }

  function renderComments(m) {
    var box = document.getElementById("cmt-box");
    if (!box) return;
    var key = postKeyOf(m);
    box.innerHTML =
      '<div class="cmt-head"><span class="cmt-en">COMMENT</span>' +
      '<span class="cmt-count" id="cmt-count"></span></div>' +
      '<form class="cmt-form" id="cmt-form">' +
      '<textarea class="cmt-input" id="cmt-input" rows="3" maxlength="500" placeholder="说点什么。"></textarea>' +
      '<div class="cmt-act"><span class="cmt-msg" id="cmt-msg"></span>' +
      '<button class="cmt-send" id="cmt-send" type="submit">发送</button></div></form>' +
      '<ol class="cmt-list" id="cmt-list"><li class="cmt-empty">正在取评论…</li></ol>';

    var form = document.getElementById("cmt-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        sendComment(key);
      });
    }

    var list = document.getElementById("cmt-list");
    if (list) {
      list.addEventListener("click", function (e) {
        var btn = e.target.closest(".cmt-del");
        if (!btn) return;
        if (!window.confirm("删掉这条评论？删了就找不回来。")) return;
        btn.disabled = true;
        window.BXAuth.deleteComment(key, Number(btn.dataset.time)).then(function () {
          loadComments(key);
        }).catch(function (err) {
          btn.disabled = false;
          var box = document.getElementById("cmt-list");
          if (box) box.innerHTML = '<li class="cmt-empty">删除失败：' + esc(err.message) + '</li>';
        });
      });
    }

    loadComments(key);
  }

  function loadComments(key) {
    var count = document.getElementById("cmt-count");
    if (!window.BXAuth || !window.BXAuth.comments) {
      var l0 = document.getElementById("cmt-list");
      if (l0) l0.innerHTML = '<li class="cmt-empty">评论还没加载好，刷新一次试试。</li>';
      return;
    }
    window.BXAuth.comments(key).then(function (items) {
      if (count) count.textContent = items.length ? String(items.length) : "";
      var box = document.getElementById("cmt-list");
      if (!box) return;
      if (!items.length) {
        box.innerHTML = '<li class="cmt-empty">还没有人评论。</li>';
        return;
      }
      box.innerHTML = items.map(function (it) {
        return '<li class="cmt-item"><div class="cmt-meta"><span class="cmt-who">访客</span>' +
          '<time>' + fmtCommentTime(it.time) + '</time>' +
          (isOwner ? '<button class="cmt-del" type="button" data-time="' + it.time + '" title="删除这条评论">×</button>' : '') +
          '</div>' +
          '<p>' + esc(it.text) + '</p></li>';
      }).join("");
    }).catch(function (e) {
      var box = document.getElementById("cmt-list");
      if (box) box.innerHTML = '<li class="cmt-empty">取评论失败：' + esc(e.message) + '</li>';
    });
  }

  function sendComment(key) {
    var input = document.getElementById("cmt-input");
    var msg = document.getElementById("cmt-msg");
    var btn = document.getElementById("cmt-send");
    var text = input ? String(input.value || "").trim() : "";
    if (!text) {
      if (msg) msg.textContent = "写点什么再发。";
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = "发送中…"; }
    if (msg) msg.textContent = "";
    window.BXAuth.comment(key, text).then(function () {
      if (input) input.value = "";
      if (btn) { btn.disabled = false; btn.textContent = "发送"; }
      loadComments(key);

    var list = document.getElementById("cmt-list");
    if (list) {
      list.addEventListener("click", function (e) {
        var btn = e.target.closest(".cmt-del");
        if (!btn) return;
        if (!window.confirm("删掉这条评论？删了就找不回来。")) return;
        btn.disabled = true;
        window.BXAuth.deleteComment(key, Number(btn.dataset.time)).then(function () {
          loadComments(key);
        }).catch(function (err) {
          btn.disabled = false;
          var box = document.getElementById("cmt-list");
          if (box) box.innerHTML = '<li class="cmt-empty">删除失败：' + esc(err.message) + '</li>';
        });
      });
    }
    }).catch(function (e) {
      if (msg) msg.textContent = e.message;
      if (btn) { btn.disabled = false; btn.textContent = "发送"; }
    });
  }

  function route() {
    var h = location.hash || "";
    var post = /^#\/post\/(\d+)$/.exec(h);
    if (post) {
      var ok = renderPost(parseInt(post[1], 10));
      show(ok ? "post" : "moments");
      return;
    }
    var name = (/^#\/(home|home-edit|moments|tools|account|write)$/.exec(h) || [])[1];
    if (!name) {
      name = "home";
      if (h !== "#/home") history.replaceState(null, "", "#/home");
    }
    document.title = BASE_TITLE;
    show(name);
  }

  if (postBack) {
    postBack.addEventListener("click", function (e) {
      e.preventDefault();
      history.replaceState(null, "", "#/" + (lastView || "home"));
      route();
    });
  }

  window.addEventListener("hashchange", route);

  /* ---------- 背景音乐播放器 ---------- */


  var PLAY_KEY = "bxz-play";
  var MODE_KEY = "bxz-mode";

var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  var ICON_PREV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>';
  var ICON_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5h2v14h-2zM4 5l11 7-11 7z"/></svg>';
  var ICON_MODE_ORDER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v2.2L21 5.6 17 2v2.2H5V11h2V7zm10 10H7v-2.2L3 18.4 7 22v-2.2h12V13h-2v4z"/></svg>';
  var ICON_MODE_ONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v2.2L21 5.6 17 2v2.2H5V11h2V7zm10 10H7v-2.2L3 18.4 7 22v-2.2h12V13h-2v4z"/><path d="M12.6 9.1h-1.3l-1.6.9v1.2l1.5-.9v4.6h1.4z"/></svg>';
  var ICON_MODE_SHUFFLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.4 3H22v5.6h-2V6.4l-4.6 4.6-1.4-1.4L18.6 5h-2.2V3zM2 5h4.1l3.6 3.6-1.4 1.4L5.2 7H2V5zm14.4 10.6 1.4 1.4 1.8-1.8v2H22V21h-2.2v-2l-1.8 1.8-1.4-1.4 1.9-2-1.9-2zM2 17h3.2l3.1-3.1 1.4 1.4L5.8 19H2v-2z"/></svg>';
  var ICON_LIST = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v2H4zM4 11h16v2H4zM4 16h16v2H4z"/></svg>';

  (function music() {
    var box = document.getElementById("player");
    var nameEl = document.getElementById("pl-name");
    var playBtn = document.getElementById("pl-play");
    var prevBtn = document.getElementById("pl-prev");
    var nextBtn = document.getElementById("pl-next");
    var modeBtn = document.getElementById("pl-mode");
    var listBtn = document.getElementById("pl-list-btn");
    var listEl = document.getElementById("pl-list");
    if (!box) return;

    var cfg = HOME.music || {};
    var tracks = Array.isArray(cfg.tracks)
      ? cfg.tracks.filter(function (t) { return t && t.src; })
      : [];
    if (!tracks.length) {
      if (soundBtn) soundBtn.hidden = true;
      box.hidden = true;
      return;
    }

    var audio = document.createElement("audio");
    audio.preload = "auto";
    audio.setAttribute("data-pl", "1");
    audio.style.display = "none";
    document.body.appendChild(audio);

    var index = 0;
    var vol = typeof cfg.volume === "number" ? cfg.volume : 0.5;
    audio.volume = vol;

    var MODES = ["order", "one", "shuffle"];
    var MODE_LABEL = { order: "顺序播放", one: "单曲循环", shuffle: "随机播放" };
    var MODE_ICON = { order: ICON_MODE_ORDER, one: ICON_MODE_ONE, shuffle: ICON_MODE_SHUFFLE };
    var mode = load(MODE_KEY);
    if (MODES.indexOf(mode) < 0) mode = "order";

    function load2(k) {
      index = (k + tracks.length) % tracks.length;
      audio.src = tracks[index].src;
      renderList();
    }

    function renderList() {
      if (!listEl) return;
      listEl.innerHTML = tracks.map(function (t, i) {
        return '<li><button class="pl-track' + (i === index ? " is-on" : "") + '" type="button" data-i="' + i + '">' +
          '<span class="pl-track-i">' + (i + 1) + "</span>" +
          '<span class="pl-track-t">' + esc(t.title || ("第 " + (i + 1) + " 首")) + "</span>" +
          "</button></li>";
      }).join("");
    }

    function refresh() {
      if (nameEl) nameEl.textContent = tracks[index].title || ("第 " + (index + 1) + " 首");
      if (playBtn) playBtn.innerHTML = audio.paused ? ICON_PLAY : ICON_PAUSE;
      if (prevBtn) prevBtn.innerHTML = ICON_PREV;
      if (nextBtn) nextBtn.innerHTML = ICON_NEXT;
      if (listBtn) listBtn.innerHTML = ICON_LIST;
      if (modeBtn) {
        modeBtn.innerHTML = MODE_ICON[mode];
        modeBtn.title = "播放方式：" + MODE_LABEL[mode];
        modeBtn.classList.toggle("is-on", mode !== "order");
      }
      if (soundBtn) soundBtn.setAttribute("aria-pressed", audio.paused ? "true" : "false");
      renderList();
    }

    function pickNext() {
      if (mode === "shuffle" && tracks.length > 1) {
        var k = index;
        while (k === index) k = Math.floor(Math.random() * tracks.length);
        return k;
      }
      return (index + 1) % tracks.length;
    }

    function play() {
      var p = audio.play();
      if (p && p.catch) p.catch(function () { /* 浏览器拦下了，等一次交互 */ });
      refresh();
    }

    audio.addEventListener("ended", function () {
      if (mode === "one") {
        audio.currentTime = 0;
        play();
        return;
      }
      load2(pickNext());
      play();
    });
    audio.addEventListener("play", refresh);
    audio.addEventListener("pause", refresh);

    load2(0);
    refresh();
    var wantPlay = load(PLAY_KEY) !== "off";
    if (wantPlay) play();

    if (playBtn) playBtn.addEventListener("click", function () {
      if (audio.paused) {
        store(PLAY_KEY, "on");
        play();
      } else {
        audio.pause();
        store(PLAY_KEY, "off");
      }
    });
    if (prevBtn) prevBtn.addEventListener("click", function () {
      load2(index - 1);
      store(PLAY_KEY, "on");
      play();
    });
    if (nextBtn) nextBtn.addEventListener("click", function () {
      load2(index + 1);
      store(PLAY_KEY, "on");
      play();
    });

    if (modeBtn) modeBtn.addEventListener("click", function () {
      var at = MODES.indexOf(mode);
      mode = MODES[(at + 1) % MODES.length];
      store(MODE_KEY, mode);
      refresh();
    });

    if (listBtn && listEl) listBtn.addEventListener("click", function () {
      listEl.hidden = !listEl.hidden;
      if (!listEl.hidden) renderList();
    });

    if (listEl) listEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-i]");
      if (!b) return;
      load2(Number(b.dataset.i));
      store(PLAY_KEY, "on");
      play();
    });

    /* 开与关都走这两个函数，关的时候先放渐出动画再隐藏 */
    var closeTimer = null;

    function openPanel() {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      box.classList.remove("is-closing");
      box.hidden = false;
      refresh();
    }

    function closePanel() {
      if (box.hidden || box.classList.contains("is-closing")) return;
      if (listEl) listEl.hidden = true;
      box.classList.add("is-closing");
      closeTimer = setTimeout(function () {
        box.hidden = true;
        box.classList.remove("is-closing");
        closeTimer = null;
      }, 180);
    }

    window.BXPlayer = {
      togglePanel: function () {
        if (box.hidden) openPanel();
        else closePanel();
      }
    };

    /* 面板里的点击一律拦在面板内：按钮刷新会替换节点，等冒泡到 document 时
       原来的 target 已经不在文档里，contains 会误判成外部点击把面板关掉。 */
    box.addEventListener("click", function (e) { e.stopPropagation(); });

    document.addEventListener("click", function (e) {
      if (box.hidden) return;
      var path = e.composedPath ? e.composedPath() : [];
      if (path.indexOf(box) >= 0) return;
      if (box.contains(e.target)) return;
      if (soundBtn && (path.indexOf(soundBtn) >= 0 || soundBtn.contains(e.target))) return;
      closePanel();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !box.hidden) closePanel();
    });

    /* 只有上次是要听的时候，才等一次交互把被拦下的播放接着放；
       上次是关的，就别再被任何点击唤醒。 */
    if (wantPlay) {
      ["pointerdown", "keydown", "touchstart"].forEach(function (evt) {
        var once = function () {
          if (audio.paused) play();
          window.removeEventListener(evt, once);
        };
        window.addEventListener(evt, once, { passive: true });
      });
    }
  })();

  /* ---------- 账号 ---------- */

  var accBox = document.getElementById("acc-box");
  var accLoaded = false;

  var ACC_EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M1.8 12S5.4 5.6 12 5.6 22.2 12 22.2 12 18.6 18.4 12 18.4 1.8 12 1.8 12Z"/>' +
    '<circle cx="12" cy="12" r="2.9"/>' +
    '<path class="pw-slash" d="M4.2 19.8 19.8 4.2"/></svg>';

  function accSignedOut() {
    if (!accBox) return;
    accBox.innerHTML =
      '<p class="acc-note">请输入密钥</p>' +
      '<div class="pw">' +
      '<input type="password" id="acc-pass" autocomplete="current-password" placeholder="请输入密钥">' +
      '<button class="pw-eye" id="acc-eye" type="button" aria-label="显示密码" aria-pressed="false">' + ACC_EYE + "</button>" +
      "</div>" +
      '<p class="acc-msg" id="acc-msg"></p>' +
      '<div class="acc-actions"><button class="m-btn m-btn-main" id="acc-login" type="button">进入</button></div>';
    bindAccGate();
    accLoaded = true;
  }

  function bindAccGate() {
    var input = document.getElementById("acc-pass");
    var eye = document.getElementById("acc-eye");
    var msg = document.getElementById("acc-msg");
    var btn = document.getElementById("acc-login");

    if (eye && input) {
      eye.addEventListener("click", function () {
        var show = input.type === "password";
        input.type = show ? "text" : "password";
        eye.classList.toggle("is-on", show);
        eye.setAttribute("aria-pressed", show ? "true" : "false");
        eye.setAttribute("aria-label", show ? "隐藏密码" : "显示密码");
        input.focus();
      });
    }

    function go() {
      var pw = (input && input.value ? input.value : "").trim();
      if (!pw) {
        msg.textContent = "先填密钥。";
        msg.className = "acc-msg err";
        return;
      }
      msg.textContent = "正在核对…";
      msg.className = "acc-msg";
      window.BXAuth.loginWithPassword(pw).then(function (data) {
        /* 票已经在手里，直接按登录态渲染，不等 /me 那一次网络往返 */
        accSignedIn({ ok: true, login: (data && data.login) || "" });
        if (editEntry) editEntry.hidden = false;
        if (editHome) editHome.hidden = false;
      }).catch(function (e) {
        msg.textContent = (e && e.message) ? e.message : "密钥不对";
        msg.className = "acc-msg err";
        if (input) input.select();
      });
    }

    if (btn) btn.addEventListener("click", go);
    if (input) input.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
  }

  function accSignedIn(who) {
    if (!accBox) return;
    var name = (who && who.login) || "BX-ZERO";
    accBox.innerHTML =
      '<div class="acc-card"><div class="acc-who">' +
      '<div class="acc-name">' + esc(String(name).toUpperCase()) + "</div>" +
      '<div class="acc-sub">已登录，可以改动态与主页信息了。</div>' +
      "</div></div>" +
      '<div class="acc-actions">' +
      '<a class="m-btn m-btn-main" href="#/write" data-view="write">进入写作台</a>' +
      '<a class="m-btn" href="#/home-edit" data-view="home-edit">改主页信息</a>' +
      '<button class="m-btn" id="acc-logout" type="button">退出登录</button>' +
      "</div>" +
      '<div class="acc-stats" id="acc-stats">' +
      '<div class="acc-stat"><b>—</b><span>总访问</span></div>' +
      '<div class="acc-stat"><b>—</b><span>今天</span></div>' +
      '<div class="acc-stat"><b>—</b><span>独立访客</span></div>' +
      '<div class="acc-foot"><button class="acc-reset" id="acc-reset" type="button">重置统计</button></div>' +
      "</div>";
    accLoaded = true;
    loadStats();
    var out = document.getElementById("acc-logout");
    if (out) {
      out.addEventListener("click", function () {
        accSignedOut();
        if (window.BXAuth) window.BXAuth.logout();
        syncOwner();
      });
    }
    var resetBtn = document.getElementById("acc-reset");
    if (resetBtn) resetBtn.addEventListener("click", doResetStats);
  }

  function renderAccount(force) {
    /* 首次路由可能早于本模块初始化，这里每次重新取一次节点 */
    if (!accBox) accBox = document.getElementById("acc-box");
    if (!accBox) return;
    if (accLoaded && !force) return;
    if (!window.BXAuth) {
      accBox.innerHTML = '<p class="acc-note">auth.js 没加载，登录不可用。</p>';
      return;
    }
    /* 没有票就不用发请求，直接按未登录渲染 */
    if (window.BXAuth.signedIn && !window.BXAuth.signedIn()) {
      accSignedOut();
      return;
    }
    /* 有票就当场画出来，账号名用上次登录记住的，别让人对着「正在确认」等网络 */
    var cached = (window.BXAuth.cachedLogin && window.BXAuth.cachedLogin()) || "BX-ZERO";
    accSignedIn({ login: cached });
    window.BXAuth.me().then(function (who) {
      if (who && who.ok) {
        if (who.login && who.login !== cached) accSignedIn(who);
        return;
      }
      /* status 为 0 是没连上，票还在；只有 401 才是真过期 */
      if (who && who.status === 0) {
        accOffline(who.reason);
        return;
      }
      accSignedOut();
    }).catch(function () { accSignedOut(); });
  }

  /* 票还在但这次连不上：给重试，不逼人重新输密码 */
  function accOffline(reason) {
    if (!accBox) return;
    var name = (window.BXAuth.cachedLogin && window.BXAuth.cachedLogin()) || "BX-ZERO";
    accBox.innerHTML =
      '<div class="acc-card"><div class="acc-who">' +
      '<div class="acc-name">' + esc(String(name).toUpperCase()) + "</div>" +
      '<div class="acc-sub">已登录，这次没连上：' + esc(reason || "连不上 Worker") + "。开代理再点重试。</div>" +
      "</div></div>" +
      '<div class="acc-actions">' +
      '<button class="m-btn m-btn-main" id="acc-retry" type="button">重试</button>' +
      '<button class="m-btn" id="acc-logout2" type="button">退出登录</button>' +
      "</div>";
    var retry = document.getElementById("acc-retry");
    if (retry) retry.addEventListener("click", function () { renderAccount(true); });
    var out = document.getElementById("acc-logout2");
    if (out) out.addEventListener("click", function () {
      accSignedOut();
      if (window.BXAuth) window.BXAuth.logout();
      syncOwner();
    });
  }

  /* ---------- 站主入口 ---------- */

  var editEntry = document.getElementById("edit-entry");
  var editHome = document.getElementById("edit-home");

  var isOwner = false;
  function syncOwner() {
    if (!window.BXAuth) return;
    window.BXAuth.me().then(function (who) {
      var ok = !!(who && who.ok);
      isOwner = ok;
      /* 确认站主身份之后再画一次评论，删除按钮才出得来 */
      if (ok && /^#\/post\/\d+$/.test(location.hash || "")) route();
      if (editEntry) editEntry.hidden = !ok;
      if (editHome) editHome.hidden = !ok;
    }).catch(function () { /* 忽略 */ });
  }

  /* ---------- 访问统计 ---------- */

  function fmtNum(n) {
    var v = Math.round(Number(n) || 0);
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function loadStats() {
    var box = document.getElementById("acc-stats");
    if (!box || !window.BXAuth || !window.BXAuth.stats) return;
    window.BXAuth.stats().then(function (d) {
      var nums = box.querySelectorAll("b");
      if (nums.length < 3) return;
      nums[0].textContent = fmtNum(d.total);
      nums[1].textContent = fmtNum(d.today);
      nums[2].textContent = fmtNum(d.uv);
    }).catch(function () {
      box.classList.add("is-off");
    });
  }

  function doResetStats() {
    if (!window.BXAuth || !window.BXAuth.resetStats) return;
    if (!window.confirm("把总访问、今天、独立访客全部清零？删掉的数据找不回来。")) return;
    var btn = document.getElementById("acc-reset");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "重置中…";
    }
    window.BXAuth.resetStats().then(function (d) {
      /* KV 删除要几十秒才传播，先把数字就地抹平，别让人以为没生效 */
      var box = document.getElementById("acc-stats");
      if (box) {
        var nums = box.querySelectorAll("b");
        for (var k = 0; k < nums.length; k++) nums[k].textContent = "0";
      }
      if (btn) btn.textContent = "已清掉 " + fmtNum(d.deleted) + " 条";
      /* 按钮两秒后复位 */
      setTimeout(function () {
        if (btn) {
          btn.disabled = false;
          btn.textContent = "重置统计";
        }
      }, 2200);
      /* 不再回拉：KV 的 list 最长要一分钟才看不到已删除的键，
         这时候查回来的还是旧数字，会把刚抹平的 0 又盖回去。 */
    }).catch(function (e) {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "重置统计";
      }
      window.alert("重置失败：" + (e && e.message ? e.message : "未知错误"));
    });
  }

  /* ---------- 双击正文图片看原图 ---------- */

  function lbNode() { return document.getElementById("lightbox"); }

  function openLightbox(img) {
    var lb = lbNode();
    var lbImg = document.getElementById("lightbox-img");
    if (!lb || !lbImg || !img) return;
    lbImg.src = img.currentSrc || img.src || "";
    lb.hidden = false;
    document.body.classList.add("is-locked");
  }

  function closeLightbox() {
    var lb = lbNode();
    if (!lb) return;
    lb.hidden = true;
    document.body.classList.remove("is-locked");
    var lbImg = document.getElementById("lightbox-img");
    if (lbImg) lbImg.removeAttribute("src");
  }

  document.addEventListener("dblclick", function (e) {
    var img = e.target.closest ? e.target.closest("img") : null;
    if (!img) return;
    if (img.id === "lightbox-img") return;
    if (!img.closest(".article, #post-body, .float-scroll")) return;
    e.preventDefault();
    openLightbox(img);
  });

  document.addEventListener("click", function (e) {
    var lb = lbNode();
    if (!lb || lb.hidden) return;
    if (e.target === lb || e.target.id === "lightbox-close") closeLightbox();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var lb = lbNode();
    if (lb && !lb.hidden) closeLightbox();
  });

  /* 所有节点与函数都定义完之后再走首屏路由，避免拿到 undefined */
  route();

  syncOwner();

  /* 站主带着票打开页面时不计数，游客每次打开汇报一次 */
  if (window.BXAuth && window.BXAuth.hit) window.BXAuth.hit();
})();

/* ---------------- 下拉刷新 ----------------
   页面停在最顶上时继续往上拉，拉出顶部的圆弧；
   拉过阈值松手就重新拉一次 home.js 与 moments.js，转两圈后弹提示。
   桌面端用滚轮向上滚模拟同样的手感。 */

var puller = null;
var toastBox = null;
var toastText = null;
var PULL_TRIGGER = 96;
var PULL_MAX = 130;
var pullOn = false;
var pullStart = 0;
var pullDist = 0;
var pullBusy = false;
var wheelAcc = 0;
var wheelTimer = 0;
var toastTimer = 0;

function pullNode() {
  if (!puller) puller = document.getElementById("puller");
  return puller;
}

function toastNode() {
  if (!toastBox) toastBox = document.getElementById("toast");
  return toastBox;
}

function pullAllowed() {
  if (!pullNode() || pullBusy) return false;
  /* 用地址栏判断是不是首页，比 dataset 稳：首屏路由没跑完时 dataset 可能还是空的 */
  var h = location.hash || "";
  return h === "" || h === "#" || h === "#/home";
}

/* d 是手指真实的位移，回弹用指数阻尼，越拉越沉 */
function setPull(d) {
  var el = pullNode();
  if (!el) return;
  pullDist = d;
  var damp = PULL_MAX * (1 - Math.exp(-d / PULL_MAX));
  el.style.transform = "translateY(" + (damp - 56) + "px)";
  el.style.opacity = String(Math.min(damp / 56, 1));
  el.style.setProperty("--spin", damp * 4.2 + "deg");
  document.body.classList.toggle("is-pulling", damp > 4);
}

/* 没拉够就缩回去 */
function endPull() {
  var el = pullNode();
  pullOn = false;
  document.body.classList.remove("is-pulling");
  document.body.classList.remove("is-refreshing");
  if (!el) return;
  el.style.transition = "transform .34s cubic-bezier(.22, .68, .28, 1), opacity .34s ease";
  el.style.transform = "translateY(-64px)";
  el.style.opacity = "0";
  setTimeout(function () { el.style.transition = ""; }, 380);
}

function showToast(msg) {
  var box = toastNode();
  if (!box) return;
  if (!toastText) toastText = document.getElementById("toast-text");
  if (toastText) toastText.textContent = msg;
  box.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { box.classList.remove("is-show"); }, 2600);
}

/* 重新拉数据文件，带时间戳绕过缓存；两个都到齐或超时都算完成 */
function refetchData() {
  return new Promise(function (resolve) {
    var stamp = Date.now();
    var left = 2;
    var fired = false;
    function done() {
      if (fired) return;
      if (--left > 0) return;
      fired = true;
      resolve();
    }
    ["home.js", "moments.js"].forEach(function (f) {
      var s = document.createElement("script");
      s.src = f + "?t=" + stamp;
      s.onload = s.onerror = function () { s.remove(); done(); };
      document.head.appendChild(s);
    });
    setTimeout(done, 3500);
  });
}

function doRefresh() {
  if (pullBusy) return;
  pullBusy = true;
  pullOn = false;
  wheelAcc = 0;
  document.body.classList.remove("is-pulling");
  document.body.classList.add("is-refreshing");
  var el = pullNode();
  if (el) {
    el.style.transition = "";
    el.style.transform = "translateY(4px)";
    el.style.opacity = "1";
  }
  setTimeout(function () {
    endPull();
    /* 先弹提示，再慢慢拉数据：网络卡住也不会看不到反馈 */
    showToast("已经是最新啦");
    refetchData().then(function () {
      if (document.body.dataset.view === "home") renderHome();
      pullBusy = false;
    }).catch(function () {
      pullBusy = false;
    });
  }, 900);
}

function initPull() {
  /* 节点在 main.js 之后才输出，只能等 DOM 就绪再取 */
  puller = document.getElementById("puller");
  toastBox = document.getElementById("toast");
  toastText = document.getElementById("toast-text");
  if (!puller) return;

  window.addEventListener("touchstart", function (e) {
    if (!pullAllowed() || window.scrollY > 0) return;
    pullStart = e.touches[0].clientY;
    pullOn = true;
  }, { passive: true });

  window.addEventListener("touchmove", function (e) {
    if (!pullOn || !pullAllowed()) return;
    var raw = e.touches[0].clientY - pullStart;
    if (raw <= 0) { setPull(0); return; }
    setPull(Math.min(raw, PULL_MAX * 2));
  }, { passive: true });

  window.addEventListener("touchend", function () {
    if (!pullOn) return;
    var hit = pullDist > PULL_TRIGGER;
    pullOn = false;
    if (hit) doRefresh(); else endPull();
  });

  window.addEventListener("wheel", function (e) {
    if (!pullAllowed() || window.scrollY > 0 || e.deltaY >= 0) return;
    if (wheelAcc === 0) pullOn = true;
    wheelAcc += -e.deltaY;
    setPull(Math.min(wheelAcc, PULL_MAX * 2));
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(function () {
      if (!pullOn) return;
      var hit = pullDist > PULL_TRIGGER * 0.9;
      pullOn = false;
      wheelAcc = 0;
      if (hit) doRefresh(); else endPull();
    }, 120);
  }, { passive: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPull);
} else {
  initPull();
}
