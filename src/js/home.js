/* ============================================================
 * 首页站名彩蛋 · home.js
 * ------------------------------------------------------------
 * 仅在首页生效：连续点击首页站名 logo（.shell-mark）5 次跳转
 * server-status.html。不改变视觉、不做明显提示。
 * 找不到目标元素时直接退出，不报错。
 * ============================================================ */
(function () {
  'use strict';

  var mark = document.querySelector('.shell-mark');
  if (!mark) return;

  var clicks = 0;
  var timer = null;

  mark.addEventListener('click', function () {
    clicks++;
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { clicks = 0; }, 2000);
    if (clicks >= 5) {
      clicks = 0;
      window.location.href = 'server-status.html';
    }
  });
})();