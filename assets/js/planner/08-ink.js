/* ================= INK — handwritten notes (v27): write or draw with the Apple Pencil, a finger or the mouse =================
   A note with k: 'ink'. Its strokes don't live in the note: they're in S.inks[id], a cloud part of their own ('ink'), so a
   page full of writing never crowds the rest of your days. They're packed as text — each stroke is "<tool><colour><size>:"
   and its points: the first one absolute, the rest as differences, in half units of a page 1000 wide, base 36, each with its
   pressure 0–9 — about 40 KB for a page full of writing.
   Drawing uses Pointer Events. Once a pen has touched this device, a finger scrolls the page instead of drawing, so the
   hand resting on the screen doesn't write (the hand button lets the finger draw again). Each stroke is an SVG outline whose
   width follows the pressure, so it stays sharp at any size; the highlighter is a wide see-through line. */
const INK_COLS = ['#F2F2F7', 'var(--acc)', '#FFD60A', '#64D2FF', '#FF453A', '#BF5AF2'];
const INK_W = [.8, 1.4, 2.6];              // pen: half the width at medium pressure, per size
const INK_HW = [16, 26, 40];              // highlighter: full width, per size
const INK_ER = 12;                        // eraser: how close it has to pass
const INK_PAGE = 1414;                    // the first page is A4-shaped; it grows as you write further down
const INK_MAX = 900000;                   // a cloud part's limit (firestore.rules), shared by every handwritten note
const isInk = n => n?.k === 'ink';
let INK = null;                           // the open editor

/* ---------- packing ---------- */
function inkPack(strokes) {
  return strokes.map(s => { const v = []; let px = 0, py = 0;
    for (const p of s.pts) { const x = Math.round(p.x * 2), y = Math.round(p.y * 2); v.push((x - px).toString(36), (y - py).toString(36), Math.round(clamp(p.p, 0, 1) * 9)); px = x; py = y; }
    return `${s.t}${s.c}${s.w}:${v.join(',')}`; }).join(';');
}
function inkUnpack(str) {
  if (!str) return [];
  return str.split(';').map(s => { const i = s.indexOf(':'), h = s.slice(0, i), v = s.slice(i + 1).split(','), pts = []; let x = 0, y = 0;
    for (let j = 0; j + 2 < v.length; j += 3) { x += parseInt(v[j], 36); y += parseInt(v[j + 1], 36); pts.push({ x: x / 2, y: y / 2, p: +v[j + 2] / 9 }); }
    return { t: h[0] === 'h' ? 'h' : 'p', c: +h[1] || 0, w: +h[2] || 0, pts }; }).filter(s => s.pts.length && s.pts.every(p => isFinite(p.x) && isFinite(p.y)));
}
const inkUsed = () => JSON.stringify(S.inks || {}).length;
/* fewer points, same line (Ramer–Douglas–Peucker, to a third of a unit) */
function inkSimplify(pts, tol = .33) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) { const [a, b] = st.pop(), A = pts[a], B = pts[b], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1; let m = 0, k = -1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((pts[i].x - A.x) * dy - (pts[i].y - A.y) * dx) / L + Math.abs(pts[i].p - (A.p + B.p) / 2) * 2; if (d > m) { m = d; k = i; } }
    if (m > tol && k > 0) { keep[k] = 1; st.push([a, k], [k, b]); } }
  return pts.filter((_, i) => keep[i]);
}

/* ---------- drawing a stroke ---------- */
const inkF = v => Math.round(v * 10) / 10;
function inkPath(s) {
  const P = s.pts;
  if (s.t === 'h') return 'M' + P.map(p => `${inkF(p.x)} ${inkF(p.y)}`).join('L');
  const base = INK_W[s.w] ?? INK_W[1], r = p => base * (.35 + 1.15 * p.p);
  if (P.length < 2) { const p = P[0], q = r(p); return `M${inkF(p.x - q)} ${inkF(p.y)}a${inkF(q)} ${inkF(q)} 0 1 0 ${inkF(2 * q)} 0a${inkF(q)} ${inkF(q)} 0 1 0 ${inkF(-2 * q)} 0Z`; }
  const Lf = [], Rt = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let dx = b.x - a.x, dy = b.y - a.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const q = r(P[i]); Lf.push([P[i].x - dy * q, P[i].y + dx * q]); Rt.push([P[i].x + dy * q, P[i].y - dx * q]);
  }
  const side = arr => { let d = ''; for (let i = 1; i < arr.length - 1; i++) d += `Q${inkF(arr[i][0])} ${inkF(arr[i][1])} ${inkF((arr[i][0] + arr[i + 1][0]) / 2)} ${inkF((arr[i][1] + arr[i + 1][1]) / 2)}`; const z = arr[arr.length - 1]; return d + `L${inkF(z[0])} ${inkF(z[1])}`; };
  const R = Rt.reverse(), r1 = inkF(r(P[P.length - 1])), r0 = inkF(r(P[0]));
  return `M${inkF(Lf[0][0])} ${inkF(Lf[0][1])}${side(Lf)}A${r1} ${r1} 0 0 0 ${inkF(R[0][0])} ${inkF(R[0][1])}${side(R)}A${r0} ${r0} 0 0 0 ${inkF(Lf[0][0])} ${inkF(Lf[0][1])}Z`;
}
const inkSVG = s => s.t === 'h'
  ? `<path class="ihl" d="${s._d ||= inkPath(s)}" style="stroke:${INK_COLS[s.c] || INK_COLS[0]};stroke-width:${INK_HW[s.w] ?? INK_HW[1]}"/>`
  : `<path d="${s._d ||= inkPath(s)}" style="fill:${INK_COLS[s.c] || INK_COLS[0]}"/>`;
const inkBottom = strokes => strokes.reduce((m, s) => Math.max(m, ...s.pts.map(p => p.y)), 0);

/* ---------- the card on Notes: a picture of the top of the page ---------- */
const INK_TH = new Map();
function inkThumb(n) {
  const raw = S.inks?.[n.id] || '', key = n.id + ':' + raw.length + ':' + raw.slice(-24);
  if (INK_TH.get(n.id)?.k === key) return INK_TH.get(n.id).h;
  const st = inkUnpack(raw), top = st.length ? Math.max(0, Math.min(...st.map(s => Math.min(...s.pts.map(p => p.y)))) - 30) : 0, h = st.length ? Math.min(760, Math.max(260, inkBottom(st) - top + 40)) : 260;
  const html = st.length ? `<svg class="inkth" viewBox="0 ${inkF(top)} 1000 ${inkF(h)}" aria-hidden="true">${inkLayers(st).map(inkSVG).join('')}</svg>` : `<div class="faint" style="font-size:13px">${L('Empty page', 'Página en blanco')}</div>`;
  INK_TH.set(n.id, { k: key, h: html }); return html;
}
const inkCard = n => `<article class="nt nink${n.c ? ' col' : ''}" style="${n.c ? `--nc:${n.c}` : ''}" data-a="pnOpen" data-id="${n.id}" data-flip="n-${n.id}"><button class="hitb" data-a="pnOpen" data-id="${n.id}">${L('Open note', 'Abrir nota')}: ${esc(ntitle(n))}</button>
  ${n.t ? `<h4>${richText(n.t)}</h4>` : ''}<div class="inkpv">${inkThumb(n)}</div>
  <div class="nfo"><span>${L('Handwritten', 'A mano')} · ${ago(n.at)}</span><span class="sp"></span>
    ${nhBtn(n)}<button class="btn sm ic ghost npin${n.pin ? ' on' : ''}" data-a="pnPin" data-id="${n.id}" aria-label="${n.pin ? L('Unpin', 'Desfijar') : L('Pin', 'Fijar')}" title="${n.pin ? L('Unpin', 'Desfijar') : L('Pin to the top', 'Fijar arriba')}">${ic('pin', 15)}</button></div></article>`;

/* ---------- the editor ---------- */
const inkPref = (k, d) => { try { const v = localStorage.getItem('dp.ink.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const inkSetPref = (k, v) => { try { localStorage.setItem('dp.ink.' + k, JSON.stringify(v)); } catch { } };
A.pnInkNew = () => { const n = newNote({ k: 'ink', pp: inkPref('pp', 'l') }); S.pnotes.push(n); openInk(n.id); };
function inkBar() {
  const I = INK, tool = (v, icn, lb) => `<button type="button" class="${I.tool === v ? 'on' : ''}" data-a="inkTool" data-v="${v}" aria-pressed="${I.tool === v}" aria-label="${lb}" title="${lb}">${ic(icn, 17)}</button>`;
  const pp = { l: ['lines', L('Lined', 'Rayas')], g: ['grid', L('Squared', 'Cuadros')], b: ['file', L('Blank', 'Lisa')] }[I.n.pp || 'l'];
  return `<div class="seg sm ink-tools" role="group" aria-label="${L('Tool', 'Herramienta')}">${tool('p', 'pen', L('Pen', 'Bolígrafo'))}${tool('h', 'hl', L('Highlighter', 'Subrayador'))}${tool('e', 'eraser', L('Eraser', 'Goma'))}</div>
    <div class="ink-cols" role="radiogroup" aria-label="${L('Colour', 'Color')}">${INK_COLS.map((c, i) => `<button type="button" role="radio" aria-checked="${I.col === i}" class="${I.col === i ? 'on' : ''}" data-a="inkCol" data-v="${i}" style="--k:${c}" aria-label="${L('Colour', 'Color')} ${i + 1}"></button>`).join('')}</div>
    <div class="seg sm ink-w" role="radiogroup" aria-label="${L('Thickness', 'Grosor')}">${[0, 1, 2].map(i => `<button type="button" role="radio" aria-checked="${I.size === i}" class="${I.size === i ? 'on' : ''}" data-a="inkSize" data-v="${i}" aria-label="${[L('Fine', 'Fino'), L('Medium', 'Medio'), L('Thick', 'Grueso')][i]}"><i style="--d:${[4, 7, 11][i]}px"></i></button>`).join('')}</div>
    <span class="ink-sep"></span>
    <button type="button" class="btn sm ic ghost" data-a="inkUndo" id="inkUndo" aria-label="${L('Undo', 'Deshacer')}" title="${L('Undo', 'Deshacer')}"${I.undo.length ? '' : ' disabled'}>${ic('undo', 17)}</button>
    <button type="button" class="btn sm ic ghost" data-a="inkRedo" id="inkRedo" aria-label="${L('Redo', 'Rehacer')}" title="${L('Redo', 'Rehacer')}"${I.redo.length ? '' : ' disabled'}>${ic('redo', 17)}</button>
    <button type="button" class="btn sm ghost" data-a="inkPaper" title="${L('Paper', 'Papel')}">${ic(pp[0], 16)}<span>${pp[1]}</span></button>
    <button type="button" class="btn sm ghost${I.finger ? ' on' : ''}" data-a="inkFinger" aria-pressed="${I.finger}" title="${L('Draw with your finger too (off: a finger scrolls, only the pen writes)', 'Dibujar también con el dedo (apagado: el dedo desplaza y solo escribe el lápiz)')}">${ic('hand', 16)}<span>${L('Finger', 'Dedo')}</span></button>`;
}
function openInk(id) {
  const n = S.pnotes.find(x => x.id === id); if (!n) return;
  closeOverlays();
  const strokes = inkUnpack(S.inks?.[id]);
  INK = { id, n, strokes, undo: [], redo: [], tool: 'p', col: inkPref('col', 0), size: inkPref('size', 1), finger: inkPref('finger', !inkPref('pen', false)), draw: null, pan: null, touches: new Map(), H: INK_PAGE, s: 1 };
  const el = document.createElement('div'); el.id = 'ink'; el.className = 'glass'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', L('Handwritten note', 'Nota a mano'));
  el.innerHTML = `<div class="ih"><span class="ik">${ic('pen', 15)}<span>${L('Handwriting', 'A mano')}</span></span>
      <input class="ntl" id="inkT" value="${esc(n.t)}" placeholder="${L('Title (optional)', 'Título (opcional)')}" maxlength="120" autocomplete="off" aria-label="${L('Title', 'Título')}">
      <span class="nsv faint" id="inkSv"></span>
      <button class="btn sm ic ghost${n.pin ? ' on' : ''}" data-a="inkPin" aria-pressed="${n.pin}" aria-label="${L('Pin', 'Fijar')}" title="${L('Pin to the top', 'Fijar arriba')}">${ic('pin', 16)}</button>
      <button class="btn sm ic ghost danger" data-a="inkDel" aria-label="${L('Delete note', 'Borrar nota')}" title="${L('Delete note', 'Borrar nota')}">${ic('trash', 16)}</button>
      <button class="btn sm ic ghost" data-a="inkClose" aria-label="${L('Close', 'Cerrar')}">${ic('x', 18)}</button></div>
    <div class="itb" id="inkBar">${inkBar()}</div>
    <div class="ib" id="inkBox"><div class="ipage" id="inkPage" data-pp="${n.pp || 'l'}"><svg id="inkSvg" viewBox="0 0 1000 ${INK_PAGE}" preserveAspectRatio="xMinYMin meet"><g id="inkG"></g><path id="inkLive"/></svg></div></div>
    <div class="if"><span id="inkUse"></span><span class="sp"></span><span class="nhint">${L('Pencil writes · a finger scrolls · Ctrl+Z undoes', 'El lápiz escribe · el dedo desplaza · Ctrl+Z deshace').replace('Ctrl', IS_MAC ? '⌘' : 'Ctrl')}</span></div>`;
  document.body.appendChild(el); scrim(closeInk);
  if (typeof pushFocus === 'function') pushFocus(el);
  const page = $('#inkPage', el), box = $('#inkBox', el);
  page.addEventListener('pointerdown', inkDown); page.addEventListener('pointermove', inkMove); page.addEventListener('pointerup', inkUp); page.addEventListener('pointercancel', inkUp);
  page.addEventListener('touchstart', e => { if (e.touches.length === 1 && !INK?.pan) e.preventDefault(); }, { passive: false });   // no iOS magnifier or selection while writing
  $('#inkT', el).oninput = e => { n.t = e.target.value; n.at = Date.now(); inkSave(true); };
  $('#inkT', el).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } };
  INK.ro = new ResizeObserver(() => inkLayout()); INK.ro.observe(box);
  INK.H = Math.max(INK_PAGE, Math.ceil((inkBottom(strokes) + 500) / 200) * 200);
  inkLayout(); inkRender(); inkUse();
  if (!reduced()) el.animate([{ opacity: 0, transform: 'translateY(16px) scale(.97)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 420, easing: CB });
}
function inkLayout() {
  const I = INK, box = $('#inkBox'), page = $('#inkPage'), svg = $('#inkSvg'); if (!I || !box) return;
  const w = Math.min(box.clientWidth - 2 * Math.min(28, box.clientWidth * .03), 1100); I.s = w / 1000;
  page.style.width = w + 'px'; page.style.height = Math.round(I.H * I.s) + 'px'; page.style.setProperty('--s', I.s);
  svg.setAttribute('viewBox', `0 0 1000 ${I.H}`); svg.style.width = w + 'px'; svg.style.height = Math.round(I.H * I.s) + 'px';
}
const inkLayers = st => st.filter(s => s.t === 'h').concat(st.filter(s => s.t !== 'h'));   // the highlighter goes under the ink, like on paper
function inkRender() { const g = $('#inkG'); if (g && INK) g.innerHTML = inkLayers(INK.strokes).map(inkSVG).join(''); }
function inkBarRefresh() { const b = $('#inkBar'); if (b && INK) b.innerHTML = inkBar(); }
function inkUse() {
  const u = $('#inkUse'); if (!u) return; const used = inkUsed(), pct = Math.round(used / INK_MAX * 100), t = pct < 1 && used > 2 ? '< 1' : pct;
  u.textContent = L(`Handwriting space used: ${t} %`, `Espacio usado por las notas a mano: ${t} %`); u.classList.toggle('warn', pct >= 85);
}
function inkSave(soft) {
  const I = INK; if (!I) return;
  S.inks ||= {}; if (I.strokes.length) S.inks[I.id] = inkPack(I.strokes); else delete S.inks[I.id];
  I.n.at = Date.now(); clearTimeout(I.t); I.t = setTimeout(() => { save(); const sv = $('#inkSv'); if (sv) { sv.textContent = L('Saved', 'Guardado'); clearTimeout(sv._t); sv._t = setTimeout(() => { sv.textContent = ''; }, 1400); } inkUse(); }, soft ? 400 : 250);
}
/* pointer → page units */
function inkPt(e) {
  const r = $('#inkPage').getBoundingClientRect(), s = INK.s;
  return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s, p: e.pointerType === 'pen' ? (e.pressure || .5) : .5 };
}
function inkDown(e) {
  const I = INK; if (!I) return;
  if (e.pointerType === 'pen' && !inkPref('pen', false)) { inkSetPref('pen', true); if (I.finger && !inkPref('fingerSet', false)) { I.finger = false; inkBarRefresh(); toast(L('Pencil found: now a finger scrolls and only the pen writes', 'Lápiz detectado: ahora el dedo desplaza la hoja y solo escribe el lápiz'), 'pen'); } }
  if (e.pointerType === 'touch') {
    if (I.draw && !I.draw.touch) { e.preventDefault(); return; }   // a palm landing while the pen writes: ignored
    I.touches.set(e.pointerId, e.clientY);
    if (!I.finger || I.touches.size > 1) {               // a finger scrolls (or two, while the finger draws)
      if (I.draw?.touch) { I.draw = null; $('#inkLive').removeAttribute('d'); }
      inkPanStart(); e.preventDefault(); return;
    }
  }
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (e.pointerType === 'pen' && (I.pan || I.touches.size)) { cancelAnimationFrame(I.mo); I.pan = null; I.touches.clear(); if (I.draw?.touch) { I.draw = null; $('#inkLive').removeAttribute('d'); } }   // the pen wins over a resting palm
  if (I.draw) return;
  e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { }
  if (I.tool === 'e') { I.draw = { id: e.pointerId, erase: [], touch: e.pointerType === 'touch' }; inkErase(inkPt(e)); return; }
  I.draw = { id: e.pointerId, touch: e.pointerType === 'touch', s: { t: I.tool === 'h' ? 'h' : 'p', c: I.col, w: I.size, pts: [inkPt(e)] } };
  inkLive();
}
function inkMove(e) {
  const I = INK; if (!I) return;
  if (I.pan && e.pointerType === 'touch' && I.touches.has(e.pointerId)) { I.touches.set(e.pointerId, e.clientY); inkPanMove(); return; }
  const d = I.draw; if (!d || d.id !== e.pointerId) return;
  const co = e.getCoalescedEvents?.(), evs = co?.length ? co : [e];
  if (d.erase) { evs.forEach(x => inkErase(inkPt(x))); return; }
  const pts = d.s.pts;
  for (const x of evs) {
    const p = inkPt(x), l = pts[pts.length - 1];
    if (Math.hypot(p.x - l.x, p.y - l.y) < .7) { l.p = Math.max(l.p, p.p); continue; }
    pts.push({ x: l.x + (p.x - l.x) * .65, y: l.y + (p.y - l.y) * .65, p: l.p + (p.p - l.p) * .5 });   // a little smoothing
  }
  if (!I.raf) I.raf = requestAnimationFrame(inkLive);
}
function inkLive() { const I = INK; if (!I) return; I.raf = 0; if (!I.draw?.s) return; const s = I.draw.s, lv = $('#inkLive'); lv.setAttribute('d', inkPath(s)); lv.setAttribute('class', s.t === 'h' ? 'ihl' : ''); lv.setAttribute('style', s.t === 'h' ? `stroke:${INK_COLS[s.c]};stroke-width:${INK_HW[s.w]}` : `fill:${INK_COLS[s.c]}`); }
function inkUp(e) {
  const I = INK; if (!I) return;
  if (e.pointerType === 'touch') { I.touches.delete(e.pointerId); if (I.pan) { if (!I.touches.size) inkPanEnd(); else inkPanStart(); return; } }
  const d = I.draw; if (!d || d.id !== e.pointerId) return;
  I.draw = null;
  if (d.erase) { if (d.erase.length) { I.undo.push({ del: d.erase }); I.redo = []; inkSave(); inkBarRefresh(); } return; }
  const s = d.s; if (e.type === 'pointercancel' && s.pts.length < 3) { $('#inkLive').removeAttribute('d'); return; }
  s.pts = inkSimplify(s.pts); delete s._d;
  I.strokes.push(s); I.undo.push({ add: s }); I.redo = [];
  $('#inkG').insertAdjacentHTML(s.t === 'h' ? 'afterbegin' : 'beforeend', inkSVG(s)); $('#inkLive').removeAttribute('d');
  const low = Math.max(...s.pts.map(p => p.y)); if (low > I.H - 350) { I.H = Math.ceil((low + 600) / 200) * 200; inkLayout(); }
  inkSave(); inkBarRefresh();
}
/* the eraser takes whole strokes it passes over */
function inkErase(p) {
  const I = INK, d = I.draw; let hit = false;
  for (let i = I.strokes.length - 1; i >= 0; i--) {
    const s = I.strokes[i], R = INK_ER + (s.t === 'h' ? INK_HW[s.w] / 2 : (INK_W[s.w] || 2) * 1.5);
    const b = s._b ||= s.pts.reduce((a, q) => [Math.min(a[0], q.x), Math.min(a[1], q.y), Math.max(a[2], q.x), Math.max(a[3], q.y)], [1e9, 1e9, -1e9, -1e9]);
    if (p.x < b[0] - R || p.x > b[2] + R || p.y < b[1] - R || p.y > b[3] + R) continue;
    const P = s.pts; let near = P.length === 1 && Math.hypot(P[0].x - p.x, P[0].y - p.y) < R;
    for (let j = 1; j < P.length && !near; j++) { const a = P[j - 1], c = P[j], dx = c.x - a.x, dy = c.y - a.y, l2 = dx * dx + dy * dy || 1, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / l2, 0, 1); near = Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y) < R; }
    if (near) { d.erase.push({ s, i }); I.strokes.splice(i, 1); hit = true; }
  }
  if (hit) inkRender();
}
/* scrolling the page with a finger (the page itself takes no native touch scrolling, so the pen never scrolls it) */
function inkPanStart() { const I = INK, ys = [...I.touches.values()]; cancelAnimationFrame(I.mo); I.pan = { y: ys.reduce((a, b) => a + b, 0) / ys.length, v: 0, t: performance.now() }; }
function inkPanMove() {
  const I = INK, box = $('#inkBox'), ys = [...I.touches.values()], y = ys.reduce((a, b) => a + b, 0) / ys.length, now = performance.now(), dy = y - I.pan.y;
  box.scrollTop -= dy; I.pan.v = dy / Math.max(1, now - I.pan.t); I.pan.y = y; I.pan.t = now;
}
function inkPanEnd() {
  const I = INK, box = $('#inkBox'); let v = clamp(I.pan.v * 16, -70, 70); if (performance.now() - I.pan.t > 90) v = 0; I.pan = null; if (reduced()) return;
  const step = () => { if (!INK || Math.abs(v) < .4) return; box.scrollTop -= v; v *= .94; INK.mo = requestAnimationFrame(step); }; step();
}
/* tools and buttons */
A.inkTool = el => { INK.tool = el.dataset.v; inkBarRefresh(); };
A.inkCol = el => { INK.col = +el.dataset.v; inkSetPref('col', INK.col); if (INK.tool === 'e') INK.tool = 'p'; inkBarRefresh(); };
A.inkSize = el => { INK.size = +el.dataset.v; inkSetPref('size', INK.size); inkBarRefresh(); };
A.inkFinger = () => { INK.finger = !INK.finger; inkSetPref('finger', INK.finger); inkSetPref('fingerSet', true); inkBarRefresh(); toast(INK.finger ? L('Your finger draws too (two fingers scroll)', 'El dedo también dibuja (con dos dedos desplazas)') : L('A finger scrolls; only the pen writes', 'El dedo desplaza; solo escribe el lápiz'), 'hand'); };
A.inkPaper = () => { const n = INK.n, nx = { l: 'g', g: 'b', b: 'l' }[n.pp || 'l']; n.pp = nx; inkSetPref('pp', nx); $('#inkPage').dataset.pp = nx; inkSave(true); inkBarRefresh(); };
A.inkUndo = () => { const I = INK, op = I?.undo.pop(); if (!op) return; if (op.add) I.strokes.splice(I.strokes.lastIndexOf(op.add), 1); else [...op.del].reverse().forEach(({ s, i }) => I.strokes.splice(i, 0, s)); I.redo.push(op); inkRender(); inkSave(); inkBarRefresh(); };
A.inkRedo = () => { const I = INK, op = I?.redo.pop(); if (!op) return; if (op.add) I.strokes.push(op.add); else op.del.forEach(({ s }) => { const k = I.strokes.indexOf(s); if (k >= 0) I.strokes.splice(k, 1); }); I.undo.push(op); inkRender(); inkSave(); inkBarRefresh(); };
A.inkPin = el => { const n = INK.n; n.pin = !n.pin; save(); el.classList.toggle('on', n.pin); el.setAttribute('aria-pressed', n.pin); pop(el); };
A.inkDel = () => { const I = INK; if (!I) return; snapshot(); S.pnotes = S.pnotes.filter(x => x !== I.n); delete S.inks?.[I.id]; I.drop = true; save(); closeInk(); toast(L('Note deleted', 'Nota borrada'), 'trash', { undo: true }); };
A.inkClose = () => closeInk();
addEventListener('keydown', e => {
  if (!INK || !(e.ctrlKey || e.metaKey) || e.target.id === 'inkT') return;
  if (e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? A.inkRedo() : A.inkUndo(); } else if (e.key.toLowerCase() === 'y') { e.preventDefault(); A.inkRedo(); }
});
function closeInk() {
  const el = $('#ink'), I = INK; if (!el || !I) return;
  INK = null; I.ro?.disconnect(); cancelAnimationFrame(I.mo); clearTimeout(I.t);
  if (!I.drop) {
    if (I.strokes.length) (S.inks ||= {})[I.id] = inkPack(I.strokes); else delete S.inks?.[I.id];
    if (!I.strokes.length && !I.n.t.trim()) S.pnotes = S.pnotes.filter(x => x !== I.n);   // an empty page isn't kept
    save();
  }
  el.id = ''; unscrim();
  if (typeof popFocus === 'function') popFocus(el, true);
  const done = () => { el.remove(); notesRefresh(cur === 'notes'); };
  if (reduced()) return done();
  el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px) scale(.98)' }], { duration: 180, easing: 'ease-in' }).finished.then(done);
}
