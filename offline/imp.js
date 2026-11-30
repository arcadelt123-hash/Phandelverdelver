/* 오프라인 저널: GM 자료실 「몬스터 가져오기」 (GM만)
   Foundry VTT(dnd5e, Plutonium으로 불러온 책 포함)에서 내보낸 NPC 액터 JSON → 자료실 몬스터 형식
   능력치 칸은 바로 한글로, 특성·행동 설명은 이 컴퓨터 크롬의 내장 번역(Translator API)으로 한글로 옮겨서
   구글 드라이브의 자료실(gmlib.json, GM만 읽음)에 저장해요. 책 본문은 저장소에 들어가지 않아요. */
(function () {
  'use strict';
  var NK = {"Amphibious":"수륙양용","Mucous Cloud":"점액 구름","Probing Telepathy":"탐색 정신감응","Multiattack":"연속 공격","Tentacle":"촉수","Tail":"꼬리","Enslave":"노예화","Detect":"탐지","Tail Swipe":"꼬리 휘두르기","Psychic Drain":"정신 흡수","Spellcasting":"주문시전","Club":"곤봉","Legendary Resistance":"전설적 저항","Bite":"물기","Claw":"할퀴기","Frightful Presence":"공포스러운 존재감","Acid Breath":"산성 브레스","Tail Attack":"꼬리 공격","Wing Attack":"날개 공격","Lightning Breath":"번개 브레스","Breath Weapons":"브레스 무기","Poison Breath":"독 브레스","Fire Breath":"화염 브레스","Ice Walk":"얼음 걷기","Cold Breath":"냉기 브레스","Air Form":"공기 형태","Slam":"후려치기","Whirlwind":"회오리바람","Change Shape":"모습 바꾸기","Inscrutable":"헤아릴 수 없음","Magic Weapons":"마법 무기","Roar":"포효","Claw Attack":"할퀴기 공격","Teleport":"순간이동","Cast a Spell":"주문 시전","Antimagic Susceptibility":"반마법 취약","False Appearance":"거짓 외형","Acid Spray":"산성 분사","Fist":"주먹","Rock":"바위","Magic Resistance":"마법 저항","Dagger":"단검","Assassinate":"암살","Evasion":"회피","Sneak Attack":"암습","Shortsword":"소검","Light Crossbow":"경쇠뇌","Rake":"긁기","Beak":"부리","Heated Body":"달궈진 몸","Heated Weapons":"달궈진 무기","Illumination":"발광","Warhammer":"전투 망치","Pack Tactics":"무리 전술","Keen Smell":"예리한 후각","Death Throes":"단말마","Fire Aura":"화염 오라","Longsword":"장검","Whip":"채찍","Scimitar":"곡도","Parry":"쳐내기","Barbed Hide":"가시 가죽","Devil's Sight":"데빌의 시야","Hurl Flame":"화염 던지기","Petrifying Gaze":"석화 응시","Echolocation":"반향정위","Keen Hearing":"예리한 청각","Steadfast":"굳건함","Beard":"수염","Glaive":"글레이브","Constrict":"조이기","Swallow":"삼키기","Reckless":"무모함","Greataxe":"대도끼","Claws":"발톱","Amorphous":"무정형","Corrosive Form":"부식성 형태","Spider Climb":"거미 등반","Pseudopod":"위족","Split":"분열","Keen Hearing and Smell":"예리한 청각과 후각","Keen Sight":"예리한 시각","Charge":"돌진","Relentless":"끈질김","Tusk":"엄니","Sting":"독침","Brute":"짐승 같은 힘","Surprise Attack":"기습 공격","Morningstar":"모닝스타","Javelin":"투창","Standing Leap":"제자리 도약","Deadly Leap":"치명적 도약","Pike":"장창","Hooves":"발굽","Longbow":"장궁","Chain":"사슬","Animate Chains":"사슬 움직이기","Unnerving Mask":"섬뜩한 가면","Horns":"뿔","Sense Magic":"마법 감지","Pincer":"집게","Tentacles":"촉수","Acid Absorption":"산성 흡수","Berserk":"광폭화","Immutable Form":"불변의 형태","Haste":"가속","Damage Transfer":"피해 전가","Light Sensitivity":"빛 민감성","Moan":"신음","Phantasms":"환영","Innate Spellcasting":"선천적 주문시전","Shielded Mind":"보호된 정신","Hold Breath":"숨 참기","Dark Devotion":"어둠의 헌신","Crush":"짓누르기","Darkness Aura":"어둠 오라","Two-Headed":"머리 둘","Stone Camouflage":"바위 위장","Gnome Cunning":"노움의 교활함","War Pick":"전투 곡괭이","Poisoned Dart":"독침 다트","Angelic Weapons":"천사의 무기","Mace":"철퇴","Healing Touch":"치유의 손길","Elemental Demise":"원소의 소멸","Create Whirlwind":"회오리바람 만들기","Shapechanger":"변신자","Ambusher":"매복자","Read Thoughts":"생각 읽기","Steam Breath":"증기 브레스","Fetid Cloud":"악취 구름","Fey Ancestry":"요정 혈통","Sunlight Sensitivity":"햇빛 민감성","Web Walker":"거미줄 걷기","Hand Crossbow":"손쇠뇌","Quarterstaff":"육척봉","Speak with Beasts and Plants":"야수·식물과 대화","Tree Stride":"나무 건너기","Fey Charm":"요정의 매혹","Duergar Resilience":"두에르가의 강인함","Enlarge":"거대화","Invisibility":"투명화","Death Burst":"죽음의 폭발","Blinding Breath":"실명 브레스","Talons":"갈고리발톱","Earth Glide":"대지 활주","Siege Monster":"공성 괴물","Trampling Charge":"짓밟는 돌진","Gore":"뿔 받기","Stomp":"짓밟기","Ram":"들이받기","Hellish Weapons":"지옥의 무기","Web Sense":"거미줄 감지","Web":"거미줄","Two Heads":"머리 둘","Wakeful":"늘 깨어 있음","Battleaxe":"전투 도끼","Fire Form":"불 형태","Water Susceptibility":"물 취약","Touch":"손길","Greatsword":"대검","Aversion of Fire":"불 혐오","Lightning Absorption":"번개 흡수","Flyby":"스쳐 날기","Ooze Cube":"우즈 큐브","Transparent":"투명함","Engulf":"집어삼키기","Stench":"악취","Turn Defiance":"퇴치 저항","Ethereal Sight":"에테르 시야","Incorporeal Movement":"비실체 이동","Withering Touch":"시들게 하는 손길","Etherealness":"에테르화","Horrifying Visage":"끔찍한 얼굴","Possession":"빙의","Sure-Footed":"굳은 발걸음","Rampage":"광란","Underwater Camouflage":"수중 위장","Water Breathing":"수중 호흡","Ink Cloud":"먹물 구름","Keen Hearing and Sight":"예리한 청각과 시각","Blood Frenzy":"피의 광란","Keen Sight and Smell":"예리한 시각과 후각","Aberrant Ground":"기괴한 땅","Gibbering":"횡설수설","Bites":"물기","Blinding Spittle":"실명 침","Brave":"용감함","Spear":"창","Shield Bash":"방패 치기","Nimble Escape":"재빠른 도주","Shortbow":"단궁","Petrifying Breath":"석화 브레스","Corrode Metal":"금속 부식","Mimicry":"흉내","Illusory Appearance":"환영 외형","Invisible Passage":"보이지 않는 이동","Blind Senses":"맹감","Spiked Bone Club":"가시 뼈 곤봉","Rejuvenation":"되살아남","Spit Poison":"독 뱉기","Heavy Crossbow":"중쇠뇌","Luring Song":"유혹의 노래","Greatclub":"대곤봉","Martial Advantage":"전투 우위","Telepathic Bond":"정신 연결","Fork":"쇠스랑","Multiple Heads":"여러 머리","Reactive Heads":"반응하는 머리","Wall of Ice":"얼음 벽","Frost Breath":"서리 브레스","Faultless Tracker":"완벽한 추적자","Fire Absorption":"화염 흡수","Sword":"검","Leadership":"지휘","Sling":"투석구","Freedom of Movement":"이동의 자유","Fling":"내던지기","Lightning Storm":"번개 폭풍","Tentacle Attack or Fling":"촉수 공격 또는 내던지기","Intoxicating Touch":"취하게 하는 손길","Hellish Rejuvenation":"지옥의 부활","Turn Resistance":"퇴치 저항","Paralyzing Touch":"마비의 손길","Cantrip":"소마법","Frightening Gaze":"공포의 응시","Disrupt Life":"생명 교란","Pounce":"덮치기","Running Leap":"도움닫기 도약","Heavy Club":"무거운 곤봉","Spiked Shield":"가시 방패","Ignited Illumination":"점화된 발광","Tail Spike Regrowth":"꼬리 가시 재생","Tail Spike":"꼬리 가시","Reactive":"반응성","Snake Hair":"뱀 머리카락","Harpoon":"작살","Adhesive":"접착","Grappler":"붙잡기 능숙","Labyrinthine Recall":"미궁 기억","Beast of Burden":"짐 나르는 짐승","Rotting Fist":"썩은 주먹","Dreadful Glare":"무시무시한 눈빛","Attack":"공격","Blinding Dust":"실명 먼지","Blasphemous Word":"신성모독의 말","Channel Negative Energy":"음에너지 방출","Whirlwind of Sand":"모래 회오리","Horror Nimbus":"공포의 후광","Night Hag Items":"밤 마녀의 물건","Nightmare Haunting":"악몽 괴롭힘","Confer Fire Resistance":"화염 저항 부여","Ethereal Stride":"에테르 걸음","Rapier":"레이피어","Undead Fortitude":"언데드의 강인함","Regeneration":"재생","Aggressive":"공격적","Limited Telepathy":"제한된 정신감응","Tentacle Slam":"촉수 후려치기","Ethereal Jaunt":"에테르 도약","Fear Aura":"공포 오라","Divine Awareness":"신성한 인식","Divine Eminence":"신성한 위엄","Keen Senses":"예리한 감각","Tunneler":"굴착자","Tail Stinger":"꼬리 독침","Scare":"겁주기","Limited Magic Immunity":"제한된 마법 면역","Grasping Tendrils":"붙잡는 덩굴손","Tendril":"덩굴손","Reel":"끌어당기기","Smother":"질식시키기","Iron Scent":"쇠 냄새","Rust Metal":"금속 녹슬게 하기","Antennae":"더듬이","Limited Amphibiousness":"제한된 수륙양용","Shark Telepathy":"상어 정신감응","Horrific Appearance":"끔찍한 외형","Death Glare":"죽음의 눈빛","Shadow Stealth":"그림자 은신","Sunlight Weakness":"햇빛 약점","Strength Drain":"근력 흡수","Bound":"결속","Spell Storing":"주문 저장","Shield":"방패","Shriek":"비명","Slaying Longbow":"학살의 장궁","Flying Sword":"나는 검","Searing Burst":"작열하는 폭발","Blinding Gaze":"실명 응시","Life Drain":"생명력 흡수","Heart Sight":"마음 보기","Cunning Action":"교활한 행동","Blood Drain":"피 빨기","Rock Catching":"바위 받기","Slow":"감속","Lightning Strike":"번개 일격","Charm":"매혹","Draining Kiss":"흡수의 입맞춤","Swarm":"떼","Beaks":"부리","Reflective Carapace":"반사 껍질","Move":"이동","Chomp":"씹기","Animate Trees":"나무 움직이기","Horn":"뿔","Shimmering Shield":"일렁이는 방패","Heal Self":"자가 치유","Misty Escape":"안개 탈출","Vampire Weaknesses":"뱀파이어의 약점","Unarmed Strike":"비무장 공격","Children of the Night":"밤의 자식들","Rotting Touch":"썩게 하는 손길","Spores":"포자","Stunning Screech":"기절시키는 비명","Water Form":"물 형태","Freeze":"얼어붙기","Whelm":"휩쓸기","Tusks":"엄니","Consume Life":"생명 삼키기","Ephemeral":"덧없음","Variable Illumination":"변하는 발광","Shock":"전격","Snow Camouflage":"눈 위장","Create Specter":"스펙터 만들기","Stinger":"독침","Treasure Sense":"보물 감지"};   // SRD 행동·특성 이름 한글 (인카운터 빌더 SRD 번역과 같은 말)
  var SIZE = { tiny: '초소형', sm: '소형', med: '중형', lg: '대형', huge: '초대형', grg: '거대' };
  var TYPE = { aberration: '기괴체', beast: '야수', celestial: '천상체', construct: '구조물', dragon: '용', elemental: '원소', fey: '요정', fiend: '악마', giant: '거인', humanoid: '인간형', monstrosity: '괴물', ooze: '점액', plant: '식물', undead: '언데드', swarm: '무리' };
  var AL = { 'any alignment': '아무 성향', 'chaotic evil': '혼돈 악', 'chaotic good': '혼돈 선', 'chaotic neutral': '혼돈 중립', 'lawful evil': '질서 악', 'lawful good': '질서 선', 'lawful neutral': '질서 중립', neutral: '중립', 'neutral evil': '중립 악', 'neutral good': '중립 선', unaligned: '성향 없음', 'any evil alignment': '아무 악 성향', 'any chaotic alignment': '아무 혼돈 성향', 'any non-good alignment': '선하지 않은 아무 성향', 'any non-lawful alignment': '질서가 아닌 아무 성향' };
  var DMG = { acid: '산성', bludgeoning: '타격', cold: '냉기', fire: '화염', force: '역장', lightning: '번개', necrotic: '사령', piercing: '관통', poison: '독', psychic: '정신', radiant: '광휘', slashing: '참격', thunder: '천둥' };
  var CND = { blinded: '실명', charmed: '매혹', deafened: '귀먹음', diseased: '질병', exhaustion: '탈진', frightened: '공포', grappled: '붙잡힘', incapacitated: '행동불능', invisible: '투명', paralyzed: '마비', petrified: '석화', poisoned: '중독', prone: '넘어짐', restrained: '포박', stunned: '기절', unconscious: '무의식' };
  var LANG = { common: '공용어', dwarvish: '드워프어', elvish: '엘프어', giant: '거인어', gnomish: '노움어', goblin: '고블린어', halfling: '하플링어', orc: '오크어', abyssal: '심연어', celestial: '천상어', deep: '심층어', draconic: '용언어', infernal: '지옥어', primordial: '원시어', aquan: '물어', auran: '바람어', ignan: '불꽃어', terran: '대지어', sylvan: '숲어', undercommon: '지하 공용어', druidic: '드루이드어', cant: '도둑 은어', gith: '기스어', gnoll: '놀어', sahuagin: '사후아긴어', giantowl: '거대 올빼미어', giantelk: '거대 엘크어', giantEagle: '거대 독수리어' };
  var SK = { acr: 'Acrobatics', ani: 'Animal Handling', arc: 'Arcana', ath: 'Athletics', dec: 'Deception', his: 'History', ins: 'Insight', itm: 'Intimidation', inv: 'Investigation', med: 'Medicine', nat: 'Nature', prc: 'Perception', prf: 'Performance', per: 'Persuasion', rel: 'Religion', slt: 'Sleight of Hand', ste: 'Stealth', sur: 'Survival' };
  var SKA = { acr: 'dex', ani: 'wis', arc: 'int', ath: 'str', dec: 'cha', his: 'int', ins: 'wis', itm: 'cha', inv: 'int', med: 'wis', nat: 'int', prc: 'wis', prf: 'cha', per: 'cha', rel: 'int', slt: 'dex', ste: 'dex', sur: 'wis' };
  var AB = ['str', 'dex', 'con', 'int', 'wis', 'cha'], ABK = { str: '근력', dex: '민첩', con: '건강', int: '지능', wis: '지혜', cha: '매력' };
  var ABN = { Strength: '근력', Dexterity: '민첩', Constitution: '건강', Intelligence: '지능', Wisdom: '지혜', Charisma: '매력' };
  var SKK = { Acrobatics: '곡예', 'Animal Handling': '동물 조련', Arcana: '비전학', Athletics: '운동', Deception: '기만', History: '역사', Insight: '통찰', Intimidation: '위협', Investigation: '수사', Medicine: '의학', Nature: '자연학', Perception: '감지', Performance: '공연', Persuasion: '설득', Religion: '종교학', 'Sleight of Hand': '손재주', Stealth: '은신', Survival: '생존' };
  var CR_XP = { '0': 10, '1/8': 25, '1/4': 50, '1/2': 100, '1': 200, '2': 450, '3': 700, '4': 1100, '5': 1800, '6': 2300, '7': 2900, '8': 3900, '9': 5000, '10': 5900, '11': 7200, '12': 8400, '13': 10000, '14': 11500, '15': 13000, '16': 15000, '17': 18000, '18': 20000, '19': 22000, '20': 25000, '21': 33000, '22': 41000, '23': 50000, '24': 62000, '25': 75000, '26': 90000, '27': 105000, '28': 120000, '29': 135000, '30': 155000 };

  var md = function (v) { return Math.floor((Number(v) || 10) / 2) - 5; };
  var sg = function (n) { return (n >= 0 ? '+' : '') + n; };
  var arr = function (x) { return Array.isArray(x) ? x : x && typeof x === 'object' ? Object.keys(x).filter(function (k) { return x[k] === true || typeof x[k] !== 'boolean'; }).map(function (k) { return typeof x[k] === 'string' ? x[k] : k; }) : x ? [x] : []; };
  var vals = function (t) { return t ? arr(t.value).concat(t.custom ? String(t.custom).split(/;\s*/).filter(Boolean) : []) : []; };
  function crStr(c) { c = Number(c); if (!isFinite(c)) return ''; return c === 0.125 ? '1/8' : c === 0.25 ? '1/4' : c === 0.5 ? '1/2' : String(c); }
  function profOf(cr) { cr = Number(cr) || 0; return cr < 5 ? 2 : cr < 9 ? 3 : cr < 13 ? 4 : cr < 17 ? 5 : cr < 21 ? 6 : cr < 25 ? 7 : cr < 29 ? 8 : 9; }
  function avgOf(f) { var t = 0; String(f || '').replace(/([+-]?)(\d*)d(\d+)|([+-]?)(\d+)/g, function (a, s1, n, fc, s2, c) { if (fc) t += (s1 === '-' ? -1 : 1) * Number(n || 1) * (Number(fc) + 1) / 2; else if (c) t += (s2 === '-' ? -1 : 1) * Number(c); return ''; }); return Math.max(1, Math.floor(t)); }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('m' + Date.now().toString(36)); }

  // Foundry 설명 HTML → 글 ([[/r 1d6]], @UUID[..]{이름}, &Reference[prone] 같은 표시 풀기)
  function txt(h, cx) {
    cx = cx || {};
    var s = String(h || '').replace(/&amp;/g, '&').replace(/<span class="entry-title-inner[^"]*">[^<]*<\/span>/g, '')
      .replace(/\[\[\/damage\s+([^\]]*?)\]\](\))?(\s*damage\b)?/g, function (a, x, par, dm) {   // Plutonium: 6 ([[/damage 1d4 + 4 type=piercing]]) damage
        var t = (x.match(/\btype=(\w+)/) || [])[1] || '', f = x.replace(/\s*\b\w+=\S+/g, '').replace(/\b(extended|average)\b/g, '').trim();
        if (!/\d/.test(f)) return a;
        return f + (par || '') + (dm ? ' ' + (t ? t + ' ' : '') + 'damage' : '');
      })
      .replace(/\[\[\/(attack|damage|check|save)\s+extended\]\]\.?/g, '').replace(/\[\[lookup[^\]]*\]\]/g, '')
      .replace(/\[\[\/save[^\]]*\]\]/g, cx.save || 'a').replace(/\[\[\/damage[^\]]*\]\]/g, cx.dmg || '').replace(/\[\[\/item [^\]]*\]\]\{([^}]*)\}/g, '$1')
      .replace(/@\w+\[[^\]]*\]\{([^}]*)\}/g, '$1').replace(/@\w+\[([^\]]*)\]/g, function (a, x) { var k = x.split(/[.|]/).pop(); return (cx.names && cx.names[k]) || k; })
      .replace(/&Reference\[([^\]\s]+)[^\]]*\](?:\{([^}]*)\})?/g, function (a, x, y) { return y || x; })
      .replace(/\[\[\/\w+\s+([^\]]*?)\]\](?:\{([^}]*)\})?/g, function (a, x, y) { return y || x.replace(/\s*(average=\w+|type=\w+|format=\w+)/g, '').replace(/^1d20\s*/, ''); })
      .replace(/\[\[([^\]]*)\]\]/g, '$1')
      .replace(/<\/(p|div|h\d)>|<br\s*\/?>/gi, '\n').replace(/<li[^>]*>/gi, '\n- ').replace(/<[^>]+>/g, '').replace(/[ \t]{2,}/g, ' ');
    var d = document.createElement('textarea'); d.innerHTML = s; s = d.value;
    s = s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    return /^[\s.,;:]*$/.test(s) ? '' : s;
  }

  // 번역 전에 게임 용어를 한글로 먼저 바꿔 두면 기계 번역이 말을 바꾸지 않아요
  function pre(s) {
    s = String(s || '');
    s = s.replace(/\b(Melee\s+or\s+Ranged|Melee|Ranged)\s+(Weapon|Spell)\s+Attack:\s*\+?(-?\d+)\s+to\s+hit,\s*/g, function (a, t, w, n) { return (/or/.test(t) ? '근접 또는 원거리' : t === 'Melee' ? '근접' : '원거리') + ' ' + (w === 'Weapon' ? '무기' : '주문') + ' 공격: 명중 ' + sg(+n) + ', '; })
      .replace(/\b(Melee\s+or\s+Ranged|Melee|Ranged)\s+Attack\s+Roll:\s*\+?(-?\d+),\s*/g, function (a, t, n) { return (/or/.test(t) ? '근접 또는 원거리' : t === 'Melee' ? '근접' : '원거리') + ' 공격 굴림: ' + sg(+n) + ', '; })
      .replace(/\bor range (\d+)\/(\d+) ft\.?/g, '또는 사거리 $1/$2피트')
      .replace(/\breach (\d+) ft\.?/g, '간격 $1피트').replace(/\brange (\d+)\/(\d+) ft\.?/g, '사거리 $1/$2피트').replace(/\brange (\d+) ft\.?/g, '사거리 $1피트')
      .replace(/\bone target\b/g, '대상 하나').replace(/\bone creature\b/g, '생물 하나').replace(/\bHit:\s*/g, '명중 시: ')
      .replace(/\b(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) saving throw/g, function (a, x) { return ABN[x] + ' 내성 굴림'; })
      .replace(/\bsaving throws?\b/g, '내성 굴림').replace(/\b(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) \((\w[\w ]*)\) check/g, function (a, x, y) { return ABN[x] + '(' + (SKK[y] || y) + ') 판정'; })
      .replace(/\b(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) check/g, function (a, x) { return ABN[x] + ' 판정'; })
      .replace(/\b(\d+) \(([\dd +\-]+)\) (\w+) damage\b/g, function (a, n, d, t) { return n + ' (' + d + ') ' + (DMG[t] || t) + ' 피해'; })
      .replace(/\b(acid|bludgeoning|cold|fire|force|lightning|necrotic|piercing|poison|psychic|radiant|slashing|thunder) damage\b/g, function (a, t) { return DMG[t] + ' 피해'; })
      .replace(/\bhit points?\b/gi, 'HP').replace(/\bbonus action\b/g, '추가 행동').replace(/\bopportunity attacks?\b/g, '기회 공격')
      .replace(/\bdisadvantage\b/g, '불리함').replace(/\badvantage\b/g, '유리함').replace(/\b(\d+)[ -](feet|foot|ft\.?)/g, '$1피트')
      .replace(/\b(blinded|charmed|deafened|frightened|grappled|incapacitated|invisible|paralyzed|petrified|poisoned|prone|restrained|stunned|unconscious)\b/g, function (a, c) { return CND[c] + ' 상태'; });
    return s;
  }
  var TR = null;
  function trReady() {
    if (TR) return TR;
    TR = (async function () {
      if (!('Translator' in self)) return null;
      try {
        var av = await self.Translator.availability({ sourceLanguage: 'en', targetLanguage: 'ko' }); if (av === 'unavailable') return null;
        return await self.Translator.create({ sourceLanguage: 'en', targetLanguage: 'ko', monitor: function (m) { m.addEventListener('downloadprogress', function (e) { say('번역 기능 받는 중 ' + Math.round((e.loaded || 0) * 100) + '%'); }); } });
      } catch (e) { console.warn('번역', e); return null; }
    })();
    return TR;
  }
  async function ko(s, tr) {
    s = pre(s); if (!tr || !/[A-Za-z]{3,}/.test(s)) return s;
    var out = [];
    for (var p of s.split('\n')) { if (!/[A-Za-z]{3,}/.test(p)) { out.push(p); continue; } try { out.push(await tr.translate(p)); } catch (e) { out.push(p); } }
    return post(out.join('\n'));
  }
  // 기계 번역이 자주 틀리는 말 바로잡기 (피트를 미터로 바꾸는 것 등). 이미 넣은 도감에도 offBigRepair로 다시 써요
  function post(s) {
    return String(s || '').replace(/세이빙 스로우|저장 던지기|구원 던지기|저장 굴림/g, '내성 굴림').replace(/히트 ?포인트/g, 'HP').replace(/헌법/g, '건강').replace(/카리스마/g, '매력')
      .replace(/(\d+)\s*미터/g, '$1피트').replace(/(DC \d+)\s*저장\)/g, '$1 내성)').replace(/(근력|민첩|건강|지능|매력)를/g, '$1을').replace(/(근력|민첩|건강|지능|매력)는/g, '$1은');
  }

  // Foundry NPC 액터 하나 → 자료실 몬스터
  function conv(a) {
    var s = a.system || a.data || {}, at = s.attributes || {}, de = s.details || {}, trt = s.traits || {}, abl = s.abilities || {};
    var ab = AB.map(function (k) { return Number((abl[k] || {}).value) || 10; }), mod = {}; AB.forEach(function (k, i) { mod[k] = md(ab[i]); });
    var cr = de.cr != null ? Number(de.cr) : null, pb = Number(at.prof) || profOf(cr);
    var ty = de.type || {}, tyS = typeof ty === 'string' ? ty : (ty.value === 'custom' ? ty.custom : (TYPE[ty.value] || ty.value || '')) + (ty.subtype ? ' (' + ty.subtype + ')' : '') + (ty.swarm ? ' 무리' : '');
    var al = String(de.alignment || '').toLowerCase().trim();
    var items = a.items || [];
    // 방어도: 고정값 → 갑옷 아이템 → 10+민첩
    var ac = at.ac || {}, acv = Number(ac.flat) || Number(ac.value) || 0, actype = ac.calc === 'natural' ? 'natural armor' : '';
    if (!acv) {
      var arm = items.find(function (i) { var t = (i.system || {}).type || {}; return i.type === 'equipment' && (i.system || {}).armor && /light|medium|heavy|natural/.test(t.value || (i.system.armor || {}).type || ''); });
      var shd = items.find(function (i) { var t = (i.system || {}).type || {}; return i.type === 'equipment' && /shield/.test(t.value || ((i.system || {}).armor || {}).type || ''); });
      if (arm) { var A = arm.system.armor, cap = A.dex != null && A.dex !== '' ? Number(A.dex) : 99; acv = Number(A.value) + Math.min(mod.dex, cap); actype = arm.name.toLowerCase(); } else acv = 10 + mod.dex;
      if (shd) { acv += Number((shd.system.armor || {}).value) || 2; actype = actype ? actype + ', shield' : 'shield'; }
    }
    var mv = at.movement || {}, spd = ['walk', 'burrow', 'climb', 'fly', 'swim'].filter(function (k) { return Number(mv[k]); }).map(function (k) { return (k === 'walk' ? '' : k + ' ') + mv[k] + ' ft.' + (k === 'fly' && mv.hover ? ' (hover)' : ''); }).join(', ') || '30 ft.';
    var sn = at.senses || {}, senses = ['blindsight', 'darkvision', 'tremorsense', 'truesight'].filter(function (k) { return Number(sn[k]); }).map(function (k) { return k + ' ' + sn[k] + ' ft.'; });
    var sk = s.skills || {}, skills = Object.keys(SK).filter(function (k) { return sk[k] && Number(sk[k].value); }).map(function (k) { return SK[k] + ' ' + sg(mod[SKA[k]] + Math.floor(pb * Number(sk[k].value)) + (Number(((sk[k].bonuses || {}).check) || 0) || 0)); });
    var prc = sk.prc && Number(sk.prc.value) ? 10 + mod.wis + Math.floor(pb * Number(sk.prc.value)) : 10 + mod.wis;
    senses.push('passive Perception ' + prc); if (sn.special) senses.push(sn.special);
    var saves = AB.map(function (k) { return Number((abl[k] || {}).proficient) ? sg(mod[k] + pb) : ''; }).join(',');
    var dlist = function (t) { return vals(t).map(function (x) { return DMG[x] || CND[x] || x; }).join(', '); };
    var lang = vals(trt.languages).map(function (x) { return LANG[x] || x; }).join(', ');
    var srcO = s.source || {}, book = typeof srcO === 'string' ? srcO : srcO.book || srcO.custom || (typeof de.source === 'string' ? de.source : (de.source || {}).book || (de.source || {}).custom || '') || (((a.flags || {}).plutonium || {}).source || '');
    book = String(book || '').replace(/\s*(pg?\.?|p\.)\s*\d+.*$/i, '').trim();
    var m = { id: 'imp:' + (book ? slug(book) + ':' : '') + slug(a.name), srcBook: book, n: a.name, en: a.name, t: [SIZE[trt.size] || trt.size || '', tyS].filter(Boolean).join(' ') + (al ? ', ' + (AL[al] || al) : ''), ac: acv, actype: actype, hp: Number((at.hp || {}).max) || Number((at.hp || {}).value) || 0, hpf: String((at.hp || {}).formula || '').replace(/\s+/g, ''), spd: spd, ab: ab, saves: saves, skills: skills.join(', '), senses: senses.join(', '), lang: lang, cr: crStr(cr), xp: CR_XP[crStr(cr)] || '', vul: dlist(trt.dv), res: dlist(trt.dr), imm: dlist(trt.di), cimm: dlist(trt.ci), tr: [], act: [], bon: [], rea: [], leg: [], img: /^https:\/\//.test(a.img || '') ? a.img : '', src: 'foundry' };
    var IN = {}; items.forEach(function (i) { if (i && i._id) IN[i._id] = i.name; });   // @UUID[.아이템id] → 이름 (Plutonium 주문 목록)
    items.forEach(function (it) {
      var y = it.system || {}; if (['feat', 'weapon', 'consumable', 'equipment'].indexOf(it.type) < 0) return;
      var acts = y.activities ? Object.keys(y.activities).map(function (k) { return y.activities[k]; }) : [];
      var at0 = acts.find(function (x) { return x.type === 'attack'; }) || null;
      var kind = ((y.activation || {}).type) || (acts[0] && (acts[0].activation || {}).type) || '';
      var ABE = { str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma' }, cx = { names: IN };
      var sv = acts.find(function (x) { return x.type === 'save'; }) || (y.save && y.save.ability ? { save: { ability: y.save.ability, dc: { calculation: y.save.scaling === 'flat' ? '' : y.save.scaling, formula: y.save.dc } } } : null);
      if (sv && sv.save) { var sab = arr(sv.save.ability)[0] || '', dc = sv.save.dc || {}, calc = dc.calculation === 'spellcasting' ? (s.attributes.spellcasting || 'int') : dc.calculation; var dcv = calc && mod.hasOwnProperty(calc) ? 8 + pb + mod[calc] : Number(dc.formula || dc.value) || ''; cx.save = 'DC ' + dcv + ' ' + (ABE[sab] || sab); }
      var dmA = acts.find(function (x) { return x.damage && (x.damage.parts || []).length; });
      if (!dmA && y.damage && y.damage.base && y.damage.base.number) dmA = { damage: { parts: [y.damage.base] } };
      if (dmA) { var dp = dmA.damage.parts[0], fm = dp.custom && dp.custom.enabled ? dp.custom.formula : dp.number + 'd' + dp.denomination + (dp.bonus ? '+' + dp.bonus : ''); fm = String(fm).replace(/@mod/g, mod.str).replace(/\s+/g, '').replace(/\+-/g, '-'); cx.dmg = avgOf(fm) + ' (' + fm.replace(/([+-])/g, ' $1 ') + ') ' + (arr(dp.types)[0] || ''); }
      var d = txt((y.description || {}).value, cx);
      if (!d && !(it.type === 'weapon' || acts.some(function (x) { return x.type === 'attack'; }))) return;
      if (it.type === 'equipment' && !d) return;
      if ((it.type === 'equipment' || it.type === 'consumable') && !kind) return;
      var rc = ((y.uses || {}).recovery || []).find(function (r) { return r.period === 'recharge'; }), per = ((y.uses || {}).recovery || []).find(function (r) { return r.period === 'day'; });
      var nm = it.name + (rc ? (Number(rc.formula) >= 6 ? ' (Recharge 6)' : ' (Recharge ' + (rc.formula || 5) + '–6)') : per && y.uses.max ? ' (' + y.uses.max + '/Day)' : (y.recharge && y.recharge.value ? ' (Recharge ' + y.recharge.value + '–6)' : ''));
      var e = { n: nm, en: nm, d: d, de: d };
      // 공격 숫자 (설명에 이미 "to hit"가 있으면 설명을 그대로 써요)
      if (!/to hit/i.test(d) && (/^[mr][ws]ak$/.test(y.actionType || '') || at0)) {
        var rng = y.range || {}, isR = /^r/.test(y.actionType || '') || (at0 && (at0.attack || {}).type && at0.attack.type.value === 'ranged');
        var abk = (at0 && (at0.attack || {}).ability) || y.ability || ((y.properties && arr(y.properties).indexOf('fin') >= 0) ? (mod.dex > mod.str ? 'dex' : 'str') : isR ? 'dex' : 'str');
        if (!mod.hasOwnProperty(abk)) abk = isR ? 'dex' : 'str';
        e.tohit = mod[abk] + pb + (Number(y.attackBonus) || Number(((at0 || {}).attack || {}).bonus) || 0);
        e.typ = isR ? 'Ranged' : 'Melee';
        e.rng = isR ? 'Range ' + (rng.value || 30) + (rng.long ? '/' + rng.long : '') + ' ft.' : 'Reach ' + (rng.reach || (at0 && at0.range && Number(at0.range.value)) || (rng.value && rng.value <= 15 ? rng.value : 5)) + ' ft.';
        var parts = [];
        if (y.damage && Array.isArray(y.damage.parts)) parts = y.damage.parts.map(function (p) { return [p[0], p[1]]; });
        else {
          var b = (y.damage || {}).base; if (b && b.number && b.denomination) parts.push([b.number + 'd' + b.denomination + (b.bonus ? '+' + b.bonus : '+@mod'), arr(b.types)[0]]);
          ((((at0 || {}).damage) || {}).parts || []).forEach(function (p) { if (p.number && p.denomination) parts.push([p.number + 'd' + p.denomination + (p.bonus ? '+' + p.bonus : ''), arr(p.types)[0]]); else if (p.custom && p.custom.formula) parts.push([p.custom.formula, arr(p.types)[0]]); });
        }
        var fx = function (f) { return String(f || '').replace(/@mod/g, mod[abk]).replace(/\s+/g, '').replace(/\+-/g, '-').replace(/\+0$/, ''); };
        if (parts[0]) { e.dmg = fx(parts[0][0]); e.dt = parts[0][1] || ''; }
        if (parts[1]) { e.dmg2 = fx(parts[1][0]); e.dt2 = parts[1][1] || ''; }
      }
      var cost = Number((y.activation || {}).cost) || (acts[0] && Number((acts[0].activation || {}).value)) || 1;
      if (kind === 'legendary') { if (cost > 1) e.n += ' (Costs ' + cost + ' Actions)'; m.leg.push(e); }
      else if (kind === 'reaction') m.rea.push(e);
      else if (kind === 'bonus') m.bon.push(e);
      else if (kind === 'action' || it.type === 'weapon') m.act.push(e);
      else m.tr.push(e);
    });
    m.act.sort(function (x, y) { return /multiattack/i.test(y.en) - /multiattack/i.test(x.en); });
    return m;
  }

  function actorsOf(o) {
    var out = [];
    (function walk(x) {
      if (!x || typeof x !== 'object') return;
      if (Array.isArray(x)) return x.forEach(walk);
      if (x.type === 'npc' && (x.system || x.data) && x.name) return out.push(x);
      if (x.actors) walk(x.actors); if (x.items && Array.isArray(x.items) && !x.system) walk(x.items);
    })(o);
    return out;
  }
  function parseFile(t) {
    try { return actorsOf(JSON.parse(t)); } catch (e) {}
    return actorsOf(String(t).split('\n').map(function (l) { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean));   // 예전 .db (줄마다 JSON)
  }

  var FURL = function () { try { return localStorage.getItem('off_imp_furl') || 'https://play.thedragonheist.com/game'; } catch (e) { return 'https://play.thedragonheist.com/game'; } };
  var SEND = "// 저널로 보내기: 저널 자료실의 「Foundry 열기」로 연 Foundry 창에서 실행해요. 월드나 액터 개요서(컴펜디움)에서 NPC를 골라 저널로 넘겨요. 몇천 마리도 100마리씩 나눠 보내고, 저널이 받았다고 답하면 다음 묶음을 보내요.\nif (!window.opener) ui.notifications.warn('저널 자료실의 「Foundry 열기」로 연 창에서 실행해 주세요');\nelse {\n  const P = game.packs.filter(p => p.documentName === 'Actor');\n  const opts = [['world', '월드 액터 (' + game.actors.filter(a => a.type === 'npc').length + ')']].concat(P.map(p => [p.collection, p.title + ' (' + p.index.size + ')']));\n  const html = '<form>' + opts.map((o, i) => '<label style=\"display:block;margin:3px 0\"><input type=\"checkbox\" name=\"s\" value=\"' + o[0] + '\"' + (i === 0 ? ' checked' : '') + '> ' + o[1] + '</label>').join('') + '</form>';\n  const slim = a => {\n    const o = a.toObject(); delete o.effects; delete o.prototypeToken;\n    const pl = (o.flags || {}).plutonium; o.flags = pl ? { plutonium: { source: pl.source } } : {};\n    o.items = (o.items || []).map(i => i.type === 'spell' ? { _id: i._id, name: i.name, type: 'spell' } : Object.assign(i, { effects: [], flags: {} }));\n    return o;\n  };\n  const W = window.opener;\n  const ask = (msg, ms) => new Promise(res => {\n    const on = ev => { const d = ev.data; if (ev.source === W && d && d.src === 'off-imp-ack' && d.sid === msg.sid && d.part === msg.part) { clearTimeout(t); window.removeEventListener('message', on); res(d); } };\n    const t = setTimeout(() => { window.removeEventListener('message', on); res(null); }, ms);\n    window.addEventListener('message', on); W.postMessage(msg, '*');\n  });\n  new Dialog({ title: '저널로 보내기', content: html, default: 'ok', buttons: { ok: { label: '보내기', callback: async h => {\n    const el = h[0] || h, ks = [...el.querySelectorAll('input[name=s]:checked')].map(x => x.value), B = [];\n    for (const k of ks) {\n      const p = k === 'world' ? null : game.packs.get(k);\n      const ids = p ? (await p.getIndex({ fields: ['type'] })).filter(e => e.type === 'npc').map(e => e._id) : game.actors.filter(a => a.type === 'npc').map(a => a.id);\n      for (let i = 0; i < ids.length; i += 100) B.push([p, ids.slice(i, i + 100)]);\n    }\n    const total = B.reduce((n, b) => n + b[1].length, 0), sid = Date.now(); let restarts = 0, sent = 0;\n    for (let part = 0; part <= B.length; part++) {\n      if (!W || W.closed) return ui.notifications.error('저널 창이 닫혔어요');\n      let msg = { src: 'off-imp-actors', sid: sid, part: part, total: total, done: part === B.length, actors: [] };\n      if (part < B.length) { const [p, b] = B[part], docs = p ? await p.getDocuments({ _id__in: b }) : b.map(id => game.actors.get(id)); msg.actors = docs.map(slim); if (p && p.size) p.clear(); }\n      let r = null; for (let t = 0; t < 4 && !r; t++) r = await ask(msg, 20000);\n      if (!r) return ui.notifications.error('저널이 답하지 않아요. 저널 창을 확인하고 다시 실행해 주세요');\n      if (r.restart) { if (++restarts > 5) return ui.notifications.error('저널이 자꾸 새로고침돼요. 다시 실행해 주세요'); ui.notifications.warn('저널이 새로고침돼서 처음부터 다시 보내요'); part = -1; sent = 0; continue; }\n      sent += msg.actors.length; if (part % 10 === 9) ui.notifications.info('저널로 보내는 중 ' + sent + '/' + total);\n    }\n    ui.notifications.info(sent + '마리를 저널로 보냈어요');\n  } } } }).render(true);\n}";
  var FW = null;
  window.addEventListener('message', function (ev) {
    var d = ev.data; if (!d || d.src !== 'off-imp-actors') return;
    var fo = ''; try { fo = new URL(FURL()).origin; } catch (e) {}
    if (!(FW && ev.source === FW) && !(fo && ev.origin === fo)) return;   // 저널을 새로고침해도 같은 Foundry 주소에서 온 건 받아요
    if (!box) window.offImpOpen();
    if (d.sid == null) return loadActors(actorsOf(d.actors || []), 'Foundry에서 ');
    var ack = function (x) { try { ev.source.postMessage(Object.assign({ src: 'off-imp-ack', sid: d.sid, part: d.part }, x || {}), ev.origin || '*'); } catch (e) {} };
    if (DONE[d.sid]) return ack();
    if (!ACC || ACC.sid !== d.sid) {
      if (d.part > 0) return ack({ restart: true });   // 저널이 새로고침돼서 앞 묶음을 잃었어요 → 처음부터 다시 받기
      ACC = { sid: d.sid, list: [], seen: {}, next: 0 };   // 나눠 오는 걸 바로바로 바꿔 두고 원본은 버려요 (메모리)
    }
    if (d.part < ACC.next) return ack();   // 같은 묶음이 다시 왔어요 (답이 늦었을 때)
    if (d.part > ACC.next) { ACC = null; return ack({ restart: true }); }
    convInto(d.actors || [], ACC); ACC.next = d.part + 1; ack();
    if (d.done) { var L = ACC.list; ACC = null; DONE[d.sid] = 1; return showList(L, 'Foundry에서 '); }
    say('Foundry에서 받는 중 ' + ACC.list.length + '/' + (d.total || '?') + '마리…');
  });
  var MACRO = "// Foundry 매크로: NPC 액터를 한 파일로 내려받아요. FOLDER에 폴더 이름을 넣으면 그 폴더만, PACK에 개요서 이름(예: 'plutonium.monsters')을 넣으면 그 개요서에서 받아요.\nconst FOLDER = '', PACK = '';\nlet A = PACK ? await game.packs.get(PACK).getDocuments() : game.actors.contents;\nA = A.filter(a => a.type === 'npc' && (!FOLDER || (a.folder && a.folder.name === FOLDER)));\nsaveDataToFile(JSON.stringify(A.map(a => a.toObject())), 'application/json', 'monsters.json');\nui.notifications.info(A.length + '마리 내려받았어요');";

  /* ---------------- 큰 도감 (드라이브 big 폴더, 서버 큰도감.gs) ---------------- */
  var BIG = { idx: null, ok: null, cache: {}, p: null };
  function bigIdx(force) {
    if (BIG.p && !force) return BIG.p;
    BIG.p = fetchT(execUrl() + '?action=bigidx', { redirect: 'follow' }, 60000).then(function (r) {
      if (!r || r.status !== 'OK') { BIG.ok = false; return BIG.idx; }
      BIG.ok = true; BIG.idx = r.idx || {}; return BIG.idx;
    }).catch(function (e) { BIG.ok = false; return null; });   // 서버를 아직 안 바꿨으면 여기로 와요
    return BIG.p;
  }
  function bigStub(id, e) { return { id: id, n: e.n, en: e.en, cr: e.cr, hp: e.hp, ac: e.ac, ab: [10, Number(e.dx) || 10, 10, 10, 10, 10], t: e.t, big: 1 }; }
  window.offBigIdx = function (force) { return bigIdx(force); };
  window.offBigList = function () { var I = BIG.idx || {}; return Object.keys(I).map(function (id) { return bigStub(id, I[id]); }); };
  window.offBigById = function (id) { return BIG.cache[id] || null; };
  window.offBigFetch = function (ids) {
    ids = (ids || []).filter(function (id) { return !BIG.cache[id] && BIG.idx && BIG.idx[id]; }); if (!ids.length) return Promise.resolve([]);
    return fetchT(execUrl() + '?action=bigmon&ids=' + encodeURIComponent(ids.join('|')), { redirect: 'follow' }, 60000).then(function (r) { ((r && r.mons) || []).forEach(function (m) { BIG.cache[m.id] = m; }); return r && r.mons || []; }).catch(function () { return []; });
  };
  window.offBigRepair = async function (onp) {   // 드라이브 도감 전체를 post()로 다시 써요 (바뀐 것만)
    var I = await bigIdx(true); if (!BIG.ok) throw new Error('서버 확인 실패');
    var ids = Object.keys(I || {}), fixed = 0, put = [];
    for (var i = 0; i < ids.length; i += 200) {
      var got = await fetchT(execUrl() + '?action=bigmon&ids=' + encodeURIComponent(ids.slice(i, i + 200).join('|')), { redirect: 'follow' }, 90000);
      ((got && got.mons) || []).forEach(function (m) { var ch = false; ['tr', 'act', 'bon', 'rea', 'leg'].forEach(function (k) { (m[k] || []).forEach(function (e) { var d2 = post(e.d); if (d2 !== e.d) { e.d = d2; ch = true; } }); }); if (ch) { put.push(m); fixed++; } });
      while (put.length >= 10) { var b = put.splice(0, 10); for (var t = 0; ; t++) { try { await bigPut(b); break; } catch (e) { if (t > 3) throw e; await new Promise(function (r) { setTimeout(r, 3000); }); } } }
      if (onp) onp(Math.min(i + 200, ids.length), ids.length, fixed);
    }
    if (put.length) await bigPut(put);
    return fixed;
  };
  function bigPut(L) { return fetchT(execUrl(), { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ __bigput: 1, mons: L }) }, 120000).then(function (r) { if (!r || r.status !== 'OK') throw new Error((r && r.status) || '저장 실패'); L.forEach(function (m) { BIG.cache[m.id] = m; BIG.idx = BIG.idx || {}; BIG.idx[m.id] = { n: m.n, en: m.en, cr: m.cr, hp: m.hp, ac: m.ac, dx: m.ab[1], t: m.t }; }); return r; }); }

  /* ---------------- 화면 ---------------- */
  var ST = { list: [], pick: {}, busy: false, msg: '', q: '' }, box = null;
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function say(t) { ST.msg = t; var el = box && box.querySelector('#imp-msg'); if (el) el.textContent = t; }
  function crN(c) { c = String(c || ''); return c.indexOf('/') > 0 ? Number(c.split('/')[0]) / Number(c.split('/')[1]) : Number(c); }
  function shown() {
    var q = ST.q.trim().toLowerCase(); if (ST.list.length <= 30) return ST.list;
    if (q === '!sel') return ST.list.filter(function (m) { return ST.pick[m.id]; });
    if (!q) return ST.list.filter(function (m) { return ST.pick[m.id]; });
    var cm = q.match(/cr\s*([\d\/.]+)(?:\s*-\s*([\d\/.]+))?/), rest = q.replace(/cr\s*[\d\/.]+(?:\s*-\s*[\d\/.]+)?/, '').trim();
    var lo = cm ? crN(cm[1]) : null, hi = cm ? crN(cm[2] || cm[1]) : null;
    return ST.list.filter(function (m) { var c = crN(m.cr); return (!cm || (c >= lo && c <= hi)) && (!rest || (m.en + ' ' + m.t + ' ' + (m.srcBook || '')).toLowerCase().indexOf(rest) >= 0); }).slice(0, 200);
  }
  function close() { if (box) box.remove(); box = null; }
  function draw() {
    if (!box) { box = document.createElement('div'); box.id = 'imp-ov'; box.style.cssText = 'position:fixed;inset:0;z-index:9800;background:rgba(20,12,6,.55);display:flex;align-items:center;justify-content:center;padding:10px'; document.body.appendChild(box); }
    var have = {}; ((window.offLibMon && window.offLibMon()) || []).forEach(function (m) { have[m.id] = 1; });
    var n = ST.list.filter(function (m) { return ST.pick[m.id]; }).length;
    box.innerHTML = '<div style="background:#fbf3e2;color:#2a1d12;max-width:640px;width:100%;max-height:92vh;overflow:auto;border-radius:8px;padding:14px;font:14.5px/1.5 Georgia,serif;box-shadow:0 6px 30px rgba(0,0,0,.4)">'
      + '<div style="display:flex;align-items:center;gap:8px"><b style="font-size:18px;color:#7a1f12;flex:1">몬스터 가져오기</b><button class="tb-b sm" data-a="x">닫기</button></div>'
      + '<p style="margin:6px 0">Foundry(Plutonium으로 불러온 책도 돼요)에서 내보낸 NPC JSON 파일을 고르면, 능력치 칸은 바로 한글로, 특성·행동 설명은 이 컴퓨터 크롬의 번역 기능으로 한글로 옮겨 자료실에 넣어요. 자료실은 구글 드라이브에 있고 GM만 봐요. 원문도 같이 저장돼서 능력치 창에서 펼쳐 볼 수 있어요.</p>'
      + '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0"><button class="tb-b gold" data-a="fo">Foundry 열기</button><input class="tb-in" id="imp-furl" value="' + E(FURL()) + '" style="flex:1;min-width:180px;font-size:12.5px"></div>'
      + '<p style="margin:4px 0;font-size:13px">Foundry 창에서 GM으로 들어간 뒤 「저널로 보내기」 매크로를 실행하고 월드나 개요서(컴펜디움)를 고르면 NPC가 여기로 넘어와요.</p>'
      + '<details style="margin:6px 0"><summary>「저널로 보내기」 매크로</summary><p style="margin:4px 0;font-size:13px">Foundry 아래 매크로 칸의 빈 칸을 눌러 새 매크로를 만들고, 종류를 Script로 바꾼 뒤 붙여 넣고 저장해요. 한 번만 만들면 돼요.</p><textarea readonly style="width:100%;height:90px;font:12px monospace">' + E(SEND) + '</textarea><button class="tb-b sm" data-a="cps">매크로 복사</button></details>'
      + '<details style="margin:6px 0"><summary>파일로 내보내는 매크로</summary><p style="margin:4px 0;font-size:13px">Foundry에서 새 매크로(스크립트)를 만들어 붙여 넣고 실행하면 monsters.json이 내려받아져요. 액터 하나만이면 액터를 오른쪽 클릭 → Export Data도 돼요.</p><textarea readonly style="width:100%;height:110px;font:12px monospace">' + E(MACRO) + '</textarea><button class="tb-b sm" data-a="cp">매크로 복사</button></details>'
      + '<div class="tb-row" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><input type="file" id="imp-f" accept=".json,.db,application/json" multiple><span style="flex:1"></span>' + (ST.list.length ? '<button class="tb-b sm" data-a="todo">번역 안 된 것 전부</button><button class="tb-b sm" data-a="all">보이는 것 모두 고르기</button><button class="tb-b sm" data-a="none">모두 풀기</button>' : '') + '</div>'
      + '<div id="imp-msg" style="margin:6px 0;color:#7a1f12;min-height:20px">' + E(ST.msg) + '</div>'
      + (ST.list.length > 30 ? '<div style="display:flex;gap:6px;align-items:center;margin:4px 0"><input class="tb-in" id="imp-q" placeholder="이름·CR 찾기 (예: goblin, cr 3, cr 1-4)" value="' + E(ST.q) + '" style="flex:1" autocomplete="off"><button class="tb-b sm" data-a="sel">고른 것만 보기</button></div>' : '')
      + shown().map(function (m) { return '<label style="display:flex;gap:8px;align-items:center;padding:4px 2px;border-bottom:1px solid #e3d3b3"><input type="checkbox" data-p="' + E(m.id) + '"' + (ST.pick[m.id] ? ' checked' : '') + '><span style="flex:1"><b>' + E(m.en) + '</b> <span style="color:#7d6a55;font-size:13px">' + (m.srcBook ? E(m.srcBook) + ' · ' : '') + '도전 ' + E(m.cr || '?') + ' · AC ' + E(m.ac) + ' · HP ' + E(m.hp) + ' · 특성·행동 ' + (m.tr.length + m.act.length + m.bon.length + m.rea.length + m.leg.length) + '개' + (have[m.id] ? ' · 자료실에 있음(바꿔 넣어요)' : BIG.idx && BIG.idx[m.id] ? ' · 번역해 둠' : '') + '</span></span></label>'; }).join('')
      + (ST.list.length ? '<div style="display:flex;gap:6px;margin-top:10px"><span style="flex:1"></span>' + (ST.busy ? '<button class="tb-b sm red" data-a="stop">멈추기</button>' : '') + '<button class="tb-b gold" data-a="go"' + (ST.busy || !n ? ' disabled' : '') + '>' + n + '마리 번역해서 넣기</button></div>' : '')
      + '</div>';
    box.querySelector('[data-a="x"]').onclick = close;
    box.onclick = function (ev) { if (ev.target === box && !ST.busy) close(); };
    var cp = box.querySelector('[data-a="cp"]'); if (cp) cp.onclick = function () { try { navigator.clipboard.writeText(MACRO); say('매크로를 복사했어요'); } catch (e) {} };
    var cps = box.querySelector('[data-a="cps"]'); if (cps) cps.onclick = function () { try { navigator.clipboard.writeText(SEND); say('매크로를 복사했어요'); } catch (e) {} };
    box.querySelector('[data-a="fo"]').onclick = function () { var u = (box.querySelector('#imp-furl').value || '').trim(); if (!/^https:\/\//.test(u)) return say('https:// 주소를 넣어 주세요'); try { localStorage.setItem('off_imp_furl', u); } catch (e) {} FW = null; try { FW = window.open('', 'off_imp_foundry'); var blank = false; try { blank = FW && FW.location.href === 'about:blank'; } catch (e) {} if (FW && blank) FW.location.href = u; else if (FW) FW.focus(); } catch (e) { FW = null; } if (!FW) FW = window.open(u, 'off_imp_foundry'); say(FW ? 'Foundry 창에서 「저널로 보내기」 매크로를 실행해 주세요. 이 창은 그대로 두세요.' : '창이 막혔어요. 팝업을 허용해 주세요.'); };
    box.querySelector('#imp-f').onchange = function (ev) {
      var fs = [].slice.call(ev.target.files || []); if (!fs.length) return;
      Promise.all(fs.map(function (f) { return f.text(); })).then(function (T) {
        var A = []; T.forEach(function (t) { A = A.concat(parseFile(t)); }); loadActors(A, '');
      });
    };
    var qi = box.querySelector('#imp-q'); if (qi) { qi.oninput = function () { ST.q = qi.value; var pos = qi.selectionStart; draw(); var q2 = box.querySelector('#imp-q'); q2.focus(); try { q2.setSelectionRange(pos, pos); } catch (e) {} }; }
    var sl = box.querySelector('[data-a="sel"]'); if (sl) sl.onclick = function () { ST.q = ''; draw(); };
    box.querySelectorAll('[data-p]').forEach(function (c) { c.onchange = function () { ST.pick[c.dataset.p] = c.checked; draw(); }; });
    var al = box.querySelector('[data-a="all"]'); if (al) al.onclick = function () { shown().forEach(function (m) { ST.pick[m.id] = true; }); draw(); };
    var td = box.querySelector('[data-a="todo"]'); if (td) td.onclick = function () { ST.list.forEach(function (m) { if (!(BIG.idx && BIG.idx[m.id]) && !have[m.id]) ST.pick[m.id] = true; }); ST.q = ''; draw(); };
    var stp = box.querySelector('[data-a="stop"]'); if (stp) stp.onclick = function () { ST.stop = true; say('지금 몬스터까지 저장하고 멈춰요…'); };
    var no = box.querySelector('[data-a="none"]'); if (no) no.onclick = function () { ST.pick = {}; draw(); };
    var go = box.querySelector('[data-a="go"]'); if (go) go.onclick = run;
  }

  var ACC = null, DONE = {};
  function convInto(A, acc) { A.forEach(function (a) { try { var m = conv(a); if (!acc.seen[m.id]) { acc.seen[m.id] = 1; acc.list.push(m); } } catch (e) { console.warn('가져오기', a && a.name, e); } }); }
  function loadActors(A, from) { var acc = { list: [], seen: {} }; convInto(A, acc); showList(acc.list, from); }
  function showList(list, from) {
    var have = {}; ((window.offLibMon && window.offLibMon()) || []).forEach(function (m) { have[m.id] = 1; }); ST.list = list;
    ST.pick = {}; if (ST.list.length <= 30) ST.list.forEach(function (m) { ST.pick[m.id] = !have[m.id] && !(BIG.idx && BIG.idx[m.id]) && !(window.offSrdByName && (window.offSrdByName(m.en) || {}).en === m.en); });   // 많으면 하나도 안 골라 두고 검색해서 고르게 해요
    ST.list.sort(function (x, y) { return x.en.localeCompare(y.en); });
    ST.msg = ST.list.length ? from + ST.list.length + '마리를 찾았어요. ' + (ST.list.length > 30 ? '이름이나 CR로 찾아서 캠페인에 쓸 것만 골라 주세요.' : '넣을 몬스터를 골라 주세요 (SRD·자료실에 이미 있는 건 빼 뒀어요).') : 'NPC 액터를 찾지 못했어요. Foundry dnd5e 액터인지 확인해 주세요.';
    if (!box) draw(); else draw();
  }
  async function trMon(m, tr) {
    var sm = window.offSrdByName ? window.offSrdByName(m.en) : null;
    m.n = sm && sm.en === m.en ? sm.n : (tr ? (await tr.translate(m.en)).replace(/\.$/, '') : m.en);
    for (var k of ['tr', 'act', 'bon', 'rea', 'leg']) for (var e of m[k]) {
      var sfx = e.en.match(/ \((Costs \d Actions|Recharge [\d–-]+|\d+\/Day)\)$/), base = sfx ? e.en.slice(0, sfx.index) : e.en, cost = e.en.match(/ \(Costs (\d) Actions\)$/), rch = e.en.match(/ \(Recharge ([\d–-]+)\)$/), day = e.en.match(/ \((\d+)\/Day\)$/);
      var kn = NK[base] || (tr ? await tr.translate(base) : base);
      e.n = kn + (cost ? ' (행동 ' + cost[1] + '개 소모)' : rch ? ' (재충전 ' + rch[1] + ')' : day ? ' (하루 ' + day[1] + '번)' : '');
      e.d = await ko(e.de, tr);
      if (e.d === e.de) delete e.de;
    }
    return m;
  }
  async function run() {
    if (ST.busy) return;
    var L = ST.list.filter(function (m) { return ST.pick[m.id]; }); if (!L.length) return;
    ST.busy = true; ST.stop = false; draw();
    var lock = null; try { lock = await navigator.wakeLock.request('screen'); } catch (e) {}   // 번역하는 동안 화면이 꺼지지 않게
    try {
      say('서버 확인 중…'); await bigIdx(true);
      if (!BIG.ok && L.length > 30) throw new Error('서버(Apps Script)에 큰도감.gs를 아직 안 넣었어요. 넣기 전에는 한 번에 30마리까지만 자료실에 넣을 수 있어요');
      say('번역 기능 준비 중…');
      var tr = await trReady();
      if (!tr) say('이 크롬에서는 내장 번역을 쓸 수 없어요. 능력치 칸만 한글로 바꾸고 설명은 원문으로 넣을게요.');
      if (BIG.ok) {
        var t0 = Date.now(), done = 0, buf = [];
        var flush = async function () { if (!buf.length) return; var b = buf; buf = []; for (var tryN = 0; ; tryN++) { try { await bigPut(b); break; } catch (e) { if (tryN >= 3) throw e; await new Promise(function (r) { setTimeout(r, 4000 * (tryN + 1)); }); } } b.forEach(function (m) { ST.pick[m.id] = false; }); };
        for (var i = 0; i < L.length && !ST.stop; i++) {
          await trMon(L[i], tr); buf.push(L[i]); done++;
          var sec = (Date.now() - t0) / 1000 / done * (L.length - done);
          say(done + '/' + L.length + ' ' + L[i].en + ' · 남은 시간 약 ' + (sec > 3600 ? Math.floor(sec / 3600) + '시간 ' : '') + Math.round(sec % 3600 / 60) + '분 (끊겨도 다시 누르면 이어서 해요)');
          if (buf.length >= 10) await flush();
        }
        await flush();
        say((ST.stop ? '멈췄어요. ' : '') + done + '마리를 번역해서 드라이브 도감에 넣었어요. 인카운터 빌더에서 이름이나 CR로 찾을 수 있어요.');
      } else {
        for (var j2 = 0; j2 < L.length; j2++) { say((j2 + 1) + '/' + L.length + ' ' + L[j2].en + ' 옮기는 중…'); await trMon(L[j2], tr); }
        say('자료실에 저장하는 중…');
        var lib = await window.offLibLoad(true); if (!lib) throw new Error('자료실을 불러오지 못했어요');
        var out = {}; Object.keys(lib).forEach(function (k) { if (!/^__/.test(k)) out[k] = lib[k]; });
        var ids = {}; L.forEach(function (m) { ids[m.id] = 1; });
        out.mon = (out.mon || []).filter(function (m) { return !ids[m.id]; }).concat(L);
        var r = await fetchT(execUrl(), { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ __gmlib: 1, lib: out }) }, 90000);
        if (!r || r.status !== 'OK') throw new Error((r && r.status) || '저장 실패');
        await window.offLibLoad(true); L.forEach(function (m) { ST.pick[m.id] = false; });
        say(L.length + '마리를 자료실에 넣었어요. 인카운터 빌더에서 이름으로 찾을 수 있어요.');
      }
    } catch (e) { say('실패: ' + (e && e.message || e) + ' — 다시 누르면 남은 것부터 이어서 해요'); }
    try { lock && lock.release(); } catch (e) {}
    ST.busy = false; draw();
  }

  window.offImpOpen = function () { ST.msg = ST.msg || ''; draw(); bigIdx(false).then(function () { if (box && !ST.busy) draw(); }); };
  window.offImpLoad = function (A) { loadActors(actorsOf(A), ''); };
  window.offImpConv = conv; window.offImpParse = parseFile; window.offImpPre = pre; window.offImpPost = post;   // 시험용
})();
document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('[data-imp]'); if (b && window.offImpOpen) { e.preventDefault(); e.stopPropagation(); window.offImpOpen(); } }, true);
