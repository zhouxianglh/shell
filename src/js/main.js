/* ============================================================
 * 章节导航高亮 · main.js
 * ------------------------------------------------------------
 * 仅在教学页生效：根据滚动位置高亮 .nav-inner 中对应的锚点。
 * 若页面没有 .nav-inner（如首页），本脚本直接退出，可安全引用。
 *
 * 实现要点：锚点位置只在初始化 / resize / load 时量一次并缓存，
 * 滚动回调里不再读 offsetTop（读布局会强制重排，滚动时逐帧读
 * 会明显掉帧），并用 rAF 把连续 scroll 事件压成一帧一次。
 * ============================================================ */
(function () {
  'use strict';

  var links = document.querySelectorAll('.nav-inner a');
  if (!links.length) return;

  /* 只收集页内锚点，跳过指向其他页面的链接 */
  var targets = [];
  for (var i = 0; i < links.length; i++) {
    var href = links[i].getAttribute('href') || '';
    if (href.charAt(0) !== '#' || href === '#') {
      targets.push(null);
      continue;
    }
    targets.push(document.querySelector(href));
  }

  var offsets = [];
  var ticking = false;

  function scrollTop() {
    return window.pageYOffset || document.documentElement.scrollTop || 0;
  }

  /* 缓存每个锚点的文档绝对位置 */
  function measure() {
    var base = scrollTop();
    for (var i = 0; i < targets.length; i++) {
      offsets[i] = targets[i] ? targets[i].getBoundingClientRect().top + base : -1;
    }
  }

  function update() {
    var y = scrollTop() + 80;
    var current = offsets[0] >= 0 ? 0 : -1;
    for (var i = 0; i < offsets.length; i++) {
      if (offsets[i] >= 0 && offsets[i] <= y) current = i;
    }
    for (var j = 0; j < links.length; j++) {
      links[j].classList.toggle('is-active', j === current);
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      update();
    });
  }

  function onResize() {
    measure();
    update();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  /* 字体与图片到位后高度会变，load 后再量一次 */
  window.addEventListener('load', onResize);

  measure();
  update();
})();
