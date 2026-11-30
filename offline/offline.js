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
  var mine = function () { try { return myPcs(); } catch (e) { return []; } };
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
  var COND = ['장님', '매혹', '귀먹음', '공포', '붙잡힘', '행동불능', '투명', '마비', '석화', '중독', '넘어짐', '포박', '기절', '무의식', '집중'];
  var DDB_COND = { 1: '장님', 2: '매혹', 3: '귀먹음', 5: '공포', 6: '붙잡힘', 7: '행동불능', 8: '투명', 9: '마비', 10: '석화', 11: '중독', 12: '넘어짐', 13: '포박', 14: '기절', 15: '무의식' };

  function txt(html) {   // D&D Beyond 설명(HTML) → 글자만, 문단은 줄바꿈
    if (!html) return '';
    var d = document.createElement('div'); d.innerHTML = String(html).replace(/<\/(p|li|tr|h\d)>/gi, '\n').replace(/<br\s*\/?>/gi, '\n');
    return (d.textContent || '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 2400);
  }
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
    Object.keys(d.actions || {}).forEach(function (k) { (d.actions[k] || []).forEach(function (a) { var lu = a.limitedUse; if (!lu || !a.name) return; var n = Number(lu.maxUses) || 0; if (lu.useProficiencyBonus) n = prof; if (lu.statModifierUsesId) { var st = AB[lu.statModifierUsesId - 1]; n = Math.max(1, n + (st ? mo[st[0]] : 0)); } if (n > 0) uses.push({ n: a.name, max: n, r: { 1: '짧은 휴식', 2: '긴 휴식', 3: '하루' }[lu.resetType] || '' }); }); });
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
    '#ch-ov .ds .pip.f.used{background:transparent}'
  ].join('\n');

  var CH = { pc: null, tab: 'main' };
  function pcById(id) { return pcs().find(function (p) { return String(p.id) === String(id); }); }
  function curOf(p) { var c = p.ddbCur = p.ddbCur || {}; var s = (p.ddb || {}).c || {}; if (c.hp == null) c.hp = s.hpNow != null ? s.hpNow : s.hp || 0; if (c.temp == null) c.temp = s.temp || 0; c.slots = c.slots || {}; c.cond = c.cond || (s.cond || []).slice(); c.uses = c.uses || {}; c.ds = c.ds || { s: 0, f: 0 }; c.hdUsed = c.hdUsed || 0; return c; }
  function touch(p) { curOf(p).t = Date.now(); save(); chDraw(); try { partyPush(); } catch (e) {} }

  function chOpen(id) {
    var ov = $('ch-ov'); if (!ov) { ov = document.createElement('div'); ov.id = 'ch-ov'; document.body.appendChild(ov); }
    var L = gm() ? pcs() : pcs().filter(function (p) { return mine().indexOf(p.id) >= 0; });
    if (id) CH.pc = id; else if (!CH.pc || !pcById(CH.pc)) CH.pc = gm() ? '__party' : (L[0] && L[0].id) || null;
    ov.classList.add('open'); document.body.classList.add('ch-on'); chDraw();
    try { mobBar.refresh(); } catch (e) {}
  }
  function chClose() { var ov = $('ch-ov'); if (ov) ov.classList.remove('open'); document.body.classList.remove('ch-on'); try { mobBar.refresh(); } catch (e) {} }
  window.chOpen = chOpen; window.chClose = chClose;

  function chDraw() {
    var ov = $('ch-ov'); if (!ov || !ov.classList.contains('open')) return;
    var keepY = ov.scrollTop;
    var L = gm() ? pcs() : pcs().filter(function (p) { return mine().indexOf(p.id) >= 0; });
    var tabs = (gm() ? [{ id: '__party', n: '파티' }] : []).concat(L.map(function (p) { return { id: p.id, n: p.name || 'PC' }; }));
    var h = '<div class="ch-w"><div class="ch-top"><div class="ch-pcs">' + tabs.map(function (t) { return '<button data-pc="' + E(t.id) + '" class="' + (String(t.id) === String(CH.pc) ? 'on' : '') + '">' + E(t.n) + '</button>'; }).join('') + '</div><button class="ch-x" data-x="1">닫기</button></div>';
    if (!tabs.length) h += '<div class="card">아직 내 캐릭터(PC)가 없어요. GM이 PC를 만들고 나를 연결해 주면 여기에 보여요.</div>';
    else if (CH.pc === '__party') h += partyHtml();
    else { var p = pcById(CH.pc); h += p ? (p.ddb && p.ddb.c ? sheetHtml(p) : importHtml(p)) : '<div class="card">캐릭터를 골라 주세요.</div>'; }
    h += '</div>';
    ov.innerHTML = h; ov.scrollTop = keepY;
    ov.querySelectorAll('[data-pc]').forEach(function (b) { b.onclick = function () { CH.pc = b.dataset.pc; CH.tab = 'main'; ov.scrollTop = 0; chDraw(); }; });
    ov.querySelector('[data-x]').onclick = chClose;
    ov.querySelectorAll('[data-act]').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); chAct(b.dataset.act, b.dataset.v, b); }; });
  }

  function partyHtml() {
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
    var ed = canEdit(p.id);
    return '<div class="card imp"><h3>D&D Beyond에서 가져오기</h3>'
      + (ed ? '<ol style="margin:0 0 6px 18px;padding:0;font-size:14px"><li>D&D Beyond 캐릭터 화면 → <b>Edit</b> → <b>Home</b> 아래 <b>Character Privacy</b>를 <b>Public</b>으로 바꿔요.</li><li>캐릭터 주소를 붙여넣어요. (예: dndbeyond.com/characters/12345678)</li></ol>'
        + '<input id="ch-url" placeholder="https://www.dndbeyond.com/characters/…" inputmode="url" value="' + E((p.ddb || {}).url || '') + '"><div class="row"><button class="b blu" data-act="imp">가져오기</button><button class="b sm" data-act="paste">JSON 붙여넣기</button></div><div id="ch-imp-st" class="muted" style="margin-top:6px"></div>'
        : '<div class="muted">이 캐릭터의 PL이나 GM이 연결할 수 있어요.</div>') + '</div>';
  }

  function sheetHtml(p) {
    var c = p.ddb.c, u = curOf(p), ed = canEdit(p.id), pct = Math.max(0, Math.min(100, Math.round(100 * u.hp / (c.hp || 1))));
    var h = '<div class="card"><div class="hd"><img src="' + E(c.img || p.img || '') + '" alt="" onerror="this.style.visibility=\'hidden\'"><div style="flex:1;min-width:0"><b>' + E(p.name || c.name) + '</b><div class="sub">' + E([c.race, c.classes.map(function (x) { return x.ko + (x.sub ? '(' + x.sub + ')' : '') + ' ' + x.lv; }).join(' / ')].filter(Boolean).join(' · ')) + '</div><div class="sub">' + E(c.bg || '') + '</div></div></div>'
      + '<div class="stats"><div class="st"><b>' + c.ac + '</b><span>방어도</span></div><div class="st"><b>' + sg(c.init) + '</b><span>우선권</span></div><div class="st"><b>' + c.speed + '</b><span>이동(ft)</span></div><div class="st"><b>' + sg(c.prof) + '</b><span>숙련</span></div></div></div>';
    // HP
    h += '<div class="card"><h3>체력' + (u.temp ? ' <small>임시 ' + u.temp + '</small>' : '') + '</h3><div class="hp"><div class="big">' + u.hp + '<small> / ' + c.hp + '</small></div></div><div class="bar"><i class="' + (pct > 50 ? 'ok' : '') + '" style="width:' + pct + '%"></i></div>';
    if (ed) h += '<div class="row"><input class="num" id="ch-n" type="number" inputmode="numeric" placeholder="숫자"><button class="b red" data-act="dmg">피해</button><button class="b grn" data-act="heal">회복</button><button class="b" data-act="temp">임시</button></div>';
    if (u.hp <= 0) h += '<div style="margin-top:10px"><b>죽음 내성</b><div class="ds" style="margin-top:4px">성공 ' + [0, 1, 2].map(function (i) { return '<span class="pip' + (u.ds.s > i ? '' : ' used') + '" ' + (ed ? 'data-act="ds" data-v="s' + i + '"' : '') + '></span>'; }).join('') + '&nbsp; 실패 ' + [0, 1, 2].map(function (i) { return '<span class="pip f' + (u.ds.f > i ? '' : ' used') + '" ' + (ed ? 'data-act="ds" data-v="f' + i + '"' : '') + '></span>'; }).join('') + '</div></div>';
    h += '<div class="cond row" style="margin-top:10px">' + COND.map(function (n) { return '<button ' + (ed ? 'data-act="cond" data-v="' + n + '"' : 'disabled') + ' class="' + (u.cond.indexOf(n) >= 0 ? 'on' : '') + '">' + n + '</button>'; }).join('') + '</div>';
    if (ed) h += '<div class="row" style="margin-top:10px"><button class="b sm" data-act="short">짧은 휴식</button><button class="b sm" data-act="long">긴 휴식</button></div>';
    h += '</div>';
    // 탭
    var T = [['main', '능력'], ['spell', '주문'], ['feat', '특성'], ['item', '장비'], ['memo', '메모']];
    if (!c.spells.length && !c.slots.length && !c.pact) T = T.filter(function (t) { return t[0] !== 'spell'; });
    h += '<div class="tabs">' + T.map(function (t) { return '<button data-act="tab" data-v="' + t[0] + '" class="' + (CH.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (CH.tab === 'main') {
      h += '<div class="card"><h3>능력치 <small>아래 작은 글씨는 내성</small></h3><div class="abl">' + AB.map(function (a) { var sv = c.saves[a[0]]; return '<div class="ab"><div class="s">' + a[1] + '</div><div class="m">' + sg(c.mo[a[0]]) + '</div><div class="s">' + c.sc[a[0]] + '</div><div class="sv' + (sv.p ? ' p' : '') + '">내성 ' + sg(sv.v) + (sv.p ? ' ●' : '') + '</div></div>'; }).join('') + '</div>'
        + '<div class="row muted" style="margin-top:8px;gap:14px"><span>수동 감지 <b>' + c.pp + '</b></span><span>수동 통찰 <b>' + c.pin + '</b></span><span>수동 수사 <b>' + c.pi + '</b></span></div></div>';
      h += '<div class="card"><h3>기술 <small>● 숙련 · ◆ 전문</small></h3><div class="sk">' + c.skills.map(function (s) { return '<div class="' + (s.p === 2 ? 'e' : s.p ? 'p' : '') + '"><span>' + s.n + (s.p === 2 ? ' ◆' : s.p ? ' ●' : '') + '</span><b>' + sg(s.v) + '</b></div>'; }).join('') + '</div></div>';
      if (c.atk.length) h += '<div class="card"><h3>공격</h3>' + c.atk.map(function (a) { return '<div class="row" style="justify-content:space-between;padding:5px 0;border-bottom:1px dashed #e3d6b8"><b>' + E(a.n) + '</b><span>명중 <b>' + sg(a.hit) + '</b> · ' + E(a.dmg) + ' ' + E(a.t) + (a.r ? ' · ' + E(a.r) : '') + '</span></div>'; }).join('') + '</div>';
      if (c.uses.length) h += '<div class="card"><h3>횟수 제한 능력</h3>' + c.uses.map(function (x, i) { var used = Number(u.uses[x.n]) || 0; return '<div class="slot"><b style="width:auto;flex:1">' + E(x.n) + ' <span class="muted">' + E(x.r) + '</span></b>' + Array.from({ length: Math.min(x.max, 10) }, function (_, k) { return '<span class="pip' + (k < used ? ' used' : '') + '" ' + (ed ? 'data-act="use" data-v="' + i + ':' + k + '"' : '') + '></span>'; }).join('') + '</div>'; }).join('') + '</div>';
    }
    if (CH.tab === 'spell') {
      var sl = '';
      c.slots.forEach(function (n, i) { if (!n) return; var lv = i + 1, used = Number(u.slots[lv]) || 0; sl += '<div class="slot"><b>' + lv + '레벨</b>' + Array.from({ length: n }, function (_, k) { return '<span class="pip' + (k < used ? ' used' : '') + '" ' + (ed ? 'data-act="slot" data-v="' + lv + ':' + k + '"' : '') + '></span>'; }).join('') + '</div>'; });
      if (c.pact && c.pact.n) { var pu = Number(u.slots.p) || 0; sl += '<div class="slot"><b>계약 ' + c.pact.lv + '</b>' + Array.from({ length: c.pact.n }, function (_, k) { return '<span class="pip' + (k < pu ? ' used' : '') + '" ' + (ed ? 'data-act="slot" data-v="p:' + k + '"' : '') + '></span>'; }).join('') + '</div>'; }
      if (sl) h += '<div class="card"><h3>주문 슬롯 <small>눌러서 쓰기 · 다시 누르면 되돌리기</small></h3>' + sl + '</div>';
      var byLv = {}; c.spells.forEach(function (s) { (byLv[s.lv] = byLv[s.lv] || []).push(s); });
      Object.keys(byLv).sort(function (a, b) { return a - b; }).forEach(function (lv) {
        h += '<div class="card"><h3>' + (lv === '0' ? '소마법' : lv + '레벨 주문') + '</h3>' + byLv[lv].map(function (s) { return '<details><summary><b>' + E(s.n) + '</b>' + (s.conc ? '<i>집중</i>' : '') + (s.rit ? '<i>의식</i>' : '') + (s.at ? '<i>' + E(s.at) + '</i>' : '') + (s.rg ? '<i>' + E(s.rg) + '</i>' : '') + '</summary><div class="muted">' + E([s.sc, s.du, s.from].filter(Boolean).join(' · ')) + '</div><p>' + E(s.d) + '</p></details>'; }).join('') + '</div>';
      });
    }
    if (CH.tab === 'feat') h += '<div class="card"><h3>특성 · 재주</h3>' + (c.feats.length ? c.feats.map(function (f) { return '<details><summary><b>' + E(f.n) + '</b><i>' + E(f.g) + '</i></summary><p>' + E(f.d) + '</p></details>'; }).join('') : '<div class="muted">없어요</div>') + '</div>' + (c.traits ? '<div class="card"><h3>성격 · 이상 · 유대 · 단점</h3><p style="white-space:pre-wrap;margin:0">' + E(c.traits) + '</p></div>' : '');
    if (CH.tab === 'item') {
      h += '<div class="card"><h3>D&D Beyond 장비 <small>가져온 때 기준</small></h3>' + (c.items.length ? c.items.map(function (it) { return '<details><summary>' + (it.e ? '<i>장착</i>' : '') + '<b>' + E(it.n) + '</b>' + (it.q > 1 ? ' ×' + it.q : '') + (it.m ? '<i>마법</i>' : '') + '</summary>' + (it.d ? '<p>' + E(it.d) + '</p>' : '') + '</details>'; }).join('') : '<div class="muted">없어요</div>') + '</div>';
      h += '<div class="card"><h3>저널 가방 · 돈</h3><div class="muted" style="margin-bottom:8px">상점에서 사고판 물건과 돈은 저널 가방에 있어요.</div><div class="row"><button class="b sm" data-act="bag">저널 가방 열기</button>' + (ed ? '<button class="b sm" data-act="ddb2bag">D&D Beyond 장비·돈을 저널 가방에 넣기</button>' : '') + '</div></div>';
    }
    if (CH.tab === 'memo') h += '<div class="card"><h3>메모 <small>세션 중 적어 둘 것</small></h3><textarea id="ch-memo" ' + (ed ? '' : 'readonly') + ' placeholder="예: 고블린 동굴 지도 조각, 군드렌에게 받을 돈 10gp">' + E(u.memo || '') + '</textarea>' + (ed ? '<div class="row" style="margin-top:6px"><button class="b sm" data-act="memo">저장</button></div>' : '') + '</div>';
    h += '<div class="card"><div class="row" style="justify-content:space-between"><span class="muted">' + (p.ddb.at ? 'D&D Beyond에서 ' + new Date(p.ddb.at).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + '에 가져옴' : '') + '</span>' + (ed ? '<span class="row"><button class="b sm" data-act="re">다시 가져오기</button><button class="b sm" data-act="unlink">연결 끊기</button></span>' : '') + '</div></div>';
    return h;
  }

  async function chAct(a, v, el) {
    var p = pcById(CH.pc);
    if (a === 'pick') { CH.pc = v; CH.tab = 'main'; chDraw(); return; }
    if (a === 'tab') { CH.tab = v; chDraw(); return; }
    if (!p) return;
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
    var n = Math.abs(parseInt(($('ch-n') || {}).value, 10) || 0);
    if (a === 'dmg') { if (!n) return toast('숫자를 먼저 넣어 주세요'); var t0 = Math.min(u.temp, n); u.temp -= t0; u.hp = Math.max(0, u.hp - (n - t0)); if (u.hp > 0) u.ds = { s: 0, f: 0 }; }
    else if (a === 'heal') { if (!n) return toast('숫자를 먼저 넣어 주세요'); u.hp = Math.min(c.hp, u.hp + n); u.ds = { s: 0, f: 0 }; }
    else if (a === 'temp') { u.temp = n; }
    else if (a === 'cond') { var i = u.cond.indexOf(v); if (i >= 0) u.cond.splice(i, 1); else u.cond.push(v); }
    else if (a === 'slot' || a === 'use') { var pr = v.split(':'), k = Number(pr[1]); var box = a === 'slot' ? u.slots : u.uses, key = a === 'slot' ? pr[0] : c.uses[Number(pr[0])].n; var used = Number(box[key]) || 0; box[key] = k < used ? k : k + 1; }
    else if (a === 'ds') { var w = v[0], k2 = Number(v.slice(1)); u.ds[w] = u.ds[w] > k2 ? k2 : k2 + 1; if (u.ds.s >= 3) { toast('안정됐어요'); } if (u.ds.f >= 3) toast('세 번 실패… 사망'); }
    else if (a === 'short') { (c.uses || []).forEach(function (x) { if (x.r === '짧은 휴식') u.uses[x.n] = 0; }); if (c.pact) u.slots.p = 0; toast('짧은 휴식: 짧은 휴식 능력' + (c.pact ? '·계약 슬롯' : '') + '을 되돌렸어요. 생명 주사위는 굴린 만큼 [회복]으로 넣어 주세요.'); }
    else if (a === 'long') { if (!(await jConfirm('긴 휴식: HP 가득, 주문 슬롯·능력 횟수 되돌리기, 죽음 내성 지우기'))) return; u.hp = c.hp; u.temp = 0; u.slots = {}; u.uses = {}; u.ds = { s: 0, f: 0 }; u.cond = u.cond.filter(function (x) { return x !== '집중' && x !== '무의식'; }); }
    else if (a === 'memo') { u.memo = ($('ch-memo') || {}).value || ''; toast('저장했어요'); }
    else return;
    touch(p);
  }

  function applyDdb(p, j, url, keepCur) {
    var c = parseDdb(j);
    var first = !p.ddb;
    p.ddb = { url: url || (p.ddb || {}).url || '', at: Date.now(), c: c };
    if (!keepCur) delete p.ddbCur;
    else { var u = curOf(p); u.hp = Math.min(u.hp, c.hp); }
    if (!p.img && c.img) p.img = c.img;
    curOf(p); save(); chDraw();
    toast(c.name + ' 캐릭터를 가져왔어요');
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
    var t = JSON.stringify(obj); if (t.length > 1000) { toast('내용이 너무 길어요 (1000자까지)'); return Promise.resolve(false); }
    return __fbx.set('chat/~off' + key, { n: 'GM', t: t, ts: Date.now(), gm: 1, ev: 'off_' + key });
  }
  function liveWatch() {
    var n = 0, iv = setInterval(function () {
      if (!(window.__fbx && __fbx.ok())) { if (++n > 600) clearInterval(iv); return; }
      clearInterval(iv);
      __fbx.watch('chat/~offinit', function (v) { try { LIVE.init = v && v.t ? JSON.parse(v.t) : null; } catch (e) { LIVE.init = null; } initDraw(); });
      __fbx.watch('chat/~offrev', function (v) { var o = null; try { o = v && v.t ? JSON.parse(v.t) : null; } catch (e) {} var old = LIVE.rev; LIVE.rev = o; if (o && (!old || old.id !== o.id) && Date.now() - (o.at || 0) < 10 * 60 * 1000) revShow(o, false); });
    }, 1000);
  }

  /* ---------- 전투 순서 ---------- */
  css.textContent += [
    'body.ini-on #ch-ov{top:34px}',
    '#ini-ban{position:fixed;left:0;right:0;top:0;z-index:9100;display:none;align-items:center;gap:8px;padding:6px 12px calc(6px);background:#3b1d12;color:#f6e3c0;font:600 14px sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.3);cursor:pointer}',
    '#ini-ban.on{display:flex}',
    '#ini-ban.me{background:#9b2b22;animation:iniP 1.2s ease-in-out infinite alternate}',
    '@keyframes iniP{from{background:#9b2b22}to{background:#c8452f}}',
    '#ini-ban b{color:#ffd27a}',
    'body.ini-on .container{padding-top:38px}',
    '#ini-ov{position:fixed;inset:0;z-index:9700;background:rgba(0,0,0,.5);display:none;align-items:flex-end;justify-content:center}',
    '#ini-ov.open{display:flex}',
    '@media(min-width:761px){#ini-ov{align-items:center}}',
    '#ini-ov .w{background:#fbf3df;color:#2b2016;width:min(560px,100%);max-height:86vh;overflow-y:auto;border-radius:16px 16px 0 0;padding:12px 14px calc(16px + env(safe-area-inset-bottom,0px));font:15px/1.4 sans-serif}',
    '@media(min-width:761px){#ini-ov .w{border-radius:16px}}',
    '#ini-ov h3{margin:0 0 8px;display:flex;align-items:center;gap:8px;font:700 17px sans-serif}',
    '#ini-ov .it{display:flex;align-items:center;gap:8px;padding:8px;border-radius:10px;border:1px solid #e3d6b8;background:#fff;margin:0 0 6px}',
    '#ini-ov .it.cur{border:2px solid #9b2b22;background:#fff1ea}',
    '#ini-ov .it.hid{opacity:.55;border-style:dashed}',
    '#ini-ov .it .v{width:44px;text-align:center;font:700 20px sans-serif}',
    '#ini-ov .it .n{flex:1;min-width:0;font-weight:600}',
    '#ini-ov .it input{width:60px;font-size:16px;text-align:center;border:1px solid #c9b48a;border-radius:8px;min-height:38px}',
    '#ini-ov button{border:1px solid #c9b48a;background:#fff;border-radius:10px;padding:6px 12px;font:600 14px sans-serif;min-height:40px;color:#3b2a14}',
    '#ini-ov button.p{background:#7a4a14;color:#fff;border-color:#7a4a14}',
    '#ini-ov button.r{background:#9b2b22;color:#fff;border-color:#9b2b22}',
    '#ini-ov .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0}',
    '#ini-ov .add input{flex:1;min-width:0;font-size:16px;border:1px solid #c9b48a;border-radius:10px;padding:6px 10px;min-height:42px}'
  ].join('\n');
  var GI = (function () { try { return JSON.parse(localStorage.getItem('off_init_gm') || 'null'); } catch (e) { return null; } })() || { on: false, round: 1, cur: 0, L: [] };
  function giSave(push) { try { localStorage.setItem('off_init_gm', JSON.stringify(GI)); } catch (e) {} if (push) giPush(); }
  function giPush() {
    if (!gm()) return;
    if (!GI.on) { liveSet('init', { on: 0 }); return; }
    var vis = GI.L.filter(function (x) { return !x.h; });
    var cur = GI.L[GI.cur], curVis = cur && !cur.h ? vis.indexOf(cur) : -1, nx = -1;
    for (var k = 1; k <= GI.L.length; k++) { var y = GI.L[(GI.cur + k) % GI.L.length]; if (y && !y.h) { nx = vis.indexOf(y); break; } }
    liveSet('init', { on: 1, r: GI.round, c: curVis, nx: nx, L: vis.map(function (x) { return [String(x.n).slice(0, 24), x.pc || '', x.v == null ? '' : x.v]; }) });
  }
  function initDraw() {
    var o = LIVE.init, ban = $('ini-ban');
    if (!ban) { ban = document.createElement('div'); ban.id = 'ini-ban'; document.body.appendChild(ban); ban.onclick = function () { iniOpen(); }; }
    var on = !!(o && o.on && o.L && o.L.length);
    ban.classList.toggle('on', on); document.body.classList.toggle('ini-on', on);
    if (!on) { ban.classList.remove('me'); var ov0 = $('ini-ov'); if (ov0 && ov0.classList.contains('open') && !gm()) iniOpen(); return; }
    var cur = o.L[o.c] || null, nxt = o.nx != null ? (o.L[o.nx] || null) : (o.L.length ? o.L[(o.c + 1) % o.L.length] : null), my = mine();
    var me = !!(cur && cur[1] && my.indexOf(cur[1]) >= 0), meNext = !!(nxt && nxt[1] && my.indexOf(nxt[1]) >= 0);
    if (me && !ban.classList.contains('me')) { try { navigator.vibrate && navigator.vibrate([120, 60, 120]); } catch (e) {} }
    ban.classList.toggle('me', me);
    ban.innerHTML = ''+ o.r + '라운드 · ' + (me ? '<b>내 차례!</b>' : '지금 <b>' + E(cur ? cur[0] : '(숨김)') + '</b>') + (nxt ? ' · 다음 ' + E(nxt[0]) + (meNext ? ' (나)' : '') : '') + '<span style="margin-left:auto;opacity:.7">▾</span>';
    var ov = $('ini-ov'); if (ov && ov.classList.contains('open') && !gm()) iniOpen();
  }
  function iniOpen() {
    var ov = $('ini-ov'); if (!ov) { ov = document.createElement('div'); ov.id = 'ini-ov'; document.body.appendChild(ov); ov.addEventListener('click', function (e) { if (e.target === ov) ov.classList.remove('open'); }); }
    ov.classList.add('open');
    if (!gm()) {
      var o = LIVE.init || {}, L = o.L || [];
      ov.innerHTML = '<div class="w"><h3>전투 순서' + (o.on ? ' <span style="font-weight:400;font-size:14px">' + o.r + '라운드</span>' : '') + '<span style="flex:1"></span><button data-c="1">닫기</button></h3>' + (o.on && L.length ? L.map(function (x, i) { return '<div class="it' + (i === o.c ? ' cur' : '') + '"><span class="v">' + E(x[2]) + '</span><span class="n">' + E(x[0]) + (x[1] && mine().indexOf(x[1]) >= 0 ? ' (나)' : '') + '</span>' + (i === o.c ? '<b style="color:#9b2b22">지금</b>' : '') + '</div>'; }).join('') : '<p>지금은 전투 중이 아니에요.</p>') + '</div>';
      ov.querySelector('[data-c]').onclick = function () { ov.classList.remove('open'); };
      return;
    }
    var h = '<div class="w"><h3>전투 순서 (GM)<span style="flex:1"></span><button data-a="close">닫기</button></h3>';
    h += '<div class="row"><b>' + GI.round + '라운드</b><span style="flex:1"></span>' + (GI.on ? '<button class="r" data-a="end">전투 끝</button>' : '<button class="p" data-a="start">전투 시작 (PL 화면에 보이기)</button>') + '</div>';
    h += GI.L.map(function (x, i) { return '<div class="it' + (GI.on && i === GI.cur ? ' cur' : '') + (x.h ? ' hid' : '') + '"><input type="number" inputmode="numeric" value="' + (x.v == null ? '' : x.v) + '" data-v="' + i + '" aria-label="우선권"><span class="n">' + E(x.n) + (x.pc ? '' : ' <span style="font-size:12px;color:#8a7a60">' + (x.b ? sg(x.b) : '') + '</span>') + '</span><button data-a="hide" data-i="' + i + '" title="PL에게 숨기기">' + (x.h ? '숨김' : '보임') + '</button><button data-a="del" data-i="' + i + '">✕</button></div>'; }).join('');
    h += '<div class="row add"><input id="ini-n" placeholder="몬스터 이름 (예: 고블린 2)"><input id="ini-b" type="number" inputmode="numeric" placeholder="보정" style="flex:0 0 70px"><button data-a="add">더하기</button></div>';
    h += '<div class="row"><button data-a="pcs">PC 모두 넣기</button><button data-a="roll">빈 칸 굴리기 (d20+보정)</button><button data-a="sort">순서대로</button></div>';
    h += '<div class="row"><button data-a="prev">◀ 이전</button><button class="p" data-a="next" style="flex:1">다음 차례 ▶</button></div>';
    h += '<div style="font-size:12.5px;color:#8a7a60">PL 폰 위쪽에 지금 차례와 다음 차례가 떠요. 숨긴 칸은 PL에게 안 보여요. 우선권 칸에 숫자를 바로 써도 돼요.</div></div>';
    ov.innerHTML = h;
    ov.querySelectorAll('input[data-v]').forEach(function (inp) { inp.onchange = function () { var x = GI.L[+inp.dataset.v]; if (x) { x.v = inp.value === '' ? null : Number(inp.value); giSave(GI.on); } }; });
    ov.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { giAct(b.dataset.a, b.dataset.i); }; });
  }
  function giAct(a, i) {
    var ov = $('ini-ov');
    if (a === 'close') { ov.classList.remove('open'); return; }
    if (a === 'add') { var n = ($('ini-n').value || '').trim(); if (!n) return; GI.L.push({ n: n, b: Number($('ini-b').value) || 0, v: null, h: false }); }
    if (a === 'pcs') { pcs().forEach(function (p) { if (GI.L.some(function (x) { return x.pc === p.id; })) return; var c = (p.ddb || {}).c; GI.L.push({ n: p.name || (c && c.name) || 'PC', pc: p.id, b: c ? c.init : 0, v: null, h: false }); }); }
    if (a === 'del') { var cur = GI.L[GI.cur]; GI.L.splice(+i, 1); GI.cur = Math.max(0, GI.L.indexOf(cur)); }
    if (a === 'hide') GI.L[+i].h = !GI.L[+i].h;
    if (a === 'roll') GI.L.forEach(function (x) { if (x.v == null && !x.pc) x.v = 1 + Math.floor(Math.random() * 20) + (Number(x.b) || 0); });
    if (a === 'sort') { var c0 = GI.L[GI.cur]; GI.L.sort(function (p, q) { return (q.v == null ? -99 : q.v) - (p.v == null ? -99 : p.v) || (q.b || 0) - (p.b || 0); }); GI.cur = Math.max(0, GI.L.indexOf(c0)); }
    if (a === 'start') { var c1 = GI.L[GI.cur]; GI.L.sort(function (p, q) { return (q.v == null ? -99 : q.v) - (p.v == null ? -99 : p.v) || (q.b || 0) - (p.b || 0); }); GI.on = true; GI.round = 1; GI.cur = 0; void c1; }
    if (a === 'end') { GI.on = false; GI.round = 1; GI.cur = 0; GI.L = GI.L.filter(function (x) { return x.pc; }).map(function (x) { x.v = null; return x; }); }
    if (a === 'next' || a === 'prev') {
      if (!GI.L.length) return; var step = a === 'next' ? 1 : -1, k = GI.cur;
      for (var t = 0; t < GI.L.length; t++) { k += step; if (k >= GI.L.length) { k = 0; GI.round++; } if (k < 0) { k = GI.L.length - 1; GI.round = Math.max(1, GI.round - 1); } break; }
      GI.cur = k; if (!GI.on) { GI.on = true; }
    }
    giSave(GI.on || a === 'end'); iniOpen();
  }
  window.iniOpen = iniOpen;
  window.__offTest = { init: function (o) { LIVE.init = o; initDraw(); }, gi: function () { return GI; } };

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

  /* ---------- GM 주사위 ---------- */
  css.textContent += [
    '#dice-ov{position:fixed;inset:0;z-index:9700;background:rgba(0,0,0,.45);display:none;align-items:flex-end;justify-content:center}',
    '#dice-ov.open{display:flex}',
    '@media(min-width:761px){#dice-ov{align-items:flex-start;justify-content:flex-end;padding:70px 20px;background:transparent;pointer-events:none}#dice-ov .w{pointer-events:auto;box-shadow:0 10px 40px rgba(0,0,0,.35)}}',
    '#dice-ov .w{background:#fbf3df;color:#2b2016;width:min(420px,100%);max-height:86vh;overflow-y:auto;border-radius:16px 16px 0 0;padding:12px 14px calc(14px + env(safe-area-inset-bottom,0px));font:15px/1.4 sans-serif}',
    '@media(min-width:761px){#dice-ov .w{border-radius:16px}}',
    '#dice-ov h3{margin:0 0 8px;display:flex;align-items:center;gap:8px;font:700 17px sans-serif}',
    '#dice-ov .dg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}',
    '#dice-ov button{border:1px solid #c9b48a;background:#fff;border-radius:10px;padding:6px 8px;font:700 15px sans-serif;min-height:46px;color:#3b2a14}',
    '#dice-ov button.on{background:#7a4a14;color:#fff;border-color:#7a4a14}',
    '#dice-ov .row{display:flex;gap:6px;align-items:center;margin:8px 0;flex-wrap:wrap}',
    '#dice-ov input[type=text]{flex:1;min-width:0;font:16px monospace;border:1px solid #c9b48a;border-radius:10px;padding:8px;min-height:44px}',
    '#dice-ov .res{font:800 42px/1 sans-serif;text-align:center;margin:10px 0 2px}',
    '#dice-ov .det{text-align:center;font-size:13px;color:#6b5a40;min-height:18px}',
    '#dice-ov .hist{margin-top:8px;font-size:13px;max-height:150px;overflow-y:auto;border-top:1px dashed #d9c79b;padding-top:6px}',
    '#dice-ov .hist div{display:flex;justify-content:space-between;padding:2px 0}',
    '#dice-ov label{font-size:14px;display:inline-flex;align-items:center;gap:6px}'
  ].join('\n');
  var DI = { adv: 0, pub: false, hist: [] };
  function rollExpr(ex) {
    ex = String(ex || '').replace(/\s+/g, '').toLowerCase().replace(/^\+/, ''); if (!ex) throw new Error('식이 비었어요');
    if (!/^[\dd+\-khl]+$/.test(ex)) throw new Error('예: 2d6+3, d20, 4d6kh3');
    var parts = ex.match(/[+\-]?[^+\-]+/g) || [], total = 0, det = [];
    parts.forEach(function (pt) {
      var sgn = pt[0] === '-' ? -1 : 1; pt = pt.replace(/^[+\-]/, '');
      var m = pt.match(/^(\d*)d(\d+)(?:(kh|kl)(\d+))?$/);
      if (m) {
        var n = Math.min(100, Number(m[1] || 1)), s = Number(m[2]); if (!s) throw new Error('주사위 면 수가 없어요');
        var rs = []; for (var i = 0; i < n; i++) rs.push(1 + Math.floor(rnd() * s));
        var keep = rs.slice(); if (m[3]) { var k = Math.min(n, Number(m[4]) || 1); keep = rs.slice().sort(function (a, b) { return m[3] === 'kh' ? b - a : a - b; }).slice(0, k); }
        var v = keep.reduce(function (a, b) { return a + b; }, 0); total += sgn * v; det.push((sgn < 0 ? '−' : '') + (n > 1 || m[3] ? '[' + rs.join(',') + ']' : rs[0]) + (m[3] ? '→' + v : ''));
      } else if (/^\d+$/.test(pt)) { total += sgn * Number(pt); det.push((sgn < 0 ? '−' : '+') + pt); }
      else throw new Error('읽지 못한 부분: ' + pt);
    });
    return { t: total, d: det.join(' ') };
  }
  function rnd() { try { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); } }
  function diceOpen() {
    var ov = $('dice-ov'); if (!ov) { ov = document.createElement('div'); ov.id = 'dice-ov'; document.body.appendChild(ov); ov.addEventListener('click', function (e) { if (e.target === ov) ov.classList.remove('open'); }); }
    var h = '<div class="w"><h3>주사위' + (gm() ? ' (GM)' : '') + '<span style="flex:1"></span><button data-a="close" style="min-height:36px;font-size:13px">닫기</button></h3>'
      + '<div class="dg">' + [4, 6, 8, 10, 12, 20, 100].map(function (s) { return '<button data-d="' + s + '">d' + s + '</button>'; }).join('') + '<button data-a="clr">지우기</button></div>'
      + '<div class="row"><input type="text" id="dc-x" placeholder="예: 2d6+3" value="' + E(DI.x || '') + '" inputmode="text" autocomplete="off"><button data-a="roll" class="on" style="min-width:76px">굴리기</button></div>'
      + '<div class="row"><button data-a="adv" class="' + (DI.adv === 1 ? 'on' : '') + '">이점</button><button data-a="dis" class="' + (DI.adv === -1 ? 'on' : '') + '">불리점</button>' + (gm() ? '<label><input type="checkbox" id="dc-pub" ' + (DI.pub ? 'checked' : '') + '> PL 채팅에 공개</label>' : '') + '</div>'
      + '<div class="res" id="dc-r">' + (DI.last ? DI.last.t : '–') + '</div><div class="det" id="dc-d">' + E(DI.last ? DI.last.x + ' : ' + DI.last.d : '') + '</div>'
      + '<div class="hist">' + DI.hist.map(function (x) { return '<div><span>' + E(x.x) + '</span><span style="color:#8a7a60">' + E(x.d) + '</span><b>' + x.t + '</b></div>'; }).join('') + '</div></div>';
    ov.innerHTML = h; ov.classList.add('open');
    var X = $('dc-x');
    ov.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { var s = b.dataset.d, v = X.value.replace(/\s+/g, ''); var m = v.match(new RegExp('(^|[+\\-])(\\d*)d' + s + '(?![\\d])')); if (m) { var n = Number(m[2] || 1) + 1; X.value = v.replace(m[0], m[1] + n + 'd' + s); } else X.value = (v ? v + '+' : '') + '1d' + s; DI.x = X.value; }; });
    ov.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { var a = b.dataset.a; if (a === 'close') { ov.classList.remove('open'); return; } if (a === 'clr') { X.value = ''; DI.x = ''; return; } if (a === 'adv') { DI.adv = DI.adv === 1 ? 0 : 1; diceOpen(); return; } if (a === 'dis') { DI.adv = DI.adv === -1 ? 0 : -1; diceOpen(); return; } if (a === 'roll') diceRoll(); }; });
    X.onkeydown = function (e) { if (e.key === 'Enter') diceRoll(); };
    X.oninput = function () { DI.x = X.value; };
    var pb = $('dc-pub'); if (pb) pb.onchange = function () { DI.pub = pb.checked; };
  }
  function diceRoll() {
    var x = ($('dc-x').value || 'd20').trim(); DI.x = x;
    var ex = x.replace(/\s+/g, ''), d20 = /(^|[+\-])1?d20(?![\d])/.test(ex);
    if (DI.adv && d20) ex = ex.replace(/(^|[+\-])1?d20(?![\d])/, '$12d20' + (DI.adv > 0 ? 'kh1' : 'kl1'));
    var r; try { r = rollExpr(ex); } catch (e) { toast(e.message); return; }
    var lab = x + (d20 && DI.adv > 0 ? ' (이점)' : d20 && DI.adv < 0 ? ' (불리점)' : '');
    DI.last = { x: lab, d: r.d, t: r.t }; DI.hist.unshift(DI.last); DI.hist = DI.hist.slice(0, 30);
    diceOpen();
    try { var el = $('dc-r'); el.animate([{ transform: 'scale(1.4)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 260 }); } catch (e) {}
    if (gm() && DI.pub) { try { window.__fbcSend && window.__fbcSend({ t: '[주사위] ' + lab + ' = ' + r.t + '  (' + r.d + ')' }); } catch (e) {} }
  }
  window.diceOpen = diceOpen; window.offRoll = rollExpr;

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
      mobBar.add({ id: 'off-ch', label: '캐릭터', icon: IC_CH, main: true, order: 10, onClick: function () { chOpen(); }, active: function () { var o = $('ch-ov'); return !!(o && o.classList.contains('open')); } });
      mobBar.add({ id: 'off-ini', label: '전투 순서', onClick: iniOpen });
      mobBar.add({ id: 'off-dice', label: 'GM 주사위', gm: true, onClick: diceOpen });
      mobBar.add({ id: 'off-rev', label: 'PL에게 보여 주기', gm: true, onClick: revOpen });
      mobBar.add({ id: 'off-got', label: 'GM이 보여 준 것', show: function () { return !gm(); }, onClick: revGot });
    }
    // 아래쪽 탭바의 다른 칸을 누르면 캐릭터 화면은 닫아요
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#mob-bar button'); if (b && !/캐릭터/.test(b.textContent)) chClose(); }, true);
    // 컴퓨터 화면: 위쪽 메뉴에 버튼
    var g = document.querySelector('.top-bar .tab-group');
    if (g && !$('tab-off-ch')) {
      var mk = function (id, title, inner, fn) { var b = document.createElement('button'); b.className = 'btn btn-tab'; b.id = id; b.title = title; b.setAttribute('aria-label', title); b.innerHTML = inner; b.onclick = fn; return b; };
      g.insertBefore(mk('tab-off-ch', '캐릭터 (D&D Beyond)', '<img class="ico-img tab-ico" src="' + IC_CH + '" alt="">', function () { chOpen(); }), g.firstChild);
      var ag = document.querySelector('.top-bar .action-group');
      if (ag) {
        var st = 'padding:2px 8px;font-weight:700;align-items:center;white-space:nowrap';
        var b1 = mk('off-ini-btn', '전투 순서', '전투', iniOpen); b1.className = 'btn btn-secondary'; b1.style.cssText = st + ';display:inline-flex';
        var b2 = mk('off-dice-btn', 'GM 주사위', '주사위', diceOpen); b2.className = 'btn btn-secondary'; b2.style.cssText = st + ';display:none';
        var b3 = mk('off-rev-btn', 'PL에게 보여 주기', '공개', revOpen); b3.className = 'btn btn-secondary'; b3.style.cssText = st + ';display:none';
        ag.insertBefore(b3, ag.firstChild); ag.insertBefore(b2, ag.firstChild); ag.insertBefore(b1, ag.firstChild);
        setInterval(function () { var g2 = gm(); b2.style.display = g2 ? 'inline-flex' : 'none'; b3.style.display = g2 ? 'inline-flex' : 'none'; }, 1500);
      }
    }
    liveWatch();
  }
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
