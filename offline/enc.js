// 인카운터 빌더 (확장 GM 패널 '인카운터' 탭 · GM 보드 「인카운터」 창이 같이 써요)
// 난이도 계산: DragnaCarta의 Challenge Ratings 2.0 (challengerated.com과 같은 표·식)
//   적 파워 합 ÷ (파티 파워 × 보정 + 아군 파워) 를 제곱 × 100 = 예상 HP 손실 %
//   함께 2024 DMG XP 예산(낮음·보통·높음)도 참고로 보여 줘요.
// 몬스터 목록: Roll20 게임 캐릭터(시트의 CR) + SRD 5.1 몬스터 322종(CC-BY-4.0, 한글 이름은 이 도구용 번역).
(function (root) {
  'use strict';
  if (root.R20Enc) return;
  const CRS = ['0', '1/8', '1/4', '1/2'].concat(Array.from({ length: 30 }, (_, i) => String(i + 1)));
  const crNum = s => { s = String(s == null ? '' : s).trim(); const m = s.match(/^(\d+)\s*\/\s*(\d+)$/); if (m) return +m[1] / +m[2]; const n = parseFloat(s); return isFinite(n) ? n : null; };
  const crStr = n => { n = crNum(n); if (n == null) return '?'; if (n > 0 && n < 0.2) return '1/8'; if (n >= 0.2 && n < 0.4) return '1/4'; if (n >= 0.4 && n < 1) return '1/2'; return String(Math.max(0, Math.min(30, Math.round(n)))); };
  const CR_POW = { '0': 1, '1/8': 5, '1/4': 9, '1/2': 13, '1': 20, '2': 26, '3': 35, '4': 46, '5': 58, '6': 66, '7': 74, '8': 90, '9': 98, '10': 111, '11': 125, '12': 135, '13': 150, '14': 160, '15': 170, '16': 187, '17': 215, '18': 226, '19': 237, '20': 259, '21': 302, '22': 336, '23': 371, '24': 405, '25': 454, '26': 489, '27': 541, '28': 577, '29': 613, '30': 669 };
  const LV_POW = [0, 9, 13, 16, 20, 31, 35, 38, 44, 52, 56, 65, 71, 79, 82, 91, 95, 109, 128, 136, 150];
  // 집중 공격 보정 (가장 센 적 CR × 파티 레벨 1~20)
  const MULT_ROWS = {"0":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"1":[0.87,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"2":[0.87,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"3":[0.78,0.87,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"4":[0.49,0.78,0.87,0.87,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"5":[0.49,0.78,0.87,0.87,0.87,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"6":[0.49,0.78,0.78,0.87,0.87,0.87,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"7":[0.49,0.78,0.78,0.87,0.87,0.87,0.87,1,1,1,1,1,1,1,1,1,1,1,1,1],"8":[0.49,0.49,0.78,0.78,0.87,0.87,0.87,0.87,1,1,1,1,1,1,1,1,1,1,1,1],"9":[0.49,0.49,0.78,0.78,0.87,0.87,0.87,0.87,0.87,1,1,1,1,1,1,1,1,1,1,1],"10":[0.49,0.49,0.78,0.78,0.78,0.87,0.87,0.87,0.87,0.87,1,1,1,1,1,1,1,1,1,1],"11":[0.49,0.49,0.49,0.78,0.78,0.78,0.87,0.87,0.87,0.87,0.87,1,1,1,1,1,1,1,1,1],"12":[0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.87,0.87,0.87,0.87,0.87,1,1,1,1,1,1,1,1],"13":[0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.87,0.87,0.87,0.87,0.87,0.87,1,1,1,1,1,1,1],"14":[0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.87,0.87,0.87,0.87,0.87,0.87,1,1,1,1,1,1],"15":[0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.87,0.87,0.87,0.87,0.87,0.87,0.87,1,1,1,1,1],"16":[0.49,0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.78,0.87,0.87,0.87,0.87,0.87,0.87,0.87,1,1,1],"17":[0.49,0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.78,0.78,0.87,0.87,0.87,0.87,0.87,0.87,0.87,0.87,1],"18":[0.49,0.49,0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.78,0.87,0.87,0.87,0.87,0.87,0.87,0.87,0.87,0.87],"19":[0.49,0.49,0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.78,0.87,0.87,0.87,0.87,0.87,0.87,0.87,0.87,0.87],"20":[0.49,0.49,0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.78,0.78,0.87,0.87,0.87,0.87,0.87,0.87,0.87,0.87],"21":[0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.78,0.78,0.87,0.87,0.87,0.87,0.87,0.87],"22":[0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.78,0.78,0.78,0.87,0.87,0.87,0.87],"23":[0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.78,0.78,0.78,0.78,0.87,0.87],"24":[0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.78,0.78,0.78,0.78,0.78],"25":[0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.78,0.78,0.78,0.78,0.78],"26":[0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.78,0.78,0.78,0.78],"27":[0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.78,0.78],"28":[0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78,0.78],"29":[0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.78,0.78,0.78,0.78],"30":[0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.49,0.78,0.78],"1/8":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"1/4":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"1/2":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]};
  const CR_XP = { '0': 10, '1/8': 25, '1/4': 50, '1/2': 100, '1': 200, '2': 450, '3': 700, '4': 1100, '5': 1800, '6': 2300, '7': 2900, '8': 3900, '9': 5000, '10': 5900, '11': 7200, '12': 8400, '13': 10000, '14': 11500, '15': 13000, '16': 15000, '17': 18000, '18': 20000, '19': 22000, '20': 25000, '21': 33000, '22': 41000, '23': 50000, '24': 62000, '25': 75000, '26': 90000, '27': 105000, '28': 120000, '29': 135000, '30': 155000 };
  const XP24 = [null, [50, 75, 100], [100, 150, 200], [150, 225, 400], [250, 375, 500], [500, 750, 1100], [600, 1000, 1400], [750, 1300, 1700], [1000, 1700, 2100], [1300, 2000, 2600], [1600, 2300, 3100], [1900, 2900, 4100], [2200, 3700, 4700], [2600, 4200, 5400], [2900, 4900, 6200], [3300, 5400, 7800], [3800, 6100, 9800], [4500, 7200, 11700], [5000, 8700, 14200], [5500, 10700, 17200], [6400, 13200, 22000]];
  const LV = [
    { max: 20, ko: '가벼움', en: 'Mild', c: '#3f7f3a' },
    { max: 40, ko: '멍듦', en: 'Bruising', c: '#7c8f2c' },
    { max: 60, ko: '피투성이', en: 'Bloody', c: '#b8860b' },
    { max: 80, ko: '혹독함', en: 'Brutal', c: '#c8641e' },
    { max: 100, ko: '숨 막힘', en: 'Oppressive', c: '#b3361f' },
    { max: 130, ko: '압도적', en: 'Overwhelming', c: '#8e1b2b' },
    { max: 170, ko: '짓눌림', en: 'Crushing', c: '#6d1650' },
    { max: 250, ko: '궤멸', en: 'Devastating', c: '#45175e' },
    { max: Infinity, ko: '불가능', en: 'Impossible', c: '#1d1d1d' }
  ];
  const SRD_RAW = [["아볼레스","Aboleth","10","기괴체","대형",135,17],["수행사제","Acolyte","1/4","인간형","중형",9,10,"아콜라이트"],["성체 블랙 드래곤","Adult Black Dragon","14","용","거대형",195,19,"성룡 검은 용|검은 용 성체"],["성체 블루 드래곤","Adult Blue Dragon","16","용","거대형",225,19,"성룡 푸른 용|푸른 용 성체"],["성체 브라스 드래곤","Adult Brass Dragon","13","용","거대형",172,18,"성룡 황동 용|황동 용 성체"],["성체 브론즈 드래곤","Adult Bronze Dragon","15","용","거대형",212,19,"성룡 청동 용|청동 용 성체"],["성체 코퍼 드래곤","Adult Copper Dragon","14","용","거대형",184,18,"성룡 구리 용|구리 용 성체"],["성체 골드 드래곤","Adult Gold Dragon","17","용","거대형",256,19,"성룡 황금 용|황금 용 성체"],["성체 그린 드래곤","Adult Green Dragon","15","용","거대형",207,19,"성룡 녹색 용|녹색 용 성체"],["성체 레드 드래곤","Adult Red Dragon","17","용","거대형",256,19,"성룡 붉은 용|붉은 용 성체"],["성체 실버 드래곤","Adult Silver Dragon","16","용","거대형",243,19,"성룡 은빛 용|은빛 용 성체"],["성체 화이트 드래곤","Adult White Dragon","13","용","거대형",200,18,"성룡 흰 용|흰 용 성체"],["공기 정령","Air Elemental","5","원소","대형",90,15],["고대 블랙 드래곤","Ancient Black Dragon","21","용","초거대형",367,22,"고룡 검은 용|검은 용 고대"],["고대 블루 드래곤","Ancient Blue Dragon","23","용","초거대형",481,22,"고룡 푸른 용|푸른 용 고대"],["고대 브라스 드래곤","Ancient Brass Dragon","20","용","초거대형",297,20,"고룡 황동 용|황동 용 고대"],["고대 브론즈 드래곤","Ancient Bronze Dragon","22","용","초거대형",444,22,"고룡 청동 용|청동 용 고대"],["고대 코퍼 드래곤","Ancient Copper Dragon","21","용","초거대형",350,21,"고룡 구리 용|구리 용 고대"],["고대 골드 드래곤","Ancient Gold Dragon","24","용","초거대형",546,22,"고룡 황금 용|황금 용 고대"],["고대 그린 드래곤","Ancient Green Dragon","22","용","초거대형",385,21,"고룡 녹색 용|녹색 용 고대"],["고대 레드 드래곤","Ancient Red Dragon","24","용","초거대형",546,22,"고룡 붉은 용|붉은 용 고대"],["고대 실버 드래곤","Ancient Silver Dragon","23","용","초거대형",487,22,"고룡 은빛 용|은빛 용 고대"],["고대 화이트 드래곤","Ancient White Dragon","20","용","초거대형",333,20,"고룡 흰 용|흰 용 고대"],["안드로스핑크스","Androsphinx","17","괴물","대형",199,17],["움직이는 갑옷","Animated Armor","1","구조물","중형",33,18,"살아있는 갑옷"],["앙크헤그","Ankheg","2","괴물","대형",39,14],["유인원","Ape","1/2","야수","중형",19,12],["대마법사","Archmage","12","인간형","중형",99,12,"아크메이지"],["암살자","Assassin","8","인간형","중형",78,15,"어쌔신"],["깨어난 관목","Awakened Shrub","0","식물","소형",10,9],["깨어난 나무","Awakened Tree","2","식물","거대형",59,13],["도끼부리새","Axe Beak","1/4","야수","대형",19,11],["아저","Azer","2","원소","중형",39,15],["개코원숭이","Baboon","0","야수","소형",3,12],["오소리","Badger","0","야수","초소형",3,10],["발로르","Balor","19","악마","거대형",262,19],["산적","Bandit","1/8","인간형","중형",11,12,"도적"],["산적 두목","Bandit Captain","2","인간형","중형",65,15,"도적 두목"],["가시 데빌","Barbed Devil","5","악마","중형",110,15],["바실리스크","Basilisk","3","괴물","중형",52,12],["박쥐","Bat","0","야수","초소형",1,12],["수염 데빌","Bearded Devil","3","악마","중형",52,13],["베히르","Behir","11","괴물","거대형",168,17],["광전사","Berserker","2","인간형","중형",67,13,"버서커"],["흑곰","Black Bear","1/2","야수","중형",19,11],["블랙 드래곤 새끼","Black Dragon Wyrmling","2","용","중형",33,17,"검은 새끼 용|블랙 웜링"],["블랙 푸딩","Black Pudding","4","우즈","대형",85,7,"검은 푸딩"],["블링크 독","Blink Dog","1/4","요정","중형",22,13],["피매","Blood Hawk","1/8","야수","소형",7,12],["블루 드래곤 새끼","Blue Dragon Wyrmling","3","용","중형",52,17,"푸른 새끼 용|블루 웜링"],["멧돼지","Boar","1/4","야수","중형",11,11],["뼈 데빌","Bone Devil","9","악마","대형",142,19],["브라스 드래곤 새끼","Brass Dragon Wyrmling","1","용","중형",16,16,"황동 새끼 용|브라스 웜링"],["브론즈 드래곤 새끼","Bronze Dragon Wyrmling","2","용","중형",32,17,"청동 새끼 용|브론즈 웜링"],["불곰","Brown Bear","1","야수","대형",34,11],["버그베어","Bugbear","1","인간형","중형",27,16],["뷸레트","Bulette","5","괴물","대형",94,17],["낙타","Camel","1/8","야수","대형",15,9],["고양이","Cat","0","야수","초소형",2,12],["켄타우로스","Centaur","2","괴물","대형",45,12],["사슬 데빌","Chain Devil","8","악마","중형",85,16],["키메라","Chimera","6","괴물","대형",114,14],["추울","Chuul","4","기괴체","대형",93,16],["점토 골렘","Clay Golem","9","구조물","대형",133,14],["클로커","Cloaker","8","기괴체","대형",78,14],["구름 거인","Cloud Giant","9","거인","거대형",200,14],["코카트리스","Cockatrice","1/2","괴물","소형",27,11],["평민","Commoner","0","인간형","중형",4,10,"주민"],["조르는 뱀","Constrictor Snake","1/4","야수","대형",13,12],["코퍼 드래곤 새끼","Copper Dragon Wyrmling","1","용","중형",22,16,"구리 새끼 용|코퍼 웜링"],["쿠아틀","Couatl","4","천상체","중형",97,19],["게","Crab","0","야수","초소형",2,11],["악어","Crocodile","1/2","야수","대형",19,12],["광신도","Cult Fanatic","2","인간형","중형",22,13,"컬트 광신도"],["사교도","Cultist","1/8","인간형","중형",9,12,"컬티스트"],["다크맨틀","Darkmantle","1/2","괴물","소형",22,11],["죽음의 개","Death Dog","1","괴물","중형",39,12],["딥 노움 (스비르프네블린)","Deep Gnome (Svirfneblin)","1/2","인간형","소형",16,15,"스비르프네블린"],["사슴","Deer","0","야수","중형",4,13],["데바","Deva","10","천상체","중형",136,17],["다이어 울프","Dire Wolf","1","야수","대형",37,14,"큰늑대"],["지니","Djinni","11","원소","대형",161,17],["도플갱어","Doppelganger","3","괴물","중형",52,14],["짐말","Draft Horse","1/4","야수","대형",19,10],["드래곤 거북","Dragon Turtle","17","용","초거대형",341,20],["드레치","Dretch","1/4","악마","소형",18,11],["드라이더","Drider","6","괴물","대형",123,19],["드로우","Drow","1/4","인간형","중형",13,15,"다크엘프"],["드루이드","Druid","2","인간형","중형",27,11],["드라이어드","Dryad","1","요정","중형",22,11],["두에르가","Duergar","1","인간형","중형",26,16],["먼지 메피트","Dust Mephit","1/2","원소","소형",17,12],["독수리","Eagle","0","야수","소형",3,12],["대지 정령","Earth Elemental","5","원소","대형",126,17],["이프리트","Efreeti","11","원소","대형",200,17],["코끼리","Elephant","4","야수","거대형",76,12],["엘크","Elk","1/4","야수","대형",13,10],["에리니에스","Erinyes","12","악마","중형",153,18],["에터캡","Ettercap","2","괴물","중형",44,13],["에틴","Ettin","4","거인","대형",85,12],["불 정령","Fire Elemental","5","원소","대형",102,13],["불 거인","Fire Giant","9","거인","거대형",162,18],["살점 골렘","Flesh Golem","5","구조물","중형",93,9],["날뱀","Flying Snake","1/8","야수","초소형",5,14],["나는 검","Flying Sword","1/4","구조물","소형",17,17,"날아다니는 검"],["개구리","Frog","0","야수","초소형",1,11],["서리 거인","Frost Giant","8","거인","거대형",138,15],["가고일","Gargoyle","2","원소","중형",52,15],["젤라틴 큐브","Gelatinous Cube","2","우즈","대형",84,6,"젤리 큐브"],["가스트","Ghast","2","언데드","중형",36,13,"거스트"],["유령","Ghost","4","언데드","중형",45,11,"고스트"],["구울","Ghoul","1","언데드","중형",22,12],["거대 유인원","Giant Ape","7","야수","거대형",157,12],["거대 오소리","Giant Badger","1/4","야수","중형",13,10],["거대 박쥐","Giant Bat","1/4","야수","대형",22,13],["거대 멧돼지","Giant Boar","2","야수","대형",42,12],["거대 지네","Giant Centipede","1/4","야수","소형",4,13],["거대 조르는 뱀","Giant Constrictor Snake","2","야수","거대형",60,12],["거대 게","Giant Crab","1/8","야수","중형",13,15],["거대 악어","Giant Crocodile","5","야수","거대형",85,14],["거대 독수리","Giant Eagle","1","야수","대형",26,13],["거대 엘크","Giant Elk","2","야수","거대형",42,14],["거대 불딱정벌레","Giant Fire Beetle","0","야수","소형",4,13],["거대 개구리","Giant Frog","1/4","야수","중형",18,11],["거대 염소","Giant Goat","1/2","야수","대형",19,11],["거대 하이에나","Giant Hyena","1","야수","대형",45,12],["거대 도마뱀","Giant Lizard","1/4","야수","대형",19,12],["거대 문어","Giant Octopus","1","야수","대형",52,11],["거대 올빼미","Giant Owl","1/4","야수","대형",19,12],["거대 독사","Giant Poisonous Snake","1/4","야수","중형",11,14],["거대 쥐","Giant Rat","1/8","야수","소형",7,12],["거대 쥐 (병든)","Giant Rat (Diseased)","1/8","야수","소형",7,12],["거대 전갈","Giant Scorpion","3","야수","대형",52,15],["거대 해마","Giant Sea Horse","1/2","야수","대형",16,13],["거대 상어","Giant Shark","5","야수","거대형",126,13],["거대 거미","Giant Spider","1","야수","대형",26,14,"자이언트 스파이더"],["거대 두꺼비","Giant Toad","1","야수","대형",39,11],["거대 독수리(대머리)","Giant Vulture","1","야수","대형",22,10],["거대 말벌","Giant Wasp","1/2","야수","중형",13,12],["거대 족제비","Giant Weasel","1/8","야수","중형",9,13],["거대 늑대거미","Giant Wolf Spider","1/4","야수","중형",11,13],["기버링 마우서","Gibbering Mouther","2","기괴체","중형",67,9],["글라브레주","Glabrezu","9","악마","대형",157,17],["검투사","Gladiator","5","인간형","중형",112,16,"글래디에이터"],["놀","Gnoll","1/2","인간형","중형",22,15,"그놀"],["염소","Goat","0","야수","중형",4,10],["고블린","Goblin","1/4","인간형","소형",7,15],["골드 드래곤 새끼","Gold Dragon Wyrmling","3","용","중형",60,17,"황금 새끼 용|골드 웜링"],["고르곤","Gorgon","5","괴물","대형",114,19],["회색 우즈","Gray Ooze","1/2","우즈","중형",22,8,"그레이 우즈"],["그린 드래곤 새끼","Green Dragon Wyrmling","2","용","중형",38,17,"녹색 새끼 용|그린 웜링"],["녹색 마녀","Green Hag","3","요정","중형",82,17,"그린 해그"],["그릭","Grick","2","괴물","중형",27,14],["그리폰","Griffon","2","괴물","대형",59,12],["그림록","Grimlock","1/4","인간형","중형",11,11],["경비병","Guard","1/8","인간형","중형",11,16,"경비"],["수호자 나가","Guardian Naga","10","괴물","대형",127,18],["지노스핑크스","Gynosphinx","11","괴물","대형",136,17],["하프 레드 드래곤 노병","Half-Red Dragon Veteran","5","인간형","중형",65,18],["하피","Harpy","1","괴물","중형",38,11],["매","Hawk","0","야수","초소형",1,13],["헬 하운드","Hell Hound","3","악마","중형",45,15,"지옥견"],["헤즈루","Hezrou","8","악마","대형",136,16],["언덕 거인","Hill Giant","5","거인","거대형",105,13],["히포그리프","Hippogriff","1","괴물","대형",19,11],["홉고블린","Hobgoblin","1/2","인간형","중형",11,18],["호문쿨루스","Homunculus","0","구조물","초소형",5,13],["뿔 데빌","Horned Devil","11","악마","대형",178,18],["사냥꾼 상어","Hunter Shark","2","야수","대형",45,12],["히드라","Hydra","8","괴물","거대형",172,15],["하이에나","Hyena","0","야수","중형",5,11],["얼음 데빌","Ice Devil","14","악마","대형",180,18],["얼음 메피트","Ice Mephit","1/2","원소","소형",21,11],["임프","Imp","1","악마","초소형",10,13],["투명 추적자","Invisible Stalker","6","원소","중형",104,14],["강철 골렘","Iron Golem","16","구조물","대형",210,20],["자칼","Jackal","0","야수","소형",3,12],["범고래","Killer Whale","3","야수","거대형",90,12],["기사","Knight","3","인간형","중형",52,18,"나이트"],["코볼드","Kobold","1/8","인간형","소형",5,12,"코볼트"],["크라켄","Kraken","23","괴물","초거대형",472,18],["라미아","Lamia","4","괴물","대형",97,13],["레뮤어","Lemure","0","악마","중형",13,7],["리치","Lich","21","언데드","중형",135,17],["사자","Lion","1","야수","대형",26,12],["도마뱀","Lizard","0","야수","초소형",2,10],["리자드포크","Lizardfolk","1/2","인간형","중형",22,13,"도마뱀인간"],["마법사","Mage","6","인간형","중형",40,12,"메이지"],["용암 메피트","Magma Mephit","1/2","원소","소형",22,11],["마그민","Magmin","1/2","원소","소형",9,14],["매머드","Mammoth","6","야수","거대형",126,13],["맨티코어","Manticore","3","괴물","대형",68,14],["마릴리스","Marilith","16","악마","대형",189,18],["마스티프","Mastiff","1/8","야수","중형",5,12],["메두사","Medusa","6","괴물","중형",127,15],["머포크","Merfolk","1/8","인간형","중형",11,11,"인어"],["메로우","Merrow","2","괴물","대형",45,13],["미믹","Mimic","2","괴물","중형",58,12,"상자괴물"],["미노타우로스","Minotaur","3","괴물","대형",76,14],["미노타우로스 해골","Minotaur Skeleton","2","언데드","대형",67,12],["노새","Mule","1/8","야수","중형",11,10],["미라","Mummy","3","언데드","중형",58,11],["미라 군주","Mummy Lord","15","언데드","중형",97,17],["날페슈니","Nalfeshnee","13","악마","대형",184,18],["밤 마녀","Night Hag","5","악마","중형",112,17,"나이트 해그"],["나이트메어","Nightmare","3","악마","대형",68,13,"악몽마"],["귀족","Noble","1/8","인간형","중형",9,15,"노블"],["황토 젤리","Ochre Jelly","2","우즈","대형",45,8,"오커 젤리"],["문어","Octopus","0","야수","소형",3,12],["오거","Ogre","2","거인","대형",59,11,"오우거"],["오거 좀비","Ogre Zombie","2","언데드","대형",85,8],["오니","Oni","7","거인","대형",110,16],["오크","Orc","1/2","인간형","중형",15,13],["오티유그","Otyugh","5","기괴체","대형",114,14],["올빼미","Owl","0","야수","초소형",1,11],["아울베어","Owlbear","3","괴물","대형",59,13,"올빼미곰"],["표범","Panther","1/4","야수","중형",13,12],["페가수스","Pegasus","2","천상체","대형",59,12],["위상 거미","Phase Spider","3","괴물","대형",32,13],["핏 핀드","Pit Fiend","20","악마","대형",300,19],["플래니타","Planetar","16","천상체","대형",200,19],["플레시오사우루스","Plesiosaurus","2","야수","대형",68,13],["독사","Poisonous Snake","1/8","야수","초소형",2,13],["북극곰","Polar Bear","2","야수","대형",42,12],["조랑말","Pony","1/8","야수","중형",11,10],["사제","Priest","2","인간형","중형",27,13,"프리스트"],["슈도드래곤","Pseudodragon","1/4","용","초소형",7,13],["보라 벌레","Purple Worm","15","괴물","초거대형",247,18,"퍼플 웜"],["쿼짓","Quasit","1","악마","초소형",7,13],["식인 물고기","Quipper","0","야수","초소형",1,13],["락샤사","Rakshasa","13","악마","중형",110,16],["쥐","Rat","0","야수","초소형",1,10],["까마귀","Raven","0","야수","초소형",1,12],["레드 드래곤 새끼","Red Dragon Wyrmling","4","용","중형",75,17,"붉은 새끼 용|레드 웜링"],["암초 상어","Reef Shark","1/2","야수","중형",22,12],["레모라즈","Remorhaz","11","괴물","거대형",195,17],["코뿔소","Rhinoceros","2","야수","대형",45,11],["승용마","Riding Horse","1/4","야수","대형",13,10],["로크","Roc","11","괴물","초거대형",248,15],["로퍼","Roper","5","괴물","대형",93,20],["질식 양탄자","Rug of Smothering","2","구조물","대형",33,12,"숨막힘 양탄자"],["녹 괴물","Rust Monster","1/2","괴물","중형",27,14,"러스트 몬스터"],["검치호","Saber-Toothed Tiger","2","야수","대형",52,12],["사후아긴","Sahuagin","1/2","인간형","중형",22,12,"사우아긴"],["샐러맨더","Salamander","5","원소","대형",90,15],["사티로스","Satyr","1/2","요정","중형",31,14],["전갈","Scorpion","0","야수","초소형",1,11],["정찰병","Scout","1/2","인간형","중형",16,13,"스카우트"],["바다 마녀","Sea Hag","2","요정","중형",52,14,"씨 해그"],["해마","Sea Horse","0","야수","초소형",1,11],["그림자","Shadow","1/2","언데드","중형",16,12,"섀도우"],["슘블링 마운드","Shambling Mound","5","식물","대형",136,15,"섐블링 마운드"],["방패 수호자","Shield Guardian","7","구조물","대형",142,17],["비명버섯","Shrieker","0","식물","중형",13,5,"쉬리커"],["실버 드래곤 새끼","Silver Dragon Wyrmling","2","용","중형",45,17,"은빛 새끼 용|실버 웜링"],["해골","Skeleton","1/4","언데드","중형",13,13,"스켈레톤"],["솔라","Solar","21","천상체","대형",243,21],["스펙터","Specter","1","언데드","중형",22,12,"망령"],["거미","Spider","0","야수","초소형",1,12],["영혼 나가","Spirit Naga","8","괴물","대형",75,15],["스프라이트","Sprite","1/4","요정","초소형",2,15],["첩자","Spy","1","인간형","중형",27,12,"스파이"],["증기 메피트","Steam Mephit","1/4","원소","소형",21,10],["스터지","Stirge","1/8","야수","초소형",2,14,"스틸지"],["바위 거인","Stone Giant","7","거인","거대형",126,17],["석조 골렘","Stone Golem","10","구조물","대형",178,17],["폭풍 거인","Storm Giant","13","거인","거대형",230,16],["서큐버스/인큐버스","Succubus/Incubus","4","악마","중형",66,15],["박쥐 떼","Swarm of Bats","1/4","야수 떼","중형",22,12],["딱정벌레 떼","Swarm of Beetles","1/2","야수 떼","중형",22,12],["지네 떼","Swarm of Centipedes","1/2","야수 떼","중형",22,12],["벌레 떼","Swarm of Insects","1/2","야수 떼","중형",22,12],["독사 떼","Swarm of Poisonous Snakes","2","야수 떼","중형",36,14],["식인 물고기 떼","Swarm of Quippers","1","야수 떼","중형",28,13],["쥐 떼","Swarm of Rats","1/4","야수 떼","중형",24,10],["까마귀 떼","Swarm of Ravens","1/4","야수 떼","중형",24,12],["거미 떼","Swarm of Spiders","1/2","야수 떼","중형",22,12],["말벌 떼","Swarm of Wasps","1/2","야수 떼","중형",22,12],["타라스크","Tarrasque","30","괴물","초거대형",676,25],["깡패","Thug","1/2","인간형","중형",32,11,"불량배"],["호랑이","Tiger","1","야수","대형",37,12],["트렌트","Treant","9","식물","거대형",138,16,"엔트"],["부족 전사","Tribal Warrior","1/8","인간형","중형",11,12],["트리케라톱스","Triceratops","5","야수","거대형",95,13],["트롤","Troll","5","거인","대형",84,15],["티라노사우루스","Tyrannosaurus Rex","8","야수","거대형",136,13,"티렉스"],["유니콘","Unicorn","5","천상체","대형",67,12],["뱀파이어","Vampire","13","언데드","중형",144,16],["뱀파이어 스폰","Vampire Spawn","5","언데드","중형",82,15],["노병","Veteran","3","인간형","중형",58,17,"베테랑"],["보라 균류","Violet Fungus","1/4","식물","중형",18,5,"바이올렛 펑거스"],["브록","Vrock","6","악마","대형",104,15],["대머리독수리","Vulture","0","야수","중형",5,10],["군마","Warhorse","1/2","야수","대형",19,11],["군마 해골","Warhorse Skeleton","1/2","언데드","대형",22,13],["물 정령","Water Elemental","5","원소","대형",114,14],["족제비","Weasel","0","야수","초소형",1,13],["웨어베어","Werebear","5","인간형","중형",135,11,"곰인간"],["웨어보어","Wereboar","4","인간형","중형",78,11,"멧돼지인간"],["웨어랫","Wererat","2","인간형","중형",33,12,"쥐인간"],["웨어타이거","Weretiger","4","인간형","중형",120,12,"호랑이인간"],["웨어울프","Werewolf","3","인간형","중형",58,11,"늑대인간"],["화이트 드래곤 새끼","White Dragon Wyrmling","2","용","중형",32,16,"흰 새끼 용|화이트 웜링"],["와이트","Wight","3","언데드","중형",45,14,"바이트"],["윌 오 위스프","Will-o'-Wisp","2","언데드","초소형",22,19,"도깨비불"],["겨울 늑대","Winter Wolf","3","괴물","대형",75,13,"설원 늑대"],["늑대","Wolf","1/4","야수","중형",11,13],["워그","Worg","1/2","괴물","대형",26,13],["레이스","Wraith","5","언데드","중형",67,13,"원령"],["와이번","Wyvern","6","용","대형",110,13],["쏜","Xorn","5","원소","중형",73,19],["청년 블랙 드래곤","Young Black Dragon","7","용","대형",127,18,"어린 검은 용|검은 용 청년"],["청년 블루 드래곤","Young Blue Dragon","9","용","대형",152,18,"어린 푸른 용|푸른 용 청년"],["청년 브라스 드래곤","Young Brass Dragon","6","용","대형",110,17,"어린 황동 용|황동 용 청년"],["청년 브론즈 드래곤","Young Bronze Dragon","8","용","대형",142,18,"어린 청동 용|청동 용 청년"],["청년 코퍼 드래곤","Young Copper Dragon","7","용","대형",119,17,"어린 구리 용|구리 용 청년"],["청년 골드 드래곤","Young Gold Dragon","10","용","대형",178,18,"어린 황금 용|황금 용 청년"],["청년 그린 드래곤","Young Green Dragon","8","용","대형",136,18,"어린 녹색 용|녹색 용 청년"],["청년 레드 드래곤","Young Red Dragon","10","용","대형",178,18,"어린 붉은 용|붉은 용 청년"],["청년 실버 드래곤","Young Silver Dragon","9","용","대형",168,18,"어린 은빛 용|은빛 용 청년"],["청년 화이트 드래곤","Young White Dragon","6","용","대형",133,17,"어린 흰 용|흰 용 청년"],["좀비","Zombie","1/4","언데드","중형",22,8]];
  const SRD = SRD_RAW.map(r => ({ name: r[0], en: r[1], cr: r[2], type: r[3], size: r[4], hp: r[5], ac: r[6], alias: r[7] || '', src: 'srd' }));

  function levelOf(hp) { return LV.find(l => hp <= l.max) || LV[LV.length - 1]; }
  function mult(maxCr, lv) { const row = MULT_ROWS && MULT_ROWS[crStr(maxCr)]; const v = row && row[Math.max(1, Math.min(20, lv)) - 1]; return v == null ? 1 : v; }
  // party: [{lv}], enemies/allies: [{cr, n}]
  function calc(party, enemies, allies, decay) {
    const P = (party || []).filter(p => p && p.on !== false && p.lv >= 1);
    const E = (enemies || []).filter(e => e && e.n > 0 && crNum(e.cr) != null);
    const A = (allies || []).filter(e => e && e.n > 0 && crNum(e.cr) != null);
    const pw = e => CR_POW[crStr(e.cr)] * e.n;
    const enemyPow = E.reduce((s, e) => s + pw(e), 0), allyPow = A.reduce((s, e) => s + pw(e), 0);
    const partyPow = P.reduce((s, p) => s + LV_POW[Math.max(1, Math.min(20, p.lv))], 0);
    const avgLv = P.length ? Math.max(1, Math.min(20, Math.round(P.reduce((s, p) => s + p.lv, 0) / P.length))) : 1;
    const maxCr = E.reduce((m, e) => Math.max(m, crNum(e.cr)), 0);
    const m = decay ? mult(maxCr, avgLv) : 1;
    const den = partyPow * m + allyPow;
    const hp = den > 0 ? Math.pow(enemyPow / den, 2) * 100 : (enemyPow > 0 ? Infinity : 0);
    const xp = E.reduce((s, e) => s + CR_XP[crStr(e.cr)] * e.n, 0);
    const bud = [0, 0, 0]; P.forEach(p => { const r = XP24[Math.max(1, Math.min(20, p.lv))]; bud[0] += r[0]; bud[1] += r[1]; bud[2] += r[2]; });
    const b24 = !xp ? '' : xp < bud[0] ? '낮음 미만' : xp < bud[1] ? '낮음' : xp < bud[2] ? '보통' : xp <= bud[2] * 1.5 ? '높음' : '높음 넘음';
    return { hp, res: Math.round(0.67 * hp), lvl: levelOf(hp), enemyPow, partyPow, allyPow, mult: m, avgLv, n: P.length, xp, bud, b24 };
  }

  // ---- 검색 ----
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const norm = s => String(s || '').toLowerCase().replace(/[\s\-_'’.,()（）\[\]·:/]+/g, '');
  const cho = s => Array.from(String(s || '')).map(ch => { const c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : ch; }).join('').replace(/\s+/g, '');
  const isCho = s => /^[ㄱ-ㅎ]+$/.test(s);
  function hay(m) { if (!m.__h) { const t = [m.name, m.en, m.alias, m.type].join('|'); m.__h = norm(t); m.__c = cho([m.name].concat(String(m.alias || '').split('|')).join('|')); } return m; }
  function search(list, q, lim) {
    q = String(q || '').trim(); let lo = null, hi = null;
    const cm = q.match(/(?:^|\s)cr\s*([\d/.]+)(?:\s*[-~]\s*([\d/.]+))?(?=\s|$)/i);
    if (cm) { lo = crNum(cm[1]); hi = cm[2] != null ? crNum(cm[2]) : lo; q = q.replace(cm[0], ' ').trim(); }
    const words = q.split(/\s+/).filter(Boolean);
    const out = [];
    for (const m0 of list) { const m = hay(m0), c = crNum(m.cr);
      if (lo != null && (c == null || c < lo - 1e-9 || c > hi + 1e-9)) continue;
      let score = 0, ok = true;
      for (const w of words) { const nw = norm(w);
        if (isCho(w)) { const i = m.__c.indexOf(w); if (i < 0) { ok = false; break; } score += i === 0 ? 3 : 1; continue; }
        const i = m.__h.indexOf(nw); if (i < 0) { ok = false; break; }
        const ns = m.__n || (m.__n = [m.name, m.en].concat(String(m.alias || '').split('|')).map(norm).filter(Boolean));
        score += ns.indexOf(nw) >= 0 ? 10 : ns.some(x => x.indexOf(nw) === 0) ? 5 : 1; }
      if (!ok) continue; if (m.src === 'game') score += 2; out.push([score, m]); }
    out.sort((a, b) => b[0] - a[0] || (crNum(a[1].cr) || 0) - (crNum(b[1].cr) || 0) || String(a[1].name).localeCompare(String(b[1].name), 'ko'));
    return out.slice(0, lim || 40).map(x => x[1]);
  }
  // 게임 캐릭터 이름 → SRD (예: '고블린 2', 'Goblin', '고블린 (Goblin)')
  const IDX = {}; SRD.forEach(m => { [m.name, m.en].concat(String(m.alias).split('|')).forEach(k => { k = norm(k); if (k && !IDX[k]) IDX[k] = m; }); });
  function srdOf(name) { const s = String(name || ''); const tries = [s, s.replace(/\s*\d+$/, ''), s.replace(/\s*[(（].*?[)）]\s*/g, ''), (s.match(/[(（](.*?)[)）]/) || [])[1]];
    for (const t of tries) { const k = norm(t); if (k && IDX[k]) return IDX[k]; } return null; }

  // ---- 화면 ----
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CSS = `
.enc-root{font:12px/1.4 -apple-system,"Malgun Gothic","Apple SD Gothic Neo",sans-serif;color:#2b1d0e}
.enc-root *{box-sizing:border-box}
.enc-root button{font:inherit;border:1px solid #b99a5b;border-radius:4px;background:#f3e6c4;color:#2b1d0e;padding:2px 7px;cursor:pointer}
.enc-root button:hover{background:#fff3d6}
.enc-root button.on{background:#7a1f1f;color:#f8e9c4;border-color:#7a1f1f}
.enc-root button.pri{background:#3f5a2a;color:#f8e9c4;border-color:#3f5a2a}
.enc-root input,.enc-root select{font:inherit;border:1px solid #b99a5b;border-radius:3px;background:#fffaf0;color:#2b1d0e;padding:2px 4px}
.enc-sec{border:1px solid #c9b07a;border-radius:6px;background:rgba(255,255,255,.45);padding:6px 8px;margin:0 0 6px}
.enc-h{font-weight:700;display:flex;align-items:center;gap:6px;margin-bottom:4px}
.enc-h span.g{flex:1}
.enc-res{border-radius:6px;padding:8px 10px;margin:0 0 6px;color:#fff;position:sticky;top:0;z-index:2;box-shadow:0 2px 6px rgba(0,0,0,.25)}
.enc-res .big{font-size:20px;font-weight:800;line-height:1.1}
.enc-res .big small{font-size:11px;font-weight:400;opacity:.85;margin-left:6px}
.enc-res .meta{display:flex;gap:10px;flex-wrap:wrap;margin-top:3px;font-size:12px}
.enc-res .bar{height:6px;border-radius:3px;background:rgba(255,255,255,.25);margin-top:5px;overflow:hidden}
.enc-res .bar i{display:block;height:100%;background:#fff}
.enc-res .sub{font-size:11px;opacity:.9;margin-top:4px}
.enc-res .sub b{font-weight:700}
.enc-res select{background:rgba(255,255,255,.9);padding:0 2px}
.enc-pc{display:inline-flex;align-items:center;gap:2px;border:1px solid #c9b07a;border-radius:12px;padding:1px 2px 1px 7px;margin:2px 3px 2px 0;background:#fffaf0}
.enc-pc.off{opacity:.45;text-decoration:line-through}
.enc-pc select{border:0;background:transparent;padding:0}
.enc-pc .x{border:0;background:none;padding:0 4px;color:#8a6d3b}
.enc-tabs{display:flex;gap:3px;flex-wrap:wrap;margin-bottom:4px}
.enc-row{display:flex;align-items:center;gap:4px;padding:3px 0;border-bottom:1px dashed #d8c497}
.enc-row:last-child{border-bottom:0}
.enc-row .nm{flex:1;min-width:0}
.enc-row .nm b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.enc-row .nm small{color:#7a6a48}
.enc-row .n{width:26px;text-align:center;font-weight:700}
.enc-row .pm{padding:0 6px}
.enc-row.ally{background:rgba(63,90,42,.08)}
.enc-crs{width:52px}
.enc-tag{display:inline-block;font-size:10px;border-radius:3px;padding:0 4px;margin-left:4px;vertical-align:1px;color:#fff;background:#8a7a5a}
.enc-tag.game{background:#3f5a2a}.enc-tag.srd{background:#6b5a3a}.enc-tag.ally{background:#2f6a8a}
.enc-hits{max-height:260px;overflow:auto;margin-top:4px}
.enc-hit{display:flex;align-items:center;gap:4px;padding:3px 2px;border-bottom:1px dotted #d8c497}
.enc-hit .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.enc-hit .nm small{color:#7a6a48;margin-left:4px}
.enc-cr{display:inline-block;min-width:34px;text-align:center;font-weight:700;border-radius:3px;background:#ead9b2;padding:0 3px}
.enc-msg{font-size:11px;color:#7a6a48;min-height:14px;margin:2px 0}
.enc-foot{display:flex;gap:4px;flex-wrap:wrap}
.enc-hint{font-size:11px;color:#7a6a48}
.enc-up{font-size:10px;color:#9b4b1e;margin-left:4px;white-space:nowrap}
.enc-saved{margin-top:4px}
.enc-saved .enc-row b{cursor:pointer}
`;
  let cssDone = false;
  function addCss(doc) { if (cssDone && doc.getElementById('enc-css')) return; const s = doc.createElement('style'); s.id = 'enc-css'; s.textContent = CSS; doc.head.appendChild(s); cssDone = true; }
  const uid = () => Math.random().toString(36).slice(2, 9);
  const blank = () => ({ party: [], waves: [{ id: uid(), name: '1', foes: [], decay: false }], w: 0, saved: [], target: 'Bloody' });

  function mount(el, ad) {
    const GN = ad.srcName || '게임';   // 게임 캐릭터 이름표 (오프라인 저널은 '자료실')
    const doc = el.ownerDocument; addCss(doc);
    let st = blank(), mons = [], monsMsg = '', pollN = 0, pollT = null, q = '', saveT = null, watchTo = 0, seen = null;
    el.innerHTML = '<div class="enc-root"><div data-z="res"></div><div data-z="party" class="enc-sec"></div><div data-z="foes" class="enc-sec"></div>'
      + `<div class="enc-sec"><div class="enc-h">몬스터 찾기<span class="g"></span><button data-a="reload" title="${esc(GN)} 목록을 다시 읽어요">${esc(GN)} 목록 새로</button></div>`
      + '<input data-z="q" placeholder="이름·영어·초성 (예: 고블린, goblin, ㄱㅂㄹ, cr 2, cr 1-3 언데드)" style="width:100%">'
      + '<div data-z="mmsg" class="enc-msg"></div><div data-z="hits" class="enc-hits"></div></div>'
      + '<div data-z="foot" class="enc-sec"></div><div data-z="msg" class="enc-msg"></div></div>';
    const Z = k => el.querySelector('[data-z="' + k + '"]');
    const note = t => { Z('msg').textContent = t || ''; if (ad.note && t) ad.note(t); };
    const W = () => st.waves[Math.min(st.w, st.waves.length - 1)] || st.waves[0];
    const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { ad.set(JSON.parse(JSON.stringify(st))); } catch (e) {} }, 250); };
    const calcW = (w, foes) => calc(st.party, (foes || w.foes).filter(f => !f.ally), (foes || w.foes).filter(f => f.ally), w.decay);

    function renderRes() {
      const w = W(), r = calcW(w), L = r.lvl, hpTxt = isFinite(r.hp) ? Math.round(r.hp) + '%' : '—';
      const all = st.waves.length > 1 ? st.waves.map((x, i) => { const y = calcW(x); return (i + 1) + '웨이브 ' + y.lvl.ko + ' ' + (isFinite(y.hp) ? Math.round(y.hp) : '—') + '%'; }).join(' · ') : '';
      const tgt = LV.find(l => l.en === st.target) || LV[2];
      const foes = w.foes.filter(f => !f.ally && f.n > 0);
      let hint = '';
      if (foes.length && r.n) {
        const ti = LV.indexOf(tgt), mid = ((ti ? LV[ti - 1].max : 0) + Math.min(tgt.max, 400)) / 2;
        const parts = foes.map(f => { let best = null, near = null, nd = Infinity;
          for (let k = 0; k <= 30; k++) { const t = calcW(w, w.foes.map(x => x === f ? Object.assign({}, x, { n: k }) : x)); if (t.lvl === tgt) { best = k; break; }
            const d = Math.abs(t.hp - mid); if (d < nd) { nd = d; near = { k, l: t.lvl }; } }
          if (best != null) return best === f.n ? '<b>' + esc(f.name) + ' 그대로(' + f.n + ')</b>' : esc(f.name) + ' ' + best + '마리';
          return near ? esc(f.name) + ' ' + near.k + '마리면 ' + near.l.ko : null;
        }).filter(Boolean);
        hint = parts.join(' · ');
      }
      Z('res').innerHTML = `<div class="enc-res" style="background:${L.c}">
        <div class="big">${r.n ? (foes.length ? L.ko : '적을 넣어 주세요') : 'PC를 넣어 주세요'}${r.n && foes.length ? '<small>' + L.en + '</small>' : ''}</div>
        <div class="meta"><span>예상 HP 손실 <b>${hpTxt}</b></span><span>자원 소모 <b>${isFinite(r.hp) ? r.res + '%' : '—'}</b></span><span>XP ${r.xp.toLocaleString()}</span></div>
        <div class="bar"><i style="width:${Math.min(100, isFinite(r.hp) ? r.hp / 2.5 : 100)}%"></i></div>
        <div class="sub">2024 공식 예산: <b>${r.b24 || '—'}</b> (낮음 ${r.bud[0].toLocaleString()} · 보통 ${r.bud[1].toLocaleString()} · 높음 ${r.bud[2].toLocaleString()} XP)</div>
        ${all ? '<div class="sub">' + esc(all) + '</div>' : ''}
        <div class="sub">목표 <select data-a="target">${LV.map(l => `<option value="${l.en}"${l === tgt ? ' selected' : ''}>${l.ko}</option>`).join('')}</select> ${hint ? '→ ' + hint : ''}</div></div>`;
    }
    function renderParty() {
      const P = st.party;
      Z('party').innerHTML = `<div class="enc-h">파티 <small class="enc-hint">${P.filter(p => p.on !== false).length}명</small><span class="g"></span><button data-a="pload" title="${esc(ad.partyHint || 'PC 목록에서 다시 불러와요')}">PC 불러오기</button><button data-a="padd">＋</button></div>`
        + (P.length ? P.map((p, i) => `<span class="enc-pc${p.on === false ? ' off' : ''}"><span data-a="ptog" data-i="${i}" title="눌러서 이번 전투에서 빼기/넣기" style="cursor:pointer">${esc(p.name)}</span><select data-a="plv" data-i="${i}">${Array.from({ length: 20 }, (_, k) => `<option${k + 1 === p.lv ? ' selected' : ''}>${k + 1}</option>`).join('')}</select><button class="x" data-a="pdel" data-i="${i}" title="지우기">×</button></span>`).join('')
          : '<div class="enc-hint">「PC 불러오기」 또는 ＋로 넣어요.</div>');
    }
    function crSel(i, cr) { return `<select class="enc-crs" data-a="fcr" data-i="${i}" title="CR">${CRS.map(c => `<option${c === crStr(cr) ? ' selected' : ''}>${c}</option>`).join('')}</select>`; }
    function renderFoes() {
      const w = W(), base = calcW(w);
      const tabs = '<div class="enc-tabs">' + st.waves.map((x, i) => `<button data-a="wsel" data-i="${i}" class="${x === w ? 'on' : ''}">${i + 1}웨이브</button>`).join('')
        + '<button data-a="wadd" title="웨이브(단계) 추가">＋ 웨이브</button>' + (st.waves.length > 1 ? '<button data-a="wdel" title="이 웨이브 지우기">이 웨이브 지우기</button>' : '') + '</div>';
      const row = (f, i) => { let up = '';
        if (!f.ally && base.n) { const a = calcW(w, w.foes.map(x => x === f ? Object.assign({}, x, { n: x.n + 1 }) : x)).lvl; if (a !== base.lvl) up = '+1 → ' + a.ko; }
        return `<div class="enc-row${f.ally ? ' ally' : ''}"><div class="nm"><b title="${esc(f.name)}">${esc(f.name)}${f.ally ? '<span class="enc-tag ally">아군</span>' : ''}<span class="enc-tag ${f.src === 'game' ? 'game' : 'srd'}">${f.src === 'game' ? esc(GN) : f.src === 'srd' ? 'SRD' : '직접'}</span></b>${up ? '<span class="enc-up">' + esc(up) + '</span>' : ''}</div>`
          + crSel(i, f.cr) + `<button class="pm" data-a="fm" data-i="${i}">−</button><span class="n">${f.n}</span><button class="pm" data-a="fp" data-i="${i}">＋</button>`
          + (ad.send && !f.ally ? `<button data-a="fmap" data-i="${i}" title="Roll20 맵 GM 층에 ${f.n}마리 꺼내기 (!몬스터)">맵</button>` : '')
          + (ad.addFoes && !f.ally ? `<button data-a="fadd" data-i="${i}" title="전투 순서에 ${f.n}마리 넣기 (우선권 자동)">넣기</button>` : '') + `<button data-a="fdel" data-i="${i}" title="빼기">×</button></div>`; };
      Z('foes').innerHTML = `<div class="enc-h">적 · 아군<span class="g"></span><label class="enc-hint" title="여러 마리일 때 PC가 한 마리씩 잡아 줄어드는 효과까지 셈 (challengerated의 scaling)"><input type="checkbox" data-a="decay"${w.decay ? ' checked' : ''}> 집중 공격 보정</label></div>` + tabs
        + (w.foes.length ? w.foes.map(row).join('') : '<div class="enc-hint">아래에서 몬스터를 찾아 「적」이나 「아군」을 눌러요. 찾는 게 없으면 「CR만으로 넣기」.</div>')
        + `<div class="enc-foot" style="margin-top:5px"><select data-z="qcr">${CRS.map(c => `<option${c === '1' ? ' selected' : ''}>${c}</option>`).join('')}</select><button data-a="crAdd">CR만으로 넣기</button><span style="flex:1"></span>${ad.send ? '<button class="pri" data-a="mapAll" title="이 웨이브 적을 모두 Roll20 맵 GM 층에 꺼내요">모두 맵에 꺼내기</button>' : ''}${ad.addFoes ? '<button class="pri" data-a="addAll" title="이 웨이브 적을 모두 전투 순서에 넣어요 (우선권 자동 · 번호 자동)">모두 전투에 넣기</button>' : ''}</div>`;
    }
    function renderFoot() {
      Z('foot').innerHTML = `<div class="enc-foot"><button data-a="ssave">이 전투 저장</button><button data-a="clear">비우기</button><span style="flex:1"></span><span class="enc-hint">저장 ${st.saved.length}개</span></div>`
        + (st.saved.length ? '<div class="enc-saved">' + st.saved.map((s, i) => { const r = calc(st.party, s.waves[0].foes.filter(f => !f.ally), s.waves[0].foes.filter(f => f.ally), s.waves[0].decay);
          return `<div class="enc-row"><div class="nm"><b data-a="sload" data-i="${i}" title="불러오기">${esc(s.name)}</b><small>${esc(s.waves.map(w => w.foes.map(f => f.name + '×' + f.n).join(', ')).join(' / ')).slice(0, 90)} · 지금 파티로 ${r.lvl.ko}</small></div><button data-a="sload" data-i="${i}">열기</button><button data-a="sdel" data-i="${i}">×</button></div>`; }).join('') + '</div>' : '');
    }
    function renderHits() {
      const list = mons.concat(SRD.filter(m => !m.__dup));
      const L = search(list, q, q ? 40 : 25);
      Z('mmsg').textContent = monsMsg;
      Z('hits').innerHTML = (!q ? '<div class="enc-hint">' + (mons.length ? GN + ' ' + mons.length + '개 + ' : '') + 'SRD 몬스터 ' + SRD.length + '종. 이름을 쳐 보세요.</div>' : '')
        + (L.length ? L.map((m, i) => `<div class="enc-hit"><span class="enc-cr">${esc(crStr(m.cr))}</span><span class="nm" title="${esc([m.name, m.en, m.type, m.size, m.hp ? 'HP ' + m.hp : '', m.ac ? 'AC ' + m.ac : ''].filter(Boolean).join(' · '))}">${esc(m.name)}<small>${esc([m.en && m.en !== m.name ? m.en : '', m.type].filter(Boolean).join(' · '))}</small><span class="enc-tag ${m.src === 'game' ? 'game' : 'srd'}">${m.src === 'game' ? esc(GN) : 'SRD'}</span></span><button data-a="hadd" data-i="${i}">적</button><button data-a="hally" data-i="${i}" title="PC 편 아군으로">아군</button></div>`).join('')
          : (q ? '<div class="enc-hint">찾는 게 없어요. CR을 알면 위의 「CR만으로 넣기」로 넣고 이름을 바꿔요.</div>' : ''))
        + (q && ad.compSearch ? `<div class="enc-foot" style="margin-top:5px"><button data-a="comp" title="Roll20 개요서 창을 이 검색어로 열어요. 몬스터를 맵에 끌어놓으면 캐릭터가 생기고, 여기 CR과 함께 떠요">개요서에서 「${esc(q.replace(/(^|\s)cr\s*[\d/.]+(\s*[-~]\s*[\d/.]+)?/i, ' ').trim() || q)}」 찾기</button>${watchTo > Date.now() ? '<span class="enc-hint">끌어놓은 몬스터를 기다리는 중…</span>' : ''}</div>` : '');
      Z('hits').__L = L;
    }
    function render() { renderRes(); renderParty(); renderFoes(); renderFoot(); }
    function changed() { save(); render(); }

    function setMons(r) {
      const list = (r && r.mons) || [];
      SRD.forEach(m => { delete m.__dup; });
      mons = list.filter(m => m && m.name).map(m => { const s = srdOf(m.name) || (m.en ? srdOf(m.en) : null); let cr = m.cr != null && m.cr !== '' ? crStr(m.cr) : null;
        if (s) s.__dup = true; return { name: m.name, en: m.en || (s ? s.en : ''), cr: cr != null ? cr : (s ? s.cr : null), crGuess: cr == null && !!s, type: m.type || (s ? s.type : ''), hp: m.hp || (s && s.hp), ac: m.ac || (s && s.ac), alias: s ? [s.name, s.alias].join('|') : '', src: 'game', id: m.id }; });
      const noCr = mons.filter(m => m.cr == null).length;
      monsMsg = r && r.err ? r.err : (mons.length ? GN + ' ' + mons.length + '개' + (r && r.pending ? ' · CR 읽는 중 ' + r.pending + '개 남음' : '') + (noCr ? ' · CR 모름 ' + noCr + '개(넣으면 직접 고르기)' : '') + (r && r.cached ? ' · 저장해 둔 목록' : '') : '');
      if (r && r.pcs && r.pcs.length && !st.party.length) { st.party = r.pcs.map(p => ({ name: p.name, lv: Math.max(1, Math.min(20, +p.lv || 1)), on: true })); changed(); }
      renderHits();
      const ids = new Set(mons.map(m => m.id || m.name));
      if (seen) { const nw = mons.filter(m => !seen.has(m.id || m.name)); if (nw.length) note('새로 생긴 캐릭터: ' + nw.map(m => m.name + (m.cr != null ? ' (CR ' + crStr(m.cr) + ')' : ' (CR 읽는 중)')).join(', ') + '. 검색에서 「적」으로 넣어요.'); }
      seen = ids;
      clearTimeout(pollT); if (r && r.pending && pollN++ < 30) pollT = setTimeout(loadMons, 2500); else if (watchTo > Date.now()) pollT = setTimeout(loadMons, 4000);
    }
    function loadMons() { if (!ad.loadMons) return renderHits(); Promise.resolve(ad.loadMons()).then(setMons, e => { monsMsg = String(e && e.message || e); renderHits(); }); }
    async function loadParty(force) {
      if (!ad.loadParty) return; let L = []; try { L = await ad.loadParty(); } catch (e) {}
      if (!L || !L.length) return note('불러올 PC가 없어요. ＋로 직접 넣어 주세요.');
      st.party = L.map(p => ({ name: p.name, lv: Math.max(1, Math.min(20, +p.lv || 1)), on: true })); changed(); if (force) note('PC ' + L.length + '명을 불러왔어요. 레벨이 다르면 바로 고쳐 주세요.');
    }
    function addFoe(m, ally) { const w = W(); const f = w.foes.find(x => x.name === m.name && !!x.ally === !!ally);
      if (f) f.n = Math.min(30, f.n + 1); else w.foes.push({ name: m.name, cr: m.cr != null ? crStr(m.cr) : '1', n: 1, src: m.src || 'manual', ally: !!ally, id: m.id, hp: m.hp, ac: m.ac });
      if (m.cr == null) note(m.name + ': 시트에서 CR을 못 읽었어요. CR을 골라 주세요.'); else if (m.crGuess) note(m.name + ': 시트에 CR이 없어 SRD ' + m.en + ' 값(CR ' + m.cr + ')을 썼어요.');
      changed(); }
    const cmdOf = f => '!몬스터 ' + Math.max(1, Math.min(30, f.n)) + ' ' + String(f.name).replace(/[|\n]/g, ' ').trim().slice(0, 70);
    function sendFoe(f) { if (f.src !== 'game' && !mons.some(m => m.name === f.name)) note(f.name + ': 게임에 같은 이름 캐릭터가 없으면 Mod가 못 찾았다고 알려 줘요.'); ad.send(cmdOf(f)); }

    el.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b || !el.contains(b)) return; const a = b.dataset.a, i = +b.dataset.i, w = W();
      if (b.tagName === 'SELECT' || (b.tagName === 'INPUT' && b.type !== 'button')) return;
      if (a === 'comp') { const t = q.replace(/(^|\s)cr\s*[\d/.]+(\s*[-~]\s*[\d/.]+)?/i, ' ').trim() || q;
        Promise.resolve(ad.compSearch(t)).then(r => { if (r && r.ok === false) return note(r.error || '개요서를 못 열었어요'); watchTo = Date.now() + 180000; pollN = 0; renderHits(); note('Roll20 개요서를 열었어요. 몬스터를 맵에 끌어놓으면 3분 동안 여기서 자동으로 찾아 보여 줘요.'); clearTimeout(pollT); pollT = setTimeout(loadMons, 3000); }); return; }
      if (a === 'reload') { pollN = 0; monsMsg = '읽는 중…'; renderHits(); return loadMons(); }
      if (a === 'pload') return loadParty(true);
      if (a === 'padd') { st.party.push({ name: 'PC ' + (st.party.length + 1), lv: (st.party[0] && st.party[0].lv) || 1, on: true }); return changed(); }
      if (a === 'ptog') { const p = st.party[i]; if (p) p.on = p.on === false; return changed(); }
      if (a === 'pdel') { st.party.splice(i, 1); return changed(); }
      if (a === 'wsel') { st.w = i; return changed(); }
      if (a === 'wadd') { st.waves.push({ id: uid(), name: String(st.waves.length + 1), foes: [], decay: w.decay }); st.w = st.waves.length - 1; return changed(); }
      if (a === 'wdel') { st.waves.splice(st.w, 1); st.w = Math.max(0, st.w - 1); return changed(); }
      if (a === 'fp') { const f = w.foes[i]; if (f) f.n = Math.min(30, f.n + 1); return changed(); }
      if (a === 'fm') { const f = w.foes[i]; if (f) { f.n--; if (f.n <= 0) w.foes.splice(i, 1); } return changed(); }
      if (a === 'fdel') { w.foes.splice(i, 1); return changed(); }
      if (a === 'fmap') { const f = w.foes[i]; if (f) sendFoe(f); return; }
      if (a === 'fadd') { const f = w.foes[i]; if (f) Promise.resolve(ad.addFoes([f])).then(t => t && note(t)); return; }
      if (a === 'addAll') { const L = w.foes.filter(f => !f.ally && f.n > 0); if (!L.length) return note('넣을 적이 없어요.'); Promise.resolve(ad.addFoes(L)).then(t => t && note(t)); return; }
      if (a === 'mapAll') { const L = w.foes.filter(f => !f.ally && f.n > 0); if (!L.length) return note('꺼낼 적이 없어요.'); L.forEach((f, k) => setTimeout(() => sendFoe(f), k * 1200)); return note('Roll20에 ' + L.length + '가지를 차례로 보내요. GM 층에 놓이고, 채팅의 [토큰 층으로]를 누르면 PL에게 보여요.'); }
      if (a === 'crAdd') { const cr = Z('qcr').value; addFoe({ name: 'CR ' + cr + ' 몬스터', cr, src: 'manual' }); return; }
      if (a === 'hadd' || a === 'hally') { const m = (Z('hits').__L || [])[i]; if (m) addFoe(m, a === 'hally'); return; }
      if (a === 'ssave') { if (!W().foes.length) return note('저장할 적이 없어요.'); const nm = (st.waves[0].foes.filter(f => !f.ally).map(f => f.name + (f.n > 1 ? '×' + f.n : '')).join(', ') || '전투').slice(0, 40);
        st.saved.unshift({ name: nm, waves: JSON.parse(JSON.stringify(st.waves)), at: Date.now() }); st.saved = st.saved.slice(0, 30); note('저장했어요: ' + nm); return changed(); }
      if (a === 'sload') { const s = st.saved[i]; if (!s) return; st.waves = JSON.parse(JSON.stringify(s.waves)); st.w = 0; note('불러왔어요: ' + s.name); return changed(); }
      if (a === 'sdel') { st.saved.splice(i, 1); return changed(); }
      if (a === 'clear') { st.waves = [{ id: uid(), name: '1', foes: [], decay: w.decay }]; st.w = 0; return changed(); }
    });
    el.addEventListener('change', e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, i = +b.dataset.i, w = W();
      if (a === 'plv') { const p = st.party[i]; if (p) p.lv = +b.value; return changed(); }
      if (a === 'fcr') { const f = w.foes[i]; if (f) f.cr = b.value; return changed(); }
      if (a === 'decay') { w.decay = b.checked; return changed(); }
      if (a === 'target') { st.target = b.value; return changed(); }
    });
    el.addEventListener('dblclick', e => {   // 이름 고치기 (PC · 적)
      const pc = e.target.closest('[data-a="ptog"]'), fn = e.target.closest('.enc-row .nm b');
      if (pc) { const p = st.party[+pc.dataset.i]; const v = doc.defaultView.prompt('PC 이름', p.name); if (v && v.trim()) { p.name = v.trim(); changed(); } }
      else if (fn && Z('foes').contains(fn)) { const rows = [...Z('foes').querySelectorAll('.enc-row')], i = rows.indexOf(fn.closest('.enc-row')), f = W().foes[i]; if (!f) return; const v = doc.defaultView.prompt('이름 (Roll20 캐릭터 이름과 같아야 맵에 꺼낼 수 있어요)', f.name); if (v && v.trim()) { f.name = v.trim(); f.src = mons.some(m => m.name === f.name) ? 'game' : f.src; changed(); } }
    });
    let qt = null; Z('q').addEventListener('input', e => { q = e.target.value; clearTimeout(qt); qt = setTimeout(renderHits, 120); });
    Z('q').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { const m = (Z('hits').__L || [])[0]; if (m) { addFoe(m, false); e.target.select(); } } });

    Promise.resolve(ad.get ? ad.get() : null).then(s => {
      if (s && Array.isArray(s.waves) && s.waves.length) st = Object.assign(blank(), s);
      render(); renderHits(); if (!st.party.length) loadParty(false);
      Promise.resolve(ad.loadMons ? ad.loadMons() : null).then(r => { setMons(r); }, () => {}).then(() => ready && ready());
    });
    function load(list) {   // [{name, n, cr?}] → 지금 웨이브를 이걸로 (GM 보드 몬스터 칸 → 난이도 보기)
      const w = W(), miss = [];
      w.foes = (list || []).filter(x => x && x.name).map(x => { const g = mons.find(m => m.name === x.name) || null, s = g ? null : srdOf(x.name);
        let cr = x.cr != null ? crStr(x.cr) : g && g.cr != null ? crStr(g.cr) : s ? s.cr : null; if (cr == null) { miss.push(x.name); cr = '1'; }
        return { name: x.name, cr, n: Math.max(1, Math.min(30, +x.n || 1)), src: g ? 'game' : s ? 'srd' : 'manual', ally: false }; });
      changed(); note(miss.length ? 'CR을 모르는 몬스터는 1로 넣었어요. 고쳐 주세요: ' + miss.join(', ') : '몬스터 ' + w.foes.length + '종을 넣었어요.');
    }
    let ready = null; const readyP = new Promise(r => { ready = r; });
    return { refresh: () => { pollN = 0; loadMons(); }, state: () => st, load: list => readyP.then(() => load(list)) };
  }

  root.R20Enc = { CRS, crNum, crStr, calc, search, srdOf, SRD, LV, mount, CR_XP };
})(typeof window !== 'undefined' ? window : globalThis);
