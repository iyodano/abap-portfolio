/* ================= NOTES & REMINDERS ================= */
const NCOLS = ['', '#FF9F0A', '#FFD60A', '#30D158', '#64D2FF', '#7D7AFF', '#BF5AF2', '#FF375F', '#AC8E68'];
const REPS = () => [['none', L('Once', 'Una vez')], ['daily', L('Every day', 'Cada día')], ['weekdays', L('Weekdays', 'Entre semana')], ['weekly', L('Every week', 'Cada semana')], ['monthly', L('Every month', 'Cada mes')]];
const repName = r => (REPS().find(x => x[0] === r) || ['', ''])[1].toLowerCase();
const remTime = r => new Date(r.at).getTime();
const remOpen = () => S.rem.filter(r => !r.done).sort((a, b) => a.at.localeCompare(b.at));
const remDue = () => remOpen().filter(r => remTime(r) <= Date.now());
const remWhen = r => `${relDay(r.at.slice(0, 10))}, ${fTime(new Date(r.at))}`;
const autoH = el => { if (!el) return; el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight + 2, innerHeight * .62) + 'px'; };
function defaultAt() { const d = new Date(); d.setMinutes(0, 0, 0); d.setHours(d.getHours() + 1); return localISO(d); }

PAGES.notes = {
  t: 'Notes', es: 'Notas', ic: 'note',
  render() { return `${P.nhead()}<div class="g nlay">${P.pnotes()}${P.rems()}</div>`; },
  mount() { autoH($('#pnQB')); },
};
P.nhead = () => {
  const n = S.pnotes.length, pend = remOpen().length, due = remDue().length;
  return `<div class="ph" data-part="nhead"><div><h1 data-reveal>${L('Notes', 'Notas')}</h1>
    <p>${L(`${n} note${n === 1 ? '' : 's'} · <b>${pend} reminder${pend === 1 ? '' : 's'}</b> to go`, `${n} nota${n === 1 ? '' : 's'} · <b>${pend} recordatorio${pend === 1 ? '' : 's'}</b> pendiente${pend === 1 ? '' : 's'}`)}${due ? ` · <b class="down">${L(`${due} overdue`, `${due} vencido${due === 1 ? '' : 's'}`)}</b>` : ''}</p></div>
    <div class="acts"><button class="btn" data-a="remNew">${ic('bell', 16)}${L('Reminder', 'Recordatorio')}</button><button class="btn pri" data-a="pnNew">${ic('plus', 17, '', 2.2)}${L('Note', 'Nota')}</button></div></div>`;
};

/* ---------- notes (Keep style) ---------- */
function noteBody(b, id) {
  return esc(b).split('\n').map((l, i) => {
    const m = l.match(/^\s*- \[( |x|X)\] ?(.*)$/);
    if (m) { const on = m[1] !== ' '; return `<div class="nck${on ? ' on' : ''}"><button class="ck${on ? ' on' : ''}" data-a="pnCk" data-id="${id}" data-i="${i}" aria-label="${on ? L('Untick', 'Desmarcar') : L('Tick', 'Marcar')}">${ic('check', 12, '', 3)}</button><span>${m[2]}</span></div>`; }
    return `<div class="nl">${l || '&nbsp;'}</div>`;
  }).join('');
}
const noteCard = n => `<article class="nt${n.c ? ' col' : ''}" style="${n.c ? `--nc:${n.c}` : ''}" data-a="pnOpen" data-id="${n.id}" data-flip="n-${n.id}" tabindex="0" role="button" aria-label="${esc(n.t || n.b.slice(0, 40))}">
  ${n.t ? `<h4>${esc(n.t)}</h4>` : ''}<div class="nbd">${noteBody(n.b, n.id)}</div>
  <div class="nfo"><span>${ago(n.at)}</span><button class="btn sm ic ghost npin${n.pin ? ' on' : ''}" data-a="pnPin" data-id="${n.id}" aria-label="${n.pin ? L('Unpin', 'Desfijar') : L('Pin', 'Fijar')}" title="${n.pin ? L('Unpin', 'Desfijar') : L('Pin to the top', 'Fijar arriba')}">${ic('pin', 15)}</button></div></article>`;
P.pnotes = () => {
  const q = (U.nq || '').trim().toLowerCase();
  const list = S.pnotes.filter(n => !q || `${n.t} ${n.b}`.toLowerCase().includes(q)).sort((a, b) => (b.pin - a.pin) || b.at - a.at);
  const pins = list.filter(n => n.pin), rest = list.filter(n => !n.pin);
  return `<div class="s8 ncol" data-part="pnotes">
    <form class="card nquick" data-f="pnQuick"><input name="t" placeholder="${L('Title', 'Título')}" maxlength="120" autocomplete="off" aria-label="${L('Title', 'Título')}">
      <textarea name="b" id="pnQB" rows="2" placeholder="${L('Take a note…  (start a line with “- [ ]” for a checklist)', 'Escribe una nota…  (empieza una línea con «- [ ]» para hacer una lista)')}" data-inp="pnQB" aria-label="${L('Note', 'Nota')}"></textarea>
      <div class="row end"><span class="faint" style="font-size:12.5px;margin-right:auto">${L('Ctrl+Enter to add', 'Ctrl+Enter para añadir')}</span><button class="btn sm pri">${ic('plus', 15, '', 2.2)}${L('Add note', 'Añadir nota')}</button></div></form>
    ${S.pnotes.length > 3 ? `<div class="nsearch">${ic('search', 16)}<input id="nSearch" data-inp="nSearch" value="${esc(U.nq || '')}" placeholder="${L('Search your notes…', 'Buscar en tus notas…')}" aria-label="${L('Search notes', 'Buscar notas')}"></div>` : ''}
    ${pins.length ? `<div class="nsec">${ic('pin', 14)}${L('Pinned', 'Fijadas')}</div><div class="ngrid">${pins.map(noteCard).join('')}</div>` : ''}
    ${rest.length ? `${pins.length ? `<div class="nsec">${L('Others', 'Otras')}</div>` : ''}<div class="ngrid">${rest.map(noteCard).join('')}</div>` : ''}
    ${!list.length ? `<div class="card"><div class="empty">${ic('note', 30)}${q ? L('No notes match your search.', 'Ninguna nota coincide con la búsqueda.') : L('Your notes will live here — ideas, lists, anything.', 'Aquí vivirán tus notas: ideas, listas, lo que sea.')}</div></div>` : ''}
  </div>`;
};
IN.pnQB = el => autoH(el);
IN.nSearch = el => { U.nq = el.value; clearTimeout(U.nqT); U.nqT = setTimeout(() => flip(document.body, () => { refresh('pnotes'); const s = $('#nSearch'); if (s) { s.focus(); s.setSelectionRange(s.value.length, s.value.length); } }), 140); };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && e.target.closest?.('[data-f="pnQuick"]')) { e.preventDefault(); e.target.form?.requestSubmit(); } });
F.pnQuick = (f, d) => {
  if (!d.t?.trim() && !d.b?.trim()) { f.b.focus(); return; }
  const n = { id: uid(), t: d.t.trim(), b: d.b.replace(/\s+$/, ''), c: '', pin: false, at: Date.now(), created: Date.now() };
  S.pnotes.push(n); save(); flip(document.body, () => refresh('pnotes', 'nhead', 'pnw')); pop($(`[data-flip="n-${n.id}"]`));
};
A.pnNew = () => { const n = { id: uid(), t: '', b: '', c: '', pin: false, at: Date.now(), created: Date.now() }; S.pnotes.push(n); openPNote(n.id, true); };
A.pnOpen = el => openPNote(el.dataset.id);
A.pnPin = el => { const n = S.pnotes.find(x => x.id === el.dataset.id); if (!n) return; n.pin = !n.pin; save(); flip(document.body, () => refresh('pnotes', 'pnw')); };
A.pnCk = el => {
  const n = S.pnotes.find(x => x.id === el.dataset.id); if (!n) return;
  const ls = n.b.split('\n'), i = +el.dataset.i; ls[i] = ls[i].replace(/- \[( |x|X)\]/, m => m.includes(' ]') ? '- [x]' : '- [ ]');
  n.b = ls.join('\n'); n.at = Date.now(); save(); refresh('pnotes', 'pnw'); pop($(`[data-a="pnCk"][data-id="${n.id}"][data-i="${i}"]`));
};
function openPNote(id, fresh) {
  const n = S.pnotes.find(x => x.id === id); if (!n) return;
  closeOverlays(); U.pnEd = id;
  const m = document.createElement('div'); m.id = 'modal'; m.className = 'glass wide pned' + (n.c ? ' col' : ''); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', L('Note', 'Nota'));
  if (n.c) m.style.setProperty('--nc', n.c);
  m.innerHTML = `<input class="pnt" id="pnT" placeholder="${L('Title', 'Título')}" maxlength="120" value="${esc(n.t)}" autocomplete="off">
    <textarea class="pnb" id="pnB" placeholder="${L('Note…  “- [ ]” at the start of a line makes a checklist', 'Nota…  «- [ ]» al principio de una línea crea una lista')}">${esc(n.b)}</textarea>
    <div class="pnf"><div class="ncols" role="radiogroup" aria-label="${L('Colour', 'Color')}">${NCOLS.map(c => `<button type="button" role="radio" aria-checked="${n.c === c}" data-a="pnCol" data-c="${c}" class="${n.c === c ? 'on' : ''}${c ? '' : ' none'}" style="${c ? `background:${c}` : ''}" aria-label="${c || L('No colour', 'Sin color')}"></button>`).join('')}</div>
      <span class="sp"></span><span class="faint pnsv" id="pnSv"></span>
      <button class="btn sm ic ghost${n.pin ? ' on' : ''}" data-a="pnPinEd" aria-pressed="${n.pin}" aria-label="${L('Pin', 'Fijar')}" title="${L('Pin to the top', 'Fijar arriba')}">${ic('pin', 16)}</button>
      <button class="btn sm ic ghost danger" data-a="pnDel" aria-label="${L('Delete note', 'Borrar nota')}" title="${L('Delete note', 'Borrar nota')}">${ic('trash', 16)}</button>
      <button class="btn sm pri" data-a="closeModal">${L('Done', 'Listo')}</button></div>`;
  document.body.appendChild(m); scrim(closeModal);
  const T = $('#pnT', m), B = $('#pnB', m);
  const sync = () => { n.t = T.value; n.b = B.value; n.at = Date.now(); save(); autoH(B); const sv = $('#pnSv'); if (sv) { sv.textContent = L('Saved', 'Guardado'); clearTimeout(sv._t); sv._t = setTimeout(() => { sv.textContent = ''; }, 1400); } };
  T.oninput = sync; B.oninput = sync;
  T.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); B.focus(); } };
  m._onClose = () => {
    U.pnEd = null;
    if (!n.t.trim() && !n.b.trim()) S.pnotes = S.pnotes.filter(x => x !== n);
    save(); if (cur === 'notes') flip(document.body, () => refresh('pnotes', 'nhead')); refresh('pnw');
  };
  autoH(B);
  if (!reduced()) m.animate([{ opacity: 0, transform: 'scale(.94)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 380, easing: CB });
  setTimeout(() => { const f = fresh || !n.t ? (n.b ? B : T) : B; f.focus(); if (f === B) B.setSelectionRange(B.value.length, B.value.length); }, 60);
}
const pnCur = () => S.pnotes.find(x => x.id === U.pnEd);
A.pnCol = el => { const n = pnCur(); if (!n) return; n.c = el.dataset.c; save(); const m = $('#modal'); m.classList.toggle('col', !!n.c); n.c ? m.style.setProperty('--nc', n.c) : m.style.removeProperty('--nc'); $$('.ncols button', m).forEach(b => { b.classList.toggle('on', b === el); b.setAttribute('aria-checked', b === el); }); pop(el); };
A.pnPinEd = el => { const n = pnCur(); if (!n) return; n.pin = !n.pin; save(); el.classList.toggle('on', n.pin); el.setAttribute('aria-pressed', n.pin); pop(el); };
A.pnDel = () => { const n = pnCur(); if (!n) return; snapshot(); S.pnotes = S.pnotes.filter(x => x !== n); U.pnEd = null; save(); closeModal(); toast(L('Note deleted', 'Nota borrada'), 'trash', { undo: true }); };

/* ---------- reminders ---------- */
function remPresets() {
  const d = new Date(), mk = (days, h, m = 0) => { const x = addDays(today(), days); x.setHours(h, m, 0, 0); return localISO(x); };
  const inH = new Date(d.getTime() + 36e5); inH.setSeconds(0, 0);
  const out = [[L('In 1 hour', 'En 1 hora'), localISO(inH)]];
  if (d.getHours() < 18) out.push([L('This evening', 'Esta tarde'), mk(0, 18)]);
  out.push([L('Tomorrow 9:00', 'Mañana 9:00'), mk(1, 9)]);
  const mon = (8 - today().getDay()) % 7 || 7; out.push([L('Monday 9:00', 'Lunes 9:00'), mk(mon, 9)]);
  return out;
}
const remItem = (r, mini) => {
  const over = !r.done && remTime(r) <= Date.now();
  return `<div class="ri${r.done ? ' done' : ''}${over ? ' over' : ''}" data-flip="r-${r.id}">
    <button class="ck${r.done ? ' on' : ''}" data-a="remDone" data-id="${r.id}" aria-label="${r.done ? L('Mark as pending', 'Marcar como pendiente') : L('Done', 'Hecho')}">${ic('check', 14, '', 3)}</button>
    <div class="rt" data-a="remEdit" data-id="${r.id}" role="button" tabindex="0"><div>${esc(r.t)}</div><small>${ic(over ? 'bell' : 'clock', 12)}${remWhen(r)}${r.rep !== 'none' ? ` · ${ic('repeat', 12)}${repName(r.rep)}` : ''}</small></div>
    ${mini ? '' : `<button class="btn sm ic ghost" data-a="remMenu" data-id="${r.id}" aria-label="${L('More', 'Más')}">${ic('more', 16)}</button>`}</div>`;
};
const remGroup = (title, list, cls = '') => list.length ? `<div class="rg2${cls ? ' ' + cls : ''}"><div class="rgh">${title}<span>${list.length}</span></div>${list.map(r => remItem(r)).join('')}</div>` : '';
P.rems = () => {
  const now = Date.now(), T = tkey(), open = remOpen();
  const over = open.filter(r => remTime(r) <= now), td = open.filter(r => remTime(r) > now && r.at.slice(0, 10) === T), up = open.filter(r => r.at.slice(0, 10) > T);
  const done = S.rem.filter(r => r.done).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
  return `<div class="s4 rcol" data-part="rems"><div class="card">
    <div class="ch"><h3>${ic('bell', 17)}${L('Reminders', 'Recordatorios')}</h3>${notifChip()}</div>
    <form data-f="remQuick" class="rq"><input class="in" name="t" placeholder="${L('Remind me to…', 'Recuérdame…')}" maxlength="140" autocomplete="off" aria-label="${L('Reminder', 'Recordatorio')}">
      <div class="rqp">${remPresets().map(([n, v]) => `<button type="button" class="chip" data-a="remPre" data-v="${v}">${n}</button>`).join('')}</div>
      <div class="rqr"><input class="in sm" type="datetime-local" name="at" id="remAt" value="${defaultAt()}" aria-label="${L('When', 'Cuándo')}"><select class="in sm" name="rep" aria-label="${L('Repeat', 'Repetir')}">${REPS().map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select><button class="btn sm pri" aria-label="${L('Add reminder', 'Añadir recordatorio')}">${ic('plus', 15, '', 2.4)}</button></div></form>
    ${remGroup(L('Overdue', 'Vencidos'), over, 'over')}${remGroup(L('Today', 'Hoy'), td)}${remGroup(L('Coming up', 'Próximos'), up)}
    ${!open.length ? `<div class="empty">${ic('bell', 28)}${L('No reminders pending.', 'No tienes recordatorios pendientes.')}</div>` : ''}
    ${done.length ? `<details class="rdone"><summary>${L(`${done.length} done`, `${done.length} hecho${done.length === 1 ? '' : 's'}`)}</summary>${done.map(r => remItem(r)).join('')}</details>` : ''}
  </div></div>`;
};
A.remPre = el => { const i = el.form?.querySelector('[name=at]') || $('#remAt'); if (i) { i.value = el.dataset.v; pop(el); } $$('.rqp .chip').forEach(c => c.classList.toggle('acc', c === el)); el.form?.t?.focus(); };
F.remQuick = (f, d) => {
  if (!d.t?.trim()) { f.t.focus(); return; }
  const at = d.at || defaultAt();
  const r = { id: uid(), t: d.t.trim(), at, rep: d.rep || 'none', done: false };
  S.rem.push(r); save(); remRefresh(true);
  const nf = document.querySelector('[data-f="remQuick"] [name=t]'); if (nf) { nf.value = ''; nf.focus(); }
  toast(L(`Reminder set · ${remWhen(r)}`, `Recordatorio · ${remWhen(r)}`), 'bell');
  if (notifState() === 'default') setTimeout(() => toast(L('Turn on notifications to get an alert even in another tab', 'Activa las notificaciones para que te avise aunque estés en otra pestaña'), 'info'), 1600);
};
function remRefresh(anim) { const f = () => refresh('rems', 'nhead', 'remw', 'upcoming'); anim ? flip(document.body, f) : f(); remBadge(); }
function nextOcc(r) {
  const d = new Date(r.at);
  do {
    if (r.rep === 'daily') d.setDate(d.getDate() + 1);
    else if (r.rep === 'weekdays') { do d.setDate(d.getDate() + 1); while (d.getDay() === 0 || d.getDay() === 6); }
    else if (r.rep === 'weekly') d.setDate(d.getDate() + 7);
    else if (r.rep === 'monthly') d.setMonth(d.getMonth() + 1);
    else break;
  } while (d.getTime() <= Date.now());
  return localISO(d);
}
A.remDone = el => {
  const r = S.rem.find(x => x.id === el.dataset.id); if (!r) return;
  if (!r.done && r.rep !== 'none') { r.at = nextOcc(r); r.fired = null; save(); remRefresh(true); toast(L(`Done · next: ${remWhen(r)}`, `Hecho · el siguiente: ${remWhen(r)}`), 'repeat'); return; }
  r.done = !r.done; if (!r.done && remTime(r) <= Date.now()) r.fired = r.at; save(); remRefresh(true);
  if (r.done) { pop($(`[data-a="remDone"][data-id="${r.id}"]`)); if (!remOpen().length) confetti(el); }
};
A.remNew = () => remModal();
A.remEdit = el => remModal(S.rem.find(x => x.id === el.dataset.id));
function remModal(r) {
  const at = r?.at || defaultAt();
  modal(r ? L('Edit reminder', 'Editar recordatorio') : L('New reminder', 'Nuevo recordatorio'), `
    <label class="f">${L('What?', '¿Qué?')}<input class="in" name="t" value="${esc(r?.t || '')}" required maxlength="140" placeholder="${L('e.g. Call the dentist', 'p. ej. Llamar al dentista')}"></label>
    <div class="rqp">${remPresets().map(([n, v]) => `<button type="button" class="chip" data-a="remPre" data-v="${v}">${n}</button>`).join('')}</div>
    <div class="grid2"><label class="f">${L('When', 'Cuándo')}<input class="in" type="datetime-local" name="at" value="${at}" required></label>
    <label class="f">${L('Repeat', 'Repetir')}<select class="in" name="rep">${REPS().map(([v, n]) => `<option value="${v}"${(r?.rep || 'none') === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>`, {
    submit: r ? L('Save', 'Guardar') : L('Add reminder', 'Añadir recordatorio'), onSubmit: v => {
      if (!v.t.trim() || !v.at) return false;
      if (r) { const moved = r.at !== v.at; Object.assign(r, { t: v.t.trim(), at: v.at, rep: v.rep }); if (moved) { r.fired = null; r.done = false; } }
      else S.rem.push({ id: uid(), t: v.t.trim(), at: v.at, rep: v.rep, done: false });
      save(); remRefresh(true); toast(r ? L('Reminder updated', 'Recordatorio actualizado') : L('Reminder set', 'Recordatorio creado'), 'bell');
    }
  });
}
function snooze(r, ms, abs) { r.at = abs || localISO(new Date(Date.now() + ms)); r.fired = null; r.done = false; save(); remRefresh(true); toast(L(`Snoozed until ${remWhen(r)}`, `Pospuesto a ${remWhen(r)}`), 'clock'); }
function gcalUrl(r) {
  const d = new Date(r.at), e = new Date(d.getTime() + 15 * 6e4), f = x => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const rr = { daily: 'RRULE:FREQ=DAILY', weekdays: 'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', weekly: 'RRULE:FREQ=WEEKLY', monthly: 'RRULE:FREQ=MONTHLY' }[r.rep];
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(r.t)}&dates=${f(d)}/${f(e)}&details=${encodeURIComponent(L('From your Daily Planner', 'Desde tu Daily Planner'))}${rr ? '&recur=' + encodeURIComponent(rr) : ''}`;
}
A.remMenu = el => {
  const r = S.rem.find(x => x.id === el.dataset.id); if (!r) return;
  const tm = (() => { const x = addDays(today(), 1); x.setHours(9, 0, 0, 0); return localISO(x); })();
  menu(el, [{ h: r.t, s: remWhen(r) },
    { ic: 'edit', t: L('Edit', 'Editar'), fn: () => remModal(r) },
    { ic: 'clock', t: L('Snooze 10 minutes', 'Posponer 10 minutos'), fn: () => snooze(r, 6e5) },
    { ic: 'clock', t: L('Snooze 1 hour', 'Posponer 1 hora'), fn: () => snooze(r, 36e5) },
    { ic: 'cal', t: L('Tomorrow at 9:00', 'Mañana a las 9:00'), fn: () => snooze(r, 0, tm) },
    '-',
    { ic: 'link', t: L('Add to Google Calendar', 'Añadir a Google Calendar'), fn: () => open(gcalUrl(r), '_blank', 'noopener') },
    '-',
    { ic: 'trash', t: L('Delete', 'Borrar'), fn: () => { snapshot(); S.rem = S.rem.filter(x => x !== r); save(); remRefresh(true); toast(L('Reminder deleted', 'Recordatorio borrado'), 'trash', { undo: true }); } }]);
};

/* ---------- notifications ---------- */
const notifState = () => !('Notification' in window) ? 'unsupported' : Notification.permission;
function notifBtn() {
  const s = notifState();
  if (s === 'default') return `<button class="btn" data-a="notifOn">${ic('bell', 16)}${L('Turn on alerts', 'Activar avisos')}</button>`;
  if (s === 'denied') return `<button class="btn ghost" data-a="notifHelp">${ic('info', 16)}${L('Alerts blocked', 'Avisos bloqueados')}</button>`;
  return '';
}
function notifChip() {
  const s = notifState();
  return s === 'granted' ? `<span class="chip acc" title="${L('You will get an alert while the planner is open, even in another tab', 'Te avisará mientras el planner esté abierto, aunque sea en otra pestaña')}">${ic('bell', 12)}${L('Alerts on', 'Avisos activos')}</span>`
    : s === 'unsupported' ? `<button class="chip" data-a="notifHelp">${ic('info', 12)}${L('No alerts here', 'Sin avisos aquí')}</button>`
      : `<button class="chip orange" data-a="${s === 'denied' ? 'notifHelp' : 'notifOn'}">${ic('bell', 12)}${s === 'denied' ? L('Alerts blocked', 'Avisos bloqueados') : L('Turn on alerts', 'Activar avisos')}</button>`;
}
let SWR = null;
function swReg() {
  if (SWR) return SWR;
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return (SWR = Promise.resolve(null));
  SWR = navigator.serviceWorker.register('planner-sw.js', { scope: './planner' }).then(() => navigator.serviceWorker.ready).catch(e => { console.warn('[planner] sw', e); return null; });
  return SWR;
}
async function showNotif(title, body, tag, data) {
  const opts = { body, tag, data, icon: 'assets/img/planner-192.png', badge: 'assets/img/planner-192.png', renotify: true };
  try { const reg = await swReg(); if (reg?.showNotification) { await reg.showNotification(title, opts); return true; } } catch (e) { console.warn(e); }
  try { new Notification(title, opts); return true; } catch { return false; }
}
A.notifOn = async () => {
  if (notifState() === 'unsupported') return A.notifHelp();
  const p = await Notification.requestPermission();
  remRefresh(); refresh('nhead', 'setnotif');
  if (p === 'granted') { await swReg(); showNotif(L('Alerts are on ✓', 'Avisos activados ✓'), L('This is how your reminders will look.', 'Así te llegarán los recordatorios.'), 'dp-test', {}); toast(L('Alerts on', 'Avisos activados'), 'bell'); }
  else if (p === 'denied') A.notifHelp();
};
A.notifHelp = () => modal(L('Reminder alerts', 'Avisos de recordatorios'), `<div class="prose">${notifState() === 'unsupported'
  ? `<p>${L('This browser can’t show alerts for web pages. On iPhone and iPad, add the planner to your Home Screen (Share → Add to Home Screen) and open it from there.', 'Este navegador no puede mostrar avisos de páginas web. En iPhone y iPad, añade el planner a la pantalla de inicio (Compartir → Añadir a pantalla de inicio) y ábrelo desde ahí.')}</p>`
  : `<p>${L('Alerts are blocked for this site. Click the padlock or the settings icon next to the address, allow <b>Notifications</b> and reload the page.', 'Los avisos están bloqueados para esta web. Pulsa el candado o el icono de ajustes junto a la dirección, permite <b>Notificaciones</b> y recarga la página.')}</p>`}
  <p class="faint">${L('Alerts arrive while the planner is open on that device, even in a background tab or minimised. For alerts with everything closed, use “Add to Google Calendar” in a reminder’s menu.', 'Los avisos llegan mientras el planner esté abierto en ese dispositivo, aunque sea en otra pestaña o minimizado. Para avisos con todo cerrado, usa «Añadir a Google Calendar» en el menú del recordatorio.')}</p></div>`, { submit: L('Got it', 'Entendido'), onSubmit: () => { } });

/* checks every 15 s (and when you come back to the tab): due reminders alert once */
function remTick() {
  const now = Date.now(); let fired = 0;
  for (const r of S.rem) {
    if (r.done || r.fired === r.at) continue;
    const t = remTime(r); if (isNaN(t) || t > now) continue;
    r.fired = r.at; fired++;
    if (now - t < 2 * 36e5) remAlert(r);
  }
  if (fired) { save(); remRefresh(); }
  remBadge();
}
function remAlert(r) {
  beep(); toast(`${L('Reminder', 'Recordatorio')}: ${r.t}`, 'bell');
  if (notifState() === 'granted' && (document.hidden || !document.hasFocus())) showNotif('⏰ ' + r.t, remWhen(r), 'rem-' + r.id, { id: r.id });
}
function remBadge() {
  const b = $('#rail [data-go="notes"]'); if (!b || !S?.rem) return;
  const n = remDue().length; let s = b.querySelector('.rbadge');
  if (!n) { s?.remove(); return; }
  if (!s) { s = document.createElement('span'); s.className = 'rbadge'; b.append(s); }
  s.textContent = n > 9 ? '9+' : n;
}
setInterval(() => { if (typeof S !== 'undefined' && S?.rem) remTick(); }, 15000);
addEventListener('visibilitychange', () => { if (!document.hidden && typeof S !== 'undefined' && S?.rem) remTick(); });
addEventListener('focus', () => { if (typeof S !== 'undefined' && S?.rem) remTick(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data?.type === 'rem') go('notes'); });
setTimeout(() => { if (notifState() === 'granted') swReg(); if (typeof S !== 'undefined' && S?.rem) remTick(); }, 2500);

/* ---------- Today widgets: reminders and pinned notes ---------- */
P.remw = () => {
  const open = remOpen().slice(0, 4), due = remDue().length;
  return `<div class="card col-flex" data-part="remw"><div class="ch"><h3>${ic('bell', 17)}${L('Reminders', 'Recordatorios')}</h3><span class="r">${due ? `<span class="chip red">${L(`${due} overdue`, `${due} vencido${due === 1 ? '' : 's'}`)}</span>` : ''}<a class="lnk" href="#notes" data-go="notes">${L('All', 'Todos')} ${ic('right', 14)}</a></span></div>
    ${open.length ? `<div class="rlw">${open.map(r => remItem(r, true)).join('')}</div>` : `<div class="empty" style="padding:12px 6px">${L('Nothing to remember. Enjoy it.', 'Nada que recordar. Disfrútalo.')}</div>`}
    <form data-f="remQuick" class="rq mini push"><input class="in sm" name="t" placeholder="${L('Remind me to…', 'Recuérdame…')}" maxlength="140" autocomplete="off" aria-label="${L('Reminder', 'Recordatorio')}"><input class="in sm" type="datetime-local" name="at" value="${defaultAt()}" aria-label="${L('When', 'Cuándo')}"><button class="btn sm ic pri" aria-label="${L('Add reminder', 'Añadir recordatorio')}">${ic('plus', 15, '', 2.4)}</button></form>
  </div>`;
};
P.pnw = () => {
  const list = S.pnotes.slice().sort((a, b) => (b.pin - a.pin) || b.at - a.at).slice(0, 3);
  return `<div class="card col-flex" data-part="pnw"><div class="ch"><h3>${ic('note', 17)}${L('Notes', 'Notas')}</h3><a class="lnk" href="#notes" data-go="notes">${L('All notes', 'Todas')} ${ic('right', 14)}</a></div>
    ${list.length ? `<div class="pnwl">${list.map(noteCard).join('')}</div>` : `<div class="empty">${L('No notes yet.', 'Aún no hay notas.')}<br><button class="btn sm" style="margin-top:10px" data-a="pnNew">${L('Write one', 'Escribir una')}</button></div>`}
  </div>`;
};
Object.assign(WIDGETS, {
  reminders: { p: 'remw', tone: '#FFD60A', ic: 'bell', n: ['Reminders', 'Recordatorios'], d: ['What’s due, and a quick way to add more', 'Lo que toca y una forma rápida de añadir más'], size: 'm', sizes: ['m', 'l', 'xl'] },
  pnotes: { p: 'pnw', tone: '#FF9F0A', ic: 'note', n: ['Notes', 'Notas'], d: ['Your pinned and latest notes', 'Tus notas fijadas y las últimas'], size: 'm', sizes: ['m', 'l', 'xl'] },
});
