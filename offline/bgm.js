/* ===== 오프라인 저널: 배경음악 (GM) =====
   GM 노트북에서 배경음악을 틀어요. 곡은 이 기기에만 저장돼요.
   - 인터넷 주소: mp3 · ogg 같은 소리 파일 주소, 구글 드라이브 공유 링크, 유튜브 링크
   - 내 컴퓨터의 파일: 이 브라우저 안(IndexedDB)에 넣어 두고 다음에도 써요
   곡을 바꿀 때 소리가 부드럽게 줄었다 커져요. 한 곡 반복 / 목록 차례로 / 섞어서. */
(function () {
  'use strict';
  var O = window.__off, SOLO = !O && document.documentElement.getAttribute('data-bgm') === 'solo';
  if (SOLO) O = { E: function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }, gm: function () { return true; },
    toast: function (t) { var d = document.getElementById('solo-toast'); if (!d) { d = document.createElement('div'); d.id = 'solo-toast'; d.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);background:#3b2a14;color:#fff3d6;padding:6px 14px;border-radius:16px;font:13px sans-serif;z-index:999999'; document.body.appendChild(d); } d.textContent = t; d.style.display = ''; clearTimeout(d._t); d._t = setTimeout(function () { d.style.display = 'none'; }, 2600); } };
  if (!O) { console.error('offline.js 먼저'); return; }
  var $ = function (id) { return document.getElementById(id); };
  var E = O.E;
  var S; try { S = JSON.parse(localStorage.getItem('off_bgm') || 'null'); } catch (e) {}
  S = S || { list: [], vol: 0.5, mode: 'one' };
  function saveS() { try { localStorage.setItem('off_bgm', JSON.stringify(S)); } catch (e) {} }

  var css = document.createElement('style'); document.head.appendChild(css);
  css.textContent = [
    '#bgm-mini{position:fixed;left:10px;bottom:10px;z-index:9800;display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:22px;background:#3b2a14;color:#fff3d6;font:600 13px "Noto Sans KR",sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.4);max-width:min(420px,92vw)}',
    '#bgm-mini button{border:0;background:#fff3d6;color:#3b2a14;border-radius:50%;width:30px;height:30px;font:15px sans-serif;cursor:pointer;flex:none}',
    '#bgm-mini .n{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}',
    '#bgm-mini input{width:80px}',
    '#bgm-yt{position:fixed;left:10px;bottom:56px;z-index:9799;width:220px;height:124px;border-radius:8px;overflow:hidden;box-shadow:0 3px 12px rgba(0,0,0,.4);background:#000}',
    '#bgm-yt.min{width:1px;height:1px;opacity:0;pointer-events:none}',
    '#bgm-ed{position:fixed;inset:0;z-index:99980;background:rgba(20,12,4,.5);display:flex;align-items:center;justify-content:center}',
    '#bgm-ed .w{background:#fbf3df;color:#3b2a14;border:2px solid #b8893a;border-radius:12px;padding:14px;width:min(520px,95vw);max-height:90vh;overflow:auto;font:14px "Noto Sans KR",sans-serif;display:flex;flex-direction:column;gap:8px}',
    '#bgm-ed .r{display:flex;gap:6px;align-items:center;flex-wrap:wrap}',
    '#bgm-ed input[type=text]{flex:1;min-width:120px;border:1px solid #c9bb98;border-radius:6px;padding:6px;font:15px sans-serif;background:#fffaf0}',
    '#bgm-ed button{border:1px solid #c9b48a;background:#fff9ec;border-radius:8px;padding:6px 10px;font:700 13px sans-serif;cursor:pointer;color:#3b2a14}',
    '#bgm-ed button.on,#bgm-ed button.go{background:#3b2a14;color:#fff3d6;border-color:#3b2a14}',
    '#bgm-ed .t{display:flex;gap:6px;align-items:center;padding:5px 6px;border-bottom:1px solid #e2d5b5}',
    '#bgm-ed .t.cur{background:#f0e2bd;border-radius:6px}',
    '#bgm-ed .t .n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#bgm-ed .t small{color:#8a7a5c}',
    '#bgm-ed .m{font-size:12px;color:#7a6a50}'
  ].join('\n');

  // ---- 내 파일 보관 (IndexedDB) ----
  var dbP = null;
  function db() {
    if (dbP) return dbP;
    dbP = new Promise(function (ok, no) { var r = indexedDB.open('off_bgm', 1); r.onupgradeneeded = function () { r.result.createObjectStore('f'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; });
    return dbP;
  }
  function fPut(id, blob) { return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction('f', 'readwrite'); t.objectStore('f').put(blob, id); t.oncomplete = ok; t.onerror = function () { no(t.error); }; }); }); }
  function fGet(id) { return db().then(function (d) { return new Promise(function (ok, no) { var q = d.transaction('f').objectStore('f').get(id); q.onsuccess = function () { ok(q.result); }; q.onerror = function () { no(q.error); }; }); }); }
  function fDel(id) { return db().then(function (d) { d.transaction('f', 'readwrite').objectStore('f').delete(id); }).catch(function () {}); }

  function ytId(u) { var m = String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/); return m ? m[1] : null; }
  function fixUrl(u) {
    var m = String(u).match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]{20,})/);
    if (m) return 'https://drive.google.com/uc?export=download&id=' + m[1];
    var d = String(u).match(/^https:\/\/www\.dropbox\.com\/(.*)$/); if (d) return 'https://dl.dropboxusercontent.com/' + d[1].replace(/[?&]dl=0/, '');
    return u;
  }

  // ---- 재생 ----
  var au = new Audio(); au.preload = 'auto';
  var cur = -1, playing = false, objUrl = null, yt = null, ytReady = null, fadeT = 0, isYt = false;
  function vol() { return Math.max(0, Math.min(1, S.vol)); }
  function setVolNow(v) { if (isYt) { try { yt && yt.setVolume(Math.round(v * 100)); } catch (e) {} } else au.volume = v; }
  function fade(to, ms, done) {
    clearInterval(fadeT); var from = isYt ? ((yt && yt.getVolume ? yt.getVolume() : 0) / 100) : au.volume, n = 0, N = Math.max(1, Math.round(ms / 50));
    fadeT = setInterval(function () { n++; setVolNow(from + (to - from) * n / N); if (n >= N) { clearInterval(fadeT); if (done) done(); } }, 50);
  }
  function ytApi() {
    if (ytReady) return ytReady;
    ytReady = new Promise(function (ok) {
      if (window.YT && YT.Player) return ok();
      var old = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = function () { if (old) try { old(); } catch (e) {} ok(); };
      var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
    });
    return ytReady;
  }
  function stopAll() {
    try { au.pause(); } catch (e) {}
    if (objUrl) { URL.revokeObjectURL(objUrl); objUrl = null; }
    if (yt) { try { yt.destroy(); } catch (e) {} yt = null; }
    var b = $('bgm-yt'); if (b) b.remove();
  }
  function start(i) {
    var t = S.list[i]; if (!t) return;
    cur = i; playing = true; stopAll();
    var id = ytId(t.url || '');
    isYt = !!id;
    if (id) {
      var box = document.createElement('div'); box.id = 'bgm-yt'; box.innerHTML = '<div id="bgm-ytp"></div>'; document.body.appendChild(box);
      if (S.ytMin) box.classList.add('min');
      ytApi().then(function () {
        if (cur !== i || !$('bgm-ytp')) return;
        yt = new YT.Player('bgm-ytp', { width: 220, height: 124, videoId: id, playerVars: { autoplay: 1, controls: 1, playsinline: 1, rel: 0 },
          events: { onReady: function (e) { e.target.setVolume(0); e.target.playVideo(); fade(vol(), 1500); },
            onStateChange: function (e) { if (e.data === 0) ended(); },
            onError: function () { O.toast('유튜브 영상을 틀 수 없어요 (퍼가기가 막힌 영상일 수 있어요)'); } } });
      });
    } else {
      var go = function (src) {
        au.src = src; au.loop = S.mode === 'one'; au.volume = 0;
        au.play().then(function () { fade(vol(), 1500); }).catch(function (e) { playing = false; O.toast('틀 수 없어요: ' + (e && e.name === 'NotAllowedError' ? '화면을 한 번 누른 뒤 다시 눌러 주세요' : '주소를 확인해 주세요')); mini(); });
      };
      if (t.file) fGet(t.file).then(function (bl) { if (!bl) { O.toast('이 기기에 파일이 없어요. 다시 넣어 주세요'); playing = false; mini(); return; } objUrl = URL.createObjectURL(bl); go(objUrl); });
      else go(fixUrl(t.url));
    }
    mini(); edDraw();
  }
  au.onended = function () { ended(); };
  au.onerror = function () { if (playing && !isYt && cur >= 0) { O.toast('소리 파일을 불러오지 못했어요'); playing = false; mini(); edDraw(); } };
  function ended() {
    if (S.mode === 'one') { if (isYt && yt) { try { yt.seekTo(0); yt.playVideo(); } catch (e) {} } return; }
    next();
  }
  function next() {
    var n = S.list.length; if (!n) return;
    var i = S.mode === 'shuf' && n > 1 ? (cur + 1 + Math.floor(Math.random() * (n - 1))) % n : (cur + 1) % n;
    change(i);
  }
  function change(i) { if (playing && cur >= 0) fade(0, 900, function () { start(i); }); else start(i); }
  function pause() {
    if (!playing) return; playing = false;
    fade(0, 700, function () { if (isYt) { try { yt.pauseVideo(); } catch (e) {} } else au.pause(); });
    mini(); edDraw();
  }
  function resume() {
    if (cur < 0) { if (S.list.length) start(0); return; }
    playing = true;
    if (isYt) { try { yt.playVideo(); fade(vol(), 900); } catch (e) { start(cur); } }
    else if (au.src) au.play().then(function () { fade(vol(), 900); }).catch(function () { start(cur); });
    else start(cur);
    mini(); edDraw();
  }
  function stop() { playing = false; fade(0, 700, function () { stopAll(); cur = -1; mini(); edDraw(); }); }

  // ---- 작은 재생기 (아래 왼쪽) ----
  function mini() {
    var m = $('bgm-mini');
    if (!O.gm() || cur < 0) { if (m) m.remove(); return; }
    if (!m) { m = document.createElement('div'); m.id = 'bgm-mini'; document.body.appendChild(m); }
    var t = S.list[cur] || {};
    m.innerHTML = '<button data-b="pp" title="' + (playing ? '잠깐 멈춤' : '다시 틀기') + '">' + (playing ? '⏸' : '▶') + '</button><span class="n" data-b="ed" title="배경음악 목록">♪ ' + E(t.n || '배경음악') + '</span>'
      + '<input type="range" min="0" max="100" value="' + Math.round(vol() * 100) + '" title="소리 크기">'
      + (S.list.length > 1 ? '<button data-b="nx" title="다음 곡">⏭</button>' : '') + (isYt ? '<button data-b="yt" title="유튜브 화면 보이기·숨기기">▣</button>' : '') + '<button data-b="st" title="끄기">■</button>';
    m.onclick = function (e) {
      var b = e.target.closest('[data-b]'); if (!b) return; var k = b.dataset.b;
      if (k === 'pp') playing ? pause() : resume(); else if (k === 'nx') next(); else if (k === 'st') stop(); else if (k === 'ed') open();
      else if (k === 'yt') { S.ytMin = !S.ytMin; saveS(); var y = $('bgm-yt'); if (y) y.classList.toggle('min', !!S.ytMin); }
    };
    var r = m.querySelector('input'); r.oninput = function () { S.vol = r.value / 100; clearInterval(fadeT); if (playing) setVolNow(vol()); saveS(); };
  }

  // ---- 목록 창 ----
  function open() {
    if (!O.gm()) return;
    var ov = $('bgm-ed'); if (!ov) { ov = document.createElement('div'); ov.id = 'bgm-ed'; document.body.appendChild(ov); }
    ov.onclick = onEd; edDraw();
  }
  function edDraw() {
    var ov = $('bgm-ed'); if (!ov) return;
    var M = [['one', '한 곡 반복'], ['all', '차례로'], ['shuf', '섞어서']];
    ov.innerHTML = '<div class="w"><div class="r"><b style="font-size:16px;flex:1">배경음악</b>' + (SOLO ? '' : '<button data-a="win" title="음악만 따로 작은 창으로 띄워요. 저널을 새로고침해도 음악이 끊기지 않아요">새 창으로</button><button data-a="x">닫기</button>') + '</div>'
      + '<div class="m">이 노트북에서만 소리가 나요 (PL 휴대폰에서는 안 나요). 곡 목록도 이 기기에 저장돼요.' + (SOLO ? ' 이 창을 닫으면 음악도 꺼져요.' : '') + '</div>'
      + (S.list.length ? S.list.map(function (t, i) {
        return '<div class="t' + (i === cur ? ' cur' : '') + '"><button data-p="' + i + '" title="틀기">' + (i === cur && playing ? '⏸' : '▶') + '</button><span class="n">' + E(t.n) + ' <small>' + (t.file ? '내 파일' : ytId(t.url) ? '유튜브' : '주소') + '</small></span>'
          + (i > 0 ? '<button data-u="' + i + '" title="위로">↑</button>' : '') + '<button data-r="' + i + '" title="이름 바꾸기">✎</button><button data-d="' + i + '" title="목록에서 빼기">✕</button></div>';
      }).join('') : '<div class="m" style="padding:10px 0">아직 곡이 없어요. 아래에서 넣어 주세요.</div>')
      + '<div class="r">' + M.map(function (x) { return '<button data-m="' + x[0] + '"' + (S.mode === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('')
      + '<span style="flex:1"></span>' + (cur >= 0 ? '<button data-a="stop">■ 끄기</button>' : '') + '</div>'
      + '<b style="margin-top:6px">곡 넣기</b>'
      + '<div class="r"><input type="text" id="bgm-u" placeholder="소리 파일 · 구글 드라이브 · 유튜브 주소"></div>'
      + '<div class="r"><input type="text" id="bgm-n" placeholder="이름 (예: 마을, 전투, 동굴)"><button class="go" data-a="add">넣기</button></div>'
      + '<div class="r"><button data-a="file">내 컴퓨터에서 파일 고르기</button><input type="file" id="bgm-f" accept="audio/*" multiple style="display:none"><span class="m">mp3 · m4a · ogg · wav</span></div>'
      + '<div class="m">구글 드라이브 파일은 「링크가 있는 모든 사용자」로 공유해야 소리가 나요. 유튜브는 퍼가기를 막은 영상이면 안 나와요.</div></div>';
    var f = $('bgm-f'); if (f) f.onchange = function () {
      var fs = Array.prototype.slice.call(f.files || []); if (!fs.length) return;
      Promise.all(fs.map(function (x) { var id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); return fPut(id, x).then(function () { S.list.push({ n: x.name.replace(/\.[^.]+$/, ''), file: id }); }); }))
        .then(function () { saveS(); edDraw(); O.toast(fs.length + '곡을 넣었어요'); }).catch(function (e) { O.toast('파일을 넣지 못했어요: ' + (e && e.message || e)); });
    };
  }
  function onEd(e) {
    var ov = $('bgm-ed'), inDesk = !!ov.closest('#gm-desk');
    if (e.target === ov && !inDesk && !SOLO) return ov.remove();
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.a === 'x') { if (inDesk && window.offGd) window.offGd.hide('bgm'); else ov.remove(); return; }
    if (d.a === 'win') {
      if (playing) stop();
      var w = window.open(new URL('offline/bgm.html', location.href).href, 'offbgm', 'popup,width=480,height=720');
      if (!w) O.toast('새 창이 막혔어요. 브라우저 주소창 옆에서 팝업을 허용해 주세요'); else if (!inDesk) ov.remove();
      return;
    }
    if (d.a === 'stop') return stop();
    if (d.a === 'file') return $('bgm-f').click();
    if (d.a === 'add') {
      var u = $('bgm-u').value.trim(), n = $('bgm-n').value.trim(); if (!/^https?:\/\//.test(u)) return O.toast('https:// 로 시작하는 주소를 넣어 주세요');
      S.list.push({ n: n || (ytId(u) ? '유튜브 ' + (S.list.length + 1) : /drive\.google|dropbox/.test(u) ? '곡 ' + (S.list.length + 1) : decodeURIComponent(u.split('?')[0].split('/').pop() || '배경음악').replace(/\.[^.]+$/, '').slice(0, 40)), url: u }); saveS(); edDraw(); return;
    }
    if (d.m) { S.mode = d.m; saveS(); au.loop = S.mode === 'one'; edDraw(); return; }
    if (d.p != null) { var i = +d.p; if (i === cur && playing) pause(); else if (i === cur) resume(); else change(i); return; }
    if (d.u != null) { var j = +d.u, t = S.list.splice(j, 1)[0]; S.list.splice(j - 1, 0, t); if (cur === j) cur = j - 1; else if (cur === j - 1) cur = j; saveS(); edDraw(); return; }
    if (d.r != null) { var nn = prompt('곡 이름', S.list[+d.r].n); if (nn) { S.list[+d.r].n = nn.trim(); saveS(); edDraw(); mini(); } return; }
    if (d.d != null) {
      var k = +d.d, x = S.list[k]; if (k === cur) { stop(); }
      S.list.splice(k, 1); if (cur > k) cur--; if (x && x.file) fDel(x.file); saveS(); edDraw(); return;
    }
  }
  window.offBgmOpen = open;

  if (SOLO) {
    var go = function () { open(); var ov = $('bgm-ed'); if (ov) ov.style.background = 'none'; };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
    return;
  }
  // 위쪽 줄 버튼 (GM)
  setInterval(function () {
    var ag = document.querySelector('.top-bar .action-group'); if (!ag) return;
    var b = $('off-bgm-btn');
    if (!b) { b = document.createElement('button'); b.id = 'off-bgm-btn'; b.className = 'btn btn-secondary'; b.title = '배경음악 (이 노트북에서 틀어요)'; b.textContent = '♪ 음악'; b.style.cssText = 'padding:2px 8px;font-weight:700;align-items:center;white-space:nowrap'; b.onclick = open; var g = $('off-brk-btn') || $('gmcast-btn'); if (g && g.parentNode) g.parentNode.insertBefore(b, g.nextSibling); else ag.insertBefore(b, ag.firstChild); }
    b.style.display = O.gm() ? 'inline-flex' : 'none';
  }, 1500);
})();
