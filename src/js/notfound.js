/* ============================================================
 * 404 随机诗句 · notfound.js
 * ------------------------------------------------------------
 * 只在 404.html 使用：
 *   1) 进页面时随机换一句（HTML 里那句只是首屏兜底，供无脚本时显示）；
 *   2) 点「换一句」再抽一条，且不会连续抽到同一条；
 *   3) 尊重 prefers-reduced-motion：关掉淡入淡出，直接换字。
 *
 * 新增诗句只改下面的 VERSES 数组；每条的 by 写「作者《篇名》」，
 * 标点用全角，作者与篇名之间用「 · 」分隔，与文库页保持一致。
 * ============================================================ */
(function () {
  'use strict';

  var VERSES = [
    { text: '众里寻他千百度。蓦然回首，那人却在，灯火阑珊处。', by: '辛弃疾《青玉案 · 元夕》' },
    { text: '寻寻觅觅，冷冷清清，凄凄惨惨戚戚。', by: '李清照《声声慢》' },
    { text: '我醉欲眠卿且去，明朝有意抱琴来。', by: '李白《山中与幽人对酌》' },
    { text: '蒹葭苍苍，白露为霜。所谓伊人，在水一方。', by: '《诗经 · 秦风 · 蒹葭》' },
    { text: '此情无计可消除，才下眉头，却上心头。', by: '李清照《一剪梅》' },
    { text: '欲说还休，欲说还休，却道天凉好个秋。', by: '辛弃疾《丑奴儿 · 书博山道中壁》' }
  ];

  var verse = document.getElementById('nf-verse');
  var line = document.getElementById('nf-line');
  var by = document.getElementById('nf-by');
  var btn = document.getElementById('nf-shuffle');

  if (!verse || !line || !by) return;

  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (err) {
    /* 老浏览器不支持 matchMedia 时按「允许动效」处理 */
  }

  var current = 0;
  var swapping = false;

  function paint(i) {
    line.textContent = VERSES[i].text;
    by.textContent = VERSES[i].by;
    current = i;
  }

  function nextIndex() {
    if (VERSES.length < 2) return 0;
    var i = current;
    while (i === current) {
      i = Math.floor(Math.random() * VERSES.length);
    }
    return i;
  }

  function shuffle() {
    if (swapping) return;
    var i = nextIndex();
    if (reduceMotion) {
      paint(i);
      return;
    }
    swapping = true;
    verse.classList.add('is-swapping');
    window.setTimeout(function () {
      paint(i);
      verse.classList.remove('is-swapping');
      swapping = false;
    }, 190);
  }

  /* 首屏随机：HTML 里的默认句只是无脚本时的兜底 */
  paint(VERSES.length > 1 ? Math.floor(Math.random() * VERSES.length) : 0);

  if (btn) btn.addEventListener('click', shuffle);
})();
