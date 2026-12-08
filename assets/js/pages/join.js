/* =========================================================
   加入我们页 · 区块入场 + 报名表单 + 常见 Q&A
   ---------------------------------------------------------
   1. 截图 / 打印（?static=1）时给 <html> 打 jo-static，关掉入场动画；
   2. 区块逐个延迟（步长取自 join.css 的 --jo-reveal-stagger）；
   3. Banner「立即报名」与页内锚点：offsetTop 链 − 吸顶高度，不用 scrollIntoView
      （入场动画的 translateY(18px) 会让 rect 偏 18px）；
   4. Q&A 手风琴：同时只展开一条，展开后区块自然变高；
   5. 表单只做前端校验与提示，不发请求。
   参数集中在下面 CFG 里。
   ========================================================= */
(function () {
  "use strict";

  /* ---------- 参数 ---------- */
  var CFG = {
    selector: ".jo .reveal",     // 参与逐个延迟的块
    stagger: 0.07,               // 相邻区块的延迟步长（s），CSS 变量优先
    maxDelay: 0.42,              // 延迟上限（s）
    headerOffset: 90,            // 吸顶导航高度（滚动定位时预留）
    anchor: 'a[href^="#"]',      // 页内锚点
    qa: ".jo-qa__item",
    qaBtn: ".jo-qa__q",
    form: "#joinForm",
    status: ".jo-status",
    requiredNote: "提交失败：请填写姓名、年龄、联系方式，并至少勾选一个想参与的板块。",
    successNote: "已收到报名信息（前端演示，未发送请求）：{name}，{age} 岁，{contact}。我们会按提交顺序联系你。"
  };

  var root = document.documentElement;
  var staticMode = /[?&]static=1/.test(window.location.search);
  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. 静态模式：关掉动画（截图 / 打印 / 校对） */
  if (staticMode) root.classList.add("jo-static");

  var items = Array.prototype.slice.call(document.querySelectorAll(CFG.selector));

  /* CSS 变量优先 */
  var stagger = parseFloat(
    getComputedStyle(root).getPropertyValue("--jo-reveal-stagger")
  );
  if (!isNaN(stagger)) CFG.stagger = stagger;

  /* 2. 逐个区块排延迟 */
  items.forEach(function (el, i) {
    el.style.setProperty("--d", Math.min(CFG.maxDelay, i * CFG.stagger).toFixed(2) + "s");
  });

  if (items.length && (staticMode || !("IntersectionObserver" in window))) {
    items.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* 3. 页内锚点：offsetTop 链累加，减吸顶高度 */
  function scrollToId(id) {
    var target = document.getElementById(id);
    if (!target) return false;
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
    return true;
  }

  Array.prototype.slice.call(document.querySelectorAll(CFG.anchor)).forEach(function (a) {
    a.addEventListener("click", function (e) {
      var href = a.getAttribute("href") || "";
      if (href.charAt(0) !== "#" || href.length < 2) return;
      if (!scrollToId(href.slice(1))) return;
      e.preventDefault();
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", href);
      }
    });
  });

  /* 直接带 #hash 打开时也按吸顶高度定位 */
  if (window.location.hash.length > 1) {
    var hid = window.location.hash.slice(1);
    window.setTimeout(function () {
      scrollToId(hid);
    }, 60);
  }

  /* 4. Q&A 手风琴（同一时间只开一条） */
  var qaItems = Array.prototype.slice.call(document.querySelectorAll(CFG.qa));

  function setOpen(item, open) {
    var btn = item.querySelector(CFG.qaBtn);
    var panel = item.querySelector(".jo-qa__a");
    item.classList.toggle("is-open", open);
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (panel) {
      if (open) {
        panel.removeAttribute("hidden");
      } else {
        panel.setAttribute("hidden", "");
      }
    }
  }

  qaItems.forEach(function (item) {
    var btn = item.querySelector(CFG.qaBtn);
    if (!btn) return;
    var open = item.classList.contains("is-open");
    setOpen(item, open);
    btn.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");
      qaItems.forEach(function (other) {
        setOpen(other, other === item ? !isOpen : false);
      });
    });
  });

  /* 5. 报名表单：前端校验 + aria-live 提示（不发请求） */
  var form = document.querySelector(CFG.form);
  var status = document.querySelector(CFG.status);

  if (form && status) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var name = String(data.get("name") || "").trim();
      var age = String(data.get("age") || "").trim();
      var contact = String(data.get("contact") || "").trim();
      var roles = data.getAll("role");

      if (!name || !age || !contact || !roles.length) {
        status.classList.add("is-error");
        status.textContent = CFG.requiredNote;
        var empty = !name ? "name" : (!age ? "age" : (!contact ? "contact" : null));
        var focusEl = empty ? form.querySelector('input[name="' + empty + '"]') : null;
        if (!focusEl) focusEl = form.querySelector('input[type="checkbox"]');
        if (focusEl) focusEl.focus();
        return;
      }

      status.classList.remove("is-error");
      status.textContent = CFG.successNote
        .replace("{name}", name)
        .replace("{age}", age)
        .replace("{contact}", contact);
      form.reset();
      /* reset() 会清掉默认勾选，这里恢复成与设计稿一致的两个默认项 */
      var firstRadio = form.querySelector('input[type="radio"]');
      var firstBox = form.querySelector('input[type="checkbox"]');
      if (firstRadio) firstRadio.checked = true;
      if (firstBox) firstBox.checked = true;
    });
  }
})();
