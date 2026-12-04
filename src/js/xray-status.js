/* ============================================================
 * Xray 运行状态指示 · xray-status.js
 * ------------------------------------------------------------
 * 仅在首页页脚展示（依赖 <div id="site-footer"> 已由
 * site-footer.js 渲染出 .sf-meta）。fetch /xray-status.json
 * （由服务器 systemd timer 每 30s 生成，Nginx no-store 不缓存），
 * 把「服务状态 / 运行时长 / 入站监听」渲染成一行小字。
 *
 * 找不到页脚或请求失败时静默降级为「xray unknown」，不报错。
 * ============================================================ */
(function () {
  'use strict';

  function fmtUptime(s) {
    s = parseInt(s, 10) || 0;
    var d = Math.floor(s / 86400);
    var h = Math.floor((s % 86400) / 3600);
    var m = Math.floor((s % 3600) / 60);
    if (d > 0) return d + 'd ' + h + 'h';
    if (h > 0) return h + 'h ' + m + 'm';
    return m + 'm';
  }

  function render(span, d) {
    var up = !!d && d.running === true;
    var label = up ? 'xray up' : ('xray ' + (d && d.service ? d.service : 'down'));
    var extra = '';
    if (up) {
      if (d.uptimeSeconds) extra += ' · up ' + fmtUptime(d.uptimeSeconds);
      var inb = [];
      if (d.inbounds && d.inbounds.vlessReality) inb.push('reality');
      if (d.inbounds && d.inbounds.vlessXhttp) inb.push('xhttp');
      if (inb.length) extra += ' · ' + inb.join('/');
    }
    span.className = 'xray-status ' + (up ? 'is-up' : 'is-down');
    span.innerHTML = '<span class="xs-dot"></span>' + label + extra;
  }

  function renderError(span) {
    span.className = 'xray-status is-down';
    span.innerHTML = '<span class="xs-dot"></span>xray unknown';
  }

  function mount() {
    var meta = document.querySelector('.site-footer .sf-meta');
    if (!meta) return;

    var span = document.createElement('span');
    span.className = 'xray-status';
    meta.appendChild(span);

    fetch('/xray-status.json', { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (d) { render(span, d); })
      .catch(function () { renderError(span); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
