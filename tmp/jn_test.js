// 0.8.36: 저널 정리 창 (Alt+J · GM 패널 '저널 정리') — Roll20 저널(핸드아웃·캐릭터) 찾기·즐겨찾기·여러 개 골라 폴더 옮기기·폴더 만들기/이름/지우기·되돌리기
(function () {
  if (window.__r20hJn) return; window.__r20hJn = 1;
  const C = () => window.Campaign, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }, LSset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let box = null, doc = document, emb = false, jw = null, q = '', kind = 'all', sel = new Set(), open = LS('r20h_jnopen', {}), fav = LS('r20h_jnfav', []), recent = LS('r20h_jnrecent', []), gear = '', armed = '', renaming = '', dragIds = null, msgT = null;
  const jf = () => { let f = C().get('journalfolder'); try { f = typeof f === 'string' ? JSON.parse(f || '[]') : JSON.parse(JSON.stringify(f || [])); } catch (e) { f = []; } return Array.isArray(f) ? f : []; };
  const isF = x => x && typeof x === 'object' && Array.isArray(x.i);
  const obj = id => C().handouts.get(id) || C().characters.get(id);
  const kindOf = o => o && o.collection === C().characters ? 'c' : 'h';
  const nameOf = o => String((o && o.get('name')) || '(이름 없음)');
  function findF(a, id, parent) { for (let i = 0; i < a.length; i++) { const x = a[i]; if (isF(x)) { if (x.id === id) return { f: x, arr: a, idx: i, parent }; const r = findF(x.i, id, x); if (r) return r; } } return null; }
  function pathMap(f) { const m = {}; const w = (a, p) => a.forEach(x => { if (typeof x === 'string') m[x] = p; else if (isF(x)) w(x.i, p.concat(x.n || '폴더')); }); w(f, []); return m; }
  const countIn = x => x.i.reduce((n, y) => n + (typeof y === 'string' ? (obj(y) && !obj(y).get('archived') ? 1 : 0) : isF(y) ? countIn(y) : 0), 0);
  const note = t => { const n = box && box.querySelector('.jn-note'); if (!n) return; n.textContent = t; n.style.display = 'block'; clearTimeout(msgT); msgT = setTimeout(() => { n.style.display = 'none'; }, 3500); };
  function save(f, what) { const u = LS('r20h_jnundo', []); u.push(C().get('journalfolder')); while (u.length > 5) u.shift(); LSset('r20h_jnundo', u); C().save({ journalfolder: JSON.stringify(f) }); if (what) note(what); setTimeout(render, 400); }
  function undo() { const u = LS('r20h_jnundo', []); if (!u.length) return note('되돌릴 게 없어요');
    let s = u.pop(); LSset('r20h_jnundo', u); try { s = JSON.parse(s); } catch (e) { return note('되돌리지 못했어요'); }
    const have = new Set(); const clean = a => a.filter(x => typeof x === 'string' ? (obj(x) ? (have.add(x), true) : false) : isF(x) ? (x.i = clean(x.i), true) : false); s = clean(s);
    const cur = pathMap(jf()); Object.keys(cur).forEach(id => { if (!have.has(id) && obj(id) && !obj(id).get('archived')) s.push(id); });
    C().save({ journalfolder: JSON.stringify(s) }); note('한 단계 되돌렸어요'); setTimeout(render, 400); }
  function pull(a, ids) { for (let i = a.length - 1; i >= 0; i--) { const x = a[i]; if (typeof x === 'string' && ids.has(x)) a.splice(i, 1); else if (isF(x)) pull(x.i, ids); } }
  function moveTo(ids, fid) { ids = ids.filter(id => obj(id) && !obj(id).get('archived')); if (!ids.length) return note('옮길 게 없어요'); const f = jf(), set = new Set(ids); pull(f, set); const t = fid ? findF(f, fid) : null; if (fid && !t) return note('폴더를 못 찾았어요');
    (t ? t.f.i : f).push(...ids); if (fid) { open[fid] = true; LSset('r20h_jnopen', open); } sel.clear(); save(f, ids.length + '개를 ' + (t ? '"' + t.f.n + '"' : '맨 위') + '(으)로 옮겼어요'); }
  function moveFolder(id, into) { const f = jf(), s = findF(f, id); if (!s) return; if (into && (into === id || findF(s.f.i, into))) return note('자기 안으로는 못 옮겨요');
    s.arr.splice(s.idx, 1); const t = into ? findF(f, into) : null; (t ? t.f.i : f).push(s.f); save(f, '폴더를 옮겼어요'); }
  function folderOpts(f, skip) { const out = []; const w = (a, d) => a.forEach(x => { if (isF(x) && x.id !== skip) { out.push(`<option value="${esc(x.id)}">${'　'.repeat(d)}${esc(x.n || '폴더')}</option>`); w(x.i, d + 1); } }); w(f, 0); return out.join(''); }
  function openItem(id) { const o = obj(id); if (!o) return; try { o.view.showDialog(); } catch (e) { note('열지 못했어요'); return; } recent = [id].concat(recent.filter(x => x !== id)).slice(0, 8); LSset('r20h_jnrecent', recent); }
  const okKind = o => kind === 'all' || kindOf(o) === kind;
  function row(id, path) { const o = obj(id); if (!o || (o.get('archived') && !q) || !okKind(o)) return '';
    const k = kindOf(o), av = String(o.get('avatar') || '').replace(/\/(original|max|med)\.(png|jpe?g|webp|gif)/i, '/thumb.$2'), isFav = fav.includes(id);
    const ar = !!o.get('archived');   // 보관한 건 저널 폴더에 넣지 않음 (찾기·열기만)
    return `<div class="jn-it${sel.has(id) ? ' on' : ''}"${ar ? '' : ' draggable="true"'} data-id="${esc(id)}">${ar ? '<span style="width:13px"></span>' : `<input type="checkbox" data-ck="${esc(id)}"${sel.has(id) ? ' checked' : ''}>`}` +
      (av ? `<img src="${esc(av)}" alt="">` : `<span class="jn-k ${k}">${k === 'c' ? '캐릭' : '문서'}</span>`) +
      `<span class="jn-nm" data-open="${esc(id)}" title="눌러서 열기">${esc(nameOf(o))}${o.get('archived') ? ' <small>(보관)</small>' : ''}${path ? `<small class="jn-pt">${esc(path)}</small>` : ''}</span>` +
      `<button class="jn-st${isFav ? ' on' : ''}" data-fav="${esc(id)}" title="즐겨찾기">${isFav ? '★' : '☆'}</button></div>`; }
  function build() {
    const f = jf(), pm = pathMap(f), all = C().handouts.models.concat(C().characters.models);
    let h = '';
    if (q.trim()) { const ql = q.trim().toLowerCase();
      const hit = all.filter(o => okKind(o) && (nameOf(o).toLowerCase().includes(ql) || (pm[o.id] || []).join(' ').toLowerCase().includes(ql))).sort((a, b) => nameOf(a).localeCompare(nameOf(b), 'ko')).slice(0, 200);
      return hit.map(o => row(o.id, (pm[o.id] || ['폴더 밖']).join(' › '))).join('') || '<div class="jn-empty">찾는 게 없어요</div>'; }
    const fv = fav.filter(obj); if (fv.length) h += `<div class="jn-sec">즐겨찾기</div>` + fv.map(id => row(id, (pm[id] || []).join(' › '))).join('');
    const rc = recent.filter(id => obj(id) && !fav.includes(id)); if (rc.length) h += `<div class="jn-sec">최근 연 것</div>` + rc.map(id => row(id, (pm[id] || []).join(' › '))).join('');
    if (h) h += `<div class="jn-sec">전체</div>`;
    const lvl = (a, d) => a.map(x => {
      if (typeof x === 'string') return row(x, '');
      if (!isF(x)) return '';
      const o = !!open[x.id], g = gear === x.id, n = countIn(x);
      let ed = '';
      if (g) ed = renaming === x.id ? `<div class="jn-ed"><input data-rn="${esc(x.id)}" value="${esc(x.n || '')}"><button data-rnok="${esc(x.id)}">저장</button></div>`
        : `<div class="jn-ed"><button data-ren="${esc(x.id)}">이름 바꾸기</button><button data-sub="${esc(x.id)}">안에 새 폴더</button><select data-fmv="${esc(x.id)}"><option value="">다른 폴더 안으로…</option><option value="__root">(맨 위로)</option>${folderOpts(f, x.id)}</select><button data-del="${esc(x.id)}" class="${armed === x.id ? 'arm' : ''}">${armed === x.id ? '한 번 더: 지우기' : '폴더 지우기'}</button></div>`;
      return `<div class="jn-fd${g ? ' g' : ''}" data-f="${esc(x.id)}" style="padding-left:${6 + d * 14}px"><i>${o ? '▾' : '▸'}</i><span class="jn-fn">${esc(x.n || '폴더')}</span><small>${n}</small><button class="jn-gr" data-gear="${esc(x.id)}" title="폴더 설정">설정</button></div>` + ed +
        (o ? `<div class="jn-in" style="margin-left:${8 + d * 14}px">${lvl(x.i, d + 1) || '<div class="jn-empty">비어 있어요</div>'}</div>` : '');
    }).join('');
    h += lvl(f, 0);
    const loose = all.filter(o => !(o.id in pm) && !o.get('archived'));
    if (loose.length) h += `<div class="jn-sec">폴더 밖</div>` + loose.map(o => row(o.id, '')).join('');
    return h;
  }
  function render() { if (!box || dragIds) return; if (renaming && doc.activeElement && doc.activeElement.dataset && doc.activeElement.dataset.rn) return;
    const bd = box.querySelector('.jn-bd'), st = bd.scrollTop; bd.innerHTML = build(); bd.scrollTop = st;
    const bar = box.querySelector('.jn-bar'); if (sel.size) { bar.style.display = 'flex'; bar.querySelector('b').textContent = sel.size + '개 골랐어요'; const s = bar.querySelector('select'), v = s.value; s.innerHTML = '<option value="">옮길 폴더…</option><option value="__root">(맨 위)</option>' + folderOpts(jf()); s.value = v; } else bar.style.display = 'none'; }
  const css = `#r20h-jn{position:fixed;left:90px;top:70px;width:360px;height:70vh;z-index:10050;background:#fbf6ea;color:#3b2a14;border:2px solid #8a6a3a;border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.45);display:flex;flex-direction:column;font:13px/1.35 sans-serif;resize:both;overflow:hidden;min-width:280px;min-height:240px}
#r20h-jn .jn-hd{display:flex;align-items:center;gap:6px;padding:6px 8px;background:#efe2c4;border-bottom:1px solid #cdb68a;cursor:move}#r20h-jn .jn-hd b{flex:1}
#r20h-jn button{font:12px sans-serif;border:1px solid #b89b68;background:#fff8e8;color:#3b2a14;border-radius:5px;padding:2px 7px;cursor:pointer}#r20h-jn button:hover{background:#f3e3bd}
#r20h-jn .jn-sub{padding:6px 8px;display:flex;flex-direction:column;gap:5px;border-bottom:1px solid #e2d3b0}#r20h-jn .jn-sub input[type=search]{width:100%;box-sizing:border-box;padding:4px 6px;border:1px solid #c8b088;border-radius:5px}
#r20h-jn .jn-ks{display:flex;gap:4px}#r20h-jn .jn-ks button.on{background:#8a6a3a;color:#fff}
#r20h-jn .jn-bd{flex:1;overflow:auto;padding:4px 4px 10px}
#r20h-jn .jn-sec{font-weight:700;color:#7a5a2a;margin:8px 4px 2px;font-size:12px;border-bottom:1px dashed #d8c49a}
#r20h-jn .jn-fd{display:flex;align-items:center;gap:5px;padding:3px 6px;border-radius:5px;cursor:pointer;font-weight:600}#r20h-jn .jn-fd:hover,#r20h-jn .jn-fd.drop{background:#f1e4c4}#r20h-jn .jn-fd i{font-style:normal;width:10px;color:#8a6a3a}#r20h-jn .jn-fd .jn-fn{flex:1}#r20h-jn .jn-fd small{color:#9c8b6e;font-weight:400}#r20h-jn .jn-gr{padding:0 5px;font-size:11px;opacity:.55}#r20h-jn .jn-fd:hover .jn-gr,#r20h-jn .jn-fd.g .jn-gr{opacity:1}
#r20h-jn .jn-in{border-left:1px dotted #cdb68a}
#r20h-jn .jn-it{display:flex;align-items:center;gap:5px;padding:2px 4px;border-radius:5px}#r20h-jn .jn-it:hover{background:#f6ecd4}#r20h-jn .jn-it.on{background:#efdcae}
#r20h-jn .jn-it img{width:22px;height:22px;object-fit:cover;border-radius:4px}#r20h-jn .jn-k{font-size:10px;border-radius:4px;padding:1px 3px;color:#fff;background:#8a7a5a}#r20h-jn .jn-k.c{background:#6a5a8a}
#r20h-jn .jn-nm{flex:1;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#r20h-jn .jn-nm:hover{text-decoration:underline}#r20h-jn .jn-pt{display:block;color:#9c8b6e;font-size:11px}
#r20h-jn .jn-st{border:0!important;background:none!important;color:#b89b68;font-size:14px;padding:0 3px}#r20h-jn .jn-st.on{color:#c8901a}
#r20h-jn .jn-ed{display:flex;flex-wrap:wrap;gap:4px;padding:4px 8px 6px 22px;background:#f6ecd4;border-radius:0 0 6px 6px}#r20h-jn .jn-ed select,#r20h-jn .jn-ed input{font-size:12px;max-width:180px}#r20h-jn button.arm{background:#b3261e;color:#fff}
#r20h-jn .jn-bar{display:none;gap:5px;align-items:center;padding:6px 8px;background:#efe2c4;border-top:1px solid #cdb68a;flex-wrap:wrap}#r20h-jn .jn-bar select{max-width:170px}
#r20h-jn .jn-nf{display:none;gap:4px}#r20h-jn .jn-nf.on{display:flex}#r20h-jn .jn-nf input{flex:1}
#r20h-jn .jn-note{display:none;padding:4px 8px;background:#2e7d32;color:#fff;font-size:12px}#r20h-jn .jn-empty{padding:8px;color:#9c8b6e}`;
  function newFolder(name, parentId) { const v = String(name || '').trim(); if (!v) return note('폴더 이름을 적어 주세요'); const f = jf(), nf = { n: v, id: (window.generateUUID ? generateUUID() : '-jn' + Date.now().toString(36)), i: [] };
    const t = parentId ? findF(f, parentId) : null; (t ? t.f.i : f).unshift(nf); if (t) { open[parentId] = true; LSset('r20h_jnopen', open); } save(f, '"' + v + '" 폴더를 만들었어요'); }
  function mount(host, inWin) {
    if (!window.is_gm) return;
    doc = host.ownerDocument; emb = !!inWin;
    if (!doc.getElementById('r20h-jn-css')) { const s = doc.createElement('style'); s.id = 'r20h-jn-css'; s.textContent = css + (emb ? '\nbody{margin:0}#r20h-jn{position:static!important;width:100%!important;height:100vh!important;border:0!important;border-radius:0!important;resize:none!important;box-shadow:none!important}#r20h-jn .jn-hd{cursor:default}' : ''); doc.head.appendChild(s); }
    box = doc.createElement('div'); box.id = 'r20h-jn';
    box.innerHTML = `<div class="jn-hd"><b>저널 정리</b><button data-nfopen="1">+ 폴더</button>${emb ? '' : '<button data-pop="1" title="브라우저 창을 따로 띄워서 열어요">따로 창</button>'}<button data-undo="1" title="이 창에서 한 옮기기·폴더 바꾸기를 한 단계 되돌려요">되돌리기</button><button data-close="1">닫기</button></div>
<div class="jn-note"></div><div class="jn-sub"><input type="search" placeholder="이름이나 폴더로 찾기"><div class="jn-nf"><input data-nfname="1" placeholder="새 폴더 이름 (맨 위에 생겨요)"><button data-nfok="1">만들기</button></div><div class="jn-ks"><button data-k="all">전체</button><button data-k="c">캐릭터</button><button data-k="h">핸드아웃</button><button data-fold="1" title="열린 폴더를 모두 닫아요">모두 접기</button></div></div>
<div class="jn-bd"></div><div class="jn-bar"><b></b><select></select><button data-mvok="1">옮기기</button><button data-clr="1">고르기 풀기</button></div>`;
    host.appendChild(box);
    const p = emb ? null : LS('r20h_jnpos', null); if (p) { box.style.left = Math.max(0, Math.min(innerWidth - 120, p.x)) + 'px'; box.style.top = Math.max(0, Math.min(innerHeight - 60, p.y)) + 'px'; if (p.w) box.style.width = p.w + 'px'; if (p.h) box.style.height = p.h + 'px'; }
    const savePos = () => LSset('r20h_jnpos', { x: box.offsetLeft, y: box.offsetTop, w: box.offsetWidth, h: box.offsetHeight });
    if (!emb) new ResizeObserver(() => { if (box) savePos(); }).observe(box);
    const ks = () => box.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', b.dataset.k === kind)); ks();
    const inp = box.querySelector('input[type=search]'); inp.value = q; inp.oninput = () => { q = inp.value; render(); }; setTimeout(() => inp.focus(), 50);
    box.addEventListener('keydown', e => { e.stopPropagation();
      if (e.key === 'Enter' && e.target.dataset.nfname) { newFolder(e.target.value, ''); e.target.value = ''; box.querySelector('.jn-nf').classList.remove('on'); }
      if (e.key === 'Enter' && e.target.dataset.rn) { renameF(e.target.dataset.rn, e.target.value); }
      if (e.key === 'Escape') { renaming = ''; gear = ''; render(); } }, true);
    const renameF = (id, v) => { v = String(v || '').trim(); renaming = ''; gear = ''; if (!v) return render(); const f = jf(), s = findF(f, id); if (!s) return; s.f.n = v; save(f, '이름을 바꿨어요'); };
    box.addEventListener('change', e => { const d = e.target.dataset || {};
      if (d.ck) { if (e.target.checked) sel.add(d.ck); else sel.delete(d.ck); return render(); }
      if (d.fmv && e.target.value) { const v = e.target.value; gear = ''; return moveFolder(d.fmv, v === '__root' ? '' : v); } });
    box.addEventListener('click', e => { const t = e.target, b = t.closest('button,select,input,[data-open]'), d = (b || {}).dataset || {};
      if (d.close) { if (emb && jw && !jw.closed) { jw.close(); return; } box.remove(); box = null; return; }
      if (d.pop) return popOut();
      if (d.undo) return undo();
      if (d.nfopen) { const nf = box.querySelector('.jn-nf'); nf.classList.toggle('on'); if (nf.classList.contains('on')) nf.querySelector('input').focus(); return; }
      if (d.nfok) { const i = box.querySelector('[data-nfname]'); newFolder(i.value, ''); i.value = ''; box.querySelector('.jn-nf').classList.remove('on'); return; }
      if (d.k) { kind = d.k; ks(); return render(); }
      if (d.fold) { open = {}; LSset('r20h_jnopen', open); return render(); }
      if (d.open) return openItem(d.open);
      if (d.fav) { fav = fav.includes(d.fav) ? fav.filter(x => x !== d.fav) : [d.fav].concat(fav); LSset('r20h_jnfav', fav); return render(); }
      if (d.clr) { sel.clear(); return render(); }
      if (d.mvok) { const v = box.querySelector('.jn-bar select').value; if (!v) return note('옮길 폴더를 골라 주세요'); return moveTo([...sel], v === '__root' ? '' : v); }
      if (d.gear) { gear = gear === d.gear ? '' : d.gear; renaming = ''; armed = ''; return render(); }
      if (d.ren) { renaming = d.ren; render(); const i = box.querySelector('input[data-rn]'); if (i) { i.focus(); i.select(); } return; }
      if (d.rnok) { const i = box.querySelector('input[data-rn]'); return renameF(d.rnok, i && i.value); }
      if (d.sub) { gear = ''; renaming = ''; const f = jf(), s = findF(f, d.sub); if (!s) return; const nf = { n: '새 폴더', id: (window.generateUUID ? generateUUID() : '-jn' + Date.now().toString(36)), i: [] }; s.f.i.unshift(nf); open[d.sub] = true; LSset('r20h_jnopen', open); save(f, '"새 폴더"를 만들었어요. 설정 → 이름 바꾸기로 이름을 정하세요'); gear = nf.id; return; }
      if (d.del) { if (armed !== d.del) { armed = d.del; render(); setTimeout(() => { if (armed === d.del) { armed = ''; render(); } }, 4000); return; }
        armed = ''; gear = ''; const f = jf(), s = findF(f, d.del); if (!s) return; s.arr.splice(s.idx, 1, ...s.f.i); return save(f, '"' + s.f.n + '" 폴더를 지웠어요 (안에 있던 건 한 칸 위로)'); }
      if (b) return;
      const fd = t.closest('[data-f]'); if (fd) { open[fd.dataset.f] = !open[fd.dataset.f]; LSset('r20h_jnopen', open); return render(); }
    });
    // 끌어서 폴더에 넣기 (골라 둔 게 있으면 그것까지 같이)
    const bd = box.querySelector('.jn-bd'); let over = null; const clr = () => { if (over) over.classList.remove('drop'); over = null; };
    bd.addEventListener('dragstart', e => { const it = e.target.closest('[data-id]'); if (!it) return; const id = it.dataset.id; dragIds = sel.has(id) ? [...sel] : [id]; try { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; } catch (er) {} });
    bd.addEventListener('dragover', e => { if (!dragIds) return; const fd = e.target.closest('[data-f]'); if (!fd) return; e.preventDefault(); if (fd !== over) { clr(); over = fd; fd.classList.add('drop'); } });
    bd.addEventListener('drop', e => { e.preventDefault(); const fd = e.target.closest('[data-f]'), ids = dragIds; clr(); dragIds = null; if (fd && ids) moveTo(ids, fd.dataset.f); });
    bd.addEventListener('dragend', () => { clr(); dragIds = null; });
    const hd = box.querySelector('.jn-hd'); hd.onmousedown = e => { if (emb || e.target.closest('button')) return; const sx = e.clientX - box.offsetLeft, sy = e.clientY - box.offsetTop;
      const mv = ev => { box.style.left = (ev.clientX - sx) + 'px'; box.style.top = (ev.clientY - sy) + 'px'; }, up = () => { removeEventListener('mousemove', mv); removeEventListener('mouseup', up); savePos(); };
      addEventListener('mousemove', mv); addEventListener('mouseup', up); };
    render();
  }
  const toggle = () => { if (box && emb && jw && !jw.closed) { jw.focus(); return; } if (box) { box.remove(); box = null; return; } mount(document.body, false); };
  // 따로 창: 브라우저 창을 하나 띄워 그 안에 같은 정리 창을 넣어요 (이름을 누르면 시트·핸드아웃은 게임 화면에 열려요)
  let ask = null;
  function popOut() {
    if (jw && !jw.closed) { jw.focus(); return; }
    jw = window.open('', 'r20h_jn', 'popup=yes,width=460,height=860');
    if (!jw) { if (ask) ask.remove(); ask = document.createElement('button'); ask.textContent = '저널 정리 창 열기';
      ask.style.cssText = 'position:fixed;top:54px;left:50%;transform:translateX(-50%);z-index:2147483000;background:#b8893a;color:#1b1510;border:0;border-radius:999px;padding:9px 18px;font:700 14px "Malgun Gothic",sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.45);cursor:pointer';
      ask.onclick = () => { ask.remove(); ask = null; popOut(); }; document.body.appendChild(ask); setTimeout(() => { if (ask) { ask.remove(); ask = null; } }, 15000); return; }
    const d = jw.document; d.open(); d.write('<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>저널 정리 — Roll20</title></head><body></body></html>'); d.close();
    if (box) { box.remove(); box = null; }
    mount(d.body, true);
    const w = jw, watch = setInterval(() => { if (w.closed) { clearInterval(watch); if (jw === w) { jw = null; if (emb) { box = null; emb = false; doc = document; } } } }, 800);
  }
  let last = ''; setInterval(() => { if (!box || dragIds || renaming) return; const cur = String(C().get('journalfolder') || ''); if (cur !== last) { last = cur; render(); } }, 2000);
  window.addEventListener('keydown', e => { if (e.altKey && !e.ctrlKey && (e.code === 'KeyJ' || e.key === 'j' || e.key === 'J')) { e.preventDefault(); toggle(); } }, true);
  window.addEventListener('message', e => { if (e.source === window && e.data && e.data.r20h === 'jnorg') { if (e.data.win) popOut(); else toggle(); } });
  window.addEventListener('beforeunload', () => { try { if (jw && !jw.closed) jw.close(); } catch (e) {} });
})();
