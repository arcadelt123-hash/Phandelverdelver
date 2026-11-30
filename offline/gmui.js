/* ===== 오프라인 저널: GM 위쪽 버튼 두 줄 + PL 화면 꾸미기 =====
   1) 넓은 화면 GM: 글자 버튼(GM 도구 · PL 메뉴 · 쉬는 시간 · 음악 · 꾸미기 …)을 두 줄로 모아요.
   2) 꾸미기: PL에게 보이는 시트 · 전투 순서 · 파티 현황의 바탕 · 카드 모양을 GM이 정해요.
      state.boardTex.offSkin 에 저장 → 모든 기기에 같이 적용돼요. (PC마다 시트 바탕을 따로 정했으면 그게 먼저예요) */
(function () {
  'use strict';
  var O = window.__off; if (!O) { console.error('offline.js 먼저'); return; }
  var $ = function (id) { return document.getElementById(id); };
  var E = O.E;

  /* ---------- 1) 버튼 두 줄 ---------- */
  var PILLS = ['off-desk-btn', 'off-hide-btn', 'off-rev-btn', 'plv-btn', 'gmb-btn', 'off-brk-btn', 'off-bgm-btn', 'off-skin-btn', 'shoplive-btn'];
  var css = document.createElement('style'); document.head.appendChild(css);
  css.textContent = [
    '#off-pills{display:grid;grid-template-rows:auto auto;grid-auto-flow:column;gap:3px 4px;align-items:center;justify-items:stretch}',
    '#off-pills>button{min-height:0!important;height:25px!important;padding:0 9px!important;font-size:12.5px!important;justify-content:center}'
  ].join('\n');
  function pills() {
    var ag = document.querySelector('.top-bar .action-group'); if (!ag) return;
    var box = $('off-pills');
    // 휴대폰 · 좁은 화면: 버튼을 원래 줄로 돌려놔요 (아래 메뉴 「더보기」가 원래 줄에서 버튼을 찾아요)
    if (!O.gm() || innerWidth < 900) {
      if (box) { [].slice.call(box.children).forEach(function (b) { ag.insertBefore(b, box); }); box.style.display = 'none'; }
      return;
    }
    if (!box) { box = document.createElement('div'); box.id = 'off-pills'; }
    box.style.display = '';
    var first = null;
    PILLS.forEach(function (id) { var b = $(id); if (b && b.parentNode === ag && !first) first = b; });
    if (!box.parentNode) ag.insertBefore(box, first || ag.firstChild);
    PILLS.forEach(function (id) { var b = $(id); if (b && b.parentNode !== box) box.appendChild(b); });
    // 순서를 PILLS 대로
    PILLS.forEach(function (id) { var b = $(id); if (b) box.appendChild(b); });
  }

  /* ---------- 2) 꾸미기 ---------- */
  var T = [['sheet', '캐릭터 시트'], ['cb', '전투 순서'], ['party', '파티 현황']];
  var BG = [['', '기본'], ['#efe6d2', '양피지'], ['#f7f3ea', '밝은 종이'], ['#e3e9ef', '하늘'], ['#e6eedf', '숲'], ['#f1e0df', '장미'], ['#d9ccad', '모래'], ['#2b2420', '어두운 나무'], ['#1d2430', '밤']];
  var CARD = [['', '기본'], ['#fffaf0', '크림'], ['#ffffff', '흰색'], ['#f4ecd9', '양피지'], ['#eef3f8', '하늘'], ['#eef5e9', '연두'], ['#fbeeee', '분홍'], ['#3a322b', '어두움'], ['#26303e', '남색 어두움']];
  var LINE = [['', '기본'], ['#dccaa3', '연한 금'], ['#b0892a', '금색'], ['#6d1f2a', '와인'], ['#2d4a6b', '남색'], ['#4a6b3a', '녹색'], ['#6b4a8a', '보라'], ['#444444', '먹색']];
  var RAD = [['', '기본'], ['0', '각지게'], ['5', '조금'], ['14', '둥글게'], ['24', '아주 둥글게']];
  var FONT = [['', '기본']];
  function fonts() { if (FONT.length === 1) { try { MEMO_FONTS.forEach(function (f) { FONT.push([f.f, f.n]); }); } catch (e) { FONT.push(['"Noto Sans KR",sans-serif', '고딕'], ['"Gowun Batang",serif', '바탕']); } } return FONT; }
  // 저널에 이미 있는 무늬(도감 카드 배경) · 사용자가 올린 배경
  var PC = null;
  function pats() {
    if (PC && PC.length) return PC; var L = [];
    try { Object.keys(NOTE_TEX).forEach(function (k) { var x = NOTE_TEX[k]; if (x && x.url && !x.full) L.push({ k: 'nt_' + k, n: x.name, u: x.url, w: 400, dark: !!x.dark }); }); } catch (e) {}
    try { patList().forEach(function (x) { L.push({ k: x.k, n: x.n, u: bgUrl(x), w: x.w || 300 }); }); } catch (e) {}
    return (PC = L);
  }
  // 저널 메모 카드 모양 (찢어진 종이 · 라벨 · 우표 …)
  function shapes() { var L = []; try { Object.keys(NOTE_SHAPE).forEach(function (k) { var x = NOTE_SHAPE[k]; if (x && x.mask) L.push({ k: k, n: x.name, u: x.mask }); }); } catch (e) {} return L; }
  function shapeOf(k) { return shapes().filter(function (x) { return x.k === k; })[0] || null; }
  function patOf(k) { return pats().filter(function (x) { return x.k === k; })[0] || null; }
  function SK() { try { return (state.boardTex || {}).offSkin || {}; } catch (e) { return {}; } }
  function dark(c) { if (!c || c[0] !== '#' || c.length < 7) return false; var r = parseInt(c.substr(1, 2), 16), g = parseInt(c.substr(3, 2), 16), b = parseInt(c.substr(5, 2), 16); return (r * 299 + g * 587 + b * 114) / 1000 < 110; }
  function safeUrl(u) { u = String(u || '').trim(); return /^https:\/\/[^\s"'()\\]+$/.test(u) ? u : ''; }
  // 대상별 선택자
  var SEL = {
    sheet: { bg: '#ch-ov:not(:has(.pb))', card: '#ch-ov:not(:has(.pb)) .card', font: '#ch-ov:not(:has(.pb)) .ch-w', acc: '#ch-ov:not(:has(.pb)) .tabs button.on', out: '#ch-ov:not(:has(.pb)) .ch-w>.tabs button,#ch-ov:not(:has(.pb)) .ch-pcs button:not(.on)' },
    cb: { bg: '#cb-ov>.w', card: '#cb-ov .tv .r,#cb-ov .tv .now,#cb-ov .tv .tt', font: '#cb-ov>.w', acc: '#cb-ov .tv .now', out: '' },
    party: { bg: '#ch-ov:has(.pb),#ch-ov .pb', card: '.pb .pc', font: '.pb', acc: '.pb .ttl', out: '' }
  };
  var skinCss = document.createElement('style'); skinCss.id = 'off-skin-css'; document.head.appendChild(skinCss);
  var lastSig = '';
  function applySkin() {
    var S = SK(), sig = JSON.stringify(S) + pats().length + shapes().length; if (sig === lastSig) return; lastSig = sig;
    var t = '';
    T.forEach(function (x) {
      var k = x[0], s = S[k] || {}, q = SEL[k], img = safeUrl(s.img);
      var pt = s.pat && patOf(s.pat), cp = s.cpat && patOf(s.cpat);
      if (s.bg || img || pt) t += q.bg + '{background:' + (s.bg || '#efe6d2') + (img ? ' url("' + img + '") center/cover fixed' : pt ? ' url("' + pt.u + '") repeat top left/' + Math.round(pt.w / 1.5) + 'px auto' : '') + (k === 'cb' ? '!important' : '') + '}\n';
      if (s.bg && dark(s.bg)) { t += q.bg + '{color:#f3e9d6}\n'; if (q.out) t += q.out + '{color:#f3e9d6!important}\n'; }
      var cs = [];
      if (cp) cs.push('background:' + (s.card || '#fffaf0') + ' url("' + cp.u + '") center/cover!important');
      else if (s.card) cs.push('background:' + s.card + '!important;background-image:none!important');
      if (s.line) cs.push('border-color:' + s.line + '!important');
      if (s.rad !== undefined && s.rad !== '') cs.push('border-radius:' + s.rad + 'px!important');
      if ((s.card && dark(s.card)) || (cp && cp.dark)) cs.push('color:#f3e9d6!important');
      var sh = s.shape && shapeOf(s.shape);
      if (sh) cs.push('-webkit-mask:url("' + sh.u + '") center/100% 100% no-repeat;mask:url("' + sh.u + '") center/100% 100% no-repeat;border-color:transparent!important;box-shadow:none!important;padding:30px 30px!important');
      if (cs.length) t += q.card + '{' + cs.join(';') + '}\n';
      if (sh) t += q.card.split(',').map(function (c) { return c; }).join(',') + '{filter:drop-shadow(0 1px 2px rgba(0,0,0,.25))}\n';
      if ((s.card && dark(s.card)) || (cp && cp.dark)) t += q.card.split(',').map(function (c) { return c + ' *'; }).join(',') + '{color:inherit!important}\n';
      if (s.font) t += q.font + '{font-family:' + s.font + '!important}\n' + q.font.split(',').map(function (c) { return c + ' b,' + c + ' h3,' + c + ' .nm'; }).join(',') + '{font-family:' + s.font + '!important}\n';
      if (s.acc) {
        if (k === 'sheet') t += q.acc + '{color:' + s.acc + '!important;border-color:' + s.acc + '!important}\n';
        else if (k === 'cb') t += q.acc + '{border-left-color:' + s.acc + '!important;border-color:' + s.acc + '!important}\n';
        else t += q.acc + '{background:' + s.acc + '!important}\n.pb .pc{border-left-color:' + s.acc + '!important}\n';
      }
    });
    skinCss.textContent = t;
  }

  var eCss = document.createElement('style'); document.head.appendChild(eCss);
  eCss.textContent = [
    '#skin-ed{position:fixed;inset:0;z-index:99970;background:rgba(20,12,4,.45);display:flex;align-items:center;justify-content:center}',
    '#skin-ed .w{background:#fbf3df;color:#3b2a14;border:2px solid #b8893a;border-radius:12px;padding:12px 14px;width:min(480px,95vw);max-height:90vh;overflow:auto;font:14px "Noto Sans KR",sans-serif;display:flex;flex-direction:column;gap:8px}',
    '#skin-ed .r{display:flex;gap:6px;align-items:center;flex-wrap:wrap}',
    '#skin-ed .lb{font-weight:700;font-size:13px;margin-top:4px}',
    '#skin-ed button{border:1px solid #c9b48a;background:#fff9ec;border-radius:8px;padding:5px 10px;font:700 13px sans-serif;cursor:pointer;color:#3b2a14}',
    '#skin-ed button.on{background:#3b2a14;color:#fff3d6;border-color:#3b2a14}',
    '#skin-ed .sw{display:flex;gap:6px;flex-wrap:wrap}',
    '#skin-ed .sw span{width:30px;height:30px;border-radius:50%;border:2px solid #c9b48a;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:11px;color:#7a6a50}',
    '#skin-ed .sw span.on{outline:3px solid #2d4a6b;outline-offset:2px}',
    '#skin-ed .pg{display:grid;grid-template-columns:repeat(auto-fill,minmax(46px,1fr));gap:5px}',
    '#skin-ed .pg span{height:46px;border-radius:7px;border:2px solid #c9b48a;background-size:cover;background-position:center;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:11px;color:#7a6a50;background-color:#fffaf0}',
    '#skin-ed .pg.sh span i{display:block;width:80%;height:80%;background:#b8893a;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}',
    '#skin-ed .pg span.on{outline:3px solid #2d4a6b;outline-offset:1px}',
    '#skin-ed input{flex:1;min-width:140px;border:1px solid #c9bb98;border-radius:6px;padding:6px;font:14px sans-serif;background:#fffaf0}',
    '#skin-ed .m{font-size:12px;color:#7a6a50}',
    // 노트북 화면 판 안에 넣었을 때
    '#gm-desk .gd-b>#skin-ed,#gm-desk .gd-b>#bgm-ed{position:static;inset:auto;background:none;flex:1;min-height:0;display:flex;align-items:stretch;justify-content:stretch;z-index:auto}',
    '#gm-desk .gd-b>#skin-ed>.w,#gm-desk .gd-b>#bgm-ed>.w{width:auto;flex:1;max-height:none;border:0;border-radius:0}',
    '#gm-desk .gd-b [data-a="x"]{display:none}'
  ].join('\n');
  var cur = 'sheet';
  function skinOpen(k, fromDesk) {
    if (!O.gm()) return; if (k) cur = k;
    if (!fromDesk && window.offGd && window.offGd.on() && !$('skin-ed')) { window.offGd.show('skin'); return; }
    var ov = $('skin-ed'); if (!ov) { ov = document.createElement('div'); ov.id = 'skin-ed'; document.body.appendChild(ov); ov.onclick = onEd; }
    draw();
  }
  function sw(name, L, v) {
    return '<div class="lb">' + name + '</div><div class="sw">' + L.map(function (x, i) { return '<span data-f="' + name + '" data-i="' + i + '" title="' + x[1] + '" class="' + ((v || '') === x[0] ? 'on' : '') + '" style="background:' + (x[0] || 'repeating-linear-gradient(45deg,#fff,#fff 4px,#eee 4px,#eee 8px)') + '">' + (x[0] ? '' : '기본') + '</span>'; }).join('') + '</div>';
  }
  function shg(v) {
    var L = shapes(); if (!L.length) return '';
    return '<div class="lb">카드 모양 <span class="m">(저널 메모 카드 모양)</span></div><div class="pg sh"><span data-p="shape" data-k="" class="' + (v ? '' : 'on') + '">네모</span>'
      + L.map(function (x) { return '<span data-p="shape" data-k="' + E(x.k) + '" title="' + E(x.n) + '" class="' + (v === x.k ? 'on' : '') + '"><i style="-webkit-mask-image:url(&quot;' + E(x.u) + '&quot;);mask-image:url(&quot;' + E(x.u) + '&quot;)"></i></span>'; }).join('') + '</div>';
  }
  function pg(name, key, v) {
    var L = pats(); if (!L.length) return '';
    return '<div class="lb">' + name + ' <span class="m">(도감 카드 꾸미기에 있는 무늬)</span></div><div class="pg"><span data-p="' + key + '" data-k="" class="' + (v ? '' : 'on') + '">없음</span>'
      + L.map(function (x) { return '<span data-p="' + key + '" data-k="' + E(x.k) + '" title="' + E(x.n) + '" class="' + (v === x.k ? 'on' : '') + '" style="background-image:url(&quot;' + E(x.u) + '&quot;)"></span>'; }).join('') + '</div>';
  }
  function btns(name, L, v) { return '<div class="lb">' + name + '</div><div class="r">' + L.map(function (x, i) { return '<button data-f="' + name + '" data-i="' + i + '" class="' + ((v || '') === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  var F = { '바탕색': ['bg', BG], '카드 색': ['card', CARD], '테두리': ['line', LINE], '강조색': ['acc', LINE], '모서리': ['rad', RAD], '글씨체': ['font', FONT] };
  function draw() {
    var ov = $('skin-ed'); if (!ov) return; var s = SK()[cur] || {};
    ov.innerHTML = '<div class="w"><div class="r"><b style="font-size:16px;flex:1">PL 화면 꾸미기</b><button data-a="x">닫기</button></div>'
      + '<div class="m">고른 모양이 모든 PL 화면에 바로 적용돼요. PC마다 시트 그림 메뉴에서 바탕을 따로 정했으면 그 바탕이 먼저예요.</div>'
      + '<div class="r">' + T.map(function (x) { return '<button data-t="' + x[0] + '" class="' + (cur === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '<span style="flex:1"></span><button data-a="pv" title="이 화면을 열어서 보면서 고르기">열어 보기</button></div>'
      + sw('바탕색', BG, s.bg)
      + '<div class="lb">바탕 그림 <span class="m">(https 그림 주소, 비우면 없음)</span></div><div class="r"><input id="skin-img" placeholder="https://…" value="' + E(s.img || '') + '"><button data-a="img">넣기</button></div>'
      + pg('바탕 무늬', 'pat', s.pat)
      + sw('카드 색', CARD, s.card) + pg('카드 무늬', 'cpat', s.cpat) + shg(s.shape) + sw('테두리', LINE, s.line) + sw('강조색', LINE, s.acc)
      + btns('모서리', RAD, s.rad) + btns('글씨체', fonts(), s.font)
      + '<div class="r" style="margin-top:6px"><button data-a="reset">이 화면 기본으로</button></div></div>';
  }
  function put(k, v) {
    var b = state.boardTex = state.boardTex || {}, all = b.offSkin = Object.assign({}, b.offSkin || {}), s = all[cur] = Object.assign({}, all[cur] || {});
    if (v === '' || v == null) delete s[k]; else s[k] = v;
    if (!Object.keys(s).length) delete all[cur];
    O.save(); applySkin(); draw();
  }
  function onEd(e) {
    var ov = $('skin-ed'); if (e.target === ov && !ov.closest('#gm-desk')) return ov.remove();
    var b = e.target.closest('[data-f],[data-t],[data-a],[data-p]'); if (!b) return; var d = b.dataset;
    if (d.t) { cur = d.t; draw(); return; }
    if (d.f) { var f = F[d.f]; put(f[0], (d.f === '글씨체' ? fonts() : f[1])[+d.i][0]); return; }
    if (d.p) { put(d.p, d.k || ''); return; }
    if (d.a === 'x') { if (ov.closest('#gm-desk') && window.offGd) window.offGd.hide('skin'); else ov.remove(); return; }
    if (d.a === 'img') { var u = $('skin-img').value.trim(); if (u && !safeUrl(u)) return O.toast('https:// 로 시작하는 그림 주소를 넣어 주세요'); put('img', u); return; }
    if (d.a === 'reset') { var b2 = state.boardTex = state.boardTex || {}, all = b2.offSkin = Object.assign({}, b2.offSkin || {}); delete all[cur]; O.save(); applySkin(); draw(); return; }
    if (d.a === 'pv') {
      if (cur === 'cb') { window.offGmGo ? window.offGmGo('cb') : window.offCbOpen && window.offCbOpen(); }
      else if (cur === 'party') O.chOpen('__party');
      else { var L = O.pcs(); if (L.length) O.chOpen(L[0].id); }
    }
  }
  window.offSkinOpen = skinOpen;
  // 시트 바탕 · 카드 · 전투 순서 · 파티 현황을 우클릭하면 꾸미기 (GM). 글자 고치기(data-ko) · 시트 그림 · 입력칸은 그대로
  document.addEventListener('contextmenu', function (e) {
    if (!O.gm() || !e.target.closest) return;
    var t = e.target;
    if (t.closest('[data-ko],[data-shimg],input,textarea,select,a,#skin-ed,#ko-ed,#sh-menu')) return;
    var k = null;
    if (t.closest('.pb')) k = 'party';
    else if (t.closest('#cb-ov')) k = 'cb';
    else if (t.closest('#ch-ov')) k = $('ch-ov').querySelector('.pb') ? 'party' : 'sheet';
    if (!k) return;
    e.preventDefault(); skinOpen(k);
  });

  function tick() {
    applySkin();
    var ag = document.querySelector('.top-bar .action-group');
    if (ag) {
      var b = $('off-skin-btn');
      if (!b) { b = document.createElement('button'); b.id = 'off-skin-btn'; b.className = 'btn btn-secondary'; b.title = 'PL에게 보이는 시트 · 전투 순서 · 파티 현황 꾸미기'; b.setAttribute('aria-label', '꾸미기'); var ic = ''; try { ic = IC_BRUSH; } catch (e) {} b.innerHTML = ic ? '<img src="' + ic + '" alt="" style="height:21px;width:auto;margin-right:3px">꾸미기' : '꾸미기'; b.style.cssText = 'padding:2px 8px;font-weight:700;align-items:center;white-space:nowrap'; b.onclick = function () { skinOpen(); }; ag.appendChild(b); }
      b.style.display = O.gm() ? 'inline-flex' : 'none';
    }
    pills();
  }
  setInterval(tick, 1500); setTimeout(tick, 600);
})();
