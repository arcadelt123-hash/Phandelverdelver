/* ===== 오프라인 저널: 노트북 화면 (GM, 넓은 화면만) =====
   전투 · 인카운터 · 파티 현황 · 한눈에 · PC 시트 · 자료실 · 주사위 를 판(칸)으로 나눠
   필요한 것만 켜서 한 화면에 나란히 놓아요. 칸마다 켜기/끄기, 순서 옮기기, 넓게/좁게.
   설정은 이 기기에 저장 (off_gd). 휴대폰(좁은 화면)에서는 쓰지 않아요.
   table.js 의 window.offDeskApi 를 써요. */
(function () {
  'use strict';
  var O = window.__off, A = window.offDeskApi;
  if (!O || !A) { console.error('offline.js · table.js 먼저'); return; }
  var $ = function (id) { return document.getElementById(id); };
  var E = O.E;
  // 칸: [키, 이름, 띄울 판 id (없으면 여기서 그림)]
  var P = [['cb', '전투', 'cb-ov'], ['enc', '인카운터', 'enc-pane'], ['party', '파티 현황', ''], ['desk', '한눈에', ''], ['sheet', 'PC 시트', 'ch-ov'], ['lib', '자료실', 'lib-ov'], ['dice', '주사위', 'dice-ov'], ['plm', 'PL 메뉴', 'hide-ov'], ['bgm', '음악', 'bgm-ed'], ['skin', '꾸미기', 'skin-ed']];
  function pk(k) { return P.find(function (x) { return x[0] === k; }); }
  var DEF = { on: ['cb', 'desk'], order: P.map(function (x) { return x[0]; }), w: { desk: 2, sheet: 1.5, dice: 1.3 } };
  function cfg() {
    var c; try { c = JSON.parse(localStorage.getItem('off_gd') || 'null'); } catch (e) {}
    c = c || JSON.parse(JSON.stringify(DEF)); c.on = c.on || []; c.w = c.w || {}; c.pos = c.pos || {};
    c.order = (c.order || []).filter(pk); P.forEach(function (x) { if (c.order.indexOf(x[0]) < 0) c.order.push(x[0]); });
    c.on = c.order.filter(function (k) { return c.on.indexOf(k) >= 0; });
    return c;
  }
  var C = cfg();
  function saveC() { try { localStorage.setItem('off_gd', JSON.stringify(C)); } catch (e) {} }
  var ON = false;

  var css = document.createElement('style'); document.head.appendChild(css);
  css.textContent = [
    '#gm-desk{position:fixed;inset:0;z-index:9300;background:#d9ccad;display:none;flex-direction:column;font:14px "Noto Sans KR",sans-serif;color:#2b1d0e}',
    'body.off-gd #gm-desk{display:flex}',
    'body.off-gd{overflow:hidden}',
    '#gm-desk .gd-bar{display:flex;align-items:center;gap:6px;padding:6px 10px;background:#6d1f2a;color:#fff8e6;flex:none;flex-wrap:wrap}',
    '#gm-desk .gd-bar b{font:bold 16px Georgia,"Noto Serif KR",serif;margin-right:6px}',
    '#gm-desk .gd-bar .t{border:1px solid #b0892a;border-radius:16px;background:rgba(255,248,230,.12);color:#fff8e6;font:bold 13.5px sans-serif;padding:4px 12px;min-height:32px;cursor:pointer}',
    '#gm-desk .gd-bar .t.on{background:#fff8e6;color:#6d1f2a}',
    '#gm-desk .gd-bar .sp{flex:1}',
    '#gm-desk .gd-bar .x{border:1px solid #fff8e6;border-radius:6px;background:transparent;color:#fff8e6;font:bold 13px sans-serif;padding:4px 10px;min-height:32px;cursor:pointer}',
    '#gm-desk .gd-cols{flex:1;display:flex;gap:6px;padding:6px;overflow-x:auto;overflow-y:hidden;min-height:0}',
    '#gm-desk .gd-cc{display:flex;flex-direction:column;gap:6px;flex-basis:0;min-height:0}',
    '#gm-desk .gd-cc>.gd-col{flex:1 1 0;min-width:0}',
    '#gm-desk .gd-col.fl{position:absolute;resize:both;min-width:260px;min-height:180px;box-shadow:0 8px 28px rgba(0,0,0,.45);border-width:2px}',
    '#gm-desk .gd-col.drag{opacity:.45}',
    '#gm-desk .gd-h .gd-g{color:#9a8660;font-size:15px;padding:0 2px}',
    '#gm-desk .gd-h{cursor:grab;touch-action:none;user-select:none}',
    '#gd-hint{position:fixed;z-index:9999;pointer-events:none;background:rgba(176,137,42,.35);border:2px dashed #6d1f2a;border-radius:8px;color:#6d1f2a;font:bold 14px sans-serif;display:none;align-items:center;justify-content:center;text-align:center;padding:4px}',
    '#gm-desk .gd-col{display:flex;flex-direction:column;min-width:230px;flex-basis:0;background:#ebe3d0;border:1px solid #b0892a;border-radius:8px;overflow:hidden;box-shadow:0 1px 5px rgba(0,0,0,.2)}',
    '#gm-desk .gd-col.flash{animation:gdf 1s}@keyframes gdf{0%{box-shadow:0 0 0 4px #b0892a}100%{box-shadow:0 1px 5px rgba(0,0,0,.2)}}',
    '#gm-desk .gd-h{display:flex;align-items:center;gap:3px;padding:3px 6px;background:#f1e8d4;border-bottom:1px solid #b5a88a;flex:none}',
    '#gm-desk .gd-h b{flex:1;font:bold 14px Georgia,"Noto Serif KR",serif;color:#6d1f2a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#gm-desk .gd-h button{border:1px solid #b5a88a;border-radius:5px;background:#f8f3e6;color:#2b1d0e;font:bold 12px sans-serif;min-width:26px;height:26px;padding:0 5px;cursor:pointer}',
    '#gm-desk .gd-b{flex:1;min-height:0;position:relative;overflow:hidden;display:flex;flex-direction:column}',
    '#gm-desk .gd-own{flex:1;overflow-y:auto;padding:8px}',
    // 원래 떠 있던 판을 칸 안에 붙이기
    '#gm-desk .gd-b>.tb-ov{position:static;inset:auto;display:flex;flex:1;min-height:0;background:none;align-items:stretch;justify-content:stretch;z-index:auto}',
    '#gm-desk .gd-b>.tb-ov>.w{width:auto;flex:1;max-height:none;height:auto;border-radius:0;box-shadow:none;padding-bottom:16px}',
    '#gm-desk .gd-b>#enc-pane{position:static;display:flex;flex:1;min-height:0;width:auto;border:0;box-shadow:none;z-index:auto}',
    '#gm-desk .gd-b>#ch-ov{position:static;display:block;flex:1;min-height:0;inset:auto;z-index:auto}',
    '#gm-desk .gm-nav,#gm-desk .gd-b [data-close],#gm-desk #enc-pane .eh [data-x],#gm-desk #ch-ov .ch-x,#gm-desk .desk-btn{display:none!important}',
    '#gm-desk #enc-pane .eh{display:none}',
    '#gm-desk .gd-own .dk{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}',
    '#gm-desk .gd-empty{margin:auto;text-align:center;color:#6b5536;font:15px Georgia,"Noto Serif KR",serif;padding:30px}',
    // 점검: 좁은 판(노트북 1200px대)에서 전투 순서 이름이 0px로 사라지고 버튼 글자가 세로로 쪼개지던 것 → 이름 한 줄, HP·버튼은 다음 줄
    '#gm-desk .gd-col{container-type:inline-size}',
    '#gm-desk .tv .r .x,#gm-desk #enc-pane button{white-space:nowrap}',
    '@container (max-width:340px){#gm-desk .tv .r{flex-wrap:wrap;row-gap:0}#gm-desk .tv .r .n{flex:1 1 calc(100% - 46px)}}'
  ].join('\n');
  // 시트(#ch-ov) 모양을 '파티 현황' · '한눈에' 칸(.gd-ch)에도 똑같이
  var cloned = false;
  function cloneCss() {
    if (cloned) return; cloned = true; var t = '';
    document.querySelectorAll('style').forEach(function (s) { if (s !== css && s.textContent.indexOf('#ch-ov') >= 0) t += s.textContent.replace(/#ch-ov/g, '.gd-ch') + '\n'; });
    t += '#gm-desk .gd-ch{position:static!important;display:block!important;inset:auto!important;z-index:auto!important;bottom:auto!important}';
    var s2 = document.createElement('style'); s2.textContent = t; document.head.appendChild(s2);
  }

  function root() {
    var r = $('gm-desk'); if (r) return r;
    r = document.createElement('div'); r.id = 'gm-desk';
    r.innerHTML = '<div class="gd-bar"></div><div class="gd-cols"></div>';
    document.body.appendChild(r); return r;
  }
  function bar() {
    var b = root().querySelector('.gd-bar');
    b.innerHTML = '<b>노트북 화면</b>' + C.order.map(function (k) { return '<button class="t' + (C.on.indexOf(k) >= 0 ? ' on' : '') + '" data-gt="' + k + '" title="눌러서 켜기·끄기">' + pk(k)[1] + '</button>'; }).join('')
      + '<span class="sp"></span><button class="x" data-gbk="1" title="쉬는 시간 시계 (모든 화면에 떠요)">쉬는 시간</button><button class="x" data-gx="1" title="노트북 화면을 끄고 원래 화면으로">원래 화면으로</button>';
    b.querySelectorAll('[data-gt]').forEach(function (x) { x.onclick = function () { var k = x.dataset.gt; if (C.on.indexOf(k) >= 0) hide(k); else show(k); }; });
    b.querySelector('[data-gx]').onclick = function () { A.deskSet(false); };
    b.querySelector('[data-gbk]').onclick = function () { window.offBrkOpen && window.offBrkOpen(); };
  }

  // 떠 있는 판 열기 (칸에 넣기 전에 만들어 둬요)
  function ensure(k) {
    if (k === 'cb' && !A.isOpen('cb-ov')) A.cbOpen();
    else if (k === 'lib' && !A.isOpen('lib-ov')) A.libOpen();
    else if (k === 'dice' && !A.isOpen('dice-ov')) A.diceOpen();
    else if (k === 'plm' && !A.isOpen('hide-ov')) A.hideOpen();
    else if (k === 'bgm' && !$('bgm-ed')) { if (window.offBgmOpen) window.offBgmOpen(); }
    else if (k === 'skin' && !$('skin-ed')) { if (window.offSkinOpen) window.offSkinOpen(null, true); }
    else if (k === 'enc') { var p = $('enc-pane'); if (!(p && p.classList.contains('open')) && window.offEncOpen) window.offEncOpen(); }
    else if (k === 'sheet') { var c = $('ch-ov'); if (!(c && c.classList.contains('open'))) { var L = O.pcs(); chOpen0(L.length ? (lastPc && O.pcById(lastPc) ? lastPc : L[0].id) : '__party'); } }
  }
  function parkAll() { P.forEach(function (x) { var el = x[2] && $(x[2]); if (el && el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('gd-b')) document.body.appendChild(el); }); }
  // 칸 자리: C.pos[k] = 없음(나란히) | {m:'b', p:위 칸} (다른 칸 아래에 붙음) | {m:'f', x,y,w,h,z} (팝업처럼 떠 있음)
  function pos(k) { var q = C.pos && C.pos[k]; if (q && q.m === 'b' && (q.p === k || C.on.indexOf(q.p) < 0 || (C.pos[q.p] && C.pos[q.p].m))) q = null; return q || null; }
  function rootOf(k) { var q = pos(k); return q && q.m === 'b' ? q.p : k; }
  function setPos(k, q) { C.pos = C.pos || {}; if (q) C.pos[k] = q; else delete C.pos[k]; }
  function panel(k, ctl) {
    var x = pk(k), col = document.createElement('div'); col.className = 'gd-col'; col.dataset.k = k;
    col.innerHTML = '<div class="gd-h" title="제목을 끌어서 옮겨요 · 다른 판 옆(왼쪽·오른쪽)이나 아래에 놓거나, 빈 곳에 놓으면 팝업처럼 떠요"><span class="gd-g">⠿</span><b>' + x[1] + '</b>' + ctl + '<button data-gc="1" title="이 판 끄기">✕</button></div><div class="gd-b"></div>';
    var b = col.querySelector('.gd-b');
    if (x[2]) { ensure(k); var el = $(x[2]); if (el) b.appendChild(el); }
    else { b.innerHTML = '<div class="gd-own gd-ch"></div>'; drawOwn(k, b.firstChild); if (keep[k]) b.firstChild.scrollTop = keep[k]; }
    col.querySelector('[data-gc]').onclick = function () { hide(k); };
    col.querySelectorAll('[data-gm]').forEach(function (m) { m.onclick = function () { move(k, +m.dataset.gm); }; });
    col.querySelectorAll('[data-gw]').forEach(function (m) { m.onclick = function () { C.w[k] = Math.max(0.6, Math.min(4, Math.round(((C.w[k] || 1) + 0.4 * m.dataset.gw) * 10) / 10)); saveC(); layout(); }; });
    var fl = col.querySelector('[data-gf]'); if (fl) fl.onclick = function () { floatAt(k, null); };
    var dk = col.querySelector('[data-gd]'); if (dk) dk.onclick = function () { setPos(k, null); saveC(); layout(); flash(k); };
    col.querySelectorAll('[data-gz]').forEach(function (m) { m.onclick = function () { zMove(k, +m.dataset.gz); }; });
    drag(col, k);
    return col;
  }
  var keep = {};
  function layout() {
    if (!ON) return;
    var r = root(), cols = r.querySelector('.gd-cols');
    keep = {}; r.querySelectorAll('.gd-col').forEach(function (c) { var b = c.querySelector('.gd-own'); if (b) keep[c.dataset.k] = b.scrollTop; });
    parkAll(); cols.innerHTML = ''; r.querySelectorAll('.gd-col.fl').forEach(function (c) { c.remove(); });
    if (!C.on.length) cols.innerHTML = '<div class="gd-empty">위에서 보고 싶은 판을 눌러 켜 주세요.<br>여러 개 켜면 옆으로 나란히 놓여요.<br>판 제목을 끌어서 순서를 바꾸거나, 다른 판 아래에 붙이거나, 빈 곳에 놓아 팝업처럼 띄울 수 있어요.</div>';
    var roots = C.on.filter(function (k) { return !pos(k); });
    roots.forEach(function (k, i) {
      var st = C.on.filter(function (m) { return rootOf(m) === k && !(pos(m) && pos(m).m === 'f'); });
      var cc = document.createElement('div'); cc.className = 'gd-cc';
      var w = C.w[k] || 1; cc.style.flexGrow = w; cc.style.minWidth = Math.round(230 * Math.min(w, 1.3)) + 'px';
      cols.appendChild(cc);
      st.forEach(function (m, j) {
        var ctl = (j === 0 ? (i > 0 ? '<button data-gm="-1" title="왼쪽으로">◀</button>' : '') + (i < roots.length - 1 ? '<button data-gm="1" title="오른쪽으로">▶</button>' : '')
          + '<button data-gw="-1" title="좁게">−</button><button data-gw="1" title="넓게">+</button>'
          : '<button data-gd="1" title="아래에서 떼어 따로 한 줄로">↥</button><button data-gw="-1" title="낮게">−</button><button data-gw="1" title="높게">+</button>')
          + '<button data-gf="1" title="팝업처럼 띄우기">⧉</button>';
        var p = panel(m, ctl); if (j > 0) p.style.flexGrow = C.w[m] || 1; cc.appendChild(p);
      });
    });
    var fz = C.on.filter(function (k) { var q = pos(k); return q && q.m === 'f'; }).sort(function (a, b) { return (C.pos[a].z || 0) - (C.pos[b].z || 0); });
    fz.forEach(function (k, i) {
      var q = C.pos[k]; q.z = i + 1;
      var p = panel(k, '<button data-gz="-1" title="다른 팝업 뒤로">▽</button><button data-gz="1" title="맨 앞으로">△</button><button data-gd="1" title="다시 칸에 붙이기">⤓</button>');
      p.classList.add('fl'); fit(q);
      p.style.cssText = 'left:' + q.x + 'px;top:' + q.y + 'px;width:' + q.w + 'px;height:' + q.h + 'px;z-index:' + (20 + q.z);
      p.addEventListener('pointerdown', function () { if ((C.pos[k] || {}).z !== fz.length) zMove(k, 9, true); }, true);
      r.appendChild(p);
      if (window.ResizeObserver) { var t0 = 0; new ResizeObserver(function () { clearTimeout(t0); t0 = setTimeout(function () { var qq = C.pos[k]; if (!qq || qq.m !== 'f' || !p.isConnected) return; qq.w = p.offsetWidth; qq.h = p.offsetHeight; saveC(); }, 300); }).observe(p); }
    });
    bar();
  }
  function fit(q) { var W = innerWidth, H = innerHeight; q.w = Math.max(260, Math.min(q.w || 460, W - 20)); q.h = Math.max(180, Math.min(q.h || 440, H - 60)); q.x = Math.max(0, Math.min(q.x == null ? (W - q.w) / 2 : q.x, W - 80)); q.y = Math.max(40, Math.min(q.y == null ? 90 : q.y, H - 40)); }
  function floatAt(k, xy) {
    var el = document.querySelector('#gm-desk .gd-col[data-k="' + k + '"]'), q = { m: 'f', w: 460, h: 440 };
    if (el) { q.w = Math.max(320, Math.min(560, el.offsetWidth)); q.h = Math.max(300, Math.min(520, el.offsetHeight)); }
    if (xy) { q.x = xy[0] - 60; q.y = xy[1] - 14; } else { var n = C.on.filter(function (m) { return (pos(m) || {}).m === 'f'; }).length; q.x = innerWidth - q.w - 30 - n * 30; q.y = 70 + n * 30; }
    // 이 판 아래 붙어 있던 판은 이 판이 있던 자리를 이어받아요
    var kids = C.on.filter(function (m) { var p = pos(m); return p && p.m === 'b' && p.p === k; });
    if (kids.length) { setPos(kids[0], null); kids.slice(1).forEach(function (m) { setPos(m, { m: 'b', p: kids[0] }); }); }
    q.z = 99; setPos(k, q); saveC(); layout();
  }
  function zMove(k, d, quiet) {
    var fz = C.on.filter(function (m) { return (pos(m) || {}).m === 'f'; }).sort(function (a, b) { return C.pos[a].z - C.pos[b].z; });
    var i = fz.indexOf(k); if (i < 0) return; fz.splice(i, 1);
    fz.splice(d > 1 ? fz.length : Math.max(0, Math.min(fz.length, i + d)), 0, k);
    fz.forEach(function (m, j) { C.pos[m].z = j + 1; var e = document.querySelector('#gm-desk .gd-col.fl[data-k="' + m + '"]'); if (e) e.style.zIndex = 21 + j; });
    saveC();
  }
  // 끌어 놓기: 나란히 놓인 판은 다른 판의 왼쪽·오른쪽(순서) 또는 위·아래(붙이기)에, 빈 곳이면 팝업으로
  var hint = null;
  function hintAt(rc, z) {
    if (!hint) { hint = document.createElement('div'); hint.id = 'gd-hint'; root().appendChild(hint); }
    if (!rc) { hint.style.display = 'none'; return; }
    var x = rc.left, y = rc.top, w = rc.width, h = rc.height;
    if (z === 'L') w = w * 0.3; else if (z === 'R') { x += w * 0.7; w *= 0.3; } else if (z === 'T') h *= 0.4; else if (z === 'B') { y += h * 0.6; h *= 0.4; }
    hint.style.cssText = 'display:block;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px';
    hint.textContent = { L: '여기 왼쪽에', R: '여기 오른쪽에', T: '이 판 위에 붙이기', B: '이 판 아래에 붙이기', F: '팝업으로 띄우기' }[z] || '';
  }
  function drag(col, k) {
    var h = col.querySelector('.gd-h');
    h.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('button')) return;
      var fl = col.classList.contains('fl'), sx = e.clientX, sy = e.clientY, ox = col.offsetLeft, oy = col.offsetTop, go = false, tgt = null, zn = null;
      e.preventDefault();
      function mv(ev) {
        var dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!go && Math.abs(dx) + Math.abs(dy) < 6) return; go = true;
        if (fl) { col.style.left = Math.max(-col.offsetWidth + 80, Math.min(innerWidth - 80, ox + dx)) + 'px'; col.style.top = Math.max(0, Math.min(innerHeight - 30, oy + dy)) + 'px'; return; }
        col.classList.add('drag'); tgt = null; zn = null;
        var un = document.elementFromPoint(ev.clientX, ev.clientY), t = un && un.closest && un.closest('#gm-desk .gd-col');
        if (t && t !== col && !t.classList.contains('fl')) {
          var rc = t.getBoundingClientRect(), fx = (ev.clientX - rc.left) / rc.width, fy = (ev.clientY - rc.top) / rc.height;
          zn = fx < 0.25 ? 'L' : fx > 0.75 ? 'R' : fy < 0.5 ? 'T' : 'B'; tgt = t.dataset.k; hintAt(rc, zn);
        } else if (t === col) { hintAt(null); }
        else { zn = 'F'; hintAt({ left: ev.clientX - 60, top: ev.clientY - 14, width: 220, height: 60 }, 'F'); }
      }
      function up(ev) {
        removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
        col.classList.remove('drag'); hintAt(null);
        if (!go) return;
        if (fl) { var q = C.pos[k]; if (q) { q.x = col.offsetLeft; q.y = col.offsetTop; saveC(); } return; }
        if (zn === 'F') return floatAt(k, [ev.clientX, ev.clientY]);
        if (tgt) drop(k, tgt, zn);
      }
      addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
  }
  function drop(k, t, z) {
    var kids = C.on.filter(function (m) { var p = pos(m); return p && p.m === 'b' && p.p === k; });
    var rt = rootOf(t); if (rt === k) rt = t;
    var i = C.on.indexOf(k); C.on.splice(i, 1);
    if (z === 'L' || z === 'R') {
      // 나란히: 대상 줄(맨 위 판) 앞뒤로. 이 판 아래 붙은 판도 같이 가요.
      setPos(k, null); kids.forEach(function (m) { setPos(m, { m: 'b', p: k }); });
      var grp = C.on.filter(function (m) { return rootOf(m) === rt; }), at = z === 'L' ? C.on.indexOf(grp[0]) : C.on.indexOf(grp[grp.length - 1]) + 1;
      C.on.splice(at, 0, k);
    } else {
      // 위·아래 붙이기: 대상 판 바로 앞/뒤, 같은 줄에
      if (kids.length) kids.forEach(function (m) { setPos(m, { m: 'b', p: rt }); });
      if (t === rt && z === 'T') { setPos(k, null); setPos(t, { m: 'b', p: k }); C.on.filter(function (m) { var p = pos(m); return p && p.m === 'b' && p.p === t; }).forEach(function (m) { setPos(m, { m: 'b', p: k }); }); }
      else setPos(k, { m: 'b', p: rt });
      var ti = C.on.indexOf(t); C.on.splice(z === 'T' ? ti : ti + 1, 0, k);
    }
    // 켜진 판 순서를 전체 순서에도 반영
    var off = C.order.filter(function (m) { return C.on.indexOf(m) < 0; }); C.order = C.on.concat(off);
    saveC(); layout(); flash(k);
  }
  function move(k, d) {
    var roots = C.on.filter(function (m) { return !pos(m); }), i = roots.indexOf(k), j = i + d; if (i < 0 || j < 0 || j >= roots.length) return;
    var other = roots[j], grp = function (r) { return C.on.filter(function (m) { return rootOf(m) === r && !(pos(m) && pos(m).m === 'f'); }); };
    roots[i] = other; roots[j] = k;
    var on2 = []; roots.forEach(function (r) { on2 = on2.concat(grp(r)); }); C.on.forEach(function (m) { if (on2.indexOf(m) < 0) on2.push(m); });
    C.on = on2; C.order = C.on.concat(C.order.filter(function (m) { return C.on.indexOf(m) < 0; }));
    saveC(); layout();
  }
  function drawOwn(k, box) {
    if (k === 'party') box.innerHTML = window.offBoardHtml ? window.offBoardHtml() : '';
    else box.innerHTML = window.offDeskHtml ? window.offDeskHtml() : '';
    box.querySelectorAll('[data-act="pick"]').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); O.chOpen(b.dataset.v); }; });
    box.querySelectorAll('[data-pc]').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); O.chOpen(b.dataset.pc); }; });
    if (k === 'desk') try { window.offDeskWire && window.offDeskWire(box); } catch (e) { console.error(e); }
  }
  var rT = 0;
  function refresh() {
    if (!ON) return; clearTimeout(rT);
    rT = setTimeout(function () {
      document.querySelectorAll('#gm-desk .gd-own').forEach(function (box) {
        var ae = document.activeElement; if (ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName) && box.contains(ae)) return;
        var col = box.closest('.gd-col'), y = box.scrollTop, open = [];
        box.querySelectorAll('details').forEach(function (d, i) { if (d.open) open.push(i); });
        drawOwn(col.dataset.k, box); box.scrollTop = y;
        var ds = box.querySelectorAll('details'); open.forEach(function (i) { if (ds[i]) ds[i].open = true; });
      });
    }, 120);
  }
  function flash(k) { var c = document.querySelector('#gm-desk .gd-col[data-k="' + k + '"]'); if (!c) return; c.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' }); c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); }
  function show(k) {
    if (!pk(k)) return;
    if (C.on.indexOf(k) < 0) { C.on.push(k); C.on = C.order.filter(function (x) { return C.on.indexOf(x) >= 0; }); saveC(); layout(); }
    else { ensure(k); if (k === 'cb') A.cbOpen(); }   // 이미 켜져 있으면 전투 순서를 새로 그려요 (인카운터에서 넣은 몬스터)
    flash(k);
  }
  function hide(k) {
    var i = C.on.indexOf(k); if (i < 0) return;
    var kids = C.on.filter(function (m) { var p = pos(m); return p && p.m === 'b' && p.p === k; });
    if (kids.length && !pos(k)) { setPos(kids[0], null); kids.slice(1).forEach(function (m) { setPos(m, { m: 'b', p: kids[0] }); }); }
    C.on.splice(i, 1); setPos(k, null); saveC();
    var x = pk(k), el = x[2] && $(x[2]);
    if (el) { document.body.appendChild(el); if (k === 'sheet') chClose0(); else if (k === 'enc') el.classList.remove('open'); else if (k === 'bgm' || k === 'skin') el.remove(); else A.ovClose(x[2]); }
    layout();
  }

  // 시트 열기: 노트북 화면이면 칸으로
  var chOpen0 = O.chOpen, chClose0 = O.chClose, lastPc = null;
  function chOpenW(id) {
    if (ON) {
      if (id === '__party') { show('party'); return; }
      if (id === '__desk') { show('desk'); return; }
      if (id) lastPc = id;
      chOpen0(id); show('sheet'); return;
    }
    return chOpen0(id);
  }
  O.chOpen = chOpenW; window.chOpen = chOpenW;

  function apply(on) {
    on = !!on; if (on === ON) return;
    ON = on; document.body.classList.toggle('off-gd', on);
    if (on) {
      cloneCss(); C = cfg(); root();
      // 원래 떠 있던 판은 닫고 칸으로 옮겨요
      ['bgm-ed', 'skin-ed'].forEach(function (id) { var e = $(id); if (e && !P.some(function (x) { return x[2] === id && C.on.indexOf(x[0]) >= 0; })) e.remove(); });
      ['cb-ov', 'lib-ov', 'dice-ov', 'mon-ov', 'hide-ov'].forEach(function (id) { if (A.isOpen(id) && !P.some(function (x) { return x[2] === id && C.on.indexOf(x[0]) >= 0; })) A.ovClose(id); });
      var c = $('ch-ov'); if (c && c.classList.contains('open') && C.on.indexOf('sheet') < 0) chClose0();
      layout();
    } else {
      parkAll();
      ['cb-ov', 'lib-ov', 'dice-ov', 'hide-ov'].forEach(function (id) { if (A.isOpen(id)) A.ovClose(id); });
      ['bgm-ed', 'skin-ed'].forEach(function (id) { var e = $(id); if (e) e.remove(); });
      var p = $('enc-pane'); if (p) p.classList.remove('open');
      var ch = $('ch-ov'); if (ch && ch.classList.contains('open')) chClose0();
      var r = $('gm-desk'); if (r) r.querySelector('.gd-cols').innerHTML = '';
    }
    try { A.dockSync(); } catch (e) {}
  }
  window.offGd = { apply: apply, show: show, hide: hide, refresh: refresh, on: function () { return ON; } };
  try { A.deskApply(); } catch (e) {}
})();
