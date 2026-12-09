/* ================= GYM ================= */
PAGES.gym = {
  t: 'Gym', es: 'Gym', ic: 'gym',
  render() {
    return `${P.ghead()}<div class="g">${P.gkpi()}${P.gweek()}${P.heat()}${P.plan()}${P.wlist()}<div class="s5" style="display:grid;gap:16px;align-content:start">${P.bw()}${P.prs()}</div></div>`;
  },
  mount() { heatToday(); },
};
P.ghead = () => {
  const n = weekWorkouts().filter(Boolean).length, plan = gymTypeOn(tkey()) || 'Rest', st = weekStreak(), g = gymOn(tkey(), true), at = g?.s && !g.done ? L(` at ${g.s}`, ` a las ${g.s}`) : '';
  return `<div class="ph" data-part="ghead"><div><h1 data-reveal>Gym</h1><p>${L(`<b>${n} of ${S.gym.target}</b> sessions this week · ${st}-week streak · today is ${esc(plan.toLowerCase())}${plan === 'Rest' ? '' : ' day'}${at}`, `<b>${n} de ${S.gym.target}</b> sesiones esta semana · racha de ${st} semana${st === 1 ? '' : 's'} · hoy toca ${esc(wt(plan).toLowerCase())}${at}`)}</p></div>
    <div class="acts"><button class="btn" data-a="bwAdd">${ic('scale', 17)}${L('Bodyweight', 'Peso')}</button><button class="btn pri" data-a="logWorkout">${ic('plus', 17, '', 2.2)}${L('Log workout', 'Apuntar entreno')}</button></div></div>`;
};
P.gkpi = () => {
  const y = String(today().getFullYear()), n = weekWorkouts().filter(Boolean).length, yr = S.workouts.filter(w => w.date.startsWith(y));
  const W = [...S.weight].sort((a, b) => a.d.localeCompare(b.d)), last = W[W.length - 1], ref = W.filter(w => w.d <= ymd(addDays(today(), -28))).pop();
  const dl = last && ref ? last.kg - ref.kg : null, tg = S.gym.target, togo = Math.max(0, tg - n), tr = dur(sum(yr, w => w.min) * 60000);
  const k = [
    ['gym', L('This week', 'Esta semana'), n, 'int', L(`target ${tg} · ${togo} to go`, `objetivo ${tg} · faltan ${togo}`)],
    ['flame', L('Week streak', 'Racha semanal'), weekStreak(), 'int', L(`weeks hitting ${tg}+ sessions`, `semanas con ${tg}+ sesiones`)],
    ['cal', L(`Sessions in ${y}`, `Sesiones en ${y}`), yr.length, 'int', L(`${tr} trained`, `${tr} entrenados`)],
    ['scale', L('Bodyweight', 'Peso corporal'), last?.kg || 0, 'kg', dl != null ? `<b class="${dl <= 0 ? 'up' : 'down'}">${dl > 0 ? '+' : ''}${num(dl, 1)} kg</b> ${L('in 4 weeks', 'en 4 semanas')}` : L('log your first weigh-in', 'apunta tu primer pesaje')]];
  return `<div class="s12 g" data-part="gkpi" style="gap:16px">${k.map(([i, l, v, f, s]) => `<div class="card kpi s3"><div class="lb">${ic(i, 16)}${l}</div><div class="v" data-count="${v}" data-fmt="${f}">${v ? FMT[f](v) : '—'}</div><div class="sub">${s}</div></div>`).join('')}</div>`;
};
/* training calendar: starts on the day you choose (or, automatically, the day you started) and never ends —
   more weeks are added as you scroll towards the future */
const gymSince = () => [S.profile.since, ...S.workouts.map(w => w.date)].filter(Boolean).sort()[0] || tkey();
const gymFrom = () => { const T = tkey(), f = S.gym.from || gymSince(); return f > T ? T : f; };
const HCELL = matchMedia('(pointer:coarse)').matches ? 32 : 22;   // bigger days on touch screens
const HC = HCELL + 4;                            // column pitch: cell + 4px gap
function heatCols(first, s0, c0, c1, st) {
  const T = tkey(), soon = ymd(addDays(today(), 14)), cells = [], months = [];
  for (let c = c0; c < c1; c++) {
    const wk = Array.from({ length: 7 }, (_, r) => addDays(first, c * 7 + r)), m = wk.find(d => d.getDate() === 1) || (c === 0 ? wk.find(d => ymd(d) >= s0) : null);
    if (m && c - st.last > 2) { const y = c === 0 || m.getMonth() === 0; months.push(`<span style="left:${c * HC}px"${y ? ' class="y"' : ''}>${cap(fd(m, { month: 'short' }).replace('.', ''))}${y ? ` <em>${m.getFullYear()}</em>` : ''}</span>`); st.last = c; }
    for (let r = 0; r < 7; r++) {
      const d = wk[r], k = ymd(d), n = d.getDate();
      if (k < s0) { cells.push('<i class="b"></i>'); continue; }
      const w = woOn(k), fut = k > T, plan = gymTypeOn(k);
      const cls = [fut ? 'f' : 'p', k === T ? 't' : '', k === s0 ? 's' : '', n === 1 ? 'm1' : '', w.length ? 'w' : ''].filter(Boolean).join(' ');
      const bg = w.length ? (w.length > 1 ? `background:linear-gradient(135deg,${wcol(w[0].type)} 50%,${wcol(w[1].type)} 50%);--wi:${toneInk(wcol(w[0].type))}` : `background:${wcol(w[0].type)};--wi:${toneInk(wcol(w[0].type))}`) : '';
      const dot = fut && k <= soon && plan && plan !== 'Rest' ? `--pc:${wcol(plan)}` : '';
      const tip = `${cap(fd(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}${k === s0 ? ' · ' + L('calendar starts', 'empieza el calendario') : ''}${w.length ? ' · ' + w.map(x => `${wt(x.type)} ${x.min} min`).join(', ') : fut ? (dot ? ' · ' + L('plan', 'plan') + ': ' + wt(plan) : '') : ' · ' + L('tap to log a workout', 'pulsa para apuntar un entreno')}`;
      cells.push(`<i class="${cls}${dot ? ' pl' : ''}" style="${bg}${bg && dot ? ';' : ''}${dot}" title="${esc(tip)}"${fut ? '' : ` data-a="heatDay" data-k="${k}" role="button" tabindex="${k === T ? '0' : '-1'}" aria-label="${esc(tip)}"`}>${n}</i>`);
    }
  }
  return { cells, months };
}
P.heat = () => {
  const s0 = gymFrom(), first = weekStartOf(pd(s0)), tw = weekStartOf(today()), toToday = Math.round((tw - first) / 6048e5);
  const weeks = Math.max(53, toToday + 27, U.heatFirst === s0 ? U.heatW || 0 : 0), st = { last: -9 };
  U.heatW = weeks; U.heatFirst = s0;
  const { cells, months } = heatCols(first, s0, 0, weeks, st);
  const ws = S.profile.weekStart ?? 1, used = [...new Set(S.workouts.map(w => w.type))], since = fd(pd(s0), { day: 'numeric', month: 'short', year: 'numeric' });
  return `<div class="card s8" data-part="heat"><div class="ch"><h3>${ic('cal', 17)}${L('Training calendar', 'Calendario de entrenos')}</h3><span class="r"><button class="btn sm ghost hsince" data-a="heatFrom" title="${L('Choose where the calendar starts', 'Elige desde cuándo empieza el calendario')}" aria-label="${L(`Starts ${since}. Change`, `Empieza el ${since}. Cambiar`)}">${ic('flag', 14)}<span class="hide-m">${L('since', 'desde el')} ${since}</span></button>
    <span class="seg sm hnav"><button data-a="heatNav" data-d="-1" aria-label="${L('Earlier', 'Antes')}">${ic('cl', 15)}</button><button data-a="heatNav" data-d="0">${L('Today', 'Hoy')}</button><button data-a="heatNav" data-d="1" aria-label="${L('Later', 'Después')}">${ic('cr', 15)}</button></span></span></div>
    <div class="gcal"><div class="gdays"><span></span>${Array.from({ length: 7 }, (_, r) => `<span>${cap(dayName((ws + r) % 7, 'short').replace('.', ''))}</span>`).join('')}</div>
      <div class="hscroll" id="gHeat" data-today="${toToday}" data-s0="${s0}" data-lab="${st.last}"><div style="width:${weeks * HC - 4}px"><div class="hmonths">${months.join('')}</div><div class="gheat" style="grid-template-columns:repeat(${weeks},${HCELL}px)">${cells.join('')}</div></div></div></div>
    ${used.length ? `<div class="tbreak">${used.map(t => { const Lw = S.workouts.filter(w => w.type === t && w.date >= s0); return Lw.length ? `<div><span><i style="background:${wcol(t)}"></i>${esc(wt(t))}</span><b data-count="${Lw.length}">${Lw.length}</b><span>${L('avg', 'media')} ${Math.round(sum(Lw, w => w.min) / Lw.length)} min</span></div>` : ''; }).join('')}</div>` : `<p class="faint" style="margin:14px 0 0;font-size:13px">${L('Tap any day up to today to log a workout on it. The flag sets where the calendar starts.', 'Pulsa cualquier día hasta hoy para apuntar un entreno en él. Con la bandera eliges desde cuándo empieza el calendario.')}</p>`}</div>`;
};
/* half a year more, appended in place when you get near the end */
function heatMore(e) {
  const s0 = e.dataset.s0, first = weekStartOf(pd(s0)), c0 = U.heatW, c1 = c0 + 26, st = { last: +e.dataset.lab };
  const { cells, months } = heatCols(first, s0, c0, c1, st), g = $('.gheat', e);
  g.insertAdjacentHTML('beforeend', cells.join('')); $('.hmonths', e).insertAdjacentHTML('beforeend', months.join(''));
  g.style.gridTemplateColumns = `repeat(${c1},${HCELL}px)`; g.parentElement.style.width = `${c1 * HC - 4}px`;
  e.dataset.lab = st.last; U.heatW = c1;
}
const heatEdges = e => {
  if (e.scrollLeft + e.clientWidth > e.scrollWidth - e.clientWidth * 1.5) heatMore(e);
  e.classList.toggle('sl', e.scrollLeft > 4); e.classList.toggle('se', e.scrollLeft + e.clientWidth >= e.scrollWidth - 4);
};
function heatToday(smooth) { const e = $('#gHeat'); if (!e) return; const x = Math.max(0, (+e.dataset.today) * HC - e.clientWidth * .35); smooth && !reduced() ? e.scrollTo({ left: x, behavior: 'smooth' }) : (e.scrollLeft = x); heatEdges(e); }
document.addEventListener('scroll', e => { if (e.target.id === 'gHeat') heatEdges(e.target); }, true);
document.addEventListener('keydown', e => {
  const cell = e.target?.closest?.('#gHeat i[data-k]'); if (!cell) return;
  const delta = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }[e.key];
  if (!delta) return;
  e.preventDefault();
  const next = $(`#gHeat i[data-k="${ymd(addDays(pd(cell.dataset.k), delta))}"]`);
  if (next) { cell.tabIndex = -1; next.tabIndex = 0; next.focus(); }
});
A.heatFrom = () => {
  const cur = gymFrom(), auto = gymSince(), T = today(), y = T.getFullYear(), fdl = d => fd(pd(d), { day: 'numeric', month: 'short', year: 'numeric' });
  const pre = [[L('This month', 'Este mes'), ymd(new Date(y, T.getMonth(), 1))], [L(`1 Jan ${y}`, `1 ene ${y}`), `${y}-01-01`], [L('6 months ago', 'Hace 6 meses'), ymd(addMonths(T, -6))], [L('1 year ago', 'Hace 1 año'), ymd(addMonths(T, -12))], [L('2 years ago', 'Hace 2 años'), ymd(addMonths(T, -24))]];
  if (S.workouts.length) pre.push([L('First workout', 'Primer entreno'), [...S.workouts].map(w => w.date).sort()[0]]);
  modal(L('Where does the calendar start?', '¿Desde cuándo empieza el calendario?'), `
    <p class="muted" style="margin:0 0 12px">${L('Pick an earlier day to log older workouts. Forwards, the calendar keeps going for as long as you scroll.', 'Elige un día anterior para apuntar entrenos más antiguos. Hacia delante, el calendario no se acaba: sigue mientras te desplaces.')}</p>
    <div class="rqp" style="margin-bottom:12px">${pre.map(([t, v]) => `<button type="button" class="chip${v === cur ? ' acc' : ''}" data-a="heatFromPre" data-v="${v}">${t}</button>`).join('')}</div>
    <label class="f">${L('Start date', 'Fecha de inicio')}<input class="in" type="date" name="from" value="${cur}" max="${tkey()}" required></label>
    <p class="faint" style="margin:10px 0 0;font-size:13px">${L(`Automatic: ${fdl(auto)} (when you started).`, `Automático: ${fdl(auto)} (cuando empezaste).`)}</p>`, {
    submit: L('Save', 'Guardar'),
    extra: S.gym.from ? `<button type="button" class="btn ghost" data-a="heatFromAuto">${L('Back to automatic', 'Volver a automático')}</button>` : '',
    onSubmit: v => {
      if (!v.from) return false;
      S.gym.from = v.from > tkey() ? tkey() : v.from; save(); heatReset();
      const hid = S.workouts.filter(w => w.date < S.gym.from).length;
      toast(hid ? L(`Starts ${fdl(S.gym.from)} · ${hid} older workout${hid === 1 ? '' : 's'} stay saved, just not shown here`, `Empieza el ${fdl(S.gym.from)} · ${hid} entreno${hid === 1 ? '' : 's'} anterior${hid === 1 ? '' : 'es'} sigue${hid === 1 ? '' : 'n'} guardado${hid === 1 ? '' : 's'}, solo no se ve${hid === 1 ? '' : 'n'} aquí`) : L(`Calendar starts ${fdl(S.gym.from)}`, `El calendario empieza el ${fdl(S.gym.from)}`), 'flag');
    }
  });
};
A.heatFromPre = el => { const i = $('#modal [name=from]'); if (i) i.value = el.dataset.v; $$('#modal .rqp .chip').forEach(c => c.classList.toggle('acc', c === el)); pop(el); };
A.heatFromAuto = () => { S.gym.from = null; save(); closeModal(); heatReset(); toast(L('The calendar starts when you started again', 'El calendario vuelve a empezar cuando empezaste'), 'flag'); };
function heatReset() { U.heatW = 0; refresh('heat'); const e = $('#gHeat'); if (e) { e.scrollLeft = 0; heatEdges(e); } }
A.heatNav = el => { const d = +el.dataset.d, e = $('#gHeat'); if (!e) return; if (!d) return heatToday(true); e.scrollBy({ left: d * e.clientWidth * .8, behavior: reduced() ? 'auto' : 'smooth' }); };
A.heatDay = el => { const w = woOn(el.dataset.k); workoutModal(w.length ? w[0] : { date: el.dataset.k }); };
P.plan = () => {
  const ws = S.profile.weekStart ?? 1, td = today().getDay();
  return `<div class="card s4" data-part="plan"><div class="ch"><h3>${ic('queue', 17)}${L('Weekly plan', 'Plan semanal')}</h3><span class="row" style="gap:6px;font-size:13px;color:var(--ink3)"><button class="btn sm ghost" data-a="gTypes" title="${L('Your workout types', 'Tus tipos de entreno')}">${ic('edit', 14)}${L('Types', 'Tipos')}</button>${L('Target', 'Objetivo')}<input class="in sm" type="number" min="1" max="14" value="${S.gym.target}" data-ch="gTarget" style="width:56px" aria-label="${L('Sessions per week', 'Sesiones por semana')}"></span></div>
    <div class="plan">${Array.from({ length: 7 }, (_, i) => { const d = (ws + i) % 7; return `<div class="pd${d === td ? ' tdy' : ''}"><b>${cap(dayName(d, 'short').replace('.', ''))}</b><select class="in sm" data-ch="gPlan" data-d="${d}" aria-label="${L('Plan for', 'Plan del')} ${dayName(d)}">${[...gymTypes().map(t => t.n), 'Rest'].concat(gymTypes().some(t => t.n === S.gym.plan[d]) || S.gym.plan[d] === 'Rest' ? [] : [S.gym.plan[d]]).map(t => `<option value="${esc(t)}"${S.gym.plan[d] === t ? ' selected' : ''}>${esc(wt(t))}</option>`).join('')}</select>${S.gym.plan[d] && S.gym.plan[d] !== 'Rest' ? `<input class="in sm" type="time" data-ch="gTime" data-d="${d}" value="${S.gym.times?.[d] || ''}" placeholder="${L('Time', 'Hora')}" data-pk-clear aria-label="${L('Time on', 'Hora del')} ${dayName(d)}">` : '<span></span>'}</div>`; }).join('')}</div>
    <button class="btn sm ghost" data-a="gymAllTimes" style="margin-top:10px">${ic('clock', 15)}${L('Same time for every session', 'Misma hora para todos los entrenos')}</button></div>`;
};
CH.gPlan = el => { S.gym.plan[el.dataset.d] = el.value; save(); refresh('ghead', 'plan'); const dn = dayName(+el.dataset.d); toast(L(`${dn}s are now ${el.value.toLowerCase()}`, `Los ${dn} ahora toca ${wt(el.value).toLowerCase()}`), 'cal'); };
const dayNames = d => { const n = dayName(d); return L(`${n}s`, /s$/.test(n) ? n : n + 's'); };
A.gymAllTimes = () => { const k = Array.from({ length: 7 }, (_, i) => ymd(addDays(today(), i))).find(x => { const t = gymTypeOn(x); return t && t !== 'Rest'; }) || tkey(); gymTimeModal(k, 'every'); };
CH.gTime = el => {
  const d = +el.dataset.d; if (el.value) S.gym.times[d] = el.value; else delete S.gym.times[d]; S.gym.fired = ''; save(); agendaRefresh();
  toast(el.value ? L(`${dayNames(d)}: gym at ${el.value}`, `Los ${dayNames(d)}, gym a las ${el.value}`) : L(`${dayNames(d)}: gym without a set time`, `Los ${dayNames(d)}, gym sin hora fija`), 'clock');
};
/* ---------- the gym in your days: agenda, planner and the day view ---------- */
function gymRefresh() { agendaRefresh(); if (cur === 'gym') refresh(...gymParts(), 'plan'); }
/* ---------- changing one particular day: another type, a rest day, or moving the session to another day ---------- */
function gymTidy(k) { const wd = pd(k).getDay(); if (S.gym.day[k] === S.gym.plan[wd]) delete S.gym.day[k]; if (S.gym.at[k] != null && S.gym.at[k] === (S.gym.times[wd] || '')) delete S.gym.at[k]; }
function gymDaySet(k, type) {
  snapshot(); const was = gymTypeOn(k); S.gym.day[k] = type; gymTidy(k); S.gym.fired = ''; save(); gymRefresh();
  toast(type === 'Rest' ? L(`${cap(relDay(k))}: rest day`, `${cap(relDay(k))}: descanso`) : L(`${cap(relDay(k))}: ${wt(type).toLowerCase()} (this day only)`, `${cap(relDay(k))}: ${wt(type).toLowerCase()} (solo ese día)`), 'gym', { undo: was !== type });
}
function gymMove(from, to) {
  if (!to || from === to) return false;
  const g = gymOn(from, true);
  if (!g || g.done) { toast(L('That workout is already logged', 'Ese entreno ya está apuntado'), 'info'); return false; }
  if (to < tkey()) { toast(L('Move it to today or a day ahead', 'Muévelo a hoy o a un día que venga'), 'info'); return false; }
  if (woOn(to).length) { toast(L('That day already has a workout logged', 'Ese día ya tiene un entreno apuntado'), 'info'); return false; }
  snapshot();
  const prev = gymOn(to, true);
  S.gym.day[from] = 'Rest'; S.gym.day[to] = g.type; delete S.gym.at[from];
  if (g.s) S.gym.at[to] = g.s; else S.gym.at[to] = '';
  gymTidy(from); gymTidy(to); S.gym.fired = ''; save(); gymRefresh();
  const td = relDay(to).toLowerCase();
  toast(L(`${wt(g.type)} moved to ${td}${prev ? ` (instead of ${wt(prev.type).toLowerCase()})` : ''} · ${relDay(from).toLowerCase()} is a rest day`, `${wt(g.type)} pasa a ${/^\d/.test(td) ? 'el ' : ''}${td}${prev ? ` (en lugar de ${wt(prev.type).toLowerCase()})` : ''} · ${relDay(from).toLowerCase()} descansas`), 'gym', { undo: true });
  return true;
}
function gymMoveModal(k) {
  const g = gymOn(k, true); if (!g) return;
  modal(L('Move the session', 'Mover la sesión'), `
    <p class="muted" style="margin:0 0 12px">${L(`${esc(g.text)} on ${relDay(k).toLowerCase()} → which day? That day becomes a rest day; your weekly plan doesn't change.`, `${esc(g.text)} del ${relDay(k).toLowerCase()} → ¿a qué día? Ese día pasa a ser de descanso; tu plan semanal no cambia.`)}</p>
    <label class="f">${L('New day', 'Nuevo día')}<input class="in" type="date" name="to" value="${ymd(addDays(pd(k), 1))}" min="${tkey()}" data-pk-dots></label>`, {
    submit: L('Move', 'Mover'), onSubmit: (v, f) => { if (!v.to || v.to === k) return fieldErr(f.to, L('Pick a different day', 'Elige un día distinto')); gymMove(k, v.to); }
  });
}
DROP.gymdays = (id, to) => { const [, from] = id.split('|'); if (!gymMove(from, to)) refresh('gweek'); };
/* ---------- the next two weeks, where each day can be changed or the session dragged to another day ---------- */
P.gweek = () => {
  const ws = weekStartOf(today()), T = tkey(), on = S.gym.agenda !== false;
  const cells = Array.from({ length: 14 }, (_, i) => {
    const d = addDays(ws, i), k = ymd(d), g = gymOn(k, true), fut = k >= T, ch = S.gym.day[k] != null || S.gym.at[k] != null;
    const pill = g ? `<div class="gwp${g.done ? ' dn' : ''}" style="--c:${g.c}"${fut && !g.done ? ` data-drag="g|${k}|gym"` : ''} title="${esc(g.text + (g.s ? ' · ' + g.s : ''))}">${ic(g.done ? 'check' : 'gym', 12)}<b>${esc(wt(g.type))}</b>${g.s ? `<small>${g.s}</small>` : ''}</div>`
      : `<div class="gwr">${k < T ? '' : `${ic('moon', 12)}<span>${L('Rest', 'Descanso')}</span>`}</div>`;
    return `<div class="gwd${k === T ? ' t' : ''}${fut ? '' : ' past'}${ch ? ' gwx' : ''}"${fut ? ` data-list="${k}" data-group="gymdays" data-a="gwDay" data-k="${k}" role="button" tabindex="0"` : ''} aria-label="${fd(d, { weekday: 'long', day: 'numeric', month: 'long' })}">
      <span class="gwh">${cap(fd(d, { weekday: 'short' }).replace('.', ''))} <em>${d.getDate()}</em>${ch ? `<i class="gwc" title="${L('Changed for this day only', 'Cambiado solo este día')}"></i>` : ''}</span>${pill}</div>`;
  });
  return `<div class="card s12" data-part="gweek"><div class="ch"><h3>${ic('cal', 17)}${L('This week and next', 'Esta semana y la siguiente')}</h3><span class="r">
      <label class="row tgl" style="gap:8px;cursor:pointer;font-size:13px;color:var(--ink2)" title="${L('Show your training days as tasks in Your agenda and the Planner', 'Muestra tus días de entreno como tareas en Tu agenda y el Planificador')}"><input type="checkbox" data-ch="gAgenda"${on ? ' checked' : ''}>${L('In agenda and planner', 'En agenda y planificador')}</label></span></div>
    <div class="gweek-wrap hfade"><div class="gweek">${cells.join('')}</div></div>
    <div class="faint mhint">${L('Drag a session to another day to move it just that week · tap a day to change it', 'Arrastra una sesión a otro día para moverla solo esa semana · toca un día para cambiarlo')}</div></div>`;
};
A.gwDay = el => {
  if (DR.just) return;
  const k = el.dataset.k, cur0 = gymTypeOn(k) || 'Rest', g = gymOn(k, true), ch = S.gym.day[k] != null || S.gym.at[k] != null, base = S.gym.plan[pd(k).getDay()] || 'Rest';
  if (g?.done) return workoutModal(g.w[0]);
  menu(el, [{ h: cap(fd(k, { weekday: 'long', day: 'numeric', month: 'long' })), s: L('Only this day — the weekly plan stays', 'Solo este día: el plan semanal no cambia') },
    ...gymTypes().map(t => ({ c: t.c, t: wt(t.n), on: cur0 === t.n, fn: () => gymDaySet(k, t.n) })),
    { ic: 'moon', t: L('Rest', 'Descanso'), on: cur0 === 'Rest', fn: () => gymDaySet(k, 'Rest') }, '-',
    ...(g ? [{ ic: 'clock', t: g.s ? L(`Time: ${g.s}`, `Hora: ${g.s}`) : L('Set a time', 'Poner hora'), fn: () => gymTimeModal(k) }, { ic: 'right', t: L('Move to another day…', 'Mover a otro día…'), fn: () => gymMoveModal(k) }, { ic: 'check', t: L('Log the workout', 'Apuntar el entreno'), fn: () => workoutModal({ date: k, type: g.type }) }] : []),
    ...(ch ? [{ ic: 'reset', t: L(`Back to the plan (${wt(base).toLowerCase()})`, `Volver al plan (${wt(base).toLowerCase()})`), fn: () => { snapshot(); delete S.gym.day[k]; delete S.gym.at[k]; save(); gymRefresh(); toast(L('Back to your weekly plan', 'Vuelve a tu plan semanal'), 'reset', { undo: true }); } }] : [])]);
};
CH.gAgenda = el => { S.gym.agenda = el.checked; save(); gymRefresh(); toast(el.checked ? L('Your training days show in the agenda and planner', 'Tus días de entreno salen en la agenda y el planificador') : L('The gym stays here, out of your agenda', 'El gym se queda aquí, fuera de tu agenda'), 'gym'); };
A.gymTog = el => {
  const k = el.dataset.k, g = gymOn(k, true); if (!g) return;
  if (g.done && g.w.some(w => w.ex.length || w.notes)) return workoutModal(g.w[0]);      // a detailed workout isn't undone by a tap
  snapshot();
  if (g.done) { S.workouts = S.workouts.filter(w => !g.w.includes(w)); save(); gymRefresh(); return toast(L('Workout removed', 'Entreno quitado'), 'gym', { undo: true }); }
  S.workouts.push({ id: uid(), date: k, type: g.type, min: g.dur, notes: '', ex: [] }); save(); SFX.task(); gymRefresh();
  pop($(`[data-a="gymTog"][data-k="${k}"]`));
  if (k === tkey() && (perfectDay(k) || tasksOn(k).every(x => x.done))) planDone(el, false);
  else toast(L(`${wt(g.type)} logged · add the exercises in Gym if you like`, `${wt(g.type)} apuntado · si quieres, añade los ejercicios en Gym`), 'gym', { undo: true });
};
A.gymMenu = el => {
  const k = el.dataset.k || DV?.key, g = gymOn(k, true); if (!g) return;
  menu(el, [{ h: g.text, s: `${relDay(k)}${g.s ? ' · ' + g.s : ''} · ${durName(g.dur)}` },
    g.done ? { ic: 'edit', t: L('Edit the workout', 'Editar el entreno'), fn: () => workoutModal(g.w[0]) } : { ic: 'check', t: L('Log it with exercises', 'Apuntarlo con ejercicios'), fn: () => workoutModal({ date: k, type: g.type }) },
    { ic: 'clock', t: g.s ? L('Change the time', 'Cambiar la hora') : L('Set a time', 'Poner hora'), fn: () => gymTimeModal(k) },
    ...(g.done ? [] : [{ ic: 'right', t: L('Move to another day…', 'Mover a otro día…'), fn: () => gymMoveModal(k) }, { ic: 'ban', t: L('Rest this day', 'Este día descanso'), fn: () => gymDaySet(k, 'Rest') }]),
    '-', { ic: 'gym', t: L('Open Gym', 'Ir a Gym'), fn: () => { closeSheet(); go('gym'); } }]);
};
function gymTimeModal(k, mode) {
  const d = pd(k).getDay(), g = gymOn(k, true), one = S.gym.at?.[k] != null, m0 = mode || (one ? 'one' : 'all');
  modal(L('Gym time', 'Hora del gym'), `
    <label class="f">${L('Time', 'Hora')}<input class="in" type="time" name="s" value="${g?.s || '18:00'}" data-pk-clear></label>
    <div class="fld"><span>${L('For', 'Para')}</span><div class="seg wrap3" id="segGymT"><button type="button" class="${m0 === 'all' ? 'on' : ''}" data-a="segPick" data-v="all">${L(`Every ${dayName(d)}`, `Todos los ${dayNames(d)}`)}</button><button type="button" class="${m0 === 'every' ? 'on' : ''}" data-a="segPick" data-v="every">${L('Every session', 'Todos los entrenos')}</button><button type="button" class="${m0 === 'one' ? 'on' : ''}" data-a="segPick" data-v="one">${L(`Only ${relDay(k).toLowerCase()}`, `Solo ${/^\d/.test(relDay(k)) ? 'el ' : ''}${relDay(k).toLowerCase()}`)}</button><input type="hidden" name="for" value="${m0}"></div></div>
    <label class="f">${L('Alert', 'Aviso')}<select class="in" name="al">${ALS().map(([v, n]) => `<option value="${v}"${String(S.gym.al ?? '') === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <div class="faint" style="font-size:13px">${L('Training days come from your weekly plan in Gym. Ticking it in your agenda logs the workout.', 'Los días de entreno salen de tu plan semanal en Gym. Marcarlo en tu agenda apunta el entreno.')}</div>`, {
    submit: L('Save', 'Guardar'),
    onSubmit: v => {
      snapshot();
      let n = 0;
      if (v.for === 'one') S.gym.at[k] = v.s || '';
      else if (v.for === 'every') {                                  // every training day of the week, and days changed from today on
        for (const [wd, ty] of Object.entries(S.gym.plan)) if (ty && ty !== 'Rest') { if (v.s) S.gym.times[wd] = v.s; else delete S.gym.times[wd]; n++; }
        for (const x of Object.keys(S.gym.at)) if (x >= tkey()) delete S.gym.at[x];
      } else { if (v.s) S.gym.times[d] = v.s; else delete S.gym.times[d]; delete S.gym.at[k]; }
      S.gym.al = v.al === '' ? null : +v.al; S.gym.fired = ''; save(); gymRefresh();
      toast(v.for === 'every' ? (v.s ? L(`Every session at ${v.s} (${n} days a week)`, `Todos los entrenos a las ${v.s} (${n} días por semana)`) : L('Your sessions no longer have a set time', 'Tus entrenos ya no tienen hora fija')) : v.for === 'one' ? L(`Gym ${relDay(k).toLowerCase()}${v.s ? ' at ' + v.s : ' without a time'}`, `Gym ${relDay(k).toLowerCase()}${v.s ? ' a las ' + v.s : ' sin hora'}`) : v.s ? L(`${dayNames(d)}: gym at ${v.s}`, `Los ${dayNames(d)}, gym a las ${v.s}`) : L(`${dayNames(d)}: gym without a set time`, `Los ${dayNames(d)}, gym sin hora fija`), 'clock', { undo: true });
    }
  });
}
CH.gTarget = el => { S.gym.target = clamp(+el.value || 1, 1, 14); save(); refresh('ghead', 'gkpi', 'gymweek'); };
P.wlist = () => {
  const Lw = [...S.workouts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, U.wAll ? 200 : 8);
  return `<div class="card s7" data-part="wlist"><div class="ch"><h3>${ic('gym', 17)}${L('Recent workouts', 'Entrenos recientes')}</h3><span class="faint" style="font-size:13px">${L(`${S.workouts.length} logged`, `${S.workouts.length} apuntados`)}</span></div>
    ${Lw.length ? Lw.map(w => `<div class="wo${U.wOpen === w.id ? ' open' : ''}" data-a="woOpen" data-id="${w.id}" data-flip="${w.id}" role="button" tabindex="0" aria-expanded="${U.wOpen === w.id}">
      <div class="h"><span class="d">${esc(relDay(w.date))}</span><span class="chip" style="color:${wcol(w.type)};background:${wcol(w.type)}1f;box-shadow:inset 0 0 0 1px ${wcol(w.type)}44">${esc(wt(w.type))}</span><span class="sp"></span><span class="faint nowrap" style="font-size:13px">${w.min} min · ${w.ex.length} ${L('ex.', 'ej.')}</span></div>
      <div class="sum">${esc(w.ex.map(exLine).join(' · ') || w.notes || '')}</div>
      <div class="ex">${w.ex.map(e => `<div><span>${esc(e.n)}</span><span>${e.sets > 1 || e.reps > 1 ? `${e.sets} × ${e.reps}` : ''}${e.kg ? ` @ ${num(e.kg, e.kg % 1 ? 1 : 0)} kg` : ''}</span></div>`).join('')}
        ${w.notes ? `<p class="faint" style="margin:6px 0 0">${esc(w.notes)}</p>` : ''}
        <div class="row end" style="margin-top:8px"><button class="btn sm ghost" data-a="woCopy" data-id="${w.id}">${ic('repeat', 14)}${L('Repeat today', 'Repetir hoy')}</button><button class="btn sm ghost" data-a="woEdit" data-id="${w.id}">${ic('edit', 14)}${L('Edit', 'Editar')}</button><button class="btn sm ghost danger" data-a="woDel" data-id="${w.id}">${ic('trash', 14)}${L('Delete', 'Borrar')}</button></div></div>
    </div>`).join('') + (S.workouts.length > 8 ? `<div class="row end" style="margin-top:10px"><button class="btn sm ghost" data-a="wAll">${U.wAll ? L('Show fewer', 'Ver menos') : L('Show all', 'Ver todos')}</button></div>` : '')
      : `<div class="empty">${ic('gym', 30)}${L('No workouts yet. Log your first one — it takes 20 seconds.', 'Aún no hay entrenos. Apunta el primero: son 20 segundos.')}</div>`}</div>`;
};
A.woOpen = el => { U.wOpen = U.wOpen === el.dataset.id ? null : el.dataset.id; flip(document.body, () => refresh('wlist')); };
A.wAll = () => { U.wAll = !U.wAll; refresh('wlist'); };
const gymParts = () => ['ghead', 'gkpi', 'gweek', 'heat', 'wlist', 'prs', 'gymweek'];
A.woDel = el => { snapshot(); S.workouts = S.workouts.filter(w => w.id !== el.dataset.id); save(); flip(document.body, () => refresh(...gymParts())); toast(L('Workout deleted', 'Entreno borrado'), 'trash', { undo: true }); };
A.woEdit = el => workoutModal(S.workouts.find(w => w.id === el.dataset.id));
A.woCopy = el => { const w = S.workouts.find(x => x.id === el.dataset.id); workoutModal({ ...JSON.parse(JSON.stringify(w)), id: null, date: tkey() }); };
P.prs = () => {
  const best = {};
  S.workouts.forEach(w => w.ex.forEach(e => { if (e.kg > 0 && (!best[e.n] || e.kg > best[e.n].kg || (e.kg === best[e.n].kg && w.date < best[e.n].d))) best[e.n] = { kg: e.kg, d: w.date, r: e.reps }; }));
  const Lr = Object.entries(best).sort((a, b) => b[1].kg - a[1].kg).slice(0, 7);
  return `<div class="card" data-part="prs"><div class="ch"><h3>${ic('trophy', 17)}${L('Personal records', 'Récords personales')}</h3></div>
    ${Lr.length ? `<div class="prs">${Lr.map(([n, b]) => `<div><span>${esc(n)}</span><span><b>${num(b.kg, b.kg % 1 ? 1 : 0)} kg</b><small>× ${b.r} · ${esc(relDay(b.d))}</small></span></div>`).join('')}</div>` : `<div class="empty">${L('Log weights to see your records.', 'Apunta pesos para ver tus récords.')}</div>`}</div>`;
};
P.bw = () => `<div class="card" data-part="bw"><div class="ch"><h3>${ic('scale', 17)}${L('Bodyweight', 'Peso corporal')}</h3><button class="btn sm" data-a="bwAdd">${ic('plus', 14, '', 2.2)}${L('Weigh-in', 'Pesaje')}</button></div>
  ${S.weight.length > 1 ? `<div class="fig" style="height:150px" data-fn="bw"><svg></svg></div>` : `<div class="empty">${L('Two weigh-ins and you’ll get a trend line.', 'Con dos pesajes verás la tendencia.')}</div>`}</div>`;
DRAW.bw = (el, first) => {
  const svg = $('svg', el), W = el.clientWidth, H = el.clientHeight, D = [...S.weight].sort((a, b) => a.d.localeCompare(b.d)).slice(-20);
  const lo = Math.min(...D.map(x => x.kg)) - .6, hi = Math.max(...D.map(x => x.kg)) + .6, Lp = 36, R = 10, T = 10, B = 22;
  const X = i => Lp + i / (D.length - 1) * (W - Lp - R), Y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  const line = D.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.kg).toFixed(1)}`).join('');
  svg.innerHTML = `<g class="axis">${[hi - .6, (hi + lo) / 2, lo + .6].map(v => `<line x1="${Lp}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,.06)"/><text x="${Lp - 8}" y="${Y(v) + 4}" text-anchor="end">${num(v, 1)}</text>`).join('')}
    <text x="${Lp}" y="${H - 4}">${esc(fd(D[0].d, { day: 'numeric', month: 'short' }))}</text><text x="${W - R}" y="${H - 4}" text-anchor="end">${esc(fd(D[D.length - 1].d, { day: 'numeric', month: 'short' }))}</text></g>
    <path ${first ? 'data-draw' : ''} d="${line}" fill="none" stroke="var(--teal)" stroke-width="2.4" stroke-linejoin="round" style="filter:drop-shadow(0 0 6px rgba(100,210,255,.5))"/>
    ${D.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.kg)}" r="${i === D.length - 1 ? 4.5 : 2.5}" fill="${i === D.length - 1 ? 'var(--teal)' : 'rgba(100,210,255,.6)'}"><title>${esc(fd(p.d, { day: 'numeric', month: 'short' }))}: ${num(p.kg, 1)} kg</title></circle>`).join('')}`;
  if (first) $$('[data-draw]', svg).forEach(p => drawPath(p, 300));
};
A.bwAdd = () => weightModal();
function weightModal() {
  const last = [...S.weight].sort((a, b) => a.d.localeCompare(b.d)).pop();
  modal(L('Log bodyweight', 'Apuntar peso'), `<div class="grid2"><label class="f">${L('Weight (kg)', 'Peso (kg)')}<input class="in" name="kg" inputmode="decimal" placeholder="${last ? num(last.kg, 1) : '75.0'}" required></label><label class="f">${L('Date', 'Fecha')}<input class="in" type="date" name="d" value="${tkey()}"></label></div>`, {
    submit: L('Save', 'Guardar'), onSubmit: (v, f) => { const kg = parseFloat(String(v.kg).replace(',', '.')); if (!(kg > 20 && kg < 400)) return fieldErr(f.kg, L('Enter a weight between 20 and 400 kg', 'Introduce un peso entre 20 y 400 kg')); S.weight = S.weight.filter(w => w.d !== v.d); S.weight.push({ d: v.d || tkey(), kg: Math.round(kg * 10) / 10 }); save(); if (cur === 'gym') refresh('bw', 'gkpi'); else refresh('bw'); toast(L(`${num(kg, 1)} kg logged`, `${num(kg, 1)} kg apuntados`), 'scale'); }
  });
}
/* workout modal with exercise rows */
const exNames = () => [...new Set(S.workouts.flatMap(w => w.ex.map(e => e.n)))].sort();
const exRow = (e = {}) => `<div class="exr"><input class="in sm" name="n" list="exList" value="${esc(e.n || '')}" placeholder="${L('Exercise', 'Ejercicio')}" aria-label="${L('Exercise', 'Ejercicio')}"><input class="in sm" name="sets" type="number" min="0" value="${e.sets ?? 3}" aria-label="${L('Sets', 'Series')}"><input class="in sm" name="reps" type="number" min="0" value="${e.reps ?? 10}" aria-label="${L('Reps', 'Repeticiones')}"><input class="in sm" name="kg" inputmode="decimal" value="${e.kg || ''}" placeholder="kg" aria-label="${L('Kilos', 'Kilos')}"><button type="button" class="btn sm ic ghost" data-a="exDel" aria-label="${L('Remove', 'Quitar')}">${ic('x', 14)}</button></div>`;
function workoutModal(w) {
  const date = w?.date || tkey(), type = w?.type || (gymTypeOn(date) && gymTypeOn(date) !== 'Rest' ? gymTypeOn(date) : gymTypes()[0]?.n || 'Full body');
  const editing = !!w?.id;
  const last = !w?.id ? [...S.workouts].filter(x => x.type === type).sort((a, b) => b.date.localeCompare(a.date))[0] : null;
  const ex = w?.ex || last?.ex || [{}, {}, {}];
  modal(editing ? L('Edit workout', 'Editar entreno') : L('Log a workout', 'Apuntar un entreno'), `
    <div class="grid3"><label class="f">${L('Date', 'Fecha')}<input class="in" type="date" name="date" value="${date}"></label>
      <label class="f"><span class="row sb">${L('Type', 'Tipo')}<button type="button" class="lnk" data-a="gTypes" style="font-size:12.5px">${ic('edit', 12)}${L('Edit types', 'Editar tipos')}</button></span><select class="in" name="type" data-ch="woType">${[...gymTypes().map(t => t.n)].concat(gymTypes().some(t => t.n === type) ? [] : [type]).map(t => `<option value="${esc(t)}"${t === type ? ' selected' : ''}>${esc(wt(t))}</option>`).join('')}</select></label>
      <label class="f">${L('Minutes', 'Minutos')}<input class="in" type="number" name="min" min="1" value="${w?.min || (type === 'Cardio' ? 40 : 60)}"></label></div>
    <div class="fld"><span>${L('Exercises', 'Ejercicios')} ${last ? `<span class="faint" style="font-weight:500">${L(`· prefilled from your last ${esc(type.toLowerCase())} day`, `· rellenado con tu último día de ${esc(wt(type).toLowerCase())}`)}</span>` : ''}</span>
      <div class="exr exh"><span>${L('Exercise', 'Ejercicio')}</span><span>${L('Sets', 'Series')}</span><span>${L('Reps', 'Reps')}</span><span>Kg</span><span></span></div>
      <div id="exRows" style="display:grid;gap:6px">${ex.map(exRow).join('')}</div>
      <button type="button" class="btn sm ghost" data-a="exAdd" style="justify-self:start">${ic('plus', 14)}${L('Add exercise', 'Añadir ejercicio')}</button>
      <datalist id="exList">${exNames().map(n => `<option value="${esc(n)}">`).join('')}</datalist></div>
    <label class="f">${L('Notes', 'Notas')}<input class="in" name="notes" value="${esc(w?.notes || '')}" placeholder="${L('How did it feel?', '¿Qué tal fue?')}"></label>`,
    {
      wide: true, submit: editing ? L('Save', 'Guardar') : L('Log workout', 'Apuntar entreno'), onSubmit: (v, f) => {
        const rows = $$('#exRows .exr', f).map(r => ({ n: r.querySelector('[name=n]').value.trim(), sets: +r.querySelector('[name=sets]').value || 0, reps: +r.querySelector('[name=reps]').value || 0, kg: parseFloat(String(r.querySelector('[name=kg]').value).replace(',', '.')) || 0 })).filter(e => e.n);
        const rec = { id: editing ? w.id : uid(), date: v.date || tkey(), type: v.type, min: +v.min || 0, notes: v.notes.trim(), ex: rows };
        const prevBest = {}; S.workouts.filter(x => x.id !== rec.id).forEach(x => x.ex.forEach(e => { if (e.kg > (prevBest[e.n] || 0)) prevBest[e.n] = e.kg; }));
        if (editing) S.workouts = S.workouts.map(x => x.id === rec.id ? rec : x); else S.workouts.push(rec);
        save(); if (cur === 'gym') flip(document.body, () => refresh(...gymParts())); else refresh('gymweek', 'prs', 'yglance'); agendaRefresh();
        const pr = rows.find(e => e.kg > 0 && prevBest[e.n] && e.kg > prevBest[e.n]);
        toast(pr ? L(`New PR: ${pr.n} ${num(pr.kg, 1)} kg`, `Nuevo récord: ${pr.n} ${num(pr.kg, 1)} kg`) : editing ? L('Workout updated', 'Entreno actualizado') : L(`${v.type} logged — nice`, `${wt(v.type)} apuntado. ¡Bien!`), pr ? 'trophy' : 'gym');
      }
    });
}
A.exAdd = () => { $('#exRows').insertAdjacentHTML('beforeend', exRow({ sets: 3, reps: 10 })); const r = $('#exRows').lastElementChild; r.querySelector('input').focus(); if (!reduced()) r.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: CB }); };
A.exDel = el => el.closest('.exr').remove();
CH.woType = el => { const last = [...S.workouts].filter(x => x.type === el.value).sort((a, b) => b.date.localeCompare(a.date))[0]; const rows = $('#exRows'); if (last && rows) { rows.innerHTML = last.ex.map(exRow).join(''); toast(L(`Prefilled from your last ${el.value.toLowerCase()} day`, `Rellenado con tu último día de ${wt(el.value).toLowerCase()}`), 'repeat'); } };

/* ---------- workout types: name them your way (Chest & triceps, Back & biceps…) ---------- */
A.gTypes = () => {
  U.gtDraft = gymTypes().map(t => ({ id: uid(), o: t.n, n: wt(t.n), c: t.c })); U.gtGone = [];
  const reopen = $('#modal [name="type"]') ? { ...Object.fromEntries(new FormData($('#modal form'))) } : null;
  modal(L('Your workout types', 'Tus tipos de entreno'), `<p class="faint" style="margin:0 0 4px;font-size:14px">${L('Name them the way you train — “Chest & triceps”, “Back & biceps”, “Swimming”… Renaming one also renames it in your log and plan.', 'Ponles el nombre que uses tú: «Pecho y tríceps», «Espalda y bíceps», «Natación»… Si renombras uno, se cambia también en tus entrenos y en el plan.')}</p>
    <div id="gtRows" class="lrows">${gtRows()}</div><button type="button" class="btn sm ghost" data-a="gtAdd" style="justify-self:start">${ic('plus', 14, '', 2.2)}${L('Add type', 'Añadir tipo')}</button>`, {
    submit: L('Save', 'Guardar'), onSubmit: (v, f) => {
      gtSync(f);
      const keep = U.gtDraft.filter(t => !t._del && t.n.trim());
      const names = keep.map(t => (t.o && t.n.trim() === wt(t.o)) ? t.o : t.n.trim());
      if (new Set(names.map(x => x.toLowerCase())).size !== names.length) { toast(L('Two types have the same name', 'Hay dos tipos con el mismo nombre'), 'info'); return false; }
      keep.forEach((t, i) => {
        const nn = names[i];
        if (t.o && t.o !== nn) { S.workouts.forEach(w => { if (w.type === t.o) w.type = nn; }); Object.keys(S.gym.plan).forEach(d => { if (S.gym.plan[d] === t.o) S.gym.plan[d] = nn; }); }
      });
      const gone = [...U.gtGone, ...U.gtDraft.filter(t => t.o && (t._del || !t.n.trim())).map(t => t.o)];
      Object.keys(S.gym.plan).forEach(d => { if (gone.includes(S.gym.plan[d])) S.gym.plan[d] = 'Rest'; });
      S.gym.types = keep.map((t, i) => ({ n: names[i], c: t.c }));
      save(); if (cur === 'gym') render(false); else refresh('gymweek');
      toast(L('Workout types saved', 'Tipos de entreno guardados'), 'gym');
      if (reopen) setTimeout(() => workoutModal(), 250);
    }
  });
  setTimeout(() => { const i = $$('#gtRows input'); const e = i.find(x => !x.value); (e || i[0])?.focus(); }, 300);
};
function gtRows() {
  return U.gtDraft.map(t => t._del
    ? `<div class="row-undo" data-id="${t.id}">${ic('trash', 14)}<span>${L(`“${esc(t.n)}” removed`, `«${esc(t.n)}» quitado`)}</span><button type="button" class="btn sm ghost" data-a="gtUndo" data-id="${t.id}">${ic('reset', 13)}${L('Undo', 'Deshacer')}</button></div>`
    : `<div class="lrow" data-id="${t.id}" style="--lc:${t.c}">
    <button type="button" class="ldot" data-a="gtOpen" aria-label="${L('Change colour', 'Cambiar color')}"></button>
    <input class="in sm" value="${esc(t.n)}" maxlength="40" placeholder="${L('e.g. Chest & triceps', 'p. ej. Pecho y tríceps')}" aria-label="${L('Name', 'Nombre')}">
    <span class="faint tnum" style="font-size:12.5px;min-width:22px;text-align:right" title="${L('Workouts logged', 'Entrenos apuntados')}">${t.o ? S.workouts.filter(w => w.type === t.o).length || '' : ''}</span>
    <button type="button" class="btn sm ic ghost" data-a="gtDel" aria-label="${L('Remove type', 'Quitar tipo')}">${ic('trash', 14)}</button>
    <div class="lsw">${LCOLS.map(c => `<button type="button" data-a="gtCol" data-c="${c}" class="${c === t.c ? 'on' : ''}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div></div>`).join('');
}
const gtSync = (root = document) => $$('#gtRows .lrow', root).forEach(r => { const d = U.gtDraft.find(x => x.id === r.dataset.id); if (d) d.n = r.querySelector('input').value; });
A.gtOpen = el => { const r = el.closest('.lrow'), was = r.classList.contains('open'); $$('#gtRows .lrow').forEach(x => x.classList.remove('open')); r.classList.toggle('open', !was); };
A.gtCol = el => { const r = el.closest('.lrow'), d = U.gtDraft.find(x => x.id === r.dataset.id); d.c = el.dataset.c; r.style.setProperty('--lc', d.c); $$('.lsw button', r).forEach(b => b.classList.toggle('on', b === el)); r.classList.remove('open'); };
A.gtDel = el => {
  gtSync(); const id = el.closest('.lrow').dataset.id, d = U.gtDraft.find(x => x.id === id);
  if (!d) return;
  if (!d.n.trim()) { if (d.o) U.gtGone.push(d.o); U.gtDraft = U.gtDraft.filter(x => x.id !== id); }
  else d._del = true;
  $('#gtRows').innerHTML = gtRows();
  $(`#gtRows [data-a="gtUndo"][data-id="${id}"]`)?.focus();
};
A.gtUndo = el => {
  gtSync(); const id = el.dataset.id, d = U.gtDraft.find(x => x.id === id);
  if (d) delete d._del;
  $('#gtRows').innerHTML = gtRows();
  $(`#gtRows .lrow[data-id="${id}"] input`)?.focus();
};
A.gtAdd = () => { gtSync(); const used = new Set(U.gtDraft.map(t => t.c)); U.gtDraft.push({ id: uid(), o: '', n: '', c: LCOLS.find(c => !used.has(c)) || LCOLS[0] }); $('#gtRows').innerHTML = gtRows(); $('#gtRows .lrow:last-child input').focus(); };
