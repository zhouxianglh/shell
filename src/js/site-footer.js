/* ============================================================
 * 站尾组件 · site-footer.js
 * ------------------------------------------------------------
 * 全站统一页脚：所有页面固定写同一个宿主容器：
 *     <div id="site-footer"></div>
 * 页脚只保留绿色状态点与仓库链接，不按页面变化。
 * 直接注入 DOM，不依赖 fetch，file:// 双击打开同样有效。
 * ============================================================ */
(function () {
  'use strict';

  var REPO = 'https://github.com/zhouxianglh/shell';

  var FOOTER_HTML = [
    '<footer class="site-footer">',
    '  <div class="sf-inner">',
    '    <span class="sf-brand">',
    '      <span class="sf-dot" aria-hidden="true"></span>',
    '      <a class="sf-repo" href="' + REPO + '" target="_blank" rel="noopener noreferrer">zhouxianglh/shell</a>',
    '    </span>',
    '  </div>',
    '</footer>'
  ].join('\n');

  function mount() {
    var footerHost = document.getElementById('site-footer');
    if (!footerHost || footerHost.getAttribute('data-mounted') === '1') return;

    footerHost.innerHTML = FOOTER_HTML;
    footerHost.setAttribute('data-mounted', '1');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();