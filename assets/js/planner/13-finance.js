/* ================= FINANCE ================= */
/* the period on screen: a calendar month, or pay day to pay day (see perOf in 01-state.js) */
const fper = () => perOf(U.fp && U.fpMode === S.fin.mode + S.fin.day ? U.fp : tkey());
const fm = () => fper().s.slice(0, 7);
const shortMoney = v => { const a = Math.abs(v); return a >= 1000 ? money(0).replace(/0([.,]0+)?/, '') + num(v / 1000, a >= 10000 ? 0 : 1) + 'k' : money(v); };
const catName = k => nm(CAT[k]) || k;
PAGES.finance = {
  t: 'Finance', es: 'Finanzas', ic: 'wallet',
  render() {
    const tab = U.ftab === 'savings' || U.ftab === 'fixed' ? U.ftab : 'money';
    const tabs = `<div class="toolbar" data-in><div class="seg" id="segFtab"><button class="${tab === 'money' ? 'on' : ''}" data-a="fTab" data-v="money">${ic('wallet', 16)}${L('Spending', 'Gastos')}</button><button class="${tab === 'savings' ? 'on' : ''}" data-a="fTab" data-v="savings">${ic('coins', 16)}${L('Savings', 'Ahorros')}${invNag() ? '<span class="invdot rbadge" aria-hidden="true"></span>' : ''}</button><button class="${tab === 'fixed' ? 'on' : ''}" data-a="fTab" data-v="fixed">${ic('repeat', 16)}${L('Fixed', 'Fijos')}</button></div></div>`;
    if (tab === 'fixed') return `${P.rhead()}${tabs}<div class="g">${P.rkpi()}${P.rlist()}<div class="s4 rside">${P.rnext()}${P.rcats()}</div></div>`;
    if (tab === 'savings') return `${P.shead()}${tabs}${P.invdue()}<div class="g">${P.skpi()}</div><div data-part="sgrid" class="g" style="margin-top:16px">${sgridInner()}</div><div class="g" style="margin-top:16px">${P.inv()}${P.shist()}</div>`;
    return `${P.fhead()}${tabs}${P.fhint()}${P.invdue()}<div class="g">${P.fkpi()}${P.pace()}${P.cats()}${P.txlist()}<div class="s4" style="display:grid;gap:16px;align-content:start">${P.txform()}${P.fixsnap()}${P.fcycle()}${P.m6()}${P.budget()}</div></div>`;
  },
};
const isCurP = p => tkey() >= p.s && tkey() < p.e;
P.fhead = () => {
  const p = fper(), sp = spentP(p), b = S.budget, cm = isCurP(p), lab = perLabel(p, true), last = ymd(addDays(pd(p.e), -1));
  const when = cm ? (p.pay ? L(`until ${fd(last, { day: 'numeric', month: 'short' })}`, `hasta el ${fd(last, { day: 'numeric', month: 'short' })}`) : L('this month', 'este mes')) : L('in ', 'en ') + lab;
  const line = b ? (sp <= b ? L(`<b>${money(b - sp)} left</b> of your ${money(b)} budget ${when}`, `<b>Quedan ${money(b - sp)}</b> de tu presupuesto de ${money(b)} ${when}`)
    : L(`<b class="down">${money(sp - b)} over</b> your ${money(b)} budget ${when}`, `<b class="down">${money(sp - b)} por encima</b> de tu presupuesto de ${money(b)} ${when}`))
    : L(`${money(sp)} spent ${when}`, `${money(sp)} gastados ${when}`);
  return `<div class="ph" data-part="fhead"><div><h1 data-reveal>${L('Finance', 'Finanzas')}</h1><p>${line}</p></div>
    <div class="acts"><div class="seg fper-seg" style="padding:3px 4px"><button data-a="fNav" data-d="-1" aria-label="${L('Previous period', 'Periodo anterior')}">${ic('cl', 16)}</button><button class="on" data-a="fNav" data-d="0" style="min-width:150px;justify-content:center" title="${p.pay ? L('Pay day to pay day', 'De cobro a cobro') : ''}">${p.pay ? ic('coins', 14) : ''}${esc(lab)}</button><button data-a="fNav" data-d="1" aria-label="${L('Next period', 'Periodo siguiente')}">${ic('cr', 16)}</button></div>
    <button class="btn" data-a="svMove" title="${L('Move money from what you have available into a savings goal', 'Pasa dinero de lo disponible a una meta de ahorro')}">${ic('coins', 17)}${L('Save', 'Ahorrar')}</button><button class="btn pri" data-a="addTx">${ic('plus', 17, '', 2.2)}${L('Add', 'Añadir')}</button></div></div>`;
};
A.fTab = el => { if ((U.ftab || 'money') === el.dataset.v) return; U.ftab = el.dataset.v; A.segPick(el); setTimeout(() => { render(false); enter($('#view .g')?.parentElement || $('#view')); }, 150); };
A.fNav = el => { const d = +el.dataset.d, p = fper(); U.fp = d > 0 ? perNext(p).s : d < 0 ? perPrev(p).s : null; U.fpMode = S.fin.mode + S.fin.day; render(false); enter($('#view .g')); };
A.addTx = () => txModal('exp');
/* a nudge when your salary lands near the end of the month but periods are still calendar months */
P.fhint = () => {
  if (S.fin.mode === 'pay' || !S.fin.hint) return '';
  const sal = S.tx.filter(t => t.type === 'inc' && t.cat === 'salary' && t.date >= ymd(addMonths(today(), -2))).map(t => +t.date.slice(8));
  const late = sal.filter(d => d >= 20); if (!late.length) return '';
  const day = late.sort((a, b) => a - b)[Math.floor(late.length / 2)];
  return `<div class="card fhint" data-part="fhint">${ic('coins', 18)}<div><b>${L(`You get paid around the ${day}${[, 'st', 'nd', 'rd'][day % 10 * (day < 11 || day > 13)] || 'th'}`, `Cobras hacia el día ${day}`)}</b><span>${L(`Count each period from pay day to pay day (${day} → ${day - 1}) and carry what’s left over into the next, instead of starting from zero on the 1st.`, `Cuenta cada periodo de cobro a cobro (del ${day} al ${day - 1}) y pasa lo que sobre al siguiente, en vez de empezar de cero el día 1.`)}</span></div>
    <button class="btn sm pri" data-a="fPayOn" data-d="${day}">${L('Use pay periods', 'Contar de cobro a cobro')}</button><button class="btn sm ic ghost" data-a="fHintOff" aria-label="${L('Dismiss', 'Descartar')}">${ic('x', 15)}</button></div>`;
};
A.fPayOn = el => { S.fin.mode = 'pay'; S.fin.day = +el.dataset.d || S.fin.day; S.fin.carry = true; U.fp = null; save(); render(false); toast(L(`Periods now run from pay day to pay day (${S.fin.day})`, `Ahora cuentas de cobro a cobro (día ${S.fin.day})`), 'coins'); };
A.fHintOff = () => { S.fin.hint = false; save(); flip(document.body, () => $('[data-part="fhint"]')?.remove()); };
P.fkpi = () => {
  const p = fper(), pp = perPrev(p), sp = spentP(p), inc = incomeP(p), car = carryP(p), sv = savP(p), avail = car + inc - sp - sv, psp = spentP(pp);
  const cm = isCurP(p), days = cm ? daysBetween(pd(p.s), today()) + 1 : tkey() < p.s ? 0 : perDays(p), avg = days ? sp / days : 0, pavg = psp / perDays(pp);
  const left = cm ? Math.max(1, daysBetween(today(), pd(p.e))) : 0, fx = cm ? sum(subsInPer(p).filter(c => !c.t), c => c.s.amt) : 0;   // fixed costs still to be charged
  const np = txP(p).filter(t => t.type === 'inc').length;
  const kp = [
    ['wallet', L('Spent', 'Gastado'), sp, S.budget ? L(`<b>${Math.round(sp / S.budget * 100)}%</b> of budget`, `<b>${Math.round(sp / S.budget * 100)}%</b> del presupuesto`) : ''],
    ['trend', L('Income', 'Ingresos'), inc, L(`${np} payment${np === 1 ? '' : 's'}`, `${np} pago${np === 1 ? '' : 's'}`)],
    S.fin.carry ? ['coins', L('Available', 'Disponible'), avail, car || sv || fx || (cm && avail - fx > 0) ? `<span class="kvs">${car ? '' : `<span class="kvn">${L('income − spending', 'ingresos − gastos')}</span>`}${[
        car ? [L('Carried over', 'Del anterior'), `<b class="${car >= 0 ? 'up' : 'down'}">${car >= 0 ? '+' : '−'}${money(Math.abs(car))}</b>`] : null,
        sv ? [L('Saved', 'A ahorro'), `<b class="sav">${money(sv)}</b>`] : null,
        fx ? [L('Fixed to come', 'Fijos por cobrar'), `<b>${money(fx)}</b>`] : null,
        cm && avail - fx > 0 ? [L('Per day', 'Al día'), `<b>${money((avail - fx) / left)}</b>`] : null,
      ].filter(Boolean).map(([k, v]) => `<span class="kv"><span>${k}</span>${v}</span>`).join('')}</span>` : L('income − spending', 'ingresos − gastos')]
      : ['coins', L('Net', 'Neto'), inc - sp, inc ? `<b class="${inc - sp >= 0 ? 'up' : 'down'}">${Math.round((inc - sp) / inc * 100)}%</b> ${L('of income kept', 'de los ingresos ahorrado')}` : ''],
    ['clock', L('Daily average', 'Media diaria'), avg, pavg ? `<b class="${avg <= pavg ? 'up' : 'down'}">${avg <= pavg ? '↓' : '↑'} ${Math.abs(Math.round((avg - pavg) / pavg * 100))}%</b> ${p.pay ? L('vs last period', 'vs el periodo anterior') : L('vs last month', 'vs el mes pasado')}` : ''],
  ];
  return `<div class="s12 g" data-part="fkpi" style="gap:16px">${kp.map(([i, l, v, s]) => `<div class="card kpi s3"><div class="lb">${ic(i, 16)}${l}</div><div class="v${v < 0 ? ' down' : ''}" data-count="${v}" data-fmt="money">${money(v)}</div><div class="sub">${s}</div></div>`).join('')}</div>`;
};
P.pace = () => { const pay = fper().pay; return `<div class="card s8 chart" data-part="pace"><div class="ch"><h3>${ic('trend', 17)}${L('Spending pace', 'Ritmo de gasto')}</h3><span class="legend"><i style="background:var(--acc)"></i>${pay ? L('This period', 'Este periodo') : L('This month', 'Este mes')} <i style="background:rgba(255,255,255,.35);margin-left:8px"></i>${pay ? L('Previous', 'Anterior') : L('Last month', 'Mes pasado')} <i style="background:none;border-top:2px dashed rgba(255,214,10,.8);border-radius:0;height:0;width:14px;margin-left:8px"></i>${L('Budget', 'Presupuesto')}</span></div><div class="fig" data-fn="pace"><svg></svg></div></div>`; };
DRAW.pace = (el, first) => {
  const svg = $('svg', el), W = el.clientWidth, H = el.clientHeight, small = W < 440;   // phones: labels inside; from a tablet's half page up they get their own column
  const p = fper(), pp = perPrev(p), n = perDays(p), pn = perDays(pp);
  const cumOf = (q, len) => { const d = Array(len).fill(0); txP(q).filter(t => t.type === 'exp').forEach(t => { const i = daysBetween(pd(q.s), pd(t.date)); if (i >= 0 && i < len) d[i] += t.amt; }); let s = 0; return d.map(v => s += v); };
  const cur0 = cumOf(p, n), prev = cumOf(pp, pn);
  const last = isCurP(p) ? daysBetween(pd(p.s), today()) + 1 : (p.e <= tkey() ? n : 0);
  const cur = cur0.slice(0, last);
  const mx = Math.max(S.budget || 0, ...cur, ...prev, 10) * 1.08;
  const Lp = small ? 8 : 58, R = 14, Tp = 10, B = 26;
  const X = i => Lp + i / (n - 1) * (W - Lp - R), Y = v => H - B - v / mx * (H - Tp - B);
  const ticks = [0, .25, .5, .75, 1].map(f => f * mx);
  const line = a => a.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const xt = [...new Set([0, Math.round((n - 1) * .25), Math.round((n - 1) * .5), Math.round((n - 1) * .75), n - 1])];
  svg.innerHTML = `<defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--acc)" stop-opacity=".32"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>
    <g class="axis">${ticks.map(v => `<line x1="${Lp}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,.06)"/>${small ? (v > 0 ? `<text x="${Lp + 2}" y="${Y(v) - 4}" text-anchor="start" font-size="10.5">${esc(shortMoney(v))}</text>` : '') : `<text x="${Lp - 10}" y="${Y(v) + 4}" text-anchor="end">${esc(shortMoney(v))}</text>`}`).join('')}
    ${xt.map(i => { const d = addDays(pd(p.s), i); return `<text x="${X(i)}" y="${H - 6}" text-anchor="middle">${p.pay && (i === 0 || d.getDate() === 1) ? fd(d, { day: 'numeric', month: 'short' }).replace('.', '') : d.getDate()}</text>`; }).join('')}</g>
    ${S.budget ? `<path d="M${X(0)},${Y(0)}L${X(n - 1)},${Y(S.budget)}" stroke="rgba(255,214,10,.75)" stroke-width="1.6" stroke-dasharray="5 6" fill="none"/>` : ''}
    <path d="${line(prev.slice(0, n))}" stroke="rgba(255,255,255,.32)" stroke-width="1.8" fill="none"/>
    ${cur.length > 1 ? `<path d="${line(cur)}L${X(cur.length - 1)},${Y(0)}L${X(0)},${Y(0)}Z" fill="url(#pg)"/><path ${first ? 'data-draw' : ''} d="${line(cur)}" stroke="var(--acc)" stroke-width="2.6" fill="none" stroke-linejoin="round" style="filter:drop-shadow(0 0 6px rgba(var(--acc-rgb),.6))"/>` : ''}
    ${cur.length ? `<circle cx="${X(cur.length - 1)}" cy="${Y(cur[cur.length - 1])}" r="5" fill="var(--acc)" stroke="#05070a" stroke-width="2.5"/>
    <text x="${Math.min(X(cur.length - 1) + 10, W - 80)}" y="${Y(cur[cur.length - 1]) - 10}" fill="var(--ink)" font-size="13" font-weight="600">${esc(money(cur[cur.length - 1]))}</text>` : ''}`;
  if (first) $$('[data-draw]', svg).forEach(p => drawPath(p, 300));
};
P.cats = () => {
  const ex = txP(fper()).filter(t => t.type === 'exp'), tot = sum(ex, t => t.amt);
  const by = Object.entries(ex.reduce((a, t) => (a[t.cat] = (a[t.cat] || 0) + t.amt, a), {})).sort((a, b) => b[1] - a[1]);
  return `<div class="card s4" data-part="cats"><div class="ch"><h3>${ic('tag', 17)}${L('By category', 'Por categoría')}</h3><span class="faint" style="font-size:13px">${L(`${by.length} categories`, `${by.length} categorías`)}</span></div>
    ${by.length ? `<div class="catrows" style="margin-top:0;gap:12px">${by.map(([c, v]) => `<div class="catrow${U.txc === c ? ' on' : ''}" style="cursor:pointer" data-a="txFilter" data-c="${c}" role="button" tabindex="0" aria-pressed="${U.txc === c}"><span class="nm"><i style="background:${CAT[c]?.c}"></i>${esc(catName(c))}</span><span class="am">${money(v)} <span class="faint" style="font-weight:500">${Math.round(v / tot * 100)}%</span></span><div class="bar thin"><i style="width:${v / by[0][1] * 100}%;background:${CAT[c]?.c};box-shadow:0 0 10px ${CAT[c]?.c}55"></i></div></div>`).join('')}</div>` : `<div class="empty">${fper().pay ? L('No spending this period.', 'Sin gastos en este periodo.') : L('No spending this month.', 'Sin gastos este mes.')}</div>`}</div>`;
};
A.txFilter = el => { U.txc = U.txc === el.dataset.c ? '' : el.dataset.c; refresh('cats', 'txlist'); $('[data-part="txlist"]')?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); };
P.txlist = () => {
  const p = fper(), list = txP(p).filter(t => !U.txc || t.cat === U.txc).sort((a, b) => b.date.localeCompare(a.date) || (b.amt - a.amt));
  const total = list.length; const shown = U.txAll ? list : list.slice(0, 14);
  const days = [...new Set(shown.map(t => t.date))], mn = p.pay ? perLabel(p) : fd(p.s, { month: 'long' });
  return `<div class="card s8" data-part="txlist"><div class="ch"><h3>${ic('queue', 17)}${L('Transactions', 'Movimientos')}</h3><span class="r">
    <select class="in sm" style="width:auto" data-ch="txc" aria-label="${L('Filter', 'Filtrar')}"><option value="">${L('All categories', 'Todas las categorías')}</option>${[...EXP, ...INC].map(c => `<option value="${c.k}"${U.txc === c.k ? ' selected' : ''}>${nm(c)}</option>`).join('')}<option value="savings"${U.txc === 'savings' ? ' selected' : ''}>${L('Savings', 'Ahorro')}</option></select></span></div>
    ${list.length ? `<div class="txl">${days.map(d => { const dl = shown.filter(t => t.date === d), ds = sum(dl.filter(t => t.type === 'exp'), t => t.amt); return `<div class="txd"><span>${esc(relDay(d))}</span><span>${ds ? '−' + money(ds, 2) : ''}</span></div>${dl.map(t => { if (t.type === 'sav') return svRow(t); const c = CAT[t.cat] || CAT.other, cn = nm(c); return `<div class="tx" data-flip="${t.id}" data-a="txEdit" data-id="${t.id}" title="${L('Edit', 'Editar')}"><button class="hitb" data-a="txEdit" data-id="${t.id}">${L('Edit', 'Editar')}: ${esc(t.note || cn)}</button><span class="ci" style="background:${c.c}22;color:${c.c};box-shadow:inset 0 0 0 1px ${c.c}44">${esc(cn.slice(0, 2))}</span><div class="nm"><div>${esc(t.note || cn)}</div><small>${esc(cn)}${t.sub && S.subs.some(x => x.id === t.sub) ? `<span class="txfix">${ic('repeat', 11)}${L('Fixed', 'Fijo')}</span>` : ''}${t.imgs?.length ? `<span class="txim" title="${L(`${t.imgs.length} photo${t.imgs.length > 1 ? 's' : ''} attached`, `${t.imgs.length} foto${t.imgs.length > 1 ? 's' : ''} adjunta${t.imgs.length > 1 ? 's' : ''}`)}">${ic('img', 11)}${t.imgs.length > 1 ? t.imgs.length : ''}</span>` : ''}</small></div><span class="am ${t.type}">${t.type === 'inc' ? '+' : '−'}${money(t.amt, 2)}</span><button class="btn sm ic ghost del" data-a="txDel" data-id="${t.id}" aria-label="${L('Delete', 'Borrar')}">${ic('trash', 15)}</button></div>`; }).join('')}`; }).join('')}</div>${total > 14 ? `<div class="row end" style="margin-top:10px"><button class="btn sm ghost" data-a="txAll">${U.txAll ? L('Show fewer', 'Ver menos') : L(`Show all ${total}`, `Ver los ${total}`)}${ic(U.txAll ? 'cu' : 'cd', 14)}</button></div>` : ''}`
      : `<div class="empty">${ic('wallet', 28)}${U.txc ? L(`No transactions in this category for ${mn}.`, `No hay movimientos de esta categoría en ${mn}.`) : L(`No transactions for ${mn}.`, `No hay movimientos en ${mn}.`)}</div>`}</div>`;
};
A.txAll = () => { U.txAll = !U.txAll; flip(document.body, () => refresh('txlist')); };
CH.txc = el => { U.txc = el.value; refresh('cats', 'txlist'); };
const financeParts = () => ['fhead', 'fkpi', 'pace', 'cats', 'txlist', 'm6', 'money', 'fixsnap'];
/* a transfer to or from savings, in the list of transactions */
function svRow(t) {
  const g = t.inv ? invB(t.inv) : S.savings.find(x => x.id === t.goal), c = g?.c || '#64D2FF', inn = t.amt >= 0;
  const lab = t.inv ? (inn ? L('To investments', 'A inversión') : L('From investments', 'Desde inversión')) : inn ? L('To savings', 'A ahorro') : L('From savings', 'Desde ahorro');   // v34: or into an investment block
  return `<div class="tx sav" data-flip="${t.id}" data-a="txEdit" data-id="${t.id}" title="${L('Edit', 'Editar')}"><button class="hitb" data-a="txEdit" data-id="${t.id}">${L('Edit', 'Editar')}: ${lab}</button><span class="ci" style="background:${c}22;color:${c};box-shadow:inset 0 0 0 1px ${c}44">${ic(t.inv ? 'trend' : 'coins', 16)}</span><div class="nm"><div>${lab} · ${esc(g?.n || t.note || '')}</div><small>${L('Not spending', 'No es gasto')}</small></div><span class="am sav" style="color:${c}">${inn ? '→ ' : '← '}${money(Math.abs(t.amt), 2)}</span><button class="btn sm ic ghost del" data-a="txDel" data-id="${t.id}" aria-label="${L('Delete', 'Borrar')}">${ic('trash', 15)}</button></div>`;
}
A.txDel = el => { snapshot(); const t = S.tx.find(x => x.id === el.dataset.id); S.tx = S.tx.filter(x => x !== t); const sb = t?.sub && S.subs.find(x => x.id === t.sub); if (sb && t.sk && !(sb.skip ||= []).includes(t.sk)) sb.skip.push(t.sk); if (t?.type === 'sav') { const g = S.savings.find(x => x.id === t.goal); if (g) g.hist = g.hist.filter(h => h.tx !== t.id); const b = t.inv && invB(t.inv); if (b) b.log = b.log.filter(e => e.tx !== t.id); } save(); flip(document.body, () => refresh(...financeParts(), ...svParts())); toast(t?.type === 'sav' ? L('Transfer undone — the money is available again', 'Traspaso deshecho: el dinero vuelve a estar disponible') : L('Transaction deleted', 'Movimiento borrado'), 'trash', { undo: true }); };
const catOptions = (type, sel) => (type === 'inc' ? INC : EXP).map(c => `<option value="${c.k}"${c.k === sel ? ' selected' : ''}>${nm(c)}</option>`).join('');
const parseAmt = v => parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.'));
function txFields(type, date, t) {
  return `<div class="seg" id="segTx${uid().slice(0, 4)}" data-swap="cats"><button type="button" class="${type === 'exp' ? 'on' : ''}" data-a="segPick" data-v="exp">${L('Expense', 'Gasto')}</button><button type="button" class="${type === 'inc' ? 'on' : ''}" data-a="segPick" data-v="inc">${L('Income', 'Ingreso')}</button><input type="hidden" name="type" value="${type}"></div>
    <div class="grid2"><label class="f">${L('Amount', 'Importe')}<input class="in" name="amt" inputmode="decimal" placeholder="0.00" autocomplete="off" required value="${t ? String(t.amt).replace('.', LOC.startsWith('es') ? ',' : '.') : ''}"></label>
    <label class="f">${L('Category', 'Categoría')}<select class="in" name="cat">${catOptions(type, t?.cat)}</select></label></div>
    <div class="grid2"><label class="f">${L('Date', 'Fecha')}<input class="in" type="date" name="date" value="${date}"></label><label class="f">${L('Note', 'Nota')}<input class="in" name="note" placeholder="${L('Optional', 'Opcional')}" maxlength="80" value="${esc(t?.note || '')}"></label></div>
    ${attBox(t?.imgs || [])}`;
}
addEventListener('seg', e => { const sg = e.target; if (sg.dataset?.swap === 'cats') { const sel = sg.closest('form')?.querySelector('select[name=cat]'); if (sel) sel.innerHTML = catOptions(e.detail); } });
function addTx(v) {
  const amt = parseFloat(String(v.amt).replace(/\s/g, '').replace(',', '.'));
  if (!(amt > 0)) return false;
  const imgs = attParse(v.imgs);                                    // v32: the receipt or the invoice, if you attached it
  S.tx.push({ id: uid(), date: v.date || tkey(), type: v.type || 'exp', cat: v.cat, amt: Math.round(amt * 100) / 100, note: (v.note || '').trim(), ...(imgs.length ? { imgs } : {}) }); save();
  if (imgs.length) imgSoon();
  toast(v.type === 'inc' ? L(`Income of ${money(amt, 2)} added`, `Ingreso de ${money(amt, 2)} añadido`) : L(`Expense of ${money(amt, 2)} added`, `Gasto de ${money(amt, 2)} añadido`), 'wallet');
  return true;
}
P.txform = () => {
  const p = fper(), d = isCurP(p) ? tkey() : p.s;
  return `<form class="card" data-part="txform" data-f="txAdd" novalidate><div class="ch"><h3>${ic('plus', 17)}${L('Add transaction', 'Añadir movimiento')}</h3></div><div style="display:grid;gap:12px">${txFields('exp', d)}<button class="btn pri">${ic('plus', 16, '', 2.2)}${L('Add', 'Añadir')}</button></div></form>`;
};
F.txAdd = (f, v) => { if (!addTx(v)) return fieldErr(f.amt, L('Enter an amount greater than 0', 'Introduce un importe mayor que 0')); f.amt.value = ''; f.note.value = ''; attClear($('[data-att]', f)); flip(document.body, () => refresh(...financeParts())); setTimeout(() => $('[data-part="txform"] [name=amt]')?.focus(), 0); };
function txModal(type = 'exp') { modal(type === 'inc' ? L('Log income', 'Apuntar un ingreso') : L('Log an expense', 'Apuntar un gasto'), txFields(type, tkey()), { submit: L('Add', 'Añadir'), onSubmit: (v, f) => { if (!addTx(v)) return fieldErr(f.amt, L('Enter an amount greater than 0', 'Introduce un importe mayor que 0')); if (cur === 'finance') flip(document.body, () => refresh(...financeParts())); else refresh('money'); } }); }
/* ---------- editing what you logged ----------
   Tap any movement to fix it. A charge logged by a subscription or fixed expense only changes here, and a transfer
   to savings keeps its goal's history in step. */
A.txEdit = el => { const t = S.tx.find(x => x.id === el.dataset.id); if (t) txEditModal(t); };
A.txDelM = el => { closeModal(); A.txDel(el); };
const moneyRefresh = () => flip(document.body, () => refresh(...moneyParts()));
function txEditModal(t) {
  const del = `<button type="button" class="btn ghost danger" data-a="txDelM" data-id="${t.id}">${ic('trash', 15)}${L('Delete', 'Borrar')}</button>`;
  if (t.type === 'sav') return savEditModal(t, del);
  const sb = t.sub && S.subs.find(x => x.id === t.sub);
  modal(L('Edit transaction', 'Editar movimiento'), txFields(t.type, t.date, t) + (sb ? `<div class="mnote">${ic('repeat', 14)}<span>${L(`Logged on its own by <b>${esc(sb.n)}</b>. Changes here only touch this charge; to change every month, edit it in <b>Fixed</b>.`, `Lo apuntó solo <b>${esc(sb.n)}</b>. Lo que cambies aquí solo afecta a este cobro; para cambiar todos los meses, edítalo en <b>Fijos</b>.`)}</span></div>` : ''), {
    submit: L('Save', 'Guardar'), extra: del,
    onSubmit: (v, f) => {
      const amt = parseAmt(v.amt); if (!(amt > 0)) return fieldErr(f.amt, L('Enter an amount greater than 0', 'Introduce un importe mayor que 0'));
      snapshot(); Object.assign(t, { type: v.type || t.type, cat: v.cat, amt: Math.round(amt * 100) / 100, date: v.date || t.date, note: (v.note || '').trim() });
      const imgs = attParse(v.imgs); if (imgs.length) { t.imgs = imgs; imgSoon(); } else delete t.imgs;
      save(); moneyRefresh();
      toast(L('Transaction updated', 'Movimiento actualizado'), 'check', { undo: true });
    },
  });
}
/* a transfer to or from savings: how much, when and which goal */
function savEditModal(t, del) {
  const out = t.amt < 0;
  modal(out ? L('Edit withdrawal from savings', 'Editar retirada de ahorro') : L('Edit transfer to savings', 'Editar traspaso a ahorro'), `
    <div class="grid2"><label class="f">${L('Amount', 'Importe')}<input class="in" name="amt" inputmode="decimal" required autocomplete="off" value="${String(Math.abs(t.amt)).replace('.', LOC.startsWith('es') ? ',' : '.')}"></label>
    <label class="f">${L('Date', 'Fecha')}<input class="in" type="date" name="date" value="${t.date}"></label></div>
    <label class="f">${out ? L('From', 'Desde') : L('Into', 'A la meta')}<select class="in" name="goal">${S.savings.map(g => `<option value="${g.id}"${!t.inv && g.id === t.goal ? ' selected' : ''}>${esc(g.n)}</option>`).join('')}${invOpts(t.inv)}</select></label>`, {
    submit: L('Save', 'Guardar'), extra: del,
    onSubmit: (v, f) => {
      const a = parseAmt(v.amt); if (!(a > 0)) return fieldErr(f.amt, L('Enter an amount greater than 0', 'Introduce un importe mayor que 0'));
      const amt = Math.round(a * 100) / 100 * (out ? -1 : 1), ib = String(v.goal).startsWith('i:') && invB(v.goal.slice(2));
      if (ib && v.date && v.date < ib.at) return fieldErr(f.date, L('Before you added that block', 'Es antes de añadir ese bloque'));
      snapshot();
      const was = !t.inv && S.savings.find(g => g.id === t.goal), wasB = t.inv && invB(t.inv), to = ib ? null : S.savings.find(g => g.id === v.goal) || was || null;
      if (was) was.hist = was.hist.filter(h => h.tx !== t.id);
      if (wasB) wasB.log = wasB.log.filter(e => e.tx !== t.id);
      Object.assign(t, { amt, date: v.date || t.date });
      if (ib) { delete t.goal; Object.assign(t, { inv: ib.id, note: ib.n }); ib.log.push({ d: t.date, a: amt, tx: t.id }); }        // v34: an investment block
      else if (to) { delete t.inv; Object.assign(t, { goal: to.id, note: to.n }); to.hist.push({ d: t.date, a: amt, tx: t.id }); }
      else if (wasB) wasB.log.push({ d: t.date, a: amt, tx: t.id });
      save(); moneyRefresh(); toast(L('Transfer updated', 'Traspaso actualizado'), 'check', { undo: true });
    },
  });
}
P.m6 = () => {
  const ps = [fper()]; for (let i = 0; i < 5; i++) ps.unshift(perPrev(ps[0]));
  const vals = ps.map(p => [incomeP(p), spentP(p)]), mx = Math.max(...vals.flat(), 1), cur = fper().s, pay = ps[5].pay;
  return `<div class="card" data-part="m6"><div class="ch"><h3>${ic('board', 17)}${pay ? L('Last 6 periods', 'Últimos 6 periodos') : L('Last 6 months', 'Últimos 6 meses')}</h3><span class="legend"><i style="background:var(--acc)"></i>${L('In', 'Entra')} <i style="background:rgba(255,255,255,.5);margin-left:6px"></i>${L('Out', 'Sale')}</span></div>
    <div class="months6">${ps.map((p, i) => `<div class="m${p.s === cur ? ' cur' : ''}" title="${esc(perLabel(p, true))}: ${L('in', 'entra')} ${money(vals[i][0])}, ${L('out', 'sale')} ${money(vals[i][1])}"><div class="bars"><i class="inc" data-grow style="height:${vals[i][0] / mx * 100}%"></i><i class="exp" data-grow style="height:${vals[i][1] / mx * 100}%"></i></div><span>${pay ? fd(p.s, { day: 'numeric', month: 'short' }).replace('.', '') : fd(p.s, { month: 'short' }).replace('.', '')}</span></div>`).join('')}</div></div>`;
};
P.budget = () => `<div class="card" data-part="budget"><div class="ch"><h3>${ic('target', 17)}${S.fin.mode === 'pay' ? L('Budget per period', 'Presupuesto por periodo') : L('Monthly budget', 'Presupuesto mensual')}</h3></div>
  <div class="row"><input class="in" style="flex:1;min-width:0" type="number" min="0" step="10" id="budIn" value="${S.budget || ''}" data-ch="budget" aria-label="${L('Budget', 'Presupuesto')}"><span class="faint nowrap" style="font-size:13px;flex:none">${esc(S.profile.currency)} / ${S.fin.mode === 'pay' ? L('period', 'periodo') : L('month', 'mes')}</span></div>
  <div class="faint" style="font-size:13px;margin-top:8px">${L('Used for the pace line, Today’s spending card and the daily allowance.', 'Se usa en la línea de ritmo, en la tarjeta de gasto de Hoy y en el gasto diario disponible.')}</div></div>`;
CH.budget = el => { S.budget = Math.max(0, +el.value || 0); save(); refresh('fhead', 'fkpi', 'pace', 'money'); toast(L(`Budget set to ${money(S.budget)}`, `Presupuesto: ${money(S.budget)}`), 'target'); };
/* how periods are counted */
P.fcycle = () => {
  const f = S.fin, p = perOf(), pay = f.mode === 'pay';
  return `<div class="card" data-part="fcycle"><div class="ch"><h3>${ic('repeat', 17)}${L('Your money month', 'Tu mes de dinero')}</h3></div>
    <div class="seg" id="segFin" style="width:100%"><button type="button" class="${pay ? '' : 'on'}" data-a="fMode" data-v="month" style="flex:1;justify-content:center">${L('Calendar month', 'Mes natural')}</button><button type="button" class="${pay ? 'on' : ''}" data-a="fMode" data-v="pay" style="flex:1;justify-content:center">${L('Pay day to pay day', 'De cobro a cobro')}</button></div>
    ${pay ? `<div class="row" style="margin-top:12px;gap:10px"><span style="font-size:14px">${L('I get paid on day', 'Cobro el día')}</span><input class="in sm" data-pick="dom" value="${f.day}" data-ch="fDay" style="width:70px" aria-label="${L('Pay day', 'Día de cobro')}"></div>
      <div class="faint" style="font-size:12.5px;margin-top:8px">${L(`Now: ${perLabel(p, true)}. If you log your salary (category “Salary”) up to 6 days before or after, the period starts the day it arrived.`, `Ahora: ${perLabel(p, true)}. Si apuntas la nómina (categoría «Nómina») hasta 6 días antes o después, el periodo empieza el día que llegó.`)}</div>` : ''}
    <label class="row tgl" style="margin-top:12px;gap:10px;cursor:pointer"><input type="checkbox" data-ch="fCarry"${f.carry ? ' checked' : ''}><span style="font-size:14px">${L('Carry what’s left into the next period', 'Pasar lo que sobra al siguiente periodo')}</span></label>
    <div class="faint" style="font-size:12.5px;margin-top:6px">${L('“Available” adds up everything in and out since your first logged income, so a new period starts with what you really have.', '«Disponible» suma todo lo que ha entrado y salido desde el primer ingreso que apuntaste, así cada periodo empieza con lo que de verdad tienes.')}</div></div>`;
};
A.fMode = el => { if (S.fin.mode === el.dataset.v) return; S.fin.mode = el.dataset.v; U.fp = null; save(); A.segPick(el); setTimeout(() => render(false), 160); toast(el.dataset.v === 'pay' ? L(`Periods run from pay day to pay day (${S.fin.day})`, `Ahora cuentas de cobro a cobro (día ${S.fin.day})`) : L('Back to calendar months', 'Vuelta al mes natural'), 'coins'); };
CH.fDay = el => { S.fin.day = clamp(parseInt(el.value) || 1, 1, 31); U.fp = null; save(); render(false); };
CH.fCarry = el => { S.fin.carry = el.checked; save(); refresh('fkpi', 'money'); };
