/* ================= PLANNER — days, months, years ================= */
PAGES.planner = {
  t: 'Planner', es: 'Planificador', ic: 'cal',
  render() {
    const v = U.pv || 'month';
    return `<div class="ph"><div><h1 data-reveal>${L('Planner', 'Planificador')}</h1><p>${L('Plan any day, month or year ahead — goals show up on Today when their day comes.', 'Planifica cualquier día, mes o año: las metas aparecen en Hoy cuando llega su día.')}</p></div>
      <div class="acts"><div class="seg" id="segPv"><button class="${v === 'month' ? 'on' : ''}" data-a="pView" data-v="month">${L('Month', 'Mes')}</button><button class="${v === 'year' ? 'on' : ''}" data-a="pView" data-v="year">${L('Year', 'Año')}</button></div>
      <button class="btn pri" data-a="newGoal">${ic('plus', 17, '', 2.2)}${L('New goal', 'Nueva meta')}</button></div></div>
      <div id="pbody" class="g">${v === 'month'
        ? `${P.mgrid()}<div class="s4" style="display:grid;gap:16px;align-content:start">${P.pday()}${P.mgoals()}</div>`
        : `${P.year()}<div class="s4" style="display:grid;gap:16px;align-content:start">${P.ygoals()}${P.yglance()}</div>`}</div>`;
  },
};
A.newGoal = () => goalModal();
A.pView = el => { U.pv = el.dataset.v; A.segPick(el); setTimeout(() => { render(false); enter($('#pbody')); }, 140); };

P.mgrid = () => {
  const [y, m] = (U.calM || ymk(today())).split('-').map(Number), T = tkey(), sel = U.sel || T;
  const cells = monthCells(y, m - 1);
  return `<div class="card s8" data-part="mgrid">
    <div class="ch"><h3 style="font-size:20px;color:var(--ink);font-weight:650;letter-spacing:-.02em">${cap(fd(new Date(y, m - 1, 1), { month: 'long', year: 'numeric' }))}</h3>
      <span class="r"><button class="btn sm ic ghost" data-a="mNav" data-d="-1" aria-label="${L('Previous month', 'Mes anterior')}">${ic('cl', 16)}</button><button class="btn sm ghost" data-a="calToday">${L('Today', 'Hoy')}</button><button class="btn sm ic ghost" data-a="mNav" data-d="1" aria-label="${L('Next month', 'Mes siguiente')}">${ic('cr', 16)}</button></span></div>
    <div class="mgrid">${wdNames().map(w => `<div class="wd">${w}</div>`).join('')}
    ${cells.map(d => {
      const k = ymd(d), gs = oneOffs(k), dues = S.tickets.filter(t => t.due === k && t.status !== 'done'), wo = woOn(k).length, rec = S.rec.filter(r => recOn(r, d)).length;
      const timed = [...evOn(k).map(e => ({ s: e.s, h: `<div class="gi ev" style="--c:${e.c || EVCOLS[0]}"${e.rep && e.rep !== 'none' ? '' : ` data-drag="e|${k}|${e.id}"`} title="${esc(e.s + '–' + e.e + ' · ' + e.t)}"><span class="tm">${e.s}</span>${esc(e.t)}</div>` })),
        ...remsOn(k).map(n => ({ s: n.rem.at.slice(11, 16), h: `<div class="gi rem"${n.rem.at.slice(0, 10) === k ? ` data-drag="n|${k}|${n.id}"` : ''} title="${esc(n.rem.at.slice(11, 16) + ' · ' + ntitle(n))}">${ic('bell', 11)}<span class="tm">${n.rem.at.slice(11, 16)}</span>${esc(ntitle(n))}</div>` }))].sort((a, b) => a.s.localeCompare(b.s)).map(x => x.h);
      const gdone = g => g.target > 1 ? g.count >= g.target : g.done, gi = g => `<div class="gi${gdone(g) ? ' dn2' : ''}" data-drag="g|${k}|${g.id}">${esc(g.text)}</div>`;
      const items = [...gs.filter(g => !gdone(g)).map(gi), ...timed, ...gs.filter(gdone).map(gi), ...dues.map(t => `<div class="gi due" data-drag="t|${k}|${t.id}">${esc(tcode(t))} · ${esc(t.title)}</div>`)];
      return `<div class="mc${d.getMonth() !== m - 1 ? ' out' : ''}${k === T ? ' today' : ''}${k === sel ? ' sel' : ''}" data-a="mcOpen" data-k="${k}" data-list="${k}" data-group="days" role="button" tabindex="0" aria-label="${fd(d, { weekday: 'long', day: 'numeric', month: 'long' })}">
        <div class="dn"><b>${d.getDate()}</b>${S.notes[k] ? ic('note', 13) : ''}</div>
        ${items.slice(0, 5).join('')}${items.length > 5 ? `<div class="more">+${items.length - 5} ${L('more', 'más')}</div>` : ''}
        <div class="ics">${wo ? ic('gym', 14, 'gy', 2.2) : ''}${rec ? `<span title="${L(`${rec} repeating`, `${rec} repetida${rec === 1 ? '' : 's'}`)}">${ic('repeat', 14)}</span>` : ''}</div></div>`;
    }).join('')}</div>
    <div class="faint mhint">${L('Tap a day to see it hour by hour · drag goals, events and reminders to another day', 'Pulsa un día para verlo por horas · arrastra metas, eventos y avisos a otro día')}</div></div>`;
};
A.mcOpen = el => { A.pickDay(el); openDay(el.dataset.k); };
A.mNav = el => { const d = pd((U.calM || ymk(today())) + '-01'); U.calM = ymk(addMonths(d, +el.dataset.d)); refresh('mgrid', 'mgoals'); slideIn($('.mgrid'), +el.dataset.d); };
P.pday = () => {
  const key = U.sel || tkey(), d = pd(key), hab = S.habits.filter(h => S.habitLog[key]?.[h.id]).length, wo = woOn(key), sp = sum(S.tx.filter(t => t.date === key && t.type === 'exp'), t => t.amt);
  return `<div class="card" data-part="pday">
    <div class="ch"><h3 style="font-size:17px;color:var(--ink);font-weight:650">${cap(fd(d, { weekday: 'long', day: 'numeric', month: 'long' }))}</h3><span class="r"><span class="chip ${key === tkey() ? 'acc' : ''}">${esc(relDay(key))}</span><button class="btn sm" data-a="dayOpen" data-k="${key}" title="${L('See this day hour by hour', 'Ver este día por horas')}">${ic('clock', 14)}${L('Hours', 'Horario')}</button></span></div>
    ${(() => { const ev = evOn(key), rm = remsOn(key); return ev.length || rm.length ? `<div class="pdt">${[...ev.map(e => ({ s: e.s, h: `<div class="pdi" style="--c:${e.c || EVCOLS[0]}"><span class="tm">${e.s}</span><i></i>${esc(e.t)}</div>` })), ...rm.map(n => ({ s: n.rem.at.slice(11, 16), h: `<div class="pdi" style="--c:#FFD60A"><span class="tm">${n.rem.at.slice(11, 16)}</span>${ic('bell', 12)}${esc(ntitle(n))}</div>` }))].sort((a, b) => a.s.localeCompare(b.s)).map(x => x.h).join('')}</div>` : ''; })()}
    ${goalList(key)}${goalAdd(key, 'planner')}${goalProgress(key)}
    <div class="fld" style="margin-top:16px"><span>${L('Notes', 'Notas')}</span><textarea class="in" id="dayNote" rows="3" data-inp="note" data-k="${key}" placeholder="${L('Anything to remember about this day…', 'Algo que recordar de este día…')}">${esc(S.notes[key] || '')}</textarea></div>
    ${key <= tkey() ? `<div class="row wrap" style="margin-top:12px;gap:6px"><span class="chip">${ic('flame', 12)}${hab}/${S.habits.length} ${L('habits', 'hábitos')}</span>${wo.length ? `<span class="chip acc">${ic('gym', 12)}${esc(wt(wo[0].type))} · ${wo[0].min} min</span>` : ''}${sp ? `<span class="chip">${ic('wallet', 12)}${L(`${money(sp, 2)} spent`, `${money(sp, 2)} gastados`)}</span>` : ''}</div>` : ''}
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
  const items = goalsFor(k), log = S.habitLog[k];
  if (!items.length && !log) return null;
  const tot = items.length + (log ? S.habits.length : 0); if (!tot) return null;
  return (sum(items, g => g.count / g.target) + (log ? Object.keys(log).filter(h => S.habits.some(x => x.id === h)).length : 0)) / tot;
}
P.year = () => {
  const y = U.year || today().getFullYear(), T = tkey(), ws = S.profile.weekStart ?? 1;
  return `<div class="card s8" data-part="year">
    <div class="ch"><h3 style="font-size:20px;color:var(--ink);font-weight:650">${y}</h3>
      <span class="r"><span class="legend" style="margin-right:10px">${L('Less', 'Menos')} <i style="background:rgba(var(--acc-rgb),.14)"></i><i style="background:rgba(var(--acc-rgb),.45)"></i><i style="background:rgba(var(--acc-rgb),.9)"></i> ${L('More', 'Más')}</span>
      <button class="btn sm ic ghost" data-a="yNav" data-d="-1" aria-label="${L('Previous year', 'Año anterior')}">${ic('cl', 16)}</button><button class="btn sm ghost" data-a="yNav" data-d="0">${L('This year', 'Este año')}</button><button class="btn sm ic ghost" data-a="yNav" data-d="1" aria-label="${L('Next year', 'Año siguiente')}">${ic('cr', 16)}</button></span></div>
    <div class="ygrid">${Array.from({ length: 12 }, (_, mi) => {
      const n = dim(y, mi), off = (new Date(y, mi, 1).getDay() - ws + 7) % 7;
      const scores = Array.from({ length: n }, (_, i) => dayScore(ymd(new Date(y, mi, i + 1)))).filter(s => s != null);
      const avg = scores.length ? Math.round(sum(scores) / scores.length * 100) + '%' : '';
      return `<div class="ym"><h4>${cap(fd(new Date(y, mi, 1), { month: 'long' }))}<span>${avg}</span></h4><div class="yg">
        ${Array.from({ length: off }, () => '<i class="yc blank"></i>').join('')}
        ${Array.from({ length: n }, (_, i) => {
          const d = new Date(y, mi, i + 1), k = ymd(d), s = dayScore(k), pos = off + i, plan = k > T && oneOffs(k).length;
          return `<button class="yc${k === T ? ' today' : ''}${plan ? ' plan' : ''}" data-a="yPick" data-k="${k}" data-cell="${Math.floor(mi / 4) * 6 + Math.floor(pos / 7)},${(mi % 4) * 7 + pos % 7}" style="${s != null ? `background:rgba(var(--acc-rgb),${(.14 + s * .78).toFixed(2)})` : ''}" title="${cap(fd(d, { weekday: 'short', day: 'numeric', month: 'short' }))}${s != null ? ` · ${Math.round(s * 100)}%` : plan ? L(' · planned', ' · planificado') : ''}" aria-label="${fd(d, { day: 'numeric', month: 'long' })}"></button>`;
        }).join('')}</div></div>`;
    }).join('')}</div>
    <div class="faint" style="font-size:13px;margin-top:16px">${L('Each square blends that day’s goals and habits. Dots mark days you’ve already planned. Tap a day to open it.', 'Cada cuadro mezcla las metas y los hábitos de ese día. Los puntos marcan los días que ya has planificado. Toca un día para abrirlo.')}</div>
  </div>`;
};
A.yNav = el => { const d = +el.dataset.d; U.year = d ? (U.year || today().getFullYear()) + d : today().getFullYear(); refresh('year', 'ygoals', 'yglance'); enter($('[data-part="year"]').parentElement); };
A.yPick = el => { U.sel = el.dataset.k; U.calM = el.dataset.k.slice(0, 7); U.pv = 'month'; render(false); enter($('#pbody')); };
P.yglance = () => {
  const y = U.year || today().getFullYear(), ys = String(y), T = today();
  const left = y === T.getFullYear() ? diy(y) - doy(T) : y > T.getFullYear() ? diy(y) : 0;
  const keys = Object.keys(S.goals).filter(k => k.startsWith(ys)), all = keys.flatMap(k => S.goals[k]);
  const gd = all.filter(g => g.target > 1 ? g.count >= g.target : g.done).length;
  const wos = S.workouts.filter(w => w.date.startsWith(ys)).length;
  const sv = sum(S.savings.flatMap(g => g.hist).filter(h => h.d.startsWith(ys)), h => h.a);
  const sp = sum(S.tx.filter(t => t.date.startsWith(ys) && t.type === 'exp'), t => t.amt);
  const tk = S.tickets.filter(t => t.status === 'done' && t.doneAt && new Date(t.doneAt).getFullYear() === y).length;
  const rows = [['clock', L('Days left', 'Días que quedan'), left, 'int'], ['target', L('Day goals done', 'Metas diarias hechas'), gd, 'int', L(`of ${all.length}`, `de ${all.length}`)], ['gym', L('Workouts', 'Entrenos'), wos, 'int'], ['coins', L('Saved', 'Ahorrado'), sv, 'money'], ['wallet', L('Spent', 'Gastado'), sp, 'money'], ['check', L('Tickets closed', 'Tickets cerrados'), tk, 'int']];
  return `<div class="card" data-part="yglance"><div class="ch"><h3>${ic('spark', 17)}${L(`${y} at a glance`, `${y} de un vistazo`)}</h3></div>
    <div class="prs">${rows.map(([i, l, v, f, s]) => `<div><span class="row" style="gap:10px;color:var(--ink2)">${ic(i, 16)}${l}</span><span><b data-count="${v}" data-fmt="${f}">${FMT[f](v)}</b>${s ? `<small>${s}</small>` : ''}</span></div>`).join('')}</div></div>`;
};
