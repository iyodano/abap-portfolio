/* ================= INVESTMENTS (v34) =================
   A section of Savings: a few blocks (savings account, ETFs, shares, property…), one number each, no live prices.
   S.inv = { b: [blocks], done: 'YYYY-MM' (the last month you closed) }
   block = { id, n, k (kind, see INVK), c (colour), at (the day you added it), log: [...] }, its log in date order:
     { d, a }   money put in (+) or taken out (−). i:1 marks what you had already put in when you added the block;
                tx: the matching transfer in S.tx, when it came out of (or went back to) what you have available
     { d, v }   what the block was worth that day: you type it at the month close, or when you update it
     { d, r }   savings account only: its rate (TAE, % a year) from that day on
   A block's value on a day = the last value you typed + what you put in or took out since; an account also earns
   its TAE day by day. Gain = value − what you put in, so putting money in never shows up as a gain.
   On the last day of the month, and the first week of the next, Savings and Spending offer the month close. */
const INVK = {
  acc: { ic: 'bank', c: '#64D2FF', n: () => L('Savings account', 'Cuenta remunerada') },
  etf: { ic: 'trend', c: '#30D158', n: () => L('ETFs & funds', 'ETFs y fondos') },
  stk: { ic: 'candles', c: '#7D7AFF', n: () => L('Shares', 'Acciones') },
  re: { ic: 'home', c: '#FF9F0A', n: () => L('Property', 'Inmueble') },
  oth: { ic: 'spark', c: '#BF5AF2', n: () => L('Other', 'Otro') },
};
const INVO = ['acc', 'etf', 'stk', 're', 'oth'];
const invB = id => S.inv.b.find(b => b.id === id);
const r2 = v => Math.round(v * 100) / 100;
const mEnd = ym => ymd(new Date(+ym.slice(0, 4), +ym.slice(5, 7), 0));
const mPrev = ym => ymk(addMonths(pd(ym + '-01'), -1));
const mName = (ym, y) => fd(ym + '-01', { month: 'long', ...(y ? { year: 'numeric' } : {}) });
const sgn = (v, dec = 0) => (v < 0 ? '−' : '+') + money(Math.abs(v), dec);
const pctS = p => (p < 0 ? '−' : '+') + num(Math.abs(p * 100), 1) + ' %';
const ud = v => v < 0 ? 'down' : 'up';
const invLog = b => [...b.log].sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : 0);   // stable: same day keeps the order you did things in
/* what a block is worth on day k (only: count just some entries, e.g. what you had when you added it) */
function invVal(b, k = tkey(), only) {
  let v = 0, r = 0, t = '';
  for (const e of invLog(b)) {
    if (e.d > k) break; if (only && !only(e)) continue;
    if (r && t) v *= (1 + r / 100) ** (daysBetween(pd(t), pd(e.d)) / 365);
    t = e.d;
    if ('v' in e) v = e.v; else if ('a' in e) v += e.a; else if ('r' in e) r = e.r;
  }
  if (r && t && !only) v *= (1 + r / 100) ** (daysBetween(pd(t), pd(k)) / 365);
  return v;
}
const invIn = (b, k = tkey()) => sum(b.log.filter(e => 'a' in e && e.d <= k), e => e.a);
const invTae = b => { let r = 0; for (const e of invLog(b)) if ('r' in e) r = e.r; return r; };
const invSeen = b => { let d = ''; for (const e of invLog(b)) if ('v' in e) d = e.d; return d; };
/* a month's gain or loss for one block: worth at its end − worth at the start − what you put in during it */
function invMonth(b, ym) {
  const T = tkey(), e = mEnd(ym) < T ? mEnd(ym) : T, p = mEnd(mPrev(ym));
  if (b.at > e) return null;
  const fresh = b.at > p, V0 = fresh ? invVal(b, b.at, x => x.i) : invVal(b, p);
  const flows = sum(b.log.filter(x => 'a' in x && x.d <= e && (fresh ? !x.i : x.d > p)), x => x.a);
  return { g: invVal(b, e) - V0 - flows, base: V0 + Math.max(0, flows) };
}
function invMonthAll(ym) {
  const ms = S.inv.b.map(b => invMonth(b, ym)).filter(Boolean); if (!ms.length) return null;
  const g = sum(ms, m => m.g), base = sum(ms, m => m.base); return { g, p: base > 0 ? g / base : 0 };
}
const invTot = () => { const v = sum(S.inv.b, b => invVal(b)), a = sum(S.inv.b, b => invIn(b)); return { v, a, g: v - a, p: a > 0 ? (v - a) / a : 0 }; };
/* the month waiting to be closed: on its last day, or during the first week of the next one */
function invDue() {
  if (!S.inv?.b.length) return null;
  const T = today(), ym = T.getDate() === dim(T.getFullYear(), T.getMonth()) ? ymk(T) : T.getDate() <= 7 ? ymk(addMonths(T, -1)) : null;
  if (!ym || (S.inv.done || '') >= ym || !S.inv.b.some(b => b.at < mEnd(ym))) return null;
  return ym;
}
const SNOOZE = 'dp.invSnooze';
const invNag = () => { const ym = invDue(); try { if (ym && localStorage.getItem(SNOOZE) === tkey()) return null; } catch { } return ym; };
const invParts = () => ['inv', 'invdue', 'shead'];
function invRefresh() { flip(document.body, () => refresh(...invParts())); invBadge(); }
/* a dot on Finance (and on its Savings tab) while the month close is waiting */
function invBadge() {
  const on = !!(S?.inv && invNag());
  for (const b of $$('#rail [data-go="finance"], #segFtab [data-v="savings"]')) {
    let s = b.querySelector('.invdot');
    if (!on) { s?.remove(); continue; }
    if (!s) { s = document.createElement('span'); s.className = 'invdot rbadge'; s.setAttribute('aria-hidden', 'true'); b.append(s); }
  }
}

/* ---------- the section in Savings ---------- */
P.invdue = () => {
  const ym = invNag(); if (!ym) return '<div data-part="invdue" hidden></div>';
  return `<div class="card fhint invdue" data-part="invdue">${ic('trend', 18)}<div><b>${L(`Close ${mName(ym)}`, `Cierre de ${mName(ym)}`)}</b><span>${L('Type what your investments are worth and you’ll see the month’s gain or loss. It takes a minute.', 'Apunta cuánto valen tus inversiones y verás la ganancia o pérdida del mes. Es un minuto.')}</span></div>
    <button class="btn sm pri" data-a="invClose">${L('Close the month', 'Hacer el cierre')}</button><button class="btn sm ic ghost" data-a="invSnooze" aria-label="${L('Not now', 'Ahora no')}" title="${L('Not now — remind me tomorrow', 'Ahora no: recuérdamelo mañana')}">${ic('x', 15)}</button></div>`;
};
A.invSnooze = () => { try { localStorage.setItem(SNOOZE, tkey()); } catch { } invRefresh(); toast(L('I’ll remind you tomorrow', 'Te lo recuerdo mañana'), 'bell'); };
P.inv = () => {
  const bs = S.inv.b, due = invDue();
  const head = `<div class="ch"><h3>${ic('trend', 17)}${L('Investments', 'Inversiones')}</h3><div class="r">
    ${bs.length ? `<button class="btn sm${due ? ' pri' : ''}" data-a="invClose">${ic(due ? 'check' : 'edit', 15)}${due ? L(`Close ${mName(due)}`, `Cierre de ${mName(due)}`) : L('Update values', 'Actualizar valores')}</button>` : ''}
    <button class="btn sm${bs.length ? ' ic' : ''}" data-a="invNew" aria-label="${L('Add a block', 'Añadir bloque')}" title="${L('Add a block', 'Añadir bloque')}">${ic('plus', 15, '', 2.2)}${bs.length ? '' : L('Add', 'Añadir')}</button></div></div>`;
  if (!bs.length) return `<div class="card s12 inv" data-part="inv">${head}<div class="empty">${ic('trend', 30)}${L('Keep your investments here in blocks: savings account, ETFs, shares… One number each, and once a month you type what they’re worth.', 'Apunta aquí tus inversiones por bloques: cuenta remunerada, ETFs, acciones… Un número por bloque, y una vez al mes apuntas cuánto valen.')}<br><button class="btn pri" style="margin-top:12px" data-a="invNew">${ic('plus', 16)}${L('Add a block', 'Añadir bloque')}</button></div></div>`;
  const t = invTot(), T = today(), lm = S.inv.done >= ymk(T) ? ymk(T) : ymk(addMonths(T, -1)), m = invMonthAll(lm);
  const k = [
    [L('Worth today', 'Valor hoy'), `<b class="tnum" data-count="${t.v}" data-fmt="money">${money(t.v)}</b>`, L(`in ${bs.length} block${bs.length === 1 ? '' : 's'}`, `en ${bs.length} bloque${bs.length === 1 ? '' : 's'}`)],
    [L('Gain', 'Ganancia'), `<b class="tnum ${ud(t.g)}">${sgn(t.g)}</b>`, `<span class="${ud(t.g)}">${pctS(t.p)}</span> ${L('on what you put in', 'sobre lo aportado')}`],
    [cap(mName(lm)), m ? `<b class="tnum ${ud(m.g)}">${sgn(m.g)}</b>` : '<b class="tnum faint">—</b>', m ? `<span class="${ud(m.g)}">${pctS(m.p)}</span> ${L('that month', 'ese mes')}` : L('No data yet', 'Aún sin datos')],
    [L('Put in', 'Aportado'), `<b class="tnum">${money(t.a)}</b>`, L('your money, without gains', 'tu dinero, sin ganancias')]];
  return `<div class="card s12 inv" data-part="inv">${head}
    <div class="invtop">${k.map(([l, v, s]) => `<div class="invk"><span>${l}</span>${v}<small>${s}</small></div>`).join('')}</div>
    <div class="invg">${bs.map(invCard).join('')}</div>${invChart()}</div>`;
};
function invCard(b) {
  const v = invVal(b), a = invIn(b), g = v - a, K = INVK[b.k] || INVK.oth, seen = invSeen(b), r = b.k === 'acc' ? invTae(b) : 0;
  const sub = b.k === 'acc' ? `TAE ${num(r, 2)} %` : seen ? L(`Updated ${fd(seen, { day: 'numeric', month: 'short' })}`, `Actualizado el ${fd(seen, { day: 'numeric', month: 'short' })}`) : '';
  return `<div class="invb" data-flip="${b.id}" data-a="invUpd" data-id="${b.id}" style="--c:${b.c}" title="${L('Update its value', 'Actualizar su valor')}">
    <button class="hitb" data-a="invUpd" data-id="${b.id}">${L('Update', 'Actualizar')}: ${esc(b.n)}</button>
    <div class="t"><span class="ci">${ic(K.ic, 16)}</span><span class="nm">${esc(b.n)}</span><button class="btn sm ic ghost" data-a="invMenu" data-id="${b.id}" aria-label="${L('Options for', 'Opciones de')} ${esc(b.n)}">${ic('more', 18)}</button></div>
    <div class="v tnum">${money(v)}</div>
    <div class="gn ${ud(g)}">${sgn(g)} <span>${a > 0 ? pctS(g / a) : ''}</span></div>
    <div class="s">${L('Put in', 'Aportado')} ${money(a)}${sub ? `<span class="sx"> · ${sub}</span>` : ''}</div></div>`;
}
/* worth vs. what you put in, month by month (the last 12) */
function invChart() {
  const T = today(), first = S.inv.b.reduce((m, b) => b.at < m ? b.at : m, tkey()).slice(0, 7), ms = [];
  for (let d = addMonths(T, -11); ymk(d) <= ymk(T); d = addMonths(d, 1)) if (ymk(d) >= first) ms.push(ymk(d));
  if (ms.length < 2) return `<div class="invch0">${ic('trend', 15)}${L('The chart shows up once you have two months.', 'El gráfico aparece cuando tengas dos meses.')}</div>`;
  const now = tkey(), pts = ms.map(ym => { const e = mEnd(ym) < now ? mEnd(ym) : now, bs = S.inv.b.filter(b => b.at <= e); return { ym, v: sum(bs, b => invVal(b, e)), a: sum(bs, b => invIn(b, e)) }; });
  const lo = Math.min(...pts.flatMap(p => [p.v, p.a])), hi = Math.max(...pts.flatMap(p => [p.v, p.a]), 1), pad = (hi - lo) * .12 || hi * .05;
  const y0 = Math.max(0, lo - pad), y1 = hi + pad, n = pts.length, X = i => (i / (n - 1) * 600).toFixed(1), Y = v => (150 - (v - y0) / (y1 - y0) * 140).toFixed(1);
  const lv = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i)},${Y(p.v)}`).join(''), la = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i)},${Y(p.a)}`).join('');
  const tip = (p, i) => { const m = invMonthAll(p.ym); return `${cap(mName(p.ym, true))}: ${money(p.v)} · ${L('put in', 'aportado')} ${money(p.a)}${m && i ? ` · ${L('month', 'mes')} ${sgn(m.g)}` : ''}`; };
  return `<div class="invch"><div class="invchh"><b>${L('How it’s growing', 'Evolución')}</b><span class="legend"><i style="background:var(--acc)"></i>${L('Worth', 'Valor')}<i class="dash"></i>${L('Put in', 'Aportado')}</span></div>
    <div class="invsv"><svg viewBox="0 0 600 154" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="invgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--acc)" stop-opacity=".28"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>
      <path d="${lv}L600,154L0,154Z" fill="url(#invgr)"/><path d="${la}" fill="none" stroke="rgba(255,255,255,.42)" stroke-width="1.6" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/><path d="${lv}" fill="none" stroke="var(--acc)" stroke-width="2.2" vector-effect="non-scaling-stroke"/></svg>
      <div class="invhit">${pts.map((p, i) => `<i style="left:${(i - .5) / (n - 1) * 100}%;width:${100 / (n - 1)}%" title="${esc(tip(p, i))}"></i>`).join('')}</div></div>
    <div class="invx">${pts.map((p, i) => `<span style="left:${i / (n - 1) * 100}%">${cap(fd(p.ym + '-01', { month: 'short' }).replace('.', ''))}</span>`).join('')}</div></div>`;
}

/* ---------- adding and editing a block ---------- */
A.invNew = () => invModal();
function invModal(b) {
  const used = new Set(S.inv.b.map(x => x.k)), k0 = b?.k || ['acc', 'etf', 'stk'].find(k => !used.has(k)) || 'etf', acc = k0 === 'acc', cur = esc(S.profile.currency);
  const a0 = b ? b.log.find(e => e.i && 'a' in e)?.a ?? 0 : 0;
  modal(b ? L('Edit block', 'Editar bloque') : L('New investment block', 'Nuevo bloque de inversión'), `
    ${b ? '' : `<div class="fld"><span>${L('What is it', 'Qué es')}</span><div class="rqp invkd">${INVO.map(k => `<button type="button" class="chip${k === k0 ? ' acc' : ''}" data-a="invKind" data-k="${k}">${ic(INVK[k].ic, 14)}${INVK[k].n()}</button>`).join('')}</div><input type="hidden" name="k" value="${k0}"></div>`}
    <label class="f">${L('Name', 'Nombre')}<input class="in" name="n" value="${esc(b?.n || INVK[k0].n())}" maxlength="40" required></label>
    ${b ? (acc ? `<label class="f">${L('TAE (% a year)', 'TAE (% anual)')}<input class="in" name="r" inputmode="decimal" value="${num(invTae(b), 2)}"></label>`
        : `<label class="f">${L('What you had put in when you added it', 'Lo que habías puesto al añadirlo')} (${cur})<input class="in" name="a0" inputmode="decimal" value="${num(a0, 2)}"></label>`)
      : `<div class="grid2"><label class="f"><span id="invVL">${acc ? L('Balance today', 'Saldo hoy') : L('Worth today', 'Valor hoy')} (${cur})</span><input class="in" name="v" inputmode="decimal" placeholder="10.000" required autocomplete="off"></label>
      <label class="f${acc ? '' : ' hide'}" id="invRL">${L('TAE (% a year)', 'TAE (% anual)')}<input class="in" name="r" inputmode="decimal" placeholder="2,5" autocomplete="off"></label>
      <label class="f${acc ? ' hide' : ''}" id="invAL">${L('What you’ve put in', 'Lo que has puesto')} (${cur})<input class="in" name="a" inputmode="decimal" placeholder="${L('Optional', 'Opcional')}" autocomplete="off"></label></div>`}
    <div class="mnote" id="invHint">${ic('info', 14)}<span>${invHint(b ? (acc ? 'eacc' : 'e') : k0)}</span></div>`, {
    submit: b ? L('Save', 'Guardar') : L('Add block', 'Añadir bloque'),
    onSubmit: (v, f) => {
      const n = (v.n || '').trim(); if (!n) return fieldErr(f.n, L('Give it a name', 'Ponle un nombre'));
      const T = tkey();
      if (b) {
        if (acc) { const r = invNum(v.r); if (!r || r.n < 0 || r.n > 50) return fieldErr(f.r, L('Enter a TAE between 0 and 50', 'Introduce una TAE entre 0 y 50'));
          snapshot(); if (Math.abs(r.n - invTae(b)) > 1e-9) b.log.push({ d: T, r: r.n }); }
        else { const a = invNum(v.a0); if (!a || a.n < 0) return fieldErr(f.a0, L('Enter an amount', 'Introduce un importe'));
          snapshot(); const e = b.log.find(x => x.i && 'a' in x); if (e) e.a = r2(a.n); else b.log.unshift({ d: b.at, a: r2(a.n), i: 1 }); }
        b.n = n; save(); invRefresh(); toast(L(`${n} updated`, `${n} actualizado`), 'check', { undo: true }); return;
      }
      const k = INVK[v.k] ? v.k : 'etf', val = invNum(v.v);
      if (!val || val.pct || val.n < 0) return fieldErr(f.v, L('Enter what it’s worth today', 'Introduce cuánto vale hoy'));
      const log = [];
      if (k === 'acc') { const r = invNum(v.r); if (!r || r.n < 0 || r.n > 50) return fieldErr(f.r, L('Enter its TAE, e.g. 2,5', 'Introduce su TAE, p. ej. 2,5')); log.push({ d: T, a: r2(val.n), i: 1 }, { d: T, r: r.n, i: 1 }); }
      else { const a = invNum(v.a); if (a && (a.pct || a.n < 0)) return fieldErr(f.a, L('Enter an amount, or leave it empty', 'Introduce un importe o déjalo vacío')); log.push({ d: T, a: r2(a ? a.n : val.n), i: 1 }); }
      log.push({ d: T, v: r2(val.n), i: 1 });
      snapshot(); S.inv.b.push({ id: uid(), n, k, c: INVK[k].c, at: T, log }); save(); invRefresh();
      toast(L(`${n} added`, `${n} añadido`), 'trend');
    },
  });
}
function invHint(k) {
  return k === 'acc' ? L('The interest is worked out on its own, day by day, from the TAE (before tax). You don’t need to update it each month.', 'Los intereses se calculan solos, día a día, con la TAE (antes de impuestos). No hace falta actualizarla cada mes.')
    : k === 'eacc' ? L('A new TAE counts from today; the interest until now keeps the old one.', 'La TAE nueva cuenta desde hoy; los intereses hasta hoy siguen con la anterior.')
    : k === 'e' ? L('What you had paid in total, without the gains. The gain is what it’s worth minus this and what you’ve put in since.', 'Lo que te había costado en total, sin las ganancias. La ganancia es lo que vale menos esto y lo que hayas metido después.')
    : L('What you’ve put in is what it cost you, without the gains. If you don’t know, leave it empty: the gain will count from today.', 'Lo que has puesto es lo que te ha costado, sin las ganancias. Si no lo sabes, déjalo vacío: la ganancia contará desde hoy.');
}
A.invKind = el => {
  const f = el.closest('form'), k = el.dataset.k, nm = f.n, acc = k === 'acc';
  $$('.invkd .chip', f).forEach(c => c.classList.toggle('acc', c === el)); f.k.value = k; pop(el);
  if (!nm.value.trim() || INVO.some(x => INVK[x].n() === nm.value.trim())) nm.value = INVK[k].n();
  $('#invRL', f).classList.toggle('hide', !acc); $('#invAL', f).classList.toggle('hide', acc);
  $('#invVL', f).textContent = `${acc ? L('Balance today', 'Saldo hoy') : L('Worth today', 'Valor hoy')} (${S.profile.currency})`;
  $('#invHint span', f).textContent = invHint(k);
};
/* "12.450", "12450,50", "1,234.5" or "+2,3 %": a number in either way of writing it, or a percentage */
function invNum(s) {
  s = String(s ?? '').replace(/[\s\u00a0€$£]/g, ''); if (!s) return null;
  const pct = s.endsWith('%'); if (pct) s = s.slice(0, -1);
  const neg = /^[-−]/.test(s); s = s.replace(/^[+\-−]/, ''); if (!/^[\d.,]+$/.test(s)) return null;
  const lc = Math.max(s.lastIndexOf(','), s.lastIndexOf('.')); let n;
  if (lc < 0) n = +s;
  else {
    const sep = s[lc], both = s.includes(',') && s.includes('.'), many = s.split(sep).length > 2, tail = s.length - lc - 1;
    n = both ? +(s.slice(0, lc).replace(/[.,]/g, '') + '.' + s.slice(lc + 1)) : many || (tail === 3 && !pct) ? +s.replace(/[.,]/g, '') : +s.replace(sep, '.');
  }
  return isFinite(n) ? { n: neg ? -n : n, pct } : null;
}

/* ---------- the month close (and updating values any day) ---------- */
A.invClose = () => invCloseModal(invDue());
A.invUpd = el => { const b = invB(el.dataset.id); if (b) invCloseModal(null, b); };
function invCloseModal(ym, only) {
  const T = tkey(), d = ym && mEnd(ym) < T ? mEnd(ym) : T, bs = (only ? [only] : S.inv.b).filter(b => b.at <= d);
  if (!bs.length) return;
  const sh = k => fd(k, { day: 'numeric', month: 'short' });
  const rows = bs.map(b => {
    const K = INVK[b.k] || INVK.oth, cur = invVal(b, d), acc = b.k === 'acc', seen = invSeen(b);
    const since = seen ? sum(b.log.filter(e => 'a' in e && e.d > seen && e.d <= d), e => e.a) : 0;
    const sub = acc ? L(`Worked out with its TAE (${num(invTae(b), 2)} %). If your bank says otherwise, correct it.`, `Calculado con su TAE (${num(invTae(b), 2)} %). Si tu banco dice otra cosa, corrígelo.`)
      : b.k === 're' ? L('Only if it has changed', 'Solo si ha cambiado')
      : seen ? L(`Last: ${money(invVal(b, seen))} on ${sh(seen)}`, `Último: ${money(invVal(b, seen))} el ${sh(seen)}`) + (Math.abs(since) >= .5 ? ` · ${sgn(since)} ${since > 0 ? L('put in since', 'aportados desde entonces') : L('taken out since', 'sacados desde entonces')}` : '') : '';
    return `<div class="invr" style="--c:${b.c}"><span class="ci">${ic(K.ic, 16)}</span><div class="nm"><b>${esc(b.n)}</b><small>${sub}</small></div>
      <div class="invin"><input class="in" name="v_${b.id}" inputmode="decimal" autocomplete="off" data-inp="invRow" data-base="${cur}" placeholder="${esc(money(cur))}"${acc ? ` value="${num(r2(cur), 2)}" data-pre="1"` : ''} aria-label="${L('What it’s worth', 'Cuánto vale')}: ${esc(b.n)}">
      <button type="button" class="btn sm invpm" data-a="invPm" aria-pressed="false" title="${L('Type how much it moved, in %', 'Escribir cuánto se ha movido, en %')}">%</button></div>
      <small class="invd" aria-live="polite"></small></div>`;
  }).join('');
  const m = modal(ym ? L(`Close ${mName(ym)}`, `Cierre de ${mName(ym)}`) : only ? L(`Update ${only.n}`, `Actualizar ${only.n}`) : L('Update values', 'Actualizar valores'), `
    <div class="mnote">${ic('info', 14)}<span>${L('Type what each one is worth today (you’ll see it in your bank or broker app). If you’d rather give how much it moved, tap <b>%</b>.', 'Apunta cuánto vale cada uno hoy (lo ves en la app de tu banco o broker). Si prefieres poner cuánto se ha movido, toca <b>%</b>.')}${bs.length > 1 ? ' ' + L('What you leave empty stays as it is.', 'Lo que dejes vacío se queda igual.') : ''}${d < T ? ' ' + L(`It’s saved on ${fd(d, { day: 'numeric', month: 'long' })}.`, `Se guarda a ${fd(d, { day: 'numeric', month: 'long' })}.`) : ''}</span></div>
    <div class="invrs">${rows}</div>${bs.length > 1 ? `<div class="invsum"><span>${L('Total', 'Total')}</span><b id="invSum" class="tnum">${money(sum(bs, b => invVal(b, d)))}</b></div>` : ''}`, {
    submit: ym ? L('Save the close', 'Guardar cierre') : L('Save', 'Guardar'), wide: bs.length > 1,
    onSubmit: (v, f) => {
      const set = [];
      for (const b of bs) {
        const i = f[`v_${b.id}`], nv = invRowVal(i), base = +i.dataset.base;
        if (!i.value.trim()) continue;
        if (nv == null) return fieldErr(i, i.dataset.pct ? L('Write a %, like 2,3 or −1,5', 'Escribe un %, como 2,3 o −1,5') : L('Write an amount, like 12.450', 'Escribe un importe, como 12.450'));
        if (nv < 0) return fieldErr(i, L('It can’t be worth less than 0', 'No puede valer menos de 0'));
        if (i.dataset.pre && Math.abs(nv - base) < .006) continue;       // the account, left as worked out
        set.push([b, r2(nv)]);
      }
      if (!set.length && !ym) return closeModal();
      snapshot();
      for (const [b, nv] of set) b.log.push({ d, v: nv });
      if (ym && (S.inv.done || '') < ym) S.inv.done = ym;
      save(); invRefresh();
      if (ym) { const mm = invMonthAll(ym); toast(mm ? L(`${cap(mName(ym))} closed · ${sgn(mm.g)} (${pctS(mm.p)})`, `${cap(mName(ym))} cerrado · ${sgn(mm.g)} (${pctS(mm.p)})`) : L(`${cap(mName(ym))} closed`, `${cap(mName(ym))} cerrado`), 'trend', { undo: true }); }
      else toast(set.length === 1 ? L(`${set[0][0].n} updated`, `${set[0][0].n} actualizado`) : L('Values updated', 'Valores actualizados'), 'check', { undo: true });
    },
  });
  setTimeout(() => $('[data-inp="invRow"]:not([data-pre])', m)?.focus({ preventScroll: true }), 90);   // the first one to type, not the account
}
/* the value a row stands for: what you typed, or the estimate moved by the % you typed (in % mode, or ending in %) */
function invRowVal(i) {
  const p = invNum(i.value), base = +i.dataset.base; if (!p) return null;
  return p.pct || i.dataset.pct ? base * (1 + p.n / 100) : p.n;
}
A.invPm = el => {
  const i = el.parentElement.querySelector('input'), on = !i.dataset.pct, base = +i.dataset.base;
  if (on) { i.dataset.pct = '1'; i.inputMode = 'text'; i.placeholder = L('% moved, e.g. 2,3 or −1,5', '% movido, p. ej. 2,3 o −1,5'); el.title = L('Back to typing what it’s worth', 'Volver a escribir cuánto vale'); }
  else { delete i.dataset.pct; i.inputMode = 'decimal'; i.placeholder = money(base); el.title = L('Type how much it moved, in %', 'Escribir cuánto se ha movido, en %'); }
  el.setAttribute('aria-pressed', on); i.value = ''; delete i.dataset.pre;
  IN.invRow(i); i.focus(); pop(el);
};
IN.invRow = el => {
  const nv = invRowVal(el), base = +el.dataset.base, o = el.closest('.invr')?.querySelector('.invd'), pc = !!el.dataset.pct || /%\s*$/.test(el.value);
  if (o) o.innerHTML = nv == null || !el.value.trim() || (el.dataset.pre && Math.abs(nv - base) < .006) ? '' : `<span class="${ud(nv - base)}">${sgn(nv - base)}${base > 0 ? ` · ${pctS((nv - base) / base)}` : ''}</span>${pc ? ` → ${money(nv)}` : ''}`;
  const s = $('#invSum'); if (s) s.textContent = money(sum($$('#modal [data-inp="invRow"]'), i => { const q = invRowVal(i); return q == null || !i.value.trim() ? +i.dataset.base : q; }));
};

/* ---------- putting money in and taking it out ----------
   It counts as money you put in (never as a gain). If it comes out of what you have available, it's also a transfer in
   Spending, like saving into a goal: { type: 'sav', amt, inv: block id } — lowers Available, but isn't spending. */
function invMove(id, amt, d = tkey(), avail = true) {
  const b = invB(id); if (!b || !amt) return null;
  const e = { d, a: r2(amt) };
  if (avail) { const tid = uid(); S.tx.push({ id: tid, date: d, type: 'sav', cat: 'savings', amt: e.a, note: b.n, inv: b.id }); e.tx = tid; }
  b.log.push(e); save(); return b;
}
/* the blocks, as a group in the "Into" lists of Save money and of editing a transfer */
const invOpts = sel => S.inv.b.length ? `<optgroup label="${L('Investments', 'Inversiones')}">${S.inv.b.map(b => `<option value="i:${b.id}"${b.id === sel ? ' selected' : ''}>${esc(b.n)} · ${money(invVal(b))}</option>`).join('')}</optgroup>` : '';
function invMoveModal(b, out) {
  modal(out ? L(`Take money out of ${b.n}`, `Sacar dinero de ${b.n}`) : L(`Put money into ${b.n}`, `Meter dinero en ${b.n}`), `
    <div class="grid2"><label class="f">${L('How much', 'Cuánto')} (${esc(S.profile.currency)})<input class="in" name="amt" inputmode="decimal" required autocomplete="off" placeholder="100"></label>
    <label class="f">${L('Date', 'Fecha')}<input class="in" type="date" name="date" value="${tkey()}"></label></div>
    <label class="row tgl" style="gap:10px;cursor:pointer"><input type="checkbox" name="av" checked><span style="font-size:14px">${out ? L('It goes back to what I have available', 'Vuelve a lo que tengo disponible') : L('It comes out of what I have available', 'Sale de lo que tengo disponible')}</span></label>
    <div class="mnote">${ic('info', 14)}<span>${out ? L('It lowers what you’ve put in, so it doesn’t count as a loss.', 'Baja lo aportado, así que no cuenta como pérdida.') : L('It counts as money you put in, not as a gain.', 'Cuenta como dinero aportado, no como ganancia.')}</span></div>`, {
    submit: out ? L('Take it out', 'Sacar') : L('Put it in', 'Meter'),
    onSubmit: (v, f) => {
      const a = invNum(v.amt); if (!a || a.pct || !(a.n > 0)) return fieldErr(f.amt, L('Enter an amount greater than 0', 'Introduce un importe mayor que 0'));
      const d = v.date || tkey();
      if (out && a.n > invVal(b, d) + .005) return fieldErr(f.amt, L(`It’s only worth ${money(invVal(b, d), 2)}`, `Solo vale ${money(invVal(b, d), 2)}`));
      if (d < b.at) return fieldErr(f.date, L('Before you added the block', 'Es antes de añadir el bloque'));
      snapshot(); invMove(b.id, out ? -a.n : a.n, d, !!v.av);
      flip(document.body, () => refresh(...moneyParts())); invBadge();
      toast(out ? L(`${money(a.n, 2)} out of ${b.n}`, `${money(a.n, 2)} sacados de ${b.n}`) : L(`${money(a.n, 2)} into ${b.n}`, `${money(a.n, 2)} metidos en ${b.n}`), 'coins', { undo: true });
    },
  });
}
A.invMenu = el => {
  const b = invB(el.dataset.id); if (!b) return;
  menu(el, [{ ic: 'edit', t: L('Update its value', 'Actualizar su valor'), fn: () => invCloseModal(null, b) },
    { ic: 'plus', t: L('Put money in', 'Meter dinero'), fn: () => invMoveModal(b) },
    { ic: 'minus', t: L('Take money out', 'Sacar dinero'), fn: () => invMoveModal(b, true) },
    { ic: 'settings', t: L('Edit block', 'Editar bloque'), fn: () => invModal(b) }, '-',
    { ic: 'trash', t: L('Delete block', 'Borrar bloque'), fn: () => {
      snapshot(); const back = sum(S.tx.filter(t => t.type === 'sav' && t.inv === b.id), t => t.amt);
      S.tx = S.tx.filter(t => !(t.type === 'sav' && t.inv === b.id)); S.inv.b = S.inv.b.filter(x => x !== b); save();
      flip(document.body, () => refresh(...moneyParts())); invBadge();
      toast(back ? L(`${b.n} deleted · ${money(back)} back to available`, `${b.n} borrado · ${money(back)} vuelven a disponible`) : L(`${b.n} deleted`, `${b.n} borrado`), 'trash', { undo: true });
    } }]);
};

/* ---------- the demo: an account and two blocks with ten months behind them ---------- */
function invSample(T = today()) {
  const R = rng(34), K = tkey(), start = addMonths(T, -10), at = ymd(start), b = [];
  const acc = { id: uid(), n: L('Savings account', 'Cuenta remunerada'), k: 'acc', c: INVK.acc.c, at, log: [{ d: at, a: 6000, i: 1 }, { d: at, r: 2.5, i: 1 }, { d: at, v: 6000, i: 1 }] };
  const etf = { id: uid(), n: L('ETFs & funds', 'ETFs y fondos'), k: 'etf', c: INVK.etf.c, at, log: [{ d: at, a: 9000, i: 1 }, { d: at, v: 9650, i: 1 }] };
  const stk = { id: uid(), n: L('Shares', 'Acciones'), k: 'stk', c: INVK.stk.c, at, log: [{ d: at, a: 3500, i: 1 }, { d: at, v: 4180, i: 1 }] };
  let ve = 9650, vs = 4180;
  for (let i = 9; i >= 0; i--) {
    const m = addMonths(T, -i), d2 = ymd(new Date(m.getFullYear(), m.getMonth(), 2)), end = mEnd(ymk(m));
    if (d2 <= K) { etf.log.push({ d: d2, a: 300 }); ve += 300; acc.log.push({ d: d2, a: 200 }); }
    if (i === 4) acc.log.push({ d: d2, r: 2.25 });
    if (end < K) { ve *= 1 + (.008 + (R() - .5) * .07); vs *= 1 + (.012 + (R() - .5) * .16); etf.log.push({ d: end, v: r2(ve) }); stk.log.push({ d: end, v: r2(vs) }); }
  }
  b.push(acc, etf, stk);
  S.inv = { b, done: ymk(addMonths(T, -1)) };
}
