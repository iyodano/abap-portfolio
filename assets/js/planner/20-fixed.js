/* ================= FIXED — subscriptions and fixed expenses (Finance, third tab) =================
   The data and the engine that logs each charge on its day live in 01-state.js (S.subs, subsRun, subOccur, subNext).
   Here: the tab that lets you see them at a glance (what they cost a month and a year, what's already been charged
   this period and what's still to come, price changes), the window to add / edit / cancel one, and a summary card
   in the Spending tab. Monitoring follows your money period: a calendar month, or pay day to pay day. */
const subMo = s => s.every === 'y' ? s.amt / 12 : s.amt;                  // what it costs a month
const subYr = s => s.every === 'y' ? s.amt : s.amt * 12;
const subKind = s => s.cat === 'subs' ? 'sub' : 'fix';
const subsNow = () => S.subs.filter(s => subLive(s));
const fixedParts = () => ['rhead', 'rkpi', 'rlist', 'rnext', 'rcats', 'fixsnap'];
const round2 = v => Math.round(v * 100) / 100;
/* this period's charges: the ones already logged, then the ones still to come { s, k, date, t? } */
function subsInPer(p = perOf()) {
  const last = ymd(addDays(pd(p.e), -1)), T = tkey(), out = [];
  S.tx.filter(t => t.sub && t.type === 'exp' && t.date >= p.s && t.date < p.e).forEach(t => { const s = S.subs.find(x => x.id === t.sub); if (s) out.push({ s, k: t.sk, date: t.date, t }); });
  if (last >= T) for (const s of S.subs) for (const [k, date] of subOccur(s, T > p.s ? T : p.s, last)) {
    if (!subLive(s, date) || (s.skip || []).includes(k) || out.some(o => o.s === s && o.k === k)) continue;
    out.push({ s, k, date });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
/* the last price change of an item, from what was actually charged */
function subTrend(s) {
  const ch = subTxOf(s).filter(t => t.type === 'exp').sort((a, b) => a.date.localeCompare(b.date));
  for (let i = ch.length - 1; i > 0; i--) if (Math.abs(ch[i].amt - ch[i - 1].amt) > .004) return { from: ch[i - 1].amt, to: ch[i].amt, date: ch[i].date };
  return null;
}
const subUpcoming = (days = 35) => subsNow().map(s => ({ s, date: subNext(s) })).filter(x => x.date && x.date <= ymd(addDays(today(), days))).sort((a, b) => a.date.localeCompare(b.date) || b.s.amt - a.s.amt);
const subWhen = s => s.every === 'y' ? L(`Every year · ${fd(`2000-${pad(s.mon + 1)}-${pad(Math.min(s.day, dim(2000, s.mon)))}`, { day: 'numeric', month: 'short' }).replace('.', '')}`, `Cada año · ${fd(`2000-${pad(s.mon + 1)}-${pad(Math.min(s.day, dim(2000, s.mon)))}`, { day: 'numeric', month: 'short' }).replace('.', '')}`)
  : L(`Every month · day ${s.day}`, `Cada mes · día ${s.day}`);
const dShort = k => fd(k, { day: 'numeric', month: 'short' }).replace('.', '');
const inDays = k => { const n = daysBetween(today(), pd(k)); return n === 0 ? L('Today', 'Hoy') : n === 1 ? L('Tomorrow', 'Mañana') : L(`In ${n} days`, `En ${n} días`); };
const subIco = s => { const c = CAT[s.cat] || CAT.other; return `<span class="ci" style="background:${c.c}22;color:${c.c};box-shadow:inset 0 0 0 1px ${c.c}44">${esc((s.n || '?').slice(0, 2))}</span>`; };
const perWord = p => p.pay ? L('this period', 'este periodo') : L('this month', 'este mes');

/* ---------- the tab ---------- */
P.rhead = () => {
  const on = subsNow(), mo = sum(on, subMo);
  return `<div class="ph" data-part="rhead"><div><h1 data-reveal>${L('Finance', 'Finanzas')}</h1><p>${on.length ? L(`<b>${money(mo)}</b> a month in fixed costs · ${on.length} item${on.length === 1 ? '' : 's'} · ${money(sum(on, subYr))} a year`, `<b>${money(mo)}</b> al mes en fijos · ${on.length} ${on.length === 1 ? 'cosa' : 'cosas'} · ${money(sum(on, subYr))} al año`) : L('Subscriptions and fixed expenses log themselves on the day they’re charged.', 'Las suscripciones y los gastos fijos se apuntan solos el día que se cobran.')}</p></div>
    <div class="acts"><button class="btn pri" data-a="subNew">${ic('plus', 17, '', 2.2)}${L('Add a fixed cost', 'Añadir un fijo')}</button></div></div>`;
};
P.rkpi = () => {
  const on = subsNow(), p = perOf(), ch = subsInPer(p), paid = sum(ch.filter(c => c.t), c => c.t.amt), due = sum(ch.filter(c => !c.t), c => c.s.amt), nx = subUpcoming(400)[0];
  const ps = [perPrev(p), perPrev(perPrev(p)), perPrev(perPrev(perPrev(p)))], inc = sum(ps, incomeP) / 3, yr = sum(on, subYr), ns = on.filter(s => subKind(s) === 'sub').length;
  const k = [
    ['repeat', L('A month', 'Al mes'), sum(on, subMo), L(`${ns} subscription${ns === 1 ? '' : 's'} · ${on.length - ns} fixed expense${on.length - ns === 1 ? '' : 's'}`, `${ns} suscripci${ns === 1 ? 'ón' : 'ones'} · ${on.length - ns} gasto${on.length - ns === 1 ? '' : 's'} fijo${on.length - ns === 1 ? '' : 's'}`)],
    ['cal', L('A year', 'Al año'), yr, inc > 0 ? L(`<b>${Math.round(yr / 12 / inc * 100)}%</b> of what you earn`, `el <b>${Math.round(yr / 12 / inc * 100)} %</b> de lo que ingresas`) : ''],
    ['clock', p.pay ? L('Still to come this period', 'Por cobrar este periodo') : L('Still to come this month', 'Por cobrar este mes'), due, L(`<b>${money(paid)}</b> of ${money(paid + due)} already charged`, `<b>${money(paid)}</b> de ${money(paid + due)} ya cobrados`)],
    ['bell', L('Next charge', 'Próximo cobro'), nx ? nx.s.amt : 0, nx ? `<b>${esc(nx.s.n)}</b> · ${inDays(nx.date).toLowerCase()} (${dShort(nx.date)})` : L('Nothing coming up', 'Nada pendiente')],
  ];
  return `<div class="s12 g" data-part="rkpi" style="gap:16px">${k.map(([i, l, v, s]) => `<div class="card kpi s3"><div class="lb">${ic(i, 16)}${l}</div><div class="v" data-count="${v}" data-fmt="money">${money(v)}</div><div class="sub">${s}</div></div>`).join('')}</div>`;
};
function subRow(s, ch) {
  const c = ch.find(x => x.s === s), nx = subNext(s), tr = subTrend(s), live = subLive(s);
  const st = !live ? `<span class="sst off">${L(`Ended ${dShort(s.end)}`, `De baja desde el ${dShort(s.end)}`)}</span>`
    : c?.t ? `<span class="sst ok">${ic('check', 12, '', 2.6)}${L(`Charged ${dShort(c.t.date)}`, `Cobrado el ${dShort(c.t.date)}`)}</span>`
    : c ? `<span class="sst soon">${inDays(c.date)} · ${dShort(c.date)}</span>`
    : nx ? `<span class="sst">${L('Next', 'Próximo')}: ${dShort(nx)}</span>` : '';
  const up = tr && tr.date >= ymd(addMonths(today(), -3)) ? `<span class="chip ${tr.to > tr.from ? 'red' : 'acc'} trend" title="${L(`From ${money(tr.from, 2)} to ${money(tr.to, 2)} on ${dShort(tr.date)}`, `De ${money(tr.from, 2)} a ${money(tr.to, 2)} el ${dShort(tr.date)}`)}">${tr.to > tr.from ? '↑' : '↓'} ${money(Math.abs(tr.to - tr.from), 2)}</span>` : '';
  const paid = sum(subTxOf(s), t => t.amt);
  return `<div class="tx subr${live ? '' : ' off'}" data-flip="${s.id}" data-a="subEdit" data-id="${s.id}" role="button" tabindex="0">${subIco(s)}
    <div class="nm"><div>${esc(s.n)}${up}</div><small>${live ? `${subWhen(s)} · ${esc(nm(CAT[s.cat] || CAT.other))}` : L(`${money(paid, 2)} paid in all`, `${money(paid, 2)} pagados en total`)}</small></div>
    ${st}<span class="am">${money(s.amt, 2)}<small>${s.every === 'y' ? L('/yr', '/año') : L('/mo', '/mes')}</small></span></div>`;
}
P.rlist = () => {
  const ch = subsInPer(), on = subsNow(), old = S.subs.filter(s => !subLive(s)), by = s => s.every === 'y' ? `y${pad(s.mon + 1)}${pad(s.day)}` : `m${pad(s.day)}`;
  const grp = (t, list) => list.length ? `<div class="txd"><span>${t}</span><span>${money(sum(list, subMo))}${L('/mo', '/mes')}</span></div>${list.sort((a, b) => by(a).localeCompare(by(b))).map(s => subRow(s, ch)).join('')}` : '';
  const presets = [['Netflix', 'sub'], ['Spotify', 'sub'], [L('Rent', 'Alquiler'), 'fix', 'housing'], [L('Gym', 'Gimnasio'), 'fix', 'health'], [L('Phone & internet', 'Móvil e internet'), 'fix', 'bills']];
  return `<div class="card s8" data-part="rlist"><div class="ch"><h3>${ic('repeat', 17)}${L('Subscriptions and fixed expenses', 'Suscripciones y gastos fijos')}</h3><span class="faint" style="font-size:13px">${on.length ? L(`${on.length} active`, `${on.length} activ${on.length === 1 ? 'a' : 'as'}`) : ''}</span></div>
    ${S.subs.length ? `<div class="txl">${grp(L('Subscriptions', 'Suscripciones'), on.filter(s => subKind(s) === 'sub'))}${grp(L('Fixed expenses', 'Gastos fijos'), on.filter(s => subKind(s) === 'fix'))}
      ${old.length ? `<button type="button" class="txd subold" data-a="subOld"><span>${L(`Ended (${old.length})`, `Dadas de baja (${old.length})`)}</span>${ic(U.subOld ? 'cu' : 'cd', 14)}</button>${U.subOld ? old.map(s => subRow(s, ch)).join('') : ''}` : ''}</div>`
    : `<div class="empty">${ic('repeat', 30)}${L('Add your subscriptions (Netflix, Spotify…) and fixed expenses (rent, gym, phone…). Each one logs itself as an expense on the day it’s charged, every month.', 'Añade tus suscripciones (Netflix, Spotify…) y gastos fijos (alquiler, gimnasio, móvil…). Cada uno se apunta solo como gasto el día que se cobra, todos los meses.')}
      <div class="rqp" style="justify-content:center;margin-top:14px">${presets.map(([n, k, c]) => `<button type="button" class="chip" data-a="subNew" data-n="${esc(n)}" data-k="${k}"${c ? ` data-c="${c}"` : ''}>${ic('plus', 12, '', 2.4)}${esc(n)}</button>`).join('')}</div></div>`}</div>`;
};
A.subOld = () => { U.subOld = !U.subOld; flip(document.body, () => refresh('rlist')); };
P.rnext = () => {
  const up = subUpcoming(35), p = perOf(), left = sum(subsInPer(p).filter(c => !c.t), c => c.s.amt);
  return `<div class="card" data-part="rnext"><div class="ch"><h3>${ic('bell', 17)}${L('Coming up', 'Próximos cobros')}</h3><span class="faint" style="font-size:13px">${L('next 5 weeks', 'próximas 5 semanas')}</span></div>
    ${up.length ? `<div class="rup">${up.map(({ s, date }) => `<div class="rupr" data-a="subEdit" data-id="${s.id}" role="button" tabindex="0"><span class="d"><b>${pd(date).getDate()}</b>${esc(fd(date, { month: 'short' }).replace('.', ''))}</span><span class="n">${esc(s.n)}<small>${inDays(date)}</small></span><span class="a">${money(s.amt, 2)}</span></div>`).join('')}</div>
      <div class="rsum"><span>${L(`Still to come ${perWord(p)}`, `Quedan por cobrar ${perWord(p)}`)}</span><b>${money(left, 2)}</b></div>` : `<div class="empty" style="padding:14px 8px">${L('Nothing in the next few weeks.', 'Nada en las próximas semanas.')}</div>`}</div>`;
};
P.rcats = () => {
  const on = subsNow(); if (!on.length) return `<div data-part="rcats" hidden></div>`;
  const by = Object.entries(on.reduce((a, s) => (a[s.cat] = (a[s.cat] || 0) + subMo(s), a), {})).sort((a, b) => b[1] - a[1]), tot = sum(by, x => x[1]);
  return `<div class="card" data-part="rcats"><div class="ch"><h3>${ic('tag', 17)}${L('Where it goes', 'En qué se va')}</h3><span class="faint" style="font-size:13px">${L('a month', 'al mes')}</span></div>
    <div class="catrows" style="margin-top:0;gap:12px">${by.map(([c, v]) => `<div class="catrow"><span class="nm"><i style="background:${CAT[c]?.c}"></i>${esc(catName(c))}</span><span class="am">${money(v, 2)} <span class="faint" style="font-weight:500">${Math.round(v / tot * 100)}%</span></span><div class="bar thin"><i style="width:${v / by[0][1] * 100}%;background:${CAT[c]?.c};box-shadow:0 0 10px ${CAT[c]?.c}55"></i></div></div>`).join('')}</div></div>`;
};
/* in the Spending tab: this period's fixed costs at a glance */
P.fixsnap = () => {
  if (!S.subs.length) return `<div class="card fixinv" data-part="fixsnap">${ic('repeat', 18)}<div><b>${L('Subscriptions and fixed costs', 'Suscripciones y gastos fijos')}</b><span>${L('Add them once and they log themselves every month, on their day.', 'Añádelos una vez y se apuntan solos cada mes, en su día.')}</span></div><button class="btn sm" data-a="goFixed">${L('Set up', 'Configurar')}</button></div>`;
  const p = fper(), ch = subsInPer(p), paid = ch.filter(c => c.t), due = ch.filter(c => !c.t), tp = sum(paid, c => c.t.amt), td = sum(due, c => c.s.amt);
  return `<div class="card" data-part="fixsnap"><div class="ch"><h3>${ic('repeat', 17)}${p.pay ? L('Fixed costs this period', 'Fijos de este periodo') : L('Fixed costs this month', 'Fijos de este mes')}</h3><button class="lnk" data-a="goFixed">${L('See all', 'Ver todos')} ${ic('right', 14)}</button></div>
    <div class="row sb" style="font-size:13.5px"><span class="faint">${L(`${paid.length} of ${ch.length} charged`, `${paid.length} de ${ch.length} cobrados`)}</span><b class="tnum">${money(tp)} / ${money(tp + td)}</b></div>
    <div class="bar" style="margin-top:8px"><i style="width:${tp + td ? tp / (tp + td) * 100 : 0}%"></i></div>
    ${due.length ? `<div class="rup" style="margin-top:12px">${due.slice(0, 3).map(({ s, date }) => `<div class="rupr" data-a="subEdit" data-id="${s.id}" role="button" tabindex="0"><span class="d"><b>${pd(date).getDate()}</b>${esc(fd(date, { month: 'short' }).replace('.', ''))}</span><span class="n">${esc(s.n)}<small>${inDays(date)}</small></span><span class="a">${money(s.amt, 2)}</span></div>`).join('')}</div>` : `<div class="faint" style="font-size:13px;margin-top:10px">${ch.length ? L('All charged.', 'Ya está todo cobrado.') : L('Nothing this period.', 'Nada en este periodo.')}</div>`}</div>`;
};
A.goFixed = () => { U.ftab = 'fixed'; if (cur !== 'finance') return go('finance'); render(false); enter($('#view .g')?.parentElement || $('#view')); scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); };

/* ---------- adding, editing, cancelling ---------- */
A.subNew = el => subModal(null, el?.dataset?.n ? { n: el.dataset.n, k: el.dataset.k, c: el.dataset.c } : null);
A.subEdit = el => { const s = S.subs.find(x => x.id === el.dataset.id); if (s) subModal(s); };
function subHint(every, start, isNew) {
  if (!start) return '';
  const d = pd(start), T = tkey(), day = d.getDate();
  const when = every === 'y' ? L(`Charged every year on ${fd(start, { day: 'numeric', month: 'long' })}.`, `Se cobra cada año el ${fd(start, { day: 'numeric', month: 'long' })}.`)
    : L(`Charged on day ${day} of every month${day > 28 ? ' (the last day in shorter months)' : ''}.`, `Se cobra el día ${day} de cada mes${day > 28 ? ' (el último día en los meses más cortos)' : ''}.`);
  const first = start > T ? (isNew ? L(`The first one logs itself on ${fd(start, { day: 'numeric', month: 'long' })}.`, `El primero se apunta solo el ${fd(start, { day: 'numeric', month: 'long' })}.`) : L(`The next one logs itself on ${fd(start, { day: 'numeric', month: 'long' })}.`, `El próximo se apunta solo el ${fd(start, { day: 'numeric', month: 'long' })}.`))
    : !isNew ? '' : start.slice(0, 7) === T.slice(0, 7) ? L(`This month’s (${dShort(start)}) is logged now.`, `El de este mes (${dShort(start)}) se apunta ya.`)
    : L('Earlier months aren’t logged: it starts counting from this month.', 'Los meses anteriores no se apuntan: empieza a contar desde este mes.');
  return `${when} ${first}`;
}
CH.subHint = () => { const m = $('#modal'); if (!m) return; const h = $('#subHint', m); if (h) h.textContent = subHint($('[name=every]', m).value, $('[name=start]', m).value, !m.dataset.sub); };
addEventListener('seg', e => {
  const sg = e.target, m = sg.closest?.('#modal'); if (!m) return;
  if (sg.dataset.swap === 'subkind') $('#subCat', m)?.classList.toggle('hide', e.detail !== 'fix');
  if (sg.dataset.swap === 'subevery') { $('[name=every]', m).value = e.detail; CH.subHint(); }
});
function subHistory(s) {
  const ch = subTxOf(s).filter(t => t.type === 'exp').sort((a, b) => b.date.localeCompare(a.date)), paid = sum(ch, t => t.amt);
  if (!ch.length) return `<div class="subh faint">${L('No charges logged yet.', 'Aún no hay cobros apuntados.')}</div>`;
  const first = ch[ch.length - 1].date, tr = subTrend(s);
  return `<div class="subh"><div class="row sb"><span>${L('Paid so far', 'Pagado hasta ahora')}</span><b class="tnum">${money(paid, 2)}</b></div>
    <small>${L(`${ch.length} charge${ch.length === 1 ? '' : 's'} since ${fd(first, { month: 'long', year: 'numeric' })}`, `${ch.length} cobro${ch.length === 1 ? '' : 's'} desde ${fd(first, { month: 'long', year: 'numeric' })}`)}${tr ? ` · <span class="${tr.to > tr.from ? 'down' : 'up'}">${L(`went ${tr.to > tr.from ? 'up' : 'down'} from ${money(tr.from, 2)} to ${money(tr.to, 2)} in ${fd(tr.date, { month: 'long' })}`, `${tr.to > tr.from ? 'subió' : 'bajó'} de ${money(tr.from, 2)} a ${money(tr.to, 2)} en ${fd(tr.date, { month: 'long' })}`)}</span>` : ''}</small>
    <div class="subhl">${ch.slice(0, 6).map((t, i) => { const prev = ch[i + 1]; return `<div><span>${esc(cap(fd(t.date, { day: 'numeric', month: 'short', year: t.date.slice(0, 4) != today().getFullYear() ? 'numeric' : undefined }).replace('.', '')))}</span><b class="tnum">${prev && t.amt > prev.amt + .004 ? '<i class="down">↑</i> ' : prev && t.amt < prev.amt - .004 ? '<i class="up">↓</i> ' : ''}${money(t.amt, 2)}</b></div>`; }).join('')}</div></div>`;
}
function subModal(s, pre) {
  const kind = s ? subKind(s) : pre?.k || 'sub', every = s?.every || 'm', live = !s || subLive(s);
  const start = s ? (subNext(s) || s.start) : tkey(), cat = s?.cat && s.cat !== 'subs' ? s.cat : pre?.c || 'bills';
  const sid = uid().slice(0, 4);
  const extra = s ? `${live ? `<button type="button" class="btn ghost" data-a="subStop" data-id="${s.id}">${ic('pause', 15)}${L('End it', 'Dar de baja')}</button>` : `<button type="button" class="btn ghost" data-a="subBack" data-id="${s.id}">${ic('repeat', 15)}${L('Reactivate', 'Reactivar')}</button>`}<button type="button" class="btn ghost danger" data-a="subDel" data-id="${s.id}">${ic('trash', 15)}${L('Delete', 'Borrar')}</button>` : '';
  const m = modal(s ? s.n : L('New fixed cost', 'Nuevo fijo'), `
    <div class="seg" id="segSk${sid}" data-swap="subkind"><button type="button" class="${kind === 'sub' ? 'on' : ''}" data-a="segPick" data-v="sub">${L('Subscription', 'Suscripción')}</button><button type="button" class="${kind === 'fix' ? 'on' : ''}" data-a="segPick" data-v="fix">${L('Fixed expense', 'Gasto fijo')}</button><input type="hidden" name="kind" value="${kind}"></div>
    <div class="grid2"><label class="f">${L('Name', 'Nombre')}<input class="in" name="n" required maxlength="60" value="${esc(s?.n || pre?.n || '')}" placeholder="${L('Netflix, Rent, Gym…', 'Netflix, Alquiler, Gimnasio…')}" autocomplete="off"></label>
    <label class="f">${L('Amount', 'Importe')} (${esc(S.profile.currency)})<input class="in" name="amt" inputmode="decimal" required autocomplete="off" placeholder="9.99" value="${s ? String(s.amt).replace('.', LOC.startsWith('es') ? ',' : '.') : ''}"></label></div>
    <div class="grid2"><div class="f">${L('Charged', 'Se cobra')}<div class="seg" id="segSe${sid}" data-swap="subevery" style="width:100%"><button type="button" class="${every === 'm' ? 'on' : ''}" data-a="segPick" data-v="m" style="flex:1;justify-content:center">${L('Every month', 'Cada mes')}</button><button type="button" class="${every === 'y' ? 'on' : ''}" data-a="segPick" data-v="y" style="flex:1;justify-content:center">${L('Every year', 'Cada año')}</button><input type="hidden" name="every" value="${every}"></div></div>
    <label class="f">${s && live ? L('Next charge', 'Próximo cobro') : L('First charge', 'Primer cobro')}<input class="in" type="date" name="start" value="${start}" data-ch="subHint" required></label></div>
    <label class="f${kind === 'fix' ? '' : ' hide'}" id="subCat">${L('Category', 'Categoría')}<select class="in" name="cat">${EXP.filter(c => c.k !== 'subs').map(c => `<option value="${c.k}"${c.k === cat ? ' selected' : ''}>${nm(c)}</option>`).join('')}</select></label>
    <div class="mnote">${ic('info', 14)}<span id="subHint">${subHint(every, start, !s)}</span></div>
    ${s ? `<div class="fld"><span>${L('History', 'Historial')}</span>${subHistory(s)}</div>` : ''}`, {
    submit: s ? L('Save', 'Guardar') : L('Add', 'Añadir'), extra,
    onSubmit: (v, f) => {
      const amt = parseAmt(v.amt), n = (v.n || '').trim();
      if (!n) return fieldErr(f.n, L('Write a name', 'Escribe un nombre'));
      if (!(amt > 0)) return fieldErr(f.amt, L('Enter an amount greater than 0', 'Introduce un importe mayor que 0'));
      if (!v.start) return fieldErr(f.start, L('Pick a date', 'Elige una fecha'));
      snapshot();
      const d = pd(v.start), o = { n, amt: round2(amt), cat: v.kind === 'fix' ? (v.cat || 'bills') : 'subs', every: v.every === 'y' ? 'y' : 'm', day: d.getDate(), mon: d.getMonth(), start: v.start };
      let it = s;
      if (s) Object.assign(s, o);                     // charges already logged keep their amount; the new one applies from now on
      else { it = { id: uid(), ...o, since: ymk(today()), end: '', skip: [] }; S.subs.push(it); }
      const added = subsRun(); save(); flip(document.body, () => refresh(...moneyParts()));
      toast(s ? L(`${n} updated`, `${n} actualizado`) : added ? L(`${n} added · this month’s charge is logged`, `${n} añadido · el cobro de este mes ya está apuntado`) : L(`${n} added · it logs itself on ${dShort(subNext(it) || v.start)}`, `${n} añadido · se apunta solo el ${dShort(subNext(it) || v.start)}`), 'repeat', { undo: true });
    },
  });
  if (s) m.dataset.sub = s.id;
}
A.subStop = el => {
  const s = S.subs.find(x => x.id === el.dataset.id); if (!s) return;
  snapshot(); s.end = tkey(); save(); closeModal(); flip(document.body, () => refresh(...moneyParts()));
  toast(L(`${s.n} ended · no more charges will be logged`, `Baja de ${s.n}: no se apuntarán más cobros`), 'pause', { undo: true });
};
A.subBack = el => {
  const s = S.subs.find(x => x.id === el.dataset.id); if (!s) return;
  snapshot(); s.end = ''; s.since = ymk(today());
  const nx = subOccur({ ...s, start: '0000-01-01' }, tkey(), ymd(addMonths(today(), 13)))[0]; if (nx) s.start = nx[1];
  save(); closeModal(); flip(document.body, () => refresh(...moneyParts()));
  toast(L(`${s.n} is back · next charge ${dShort(s.start)}`, `${s.n} vuelve · próximo cobro el ${dShort(s.start)}`), 'repeat', { undo: true });
};
A.subDel = el => {
  const s = S.subs.find(x => x.id === el.dataset.id); if (!s) return;
  snapshot(); S.subs = S.subs.filter(x => x !== s); save(); closeModal(); flip(document.body, () => refresh(...moneyParts()));
  toast(L(`${s.n} deleted · the charges already logged stay in your transactions`, `${s.n} borrado · los cobros ya apuntados se quedan en Movimientos`), 'trash', { undo: true });
};
