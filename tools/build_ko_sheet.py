"""Roll20 시트 보기(시트 창 '상세')용 한국어 사전 → ko_sheet.js
- tools/ko_sheet_manual.json: 자원·공격·특성·행동 이름 (직접 옮김, 우선)
- offline/ko_ddb.js: 주문·특성·물건 이름과 설명
- shop_data/items.json + shop_data/ko/items.json: 상점 물건 이름
python3 -I tools/build_ko_sheet.py  (드래곤 하이스트 저널에는 만들어진 ko_sheet.js를 복사)
"""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda p: json.load(open(os.path.join(R, p), encoding='utf8'))
src = open(os.path.join(R, 'offline/ko_ddb.js'), encoding='utf8').read()
K = json.loads(src[src.index('=') + 1:].rstrip().rstrip(';'))
N, D = {}, {}
items = J('shop_data/items.json'); kit = J('shop_data/ko/items.json')
for x in items:
    n = kit.get(x['id'], {}).get('n')
    if n: N.setdefault(x['n'].strip().lower(), n)
for sec in ['it', 'ft', 'sp']:
    for en, v in K[sec].items():
        if v.get('n'): N[en.strip().lower()] = v['n']
        if sec in ('sp', 'ft') and v.get('d'): D[en.strip().lower()] = v['d']
for en, kn in J('tools/ko_sheet_manual.json').items(): N[en.strip().lower()] = kn
out = 'window.KO_SHEET=' + json.dumps({'n': N, 'd': D}, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(os.path.join(R, 'ko_sheet.js'), 'w', encoding='utf8').write('/* 자동 생성: tools/build_ko_sheet.py — 직접 고치지 말고 tools/ko_sheet_manual.json 을 고치세요 */\n' + out)
print('ko_sheet.js', len(out), '이름', len(N), '설명', len(D))
