/* ================= PLANNER — days, months, years ================= */
PAGES.planner = {
  t: 'Planner', es: 'Planificador', ic: 'cal',
  render() {
    const v = U.pv || 'month';
    return `<div class="ph"><div><h1 data-reveal>${L('Planner', 'Planificador')}</h1><p>${L('Tasks and appointments by day — tap a day to see it hour by hour. Goals are for the month and the year.', 'Tareas y citas por día: pulsa un día para verlo por horas. Las metas son para el mes y el año.')}</p></div>
      <div class="acts"><div class="seg" id="segPv"><button class="${v === 'month' ? 'on' : ''}" data-a="pView" data-v="month">${L('Month', 'Mes')}</button><button class="${v === 'year' ? 'on' : ''}" data-a="pView" data-v="year">${L('Year', 'Año')}</button></div>
      ${typeof notifChip === 'function' ? notifChip() : ''}<button class="btn pri" data-a="evAdd" title="${L('Opens as an appointment — switch to Task at the top if you need one', 'Se abre como cita; arriba puedes cambiar a Tarea')}">${ic('plus', 17, '', 2.2)}${L('New appointment', 'Nueva cita')}</button></div></div>
      <div id="pbody" class="g">${v === 'month'
        ? `${P.mgrid()}<div class="s4 pside">${P.pday()}${P.mgoals()}</div>`
        : `${P.year()}<div class="s4 pside">${P.ygoals()}${P.yglance()}</div>`}</div>`;
  },
};
A.newGoal = el => goalModal(el?.dataset?.scope ? { scope: el.dataset.scope } : {});
A.pView = el => { U.pv = el.dataset.v; A.segPick(el); setTimeout(() => { render(false); enter($('#pbody')); }, 140); };

P.mgrid = () => {
  const [y, m] = (U.calM || ymk(today())).split('-').map(Number), T = tkey(), sel = U.sel || T;
  const cells = monthCells(y, m - 1);
  /* appointments over several days (v26): one bar per week row, across its days, in up to 3 lanes under the day numbers.
     Every cell is placed by hand on the grid (row and column) so the bars can lie over them without pushing them about. */
  const bars = [], lanes = [];
  for (let w = 0; w < cells.length / 7; w++) {
    const a = ymd(cells[w * 7]), b = ymd(cells[w * 7 + 6]), used = [];
    for (const e of S.events.filter(e => e.d2 && e.d <= b && e.d2 >= a).sort((x, z) => x.d.localeCompare(z.d) || z.d2.localeCompare(x.d2))) {
      const c0 = e.d < a ? 0 : dayN(a, e.d), c1 = e.d2 > b ? 6 : dayN(a, e.d2);
      let ln = used.findIndex(last => last < c0); if (ln < 0) ln = used.length; if (ln > 2) continue; used[ln] = c1;
      bars.push(`<div class="mspan${e.d >= a ? ' s0' : ''}${e.d2 <= b ? ' s1' : ''}" style="grid-row:${w + 2};grid-column:${c0 + 1} / ${c1 + 2};--c:${e.c || EVCOLS[0]};--ln:${ln}" data-a="openEvEl" data-id="${e.id}" data-k="${e.d}" role="button" tabindex="0" title="${esc(e.t + ' · ' + spanRange(e))}"><span>${esc(e.t)}</span></div>`);
    }
    lanes.push(used.length);
  }
  return `<div class="card s8" data-part="mgrid">
    <div class="ch"><h3 style="font-size:18px;color:var(--ink);font-weight:650;letter-spacing:-.02em">${ic('cal', 17)}${cap(fd(new Date(y, m - 1, 1), { month: 'long', year: 'numeric' }))}</h3>
      <span class="r"><button class="btn sm ic ghost" data-a="mNav" data-d="-1" aria-label="${L('Previous month', 'Mes anterior')}">${ic('cl', 16)}</button><button class="btn sm ghost" data-a="calToday">${L('Today', 'Hoy')}</button><button class="btn sm ic ghost" data-a="mNav" data-d="1" aria-label="${L('Next month', 'Mes siguiente')}">${ic('cr', 16)}</button></span></div>
    <div class="mgrid">${wdNames().map((w, i) => `<div class="wd" style="grid-row:1;grid-column:${i + 1}">${w}</div>`).join('')}
    ${cells.map((d, ci) => {
      const ln = lanes[Math.floor(ci / 7)], mx = Math.max(2, 5 - ln);
      const k = ymd(d), ts = tasksOn(k), dues = S.tickets.filter(t => t.due === k && t.status !== 'done'), gy = gymOn(k);
      const gg = gy ? `<div class="gi gym${gy.done ? ' dn2' : ''}" style="--c:${gy.c}" data-fk="${k}:gym"${!gy.done && k >= T ? ` data-drag="g|${k}|gym"` : ''} title="${esc((gy.s ? gy.s + ' · ' : '') + gy.text)}">${ic('gym', 11)}<span class="gn">${esc(wt(gy.type))}</span></div>` : '';
      const flood = t => t.rec === 'daily' || t.rec === 'weekdays', rec = ts.filter(flood).length, shown = ts.filter(t => !flood(t));
      const gi = t => `<div class="gi gtk${t.done ? ' dn2' : ''}" data-fk="${k}:${t.id}"${t.rec ? '' : ` data-drag="k|${k}|${t.id}"`} title="${esc((t.s ? t.s + ' · ' : '') + t.text)}"><span class="gt">${esc(t.text)}</span></div>`;
      const timed = [...evOn(k).map(e => ({ s: e.s, h: `<div class="gi ev" style="--c:${e.c || EVCOLS[0]}" data-fk="${k}:${e.id}"${isRep(e) ? '' : ` data-drag="e|${k}|${e.id}"`} title="${esc(e.s + '–' + e.e + ' · ' + e.t)}"><span class="gt">${esc(e.t)}</span></div>` })),
        ...shown.filter(t => t.s && !t.done).map(t => ({ s: t.s, h: gi(t) })), ...(gy?.s && !gy.done ? [{ s: gy.s, h: gg }] : []),
        ...tkPlansOn(k).filter(p => !p.done).map(p => ({ s: p.s, h: `<div class="gi ptk" style="--c:${p.c}" data-fk="${k}:p${p.id}" data-drag="p|${k}|${p.id}" title="${esc(`${p.s} · ${p.code} · ${p.tk.title}`)}">${ic('ticket', 11)}<span class="gt">${esc(p.t)}</span></div>` }))].sort((a, b) => a.s.localeCompare(b.s)).map(x => x.h);
      const items = [...(gy && !gy.s && !gy.done ? [gg] : []), ...shown.filter(t => !t.s && !t.done).map(gi), ...timed, ...(gy?.done ? [gg] : []), ...shown.filter(t => t.done).map(gi), ...dues.map(t => `<div class="gi due" data-fk="${k}:${t.id}" data-drag="t|${k}|${t.id}" title="${esc(tcode(t) + ' · ' + t.title)}"><span class="gt">${esc(tcode(t))} · ${esc(t.title)}</span></div>`)];
      return `<div class="mc${d.getMonth() !== m - 1 ? ' out' : ''}${k === T ? ' today' : ''}${k === sel ? ' sel' : ''}" style="grid-row:${Math.floor(ci / 7) + 2};grid-column:${ci % 7 + 1}${ln ? `;--lanes:${ln}` : ''}" data-a="mcOpen" data-k="${k}" data-list="${k}" data-group="days">
        <div class="dn"><button class="dnb" data-a="mcOpen" data-k="${k}" aria-label="${fd(d, { weekday: 'long', day: 'numeric', month: 'long' })}"><b>${d.getDate()}</b></button>${S.notes[k] ? ic('note', 13) : ''}</div>
        ${(gg && items.indexOf(gg) > mx - 1 ? [...items.slice(0, mx - 1), gg] : items.slice(0, mx)).join('')}${items.length > mx ? `<div class="more">+${items.length - mx} ${L('more', 'más')}</div>` : ''}
        <div class="ics">${rec ? `<span title="${L(`${rec} repeating task${rec === 1 ? '' : 's'}`, `${rec} tarea${rec === 1 ? '' : 's'} que se repite${rec === 1 ? '' : 'n'}`)}">${ic('repeat', 14)}</span>` : ''}</div><button class="mcadd" data-a="mcAdd" data-k="${k}" aria-label="${L('Add to', 'Añadir a')} ${fd(d, { weekday: 'long', day: 'numeric', month: 'long' })}" title="${L('Add to this day', 'Añadir a este día')}">${ic('plus', 13, '', 2.4)}</button></div>`;
    }).join('')}${bars.join('')}</div>
    <div class="faint mhint">${L('Tap a day to view it (click again or double-click for hours) · drag tasks and appointments to another day', 'Pulsa un día para verlo en el panel (pulsa otra vez o doble clic para el horario) · arrastra tareas y citas a otro día')}</div></div>`;
};
A.mcOpen = el => {
  const k = el.dataset.k, desktop = innerWidth > 1100;   // side panel next to the month (CSS: #pbody from 1101px)
  if (desktop && (U.sel || tkey()) !== k) return selDay(k);
  selDay(k); openDay(k);
};
addEventListener('dblclick', e => {
  if (e.target.closest?.('.mcadd')) return;
  const mc = e.target.closest?.('.mc[data-k]');
  if (mc) { const k = mc.dataset.k; selDay(k); openDay(k); }
});
A.mNav = el => { const d = pd((U.calM || ymk(today())) + '-01'); U.calM = ymk(addMonths(d, +el.dataset.d)); refresh('mgrid', 'mgoals'); slideIn($('.mgrid'), +el.dataset.d); };
P.pday = () => {
  const key = U.sel || tkey(), d = pd(key), hab = habsOn(key).filter(h => habDone(key, h)).length, gy = gymOn(key), sp = sum(S.tx.filter(t => t.date === key && t.type === 'exp'), t => t.amt);
  return `<div class="card" data-part="pday">
    <div class="ch pdh"><div><h3>${cap(fd(d, { weekday: 'long', day: 'numeric', month: 'long' }))}</h3><small class="${key === tkey() ? 'acc' : ''}">${esc(relNear(key))}</small></div><button class="btn sm" data-a="dayOpen" data-k="${key}" title="${L('See this day hour by hour', 'Ver este día por horas')}">${ic('clock', 14)}${L('Hours', 'Horario')}</button></div>
    ${spansOn(key).length ? `<div class="pdt pdspan">${spansOn(key).map(e => spanPill(key, e)).join('')}</div>` : ''}
    ${(() => { const rows = [...evOn(key).map(e => ({ s: e.s, h: `<div class="pdi" style="--c:${e.c || EVCOLS[0]}" data-a="openEvEl" data-id="${e.id}" data-k="${key}" role="button" tabindex="0"><span class="tm">${e.s}</span><i></i>${esc(e.t)}<span class="faint" style="margin-left:auto;font-size:12px">${durName(toMin(e.e) - toMin(e.s))}</span></div>` })), ...(gy ? [{ s: gy.s || '', h: `<div class="pdi gym${gy.done ? ' dn' : ''}" style="--c:${gy.c}" data-a="gymMenu" data-k="${key}" role="button" tabindex="0"><span class="tm">${gy.s || '—'}</span><i></i>${ic(gy.done ? 'check' : 'gym', 13)}${esc(gy.text)}<span class="faint" style="margin-left:auto;font-size:12px">${gy.done ? L('done', 'hecho') + ' · ' + gy.w[0].min + ' min' : durName(gy.dur)}</span></div>` }] : []),
      ...tkPlansOn(key).map(p => ({ s: p.s, h: `<div class="pdi ptk${p.done ? ' dn' : ''}" style="--c:${p.c}" data-a="openTk2" data-id="${p.id}" role="button" tabindex="0"><span class="tm">${p.s}</span><i></i>${ic(p.done ? 'check' : 'ticket', 13)}<span class="pdc">${esc(p.code)}</span>${esc(p.tk.title)}<span class="faint" style="margin-left:auto;font-size:12px">${durName(toMin(p.e) - toMin(p.s))}</span></div>` }))].sort((a, b) => a.s.localeCompare(b.s));
      return rows.length ? `<div class="pdt">${rows.map(r => r.h).join('')}</div>` : ''; })()}
    ${goalList(key, evOn(key).length > 0 || !!gy)}${goalAdd(key, 'planner')}${goalProgress(key)}
    <div class="fld" style="margin-top:16px"><span>${L('Notes', 'Notas')}</span><textarea class="in" id="dayNote" rows="3" data-inp="note" data-k="${key}" placeholder="${L('Anything to remember about this day…', 'Algo que recordar de este día…')}">${esc(S.notes[key] || '')}</textarea></div>
    ${key <= tkey() ? `<div class="row wrap" style="margin-top:12px;gap:6px"><span class="chip">${ic('flame', 12)}${hab}/${habsOn(key).length} ${L('habits', 'hábitos')}</span>${sp ? `<span class="chip">${ic('wallet', 12)}${L(`${money(sp, 2)} spent`, `${money(sp, 2)} gastados`)}</span>` : ''}</div>` : ''}
  </div>`;
};
IN.note = el => {
  const k = el.dataset.k; if (el.value.trim()) S.notes[k] = el.value; else delete S.notes[k]; save();
  $$(`[data-inp="note"][data-k="${k}"]`).forEach(o => { if (o !== el && o.value !== el.value) o.value = el.value; });
  clearTimeout(U.noteT); U.noteT = setTimeout(() => { const c = $(`.mc[data-k="${k}"] .dn`); if (c) { const has = !!S.notes[k], ico = c.querySelector('svg'); if (has && !ico) c.insertAdjacentHTML('beforeend', ic('note', 13)); if (!has && ico) ico.remove(); } }, 400);
};

/* month + year goal lists */
function bucketCard(bucket, k, title, part) {
  const Lg = S[bucket][k] || [], done = Lg.filter(g => g.done).length, yr = bucket === 'yearGoals';
  return `<div class="card" data-part="${part}">
    <div class="ch"><h3>${ic('flag', 17)}${esc(title)}</h3><span class="faint tnum" style="font-size:13px">${done}/${Lg.length}</span></div>
    ${Lg.length ? `<div class="goals">${Lg.map(g => `<div class="gl${g.done ? ' done' : ''}" data-flip="${g.id}"><button class="ck${g.done ? ' on' : ''}" data-a="lgTog" data-b="${bucket}" data-k="${k}" data-id="${g.id}" aria-label="${g.done ? L('Mark as not done', 'Marcar como pendiente') : L('Mark as done', 'Marcar como hecha')}">${ic('check', 14, '', 3)}</button><span class="tx">${esc(g.text)}</span><button class="btn sm ic ghost del" data-a="lgDel" data-b="${bucket}" data-k="${k}" data-id="${g.id}" aria-label="${L('Delete', 'Borrar')}">${ic('x', 15)}</button></div>`).join('')}</div>` : `<div class="empty" style="padding:12px 8px">${yr ? L('No goals yet — what would make this year a win?', 'Aún no hay metas: ¿qué haría de este año un éxito?') : L('No goals yet — what would make this month a win?', 'Aún no hay metas: ¿qué haría de este mes un éxito?')}</div>`}
    <form data-f="lgAdd" data-b="${bucket}" data-k="${k}"><div class="addg"><input type="text" name="text" id="lgIn-${bucket}" placeholder="${yr ? L('Add a year goal…', 'Añade una meta del año…') : L('Add a month goal…', 'Añade una meta del mes…')}" autocomplete="off" aria-label="${L('New goal', 'Nueva meta')}"><button class="btn sm ic pri" aria-label="${L('Add', 'Añadir')}">${ic('plus', 16, '', 2.4)}</button></div></form>
    ${Lg.length ? `<div class="bar" style="margin-top:14px"><i style="width:${done / Lg.length * 100}%"></i></div>` : ''}
  </div>`;
}
P.mgoals = () => { const k = U.calM || ymk(today()), mn = fd(k + '-01', { month: 'long', ...(k.slice(0, 4) != today().getFullYear() ? { year: 'numeric' } : {}) }); return bucketCard('monthGoals', k, L(`Goals for ${mn}`, `Metas de ${mn}`), 'mgoals'); };
P.ygoals = () => { const y = String(U.year || today().getFullYear()); return bucketCard('yearGoals', y, L(`Goals for ${y}`, `Metas de ${y}`), 'ygoals'); };
const relist = () => flip(document.body, () => refresh('mgoals', 'ygoals', 'yglance'));
A.lgTog = el => { const g = (S[el.dataset.b][el.dataset.k] || []).find(x => x.id === el.dataset.id); g.done = !g.done; save(); relist(); pop($(`[data-a="lgTog"][data-id="${g.id}"]`)); if (g.done) toast(el.dataset.b === 'yearGoals' ? L('A year goal, done. Huge.', 'Una meta del año, hecha. Enorme.') : L('Month goal done', 'Meta del mes hecha'), 'flag'); };
A.lgDel = el => { snapshot(); const b = el.dataset.b, k = el.dataset.k; S[b][k] = S[b][k].filter(x => x.id !== el.dataset.id); save(); relist(); toast(L('Goal deleted', 'Meta borrada'), 'trash', { undo: true }); };
F.lgAdd = (f, d) => { if (!d.text?.trim()) return; listGoals(f.dataset.b, f.dataset.k).push({ id: uid(), text: d.text.trim(), done: false }); save(); relist(); document.getElementById(`lgIn-${f.dataset.b}`)?.focus(); };

/* year view */
function dayScore(k) {
  if (k > tkey()) return null;
  const items = goalsFor(k), log = S.habitLog[k] || S.habitFix?.[k];
  if (!items.length && !log) return null;
  const hs = habsOn(k), tot = items.length + (log ? hs.length : 0); if (!tot) return null;
  return (sum(items, g => g.count / g.target) + (log ? sum(hs, h => habFrac(k, h)) : 0)) / tot;
}
P.year = () => {
  const y = U.year || today().getFullYear(), T = tkey(), ws = S.profile.weekStart ?? 1;
  return `<div class="card s8" data-part="year">
    <div class="ch"><h3 style="font-size:18px;color:var(--ink);font-weight:650">${ic('cal', 17)}${y}</h3>
      <span class="r"><span class="legend" style="margin-right:10px">${L('Less', 'Menos')} <i style="background:rgba(var(--acc-rgb),.14)"></i><i style="background:rgba(var(--acc-rgb),.45)"></i><i style="background:rgba(var(--acc-rgb),.9)"></i> ${L('More', 'Más')}</span>
      <button class="btn sm ic ghost" data-a="yNav" data-d="-1" aria-label="${L('Previous year', 'Año anterior')}">${ic('cl', 16)}</button><button class="btn sm ghost" data-a="yNav" data-d="0">${L('This year', 'Este año')}</button><button class="btn sm ic ghost" data-a="yNav" data-d="1" aria-label="${L('Next year', 'Año siguiente')}">${ic('cr', 16)}</button></span></div>
    <div class="ygrid">${Array.from({ length: 12 }, (_, mi) => {
      const n = dim(y, mi), off = (new Date(y, mi, 1).getDay() - ws + 7) % 7;
      const scores = Array.from({ length: n }, (_, i) => dayScore(ymd(new Date(y, mi, i + 1)))).filter(s => s != null);
      const avg = scores.length ? Math.round(sum(scores) / scores.length * 100) + '%' : '';
      return `<div class="ym"><h4>${cap(fd(new Date(y, mi, 1), { month: 'long' }))}<span>${avg}</span></h4><div class="yg">
        ${Array.from({ length: off }, () => '<i class="yc blank"></i>').join('')}
        ${Array.from({ length: n }, (_, i) => {
          const d = new Date(y, mi, i + 1), k = ymd(d), s = dayScore(k), pos = off + i, plan = k > T && (oneOffs(k).length || spansOn(k).length || evOn(k).some(e => !isRep(e)));
          return `<button class="yc${k === T ? ' today' : ''}${plan ? ' plan' : ''}" data-a="yPick" data-k="${k}" data-cell="${Math.floor(mi / 4) * 6 + Math.floor(pos / 7)},${(mi % 4) * 7 + pos % 7}" style="${s != null ? `background:rgba(var(--acc-rgb),${(.14 + s * .78).toFixed(2)})` : ''}" title="${cap(fd(d, { weekday: 'short', day: 'numeric', month: 'short' }))}${s != null ? ` · ${Math.round(s * 100)}%` : plan ? L(' · planned', ' · planificado') : ''}" aria-label="${fd(d, { day: 'numeric', month: 'long' })}"></button>`;
        }).join('')}</div></div>`;
    }).join('')}</div>
    <div class="faint" style="font-size:13px;margin-top:16px">${L('Each square blends that day’s tasks and habits. Dots mark days that already have something planned. Tap a day to open it.', 'Cada cuadro mezcla las tareas y los hábitos de ese día. Los puntos marcan los días que ya tienen algo planificado. Toca un día para abrirlo.')}</div>
  </div>`;
};
A.yNav = el => { const d = +el.dataset.d; U.year = d ? (U.year || today().getFullYear()) + d : today().getFullYear(); refresh('year', 'ygoals', 'yglance'); enter($('[data-part="year"]').parentElement); };
A.yPick = el => { U.sel = el.dataset.k; U.calM = el.dataset.k.slice(0, 7); U.pv = 'month'; render(false); enter($('#pbody')); };
P.yglance = () => {
  const y = U.year || today().getFullYear(), ys = String(y), T = today();
  const left = y === T.getFullYear() ? diy(y) - doy(T) : y > T.getFullYear() ? diy(y) : 0;
  const one = S.tasks.filter(t => !isRep(t) && t.d.startsWith(ys)), all = one.length + sum(S.tasks.filter(isRep), t => Object.keys(t.doneOn || {}).filter(k => k.startsWith(ys)).length);
  const gd = one.filter(t => taskAt(t, t.d).done).length + sum(S.tasks.filter(isRep), t => Object.entries(t.doneOn || {}).filter(([k, c]) => k.startsWith(ys) && c >= (t.target || 1)).length);
  const wos = S.workouts.filter(w => w.date.startsWith(ys)).length;
  const sv = sum(S.savings.flatMap(g => g.hist).filter(h => h.d.startsWith(ys)), h => h.a);
  const sp = sum(S.tx.filter(t => t.date.startsWith(ys) && t.type === 'exp'), t => t.amt);
  const tk = S.tickets.filter(t => t.status === 'done' && t.doneAt && new Date(t.doneAt).getFullYear() === y).length;
  const rows = [['clock', L('Days left', 'Días que quedan'), left, 'int'], ['check', L('Tasks done', 'Tareas hechas'), gd, 'int', L(`of ${all}`, `de ${all}`)], ['gym', L('Workouts', 'Entrenos'), wos, 'int'], ['coins', L('Saved', 'Ahorrado'), sv, 'money'], ['wallet', L('Spent', 'Gastado'), sp, 'money'], ['check', L('Tickets closed', 'Tickets cerrados'), tk, 'int']];
  return `<div class="card" data-part="yglance"><div class="ch"><h3>${ic('spark', 17)}${L(`${y} at a glance`, `${y} de un vistazo`)}</h3></div>
    <div class="prs">${rows.map(([i, l, v, f, s]) => `<div><span class="row" style="gap:10px;color:var(--ink2)">${ic(i, 16)}${l}</span><span><b data-count="${v}" data-fmt="${f}">${FMT[f](v)}</b>${s ? `<small>${s}</small>` : ''}</span></div>`).join('')}</div></div>`;
};
