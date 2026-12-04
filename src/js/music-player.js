/* ============================================================
 * 歌词页音乐播放器 · music-player.js
 * ------------------------------------------------------------
 * 仅在歌词页生效（SONGS 里列出的页面）。内联在歌词标题（h1）
 * 旁，点击在「播放 / 暂停」之间切换；音频单曲循环
 * （audio.loop），不提供进度条、不可拖动进度。
 *
 * 歌词页在标题旁放容器、页尾引脚本：
 *     <div class="hero-title">
 *       <h1><span class="hash">#</span>歌名</h1>
 *       <div id="music-player"></div>
 *     </div>
 *     <script src="assets/js/music-player.js"></script>
 *
 * 音频路径按页面映射在 SONGS 常量里维护，不塞进 HTML 的
 * data-*。不是歌词页 / 没有目标元素时直接退出，不报错。
 * ============================================================ */
(function () {
  'use strict';

  /* ---- 歌词页 → 音频（相对路径，站根） ---- */
  var SONGS = {
    'lyrics-baby-blue.html': {
      title: 'Baby Blue',
      src: 'assets/audio/baby-blue.m4a'
    },
    'lyrics-blowing-in-the-wind.html': {
      title: '答案在风中飘扬',
      src: 'assets/audio/blowing-in-the-wind.m4a'
    },
    'lyrics-dont-look-at-me.html': {
      title: '你不要那样看着我的眼睛',
      src: 'assets/audio/dont-look-at-me.mp3'
    }
  };

  var PLAY = '\u25B6';      // ▶ 播放
  var PAUSE = '\u275A\u275A'; // ❚❚ 暂停

  var page = location.pathname.split('/').pop() || 'index.html';
  var song = SONGS[page];
  if (!song) return;

  var host = document.getElementById('music-player');
  if (!host) return;

  var audio = new Audio(song.src);
  audio.loop = true;       // 单曲循环
  audio.preload = 'none';  // 不预加载，点播放才拉取

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'music-btn';
  btn.setAttribute('aria-pressed', 'false');

  var glyph = document.createElement('span');
  glyph.className = 'music-glyph';
  glyph.setAttribute('aria-hidden', 'true');

  var label = document.createElement('span');
  label.className = 'music-label';
  label.setAttribute('aria-hidden', 'true');

  btn.appendChild(glyph);
  host.appendChild(btn);
  host.appendChild(label);

  function setState(playing) {
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    btn.setAttribute('aria-label', (playing ? '暂停' : '播放') + '《' + song.title + '》');
    btn.title = (playing ? '暂停' : '播放') + '《' + song.title + '》';
    label.textContent = playing ? '暂停' : '播放';
    if (playing) {
      btn.classList.add('is-playing');
      glyph.textContent = PAUSE;
    } else {
      btn.classList.remove('is-playing');
      glyph.textContent = PLAY;
    }
  }

  function toggle() {
    if (audio.paused) {
      var p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () { /* 自动播放受限等，静默降级 */ });
      }
    } else {
      audio.pause();
    }
  }

  btn.addEventListener('click', toggle);
  audio.addEventListener('play', function () { setState(true); });
  audio.addEventListener('pause', function () { setState(false); });
  audio.addEventListener('error', function () {
    btn.disabled = true;
    btn.title = '音频不可用';
    label.textContent = '音频不可用';
  });

  setState(false);
})();
