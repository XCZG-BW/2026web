/* =========================================================
   赛事活动页 · 区块入场 + 筛选交互
   ---------------------------------------------------------
   1. 截图 / 打印（?static=1）时给 <html> 打 ev-static，关掉入场动画；
   2. 区块逐个延迟（步长取自 events.css 的 --ev-reveal-stagger）；
   3. 四个筛选标签：切换选中态 + 平滑滚动到对应区块；
   4. 三个原生下拉框：选择后同步左侧文字标签。
   参数集中在下面 CFG 里。
   ========================================================= */
(function () {
  "use strict";

  /* ---------- 参数 ---------- */
  var CFG = {
    selector: ".ev .reveal",   // 参与逐个延迟的块
    stagger: 0.06,             // 相邻区块的延迟步长（s），CSS 变量优先
    maxDelay: 0.36,            // 延迟上限（s）
    headerOffset: 90,          // 吸顶导航高度（滚动定位时预留）
    pill: ".ev-pill",
    pillLabel: ".ev-pill-label",
    select: ".ev-select select"
  };

  var root = document.documentElement;
  var staticMode = /[?&]static=1/.test(window.location.search);
  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. 静态模式：关掉动画（截图 / 打印 / 校对） */
  if (staticMode) root.classList.add("ev-static");

  var items = Array.prototype.slice.call(document.querySelectorAll(CFG.selector));

  /* CSS 变量优先 */
  var stagger = parseFloat(
    getComputedStyle(root).getPropertyValue("--ev-reveal-stagger")
  );
  if (!isNaN(stagger)) CFG.stagger = stagger;

  /* 2. 逐个区块排延迟 */
  items.forEach(function (el, i) {
    el.style.setProperty("--d", Math.min(CFG.maxDelay, i * CFG.stagger).toFixed(2) + "s");
  });

  /* 3. 没有 IntersectionObserver 的老浏览器：直接显示，别留空白 */
  if (items.length && (staticMode || !("IntersectionObserver" in window))) {
    items.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* 4. 筛选标签：选中态 + 跳转 */
  var pills = Array.prototype.slice.call(document.querySelectorAll(CFG.pill));
  var labels = Array.prototype.slice.call(document.querySelectorAll(CFG.pillLabel));

  function setActive(tag) {
    pills.forEach(function (p) {
      p.setAttribute("aria-current", p.getAttribute("data-tag") === tag ? "true" : "false");
    });
    labels.forEach(function (t) {
      t.classList.toggle("is-on", t.getAttribute("data-tag") === tag);
    });
  }

  pills.forEach(function (p) {
    p.addEventListener("click", function (e) {
      setActive(p.getAttribute("data-tag"));

      var href = p.getAttribute("href") || "";
      if (!href || href.charAt(0) !== "#") return;

      var target = document.getElementById(href.slice(1));
      if (!target) return;

      e.preventDefault();
      /* 用 offsetTop 链算布局位置：入场动画的 translateY 会让 rect 偏 18px */
      var top = 0;
      var node = target;
      while (node) {
        top += node.offsetTop;
        node = node.offsetParent;
      }
      window.scrollTo({
        top: Math.max(0, top - CFG.headerOffset),
        behavior: reduceMotion || staticMode ? "auto" : "smooth"
      });
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", href);
      }
    });
  });

  /* 5. 下拉框：把选择结果写回视觉标签 */
  Array.prototype.slice.call(document.querySelectorAll(CFG.select)).forEach(function (sel) {
    sel.addEventListener("change", function () {
      var id = sel.getAttribute("data-label");
      var prefix = sel.getAttribute("data-prefix") || "";
      var label = id ? document.getElementById(id) : null;
      if (label) label.textContent = prefix + " · " + sel.value;
    });
  });
})();
