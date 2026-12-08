/* =========================================================
   俱乐部介绍页 · 区块入场
   ---------------------------------------------------------
   入场动画本身由 site.js 的 IntersectionObserver 驱动（它给 .reveal
   加上 .is-in 就完成浮起）。这一页额外做两件事：
     1. 截图 / 打印（?static=1）时给 <html> 打 ab-static，about.css
        据此关掉入场动画，保证像素比对稳定；
     2. 给逐个区块排延迟（步长取自 about.css 的 --ab-reveal-stagger），
        滚动时一段一段浮上来，而不是整块同时动。
   参数集中在下面 CFG 里；CSS 变量优先。
   ========================================================= */
(function () {
  "use strict";

  /* ---------- 参数 ---------- */
  var CFG = {
    selector: ".ab .reveal",   // 参与逐个延迟的块
    stagger: 0.06,             // 相邻区块的延迟步长（s），CSS 变量优先
    maxDelay: 0.36             // 延迟上限（s），避免后面的块等太久
  };

  var root = document.documentElement;
  var staticMode = /[?&]static=1/.test(window.location.search);

  /* 1. 静态模式：关掉动画（截图 / 打印 / 校对） */
  if (staticMode) root.classList.add("ab-static");

  var items = Array.prototype.slice.call(document.querySelectorAll(CFG.selector));
  if (!items.length) return;

  /* CSS 变量优先 */
  var stagger = parseFloat(
    getComputedStyle(root).getPropertyValue("--ab-reveal-stagger")
  );
  if (!isNaN(stagger)) CFG.stagger = stagger;

  /* 2. 逐个区块排延迟 */
  items.forEach(function (el, i) {
    el.style.setProperty("--d", Math.min(CFG.maxDelay, i * CFG.stagger).toFixed(2) + "s");
  });

  /* 3. 没有 IntersectionObserver 的老浏览器：直接显示，别留空白 */
  if (staticMode || !("IntersectionObserver" in window)) {
    items.forEach(function (el) {
      el.classList.add("is-in");
    });
  }
})();
