/* ===== 오프라인 저널: 인카운터 빌더 (GM만) =====
   enc.js(확장 GM 패널 · GM 보드와 같은 화면)를 오른쪽 판으로 띄워요.
   몬스터: GM 자료실(Roll20 데이터 방에서 가져온 것) + SRD 322종. 파티: D&D Beyond에서 가져온 PC 레벨.
   「넣기」 · 「모두 전투에 넣기」는 전투 순서에 바로 넣어요 (우선권 · 번호 자동). 저장은 이 기기(off_enc). */
(function () {
  'use strict';
  var O = window.__off; if (!O || !window.R20Enc) { console.error('offline.js · enc.js 먼저'); return; }
  var $ = function (id) { return document.getElementById(id); };
  var css = document.createElement('style');
  css.textContent = '#enc-pane{position:fixed;top:0;right:0;bottom:0;width:min(420px,100vw);z-index:9500;background:#ebe3d0;border-left:2px solid #b0892a;box-shadow:-4px 0 14px rgba(0,0,0,.35);display:none;flex-direction:column}'
    + '#enc-pane.open{display:flex}#enc-pane .eh{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#6d1f2a;color:#fff8e6;font:bold 16px Georgia,"Noto Serif KR",serif}'
    + '#enc-pane .eh span{flex:1}#enc-pane .eh button{border:1px solid #b0892a;border-radius:6px;background:#f8f3e6;color:#2b1d0e;padding:3px 10px;font:bold 13px sans-serif;cursor:pointer}'
    + '#enc-pane .eb{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:8px}'
    + '@media(max-width:760px){#enc-pane .enc-root{font-size:14px}#enc-pane .enc-root button{padding:4px 9px}#enc-pane .enc-root input,#enc-pane .enc-root select{font-size:16px}}';
  document.head.appendChild(css);
  var M = null;
  // SRD 능력치 (offline/srd_mon.js, 400KB) — GM일 때만 받아요. 전투 순서에서 SRD 몬스터를 누르면 table.js가 offSrdById로 찾아요.
  var me = document.currentScript, ver = me && /\?v=([^&]+)/.exec(me.src || ''), srdP = null, SI = null, SN = null;
  function srdLoad() {
    if (window.offSrdMon) return Promise.resolve(window.offSrdMon);
    if (!srdP) srdP = new Promise(function (res) { var sc = document.createElement('script'); sc.src = 'offline/srd_mon.js' + (ver ? '?v=' + ver[1] : ''); sc.onload = function () { res(window.offSrdMon || []); }; sc.onerror = function () { srdP = null; res([]); }; document.head.appendChild(sc); });
    return srdP;
  }
  function srdIdx() { if (SI || !window.offSrdMon) return; SI = {}; SN = {}; var nk = function (s) { return String(s || '').toLowerCase().replace(/[\s()]+/g, ''); };
    window.offSrdMon.forEach(function (m) { SI[m.id] = m; SN[nk(m.n)] = m; SN[nk(m.en)] = m; }); SN.__nk = nk; }
  window.offSrdById = function (id) { if (!/^srd:/.test(String(id || ''))) return null; srdIdx(); return SI ? SI[id] || null : null; };
  window.offSrdByName = function (name) { srdIdx(); if (!SN) return null; var k = SN.__nk(name); if (SN[k]) return SN[k]; var s = window.R20Enc.srdOf(name); return s ? SN[SN.__nk(s.en)] || null : null; };
  setTimeout(function () { if (O.gm()) srdLoad(); }, 5000);
  function lib() { var L = (typeof window.offLibMon === 'function' ? window.offLibMon() : []) || [], B = window.offBigList ? window.offBigList() : [], h = {}; L.forEach(function (m) { h[m.id] = 1; }); return B.length ? L.concat(B.filter(function (m) { return !h[m.id]; })) : L; }   // 자료실 + 큰 도감(imp.js)
  function mons() {
    var load = Promise.all([typeof window.offLibLoad === 'function' ? window.offLibLoad(false) : null, window.offBigIdx ? window.offBigIdx(false) : null]);
    return Promise.resolve(load).then(function () {
      var L = lib();
      if (!L.length) return { err: '자료실이 비었거나 아직 못 불러왔어요 (GM으로 로그인해야 해요). 지금은 SRD 몬스터만' };
      return { mons: L.map(function (m) { return { name: m.n, en: m.en || '', cr: m.cr != null && m.cr !== '' ? String(m.cr) : null, id: m.id, hp: Number(m.hp) || null, ac: m.ac }; }) };
    }, function () { return { err: '자료실을 못 불러왔어요. 지금은 SRD 몬스터만' }; });
  }
  function party() {
    return O.pcs().map(function (p) { var c = (p.ddb || {}).c || {}; return { name: p.name || c.name || 'PC', lv: Number(c.lvl) || 1 }; });
  }
  function addFoes(list, open) {
    if (typeof window.offAddMon !== 'function') return '전투 순서를 못 찾았어요. 새로 고쳐 주세요';
    var L = lib(), out = [];
    list.forEach(function (f) {
      var m = L.find(function (x) { return (f.id && x.id === f.id) || x.n === f.name; });
      var sm = m ? null : window.offSrdByName(f.name);
      if (m && m.big && window.offBigFetch) window.offBigFetch([m.id]);   // 큰 도감은 능력치 전체를 미리 받아 둬요
      if (m) window.offAddMon(m, f.n); else if (sm) window.offAddMon(Object.assign({}, sm, { n: f.name }), f.n); else window.offAddFree(f.name, f.n, 0, Number(f.hp) || 0, f.ac);
      out.push(f.name + (f.n > 1 ? ' ×' + f.n : ''));
    });
    if (open && typeof window.offCbOpen === 'function') setTimeout(function () { if (window.offGmGo) window.offGmGo('cb'); else window.offCbOpen(); }, 50);
    return '전투 순서에 넣었어요: ' + out.join(', ') + ' (우선권은 자동으로 굴렸어요)';
  }
  function open() {
    srdLoad();
    if (!O.gm()) return O.toast ? O.toast('GM만 쓸 수 있어요') : null;
    var p = $('enc-pane');
    if (!p) {
      p = document.createElement('div'); p.id = 'enc-pane';
      p.innerHTML = '<div class="eh"><span>인카운터 빌더</span><button data-x="1" title="닫기 (넣은 것은 그대로 남아요)">닫기</button></div><div class="eb"><div></div></div>';
      document.body.appendChild(p); p.querySelector('[data-x]').onclick = function () { p.classList.remove('open'); try { window.offDockSync && offDockSync(); } catch (e) {} };
      M = window.R20Enc.mount(p.querySelector('.eb>div'), {
        srcName: '자료실', loadMons: mons, loadParty: function () { return Promise.resolve(party()); }, partyHint: 'D&D Beyond에서 가져온 PC 레벨로 불러와요',
        addFoes: function (list) { return srdLoad().then(function () { return addFoes(list, list.length > 1); }); },
        get: function () { try { return JSON.parse(localStorage.getItem('off_enc') || 'null'); } catch (e) { return null; } },
        set: function (v) { try { localStorage.setItem('off_enc', JSON.stringify(v)); } catch (e) {} },
        note: function (t) { if (O.toast && /넣었어요/.test(t)) O.toast(t); }
      });
    }
    p.classList.add('open');
  }
  window.offEncOpen = open;
  function go() { if (window.offGmGo) window.offGmGo('enc'); else open(); }   // 전투·파티·자료실·주사위와 한 화면에서 탭으로 오가기 (table.js)
  function btn() {
    var cb = $('off-cb-btn'); if (!cb || $('off-enc-btn')) return !!cb;
    var b = document.createElement('button'); b.id = 'off-enc-btn'; b.className = 'btn btn-secondary'; b.title = '인카운터 빌더 (GM): 몬스터를 찾아 난이도를 보고 전투 순서에 넣어요'; b.textContent = '인카운터';
    b.style.cssText = cb.style.cssText; b.onclick = go; cb.parentNode.insertBefore(b, cb.nextSibling); return true;
  }
  try { if (window.mobBar) window.mobBar.add({ id: 'off-enc', label: '인카운터', gm: true, onClick: go, active: function () { var p = $('enc-pane'); return !!(p && p.classList.contains('open')); } }); } catch (e) {}
  var n = 0, t = setInterval(function () { btn(); var b = $('off-enc-btn'); if (b) b.style.display = O.gm() ? 'inline-flex' : 'none'; if (++n > 2000) clearInterval(t); }, 1500);
})();
