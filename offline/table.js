/* ===== 오프라인 저널: 테이블 도구 =====
   - GM 자료실: Roll20 "데이터" 방에서 가져온 몬스터·NPC 능력치와 핸드아웃 (GM만, 서버 action=gmlib)
   - 전투 순서: 자료실에서 검색해 넣기 (여러 마리면 번호 자동), 차례 넘기기, PL 폰에 같은 모양으로
   - 파티 현황: Roll20 '현재 상태' 핸드아웃 모양
   - GM 주사위: 누르면 바로 굴림
   - PL 메뉴 숨기기: 도감 말고는 GM이 켠 것만 PL에게 보여요
   offline.js 의 window.__off 도구를 써요. */
(function () {
  'use strict';
  var O = window.__off; if (!O) { console.error('offline.js 먼저'); return; }
  var $ = function (id) { return document.getElementById(id); };
  var E = O.E, gm = O.gm, toast = O.toast, sg = O.sg;
  var SWORD = 'data:image/webp;base64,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';   // 전투 아이콘
  window.offSwordIc = SWORD;
  var css = document.createElement('style'); document.head.appendChild(css);
  var TV = { ink: '#2b1d0e', mut: '#6b5536', red: '#6d1f2a', line: '#b5a88a', bg: '#ebe3d0', card: '#f8f3e6', cur: '#f3e3b8', gold: '#b0892a' };
  var SERIF = "Georgia,'Times New Roman','Noto Serif KR',serif";

  /* ---------------- 공통 판 (아래에서 올라오는 판, 컴퓨터는 가운데) ---------------- */
  css.textContent += [
    '.tb-ov{position:fixed;inset:0;z-index:9600;background:rgba(20,12,4,.55);display:none;align-items:flex-end;justify-content:center}',
    '.tb-ov.open{display:flex}',
    '@media(min-width:761px){.tb-ov{align-items:center}}',
    '.tb-ov>.w{background:' + TV.bg + ';background-image:linear-gradient(180deg,#f4ecd9,' + TV.bg + ');color:' + TV.ink + ';width:min(600px,100%);max-height:88vh;overflow-y:auto;-webkit-overflow-scrolling:touch;border-radius:14px 14px 0 0;padding:12px 14px calc(18px + env(safe-area-inset-bottom,0px));font:15px/1.5 ' + SERIF + ';box-shadow:0 -6px 30px rgba(0,0,0,.35)}',
    '@media(min-width:761px){.tb-ov>.w{border-radius:10px;max-height:84vh}}',
    '.tb-ov .hdr{display:flex;align-items:center;gap:8px;position:sticky;top:-12px;z-index:3;background:inherit;margin:-12px -14px 8px;padding:12px 14px 6px;border-bottom:1px solid ' + TV.line + ';background:#f1e8d4}',
    '.tb-ov .hdr h3{margin:0;flex:1;font:bold 18px/1.2 ' + SERIF + ';letter-spacing:1px;color:' + TV.red + '}',
    '.tb-ov .hdr h3 small{font-size:13px;color:' + TV.ink + ';letter-spacing:0;font-weight:normal;margin-left:6px}',
    '.tb-b{display:inline-flex;align-items:center;justify-content:center;gap:4px;border:1px solid ' + TV.line + ';border-radius:6px;background:' + TV.card + ';color:' + TV.ink + ';font:bold 14px ' + SERIF + ';padding:6px 12px;min-height:40px;cursor:pointer;text-decoration:none}',
    '.tb-b.red{background:' + TV.red + ';border-color:' + TV.red + ';color:#fff8e6}',
    '.tb-b.gold{background:' + TV.gold + ';border-color:#8a6a1f;color:#fff8e6}',
    '.tb-b.sm{min-height:32px;padding:3px 9px;font-size:13px}',
    '.tb-b.on{background:#5a3a1e;color:#fff8e6;border-color:#5a3a1e}',
    '.tb-b:disabled{opacity:.45}',
    '.tb-in{width:100%;box-sizing:border-box;border:1px solid ' + TV.line + ';border-radius:6px;background:#fffdf6;padding:8px 10px;font:16px ' + SERIF + ';min-height:44px;color:' + TV.ink + '}',
    '.tb-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0}',
    '.tb-mut{color:' + TV.mut + ';font-size:13px}',
    '.tb-img{object-fit:cover;border:1px solid ' + TV.line + ';border-radius:50%;background:' + TV.bg + ';flex:none;vertical-align:middle}',
    '.tb-ini{flex:none;display:inline-flex;align-items:center;justify-content:center;font:bold 22px ' + SERIF + ';width:40px;height:40px;border-radius:50%;background:#fffdf6;border:1.5px solid ' + TV.gold + ';color:' + TV.red + '}'
  ].join('\n');
  function ovOpen(id, html, onWire) {
    var ov = $(id); if (!ov) { ov = document.createElement('div'); ov.id = id; ov.className = 'tb-ov'; document.body.appendChild(ov); ov.addEventListener('click', function (e) { if (e.target === ov) ovClose(id); }); }
    var y = ov.firstChild ? ov.firstChild.scrollTop : 0, was = ov.classList.contains('open');
    ov.innerHTML = '<div class="w">' + html + '</div>'; ov.classList.add('open');
    if (was) ov.firstChild.scrollTop = y;
    ov.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = function () { ovClose(id); }; });
    ov.classList.toggle('gnav', !!(GNAV_OV[id] && gm())); if (GNAV_OV[id] && gm()) gnavInto(ov.querySelector('.hdr'), GNAV_OV[id]);
    if (onWire) onWire(ov);
    dockSync();
    return ov;
  }
  function ovClose(id) { var ov = $(id); if (ov) ov.classList.remove('open'); dockSync(); try { mobBar.refresh(); } catch (e) {} }

  /* ---------------- GM 한 화면: 전투 · 인카운터 · 파티 · 자료실 · 주사위 를 탭으로 오가기 ---------------- */
  var GNAV = [['cb', '전투'], ['enc', '인카운터'], ['party', '파티'], ['lib', '자료실'], ['dice', '주사위']];
  var GNAV_OV = { 'cb-ov': 'cb', 'lib-ov': 'lib', 'dice-ov': 'dice' };
  function encPane() { return $('enc-pane'); }
  function encIsOpen() { var p = encPane(); return !!(p && p.classList.contains('open')); }
  function partyIsOpen() { var ov = $('ch-ov'); return !!(ov && ov.classList.contains('open') && ov.querySelector('.ch-pcs [data-pc="__party"].on')); }
  function dockSync() { document.body.classList.toggle('cb-open', isOpen('cb-ov') || isOpen('lib-ov') || isOpen('dice-ov') || encIsOpen()); }
  function gnavHtml(cur) { return '<div class="gm-nav">' + GNAV.map(function (t) { return '<button class="' + (t[0] === cur ? 'on' : '') + '" data-gnav="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>'; }
  function gnavInto(host, cur, before) {
    if (!host) return; var old = host.querySelector(':scope>.gm-nav'); if (old) old.remove();
    var d = document.createElement('div'); d.innerHTML = gnavHtml(cur); var n = d.firstChild;
    if (before) host.insertBefore(n, host.firstChild); else host.appendChild(n);
    n.querySelectorAll('[data-gnav]').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); gmGo(b.dataset.gnav); }; });
  }
  function gmGo(k) {
    if (!gm()) { if (k === 'cb') cbOpen(); return; }
    var desk = document.body.classList.contains('off-desk');
    if (desk && window.offGd && window.offGd.on()) { window.offGd.show(k); return; }   // 노트북 화면: 그 판을 켜서 보여 줘요
    // 왼쪽(또는 가운데) 판은 하나만: 고른 것 말고는 닫아요
    ['cb-ov', 'lib-ov', 'dice-ov', 'mon-ov'].forEach(function (id) { if (GNAV_OV[id] !== k && isOpen(id)) ovClose(id); });
    if (k !== 'enc' && encIsOpen()) encPane().classList.remove('open');
    if (k === 'party') { O.chOpen('__party'); dockSync(); try { mobBar.refresh(); } catch (e) {} return; }
    if (!desk && partyIsOpen()) O.chClose();
    if (k === 'cb') cbOpen(); else if (k === 'lib') libOpen(); else if (k === 'dice') diceOpen();
    else if (k === 'enc' && window.offEncOpen) { window.offEncOpen(); var p = encPane(); if (p) gnavInto(p.querySelector('.eh'), 'enc'); }
    dockSync(); try { mobBar.refresh(); } catch (e) {}
  }
  window.offGmGo = gmGo; window.offGmNav = gnavInto; window.offDockSync = dockSync;
  css.textContent += [
    '.gm-nav{display:flex;gap:4px;width:100%;order:-1;overflow-x:auto;padding:0 0 6px;margin:0 0 2px;border-bottom:1px dashed ' + TV.line + '}',
    '.gm-nav button{flex:1 0 auto;border:1px solid ' + TV.line + ';border-radius:16px;background:' + TV.card + ';color:' + TV.ink + ';font:bold 13.5px ' + SERIF + ';padding:4px 10px;min-height:34px;cursor:pointer;white-space:nowrap}',
    '.gm-nav button.on{background:' + TV.red + ';border-color:' + TV.red + ';color:#fff8e6}',
    '.tb-ov .hdr{flex-wrap:wrap}',
    '#enc-pane .eh{flex-wrap:wrap}#enc-pane .eh .gm-nav{border-bottom-color:rgba(255,248,230,.35)}#enc-pane .eh .gm-nav button{font-size:13px}#enc-pane .eh .gm-nav button.on{background:#b0892a;border-color:#fff8e6;color:#fff}',
    '@media(max-width:760px){.tb-ov.gnav>.w{height:88vh}}',
    '#ch-ov .ch-w>.gm-nav{margin:0 0 8px;position:sticky;top:46px;z-index:2;background:#efe6d2;padding:4px 0 6px}'
  ].join('\n');
  function isOpen(id) { var ov = $(id); return !!(ov && ov.classList.contains('open')); }
  function hdr(title, sub, extra) { return '<div class="hdr"><h3>' + title + (sub ? '<small>' + sub + '</small>' : '') + '</h3>' + (extra || '') + '<button class="tb-b sm" data-close="1">닫기</button></div>'; }

  /* ---------------- 주사위 ---------------- */
  function rnd() { try { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); } }
  function rollExpr(ex) {
    ex = String(ex || '').replace(/\s+/g, '').toLowerCase().replace(/−/g, '-').replace(/^\+/, ''); if (!ex) throw new Error('식이 비었어요');
    if (!/^[\dd+\-khl]+$/.test(ex)) throw new Error('예: 2d6+3, d20, 4d6kh3');
    var parts = ex.match(/[+\-]?[^+\-]+/g) || [], total = 0, det = [], d20 = null;
    parts.forEach(function (pt) {
      var s0 = pt[0] === '-' ? -1 : 1; pt = pt.replace(/^[+\-]/, '');
      var m = pt.match(/^(\d*)d(\d+)(?:(kh|kl)(\d+))?$/);
      if (m) {
        var n = Math.min(100, Number(m[1] || 1)), s = Number(m[2]); if (!s) throw new Error('주사위 면 수가 없어요');
        var rs = []; for (var i = 0; i < n; i++) rs.push(1 + Math.floor(rnd() * s));
        var keep = rs.slice(); if (m[3]) { var k = Math.min(n, Number(m[4]) || 1); keep = rs.slice().sort(function (a, b) { return m[3] === 'kh' ? b - a : a - b; }).slice(0, k); }
        var v = keep.reduce(function (a, b) { return a + b; }, 0); total += s0 * v;
        if (s === 20 && d20 == null) d20 = keep[0];
        det.push((s0 < 0 ? '−' : det.length ? '+' : '') + (n > 1 || m[3] ? '[' + rs.join(',') + ']' + (m[3] ? '→' + v : '') : rs[0]));
      } else if (/^\d+$/.test(pt)) { total += s0 * Number(pt); det.push((s0 < 0 ? '−' : '+') + pt); }
      else throw new Error('읽지 못한 부분: ' + pt);
    });
    return { t: total, d: det.join(' '), d20: d20 };
  }
  var DI = { n: 1, m: 0, adv: 0, pub: false, hist: [] };
  function diceOpen() {
    var h = hdr('주사위', gm() ? 'GM' : '')
      + '<div class="tb-row" style="justify-content:space-between"><span>개수</span><span class="tb-row" style="margin:0"><button class="tb-b sm" data-n="-1">−</button><b style="min-width:28px;text-align:center;font-size:18px">' + DI.n + '</b><button class="tb-b sm" data-n="1">+</button></span>'
      + '<span>더하기</span><span class="tb-row" style="margin:0"><button class="tb-b sm" data-m="-1">−</button><b style="min-width:36px;text-align:center;font-size:18px">' + sg(DI.m) + '</b><button class="tb-b sm" data-m="1">+</button></span></div>'
      + '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0">' + [20, 4, 6, 8, 10, 12, 100].map(function (s) { return '<button class="tb-b' + (s === 20 ? ' red' : '') + '" style="min-height:54px;font-size:18px" data-d="' + s + '">d' + s + '</button>'; }).join('')
      + '<button class="tb-b" data-a="adv" style="min-height:54px">' + (DI.adv > 0 ? '<b>이점</b>' : DI.adv < 0 ? '<b>불리</b>' : '이점·불리') + '</button></div>'
      + '<div style="text-align:center;margin:6px 0 2px"><div id="dc-r" style="font:bold 48px/1 ' + SERIF + ';color:' + TV.red + '">' + (DI.last ? DI.last.t : '–') + '</div><div class="tb-mut" id="dc-d" style="min-height:20px">' + E(DI.last ? DI.last.x + ' : ' + DI.last.d : '주사위를 누르면 바로 굴려요') + '</div></div>'
      + '<details style="margin:6px 0"><summary class="tb-mut">직접 입력 (예: 2d6+3)</summary><div class="tb-row"><input class="tb-in" id="dc-x" style="flex:1" placeholder="2d6+3" autocomplete="off"><button class="tb-b" data-a="x">굴리기</button></div></details>'
      + (gm() ? '<label class="tb-row tb-mut"><input type="checkbox" id="dc-pub"' + (DI.pub ? ' checked' : '') + '> 결과를 PL 채팅에도 보내기</label>' : '')
      + '<div style="border-top:1px dashed ' + TV.line + ';margin-top:6px;padding-top:4px;font-size:13px;max-height:150px;overflow-y:auto">' + DI.hist.map(function (x) { return '<div style="display:flex;gap:8px;padding:2px 0"><span style="flex:1">' + E(x.x) + '</span><span class="tb-mut">' + E(x.d) + '</span><b>' + x.t + '</b></div>'; }).join('') + '</div>';
    ovOpen('dice-ov', h, function (ov) {
      ov.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { DI.n = Math.max(1, Math.min(20, DI.n + Number(b.dataset.n))); diceOpen(); }; });
      ov.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { DI.m = Math.max(-20, Math.min(30, DI.m + Number(b.dataset.m))); diceOpen(); }; });
      ov.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { var s = Number(b.dataset.d), ex = (s === 20 && DI.adv && DI.n === 1 ? '2d20' + (DI.adv > 0 ? 'kh1' : 'kl1') : DI.n + 'd' + s) + (DI.m ? (DI.m > 0 ? '+' : '') + DI.m : ''); diceDo(ex, DI.n + 'd' + s + (DI.m ? sg(DI.m) : '') + (s === 20 && DI.adv && DI.n === 1 ? (DI.adv > 0 ? ' 이점' : ' 불리') : '')); }; });
      ov.querySelector('[data-a="adv"]').onclick = function () { DI.adv = DI.adv === 0 ? 1 : DI.adv === 1 ? -1 : 0; diceOpen(); };
      ov.querySelector('[data-a="x"]').onclick = function () { var v = ($('dc-x').value || '').trim(); if (v) diceDo(v, v); };
      var pb = $('dc-pub'); if (pb) pb.onchange = function () { DI.pub = pb.checked; };
    });
  }
  function diceDo(ex, lab) {
    var r; try { r = rollExpr(ex); } catch (e) { toast(e.message); return; }
    DI.last = { x: lab, d: r.d, t: r.t }; DI.hist.unshift(DI.last); DI.hist = DI.hist.slice(0, 30); diceOpen();
    try { $('dc-r').animate([{ transform: 'scale(1.5) rotate(-8deg)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 280 }); } catch (e) {}
    if (gm() && DI.pub) { try { window.__fbcSend && window.__fbcSend({ t: '[주사위] ' + lab + ' = ' + r.t + '  (' + r.d + ')' }); } catch (e) {} }
  }

  /* ---------------- GM 자료실 데이터 ---------------- */
  var LIB = null, libLoading = null;
  // Roll20 그림: s3.amazonaws.com/files.d20.io/… 주소는 이제 막혀요 → files.d20.io/… 로 바꿔요
  function fixImg(u) { return String(u || '').replace(/^https?:\/\/s3\.amazonaws\.com\/files\.d20\.io\//, 'https://files.d20.io/').replace(/(\?\d+)&\d+$/, '$1'); }
  function fixHtml(h) { return String(h || '').replace(/https?:\/\/s3\.amazonaws\.com\/files\.d20\.io\//g, 'https://files.d20.io/'); }
  function normLib(L) { if (!L || L.__fix) return L; (L.mon || []).forEach(function (m) { if (m.img) m.img = fixImg(m.img); if (m.bio) m.bio = fixHtml(m.bio); }); (L.ho || []).forEach(function (h) { if (h.img) h.img = fixImg(h.img); ['html', 'gm', 'ko'].forEach(function (k) { if (h[k]) h[k] = fixHtml(h[k]); }); }); L.__fix = 1; return L; }
  function libCached() { if (LIB) return LIB; try { var t = localStorage.getItem('off_gmlib'); if (t) LIB = normLib(JSON.parse(t)); } catch (e) {} return LIB; }
  function libLoad(force) {
    if (!gm()) return Promise.resolve(null);
    if (libLoading) return libLoading;
    if (!force && LIB && LIB.__fresh) return Promise.resolve(LIB);
    libLoading = fetchT(execUrl() + '?action=gmlib', { redirect: 'follow' }, 60000).then(function (r) {
      libLoading = null; if (!r || r.status !== 'OK') throw new Error((r && r.status) || '실패');
      LIB = normLib(r.lib || {}); LIB.__fresh = 1; try { localStorage.setItem('off_gmlib', JSON.stringify(LIB)); } catch (e) {} return LIB;
    }).catch(function (e) { libLoading = null; console.warn('자료실', e); return libCached(); });
    return libLoading;
  }
  // 자료실의 NPC · 몬스터를 「공개 전 인물」(GM 칸)에도 넣어요. 이미 있거나, 도감에 공개됐거나, 이 기기에서 한 번 넣은 건 다시 넣지 않아요
  // (공개 전 인물에서 지운 건 다시 생기지 않게). 메모는 비워 둬요: 공개하면 PL에게 보이니까요.
  var l2gBusy = false;
  function libToGmNpc() {
    if (l2gBusy || !gm() || typeof GMD === 'undefined' || !GMD.ok || !window.__fbx || typeof gmNpcPut !== 'function') return;
    var L = libCached(); if (!L || !L.__fresh || !(L.mon || []).length) return;
    var done = {}; try { done = JSON.parse(localStorage.getItem('off_lib2gm') || '{}'); } catch (e) {}
    var pub = {}; (state.globalNpcs || []).forEach(function (g) { if (g.gmid) pub[g.gmid] = 1; if (g.name) pub['n:' + g.name.trim()] = 1; });
    var have = {}; Object.keys(GMD.npcs || {}).forEach(function (k) { var n = GMD.npcs[k]; have[k] = 1; if (n && n.name) have['n:' + String(n.name).trim()] = 1; });
    var todo = L.mon.filter(function (m) { var id = 'lib_' + String(m.id).replace(/[.#$\[\]\/]/g, '_'), nm = String(m.n || m.en || '').trim(); m.__gid = id; return nm && !done[id] && !have[id] && !have['n:' + nm] && !pub[id] && !pub['n:' + nm]; });
    if (!todo.length) return;
    l2gBusy = true; var t0 = Date.now(), n = 0;
    todo.reduce(function (pr, m, i) {
      return pr.then(function () { return gmNpcPut(m.__gid, { name: String(m.n || m.en).trim().slice(0, 80), image: m.img || '', memo: '', t: t0 - i, lib: String(m.id) }); }).then(function (ok) { if (!ok) throw new Error('gm 칸'); n++; done[m.__gid] = 1; });
    }, Promise.resolve()).then(function () {
      try { localStorage.setItem('off_lib2gm', JSON.stringify(done)); } catch (e) {}
      l2gBusy = false; if (n) toast('자료실 인물 ' + n + '명을 「공개 전 인물」에 넣었어요');
    }).catch(function () { try { localStorage.setItem('off_lib2gm', JSON.stringify(done)); } catch (e) {} });   // 실패하면 이번에는 그만 (새로고침하면 다시)
  }
  function libMon() { var L = libCached(); return (L && L.mon) || []; }
  function monById(id) { return libMon().find(function (m) { return m.id === id; }) || (window.offSrdById ? window.offSrdById(id) : null) || (window.offBigById ? window.offBigById(id) : null) || null; }   // imp:… 은 imp.js 큰 도감 (드라이브)   // srd:… 은 enc_off.js의 SRD 능력치

  /* ---------------- 능력치 한국어 ---------------- */
  var DMG = { acid: '산', bludgeoning: '타격', cold: '냉기', fire: '화염', force: '역장', lightning: '번개', necrotic: '사령', piercing: '관통', poison: '독', psychic: '정신', radiant: '광휘', slashing: '참격', thunder: '천둥' };
  var CND = { blinded: '실명', charmed: '매혹', deafened: '귀먹음', frightened: '공포', grappled: '붙잡힘', paralyzed: '마비', petrified: '석화', poisoned: '중독', prone: '넘어짐', restrained: '포박', stunned: '기절', unconscious: '무의식', exhaustion: '탈진', incapacitated: '행동불능' };
  var SKL = { acrobatics: '곡예', 'animal handling': '동물 조련', arcana: '비전학', athletics: '운동', deception: '기만', history: '역사', insight: '통찰', intimidation: '위협', investigation: '수사', medicine: '의학', nature: '자연학', perception: '감지', performance: '공연', persuasion: '설득', religion: '종교학', 'sleight of hand': '손재주', stealth: '은신', survival: '생존' };
  var LANG = [[/understands all languages it (?:spoke|knew) in life but can'?t speak/i, '살아 있을 때 쓰던 언어를 알아듣지만 말하지 못함'], [/understands Common but can'?t speak/i, '공용어를 알아듣지만 말하지 못함'], [/any one language \(usually Common\)/i, '아무 언어 하나 (보통 공용어)'], [/plus any two languages/i, '외 아무 언어 둘'], [/Deep Speech/g, '심층어'], [/Undercommon/g, '지하 공용어'], [/Common/g, '공용어'], [/Goblin/g, '고블린어'], [/Dwarvish/g, '드워프어'], [/Elvish/g, '엘프어'], [/Draconic/g, '용언어'], [/Infernal/g, '지옥어'], [/Giant/g, '거인어'], [/Orc\b/g, '오크어'], [/Druidic/g, '드루이드어'], [/telepathy/g, '텔레파시'], [/(\d+) ft\.?/g, '$1피트']];
  function ko(s, kind) {
    s = String(s || '').trim(); if (!s) return '';
    if (kind === 'lang') { LANG.forEach(function (r) { s = s.replace(r[0], r[1]); }); return s; }
    if (kind === 'spd') return s.replace(/(\d+) ft\.?/g, '$1피트').replace(/fly/g, '비행').replace(/climb/g, '등반').replace(/swim/g, '수영').replace(/burrow/g, '굴착').replace(/\(hover\)/g, '(부유)');
    if (kind === 'sen') return s.replace(/darkvision/g, '암시야').replace(/blindsight/g, '맹안시야').replace(/truesight/g, '진시야').replace(/tremorsense/g, '진동감지').replace(/passive Perception/g, '수동 감지').replace(/\(blind beyond this radius\)/g, '(그 밖은 못 봄)').replace(/(\d+) ft\.?/g, '$1피트');
    if (kind === 'ac') return s.replace(/natural armor/g, '천연 갑옷').replace(/studded leather armor/g, '징 박은 가죽 갑옷').replace(/leather armor/g, '가죽 갑옷').replace(/hide armor/g, '생가죽 갑옷').replace(/chain mail/g, '사슬 갑옷').replace(/armor scraps/g, '갑옷 조각').replace(/shield/g, '방패').replace(/(\d+) with mage armor/g, '마법사의 갑옷이면 $1').replace(/(\d+) with barkskin/g, '나무껍질 피부면 $1');
    if (kind === 'dmg') return s.replace(/bludgeoning, piercing, and slashing from nonmagical attacks not made with silvered weapons/g, '비마법·은이 아닌 무기의 타격·관통·참격').replace(/bludgeoning, piercing, and slashing from nonmagical attacks/g, '비마법 공격의 타격·관통·참격').replace(/\b[a-z]+\b/g, function (w) { return DMG[w] || CND[w] || (w === 'and' ? '' : w); }).replace(/;/g, ',').replace(/\s+,/g, ',').replace(/\s{2,}/g, ' ');
    if (kind === 'skill') return s.split(/,\s*/).map(function (x) { var m = x.match(/^([a-z ]+?)\s*([+-]?\d+)$/i); return m ? (SKL[m[1].toLowerCase()] || m[1]) + ' ' + (/^[+-]/.test(m[2]) ? m[2] : '+' + m[2]) : x; }).join(', ');
    return s;
  }
  function avg(dice) { var t = 0; String(dice || '').replace(/\s+/g, '').replace(/−/g, '-').replace(/([+-]?)(\d*)d(\d+)|([+-]?)(\d+)/g, function (all, s1, n, f, s2, c) { if (f) t += (s1 === '-' ? -1 : 1) * Number(n || 1) * (Number(f) + 1) / 2; else if (c) t += (s2 === '-' ? -1 : 1) * Number(c); return ''; }); return Math.max(1, Math.floor(t)); }
  function hitLine(a) {
    if (!a.dmg && !a.tohit) return '';
    var rng = String(a.rng || '').replace(/Reach (\d+) ft\.?/, '간격 $1피트').replace(/Range ([\d\/]+) ft\.?/, '사거리 $1피트').replace(/one target/, '대상 하나').replace(/one creature/, '생물 하나');
    var ty = a.typ === 'Melee' ? '근접' : a.typ === 'Ranged' ? '원거리' : '';
    var h = (ty ? ty + ' ' : '') + '공격 ' + (a.tohit !== '' && a.tohit != null ? sg(Number(a.tohit)) : '') + (rng ? ', ' + rng : '');
    if (a.dmg) h += '. 명중: ' + avg(a.dmg) + ' (' + a.dmg.replace(/\s+/g, '') + ') ' + (DMG[a.dt] || a.dt || '') + ' 피해' + (a.dmg2 ? ' + ' + avg(a.dmg2) + ' (' + a.dmg2.replace(/\s+/g, '') + ') ' + (DMG[a.dt2] || a.dt2 || '') + ' 피해' : '');
    return h;
  }
  css.textContent += [
    '.sb{font:14.5px/1.5 ' + SERIF + ';color:' + TV.ink + '}',
    '.sb .top{display:flex;gap:12px;align-items:center}',
    '.sb .top img{width:76px;height:76px}',
    '.sb h2{margin:0;font:bold 22px/1.15 ' + SERIF + ';color:' + TV.red + ';font-variant:small-caps;letter-spacing:1px}',
    '.sb .ty{font-style:italic;font-size:13px;color:' + TV.mut + '}',
    '.sb hr{border:0;height:2px;background:linear-gradient(90deg,' + TV.red + ',transparent);margin:8px 0}',
    '.sb .kv b{color:' + TV.red + '}',
    '.sb .abl{display:grid;grid-template-columns:repeat(6,1fr);text-align:center;gap:2px;margin:4px 0}',
    '.sb .abl b{display:block;font-size:12px;color:' + TV.red + '}',
    '.sb h4{margin:10px 0 4px;font:bold 15px ' + SERIF + ';color:' + TV.red + ';border-bottom:1px solid ' + TV.red + ';font-variant:small-caps;letter-spacing:1px}',
    '.sb .ent{margin:0 0 6px}',
    '.sb .ent>b{font-style:italic}',
    '.sb .ent .roll{float:right;margin:0 0 4px 6px}',
    '.sb .d{white-space:pre-wrap}',
    '.sb .en{font-size:12.5px;color:' + TV.mut + ';margin-top:2px}',
    '.sb .rres{display:block;margin:2px 0 0;padding:3px 8px;background:' + TV.cur + ';border-left:3px solid ' + TV.red + ';font-size:13.5px}',
    '.sb .hpbox{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:8px 0;padding:8px;border:1px solid ' + TV.gold + ';border-left:5px solid ' + TV.red + ';border-radius:4px;background:' + TV.cur + '}'
  ].join('\n');
  function statHtml(m, ent) {
    var ab = m.ab || [10, 10, 10, 10, 10, 10], AB = ['근력', '민첩', '건강', '지능', '지혜', '매력'];
    var sv = String(m.saves || '').split(',').map(function (v, i) { v = String(v || '').trim(); return v ? AB[i] + ' ' + (/^[+-]/.test(v) ? v : '+' + v) : ''; }).filter(Boolean).join(', ');
    var line = function (k, v) { return v ? '<div class="kv"><b>' + k + '</b> ' + E(v) + '</div>' : ''; };
    var sec = function (t, L) { return L && L.length ? '<h4>' + t + '</h4>' + L.map(function (a, i) { var hl = hitLine(a), roll = gm() && (a.tohit !== '' && a.tohit != null || a.dmg); return '<div class="ent">' + (roll ? '<button class="tb-b sm roll" data-roll="' + E(t) + '|' + i + '">굴리기</button>' : '') + '<b>' + E(a.n) + '.</b> ' + (hl ? E(hl) + ' ' : '') + '<span class="d">' + E(String(a.d || '').replace(/\[\[\s*([^\]]+?)\s*\]\]\s*\(\1\)/g, '$1').replace(/\[\[\s*([^\]]+?)\s*\]\]/g, '$1')) + '</span>' + (a.en && a.en !== a.n ? '<div class="en">' + E(a.en) + '</div>' : '') + (a.de ? '<details class="en"><summary>원문</summary><span class="d">' + E(a.de) + '</span></details>' : '') + '<span class="rres" id="rr-' + E(t) + '-' + i + '" style="display:none"></span></div>'; }).join('') : ''; };
    var h = '<div class="sb"><div class="top">' + (m.img ? '<img class="tb-img" src="' + E(m.img) + '" alt="">' : '') + '<div><h2>' + E(m.n) + '</h2><div class="tb-mut">' + E(m.en) + '</div><div class="ty">' + E(m.t) + '</div></div></div><hr>';
    if (ent) h += '<div class="hpbox"><b style="font-size:17px">' + E(entName(ent)) + '</b><span style="flex:1"></span>HP <b style="font-size:22px;color:' + hpCol(ent.hp, ent.mhp) + '">' + ent.hp + '</b> / ' + ent.mhp + '<div style="width:100%" class="tb-row"><button class="tb-b sm red" data-hp="-5">−5</button><button class="tb-b sm red" data-hp="-1">−1</button><input class="tb-in" id="hp-n" type="number" inputmode="numeric" placeholder="피해·회복" style="width:96px;min-height:36px;flex:1"><button class="tb-b sm red" data-hp="dmg">피해</button><button class="tb-b sm" data-hp="heal">회복</button><button class="tb-b sm" data-hp="1">+1</button></div></div>';
    h += line('방어도', m.ac + (m.actype ? ' (' + ko(m.actype, 'ac') + ')' : '')) + line('HP', m.hp + (m.hpf ? ' (' + m.hpf.replace(/\s+/g, '') + ')' : '')) + line('이동', ko(m.spd, 'spd')) + '<hr>';
    h += '<div class="abl">' + ab.map(function (v, i) { return '<div><b>' + AB[i] + '</b>' + v + ' (' + sg(O.mod(v)) + ')</div>'; }).join('') + '</div><hr>';
    h += line('내성', sv) + line('기술', ko(m.skills, 'skill')) + line('피해 취약', ko(m.vul, 'dmg')) + line('피해 저항', ko(m.res, 'dmg')) + line('피해 면역', ko(m.imm, 'dmg')) + line('상태 면역', ko(m.cimm, 'dmg')) + line('감각', ko(m.senses, 'sen')) + line('언어', ko(m.lang, 'lang') || '없음') + line('도전 지수', (m.cr || '?') + (m.xp ? ' (XP ' + m.xp + ')' : ''));
    h += sec('특성', m.tr) + sec('행동', m.act) + sec('보너스 행동', m.bon) + sec('반응', m.rea) + sec('전설 행동', m.leg);
    if (m.bio) h += '<details style="margin-top:10px"><summary class="tb-mut">설명 (원문)</summary><div class="ho-body">' + cleanHtml(m.bio) + '</div></details>';
    return h + '</div>';
  }
  function wireStat(ov, m, ent) {
    ov.querySelectorAll('[data-roll]').forEach(function (b) {
      b.onclick = function () {
        var p = b.dataset.roll.split('|'), key = { '특성': 'tr', '행동': 'act', '보너스 행동': 'bon', '반응': 'rea', '전설 행동': 'leg' }[p[0]], a = (m[key] || [])[+p[1]]; if (!a) return;
        var out = [];
        try {
          if (a.tohit !== '' && a.tohit != null) { var r = rollExpr('d20' + (Number(a.tohit) >= 0 ? '+' : '') + Number(a.tohit)); out.push('명중 <b>' + r.t + '</b> (d20 ' + r.d20 + (r.d20 === 20 ? ' 치명타!' : r.d20 === 1 ? ' 실패' : '') + ')'); var crit = r.d20 === 20; }
          if (a.dmg) { var dx = crit ? String(a.dmg).replace(/(\d*)d(\d+)/g, function (all, n, f) { return (Number(n || 1) * 2) + 'd' + f; }) : a.dmg; var d = rollExpr(dx); out.push('피해 <b>' + d.t + '</b> ' + (DMG[a.dt] || a.dt || '') + ' (' + d.d + ')'); }
          if (a.dmg2) { var dx2 = crit ? String(a.dmg2).replace(/(\d*)d(\d+)/g, function (all, n, f) { return (Number(n || 1) * 2) + 'd' + f; }) : a.dmg2; var d2 = rollExpr(dx2); out.push('+ <b>' + d2.t + '</b> ' + (DMG[a.dt2] || a.dt2 || '')); }
        } catch (e) { toast(e.message); return; }
        var el = ov.querySelector('[id="rr-' + p[0] + '-' + p[1] + '"]'); if (el) { el.innerHTML = out.join(' · '); el.style.display = 'block'; try { el.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 250 }); } catch (e) {} }
      };
    });
    if (ent) ov.querySelectorAll('[data-hp]').forEach(function (b) {
      b.onclick = function () { var v = b.dataset.hp, n = Number(($('hp-n') || {}).value) || 0; var d = v === 'dmg' ? -n : v === 'heal' ? n : Number(v); if (!d) return; ent.hp = Math.max(0, Math.min(ent.mhp, ent.hp + d)); ent.dead = ent.hp <= 0; giSave(true); monOpen(ent.mid, ent.id); if (isOpen('cb-ov')) cbOpen(); };
    });
  }
  function cleanHtml(h) {   // 가져올 때 이미 걸렀지만 한 번 더 (on… 속성·script 빼기)
    var d = document.createElement('div'); d.innerHTML = String(h || '');
    d.querySelectorAll('script,style,iframe,object,embed,form,input,button,a').forEach(function (x) { x.replaceWith(document.createTextNode(x.textContent || '')); });
    d.querySelectorAll('*').forEach(function (x) { [].slice.call(x.attributes).forEach(function (at) { if (!(x.tagName === 'IMG' && at.name === 'src' && /^https:\/\//.test(at.value)) && !/^(colspan|rowspan)$/.test(at.name)) x.removeAttribute(at.name); }); });
    return d.innerHTML;
  }
  function monOpen(mid, entId) {
    var m = monById(mid), ent = entId ? GI.L.find(function (x) { return x.id === entId; }) : null;
    if (!m && window.offBigFetch && /^imp:/.test(String(mid || '')) && !monOpen.__w) { monOpen.__w = 1; toast('능력치 받는 중…'); return window.offBigIdx(false).then(function () { return window.offBigFetch([mid]); }).then(function () { monOpen.__w = 0; monOpen(mid, entId); }, function () { monOpen.__w = 0; }); }
    if (!m) { if (ent) return entOpen(ent); toast('자료를 찾지 못했어요'); return; }
    var extra = gm() ? '<button class="tb-b sm gold" data-add="1">전투에 넣기</button>' : '';
    ovOpen('mon-ov', hdr(ent ? '전투 중' : '능력치', '', extra) + statHtml(m, ent), function (ov) {
      wireStat(ov, m, ent);
      var b = ov.querySelector('[data-add]'); if (b) b.onclick = function () { addMon(m, 1); toast(m.n + ' 넣었어요'); cbOpen(); };
    });
    $('mon-ov').style.zIndex = 9650;
  }
  function entOpen(ent) {   // 자료실에 없는 칸 (직접 넣은 것)
    var sm = window.offSrdByName ? window.offSrdByName(ent.base) : null; if (sm) { ent.mid = sm.id; giSave(false); return monOpen(sm.id, ent.id); }   // 이름이 SRD 몬스터면 능력치로
    ovOpen('mon-ov', hdr(E(entName(ent))) + '<div class="sb"><div class="hpbox"><b>' + E(entName(ent)) + '</b><span style="flex:1"></span>HP <b style="font-size:22px">' + (ent.mhp ? ent.hp + '</b> / ' + ent.mhp : '?</b>') + '<div style="width:100%" class="tb-row"><button class="tb-b sm red" data-hp="-5">−5</button><button class="tb-b sm red" data-hp="-1">−1</button><input class="tb-in" id="hp-n" type="number" inputmode="numeric" placeholder="피해·회복" style="width:96px;min-height:36px;flex:1"><button class="tb-b sm red" data-hp="dmg">피해</button><button class="tb-b sm" data-hp="heal">회복</button><button class="tb-b sm" data-hp="1">+1</button></div></div><div class="tb-row"><span>최대 HP</span><input class="tb-in" id="hp-m" type="number" inputmode="numeric" value="' + (ent.mhp || '') + '" style="width:90px"><button class="tb-b sm" data-mx="1">정하기</button></div></div>', function (ov) {
      ov.querySelectorAll('[data-hp]').forEach(function (b) { b.onclick = function () { if (!ent.mhp) return toast('최대 HP를 먼저 정해 주세요'); var v = b.dataset.hp, n = Number($('hp-n').value) || 0; var d = v === 'dmg' ? -n : v === 'heal' ? n : Number(v); ent.hp = Math.max(0, Math.min(ent.mhp, ent.hp + d)); ent.dead = ent.hp <= 0; giSave(true); entOpen(ent); if (isOpen('cb-ov')) cbOpen(); }; });
      ov.querySelector('[data-mx]').onclick = function () { var v = Number($('hp-m').value) || 0; if (v > 0) { ent.mhp = v; ent.hp = ent.hp ? Math.min(ent.hp, v) : v; giSave(true); entOpen(ent); } };
    });
  }

  /* ---------------- 자료실 화면 (GM) ---------------- */
  var LS = { tab: 'mon', q: '', ho: null };
  css.textContent += [
    '#lib-ov .li{display:flex;align-items:center;gap:10px;padding:7px 4px;border-bottom:1px solid ' + TV.line + ';cursor:pointer}',
    '#lib-ov .li:active{background:' + TV.cur + '}',
    '#lib-ov .li b{display:block;font-size:15.5px}',
    '#lib-ov .grp{margin:12px 0 2px;font:bold 13px ' + SERIF + ';color:' + TV.red + ';letter-spacing:1px;font-variant:small-caps}',
    '#lib-ov .tabs{display:flex;gap:4px;margin:0 0 8px}',
    '#lib-ov .tabs button{flex:1}',
    '.ho-body{font:14.5px/1.6 ' + SERIF + '}',
    '.ho-body img{max-width:100%;height:auto;border-radius:4px}',
    '.ho-body blockquote{margin:8px 0;padding:6px 10px;background:' + TV.cur + ';border-left:4px solid ' + TV.gold + '}',
    '.ho-body table{border-collapse:collapse;width:100%;font-size:13px}',
    '.ho-body td,.ho-body th{border:1px solid ' + TV.line + ';padding:3px 5px}',
    '.ho-body h1,.ho-body h2,.ho-body h3{font-family:' + SERIF + ';color:' + TV.red + ';margin:14px 0 4px;font-size:17px}'
  ].join('\n');
  function libOpen() {
    if (!gm()) return;
    var L = libCached();
    if (!L) { ovOpen('lib-ov', hdr('자료실') + '<p>불러오는 중…</p>'); libLoad(true).then(function (x) { if (x) libOpen(); else ovOpen('lib-ov', hdr('자료실') + '<p>자료를 불러오지 못했어요. GM으로 로그인했는지 확인해 주세요.</p>'); }); return; }
    if (!L.__fresh) libLoad(true).then(function () { if (isOpen('lib-ov') && !LS.ho) libOpen(); });
    if (LS.ho) return hoOpen(LS.ho);
    var q = LS.q.trim().toLowerCase(), hit = function (s) { return !q || String(s || '').toLowerCase().indexOf(q) >= 0; };
    var h = hdr('자료실', 'GM만 보여요', LS.tab === 'mon' && window.offImpOpen ? '<button class="tb-b sm gold" data-imp="1" title="Foundry에서 내보낸 몬스터를 번역해서 넣어요">＋가져오기</button>' : '') + '<div class="tabs"><button class="tb-b' + (LS.tab === 'mon' ? ' on' : '') + '" data-t="mon">몬스터·NPC ' + (L.mon || []).length + '</button><button class="tb-b' + (LS.tab === 'ho' ? ' on' : '') + '" data-t="ho">핸드아웃 ' + (L.ho || []).length + '</button></div>'
      + '<input class="tb-in" id="lib-q" placeholder="검색 (한국어·영어 이름)" value="' + E(LS.q) + '" autocomplete="off">';
    if (LS.tab === 'mon') {
      var ms = (L.mon || []).filter(function (m) { return hit(m.n) || hit(m.en); });
      var grp = function (t, A) { return A.length ? '<div class="grp">' + t + '</div>' + A.map(function (m) { return '<div class="li" data-m="' + E(m.id) + '">' + (m.img ? '<img class="tb-img" src="' + E(m.img) + '" style="width:40px;height:40px" alt="" loading="lazy">' : '') + '<div style="flex:1;min-width:0"><b>' + E(m.n) + '</b><span class="tb-mut">' + E(m.en) + ' · 도전 ' + E(m.cr) + ' · AC ' + E(m.ac) + ' · HP ' + E(m.hp) + '</span></div><button class="tb-b sm gold" data-add="' + E(m.id) + '">＋전투</button></div>'; }).join('') : ''; };
      h += grp('이름 있는 인물', ms.filter(function (m) { return m.named; })) + grp('몬스터·일반 NPC', ms.filter(function (m) { return !m.named; }).sort(function (a, b) { return a.n.localeCompare(b.n, 'ko'); }));
    } else {
      var hs = (L.ho || []).filter(function (x) { return hit(x.n) || hit(x.en) || hit(x.f); }), last = null;
      h += hs.map(function (x) { var g = x.f !== last ? '<div class="grp">' + E(x.f || '기타') + '</div>' : ''; last = x.f; return g + '<div class="li" data-h="' + E(x.id) + '">' + (x.img ? '<img src="' + E(x.img) + '" style="width:40px;height:40px;object-fit:cover;border-radius:4px;flex:none" alt="" loading="lazy">' : '') + '<div style="flex:1;min-width:0"><b>' + E(x.n) + '</b><span class="tb-mut">' + E(x.en) + '</span></div></div>'; }).join('');
    }
    h += '<p class="tb-mut" style="margin-top:12px">' + E(L.src || '') + '. 능력치·마법 물건은 한국어로 옮겼고, 모험 본문은 원문(영어) 그대로예요.</p>';
    ovOpen('lib-ov', h, function (ov) {
      ov.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { LS.tab = b.dataset.t; libOpen(); }; });
      var qi = $('lib-q'); qi.oninput = function () { LS.q = qi.value; var p = qi.selectionStart; libOpen(); var q2 = $('lib-q'); q2.focus(); try { q2.setSelectionRange(p, p); } catch (e) {} };
      ov.querySelectorAll('[data-m]').forEach(function (r) { r.onclick = function (e) { if (e.target.closest('[data-add]')) return; monOpen(r.dataset.m); }; });
      ov.querySelectorAll('[data-add]').forEach(function (b) { b.onclick = function () { var m = monById(b.dataset.add); if (m) { addMon(m, 1); toast(m.n + ' 넣었어요 (전투 순서)'); } }; });
      ov.querySelectorAll('[data-h]').forEach(function (r) { r.onclick = function () { LS.ho = r.dataset.h; hoOpen(LS.ho); }; });
    });
  }
  function hoOpen(id) {
    var x = ((libCached() || {}).ho || []).find(function (h) { return h.id === id; }); if (!x) { LS.ho = null; return libOpen(); }
    var h = hdr(E(x.n), E(x.f), '<button class="tb-b sm" data-back="1">목록</button>')
      + '<div class="tb-mut">' + E(x.en) + '</div>'
      + (x.img ? '<img src="' + E(x.img) + '" alt="" style="max-width:100%;border-radius:6px;margin:8px 0;display:block">' : '')
      + '<div class="tb-row"><button class="tb-b gold" data-show="1">PL에게 보여 주기</button></div>'
      + (x.ko ? '<div style="white-space:pre-wrap;margin:8px 0;padding:8px 10px;background:#fffdf6;border:1px solid ' + TV.line + ';border-radius:6px">' + E(x.ko) + '</div>' : '')
      + (x.html && x.html.replace(/<[^>]+>/g, '').trim() ? '<details' + (x.ko ? '' : ' open') + '><summary class="tb-mut">핸드아웃 내용 (원문)</summary><div class="ho-body">' + cleanHtml(x.html) + '</div></details>' : '')
      + (x.gm ? '<details' + (x.ko ? '' : ' open') + ' style="margin-top:8px"><summary class="tb-mut">GM 메모 (원문)</summary><div class="ho-body">' + cleanHtml(x.gm) + '</div></details>' : '');
    ovOpen('lib-ov', h, function (ov) {
      ov.querySelector('[data-back]').onclick = function () { LS.ho = null; libOpen(); };
      ov.querySelector('[data-show]').onclick = function () { O.revSend({ title: x.n, body: (x.ko || '').slice(0, 600), img: x.img || '' }); };
    });
  }

  /* ---------------- 전투 순서 ---------------- */
  var GI = (function () { try { return JSON.parse(localStorage.getItem('off_cb_gm') || 'null'); } catch (e) { return null; } })() || { on: false, r: 1, cur: 0, L: [] };
  function entName(x) { return x.base + (x.num ? ' ' + x.num : ''); }
  function hpCol(v, m) { if (!(m > 0)) return TV.mut; var p = v / m; return v <= 0 ? '#777' : p > 0.5 ? '#4a7a3a' : p > 0.25 ? '#b0682a' : '#8f2a2a'; }
  function hpWord(v, m) { if (!(m > 0)) return ['', TV.mut]; if (v <= 0) return ['쓰러짐', '#6b6b6b']; var p = v / m; return p >= 1 ? ['멀쩡함', '#4a7a3a'] : p > 0.5 ? ['조금 다침', '#7a7a2a'] : p > 0.25 ? ['많이 다침', '#b0682a'] : ['위태로움', '#8f2a2a']; }
  function sortL() { var c = GI.L[GI.cur]; GI.L.sort(function (a, b) { return (b.v == null ? -99 : b.v) - (a.v == null ? -99 : a.v) || (b.b || 0) - (a.b || 0) || (a.pc ? -1 : 0) - (b.pc ? -1 : 0) || (a.num || 0) - (b.num || 0); }); GI.cur = Math.max(0, GI.L.indexOf(c)); }
  function ensurePcs() {
    O.pcs().forEach(function (p) { if (GI.L.some(function (x) { return x.pc === p.id; })) return; var c = (p.ddb || {}).c; GI.L.push({ id: 'p' + p.id, pc: p.id, base: p.name || (c && c.name) || 'PC', b: c ? c.init : 0, v: null }); });
    GI.L = GI.L.filter(function (x) { return !x.pc || O.pcById(x.pc); });
  }
  function addMon(m, n) {
    n = Math.max(1, n || 1);
    var same = GI.L.filter(function (x) { return x.mid === m.id; }), b = m.init !== '' && m.init != null ? Number(m.init) : O.mod((m.ab || [])[1] || 10);
    var hp = Number(m.hp) || avg(m.hpf) || 0, next = same.reduce(function (a, x) { return Math.max(a, x.num || 0); }, 0);
    if (same.length === 1 && !same[0].num) { same[0].num = 1; next = 1; }
    var numbered = same.length > 0 || n > 1;
    for (var i = 0; i < n; i++) GI.L.push({ id: 'm' + Date.now().toString(36) + i + Math.floor(rnd() * 1000), mid: m.id, base: m.n, num: numbered ? ++next : 0, img: m.img || '', b: b, v: 1 + Math.floor(rnd() * 20) + b, hp: hp, mhp: hp, ac: m.ac, h: false });
    sortL(); giSave(GI.on);
  }
  function addFree(name, n, b, hp, ac) {   // hp · ac: 인카운터 빌더의 SRD 몬스터
    n = Math.max(1, n || 1); var same = GI.L.filter(function (x) { return !x.mid && !x.pc && x.base === name; }), next = same.reduce(function (a, x) { return Math.max(a, x.num || 0); }, 0);
    if (same.length === 1 && !same[0].num) { same[0].num = 1; next = 1; }
    var numbered = same.length > 0 || n > 1;
    for (var i = 0; i < n; i++) GI.L.push({ id: 'f' + Date.now().toString(36) + i, base: name, num: numbered ? ++next : 0, b: b || 0, v: 1 + Math.floor(rnd() * 20) + (b || 0), hp: Number(hp) || 0, mhp: Number(hp) || 0, ac: ac, h: false });
    sortL(); giSave(GI.on);
  }
  function giSave(push) { try { localStorage.setItem('off_cb_gm', JSON.stringify(GI)); } catch (e) {} if (push) giPush(); try { window.offGd && window.offGd.refresh(); } catch (e) {} try { var co = $('ch-ov'); if (co && co.classList.contains('desk-wide') && co.classList.contains('open')) { var ae = document.activeElement; if (!(ae && /INPUT|TEXTAREA/.test(ae.tagName) && co.contains(ae))) O.chDraw(); } } catch (e) {} }
  function giPush() {
    if (!gm()) return;
    if (!GI.on) { O.liveSet('init', { on: 0 }); LIVE_PL = { on: 0 }; return; }
    var vis = GI.L.filter(function (x) { return !x.h; }), cur = GI.L[GI.cur];
    var o = { on: 1, r: GI.r, c: cur && !cur.h ? vis.indexOf(cur) : -1, L: vis.map(function (x) { var w = x.pc ? ['', ''] : hpWord(x.hp, x.mhp); return [entName(x).slice(0, 30), x.pc || '', x.pc && x.v != null ? x.v : '', w[0], x.img || '', x.dead ? 1 : 0, entCond(x)]; }) };
    LIVE_PL = o; O.liveSet('init', o);
  }
  var LIVE_PL = null;
  // PL 폰 (그리고 GM의 미리보기)에서 쓰는 모양
  function rowsFromLive(o) { return (o.L || []).map(function (x, i) { var p = x[1] ? O.pcById(x[1]) : null; return { i: i, name: x[0], pc: x[1], v: x[2], word: x[3], img: x[4] || (p && (p.img || ((p.ddb || {}).c || {}).img)) || '', dead: x[5], p: p, cond: x[6] || (p && p.ddb ? O.curOf(p).cond : []) }; }); }
  function entCond(x) { if (x.pc) { var p = O.pcById(x.pc); return p && p.ddb ? O.curOf(p).cond.slice() : (x.cond || []); } return x.cond || []; }
  function condIcons(L, px, click) { return (L || []).map(function (n) { var c = O.condInfo(n); return '<span class="cic"' + (click ? ' data-cinfo="' + E(n) + '"' : '') + ' title="' + E(n) + '">' + (c.img ? '<img src="' + c.img + '" alt="' + E(n) + '" style="width:' + px + 'px;height:' + px + 'px">' : E(n)) + '</span>'; }).join(''); }
  function condShow(n) {
    var L = n ? [n] : O.COND;
    ovOpen('cinfo-ov', hdr(n ? E(n) : '상태이상 설명') + L.map(function (k) { var c = O.condInfo(k); return '<div class="tb-row" style="align-items:flex-start;flex-wrap:nowrap;border-bottom:1px dashed ' + TV.line + ';padding-bottom:6px">' + (c.img ? '<img src="' + c.img + '" alt="" style="width:34px;height:34px;flex:none">' : '') + '<div><b>' + E(c.n) + '</b><div style="font-size:14px">' + E(c.d) + '</div></div></div>'; }).join('') + (n ? '<div class="tb-row"><button class="tb-b sm" data-allc="1">모든 상태 설명</button></div>' : ''), function (ov) { var b = ov.querySelector('[data-allc]'); if (b) b.onclick = function () { condShow(''); }; });
  }
  function wireCinfo(root) { root.querySelectorAll('[data-cinfo]').forEach(function (e) { e.onclick = function (ev) { ev.stopPropagation(); condShow(e.dataset.cinfo); }; }); }
  // GM: 상태이상 걸기 (PC는 시트에 그대로 저장, 몬스터는 전투 칸에)
  function condPick(kind, id) {
    var p = kind === 'pc' ? O.pcById(id) : null, x = kind === 'pc' ? null : GI.L.find(function (y) { return y.id === id; });
    if (!p && !x) return;
    if (p && !p.ddb) { toast('D&D Beyond 캐릭터를 먼저 연결해 주세요'); return; }
    var L = p ? O.curOf(p).cond : (x.cond = x.cond || []);
    var name = p ? (p.name || 'PC') : entName(x);
    ovOpen('cnd-ov', hdr(E(name), '상태이상 걸기') + '<div class="cpk">' + O.CONDS.map(function (c) { var on = L.indexOf(c[0]) >= 0; return '<button class="tb-b' + (on ? ' on' : '') + '" data-ct="' + E(c[0]) + '"><img src="' + O.condInfo(c[0]).img + '" alt="" style="width:24px;height:24px">' + E(c[0]) + '</button>'; }).join('') + '</div>'
      + (L.length ? '<div style="margin-top:10px">' + L.map(function (n) { var c = O.condInfo(n); return '<div class="tb-row" style="flex-wrap:nowrap;align-items:flex-start"><img src="' + c.img + '" alt="" style="width:22px;height:22px;flex:none"><div style="font-size:14px"><b>' + E(n) + '</b> ' + E(c.d) + '</div></div>'; }).join('') + '</div>' : '<p class="tb-mut">누르면 걸리고, 다시 누르면 풀려요. 전투 순서표와 PL 화면에 아이콘으로 떠요.</p>'), function (ov) {
      ov.querySelectorAll('[data-ct]').forEach(function (b) { b.onclick = function () { var n = b.dataset.ct, i = L.indexOf(n); if (i >= 0) L.splice(i, 1); else L.push(n); if (p) O.touch(p); else { giSave(GI.on); if (isOpen('cb-ov')) cbOpen(); try { O.chDraw(); } catch (e) {} } condPick(kind, id); }; });
    });
  }
  function pcHp(p) { if (!p || !(p.ddb && p.ddb.c)) return null; var u = O.curOf(p); return { v: u.hp, m: p.ddb.c.hp, t: u.temp }; }
  function tvImg(src, px, nm) { src = fixImg(src); return src ? '<img class="tb-img" src="' + E(src) + '" alt="" style="width:' + px + 'px;height:' + px + 'px">' : '<span class="tb-img" style="display:inline-flex;align-items:center;justify-content:center;width:' + px + 'px;height:' + px + 'px;font-weight:bold;font-size:' + Math.round(px * 0.45) + 'px;color:#6d1f2a">' + E(String(nm || '').slice(0, 1)) + '</span>'; }
  function tvHp(r, big) {
    var fs = big ? 15 : 13;
    if (r.pc) { var h = pcHp(r.p); if (!h) return ''; return '<span style="font-size:' + fs + 'px;font-weight:bold;color:' + hpCol(h.v, h.m) + '">' + h.v + '/' + h.m + (h.t ? ' <span style="color:#2d4a6b">+' + h.t + '</span>' : '') + '</span>'; }
    if (r.gmHp) return '<span style="font-size:' + fs + 'px;font-weight:bold;color:' + hpCol(r.gmHp[0], r.gmHp[1]) + '">' + r.gmHp[0] + '/' + r.gmHp[1] + '</span>';
    return r.word ? '<span style="font-size:' + fs + 'px;font-weight:bold;color:' + hpWord(r.word === '쓰러짐' ? 0 : 1, 1)[1] + ';color:' + ({ '멀쩡함': '#4a7a3a', '조금 다침': '#7a7a2a', '많이 다침': '#b0682a', '위태로움': '#8f2a2a', '쓰러짐': '#6b6b6b' }[r.word] || TV.mut) + '">' + E(r.word) + '</span>' : '';
  }
  css.textContent += [
    '.tv{padding:10px;border:1px solid ' + TV.line + ';border-radius:6px;background:' + TV.bg + ';font:14px/1.45 ' + SERIF + ';color:' + TV.ink + '}',
    '.tv .tt{font:bold 17px ' + SERIF + ';letter-spacing:1px;color:' + TV.red + ';border-bottom:1px solid ' + TV.line + ';padding-bottom:3px;display:flex;align-items:baseline}',
    '.tv .tt span{margin-left:auto;font-size:14px;color:' + TV.ink + ';letter-spacing:0}',
    '.tv .now{margin:8px 0 6px;padding:10px;border:1px solid ' + TV.gold + ';border-left:5px solid ' + TV.red + ';border-radius:4px;background:' + TV.cur + ';display:flex;gap:12px;align-items:center}',
    '.tv .now .k{font-size:12px;color:' + TV.mut + '}',
    '.tv .now .nm{font:bold 21px/1.2 ' + SERIF + '}',
    '.tv .now.me{border-left-color:#c8452f;box-shadow:0 0 0 2px #c8452f inset}',
    '.tv .nx{font-size:13px;color:' + TV.mut + ';margin:0 0 6px}',
    '.tv .nx b{color:' + TV.ink + '}',
    '.tv .r{display:flex;align-items:center;gap:8px;padding:5px 4px;border-bottom:1px solid ' + TV.line + '}',
    '.tv .r.cur{background:' + TV.cur + ';font-weight:bold}',
    '.tv .r.dead{color:#888}',
    '.tv .r.dead .n{text-decoration:line-through}',
    '.tv .r.hid{opacity:.6;background:repeating-linear-gradient(45deg,transparent 0 6px,rgba(0,0,0,.04) 6px 12px)}',
    '.tv .r .n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}',
    '.tv .r .iv{width:34px;text-align:right;font-size:13px;color:' + TV.mut + '}',
    '.tv .r input.iv{width:52px;padding:0 2px;box-sizing:border-box;-moz-appearance:textfield;font:bold 16px ' + SERIF + ';text-align:center;border:1px solid ' + TV.line + ';border-radius:4px;background:#fffdf6;min-height:34px;color:' + TV.ink + '}',
    '.tv .r input.iv::-webkit-inner-spin-button,.tv .r input.iv::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}',
    '.tv .cic{display:inline-flex;vertical-align:middle;margin-left:3px;cursor:pointer}',
    '.tv .cic img{object-fit:contain;filter:drop-shadow(0 0 1px rgba(0,0,0,.5))}',
    '.cpk{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:6px}',
    '.cpk .tb-b{justify-content:flex-start}',
    '.tv .r .x{border:0;background:transparent;color:' + TV.mut + ';font-size:13px;min-height:34px;padding:0 4px;cursor:pointer}',
    '.cb-srch{position:relative}',
    '.cb-res{border:1px solid ' + TV.line + ';border-radius:6px;background:#fffdf6;margin-top:4px;max-height:240px;overflow-y:auto}',
    '.cb-res .li{display:flex;align-items:center;gap:8px;padding:6px 8px;border-bottom:1px solid #eadfc6}',
    '.cb-res .li b{flex:1;min-width:0}'
  ].join('\n');
  var CB = { q: '', cnt: {} };
  function tvHtml(rows, o, gmMode) {
    var my = O.mine(), cur = rows.find(function (r) { return r.i === o.c; }), vis = rows.filter(function (r) { return r.i !== o.c; });
    var nxt = null; if (rows.length) { for (var k = 1; k <= rows.length; k++) { var y = rows[((o.c < 0 ? 0 : o.c) + k) % rows.length]; if (y && !y.dead && !y.hid) { nxt = y; break; } } }
    var h = '<div class="tv"><div class="tt">전투 순서' + (o.on ? '<span>' + o.r + '라운드</span>' : '') + '</div>';
    if (!o.on) h += '<div style="padding:8px 0 2px;color:' + TV.mut + '">' + (gmMode ? '아직 시작 전이에요. 우선권을 넣고 [전투 시작]을 누르세요.' : '지금은 전투 중이 아니에요.') + '</div>';
    else if (cur) { var me = !!(cur.pc && my.indexOf(cur.pc) >= 0); h += '<div class="now' + (me ? ' me' : '') + '">' + tvImg(cur.img, 56, cur.name) + '<div style="flex:1;min-width:0"><div class="k">' + (me ? '<b style="color:#c8452f">내 차례!</b>' : '지금 차례') + '</div><div class="nm">' + E(cur.name) + (cur.hid ? ' <span class="tb-mut">(숨김)</span>' : '') + '</div><div>' + tvHp(cur, true) + ' ' + condIcons(cur.cond, 24, true) + '</div></div>' + (gmMode ? '<button class="tb-b red" data-a="next" style="min-height:52px;font-size:16px">턴 종료 ▶</button>' : '') + '</div>'; }
    else h += '<div class="now" style="border-style:dashed;background:transparent;color:' + TV.mut + '">보이지 않는 누군가의 차례예요.</div>';
    if (o.on && nxt) h += '<div class="nx">다음 차례 <b>' + E(nxt.name) + '</b>' + (nxt.pc && my.indexOf(nxt.pc) >= 0 ? ' (나)' : '') + '</div>';
    h += rows.map(function (r) {
      var on = o.on && r.i === o.c;
      return '<div class="r' + (on ? ' cur' : '') + (r.dead ? ' dead' : '') + (r.hid ? ' hid' : '') + '"' + (gmMode ? ' data-row="' + r.i + '"' : '') + '>' + tvImg(r.img, 30, r.name) + '<span class="n">' + E(r.name) + (r.hid ? ' <span class="tb-mut">(숨김)</span>' : '') + condIcons(r.cond, 20, true) + '</span>' + tvHp(r) +
        (gmMode ? '<input class="iv" type="number" inputmode="numeric" data-v="' + r.i + '" value="' + (r.v == null ? '' : r.v) + '" aria-label="우선권"><button class="x" data-cnd="' + r.i + '">상태</button><button class="x" data-hide="' + r.i + '">' + (r.hid ? '보이기' : '숨김') + '</button><button class="x" data-del="' + r.i + '">빼기</button>' : '<span class="iv">' + (r.v === '' || r.v == null ? '' : E(r.v)) + '</span>') + '</div>';
    }).join('');
    return h + '</div>';
  }
  function cbOpen() {
    if (!gm()) {
      var o = window.__offInitLast || { on: 0, L: [] };
      ovOpen('cb-ov', hdr('전투') + tvHtml(rowsFromLive(o), o, false) + '<div class="tb-row"><button class="tb-b sm" data-allc="1">상태이상 설명</button></div>', function (ov) { wireCinfo(ov); var b = ov.querySelector('[data-allc]'); if (b) b.onclick = function () { condShow(''); }; });
      return;
    }
    ensurePcs(); if (!GI.on) sortL(); giSave(false);
    var rows = GI.L.map(function (x, i) { return { i: i, name: entName(x), pc: x.pc, p: x.pc ? O.pcById(x.pc) : null, v: x.v, img: x.img || (x.pc ? (function (p) { return p && (p.img || ((p.ddb || {}).c || {}).img); })(O.pcById(x.pc)) : ''), dead: x.dead, hid: x.h, gmHp: x.mhp ? [x.hp, x.mhp] : null, cond: entCond(x) }; });
    var lib = libMon(), q = CB.q.trim().toLowerCase();
    var res = q ? lib.filter(function (m) { return (m.n + ' ' + m.en).toLowerCase().indexOf(q) >= 0; }).slice(0, 8) : [];
    var h = hdr('전투', 'GM', '<button class="tb-b sm desk-btn' + (deskOn() ? ' on' : '') + '" data-desk="1" title="전투·인카운터·파티·한눈에·시트·자료실·주사위를 골라 한 화면에 나란히">' + (deskOn() ? '노트북 화면 끄기' : '노트북 화면') + '</button>' + (GI.on ? '<button class="tb-b sm" data-a="end">전투 끝</button>' : ''))
      + '<div class="cb-srch"><input class="tb-in" id="cb-q" placeholder="몬스터·NPC 검색해서 넣기 (예: 고블린)" value="' + E(CB.q) + '" autocomplete="off">'
      + (q ? '<div class="cb-res">' + res.map(function (m) { var c = CB.cnt[m.id] || 1; return '<div class="li">' + tvImg(m.img, 32, m.n) + '<b>' + E(m.n) + ' <span class="tb-mut" style="font-weight:normal">HP ' + E(m.hp) + ' · AC ' + E(m.ac) + '</span></b><button class="tb-b sm" data-c="' + E(m.id) + '" data-d="-1">−</button><b style="flex:none;width:22px;text-align:center">' + c + '</b><button class="tb-b sm" data-c="' + E(m.id) + '" data-d="1">+</button><button class="tb-b sm gold" data-put="' + E(m.id) + '">넣기</button></div>'; }).join('')
        + '<div class="li"><b>' + (res.length ? '목록에 없으면: ' : '') + '“' + E(CB.q.trim()) + '” 그대로</b><button class="tb-b sm" data-free="1">넣기</button></div></div>' : '')
        + (!lib.length ? '<div class="tb-mut" style="margin-top:4px">자료실을 불러오는 중이거나 비어 있어요.</div>' : '') + '</div>'
      + '<div style="margin-top:10px">' + tvHtml(rows, { on: GI.on, r: GI.r, c: GI.on ? GI.cur : -1 }, true) + '</div>'
      + '<div class="tb-row" style="margin-top:10px">' + (GI.on ? '<button class="tb-b sm" data-a="prev">◀ 되돌리기</button><span style="flex:1"></span><button class="tb-b sm" data-a="sort">우선권 순으로</button>' : '<button class="tb-b sm" data-a="roll">빈 우선권 굴리기</button><span style="flex:1"></span><button class="tb-b red" data-a="start" style="min-width:140px">전투 시작</button>') + '</div>'
      + '<p class="tb-mut">이름을 누르면 능력치와 HP 칸이 열려요. 숫자 칸은 우선권(PC는 PL이 굴린 값). 숨긴 칸은 PL에게 안 보여요.</p>';
    ovOpen('cb-ov', h, function (ov) {
      var qi = $('cb-q'); qi.oninput = function () { CB.q = qi.value; var p = qi.selectionStart; cbOpen(); var q2 = $('cb-q'); q2.focus(); try { q2.setSelectionRange(p, p); } catch (e) {} };
      qi.onkeydown = function (e) { if (e.key === 'Enter') { var b = ov.querySelector('[data-put]') || ov.querySelector('[data-free]'); if (b) b.click(); } };
      ov.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { var id = b.dataset.c; CB.cnt[id] = Math.max(1, Math.min(20, (CB.cnt[id] || 1) + Number(b.dataset.d))); cbOpen(); }; });
      ov.querySelectorAll('[data-put]').forEach(function (b) { b.onclick = function () { var m = monById(b.dataset.put); if (!m) return; addMon(m, CB.cnt[m.id] || 1); CB.q = ''; CB.cnt = {}; cbOpen(); }; });
      var fb = ov.querySelector('[data-free]'); if (fb) fb.onclick = function () { addFree(CB.q.trim(), 1, 0); CB.q = ''; cbOpen(); };
      ov.querySelectorAll('input[data-v]').forEach(function (inp) { inp.onclick = function (e) { e.stopPropagation(); }; inp.onchange = function () { var x = GI.L[+inp.dataset.v]; if (!x) return; x.v = inp.value === '' ? null : Number(inp.value); if (!GI.on) sortL(); giSave(GI.on); cbOpen(); }; });
      wireCinfo(ov);
      ov.querySelectorAll('[data-cnd]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var x = GI.L[+b.dataset.cnd]; if (!x) return; if (x.pc) condPick('pc', x.pc); else condPick('m', x.id); }; });
      var dk = ov.querySelector('[data-desk]'); if (dk) dk.onclick = function () { deskSet(!deskOn()); };
      ov.querySelectorAll('[data-hide]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var x = GI.L[+b.dataset.hide]; x.h = !x.h; giSave(GI.on); cbOpen(); }; });
      ov.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var c = GI.L[GI.cur], x = GI.L[+b.dataset.del]; if (x.pc && !confirm(entName(x) + ' 을(를) 이번 전투에서 뺄까요?')) return; GI.L.splice(+b.dataset.del, 1); if (x.pc) x.out = 1; GI.cur = Math.max(0, Math.min(GI.L.length - 1, GI.L.indexOf(c) < 0 ? GI.cur : GI.L.indexOf(c))); GI.skip = (GI.skip || []).concat(x.pc ? [x.pc] : []); giSave(GI.on); cbOpen(); }; });
      ov.querySelectorAll('[data-row]').forEach(function (r) { r.onclick = function () { var x = GI.L[+r.dataset.row]; if (!x) return; if (x.pc) { O.chOpen(x.pc); return; } if (x.mid && document.body.classList.contains('off-desk') && monById(x.mid)) { O.chOpen('__desk'); setTimeout(function () { var c = document.getElementById('dkm-' + x.mid); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); try { c.animate([{ boxShadow: '0 0 0 3px #b0892a' }, { boxShadow: '0 0 0 0 transparent' }], { duration: 1200 }); } catch (e) {} } }, 60); return; } if (x.mid) monOpen(x.mid, x.id); else entOpen(x); }; });
      ov.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { cbAct(b.dataset.a); }; });
    });
  }
  function cbAct(a) {
    if (a === 'roll') GI.L.forEach(function (x) { if (x.v == null && !x.pc) x.v = 1 + Math.floor(rnd() * 20) + (Number(x.b) || 0); });
    if (a === 'sort') sortL();
    if (a === 'start') { var miss = GI.L.filter(function (x) { return x.pc && x.v == null; }); if (miss.length && !confirm('우선권이 없는 PC가 있어요: ' + miss.map(entName).join(', ') + '\n그대로 시작할까요? (맨 뒤로 가요)')) return; sortL(); GI.on = true; GI.r = 1; GI.cur = 0; }
    if (a === 'end') { if (!confirm('전투를 끝낼까요? 몬스터는 목록에서 빠져요.')) return; GI.on = false; GI.r = 1; GI.cur = 0; GI.L = GI.L.filter(function (x) { return x.pc; }).map(function (x) { x.v = null; return x; }); }
    if (a === 'next' || a === 'prev') {
      if (!GI.L.length) return; var st = a === 'next' ? 1 : -1, k = GI.cur;
      for (var t = 0; t < GI.L.length; t++) { k += st; if (k >= GI.L.length) { k = 0; GI.r++; } if (k < 0) { k = GI.L.length - 1; GI.r = Math.max(1, GI.r - 1); } if (!GI.L[k].dead || a === 'prev') break; }
      GI.cur = k;
    }
    giSave(true); cbOpen();
  }
  // PL 폰: 위쪽 띠 + 판
  css.textContent += [
    '#ini-ban{position:fixed;left:0;right:0;top:0;z-index:9100;display:none;align-items:center;gap:8px;padding:6px 12px;background:' + TV.bg + ';border-bottom:2px solid ' + TV.red + ';color:' + TV.ink + ';font:bold 14px ' + SERIF + ';box-shadow:0 2px 10px rgba(0,0,0,.25);cursor:pointer}',
    '#ini-ban.on{display:flex}',
    '#ini-ban .rd{color:' + TV.red + '}',
    '#ini-ban.me{background:#7a1f1f;color:#fff3d6;border-color:#c9a045;animation:iniP 1.2s ease-in-out infinite alternate}',
    '#ini-ban.me .rd{color:#ffd27a}',
    '@keyframes iniP{from{background:#7a1f1f}to{background:#a8352a}}',
    'body.ini-on .container{padding-top:38px}',
    'body.ini-on #ch-ov{top:36px}'
  ].join('\n');
  window.offInitLive = function (o) {
    window.__offInitLast = o;
    var ban = $('ini-ban'); if (!ban) { ban = document.createElement('div'); ban.id = 'ini-ban'; document.body.appendChild(ban); ban.onclick = cbOpen; }
    var on = !!(o && o.on && o.L && o.L.length) && !gm();
    ban.classList.toggle('on', on); document.body.classList.toggle('ini-on', on);
    if (!on) { ban.classList.remove('me'); if (!gm() && isOpen('cb-ov')) cbOpen(); return; }
    var rows = rowsFromLive(o), cur = rows[o.c] || null, my = O.mine(), nxt = null;
    for (var k = 1; k <= rows.length; k++) { var y = rows[((o.c < 0 ? 0 : o.c) + k) % rows.length]; if (y && !y.dead) { nxt = y; break; } }
    var me = !!(cur && cur.pc && my.indexOf(cur.pc) >= 0), meNext = !!(nxt && nxt.pc && my.indexOf(nxt.pc) >= 0);
    if (me && !ban.classList.contains('me')) { try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch (e) {} }
    ban.classList.toggle('me', me);
    ban.innerHTML = '<span class="rd">' + o.r + '라운드</span> · ' + (me ? '내 차례!' : '지금 ' + E(cur ? cur.name : '(숨김)')) + (nxt ? ' <span style="font-weight:normal">· 다음 ' + E(nxt.name) + (meNext ? ' (나)' : '') + '</span>' : '') + '<span style="margin-left:auto;font-weight:normal;font-size:12px">눌러서 보기</span>';
    if (isOpen('cb-ov')) cbOpen();
  };

  /* ---------------- 노트북 화면: 왼쪽 전투 순서, 오른쪽 PC 시트 (한눈에) ---------------- */
  function deskOn() { try { return localStorage.getItem('off_desk') === '1'; } catch (e) { return false; } }
  // 여러 판을 켜고 끄며 나란히 놓는 화면은 desk.js (window.offGd)
  function deskApply() { var on = gm() && deskOn() && innerWidth >= 900; document.body.classList.toggle('off-desk', on); try { window.offGd && window.offGd.apply(on); } catch (e) { console.error(e); } return on; }
  function deskSet(on) {
    try { localStorage.setItem('off_desk', on ? '1' : '0'); } catch (e) {}
    var wide = deskApply();
    if (!wide && on) toast('화면이 넓을 때(노트북, 태블릿 가로) 나란히 보여요');
  }
  var rzT = 0; addEventListener('resize', function () { clearTimeout(rzT); rzT = setTimeout(deskApply, 200); });
  window.offDeskApi = { hideOpen: function () { hideOpen(); }, cbOpen: function () { cbOpen(); }, libOpen: function () { libOpen(); }, diceOpen: function () { diceOpen(); }, ovClose: ovClose, isOpen: isOpen, dockSync: dockSync, deskApply: deskApply, deskSet: deskSet };
  css.textContent += [
    '#ch-ov.desk-wide .ch-w{max-width:none}',
    '@media(max-width:899px){.desk-btn{display:none!important}}',
    '#ch-ov .dk{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;align-items:start}',
    '#ch-ov .dk .dkc{margin:0;padding:10px}',
    '#ch-ov .dkh{display:flex;gap:8px;align-items:center}',
    '#ch-ov .dkh img{width:44px;height:44px;border-radius:10px;object-fit:cover;flex:none;background:#ddd}',
    '#ch-ov .dkh b{font-size:16px;display:block;line-height:1.2}',
    '#ch-ov .dks{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:8px 0 4px;text-align:center;font-size:11px;color:#6b5a40}',
    '#ch-ov .dks span{background:#f6ecd6;border-radius:8px;padding:3px 0}',
    '#ch-ov .dks b{display:block;font-size:18px;color:#2b2016}',
    '#ch-ov .dkhp{font:700 26px/1.1 sans-serif;margin-top:4px}',
    '#ch-ov .dkhp small{font-size:15px;color:#6b5a40}',
    '#ch-ov .dk input.num{width:62px;font-size:17px!important;min-height:36px;padding:2px}',
    '#ch-ov .dk .b.sm{min-height:34px;padding:3px 9px}',
    '#ch-ov .dksv{display:grid;grid-template-columns:repeat(3,1fr);gap:2px 8px;font-size:12.5px}',
    '#ch-ov .dksv span{display:flex;justify-content:space-between}',
    '#ch-ov .dksv span.p b{color:#7a4a14}',
    '#ch-ov .dk .pip{width:22px;height:22px}',
    '#ch-ov .dk .slot b{width:auto;font-size:12.5px;min-width:40px}',
    '#ch-ov .dk h4{margin:8px 0 3px;font:700 12.5px sans-serif;color:#7a4a14;border-top:1px dashed #e3d6b8;padding-top:6px}',
    '#ch-ov .dk details{padding:2px 0}',
    '#ch-ov .dk details summary{min-height:26px;font-size:13.5px}',
    '#ch-ov .dk details p{font-size:13px}',
    '#ch-ov .dk img.ico{width:20px;height:20px}',
    '#ch-ov .dkcond{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-top:6px;min-height:28px}',
    '#ch-ov .dkcond .cic{cursor:pointer;display:inline-flex;align-items:center;gap:2px;font-size:12px;background:#f3e6f6;border-radius:12px;padding:1px 6px 1px 2px}',
    '#ch-ov .dkcond .cic img{width:22px;height:22px}',
    '#ch-ov .dkm{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:10px;align-items:start;margin-top:10px}',
    '#ch-ov .dkmon{margin:0;background:#f8f3e6}',
    '#ch-ov .dkmon .sb h2{font-size:19px}',
    '#ch-ov .dkmon .sb .top img{width:56px;height:56px}',
    '#ch-ov .dkinst{margin-bottom:8px;border:1px solid #b0892a;border-left:5px solid #6d1f2a;border-radius:4px;background:#f3e3b8;padding:4px 8px}',
    '#ch-ov .ir{display:flex;align-items:center;gap:5px;flex-wrap:wrap;padding:3px 0;border-bottom:1px dashed #c9b48a;font-size:14px}',
    '#ch-ov .ir:last-child{border-bottom:0}',
    '#ch-ov .ir.dead .irn{text-decoration:line-through;color:#888}',
    '#ch-ov .ir .cic img{width:18px;height:18px}',
    '#ch-ov .ir input.num{width:56px;font-size:15px!important;min-height:32px;padding:2px}',
    '#ch-ov .ir .b.sm{min-height:32px;padding:2px 8px;font-size:12.5px}',
    '#ch-ov .dkat{display:flex;justify-content:space-between;gap:6px;font-size:13px;padding:2px 0}'
  ].join('\n');
  window.offDeskHtml = function () {
    var L = O.pcs(); if (!L.length) return '<div class="card">PC가 없어요.</div>';
    return '<div class="dk">' + L.map(deskCol).join('') + '</div>' + deskMon();
  };
  function deskMon() {
    var ents = GI.L.filter(function (x) { return !x.pc; }), mids = [];
    ents.forEach(function (x) { if (x.mid && mids.indexOf(x.mid) < 0 && monById(x.mid)) mids.push(x.mid); });
    var free = ents.filter(function (x) { return !x.mid || !monById(x.mid); });
    var h = '<div class="card" style="margin-top:12px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">몬스터·NPC <small>전투 순서에 넣은 것</small></h3><button class="b sm" data-dklib="1">자료실에서 찾기</button></div>' + (!ents.length ? '<div class="muted" style="margin-top:6px">전투 순서에 몬스터를 넣으면 여기에 능력치가 나와요.</div>' : '') + '</div>';
    if (!mids.length && !free.length) return h;
    h += '<div class="dkm">' + mids.map(function (mid) {
      var m = monById(mid), list = ents.filter(function (x) { return x.mid === mid; });
      return '<div class="card dkc dkmon" id="dkm-' + E(mid) + '" data-mid="' + E(mid) + '"><div class="dkinst">' + list.map(instRow).join('') + '</div>' + statHtml(m, null) + '</div>';
    }).join('') + (free.length ? '<div class="card dkc dkmon"><h3>직접 넣은 칸</h3><div class="dkinst">' + free.map(instRow).join('') + '</div></div>' : '') + '</div>';
    return h;
  }
  function instRow(x) {
    var hp = x.mhp ? '<b style="color:' + hpCol(x.hp, x.mhp) + '">' + x.hp + '</b>/' + x.mhp : '<span class="muted">HP ?</span>';
    return '<div class="ir' + (x.dead ? ' dead' : '') + '"><b class="irn">' + E(entName(x)) + '</b>' + condIcons(entCond(x), 18, true) + '<span style="flex:1"></span>' + hp
      + '<input class="num" data-irn="' + E(x.id) + '" type="number" inputmode="numeric" placeholder="1"><button class="b sm red" data-ir="dmg" data-id="' + E(x.id) + '">피해</button><button class="b sm grn" data-ir="heal" data-id="' + E(x.id) + '">회복</button><button class="b sm" data-ir="cond" data-id="' + E(x.id) + '">상태</button></div>';
  }
  function instAct(id, a) {
    var x = GI.L.find(function (y) { return y.id === id; }); if (!x) return;
    if (a === 'cond') { condPick('m', id); return; }
    if (!x.mhp) { toast('최대 HP가 없는 칸이에요. 전투 순서에서 이름을 눌러 정해 주세요'); return; }
    var inp = document.querySelector('[data-irn="' + id + '"]'), raw = inp ? inp.value : '', n = raw === '' ? 1 : Math.abs(parseInt(raw, 10) || 0);
    x.hp = Math.max(0, Math.min(x.mhp, x.hp + (a === 'dmg' ? -n : n))); x.dead = x.hp <= 0;
    giSave(GI.on); if (isOpen('cb-ov')) cbOpen(); try { O.chDraw(); } catch (e) {}
  }
  function deskCol(p) {
    var c = (p.ddb || {}).c, id = E(p.id);
    if (!c) return '<div class="card dkc"><b>' + E(p.name || 'PC') + '</b><div class="muted">D&D Beyond 연결 전</div>' + (gm() ? '<button class="b sm" data-pc="' + id + '">연결하기</button>' : '') + '</div>';
    var u = O.curOf(p), pct = Math.max(0, Math.min(100, Math.round(100 * u.hp / (c.hp || 1))));
    var h = '<div class="card dkc"><div class="dkh">' + (c.img || p.img ? '<img src="' + E(c.img || p.img) + '" alt="">' : '') + '<div style="min-width:0;flex:1"><b>' + E(p.name || c.name) + '</b><div class="muted">' + E(c.classes.map(function (x) { return x.ko + ' ' + x.lv; }).join(' / ')) + '</div></div><button class="b sm" data-pc="' + id + '">전체 시트</button></div>'
      + '<div class="dks"><span><b>' + c.ac + '</b>AC</span><span><b>' + sg(c.init) + '</b>우선권</span><span><b>' + c.speed + '</b>이동</span><span><b>' + c.pp + '</b>수동 감지</span></div>'
      + '<div class="dkhp" style="color:' + hpCol(u.hp, c.hp) + '">' + u.hp + '<small> / ' + c.hp + (u.temp ? ' <span style="color:#2d4a6b">임시 ' + u.temp + '</span>' : '') + '</small></div>'
      + '<div class="bar"><i class="' + (pct > 50 ? 'ok' : '') + '" style="width:' + pct + '%"></i></div>'
      + '<div class="row"><input class="num" data-dkn="' + id + '" type="number" inputmode="numeric" placeholder="1"><button class="b sm red" data-dk="dmg" data-id="' + id + '">피해</button><button class="b sm grn" data-dk="heal" data-id="' + id + '">회복</button><button class="b sm" data-dk="temp" data-id="' + id + '">임시</button></div>'
      + (u.hp <= 0 ? '<div class="muted" style="margin-top:4px;color:#9b2b22">쓰러짐 · 죽음 내성 성공 ' + u.ds.s + ' / 실패 ' + u.ds.f + '</div>' : '')
      + '<div class="dkcond">' + u.cond.map(function (n) { var ci = O.condInfo(n); return '<span class="cic" data-cinfo="' + E(n) + '">' + (ci.img ? '<img src="' + ci.img + '" alt="">' : '') + E(n) + '</span>'; }).join('') + '<button class="b sm" data-dk="cond" data-id="' + id + '">상태</button></div>'
      + '<h4>내성</h4><div class="dksv">' + O.AB.map(function (a) { var sv = c.saves[a[0]]; return '<span class="' + (sv.p ? 'p' : '') + '">' + a[1] + '<b>' + sg(sv.v) + (sv.p ? '●' : '') + '</b></span>'; }).join('') + '</div>';
    var sl = '';
    c.slots.forEach(function (n, i) { if (!n) return; var lv = i + 1, used = Number(u.slots[lv]) || 0; sl += '<div class="slot"><b>' + lv + '레벨</b>' + Array.from({ length: n }, function (_, k) { return '<span class="pip' + (k < used ? ' used' : '') + '" data-dk="slot" data-id="' + id + '" data-v="' + lv + ':' + k + '"></span>'; }).join('') + '</div>'; });
    if (c.pact && c.pact.n) { var pu = Number(u.slots.p) || 0; sl += '<div class="slot"><b>계약 ' + c.pact.lv + '</b>' + Array.from({ length: c.pact.n }, function (_, k) { return '<span class="pip' + (k < pu ? ' used' : '') + '" data-dk="slot" data-id="' + id + '" data-v="p:' + k + '"></span>'; }).join('') + '</div>'; }
    c.uses.forEach(function (x, i) { var used = Number(u.uses[x.n]) || 0; sl += '<div class="slot" data-ko="' + E(p.id + '|use|' + x.n) + '"><b style="flex:1">' + E(O.tk(p, 'use', x.n).n || x.n) + '</b>' + Array.from({ length: Math.min(x.max, 8) }, function (_, k) { return '<span class="pip' + (k < used ? ' used' : '') + '" data-dk="use" data-id="' + id + '" data-v="' + i + ':' + k + '"></span>'; }).join('') + '</div>'; });
    if (sl) h += '<h4>슬롯 · 횟수 <span class="muted" style="font-weight:400">눌러서 쓰기</span></h4>' + sl;
    if (c.atk.length) h += '<h4>공격</h4>' + c.atk.map(function (a) { return '<div class="dkat" data-ko="' + E(p.id + '|it|' + a.n) + '"><b>' + E(O.tk(p, 'it', a.n).n || a.n) + '</b><span>' + sg(a.hit) + ' · ' + E(a.dmg) + ' ' + E(O.mk('dmg', a.t) || a.t) + '</span></div>'; }).join('');
    if (c.spells.length) {
      var byLv = {}; c.spells.forEach(function (s) { (byLv[s.lv] = byLv[s.lv] || []).push(s); });
      h += '<h4>주문</h4>' + Object.keys(byLv).sort(function (a, b) { return a - b; }).map(function (lv) { return '<div class="muted" style="font-size:11.5px">' + (lv === '0' ? '소마법' : lv + '레벨') + '</div>' + byLv[lv].map(function (s) { var t = O.tk(p, 'sp', s.n); return '<details data-ko="' + E(p.id + '|sp|' + s.n) + '"><summary>' + (t.img ? '<img class="ico" src="' + E(t.img) + '" alt="" loading="lazy" onerror="this.remove()">' : '') + '<b>' + E(t.n || s.n) + '</b>' + (s.conc ? '<i>집중</i>' : '') + (s.at && s.at !== '행동' ? '<i>' + E(s.at) + '</i>' : '') + '</summary><p>' + E(t.d || s.d) + '</p></details>'; }).join(''); }).join('');
    }
    return h + '</div>';
  }
  function deskAct(id, a, v) {
    var p = O.pcById(id); if (!p || !p.ddb) return; var u = O.curOf(p), c = p.ddb.c;
    if (a === 'cond') { condPick('pc', p.id); return; }
    var inp = document.querySelector('[data-dkn="' + String(p.id).replace(/"/g, '') + '"]'), raw = inp ? inp.value : '', n = raw === '' ? 1 : Math.abs(parseInt(raw, 10) || 0);
    if (a === 'dmg') { var t0 = Math.min(u.temp, n); u.temp -= t0; u.hp = Math.max(0, u.hp - (n - t0)); if (u.hp > 0) u.ds = { s: 0, f: 0 }; }
    else if (a === 'heal') { u.hp = Math.min(c.hp, u.hp + n); u.ds = { s: 0, f: 0 }; }
    else if (a === 'temp') u.temp = n;
    else if (a === 'slot' || a === 'use') { var pr = String(v).split(':'), k = Number(pr[1]), box = a === 'slot' ? u.slots : u.uses, key = a === 'slot' ? pr[0] : c.uses[Number(pr[0])].n, used = Number(box[key]) || 0; box[key] = k < used ? k : k + 1; }
    else return;
    O.touch(p);
  }
  window.offDeskWire = function (ov) {
    try { if (gm() && !document.body.classList.contains('off-desk') && ov.querySelector('.ch-pcs [data-pc="__party"].on')) gnavInto(ov.querySelector('.ch-w'), 'party', 1); } catch (e) {}
    ov.querySelectorAll('[data-ir]').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); instAct(b.dataset.id, b.dataset.ir); }; });
    ov.querySelectorAll('[data-irn]').forEach(function (i) { i.onkeydown = function (e) { if (e.key === 'Enter') instAct(i.dataset.irn, 'dmg'); }; });
    ov.querySelectorAll('.dkmon[data-mid]').forEach(function (c) { var m = monById(c.dataset.mid); if (m) wireStat(c, m, null); });
    var lb = ov.querySelector('[data-dklib]'); if (lb) lb.onclick = function () { LS.tab = 'mon'; LS.ho = null; if (window.offGd && window.offGd.on()) { libOpen(); window.offGd.show('lib'); } else libOpen(); };
    ov.querySelectorAll('[data-dk]').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); deskAct(b.dataset.id, b.dataset.dk, b.dataset.v); }; });
    ov.querySelectorAll('[data-dkn]').forEach(function (i) { i.onkeydown = function (e) { if (e.key === 'Enter') deskAct(i.dataset.dkn, 'dmg'); }; });
    wireCinfo(ov);
  };
  var pcT = 0;
  window.offPcChanged = function () {
    clearTimeout(pcT); pcT = setTimeout(function () {
      if (isOpen('cb-ov')) { var ae = document.activeElement; if (!(ae && /INPUT/.test(ae.tagName) && $('cb-ov').contains(ae))) cbOpen(); }
      if (gm() && GI.on) giPush();
      try { window.offGd && window.offGd.refresh(); } catch (e) {}
    }, 250);
  };
  window.__offTest = { init: function (o) { window.offInitLive(o); }, gi: function () { return GI; }, addMon: function (id, n) { var m = monById(id); if (m) addMon(m, n); return GI; }, setLib: function (L) { LIB = L; LIB.__fresh = 1; }, stat: statHtml, act: cbAct };

  /* ---------------- 파티 현황 (Roll20 '현재 상태' 모양) ---------------- */
  var T = { parch: '#fbf4e2', ink: '#2b1d0e', mut: '#6b5536', red: '#7a1f1f', gold: '#c9a045', blue: '#2d4a6b', line: '#8a6a3f', track: '#d9c9a3', font: "'Palatino Linotype','Book Antiqua',Palatino,Georgia,'Noto Serif KR',serif" };
  css.textContent += [
    '.pb{font-family:' + T.font + ';color:' + T.ink + ';padding:10px;border:1px solid ' + T.line + ';border-radius:4px;background:#ead9b2;background-image:linear-gradient(180deg,#fbf4e2,#ead9b2);box-shadow:0 1px 4px rgba(0,0,0,.35)}',
    '.pb .ttl{margin:-10px -10px 10px;padding:6px 10px;background:' + T.blue + ';color:#f8e9c4;font:bold 16px ' + T.font + ';font-variant:small-caps;letter-spacing:1px;border-radius:3px 3px 0 0}',
    '.pb .pc{margin:0 0 8px;padding:7px 10px;border:1px solid ' + T.line + ';border-left:5px solid ' + T.gold + ';border-radius:4px;background:' + T.parch + ';cursor:pointer}',
    '.pb .pc .nm{font-size:17px;font-weight:bold;font-variant:small-caps;letter-spacing:1px;display:flex;align-items:center;gap:8px}',
    '.pb .pc .nm img{width:30px;height:30px;border-radius:50%;object-fit:cover;border:1px solid ' + T.line + '}',
    '.pb .pc .nm small{font-variant:normal;letter-spacing:0;font-weight:normal;font-size:12.5px;color:' + T.mut + '}',
    '.pb .pc .ln{font-size:14.5px}',
    '.pb .pc .s{font-size:13px;color:' + T.mut + '}',
    '.pb .pc .bar{height:7px;margin:4px 0 2px;background:' + T.track + ';border-radius:3px;overflow:hidden}',
    '.pb .pc .bar i{display:block;height:7px}',
    '.pb .foot{font-size:12px;color:' + T.mut + '}',
    '.pb .add{margin-top:10px;padding-top:8px;border-top:1px dashed ' + T.line + '}'
  ].join('\n');
  function hsl(v, m) { if (!(m > 0)) return T.ink; if (v <= 0) return '#555'; var n = 4, band = Math.min(n, Math.max(1, Math.ceil(v / m * n))), hue = Math.round(120 * (band - 1) / (n - 1)); return 'hsl(' + hue + ',70%,' + (hue > 40 && hue < 90 ? 34 : 38) + '%)'; }
  function dots(n, c) { var h = ''; for (var i = 0; i < 3; i++) h += '<span style="display:inline-block;width:11px;height:11px;margin:0 2px 0 0;vertical-align:middle;border:1.5px solid ' + c + ';border-radius:50%;background:' + (i < n ? c : 'transparent') + '"></span>'; return h; }
  window.offBoardHtml = function () {
    var L = O.pcs(), h = '<div class="pb"><div class="ttl">현재 상태</div>';
    if (!L.length) h += '<div>아직 PC가 없어요.</div>';
    h += L.map(function (p) {
      var c = (p.ddb || {}).c;
      if (!c) return '<div class="pc" data-act="pick" data-v="' + E(p.id) + '"><div class="nm">' + E(p.name || 'PC') + '</div><div class="s">D&D Beyond 연결 전' + (gm() ? ' · 눌러서 연결' : '') + '</div></div>';
      var u = O.curOf(p), pct = Math.max(0, Math.min(100, Math.round(100 * u.hp / (c.hp || 1)))), edge = u.hp <= 0 ? '#555' : u.hp <= c.hp / 2 ? T.red : T.gold;
      var slots = []; (c.slots || []).forEach(function (t, i) { if (t) slots.push({ l: i + 1, t: t, left: t - ((u.slots || {})[i + 1] || 0) }); });
      if (c.pact && c.pact.n) slots.push({ l: c.pact.lv, t: c.pact.n, left: c.pact.n - ((u.slots || {}).p || 0), pact: 1 });
      return '<div class="pc" data-act="pick" data-v="' + E(p.id) + '" style="border-left-color:' + edge + '"><div class="nm">' + (c.img || p.img ? '<img src="' + E(c.img || p.img) + '" alt="">' : '') + E(p.name || c.name) + ' <small>' + E(c.classes.map(function (x) { return x.ko + ' ' + x.lv; }).join(' / ')) + '</small></div>'
        + '<div class="ln">HP <b>' + u.hp + '</b> / ' + c.hp + (u.temp ? ' <span style="color:' + T.blue + '">(임시 +' + u.temp + ')</span>' : '') + ' &nbsp;·&nbsp; AC <b>' + c.ac + '</b> &nbsp;·&nbsp; 수동 지각 <b>' + c.pp + '</b></div>'
        + '<div class="bar"><i style="width:' + pct + '%;background:' + hsl(u.hp, c.hp) + '"></i></div>'
        + (u.hp <= 0 && u.ds ? '<div class="s" style="color:' + T.red + '">죽음 내성 &nbsp;' + dots(u.ds.s, '#2f5f9e') + ' &nbsp;' + dots(u.ds.f, '#a3262a') + '</div>' : '')
        + (slots.length ? '<div class="s">주문 슬롯 ' + slots.map(function (x) { return (x.pact ? '계약 ' : '') + x.l + '레벨 <b style="color:' + (x.left ? T.ink : T.red) + '">' + x.left + '/' + x.t + '</b>'; }).join(' &nbsp; ') + '</div>' : '')
        + ((u.cond || []).length ? '<div class="s" style="color:' + T.red + ';display:flex;flex-wrap:wrap;gap:4px;align-items:center">상태 ' + u.cond.map(function (n) { var ci = O.condInfo(n); return '<b style="display:inline-flex;align-items:center;gap:2px">' + (ci.img ? '<img src="' + ci.img + '" alt="" style="width:20px;height:20px">' : '') + E(n) + '</b>'; }).join(' ') + '</div>' : '') + '</div>';
    }).join('');
    h += '<div class="foot">HP·상태는 각자 캐릭터 화면에서 바꾸면 여기에도 바로 보여요. 카드를 누르면 시트가 열려요.</div>';
    if (gm()) h += '<div class="add"><b style="font-size:14px">D&D Beyond 캐릭터를 PC로 추가</b><div class="tb-row"><input class="tb-in" id="pb-url" placeholder="dndbeyond.com/characters/… 주소" style="flex:1"><button class="tb-b gold" data-act="pbadd">추가</button></div><div class="foot" id="pb-st">캐릭터가 Public이어야 해요. 같은 캐릭터가 이미 있으면 새로 고쳐요.</div></div>';
    return h + '</div>';
  };
  window.offPbAdd = function () {
    var inp = $('pb-url'), url = (inp && inp.value || '').trim(), id = O.ddbId(url), st = $('pb-st');
    if (!id) { toast('D&D Beyond 캐릭터 주소를 넣어 주세요'); return; }
    if (st) st.textContent = '가져오는 중…';
    O.fetchDdb(id).then(function (j) {
      var p = O.pcs().find(function (x) { return x.ddb && O.ddbId(x.ddb.url) === id; });
      if (!p) { addPc(); var a = state.boardTex.pcs; p = a[a.length - 1]; }
      O.applyDdb(p, j, 'https://www.dndbeyond.com/characters/' + id, false);
      p.name = (p.ddb.c.name || p.name || '').trim(); O.save(); try { renderAll(); } catch (e) {}
      O.chDraw(); if (inp) inp.value = '';
    }).catch(function (e) { if (st) st.textContent = '가져오지 못했어요: ' + (e.message || e); });
  };

  /* ---------------- PL 메뉴 숨기기 ---------------- */
  var VIEW_BTN = { quests: 'tab-active', board: 'tab-board', map: 'tab-map', timeline: 'tab-timeline' };
  function showSet() { try { return ((state.boardTex || {}).offShow) || {}; } catch (e) { return {}; } }
  function shownFor(id) { return gm() || id === 'tab-npcs' || !!showSet()[id]; }
  function hideables() {
    var L = [];
    document.querySelectorAll('.top-bar .tab-group > button, .top-bar .action-group > button, .top-bar > .cal-chip').forEach(function (el) {
      if (!el.id || el.id === 'tab-npcs' || /^off-|nav-hide|plv-btn|gmb-btn|gmcast|shoplive|qtrash|sellreq/.test(el.id) || el.classList.contains('nav-hide-btn')) return;
      if (el.dataset.offGm === '1') return;
      L.push({ id: el.id, label: (window.mobBar && mobBar.label ? mobBar.label(el) : '') || el.getAttribute('aria-label') || el.title || el.textContent.trim().slice(0, 12) });
    });
    return L.concat([{ id: 'off-cb', label: '전투 (내 차례 띠는 늘 보여요)' }, { id: 'off-got', label: 'GM이 보여 준 것' }]);
  }
  function gmHid() { try { return gm() && localStorage.getItem('off_gmhide') === '1'; } catch (e) { return false; } }
  var hidCss = null;
  function applyHide() {
    if (!hidCss) { hidCss = document.createElement('style'); hidCss.textContent = '[data-off-hid="1"]{display:none!important}'; document.head.appendChild(hidCss); }
    document.body.classList.add('off-ready');
    var gh = gmHid();
    // 카드 펼쳐 보기(부채꼴) 모드는 쓰지 않아요
    try { if (typeof npcVm === 'function' && npcVm() === 'fan') npcVmSet('card'); } catch (e) {}
    if (gm() && !gh) { document.querySelectorAll('[data-off-hid="1"]').forEach(function (el) { el.removeAttribute('data-off-hid'); }); return; }
    hideables().forEach(function (x) {
      var el = $(x.id); if (!el || /^off-/.test(x.id)) return;
      // 숨김은 속성 + CSS(!important)로: 원래 코드가 display 를 다시 켜도 깜빡이지 않아요
      if (!(gh ? (x.id === 'tab-npcs' || !!showSet()[x.id]) : shownFor(x.id))) { if (el.dataset.offHid !== '1') el.dataset.offHid = '1'; }
      else if (el.dataset.offHid === '1') el.removeAttribute('data-off-hid');
    });
    // 도감 위 작은 설정 아이콘(검색 · 도감 꾸미기 · 필터)도 PL에게는 숨겨요
    ['npc-srch-slot', 'pcjoin-btn', 'hideoff-btn'].forEach(function (id) { var el = $(id); if (el && el.dataset.offHid !== '1') el.dataset.offHid = '1'; });
    if (gh) return;
    try {
      var vm = state.viewMode, bad = vm === 'journal' ? !shownFor(state.jView === 'shop' ? 'tab-shop' : 'tab-journal') : (VIEW_BTN[vm] ? !shownFor(VIEW_BTN[vm]) : false);
      if (bad) setViewMode('npcs', '');
    } catch (e) {}
  }
  function hideOpen() {
    var S = showSet(), L = hideables();
    var h = hdr('PL에게 보일 메뉴', 'GM 설정') + '<p class="tb-mut" style="margin-top:0">도감은 늘 보여요. 켠 것만 PL 화면에 나와요. 그때그때 켜고 끄세요.</p>'
      + '<label class="tb-row" style="justify-content:space-between;background:#f3ead2;border-radius:6px;padding:6px 8px;margin:0 0 6px"><span><b>내 화면에서도 숨기기</b><br><span class="tb-mut" style="font-size:12px">끈 메뉴가 GM 화면 위쪽 줄에서도 사라져요 (이 기기만)</span></span><input type="checkbox" data-gmh="1"' + (gmHid() ? ' checked' : '') + ' style="width:24px;height:24px"></label>'
      + L.map(function (x) { return '<label class="tb-row" style="justify-content:space-between;border-bottom:1px solid ' + TV.line + ';padding:4px 0;margin:0"><span>' + E(x.label) + '</span><input type="checkbox" data-k="' + E(x.id) + '"' + (S[x.id] ? ' checked' : '') + ' style="width:24px;height:24px"></label>'; }).join('')
      + '<div class="tb-row"><button class="tb-b sm" data-all="0">모두 숨기기</button><button class="tb-b sm" data-all="1">모두 보이기</button></div>';
    ovOpen('hide-ov', h, function (ov) {
      var put = function (k, v) { var b = state.boardTex = state.boardTex || {}; var s = b.offShow = Object.assign({}, b.offShow || {}); if (v) s[k] = 1; else delete s[k]; };
      ov.querySelectorAll('[data-k]').forEach(function (c) { c.onchange = function () { put(c.dataset.k, c.checked); O.save(); applyHide(); }; });
      var gc = ov.querySelector('[data-gmh]'); if (gc) gc.onchange = function () { try { localStorage.setItem('off_gmhide', gc.checked ? '1' : '0'); } catch (e) {} applyHide(); try { window.mobBar && mobBar.refresh && mobBar.refresh(); } catch (e) {} };
      ov.querySelectorAll('[data-all]').forEach(function (b) { b.onclick = function () { L.forEach(function (x) { put(x.id, b.dataset.all === '1'); }); O.save(); applyHide(); hideOpen(); }; });
    });
  }

  /* ---------------- 도감에서 PC를 누르면 D&D Beyond 시트 ---------------- */
  // 일반 시트 위에 '플레이 시트로' 버튼 (다시 D&D Beyond 플레이 시트로)
  function genBtn() {
    var ov = $('sheet-ov'); if (!ov) return;
    var b = $('off-gen-back');
    if (!b) {
      b = document.createElement('button'); b.id = 'off-gen-back'; b.type = 'button'; b.textContent = '플레이 시트로';
      b.title = '이 PC를 D&D Beyond 플레이 시트로 봐요';
      b.style.cssText = 'position:fixed;right:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:2147480000;border:1px solid #b0892a;background:#6d1f2a;color:#fff8e6;border-radius:18px;padding:8px 14px;font:700 14px sans-serif;box-shadow:0 3px 10px rgba(0,0,0,.35);cursor:pointer';
      b.onclick = function () { var id = window.__offGenId, p = id && O.pcById(id); if (p && p.sheetMode) { delete p.sheetMode; O.touch(p); } try { closeSheet(); } catch (e) {} b.style.display = 'none'; if (id) O.chOpen(id); };
      document.body.appendChild(b);
    }
    var sync = function () { var on = ov.classList.contains('open'); b.style.display = on && window.__offGenId && O.canEdit(window.__offGenId) ? '' : 'none'; if (on) setTimeout(sync, 1000); };
    sync();
  }
  function hookSheet() {
    if (window.__offSheetHooked || typeof window.openSheet !== 'function') return;
    window.__offSheetHooked = 1;
    var oldSheet = window.openSheet; window.offOldSheet = oldSheet;
    window.openSheet = function (id) {
      var p = O.pcById(id);
      if (window.__offOldOnce || (p && p.sheetMode === 'gen')) { window.__offOldOnce = 0; window.__offGenId = id; var r = oldSheet.apply(this, arguments); genBtn(); return r; }
      O.chOpen(id);
    };
    if (typeof window.tcgPc === 'function') { window.tcgPc = function (id) { O.chOpen(id); }; }
  }

  /* ---------------- 메뉴 ---------------- */
  function boot() {
    hookSheet();
    if (window.mobBar) {
      mobBar.add({ id: 'off-cb', label: '전투', icon: SWORD, main: true, order: 35, show: function () { return shownFor('off-cb'); }, onClick: function () { gmGo('cb'); }, active: function () { return isOpen('cb-ov'); }, badge: function () { var o = window.__offInitLast; return !gm() && o && o.on ? '!' : ''; } });
      mobBar.add({ id: 'off-board', label: '퀘스트 보드', main: true, order: 15, show: function () { return !gm() && shownFor('tab-board') && !shownFor('tab-active'); }, onClick: function () { var b = $('tab-board'); if (b) b.click(); } });
      mobBar.add({ id: 'off-party2', label: '파티 현황', show: function () { return gm(); }, onClick: function () { gmGo('party'); } });
      mobBar.add({ id: 'off-lib', label: '자료실', gm: true, onClick: function () { gmGo('lib'); } });
      mobBar.add({ id: 'off-dice', label: 'GM 주사위', gm: true, onClick: function () { gmGo('dice'); } });
      mobBar.add({ id: 'off-hide', label: 'PL 메뉴 설정', gm: true, onClick: hideOpen });
      var oldGot = null;
    }
    var ag = document.querySelector('.top-bar .action-group');
    if (ag && !$('off-cb-btn')) {
      var st = 'padding:2px 8px;font-weight:700;align-items:center;white-space:nowrap;display:none';
      var mk = function (id, title, txt, fn, gmOnly) { var b = document.createElement('button'); b.id = id; b.className = 'btn btn-secondary'; b.title = title; b.textContent = txt; b.onclick = fn; b.style.cssText = st; b.dataset.offGm = gmOnly ? '1' : ''; ag.insertBefore(b, ag.firstChild); return b; };
      var B = [mk('off-hide-btn', 'PL에게 보일 메뉴', 'PL 메뉴', hideOpen, 1), mk('off-dice-btn', 'GM 주사위', '주사위', function () { gmGo('dice'); }, 1), mk('off-lib-btn', '자료실 (GM)', '자료실', function () { gmGo('lib'); }, 1), mk('off-party-btn', '파티 현황', '파티', function () { gmGo('party'); }), mk('off-cb-btn', '전투 순서', '전투', function () { gmGo('cb'); })];
      B[B.length - 1].innerHTML = '<img src="' + SWORD + '" alt="" style="width:22px;height:22px;margin-right:3px;object-fit:contain">전투';
      // 넓은 화면의 GM: 버튼 하나(노트북 화면)로 합쳐요 · 전투·인카운터·파티·자료실·주사위·PL 메뉴는 노트북 화면 위쪽 줄에
      var dkb = mk('off-desk-btn', '전투 · 인카운터 · 파티 · 한눈에 · 시트 · 자료실 · 주사위를 한 화면에 나란히', 'GM 도구', function () { deskSet(true); }, 1);
      css.textContent += '\nbody.gm-wide #off-cb-btn,body.gm-wide #off-enc-btn,body.gm-wide #off-lib-btn,body.gm-wide #off-dice-btn,body.gm-wide #off-party-btn{display:none!important}#off-desk-btn{display:none!important}body.gm-wide #off-desk-btn{display:inline-flex!important}';
      var wideT = function () { document.body.classList.toggle('gm-wide', gm() && innerWidth >= 900); }; wideT(); addEventListener('resize', wideT);
      setInterval(function () { wideT(); var g = gm(); B.forEach(function (b) { var show = b.dataset.offGm === '1' || b.id === 'off-party-btn' ? g : (g || shownFor('off-cb')); b.style.display = show ? 'inline-flex' : 'none'; }); }, 1500);
    }
    // 파티 판의 '추가' 버튼
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-act="pbadd"]'); if (b) { e.preventDefault(); e.stopPropagation(); window.offPbAdd(); } }, true);
    // 전투 중 PL이 다시 열었을 때 받은 값
    deskApply();
    applyHide(); setInterval(function () { hookSheet(); applyHide(); if (deskOn()) deskApply(); try { mobBar.refresh(); } catch (e) {} }, 1500);
    setTimeout(function () { if (gm()) libLoad(false); }, 4000);
    setInterval(libToGmNpc, 3000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
  window.offAddMon = addMon; window.offAddFree = addFree; window.offLibMon = libMon; window.offLibLoad = libLoad;   // 인카운터 빌더(enc_off.js)가 써요
  window.offCbOpen = cbOpen; window.offLibOpen = libOpen; window.offDiceOpen = diceOpen; window.offHideOpen = hideOpen;
})();
