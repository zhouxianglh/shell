/* ============================================================
 * 站尾与声明组件 · site-footer.js
 * ------------------------------------------------------------
 * 声明文案的唯一数据源。页面按需引用：
 *
 *   1) 首页（不展示声明，站尾只保留仓库与状态）：
 *        <div id="site-footer" data-no-decl></div>
 *
 *   2) 需要正文声明位（声明注入到正文，站尾只保留仓库与状态）：
 *        <div id="site-decl"></div>
 *        <div id="site-footer"></div>
 *
 *   3) 内容页（声明放在站尾）：
 *        <div id="site-footer" data-safety></div>
 *        <- 站尾带声明；data-safety 追加内容级安全提示
 *
 * 直接注入 DOM，不依赖 fetch，file:// 双击打开同样有效。
 * ============================================================ */
(function () {
  'use strict';

  var REPO = 'https://github.com/zhouxianglh/shell';

  /* ---- 站点级声明（与具体页面内容无关） ---- */
  var SITE_DECL = "This is zhouxianglh's server, under development.";

  /* ---- 内容级提示（仅内容页展示，首页不出现） ---- */
  var CONTENT_NOTES = [
    '仅含表演与训练内容 · 无对抗与击打',
    '练习前请自行确认场地安全与当地规定'
  ];

  function declParagraphs() {
    return '<p class="en">' + SITE_DECL + '</p>';
  }

  function buildFooter(showDecl, showSafety) {
    var rows = [];

    rows.push('<footer class="site-footer">');
    rows.push('  <div class="sf-inner">');
    rows.push('    <a class="sf-repo" href="' + REPO + '" target="_blank" rel="noopener noreferrer">');
    rows.push('      <span class="sf-dot"></span>zhouxianglh/shell');
    rows.push('    </a>');

    if (showDecl) {
      rows.push('    <span class="sf-sep">|</span>');
      rows.push('    <span class="sf-en">' + SITE_DECL + '</span>');
    }

    rows.push('    <div class="sf-meta">');
    rows.push('      <span class="warn">个人服务器 · 开发中，内容可能随时变更</span>');
    if (showSafety) {
      for (var i = 0; i < CONTENT_NOTES.length; i++) {
        rows.push('      <span>' + CONTENT_NOTES[i] + '</span>');
      }
    }
    rows.push('    </div>');
    rows.push('  </div>');
    rows.push('</footer>');

    return rows.join('\n');
  }

  /* 隐藏入口：连续点击「个人服务器 · 开发中」5 次跳转到服务器状态页。
   * 不改变视觉，不做明显提示（彩蛋式入口）。 */
  function bindServerGate() {
    var warn = document.querySelector('.site-footer .sf-meta .warn');
    if (!warn || warn.getAttribute('data-gate') === '1') return;
    warn.setAttribute('data-gate', '1');

    var clicks = 0;
    var timer = null;
    warn.addEventListener('click', function () {
      clicks++;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { clicks = 0; }, 2000);
      if (clicks >= 5) {
        clicks = 0;
        window.location.href = 'server-status.html';
      }
    });
  }

  function mount() {
    var footerHost = document.getElementById('site-footer');
    var declHost = document.getElementById('site-decl');

    // 正文已有声明位或显式 data-no-decl，则站尾不显示声明
    var declInFooter = !declHost && !!footerHost && !footerHost.hasAttribute('data-no-decl');

    if (declHost && declHost.getAttribute('data-filled') !== '1') {
      declHost.innerHTML = declParagraphs();
      declHost.setAttribute('data-filled', '1');
    }

    if (!footerHost || footerHost.getAttribute('data-mounted') === '1') return;

    footerHost.innerHTML = buildFooter(declInFooter, footerHost.hasAttribute('data-safety'));
    footerHost.setAttribute('data-mounted', '1');
    bindServerGate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
