/* ============================================================
 * 俄罗斯方块 · tetris.js
 * ------------------------------------------------------------
 * 10 × 20 棋盘，7-bag 随机，简化墙踢旋转，
 * 键盘与触屏双输入，最高分存 localStorage。
 *
 * 配色全部取自 style.css 的 :root 变量，不要在脚本里写死色值。
 * 无外部依赖，file:// 双击打开即可运行。
 * ============================================================ */
(function () {
  'use strict';

  var COLS = 10;
  var ROWS = 20;
  var LOCK_DELAY = 420;      /* 落地后仍可调整的时间，毫秒 */
  var BEST_KEY = 'shell.tetris.best';

  var canvas = document.getElementById('board');
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');
  var nextCanvas = document.getElementById('next');
  var nextCtx = (nextCanvas && nextCanvas.getContext) ? nextCanvas.getContext('2d') : null;

  var elScore = document.getElementById('score');
  var elBest = document.getElementById('best');
  var elLevel = document.getElementById('level');
  var elLines = document.getElementById('lines');
  var overlay = document.getElementById('overlay');
  var ovTitle = document.getElementById('ovTitle');
  var ovNote = document.getElementById('ovNote');
  var ovBtn = document.getElementById('ovBtn');

  /* ---- 取 :root 变量 ---- */
  function cssVar(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name);
    v = (v || '').trim();
    return v || fallback;
  }

  var T = {
    bg: cssVar('--bg-elev-2', '#1c2128'),
    grid: cssVar('--border', '#30363d'),
    white: cssVar('--text-invert', '#ffffff'),
    shade: cssVar('--bg', '#0d1117')
  };

  var SHAPES = {
    I: { m: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], color: cssVar('--blue', '#58a6ff') },
    J: { m: [[1, 0, 0], [1, 1, 1], [0, 0, 0]], color: cssVar('--blue-dim', '#1f6feb') },
    L: { m: [[0, 0, 1], [1, 1, 1], [0, 0, 0]], color: cssVar('--accent-orange', '#ffa657') },
    O: { m: [[1, 1], [1, 1]], color: cssVar('--yellow', '#d29922') },
    S: { m: [[0, 1, 1], [1, 1, 0], [0, 0, 0]], color: cssVar('--green', '#3fb950') },
    T: { m: [[0, 1, 0], [1, 1, 1], [0, 0, 0]], color: cssVar('--purple', '#bc8cff') },
    Z: { m: [[1, 1, 0], [0, 1, 1], [0, 0, 0]], color: cssVar('--red', '#f85149') }
  };

  var TYPES = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];
  var SCORE_TABLE = [0, 100, 300, 500, 800];

  var board = emptyBoard();
  var piece = null;
  var nextType = null;
  var bag = [];
  var score = 0;
  var lines = 0;
  var level = 1;
  var bestScore = loadBest();
  var dropInterval = 820;
  var state = 'idle';        /* idle | playing | paused | over */
  var dropCounter = 0;
  var lockTimer = 0;
  var lastTime = 0;
  var blockSize = 30;
  var nextSize = 120;
  var lastBoardW = 0;
  var lastNextW = 0;

  /* ============================================================
     棋盘与方块数据
     ============================================================ */
  function emptyBoard() {
    var b = [];
    for (var r = 0; r < ROWS; r++) {
      var row = [];
      for (var c = 0; c < COLS; c++) row.push(null);
      b.push(row);
    }
    return b;
  }

  function cloneMatrix(m) {
    var out = [];
    for (var r = 0; r < m.length; r++) out.push(m[r].slice());
    return out;
  }

  function rotateMatrix(m, dir) {
    var n = m.length;
    var out = [];
    for (var r = 0; r < n; r++) {
      out[r] = [];
      for (var c = 0; c < n; c++) {
        out[r][c] = dir > 0 ? m[n - 1 - c][r] : m[c][n - 1 - r];
      }
    }
    return out;
  }

  function takeFromBag() {
    if (!bag.length) {
      bag = TYPES.slice();
      for (var i = bag.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = bag[i];
        bag[i] = bag[j];
        bag[j] = t;
      }
    }
    return bag.pop();
  }

  function collide(b, p, dx, dy) {
    var m = p.m;
    for (var r = 0; r < m.length; r++) {
      for (var c = 0; c < m[r].length; c++) {
        if (!m[r][c]) continue;
        var x = p.x + c + dx;
        var y = p.y + r + dy;
        if (x < 0 || x >= COLS || y >= ROWS) return true;
        if (y >= 0 && b[y][x]) return true;
      }
    }
    return false;
  }

  /* ============================================================
     游戏流程
     ============================================================ */
  function spawnPiece() {
    var type = nextType || takeFromBag();
    nextType = takeFromBag();
    var m = cloneMatrix(SHAPES[type].m);
    var p = {
      type: type,
      m: m,
      color: SHAPES[type].color,
      x: Math.floor((COLS - m[0].length) / 2),
      y: 0
    };

    if (collide(board, p, 0, 0)) {
      piece = null;
      gameOver();
      return;
    }

    piece = p;
    drawNext();
  }

  function startGame() {
    board = emptyBoard();
    score = 0;
    lines = 0;
    level = 1;
    dropInterval = 820;
    bag = [];
    nextType = null;
    piece = null;
    dropCounter = 0;
    lockTimer = 0;
    state = 'playing';
    lastTime = 0;
    hideOverlay();
    updateHud();
    spawnPiece();
    draw();
  }

  function gameOver() {
    state = 'over';
    if (score > bestScore) {
      bestScore = score;
      saveBest(bestScore);
    }
    updateHud();
    showOverlay('游戏结束', '本局得分 ' + score + ' · 消掉 ' + lines + ' 行', '再来一局');
    draw();
  }

  function togglePause() {
    if (state === 'playing') {
      state = 'paused';
      showOverlay('已暂停', '按 P 或点击按钮继续', '继续');
    } else if (state === 'paused') {
      state = 'playing';
      lastTime = 0;
      hideOverlay();
      draw();
    }
  }

  function lockPiece() {
    if (!piece) return;
    var m = piece.m;
    for (var r = 0; r < m.length; r++) {
      for (var c = 0; c < m[r].length; c++) {
        if (!m[r][c]) continue;
        var y = piece.y + r;
        var x = piece.x + c;
        if (y >= 0 && y < ROWS && x >= 0 && x < COLS) board[y][x] = piece.color;
      }
    }

    var cleared = clearLines();
    if (cleared) {
      score += SCORE_TABLE[cleared] * level;
      lines += cleared;
      var nextLevel = Math.floor(lines / 10) + 1;
      if (nextLevel > level) {
        level = nextLevel;
        dropInterval = Math.max(90, 820 - (level - 1) * 78);
      }
    }

    piece = null;
    dropCounter = 0;
    lockTimer = 0;
    updateHud();
    spawnPiece();
  }

  function clearLines() {
    var cleared = 0;
    for (var r = ROWS - 1; r >= 0; r--) {
      var full = true;
      for (var c = 0; c < COLS; c++) {
        if (!board[r][c]) { full = false; break; }
      }
      if (full) {
        board.splice(r, 1);
        board.unshift(newRow());
        cleared++;
        r++;
      }
    }
    return cleared;
  }

  function newRow() {
    var row = [];
    for (var c = 0; c < COLS; c++) row.push(null);
    return row;
  }

  /* ============================================================
     操作
     ============================================================ */
  function move(dx) {
    if (state !== 'playing' || !piece) return;
    if (!collide(board, piece, dx, 0)) {
      piece.x += dx;
      lockTimer = 0;
      draw();
    }
  }

  function softDrop() {
    if (state !== 'playing' || !piece) return;
    if (!collide(board, piece, 0, 1)) {
      piece.y += 1;
      score += 1;
      dropCounter = 0;
      lockTimer = 0;
      updateHud();
      draw();
    }
  }

  function rotate(dir) {
    if (state !== 'playing' || !piece) return;
    var m = rotateMatrix(piece.m, dir);
    var kicks = [0, -1, 1, -2, 2];
    for (var i = 0; i < kicks.length; i++) {
      var np = {
        type: piece.type,
        m: m,
        color: piece.color,
        x: piece.x + kicks[i],
        y: piece.y
      };
      if (!collide(board, np, 0, 0)) {
        piece = np;
        lockTimer = 0;
        draw();
        return;
      }
    }
  }

  function hardDrop() {
    if (state !== 'playing' || !piece) return;
    var dist = 0;
    while (!collide(board, piece, 0, 1)) {
      piece.y += 1;
      dist++;
    }
    if (dist) {
      score += dist * 2;
      updateHud();
    }
    lockPiece();
    draw();
  }

  /* ============================================================
     渲染
     ============================================================ */
  function roundRectPath(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.arcTo(x + w, y, x + w, y + r, r);
    g.lineTo(x + w, y + h - r);
    g.arcTo(x + w, y + h, x + w - r, y + h, r);
    g.lineTo(x + r, y + h);
    g.arcTo(x, y + h, x, y + h - r, r);
    g.lineTo(x, y + r);
    g.arcTo(x, y, x + r, y, r);
    g.closePath();
  }

  function paintBlock(g, x, y, size, color, alpha) {
    var a = (alpha == null) ? 1 : alpha;
    var radius = Math.max(2, size * 0.16);

    g.save();
    g.globalAlpha = a;

    g.fillStyle = color;
    roundRectPath(g, x, y, size, size, radius);
    g.fill();

    g.globalAlpha = a * 0.18;
    g.fillStyle = T.white;
    roundRectPath(g, x + size * 0.12, y + size * 0.1, size * 0.76, size * 0.24, size * 0.1);
    g.fill();

    g.globalAlpha = a;
    g.strokeStyle = T.shade;
    g.lineWidth = Math.max(1, size * 0.045);
    roundRectPath(g, x, y, size, size, radius);
    g.stroke();

    g.restore();
  }

  function drawGhost(p) {
    var m = p.m;
    var pad = blockSize * 0.12;
    ctx.save();
    ctx.globalAlpha = 0.32;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(1, blockSize * 0.08);
    for (var r = 0; r < m.length; r++) {
      for (var c = 0; c < m[r].length; c++) {
        if (!m[r][c]) continue;
        var x = (p.x + c) * blockSize;
        var y = (p.y + r) * blockSize;
        roundRectPath(ctx, x + pad, y + pad, blockSize - pad * 2, blockSize - pad * 2, Math.max(2, blockSize * 0.14));
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function draw() {
    var w = COLS * blockSize;
    var h = ROWS * blockSize;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = T.bg;
    ctx.fillRect(0, 0, w, h);

    /* 网格 */
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = T.grid;
    ctx.lineWidth = 1;
    for (var c = 1; c < COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(c * blockSize, 0);
      ctx.lineTo(c * blockSize, h);
      ctx.stroke();
    }
    for (var r = 1; r < ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * blockSize);
      ctx.lineTo(w, r * blockSize);
      ctx.stroke();
    }
    ctx.restore();

    /* 已固定的方块 */
    for (r = 0; r < ROWS; r++) {
      for (c = 0; c < COLS; c++) {
        if (board[r][c]) paintBlock(ctx, c * blockSize, r * blockSize, blockSize, board[r][c], 1);
      }
    }

    /* 幽灵落点 + 当前方块 */
    if (piece) {
      var ghost = { type: piece.type, m: piece.m, color: piece.color, x: piece.x, y: piece.y };
      while (!collide(board, ghost, 0, 1)) ghost.y += 1;
      if (ghost.y !== piece.y) drawGhost(ghost);

      var m = piece.m;
      for (r = 0; r < m.length; r++) {
        for (c = 0; c < m[r].length; c++) {
          if (!m[r][c]) continue;
          paintBlock(ctx, (piece.x + c) * blockSize, (piece.y + r) * blockSize, blockSize, piece.color, 1);
        }
      }
    }
  }

  function drawNext() {
    if (!nextCtx) return;
    var w = nextSize;
    var h = nextSize;
    nextCtx.clearRect(0, 0, w, h);
    if (!nextType) return;

    var m = SHAPES[nextType].m;
    var minR = 99, maxR = -1, minC = 99, maxC = -1;
    for (var r = 0; r < m.length; r++) {
      for (var c = 0; c < m[r].length; c++) {
        if (!m[r][c]) continue;
        if (r < minR) minR = r;
        if (r > maxR) maxR = r;
        if (c < minC) minC = c;
        if (c > maxC) maxC = c;
      }
    }
    if (maxR < 0) return;

    var rows = maxR - minR + 1;
    var cols = maxC - minC + 1;
    var size = Math.min(w, h) / 4 * 0.86;
    var offsetX = (w - cols * size) / 2 - minC * size;
    var offsetY = (h - rows * size) / 2 - minR * size;

    for (r = minR; r <= maxR; r++) {
      for (c = minC; c <= maxC; c++) {
        if (!m[r][c]) continue;
        paintBlock(nextCtx, offsetX + c * size, offsetY + r * size, size, SHAPES[nextType].color, 1);
      }
    }
  }

  /* ============================================================
     画布尺寸适配
     ============================================================ */
  function fitBoard() {
    var cssW = canvas.clientWidth || 300;
    var dpr = window.devicePixelRatio || 1;
    if (cssW === lastBoardW && canvas.width === Math.round(cssW * dpr)) return;

    lastBoardW = cssW;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssW * 2 * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    blockSize = cssW / COLS;
    draw();
  }

  function fitNext() {
    if (!nextCanvas || !nextCtx) return;
    var cssW = nextCanvas.clientWidth || 120;
    var dpr = window.devicePixelRatio || 1;
    if (cssW === lastNextW && nextCanvas.width === Math.round(cssW * dpr)) return;

    lastNextW = cssW;
    nextCanvas.width = Math.round(cssW * dpr);
    nextCanvas.height = Math.round(cssW * dpr);
    nextCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    nextSize = cssW;
    drawNext();
  }

  /* ============================================================
     HUD 与本地存档
     ============================================================ */
  function updateHud() {
    if (elScore) elScore.textContent = score;
    if (elLevel) elLevel.textContent = level;
    if (elLines) elLines.textContent = lines;
    if (elBest) elBest.textContent = Math.max(bestScore, score);
  }

  function loadBest() {
    try {
      var v = parseInt(localStorage.getItem(BEST_KEY), 10);
      return isNaN(v) ? 0 : v;
    } catch (err) {
      return 0;
    }
  }

  function saveBest(v) {
    try {
      localStorage.setItem(BEST_KEY, String(v));
    } catch (err) {
      /* 无痕模式 / 禁用存储时忽略 */
    }
  }

  function showOverlay(title, note, btn) {
    if (!overlay) return;
    ovTitle.textContent = title;
    ovNote.textContent = note;
    ovBtn.textContent = btn;
    overlay.classList.add('is-show');
  }

  function hideOverlay() {
    if (!overlay) return;
    overlay.classList.remove('is-show');
  }

  /* ============================================================
     主循环
     ============================================================ */
  function loop(now) {
    if (!lastTime) lastTime = now;
    var dt = Math.min(now - lastTime, 1000);
    lastTime = now;

    if (state === 'playing' && piece) {
      dropCounter += dt;
      if (dropCounter >= dropInterval) {
        dropCounter = 0;
        if (!collide(board, piece, 0, 1)) piece.y += 1;
      }

      if (collide(board, piece, 0, 1)) {
        lockTimer += dt;
        if (lockTimer >= LOCK_DELAY) lockPiece();
      } else {
        lockTimer = 0;
      }

      draw();
    }

    requestAnimationFrame(loop);
  }

  /* ============================================================
     输入：键盘
     ============================================================ */
  document.addEventListener('keydown', function (e) {
    var key = e.key;

    if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowDown' ||
        key === 'ArrowUp' || key === ' ') {
      e.preventDefault();
    }

    /* 按住空格不连续硬降，避免一按到底连翻 */
    if (e.repeat && key === ' ') return;

    switch (key) {
      case 'ArrowLeft':
        move(-1);
        break;
      case 'ArrowRight':
        move(1);
        break;
      case 'ArrowDown':
        softDrop();
        break;
      case 'ArrowUp':
      case 'x':
      case 'X':
        rotate(1);
        break;
      case 'z':
      case 'Z':
        rotate(-1);
        break;
      case ' ':
        if (state === 'idle' || state === 'over') startGame();
        else if (state === 'paused') togglePause();
        else hardDrop();
        break;
      case 'Enter':
        if (state === 'idle' || state === 'over') startGame();
        else if (state === 'paused') togglePause();
        break;
      case 'p':
      case 'P':
      case 'Escape':
        togglePause();
        break;
      case 'r':
      case 'R':
        startGame();
        break;
    }
  });

  /* ============================================================
     输入：触屏 / 鼠标按钮
     ============================================================ */
  var holdTimeout = null;
  var holdInterval = null;

  function stopHold() {
    if (holdTimeout) {
      clearTimeout(holdTimeout);
      holdTimeout = null;
    }
    if (holdInterval) {
      clearInterval(holdInterval);
      holdInterval = null;
    }
  }

  function runAction(name) {
    switch (name) {
      case 'left': move(-1); break;
      case 'right': move(1); break;
      case 'down': softDrop(); break;
      case 'rotate': rotate(1); break;
      case 'drop': hardDrop(); break;
      case 'pause': togglePause(); break;
      case 'reset': startGame(); break;
    }
  }

  var padButtons = document.querySelectorAll('[data-action]');
  Array.prototype.forEach.call(padButtons, function (btn) {
    var name = btn.getAttribute('data-action');
    var repeatable = (name === 'left' || name === 'right' || name === 'down');

    btn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (!repeatable) {
        runAction(name);
        return;
      }
      stopHold();
      runAction(name);
      holdTimeout = setTimeout(function () {
        holdInterval = setInterval(function () { runAction(name); }, 70);
      }, 240);
    });

    btn.addEventListener('pointerup', stopHold);
    btn.addEventListener('pointercancel', stopHold);
    btn.addEventListener('pointerleave', stopHold);
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });

  window.addEventListener('pointerup', stopHold);
  window.addEventListener('blur', stopHold);

  /* 切到后台时松开按键：否则「按住方向键」会在隐藏的标签页里继续跑 70ms 定时器 */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopHold();
    lastTime = 0; // 回前台时重新计时，避免一帧吃掉整段空白时间
  });

  if (ovBtn) {
    ovBtn.addEventListener('click', function () {
      if (state === 'paused') togglePause();
      else startGame();
    });
  }

  /* ============================================================
     启动
     ============================================================ */
  nextType = takeFromBag();
  updateHud();
  fitBoard();
  fitNext();

  /* 尺寸变化只在一帧内处理一次：resize 事件会连发，
     fitBoard 要读布局并重设 canvas 尺寸，逐次执行会掉帧 */
  var resizeTick = false;
  window.addEventListener('resize', function () {
    if (resizeTick) return;
    resizeTick = true;
    requestAnimationFrame(function () {
      resizeTick = false;
      fitBoard();
      fitNext();
    });
  }, { passive: true });

  if (window.ResizeObserver) {
    new ResizeObserver(function () {
      fitBoard();
      fitNext();
    }).observe(canvas.parentElement);
  }

  requestAnimationFrame(loop);
})();
