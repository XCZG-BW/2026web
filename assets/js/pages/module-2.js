/* =========================================================
   学员成长档案（module-2）· 入场 / 锚点 / Vue（样例表格排序 + FAQ 折叠）
   ---------------------------------------------------------
   1. ?static=1（截图 / 打印）给 <html> 打 gr-static，关掉入场动画；
   2. 区块逐个延迟（步长读 CSS 的 --gr-reveal-stagger）；
   3. Banner「查看样例档案 →」用 offsetTop 链 + 吸顶 90 定位
      （不用 scrollIntoView：.reveal 的 translateY(18px) 会让 rect 偏 18px）；
   4. Vue 3.5.46 全局版（assets/vendor/vue3.js，普通 <script>，file:// 可开）：
      v-model 选排序维度（表头 4 个 radio），computed 出排序后的行，
      v-for 渲染表格行与 6 组 FAQ，v-if 控制排序提示与答案展开。
      Vue 没加载出来时保留初始 HTML（= 设计稿默认态）。
   参数集中在下面 CFG 里。
   ========================================================= */
(function () {
  "use strict";

  var CFG = {
    selector: ".gr .reveal",
    stagger: 0.09,
    maxDelay: 0.36,
    staticClass: "gr-static",
    rootMargin: "0px 0px -8% 0px",
    threshold: 0.01,
    sticky: 90,
    anchor: "#sample"
  };

  var root = document.documentElement;
  var staticMode = /[?&]static=1/.test(window.location.search);
  if (staticMode) root.classList.add(CFG.staticClass);

  var items = Array.prototype.slice.call(document.querySelectorAll(CFG.selector));
  var stagger = parseFloat(getComputedStyle(root).getPropertyValue("--gr-reveal-stagger"));
  if (!isNaN(stagger)) CFG.stagger = stagger;

  items.forEach(function (el, i) {
    el.style.setProperty("--d", Math.min(CFG.maxDelay, i * CFG.stagger).toFixed(2) + "s");
  });

  if (staticMode || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: CFG.rootMargin, threshold: CFG.threshold });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 锚点：offsetTop 链 + 吸顶高度 ---------- */
  function scrollToAnchor(sel) {
    var target = document.querySelector(sel);
    if (!target) return false;
    var y = 0;
    var node = target;
    while (node) {
      y += node.offsetTop;
      node = node.offsetParent;
    }
    window.scrollTo(0, Math.max(0, y - CFG.sticky));
    return true;
  }

  var btn = document.querySelector(".gr-btn--hero");
  if (btn) {
    btn.addEventListener("click", function (e) {
      if (!scrollToAnchor(CFG.anchor)) return;
      e.preventDefault();
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", CFG.anchor);
      }
    });
  }

  if (!staticMode && window.location.hash === CFG.anchor) {
    window.addEventListener("load", function () { scrollToAnchor(CFG.anchor); });
  }

  /* ---------- Vue：样例表格排序 + FAQ 折叠 ---------- */
  var ROWS = [
    {
        "key": "lin",
        "name": "林一诺 · U12",
        "level": "A2 进阶",
        "hours": "18.5 小时",
        "v1": "4.0",
        "v2": "3.5",
        "v3": "4.0",
        "c1": 4.0,
        "c2": 3.5,
        "c3": 4.0,
        "c4": 18.5,
        "c1f": 4,
        "c2f": 4,
        "c3f": 4,
        "nameS": "--x:24;--y:16.5;--fs:13.5;--lift:5;--fw:700;--lh:1.77778;--ls:0;--c:#3c4046",
        "levelS": "--x:348;--y:19.5;--fs:12;--lift:3;--fw:400;--lh:1.50000;--ls:0;--c:#1b5e20",
        "v1S": "--x:609;--y:17.25;--fs:12;--lift:5;--fw:400;--lh:1.75000;--ls:0;--c:#787c82",
        "v2S": "--x:788.75;--y:17.25;--fs:12;--lift:5;--fw:400;--lh:1.75000;--ls:0;--c:#787c82",
        "v3S": "--x:969;--y:17.25;--fs:12;--lift:5;--fw:400;--lh:1.75000;--ls:0;--c:#787c82",
        "hoursS": "--x:1058;--y:17.25;--fs:13.5;--lift:6;--fw:700;--lh:1.77778;--ls:0;--c:#2b2b2b",
        "tagS": "--x:339;--y:16.5;--w:72;--h:24",
        "bar1S": "--x:519;--y:25.5;--w:60;--h:6",
        "bar2S": "--x:699;--y:25.5;--w:60;--h:6",
        "bar3S": "--x:879;--y:25.5;--w:60;--h:6"
    },
    {
        "key": "chen",
        "name": "陈子昂 · U10",
        "level": "B1 基础",
        "hours": "12.0 小时",
        "v1": "3.0",
        "v2": "2.5",
        "v3": "3.0",
        "c1": 3.0,
        "c2": 2.5,
        "c3": 3.0,
        "c4": 12.0,
        "c1f": 3,
        "c2f": 3,
        "c3f": 3,
        "nameS": "--x:23;--y:16.5;--fs:13.5;--lift:5;--fw:700;--lh:1.77778;--ls:0;--c:#3c4046",
        "levelS": "--x:347;--y:19.5;--fs:12;--lift:3;--fw:400;--lh:1.50000;--ls:0;--c:#1b5e20",
        "v1S": "--x:608.75;--y:17.25;--fs:12;--lift:6;--fw:400;--lh:1.75000;--ls:0;--c:#787c82",
        "v2S": "--x:788.75;--y:17.25;--fs:12;--lift:5;--fw:400;--lh:1.75000;--ls:0;--c:#787c82",
        "v3S": "--x:968.75;--y:17.25;--fs:12;--lift:6;--fw:400;--lh:1.75000;--ls:0;--c:#787c82",
        "hoursS": "--x:1058;--y:17.25;--fs:13.5;--lift:6;--fw:700;--lh:1.77778;--ls:0;--c:#2b2b2b",
        "tagS": "--x:339;--y:16.5;--w:72;--h:24",
        "bar1S": "--x:519;--y:25.5;--w:60;--h:6",
        "bar2S": "--x:699;--y:25.5;--w:60;--h:6",
        "bar3S": "--x:879;--y:25.5;--w:60;--h:6"
    },
    {
        "key": "zhao",
        "name": "赵敏行 · U14",
        "level": "A3 精英",
        "hours": "24.0 小时",
        "v1": "5.0",
        "v2": "4.5",
        "v3": "4.0",
        "c1": 5.0,
        "c2": 4.5,
        "c3": 4.0,
        "c4": 24.0,
        "c1f": 5,
        "c2f": 5,
        "c3f": 4,
        "nameS": "--x:24;--y:17.25;--fs:13.5;--lift:6;--fw:700;--lh:1.77778;--ls:0;--c:#3c4046",
        "levelS": "--x:348;--y:19.5;--fs:12;--lift:3;--fw:400;--lh:1.50000;--ls:0;--c:#1b5e20",
        "v1S": "--x:608.75;--y:17.25;--fs:12;--lift:5;--fw:400;--lh:1.75000;--ls:0;--c:#787c82",
        "v2S": "--x:789;--y:18;--fs:12;--lift:6;--fw:400;--lh:1.75000;--ls:0;--c:#787c82",
        "v3S": "--x:969;--y:17.25;--fs:12;--lift:5;--fw:400;--lh:1.75000;--ls:0;--c:#787c82",
        "hoursS": "--x:1058.75;--y:17.25;--fs:13.5;--lift:6;--fw:700;--lh:1.77778;--ls:0;--c:#2b2b2b",
        "tagS": "--x:339;--y:16.5;--w:72;--h:24",
        "bar1S": "--x:519;--y:25.5;--w:60;--h:6",
        "bar2S": "--x:699;--y:25.5;--w:60;--h:6",
        "bar3S": "--x:879;--y:25.5;--w:60;--h:6"
    },
    {
        "key": "zhou",
        "name": "周乐言 · U12",
        "level": "A1 入门",
        "hours": "9.5 小时",
        "v1": "2.5",
        "v2": "3.0",
        "v3": "2.5",
        "c1": 2.5,
        "c2": 3.0,
        "c3": 2.5,
        "c4": 9.5,
        "c1f": 3,
        "c2f": 3,
        "c3f": 3,
        "nameS": "--x:24;--y:17.25;--fs:13.5;--lift:5;--fw:700;--lh:1.77778;--ls:0;--c:#3c4046",
        "levelS": "--x:348;--y:19.5;--fs:12;--lift:3;--fw:400;--lh:1.50000;--ls:0;--c:#1b5e20",
        "v1S": "--x:608.75;--y:17.25;--fs:12;--lift:5;--fw:400;--lh:1.75000;--ls:0;--c:#787c82",
        "v2S": "--x:788.75;--y:17.25;--fs:12;--lift:6;--fw:400;--lh:1.75000;--ls:0;--c:#787c82",
        "v3S": "--x:968.75;--y:17.25;--fs:12;--lift:5;--fw:400;--lh:1.75000;--ls:0;--c:#787c82",
        "hoursS": "--x:1059;--y:17.25;--fs:13.5;--lift:6;--fw:700;--lh:1.77778;--ls:0;--c:#2b2b2b",
        "tagS": "--x:339;--y:16.5;--w:72;--h:24",
        "bar1S": "--x:519;--y:25.5;--w:60;--h:6",
        "bar2S": "--x:699;--y:25.5;--w:60;--h:6",
        "bar3S": "--x:879;--y:25.5;--w:60;--h:6"
    }
];

  var FAQ = [
    {
        "key": "q1",
        "q": "Q1",
        "question": "档案是纸质的还是电子的？",
        "answer": "电子档案，一个链接，手机电脑都能打开。",
        "open": true,
        "cardS": "--x:99;--y:165;--w:609;--h:112.5",
        "qS": "--x:31.5;--y:27.75;--fs:12;--lift:4;--fw:700;--lh:1.50000;--ls:0;--c:#2e7d32",
        "questionS": "--x:78;--y:20.25;--fs:15;--lift:4;--fw:700;--lh:1.50000;--ls:0;--c:#2b2b2b",
        "answerS": "--x:76.25;--y:49.5;--fs:12;--lift:5;--fw:400;--lh:1.75000;--ls:0;--c:#5a5e64"
    },
    {
        "key": "q2",
        "q": "Q2",
        "question": "谁可以查看孩子的档案？",
        "answer": "家长与主教练可见，不对外公开。",
        "open": true,
        "cardS": "--x:732;--y:165;--w:609;--h:112.5",
        "qS": "--x:31.5;--y:27.75;--fs:12;--lift:5;--fw:700;--lh:1.50000;--ls:0;--c:#2e7d32",
        "questionS": "--x:78;--y:20.25;--fs:15;--lift:4;--fw:700;--lh:1.50000;--ls:0;--c:#2b2b2b",
        "answerS": "--x:77.25;--y:49.5;--fs:12;--lift:5;--fw:400;--lh:1.75000;--ls:0;--c:#5a5e64"
    },
    {
        "key": "q3",
        "q": "Q3",
        "question": "多久更新一次数据？",
        "answer": "课后 24 小时录出勤，技术评级每 4 周更新。",
        "open": true,
        "cardS": "--x:99;--y:295.5;--w:609;--h:112.5",
        "qS": "--x:31.5;--y:27.75;--fs:12;--lift:4;--fw:700;--lh:1.50000;--ls:0;--c:#2e7d32",
        "questionS": "--x:77.25;--y:19.5;--fs:15;--lift:4;--fw:700;--lh:1.50000;--ls:0;--c:#2b2b2b",
        "answerS": "--x:78;--y:49.5;--fs:12;--lift:4;--fw:400;--lh:1.75000;--ls:0;--c:#5a5e64"
    },
    {
        "key": "q4",
        "q": "Q4",
        "question": "中途转班或退出，档案还在吗？",
        "answer": "保留 24 个月，可随时导出 PDF。",
        "open": true,
        "cardS": "--x:732;--y:295.5;--w:609;--h:112.5",
        "qS": "--x:31.5;--y:27.75;--fs:12;--lift:4;--fw:700;--lh:1.50000;--ls:0;--c:#2e7d32",
        "questionS": "--x:77;--y:20.25;--fs:15;--lift:4;--fw:700;--lh:1.50000;--ls:0;--c:#2b2b2b",
        "answerS": "--x:78;--y:49.5;--fs:12;--lift:4;--fw:400;--lh:1.75000;--ls:0;--c:#5a5e64"
    },
    {
        "key": "q5",
        "q": "Q5",
        "question": "打分会不会给孩子压力？",
        "answer": "只用于定训练计划，不排名、不公示。",
        "open": true,
        "cardS": "--x:99;--y:426;--w:609;--h:112.5",
        "qS": "--x:31.5;--y:27.75;--fs:12;--lift:4;--fw:700;--lh:1.50000;--ls:0;--c:#2e7d32",
        "questionS": "--x:78;--y:20.25;--fs:15;--lift:4;--fw:700;--lh:1.50000;--ls:0;--c:#2b2b2b",
        "answerS": "--x:77.25;--y:49.5;--fs:12;--lift:5;--fw:400;--lh:1.75000;--ls:0;--c:#5a5e64"
    },
    {
        "key": "q6",
        "q": "Q6",
        "question": "开通需要额外付费吗？",
        "answer": "在册学员首次开通免费。",
        "open": true,
        "cardS": "--x:732;--y:426;--w:609;--h:112.5",
        "qS": "--x:31.5;--y:27.75;--fs:12;--lift:4;--fw:700;--lh:1.50000;--ls:0;--c:#2e7d32",
        "questionS": "--x:77.25;--y:19.5;--fs:15;--lift:4;--fw:700;--lh:1.50000;--ls:0;--c:#2b2b2b",
        "answerS": "--x:78;--y:49.5;--fs:12;--lift:4;--fw:400;--lh:1.75000;--ls:0;--c:#5a5e64"
    }
];

  function mountApp() {
    if (!window.Vue) return;          /* Vue 没加载出来：保留初始 HTML */
    var SORT_FIELD = { catch: "c1", throw: "c2", move: "c3", hours: "c4" };
    var SORT_NAME = { catch: "接盘", throw: "传盘", move: "跑位", hours: "训练时长" };

    var app = Vue.createApp({
      data: function () {
        return { sortKey: "", rows: ROWS, faq: FAQ };
      },
      computed: {
        sortedRows: function () {
          var key = this.sortKey;
          if (!key) return this.rows;
          var field = SORT_FIELD[key];
          var out = this.rows.slice();
          out.sort(function (a, b) { return b[field] - a[field]; });
          return out;
        },
        hint: function () {
          if (!this.sortKey) return "";
          return "已按" + SORT_NAME[this.sortKey] + "从高到低排序，再次点击表头恢复默认顺序";
        }
      },
      methods: {
        /* 再点同一个维度 → 回到设计稿默认顺序 */
        onSort: function (key, e) {
          if (this.sortKey === key) {
            if (e && e.preventDefault) e.preventDefault();
            this.sortKey = "";
          }
        },
        toggleFaq: function (i) {
          this.faq[i].open = !this.faq[i].open;
        }
      }
    });
    app.mount("#grApp");
  }

  mountApp();
})();
