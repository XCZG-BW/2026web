/* =========================================================
   装备与场地页 · 区块逐个延迟入场
   ---------------------------------------------------------
   1. 截图 / 打印（?static=1）时给 <html> 打 ge-static，关掉入场动画；
   2. 区块逐个延迟（步长取自 gear.css 的 --ge-reveal-stagger）；
   3. 没有滚动定位需求：本页唯一的跳转是 CTA → join.html#form（换页锚点，
      由 join.js 按吸顶高度定位）。
   参数集中在下面 CFG 里。
   ========================================================= */
(function () {
  "use strict";

  /* ---------- 参数 ---------- */
  var CFG = {
    selector: ".ge .reveal",     // 参与逐个延迟的块
    stagger: 0.09,               // 相邻区块的延迟步长（s），CSS 变量优先
    maxDelay: 0.36,              // 延迟上限（s）
    staticClass: "ge-static",    // ?static=1 时挂到 <html> 上的类
    rootMargin: "0px 0px -8% 0px",
    threshold: 0.01
  };

  var root = document.documentElement;
  var staticMode = /[?&]static=1/.test(window.location.search);

  /* 1. 静态模式：关掉动画（截图 / 打印 / 校对） */
  if (staticMode) root.classList.add(CFG.staticClass);

  var items = Array.prototype.slice.call(document.querySelectorAll(CFG.selector));

  /* CSS 变量优先 */
  var stagger = parseFloat(
    getComputedStyle(root).getPropertyValue("--ge-reveal-stagger")
  );
  if (!isNaN(stagger)) CFG.stagger = stagger;

  /* 2. 逐个区块排延迟 */
  items.forEach(function (el, i) {
    el.style.setProperty("--d", Math.min(CFG.maxDelay, i * CFG.stagger).toFixed(2) + "s");
  });

  if (!items.length) return;

  /* 3. 静态模式 / 老浏览器：直接全部显示 */
  if (staticMode || !("IntersectionObserver" in window)) {
    items.forEach(function (el) {
      el.classList.add("is-in");
    });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      io.unobserve(entry.target);
    });
  }, { rootMargin: CFG.rootMargin, threshold: CFG.threshold });

  items.forEach(function (el) {
    io.observe(el);
  });
})();
