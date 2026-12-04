/* ============================================================
 * 服务器状态仪表盘 · server-status.js
 * ------------------------------------------------------------
 * 仅在 server-status.html 生效。fetch 服务器端生成的 JSON：
 *   /server-status.json          实时快照（30s 刷新）
 *   /server-status-history.json  近 7 天历史点（2h 采样，5min 刷新）
 *
 * 渲染服务状态卡（Nginx / Xray / 服务器）、资源进度条（CPU /
 * 内存 / 磁盘 / 负载）与 SVG 趋势折线图。失败时静默保留旧值。
 * ============================================================ */
(function () {
  'use strict';

  var LIVE_URL = '/server-status.json';
  var HIST_URL = '/server-status-history.json';
  var LIVE_INTERVAL = 30000;   // 实时 30s
  var HIST_INTERVAL = 300000;  // 历史 5min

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
    if (srv.loadAvg) {
      setText('res-load', srv.loadAvg.map(function (v) {
        return Math.round(v * 100) / 100;
      }).join(' / '));
    }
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

    var parts = [];
    parts.push('<svg class="dash-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="近 7 天 CPU、内存、磁盘趋势">');
    for (var g = 0; g <= 100; g += 25) {
      var gy = y(g).toFixed(1);
      parts.push('<line class="dc-grid" x1="' + L + '" y1="' + gy + '" x2="' + (W - R) + '" y2="' + gy + '"/>');
      parts.push('<text class="dc-tick" x="' + (L - 6) + '" y="' + (Number(gy) + 4).toFixed(1) + '" text-anchor="end">' + g + '</text>');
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
      if (started) parts.push('<path class="dc-line ' + se.cls + '" d="' + d + '"/>');
    }
    parts.push('<text class="dc-tick" x="' + L + '" y="' + (H - 6) + '">' + shortTime(points[0].t) + '</text>');
    parts.push('<text class="dc-tick" x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end">' + shortTime(points[n - 1].t) + '</text>');
    parts.push('</svg>');
    return parts.join('');
  }

  function renderHistory(points) {
    var wrap = $('dash-chart');
    if (!wrap) return;
    if (!points || points.length < 2) {
      wrap.innerHTML = '<p class="dash-empty">暂无趋势数据（每 2 小时采样一次，随运行时间逐步累积）。</p>';
      return;
    }
    wrap.innerHTML = buildChart(points);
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

    var liveTimer = null;
    function startLive() { if (!liveTimer) liveTimer = setInterval(loadLive, LIVE_INTERVAL); }
    function stopLive() { if (liveTimer) { clearInterval(liveTimer); liveTimer = null; } }

    setInterval(loadHistory, HIST_INTERVAL);
    startLive();

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stopLive(); }
      else { loadLive(); startLive(); }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
