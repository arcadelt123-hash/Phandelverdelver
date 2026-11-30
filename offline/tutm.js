/* ===== 오프라인 저널: 화면 안내(튜토리얼)를 휴대폰에서 보기 쉽게 =====
   휴대폰(좁은 화면)에서는 설명 말풍선을 한꺼번에 띄우지 않고, 아래쪽 카드에서 하나씩 넘겨 봐요.
   - 지금 설명하는 곳만 노란 테두리로 표시하고, 화면 밖이면 그쪽으로 스크롤해요
   - 아래 메뉴(퀘스트 · 도감 · 전투 …) 설명도 같이 넣어요
   원래 안내(#tut-panel · #tut-layer)는 그대로 두고 보이는 모양만 바꿔요. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function phone() { return innerWidth < 700; }
  function E(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var css = document.createElement('style'); document.head.appendChild(css);
  css.textContent = [
    '@media (max-width:699px){',
    ' #tut-panel,#tut-top{display:none!important}',
    ' #tut-layer .bb,#tut-layer .mk{display:none!important}',
    ' #tut-layer .tb{opacity:.55;transform:scale(.8)}',
    ' #tut-layer .tb.m-cur{opacity:1;transform:scale(1.15);background:#e0a526;color:#2b1d0e}',
    ' #tut-layer .hl{box-shadow:0 0 0 9999px rgba(0,0,0,.35)!important}',
    '}',
    '#tutm{position:fixed;left:8px;right:8px;bottom:calc(70px + env(safe-area-inset-bottom,0px));z-index:2147482100;background:#fffdf6;color:#3b2a14;border:2px solid #b8893a;border-radius:14px;box-shadow:0 8px 28px rgba(0,0,0,.45);font:14px/1.5 "Noto Sans KR",sans-serif;display:flex;flex-direction:column;max-height:46vh}',
    '#tutm .h{display:flex;align-items:center;gap:6px;padding:7px 10px;background:#7a1f1f;color:#f8e9c4;border-radius:11px 11px 0 0;font-size:12.5px}',
    '#tutm .h b{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#tutm .h button{border:0;background:transparent;color:#f8e9c4;font:700 18px sans-serif;padding:0 4px;cursor:pointer}',
    '#tutm .c{padding:10px 14px;overflow:auto}',
    '#tutm .c .n{display:inline-flex;min-width:22px;height:22px;border-radius:11px;background:#e0a526;color:#2b1d0e;font:700 12px/22px sans-serif;justify-content:center;margin-right:6px}',
    '#tutm .c .tp{display:inline-block;font-size:11px;color:#2563a8;border:1px solid #9cc0ea;border-radius:8px;padding:0 6px;margin-left:6px;vertical-align:middle}',
    '#tutm .c b{font-size:16px}',
    '#tutm .c p{margin:6px 0 0;font-size:14.5px}',
    '#tutm .in{padding:8px 14px 0;font-size:12.5px;color:#7a6440}',
    '#tutm .f{display:flex;gap:6px;padding:8px 10px 10px;align-items:center}',
    '#tutm .f button{border:1px solid #c9b48a;background:#fff8e6;color:#3b2a14;border-radius:10px;font:700 15px sans-serif;padding:9px 0;cursor:pointer;flex:1}',
    '#tutm .f button.go{background:#7a1f1f;color:#f8e9c4;border-color:#7a1f1f}',
    '#tutm .f button:disabled{opacity:.35}',
    '#tutm .dots{display:flex;gap:4px;justify-content:center;padding:0 10px 2px;flex-wrap:wrap}',
    '#tutm .dots i{width:6px;height:6px;border-radius:3px;background:#e0d4b4}',
    '#tutm .dots i.on{background:#7a1f1f;width:14px}',
    '#tutm .nv{text-align:center;padding:0 0 8px}',
    '#tutm .nv button{border:0;background:none;color:#8a7a5c;font:12px sans-serif;text-decoration:underline;cursor:pointer}',
    '#tutm-ring{position:fixed;z-index:2147482050;border:3px solid #f1c40f;border-radius:10px;pointer-events:none;box-shadow:0 0 0 9999px rgba(0,0,0,.35)}'
  ].join('\n');

  var MOB = { '퀘스트': '진행 중인 퀘스트를 봐요.', '도감': '등장인물 카드를 모아 봐요. 내 PC 카드를 누르면 캐릭터 시트가 열려요.', '전투': '전투 순서를 봐요. 내 차례가 되면 위에 띠로 알려 줘요.', '기록실': '일지 · 창고 · 단서를 봐요.', '상점': '상인에게 물건을 사고팔아요.', '더보기': '나머지 메뉴(지도, 보드, 설정 등)가 여기 있어요.', '퀘스트 보드': '퀘스트와 메모를 붙여 둔 보드예요.' };
  var items = [], idx = 0, sig = '', title = '', intro = '', ring = null;
  function collect() {
    var p = $('tut-panel'); if (!p) return null;
    var L = [];
    [].forEach.call(p.querySelectorAll('ol li[data-i]'), function (li) { var b = li.querySelector('b'), sp = li.querySelector('span:last-child'); var nm = b ? b.textContent : ''; var d = sp ? sp.textContent.replace(nm, '').trim() : ''; L.push({ i: li.dataset.i, li: li, n: nm, d: d }); });
    // 아래 메뉴 (휴대폰 메뉴줄)
    var bar = $('mob-bar'), base = !!$('tut-top');
    if (bar && base) [].forEach.call(bar.querySelectorAll('button'), function (b) { var t = (b.querySelector('.mb-t') || b).textContent.trim().replace(/\d+$/, ''); if (!t) return; L.push({ el: b, n: t, d: MOB[t] || '누르면 ' + t + ' 화면으로 가요.', tp: '아래 메뉴' }); });
    var tt = p.querySelector('.th b'); title = tt ? tt.textContent.replace(/^화면 안내 · /, '') : '화면 안내';
    var ti = p.querySelector('.ti'); intro = ti ? ti.textContent : '';
    return L;
  }
  function hideRing() { if (ring) ring.style.display = 'none'; }
  function showRing(el) {
    if (!ring) { ring = document.createElement('div'); ring.id = 'tutm-ring'; document.body.appendChild(ring); }
    var r = el.getBoundingClientRect(); ring.style.cssText = 'display:block;left:' + (r.left - 4) + 'px;top:' + (r.top - 4) + 'px;width:' + (r.width + 8) + 'px;height:' + (r.height + 8) + 'px';
  }
  function scroller() {
    var c = $('ch-ov'); if (c && c.classList.contains('open')) return c;
    var o = [].filter.call(document.querySelectorAll('.tb-ov.open>.w'), function (x) { return x.offsetParent; }).pop(); if (o) return o;
    return document.scrollingElement || document.documentElement;
  }
  function focus() {
    var it = items[idx]; if (!it) return;
    var lay = $('tut-layer');
    if (lay) [].forEach.call(lay.querySelectorAll('.tb'), function (b) { b.classList.toggle('m-cur', it.i != null && b.dataset.i === it.i); });
    if (it.el) { var hl0 = lay && lay.querySelector('.hl'); if (hl0) hl0.style.display = 'none'; showRing(it.el); return; }
    hideRing();
    if (it.li) it.li.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    // 화면 밖이면 그쪽으로
    setTimeout(function () {
      var hl = lay && lay.querySelector('.hl'); if (!hl || hl.style.display === 'none') return;
      var r = hl.getBoundingClientRect(), card = $('tutm'), bot = card ? card.getBoundingClientRect().top : innerHeight;
      if (r.top < 50 || r.bottom > bot - 10) { var sc = scroller(); sc.scrollBy({ top: r.top - Math.max(70, (bot - r.height) / 2 - 20), behavior: 'smooth' }); setTimeout(function () { if (it.li) it.li.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); }, 450); }
    }, 60);
  }
  function draw() {
    var m = $('tutm'); if (!m) { m = document.createElement('div'); m.id = 'tutm'; document.body.appendChild(m); m.onclick = onClick; }
    var it = items[idx] || { n: '', d: '' };
    m.innerHTML = '<div class="h"><b>화면 안내 · ' + E(title) + '</b><span>' + (items.length ? (idx + 1) + ' / ' + items.length : '') + '</span><button data-a="x" title="닫기">✕</button></div>'
      + (idx === 0 && intro ? '<div class="in">' + E(intro) + '</div>' : '')
      + (items.length ? '<div class="c"><span class="n">' + (idx + 1) + '</span><b>' + E(it.n) + '</b>' + (it.tp ? '<span class="tp">' + E(it.tp) + '</span>' : '') + (it.d ? '<p>' + E(it.d) + '</p>' : '') + '</div>' : '<div class="c">이 화면은 따로 설명할 게 없어요.</div>')
      + (items.length > 1 ? '<div class="dots">' + items.map(function (_, i) { return '<i class="' + (i === idx ? 'on' : '') + '"></i>'; }).join('') + '</div>' : '')
      + '<div class="f"><button data-a="prev"' + (idx <= 0 ? ' disabled' : '') + '>◀ 이전</button>' + (idx < items.length - 1 ? '<button class="go" data-a="next">다음 ▶</button>' : '<button class="go" data-a="x">다 봤어요</button>') + '</div>'
      + '<div class="nv"><button data-a="never">안내 더 이상 띄우지 않기</button></div>';
    focus();
  }
  function onClick(e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a, p = $('tut-panel');
    if (a === 'prev' && idx > 0) { idx--; draw(); }
    else if (a === 'next' && idx < items.length - 1) { idx++; draw(); }
    else if (a === 'x' || a === 'never') { var t = p && p.querySelector('[data-a="' + (a === 'x' ? 'ok' : 'never') + '"]'); if (t) t.click(); off(); }
  }
  function off() { var m = $('tutm'); if (m) m.remove(); hideRing(); sig = ''; }
  setInterval(function () {
    var p = $('tut-panel');
    if (!phone() || !p) { if ($('tutm')) off(); return; }
    var L = collect(); if (!L) return;
    var s = title + '|' + L.map(function (x) { return x.n; }).join('|');
    if (s !== sig) { sig = s; items = L; idx = 0; draw(); }
    else { var it = items[idx]; if (it && it.el && ring && ring.style.display !== 'none') showRing(it.el); }
  }, 400);
  addEventListener('resize', function () { if (!phone()) off(); });
})();
