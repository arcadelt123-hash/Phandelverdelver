/* ===== 오프라인(대면) 세션용 기능 =====
   1) 내 캐릭터: D&D Beyond 캐릭터를 가져와 HP·슬롯·상태이상을 테이블에서 관리
   2) 전투 순서: GM이 넣고 PL 폰에 "내 차례"
   3) GM 공개: 인물·그림·글을 PL 폰에 바로 띄우기
   4) GM 주사위
   5) 세션 기록: 녹음 받아쓰기 텍스트 파일 올리기
   실시간 공유는 저널의 Firebase 방(rooms/<방>/chat/~off…)을 써요. 저장은 저널 데이터(state.boardTex.pcs[].ddb)에 같이 돼요. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var E = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var gm = function () { try { return !!(AUTH_S.gm && !(typeof plView === 'function' && plView())); } catch (e) { return false; } };
  var toast = function (m) { try { showToast(m); } catch (e) { console.log(m); } };
  var pcs = function () { try { return ((state.boardTex || {}).pcs || []).filter(function (p) { return p && p.id != null && !p.off; }); } catch (e) { return []; } };
  var mine = function () { try { var pv = typeof plView === 'function' && plView(); if (pv) { var l = plPcIds([pv]); return l && l.length ? l : [pv]; } return myPcs(); } catch (e) { return []; } };   // 점검: GM이 'PL 화면'으로 볼 때 그 PL의 PC로 (전엔 GM 기기의 선택 'gm'이 그대로 쓰였어요)
  var canEdit = function (id) { try { return canEditPc(id); } catch (e) { return gm(); } };
  var save = function () { try { persistState(); } catch (e) { console.error(e); } };
  var fbOk = function () { return !!(window.__fbx && __fbx.ok()); };
  var mod = function (v) { return Math.floor((Number(v) - 10) / 2); };
  var sg = function (n) { n = Number(n) || 0; return (n >= 0 ? '+' : '−') + Math.abs(n); };
  var css = document.createElement('style'); document.head.appendChild(css);

  /* ================================================================
     1. D&D Beyond 캐릭터 읽기
     ================================================================ */
  var AB = [['str', '근력', 'strength'], ['dex', '민첩', 'dexterity'], ['con', '건강', 'constitution'], ['int', '지능', 'intelligence'], ['wis', '지혜', 'wisdom'], ['cha', '매력', 'charisma']];
  var SK = [['acrobatics', '곡예', 'dex'], ['animal-handling', '동물 조련', 'wis'], ['arcana', '비전학', 'int'], ['athletics', '운동', 'str'], ['deception', '기만', 'cha'], ['history', '역사', 'int'], ['insight', '통찰', 'wis'], ['intimidation', '위협', 'cha'], ['investigation', '수사', 'int'], ['medicine', '의학', 'wis'], ['nature', '자연', 'int'], ['perception', '감지', 'wis'], ['performance', '공연', 'cha'], ['persuasion', '설득', 'cha'], ['religion', '종교', 'int'], ['sleight-of-hand', '손재주', 'dex'], ['stealth', '은신', 'dex'], ['survival', '생존', 'wis']];
  var FULL = [[], [2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 3, 2, 2, 1, 1]];
  var PACT_N = [0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4];
  var CLASS_KO = { Barbarian: '바바리안', Bard: '바드', Cleric: '클레릭', Druid: '드루이드', Fighter: '파이터', Monk: '몽크', Paladin: '팔라딘', Ranger: '레인저', Rogue: '로그', Sorcerer: '소서러', Warlock: '워락', Wizard: '위저드', Artificer: '아티피서', 'Blood Hunter': '블러드 헌터' };
  var CONDS = [
    ['실명', 'blinded', '볼 수 없어서 시각이 필요한 능력 판정에 자동으로 실패해요. 이 생물을 노리는 명중 굴림은 이점, 이 생물의 명중 굴림은 불리점.'],
    ['매혹', 'charmed', '매혹한 상대를 공격하거나 해로운 능력·마법의 대상으로 삼을 수 없어요. 매혹한 상대는 이 생물과의 사회적 능력 판정에 이점.'],
    ['귀먹음', 'deafened', '들을 수 없어서 청각이 필요한 능력 판정에 자동으로 실패해요.'],
    ['공포', 'frightened', '공포의 원천이 보이는 동안 능력 판정과 명중 굴림에 불리점. 원천 쪽으로 스스로 다가갈 수 없어요.'],
    ['붙잡힘', 'grappled', '속도가 0이 돼요. 붙잡은 상대 말고 다른 대상에게 하는 명중 굴림에 불리점. 붙잡은 상대는 이동을 더 써서 이 생물을 끌고 갈 수 있어요.'],
    ['행동불능', 'incapacitated', '행동·추가 행동·반응을 할 수 없고 말도 못 해요. 집중이 깨져요. 우선권 굴림에 불리점.'],
    ['투명', 'invisible', '우선권 굴림에 이점. 이 생물을 노리는 명중 굴림은 불리점, 이 생물의 명중 굴림은 이점(상대가 이 생물을 볼 수 있으면 적용 안 됨).'],
    ['마비', 'paralyzed', '행동불능이고 움직일 수 없어요. 근력·민첩 내성 굴림에 자동 실패. 이 생물을 노리는 명중 굴림은 이점이고, 5피트 안에서 맞히면 치명타.'],
    ['석화', 'petrified', '돌 같은 물질로 변해요. 행동불능이고 움직이거나 말할 수 없으며 주변을 알아채지 못해요. 이 생물을 노리는 명중 굴림은 이점, 근력·민첩 내성 자동 실패. 모든 피해에 저항, 독 면역.'],
    ['중독', 'poisoned', '명중 굴림과 능력 판정에 불리점.'],
    ['넘어짐', 'prone', '기어서만 움직이거나(1피트에 1피트 더 씀) 이동의 절반을 써서 일어나요. 자기 명중 굴림은 불리점. 5피트 안의 공격자는 이점, 그보다 먼 공격자는 불리점.'],
    ['포박', 'restrained', '속도가 0이 돼요. 이 생물을 노리는 명중 굴림은 이점, 이 생물의 명중 굴림은 불리점. 민첩 내성 굴림에 불리점.'],
    ['기절', 'stunned', '행동불능이에요. 근력·민첩 내성 굴림에 자동 실패. 이 생물을 노리는 명중 굴림은 이점.'],
    ['무의식', 'unconscious', '행동불능이고 넘어짐 상태가 되며 들고 있던 것을 떨어뜨려요. 속도 0, 주변을 알아채지 못해요. 이 생물을 노리는 명중 굴림은 이점, 근력·민첩 내성 자동 실패, 5피트 안에서 맞히면 치명타.'],
    ['탈진', 'exhaustion', '단계마다 d20 굴림에 −2, 속도 −5피트. 6단계가 되면 죽어요. 긴 휴식을 마치면 1단계 줄어요.'],
    ['집중', 'concentration', '주문에 집중하는 중이에요. 피해를 받으면 건강 내성 굴림(DC 10과 받은 피해의 절반 중 큰 값, 최대 30)을 하고, 실패하면 집중이 깨져요. 행동불능이 되거나 죽어도 깨져요.']
  ];
  var COND = CONDS.map(function (x) { return x[0]; });
  // 상태이상 그림: Roll20에서 쓰는 Painted Markers 세트(마켓 349493)와 같은 그림. 짝이 없는 것(행동불능·집중)은 원래 그림.
  var PAINTED = { blinded: '7933795/n3lXXL5G8iGuDpqGTd63hA', charmed: '7933796/HL2A1_BIYBGa93pxls3AfA', deafened: '7933797/nsnEcA_gqjJnBB5ed1h2Qw', exhaustion: '7933799/YsauUqhUYMZAT9L4Q9dczA', frightened: '7933804/ey3jn0u0iREAjYFx7UDNEA', grappled: '7933805/CUnTRZgJrk8Zts95LThS-w', invisible: '7933806/gebQsSbG6xud4aCNyiKg8g', paralyzed: '7933807/g2bXodY7ccGQip6BtqATOA', petrified: '7933808/jfwI6sHFNY1oqjncfdYUhQ', poisoned: '7933809/j52aJG7xuAZdjgIYUMt-Pg', prone: '7933811/ilUZz78_Z3rSiL3RtJQvjQ', restrained: '7933813/j-VAcuCiMKFBw4mk1XuucA', stunned: '7933817/TQjrMAMEHhloEMitF9O5qw', unconscious: '7933815/Q8bilxd4IyMLsMiefVgg-Q' };
  var condImg = function (k) { return PAINTED[k] ? 'https://files.d20.io/images/' + PAINTED[k] + '/icon.png' : 'img/cond/' + k + '.png'; };
  var condInfo = function (n) { var x = CONDS.find(function (c) { return c[0] === n || c[1] === n; }); return x ? { n: x[0], k: x[1], d: x[2], img: condImg(x[1]) } : { n: n, k: '', d: '', img: '' }; };
  var condIc = function (n, px) { var c = condInfo(n); return c.img ? '<img class="cond-ic" src="' + c.img + '" alt="" style="width:' + (px || 18) + 'px;height:' + (px || 18) + 'px">' : ''; };
  var DDB_COND = { 1: '실명', 2: '매혹', 3: '귀먹음', 5: '공포', 6: '붙잡힘', 7: '행동불능', 8: '투명', 9: '마비', 10: '석화', 11: '중독', 12: '넘어짐', 13: '포박', 14: '기절', 15: '무의식' };

  function txt(html) {   // D&D Beyond 설명(HTML) → 글자만, 문단은 줄바꿈
    if (!html) return '';
    var d = document.createElement('div'); d.innerHTML = String(html).replace(/<\/(p|li|tr|h\d)>/gi, '\n').replace(/<br\s*\/?>/gi, '\n');
    return (d.textContent || '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 2400);
  }
  /* ---------- 번역 (offline/ko_ddb.js 의 window.OFF_KO, 캐릭터마다 p.ddb.ko 에 저장해 두고 다시 가져와도 그대로) ---------- */
  var KO = function () { return window.OFF_KO || { sp: {}, ft: {}, it: {}, use: {}, misc: {} }; };
  var mk = function (g, v) { return (((KO().misc || {})[g]) || {})[v] || ''; };
  var knorm = function (s) { return String(s || '').toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-z0-9가-힣]+/g, ' ').trim(); };
  function koFill(c, old) {
    var K = KO(), o = old ? JSON.parse(JSON.stringify(old)) : {};
    ['sp', 'ft', 'it', 'use'].forEach(function (k) { o[k] = o[k] || {}; });
    var put = function (cat, n) {
      if (!n || o[cat][n]) return; var e = (K[cat] || {})[n];
      if (cat === 'use') { if (typeof e === 'string') e = { n: e }; else { var f = (K.ft || {})[n] || (K.sp || {})[n]; e = f && f.n ? { n: f.n } : null; } }
      if (e) o[cat][n] = JSON.parse(JSON.stringify(e));
    };
    (c.spells || []).forEach(function (x) { put('sp', x.n); }); (c.feats || []).forEach(function (x) { put('ft', x.n); });
    (c.items || []).forEach(function (x) { put('it', x.n); }); (c.atk || []).forEach(function (x) { put('it', x.n); }); (c.uses || []).forEach(function (x) { put('use', x.n); });
    return o;
  }
  var SHOPK = null;
  function shopKo() {
    if (!SHOPK) SHOPK = Promise.all([fetch('shop_data/items.json').then(function (r) { return r.json(); }), fetch('shop_data/ko/items.json').then(function (r) { return r.json(); })]).then(function (a) {
      var m = {}; a[0].forEach(function (x) { var k = knorm(x.n); if (m[k]) return; var ko = a[1][x.id] || {}; m[k] = { n: ko.n || '', d: ko.d || '', img: x.img || '' }; }); return m;
    }).catch(function () { return {}; });
    return SHOPK;
  }
  function koFillShop(p) {   // 사전에 없는 물건은 상점 데이터(한국어)에서 찾아요
    var c = p.ddb && p.ddb.c, ko = p.ddb && p.ddb.ko; if (!c || !ko) return;
    var miss = c.items.concat(c.atk).filter(function (i) { return !ko.it[i.n]; }); if (!miss.length) return;
    shopKo().then(function (m) { var n = 0; miss.forEach(function (i) { var e = m[knorm(i.n)] || m[knorm(i.n.split(',').map(function (x) { return x.trim(); }).reverse().join(' '))]; if (e && (e.n || e.d) && !ko.it[i.n]) { ko.it[i.n] = { n: e.n, d: e.d, img: e.img }; n++; } }); if (n) { save(); chDraw(); } });
  }
  function koX() { try { return (state.boardTex && state.boardTex.koX) || {}; } catch (e) { return {}; } }   // 저널 저장소(구글 드라이브)에만 있는 번역 · 공개 저장소에 없음
  function tk(p, cat, n) { var ko = (p && p.ddb && p.ddb.ko) || {}, a = (KO()[cat] || {})[n], x = (koX()[cat] || {})[n], b = (ko[cat] || {})[n]; if (typeof a === 'string') a = { n: a }; if (typeof x === 'string') x = { n: x }; if (typeof b === 'string') b = { n: b }; var e = {}; [a, x, b].forEach(function (x) { if (x) Object.keys(x).forEach(function (k) { if (x[k]) e[k] = x[k]; }); }); return e; }
  function nm(p, cat, n) { var e = tk(p, cat, n); return e.n && e.n !== n ? E(e.n) + ' <span class="en">' + E(n) + '</span>' : E(n); }
  var SCH = { abjuration: 1, conjuration: 1, divination: 1, enchantment: 1, evocation: 1, illusion: 1, necromancy: 1, transmutation: 1 };
  function schIcon(sc) { sc = String(sc || '').toLowerCase(); return SCH[sc] ? 'https://media.dndbeyond.com/media/spell-school-icons/' + sc + '.svg' : ''; }   // 그림 없는 주문은 D&D Beyond 학파 아이콘
  function icn(p, cat, n, sc) { var e = tk(p, cat, n), src = e.img || (cat === 'sp' ? schIcon(sc) : ''); return src ? '<img class="ico' + (e.img ? '' : ' sch') + '" src="' + E(src) + '" alt="" loading="lazy" onerror="this.remove()">' : ''; }
  // 주문 한 줄 (기본 주문 탭 · 추가 주문 탭 같이 씀)
  var AT_KO = [[/^1 action$/i, '행동'], [/^1 bonus action$/i, '보너스 행동'], [/^1 reaction.*/i, '반응'], [/^(\d+) minutes?$/i, '$1분'], [/^(\d+) hours?$/i, '$1시간'], [/^1 action \+ 10 minutes$/i, '행동 (의식 10분)'], [/^1 hour \+ 10 minutes$/i, '1시간 (의식 10분)']];
  function atKo(s) { s = String(s || ''); for (var i = 0; i < AT_KO.length; i++) if (AT_KO[i][0].test(s)) return s.replace(AT_KO[i][0], AT_KO[i][1]); return s; }
  function rgKo2(s) { return String(s || '').split('/').map(function (x) { x = x.trim(); var m = x.match(/^(\d+)\s*ft\.?$/i); return m ? m[1] + '피트' : rgKo(x); }).join(' · '); }
  function duKo2(s) { s = String(s || ''); var c = s.match(/^Concentration, up to (.+)$/i); if (c) return '집중, 최대 ' + duKo2(c[1]); return duKo(s.replace(/^(\d+) (minute|hour|round|day)s?$/i, function (_, n, u) { return n + ' ' + u[0].toUpperCase() + u.slice(1) + 's'; })).replace(/^24 Hours$/, '24시간'); }
  var SV_KO = { STR: '근력', DEX: '민첩', CON: '건강', INT: '지능', WIS: '지혜', CHA: '매력' };
  function svKo(s) { var m = String(s || '').match(/^(STR|DEX|CON|INT|WIS|CHA)(?:\s+(\d+))?$/); return m ? SV_KO[m[1]] + ' 내성' + (m[2] ? ' DC ' + m[2] : '') : ''; }
  function cpKo(s) { return String(s || '').replace(/\(.*\)/, '').split(',').map(function (x) { return { V: '음성', S: '동작', M: '물질' }[x.trim()] || x.trim(); }).filter(Boolean).join(' · '); }
  // ---- GM: 시트 항목 우클릭 → 한국어 이름 · 설명 고치기 (이 PC의 p.ddb.ko 에 저장, 다시 가져와도 남아요) ----
  var CATN = { sp: '주문', ft: '특성', it: '장비', use: '능력' };
  function koEdit(id, cat, n) {
    var p = pcById(id); if (!p || !p.ddb) return;
    var t = tk(p, cat, n), c = p.ddb.c || {}, orig = '';
    if (cat === 'sp') orig = (((c.spells || []).concat(p.xsp || [])).find(function (x) { return x.n === n; }) || {}).d || '';
    else if (cat === 'ft') orig = ((c.feats || []).find(function (x) { return x.n === n; }) || {}).d || '';
    else if (cat === 'it') orig = ((c.items || []).find(function (x) { return x.n === n; }) || {}).d || '';
    else if (cat === 'use') { var ux = (c.uses || []).find(function (x) { return x.n === n; }); orig = ux ? useDesc(p, ux) : ''; }
    var ov = $('ko-ed'); if (ov) ov.remove();
    ov = document.createElement('div'); ov.id = 'ko-ed';
    ov.innerHTML = '<div class="w"><h3>' + E(CATN[cat] || '') + ' 고치기 <small>' + E(p.name || '') + '</small></h3><div class="muted">원래 이름: ' + E(n) + '</div>'
      + '<label>이름<input id="ko-n" value="' + E(t.n || '') + '" placeholder="' + E(n) + '"></label>'
      + '<label>설명<textarea id="ko-d" rows="10" placeholder="' + E(orig) + '">' + E(t.d || orig || '') + '</textarea></label>'
      + '<div class="row"><button class="b blu" data-k="save">저장</button><button class="b sm" data-k="reset" title="이 PC에서 고친 것을 지우고 기본 번역으로">기본으로 되돌리기</button><span style="flex:1"></span><button class="b sm" data-k="x">취소</button></div></div>';
    document.body.appendChild(ov);
    var close = function () { ov.remove(); };
    ov.onclick = function (e) { if (e.target === ov) close(); };
    ov.querySelector('[data-k="x"]').onclick = close;
    ov.querySelector('[data-k="save"]').onclick = function () {
      var ko = p.ddb.ko = p.ddb.ko || {}, box = ko[cat] = ko[cat] || {}, cur = box[n]; if (typeof cur === 'string') cur = { n: cur }; cur = cur || {};
      var nv = $('ko-n').value.trim(), dv = $('ko-d').value.trim();
      if (nv) cur.n = nv; else delete cur.n; if (dv && dv !== orig) cur.d = dv; else delete cur.d;
      box[n] = cur; close(); touch(p); toast('고쳤어요');
    };
    ov.querySelector('[data-k="reset"]').onclick = function () { var ko = p.ddb.ko || {}; if (ko[cat]) delete ko[cat][n]; close(); touch(p); toast('기본 번역으로 되돌렸어요'); };
    setTimeout(function () { var i = $('ko-n'); if (i) i.focus(); }, 30);
  }
  // ---- 시트 그림 우클릭: 보기 모드(D&D Beyond 시트 · 일반 시트) · 그림 바꾸기 · 바탕 꾸미기 ----
  var SH_BG = [['', '기본'], ['#f3e7cf', '양피지'], ['#e8eef3', '푸른 종이'], ['#efe3ea', '분홍 종이'], ['#e3ecdf', '초록 종이'], ['#2b2420', '밤']];
  function shMenu(id, x, y) {
    var p = pcById(id); if (!p) return; var m = $('sh-menu'); if (m) m.remove();
    m = document.createElement('div'); m.id = 'sh-menu';
    m.innerHTML = '<div class="mh">시트 보기 모드</div><button data-m="ddb">' + (p.sheetMode === 'gen' ? '' : '✓ ') + '플레이</button><button data-m="gen">' + (p.sheetMode === 'gen' ? '✓ ' : '') + '일반 시트</button>'
      + '<div class="mh">꾸미기</div><button data-m="img">그림 바꾸기</button>' + (p.sheetImg ? '<button data-m="img0">그림 원래대로</button>' : '')
      + '<div class="sw">' + SH_BG.map(function (b, i) { return '<span data-bg="' + i + '" title="' + b[1] + '" class="' + ((p.sheetBg || '') === b[0] ? 'on' : '') + '" style="background:' + (b[0] || '#efe6d2') + '"></span>'; }).join('') + '</div>'
      + (gm() ? '<button data-m="card">카드 꾸미기 (도감)</button>' : '');
    document.body.appendChild(m);
    m.style.left = Math.max(8, Math.min(x, innerWidth - m.offsetWidth - 8)) + 'px'; m.style.top = Math.max(8, Math.min(y, innerHeight - m.offsetHeight - 8)) + 'px';
    var close = function () { m.remove(); document.removeEventListener('mousedown', out, true); };
    var out = function (ev) { if (!m.contains(ev.target)) close(); }; setTimeout(function () { document.addEventListener('mousedown', out, true); }, 0);
    m.onclick = function (ev) {
      var b = ev.target.closest('[data-m],[data-bg]'); if (!b) return;
      if (b.dataset.bg != null) { p.sheetBg = SH_BG[+b.dataset.bg][0]; if (!p.sheetBg) delete p.sheetBg; close(); touch(p); return; }
      var k = b.dataset.m; close();
      if (k === 'gen') { p.sheetMode = 'gen'; touch(p); chClose(); window.__offOldOnce = 1; window.__offGenId = p.id; try { openSheet(p.id); } catch (er) { window.__offOldOnce = 0; console.error(er); } }
      else if (k === 'ddb') { if (p.sheetMode) { delete p.sheetMode; touch(p); } }
      else if (k === 'card') { try { pcCfgOpen(p.id); } catch (er) { console.error(er); } }
      else if (k === 'img0') { delete p.sheetImg; touch(p); }
      else if (k === 'img') {
        var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*';
        f.onchange = function () { var fl = f.files && f.files[0]; if (!fl) return; var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { var S = 240, cv = document.createElement('canvas'), r = Math.min(1, S / Math.max(im.width, im.height)); cv.width = Math.round(im.width * r); cv.height = Math.round(im.height * r); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); p.sheetImg = cv.toDataURL('image/webp', 0.85); touch(p); toast('그림을 바꿨어요'); }; im.src = rd.result; }; rd.readAsDataURL(fl); };
        f.click();
      }
    };
  }
  document.addEventListener('contextmenu', function (e) {
    var im = e.target.closest && e.target.closest('[data-shimg]'); if (!im) return;
    if (!canEdit(im.getAttribute('data-shimg'))) return; e.preventDefault(); shMenu(im.getAttribute('data-shimg'), e.clientX, e.clientY);
  });
  document.addEventListener('contextmenu', function (e) {
    if (!gm() || CH.hist != null) return; var el = e.target.closest && e.target.closest('[data-ko]'); if (!el) return;
    var pr = el.getAttribute('data-ko').split('|'); if (pr.length < 3) return;
    e.preventDefault(); koEdit(pr[0], pr[1], pr.slice(2).join('|'));
  });
  function itEq(u, it) { var o = (u.eq || {})[it.n]; return o == null ? !!it.e : !!o; }
  function itQ(u, it) { var o = (u.qty || {})[it.n]; return o == null ? it.q : Number(o); }
  function nmT(p, n) { return tk(p, 'it', n).n || n; }
  function useDesc(p, x) {   // 횟수 능력 설명: 번역 → 같은 이름 특성 → 원문
    var t = tk(p, 'use', x.n); if (t.d) return t.d;
    var c = p.ddb.c, f = (c.feats || []).find(function (f) { return f.n === x.n || f.n.indexOf(x.n) >= 0 || x.n.indexOf(f.n) >= 0; });
    if (f) return tk(p, 'ft', f.n).d || f.d;
    return x.d || '';
  }
  function koA(p, cat, n) { return ' data-ko="' + E(p.id + '|' + cat + '|' + n) + '"'; }   // GM 우클릭 → 이름·설명 고치기
  function spRow(p, s) {
    var t = tk(p, 'sp', s.n), mat = (String(s.cp || '').match(/M\((.+)\)/) || [])[1];
    return '<details' + koA(p, 'sp', s.n) + '><summary>' + icn(p, 'sp', s.n, s.sc) + '<b>' + nm(p, 'sp', s.n) + '</b>' + (s.conc ? '<i>집중</i>' : '') + (s.rit ? '<i>의식</i>' : '') + (s.at ? '<i>' + E(atKo(s.at)) + '</i>' : '') + (s.rg ? '<i>' + E(rgKo2(s.rg)) + '</i>' : '') + '</summary>'
      + '<div class="muted">' + E([mk('school', s.sc) || s.sc, duKo2(s.du), s.sv ? svKo(s.sv) : '', s.cp ? '구성요소 ' + cpKo(s.cp) : '', s.from].filter(Boolean).join(' · ')) + '</div>'
      + (mat ? '<div class="muted">물질: ' + E(t.m || mat) + '</div>' : '') + '<p>' + E(t.d || s.d || '') + '</p></details>';
  }
  function duKo(s) { return String(s || '').replace(/^Instantaneous$/i, '즉시').replace(/^(\d+) Minutes?$/i, '$1분').replace(/^(\d+) Hours?$/i, '$1시간').replace(/^(\d+) Rounds?$/i, '$1라운드').replace(/^(\d+) Days?$/i, '$1일').replace(/^Until Dispelled$/i, '해제할 때까지').replace(/^Special$/i, '특수'); }
  function rgKo(s) { return String(s || '').replace(/^Touch$/i, '접촉').replace(/^Self$/i, '자신').replace(/^Sight$/i, '시야').replace(/^Unlimited$/i, '무제한'); }

  function ddbId(s) { var m = String(s || '').match(/(?:characters\/|character\/|^)(\d{4,})/); return m ? m[1] : ''; }

  function parseDdb(raw) {
    var d = raw && raw.data ? raw.data : raw; if (!d || !d.name || !Array.isArray(d.stats)) throw new Error('D&D Beyond 캐릭터 JSON이 아니에요');
    var M = [], mods = d.modifiers || {}, inv = d.inventory || [];
    var equipOk = {}; inv.forEach(function (it) { var df = it.definition || {}; if (it.equipped && (!df.canAttune || it.isAttuned)) equipOk[df.id] = 1; });
    Object.keys(mods).forEach(function (k) { (mods[k] || []).forEach(function (m) { if (k === 'item' && !equipOk[m.componentId]) return; M.push(m); }); });
    var has = function (type, sub) { return M.some(function (m) { return m.type === type && m.subType === sub; }); };
    var sum = function (type, sub) { return M.filter(function (m) { return m.type === type && m.subType === sub; }).reduce(function (a, m) { return a + (Number(m.value != null ? m.value : m.fixedValue) || 0); }, 0); };
    var lvl = (d.classes || []).reduce(function (a, c) { return a + (Number(c.level) || 0); }, 0) || 1, prof = Math.ceil(lvl / 4) + 1;
    var sc = {}; AB.forEach(function (a, i) {
      var id = i + 1, f = function (L) { var x = (L || []).find(function (s) { return s.id === id; }); return x && x.value != null ? Number(x.value) : null; };
      var ov = f(d.overrideStats); var v = (f(d.stats) || 10) + (f(d.bonusStats) || 0) + sum('bonus', a[2] + '-score');
      M.filter(function (m) { return m.type === 'set' && m.subType === a[2] + '-score'; }).forEach(function (m) { v = Math.max(v, Number(m.value) || 0); });
      sc[a[0]] = ov != null ? ov : v;
    });
    var mo = {}; AB.forEach(function (a) { mo[a[0]] = mod(sc[a[0]]); });
    var saveB = sum('bonus', 'saving-throws');
    var saves = {}; AB.forEach(function (a) { var p = has('proficiency', a[2] + '-saving-throws'); saves[a[0]] = { v: mo[a[0]] + (p ? prof : 0) + saveB, p: p }; });
    var half = has('half-proficiency', 'ability-checks'), chkB = sum('bonus', 'ability-checks');
    var skills = SK.map(function (s) { var e = has('expertise', s[0]), p = e || has('proficiency', s[0]), hp = !p && half; var v = mo[s[2]] + (e ? prof * 2 : p ? prof : hp ? Math.floor(prof / 2) : 0) + chkB + sum('bonus', s[0]); return { k: s[0], n: s[1], ab: s[2], v: v, p: e ? 2 : p ? 1 : 0 }; });
    var perc = skills.find(function (s) { return s.k === 'perception'; }), inv2 = skills.find(function (s) { return s.k === 'investigation'; }), ins = skills.find(function (s) { return s.k === 'insight'; });
    // 방어도
    var armor = null, shield = 0;
    inv.forEach(function (it) { var df = it.definition || {}; if (!it.equipped || !df.armorClass) return; if (df.armorTypeId === 4) shield = Math.max(shield, Number(df.armorClass) || 2); else if (df.armorTypeId >= 1 && df.armorTypeId <= 3) armor = { ac: Number(df.armorClass) || 10, t: df.armorTypeId, n: df.name }; });
    var ac;
    if (armor) ac = armor.ac + (armor.t === 1 ? mo.dex : armor.t === 2 ? Math.min(2, mo.dex) : 0) + sum('bonus', 'armored-armor-class');
    else { ac = 10 + mo.dex; M.filter(function (m) { return m.type === 'set' && m.subType === 'unarmored-armor-class'; }).forEach(function (m) { var st = AB[(Number(m.statId) || 0) - 1]; var v = 10 + mo.dex + (st ? mo[st[0]] : 0) + (Number(m.value) || 0); ac = Math.max(ac, v); }); ac += sum('bonus', 'unarmored-armor-class'); }
    ac += shield + sum('bonus', 'armor-class');
    // HP
    var hpMax = d.overrideHitPoints != null ? Number(d.overrideHitPoints) : (Number(d.baseHitPoints) || 0) + (Number(d.bonusHitPoints) || 0) + (mo.con + sum('bonus', 'hit-points-per-level')) * lvl;
    hpMax = Math.max(1, hpMax);
    var speed = (((d.race || {}).weightSpeeds || {}).normal || {}).walk || 30; speed += sum('bonus', 'speed') + (armor ? 0 : sum('bonus', 'unarmored-movement'));
    // 직업 · 주문 슬롯
    var classes = (d.classes || []).map(function (c) { var df = c.definition || {}; return { n: df.name || '', ko: CLASS_KO[df.name] || df.name || '', sub: (c.subclassDefinition || {}).name || '', lv: Number(c.level) || 0, hd: Number(df.hitDice) || 8, sr: df.spellRules || null, cast: !!df.canCastSpells || !!(df.spellRules && df.spellRules.levelSpellSlots) }; });
    var casters = classes.filter(function (c) { return c.n !== 'Warlock' && c.sr && Array.isArray(c.sr.levelSpellSlots) && (c.sr.levelSpellSlots[c.lv] || []).some(function (x) { return x > 0; }); });
    var slots = [];
    if (casters.length === 1) slots = (casters[0].sr.levelSpellSlots[casters[0].lv] || []).slice(0, 9);
    else if (casters.length > 1) { var cl = 0; casters.forEach(function (c) { var dv = Number(c.sr.multiClassSpellSlotDivisor) || 1, r = c.sr.multiClassSpellSlotRounding; cl += r === 2 ? Math.ceil(c.lv / dv) : Math.floor(c.lv / dv); }); slots = (FULL[Math.min(20, cl)] || []).slice(); }
    while (slots.length && !slots[slots.length - 1]) slots.pop();
    var wl = classes.find(function (c) { return c.n === 'Warlock'; }), pact = wl ? { n: PACT_N[Math.min(20, wl.lv)] || 0, lv: Math.min(5, Math.ceil(wl.lv / 2)) } : null;
    var hd = {}; classes.forEach(function (c) { hd['d' + c.hd] = (hd['d' + c.hd] || 0) + c.lv; });
    // 주문
    var spells = [], seen = {};
    var addSp = function (s, from, all) {
      var df = s.definition || {}; if (!df.name) return; var lv = Number(df.level) || 0;
      if (!all && lv > 0 && !(s.prepared || s.alwaysPrepared || s.countsAsKnownSpell)) return;
      var key = df.name + '|' + from; if (seen[key]) return; seen[key] = 1;
      var act = df.activation || {}, rg = df.range || {}, du = (df.duration || {});
      var at = { 1: '행동', 3: '추가 행동', 4: '반응', 6: '분', 7: '시간', 0: '' }[act.activationType]; if (act.activationType === 6 || act.activationType === 7) at = (act.activationTime || 1) + at;
      spells.push({ n: df.name, lv: lv, sc: df.school || '', from: from, conc: !!df.concentration, rit: !!df.ritual, at: at || '', rg: rg.rangeValue ? rg.rangeValue + 'ft' : (rg.origin || ''), du: du.durationInterval ? du.durationInterval + ' ' + (du.durationUnit || '') : (du.durationType || ''), d: txt(df.description).slice(0, 1600), lu: s.limitedUse ? (s.limitedUse.maxUses || 0) : 0 });
    };
    (d.classSpells || []).forEach(function (cs) {
      var L = cs.spells || [], anyPrep = L.some(function (s) { return s.prepared || s.alwaysPrepared; });
      var cn = ((d.classes || []).find(function (c) { return c.id === cs.characterClassId; }) || {}).definition; cn = cn ? (CLASS_KO[cn.name] || cn.name) : '직업';
      L.forEach(function (s) { addSp(s, cn, !anyPrep); });
    });
    ['race', 'feat', 'item', 'class', 'background'].forEach(function (k) { ((d.spells || {})[k] || []).forEach(function (s) { addSp(s, { race: '종족', feat: '재주', item: '물건', class: '직업', background: '배경' }[k], true); }); });
    spells.sort(function (a, b) { return a.lv - b.lv || a.n.localeCompare(b.n); });
    // 특성
    var feats = [];
    (d.classes || []).forEach(function (c) { (c.classFeatures || []).forEach(function (f) { var df = f.definition || {}; if (!df.name || (df.requiredLevel || 0) > c.level || /^(Hit Points|Proficiencies|Ability Score Improvement|Subclass|Spellcasting|Equipment)$/i.test(df.name)) return; feats.push({ n: df.name, g: CLASS_KO[(c.definition || {}).name] || '직업', d: txt(df.description).slice(0, 1200) }); }); });
    ((d.race || {}).racialTraits || []).forEach(function (t) { var df = t.definition || {}; if (!df.name || /^(Ability Score|Age|Alignment|Size|Speed|Languages|Creature Type)/i.test(df.name)) return; feats.push({ n: df.name, g: '종족', d: txt(df.description).slice(0, 1200) }); });
    (d.feats || []).forEach(function (f) { var df = f.definition || {}; if (df.name) feats.push({ n: df.name, g: '재주', d: txt(df.description).slice(0, 1200) }); });
    var fseen = {}; feats = feats.filter(function (f) { var k = f.g + f.n; if (fseen[k]) return false; fseen[k] = 1; return true; });
    // 횟수 제한 능력
    var uses = [];
    Object.keys(d.actions || {}).forEach(function (k) { (d.actions[k] || []).forEach(function (a) { var lu = a.limitedUse; if (!lu || !a.name) return; var n = Number(lu.maxUses) || 0; if (lu.useProficiencyBonus) n = prof; if (lu.statModifierUsesId) { var st = AB[lu.statModifierUsesId - 1]; n = Math.max(1, n + (st ? mo[st[0]] : 0)); } if (n > 0) uses.push({ n: a.name, max: n, r: { 1: '짧은 휴식', 2: '긴 휴식', 3: '하루' }[lu.resetType] || '', d: txt(a.description || a.snippet || '').slice(0, 1200) }); }); });
    // 공격 (장착한 무기)
    var atk = [];
    inv.forEach(function (it) { var df = it.definition || {}; if (!it.equipped || df.filterType !== 'Weapon' || !df.damage) return; var props = (df.properties || []).map(function (p) { return p.name; }); var fin = props.indexOf('Finesse') >= 0, rng = df.attackType === 2; var ab = rng ? mo.dex : fin ? Math.max(mo.str, mo.dex) : mo.str; var mb = 0; (df.grantedModifiers || []).forEach(function (m) { if (m.type === 'bonus' && m.subType === 'magic') mb += Number(m.value) || 0; }); atk.push({ n: df.name, hit: ab + prof + mb, dmg: (df.damage.diceString || '') + (ab + mb ? ' ' + sg(ab + mb) : ''), t: df.damageType || '', r: df.range ? df.range + (df.longRange ? '/' + df.longRange : '') + 'ft' : '' }); });
    var items = inv.map(function (it) { var df = it.definition || {}; return { n: df.name || '?', q: Number(it.quantity) || 1, e: !!it.equipped, w: Number(df.weight) || 0, m: !!df.magic, rar: df.rarity || '', d: txt(df.description).slice(0, 600) }; });
    var cur = d.currencies || {};
    var tr = d.traits || {};
    return {
      v: 1, name: d.name, img: (d.decorations || {}).avatarUrl || '', race: (d.race || {}).fullName || (d.race || {}).baseName || '', bg: ((d.background || {}).definition || {}).name || '',
      classes: classes.map(function (c) { return { n: c.n, ko: c.ko, sub: c.sub, lv: c.lv }; }), lvl: lvl, prof: prof,
      sc: sc, mo: mo, saves: saves, skills: skills, pp: 10 + (perc ? perc.v : mo.wis), pi: 10 + (inv2 ? inv2.v : mo.int), pin: 10 + (ins ? ins.v : mo.wis),
      ac: ac, hp: hpMax, hpNow: Math.max(0, hpMax - (Number(d.removedHitPoints) || 0)), temp: Number(d.temporaryHitPoints) || 0, init: mo.dex + sum('bonus', 'initiative'), speed: speed,
      slots: slots, pact: pact, hd: hd, spells: spells, feats: feats.slice(0, 60), uses: uses, atk: atk, items: items,
      money: { pp: cur.pp || 0, gp: cur.gp || 0, ep: cur.ep || 0, sp: cur.sp || 0, cp: cur.cp || 0 },
      cond: (d.conditions || []).map(function (c) { return DDB_COND[c.id]; }).filter(Boolean),
      traits: [tr.personalityTraits, tr.ideals, tr.bonds, tr.flaws].filter(Boolean).join('\n\n').slice(0, 1500)
    };
  }
  window.offParseDdb = parseDdb;

  function fetchDdb(id) {
    var url = 'https://character-service.dndbeyond.com/character/v5/character/' + id;
    var direct = function () { return fetch(url, { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }); };
    var viaServer = function () { return fetchT(execUrl(), { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ __ddb: id }) }, 30000).then(function (o) { if (!o || o.status !== 'OK' || !o.json) throw new Error((o && (o.message || o.status)) || '서버 응답 없음'); return JSON.parse(o.json); }); };
    return direct().catch(function () { return viaServer(); }).then(function (j) { if (j && j.success === false) throw new Error(j.message || '캐릭터가 공개(Public)인지 확인해 주세요'); return j; });
  }

  /* ================================================================
     2. 내 캐릭터 화면
     ================================================================ */
  css.textContent += [
    '#ch-ov{position:fixed;inset:0;z-index:9000;background:#efe6d2;color:#2b2016;overflow-y:auto;-webkit-overflow-scrolling:touch;display:none;font:15px/1.5 "Noto Sans KR",sans-serif}',
    '#ch-ov.open{display:block}',
    'body.mob #ch-ov{bottom:calc(var(--mob-bar-h) + env(safe-area-inset-bottom,0px))}',
    '#ch-ov .ch-w{max-width:760px;margin:0 auto;padding:10px 12px 40px}',
    '#ch-ov .ch-top{display:flex;align-items:center;gap:8px;position:sticky;top:0;z-index:2;background:#efe6d2;padding:6px 0 8px;margin:-10px 0 6px}',
    '#ch-ov .ch-pcs{display:flex;gap:6px;overflow-x:auto;flex:1;padding-bottom:2px}',
    '#ch-ov .ch-pcs button{flex:none;border:1px solid #c9b48a;background:#fff9ec;border-radius:20px;padding:6px 14px;font:600 14px sans-serif;color:#3b2a14;min-height:38px}',
    '#ch-ov .ch-pcs button.on{background:#7a4a14;color:#fff;border-color:#7a4a14}',
    '#ch-ov .ch-x{flex:none;border:0;background:#3b2a14;color:#fff;border-radius:20px;padding:6px 14px;font:600 14px sans-serif;min-height:38px}',
    '#ch-ov .card{background:#fffaf0;border:1px solid #dccaa3;border-radius:14px;padding:12px;margin:0 0 10px;box-shadow:0 1px 3px rgba(0,0,0,.06)}',
    '#ch-ov h3{margin:0 0 8px;font:700 15px sans-serif;color:#7a4a14;display:flex;align-items:center;gap:8px}',
    '#ch-ov h3 small{font-weight:400;color:#8a7a60;font-size:12px}',
    '#ch-ov .hd{display:flex;gap:12px;align-items:center}',
    '#ch-ov .hd img{width:64px;height:64px;border-radius:12px;object-fit:cover;background:#ddd;flex:none}',
    '#ch-ov .hd b{font-size:20px;display:block;line-height:1.2}',
    '#ch-ov .hd .sub{font-size:13px;color:#6b5a40}',
    '#ch-ov .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px}',
    '#ch-ov .st{background:#f6ecd6;border-radius:10px;text-align:center;padding:6px 2px}',
    '#ch-ov .st b{display:block;font-size:20px}',
    '#ch-ov .st span{font-size:11.5px;color:#6b5a40}',
    '#ch-ov .hp{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
    '#ch-ov .hp .big{font:700 34px/1 sans-serif}',
    '#ch-ov .hp .big small{font-size:18px;color:#6b5a40}',
    '#ch-ov .bar{height:10px;border-radius:5px;background:#e3d6b8;overflow:hidden;margin:8px 0}',
    '#ch-ov .bar i{display:block;height:100%;background:linear-gradient(90deg,#b8322a,#d96a3a)}',
    '#ch-ov .bar i.ok{background:linear-gradient(90deg,#3c8a3c,#79b84a)}',
    '#ch-ov .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}',
    '#ch-ov .b{border:1px solid #c9b48a;background:#fff;border-radius:10px;padding:8px 14px;font:600 15px sans-serif;color:#3b2a14;min-height:44px;min-width:44px}',
    '#ch-ov .b.red{background:#9b2b22;color:#fff;border-color:#9b2b22}',
    '#ch-ov .b.grn{background:#2f7a3a;color:#fff;border-color:#2f7a3a}',
    '#ch-ov .b.blu{background:#2b5a8a;color:#fff;border-color:#2b5a8a}',
    '#ch-ov .b.sm{min-height:36px;padding:4px 10px;font-size:13px}',
    '#ch-ov input.num{width:84px;font-size:20px!important;text-align:center;border:1px solid #c9b48a;border-radius:10px;padding:6px;min-height:44px}',
    '#ch-ov .abl{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}',
    '#ch-ov .ab{background:#f6ecd6;border-radius:12px;padding:8px 4px;text-align:center}',
    '#ch-ov .ab .m{font:700 24px/1.1 sans-serif}',
    '#ch-ov .ab .s{font-size:12px;color:#6b5a40}',
    '#ch-ov .ab .sv{font-size:12px;margin-top:2px}',
    '#ch-ov .ab .sv.p{color:#7a4a14;font-weight:700}',
    '#ch-ov .sk{display:grid;grid-template-columns:1fr 1fr;gap:2px 12px}',
    '#ch-ov .sk div{display:flex;justify-content:space-between;padding:5px 2px;border-bottom:1px dashed #e3d6b8;font-size:14.5px}',
    '#ch-ov .sk div.p b{color:#7a4a14}',
    '#ch-ov .sk div.e b{color:#9b2b22}',
    '#ch-ov .cond button{border:1px solid #c9b48a;background:#fff;border-radius:16px;padding:5px 11px;font:13.5px sans-serif;min-height:36px}',
    '#ch-ov .cond button.on{background:#7a2a8a;color:#fff;border-color:#7a2a8a}',
    '#ch-ov .slot{display:flex;align-items:center;gap:8px;padding:4px 0}',
    '#ch-ov .slot b{width:54px;font-size:14px}',
    '#ch-ov .pip{width:34px;height:34px;border-radius:50%;border:2px solid #7a4a14;background:#7a4a14;display:inline-block}',
    '#ch-ov .pip.used{background:transparent}',
    '#ch-ov details{border-bottom:1px solid #eadfc6;padding:6px 0}',
    '#ch-ov details summary{cursor:pointer;font-size:15px;list-style:none;display:flex;gap:6px;align-items:center;min-height:32px}',
    '#ch-ov details summary::-webkit-details-marker{display:none}',
    '#ch-ov details summary i{font-style:normal;font-size:11.5px;color:#8a7a60;border:1px solid #dccaa3;border-radius:8px;padding:0 6px}',
    '#ch-ov details p{white-space:pre-wrap;font-size:14px;margin:6px 0 2px;color:#3b2f22}',
    '#ch-ov .tabs{display:flex;gap:6px;margin:0 0 10px;overflow-x:auto}',
    '#ch-ov .tabs button{flex:none;border:0;border-bottom:3px solid transparent;background:transparent;padding:8px 10px;font:700 15px sans-serif;color:#8a7a60;min-height:42px}',
    '#ch-ov .tabs button.on{color:#3b2a14;border-color:#7a4a14}',
    '#ch-ov .party{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}',
    '#ch-ov .party .card{margin:0;cursor:pointer}',
    '#ch-ov .muted{color:#8a7a60;font-size:13px}',
    '#ch-ov textarea{width:100%;box-sizing:border-box;border:1px solid #c9b48a;border-radius:10px;padding:8px;font:15px/1.5 sans-serif;min-height:110px}',
    '#ch-ov .imp input{width:100%;box-sizing:border-box;border:1px solid #c9b48a;border-radius:10px;padding:8px 10px;font-size:16px;min-height:44px;margin:6px 0}',
    '#ch-ov .ds{display:flex;gap:6px;align-items:center}',
    '#ch-ov .ds .pip{width:26px;height:26px}',
    '#ch-ov .ds .pip.f{border-color:#9b2b22;background:#9b2b22}',
    '#ch-ov .ds .pip.f.used{background:transparent}',
    '#ch-ov .en{font-weight:400;font-size:11.5px;color:#8a7a60;margin-left:4px}',
    '#sh-menu{position:fixed;z-index:9850;background:#fffdf9;border:1.5px solid #b9a98a;border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,.28);padding:6px 0;min-width:190px;font:600 13px sans-serif;color:#4a4033}',
    '#sh-menu .mh{padding:4px 12px;font-size:11px;color:#8d826c}',
    '#sh-menu button{display:block;width:100%;text-align:left;border:0;background:none;padding:7px 14px;font:600 13.5px sans-serif;color:#3b2a14;cursor:pointer}#sh-menu button:hover{background:#f3e7cf}',
    '#sh-menu .sw{display:flex;gap:6px;padding:4px 12px 6px}#sh-menu .sw span{width:22px;height:22px;border-radius:50%;border:1.5px solid #b9a98a;cursor:pointer}#sh-menu .sw span.on{outline:2px solid #7a4a14;outline-offset:1px}',
    '#ch-ov.sh-dark .ch-top{background:#2b2420}#ch-ov.sh-dark .tabs button{color:#efe6d2}',
    '#ch-ov .hd img[data-shimg]{cursor:context-menu}',
    '#ko-ed{position:fixed;inset:0;z-index:9800;background:rgba(20,12,4,.5);display:flex;align-items:center;justify-content:center;font:15px/1.5 "Noto Sans KR",sans-serif;color:#2b2016}',
    '#ko-ed .w{background:#fffaf0;border:1px solid #dccaa3;border-radius:14px;padding:14px;width:min(560px,94vw);max-height:90vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.35)}',
    '#ko-ed h3{margin:0 0 4px;color:#7a4a14;font:700 17px sans-serif}#ko-ed h3 small{font-weight:400;color:#8a7a60;font-size:13px;margin-left:6px}',
    '#ko-ed label{display:block;margin:10px 0 0;font-weight:700;font-size:13px;color:#6b5a40}',
    '#ko-ed input,#ko-ed textarea{display:block;width:100%;box-sizing:border-box;margin-top:4px;border:1px solid #dccaa3;border-radius:8px;padding:8px;font:15px/1.5 "Noto Sans KR",sans-serif;background:#fff}',
    '#ko-ed .row{display:flex;gap:6px;align-items:center;margin-top:12px}',
    '#ko-ed .b{border:1px solid #c9b48a;background:#fff9ec;border-radius:10px;padding:6px 14px;font:600 14px sans-serif;cursor:pointer;color:#3b2a14}#ko-ed .b.blu{background:#2d4a6b;color:#fff;border-color:#2d4a6b}',
    '#ch-ov [data-ko],.gd-ch [data-ko]{-webkit-touch-callout:default}',
    '#ch-ov img.ico.sch{background:#f6ecd6;border-radius:50%;padding:2px;box-sizing:border-box}',
    '#ch-ov .uses details summary .pip{flex:none}',
    '#ch-ov details.gone summary b{text-decoration:line-through;color:#9a8a70}',
    '#ch-ov summary i.eq{background:#7a4a14;color:#fff;border-color:#7a4a14}',
    '#ch-ov .b.on{background:#7a4a14;color:#fff;border-color:#7a4a14}',
    '#ch-ov img.ico{width:26px;height:26px;border-radius:5px;object-fit:cover;background:#2a2622;flex:none;vertical-align:middle}',
    '.cond-ic{vertical-align:middle;flex:none;object-fit:contain}',
    '#ch-ov .cond button{display:inline-flex;align-items:center;gap:4px}',
    '#ch-ov .cond button:disabled{opacity:1;color:#3b2a14}',
    '#ch-ov .cond button.off{opacity:.55}',
    '#ch-ov .cdesc{margin-top:8px;font-size:13.5px;color:#3b2f22}',
    '#ch-ov .cdesc div{display:flex;gap:6px;align-items:flex-start;padding:3px 0}',
    '#ch-ov .hist{background:#f3e3b8;border-color:#b0892a}'
  ].join('\n');

  var CH = { pc: null, tab: 'main' };
  function pcById(id) { return pcs().find(function (p) { return String(p.id) === String(id); }); }
  function curOf(p) { var c = p.ddbCur = p.ddbCur || {}; var s = (p.ddb || {}).c || {}; if (c.hp == null) c.hp = s.hpNow != null ? s.hpNow : s.hp || 0; if (c.temp == null) c.temp = s.temp || 0; c.slots = c.slots || {}; c.cond = c.cond || (s.cond || []).slice(); c.uses = c.uses || {}; c.ds = c.ds || { s: 0, f: 0 }; c.hdUsed = c.hdUsed || 0; return c; }
  function touch(p) { curOf(p).t = Date.now(); save(); chDraw(); try { partyPush(); } catch (e) {} try { window.offPcChanged && offPcChanged(p); } catch (e) {} }

  function chOpen(id) {
    var ov = $('ch-ov'); if (!ov) { ov = document.createElement('div'); ov.id = 'ch-ov'; document.body.appendChild(ov); }
    var L = gm() ? pcs() : pcs().filter(function (p) { return mine().indexOf(p.id) >= 0; });
    if (id) { if (String(id) !== String(CH.pc)) CH.hist = null; CH.pc = id; } else if (!CH.pc || (CH.pc !== '__party' && !pcById(CH.pc))) CH.pc = '__party';
    if (gm()) { var mig = 0; pcs().forEach(function (p) { if (p.ddb && p.ddb.c && !p.ddb.ko) { p.ddb.ko = koFill(p.ddb.c, null); mig = 1; koFillShop(p); } }); if (mig) save(); }
    ov.classList.add('open'); document.body.classList.add('ch-on'); chDraw();
    try { mobBar.refresh(); } catch (e) {}
  }
  function chClose() { var ov = $('ch-ov'); if (ov) ov.classList.remove('open'); document.body.classList.remove('ch-on'); try { mobBar.refresh(); } catch (e) {} }
  window.chOpen = chOpen; window.chClose = chClose;

  function chDraw() {
    var ov = $('ch-ov'); if (!ov || !ov.classList.contains('open')) return;
    var keepY = ov.scrollTop;
    var L = gm() ? pcs() : pcs().filter(function (p) { return mine().indexOf(p.id) >= 0; });
    var tabs = [{ id: '__party', n: '파티 현황' }].concat(gm() && window.offDeskHtml ? [{ id: '__desk', n: '한눈에' }] : []).concat(L.map(function (p) { return { id: p.id, n: p.name || 'PC' }; }));
    var h = '<div class="ch-w"><div class="ch-top"><div class="ch-pcs">' + tabs.map(function (t) { return '<button data-pc="' + E(t.id) + '" class="' + (String(t.id) === String(CH.pc) ? 'on' : '') + '">' + E(t.n) + '</button>'; }).join('') + '</div><button class="ch-x" data-x="1">닫기</button></div>';
    if (!tabs.length) h += '<div class="card">아직 내 캐릭터(PC)가 없어요. GM이 PC를 만들고 나를 연결해 주면 여기에 보여요.</div>';
    else if (CH.pc === '__party') h += partyHtml();
    else if (CH.pc === '__desk' && window.offDeskHtml) h += window.offDeskHtml();
    else { var p = pcById(CH.pc); h += p ? (p.ddb && p.ddb.c ? sheetHtml(p) : importHtml(p)) : '<div class="card">캐릭터를 골라 주세요.</div>'; }
    h += '</div>';
    ov.innerHTML = h; ov.scrollTop = keepY;
    ov.querySelectorAll('[data-pc]').forEach(function (b) { b.onclick = function () { CH.pc = b.dataset.pc; CH.tab = 'main'; CH.hist = null; ov.scrollTop = 0; chDraw(); }; });
    ov.querySelector('[data-x]').onclick = chClose;
    ov.querySelectorAll('[data-act]').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); chAct(b.dataset.act, b.dataset.v, b); }; });
    ov.classList.toggle('desk-wide', CH.pc === '__desk');
    var sp = pcById(CH.pc), sbg = sp && sp.sheetBg; ov.style.background = sbg || ''; ov.classList.toggle('sh-dark', sbg === '#2b2420');
    try { window.offDeskWire && offDeskWire(ov); } catch (e) { console.error(e); }
  }

  function partyHtml() {
    if (window.offBoardHtml) return window.offBoardHtml();
    var L = pcs(); if (!L.length) return '<div class="card">PC가 없어요.</div>';
    return '<div class="card"><h3>파티 한눈에 <small>눌러서 자세히</small></h3><div class="party">' + L.map(function (p) {
      var c = (p.ddb || {}).c; if (!c) return '<div class="card" data-act="pick" data-v="' + E(p.id) + '"><b>' + E(p.name || 'PC') + '</b><div class="muted">D&D Beyond 연결 전</div></div>';
      var u = curOf(p), pct = Math.max(0, Math.min(100, Math.round(100 * u.hp / (c.hp || 1))));
      return '<div class="card" data-act="pick" data-v="' + E(p.id) + '"><b>' + E(p.name || c.name) + '</b> <span class="muted">' + E(c.classes.map(function (x) { return x.ko + ' ' + x.lv; }).join(' / ')) + '</span>'
        + '<div class="bar"><i class="' + (pct > 50 ? 'ok' : '') + '" style="width:' + pct + '%"></i></div>'
        + '<div class="row" style="justify-content:space-between;font-size:14px"><span>HP <b>' + u.hp + '</b>/' + c.hp + (u.temp ? ' (+' + u.temp + ')' : '') + '</span><span>AC <b>' + c.ac + '</b></span><span>감지 <b>' + c.pp + '</b></span></div>'
        + (u.cond.length ? '<div class="muted" style="color:#7a2a8a">' + E(u.cond.join(' · ')) + '</div>' : '') + '</div>';
    }).join('') + '</div></div>';
  }

  function importHtml(p) {
    var ed = gm();
    return '<div class="card imp"><h3>D&D Beyond에서 가져오기</h3>'
      + (ed ? '<ol style="margin:0 0 6px 18px;padding:0;font-size:14px"><li>D&D Beyond 캐릭터 화면 → <b>Edit</b> → <b>Home</b> 아래 <b>Character Privacy</b>를 <b>Public</b>으로 바꿔요.</li><li>캐릭터 주소를 붙여넣어요. (예: dndbeyond.com/characters/12345678)</li></ol>'
        + '<input id="ch-url" placeholder="https://www.dndbeyond.com/characters/…" inputmode="url" value="' + E((p.ddb || {}).url || '') + '"><div class="row"><button class="b blu" data-act="imp">가져오기</button><button class="b sm" data-act="paste">JSON 붙여넣기</button></div><div id="ch-imp-st" class="muted" style="margin-top:6px"></div>'
        : '<div class="muted">GM이 D&D Beyond 캐릭터를 연결하면 여기에 시트가 보여요.</div>') + '</div>';
  }

  function sheetHtml(p0) {
    var HI = CH.hist != null && (p0.ddbHist || [])[CH.hist], p = HI ? { id: p0.id, name: p0.name, img: p0.img, ddb: { c: HI.c, ko: HI.ko, at: HI.at }, ddbCur: {} } : p0;
    var c = p.ddb.c, u = curOf(p), ed = !HI && canEdit(p.id), G = !HI && gm(), pct = Math.max(0, Math.min(100, Math.round(100 * u.hp / (c.hp || 1))));
    var h = (HI ? '<div class="card hist"><div class="row" style="justify-content:space-between"><b>' + HI.lvl + '레벨 때 시트 (기록, ' + (HI.at ? new Date(HI.at).toLocaleDateString('ko-KR') : '') + ')</b><button class="b sm" data-act="hist" data-v="">지금 시트로</button></div></div>' : '')
      + '<div class="card"><div class="hd"><img data-shimg="' + E(p0.id) + '" title="우클릭: 시트 꾸미기 · 보기 모드" src="' + E(p0.sheetImg || c.img || p.img || '') + '" alt="" onerror="this.style.visibility=\'hidden\'"><div style="flex:1;min-width:0"><b>' + E(p.name || c.name) + '</b><div class="sub">' + E([mk('race', c.race) || c.race, c.classes.map(function (x) { return x.ko + (x.sub ? '(' + (mk('sub', x.sub) || x.sub) + ')' : '') + ' ' + x.lv; }).join(' / ')].filter(Boolean).join(' · ')) + '</div><div class="sub">' + E(mk('bg', c.bg) || c.bg || '') + '</div></div></div>'
      + '<div class="stats"><div class="st"><b>' + c.ac + '</b><span>방어도</span></div><div class="st"><b>' + sg(c.init) + '</b><span>우선권</span></div><div class="st"><b>' + c.speed + '</b><span>이동(ft)</span></div><div class="st"><b>' + sg(c.prof) + '</b><span>숙련</span></div></div></div>';
    // HP
    h += '<div class="card"><h3>체력' + (u.temp ? ' <small>임시 ' + u.temp + '</small>' : '') + '</h3><div class="hp"><div class="big">' + u.hp + '<small> / ' + c.hp + '</small></div></div><div class="bar"><i class="' + (pct > 50 ? 'ok' : '') + '" style="width:' + pct + '%"></i></div>';
    if (ed) h += '<div class="row"><input class="num" id="ch-n" type="number" inputmode="numeric" placeholder="1"><button class="b red" data-act="dmg">피해</button><button class="b grn" data-act="heal">회복</button><button class="b" data-act="temp">임시</button></div>';
    if (u.hp <= 0) h += '<div style="margin-top:10px"><b>죽음 내성</b><div class="ds" style="margin-top:4px">성공 ' + [0, 1, 2].map(function (i) { return '<span class="pip' + (u.ds.s > i ? '' : ' used') + '" ' + (ed ? 'data-act="ds" data-v="s' + i + '"' : '') + '></span>'; }).join('') + '&nbsp; 실패 ' + [0, 1, 2].map(function (i) { return '<span class="pip f' + (u.ds.f > i ? '' : ' used') + '" ' + (ed ? 'data-act="ds" data-v="f' + i + '"' : '') + '></span>'; }).join('') + '</div></div>';
    h += '<div class="cond row" style="margin-top:10px">' + COND.map(function (n) { var on = u.cond.indexOf(n) >= 0, can = G || (ed && n === '집중'); if (!can && !on) return ''; return '<button ' + (can ? 'data-act="cond" data-v="' + n + '"' : 'disabled') + ' class="' + (on ? 'on' : 'off') + '">' + condIc(n, 18) + n + '</button>'; }).join('') + (!G ? '<span class="muted">' + (u.cond.filter(function (x) { return x !== '집중'; }).length ? '' : '상태이상은 GM이 걸어요') + '</span>' : '') + '</div>';
    if (u.cond.length) h += '<div class="cdesc">' + u.cond.map(function (n) { var ci = condInfo(n); return '<div>' + condIc(n, 20) + '<span><b>' + E(n) + '</b> ' + E(ci.d) + '</span></div>'; }).join('') + '</div>';
    if (ed) h += '<div class="row" style="margin-top:10px"><button class="b sm" data-act="short">짧은 휴식</button><button class="b sm" data-act="long">긴 휴식</button></div>';
    h += '</div>';
    // 탭
    var T = [['main', '능력'], ['spell', '주문'], ['feat', '특성'], ['item', '장비'], ['memo', '메모']].concat((p0.xsp || []).length ? [['xsp', '추가 주문']] : []);
    if (!c.spells.length && !c.slots.length && !c.pact) T = T.filter(function (t) { return t[0] !== 'spell'; });
    h += '<div class="tabs">' + T.map(function (t) { return '<button data-act="tab" data-v="' + t[0] + '" class="' + (CH.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (CH.tab === 'main') {
      h += '<div class="card"><h3>능력치 <small>아래 작은 글씨는 내성</small></h3><div class="abl">' + AB.map(function (a) { var sv = c.saves[a[0]]; return '<div class="ab"><div class="s">' + a[1] + '</div><div class="m">' + sg(c.mo[a[0]]) + '</div><div class="s">' + c.sc[a[0]] + '</div><div class="sv' + (sv.p ? ' p' : '') + '">내성 ' + sg(sv.v) + (sv.p ? ' ●' : '') + '</div></div>'; }).join('') + '</div>'
        + '<div class="row muted" style="margin-top:8px;gap:14px"><span>수동 감지 <b>' + c.pp + '</b></span><span>수동 통찰 <b>' + c.pin + '</b></span><span>수동 수사 <b>' + c.pi + '</b></span></div></div>';
      h += '<div class="card"><h3>기술 <small>● 숙련 · ◆ 전문</small></h3><div class="sk">' + c.skills.map(function (s) { return '<div class="' + (s.p === 2 ? 'e' : s.p ? 'p' : '') + '"><span>' + s.n + (s.p === 2 ? ' ◆' : s.p ? ' ●' : '') + '</span><b>' + sg(s.v) + '</b></div>'; }).join('') + '</div></div>';
      var atkL = c.atk.filter(function (a) { return !(u.eq && u.eq[a.n] === false); });
      if (atkL.length) h += '<div class="card"><h3>공격</h3>' + atkL.map(function (a) { return '<div' + koA(p, 'it', a.n) + ' class="row" style="justify-content:space-between;padding:5px 0;border-bottom:1px dashed #e3d6b8"><span class="row" style="gap:6px">' + icn(p, 'it', a.n) + '<b>' + nm(p, 'it', a.n) + '</b></span><span>명중 <b>' + sg(a.hit) + '</b> · ' + E(a.dmg) + ' ' + E(mk('dmg', a.t) || a.t) + (a.r ? ' · ' + E(a.r) : '') + '</span></div>'; }).join('') + '</div>';
      if (c.uses.length) h += '<div class="card uses">' + c.uses.map(function (x, i) { var used = Number(u.uses[x.n]) || 0, d = useDesc(p, x); return '<details' + koA(p, 'use', x.n) + '><summary><b style="flex:1">' + nm(p, 'use', x.n) + ' <span class="muted">' + E(x.r) + '</span></b>' + Array.from({ length: Math.min(x.max, 10) }, function (_, k) { return '<span class="pip' + (k < used ? ' used' : '') + '" ' + (ed ? 'data-act="use" data-v="' + i + ':' + k + '"' : '') + '></span>'; }).join('') + '</summary><p>' + (d ? E(d) : '<span class="muted">설명이 없어요</span>') + '</p></details>'; }).join('') + '</div>';
    }
    if (CH.tab === 'spell') {
      var sl = '';
      c.slots.forEach(function (n, i) { if (!n) return; var lv = i + 1, used = Number(u.slots[lv]) || 0; sl += '<div class="slot"><b>' + lv + '레벨</b>' + Array.from({ length: n }, function (_, k) { return '<span class="pip' + (k < used ? ' used' : '') + '" ' + (ed ? 'data-act="slot" data-v="' + lv + ':' + k + '"' : '') + '></span>'; }).join('') + '</div>'; });
      if (c.pact && c.pact.n) { var pu = Number(u.slots.p) || 0; sl += '<div class="slot"><b>계약 ' + c.pact.lv + '</b>' + Array.from({ length: c.pact.n }, function (_, k) { return '<span class="pip' + (k < pu ? ' used' : '') + '" ' + (ed ? 'data-act="slot" data-v="p:' + k + '"' : '') + '></span>'; }).join('') + '</div>'; }
      if (sl) h += '<div class="card"><h3>주문 슬롯 <small>눌러서 쓰기 · 다시 누르면 되돌리기</small></h3>' + sl + '</div>';
      var byLv = {}; c.spells.forEach(function (s) { (byLv[s.lv] = byLv[s.lv] || []).push(s); });
      Object.keys(byLv).sort(function (a, b) { return a - b; }).forEach(function (lv) {
        h += '<div class="card"><h3>' + (lv === '0' ? '소마법' : lv + '레벨 주문') + '</h3>' + byLv[lv].map(function (s) { return spRow(p, s); }).join('') + '</div>';
      });
    }
    if (CH.tab === 'feat') h += '<div class="card"><h3>특성 · 재주</h3>' + (c.feats.length ? c.feats.map(function (f) { var t = tk(p, 'ft', f.n); return '<details' + koA(p, 'ft', f.n) + '><summary><b>' + nm(p, 'ft', f.n) + '</b><i>' + E(f.g) + '</i></summary><p>' + E(t.d || f.d) + '</p></details>'; }).join('') : '<div class="muted">없어요</div>') + '</div>' + (c.traits ? '<div class="card"><h3>성격 · 이상 · 유대 · 단점</h3><p style="white-space:pre-wrap;margin:0">' + E(c.traits) + '</p></div>' : '');
    if (CH.tab === 'item') {
      h += '<div class="card"><h3>D&D Beyond 장비 <small>' + (ed ? '장착·사용은 여기서 바꿔요' : '가져온 때 기준') + '</small></h3>' + (c.items.length ? c.items.map(function (it, ii) { var t = tk(p, 'it', it.n), d = t.d || it.d, eq = itEq(u, it), q = itQ(u, it);
        return '<details' + koA(p, 'it', it.n) + (q <= 0 ? ' class="gone"' : '') + '><summary>' + icn(p, 'it', it.n) + (eq ? '<i class="eq">장착</i>' : '') + '<b>' + nm(p, 'it', it.n) + '</b>' + (q !== 1 ? ' ×' + q : '') + (it.m ? '<i>마법</i>' : '') + '</summary>'
          + (ed ? '<div class="row" style="margin:4px 0"><button class="b sm' + (eq ? ' on' : '') + '" data-act="eq" data-v="' + ii + '">' + (eq ? '장착 풀기' : '장착하기') + '</button><button class="b sm" data-act="iuse" data-v="' + ii + '"' + (q <= 0 ? ' disabled' : '') + '>사용 (−1)</button><button class="b sm" data-act="iadd" data-v="' + ii + '">+1</button></div>' : '')
          + (d ? '<p>' + E(d) + '</p>' : '') + '</details>'; }).join('') : '<div class="muted">없어요</div>') + '</div>';
      if (!HI) h += '<div class="card"><h3>저널 가방 · 돈</h3><div class="muted" style="margin-bottom:8px">상점에서 사고판 물건과 돈은 저널 가방에 있어요.</div><div class="row"><button class="b sm" data-act="bag">저널 가방 열기</button>' + (ed ? '<button class="b sm" data-act="ddb2bag">D&D Beyond 장비·돈을 저널 가방에 넣기</button>' : '') + '</div></div>';
    }
    if (CH.tab === 'xsp') {
      var xl = p0.xsp || [], byL = {}; xl.forEach(function (s) { (byL[s.lv] = byL[s.lv] || []).push(s); });
      h += '<div class="card"><div class="muted">GM이 고를 수 있게 열어 준 주문이에요. 실제로 준비하거나 배운 주문은 [주문] 탭에 있어요.</div></div>';
      Object.keys(byL).sort(function (a, b) { return a - b; }).forEach(function (lv) {
        h += '<div class="card"><h3>' + (lv === '0' ? '소마법' : lv + '레벨 주문') + ' <small>' + byL[lv].length + '개</small></h3>' + byL[lv].map(function (s) { return spRow(p, s); }).join('') + '</div>';
      });
    }
    if (CH.tab === 'memo') h += '<div class="card"><h3>메모 <small>세션 중 적어 둘 것</small></h3><textarea id="ch-memo" ' + (ed ? '' : 'readonly') + ' placeholder="예: 고블린 동굴 지도 조각, 군드렌에게 받을 돈 10gp">' + E(u.memo || '') + '</textarea>' + (ed ? '<div class="row" style="margin-top:6px"><button class="b sm" data-act="memo">저장</button></div>' : '') + '</div>';
    if (!HI && (G || (p0.ddbHist || []).length)) h += '<div class="card"><div class="row" style="justify-content:space-between"><span class="muted">' + (G && p.ddb.at ? 'D&D Beyond에서 ' + new Date(p.ddb.at).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + '에 가져옴' : '') + '</span>' + (G ? '<span class="row"><button class="b sm" data-act="re">다시 가져오기</button><button class="b sm" data-act="unlink">연결 끊기</button></span>' : '') + '</div>'
      + (G ? '<div class="muted" style="margin-top:6px">다시 가져오기: 번역은 그대로 두고 바뀐 수치·새 주문·새 물건만 반영해요. 레벨이 바뀌면 이전 시트는 아래 기록에 남아요.</div>' : '')
      + ((p0.ddbHist || []).length ? '<div class="row" style="margin-top:8px"><span class="muted">지난 레벨 기록</span>' + p0.ddbHist.map(function (x, i) { return '<button class="b sm" data-act="hist" data-v="' + i + '">' + x.lvl + '레벨 (' + (x.at ? new Date(x.at).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' }) : '') + ')</button>'; }).join('') + '</div>' : '') + '</div>';
    return h;
  }

  async function chAct(a, v, el) {
    var p = pcById(CH.pc);
    if (a === 'pick') { CH.pc = v; CH.tab = 'main'; chDraw(); return; }
    if (a === 'tab') { CH.tab = v; chDraw(); return; }
    if (a === 'hist') { CH.hist = v === '' || v == null ? null : Number(v); var o2 = $('ch-ov'); if (o2) o2.scrollTop = 0; chDraw(); return; }
    if (!p) return;
    if (CH.hist != null) return;
    if (/^(imp|re|paste|unlink)$/.test(a) && !gm()) { toast('캐릭터 연결은 GM이 해요'); return; }
    if (a === 'imp' || a === 're') {
      var id = ddbId(a === 're' ? (p.ddb || {}).url : ($('ch-url') || {}).value); if (!id) { toast('캐릭터 주소(숫자가 든 주소)를 넣어 주세요'); return; }
      var st = $('ch-imp-st'); if (st) st.textContent = '가져오는 중…'; else toast('가져오는 중…');
      try { var j = await fetchDdb(id); applyDdb(p, j, 'https://www.dndbeyond.com/characters/' + id, a === 're'); }
      catch (e) { if (st) st.innerHTML = '가져오지 못했어요: ' + E(e.message || e) + '<br>캐릭터가 <b>Public</b>인지 확인해 주세요. 그래도 안 되면 [JSON 붙여넣기]를 써 주세요.'; else toast('가져오지 못했어요: ' + (e.message || e)); }
      return;
    }
    if (a === 'paste') {
      var id2 = ddbId(($('ch-url') || {}).value);
      var t = await jPrompt('1) 아래 주소를 새 탭에서 열어요\nhttps://character-service.dndbeyond.com/character/v5/character/' + (id2 || '캐릭터번호') + '\n2) 나온 글을 모두 복사해서 여기에 붙여넣어요', '');
      if (!t) return; try { applyDdb(p, JSON.parse(t), id2 ? 'https://www.dndbeyond.com/characters/' + id2 : '', false); } catch (e) { jAlert('읽지 못했어요: ' + (e.message || e)); }
      return;
    }
    if (a === 'unlink') { if (!(await jConfirm('D&D Beyond 연결을 끊을까요? (HP·슬롯 기록도 지워져요)'))) return; delete p.ddb; delete p.ddbCur; touch(p); return; }
    if (a === 'bag') { chClose(); try { openSheet(p.id); } catch (e) { console.error(e); } return; }
    if (a === 'ddb2bag') { ddbToBag(p); return; }
    var u = curOf(p), c = p.ddb.c;
    var nraw = ($('ch-n') || {}).value, n = nraw === '' || nraw == null ? 1 : Math.abs(parseInt(nraw, 10) || 0);
    if (a === 'dmg') { if (!n) return toast('숫자를 먼저 넣어 주세요'); var t0 = Math.min(u.temp, n); u.temp -= t0; u.hp = Math.max(0, u.hp - (n - t0)); if (u.hp > 0) u.ds = { s: 0, f: 0 }; }
    else if (a === 'heal') { if (!n) return toast('숫자를 먼저 넣어 주세요'); u.hp = Math.min(c.hp, u.hp + n); u.ds = { s: 0, f: 0 }; }
    else if (a === 'temp') { u.temp = n; }
    else if (a === 'cond') { if (!gm() && v !== '집중') { toast('상태이상은 GM이 걸어요'); return; } var i = u.cond.indexOf(v); if (i >= 0) u.cond.splice(i, 1); else u.cond.push(v); }
    else if (a === 'slot' || a === 'use') { var pr = v.split(':'), k = Number(pr[1]); var box = a === 'slot' ? u.slots : u.uses, key = a === 'slot' ? pr[0] : c.uses[Number(pr[0])].n; var used = Number(box[key]) || 0; box[key] = k < used ? k : k + 1; }
    else if (a === 'ds') { var w = v[0], k2 = Number(v.slice(1)); u.ds[w] = u.ds[w] > k2 ? k2 : k2 + 1; if (u.ds.s >= 3) { toast('안정됐어요'); } if (u.ds.f >= 3) toast('세 번 실패… 사망'); }
    else if (a === 'short') { (c.uses || []).forEach(function (x) { if (x.r === '짧은 휴식') u.uses[x.n] = 0; }); if (c.pact) u.slots.p = 0; toast('짧은 휴식: 짧은 휴식 능력' + (c.pact ? '·계약 슬롯' : '') + '을 되돌렸어요. 생명 주사위는 굴린 만큼 [회복]으로 넣어 주세요.'); }
    else if (a === 'long') { if (!(await jConfirm('긴 휴식: HP 가득, 주문 슬롯·능력 횟수 되돌리기, 죽음 내성 지우기'))) return; u.hp = c.hp; u.temp = 0; u.slots = {}; u.uses = {}; u.ds = { s: 0, f: 0 }; u.cond = u.cond.filter(function (x) { return x !== '집중' && x !== '무의식'; }); }
    else if (a === 'memo') { u.memo = ($('ch-memo') || {}).value || ''; toast('저장했어요'); }
    else if (a === 'eq' || a === 'iuse' || a === 'iadd') {
      if (!canEdit(p.id)) return; var it = c.items[Number(v)]; if (!it) return;
      if (a === 'eq') { u.eq = u.eq || {}; var now = !itEq(u, it); if (now === !!it.e) delete u.eq[it.n]; else u.eq[it.n] = now; toast(nmT(p, it.n) + (now ? ' 장착' : ' 장착 풀기')); }
      else { u.qty = u.qty || {}; var q = Math.max(0, itQ(u, it) + (a === 'iuse' ? -1 : 1)); if (q === it.q) delete u.qty[it.n]; else u.qty[it.n] = q; if (a === 'iuse') toast(nmT(p, it.n) + ' 사용 · 남은 수 ' + q); }
    }
    else return;
    touch(p);
  }

  function applyDdb(p, j, url, keepCur) {
    var c = parseDdb(j);
    var first = !p.ddb, old = p.ddb;
    if (old && old.c && old.c.lvl && old.c.lvl !== c.lvl) { p.ddbHist = (p.ddbHist || []).concat([{ lvl: old.c.lvl, at: old.at, c: old.c, ko: old.ko }]).slice(-20); toast(old.c.lvl + '레벨 시트를 기록에 남겼어요'); }
    p.ddb = { url: url || (old || {}).url || '', at: Date.now(), c: c, ko: koFill(c, old && old.ko) };
    if (!keepCur) delete p.ddbCur;
    else { var u = curOf(p); u.hp = Math.min(u.hp, c.hp); }
    if (!p.img && c.img) p.img = c.img;
    curOf(p); save(); chDraw();
    toast(c.name + ' 캐릭터를 가져왔어요'); koFillShop(p);
    if (first && canEdit(p.id)) setTimeout(function () { jConfirm('D&D Beyond의 장비와 돈을 저널 가방에도 넣을까요?\n(상점에서 사고팔 때는 저널 가방을 써요. 나중에 [장비] 탭에서도 할 수 있어요)', '넣기').then(function (ok) { if (ok) ddbToBag(p); }); }, 400);
  }
  function ddbToBag(p) {
    var c = p.ddb.c, d; try { d = shopDetail(p); } catch (e) { toast('저널 가방을 열지 못했어요'); return; }
    var add = 0; c.items.forEach(function (it) { var ex = d.items.find(function (x) { return x && String(x.name || '').toLowerCase() === it.n.toLowerCase() && !x.bag; }); if (ex) return; d.items.push({ name: it.n, qty: it.q, note: it.d.slice(0, 200), equipped: it.e, img: '', bag: '', cat: '', rar: it.rar || '' }); add++; });
    var m = c.money, had = (Number(d.money.gp) || 0) + (Number(d.money.sp) || 0) + (Number(d.money.cp) || 0);
    if (!had) d.money = { gp: (Number(m.gp) || 0) + (Number(m.pp) || 0) * 10 + Math.floor((Number(m.ep) || 0) / 2), sp: Number(m.sp) || 0, cp: Number(m.cp) || 0 };
    d.ledger = d.ledger || []; d.ledger.unshift({ d: (typeof __gameDate === 'function' ? __gameDate() : ''), s: 0, text: 'D&D Beyond에서 장비 ' + add + '개' + (had ? '' : '와 돈') + ' 가져옴' });
    save(); toast('저널 가방에 ' + add + '개' + (had ? '' : '와 돈') + '을 넣었어요' + (had ? ' (돈은 이미 있어서 그대로 뒀어요)' : ''));
  }
  // 다른 기기에서 바뀐 값이 들어오면 다시 그려요
  setInterval(function () { var ov = $('ch-ov'); if (!ov || !ov.classList.contains('open')) return; if (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName) && ov.contains(document.activeElement)) return; var p = pcById(CH.pc); var sig = JSON.stringify(p ? [p.ddbCur, (p.ddb || {}).at] : pcs().map(function (x) { return x.ddbCur; })); if (sig !== chDraw._sig) { chDraw._sig = sig; chDraw(); } }, 2000);
  function partyPush() { }

  /* ================================================================
     3. 실시간 판 (Firebase: rooms/<방>/chat/~off… — GM만 쓰고 모두 읽어요)
     ================================================================ */
  var LIVE = { init: null, rev: null };
  function liveSet(key, obj) {
    if (!fbOk()) { toast('실시간 연결이 아직 안 됐어요. 잠시 뒤 다시 눌러 주세요.'); return Promise.resolve(false); }
    var t = JSON.stringify(obj); if (t.length > 8000) { toast('내용이 너무 길어요'); return Promise.resolve(false); }
    return __fbx.set('chat/~off' + key, { n: 'GM', t: t, ts: Date.now(), gm: 1, ev: 'off_' + key });
  }
  function liveWatch() {
    var n = 0, iv = setInterval(function () {
      if (!(window.__fbx && __fbx.ok())) { if (++n > 600) clearInterval(iv); return; }
      clearInterval(iv);
      __fbx.watch('chat/~offinit', function (v) { try { LIVE.init = v && v.t ? JSON.parse(v.t) : null; } catch (e) { LIVE.init = null; } try { window.offInitLive && offInitLive(LIVE.init); } catch (e) { console.error(e); } });
      __fbx.watch('chat/~offrev', function (v) { var o = null; try { o = v && v.t ? JSON.parse(v.t) : null; } catch (e) {} var old = LIVE.rev; LIVE.rev = o; if (o && (!old || old.id !== o.id) && Date.now() - (o.at || 0) < 10 * 60 * 1000) revShow(o, false); });
    }, 1000);
  }

  /* ---------- GM 공개 ---------- */
  css.textContent += [
    '#rev-ov{position:fixed;inset:0;z-index:99000;background:rgba(10,6,2,.82);display:none;align-items:center;justify-content:center;padding:16px}',
    '#rev-ov.open{display:flex}',
    '#rev-ov .w{background:#fbf3df;color:#2b2016;border-radius:16px;width:min(520px,100%);max-height:90vh;overflow-y:auto;padding:14px;box-shadow:0 10px 40px rgba(0,0,0,.5);text-align:center;font:15px/1.55 sans-serif;animation:revIn .5s ease both}',
    '@keyframes revIn{from{transform:scale(.9);opacity:0}to{transform:none;opacity:1}}',
    '#rev-ov .w img{max-width:100%;max-height:56vh;border-radius:10px;display:block;margin:6px auto}',
    '#rev-ov .w h2{margin:6px 0;font:700 20px sans-serif}',
    '#rev-ov .w p{white-space:pre-wrap;text-align:left;margin:8px 0}',
    '#rev-ov .k{font-size:12px;color:#8a7a60}',
    '#rev-ov button{border:0;background:#7a4a14;color:#fff;border-radius:10px;padding:10px 18px;font:700 15px sans-serif;min-height:44px;margin-top:8px}',
    '#revg-ov{position:fixed;inset:0;z-index:9700;background:rgba(0,0,0,.5);display:none;align-items:flex-end;justify-content:center}',
    '#revg-ov.open{display:flex}',
    '@media(min-width:761px){#revg-ov{align-items:center}}',
    '#revg-ov .w{background:#fbf3df;color:#2b2016;width:min(560px,100%);max-height:86vh;overflow-y:auto;border-radius:16px 16px 0 0;padding:12px 14px calc(16px + env(safe-area-inset-bottom,0px));font:15px/1.4 sans-serif}',
    '@media(min-width:761px){#revg-ov .w{border-radius:16px}}',
    '#revg-ov h3{margin:0 0 8px;display:flex;align-items:center;gap:8px;font:700 17px sans-serif}',
    '#revg-ov h4{margin:12px 0 6px;font:700 14px sans-serif;color:#7a4a14}',
    '#revg-ov .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px}',
    '#revg-ov .g button{border:1px solid #e2d2ad;background:#fff;border-radius:10px;padding:6px;font:600 12.5px sans-serif;min-height:86px;display:flex;flex-direction:column;align-items:center;gap:4px;color:#3b2a14}',
    '#revg-ov .g button img{width:56px;height:56px;object-fit:cover;border-radius:8px}',
    '#revg-ov input,#revg-ov textarea{width:100%;box-sizing:border-box;border:1px solid #c9b48a;border-radius:10px;padding:8px;font:16px sans-serif;margin:4px 0}',
    '#revg-ov .bt{border:1px solid #c9b48a;background:#fff;border-radius:10px;padding:6px 12px;font:600 14px sans-serif;min-height:42px;color:#3b2a14}',
    '#revg-ov .bt.p{background:#7a4a14;color:#fff;border-color:#7a4a14}'
  ].join('\n');
  function revShow(o, preview) {
    var ov = $('rev-ov'); if (!ov) { ov = document.createElement('div'); ov.id = 'rev-ov'; document.body.appendChild(ov); }
    ov.innerHTML = '<div class="w"><div class="k">' + (preview ? '미리보기 (PL에게 이렇게 보여요)' : 'GM이 보여 줘요') + '</div>' + (o.title ? '<h2>' + E(o.title) + '</h2>' : '') + (o.img ? '<img src="' + E(o.img) + '" alt="">' : '') + (o.body ? '<p>' + E(o.body) + '</p>' : '') + '<button type="button">확인</button></div>';
    ov.querySelector('button').onclick = function () { ov.classList.remove('open'); };
    ov.onclick = function (e) { if (e.target === ov) ov.classList.remove('open'); };
    ov.classList.add('open');
    if (!preview) { try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} revKeep(o); }
  }
  function revKeep(o) { try { var L = JSON.parse(localStorage.getItem('off_rev_got') || '[]'); if (!L.some(function (x) { return x.id === o.id; })) { L.unshift(o); localStorage.setItem('off_rev_got', JSON.stringify(L.slice(0, 50))); } } catch (e) {} }
  function revGot() {
    var L = []; try { L = JSON.parse(localStorage.getItem('off_rev_got') || '[]'); } catch (e) {}
    var ov = $('revg-ov'); if (!ov) { ov = document.createElement('div'); ov.id = 'revg-ov'; document.body.appendChild(ov); ov.addEventListener('click', function (e) { if (e.target === ov) ov.classList.remove('open'); }); }
    ov.innerHTML = '<div class="w"><h3>GM이 보여 준 것<span style="flex:1"></span><button class="bt" data-c="1">닫기</button></h3>' + (L.length ? '<div class="g">' + L.map(function (x, i) { return '<button data-i="' + i + '">' + (x.img ? '<img src="' + E(x.img) + '" alt="">' : '<span style="font-size:22px;font-weight:700">' + E((x.title || '?').charAt(0)) + '</span>') + '<span>' + E(x.title || '(제목 없음)') + '</span></button>'; }).join('') + '</div>' : '<p>아직 없어요.</p>') + '</div>';
    ov.querySelector('[data-c]').onclick = function () { ov.classList.remove('open'); };
    ov.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { revShow(L[+b.dataset.i], true); }; });
    ov.classList.add('open');
  }
  function revOpen() {
    if (!gm()) return revGot();
    var ov = $('revg-ov'); if (!ov) { ov = document.createElement('div'); ov.id = 'revg-ov'; document.body.appendChild(ov); ov.addEventListener('click', function (e) { if (e.target === ov) ov.classList.remove('open'); }); }
    var npcs = []; try { npcs = (state.globalNpcs || []).slice(0, 80); } catch (e) {}
    var h = '<div class="w"><h3>PL에게 보여 주기<span style="flex:1"></span><button class="bt" data-c="1">닫기</button></h3>'
      + '<h4>글 · 그림 직접</h4><input id="rv-t" placeholder="제목 (예: 낡은 편지)"><textarea id="rv-b" rows="4" placeholder="내용 (선택)"></textarea><div style="display:flex;gap:6px;flex-wrap:wrap"><input id="rv-i" placeholder="그림 주소 (선택)" style="flex:1;min-width:160px"><label class="bt" style="display:inline-flex;align-items:center">그림 올리기<input type="file" accept="image/*" id="rv-f" style="display:none"></label></div><div style="display:flex;gap:6px;margin-top:6px"><button class="bt" data-a="pv">미리보기</button><button class="bt p" data-a="send" style="flex:1">PL에게 보여 주기</button></div>'
      + (npcs.length ? '<h4>인물 (누르면 바로 보여 줘요)</h4><div class="g">' + npcs.map(function (n, i) { return '<button data-n="' + i + '">' + (n.image ? '<img src="' + E(n.image) + '" alt="">' : '<span style="font-size:22px;font-weight:700">' + E((n.name || '?').charAt(0)) + '</span>') + '<span>' + E(n.name || '') + (n.hidden ? ' (비공개)' : '') + '</span></button>'; }).join('') + '</div><div style="font-size:12.5px;color:#8a7a60;margin-top:4px">비공개 인물을 보여 주면 도감에도 공개돼요.</div>' : '')
      + '<h4>최근에 보여 준 것</h4><button class="bt" data-a="got">목록 보기</button></div>';
    ov.innerHTML = h; ov.classList.add('open');
    ov.querySelector('[data-c]').onclick = function () { ov.classList.remove('open'); };
    var get = function () { return { title: $('rv-t').value.trim().slice(0, 80), body: $('rv-b').value.trim().slice(0, 600), img: $('rv-i').value.trim().slice(0, 300) }; };
    ov.querySelector('[data-a="pv"]').onclick = function () { revShow(get(), true); };
    ov.querySelector('[data-a="got"]').onclick = revGot;
    ov.querySelector('[data-a="send"]').onclick = function () { var o = get(); if (!o.title && !o.body && !o.img) return toast('제목·내용·그림 중 하나는 넣어 주세요'); revSend(o); };
    $('rv-f').onchange = function () { var f = this.files[0]; this.value = ''; if (!f) return; imgUp(f).then(function (u) { if (u) { $('rv-i').value = u; toast('그림을 올렸어요'); } }); };
    ov.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = async function () { var n = npcs[+b.dataset.n]; if (!n) return; if (n.hidden) { if (!(await jConfirm(n.name + ' 은(는) 공개 전 인물이에요. 도감에도 공개하고 보여 줄까요?'))) return; n.hidden = false; save(); try { renderAll(); } catch (e) {} } revSend({ title: n.name || '', body: String(n.memo || '').slice(0, 400), img: /^https?:/.test(n.image || '') ? n.image : '' }); }; });
  }
  function revSend(o) { o.id = Date.now().toString(36); o.at = Date.now(); liveSet('rev', o).then(function (ok) { if (ok) { toast('PL 화면에 띄웠어요'); revKeep(o); } }); }
  function imgUp(f) {
    toast('그림 올리는 중…');
    return new Promise(function (res) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.readAsDataURL(f); }).then(function (du) {
      var m = /^data:([^;]+);base64,(.*)$/.exec(du); if (!m) throw new Error('그림을 읽지 못했어요');
      return fetchT(execUrl(), { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ __img: 1, data: m[2], name: 'reveal_' + Date.now() + '_' + (f.name || 'img'), type: m[1] }) }, 90000);
    }).then(function (r) { if (!r || r.status !== 'OK' || !r.id) throw new Error((r && r.message) || '올리기 실패'); return 'https://lh3.googleusercontent.com/d/' + r.id; }).catch(function (e) { toast('그림을 올리지 못했어요: ' + (e.message || e)); return ''; });
  }
  window.revOpen = revOpen;

  /* ================================================================
     4. 세션 기록: 녹음 받아쓰기 텍스트 → 세션 로그
     지원: 클로바노트("참석자 1 00:12" 다음 줄에 말), "이름: 말", SRT/VTT 자막, 그냥 문단
     ================================================================ */
  function parseTranscript(name, tx) {
    tx = String(tx || '').replace(/\r/g, '').replace(/^﻿/, '');
    if (/^\s*\[\d+\/\d+\/\d{4},[^\]]*\]/m.test(tx) && /\n-{10,}/.test(tx)) return null;   // FVTT 채팅 내보내기는 원래 방식으로
    var out = [], push = function (by, t) { t = String(t || '').trim(); if (!t) return; var last = out[out.length - 1]; if (last && last[1] === by && last[2].length < 600) last[2] += ' ' + t; else out.push(['m', by || '이야기', t, 0]); };
    var lines = tx.split('\n');
    // SRT / VTT
    if (/^\s*(WEBVTT|\d+\s*\n\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->)/.test(tx) || /\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/.test(tx)) {
      var blk = tx.split(/\n\s*\n/); blk.forEach(function (b) { var L = b.split('\n').filter(function (l) { return l.trim() && !/-->/.test(l) && !/^\d+$/.test(l.trim()) && !/^WEBVTT/.test(l); }); if (!L.length) return; var t = L.join(' ').replace(/<[^>]+>/g, ''); var m = t.match(/^\s*(?:<v\s+)?([^:：>]{1,20})[:：>]\s*(.+)$/); if (m) push(m[1].trim(), m[2]); else push('', t); });
      return out.length ? { msgs: out, date: '', av: {} } : null;
    }
    // 클로바노트: "참석자 1 00:00" 또는 "이름 01:23:45" 줄 다음에 말
    var hdr = /^\s*(.{1,24}?)\s+(\d{1,2}:\d{2}(?::\d{2})?)\s*$/, cnt = 0; lines.forEach(function (l) { if (hdr.test(l)) cnt++; });
    if (cnt >= 2) { var by = ''; lines.forEach(function (l) { var m = l.match(hdr); if (m) { by = m[1].trim(); return; } if (!by) return; push(by, l); }); return out.length ? { msgs: out, date: dateIn(tx), av: {} } : null; }
    // "이름: 말"
    var col = /^\s*\[?(?:\d{1,2}:\d{2}(?::\d{2})?\]?\s*)?([^:：\[\]]{1,20})\s*[:：]\s*(.+)$/, cc = 0; lines.forEach(function (l) { if (col.test(l)) cc++; });
    if (cc >= Math.max(2, lines.filter(function (l) { return l.trim(); }).length * 0.3)) { var lastBy = ''; lines.forEach(function (l) { var m = l.match(col); if (m) { lastBy = m[1].trim(); push(lastBy, m[2]); } else if (l.trim()) push(lastBy, l); }); return { msgs: out, date: dateIn(tx), av: {} }; }
    // 그냥 문단
    tx.split(/\n\s*\n/).forEach(function (p) { p = p.replace(/\n/g, ' ').trim(); if (p) out.push(['m', '이야기', p, 0]); });
    return out.length ? { msgs: out, date: dateIn(tx), av: {} } : null;
  }
  function dateIn(tx) { var m = String(tx).slice(0, 600).match(/(20\d{2})[.\-\/년]\s*(\d{1,2})[.\-\/월]\s*(\d{1,2})/); return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : ''; }
  async function offTranscript(name, tx) {
    if (!/\.(txt|srt|vtt|md)$/i.test(name || '')) return null;
    var r = parseTranscript(name, tx); if (!r) return null;
    // 말한 사람 이름 바꾸기 (예: 참석자 1 → 민수)
    var cnt = {}; r.msgs.forEach(function (m) { cnt[m[1]] = (cnt[m[1]] || 0) + 1; });
    var who = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 12);
    if (who.length > 1 || (who[0] && /참석자|speaker|화자/i.test(who[0]))) {
      var names = []; try { names = ['GM'].concat(pcs().map(function (p) { return p.name; })).concat(plsList().map(function (p) { return p.name; })); } catch (e) {}
      var map = await jAsk('말한 사람 이름을 바꿀 수 있어요. 비우면 그대로예요.\n(쓸 수 있는 이름: ' + names.filter(Boolean).join(', ') + ')', { fields: who.map(function (w) { return { v: /참석자|speaker|화자/i.test(w) ? '' : w, l: w + ' (' + cnt[w] + '줄)' }; }) }).catch(function () { return null; });
      if (map) r.msgs.forEach(function (m) { var i = who.indexOf(m[1]); if (i >= 0 && map[i] && String(map[i]).trim()) m[1] = String(map[i]).trim(); });
    }
    return r;
  }
  window.offTranscript = offTranscript; window.offParseTranscript = parseTranscript;

  /* ================================================================
     5. 메뉴 버튼 붙이기 (폰: 아래쪽 탭바·더보기, 컴퓨터: 위쪽 메뉴)
     ================================================================ */
  var IC_CH = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M14 6h28l10 10v42H14z" fill="#efe3c4" stroke="#5a3a1e" stroke-width="3"/><path d="M42 6v10h10" fill="#d9c79b" stroke="#5a3a1e" stroke-width="3"/><circle cx="33" cy="26" r="7" fill="#8a2a1a"/><path d="M21 46c2-8 7-11 12-11s10 3 12 11z" fill="#8a2a1a"/></svg>');
  function boot() {
    if (window.mobBar) {
      mobBar.add({ id: 'off-rev', label: 'PL에게 보여 주기', gm: true, onClick: revOpen });
      mobBar.add({ id: 'off-got', label: 'GM이 보여 준 것', show: function () { return !gm(); }, onClick: revGot });
    }
    // 아래쪽 탭바의 다른 칸을 누르면 캐릭터 화면은 닫아요
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#mob-bar button'); if (b && !/캐릭터/.test(b.textContent)) chClose(); }, true);
    // 컴퓨터 화면: 위쪽 메뉴에 'PL에게 보여 주기' (전투·파티·자료실·주사위는 table.js)
    var ag = document.querySelector('.top-bar .action-group');
    if (ag && !$('off-rev-btn')) {
      var b3 = document.createElement('button'); b3.id = 'off-rev-btn'; b3.className = 'btn btn-secondary'; b3.title = 'PL에게 보여 주기'; b3.textContent = '공개'; b3.onclick = revOpen;
      b3.style.cssText = 'padding:2px 8px;font-weight:700;align-items:center;white-space:nowrap;display:none'; ag.insertBefore(b3, ag.firstChild);
      setInterval(function () { b3.style.display = gm() ? 'inline-flex' : 'none'; }, 1500);
    }
    liveWatch();
  }
  window.__off = { E: E, gm: gm, pcs: pcs, mine: mine, curOf: curOf, pcById: pcById, liveSet: liveSet, LIVE: LIVE, toast: toast, save: save, sg: sg, mod: mod, chOpen: chOpen, chClose: chClose, chDraw: chDraw, revSend: revSend, canEdit: canEdit, SK: SK, AB: AB, IC_CH: IC_CH, CONDS: CONDS, COND: COND, condInfo: condInfo, condIc: condIc, tk: tk, nm: nm, mk: mk, touch: touch, fetchDdb: fetchDdb, applyDdb: applyDdb, ddbId: ddbId };
  // 상세 시트 · 지도 iframe 안에서 Roll20 전용 칸 가리기
  window.offSubdoc = function (key, html) {
    var hide = key === 'map' ? '#pinSceneRow,#popupSceneBtn{display:none!important}' : '.r20-only,.r2link,[data-g="1"],[data-a="r20"]{display:none!important}';
    return String(html).replace('</head>', '<style id="off-hide">' + hide + '</style></head>');
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
})();
/* 상점: 판매 승인제 켜고 끄기 (GM) */
function shopSellApprToggle(id) {
  try {
    if (!AUTH_S.gm || plView()) return; var s = shopsList().find(function (x) { return x.id === id; }); if (!s) return;
    s.sellAppr = !s.sellAppr; persistState(); renderShop(); showToast(s.sellAppr ? '이 상점은 판매를 GM이 확인해야 처리돼요.' : '이 상점은 판매가 바로 처리돼요 (정가의 절반).');
  } catch (e) { console.error(e); }
}
