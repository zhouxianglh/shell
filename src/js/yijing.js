/* ============================================================
 * 易经八卦 · yijing.js
 * ------------------------------------------------------------
 * 依赖 window.YIJING_DATA（yijing-data.js，六十四卦经文与卦象）。
 *
 * 起卦规则：
 *   1. 点击卦盘瞬间取毫秒时间戳 ts = Date.now()；
 *   2. 余数 r = ts % 64；r 为 0 时取第 64 卦，否则取第 r 卦；
 *   3. 外圈六十四卦跑马灯随机运转 3000~9000 毫秒（easeOutCubic 减速），
 *      最后一格必然停在第 r 卦；
 *   4. 定格后在页面四角显示《周易》原文：左上卦辞、右上初/二爻、
 *      左下三/四爻、右下五/上爻（乾加用九、坤加用六）。不做白话解释。
 *
 * 结构：外圈 64 卦（跑马灯）、中圈先天八卦、内圈当前卦象；
 *       背景画布是缓慢上升的星尘，respect prefers-reduced-motion。
 * ============================================================ */
(function () {
  'use strict';

  var DATA = window.YIJING_DATA;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var CX = 500;
  var CY = 500;
  var N = DATA && DATA.length ? DATA.length : 64;
  var STEP = 360 / N;

  var disc = document.getElementById('yjDisc');
  var svg = document.getElementById('yjSvg');
  if (!DATA || DATA.length !== 64 || !disc || !svg) return;

  var hint = document.getElementById('yjHint');
  var meta = document.getElementById('yjMeta');
  var status = document.getElementById('yjStatus');
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- 先天八卦：自正上方起顺时针，lines 自下而上 ---------- */
  var TRIGRAMS = [
    { name: '乾', lines: [1, 1, 1] },
    { name: '巽', lines: [0, 1, 1] },
    { name: '坎', lines: [0, 1, 0] },
    { name: '艮', lines: [0, 0, 1] },
    { name: '坤', lines: [0, 0, 0] },
    { name: '震', lines: [1, 0, 0] },
    { name: '离', lines: [1, 0, 1] },
    { name: '兑', lines: [1, 1, 0] }
  ];

  /* ---------- 小工具 ---------- */
  function el(name, attrs, parent) {
    var node = document.createElementNS(SVGNS, name);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) node.setAttribute(k, attrs[k]);
      }
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  /* deg：0 = 正上方，顺时针为正 */
  function polar(r, deg) {
    var a = (deg - 90) * Math.PI / 180;
    return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
  }

  function sector(r1, r2, a0, a1) {
    var p1 = polar(r2, a0);
    var p2 = polar(r2, a1);
    var p3 = polar(r1, a1);
    var p4 = polar(r1, a0);
    return 'M' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) +
      'A' + r2 + ' ' + r2 + ' 0 0 1 ' + p2[0].toFixed(2) + ' ' + p2[1].toFixed(2) +
      'L' + p3[0].toFixed(2) + ' ' + p3[1].toFixed(2) +
      'A' + r1 + ' ' + r1 + ' 0 0 0 ' + p4[0].toFixed(2) + ' ' + p4[1].toFixed(2) + 'Z';
  }

  function fix(n) {
    return n.toFixed(2);
  }

  /* ---------- 底盘 ---------- */
  el('circle', { 'class': 'yj-plate', cx: CX, cy: CY, r: 492 }, svg);

  /* ---------- 外圈：六十四卦 ---------- */
  var gCells = el('g', { 'class': 'yj-cells' }, svg);
  var cells = [];
  for (var i = 0; i < N; i++) {
    var h = DATA[i];
    var a = i * STEP;
    var g = el('g', { 'class': 'yj-cell' }, gCells);
    el('path', {
      'class': 'yj-cell-bg',
      d: sector(396, 484, a - STEP / 2 + 0.45, a + STEP / 2 - 0.45)
    }, g);

    /* 卦名与序号沿半径排布；下半圈翻转 180°，保证正着读 */
    var flip = (a > 90 && a < 270) ? 180 : 0;
    var pn = polar(428, a);
    var tName = el('text', {
      'class': 'yj-cell-name',
      x: fix(pn[0]),
      y: fix(pn[1]),
      transform: 'rotate(' + (a + flip) + ' ' + fix(pn[0]) + ' ' + fix(pn[1]) + ')',
      'text-anchor': 'middle',
      'dominant-baseline': 'central'
    }, g);
    tName.textContent = h.name;

    var pq = polar(466, a);
    var tNum = el('text', {
      'class': 'yj-cell-num',
      x: fix(pq[0]),
      y: fix(pq[1]),
      transform: 'rotate(' + (a + flip) + ' ' + fix(pq[0]) + ' ' + fix(pq[1]) + ')',
      'text-anchor': 'middle',
      'dominant-baseline': 'central'
    }, g);
    tNum.textContent = String(h.n);

    cells.push(g);
  }

  /* ---------- 中圈：先天八卦 ---------- */
  var gTri = el('g', { 'class': 'yj-trigrams' }, svg);
  for (var k = 0; k < TRIGRAMS.length; k++) {
    var tg = TRIGRAMS[k];
    var gt = el('g', {
      'class': 'yj-tri',
      transform: 'rotate(' + (k * 45) + ' ' + CX + ' ' + CY + ')'
    }, gTri);
    el('path', { 'class': 'yj-tri-bg', d: sector(286, 388, -22.5 + 0.7, 22.5 - 0.7) }, gt);

    /* 三爻：自内向外 = 自下而上（初爻在内） */
    for (var j = 0; j < 3; j++) {
      var r = 330 + j * 22;
      var y = CY - r - 6.5;
      if (tg.lines[j] === 1) {
        el('rect', { 'class': 'yj-bar', x: CX - 55, y: fix(y), width: 110, height: 13, rx: 2 }, gt);
      } else {
        el('rect', { 'class': 'yj-bar', x: CX - 55, y: fix(y), width: 44, height: 13, rx: 2 }, gt);
        el('rect', { 'class': 'yj-bar', x: CX + 11, y: fix(y), width: 44, height: 13, rx: 2 }, gt);
      }
    }

    var tTri = el('text', {
      'class': 'yj-tri-name',
      x: CX,
      y: CY - 303,
      /* 抵消扇区的旋转，让卦名始终正着读 */
      transform: 'rotate(' + (-k * 45) + ' ' + CX + ' ' + (CY - 303) + ')',
      'text-anchor': 'middle',
      'dominant-baseline': 'central'
    }, gt);
    tTri.textContent = tg.name;
  }

  /* ---------- 内圈：当前卦象 ---------- */
  var gCenter = el('g', { 'class': 'yj-center' }, svg);
  el('circle', { 'class': 'yj-core', cx: CX, cy: CY, r: 278 }, gCenter);
  el('circle', { 'class': 'yj-orbit yj-orbit-a', cx: CX, cy: CY, r: 258 }, gCenter);
  el('circle', { 'class': 'yj-orbit yj-orbit-b', cx: CX, cy: CY, r: 244 }, gCenter);

  var figLabel = el('text', {
    'class': 'yj-fig-label',
    x: CX,
    y: 300,
    'text-anchor': 'middle',
    'dominant-baseline': 'central'
  }, gCenter);

  var gFig = el('g', { 'class': 'yj-figure is-empty' }, gCenter);
  var lineNodes = [];
  for (var b = 0; b < 6; b++) {
    var cy = 495 - b * 30; /* b = 0 为初爻，在最下 */
    var gl = el('g', { 'class': 'yj-line' }, gFig);
    var yang = el('rect', {
      'class': 'yj-bar yj-bar-yang',
      x: CX - 100, y: cy - 9, width: 200, height: 18, rx: 3
    }, gl);
    var yinL = el('rect', {
      'class': 'yj-bar yj-bar-yin',
      x: CX - 100, y: cy - 9, width: 86, height: 18, rx: 3
    }, gl);
    var yinR = el('rect', {
      'class': 'yj-bar yj-bar-yin',
      x: CX + 14, y: cy - 9, width: 86, height: 18, rx: 3
    }, gl);
    lineNodes.push({ g: gl, yang: yang, yin: [yinL, yinR] });
  }

  var figName = el('text', {
    'class': 'yj-fig-name',
    x: CX,
    y: 578,
    'text-anchor': 'middle',
    'dominant-baseline': 'central'
  }, gCenter);

  var figMeta = el('text', {
    'class': 'yj-fig-meta',
    x: CX,
    y: 632,
    'text-anchor': 'middle',
    'dominant-baseline': 'central'
  }, gCenter);

  function setIdle() {
    figLabel.textContent = '六十四卦';
    figName.textContent = '？';
    figMeta.textContent = '点击卦盘起卦';
    gFig.classList.add('is-empty');
  }

  /* ---------- 高亮与卦象渲染 ---------- */
  var current = -1;

  function renderFigure(idx) {
    var h = DATA[idx];
    gFig.classList.remove('is-empty');
    for (var n = 0; n < 6; n++) {
      var node = lineNodes[n];
      var isYang = h.lines.charAt(n) === '1';
      node.g.classList.toggle('is-yang', isYang);
      node.g.classList.toggle('is-yin', !isYang);
    }
    figLabel.textContent = '第 ' + h.n + ' 卦';
    figName.textContent = h.name;
    figMeta.textContent = h.lower + '下' + h.upper + '上';
  }

  function setHighlight(idx) {
    if (idx === current) return;
    if (current >= 0 && cells[current]) cells[current].classList.remove('is-on');
    current = idx;
    cells[idx].classList.add('is-on');
    renderFigure(idx);
  }

  /* ---------- 四角原文面板 ---------- */
  var panels = ['yjTL', 'yjTR', 'yjBL', 'yjBR'].map(function (id) {
    var root = document.getElementById(id);
    return {
      root: root,
      title: root.querySelector('.yj-c-title'),
      name: root.querySelector('.yj-c-name'),
      body: root.querySelector('.yj-c-body')
    };
  });

  var revealTimer = null;

  /* 逐字显现时每个字是 inline-block，浏览器不会对它们做中文避头尾处理，
     所以把标点并入相邻的字：行首不出现收尾标点，行尾不出现起始标点。 */
  var CLOSE_PUNCT = '。，、；：？！）》」』”’…—·';
  var OPEN_PUNCT = '（《「『“‘';

  function reveal(node, text, start) {
    var i = start;
    var pending = '';
    for (var c = 0; c < text.length; c++) {
      var ch = text.charAt(c);
      if (OPEN_PUNCT.indexOf(ch) >= 0) {
        pending += ch;
        continue;
      }
      if (CLOSE_PUNCT.indexOf(ch) >= 0 && node.lastChild) {
        node.lastChild.textContent += ch;
        continue;
      }
      var s = document.createElement('span');
      s.className = 'yj-ch';
      s.style.setProperty('--i', String(i++));
      s.textContent = pending + ch;
      pending = '';
      node.appendChild(s);
    }
    if (pending && node.lastChild) node.lastChild.textContent += pending;
    return i;
  }

  function setPanel(p, title, name, items, start) {
    var i = start;
    p.title.textContent = title;
    p.name.textContent = name;
    p.body.textContent = '';
    items.forEach(function (it) {
      var para = document.createElement('p');
      para.className = 'yj-yao';
      if (it.lab) {
        var lab = document.createElement('b');
        lab.className = 'yj-yao-lab';
        lab.textContent = it.lab;
        para.appendChild(lab);
      }
      var txt = document.createElement('span');
      txt.className = 'yj-yao-txt';
      i = reveal(txt, it.txt, i);
      para.appendChild(txt);
      p.body.appendChild(para);
    });
    return i;
  }

  function clearPanels() {
    if (revealTimer) {
      clearTimeout(revealTimer);
      revealTimer = null;
    }
    panels.forEach(function (p) { p.root.classList.remove('is-on'); });
  }

  function showPanels(h) {
    var yao = h.yao;
    var idx = 0;
    idx = setPanel(panels[0], '卦辞', h.name, [{ lab: '', txt: h.gua }], idx);
    idx = setPanel(panels[1], '初爻 · 二爻', h.name,
      [{ lab: yao[0].l, txt: yao[0].t }, { lab: yao[1].l, txt: yao[1].t }], idx);
    idx = setPanel(panels[2], '三爻 · 四爻', h.name,
      [{ lab: yao[2].l, txt: yao[2].t }, { lab: yao[3].l, txt: yao[3].t }], idx);
    var last = [
      { lab: yao[4].l, txt: yao[4].t },
      { lab: yao[5].l, txt: yao[5].t }
    ];
    var lastTitle = '五爻 · 上爻';
    if (yao.length > 6) {
      last.push({ lab: yao[6].l, txt: yao[6].t });
      lastTitle = '五爻 · 上爻 · ' + yao[6].l;
    }
    setPanel(panels[3], lastTitle, h.name, last, idx);

    panels.forEach(function (p, n) {
      setTimeout(function () { p.root.classList.add('is-on'); }, n * 180);
    });
  }

  /* ---------- 起卦 ---------- */
  var running = false;

  function cast() {
    if (running) return;
    running = true;

    var ts = Date.now();
    var rem = ts % 64;
    var targetNo = rem === 0 ? 64 : rem; /* 0 → 第 64 卦 */
    var targetIdx = targetNo - 1;
    var duration = 3000 + Math.random() * 6000; /* 3~9 秒 */
    var start = current < 0 ? 0 : current;

    /* 步数：先走到目标卦，再整圈叠加，保证最后一格正好落在目标上 */
    var base = ((targetIdx - start - 1) % N + N) % N + 1;
    var want = Math.round(duration / 45);
    var loops = Math.max(1, Math.round((want - base) / N));
    var steps = base + loops * N;

    clearPanels();
    for (var n = 0; n < N; n++) cells[n].classList.remove('is-final');
    disc.classList.remove('is-settled');
    disc.classList.add('is-running');
    if (hint) hint.textContent = '卦盘转动中…';
    if (meta) meta.textContent = '';
    if (current < 0) setHighlight(start);

    var now = function () {
      return (window.performance && performance.now) ? performance.now() : Date.now();
    };
    var raf = window.requestAnimationFrame
      ? window.requestAnimationFrame.bind(window)
      : function (fn) { return setTimeout(fn, 16); };
    var t0 = now();

    function frame() {
      var x = (now() - t0) / duration;
      if (x < 0) x = 0;
      if (x > 1) x = 1;
      var p = 1 - Math.pow(1 - x, 3); /* easeOutCubic */
      var idx = Math.floor(start + steps * p) % N;
      setHighlight(idx);
      if (x < 1) {
        raf(frame);
        return;
      }
      settle();
    }

    function settle() {
      setHighlight(targetIdx);
      cells[targetIdx].classList.add('is-final');
      disc.classList.remove('is-running');
      disc.classList.add('is-settled');
      running = false;
      var secs = (duration / 1000).toFixed(1);
      if (hint) hint.textContent = '再点一次，重新起卦';
      if (meta) {
        meta.textContent = '时间戳 ' + ts + ' mod 64 = ' + rem + ' → 第 ' + targetNo +
          ' 卦 · 运转 ' + secs + ' 秒';
      }
      if (status) {
        status.textContent = '第 ' + targetNo + ' 卦 ' + DATA[targetIdx].name + '。' +
          DATA[targetIdx].gua;
      }
      revealTimer = setTimeout(function () { showPanels(DATA[targetIdx]); }, 260);
    }

    raf(frame);
  }

  disc.addEventListener('click', cast);

  setIdle();

  /* ---------- 背景星尘 ---------- */
  (function initSky() {
    var cv = document.getElementById('yjSky');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var dots = [];
    var w = 1;
    var h = 1;
    var dpr = 1;
    var timer = null;

    function resize() {
      var rect = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      paint();
    }

    function seed() {
      dots = [];
      var count = Math.round(Math.min(120, Math.max(40, (w * h) / 9000)));
      for (var n = 0; n < count; n++) {
        dots.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.6 + Math.random() * 1.5,
          vx: (Math.random() - 0.5) * 0.14,
          vy: -0.05 - Math.random() * 0.2,
          a: 0.16 + Math.random() * 0.46,
          p: Math.random() * Math.PI * 2,
          s: 0.006 + Math.random() * 0.016
        });
      }
    }

    function paint() {
      ctx.clearRect(0, 0, w, h);
      for (var n = 0; n < dots.length; n++) {
        var d = dots[n];
        if (!reduce) {
          d.x += d.vx;
          d.y += d.vy;
          d.p += d.s;
          if (d.y < -4) { d.y = h + 4; d.x = Math.random() * w; }
          if (d.x < -4) d.x = w + 4;
          if (d.x > w + 4) d.x = -4;
        }
        var alpha = d.a * (0.55 + 0.45 * Math.sin(d.p));
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(210,153,34,' + alpha.toFixed(3) + ')';
        ctx.fill();
      }
    }

    function loop() {
      paint();
      timer = window.requestAnimationFrame(loop);
    }

    function start() {
      if (reduce || timer) return;
      timer = window.requestAnimationFrame(loop);
    }

    function stop() {
      if (!timer) return;
      window.cancelAnimationFrame(timer);
      timer = null;
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
    start();
  })();
})();
