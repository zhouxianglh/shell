/* ============================================================
 * 易经八卦 · yijing.js
 * ------------------------------------------------------------
 * 依赖 window.YIJING_DATA（yijing-data.js，六十四卦经文与卦象）。
 *
 * 起卦规则：
 *   1. 点击卦盘瞬间取毫秒时间戳 ts = Date.now()；
 *   2. 余数 r = ts % 64；r 为 0 时取第 64 卦，否则取第 r 卦；
 *   3. 外圈六十四卦随机跑马灯：每一步随机跳到另一卦（不按顺序走），
 *      随机运转 3000~9000 毫秒并逐渐减速，最后一步必然落在目标卦；
 *      同一段时间里中心太极快速自转，先加速后减速，落回起始朝向；
 *      运转期间整个原文框（文字与边框）隐藏，定格后才显现；
 *   4. 定格后在卦盘正上方显示原文：首行是「第 X 卦 名 卦象：上卦上、下卦下」，
 *      下面分两栏 —— 左栏「易经」（卦辞 + 六爻，乾附用九、坤附用六），
 *      右栏「易传」（彖传 + 象传的大象与小象，乾、坤另附文言传）。
 *      页面不写任何计算过程与结果，只显示经文与传文。
 *
 * 结构：外圈 64 卦（跑马灯，卦名从内到外排布，不写卦号）、
 *       中圈先天八卦、中心太极；背景画布是纯黑夜空里的星辰。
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
  var status = document.getElementById('yjStatus');
  var textRoot = document.getElementById('yjText');
  var firstLine = document.getElementById('yjFirst');
  var cols = textRoot ? textRoot.querySelector('.yj-t-cols') : null;
  var jingBody = document.getElementById('yjJing');
  var zhuanBody = document.getElementById('yjZhuan');
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var HINT_IDLE = '点击卦盘起卦';
  var HINT_RUN = '卦盘转动中…';
  var HINT_DONE = '初筮告，再三渎，渎则不告';

  var raf = window.requestAnimationFrame
    ? window.requestAnimationFrame.bind(window)
    : function (fn) { return setTimeout(fn, 16); };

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

  /* ---------- 八卦所取的自然象（用于首行「雷地豫」这类卦象名） ---------- */
  var XIANG = {
    '乾': '天', '坤': '地', '震': '雷', '巽': '风',
    '坎': '水', '离': '火', '艮': '山', '兑': '泽'
  };

  /* ---------- 卦序转中文数字：16 → 十六，64 → 六十四 ---------- */
  var CN_DIGIT = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

  function cnNumber(n) {
    if (n <= 10) return n === 10 ? '十' : CN_DIGIT[n];
    if (n < 20) return '十' + CN_DIGIT[n - 10];
    var tens = Math.floor(n / 10);
    var ones = n % 10;
    return CN_DIGIT[tens] + '十' + (ones ? CN_DIGIT[ones] : '');
  }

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

  function setHint(text, state) {
    if (!hint) return;
    hint.textContent = text;
    hint.className = 'yj-hint' + (state ? ' is-' + state : '');
  }

  /* ---------- 底盘 ---------- */
  el('circle', { 'class': 'yj-plate', cx: CX, cy: CY, r: 492 }, svg);

  /* ---------- 外圈：六十四卦（只写卦名，不写卦号） ---------- */
  var gCells = el('g', { 'class': 'yj-cells' }, svg);
  var cells = [];

  /* 卦名沿半径排布；下半圈翻转 180°，保证字正着读 */
  function placeName(parent, text, r, deg) {
    var flip = (deg > 90 && deg < 270) ? 180 : 0;
    var p = polar(r, deg);
    var t = el('text', {
      'class': 'yj-cell-name',
      x: fix(p[0]),
      y: fix(p[1]),
      transform: 'rotate(' + (deg + flip) + ' ' + fix(p[0]) + ' ' + fix(p[1]) + ')',
      'text-anchor': 'middle',
      'dominant-baseline': 'central'
    }, parent);
    t.textContent = text;
  }

  for (var i = 0; i < N; i++) {
    var h = DATA[i];
    var a = i * STEP;
    var g = el('g', { 'class': 'yj-cell' }, gCells);
    el('path', {
      'class': 'yj-cell-bg',
      d: sector(396, 484, a - STEP / 2 + 0.45, a + STEP / 2 - 0.45)
    }, g);

    /* 两个字从内到外排（不并排），一个字居中 */
    if (h.name.length > 1) {
      placeName(g, h.name.charAt(0), 416, a);
      placeName(g, h.name.charAt(1), 460, a);
    } else {
      placeName(g, h.name, 438, a);
    }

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

  /* ---------- 中心：太极 ---------- */
  var gCenter = el('g', { 'class': 'yj-center' }, svg);
  el('circle', { 'class': 'yj-core', cx: CX, cy: CY, r: 278 }, gCenter);
  el('circle', { 'class': 'yj-orbit yj-orbit-a', cx: CX, cy: CY, r: 258 }, gCenter);
  el('circle', { 'class': 'yj-orbit yj-orbit-b', cx: CX, cy: CY, r: 244 }, gCenter);

  var R = 170;
  var gTaiji = el('g', { 'class': 'yj-taiji' }, gCenter);
  /* 阳鱼：整圆 + 上半小圆；阴鱼：左半圆 + 下半小圆；再点两只鱼眼 */
  el('circle', { 'class': 'yj-taiji-yang', cx: CX, cy: CY, r: R }, gTaiji);
  el('path', {
    'class': 'yj-taiji-yin',
    d: 'M' + CX + ' ' + (CY - R) + 'A' + R + ' ' + R + ' 0 0 0 ' + CX + ' ' + (CY + R) + 'Z'
  }, gTaiji);
  el('circle', { 'class': 'yj-taiji-yang', cx: CX, cy: CY - R / 2, r: R / 2 }, gTaiji);
  el('circle', { 'class': 'yj-taiji-yin', cx: CX, cy: CY + R / 2, r: R / 2 }, gTaiji);
  el('circle', { 'class': 'yj-taiji-yin', cx: CX, cy: CY - R / 2, r: R / 8 }, gTaiji);
  el('circle', { 'class': 'yj-taiji-yang', cx: CX, cy: CY + R / 2, r: R / 8 }, gTaiji);
  el('circle', { 'class': 'yj-taiji-ring', cx: CX, cy: CY, r: R }, gTaiji);

  /* 太极自转：平时慢转；起卦期间由 cast() 驱动，先加速后减速 */
  var taijiAngle = 0;
  var taijiBusy = false;
  var taijiLast = 0;
  var IDLE_SPEED = 360 / 42000; /* 平时 42 秒一圈 */

  function applyTaiji() {
    gTaiji.setAttribute('transform', 'rotate(' + taijiAngle.toFixed(2) + ' ' + CX + ' ' + CY + ')');
  }

  function idleTaiji(now) {
    if (taijiBusy || reduce) {
      taijiLast = 0;
    } else {
      if (taijiLast) {
        taijiAngle = (taijiAngle + (now - taijiLast) * IDLE_SPEED) % 360;
        applyTaiji();
      }
      taijiLast = now;
    }
    raf(idleTaiji);
  }
  if (!reduce) raf(idleTaiji);

  /* ---------- 高亮 ---------- */
  var current = -1;

  function setHighlight(idx) {
    if (idx === current) return;
    if (current >= 0 && cells[current]) cells[current].classList.remove('is-on');
    current = idx;
    cells[idx].classList.add('is-on');
  }

  /* ---------- 卦盘正上方：《周易》原文 ---------- */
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

  function appendLine(parent, label, text, index) {
    var para = document.createElement('p');
    para.className = 'yj-yao' + (label ? '' : ' is-cont');
    if (label) {
      var lab = document.createElement('b');
      lab.className = 'yj-yao-lab';
      lab.textContent = label;
      para.appendChild(lab);
    }
    var txt = document.createElement('span');
    txt.className = 'yj-yao-txt';
    var next = reveal(txt, text, index);
    para.appendChild(txt);
    parent.appendChild(para);
    return next;
  }

  function clearText() {
    if (revealTimer) {
      clearTimeout(revealTimer);
      revealTimer = null;
    }
    /* 去掉 is-on 后整个原文框（文字与边框）隐藏，占位不变，卦盘不会跳动 */
    textRoot.classList.remove('is-on');
    if (firstLine) firstLine.textContent = '';
    jingBody.textContent = '';
    zhuanBody.textContent = '';
  }

  /* 首行：第十六卦 豫 卦象：震上坤下，雷地豫 */
  function setFirstLine(h) {
    if (!firstLine) return;
    firstLine.textContent = '';

    var no = document.createElement('span');
    no.className = 'yj-t-no';
    no.textContent = '第' + cnNumber(h.n) + '卦';

    var name = document.createElement('span');
    name.className = 'yj-t-gname';
    name.textContent = h.name;

    var lab = document.createElement('b');
    lab.className = 'yj-t-xiang';
    lab.textContent = '卦象';

    var gua = document.createElement('span');
    gua.className = 'yj-t-gua';
    gua.textContent = h.upper + '上' + h.lower + '下，' +
      (XIANG[h.upper] || '') + (XIANG[h.lower] || '') + h.name;

    firstLine.appendChild(no);
    firstLine.appendChild(document.createTextNode(' '));
    firstLine.appendChild(name);
    firstLine.appendChild(document.createTextNode(' '));
    firstLine.appendChild(lab);
    firstLine.appendChild(document.createTextNode('：'));
    firstLine.appendChild(gua);
  }

  /* 左栏易经（卦辞 + 六爻），右栏易传（彖传 + 大象 + 小象，乾坤另附文言） */
  function showText(h) {
    var z = h.zhuan || {};
    var lines = [{ col: jingBody, lab: '卦辞', txt: h.gua }];
    for (var n = 0; n < h.yao.length; n++) {
      lines.push({ col: jingBody, lab: h.yao[n].l, txt: h.yao[n].t });
    }
    if (z.tuan) lines.push({ col: zhuanBody, lab: '彖传', txt: z.tuan });
    if (z.daXiang) lines.push({ col: zhuanBody, lab: '大象', txt: z.daXiang });
    if (z.xiaoXiang) lines.push({ col: zhuanBody, lab: '小象', txt: z.xiaoXiang });
    /* 文言传只有乾、坤两卦有：首段带「文言」标签，其余各段续排 */
    if (z.wenyan && z.wenyan.length) {
      for (var w = 0; w < z.wenyan.length; w++) {
        lines.push({ col: zhuanBody, lab: w === 0 ? '文言' : '', txt: z.wenyan[w] });
      }
    }

    /* 逐字显现总时长固定在 2.6 秒左右：字数多了就调快每字间隔 */
    var total = 0;
    for (var m = 0; m < lines.length; m++) total += lines[m].txt.length;
    var step = Math.max(2, Math.min(16, 2600 / Math.max(1, total)));
    textRoot.style.setProperty('--yj-ink-step', step.toFixed(2) + 'ms');

    setFirstLine(h);
    jingBody.textContent = '';
    zhuanBody.textContent = '';
    var idx = 0;
    for (var q = 0; q < lines.length; q++) {
      idx = appendLine(lines[q].col, lines[q].lab, lines[q].txt, idx);
    }
    if (cols) cols.scrollTop = 0;
    textRoot.classList.add('is-on');
  }

  /* ---------- 起卦 ---------- */
  var running = false;

  /* 随机跑马灯序列：每一步随机跳到另一卦，最后一步是目标卦；
     收尾前几步不再提前亮出目标卦，定格才显得干脆。 */
  function buildSequence(start, targetIdx, steps) {
    var seq = [];
    var prev = start;
    for (var s = 0; s < steps - 1; s++) {
      var pick = prev;
      var guard = 0;
      while (guard < 60) {
        pick = Math.floor(Math.random() * N);
        guard++;
        if (pick === prev) continue;
        if (pick === targetIdx && s >= steps - 8) continue;
        break;
      }
      seq.push(pick);
      prev = pick;
    }
    seq.push(targetIdx);
    return seq;
  }

  function cast() {
    if (running) return;
    running = true;

    var ts = Date.now();
    var rem = ts % 64;
    var targetNo = rem === 0 ? 64 : rem; /* 0 → 第 64 卦 */
    var targetIdx = targetNo - 1;
    var duration = 3000 + Math.random() * 6000; /* 3~9 秒 */
    var start = current < 0 ? 0 : current;
    var steps = Math.max(20, Math.round(duration / 70));
    var seq = buildSequence(start, targetIdx, steps);

    /* 太极：整圈数，落回起始朝向；先加速后减速（easeInOutCubic） */
    var spinFrom = taijiAngle;
    var spinTo = spinFrom + Math.max(3, Math.round(duration / 800)) * 360;

    clearText();
    for (var n = 0; n < N; n++) cells[n].classList.remove('is-final');
    disc.classList.remove('is-settled');
    disc.classList.add('is-running');
    taijiBusy = true;
    setHint(HINT_RUN, 'run');

    var now = function () {
      return (window.performance && performance.now) ? performance.now() : Date.now();
    };
    var t0 = now();

    function frame() {
      var x = (now() - t0) / duration;
      if (x < 0) x = 0;
      if (x > 1) x = 1;
      var p = 1 - Math.pow(1 - x, 3); /* easeOutCubic：越转越慢 */
      var step = Math.floor(steps * p);
      if (step > steps - 1) step = steps - 1;
      setHighlight(seq[step]);

      var e = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
      taijiAngle = spinFrom + (spinTo - spinFrom) * e;
      applyTaiji();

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
      taijiAngle = spinTo % 360;
      applyTaiji();
      taijiBusy = false;
      running = false;
      setHint(HINT_DONE, 'done');
      if (status) status.textContent = DATA[targetIdx].name + '。' + DATA[targetIdx].gua;
      revealTimer = setTimeout(function () { showText(DATA[targetIdx]); }, 260);
    }

    raf(frame);
  }

  disc.addEventListener('click', cast);

  setHint(HINT_IDLE, 'idle');

  /* ---------- 背景星辰 ---------- */
  (function initSky() {
    var cv = document.getElementById('yjSky');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var stars = [];
    var w = 1;
    var h = 1;
    var dpr = 1;
    var timer = null;
    var meteor = null;
    var nextMeteor = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, window.innerWidth);
      h = Math.max(1, window.innerHeight);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      paint(0);
    }

    function seed() {
      stars = [];
      var count = Math.round(Math.min(380, Math.max(140, (w * h) / 5200)));
      for (var n = 0; n < count; n++) {
        var x = Math.random();
        var y = Math.random();
        if (Math.random() < 0.38) {
          /* 银河：沿左上到右下的一条带子上加密 */
          var t = Math.random();
          var off = (Math.random() + Math.random() + Math.random() - 1.5) * 0.24;
          x = 0.1 + t * 0.8 + off * 0.5;
          y = -0.06 + t * 1.12 + off * 0.36;
        }
        var roll = Math.random();
        stars.push({
          x: x,
          y: y,
          r: 0.35 + Math.pow(Math.random(), 2.2) * 1.5,
          a: 0.25 + Math.random() * 0.65,
          sp: 0.004 + Math.random() * 0.02,
          ph: Math.random() * Math.PI * 2,
          tint: roll < 0.16 ? 1 : (roll < 0.36 ? 2 : 0)
        });
      }
    }

    function tint(tintId, alpha) {
      var rgb = tintId === 1 ? '255,214,153' : (tintId === 2 ? '190,214,255' : '255,255,255');
      return 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
    }

    function drawMeteor(now) {
      if (!meteor) {
        if (!nextMeteor) nextMeteor = now + 2600 + Math.random() * 5000;
        if (now < nextMeteor) return;
        var angle = (26 + Math.random() * 24) * Math.PI / 180;
        meteor = {
          x: Math.random() * w * 0.85,
          y: Math.random() * h * 0.32,
          dx: Math.cos(angle),
          dy: Math.sin(angle),
          len: 90 + Math.random() * 140,
          speed: 0.5 + Math.random() * 0.35,
          born: now,
          life: 700 + Math.random() * 500
        };
      }
      var m = meteor;
      var age = now - m.born;
      if (age >= m.life) {
        meteor = null;
        nextMeteor = now + 4000 + Math.random() * 8000;
        return;
      }
      var fade = 1 - age / m.life;
      var headX = m.x + m.dx * m.speed * age;
      var headY = m.y + m.dy * m.speed * age;
      var tailX = headX - m.dx * m.len;
      var tailY = headY - m.dy * m.len;
      var grad = ctx.createLinearGradient(tailX, tailY, headX, headY);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(1, 'rgba(255,240,210,' + (0.85 * fade).toFixed(3) + ')');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(headX, headY);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(headX, headY, 1.7, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,246,225,' + (0.9 * fade).toFixed(3) + ')';
      ctx.fill();
    }

    function paint(now) {
      ctx.clearRect(0, 0, w, h);
      for (var n = 0; n < stars.length; n++) {
        var s = stars[n];
        if (!reduce) s.ph += s.sp;
        var alpha = s.a * (0.62 + 0.38 * Math.sin(s.ph));
        var x = s.x * w;
        var y = s.y * h;
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = tint(s.tint, alpha);
        ctx.fill();
        if (s.r > 1.25) {
          /* 亮星外加一圈柔光 */
          ctx.beginPath();
          ctx.arc(x, y, s.r * 3.2, 0, Math.PI * 2);
          ctx.fillStyle = tint(s.tint, alpha * 0.12);
          ctx.fill();
        }
      }
      if (!reduce) drawMeteor(now);
    }

    function loop(now) {
      paint(now);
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
