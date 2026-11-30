/* ================= FINANCE ================= */
const fm = () => U.fm || ymk(today());
const shortMoney = v => { const a = Math.abs(v); return a >= 1000 ? money(0).replace(/0([.,]0+)?/, '') + num(v / 1000, a >= 10000 ? 0 : 1) + 'k' : money(v); };
const catName = k => nm(CAT[k]) || k;
PAGES.finance = {
  t: 'Finance', es: 'Finanzas', ic: 'wallet',
  render() {
    const tab = U.ftab === 'savings' ? 'savings' : 'money';
    const tabs = `<div class="toolbar" data-in><div class="seg" id="segFtab"><button class="${tab === 'money' ? 'on' : ''}" data-a="fTab" data-v="money">${ic('wallet', 16)}${L('Spending', 'Gastos')}</button><button class="${tab === 'savings' ? 'on' : ''}" data-a="fTab" data-v="savings">${ic('coins', 16)}${L('Savings', 'Ahorros')}</button></div></div>`;
    if (tab === 'savings') return `${P.shead()}${tabs}<div class="g">${P.skpi()}</div><div data-part="sgrid" class="g" style="margin-top:16px">${sgridInner()}</div><div class="g" style="margin-top:16px">${P.shist()}</div>`;
    return `${P.fhead()}${tabs}<div class="g">${P.fkpi()}${P.pace()}${P.cats()}${P.txlist()}<div class="s4" style="display:grid;gap:16px;align-content:start">${P.txform()}${P.m6()}${P.budget()}</div></div>`;
  },
};
P.fhead = () => {
  const k = fm(), sp = spentIn(k), b = S.budget, cm = k === ymk(today()), mn = fd(k + '-01', { month: 'long', year: 'numeric' });
  const when = cm ? L('this month', 'este mes') : L('in ', 'en ') + mn;
  const line = b ? (sp <= b ? L(`<b>${money(b - sp)} left</b> of your ${money(b)} budget ${when}`, `<b>Quedan ${money(b - sp)}</b> de tu presupuesto de ${money(b)} ${when}`)
    : L(`<b class="down">${money(sp - b)} over</b> your ${money(b)} budget ${when}`, `<b class="down">${money(sp - b)} por encima</b> de tu presupuesto de ${money(b)} ${when}`))
    : L(`${money(sp)} spent ${when}`, `${money(sp)} gastados ${when}`);
  return `<div class="ph" data-part="fhead"><div><h1 data-reveal>${L('Finance', 'Finanzas')}</h1><p>${line}</p></div>
    <div class="acts"><div class="seg" style="padding:3px 4px"><button data-a="fNav" data-d="-1" aria-label="${L('Previous month', 'Mes anterior')}">${ic('cl', 16)}</button><button class="on" data-a="fNav" data-d="0" style="min-width:130px;justify-content:center">${cap(mn)}</button><button data-a="fNav" data-d="1" aria-label="${L('Next month', 'Mes siguiente')}">${ic('cr', 16)}</button></div>
    <button class="btn pri" data-a="addTx">${ic('plus', 17, '', 2.2)}${L('Add', 'Añadir')}</button></div></div>`;
};
A.fTab = el => { if ((U.ftab || 'money') === el.dataset.v) return; U.ftab = el.dataset.v; A.segPick(el); setTimeout(() => { render(false); enter($('#view .g')?.parentElement || $('#view')); }, 150); };
A.fNav = el => { const d = +el.dataset.d; U.fm = d ? ymk(addMonths(pd(fm() + '-01'), d)) : ymk(today()); render(false); enter($('#view .g')); };
A.addTx = () => txModal('exp');
P.fkpi = () => {
  const k = fm(), prev = ymk(addMonths(pd(k + '-01'), -1)), sp = spentIn(k), inc = incomeIn(k), net = inc - sp, psp = spentIn(prev);
  const [y, m] = k.split('-').map(Number), days = k === ymk(today()) ? today().getDate() : dim(y, m - 1), avg = sp / days;
  const pDays = dim(...prev.split('-').map((v, i) => i ? v - 1 : +v)), pavg = psp / pDays;
  const np = txIn(k).filter(t => t.type === 'inc').length;
  const kp = [
    ['wallet', L('Spent', 'Gastado'), sp, S.budget ? L(`<b>${Math.round(sp / S.budget * 100)}%</b> of budget`, `<b>${Math.round(sp / S.budget * 100)}%</b> del presupuesto`) : ''],
    ['trend', L('Income', 'Ingresos'), inc, L(`${np} payment${np === 1 ? '' : 's'}`, `${np} pago${np === 1 ? '' : 's'}`)],
    ['coins', L('Net', 'Neto'), net, inc ? `<b class="${net >= 0 ? 'up' : 'down'}">${Math.round(net / inc * 100)}%</b> ${L('of income kept', 'de los ingresos ahorrado')}` : ''],
    ['clock', L('Daily average', 'Media diaria'), avg, pavg ? `<b class="${avg <= pavg ? 'up' : 'down'}">${avg <= pavg ? '↓' : '↑'} ${Math.abs(Math.round((avg - pavg) / pavg * 100))}%</b> ${L('vs last month', 'vs el mes pasado')}` : ''],
  ];
  return `<div class="s12 g" data-part="fkpi" style="gap:16px">${kp.map(([i, l, v, s]) => `<div class="card kpi s3"><div class="lb">${ic(i, 16)}${l}</div><div class="v" data-count="${v}" data-fmt="money">${money(v)}</div><div class="sub">${s}</div></div>`).join('')}</div>`;
};
P.pace = () => `<div class="card s8 chart" data-part="pace"><div class="ch"><h3>${ic('trend', 17)}${L('Spending pace', 'Ritmo de gasto')}</h3><span class="legend"><i style="background:var(--acc)"></i>${L('This month', 'Este mes')} <i style="background:rgba(255,255,255,.35);margin-left:8px"></i>${L('Last month', 'Mes pasado')} <i style="background:none;border-top:2px dashed rgba(255,214,10,.8);border-radius:0;height:0;width:14px;margin-left:8px"></i>${L('Budget', 'Presupuesto')}</span></div><div class="fig" data-fn="pace"><svg></svg></div></div>`;
DRAW.pace = (el, first) => {
  const svg = $('svg', el), W = el.clientWidth, H = el.clientHeight, small = W < 520;
  const k = fm(), [y, m] = k.split('-').map(Number), n = dim(y, m - 1), pk = ymk(addMonths(pd(k + '-01'), -1)), pn = dim(...pk.split('-').map((v, i) => i ? v - 1 : +v));
  const cumOf = (key, len) => { const d = Array(len).fill(0); txIn(key).filter(t => t.type === 'exp').forEach(t => d[+t.date.slice(8) - 1] += t.amt); let s = 0; return d.map(v => s += v); };
  const cur0 = cumOf(k, n), prev = cumOf(pk, pn);
  const isCur = k === ymk(today()), last = isCur ? today().getDate() : (k < ymk(today()) ? n : 0);
  const cur = cur0.slice(0, last);
  const mx = Math.max(S.budget || 0, ...cur, ...prev, 10) * 1.08;
  const Lp = small ? 8 : 58, R = 14, Tp = 10, B = 26;
  const X = i => Lp + i / (n - 1) * (W - Lp - R), Y = v => H - B - v / mx * (H - Tp - B);
  const ticks = [0, .25, .5, .75, 1].map(f => f * mx);
  const line = a => a.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  svg.innerHTML = `<defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--acc)" stop-opacity=".32"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>
    <g class="axis">${ticks.map(v => `<line x1="${Lp}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,.06)"/>${small ? '' : `<text x="${Lp - 10}" y="${Y(v) + 4}" text-anchor="end">${esc(shortMoney(v))}</text>`}`).join('')}
    ${[1, 8, 15, 22, n].map(d => `<text x="${X(d - 1)}" y="${H - 6}" text-anchor="middle">${d}</text>`).join('')}</g>
    ${S.budget ? `<path d="M${X(0)},${Y(0)}L${X(n - 1)},${Y(S.budget)}" stroke="rgba(255,214,10,.75)" stroke-width="1.6" stroke-dasharray="5 6" fill="none"/>` : ''}
    <path d="${line(prev.slice(0, n))}" stroke="rgba(255,255,255,.32)" stroke-width="1.8" fill="none"/>
    ${cur.length > 1 ? `<path d="${line(cur)}L${X(cur.length - 1)},${Y(0)}L${X(0)},${Y(0)}Z" fill="url(#pg)"/><path ${first ? 'data-draw' : ''} d="${line(cur)}" stroke="var(--acc)" stroke-width="2.6" fill="none" stroke-linejoin="round" style="filter:drop-shadow(0 0 6px rgba(var(--acc-rgb),.6))"/>` : ''}
    ${cur.length ? `<circle cx="${X(cur.length - 1)}" cy="${Y(cur[cur.length - 1])}" r="5" fill="var(--acc)" stroke="#05070a" stroke-width="2.5"/>
    <text x="${Math.min(X(cur.length - 1) + 10, W - 80)}" y="${Y(cur[cur.length - 1]) - 10}" fill="var(--ink)" font-size="13" font-weight="600">${esc(money(cur[cur.length - 1]))}</text>` : ''}`;
  if (first) $$('[data-draw]', svg).forEach(p => drawPath(p, 300));
};
P.cats = () => {
  const k = fm(), ex = txIn(k).filter(t => t.type === 'exp'), tot = sum(ex, t => t.amt);
  const by = Object.entries(ex.reduce((a, t) => (a[t.cat] = (a[t.cat] || 0) + t.amt, a), {})).sort((a, b) => b[1] - a[1]);
  return `<div class="card s4" data-part="cats"><div class="ch"><h3>${ic('tag', 17)}${L('By category', 'Por categoría')}</h3><span class="faint" style="font-size:13px">${L(`${by.length} categories`, `${by.length} categorías`)}</span></div>
    ${by.length ? `<div class="catrows" style="margin-top:0;gap:12px">${by.map(([c, v]) => `<div class="catrow" style="cursor:pointer" data-a="txFilter" data-c="${c}"><span class="nm"><i style="background:${CAT[c]?.c}"></i>${esc(catName(c))}</span><span class="am">${money(v)} <span class="faint" style="font-weight:500">${Math.round(v / tot * 100)}%</span></span><div class="bar thin"><i style="width:${v / by[0][1] * 100}%;background:${CAT[c]?.c};box-shadow:0 0 10px ${CAT[c]?.c}55"></i></div></div>`).join('')}</div>` : `<div class="empty">${L('No spending this month.', 'Sin gastos este mes.')}</div>`}</div>`;
};
A.txFilter = el => { U.txc = U.txc === el.dataset.c ? '' : el.dataset.c; refresh('txlist'); $('[data-part="txlist"]')?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); };
P.txlist = () => {
  const k = fm(), list = txIn(k).filter(t => !U.txc || t.cat === U.txc).sort((a, b) => b.date.localeCompare(a.date) || (b.amt - a.amt));
  const total = list.length; const shown = U.txAll ? list : list.slice(0, 14);
  const days = [...new Set(shown.map(t => t.date))], mn = fd(k + '-01', { month: 'long' });
  return `<div class="card s8" data-part="txlist"><div class="ch"><h3>${ic('queue', 17)}${L('Transactions', 'Movimientos')}</h3><span class="r">
    <select class="in sm" style="width:auto" data-ch="txc" aria-label="${L('Filter', 'Filtrar')}"><option value="">${L('All categories', 'Todas las categorías')}</option>${[...EXP, ...INC].map(c => `<option value="${c.k}"${U.txc === c.k ? ' selected' : ''}>${nm(c)}</option>`).join('')}</select></span></div>
    ${list.length ? `<div class="txl">${days.map(d => { const dl = shown.filter(t => t.date === d), ds = sum(dl.filter(t => t.type === 'exp'), t => t.amt); return `<div class="txd"><span>${esc(relDay(d))}</span><span>${ds ? '−' + money(ds, 2) : ''}</span></div>${dl.map(t => { const c = CAT[t.cat] || CAT.other, cn = nm(c); return `<div class="tx" data-flip="${t.id}"><span class="ci" style="background:${c.c}22;color:${c.c};box-shadow:inset 0 0 0 1px ${c.c}44">${esc(cn.slice(0, 2))}</span><div class="nm"><div>${esc(t.note || cn)}</div><small>${esc(cn)}</small></div><span class="am ${t.type}">${t.type === 'inc' ? '+' : '−'}${money(t.amt, 2)}</span><button class="btn sm ic ghost del" data-a="txDel" data-id="${t.id}" aria-label="${L('Delete', 'Borrar')}">${ic('trash', 15)}</button></div>`; }).join('')}`; }).join('')}</div>${total > 14 ? `<div class="row end" style="margin-top:10px"><button class="btn sm ghost" data-a="txAll">${U.txAll ? L('Show fewer', 'Ver menos') : L(`Show all ${total}`, `Ver los ${total}`)}${ic(U.txAll ? 'cu' : 'cd', 14)}</button></div>` : ''}`
      : `<div class="empty">${ic('wallet', 28)}${U.txc ? L(`No transactions in this category for ${mn}.`, `No hay movimientos de esta categoría en ${mn}.`) : L(`No transactions for ${mn}.`, `No hay movimientos en ${mn}.`)}</div>`}</div>`;
};
A.txAll = () => { U.txAll = !U.txAll; flip(document.body, () => refresh('txlist')); };
CH.txc = el => { U.txc = el.value; refresh('txlist'); };
const financeParts = () => ['fhead', 'fkpi', 'pace', 'cats', 'txlist', 'm6', 'money'];
A.txDel = el => { snapshot(); S.tx = S.tx.filter(t => t.id !== el.dataset.id); save(); flip(document.body, () => refresh(...financeParts())); toast(L('Transaction deleted', 'Movimiento borrado'), 'trash', { undo: true }); };
const catOptions = type => (type === 'inc' ? INC : EXP).map(c => `<option value="${c.k}">${nm(c)}</option>`).join('');
function txFields(type, date) {
  return `<div class="seg" id="segTx${uid().slice(0, 4)}" data-swap="cats"><button type="button" class="${type === 'exp' ? 'on' : ''}" data-a="segPick" data-v="exp">${L('Expense', 'Gasto')}</button><button type="button" class="${type === 'inc' ? 'on' : ''}" data-a="segPick" data-v="inc">${L('Income', 'Ingreso')}</button><input type="hidden" name="type" value="${type}"></div>
    <div class="grid2"><label class="f">${L('Amount', 'Importe')}<input class="in" name="amt" inputmode="decimal" placeholder="0.00" autocomplete="off" required></label>
    <label class="f">${L('Category', 'Categoría')}<select class="in" name="cat">${catOptions(type)}</select></label></div>
    <div class="grid2"><label class="f">${L('Date', 'Fecha')}<input class="in" type="date" name="date" value="${date}"></label><label class="f">${L('Note', 'Nota')}<input class="in" name="note" placeholder="${L('Optional', 'Opcional')}" maxlength="80"></label></div>`;
}
addEventListener('seg', e => { const sg = e.target; if (sg.dataset?.swap === 'cats') { const sel = sg.closest('form')?.querySelector('select[name=cat]'); if (sel) sel.innerHTML = catOptions(e.detail); } });
function addTx(v) {
  const amt = parseFloat(String(v.amt).replace(/\s/g, '').replace(',', '.'));
  if (!(amt > 0)) return false;
  S.tx.push({ id: uid(), date: v.date || tkey(), type: v.type || 'exp', cat: v.cat, amt: Math.round(amt * 100) / 100, note: (v.note || '').trim() }); save();
  toast(v.type === 'inc' ? L(`Income of ${money(amt, 2)} added`, `Ingreso de ${money(amt, 2)} añadido`) : L(`Expense of ${money(amt, 2)} added`, `Gasto de ${money(amt, 2)} añadido`), 'wallet');
  return true;
}
P.txform = () => {
  const k = fm(), d = k === ymk(today()) ? tkey() : k + '-01';
  return `<form class="card" data-part="txform" data-f="txAdd"><div class="ch"><h3>${ic('plus', 17)}${L('Add transaction', 'Añadir movimiento')}</h3></div><div style="display:grid;gap:12px">${txFields('exp', d)}<button class="btn pri">${ic('plus', 16, '', 2.2)}${L('Add', 'Añadir')}</button></div></form>`;
};
F.txAdd = (f, v) => { if (!addTx(v)) { f.amt.focus(); f.amt.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 260 }); return; } f.amt.value = ''; f.note.value = ''; flip(document.body, () => refresh(...financeParts())); setTimeout(() => $('[data-part="txform"] [name=amt]')?.focus(), 0); };
function txModal(type = 'exp') { modal(type === 'inc' ? L('Log income', 'Apuntar un ingreso') : L('Log an expense', 'Apuntar un gasto'), txFields(type, tkey()), { submit: L('Add', 'Añadir'), onSubmit: v => { if (!addTx(v)) return false; if (cur === 'finance') flip(document.body, () => refresh(...financeParts())); else refresh('money'); } }); }
P.m6 = () => {
  const ks = Array.from({ length: 6 }, (_, i) => ymk(addMonths(pd(fm() + '-01'), i - 5)));
  const vals = ks.map(k => [incomeIn(k), spentIn(k)]), mx = Math.max(...vals.flat(), 1);
  return `<div class="card" data-part="m6"><div class="ch"><h3>${ic('board', 17)}${L('Last 6 months', 'Últimos 6 meses')}</h3><span class="legend"><i style="background:var(--acc)"></i>${L('In', 'Entra')} <i style="background:rgba(255,255,255,.5);margin-left:6px"></i>${L('Out', 'Sale')}</span></div>
    <div class="months6">${ks.map((k, i) => `<div class="m${k === fm() ? ' cur' : ''}" title="${cap(fd(k + '-01', { month: 'long' }))}: ${L('in', 'entra')} ${money(vals[i][0])}, ${L('out', 'sale')} ${money(vals[i][1])}"><div class="bars"><i class="inc" data-grow style="height:${vals[i][0] / mx * 100}%"></i><i class="exp" data-grow style="height:${vals[i][1] / mx * 100}%"></i></div><span>${fd(k + '-01', { month: 'short' }).replace('.', '')}</span></div>`).join('')}</div></div>`;
};
P.budget = () => `<div class="card" data-part="budget"><div class="ch"><h3>${ic('target', 17)}${L('Monthly budget', 'Presupuesto mensual')}</h3></div>
  <div class="row"><input class="in" type="number" min="0" step="10" id="budIn" value="${S.budget || ''}" data-ch="budget" aria-label="${L('Monthly budget', 'Presupuesto mensual')}"><span class="faint nowrap" style="font-size:13px">${esc(S.profile.currency)} / ${L('month', 'mes')}</span></div>
  <div class="faint" style="font-size:13px;margin-top:8px">${L('Used for the pace line, Today’s spending card and the daily allowance.', 'Se usa en la línea de ritmo, en la tarjeta de gasto de Hoy y en el gasto diario disponible.')}</div></div>`;
CH.budget = el => { S.budget = Math.max(0, +el.value || 0); save(); refresh('fhead', 'fkpi', 'pace', 'money'); toast(L(`Budget set to ${money(S.budget)}`, `Presupuesto: ${money(S.budget)}`), 'target'); };
