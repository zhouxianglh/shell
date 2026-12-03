/* ============================================================
 * 章节导航高亮 · main.js
 * ------------------------------------------------------------
 * 仅在教学页生效：根据滚动位置高亮 .nav-inner 中对应的锚点。
 * 若页面没有 .nav-inner（如首页），本脚本直接退出，可安全引用。
 * ============================================================ */
(function () {
  'use strict';

  var links = document.querySelectorAll('.nav-inner a');
  if (!links.length) return;

  // 只收集页内锚点，跳过指向其他页面的链接
  var targets = [];
  for (var i = 0; i < links.length; i++) {
    var href = links[i].getAttribute('href') || '';
    if (href.charAt(0) !== '#' || href === '#') {
      targets.push(null);
      continue;
    }
    targets.push(document.querySelector(href));
  }

  function onScroll() {
    var y = window.scrollY + 80;
    var current = targets[0] ? 0 : -1;
    for (var i = 0; i < targets.length; i++) {
      if (targets[i] && targets[i].offsetTop <= y) current = i;
    }
    for (var j = 0; j < links.length; j++) {
      links[j].classList.toggle('active', j === current);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();
})();
