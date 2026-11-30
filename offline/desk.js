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
  var P = [['cb', '전투', 'cb-ov'], ['enc', '인카운터', 'enc-pane'], ['party', '파티 현황', ''], ['desk', '한눈에', ''], ['sheet', 'PC 시트', 'ch-ov'], ['lib', '자료실', 'lib-ov'], ['dice', '주사위', 'dice-ov']];
  function pk(k) { return P.find(function (x) { return x[0] === k; }); }
  var DEF = { on: ['cb', 'desk'], order: P.map(function (x) { return x[0]; }), w: { desk: 2, sheet: 1.5, dice: 1.3 } };
  function cfg() {
    var c; try { c = JSON.parse(localStorage.getItem('off_gd') || 'null'); } catch (e) {}
    c = c || JSON.parse(JSON.stringify(DEF)); c.on = c.on || []; c.w = c.w || {};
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
    '#gm-desk .gd-col{display:flex;flex-direction:column;min-width:230px;flex-basis:0;background:#ebe3d0;border:1px solid #b0892a;border-radius:8px;overflow:hidden;box-shadow:0 1px 5px rgba(0,0,0,.2)}',
    '#gm-desk .gd-col.flash{animation:gdf 1s}@keyframes gdf{0%{box-shadow:0 0 0 4px #b0892a}100%{box-shadow:0 1px 5px rgba(0,0,0,.2)}}',
    '#gm-desk .gd-h{display:flex;align-items:center;gap:3px;padding:3px 6px;background:#f1e8d4;border-bottom:1px solid #b5a88a;flex:none;cursor:default}',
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
    '#gm-desk .gd-empty{margin:auto;text-align:center;color:#6b5536;font:15px Georgia,"Noto Serif KR",serif;padding:30px}'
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
      + '<span class="sp"></span><button class="x" data-gpl="1" title="PL 화면에 보일 메뉴 고르기">PL 메뉴</button><button class="x" data-gx="1" title="노트북 화면을 끄고 원래 화면으로">원래 화면으로</button>';
    b.querySelectorAll('[data-gt]').forEach(function (x) { x.onclick = function () { var k = x.dataset.gt; if (C.on.indexOf(k) >= 0) hide(k); else show(k); }; });
    b.querySelector('[data-gx]').onclick = function () { A.deskSet(false); };
    b.querySelector('[data-gpl]').onclick = function () { A.hideOpen && A.hideOpen(); };
  }

  // 떠 있는 판 열기 (칸에 넣기 전에 만들어 둬요)
  function ensure(k) {
    if (k === 'cb' && !A.isOpen('cb-ov')) A.cbOpen();
    else if (k === 'lib' && !A.isOpen('lib-ov')) A.libOpen();
    else if (k === 'dice' && !A.isOpen('dice-ov')) A.diceOpen();
    else if (k === 'enc') { var p = $('enc-pane'); if (!(p && p.classList.contains('open')) && window.offEncOpen) window.offEncOpen(); }
    else if (k === 'sheet') { var c = $('ch-ov'); if (!(c && c.classList.contains('open'))) { var L = O.pcs(); chOpen0(L.length ? (lastPc && O.pcById(lastPc) ? lastPc : L[0].id) : '__party'); } }
  }
  function parkAll() { P.forEach(function (x) { var el = x[2] && $(x[2]); if (el && el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('gd-b')) document.body.appendChild(el); }); }
  function layout() {
    if (!ON) return;
    var r = root(), cols = r.querySelector('.gd-cols');
    var keep = {}; cols.querySelectorAll('.gd-col').forEach(function (c) { var b = c.querySelector('.gd-own'); if (b) keep[c.dataset.k] = b.scrollTop; });
    parkAll(); cols.innerHTML = '';
    if (!C.on.length) cols.innerHTML = '<div class="gd-empty">위에서 보고 싶은 판을 눌러 켜 주세요.<br>여러 개 켜면 옆으로 나란히 놓여요.</div>';
    C.on.forEach(function (k, i) {
      var x = pk(k), col = document.createElement('div'); col.className = 'gd-col'; col.dataset.k = k;
      var w = C.w[k] || 1; col.style.flexGrow = w; col.style.minWidth = Math.round(230 * Math.min(w, 1.3)) + 'px';
      col.innerHTML = '<div class="gd-h"><b>' + x[1] + '</b>'
        + (i > 0 ? '<button data-gm="-1" title="왼쪽으로">◀</button>' : '') + (i < C.on.length - 1 ? '<button data-gm="1" title="오른쪽으로">▶</button>' : '')
        + '<button data-gw="-1" title="좁게">−</button><button data-gw="1" title="넓게">+</button><button data-gc="1" title="이 판 끄기">✕</button></div><div class="gd-b"></div>';
      cols.appendChild(col);
      var b = col.querySelector('.gd-b');
      if (x[2]) { ensure(k); var el = $(x[2]); if (el) b.appendChild(el); }
      else { b.innerHTML = '<div class="gd-own gd-ch"></div>'; drawOwn(k, b.firstChild); if (keep[k]) b.firstChild.scrollTop = keep[k]; }
      col.querySelector('[data-gc]').onclick = function () { hide(k); };
      col.querySelectorAll('[data-gm]').forEach(function (m) { m.onclick = function () { move(k, +m.dataset.gm); }; });
      col.querySelectorAll('[data-gw]').forEach(function (m) { m.onclick = function () { C.w[k] = Math.max(0.6, Math.min(4, Math.round(((C.w[k] || 1) + 0.4 * m.dataset.gw) * 10) / 10)); saveC(); layout(); }; });
    });
    bar();
  }
  function move(k, d) {
    var i = C.on.indexOf(k), j = i + d; if (j < 0 || j >= C.on.length) return;
    var a = C.on[j]; C.on[j] = k; C.on[i] = a;
    var oi = C.order.indexOf(k), oj = C.order.indexOf(a); C.order[oi] = a; C.order[oj] = k;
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
    var i = C.on.indexOf(k); if (i < 0) return; C.on.splice(i, 1); saveC();
    var x = pk(k), el = x[2] && $(x[2]);
    if (el) { document.body.appendChild(el); if (k === 'sheet') chClose0(); else if (k === 'enc') el.classList.remove('open'); else A.ovClose(x[2]); }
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
      ['cb-ov', 'lib-ov', 'dice-ov', 'mon-ov'].forEach(function (id) { if (A.isOpen(id) && !P.some(function (x) { return x[2] === id && C.on.indexOf(x[0]) >= 0; })) A.ovClose(id); });
      var c = $('ch-ov'); if (c && c.classList.contains('open') && C.on.indexOf('sheet') < 0) chClose0();
      layout();
    } else {
      parkAll();
      ['cb-ov', 'lib-ov', 'dice-ov'].forEach(function (id) { if (A.isOpen(id)) A.ovClose(id); });
      var p = $('enc-pane'); if (p) p.classList.remove('open');
      var ch = $('ch-ov'); if (ch && ch.classList.contains('open')) chClose0();
      var r = $('gm-desk'); if (r) r.querySelector('.gd-cols').innerHTML = '';
    }
    try { A.dockSync(); } catch (e) {}
  }
  window.offGd = { apply: apply, show: show, hide: hide, refresh: refresh, on: function () { return ON; } };
  try { A.deskApply(); } catch (e) {}
})();
