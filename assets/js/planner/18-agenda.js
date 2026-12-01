/* ================= AGENDA — events (meetings), the day view with hours, and drag between days ================= */
const EVCOLS = ['#0A84FF', '#64D2FF', '#30D158', '#FFD60A', '#FF9F0A', '#FF375F', '#BF5AF2', '#7D7AFF'];
const toMin = s => { const [h, m] = String(s || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const toHM = m => `${pad(Math.floor(clamp(m, 0, 1439) / 60))}:${pad(Math.round(clamp(m, 0, 1439) % 60))}`;
/* does something that starts on `base` and repeats with `rep` happen on `key`? */
function repOn(base, rep, key, skip) {
  if (!base || key < base || skip?.includes(key)) return false;
  if (!rep || rep === 'none') return key === base;
  const d = pd(key), b = pd(base), w = d.getDay();
  if (rep === 'daily') return true;
  if (rep === 'weekdays') return w >= 1 && w <= 5;
  if (rep === 'weekly') return w === b.getDay();
  if (rep === 'monthly') { const n = dim(d.getFullYear(), d.getMonth()); return d.getDate() === Math.min(b.getDate(), n); }
  return false;
}
const evOn = key => S.events.filter(e => repOn(e.d, e.rep, key, e.skip)).sort((a, b) => a.s.localeCompare(b.s));
const remsOn = key => typeof hasRem === 'function' ? S.pnotes.filter(n => hasRem(n) && repOn(n.rem.at.slice(0, 10), n.rem.rep, key)).sort((a, b) => a.rem.at.slice(11).localeCompare(b.rem.at.slice(11))) : [];
const evParts = () => ['mgrid', 'pday', 'upcoming', 'agenda'];

/* ---------- the day view (side sheet) ---------- */
const HPX = () => innerWidth < 760 ? 44 : 52;                     // pixels per hour
let DV = null;                                                     // { key, form: null | {kind, id, ...} }
function openDay(key) {
  DV = { key, form: null };
  openSheet(dayHTML(), sh => { sh.classList.add('dayv'); dvScroll(true); });
  sheetClosed = () => { DV = null; clearInterval(dvNowT); $('#sheet')?.classList.remove('dayv'); };
  clearInterval(dvNowT); dvNowT = setInterval(dvNow, 30000);
}
let dvNowT = 0;
function dvRender(keepScroll) {
  const sh = $('#sheet'); if (!sh || !DV) return;
  const b = $('.sh-b', sh), y = b?.scrollTop || 0;
  sh.innerHTML = dayHTML(); initSegs(sh, new Map(), true);
  if (keepScroll) $('.sh-b', sh).scrollTop = y; else dvScroll();
}
function dvScroll(first) {
  const b = $('#sheet .sh-b'), tl = $('#dvTl'); if (!b || !tl) return;
  const its = evOn(DV.key).map(e => toMin(e.s)).concat(remsOn(DV.key).map(n => toMin(n.rem.at.slice(11, 16))));
  const at = DV.key === tkey() ? new Date().getHours() * 60 + new Date().getMinutes() : its.length ? Math.min(...its) : 8 * 60, y = tl.offsetTop + at / 60 * HPX();
  /* keep the top of the day (add buttons, goals) in view if the moment we want is already on screen; otherwise put it a third of the way down */
  const top = y < b.clientHeight * .72 ? 0 : y - b.clientHeight * .32;
  b.scrollTo({ top: Math.max(0, top), behavior: first || reduced() ? 'auto' : 'smooth' });
}
function dvNow() {
  const n = $('#dvNow'); if (!n || !DV || DV.key !== tkey()) return;
  const d = new Date(), m = d.getHours() * 60 + d.getMinutes();
  n.style.top = m / 60 * HPX() + 'px'; n.querySelector('b').textContent = toHM(m);
  $$('#dvTl .tle').forEach(e => e.classList.toggle('live', +e.dataset.s <= m && +e.dataset.e > m));
}
/* lay overlapping items side by side */
function tlLayout(items) {
  items.sort((a, b) => a.s - b.s || b.e - a.e);
  let cl = [], end = -1; const out = [];
  const flush = () => { const nc = Math.max(...cl.map(i => i.col)) + 1; cl.forEach(i => i.nc = nc); out.push(...cl); cl = []; };
  for (const it of items) {
    if (it.s >= end && cl.length) flush();
    const used = cl.filter(o => o.e > it.s).map(o => o.col); let c = 0; while (used.includes(c)) c++;
    it.col = c; cl.push(it); end = Math.max(end, it.e);
  }
  if (cl.length) flush();
  return out;
}
function dayHTML() {
  const key = DV.key, d = pd(key), T = tkey(), isT = key === T, hp = HPX();
  const gs = goalsFor(key), dues = S.tickets.filter(t => t.due === key && t.status !== 'done'), wo = woOn(key), plan = S.gym.plan[d.getDay()];
  const items = tlLayout([
    ...evOn(key).map(e => ({ kind: 'ev', id: e.id, t: e.t, s: toMin(e.s), e: Math.max(toMin(e.s) + 15, toMin(e.e) || toMin(e.s) + 60), c: e.c || EVCOLS[0], rep: e.rep, n: e.n })),
    ...remsOn(key).map(n => { const s = toMin(n.rem.at.slice(11, 16)); return { kind: 'rem', id: n.id, t: ntitle(n), s, e: s + 30, c: n.c || '#FFD60A', rep: n.rem.rep }; }),
  ]);
  const now = new Date(), nm0 = now.getHours() * 60 + now.getMinutes();
  const f = DV.form;
  return `<div class="sh-h dvh"><div class="dvt"><b>${cap(fd(d, { weekday: 'long', day: 'numeric', month: 'long' }))}</b><span class="chip${isT ? ' acc' : ''}">${esc(relDay(key))}</span></div><span style="flex:1"></span>
      <span class="seg sm"><button data-a="dvNav" data-d="-1" aria-label="${L('Previous day', 'Día anterior')}">${ic('cl', 15)}</button>${isT ? '' : `<button data-a="dvNav" data-d="0">${L('Today', 'Hoy')}</button>`}<button data-a="dvNav" data-d="1" aria-label="${L('Next day', 'Día siguiente')}">${ic('cr', 15)}</button></span>
      <button class="btn sm ic ghost" data-a="closeSheet" aria-label="${L('Close', 'Cerrar')}">${ic('x', 18)}</button></div>
    <div class="sh-b dvb">
      <div class="row wrap" style="gap:8px"><button class="btn sm pri" data-a="evNew">${ic('plus', 15, '', 2.2)}${L('Event', 'Evento')}</button><button class="btn sm" data-a="evNew" data-kind="rem">${ic('bell', 15)}${L('Reminder', 'Recordatorio')}</button><span class="faint" style="font-size:12.5px;margin-left:auto">${L('Tap an hour to add something there', 'Pulsa una hora para añadir algo ahí')}</span></div>
      ${f ? evForm(f) : ''}
      <div class="dvall">
        <div class="dvsec">${ic('target', 14)}${L('Goals', 'Metas')}<span>${gs.filter(g => g.done).length}/${gs.length}</span></div>
        ${gs.map(g => `<div class="dvg${g.done ? ' done' : ''}"><button class="ck${g.done ? ' on' : ''}" data-a="dvGoal" data-id="${g.id}" aria-label="${g.done ? L('Mark as not done', 'Marcar como pendiente') : L('Mark as done', 'Marcar como hecha')}">${ic('check', 13, '', 3)}</button><span>${esc(g.text)}</span>${g.rec ? ic('repeat', 13) : ''}${g.target > 1 ? `<small>${g.count}/${g.target}</small>` : ''}</div>`).join('')}
        <form data-f="dvGoalAdd" class="addg sm"><input name="text" placeholder="${L('Add a goal for this day…', 'Añade una meta para este día…')}" autocomplete="off" maxlength="160" aria-label="${L('New goal', 'Nueva meta')}"><button class="btn sm ic pri" aria-label="${L('Add', 'Añadir')}">${ic('plus', 15, '', 2.4)}</button></form>
        ${dues.length || wo.length || (plan && plan !== 'Rest') ? `<div class="row wrap" style="gap:6px;margin-top:4px">${dues.map(t => `<button class="chip blue" data-a="openTk" data-id="${t.id}">${ic('ticket', 12)}${esc(tcode(t))} · ${esc(t.title)}</button>`).join('')}${wo.length ? wo.map(w => `<span class="chip acc">${ic('gym', 12)}${esc(wt(w.type))} · ${w.min} min</span>`).join('') : plan && plan !== 'Rest' && key >= T ? `<span class="chip">${ic('gym', 12)}${L('Plan', 'Plan')}: ${esc(wt(plan))}</span>` : ''}</div>` : ''}
      </div>
      <div class="tl" id="dvTl" style="height:${24 * hp}px">
        ${Array.from({ length: 24 }, (_, h) => `<div class="tlh" style="top:${h * hp}px"><span>${h ? pad(h) + ':00' : ''}</span></div>`).join('')}
        <div class="tlg" data-a="tlNew" aria-label="${L('Add at this time', 'Añadir a esta hora')}"></div>
        ${items.map(it => `<div class="tle ${it.kind}${it.e - it.s < 40 ? ' short' : ''}${isT && it.s <= nm0 && it.e > nm0 ? ' live' : ''}" data-s="${it.s}" data-e="${it.e}" data-kind="${it.kind}" data-id="${it.id}" style="top:${it.s / 60 * hp + 1}px;height:${Math.max(it.kind === 'rem' ? 24 : 22, (it.e - it.s) / 60 * hp - 2)}px;left:calc(52px + (100% - 56px) * ${it.col / it.nc});width:calc((100% - 56px) / ${it.nc} - 4px);--c:${it.c}" role="button" tabindex="0">
          <b>${it.kind === 'rem' ? ic('bell', 12) : ''}${esc(it.t)}${it.rep && it.rep !== 'none' ? ic('repeat', 11) : ''}</b><small>${toHM(it.s)}${it.kind === 'ev' ? '–' + toHM(it.e) : ''}${it.n ? ' · ' + esc(it.n) : ''}</small>${it.kind === 'ev' ? '<i class="rs" aria-hidden="true"></i>' : ''}</div>`).join('')}
        ${isT ? `<div class="tlnow" id="dvNow" style="top:${nm0 / 60 * hp}px"><b>${toHM(nm0)}</b></div>` : ''}
      </div>
    </div>`;
}
function evForm(f) {
  const rem = f.kind === 'rem';
  return `<form class="evf card" data-f="evSave" style="--c:${f.c || EVCOLS[0]}">
    <div class="seg sm" id="segEvK"><button type="button" class="${rem ? '' : 'on'}" data-a="evKind" data-v="ev">${ic('cal', 14)}${L('Event', 'Evento')}</button><button type="button" class="${rem ? 'on' : ''}" data-a="evKind" data-v="rem">${ic('bell', 14)}${L('Reminder', 'Recordatorio')}</button></div>
    <input class="in" name="t" value="${esc(f.t || '')}" placeholder="${rem ? L('What should I remind you of?', '¿Qué te recuerdo?') : L('Meeting, appointment, call…', 'Reunión, cita, llamada…')}" maxlength="140" autocomplete="off" required aria-label="${L('Title', 'Título')}">
    <div class="evr"><input class="in" type="date" name="d" value="${f.d || DV.key}" aria-label="${L('Date', 'Fecha')}"><input class="in" type="time" name="s" value="${f.s || '09:00'}" step="300" aria-label="${L('Starts', 'Empieza')}">${rem ? '' : `<span class="faint">–</span><input class="in" type="time" name="e" value="${f.e || '10:00'}" step="300" aria-label="${L('Ends', 'Termina')}">`}</div>
    <div class="evr"><select class="in" name="rep" aria-label="${L('Repeat', 'Repetir')}">${REPS().map(([v, n]) => `<option value="${v}"${(f.rep || 'none') === v ? ' selected' : ''}>${n}</option>`).join('')}</select>
      ${rem ? '' : `<div class="ncols evc" role="radiogroup" aria-label="${L('Colour', 'Color')}">${EVCOLS.map(c => `<button type="button" role="radio" aria-checked="${(f.c || EVCOLS[0]) === c}" class="${(f.c || EVCOLS[0]) === c ? 'on' : ''}" data-a="evCol" data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div><input type="hidden" name="c" value="${f.c || EVCOLS[0]}">`}</div>
    ${rem ? '' : `<input class="in" name="n" value="${esc(f.n || '')}" placeholder="${L('Notes, place or link (optional)', 'Notas, sitio o enlace (opcional)')}" maxlength="200" aria-label="${L('Notes', 'Notas')}">`}
    <div class="row" style="gap:8px">${f.id ? (f.rep && f.rep !== 'none' ? `<button type="button" class="btn sm ghost danger" data-a="evDel" data-all="0">${L('Delete this day', 'Borrar este día')}</button><button type="button" class="btn sm ghost danger" data-a="evDel" data-all="1">${L('Delete all', 'Borrar todos')}</button>` : `<button type="button" class="btn sm ghost danger" data-a="evDel" data-all="1">${rem ? L('Remove reminder', 'Quitar aviso') : L('Delete', 'Borrar')}</button>`) : ''}
      <span style="flex:1"></span><button type="button" class="btn sm ghost" data-a="evCancel">${L('Cancel', 'Cancelar')}</button><button class="btn sm pri">${f.id ? L('Save', 'Guardar') : L('Add', 'Añadir')}</button></div>
  </form>`;
}
A.dvNav = el => { const d = +el.dataset.d; DV.key = d ? ymd(addDays(pd(DV.key), d)) : tkey(); DV.form = null; U.sel = DV.key; U.calM = DV.key.slice(0, 7); dvRender(); refresh('mgrid', 'pday', 'mgoals'); const b = $('#sheet .sh-b'); if (b && !reduced()) b.animate([{ opacity: .3, transform: `translateX(${(d || 1) * 18}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: CB }); };
A.dayOpen = el => openDay(el.dataset.k || U.sel || tkey());
A.evNew = (el, e, at) => {
  const nowM = new Date().getHours() * 60 + new Date().getMinutes(), s = at ?? (DV.key === tkey() ? Math.ceil((nowM + 5) / 30) * 30 : 9 * 60);
  DV.form = { kind: el?.dataset?.kind === 'rem' ? 'rem' : 'ev', d: DV.key, s: toHM(s), e: toHM(Math.min(s + 60, 1439)), rep: 'none', c: EVCOLS[0] };
  dvRender(true); setTimeout(() => { const i = $('.evf [name=t]'); i?.focus(); i?.closest('.evf')?.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); }, 30);
};
A.tlNew = (el, e) => { if (DR.just || TLD.moved) return; const r = el.getBoundingClientRect(), m = Math.floor((e.clientY - r.top) / HPX() * 60 / 30) * 30; A.evNew(null, null, clamp(m, 0, 23 * 60 + 30)); };
A.evKind = el => { if (!DV.form) return; Object.assign(DV.form, evFormVals()); DV.form.kind = el.dataset.v; dvRender(true); $('.evf [name=t]')?.focus(); };
A.evCol = el => { const f = el.closest('form'); f.c.value = el.dataset.c; f.style.setProperty('--c', el.dataset.c); $$('.evc button', f).forEach(b => { b.classList.toggle('on', b === el); b.setAttribute('aria-checked', b === el); }); };
A.evCancel = () => { DV.form = null; dvRender(true); };
const evFormVals = () => { const f = $('.evf'); return f ? Object.fromEntries(new FormData(f)) : {}; };
A.tleOpen = el => {
  if (el.dataset.kind === 'rem') { const n = S.pnotes.find(x => x.id === el.dataset.id); if (!n) return; DV.form = { kind: 'rem', id: n.id, t: ntitle(n), d: n.rem.at.slice(0, 10), s: n.rem.at.slice(11, 16), rep: n.rem.rep, occ: DV.key }; }
  else { const e = S.events.find(x => x.id === el.dataset.id); if (!e) return; DV.form = { kind: 'ev', id: e.id, t: e.t, d: e.rep && e.rep !== 'none' ? DV.key : e.d, s: e.s, e: e.e, rep: e.rep, c: e.c, n: e.n, occ: DV.key }; }
  dvRender(true); setTimeout(() => $('.evf')?.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }), 30);
};
F.evSave = (f, v) => {
  const fm0 = DV.form; if (!fm0) return; if (!v.t?.trim()) { f.t.focus(); return; }
  const d = v.d || DV.key, s = v.s || '09:00';
  if (fm0.kind === 'rem') {
    let n = fm0.id && S.pnotes.find(x => x.id === fm0.id);
    if (!n) { n = newNote({ t: v.t.trim() }); S.pnotes.push(n); } else if (n.t || !n.b) n.t = v.t.trim();
    const at = `${d}T${s}`; n.rem = { at, rep: v.rep || 'none', fired: n.rem?.at === at ? n.rem.fired : null }; n.at = Date.now();
    toast(L(`Reminder · ${relDay(d)}, ${s}`, `Aviso · ${relDay(d).toLowerCase()}, ${s}`), 'bell');
  } else {
    let e = v.e || toHM(toMin(s) + 60); if (toMin(e) <= toMin(s)) e = toHM(Math.min(toMin(s) + 30, 1439));
    const ex = fm0.id && S.events.find(x => x.id === fm0.id);
    const o = { t: v.t.trim(), s, e, rep: v.rep || 'none', c: v.c || EVCOLS[0], n: (v.n || '').trim() };
    if (ex) { Object.assign(ex, o); if (!(ex.rep !== 'none' && d === fm0.occ)) ex.d = d; }   // editing one day of a series keeps the series start
    else S.events.push({ id: uid(), d, ...o });
    toast(ex ? L('Event saved', 'Evento guardado') : L(`Event added · ${relDay(d)}, ${s}`, `Evento añadido · ${relDay(d).toLowerCase()}, ${s}`), 'cal');
  }
  save(); DV.form = null; if (d !== DV.key && v.rep === 'none') DV.key = d; dvRender(true); refresh(...evParts()); if (typeof remBadge === 'function') remBadge();
  const sid = fm0.kind === 'rem' ? S.pnotes.find(x => x.rem?.at === `${d}T${s}` && (x.t === v.t.trim() || x.id === fm0.id))?.id : (fm0.id || S.events[S.events.length - 1].id);
  const it = sid && $(`#dvTl .tle[data-id="${sid}"]`), b = $('#sheet .sh-b');
  if (it && b) { b.scrollTo({ top: Math.max(0, it.offsetTop + $('#dvTl').offsetTop - b.clientHeight * .35), behavior: reduced() ? 'auto' : 'smooth' }); pop(it); }
};
A.evDel = el => {
  const f = DV.form; if (!f?.id) return; snapshot();
  if (f.kind === 'rem') { const n = S.pnotes.find(x => x.id === f.id); if (n) n.rem = null; toast(L('Reminder removed — the note stays', 'Aviso quitado: la nota se queda'), 'bell', { undo: true }); }
  else {
    const e = S.events.find(x => x.id === f.id);
    if (e && el.dataset.all !== '1') { (e.skip ||= []).push(f.occ || DV.key); toast(L('Removed from this day', 'Quitado de este día'), 'trash', { undo: true }); }
    else { S.events = S.events.filter(x => x.id !== f.id); toast(L('Event deleted', 'Evento borrado'), 'trash', { undo: true }); }
  }
  save(); DV.form = null; dvRender(true); refresh(...evParts());
};
A.dvGoal = el => { const g = goalsFor(DV.key).find(x => x.id === el.dataset.id); if (!g) return; setGoalCount(DV.key, g.id, g.done ? 0 : g.target); dvRender(true); refresh(...goalParts()); };
F.dvGoalAdd = (f, v) => { if (!v.text?.trim()) return; addGoal(DV.key, v.text); dvRender(true); refresh(...goalParts()); $('[data-f="dvGoalAdd"] input')?.focus(); };

/* ---------- move and stretch events on the timeline ---------- */
const TLD = { moved: false };
addEventListener('pointerdown', e => {
  const it = e.target.closest('#dvTl .tle'); if (!it || e.button !== 0) return;
  const rs = e.target.classList.contains('rs'), hp = HPX(), s0 = +it.dataset.s, e0 = +it.dataset.e, y0 = e.clientY, pid = e.pointerId, touch = e.pointerType === 'touch';
  let on = false, armed = !touch, s = s0, en = e0; TLD.moved = false;
  const lp = touch ? setTimeout(() => { armed = true; navigator.vibrate?.(8); it.classList.add('grab'); }, 260) : null;
  const mv = ev => {
    if (ev.pointerId !== pid) return; const dy = ev.clientY - y0;
    if (!on) { if (!armed) { if (Math.abs(dy) > 8) done(); return; } if (Math.abs(dy) < 5) return; on = true; TLD.moved = true; it.classList.add('grab'); }
    ev.preventDefault(); const dm = Math.round(dy / hp * 60 / 15) * 15;
    if (rs) { en = clamp(e0 + dm, s0 + 15, 1440); it.style.height = Math.max(22, (en - s0) / 60 * hp - 2) + 'px'; }
    else { const len = e0 - s0; s = clamp(s0 + dm, 0, 1440 - Math.min(len, 30)); en = Math.min(1440, s + len); it.style.top = s / 60 * hp + 1 + 'px'; }
    const sm = it.querySelector('small'); if (sm) sm.textContent = it.dataset.kind === 'rem' ? toHM(s) : `${toHM(s)}–${toHM(Math.min(en, 1439))}`;
  };
  const done = () => { clearTimeout(lp); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  const up = ev => {
    if (ev.pointerId !== pid) return; done(); it.classList.remove('grab');
    if (!on) { if (!e.target.closest('.rs')) A.tleOpen(it); return; }
    setTimeout(() => { TLD.moved = false; }, 60);
    if (it.dataset.kind === 'rem') { const n = S.pnotes.find(x => x.id === it.dataset.id); if (n) { const d = n.rem.rep && n.rem.rep !== 'none' ? n.rem.at.slice(0, 10) : DV.key; n.rem = { ...n.rem, at: `${d}T${toHM(s)}`, fired: null }; } }
    else { const x = S.events.find(o => o.id === it.dataset.id); if (x) { x.s = toHM(s); x.e = toHM(Math.min(en, 1439)); if (x.rep && x.rep !== 'none') toast(L('Time changed for every day of the series', 'Hora cambiada en todos los días de la serie'), 'repeat'); } }
    save(); dvRender(true); refresh(...evParts());
  };
  addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});
addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('#dvTl .tle')) { e.preventDefault(); A.tleOpen(e.target.closest('.tle')); } });

/* ---------- drag goals, events, reminders and due dates from one day to another in the month grid ---------- */
DROP.days = (id, to, ids) => {
  const [kind, from, xid] = id.split('|'); if (!to || from === to) { if (kind === 'g' && from === to) { const Lg = oneOffs(to), by = Object.fromEntries(Lg.map(g => [g.id, g])); const ord = ids.filter(i => i.startsWith('g|')).map(i => by[i.split('|')[2]]).filter(Boolean); if (ord.length === Lg.length) { S.goals[to] = ord; save(); } } refresh('mgrid'); return; }
  let what = '';
  if (kind === 'g') { const g = oneOffs(from).find(x => x.id === xid); if (g) { S.goals[from] = oneOffs(from).filter(x => x !== g); if (!S.goals[from].length) delete S.goals[from]; const Lg = (S.goals[to] ||= []), pos = ids.filter(i => i.startsWith('g|')).indexOf(id); Lg.splice(pos < 0 ? Lg.length : pos, 0, g); what = g.text; } }
  else if (kind === 'e') { const e = S.events.find(x => x.id === xid); if (e) { e.d = to; what = e.t; } }
  else if (kind === 'n') { const n = S.pnotes.find(x => x.id === xid); if (n?.rem) { n.rem = { ...n.rem, at: to + n.rem.at.slice(10), fired: null }; what = ntitle(n); } }
  else if (kind === 't') { const t = S.tickets.find(x => x.id === xid); if (t) { t.due = to; what = tcode(t); } }
  save(); U.sel = to; refresh('mgrid', 'pday', 'cal', 'goals', 'upcoming', 'rings'); if (DV) dvRender(true);
  if (what) toast(L(`“${what}” moved to ${relDay(to).toLowerCase()}`, `«${what}» movido a ${relDay(to).toLowerCase()}`), 'cal');
};

/* ---------- Today: a compact agenda of what has a time today ---------- */
P.agenda = () => {
  const k = tkey(), nm0 = new Date().getHours() * 60 + new Date().getMinutes();
  const its = [...evOn(k).map(e => ({ s: toMin(e.s), e: toMin(e.e), t: e.t, c: e.c, kind: 'ev' })), ...remsOn(k).map(n => { const s = toMin(n.rem.at.slice(11, 16)); return { s, e: s + 1, t: ntitle(n), c: n.c || '#FFD60A', kind: 'rem' }; })].sort((a, b) => a.s - b.s);
  const next = its.filter(i => i.e > nm0);
  return `<div class="card col-flex" data-part="agenda"><div class="ch"><h3>${ic('clock', 17)}${L('Today’s schedule', 'Agenda de hoy')}</h3><button class="btn sm" data-a="dayOpen" data-k="${k}">${ic('cal', 14)}${L('Open day', 'Ver día')}</button></div>
    ${its.length ? `<div class="agl">${its.map(i => `<div class="agi${i.e <= nm0 ? ' past' : i.s <= nm0 ? ' now' : ''}" style="--c:${i.c}"><span class="tm">${toHM(i.s)}</span><i></i><span class="tt">${i.kind === 'rem' ? ic('bell', 12) : ''}${esc(i.t)}</span>${i.kind === 'ev' ? `<span class="faint">${toHM(i.e)}</span>` : ''}</div>`).join('')}</div>
      <div class="faint" style="font-size:12.5px;margin-top:auto;padding-top:10px">${next.length ? L(`Next: ${esc(next[0].t)} at ${toHM(next[0].s)}`, `Lo siguiente: ${esc(next[0].t)} a las ${toHM(next[0].s)}`) : L('Nothing else with a time today.', 'No queda nada más con hora hoy.')}</div>`
    : `<div class="empty" style="padding:12px 6px">${L('No meetings or reminders with a time today.', 'Hoy no hay reuniones ni avisos con hora.')}</div>`}</div>`;
};
Object.assign(WIDGETS, {
  agenda: { p: 'agenda', tone: '#7D7AFF', ic: 'clock', n: ['Today’s schedule', 'Agenda de hoy'], d: ['Meetings and reminders with a time, in order', 'Reuniones y avisos con hora, en orden'], size: 'm', sizes: ['m', 'l'] },
});
setInterval(() => { if (cur === 'home' && $('[data-part="agenda"]')) refresh('agenda'); }, 60000);
