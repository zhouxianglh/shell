/* ============================================================
 * 服务器状态仪表盘 · server-status.js
 * ------------------------------------------------------------
 * 仅在 server-status.html 生效。页面打开时各 fetch 一次：
 *   /server-status.json          最近一次采样快照
 *   /server-status-history.json  近 7 天历史点（2h 采样）
 * 不做自动刷新——读取最近一次采样数据即可，避免额外请求。
 *
 * 渲染服务状态卡（Nginx / Xray / 服务器）、资源进度条（CPU /
 * 内存 / 磁盘）与 SVG 趋势折线图。失败时静默保留占位符。
 * ============================================================ */
(function () {
  'use strict';

  var LIVE_URL = '/server-status.json';
  var HIST_URL = '/server-status-history.json';

  function $(id) { return document.getElementById(id); }

  function fmtUptime(s) {
    s = parseInt(s, 10) || 0;
    var d = Math.floor(s / 86400);
    var h = Math.floor((s % 86400) / 3600);
    var m = Math.floor((s % 3600) / 60);
    if (d > 0) return d + ' 天 ' + h + ' 小时';
    if (h > 0) return h + ' 小时 ' + m + ' 分';
    return m + ' 分';
  }

  function fmtBytes(kb) {
    var n = Number(kb) || 0;
    if (n >= 1048576) return (n / 1048576).toFixed(2) + ' GB';
    if (n >= 1024) return (n / 1024).toFixed(1) + ' MB';
    return Math.round(n) + ' KB';
  }

  function fmtNum(v) {
    var n = Number(v);
    if (isNaN(n)) return '—';
    if (Math.abs(n) >= 1000000) return (n / 1000000).toFixed(2) + ' M';
    if (Math.abs(n) >= 1000) return (n / 1000).toFixed(1) + ' k';
    return String(n);
  }

  function fmtTime(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleString();
  }

  function shortTime(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':00';
  }

  function setText(id, text) {
    var el = $(id);
    if (el) el.textContent = text;
  }

  function setDot(id, up) {
    var el = $(id);
    if (el) el.className = 'dash-dot ' + (up ? 'is-up' : 'is-down');
  }

  function setBar(id, pct) {
    var el = $(id);
    if (!el) return;
    el.style.width = Math.max(0, Math.min(100, Number(pct) || 0)) + '%';
  }

  function renderLive(d) {
    if (!d) return;
    setText('dash-updated', '最近更新：' + fmtTime(d.updatedAt));

    var ngx = d.nginx || {};
    var ngxUp = !!ngx.running;
    setDot('ngx-dot', ngxUp);
    setText('ngx-state', ngxUp ? '运行中' : '已停止');
    setText('ngx-ver', ngx.version || '—');
    setText('ngx-uptime', fmtUptime(ngx.uptimeSeconds));
    setText('ngx-conn', ngx.activeConnections == null ? '—' : String(ngx.activeConnections));
    setText('ngx-req', ngx.requests == null ? '—' : fmtNum(ngx.requests));

    var xr = d.xray || {};
    var xrUp = !!xr.running;
    setDot('xray-dot', xrUp);
    setText('xray-state', xrUp ? '运行中' : '已停止');
    setText('xray-uptime', fmtUptime(xr.uptimeSeconds));
    var inb = [];
    if (xr.inbounds && xr.inbounds.reality) inb.push('reality');
    if (xr.inbounds && xr.inbounds.xhttp) inb.push('xhttp');
    setText('xray-inbounds', inb.length ? inb.join(' / ') : '—');

    var srv = d.server || {};
    setDot('srv-dot', !!srv.hostname);
    setText('srv-state', srv.hostname ? '在线' : '—');
    setText('srv-host', srv.hostname || '—');
    setText('srv-uptime', fmtUptime(srv.uptimeSeconds));
    setText('srv-boot', srv.bootTime ? fmtTime(srv.bootTime) : '—');

    setText('res-cpu-val', srv.cpuPercent == null ? '—' : srv.cpuPercent + '%');
    setBar('res-cpu-bar', srv.cpuPercent);
    setText('res-mem-val', srv.mem
      ? srv.mem.percent + '%（' + fmtBytes(srv.mem.usedKb) + ' / ' + fmtBytes(srv.mem.totalKb) + '）'
      : '—');
    setBar('res-mem-bar', srv.mem && srv.mem.percent);
    setText('res-disk-val', srv.disk
      ? srv.disk.percent + '%（' + fmtBytes(srv.disk.usedKb) + ' / ' + fmtBytes(srv.disk.totalKb) + '）'
      : '—');
    setBar('res-disk-bar', srv.disk && srv.disk.percent);
  }

  var SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    for (var k in attrs) {
      if (Object.prototype.hasOwnProperty.call(attrs, k)) node.setAttribute(k, attrs[k]);
    }
    return node;
  }

  function buildChart(points) {
    var W = 680, H = 220;
    var L = 44, R = 12, T = 14, B = 26;
    var pw = W - L - R, ph = H - T - B;
    var n = points.length;
    var series = [
      { key: 'cpu', cls: 'dc-line-cpu' },
      { key: 'mem', cls: 'dc-line-mem' },
      { key: 'disk', cls: 'dc-line-disk' }
    ];

    function x(i) { return L + (n === 1 ? 0 : (i / (n - 1)) * pw); }
    function y(v) {
      var p = Math.max(0, Math.min(100, Number(v) || 0));
      return T + (1 - p / 100) * ph;
    }

    var svg = svgEl('svg', {
      'class': 'dash-svg',
      viewBox: '0 0 ' + W + ' ' + H,
      role: 'img',
      'aria-label': '近 7 天 CPU、内存、磁盘趋势'
    });

    function addText(tx, ty, text, anchor) {
      var t = svgEl('text', {
        'class': 'dc-tick',
        x: tx,
        y: ty,
        'text-anchor': anchor || 'start'
      });
      t.textContent = text;
      svg.appendChild(t);
    }

    for (var g = 0; g <= 100; g += 25) {
      var gy = y(g).toFixed(1);
      svg.appendChild(svgEl('line', {
        'class': 'dc-grid',
        x1: L, y1: gy, x2: W - R, y2: gy
      }));
      addText(L - 6, (Number(gy) + 4).toFixed(1), String(g), 'end');
    }
    for (var s = 0; s < series.length; s++) {
      var se = series[s];
      var d = '';
      var started = false;
      for (var i = 0; i < n; i++) {
        var v = points[i] && points[i][se.key];
        if (v == null) continue;
        if (!started) { d += 'M' + x(i).toFixed(1) + ' ' + y(v).toFixed(1); started = true; }
        else { d += ' L' + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }
      }
      if (started) {
        svg.appendChild(svgEl('path', {
          'class': 'dc-line ' + se.cls,
          d: d
        }));
      }
    }
    addText(L, H - 6, shortTime(points[0].t));
    addText(W - R, H - 6, shortTime(points[n - 1].t), 'end');
    return svg;
  }

  function renderHistory(points) {
    var wrap = $('dash-chart');
    if (!wrap) return;
    wrap.textContent = '';
    if (!points || points.length < 2) {
      var empty = document.createElement('p');
      empty.className = 'dash-empty';
      empty.textContent = '暂无趋势数据（每 2 小时采样一次，随运行时间逐步累积）。';
      wrap.appendChild(empty);
      return;
    }
    wrap.appendChild(buildChart(points));
  }

  function loadLive() {
    fetch(LIVE_URL, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(renderLive)
      .catch(function () { /* 静默保留旧值 */ });
  }

  function loadHistory() {
    fetch(HIST_URL, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(renderHistory)
      .catch(function () { /* 静默保留旧值 */ });
  }

  function start() {
    if (!$('dash-chart') && !$('dash-updated')) return; // 非本页

    loadLive();
    loadHistory();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
