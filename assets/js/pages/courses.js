/* =========================================================
   课程与训练页 · 区块入场 + 锚点定位 + Vue「班级切换」
   ---------------------------------------------------------
   1. 截图 / 打印（?static=1）时给 <html> 打 co-static，关掉入场动画；
   2. 区块逐个延迟（步长取自 courses.css 的 --co-reveal-stagger）；
   3. Banner「查看课表 →」按 offsetTop 链累加定位（不用 scrollIntoView：
      .reveal 的 translateY(18px) 会让 rect 偏 18px）；
   4. Vue 3.5.46 全局版（assets/vendor/vue3.js，普通 <script>，file:// 可开）。
      只做「班级切换」：v-model 选班级、v-for 走 computed 过滤后的表格行、
      v-if 控制选中态才出现的两段文案。Vue 没加载出来时页面保持初始 HTML。
   参数集中在下面 CFG 里。
   ========================================================= */
(function () {
  "use strict";

  /* ---------- 参数 ---------- */
  var CFG = {
    selector: ".co .reveal",       // 参与逐个延迟的块
    stagger: 0.09,                 // 相邻区块的延迟步长（s），CSS 变量优先
    maxDelay: 0.36,                // 延迟上限（s）
    staticClass: "co-static",      // ?static=1 时挂到 <html> 上的类
    rootMargin: "0px 0px -8% 0px",
    threshold: 0.01,
    sticky: 90,                    // 吸顶导航高度
    anchor: "#price"               // Banner 按钮的目标
  };

  var root = document.documentElement;
  var staticMode = /[?&]static=1/.test(window.location.search);

  /* ---------- 1. 静态模式：关掉动画（截图 / 打印 / 校对） ---------- */
  if (staticMode) root.classList.add(CFG.staticClass);

  var items = Array.prototype.slice.call(document.querySelectorAll(CFG.selector));

  var stagger = parseFloat(
    getComputedStyle(root).getPropertyValue("--co-reveal-stagger")
  );
  if (!isNaN(stagger)) CFG.stagger = stagger;

  /* ---------- 2. 逐个区块排延迟 ---------- */
  items.forEach(function (el, i) {
    el.style.setProperty("--d", Math.min(CFG.maxDelay, i * CFG.stagger).toFixed(2) + "s");
  });

  if (items.length) {
    if (staticMode || !("IntersectionObserver" in window)) {
      items.forEach(function (el) {
        el.classList.add("is-in");
      });
    } else {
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
    }
  }

  /* ---------- 3. 「查看课表 →」：offsetTop 链 + 吸顶高度 ---------- */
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

  var btn = document.querySelector(".co-btn");
  if (btn) {
    btn.addEventListener("click", function (e) {
      if (!scrollToAnchor(CFG.anchor)) return;
      e.preventDefault();
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", CFG.anchor);
      }
    });
  }

  /* 直接带 #price 打开时也按吸顶高度对齐 */
  if (!staticMode && window.location.hash === CFG.anchor) {
    window.addEventListener("load", function () {
      scrollToAnchor(CFG.anchor);
    });
  }

  /* ---------- 卡片聚焦来源：键盘 or 鼠标 ---------- */
  /* 鼠标点卡片时页面一律不滚动（radio 固定定位，本来就滚不起来）；
     键盘 Tab 把焦点送进卡片时才把卡片滚进视野，否则键盘用户看不到选中了哪张 */
  var lastWasKeyboard = false;

  document.addEventListener("mousedown", function () {
    lastWasKeyboard = false;
  }, true);

  document.addEventListener("touchstart", function () {
    lastWasKeyboard = false;
  }, true);

  document.addEventListener("keydown", function (e) {
    lastWasKeyboard = e.key === "Tab" || e.key === " " || e.key === "Enter" ||
      /^Arrow/.test(e.key || "");
  }, true);

  /* ---------- 4. Vue：只负责班级切换 ---------- */
  var CLASSES = [
  {
    "key": "qimeng",
    "no": "01",
    "name": "启蒙班",
    "sub": "零基础 · 8–10 岁",
    "card": "--x:101;--y:155;--w:391;--h:336",
    "numS": "--x:37;--y:45;--fs:18;--lift:7;--fw:700;--lh:1.55556;--ls:0;--c:#f57c1f",
    "ring": "--x:29;--y:35;--w:44;--h:44;--fill:#feede0",
    "nameS": "--x:87;--y:36;--fs:24;--lift:8;--fw:700;--lh:1.54167;--ls:0;--c:#2b2b2b",
    "subS": "--x:87;--y:72;--fs:13;--lift:4;--fw:400;--lh:1.53846;--ls:0;--c:#787b81",
    "fields": [
      {
        "label": "适配人群",
        "value": "第一次接触飞盘、\n想先玩起来的孩子",
        "labS": "--x:27;--y:123;--fs:12;--lift:4;--fw:400;--lh:1.58333;--ls:0;--c:#98a2b3",
        "valS": "--x:27;--y:141;--fs:13;--lift:3;--fw:400;--lh:1.53846;--ls:0;--c:#3b3f46"
      },
      {
        "label": "训练定位",
        "value": "游戏化教学，\n先建立兴趣与基本动作",
        "labS": "--x:27;--y:190;--fs:12;--lift:3;--fw:400;--lh:1.58333;--ls:0;--c:#98a2b3",
        "valS": "--x:27;--y:210;--fs:13;--lift:4;--fw:400;--lh:1.53846;--ls:0;--c:#3b3f46"
      },
      {
        "label": "课程目标",
        "value": "掌握正反手传接，\n能完成简单 3 人配合",
        "labS": "--x:27;--y:259;--fs:12;--lift:4;--fw:400;--lh:1.58333;--ls:0;--c:#98a2b3",
        "valS": "--x:27;--y:277;--fs:13;--lift:3;--fw:400;--lh:1.53846;--ls:0;--c:#3b3f46"
      }
    ]
  },
  {
    "key": "jinjie",
    "no": "02",
    "name": "进阶班",
    "sub": "有基础 · 10–13 岁",
    "card": "--x:524;--y:155;--w:391;--h:336",
    "numS": "--x:37;--y:45;--fs:18;--lift:7;--fw:700;--lh:1.55556;--ls:0;--c:#2360a8",
    "ring": "--x:29;--y:35;--w:44;--h:44;--fill:#e8f1fa",
    "nameS": "--x:87;--y:36;--fs:24;--lift:8;--fw:700;--lh:1.54167;--ls:0;--c:#2b2b2b",
    "subS": "--x:87;--y:71;--fs:13;--lift:3;--fw:400;--lh:1.53846;--ls:0;--c:#787b81",
    "fields": [
      {
        "label": "适配人群",
        "value": "已能稳定传接、\n希望提升场上阅读能力",
        "labS": "--x:27;--y:123;--fs:12;--lift:4;--fw:400;--lh:1.58333;--ls:0;--c:#98a2b3",
        "valS": "--x:27;--y:142;--fs:13;--lift:4;--fw:400;--lh:1.53846;--ls:0;--c:#3b3f46"
      },
      {
        "label": "训练定位",
        "value": "技术细化 + 跑位意识，\n逐步加入对抗",
        "labS": "--x:27;--y:190;--fs:12;--lift:3;--fw:400;--lh:1.58333;--ls:0;--c:#98a2b3",
        "valS": "--x:27;--y:209;--fs:13;--lift:3;--fw:400;--lh:1.53846;--ls:0;--c:#3b3f46"
      },
      {
        "label": "课程目标",
        "value": "掌握 5 种以上传盘与\n防守脚步，能执行战术",
        "labS": "--x:27;--y:259;--fs:12;--lift:4;--fw:400;--lh:1.58333;--ls:0;--c:#98a2b3",
        "valS": "--x:27;--y:277;--fs:13;--lift:3;--fw:400;--lh:1.53846;--ls:0;--c:#3b3f46"
      }
    ]
  },
  {
    "key": "xiaodui",
    "no": "03",
    "name": "校队竞赛班",
    "sub": "选拔制 · 12–16 岁",
    "card": "--x:947;--y:155;--w:391;--h:336",
    "numS": "--x:37;--y:45;--fs:18;--lift:7;--fw:700;--lh:1.55556;--ls:0;--c:#5dbb63",
    "ring": "--x:29;--y:35;--w:44;--h:44;--fill:#eef6dc",
    "nameS": "--x:87;--y:36;--fs:24;--lift:8;--fw:700;--lh:1.54167;--ls:0;--c:#2b2b2b",
    "subS": "--x:87;--y:71;--fs:13;--lift:3;--fw:400;--lh:1.53846;--ls:0;--c:#787b81",
    "fields": [
      {
        "label": "适配人群",
        "value": "目标参加市级 /\n校园联赛的学员",
        "labS": "--x:27;--y:123;--fs:12;--lift:4;--fw:400;--lh:1.58333;--ls:0;--c:#98a2b3",
        "valS": "--x:27;--y:142;--fs:13;--lift:4;--fw:400;--lh:1.53846;--ls:0;--c:#3b3f46"
      },
      {
        "label": "训练定位",
        "value": "高强度对抗与战术体系，\n赛前集训",
        "labS": "--x:27;--y:190;--fs:12;--lift:3;--fw:400;--lh:1.58333;--ls:0;--c:#98a2b3",
        "valS": "--x:27;--y:210;--fs:13;--lift:4;--fw:400;--lh:1.53846;--ls:0;--c:#3b3f46"
      },
      {
        "label": "课程目标",
        "value": "完成整套攻防战术，\n具备独立比赛能力",
        "labS": "--x:27;--y:259;--fs:12;--lift:4;--fw:400;--lh:1.58333;--ls:0;--c:#98a2b3",
        "valS": "--x:27;--y:277;--fs:13;--lift:3;--fw:400;--lh:1.53846;--ls:0;--c:#3b3f46"
      }
    ]
  }
];

  var ROWS = [
  {
    "key": "qimeng",
    "name": "启蒙班",
    "cells": [
      {
        "t": "启蒙班",
        "s": "--x:24;--y:21;--fs:15;--lift:4;--fw:700;--lh:1.53333;--ls:0;--c:#2b2b2b"
      },
      {
        "t": "60 分钟",
        "s": "--x:244;--y:22;--fs:14;--lift:5;--fw:400;--lh:1.57143;--ls:0;--c:#3b3f46"
      },
      {
        "t": "每周 2 次",
        "s": "--x:434;--y:21;--fs:14;--lift:4;--fw:400;--lh:1.57143;--ls:0;--c:#3b3f46"
      },
      {
        "t": "12 课时 / 期",
        "s": "--x:624;--y:21;--fs:14;--lift:4;--fw:400;--lh:1.57143;--ls:0;--c:#3b3f46"
      },
      {
        "t": "￥1,680 / 期",
        "s": "--x:824;--y:22;--fs:14;--lift:5;--fw:700;--lh:1.57143;--ls:0;--c:#f57c1f"
      },
      {
        "t": "含体验装备",
        "s": "--x:1064;--y:21;--fs:14;--lift:4;--fw:400;--lh:1.57143;--ls:0;--c:#3b3f46"
      }
    ],
    "hours": "12 课时/期",
    "price": "￥1,680"
  },
  {
    "key": "jinjie",
    "name": "进阶班",
    "cells": [
      {
        "t": "进阶班",
        "s": "--x:24;--y:22;--fs:15;--lift:5;--fw:700;--lh:1.53333;--ls:0;--c:#2b2b2b"
      },
      {
        "t": "90 分钟",
        "s": "--x:244;--y:22;--fs:14;--lift:5;--fw:400;--lh:1.57143;--ls:0;--c:#3b3f46"
      },
      {
        "t": "每周 2 次",
        "s": "--x:434;--y:21;--fs:14;--lift:4;--fw:400;--lh:1.57143;--ls:0;--c:#3b3f46"
      },
      {
        "t": "16 课时 / 期",
        "s": "--x:624;--y:21;--fs:14;--lift:4;--fw:400;--lh:1.57143;--ls:0;--c:#3b3f46"
      },
      {
        "t": "￥2,480 / 期",
        "s": "--x:824;--y:22;--fs:14;--lift:5;--fw:700;--lh:1.57143;--ls:0;--c:#f57c1f"
      },
      {
        "t": "含赛事报名 1 次",
        "s": "--x:1064;--y:21;--fs:14;--lift:4;--fw:400;--lh:1.57143;--ls:0;--c:#3b3f46"
      }
    ],
    "hours": "16 课时/期",
    "price": "￥2,480"
  },
  {
    "key": "xiaodui",
    "name": "校队竞赛班",
    "cells": [
      {
        "t": "校队竞赛班",
        "s": "--x:24;--y:21;--fs:15;--lift:4;--fw:700;--lh:1.53333;--ls:0;--c:#2b2b2b"
      },
      {
        "t": "120 分钟",
        "s": "--x:244;--y:22;--fs:14;--lift:5;--fw:400;--lh:1.57143;--ls:0;--c:#3b3f46"
      },
      {
        "t": "每周 3 次",
        "s": "--x:434;--y:21;--fs:14;--lift:4;--fw:400;--lh:1.57143;--ls:0;--c:#3b3f46"
      },
      {
        "t": "24 课时 / 期",
        "s": "--x:624;--y:21;--fs:14;--lift:4;--fw:400;--lh:1.57143;--ls:0;--c:#3b3f46"
      },
      {
        "t": "￥3,980 / 期",
        "s": "--x:824;--y:22;--fs:14;--lift:5;--fw:700;--lh:1.57143;--ls:0;--c:#f57c1f"
      },
      {
        "t": "含队服与集训",
        "s": "--x:1064;--y:21;--fs:14;--lift:4;--fw:400;--lh:1.57143;--ls:0;--c:#3b3f46"
      }
    ],
    "hours": "24 课时/期",
    "price": "￥3,980"
  }
];

  function findRow(list, key) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].key === key) return list[i];
    }
    return null;
  }

  function mountApp() {
    if (!window.Vue) return;          /* Vue 没加载出来：保留初始 HTML */
    var app = Vue.createApp({
      data: function () {
        return {
          activeClass: "",            /* 默认空串 = 全部（与设计稿一致） */
          classes: CLASSES,
          rows: ROWS
        };
      },
      computed: {
        /* 04 表格的行：选中某班只留那一行 */
        visibleRows: function () {
          var key = this.activeClass;
          if (!key) return this.rows;
          return this.rows.filter(function (r) {
            return r.key === key;
          });
        },
        activeRow: function () {
          return this.activeClass ? findRow(this.rows, this.activeClass) : null;
        },
        /* 03 副标右侧的一句话 */
        pickText: function () {
          var r = this.activeRow;
          if (!r) return "";
          return "当前查看：" + r.name + " · " + r.hours + " · " + r.price;
        },
        /* 04 表尾提示 */
        onlyText: function () {
          var r = this.activeRow;
          return r ? "当前只显示 " + r.name : "";
        }
      },
      methods: {
        /* 整卡点击：radio 选中 → 设置；再点已选中的卡 → 取消（回到全部） */
        onCard: function (key, e) {
          if (this.activeClass === key) {
            if (e && e.preventDefault) e.preventDefault();
            this.activeClass = "";
          }
        },
        /* 点卡片时挡住 mousedown 的默认行为：否则 label 激活会让浏览器把卡里那个
           1×1 的 radio 滚进视口，表现为「点一下卡片整页跳一下」。
           键盘 Tab 进来的聚焦不受影响（该滚还是滚，那是正常行为）。 */
        onCardFocus: function (e) {
          /* 只有键盘把焦点送进来时才滚动：鼠标点卡片一律不滚（用户要求） */
          if (!lastWasKeyboard) return;
          var el = e && e.target;
          if (!el || !el.closest) return;
          var card = el.closest(".co-card");
          if (!card) return;
          var r = card.getBoundingClientRect();
          var head = CFG.sticky;
          if (r.top < head || r.bottom > window.innerHeight) {
            window.scrollTo(0, Math.max(0, window.pageYOffset + r.top - head - 10));
          }
        },
        clear: function () {
          this.activeClass = "";
        }
      }
    });
    app.mount("#coApp");
  }

  mountApp();
})();
