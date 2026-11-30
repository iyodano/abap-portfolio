/* ================= NOTES — Keep-style notes; any note can become a reminder ================= */
const NCOLS = ['', '#FF9F0A', '#FFD60A', '#30D158', '#64D2FF', '#7D7AFF', '#BF5AF2', '#FF375F', '#AC8E68'];
const REPS = () => [['none', L('Once', 'Una vez')], ['daily', L('Every day', 'Cada día')], ['weekdays', L('Weekdays', 'Entre semana')], ['weekly', L('Every week', 'Cada semana')], ['monthly', L('Every month', 'Cada mes')]];
const repName = r => (REPS().find(x => x[0] === r) || ['', ''])[1].toLowerCase();
const hasRem = n => !!n?.rem?.at;
const remT = n => new Date(n.rem.at).getTime();
const remNotes = () => S.pnotes.filter(hasRem).sort((a, b) => a.rem.at.localeCompare(b.rem.at));
const remDue = () => remNotes().filter(n => remT(n) <= Date.now());
const remWhen = n => `${relDay(n.rem.at.slice(0, 10))}, ${fTime(new Date(n.rem.at))}`;
const ntitle = n => n.t || (n.b || '').split('\n').find(l => l.trim())?.replace(/^\s*- \[[ xX]\] ?/, '') || L('Note', 'Nota');
const autoH = el => { if (!el) return; el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight + 2, innerHeight * .62) + 'px'; };
function defaultAt() { const d = new Date(); d.setMinutes(0, 0, 0); d.setHours(d.getHours() + 1); return localISO(d); }
const newNote = (o = {}) => ({ id: uid(), t: '', b: '', c: '', pin: false, at: Date.now(), created: Date.now(), rem: null, ...o });

PAGES.notes = {
  t: 'Notes', es: 'Notas', ic: 'note',
  render() { return `${P.nhead()}${P.pnotes()}`; },
  mount() { autoH($('#pnQB')); },
};
P.nhead = () => {
  const n = S.pnotes.length, r = remNotes().length, due = remDue().length;
  return `<div class="ph" data-part="nhead"><div><h1 data-reveal>${L('Notes', 'Notas')}</h1>
    <p>${L(`${n} note${n === 1 ? '' : 's'} · <b>${r} with a reminder</b>`, `${n} nota${n === 1 ? '' : 's'} · <b>${r} con aviso</b>`)}${due ? ` · <b class="down">${L(`${due} overdue`, `${due} vencido${due === 1 ? '' : 's'}`)}</b>` : ''}</p></div>
    <div class="acts">${notifChip()}<button class="btn" data-a="pnNewRem">${ic('bell', 16)}${L('With a reminder', 'Con aviso')}</button><button class="btn pri" data-a="pnNewBtn">${ic('plus', 17, '', 2.2)}${L('Note', 'Nota')}</button></div></div>`;
};

/* ---------- note cards ---------- */
function noteBody(b, id) {
  return esc(b).split('\n').map((l, i) => {
    const m = l.match(/^\s*- \[( |x|X)\] ?(.*)$/);
    if (m) { const on = m[1] !== ' '; return `<div class="nck${on ? ' on' : ''}"><button class="ck${on ? ' on' : ''}" data-a="pnCk" data-id="${id}" data-i="${i}" aria-label="${on ? L('Untick', 'Desmarcar') : L('Tick', 'Marcar')}">${ic('check', 12, '', 3)}</button><span>${m[2]}</span></div>`; }
    return `<div class="nl">${l || '&nbsp;'}</div>`;
  }).join('');
}
const remChip = n => { const over = remT(n) <= Date.now(); return `<button class="nrem${over ? ' over' : ''}" data-a="remMenu" data-id="${n.id}" title="${L('Reminder options', 'Opciones del aviso')}">${ic(over ? 'bell' : 'clock', 12)}<span>${remWhen(n)}</span>${n.rem.rep !== 'none' ? ic('repeat', 12) : ''}</button>`; };
const noteCard = n => `<article class="nt${n.c ? ' col' : ''}${hasRem(n) && remT(n) <= Date.now() ? ' due' : ''}" style="${n.c ? `--nc:${n.c}` : ''}" data-a="pnOpen" data-id="${n.id}" data-flip="n-${n.id}" tabindex="0" role="button" aria-label="${esc(ntitle(n))}">
  ${n.t ? `<h4>${esc(n.t)}</h4>` : ''}${n.b ? `<div class="nbd">${noteBody(n.b, n.id)}</div>` : ''}
  ${hasRem(n) ? `<div class="nwr">${remChip(n)}<button class="btn sm ic ghost nok" data-a="remDone" data-id="${n.id}" title="${L('Reminder done', 'Aviso hecho')}" aria-label="${L('Reminder done', 'Aviso hecho')}">${ic('check', 14, '', 2.4)}</button></div>` : ''}
  <div class="nfo"><span>${ago(n.at)}</span><span class="sp"></span>
    <button class="btn sm ic ghost nbell${hasRem(n) ? ' on' : ''}" data-a="remSet" data-id="${n.id}" title="${hasRem(n) ? L('Change the reminder', 'Cambiar el aviso') : L('Turn into a reminder', 'Convertir en recordatorio')}" aria-label="${L('Reminder', 'Recordatorio')}">${ic('bell', 15)}</button>
    <button class="btn sm ic ghost npin${n.pin ? ' on' : ''}" data-a="pnPin" data-id="${n.id}" aria-label="${n.pin ? L('Unpin', 'Desfijar') : L('Pin', 'Fijar')}" title="${n.pin ? L('Unpin', 'Desfijar') : L('Pin to the top', 'Fijar arriba')}">${ic('pin', 15)}</button></div></article>`;
const remRow = (id, at, rep, open) => `<div class="nremrow${open ? '' : ' hide'}" id="${id}">
  <div class="rqp">${remPresets().map(([n, v]) => `<button type="button" class="chip" data-a="remPre" data-v="${v}">${n}</button>`).join('')}</div>
  <div class="rqr"><input class="in sm" type="datetime-local" name="at" value="${at || ''}" aria-label="${L('When', 'Cuándo')}"><select class="in sm" name="rep" aria-label="${L('Repeat', 'Repetir')}">${REPS().map(([v, n]) => `<option value="${v}"${(rep || 'none') === v ? ' selected' : ''}>${n}</option>`).join('')}</select></div></div>`;
P.pnotes = () => {
  const q = (U.nq || '').trim().toLowerCase();
  const list = S.pnotes.filter(n => !q || `${n.t} ${n.b}`.toLowerCase().includes(q));
  const rems = list.filter(hasRem).sort((a, b) => a.rem.at.localeCompare(b.rem.at));
  const rest = list.filter(n => !hasRem(n)).sort((a, b) => b.at - a.at), pins = rest.filter(n => n.pin), others = rest.filter(n => !n.pin);
  const grid = (title, icn, l, cls = '') => l.length ? `<div class="nsec${cls}">${icn ? ic(icn, 14) : ''}${title}<span>${l.length}</span></div><div class="ngrid">${l.map(noteCard).join('')}</div>` : '';
  return `<div class="ncol" data-part="pnotes">
    <form class="card nquick" data-f="pnQuick"><input name="t" placeholder="${L('Title', 'Título')}" maxlength="120" autocomplete="off" aria-label="${L('Title', 'Título')}">
      <textarea name="b" id="pnQB" rows="2" placeholder="${L('Take a note…  (start a line with “- [ ]” for a checklist)', 'Escribe una nota…  (empieza una línea con «- [ ]» para hacer una lista)')}" data-inp="pnQB" aria-label="${L('Note', 'Nota')}"></textarea>
      ${remRow('qRem', '', 'none', U.qRem)}
      <div class="row"><button type="button" class="btn sm ghost${U.qRem ? ' on' : ''}" data-a="qRemTog">${ic('bell', 15)}${U.qRem ? L('No reminder', 'Sin aviso') : L('Remind me', 'Recuérdamelo')}</button><span class="faint hide-m" style="font-size:12.5px;margin-left:auto">${L('Ctrl+Enter to add', 'Ctrl+Enter para añadir')}</span><button class="btn sm pri">${ic('plus', 15, '', 2.2)}${L('Add', 'Añadir')}</button></div></form>
    ${S.pnotes.length > 3 ? `<div class="nsearch">${ic('search', 16)}<input id="nSearch" data-inp="nSearch" value="${esc(U.nq || '')}" placeholder="${L('Search your notes…', 'Buscar en tus notas…')}" aria-label="${L('Search notes', 'Buscar notas')}"></div>` : ''}
    ${grid(L('With a reminder', 'Con aviso'), 'bell', rems, ' rem')}${grid(L('Pinned', 'Fijadas'), 'pin', pins)}${grid(pins.length || rems.length ? L('Others', 'Otras') : L('Notes', 'Notas'), '', others)}
    ${!list.length ? `<div class="card"><div class="empty">${ic('note', 30)}${q ? L('No notes match your search.', 'Ninguna nota coincide con la búsqueda.') : L('Your notes live here — ideas, lists, anything. Tap the bell on any note to be reminded of it.', 'Aquí viven tus notas: ideas, listas, lo que sea. Pulsa la campana de cualquier nota para que te la recuerde.')}</div></div>` : ''}
  </div>`;
};
IN.pnQB = el => autoH(el);
IN.nSearch = el => { U.nq = el.value; clearTimeout(U.nqT); U.nqT = setTimeout(() => flip(document.body, () => { refresh('pnotes'); const s = $('#nSearch'); if (s) { s.focus(); s.setSelectionRange(s.value.length, s.value.length); } }), 140); };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && e.target.closest?.('[data-f="pnQuick"],[data-f="pnwQuick"]')) { e.preventDefault(); e.target.form?.requestSubmit(); } });
A.qRemTog = el => {
  U.qRem = !U.qRem; const row = $('#qRem'); row.classList.toggle('hide', !U.qRem);
  const at = row.querySelector('[name=at]'); if (U.qRem && !at.value) at.value = defaultAt(); if (!U.qRem) at.value = '';
  el.classList.toggle('on', U.qRem); el.innerHTML = `${ic('bell', 15)}${U.qRem ? L('No reminder', 'Sin aviso') : L('Remind me', 'Recuérdamelo')}`;
};
F.pnQuick = (f, d) => {
  if (!d.t?.trim() && !d.b?.trim()) { f.b.focus(); return; }
  const n = newNote({ t: d.t.trim(), b: d.b.replace(/\s+$/, ''), rem: U.qRem && d.at ? { at: d.at, rep: d.rep || 'none', fired: null } : null });
  S.pnotes.push(n); U.qRem = false; save(); notesRefresh(true); pop($(`[data-flip="n-${n.id}"]`));
  if (n.rem) remToast(n);
};
A.pnNewBtn = () => A.pnNew();
A.pnNewRem = () => A.pnNew(true);
A.pnNew = withRem => { const n = newNote(withRem ? { rem: { at: defaultAt(), rep: 'none', fired: null } } : {}); S.pnotes.push(n); openPNote(n.id, true); };
A.pnOpen = el => openPNote(el.dataset.id);
A.pnPin = el => { const n = S.pnotes.find(x => x.id === el.dataset.id); if (!n) return; n.pin = !n.pin; save(); flip(document.body, () => refresh('pnotes', 'pnw')); };
A.pnCk = el => {
  const n = S.pnotes.find(x => x.id === el.dataset.id); if (!n) return;
  const ls = n.b.split('\n'), i = +el.dataset.i; ls[i] = ls[i].replace(/- \[( |x|X)\]/, m => m.includes(' ]') ? '- [x]' : '- [ ]');
  n.b = ls.join('\n'); n.at = Date.now(); save(); refresh('pnotes', 'pnw'); pop($(`[data-a="pnCk"][data-id="${n.id}"][data-i="${i}"]`));
};
function notesRefresh(anim) { const f = () => refresh('pnotes', 'nhead', 'pnw', 'upcoming'); anim ? flip(document.body, f) : f(); remBadge(); }

/* ---------- the note editor (with its reminder row) ---------- */
function openPNote(id, fresh) {
  const n = S.pnotes.find(x => x.id === id); if (!n) return;
  closeOverlays(); U.pnEd = id;
  const m = document.createElement('div'); m.id = 'modal'; m.className = 'glass wide pned' + (n.c ? ' col' : ''); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', L('Note', 'Nota'));
  if (n.c) m.style.setProperty('--nc', n.c);
  m.innerHTML = `<input class="pnt" id="pnT" placeholder="${L('Title', 'Título')}" maxlength="120" value="${esc(n.t)}" autocomplete="off">
    <textarea class="pnb" id="pnB" placeholder="${L('Note…  “- [ ]” at the start of a line makes a checklist', 'Nota…  «- [ ]» al principio de una línea crea una lista')}">${esc(n.b)}</textarea>
    ${remRow('edRem', n.rem?.at || '', n.rem?.rep, hasRem(n))}
    <div class="pnf"><div class="ncols" role="radiogroup" aria-label="${L('Colour', 'Color')}">${NCOLS.map(c => `<button type="button" role="radio" aria-checked="${n.c === c}" data-a="pnCol" data-c="${c}" class="${n.c === c ? 'on' : ''}${c ? '' : ' none'}" style="${c ? `background:${c}` : ''}" aria-label="${c || L('No colour', 'Sin color')}"></button>`).join('')}</div>
      <span class="sp"></span><span class="faint pnsv" id="pnSv"></span>
      <button class="btn sm ghost${hasRem(n) ? ' on' : ''}" data-a="edRemTog" id="edRemBtn" title="${L('Turn into a reminder', 'Convertir en recordatorio')}">${ic('bell', 16)}<span>${hasRem(n) ? L('Reminder on', 'Con aviso') : L('Remind me', 'Recuérdamelo')}</span></button>
      <button class="btn sm ic ghost${n.pin ? ' on' : ''}" data-a="pnPinEd" aria-pressed="${n.pin}" aria-label="${L('Pin', 'Fijar')}" title="${L('Pin to the top', 'Fijar arriba')}">${ic('pin', 16)}</button>
      <button class="btn sm ic ghost danger" data-a="pnDel" aria-label="${L('Delete note', 'Borrar nota')}" title="${L('Delete note', 'Borrar nota')}">${ic('trash', 16)}</button>
      <button class="btn sm pri" data-a="closeModal">${L('Done', 'Listo')}</button></div>`;
  document.body.appendChild(m); scrim(closeModal);
  const T = $('#pnT', m), B = $('#pnB', m), row = $('#edRem', m), AT = row.querySelector('[name=at]'), RP = row.querySelector('[name=rep]');
  const flash = () => { const sv = $('#pnSv'); if (sv) { sv.textContent = L('Saved', 'Guardado'); clearTimeout(sv._t); sv._t = setTimeout(() => { sv.textContent = ''; }, 1400); } };
  const sync = () => { n.t = T.value; n.b = B.value; n.at = Date.now(); save(); autoH(B); flash(); };
  const syncRem = () => { if (row.classList.contains('hide') || !AT.value) n.rem = null; else { const moved = n.rem?.at !== AT.value; n.rem = { at: AT.value, rep: RP.value, fired: moved ? null : n.rem?.fired || null }; } save(); flash(); };
  T.oninput = sync; B.oninput = sync; AT.oninput = syncRem; AT.onchange = syncRem; RP.onchange = syncRem;
  m._syncRem = syncRem;
  T.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); B.focus(); } };
  m._onClose = () => {
    U.pnEd = null;
    if (!n.t.trim() && !n.b.trim()) { if (hasRem(n)) n.t = L('Reminder', 'Recordatorio'); else S.pnotes = S.pnotes.filter(x => x !== n); }
    save(); notesRefresh(cur === 'notes');
  };
  autoH(B);
  if (!reduced()) m.animate([{ opacity: 0, transform: 'scale(.94)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 380, easing: CB });
  setTimeout(() => { const f = fresh || !n.t ? (n.b ? B : T) : B; f.focus(); if (f === B) B.setSelectionRange(B.value.length, B.value.length); }, 60);
}
const pnCur = () => S.pnotes.find(x => x.id === U.pnEd);
A.edRemTog = el => {
  const n = pnCur(), row = $('#edRem'); if (!n || !row) return;
  const on = row.classList.contains('hide'); row.classList.toggle('hide', !on);
  const at = row.querySelector('[name=at]'); if (on && !at.value) at.value = defaultAt();
  $('#modal')._syncRem(); el.classList.toggle('on', on); el.querySelector('span').textContent = on ? L('Reminder on', 'Con aviso') : L('Remind me', 'Recuérdamelo'); pop(el);
};
A.pnCol = el => { const n = pnCur(); if (!n) return; n.c = el.dataset.c; save(); const m = $('#modal'); m.classList.toggle('col', !!n.c); n.c ? m.style.setProperty('--nc', n.c) : m.style.removeProperty('--nc'); $$('.ncols button', m).forEach(b => { b.classList.toggle('on', b === el); b.setAttribute('aria-checked', b === el); }); pop(el); };
A.pnPinEd = el => { const n = pnCur(); if (!n) return; n.pin = !n.pin; save(); el.classList.toggle('on', n.pin); el.setAttribute('aria-pressed', n.pin); pop(el); };
A.pnDel = () => { const n = pnCur(); if (!n) return; snapshot(); S.pnotes = S.pnotes.filter(x => x !== n); U.pnEd = null; save(); closeModal(); toast(L('Note deleted', 'Nota borrada'), 'trash', { undo: true }); };

/* ---------- reminders on notes ---------- */
function remPresets() {
  const d = new Date(), mk = (days, h, m = 0) => { const x = addDays(today(), days); x.setHours(h, m, 0, 0); return localISO(x); };
  const inH = new Date(d.getTime() + 36e5); inH.setSeconds(0, 0);
  const out = [[L('In 1 hour', 'En 1 hora'), localISO(inH)]];
  if (d.getHours() < 18) out.push([L('This evening', 'Esta tarde'), mk(0, 18)]);
  out.push([L('Tomorrow 9:00', 'Mañana 9:00'), mk(1, 9)]);
  const mon = (8 - today().getDay()) % 7 || 7; out.push([L('Monday 9:00', 'Lunes 9:00'), mk(mon, 9)]);
  return out;
}
A.remPre = el => {
  const box = el.closest('.nremrow, form, #modal'), i = box?.querySelector('[name=at]'); if (!i) return;
  i.value = el.dataset.v; i.dispatchEvent(new Event('change')); pop(el);
  $$('.rqp .chip', box).forEach(c => c.classList.toggle('acc', c === el));
};
const remToast = n => toast(L(`Reminder · ${remWhen(n)}`, `Aviso · ${remWhen(n)}`), 'bell');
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
  const n = S.pnotes.find(x => x.id === el.dataset.id); if (!hasRem(n)) return;
  if (n.rem.rep !== 'none') { n.rem = { ...n.rem, at: nextOcc(n.rem), fired: null }; save(); notesRefresh(true); toast(L(`Done · next: ${remWhen(n)}`, `Hecho · el siguiente: ${remWhen(n)}`), 'repeat'); return; }
  snapshot(); n.rem = null; save(); notesRefresh(true);
  toast(L('Reminder done — the note stays', 'Aviso hecho: la nota se queda'), 'check', { undo: true });
  if (!remNotes().length) confetti(el);
};
A.remSet = el => remModal(S.pnotes.find(x => x.id === el.dataset.id));
function remModal(n) {
  if (!n) return;
  const at = n.rem?.at || defaultAt();
  modal(hasRem(n) ? L('Reminder', 'Aviso') : L('Turn into a reminder', 'Convertir en recordatorio'), `
    <div class="rmn">${ic('note', 16)}<b>${esc(ntitle(n))}</b></div>
    <div class="rqp">${remPresets().map(([t, v]) => `<button type="button" class="chip" data-a="remPre" data-v="${v}">${t}</button>`).join('')}</div>
    <div class="grid2"><label class="f">${L('When', 'Cuándo')}<input class="in" type="datetime-local" name="at" value="${at}" required></label>
    <label class="f">${L('Repeat', 'Repetir')}<select class="in" name="rep">${REPS().map(([v, t]) => `<option value="${v}"${(n.rem?.rep || 'none') === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>`, {
    submit: hasRem(n) ? L('Save', 'Guardar') : L('Remind me', 'Recuérdamelo'),
    extra: hasRem(n) ? `<button type="button" class="btn ghost danger" data-a="remOff" data-id="${n.id}">${L('Remove reminder', 'Quitar aviso')}</button>` : '',
    onSubmit: v => {
      if (!v.at) return false;
      const moved = n.rem?.at !== v.at; n.rem = { at: v.at, rep: v.rep, fired: moved ? null : n.rem?.fired || null };
      save(); notesRefresh(true); remToast(n);
      if (notifState() === 'default') setTimeout(() => toast(L('Turn on alerts to be told even in another tab', 'Activa los avisos para que te llegue aunque estés en otra pestaña'), 'info'), 1600);
    }
  });
}
A.remOff = el => { const n = S.pnotes.find(x => x.id === el.dataset.id); if (!n) return; n.rem = null; save(); closeModal(); notesRefresh(true); toast(L('Reminder removed — the note stays', 'Aviso quitado: la nota se queda'), 'bell'); };
function snooze(n, ms, abs) { n.rem = { ...n.rem, at: abs || localISO(new Date(Date.now() + ms)), fired: null }; save(); notesRefresh(true); toast(L(`Snoozed until ${remWhen(n)}`, `Pospuesto a ${remWhen(n)}`), 'clock'); }
function gcalUrl(n) {
  const r = n.rem, d = new Date(r.at), e = new Date(d.getTime() + 15 * 6e4), f = x => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const rr = { daily: 'RRULE:FREQ=DAILY', weekdays: 'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', weekly: 'RRULE:FREQ=WEEKLY', monthly: 'RRULE:FREQ=MONTHLY' }[r.rep];
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ntitle(n))}&dates=${f(d)}/${f(e)}&details=${encodeURIComponent((n.b ? n.b + '\n\n' : '') + L('From your Daily Planner', 'Desde tu Daily Planner'))}${rr ? '&recur=' + encodeURIComponent(rr) : ''}`;
}
A.remMenu = el => {
  const n = S.pnotes.find(x => x.id === el.dataset.id); if (!hasRem(n)) return;
  const tm = (() => { const x = addDays(today(), 1); x.setHours(9, 0, 0, 0); return localISO(x); })();
  menu(el, [{ h: ntitle(n), s: `${remWhen(n)}${n.rem.rep !== 'none' ? ' · ' + repName(n.rem.rep) : ''}` },
    { ic: 'check', t: L('Done', 'Hecho'), fn: () => A.remDone(el) },
    { ic: 'clock', t: L('Snooze 10 minutes', 'Posponer 10 minutos'), fn: () => snooze(n, 6e5) },
    { ic: 'clock', t: L('Snooze 1 hour', 'Posponer 1 hora'), fn: () => snooze(n, 36e5) },
    { ic: 'cal', t: L('Tomorrow at 9:00', 'Mañana a las 9:00'), fn: () => snooze(n, 0, tm) },
    { ic: 'edit', t: L('Change the reminder', 'Cambiar el aviso'), fn: () => remModal(n) },
    '-',
    { ic: 'link', t: L('Add to Google Calendar', 'Añadir a Google Calendar'), fn: () => open(gcalUrl(n), '_blank', 'noopener') },
    { ic: 'x', t: L('Remove reminder', 'Quitar aviso'), fn: () => A.remOff(el) }]);
};

/* ---------- alerts ---------- */
const notifState = () => !('Notification' in window) ? 'unsupported' : Notification.permission;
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
  refresh('nhead', 'setnotif');
  if (p === 'granted') { await swReg(); showNotif(L('Alerts are on ✓', 'Avisos activados ✓'), L('This is how your reminders will look.', 'Así te llegarán los recordatorios.'), 'dp-test', {}); toast(L('Alerts on', 'Avisos activados'), 'bell'); }
  else if (p === 'denied') A.notifHelp();
};
A.notifHelp = () => modal(L('Reminder alerts', 'Avisos de recordatorios'), `<div class="prose">${notifState() === 'unsupported'
  ? `<p>${L('This browser can’t show alerts for web pages. On iPhone and iPad, add the planner to your Home Screen (Share → Add to Home Screen) and open it from there.', 'Este navegador no puede mostrar avisos de páginas web. En iPhone y iPad, añade el planner a la pantalla de inicio (Compartir → Añadir a pantalla de inicio) y ábrelo desde ahí.')}</p>`
  : `<p>${L('Alerts are blocked for this site. Click the padlock or the settings icon next to the address, allow <b>Notifications</b> and reload the page.', 'Los avisos están bloqueados para esta web. Pulsa el candado o el icono de ajustes junto a la dirección, permite <b>Notificaciones</b> y recarga la página.')}</p>`}
  <p class="faint">${L('Alerts arrive while the planner is open on that device, even in a background tab or minimised. For alerts with everything closed, use “Add to Google Calendar” in a reminder’s menu.', 'Los avisos llegan mientras el planner esté abierto en ese dispositivo, aunque sea en otra pestaña o minimizado. Para avisos con todo cerrado, usa «Añadir a Google Calendar» en el menú del aviso.')}</p></div>`, { submit: L('Got it', 'Entendido'), onSubmit: () => { } });

/* checks every 15 s (and when you come back to the tab): each due reminder alerts once */
function remTick() {
  const now = Date.now(); let fired = 0;
  for (const n of S.pnotes) {
    if (!hasRem(n) || n.rem.fired === n.rem.at) continue;
    const t = remT(n); if (isNaN(t) || t > now) continue;
    n.rem.fired = n.rem.at; fired++;
    if (now - t < 2 * 36e5) remAlert(n);
  }
  if (fired) { save(); notesRefresh(); }
  remBadge();
}
function remAlert(n) {
  beep(); toast(`${L('Reminder', 'Aviso')}: ${ntitle(n)}`, 'bell');
  if (notifState() === 'granted' && (document.hidden || !document.hasFocus())) showNotif('⏰ ' + ntitle(n), [remWhen(n), n.t && n.b ? n.b.split('\n')[0] : ''].filter(Boolean).join(' · '), 'rem-' + n.id, { id: n.id });
}
function remBadge() {
  const b = $('#rail [data-go="notes"]'); if (!b || !S?.pnotes) return;
  const k = remDue().length; let s = b.querySelector('.rbadge');
  if (!k) { s?.remove(); return; }
  if (!s) { s = document.createElement('span'); s.className = 'rbadge'; b.append(s); }
  s.textContent = k > 9 ? '9+' : k;
}
const remReady = () => typeof S !== 'undefined' && S?.pnotes;
setInterval(() => { if (remReady()) remTick(); }, 15000);
addEventListener('visibilitychange', () => { if (!document.hidden && remReady()) remTick(); });
addEventListener('focus', () => { if (remReady()) remTick(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data?.type === 'rem') { go('notes'); if (e.data.id) setTimeout(() => openPNote(e.data.id), 500); } });
setTimeout(() => { if (notifState() === 'granted') swReg(); if (remReady()) remTick(); }, 2500);

/* ---------- Today widget: what's due first, then pinned notes ---------- */
P.pnw = () => {
  const due = remNotes().slice(0, 4), pins = S.pnotes.filter(n => n.pin && !hasRem(n)).sort((a, b) => b.at - a.at).slice(0, Math.max(0, 4 - due.length));
  const row = n => `<div class="pnwr" data-a="pnOpen" data-id="${n.id}" role="button" tabindex="0" style="${n.c ? `--nc:${n.c}` : ''}"><i class="dot${n.c ? ' c' : ''}"></i><span class="tt">${esc(ntitle(n))}</span>${hasRem(n) ? remChip(n) : `<span class="faint" style="font-size:12px">${ic('pin', 12)}</span>`}</div>`;
  return `<div class="card col-flex" data-part="pnw"><div class="ch"><h3>${ic('note', 17)}${L('Notes', 'Notas')}</h3><span class="r">${remDue().length ? `<span class="chip red">${L(`${remDue().length} overdue`, `${remDue().length} vencido${remDue().length === 1 ? '' : 's'}`)}</span>` : ''}<a class="lnk" href="#notes" data-go="notes">${L('All', 'Todas')} ${ic('right', 14)}</a></span></div>
    ${due.length || pins.length ? `<div class="pnwl">${[...due, ...pins].map(row).join('')}</div>` : `<div class="empty" style="padding:12px 6px">${L('Nothing pending. Add a note — give it a time and you’ll be reminded.', 'Nada pendiente. Añade una nota; ponle hora y te la recordará.')}</div>`}
    <form data-f="pnwQuick" class="rq mini push"><input class="in sm" name="t" placeholder="${L('New note…', 'Nueva nota…')}" maxlength="140" autocomplete="off" aria-label="${L('New note', 'Nueva nota')}"><input class="in sm" type="datetime-local" name="at" value="" title="${L('Optional: when to remind you', 'Opcional: cuándo recordártela')}" aria-label="${L('Remind me at', 'Recuérdamela a las')}"><button class="btn sm ic pri" aria-label="${L('Add note', 'Añadir nota')}">${ic('plus', 15, '', 2.4)}</button></form>
  </div>`;
};
F.pnwQuick = (f, d) => {
  if (!d.t?.trim()) { f.t.focus(); return; }
  const n = newNote({ t: d.t.trim(), rem: d.at ? { at: d.at, rep: 'none', fired: null } : null });
  S.pnotes.push(n); save(); notesRefresh(true);
  const nf = $('[data-f="pnwQuick"] [name=t]'); if (nf) nf.focus();
  toast(n.rem ? L(`Note with a reminder · ${remWhen(n)}`, `Nota con aviso · ${remWhen(n)}`) : L('Note added', 'Nota añadida'), n.rem ? 'bell' : 'note');
};
Object.assign(WIDGETS, {
  pnotes: { p: 'pnw', tone: '#FFD60A', ic: 'note', n: ['Notes', 'Notas'], d: ['Reminders that are due, then your pinned notes', 'Los avisos pendientes y tus notas fijadas'], size: 'm', sizes: ['m', 'l', 'xl'] },
});
