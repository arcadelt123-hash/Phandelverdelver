"""오프라인 저널 시트 번역 사전 만들기 → offline/ko_ddb.js
- tools/ko_manual.json: 직접 옮긴 이름·설명 (우선)
- tools/ko_mined_*.json: 판델버·드래곤 하이스트 온라인 저널 Roll20 시트에 있던 한국어 설명 (data/sheets.json 에서 뽑음)
- shop_data/items.json + shop_data/ko/items.json: 상점 물건 한국어 이름·설명·그림
- spell_icons.html: 주문 그림
"""
import json, os, re, html
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda p: json.load(open(os.path.join(R, p), encoding='utf8'))
M = J('tools/ko_manual.json')
mined = {}
for f in ['tools/ko_mined_dh.json', 'tools/ko_mined_phan.json']:
    mined.update(J(f))
norm = lambda s: re.sub(r'[^a-z0-9가-힣]+', ' ', re.sub(r'\([^)]*\)', '', str(s).lower())).strip()
# 주문 그림
ico = {}
t = open(os.path.join(R, 'spell_icons.html'), encoding='utf8').read()
for img, span in re.findall(r'<div class="pr"><img src="([^"]+)"[^>]*><div><b>[^<]*</b><span>([^<]*)</span>', t):
    for k in html.unescape(span).split('·'):
        k = norm(k.replace('.', ' '))
        if k and k not in ico: ico[k] = img
# 상점 물건
items = J('shop_data/items.json'); kit = J('shop_data/ko/items.json')
shop = {}
for x in items:
    k = norm(x['n'])
    if k in shop: continue
    ko = kit.get(x['id'], {})
    shop[k] = {'n': ko.get('n', ''), 'd': ko.get('d', ''), 'img': x.get('img', '')}
def shopFind(n):
    c = [n, ' '.join(reversed([p.strip() for p in n.split(',')]))]
    for a in c:
        a = norm(a)
        if a in shop: return shop[a]
    return None
out = {'sp': {}, 'ft': {}, 'it': {}, 'use': M['use'], 'misc': M['misc']}
for en, kn in M['spn'].items():
    e = {'n': kn}
    d = (M['sp'].get(en) or {}).get('d') or (mined.get(en) or {}).get('d') or (mined.get(en + ' (BA)') or {}).get('d')
    if d: e['d'] = d
    im = ico.get(norm(en)) or ico.get(norm(kn))
    if im: e['img'] = im
    out['sp'][en] = e
for en, v in M['ft'].items():
    e = dict(v)
    if 'd' not in e and en in mined: e['d'] = mined[en]['d']
    out['ft'][en] = e
alias = {'Leather': 'Leather Armor', 'Rope': 'Rope, Hempen (50 feet)', 'Robe': 'Robes'}
names = set(M['it'].keys()) | set(json.load(open(os.path.join(R, 'tools/ko_items_need.json'), encoding='utf8')))
for en in sorted(names):
    s = shopFind(en) or shopFind(alias.get(en, en)) or {}
    e = {k: v for k, v in s.items() if v}
    e.update(M['it'].get(en, {}))
    if e: out['it'][en] = e
js = '/* 자동 생성: tools/build_ko.py — 직접 고치지 말고 tools/ko_manual.json 을 고치세요 */\nwindow.OFF_KO=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(os.path.join(R, 'offline/ko_ddb.js'), 'w', encoding='utf8').write(js)
print('ko_ddb.js', len(js), {k: len(v) for k, v in out.items() if isinstance(v, dict)})
