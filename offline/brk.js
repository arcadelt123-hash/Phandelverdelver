/* ===== 오프라인 저널: 쉬는 시간 시계 =====
   GM이 「쉬는 시간」에서 몇 시부터 몇 시까지 정하면 모든 화면(GM · PL)에 시계가 떠서 돌아가요.
   - 미리 정해 두면 시작 시각에 알림 (종소리 + 화면)
   - 끝나는 시각에 알림
   실시간 칸 chat/~offbrk 로 보내요 (나중에 들어온 기기도 받아요). GM 메세지 버튼은 이걸로 바꿔요. */
(function () {
  'use strict';
  var O = window.__off; if (!O) { console.error('offline.js 먼저'); return; }
  var $ = function (id) { return document.getElementById(id); };
  var E = O.E, B = null;   // 지금 쉬는 시간 { id, from, to, at }
  var css = document.createElement('style'); document.head.appendChild(css);
  css.textContent = [
    '.top-bar #gmcast-btn{display:none!important}',
    '#brk-pill{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:9900;display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:20px;background:#2d4a6b;color:#fff8e6;font:700 14px "Noto Sans KR",sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.35);cursor:pointer;white-space:nowrap}',
    '#brk-pill.soon{background:#6b5536}',
    'body.off-gd #brk-pill{top:auto;bottom:10px}',
    '#brk-pill b{font:800 20px/1 ui-monospace,Menlo,monospace;letter-spacing:1px}',
    '#brk-pill small{font-weight:600;opacity:.8}',
    '#brk-big{position:fixed;inset:0;z-index:99990;background:rgba(10,6,2,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff3d6;font-family:"Noto Sans KR",sans-serif;cursor:pointer;text-align:center}',
    '#brk-big .t{font:800 clamp(28px,6vw,64px)/1.3 "Noto Sans KR",sans-serif}',
    '#brk-big .c{font:800 clamp(60px,16vw,180px)/1 ui-monospace,Menlo,monospace;margin:2vmin 0}',
    '#brk-big .s{font-size:14px;opacity:.65}',
    '#brk-ed{position:fixed;inset:0;z-index:99980;background:rgba(20,12,4,.5);display:flex;align-items:center;justify-content:center}',
    '#brk-ed .w{background:#fbf3df;color:#3b2a14;border:2px solid #b8893a;border-radius:12px;padding:14px;width:min(400px,94vw);font:14px "Noto Sans KR",sans-serif;display:flex;flex-direction:column;gap:10px}',
    '#brk-ed .r{display:flex;gap:6px;align-items:center;flex-wrap:wrap}',
    '#brk-ed input{border:1px solid #c9bb98;border-radius:6px;padding:6px;font:16px sans-serif;background:#fffaf0}',
    '#brk-ed button{border:1px solid #c9b48a;background:#fff9ec;border-radius:8px;padding:6px 12px;font:700 13px sans-serif;cursor:pointer;color:#3b2a14}',
    '#brk-ed button.go{background:#2d4a6b;color:#fff;border-color:#2d4a6b}',
    '#brk-ed .m{font-size:12px;color:#7a6a50}'
  ].join('\n');

  function hm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function mmss(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); s = s % 60; return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + s).slice(-2); }
  function atToday(v, after) {   // "HH:MM" → 오늘 그 시각 (after 보다 이르면 다음 날)
    var p = String(v || '').split(':'); if (p.length < 2) return null;
    var d = new Date(); d.setHours(+p[0], +p[1], 0, 0); var t = d.getTime();
    if (after != null && t <= after) t += 864e5; return t;
  }
  function done(kind) { try { var k = 'off_brk_' + kind + '_' + B.id; if (localStorage.getItem(k)) return true; localStorage.setItem(k, '1'); } catch (e) {} return false; }
  function ring(n) { for (var i = 0; i < (n || 1); i++) setTimeout(function () { try { presBell(true); } catch (e) {} }, i * 900); }
  function big(title, sub, live) {
    var o = $('brk-big'); if (o) o.remove(); o = document.createElement('div'); o.id = 'brk-big';
    o.innerHTML = '<div class="t">' + E(title) + '</div>' + (live ? '<div class="c" id="brk-c"></div>' : '') + '<div class="s">' + E(sub || '') + '</div><div class="s" style="margin-top:3vmin">화면을 누르면 닫혀요</div>';
    o.onclick = function () { o.remove(); }; document.body.appendChild(o); tick();
  }

  function tick() {
    var now = Date.now(), p = $('brk-pill');
    if (!B || !B.to || now >= B.to + 1000) {
      if (B && B.to && now >= B.to && now - B.to < 10 * 60 * 1000 && !done('end')) { ring(3); big('쉬는 시간 끝!', hm(B.from) + ' – ' + hm(B.to) + ' · 다시 시작해요'); try { O.toast('쉬는 시간이 끝났어요'); } catch (e) {} }
      if (p) p.remove(); var c0 = $('brk-c'); if (c0) c0.remove(); return;
    }
    if (!p) { p = document.createElement('div'); p.id = 'brk-pill'; p.title = '누르면 크게 보기'; p.onclick = function () { big('쉬는 시간', hm(B.from) + ' – ' + hm(B.to), true); }; document.body.appendChild(p); }
    var soon = now < B.from;
    if (!soon && B.pre && now - B.from < 10 * 60 * 1000 && !done('start')) { ring(2); big('쉬는 시간 시작!', hm(B.from) + ' – ' + hm(B.to) + ' · ' + hm(B.to) + '에 다시 모여요', true); }
    p.classList.toggle('soon', soon);
    p.innerHTML = soon ? '쉬는 시간 <small>' + hm(B.from) + ' – ' + hm(B.to) + '</small> <b>' + mmss(B.from - now) + '</b><small>뒤 시작</small>'
      : '쉬는 시간 <b>' + mmss(B.to - now) + '</b><small>' + hm(B.to) + '까지</small>';
    var c = $('brk-c'); if (c) c.textContent = soon ? mmss(B.from - now) : mmss(B.to - now);
  }
  setInterval(tick, 1000);

  function send(o) {
    if (!O.gm()) return;
    O.liveSet('brk', o || { id: '', from: 0, to: 0 }).then(function (ok) { if (ok) O.toast(o ? '쉬는 시간을 모두의 화면에 띄웠어요' : '쉬는 시간을 끝냈어요'); });
    B = o && o.to ? o : null; tick();
  }
  function open() {
    if (!O.gm()) return;
    var ov = $('brk-ed'); if (ov) ov.remove(); ov = document.createElement('div'); ov.id = 'brk-ed';
    var now = Date.now(), f0 = B ? B.from : now, t0 = B ? B.to : now + 10 * 60000;
    ov.innerHTML = '<div class="w"><b style="font-size:16px">쉬는 시간</b><div class="m">정한 시간 동안 모든 화면(PL 포함)에 시계가 떠요. 끝나는 시각에 종이 울려요. 미리 정해 두면 시작할 때도 울려요.</div>'
      + '<div class="r"><button data-q="5">지금부터 5분</button><button data-q="10">10분</button><button data-q="15">15분</button><button data-q="20">20분</button></div>'
      + '<div class="r"><input id="brk-f" type="time" value="' + hm(f0) + '"> 부터 <input id="brk-t" type="time" value="' + hm(t0) + '"> 까지</div>'
      + '<div class="r"><button class="go" data-a="set">이 시간으로 정하기</button>' + (B ? '<button data-a="stop">쉬는 시간 끝내기</button>' : '') + '<span style="flex:1"></span><button data-a="x">닫기</button></div></div>';
    document.body.appendChild(ov);
    ov.onclick = function (e) {
      if (e.target === ov) return ov.remove();
      var b = e.target.closest('button'); if (!b) return;
      try { bellUnlock(); } catch (er) {}
      if (b.dataset.q) { var n = Date.now(); send({ id: n.toString(36), from: n, to: n + b.dataset.q * 60000, pre: false, at: n }); ov.remove(); return; }
      if (b.dataset.a === 'x') return ov.remove();
      if (b.dataset.a === 'stop') { try { localStorage.setItem('off_brk_end_' + B.id, '1'); } catch (er) {} send(null); ov.remove(); return; }
      if (b.dataset.a === 'set') {
        var n2 = Date.now(), f = atToday($('brk-f').value, null), t = f != null ? atToday($('brk-t').value, f) : null;
        if (f == null || t == null) return O.toast('시간을 넣어 주세요');
        if (f < n2 - 12 * 3600e3) f += 864e5, t += 864e5;   // 이미 한참 지난 시각이면 내일로
        if (t <= n2) return O.toast('끝나는 시각이 이미 지났어요');
        send({ id: n2.toString(36), from: f, to: t, pre: f > n2 + 30000, at: n2 }); ov.remove();
      }
    };
  }
  window.offBrkOpen = open;

  // 실시간으로 받기 (나중에 들어와도 지금 값을 받아요)
  var n = 0, iv = setInterval(function () {
    if (!(window.__fbx && __fbx.ok && __fbx.ok())) { if (++n > 600) clearInterval(iv); return; }
    clearInterval(iv);
    __fbx.watch('chat/~offbrk', function (v) { var o = null; try { o = v && v.t ? JSON.parse(v.t) : null; } catch (e) {} B = o && o.to ? o : null; tick(); });
  }, 1000);

  // 위쪽 줄 버튼 (GM) · GM 메세지 자리에
  var t2 = setInterval(function () {
    var ag = document.querySelector('.top-bar .action-group'); if (!ag) return;
    var b = $('off-brk-btn');
    if (!b) { b = document.createElement('button'); b.id = 'off-brk-btn'; b.className = 'btn btn-secondary'; b.title = '쉬는 시간 시계 (모든 화면에 떠요)'; b.textContent = '쉬는 시간'; b.style.cssText = 'padding:2px 8px;font-weight:700;align-items:center;white-space:nowrap'; b.onclick = open; var g = $('gmcast-btn'); if (g && g.parentNode) g.parentNode.insertBefore(b, g); else ag.insertBefore(b, ag.firstChild); }
    b.style.display = O.gm() ? 'inline-flex' : 'none';
  }, 1500);
})();
