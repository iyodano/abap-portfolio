/* ================= AGENDA — tasks + appointments: quick add, the day view with hours, alerts, and "Your agenda" =================
   Tasks (S.tasks, see 01-state.js) are things you do and tick off. Appointments (S.events) happen at a time and take time:
   { id, t, d, s, e, rep, c, n, al, skip, until, fired }. Long-term goals live in monthGoals / yearGoals. */
const EVCOLS = ['#0A84FF', '#64D2FF', '#30D158', '#FFD60A', '#FF9F0A', '#FF375F', '#BF5AF2', '#7D7AFF'];
const toMin = s => { const [h, m] = String(s || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const toHM = m => `${pad(Math.floor(clamp(m, 0, 1439) / 60))}:${pad(Math.round(clamp(m, 0, 1439) % 60))}`;
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
/* small coloured marks for a day (home calendar, date pickers): appointments in their colour, pending tasks in the accent,
   ticket due dates in blue, finished tasks grey. Things that happen every day or every weekday are left out. */
function dayMarks(k) {
  const flood = r => r === 'daily' || r === 'weekdays', ts = tasksOn(k).filter(t => !flood(t.rec));
  const g = gymOn(k);
  return [...spansOn(k).map(e => ({ c: e.c || EVCOLS[0], k: 'ev' })), ...evOn(k).filter(e => !flood(e.rep)).map(e => ({ c: e.c || EVCOLS[0], k: 'ev' })), ...(g ? [{ c: g.done ? 'var(--ink4)' : g.c, k: 'gym' }] : []), ...ts.filter(t => !t.done).map(() => ({ c: 'var(--acc)', k: 'task' })),
    ...S.tickets.filter(t => t.due === k && t.status !== 'done').map(() => ({ c: '#0A84FF', k: 'due' })), ...tkPlansOn(k).filter(p => !p.done).map(p => ({ c: p.c, k: 'tkp' })), ...ts.filter(t => t.done).map(() => ({ c: 'var(--ink4)', k: 'done' }))];
}
const evOn = key => S.events.filter(e => !e.d2 && repOn(e.d, e.rep, key, e.skip, e.until)).sort((a, b) => a.s.localeCompare(b.s));
/* appointments over several days (v26, e.d2 = the last day, included): a trip, a conference, the holidays. They fill the
   whole day, so they have no times, no repeat and no alert. The month draws each one as a single bar across its days;
   the day lists (planner panel, Your agenda, the day by hours, Appointments) show it on top of each of its days with
   "Day 2 of 3". evOn() leaves them out, so everything that works with hours stays as it was. */
const isSpan = e => !!e?.d2;
const spansOn = k => S.events.filter(e => e.d2 && e.d <= k && k <= e.d2).sort((a, b) => a.d.localeCompare(b.d) || b.d2.localeCompare(a.d2) || a.t.localeCompare(b.t));
const dayN = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const spanInfo = (e, k) => { const n = dayN(e.d, e.d2) + 1, i = dayN(e.d, k) + 1; return n === 1 ? L('All day', 'Todo el día') : L(`Day ${i} of ${n}`, `Día ${i} de ${n}`); };
const spanRange = e => e.d === e.d2 ? relDay(e.d) : `${fd(e.d, { day: 'numeric', month: 'short' })} – ${fd(e.d2, { day: 'numeric', month: 'short' })}`.replace(/\./g, '');
const spanPill = (k, e, cls = '') => `<div class="spill${cls ? ' ' + cls : ''}" style="--c:${e.c || EVCOLS[0]}" data-a="openEvEl" data-id="${e.id}" data-k="${k}" role="button" tabindex="0" title="${esc(e.t + ' · ' + spanRange(e))}"><b>${esc(e.t)}</b><small>${spanInfo(e, k)}</small></div>`;
/* tickets you planned for a day and a time (v20, t.plan = { d, s, e }): "tonight I plan to do this one tomorrow at 9".
   They show in Your agenda, Up next, the strip of hours, the planner and the day by hours, in the ticket's colour.
   A plan is a reminder of when you meant to do it, nothing more: it doesn't nag once its time has gone. A finished
   ticket keeps its plan on the days already gone, not on the ones to come. */
const TKP_COL = '#64D2FF';
const tkPlanEnd = p => p.e && toMin(p.e) > toMin(p.s) ? p.e : toHM(Math.min(toMin(p.s) + 60, 1439));
function tkPlansOn(k) {
  return S.tickets.filter(t => t.plan?.d === k && t.plan.s && !(t.status === 'done' && k > tkey()))
    .map(t => ({ id: t.id, tk: t, code: tcode(t), t: t.title || tcode(t), s: t.plan.s, e: tkPlanEnd(t.plan), c: labById(t.lab)?.c || TKP_COL, done: t.status === 'done' }))
    .sort((a, b) => a.s.localeCompare(b.s));
}
const ALS = () => [['', L('No alert', 'Sin aviso')], ['0', L('At the time', 'A la hora')], ['5', L('5 min before', '5 min antes')], ['10', L('10 min before', '10 min antes')], ['15', L('15 min before', '15 min antes')], ['30', L('30 min before', '30 min antes')], ['60', L('1 h before', '1 h antes')], ['1440', L('The day before', 'El día antes')]];
const alName = a => a == null ? '' : (ALS().find(x => x[0] === String(a)) || ['', ''])[1].toLowerCase();
const durName = m => m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${pad(m % 60)}` : `${m / 60} h`;
const evParts = () => ['mgrid', 'pday', 'agenda', 'cal', 'rings', 'pnotes', 'pnw', 'goals', 'now', 'tasks', 'evs'];
const agendaRefresh = () => { refresh(...evParts()); remBadge(); if (DV) dvRender(true); };

/* ---------- quick add: "mecánico mañana 10:30", "reunión jueves 12-13", "cambiar aceite viernes", "estirar cada día" ---------- */
const WDN = [['domingo', 'sunday'], ['lunes', 'monday'], ['martes', 'tuesday'], ['miercoles', 'wednesday'], ['jueves', 'thursday'], ['viernes', 'friday'], ['sabado', 'saturday']];
const MON = [['enero', 'ene', 'january', 'jan'], ['febrero', 'feb', 'february'], ['marzo', 'mar', 'march'], ['abril', 'abr', 'april', 'apr'], ['mayo', 'may'], ['junio', 'jun', 'june'], ['julio', 'jul', 'july'], ['agosto', 'ago', 'august', 'aug'], ['septiembre', 'setiembre', 'sept', 'sep', 'september'], ['octubre', 'oct', 'october'], ['noviembre', 'nov', 'november'], ['diciembre', 'dic', 'december', 'dec']];
const EVW = /\b(reunion(es)?|cita|meeting|llamada|videollamada|conference call|dentista|medico|doctor|mecanico|taller|entrevista|interview|comida con|cena con|desayuno con|lunch|dinner|brunch|clase|vuelo|flight|tren|consulta|peluqueria|fisio|daily|stand-?up|1:1|demo|webinar|evento|event|partido|concierto|concert|boda|visita|sesion|session|appointment|tutoria|formacion|training|workshop|taller)\b/;
const NUMW = { dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50, cien: 100, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100 };
/* things you count, so "2 caps" becomes a task done twice and not "2 o'clock" */
const QUNITS = ['caps?', 'capitulos?', 'episodios?', 'eps?', 'temporadas?', 'paginas?', 'pags?', 'conceptos?', 'temas?', 'lecciones', 'leccion', 'clases?', 'ejercicios?', 'problemas?', 'pomodoros?', 'videos?', 'articulos?', 'libros?', 'vasos?', 'series', 'repeticiones', 'reps', 'kms?', 'kilometros?', 'llamadas?', 'correos?', 'emails?', 'mails?', 'preguntas?', 'tarjetas?', 'flashcards?', 'palabras?', 'tickets?', 'bloques?', 'partidas?', 'canciones?', 'apuntes', 'resumenes', 'chapters?', 'episodes?', 'pages?', 'concepts?', 'topics?', 'lessons?', 'exercises?', 'problems?', 'articles?', 'books?', 'glasses?', 'sets?', 'calls?', 'questions?', 'cards?', 'words?', 'blocks?', 'songs?', 'games?'].join('|');
const QFILL_NO = ['about', 'for', 'with', 'from', 'to', 'at', 'on', 'in', 'of', 'and', 'or', 'by', 'sobre', 'para', 'con', 'de', 'del', 'en', 'y', 'o', 'a', 'al', 'por', 'sin', 'the', 'el', 'la', 'los', 'las'].join('|');
function parseQuick(raw, { defDate } = {}) {
  const src = String(raw || ''); let n = '';
  for (let i = 0; i < src.length; i++) { const m = src[i].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); n += m.length === 1 ? m : '·'; }
  const cut = new Array(src.length).fill(false), T = today(), r = { d: null, s: '', e: '', dur: 0, rep: 'none', al: undefined, pm: 0, target: 1, wd: null };
  const take = (re, fn) => { re.lastIndex = 0; let m; while ((m = re.exec(n))) { const a = m.index, b = a + m[0].length; if (!m[0].length) { re.lastIndex++; continue; } if (cut.slice(a, b).some(Boolean)) continue; if (fn(m) !== false) cut.fill(true, a, b); } };
  const wdIx = w => WDN.findIndex(p => p.includes(w) || p[1].slice(0, 3) === w);
  const nextWd = (w, skip) => { let d = new Date(T); for (let i = 0; i < 8; i++) { if (d.getDay() === w && !(skip && i === 0)) return d; d = addDays(d, 1); } return d; };
  const H = (h, m, ap) => { h = +h; m = +(m || 0); if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; return h <= 24 && m < 60 ? toHM(Math.min(h * 60 + m, 1439)) : null; };
  /* alerts and counts */
  take(/(?:^|\s)(avisame|recuerdame|remind me|con aviso|alert me)(?=\s|$)/g, () => { r.al = 0; });
  take(/\s?!+\s*$/g, () => { r.al = 0; });
  take(/(?:^|\s)[x×]\s?(\d{1,3})(?=\s|$)/g, m => { r.target = clamp(+m[1], 1, 999); });
  /* counts said in words: "ver dos caps de GOT", "aprender 3 conceptos", "leer 20 páginas" (the words stay in the title, the unit goes to the count) */
  /* up to two words may sit in between: "learn 2 SAP concepts", "read two more Mistborn chapters", "3 nuevos conceptos" (not "about", "de"…) */
  const FILL = `(?:(?!(?:${QFILL_NO})\\s)[a-z0-9+#.\\-]+\\s+){0,2}`;
  take(new RegExp(`\\b(\\d{1,3}|${Object.keys(NUMW).join('|')})\\s+${FILL}(${QUNITS})\\b`, 'g'), m => {
    const v = /^\d/.test(m[1]) ? +m[1] : NUMW[m[1]]; if (!v || v < 2 || r.target > 1) return false;
    const a = m.index + m[0].length - m[2].length; r.target = clamp(v, 2, 999); r.unit = src.slice(a, a + m[2].length).toLowerCase(); return false;
  });
  take(new RegExp(`\\b(\\d{1,3}|${Object.keys(NUMW).join('|')})\\s+(veces|times)\\b`, 'g'), m => { const v = /^\d/.test(m[1]) ? +m[1] : NUMW[m[1]]; if (!v || r.target > 1) return false; r.target = clamp(v, 1, 999); });
  /* repeats */
  take(/\b(cada dia|todos los dias|diariamente|a diario|every day|everyday|daily)\b/g, () => { r.rep = 'daily'; });
  take(/\b(entre semana|laborables|de lunes a viernes|weekdays|every weekday|on weekdays)\b/g, () => { r.rep = 'weekdays'; });
  take(/\b(?:cada|todos los|every)\s+(domingo|lunes|martes|miercoles|jueves|viernes|sabado|sunday|monday|tuesday|wednesday|thursday|friday|saturday)s?\b/g, m => { r.rep = 'weekly'; r.wd = wdIx(m[1]); });
  take(/\b(cada semana|semanalmente|semanal|every week|weekly)\b/g, () => { r.rep = 'weekly'; });
  take(/\b(cada mes|mensualmente|mensual|every month|monthly)\b/g, () => { r.rep = 'monthly'; });
  /* parts of the day */
  take(/\b(?:de|por) la (manana|madrugada)\b|\bin the morning\b/g, () => { r.pm = -1; });
  take(/\b(?:de|por) la (tarde|noche)\b|\bin the (afternoon|evening)\b/g, () => { r.pm = 1; });
  take(/\b(esta noche|tonight|esta tarde|this (?:afternoon|evening))\b/g, () => { r.d = ymd(T); r.pm = 1; });
  take(/\b(mediodia|noon)\b/g, () => { r.s = '12:00'; });
  take(/\b(medianoche|midnight)\b/g, () => { r.s = '00:00'; });
  /* duration */
  take(/\b(?:durante|for)\s+(\d+(?:[.,]\d+)?)\s*(h|horas?|hours?|hrs?|min|minutos?|minutes?|mins?)\b/g, m => { const v = parseFloat(m[1].replace(',', '.')); r.dur = Math.round(/^h|^ho/.test(m[2]) ? v * 60 : v); });
  take(/\b(media hora|half an hour)\b/g, () => { r.dur = 30; });
  take(/\b(?:durante\s+)?(una hora|an hour|1 hora)\b/g, () => { r.dur = 60; });
  take(/\b(\d{1,3})\s*(minutos|minutes|mins|min)\b/g, m => { r.dur = +m[1]; });
  /* time ranges, then single times */
  take(/\b(?:de\s+|from\s+|entre\s+)?(\d{1,2})(?:[:.h](\d{2}))?\s*(am|pm|h)?\s*(?:-|–|a|to|y|hasta)\s*(\d{1,2})(?:[:.h](\d{2}))?\s*(am|pm|h)?\b/g, m => {
    if (!/^(de|from|entre)\s/.test(m[0]) && !m[2] && !m[5] && !/[-–]/.test(m[0])) return false;
    const a = H(m[1], m[2], m[3] || m[6]), b = H(m[4], m[5], m[6]); if (!a || !b) return false; r.s = a; r.e = b; r.loose = !m[2] && !m[3] && !m[5] && !m[6];
  });
  take(/\b(?:a\s+las|a\s+la|sobre\s+las|hacia\s+las|at|@)\s*(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|h)?\b/g, m => { const t = H(m[1], m[2], m[3]); if (!t || r.s) return false; r.s = t; r.loose = !m[2] && !m[3]; });
  take(/\b(\d{1,2})[:.](\d{2})\s*(am|pm|h)?\b/g, m => { const t = H(m[1], m[2], m[3]); if (!t || r.s) return false; r.s = t; r.loose = false; });
  take(/\b(\d{1,2})\s*(am|pm|h)\b/g, m => { const t = H(m[1], 0, m[2]); if (!t || r.s) return false; r.s = t; r.loose = false; });
  /* dates */
  take(/\b(pasado manana|day after tomorrow)\b/g, () => { r.d = ymd(addDays(T, 2)); });
  take(/\b(hoy|today)\b/g, () => { r.d = ymd(T); });
  take(/\b(manana|tomorrow)\b/g, () => { r.d = ymd(addDays(T, 1)); });
  take(/\b(?:en|dentro de|in)\s+(\d{1,3})\s+(dias|days)\b/g, m => { r.d = ymd(addDays(T, +m[1])); });
  take(/\b(la semana que viene|la proxima semana|next week|en una semana|in a week)\b/g, () => { r.d = ymd(addDays(T, 7)); });
  take(/\b(?:el\s+|este\s+|esta\s+|el\s+proximo\s+|proximo\s+|next\s+|this\s+|on\s+)?(domingo|lunes|martes|miercoles|jueves|viernes|sabado|sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tue|wed|thu|fri|sat)\b/g, m => { const w = wdIx(m[1]); if (w < 0) return false; if (r.rep === 'weekly' && r.wd == null) r.wd = w; r.d = ymd(nextWd(w, /proximo|next/.test(m[0]))); });
  const monIx = w => MON.findIndex(p => p.includes(w));
  const mkDate = (dd, mi, yy) => { let y = yy ? (+yy < 100 ? 2000 + +yy : +yy) : T.getFullYear(); if (mi < 0 || mi > 11 || dd < 1 || dd > dim(y, mi)) return null; let x = new Date(y, mi, dd); if (!yy && ymd(x) < ymd(T)) x = new Date(y + 1, mi, Math.min(dd, dim(y + 1, mi))); return ymd(x); };
  take(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/g, m => { const d = mkDate(+m[1], +m[2] - 1, m[3]); if (!d) return false; r.d = d; });
  take(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(?:de\s+)?([a-z]{3,10})\.?(?:\s+(?:de\s+)?(\d{4}))?\b/g, m => { const mi = monIx(m[2]); if (mi < 0) return false; const d = mkDate(+m[1], mi, m[3]); if (!d) return false; r.d = d; });
  take(/\b([a-z]{3,10})\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b/g, m => { const mi = monIx(m[1]); if (mi < 0) return false; const d = mkDate(+m[2], mi); if (!d) return false; r.d = d; });
  take(/\b(?:el\s+dia|el|dia|the)\s+(\d{1,2})(?:st|nd|rd|th)?\b/g, m => { const dd = +m[1]; if (dd < 1 || dd > 31) return false; let x = new Date(T.getFullYear(), T.getMonth(), Math.min(dd, dim(T.getFullYear(), T.getMonth()))); if (ymd(x) < ymd(T)) { const nm = addMonths(T, 1); x = new Date(nm.getFullYear(), nm.getMonth(), Math.min(dd, dim(nm.getFullYear(), nm.getMonth()))); } r.d = ymd(x); });
  /* afternoon guesses: "a las 5" means 17:00 unless it says morning */
  const fix = t => { if (!t) return t; let m = toMin(t); if (r.pm === 1 && m < 12 * 60) m += 720; else if (!r.pm && r.loose === true && m >= 60 && m < 8 * 60) m += 720; return toHM(m); };
  if (r.s) { r.s = fix(r.s); if (r.e) { r.e = fix(r.e); if (toMin(r.e) <= toMin(r.s)) r.e = toHM(Math.min(toMin(r.s) + 60, 1439)); } }
  /* title: whatever is left */
  let t = [...src].map((c, i) => cut[i] ? ' ' : c).join('').replace(/\s+/g, ' ').trim();
  for (let k = 0; k < 4; k++) t = t.replace(/^(el|la|los|las|de|del|para|a|en|on|at|the|y|and|desde|from)\s+/i, '').replace(/\s+(el|la|los|las|de|del|a|en|on|at|the|y|and|para|desde|from|por|this|este|esta)$/i, '').replace(/^[,.;:\-–\s]+|[,.;:\-–\s]+$/g, '');
  t = t ? t[0].toUpperCase() + t.slice(1) : '';
  /* "llamar al taller 19:15" is something you do (a task); "taller 19:15" is somewhere you go (an appointment) */
  const w0 = (t.split(' ')[0] || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const verb = /^(call|ring|buy|send|pay|email|write|check|book|order|pick|take|finish|read|clean|fix|prepare|text|ask|renew|cancel|print|submit|return|post|review)$/.test(w0)
    || (w0.length >= 4 && /(ar|er|ir)(se|le|la|lo|les|las|los|me|te)?$/.test(w0) && !/^(taller|lugar|hogar|mujer|dolar|altar|collar|militar|familiar|cancer|alquiler|cobrar)$/.test(w0));
  const kind = r.e || r.dur || (r.s && EVW.test(n) && !verb) ? 'ev' : 'task';
  let d = r.d || defDate || ymd(T);
  if (!r.d && !defDate && r.s && d === ymd(T) && toMin(r.s) < nowMin() && r.rep === 'none') d = ymd(addDays(T, 1));
  if (r.rep === 'weekly' && r.wd != null && !r.d) d = ymd(nextWd(r.wd));
  const s = r.s || (kind === 'ev' ? toHM(Math.ceil((nowMin() + 30) / 30) * 30) : ''), e = kind === 'ev' ? (r.e || toHM(Math.min(toMin(s) + (r.dur || 60), 1439))) : '';
  const al = r.al !== undefined ? r.al : kind === 'ev' ? 15 : s ? 0 : null;
  return { k: kind, t, d, s, e, rep: r.rep, al: s ? al : null, target: r.target, u: r.target > 1 ? r.unit || '' : '' };
}
function quickDesc(q) {
  const bits = [q.k === 'ev' ? L('Appointment', 'Cita') : L('Task', 'Tarea'), relDay(q.d) + (q.s ? `, ${q.s}${q.e ? '–' + q.e : ''}` : '')];
  if (q.t) bits.unshift(`«${q.t}»`);
  if (q.rep !== 'none') bits.push(repName(q.rep));
  if (q.al != null) bits.push(L('alert ', 'aviso ') + alName(q.al));
  if (q.target > 1) bits.push(`× ${q.target}${q.u ? ' ' + q.u : ''}`);
  return bits.join(' · ');
}
/* turn a parsed or filled-in item into a task or an appointment */
function saveItem(v, prev) {
  const k = v.k === 'ev' ? 'ev' : 'task', t = (v.t || '').trim(); if (!t) return null;
  snapshot();
  const al = v.al === '' || v.al == null ? null : +v.al, d = v.d || tkey();
  if (prev && prev.k !== k) { if (prev.k === 'ev') S.events = S.events.filter(x => x.id !== prev.id); else S.tasks = S.tasks.filter(x => x.id !== prev.id); prev = null; }
  if (k === 'ev' && v.d2) {                        // several days: the whole of each day, no times, repeat or alert
    const o = { t, d, d2: v.d2 < d ? d : v.d2, s: '', e: '', rep: 'none', c: v.c || EVCOLS[0], n: (v.n || '').trim(), al: null };
    let ev = prev && S.events.find(x => x.id === prev.id);
    if (ev) { Object.assign(ev, o); delete ev.skip; delete ev.until; ev.fired = null; } else { ev = { id: uid(), ...o }; S.events.push(ev); }
    save(); return { k, it: ev };
  }
  if (k === 'ev') {
    const s = v.s || '09:00'; let e = v.e || toHM(toMin(s) + 60); if (toMin(e) <= toMin(s)) e = toHM(Math.min(toMin(s) + 30, 1439));
    const o = { t, d, s, e, rep: v.rep || 'none', c: v.c || EVCOLS[0], n: (v.n || '').trim(), al };
    let ev = prev && S.events.find(x => x.id === prev.id);
    if (ev) { if (ev.s !== s || ev.d !== d || ev.al !== al) ev.fired = null; Object.assign(ev, o); delete ev.d2; } else { ev = { id: uid(), ...o }; S.events.push(ev); }
    save(); return { k, it: ev };
  }
  let tk = prev && S.tasks.find(x => x.id === prev.id);
  const tg = clamp(parseInt(v.target) || 1, 1, 999), o = { t, d, s: v.s || '', rep: v.rep || 'none', al: v.s ? al : null, target: tg, u: tg > 1 ? String(v.u || '').trim().slice(0, 16) : '' };
  if (tk) { if (tk.s !== o.s || tk.d !== o.d || tk.al !== o.al) tk.fired = null; Object.assign(tk, o); save(); }
  else tk = addTask({ ...o, note: v.note, wd: v.wd });
  return { k, it: tk };
}
const savedToast = (r, undo = true) => toast(`${r.k === 'ev' ? L('Appointment', 'Cita') : L('Task', 'Tarea')} · ${r.it.d2 ? spanRange(r.it) : relDay(r.it.d)}${r.it.s ? ', ' + r.it.s : ''}${r.it.rep && r.it.rep !== 'none' ? ' · ' + repName(r.it.rep) : ''}`, r.k === 'ev' ? 'cal' : 'check', { undo });

/* ---------- the shared form (modal and day view) ---------- */
function itemFields(f) {
  const ev = f.k === 'ev', rep = isRep(f), multi = ev && !!f.d2;
  return `<div class="seg sm" id="segItK"><button type="button" class="${ev ? '' : 'on'}" data-a="itKind" data-v="task">${ic('check', 14)}${L('Task', 'Tarea')}</button><button type="button" class="${ev ? 'on' : ''}" data-a="itKind" data-v="ev">${ic('cal', 14)}${L('Appointment', 'Cita')}</button></div><input type="hidden" name="k" value="${ev ? 'ev' : 'task'}">
    <input class="in" name="t" value="${esc(f.t || '')}" placeholder="${ev ? L('Meeting, dentist, mechanic…', 'Reunión, dentista, mecánico…') : L('What do you need to do?', '¿Qué tienes que hacer?')}" maxlength="160" autocomplete="off" required aria-label="${L('Title', 'Título')}">
    <div class="evr"><label class="mini">${rep || multi ? L('From', 'Desde') : L('Day', 'Día')}<input class="in" type="date" name="d" value="${f.d || tkey()}" data-pk-dots></label>
      ${multi ? `<label class="mini">${L('Until', 'Hasta')}<input class="in" type="date" name="d2" value="${f.d2}" data-pk-dots></label>`
        : `<label class="mini">${ev ? L('Starts', 'Empieza') : L('Time (optional)', 'Hora (opcional)')}<input class="in" type="time" name="s" value="${f.s || ''}" step="300"${ev ? ' required' : ' data-pk-clear'}></label>
      ${ev ? `<label class="mini">${L('Ends', 'Termina')}<input class="in" type="time" name="e" value="${f.e || ''}" step="300" data-pk-clear></label>` : ''}`}</div>
    ${ev ? `<button type="button" class="btn sm ghost itmulti" data-a="itMulti">${ic(multi ? 'clock' : 'cal', 14)}${multi ? L('Just one day, with times', 'Un solo día, con horas') : L('Several days (a trip, holidays…)', 'Varios días (un viaje, vacaciones…)')}</button>` : ''}
    <div class="evr"${multi ? ' hidden' : ''}><label class="mini">${L('Repeat', 'Repetir')}<select class="in" name="rep">${REPS().map(([v, n]) => `<option value="${v}"${(f.rep || 'none') === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="mini">${L('Alert', 'Aviso')}<select class="in" name="al">${ALS().map(([v, n]) => `<option value="${v}"${String(f.al ?? '') === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      ${ev ? '' : `<label class="mini" style="flex:0 0 86px">${L('Times', 'Veces')}<input class="in" type="number" name="target" min="1" max="999" value="${f.target || 1}"></label><label class="mini" style="flex:0 0 104px">${L('Unit', 'Unidad')}<input class="in" name="u" value="${esc(f.u || '')}" maxlength="16" placeholder="${L('chapters…', 'caps, págs…')}"></label>`}</div>
    ${ev ? `<div class="evr"><div class="ncols evc" role="radiogroup" aria-label="${L('Colour', 'Color')}">${EVCOLS.map(c => `<button type="button" role="radio" aria-checked="${(f.c || EVCOLS[0]) === c}" class="${(f.c || EVCOLS[0]) === c ? 'on' : ''}" data-a="itCol" data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div><input type="hidden" name="c" value="${f.c || EVCOLS[0]}"></div>
      <input class="in" name="n" value="${esc(f.n || '')}" placeholder="${L('Place, link or notes (optional)', 'Sitio, enlace o notas (opcional)')}" maxlength="200" aria-label="${L('Notes', 'Notas')}">` : ''}
    <div class="faint ithint" style="font-size:12.5px">${ev ? L('Appointments take up time in your day.', 'Las citas ocupan un hueco en tu día.') : L('Tasks are things you tick off. Give one a time to be alerted.', 'Las tareas se marcan como hechas. Ponle hora para que te avise.')}${f.note ? ' ' + L('Linked to a note.', 'Enlazada a una nota.') : ''}</div>`;
}
const formVals = f => Object.fromEntries(new FormData(f));
A.itMulti = el => { const f = el.closest('form'), v = { ...(f._item || {}), ...formVals(f) };
  if (v.d2) { delete v.d2; v.s ||= '09:00'; v.e ||= toHM(toMin(v.s) + 60); v.al ??= 15; } else v.d2 = ymd(addDays(pd(v.d || tkey()), 2));
  f._item = v; $('.itf', f).innerHTML = itemFields(v); initSegs(f, new Map(), true); };
A.itKind = el => { const f = el.closest('form'), v = { ...(f._item || {}), ...formVals(f), k: el.dataset.v }; if (v.k === 'ev' && !v.s) v.s = toHM(Math.ceil((nowMin() + 30) / 30) * 30); if (v.k === 'ev' && !v.e) v.e = toHM(Math.min(toMin(v.s) + 60, 1439)); if (v.k === 'ev' && v.al === '') v.al = 15; f._item = v; $('.itf', f).innerHTML = itemFields(v); initSegs(f, new Map(), true); $('[name=t]', f)?.focus(); };
A.itCol = el => { const f = el.closest('form'); f.c.value = el.dataset.c; f.style.setProperty('--c', el.dataset.c); $$('.evc button', f).forEach(b => { b.classList.toggle('on', b === el); b.setAttribute('aria-checked', b === el); }); };
/* the modal: new (optionally from typed text) or editing */
function itemModal(f = {}, prev) {
  const it = { k: 'task', d: tkey(), ...f };
  const m = modal(prev ? (it.k === 'ev' ? L('Appointment', 'Cita') : L('Task', 'Tarea')) : L('Add a task or appointment', 'Añadir tarea o cita'), `<div class="itf" style="display:grid;gap:12px">${itemFields(it)}</div>`, {
    submit: prev ? L('Save', 'Guardar') : L('Add', 'Añadir'),
    extra: prev ? `<button type="button" class="btn ghost danger" data-a="itDel">${ic('trash', 15)}${L('Delete', 'Borrar')}</button>${it.s ? `<button type="button" class="btn ghost" data-a="itGcal" title="${L('Also add it to Google Calendar, for alerts with the planner closed', 'Añádela también a Google Calendar, para avisos con el planner cerrado')}">${ic('link', 15)}Google</button>` : ''}` : '',
    onSubmit: (v, form) => {
      if (!v.t?.trim()) return fieldErr(form.t, L('Write a title', 'Escribe un título'));
      const r = saveItem({ ...v, note: it.note }, prev); if (!r) return false; agendaRefresh(); savedToast(r, !prev);
    }
  });
  $('form', m)._item = it; m._prev = prev;
  if (prev && isRep(it)) $('[data-a="itDel"]', m).dataset.occ = f.occ || '';
}
function gcalUrl(it) {
  const f = x => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''), a = new Date(atTime(it.d, it.s)), b = new Date(it.e ? atTime(it.d, it.e) : a.getTime() + 15 * 6e4);
  const rr = { daily: 'RRULE:FREQ=DAILY', weekdays: 'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', weekly: 'RRULE:FREQ=WEEKLY', monthly: 'RRULE:FREQ=MONTHLY' }[it.rep];
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(it.t)}&dates=${f(a)}/${f(b)}&details=${encodeURIComponent((it.n ? it.n + '\n\n' : '') + L('From your Daily Planner', 'Desde tu Daily Planner'))}${rr ? '&recur=' + encodeURIComponent(rr) : ''}`;
}
A.itGcal = () => { const p = $('#modal')?._prev; const it = p && (p.k === 'ev' ? S.events : S.tasks).find(x => x.id === p.id); if (it?.s) open(gcalUrl(it), '_blank', 'noopener'); };
A.itDel = el => { const m = $('#modal'), p = m?._prev; if (!p) return; snapshot(); const occ = el.dataset.occ; if (p.k === 'ev') { const e = S.events.find(x => x.id === p.id); if (e && occ && isRep(e)) (e.skip ||= []).push(occ); else S.events = S.events.filter(x => x.id !== p.id); } else delTask(occ || tkey(), p.id, occ ? false : 'every'); save(); closeModal(); agendaRefresh(); toast(L('Deleted', 'Borrado'), 'trash', { undo: true }); };
const openTask = (id, occ) => { const t = S.tasks.find(x => x.id === id); if (t) itemModal({ k: 'task', ...t, occ }, { k: 'task', id }); };
const openEv = (id, occ) => { const e = S.events.find(x => x.id === id); if (e) itemModal({ k: 'ev', ...e, occ }, { k: 'ev', id }); };
A.qAdd = el => itemModal(el?.dataset?.d ? { d: el.dataset.d } : {});
/* a new appointment: on the given day (today by default), at the next half hour — or tomorrow at 9:00 if today is nearly over */
function evDefaults(k = tkey()) {
  let d = k < tkey() ? tkey() : k, s = d === tkey() ? Math.ceil((nowMin() + 30) / 30) * 30 : 9 * 60;
  if (s > 22 * 60) { d = ymd(addDays(pd(d), 1)); s = 9 * 60; }
  return { k: 'ev', d, s: toHM(s), e: toHM(s + 60), al: 15 };
}
A.evAdd = () => itemModal(evDefaults(cur === 'planner' && U.sel ? U.sel : tkey()));
A.openTaskEl = el => openTask(el.dataset.id, el.dataset.k);
A.openEvEl = el => openEv(el.dataset.id, el.dataset.k);
A.tkTog = el => { const k = el.dataset.k, t = S.tasks.find(x => x.id === el.dataset.id); if (!t) return; const a = taskAt(t, k), wasP = perfectDay(tkey()); setTaskCount(k, t.id, a.done ? 0 : a.target); if (!a.done) SFX.task(); agendaRefresh(); refresh('goals'); pop($(`[data-a="tkTog"][data-id="${t.id}"][data-k="${k}"]`)); if (!a.done) planDone(el, wasP); };
/* the last thing of today's plan: the perfect day if the habits are closed too, otherwise a smaller celebration */
function planDone(el, wasP) {
  const T = tkey(); if (wasP || perfectDay(T)) { if (!wasP && perfectDay(T)) celebratePerfect(); return; }
  if (tasksOn(T).every(x => x.done) && (!gymOn(T) || gymOn(T).done)) { confetti(el); toast(L('Your plan for today is done', 'Plan de hoy cumplido'), 'spark'); }
}
/* the evening: what's left of today can go to tomorrow (repeating tasks stay where they are) */
const pendToday = () => S.tasks.filter(t => t.d === tkey() && !isRep(t) && !taskAt(t, t.d).done);
A.pendTomorrow = () => { const n = pendToday(); if (!n.length) return; snapshot(); const tm = ymd(addDays(today(), 1)); n.forEach(t => { t.d = tm; t.fired = null; }); save(); agendaRefresh(); toast(L(`${n.length} moved to tomorrow`, `${n.length === 1 ? '1 cosa pasada' : `${n.length} cosas pasadas`} a mañana`), 'right', { undo: true }); };
A.tkToday = () => { const n = overdueTasks(); if (!n.length) return; snapshot(); n.forEach(t => { t.d = tkey(); t.fired = null; }); save(); agendaRefresh(); toast(L(`${n.length} task${n.length === 1 ? '' : 's'} moved to today`, `${n.length} tarea${n.length === 1 ? '' : 's'} pasada${n.length === 1 ? '' : 's'} a hoy`), 'right', { undo: true }); };

/* ---------- "Your agenda" on Today: what's next, then today, tomorrow and the next days ---------- */
/* how far ahead Tu agenda looks: just today, today and tomorrow, 3 more days, a week or two weeks */
const AG_RANGES = () => [[0, L('Just today', 'Solo hoy'), L('Today', 'Hoy')], [1, L('Today and tomorrow', 'Hoy y mañana'), L('2 days', '2 días')], [3, L('Today and the next 3 days', 'Hoy y los 3 días siguientes'), L('4 days', '4 días')], [7, L('Today and the next week', 'Hoy y la semana siguiente'), L('1 week', '1 semana')], [14, L('Today and the next two weeks', 'Hoy y las dos semanas siguientes'), L('2 weeks', '2 semanas')]];
const agAhead = () => { const n = S.profile.agAhead; return AG_RANGES().some(r => r[0] === n) ? n : 3; };
A.agRange = el => {
  const n = agAhead();
  menu(el, [{ h: L('Show in your agenda', 'Mostrar en tu agenda') }, ...AG_RANGES().map(([v, t]) => ({ ic: v === 0 ? 'sun' : 'cal', t, on: v === n, fn: () => { S.profile.agAhead = v; save(); flip($('[data-part="agenda"]') || document.body, () => refresh('agenda')); } }))]);
};
function agendaDays(n = agAhead() + 1) {
  return Array.from({ length: n }, (_, i) => { const k = ymd(addDays(today(), i)); return { k, tasks: tasksOn(k), evs: evOn(k), gym: gymOn(k), tkp: tkPlansOn(k), sp: spansOn(k) }; });
}
function untilTxt(ms) { const m = Math.max(1, Math.round(ms / 6e4)); return m < 60 ? L(`in ${m} min`, `en ${m} min`) : m < 1440 ? L(`in ${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}`, `en ${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}`) : L(`in ${Math.round(m / 1440)} days`, `en ${Math.round(m / 1440)} días`); }
const atTime = (k, s) => { const d = pd(k); d.setHours(...s.split(':').map(Number), 0, 0); return d.getTime(); };
/* a task with a time is "on" from that time until the first of: the next thing with a time that day, or 30 min per step
   (a 0/2 task gets 1 h), never more than 2 h. If that runs out and it isn't done, it's late (v22). Things with their own
   length (appointments, planned tickets, the gym) are on for exactly their length. */
const TASK_STEP = 30, TASK_MAX = 120;
function taskWins(tasks, evs, gym, tkp) {
  const starts = [...tasks.filter(t => t.s).map(t => toMin(t.s)), ...evs.map(e => toMin(e.s)), ...(gym?.s ? [toMin(gym.s)] : []), ...(tkp || []).map(p => toMin(p.s))].sort((a, b) => a - b);
  const w = new Map();
  for (const t of tasks) if (t.s) { const a = toMin(t.s), nx = starts.find(m => m > a); w.set(t.id, Math.min(a + Math.min(TASK_MAX, TASK_STEP * (t.target || 1)), nx ?? 1440, 1440)); }
  return w;
}
const agoTxt = min => { const t = Math.max(1, Math.round(min)), h = Math.floor(t / 60), m = t % 60, d = h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`; return L(`${d} ago`, `hace ${d}`); };   // “hace 2 h 34 min”
function nextUp(days) {
  const now = Date.now(), nm = nowMin(); let cur = null, nx = null, curTk = null;
  for (const { k, tasks, evs, gym, tkp } of days) {
    if (gym?.s && !gym.done) { const a = atTime(k, gym.s), b = a + gym.dur * 6e4, it = { t: gym.text, s: gym.s, e: toHM(toMin(gym.s) + gym.dur), c: gym.c }; if (a <= now && b > now) curTk ||= { k, it, ev: true, gym: true, a, b }; else if (a > now && (!nx || a < nx.a)) nx = { k, it, ev: true, a }; }
    for (const e of evs) { const a = atTime(k, e.s), b = atTime(k, e.e); if (a <= now && b > now) cur ||= { k, it: e, ev: true, a, b }; else if (a > now && (!nx || a < nx.a)) nx = { k, it: e, ev: true, a }; }
    for (const p of tkp || []) { if (p.done) continue; const a = atTime(k, p.s), b = atTime(k, p.e); if (a <= now && b > now) cur ||= { k, it: p, ev: true, tk: true, a, b }; else if (a > now && (!nx || a < nx.a)) nx = { k, it: p, ev: true, tk: true, a }; }
    const w = k === tkey() ? taskWins(tasks, evs, gym, tkp) : null;
    for (const t of tasks) if (t.s && !t.done) {
      const a = atTime(k, t.s);
      if (a > now) { if (!nx || a < nx.a) nx = { k, it: t, ev: false, a }; }
      else if (w && nm < w.get(t.id)) { const e = toHM(w.get(t.id)); curTk ||= { k, it: { ...t, t: t.text, e }, ev: false, task: true, a, b: atTime(k, e) }; }
    }
    if (nx && k > tkey()) break;
  }
  return { cur: cur || curTk, curEv: cur, curTk, nx };
}
/* every row carries data-fk (day:id) so the rows can slide to their new places after a move; what can change day also
   carries data-drag (the same keys as the month), so in Your agenda it can be dragged to another day (v21) */
const agDrag = (key, fk, can) => ` data-fk="${fk}"${can && !U.hEdit ? ` data-drag="${key}"` : ''}`;
function planRow(k, x, ev, past, st = {}) {
  /* an appointment is a block of its colour, as in the Appointments widget, so it stands out from the tasks at a glance;
     its time lines up with the tasks' times, and every block is the same height so the list stays easy to scan (v19) */
  if (ev) {
    const dur = Math.max(5, toMin(x.e) - toMin(x.s)), nm0 = nowMin(), isT = k === tkey(), live = isT && !past && toMin(x.s) <= nm0 && toMin(x.e) > nm0, when = evWhen(k, x, nm0, isT);
    return `<div class="pr ev pev${past ? ' past' : ''}${live ? ' pev-now' : ''}${st.line ? ' pnl' : ''}" style="--c:${x.c || EVCOLS[0]}${live ? `;--p:${nowFrac(x, nm0)}` : ''}" data-a="openEvEl" data-id="${x.id}" data-k="${k}"${agDrag(`e|${k}|${x.id}`, `${k}:${x.id}`, !isRep(x))} role="button" tabindex="0">${st.line ? nowLine(nm0) : ''}<span class="tm">${x.s}</span><span class="pev-b"><b>${esc(x.t)}</b><small>${durName(dur)}${when ? ' · ' + when : ''}${x.al != null ? ic('bell', 12) : ''}${isRep(x) ? ic('repeat', 12) : ''}</small></span></div>`;
  }
  const late = st.late != null, on = st.end != null;          // set by Today: late = minutes since its time, on = its window is running
  return `<div class="pr task${x.done ? ' dn' : ''}${late ? ' late' : ''}${on ? ' pcur' : ''}"${agDrag(`k|${k}|${x.id}`, `${k}:${x.id}`, !x.rec)}${late ? ` title="${L('Its time has passed', 'Ya ha pasado su hora')}"` : ''}><button class="ck${x.done ? ' on' : ''}" data-a="tkTog" data-id="${x.id}" data-k="${k}" aria-label="${x.done ? L('Mark as not done', 'Marcar como pendiente') : L('Mark as done', 'Marcar como hecha')}">${ic('check', 12, '', 3)}</button>${x.s ? `<span class="tm">${x.s}</span>` : ''}<span class="tt" data-a="openTaskEl" data-id="${x.id}" data-k="${k}" role="button" tabindex="0">${esc(x.text)}</span>${lateTag(st)}<span class="mt">${x.target > 1 ? `${x.count}/${x.target}${x.u ? ' ' + esc(x.u) : ''}` : ''}${x.note ? ic('note', 12) : ''}${x.al != null && x.s ? ic('bell', 12) : ''}${x.rec ? ic('repeat', 12) : ''}</span>${rowSub(st)}</div>`;
}
/* the second line of a task that's on: until when, and how much of its window has gone */
const rowSub = st => st.end != null ? `<span class="psub"><i class="pbar"><i style="width:${Math.round(Math.min(1, Math.max(0, (nowMin() - st.a) / Math.max(1, st.end - st.a))) * 100)}%"></i></i>${L(`until ${toHM(st.end)}`, `hasta las ${toHM(st.end)}`)}</span>` : '';
/* a late one says how long ago in red, on the same line right after its title; the title is what gets cut if they don't fit */
const lateTag = st => st.late != null ? `<span class="pago">${agoTxt(st.late)}</span>` : '';
/* how far through an appointment we are (0–1), and the red line with the time that crosses it */
const nowFrac = (x, nm0) => { const a = toMin(x.s), b = toMin(x.e); return Math.min(1, Math.max(0, (nm0 - a) / Math.max(1, b - a))).toFixed(3); };
const nowLine = nm0 => `<i class="pnx" aria-hidden="true"><b>${toHM(nm0)}</b></i>`;
/* a planned ticket: a ticket stub in its colour (code + title), the same height as an appointment block */
function tkPlanRow(k, p, past, o = {}) {
  const nm0 = nowMin(), isT = k === tkey(), live = isT && !past && !p.done && toMin(p.s) <= nm0 && toMin(p.e) > nm0, st = p.tk.status;
  const when = p.done ? L('done', 'hecho') : evWhen(k, p, nm0, isT), stt = { doing: L('in progress', 'en curso'), test: L('in test', 'en test'), blocked: L('blocked', 'bloqueado') }[st];
  return `<div class="pr ptk${past ? ' past' : ''}${live ? ' pev-now' : ''}${o.line ? ' pnl' : ''}${p.done ? ' dn' : ''}" style="--c:${p.c}${live ? `;--p:${nowFrac(p, nm0)}` : ''}" data-a="openTk2" data-id="${p.id}"${agDrag(`p|${k}|${p.id}`, `${k}:p${p.id}`, !p.done)} role="button" tabindex="0" title="${L('Ticket planned for this time', 'Ticket planificado para esta hora')}">${o.line ? nowLine(nm0) : ''}<span class="tm">${p.s}</span><span class="ptk-b"><b><span class="ptk-c">${esc(p.code)}</span><span class="ptk-t">${esc(p.tk.title || L('Untitled', 'Sin título'))}</span></b><small>${ic(p.done ? 'check' : TYPES[p.tk.type]?.ic || 'ticket', 12)}${durName(toMin(p.e) - toMin(p.s))}${when ? ' · ' + when : ''}${stt ? ' · ' + stt : ''}</small></span></div>`;
}
function gymRow(k, g, st = {}) {
  return `<div class="pr task gym${g.done ? ' dn' : ''}${st.late != null ? ' late' : ''}${st.end != null ? ' pcur' : ''}" style="--c:${g.c}"${agDrag(`g|${k}|gym`, `${k}:gym`, !g.done && k >= tkey())}><button class="ck${g.done ? ' on' : ''}" data-a="gymTog" data-k="${k}" aria-label="${g.done ? L('Undo the workout', 'Quitar el entreno') : L('Log the workout', 'Apuntar el entreno')}">${ic('check', 12, '', 3)}</button>${g.s ? `<span class="tm">${g.s}</span>` : ''}<span class="tt" data-a="gymMenu" data-k="${k}" role="button" tabindex="0">${ic('gym', 13)}${esc(g.text)}</span>${lateTag(st)}<span class="mt">${durName(g.dur)}${g.s && S.gym.al != null && !g.done ? ic('bell', 12) : ''}</span>${rowSub(st)}</div>`;
}
const agEmpty = k => `<div class="psec pse" data-k="${k}"><span>${cap(relDay(k))}</span><small>${cap(fd(k, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''))}</small><em>${L('drop it here', 'suéltalo aquí')}</em></div>`;
P.agenda = () => {
  const ahead = agAhead(), days = agendaDays(), T = tkey(), nm0 = nowMin(), od = overdueTasks(), { curEv, curTk, nx } = nextUp(days);
  /* the hero (v22): a task or the gym that's on says so in red ("On · until 19:00": its row only shows the bar); an
     appointment or planned ticket that's on is already crossed by the line in the list, so the hero shows what's after it */
  const cur = curTk || (nx ? null : curEv);
  const hero = cur ? `<div class="phero now" style="--c:${cur.it.c || EVCOLS[0]}"><span>${curTk ? L(`On · until ${cur.it.e}`, `En curso · hasta las ${cur.it.e}`) : L(`Now · until ${cur.it.e}`, `Ahora · hasta las ${cur.it.e}`)}</span><b>${esc(cur.it.t)}</b></div>`
    : nx ? `<div class="phero" style="--c:${nx.ev ? nx.it.c || EVCOLS[0] : 'var(--acc)'}"><span>${curEv ? L('After that', 'Después') : L('Next up', 'Lo siguiente')} · ${untilTxt(nx.a - Date.now())}</span><b>${esc(nx.ev ? nx.it.t : nx.it.text)}</b><small>${nx.tk ? esc(nx.it.code) + ' · ' : ''}${esc(relDay(nx.k))}, ${nx.it.s}${nx.ev ? '–' + nx.it.e : ''}</small></div>`
      : `<div class="phero calm"><span>${ahead ? L('Nothing with a time in the next days', 'Nada con hora en los próximos días') : L('Nothing else with a time today', 'Nada más con hora hoy')}</span><b>${L('Clear schedule', 'Agenda despejada')}</b></div>`;
  let rows = '', count = 0; const MAX = 80;                // the range you chose decides the length; this only guards against extremes
  if (od.length) rows += `<div class="psec od"><span>${L('Overdue', 'Atrasadas')} · ${od.length}</span><small>${L('drag them to a day', 'arrástralas a un día')}</small></div>${(U.odAll ? od : od.slice(0, 3)).map(t => planRow(t.d, taskAt(t, t.d), false)).join('')}${od.length > 3 ? `<button class="tk-more" data-a="odAll">${U.odAll ? L('Show fewer overdue', 'Ver menos atrasadas') : L(`Show ${od.length - 3} more overdue`, `Ver ${od.length - 3} atrasadas más`)}</button>` : ''}`;
  for (const { k, tasks: all, evs, gym, tkp, sp } of days) {
    const tasks = k === T ? all : all.filter(t => !(t.rec === 'daily' || t.rec === 'weekdays'));   // everyday tasks already show under Today
    const isT = k === T, untimed = tasks.filter(t => !t.s), timed = [...tasks.filter(t => t.s).map(t => ({ m: toMin(t.s), h: x => planRow(k, t, false) })), ...evs.map(e => ({ m: toMin(e.s), e: toMin(e.e), h: x => planRow(k, e, true, isT && toMin(e.e) <= nm0) })), ...(gym?.s ? [{ m: toMin(gym.s), h: x => gymRow(k, gym) }] : []), ...tkp.map(p => ({ m: toMin(p.s), h: x => tkPlanRow(k, p, false) }))].sort((a, b) => a.m - b.m);
    const gu = gym && !gym.s ? gym : null, nAll = tasks.length + (gym ? 1 : 0), nDone = tasks.filter(t => t.done).length + (gym?.done ? 1 : 0);
    if (!isT && !untimed.length && !timed.length && !gu && !sp.length) { rows += agEmpty(k); continue; }
    if (!isT && count >= MAX) break;
    const pend = untimed.filter(t => !t.done);
    let body;
    if (isT) {
      /* Today is a timeline cut by the red NOW line (v22). Above it: what's done or over, and what's late (a task whose window
         ran out, in red with "2 h 34 min ago"), in time order. At the line: what's on — an appointment or planned ticket is
         crossed by the line where now falls in it, and its gone part is shaded; a task or the gym sits on the line with
         "until 19:00" and a bar. Below it: tasks without a time (whenever you can), then what's still to come. */
      const w = taskWins(tasks, evs, gym, tkp), past = [], live = [], next = [];
      const at = t => { if (t.s) return toMin(t.s); const da = t.task?.doneAt; if (da && ymd(new Date(da)) === k) return (da - pd(k).getTime()) / 6e4; return -1; };   // exact, so two ticks in the same minute keep their order
      for (const t of tasks) {
        if (t.done) { past.push({ m: at(t), h: () => planRow(k, t, false) }); continue; }
        if (!t.s) { next.push({ m: -1, h: () => planRow(k, t, false) }); continue; }
        const a = toMin(t.s), end = w.get(t.id);
        if (nm0 < a) next.push({ m: a, h: () => planRow(k, t, false) });
        else if (nm0 < end) live.push({ m: a, tk: true, h: () => planRow(k, t, false, false, { a, end }) });
        else past.push({ m: a, h: () => planRow(k, t, false, false, { late: nm0 - a }) });
      }
      for (const e of evs) { const a = toMin(e.s), b = toMin(e.e); if (b <= nm0) past.push({ m: a, h: () => planRow(k, e, true, true) }); else if (a <= nm0) live.push({ m: a, h: line => planRow(k, e, true, false, { line }) }); else next.push({ m: a, h: () => planRow(k, e, true, false) }); }
      if (gym) {
        const a = gym.s ? toMin(gym.s) : -1, b = a + gym.dur;
        if (gym.done) past.push({ m: a, h: () => gymRow(k, gym) });
        else if (!gym.s || nm0 < a) next.push({ m: a, h: () => gymRow(k, gym) });
        else if (nm0 < b) live.push({ m: a, tk: true, h: () => gymRow(k, gym, { a, end: b }) });
        else past.push({ m: a, h: () => gymRow(k, gym, { late: nm0 - a }) });
      }
      for (const p of tkp) { const a = toMin(p.s), b = toMin(p.e); if (p.done || b <= nm0) past.push({ m: a, h: () => tkPlanRow(k, p, true) }); else if (a <= nm0) live.push({ m: a, h: line => tkPlanRow(k, p, false, { line }) }); else next.push({ m: a, h: () => tkPlanRow(k, p, false) }); }
      const by = (x, y) => x.m - y.m; live.sort(by);
      const crossed = live.some(x => x.tk) ? null : live[0];   // the line crosses the first appointment on, unless a task sits on it
      body = past.length || live.length || next.length ? past.sort(by).map(x => x.h()).join('') + live.map(x => x.h(x === crossed)).join('') + (crossed ? '' : `<div class="pnow"><b>${toHM(nm0)}</b><i></i></div>`) + next.sort(by).map(x => x.h()).join('') : '';
    } else body = (gu && !gu.done ? gymRow(k, gu) : '') + pend.map(t => planRow(k, t, false)).join('') + untimed.filter(t => t.done).map(t => planRow(k, t, false)).join('') + (gu?.done ? gymRow(k, gu) : '') + timed.map(x => x.h()).join('');   // ticked ones stay, marked
    count += pend.length + timed.length + (gu ? 1 : 0);
    rows += `<div class="psec" data-k="${k}"><span>${isT ? L('Today', 'Hoy') : cap(relDay(k))}</span>${isT ? `<small>${nDone}/${nAll} ${L('done', 'hechas')}</small>` : `<small>${cap(fd(k, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''))}</small>`}</div>${sp.map(e => spanPill(k, e, 'pspan')).join('')}${body || (sp.length ? '' : `<div class="pempty">${L('Nothing for today yet.', 'Nada para hoy todavía.')}</div>`)}`;
  }
  return `<div class="card col-flex plan" data-part="agenda"><div class="ch"><h3>${ic('cal', 17)}${L('Your agenda', 'Tu agenda')}</h3><span class="r"><button class="btn sm ghost agr" data-a="agRange" title="${L('How many days to show', 'Cuántos días mostrar')}" aria-haspopup="menu">${AG_RANGES().find(r => r[0] === ahead)[2]}${ic('cd', 12)}</button><button class="btn sm ghost" data-a="qAdd" title="${L('Add with all the options', 'Añadir con todas las opciones')}">${ic('more', 15)}</button><a class="lnk" href="#planner" data-go="planner">${L('Planner', 'Planificador')} ${ic('right', 14)}</a></span></div>
    ${hero}
    <form class="pq" data-f="planQuick"><input name="q" data-inp="planQ" placeholder="${L('Add: “mechanic tomorrow 10:30”, “call the bank Friday”…', 'Añadir: «mecánico mañana 10:30», «llamar al banco el viernes»…')}" autocomplete="off" aria-label="${L('Add a task or appointment', 'Añadir tarea o cita')}"><button class="btn sm ic pri" aria-label="${L('Add', 'Añadir')}">${ic('plus', 15, '', 2.4)}</button><div class="pqp" id="planQP"></div></form>
    <div class="plist" data-list="agenda" data-group="agenda">${rows}${ahead ? '' : agEmpty(ymd(addDays(today(), 1)))}</div>${(() => {                    // a hint of what's beyond the range you chose
      if (ahead >= 7) return '';
      const more = agendaDays(8).slice(ahead + 1).reduce((a, d) => a + d.tasks.filter(t => !t.done && !(t.rec === 'daily' || t.rec === 'weekdays')).length + d.evs.filter(e => !(e.rep === 'daily' || e.rep === 'weekdays')).length + (d.gym ? 1 : 0), 0);
      return more ? `<a class="pmore" href="#planner">${L(`${more} more thing${more === 1 ? '' : 's'} this week`, `${more} ${more === 1 ? 'cosa más' : 'cosas más'} esta semana`)} ${ic('right', 13)}</a>` : '';
    })()}</div>`;
};
IN.planQ = el => { const p = $('#planQP'); if (!p) return; const v = el.value.trim(); p.textContent = v ? quickDesc(parseQuick(v)) : ''; p.classList.toggle('on', !!v); };
F.planQuick = (f, v) => { const q = v.q?.trim(); if (!q) return fieldErr(f.q, L('Write a task or appointment first', 'Escribe primero una tarea o una cita')); const p = parseQuick(q); if (!p.t) return fieldErr(f.q, L('Add a title as well as the date or time', 'Añade un título además de la fecha u hora')); const r = saveItem(p); if (!r) return; f.q.value = ''; agendaRefresh(); savedToast(r); setTimeout(() => $('[data-f="planQuick"] [name=q]')?.focus(), 0); };
setInterval(() => { if (cur === 'home' && !DR.st && $('[data-part="agenda"]') && !$('[data-part="agenda"] [name=q]:focus')) refresh('agenda'); }, 60000);

/* ---------- the day view (side sheet) ---------- */
const HPX = () => innerWidth < 760 ? 44 : 52;                     // pixels per hour
let DV = null;                                                     // { key, form: null | item }
let dvNowT = 0;
function openDay(key) {
  DV = { key, form: null };
  openSheet(dayHTML(), sh => { sh.classList.add('dayv'); dvScroll(true); }, cap(fd(pd(key), { weekday: 'long', day: 'numeric', month: 'long' })));
  sheetClosed = () => { DV = null; clearInterval(dvNowT); $('#sheet')?.classList.remove('dayv'); };
  clearInterval(dvNowT); dvNowT = setInterval(dvNow, 30000);
}
function dvRender(keepScroll) {
  const sh = $('#sheet'); if (!sh || !DV) return;
  const b = $('.sh-b', sh), y = b?.scrollTop || 0;
  sh.innerHTML = dayHTML(); initSegs(sh, new Map(), true); const f = $('.evf', sh); if (f && DV.form) f._item = DV.form;
  if (keepScroll) { $('.sh-b', sh).scrollTop = y; dvMore(); } else dvScroll();
}
const dvMore = () => { const l = $('#sheet .dvlist'); if (l) l.classList.toggle('more', l.scrollHeight > l.clientHeight + 2); };   // fade the pinned list's bottom edge when it scrolls
function dvScroll(first) {
  const b = $('#sheet .sh-b'), tl = $('#dvTl'); if (!b || !tl) return;
  dvMore();
  const g = gymOn(DV.key), its = evOn(DV.key).map(e => toMin(e.s)).concat(tasksOn(DV.key).filter(t => t.s).map(t => toMin(t.s)), g?.s ? [toMin(g.s)] : []);
  const at = DV.key === tkey() ? nowMin() : its.length ? Math.min(...its) : 8 * 60, y = tl.offsetTop + at / 60 * HPX();
  const pin = $('.dvall', b)?.offsetHeight || 0, room = b.clientHeight - pin;          // the task list stays pinned on top: aim below it
  const top = y < b.clientHeight * .72 ? 0 : y - pin - room * .3;
  b.scrollTo({ top: Math.max(0, top), behavior: first || reduced() ? 'auto' : 'smooth' });
}
function dvNow() {
  const n = $('#dvNow'); if (!n || !DV || DV.key !== tkey()) return;
  const m = nowMin(); n.style.top = m / 60 * HPX() + 'px'; n.querySelector('b').textContent = toHM(m);
  $$('#dvTl .tle').forEach(e => e.classList.toggle('live', +e.dataset.s <= m && +e.dataset.e > m));
}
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
  const ts = tasksOn(key), dues = S.tickets.filter(t => t.due === key && t.status !== 'done'), gy = gymOn(key);
  const items = tlLayout([
    ...evOn(key).map(e => ({ kind: 'ev', id: e.id, t: e.t, s: toMin(e.s), e: Math.max(toMin(e.s) + 15, toMin(e.e) || toMin(e.s) + 60), c: e.c || EVCOLS[0], rep: e.rep, n: e.n, al: e.al })),
    ...ts.filter(t => t.s).map(t => { const s = toMin(t.s); return { kind: 'task', id: t.id, t: t.text, s, e: s + 30, c: 'var(--acc)', rep: t.rec, done: t.done, al: t.al }; }),
    ...(gy?.s ? [{ kind: 'gym', id: 'gym', t: gy.text, s: toMin(gy.s), e: Math.min(1440, toMin(gy.s) + gy.dur), c: gy.c, done: gy.done, al: gy.done ? null : S.gym.al }] : []),
    ...tkPlansOn(key).map(p => ({ kind: 'tkp', id: p.id, t: `${p.code} · ${p.tk.title}`, s: toMin(p.s), e: Math.max(toMin(p.s) + 15, toMin(p.e)), c: p.c, done: p.done })),
  ]);
  const nm0 = nowMin(), f = DV.form;
  return `<div class="sh-h dvh"><div class="dvt"><b>${cap(fd(d, { weekday: 'long', day: 'numeric', month: 'long' }))}</b><span class="chip${isT ? ' acc' : ''}">${esc(relNear(key))}</span></div><span class="dv-sp" style="flex:1"></span>
      <span class="seg sm dv-nav"><button data-a="dvNav" data-d="-1" aria-label="${L('Previous day', 'Día anterior')}">${ic('cl', 15)}</button>${isT ? '' : `<button data-a="dvNav" data-d="0">${L('Today', 'Hoy')}</button>`}<button data-a="dvNav" data-d="1" aria-label="${L('Next day', 'Día siguiente')}">${ic('cr', 15)}</button></span>
      <button class="btn sm ic ghost dv-close" data-a="closeSheet" aria-label="${L('Close', 'Cerrar')}">${ic('x', 18)}</button></div>
    <div class="sh-b dvb">
      <form class="pq" data-f="dvQuick"><input name="q" data-inp="dvQ" placeholder="${L('Add to this day: “dentist 17:30”, “buy bread”…', 'Añadir a este día: «dentista 17:30», «comprar pan»…')}" autocomplete="off" aria-label="${L('Add', 'Añadir')}"><button class="btn sm ic pri" aria-label="${L('Add', 'Añadir')}">${ic('plus', 15, '', 2.4)}</button><div class="pqp" id="dvQP"></div></form>
      ${f ? `<form class="evf card" data-f="dvSave" style="--c:${f.k === 'ev' ? f.c || EVCOLS[0] : 'var(--acc)'}"><div class="itf" style="display:grid;gap:10px">${itemFields(f)}</div>
        <div class="row" style="gap:8px">${f.id ? (isRep(f) ? `<button type="button" class="btn sm ghost danger" data-a="dvDel" data-all="0">${L('Delete this day', 'Borrar este día')}</button><button type="button" class="btn sm ghost danger" data-a="dvDel" data-all="1">${L('Delete all', 'Borrar todos')}</button>` : `<button type="button" class="btn sm ghost danger" data-a="dvDel" data-all="1">${L('Delete', 'Borrar')}</button>`) : ''}
        <span style="flex:1"></span><button type="button" class="btn sm ghost" data-a="dvCancel">${L('Cancel', 'Cancelar')}</button><button class="btn sm pri">${f.id ? L('Save', 'Guardar') : L('Add', 'Añadir')}</button></div></form>` : ''}
      <div class="dvall">
        ${spansOn(key).map(e => spanPill(key, e, 'dvspan')).join('')}
        <div class="dvsec">${ic('check', 14)}${L('Tasks', 'Tareas')}<span>${ts.filter(g => g.done).length + (gy?.done ? 1 : 0)}/${ts.length + (gy ? 1 : 0)}</span></div>
        ${(() => { const rows = [...ts.map(g => ({ m: g.s ? toMin(g.s) : -1, h: `<div class="dvg${g.done ? ' done' : ''}"><button class="ck${g.done ? ' on' : ''}" data-a="tkTog" data-id="${g.id}" data-k="${key}" aria-label="${g.done ? L('Mark as not done', 'Marcar como pendiente') : L('Mark as done', 'Marcar como hecha')}">${ic('check', 13, '', 3)}</button>${g.s ? `<span class="tm">${g.s}</span>` : ''}<span class="tx" data-a="dvOpen" data-kind="task" data-id="${g.id}" role="button" tabindex="0">${esc(g.text)}</span>${g.rec ? ic('repeat', 13) : ''}${g.al != null && g.s ? ic('bell', 13) : ''}${g.target > 1 ? `<small>${g.count}/${g.target}</small>` : ''}</div>` })), ...(gy ? [{ m: gy.s ? toMin(gy.s) : -1, h: `<div class="dvg gym${gy.done ? ' done' : ''}" style="--c:${gy.c}"><button class="ck${gy.done ? ' on' : ''}" data-a="gymTog" data-k="${key}" aria-label="${gy.done ? L('Undo the workout', 'Quitar el entreno') : L('Log the workout', 'Apuntar el entreno')}">${ic('check', 13, '', 3)}</button>${gy.s ? `<span class="tm">${gy.s}</span>` : ''}<span class="tx" data-a="gymMenu" data-k="${key}" role="button" tabindex="0">${ic('gym', 13)}${esc(gy.text)}</span><span class="faint" style="font-size:12px;margin-left:auto">${gy.done ? `${gy.w[0].min} min` : durName(gy.dur)}</span></div>` }] : [])].sort((x, y) => x.m - y.m);   // in time order, no time first
          return rows.length ? `<div class="dvlist">${rows.map(r => r.h).join('')}</div>` : `<div class="faint" style="font-size:13px">${L('No tasks for this day.', 'No hay tareas para este día.')}</div>`; })()}
        ${dues.length ? `<div class="row wrap" style="gap:6px;margin-top:4px">${dues.map(t => `<button class="chip blue" data-a="openTk" data-id="${t.id}">${ic('ticket', 12)}${esc(tcode(t))} · ${esc(t.title)}</button>`).join('')}</div>` : ''}
      </div>
      <div class="tl" id="dvTl" style="height:${24 * hp}px">
        ${Array.from({ length: 24 }, (_, h) => `<div class="tlh" style="top:${h * hp}px"><span>${h ? pad(h) + ':00' : ''}</span></div>`).join('')}
        <div class="tlg" data-a="tlNew" aria-label="${L('Add at this time', 'Añadir a esta hora')}"></div>
        ${items.map(it => `<div class="tle ${it.kind}${it.done ? ' dn' : ''}${it.e - it.s < 40 ? ' short' : ''}${isT && it.s <= nm0 && it.e > nm0 ? ' live' : ''}" data-s="${it.s}" data-e="${it.e}" data-kind="${it.kind}" data-id="${it.id}" style="top:${it.s / 60 * hp + 1}px;height:${Math.max(22, (it.e - it.s) / 60 * hp - 2)}px;left:calc(52px + (100% - 56px) * ${it.col / it.nc});width:calc((100% - 56px) / ${it.nc} - 4px);--c:${it.c}" role="button" tabindex="0">
          <b>${it.kind === 'task' ? ic(it.done ? 'check' : 'target', 12) : it.kind === 'gym' ? ic(it.done ? 'check' : 'gym', 12) : it.kind === 'tkp' ? ic(it.done ? 'check' : 'ticket', 12) : ''}${esc(it.t)}${it.rep && it.rep !== 'none' ? ic('repeat', 11) : ''}${it.al != null ? ic('bell', 11) : ''}</b><small>${toHM(it.s)}${it.kind !== 'task' ? '–' + toHM(it.e) : ''}${it.n ? ' · ' + esc(it.n) : ''}</small>${it.kind === 'ev' || it.kind === 'tkp' ? '<i class="rs" aria-hidden="true"></i>' : ''}</div>`).join('')}
        ${isT ? `<div class="tlnow" id="dvNow" style="top:${nm0 / 60 * hp}px"><b>${toHM(nm0)}</b></div>` : ''}
      </div>
    </div>`;
}
A.dvNav = el => { const d = +el.dataset.d; DV.key = d ? ymd(addDays(pd(DV.key), d)) : tkey(); DV.form = null; dvRender(); selDay(DV.key, d || 1); const b = $('#sheet .sh-b'); if (b && !reduced()) b.animate([{ opacity: .3, transform: `translateX(${(d || 1) * 18}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: CB }); };
A.dayOpen = el => openDay(el.dataset.k || U.sel || tkey());
function dvForm(f) { DV.form = f; dvRender(true); setTimeout(() => { const i = $('.evf [name=t]'); i?.focus(); i?.closest('.evf')?.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); }, 30); }
A.tlNew = (el, e) => { if (DR.just || TLD.moved) return; const r = el.getBoundingClientRect(), m = clamp(Math.floor((e.clientY - r.top) / HPX() * 60 / 30) * 30, 0, 23 * 60 + 30); dvForm({ k: 'ev', d: DV.key, s: toHM(m), e: toHM(Math.min(m + 60, 1439)), rep: 'none', c: EVCOLS[0], al: 15 }); };
A.dvOpen = el => {
  const id = el.dataset.id;
  if (el.dataset.kind === 'gym') return A.gymMenu(el);
  if (el.dataset.kind === 'tkp') { sheetClosed?.(); sheetClosed = null; return openTicket(id); }   // the ticket takes the sheet over: the day view lets go first
  if (el.dataset.kind === 'task') { const t = S.tasks.find(x => x.id === id); if (!t) return; dvForm({ k: 'task', id, t: t.t, d: t.d, s: t.s, rep: t.rep, al: t.al, target: t.target, note: t.note, occ: DV.key }); }
  else { const e = S.events.find(x => x.id === id); if (!e) return; dvForm({ k: 'ev', id, t: e.t, d: e.d, s: e.s, e: e.e, rep: e.rep, c: e.c, n: e.n, al: e.al, occ: DV.key }); }
};
A.dvCancel = () => { DV.form = null; dvRender(true); };
IN.dvQ = el => { const p = $('#dvQP'); if (!p) return; const v = el.value.trim(); p.textContent = v ? quickDesc(parseQuick(v, { defDate: DV.key })) : ''; p.classList.toggle('on', !!v); };
/* ---------- the + in each day of the Planner's month: a small box to type something for that day ---------- */
A.mcAdd = (el, e) => { e?.stopPropagation(); quickPop(el.closest('.mc') || el, el.dataset.k); };
function quickPop(anchor, k) {
  qpClose();
  const el = document.createElement('div'); el.className = 'qpop glass'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', L('Add to this day', 'Añadir a este día'));
  el.innerHTML = `<div class="qph">${ic('plus', 14, '', 2.4)}<span>${L('Add to', 'Añadir a')} <b>${esc(cap(relDay(k)))}</b></span><button type="button" class="btn sm ic ghost" data-a="qpMore" data-k="${k}" title="${L('All the options', 'Todas las opciones')}" aria-label="${L('All the options', 'Todas las opciones')}">${ic('more', 15)}</button></div>
    <form class="qpf" data-f="cellQuick" data-k="${k}"><input class="in" name="q" autocomplete="off" data-inp="cellQ" placeholder="${L('“buy bread”, “dentist 17:30”…', '«comprar pan», «dentista 17:30»…')}" aria-label="${L('What to add', 'Qué añadir')}"><button class="btn pri sm ic" type="submit" aria-label="${L('Add', 'Añadir')}">${ic('plus', 16, '', 2.4)}</button></form>
    <div class="qpd faint" id="qpD">${L('A task for this day · with a time and a length (“10-11”, “1h”) it’s an appointment', 'Una tarea para este día · con hora y duración («10-11», «1h») es una cita')}</div>`;
  document.body.append(el); el._anchor = anchor;
  if (typeof pushFocus === 'function') pushFocus(el, anchor);
  const phone = innerWidth < 600, r = anchor.getBoundingClientRect(), w = Math.min(320, innerWidth - 24), h = el.offsetHeight;
  if (phone) { el.style.left = '12px'; el.style.right = '12px'; el.style.top = '72px'; }          // up top, clear of the keyboard
  else { let top = r.bottom + 6; if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 6); el.style.width = w + 'px'; el.style.top = top + 'px'; el.style.left = clamp(r.left, 8, innerWidth - w - 8) + 'px'; }
  anchor.classList.add('adding');
  if (!reduced()) el.animate([{ opacity: 0, transform: 'translateY(-6px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: CB });
  setTimeout(() => $('input', el)?.focus(), 30);
}
function qpClose(restore = false) { const el = $('.qpop'); if (!el) return; el._anchor?.classList.remove('adding'); if (typeof popFocus === 'function') popFocus(el, restore); el.remove(); }
IN.cellQ = el => { const d = $('#qpD'), k = el.form.dataset.k, v = el.value.trim(); if (d) d.textContent = v ? quickDesc(parseQuick(v, { defDate: k })) : L('A task for this day · with a time and a length (“10-11”, “1h”) it’s an appointment', 'Una tarea para este día · con hora y duración («10-11», «1h») es una cita'); };
F.cellQuick = (f, v) => {
  const q = v.q?.trim(), k = f.dataset.k; if (!q) return fieldErr(f.q, L('Write a task or appointment first', 'Escribe primero una tarea o una cita'));
  const p = parseQuick(q, { defDate: k }); if (!p.t) return fieldErr(f.q, L('Add a title as well as the date or time', 'Añade un título además de la fecha u hora'));
  const r = saveItem(p); if (!r) return;
  qpClose(); U.sel = r.it.d; agendaRefresh(); savedToast(r); pop($(`.mc[data-k="${r.it.d}"] .dn b`));
};
A.qpMore = el => { const k = el.dataset.k, q = $('.qpop input')?.value.trim(); qpClose(); itemModal(q ? { ...parseQuick(q, { defDate: k }) } : { d: k }); };
addEventListener('pointerdown', e => { const p = $('.qpop'); if (p && !p.contains(e.target) && !e.target.closest('.mcadd')) qpClose(false); }, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && $('.qpop')) { e.stopPropagation(); qpClose(true); } }, true);
F.dvQuick = (f, v) => { const q = v.q?.trim(); if (!q) return fieldErr(f.q, L('Write a task or appointment first', 'Escribe primero una tarea o una cita')); const p = parseQuick(q, { defDate: DV.key }); if (!p.t) return fieldErr(f.q, L('Add a title as well as the date or time', 'Añade un título además de la fecha u hora')); const r = saveItem(p); if (!r) return; agendaRefresh(); savedToast(r); dvFocus(r.it.id); $('[data-f="dvQuick"] [name=q]')?.focus(); };
F.dvSave = (f, v) => {
  const f0 = DV.form; if (!f0) return; if (!v.t?.trim()) return fieldErr(f.t, L('Write a title', 'Escribe un título'));
  const r = saveItem({ ...v, note: f0.note }, f0.id ? { k: f0.k, id: f0.id } : null); if (!r) return;
  DV.form = null; if (r.it.d !== DV.key && !isRep(r.it)) DV.key = r.it.d; agendaRefresh(); savedToast(r, !f0.id); dvFocus(r.it.id);
};
function dvFocus(id) { const it = $(`#dvTl .tle[data-id="${id}"]`), b = $('#sheet .sh-b'); if (it && b) { b.scrollTo({ top: Math.max(0, it.offsetTop + $('#dvTl').offsetTop - b.clientHeight * .35), behavior: reduced() ? 'auto' : 'smooth' }); pop(it); } }
A.dvDel = el => {
  const f = DV.form; if (!f?.id) return; snapshot(); const all = el.dataset.all === '1';
  if (f.k === 'ev') { const e = S.events.find(x => x.id === f.id); if (e && !all && isRep(e)) (e.skip ||= []).push(f.occ || DV.key); else S.events = S.events.filter(x => x.id !== f.id); }
  else delTask(f.occ || DV.key, f.id, all ? 'every' : false);
  save(); DV.form = null; agendaRefresh(); toast(all ? L('Deleted', 'Borrado') : L('Removed from this day', 'Quitado de este día'), 'trash', { undo: true });
};

/* ---------- move and stretch things on the timeline ---------- */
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
    const sm = it.querySelector('small'); if (sm) sm.textContent = it.dataset.kind === 'task' ? toHM(s) : `${toHM(s)}–${toHM(Math.min(en, 1439))}`;
  };
  const done = () => { clearTimeout(lp); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  const up = ev => {
    if (ev.pointerId !== pid) return; done(); it.classList.remove('grab');
    if (!on) { if (!e.target.closest('.rs')) A.dvOpen(it); return; }
    setTimeout(() => { TLD.moved = false; }, 60);
    if (it.dataset.kind === 'gym') { S.gym.at[DV.key] = toHM(s); S.gym.fired = ''; toast(L(`Gym moved to ${toHM(s)} for this day only · the weekly time is set in Gym`, `Gym a las ${toHM(s)} solo este día · la hora de cada semana se cambia en Gym`), 'gym'); }
    else if (it.dataset.kind === 'task') { const t = S.tasks.find(x => x.id === it.dataset.id); if (t) { t.s = toHM(s); t.fired = null; if (!isRep(t)) t.d = DV.key; } }
    else if (it.dataset.kind === 'tkp') { const t = tkById(it.dataset.id); if (t?.plan) { t.plan = { d: DV.key, s: toHM(s), e: toHM(Math.min(en, 1439)) }; } }
    else { const x = S.events.find(o => o.id === it.dataset.id); if (x) { x.s = toHM(s); x.e = toHM(Math.min(en, 1439)); x.fired = null; if (isRep(x)) toast(L('Time changed for every day of the series', 'Hora cambiada en todos los días de la serie'), 'repeat'); } }
    save(); agendaRefresh();
  };
  addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});
addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('#dvTl .tle')) { e.preventDefault(); A.dvOpen(e.target.closest('.tle')); } });

/* ---------- drag tasks, appointments and due dates from one day to another in the month grid ---------- */
DROP.agenda = (id, to) => {
  const [kind, from, xid] = id.split('|'); if (!to || from === to) return false;
  if (kind === 'g') { if (!gymMove(from, to)) return false; agendaRefresh(); return true; }   // gymMove checks, saves and says what it did
  const it = kind === 'k' ? S.tasks.find(x => x.id === xid) : kind === 'e' ? S.events.find(x => x.id === xid) : kind === 'p' ? tkById(xid) : null;
  if (!it || (kind !== 'p' && isRep(it)) || (kind === 'p' && !it.plan)) return false;
  snapshot();
  if (kind === 'p') it.plan.d = to; else { it.d = to; it.fired = null; }
  save(); agendaRefresh();
  const what = kind === 'p' ? tcode(it) : it.t, td = relDay(to).toLowerCase();
  toast(L(`“${what}” moved to ${td}`, `«${what}» pasa a ${/^\d/.test(td) ? 'el ' : ''}${td}`), 'cal', { undo: true });
  return true;
};
DROP.days = (id, to, ids) => {
  const [kind, from, xid] = id.split('|');
  if (!to || from === to) { refresh('mgrid'); return; }
  let what = '';
  if (kind === 'k') { const t = S.tasks.find(x => x.id === xid); if (t && !isRep(t)) { t.d = to; t.fired = null; what = t.t; } }
  else if (kind === 'e') { const e = S.events.find(x => x.id === xid); if (e) { if (e.d2) e.d2 = ymd(addDays(pd(e.d2), dayN(e.d, to))); e.d = to; e.fired = null; what = e.t; } }
  else if (kind === 't') { const t = S.tickets.find(x => x.id === xid); if (t) { t.due = to; what = tcode(t); } }
  else if (kind === 'p') { const t = S.tickets.find(x => x.id === xid); if (t?.plan) { t.plan.d = to; what = tcode(t); } }
  else if (kind === 'g') { U.sel = to; if (!gymMove(from, to)) refresh('mgrid'); return; }
  save(); selDay(to, 0, true); refresh('agenda', 'rings'); remBadge(); if (DV) dvRender(true);
  if (what) toast(L(`“${what}” moved to ${relDay(to).toLowerCase()}`, `«${what}» movido a ${relDay(to).toLowerCase()}`), 'cal');
};

/* ---------- alerts: tasks with a time and appointments, a few minutes before or at the time ---------- */
function alertsDue() {
  const out = [], days = [-1, 0, 1].map(i => ymd(addDays(today(), i)));
  for (const k of days) {
    for (const t of S.tasks) if (t.s && t.al != null && taskOn(t, k) && !taskAt(t, k).done) out.push({ ev: false, it: t, k, at: atTime(k, t.s) - t.al * 6e4, title: t.t });
    for (const e of S.events) if (e.al != null && !e.d2 && repOn(e.d, e.rep, k, e.skip, e.until)) out.push({ ev: true, it: e, k, at: atTime(k, e.s) - e.al * 6e4, title: e.t });
    const g = gymOn(k); if (g?.s && !g.done && S.gym.al != null) out.push({ ev: true, k, at: atTime(k, g.s) - S.gym.al * 6e4, title: g.text, it: { id: 'gym', s: g.s, e: toHM(toMin(g.s) + g.dur), get fired() { return S.gym.fired || ''; }, set fired(v) { S.gym.fired = v; } } });
  }
  return out;
}
function remTick() {
  const now = Date.now(); let fired = 0;
  for (const a of alertsDue()) {
    const occ = `${a.k}T${a.it.s}`; if (a.at > now || (a.it.fired && a.it.fired >= occ)) continue;
    a.it.fired = occ; fired++;
    if (now - a.at < 2 * 36e5) alertFire(a);
  }
  if (fired) { save(); if (cur === 'home') refresh('agenda'); }
  remBadge();
}
function alertFire(a) {
  const when = a.it.s, soon = atTime(a.k, when) - Date.now(), body = [relDay(a.k) + ', ' + when + (a.ev ? '–' + a.it.e : ''), soon > 6e4 ? untilTxt(soon) : '', a.ev && a.it.n ? a.it.n : ''].filter(Boolean).join(' · ');
  beep(); toast(`${a.ev ? L('Coming up', 'Ahora viene') : L('Reminder', 'Aviso')}: ${a.title} · ${when}`, a.ev ? 'cal' : 'bell');
  if (notifState() === 'granted' && (document.hidden || !document.hasFocus())) showNotif((a.ev ? '📅 ' : '⏰ ') + a.title, body, 'al-' + a.it.id, { k: a.k, id: a.it.id });
}
/* the red badge on Planner: overdue tasks, and today's timed tasks whose time has passed */
function remBadge() {
  const b = $('#rail [data-go="planner"]'); if (!b || !S?.tasks) return;
  const T = tkey(), m = nowMin(), k = overdueTasks().length + tasksOn(T).filter(t => t.s && !t.done && toMin(t.s) <= m).length;
  let s = b.querySelector('.rbadge');
  if (!k) { s?.remove(); return; }
  if (!s) { s = document.createElement('span'); s.className = 'rbadge'; b.append(s); }
  s.textContent = k > 9 ? '9+' : k;
}
const remReady = () => typeof S !== 'undefined' && S?.tasks;
setInterval(() => { if (remReady()) remTick(); }, 15000);
addEventListener('visibilitychange', () => { if (!document.hidden && remReady()) remTick(); });
addEventListener('focus', () => { if (remReady()) remTick(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data?.type === 'rem') go('planner').then(() => { if (e.data.k) openDay(e.data.k); }); });
setTimeout(() => { if (typeof notifState === 'function' && notifState() === 'granted') swReg(); if (remReady()) remTick(); }, 2500);

Object.assign(WIDGETS, {
  plan: { p: 'agenda', tone: '#7D7AFF', ic: 'cal', n: ['Your agenda', 'Tu agenda'], d: ['What’s next, then today, tomorrow and the coming days — tasks and appointments together', 'Lo siguiente y después hoy, mañana y los próximos días: tareas y citas juntas'], size: 'l', sizes: ['m', 'l', 'xl'] },
});
