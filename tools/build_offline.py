#!/usr/bin/env python3
"""오프라인(대면) 세션용 저널 만들기: index.html(판델버 온라인 저널) → offline.html

온라인 저널이 고쳐지면 이 스크립트를 다시 돌리면 같은 손질이 다시 들어가요.
  python3 tools/build_offline.py
- Roll20/확장 연동을 끄고, 저장소 접두어와 서버 주소를 오프라인용으로 바꾸고,
- offline/mobile.css · offline/mobile.js (폰 화면) 와 offline/offline.js (오프라인 기능)를 붙여요.
"""
import re, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
s = src
fails = []

def rep(old, new, count=1, opt=False):
    """old를 new로. count개가 아니면 실패로 기록 (opt=True면 없어도 넘어가요)"""
    global s
    n = s.count(old)
    if n == 0 and opt:
        return
    if n != count:
        fails.append('%d개 (기대 %d): %s' % (n, count, old[:90]))
        return
    s = s.replace(old, new)

def rep_re(pat, new, count=1, flags=re.M):
    global s
    s2, n = re.subn(pat, new, s, flags=flags)
    if n != count:
        fails.append('정규식 %d개 (기대 %d): %s' % (n, count, pat[:90]))
        return
    s = s2

def drop_line(marker, count=1):
    """marker가 들어 있는 줄을 통째로 빼요"""
    rep_re(r'^[^\n]*' + re.escape(marker) + r'[^\n]*\n', '', count)

# ---------- 1. 데이터 분리: 저장소 접두어 · 서버 주소 · 제목 ----------
rep("var P='pandelver:'", "var P='pdoff:'")
rep('localStorage.getItem("pandelver:"+k)', 'localStorage.getItem("pdoff:"+k)')
EXEC = open(os.path.join(ROOT, 'offline', 'exec_url.txt'), encoding='utf-8').read().strip() if os.path.exists(os.path.join(ROOT, 'offline', 'exec_url.txt')) else ''
if EXEC:
    rep_re(r"const EXEC_URL_DEFAULT = '[^']*';", "const EXEC_URL_DEFAULT = '%s';" % EXEC)
rep('<title>Adventure Journal - Quest Tracker</title>', '<title>Adventure Journal - 테이블</title>')

# ---------- 2. Roll20 · 확장 연동 끄기 ----------
drop_line('id="r20-btn" onclick="r20Open()"')
drop_line('setInterval(r20Pub, 10000);')
rep('    function r20Pub() {\n', '    function r20Pub() { return;\n')
drop_line("const b = document.getElementById('r20-btn');")
# Roll20/확장이 만든 링크(#r20date= #r20npc= #r20sheet= #r20inv= #r20bag= #r20shopres= #shopwatch= #shop=…&pc=)는 받지 않아요
for k in ['r20date=', 'r20shopres=', 'r20npc=', 'r20sheet=', 'r20inv=', 'r20bag=', 'shopwatch=', 'shop=([^&]*)&pc=']:
    rep("(function () { try { const m = String(location.hash || '').match(/^#" + k, "(function () { return; try { const m = String(location.hash || '').match(/^#" + k)
# 확장 메시지 받기 (가방 · 세션 로그 · 인물 공개)
rep("if (e.source !== window) return; const d = e.data; if (!d || d.src !== 'r20jh-ext') return;", "return; const d = e.data;")
rep("window.addEventListener('hashchange', r20RevealHash); setTimeout(r20RevealHash, 0);", '')
# Roll20 장면 (지도 핀)
rep("(function sceneBoot() {", "(function sceneBoot() { return;")
rep("window.r20SceneOf = id =>", "window.r20SceneOf_off = id =>")
# GM 보드의 Roll20 명령 → 오프라인에서는 안내만
rep("window.gbR20Cmd = function (cmd) {\n        if (!gmOk()) return null;", "window.gbR20Cmd = function (cmd) {\n        return { msg: '오프라인 저널에서는 Roll20 명령을 쓰지 않아요.' };")
# 확장에 Firebase 출입증 넘기기
rep("if (t && t.token) { try { window.postMessage({ src: 'r20jh-page', type: 'fbtoken', room: F.room, token: t.token }, location.origin); } catch (e) {} }", '')
# Roll20 상세 시트 (sheets.js)
rep('<script src="sheets.js"></script>', '')

# 온라인 저널 쪽 버그(정의 안 된 charOn) 임시 보호: 온라인에서 고쳐지면 이 줄은 그냥 넘어가요
rep("${charOn ? '' : own}", "${(typeof charOn !== 'undefined' && charOn) ? '' : own}", opt=True)

# ---------- 2b. 오프라인 기능이 쓰는 연결 ----------
# 실시간 판(전투 순서·GM 공개)은 채팅방의 고정 칸(chat/~off…)에 있어요. 채팅 목록에는 안 보이게.
rep("if (v.ev === 'bye' || v.ev === 'hi' || v.ev === 'sellcancel' || v.ev === 'gmcast' || v.ev === 'trade') return;", "if (v.ev === 'bye' || v.ev === 'hi' || v.ev === 'sellcancel' || v.ev === 'gmcast' || v.ev === 'trade' || /^off_/.test(v.ev)) return;")
# 세션 로그: 녹음 받아쓰기 텍스트(.txt .srt .vtt .md)
rep("if (!r) r = /\\.txt$/i.test(f.name) ? lgParseFvtt(tx) : lgParse(tx, seen, av);", "if (!r && window.offTranscript) r = await window.offTranscript(f.name, tx);\n        if (!r) r = /\\.txt$/i.test(f.name) ? lgParseFvtt(tx) : lgParse(tx, seen, av);")
rep('accept=".htm,.html,.txt" multiple', 'accept=".txt,.srt,.vtt,.md,.htm,.html" multiple')
rep("jAlert('대사를 찾지 못했어요. 롤20 채팅 아카이브(.htm) 또는 FVTT 채팅 내보내기(.txt) 파일이 맞는지 확인해주세요.')", "jAlert('대사를 찾지 못했어요. 녹음 받아쓰기 텍스트 파일(.txt · .srt · .vtt)이 맞는지 확인해 주세요.')")

# 온라인 팀의 옛 Roll20 로그(logs/*.json)는 오프라인 저널에 안 보이게
rep("const st = fetch('logs/index.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : []).catch(() => []);", "const st = Promise.resolve([]);")

# 상점: 판매도 바로 처리 (GM이 상점마다 '판매 승인제'를 켜면 예전처럼 GM 확인)
rep("      if (AUTH_S.gm && !plView()) {\n        if (!_ok) { jConfirm((x.name || '물건')", "      if ((AUTH_S.gm && !plView()) || !sh.sellAppr) {\n        if (!_ok) { jConfirm((x.name || '물건')")
rep("구매 승인제 ${sh.appr ? '켜짐' : '꺼짐'}</button>", "구매 승인제 ${sh.appr ? '켜짐' : '꺼짐'}</button><button class=\"bg-chip\" onclick=\"shopSellApprToggle('${sh.id}')\" title=\"켜면 PL의 판매가 GM 확인 뒤에 처리돼요\">판매 승인제 ${sh.sellAppr ? '켜짐' : '꺼짐'}</button>")

rep("저장된 로그가 없어요. 위의 깃펜 버튼으로 롤20 로그(.htm)를 올려보세요.", "저장된 기록이 없어요. 위의 깃펜 버튼 → [업로드]로 녹음 받아쓰기 텍스트 파일(.txt · .srt · .vtt)을 올려 보세요.")
rep("document.getElementById(\\'lg-file\\').click()\">업로드 (.htm / .txt)</button>", "document.getElementById(\\'lg-file\\').click()\">업로드 (녹음 받아쓰기 .txt · .srt)</button>")

# 폰에서는 보드·기록실 설정 서랍을 접은 채로 시작
rep("state.mbToolsOpen = true; state.boardToolsOpen = true; state.tlToolsOpen = true;", "{ const _m = window.matchMedia && matchMedia('(max-width: 760px)').matches; state.mbToolsOpen = !_m; state.boardToolsOpen = !_m; state.tlToolsOpen = !_m; }")

# ---------- 3. 상세 시트 · 지도 iframe: 오프라인에서 안 쓰는 Roll20 칸 가리기 ----------
rep(".then(t => { fr.srcdoc = t; })", ".then(t => { fr.srcdoc = (window.offSubdoc ? window.offSubdoc(key, t) : t); })")

# ---------- 3a. 도감: 카드 펼쳐 보기(부채꼴) 모드 빼기 ----------
rep("""<button class="${vm === 'fan' ? 'on' : ''}" title="카드 펼쳐 보기 (부채꼴)" onclick="npcVmSet('fan');npcTrayClose()"><img src="${IC_FAN}" alt=""></button>""", '')

# ---------- 3b. 화면 안내(튜토리얼): 오프라인 PL 화면에 맞춰 ----------
rep("el.closest('#tut-layer,#tut-panel,#tut-top,#demo-badge')", "el.closest('#tut-layer,#tut-panel,#tut-top,#demo-badge,#tutm,#tutm-ring,#brk-pill')")
rep("""    'npcs': ['도감', 'PC와 NPC 인물 카드를 모아 둔 곳이에요. 카드를 누르면 인물 정보와 캐릭터 시트가 열려요.'],""",
    """    'npcs': ['도감', '대면 세션용 저널이에요. 내 PC 카드를 누르면 내 캐릭터 시트가 열려요. 체력 · 주문 · 장비를 여기서 쓰고, 전투가 시작되면 위에 내 차례가 떠요.'],""")
rep("""      { sel: '.codex-card.pc-card', first: 1, name: 'PC 카드', desc: '누르면 캐릭터 시트가 열려요. 우클릭하면 카드 꾸미기 메뉴가 나와요.' },""",
    """      { sel: '.codex-card.pc-card', first: 1, name: 'PC 카드', desc: '누르면 캐릭터 시트가 열려요. 체력 · 주문 · 장비를 시트에서 바로 써요.' },
      { sel: '#ini-ban', name: '전투 순서', desc: '전투 중이면 지금 누구 차례인지 떠요. 내 차례가 되면 알려 줘요.' },
      { sel: '#brk-pill', name: '쉬는 시간', desc: 'GM이 쉬는 시간을 정하면 시계가 돌아가요. 시작할 때와 끝날 때 종이 울려요. 누르면 크게 보여요.' },""")
rep("""  var RULES = {
    'journal:shop'""", """  var RULES = {
    '#ch-ov': { title: '캐릭터 시트', intro: '내 캐릭터 시트예요. 세션 중에 체력 · 주문 · 장비를 여기서 바로 써요.', notes: [
      { sel: '#ch-ov .ch-pcs', name: '시트 고르기', desc: '파티 현황과 PC 시트를 오가요.' },
      { sel: '#ch-ov .hd img[data-shimg]', name: '시트 그림', desc: '우클릭(휴대폰은 길게 누르기)하면 플레이 시트 · 일반 시트를 바꾸고, 그림과 바탕색을 꾸며요.' },
      { sel: '#ch-ov .stats', name: '기본 수치', desc: '방어도 · 우선권 · 이동 속도 · 숙련 보너스예요.' },
      { sel: '#ch-ov #ch-n', name: '체력', desc: '숫자를 넣고 피해 · 회복 · 임시 체력을 눌러요.' },
      { sel: '#ch-ov .cond', name: '상태이상', desc: 'GM이 걸어 줘요. 집중은 직접 켜고 꺼요. 아이콘을 누르면 설명이 나와요.' },
      { sel: '#ch-ov [data-act=short]', name: '휴식', desc: '짧은 휴식 · 긴 휴식을 하면 주문 슬롯과 횟수 능력이 돌아와요.' },
      { sel: '#ch-ov .tabs', name: '탭', desc: '능력 · 주문 · 특성 · 장비 · 메모를 골라요. GM이 더 준 주문은 「추가 주문」 탭에 있어요.' },
      { sel: '#ch-ov [data-act=eq]', first: 1, name: '장착하기', desc: '무기나 갑옷을 장착하거나 벗어요.' },
      { sel: '#ch-ov [data-act=iuse]', first: 1, name: '사용', desc: '물약 같은 소모품을 하나 써요. +1은 다시 늘려요.' },
      { sel: '#ch-ov details', first: 1, inView: 1, name: '주문 · 능력', desc: '이름을 누르면 설명이 펼쳐져요.' }] },
    'journal:shop'""")

# ---------- 4. 잦은 타이머 · 감시 줄이기 ----------
# 화면이 꺼져 있거나 다른 앱을 볼 때는 반복 작업을 쉬고, 0.3~0.8초 간격 UI 점검은 1초로 늦춰요
TIMER_SHIM = """<script>/* 오프라인 저널: 폰 배터리·속도를 위해 반복 타이머를 다듬어요 */(function(){var si=window.setInterval;window.setInterval=function(f,ms){if(typeof f!=='function')return si.apply(window,arguments);var a=[].slice.call(arguments,2);ms=Math.max(Number(ms)||0,1000);return si(function(){if(document.hidden)return;try{f.apply(window,a);}catch(e){console.error(e);}},ms);};var MO=window.MutationObserver;if(MO){window.MutationObserver=function(cb){var q=null,last=null,self=this;var w=function(recs,obs){last=obs;if(q)return;q=requestAnimationFrame(function(){q=null;try{cb([],last);}catch(e){console.error(e);}});};return new MO(w);};window.MutationObserver.prototype=MO.prototype;}})();</script>"""
s = s.replace('<head>', '<head>\n' + TIMER_SHIM, 1)

# ---------- 5. 폰 화면 + 오프라인 기능 붙이기 ----------
HEAD_ADD = '''<meta name="theme-color" content="#2e1f0e">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="테이블 저널">
<link rel="manifest" href="offline/manifest.webmanifest">
<link rel="apple-touch-icon" href="offline/icon-192.png">
<link rel="stylesheet" href="offline/mobile.css?v=%(v)s">
<style id="off-prehide">body:not(.off-ready) .top-bar .tab-group>button:not(#tab-npcs),body:not(.off-ready) .top-bar .action-group>button,body:not(.off-ready) #mob-bar{visibility:hidden}</style>
<script>setTimeout(function(){try{document.body.classList.add('off-ready')}catch(e){}},8000)</script>
'''
TAIL_ADD = '''<script src="offline/mobile.js?v=%(v)s"></script>
<script src="offline/ko_ddb.js?v=%(v)s"></script>
<script src="offline/offline.js?v=%(v)s"></script>
<script src="offline/table.js?v=%(v)s"></script>
<script src="offline/enc.js?v=%(v)s"></script>
<script src="offline/enc_off.js?v=%(v)s"></script>
<script src="offline/imp.js?v=%(v)s"></script>
<script src="offline/desk.js?v=%(v)s"></script>
<script src="offline/brk.js?v=%(v)s"></script>
<script src="offline/bgm.js?v=%(v)s"></script>
<script src="offline/gmui.js?v=%(v)s"></script>
<script src="offline/tutm.js?v=%(v)s"></script>
'''
import hashlib
def h(p):
    try: return hashlib.sha1(open(os.path.join(ROOT, p), 'rb').read()).hexdigest()[:8]
    except Exception: return '0'
v = h('offline/mobile.css')[:4] + h('offline/mobile.js')[:4] + h('offline/offline.js')[:4] + h('offline/table.js')[:4] + h('offline/ko_ddb.js')[:4] + h('offline/enc.js')[:4] + h('offline/enc_off.js')[:4] + h('offline/srd_mon.js')[:4] + h('offline/imp.js')[:4] + h('offline/desk.js')[:4] + h('offline/brk.js')[:4] + h('offline/bgm.js')[:4] + h('offline/gmui.js')[:4] + h('offline/tutm.js')[:4]
# 온라인 index.html에 이미 들어간 폰 화면 태그는 빼고 새로 붙여요 (두 번 실행 방지)
import re as _re
s = _re.sub(r'<link rel="stylesheet" href="offline/mobile\.css\?v=[^"]*">\n?', '', s)
s = _re.sub(r'<script src="offline/mobile\.js\?v=[^"]*"></script>\n?', '', s)
s = s.replace('</head>', HEAD_ADD % {'v': v} + '</head>', 1)
# 마지막 </body> 앞
i = s.rfind('</body>')
if i < 0: fails.append('</body> 없음')
else: s = s[:i] + TAIL_ADD % {'v': v} + s[i:]

if fails:
    print('실패:'); [print(' -', f) for f in fails]; sys.exit(1)
open(os.path.join(ROOT, 'offline.html'), 'w', encoding='utf-8').write(s)
print('offline.html', len(s), 'bytes (원본', len(src), ')')
