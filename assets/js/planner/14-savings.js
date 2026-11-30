/* ================= SAVINGS ================= */
const SWATCH = ['#30D158', '#64D2FF', '#0A84FF', '#7D7AFF', '#BF5AF2', '#FF375F', '#FF9F0A', '#FFD60A'];
const monthsTo = ym => { if (!ym) return null; const [y, m] = ym.split('-').map(Number), T = today(); return (y - T.getFullYear()) * 12 + (m - 1 - T.getMonth()) + 1; };
const avgMonthly = g => { const from = ymd(addMonths(today(), -3)); return sum(g.hist.filter(h => h.d >= from && h.a > 0), h => h.a) / 3; };
PAGES.savings = {
  t: 'Savings', es: 'Ahorros', ic: 'coins',
  render() { return `${P.shead()}<div class="g">${P.skpi()}</div><div data-part="sgrid" class="g" style="margin-top:16px">${sgridInner()}</div><div class="g" style="margin-top:16px">${P.shist()}</div>`; },
};
P.shead = () => {
  const tot = sum(S.savings, saved), mk = ymk(today()), added = sum(S.savings.flatMap(g => g.hist).filter(h => h.d.startsWith(mk)), h => h.a), n = S.savings.length;
  return `<div class="ph" data-part="shead"><div><h1 data-reveal>${L('Savings', 'Ahorros')}</h1><p>${L(`<b>${money(tot)}</b> saved across ${n} goal${n === 1 ? '' : 's'} · ${money(added)} added this month`, `<b>${money(tot)}</b> ahorrados en ${n} meta${n === 1 ? '' : 's'} · ${money(added)} añadidos este mes`)}</p></div>
    <div class="acts"><button class="btn pri" data-a="svNew">${ic('plus', 17, '', 2.2)}${L('New goal', 'Nueva meta')}</button></div></div>`;
};
P.skpi = () => {
  const tot = sum(S.savings, saved), tgt = sum(S.savings, g => g.target), mk = ymk(today());
  const added = sum(S.savings.flatMap(g => g.hist).filter(h => h.d.startsWith(mk)), h => h.a), avg = sum(S.savings, avgMonthly), done = S.savings.filter(g => saved(g) >= g.target).length;
  const mo = Math.ceil(Math.max(0, tgt - tot) / avg);
  const k = [
    ['coins', L('Total saved', 'Total ahorrado'), tot, 'money', tgt ? L(`<b>${Math.round(tot / tgt * 100)}%</b> of all targets`, `<b>${Math.round(tot / tgt * 100)}%</b> de todos los objetivos`) : ''],
    ['target', L('Still to go', 'Lo que falta'), Math.max(0, tgt - tot), 'money', avg ? L(`about ${mo} months at this pace`, `unos ${mo} meses a este ritmo`) : ''],
    ['trend', L('Added this month', 'Añadido este mes'), added, 'money', L(`avg ${money(avg)} / month`, `media ${money(avg)} / mes`)],
    ['trophy', L('Goals reached', 'Metas cumplidas'), done, 'int', L(`of ${S.savings.length}`, `de ${S.savings.length}`)]];
  return `<div class="s12 g" data-part="skpi" style="gap:16px">${k.map(([i, l, v, f, s]) => `<div class="card kpi s3"><div class="lb">${ic(i, 16)}${l}</div><div class="v" data-count="${v}" data-fmt="${f}">${FMT[f](v)}</div><div class="sub">${s}</div></div>`).join('')}</div>`;
};
function sgridInner() {
  if (!S.savings.length) return `<div class="card s12"><div class="empty">${ic('coins', 30)}${L('No savings goals yet — an emergency fund is a great first one.', 'Aún no hay metas de ahorro: un fondo de emergencia es un gran primer paso.')}<br><button class="btn pri" style="margin-top:12px" data-a="svNew">${ic('plus', 16)}${L('Create a goal', 'Crear una meta')}</button></div></div>`;
  return S.savings.map(svCard).join('');
}
P.sgrid = () => `<div data-part="sgrid" class="g" style="margin-top:16px">${sgridInner()}</div>`;
function svCard(g) {
  const s = saved(g), p = g.target ? Math.min(1, s / g.target) : 0, C = 2 * Math.PI * 42, ml = monthsTo(g.deadline), avg = avgMonthly(g), left = Math.max(0, g.target - s);
  const by = g.deadline ? fd(g.deadline + '-01', { month: 'short', year: 'numeric' }) : '';
  const need = s >= g.target ? `<span class="up">${L('Goal reached — well done', 'Meta cumplida: ¡bien hecho!')}</span>`
    : ml != null ? (ml > 0 ? L(`≈ <b style="color:var(--ink)">${money(left / ml)}</b> a month to reach it by ${by}`, `≈ <b style="color:var(--ink)">${money(left / ml)}</b> al mes para lograrlo en ${by}`) : `<span class="down">${L(`Deadline passed · ${money(left)} to go`, `Plazo vencido · faltan ${money(left)}`)}</span>`)
      : avg ? L(`${money(avg)} a month lately · about ${Math.ceil(left / avg)} months to go`, `${money(avg)} al mes últimamente · faltan unos ${Math.ceil(left / avg)} meses`) : L(`${money(left)} to go`, `Faltan ${money(left)}`);
  let acc = 0; const pts = [...g.hist].sort((a, b) => a.d.localeCompare(b.d)).map(h => acc += h.a);
  const mx = Math.max(g.target, ...pts, 1), n = pts.length;
  const sp = n > 1 ? pts.map((v, i) => `${i ? 'L' : 'M'}${(i / (n - 1) * 300).toFixed(1)},${(42 - v / mx * 38).toFixed(1)}`).join('') : '';
  return `<div class="card s6 sv" data-flip="${g.id}">
    <div class="top"><div class="sring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="9"/><circle cx="50" cy="50" r="42" fill="none" stroke="${g.c}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p)}" data-ring="${C * (1 - p)}" style="filter:drop-shadow(0 0 6px ${g.c}88)"/></svg><div class="ctr">${Math.round(p * 100)}%</div></div>
      <div style="flex:1"><h4>${esc(g.n)}</h4><div class="amt"><b>${money(s)}</b> ${L('of', 'de')} ${money(g.target)}</div><div class="need">${need}</div></div>
      <button class="btn sm ic ghost" data-a="svMenu" data-id="${g.id}" aria-label="${L('Goal options', 'Opciones de la meta')}" style="align-self:flex-start">${ic('more', 18)}</button></div>
    ${sp ? `<svg class="spark" viewBox="0 0 300 44" preserveAspectRatio="none"><path d="${sp}L300,44L0,44Z" fill="${g.c}" opacity=".10"/><path d="${sp}" fill="none" stroke="${g.c}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>` : ''}
    <form class="qa" data-f="svAdd" data-id="${g.id}">${[25, 50, 100].map(v => `<button type="button" class="btn sm" data-a="svQuick" data-id="${g.id}" data-v="${v}">+${money(v)}</button>`).join('')}
      <input class="in" name="amt" id="svIn-${g.id}" inputmode="decimal" placeholder="${L('Amount', 'Importe')}" aria-label="${L('Amount', 'Importe')}"><button class="btn sm ok" name="dir" value="1">${ic('plus', 14, '', 2.2)}${L('Add', 'Añadir')}</button><button type="button" class="btn sm ghost" data-a="svWithdraw" data-id="${g.id}">${L('Withdraw', 'Retirar')}</button></form>
  </div>`;
}
const svParts = () => ['shead', 'skpi', 'sgrid', 'shist', 'savesnap'];
function contribute(id, amt) {
  const g = S.savings.find(x => x.id === id); if (!g || !amt) return;
  const was = saved(g) >= g.target;
  g.hist.push({ d: tkey(), a: Math.round(amt * 100) / 100 }); save();
  flip(document.body, () => refresh(...svParts()));
  const c = $(`[data-flip="${id}"] .sring`); pop(c);
  const m = money(Math.abs(amt), 2);
  if (!was && saved(g) >= g.target) toast(L(`${g.n}: goal reached!`, `${g.n}: ¡meta cumplida!`), 'trophy');
  else toast(amt > 0 ? L(`Added ${m} to ${g.n}`, `${m} añadidos a ${g.n}`) : L(`Withdrew ${m} from ${g.n}`, `${m} retirados de ${g.n}`), 'coins');
}
A.svQuick = el => contribute(el.dataset.id, +el.dataset.v);
F.svAdd = (f, d) => { const v = parseFloat(String(d.amt).replace(',', '.')); if (!(v > 0)) { f.amt.focus(); return; } contribute(f.dataset.id, v); };
A.svWithdraw = el => { const inp = $(`#svIn-${el.dataset.id}`), v = parseFloat(String(inp.value).replace(',', '.')); if (!(v > 0)) { inp.focus(); inp.placeholder = L('Amount first', 'Pon un importe'); return; } contribute(el.dataset.id, -v); };
A.svNew = () => savingsModal();
A.svMenu = el => { const g = S.savings.find(x => x.id === el.dataset.id); menu(el, [{ ic: 'edit', t: L('Edit goal', 'Editar meta'), fn: () => savingsModal(g) }, '-', { ic: 'trash', t: L('Delete goal', 'Borrar meta'), fn: () => { snapshot(); S.savings = S.savings.filter(x => x !== g); save(); flip(document.body, () => refresh(...svParts())); toast(L(`${g.n} deleted`, `${g.n} borrada`), 'trash', { undo: true }); } }]); };
function savingsModal(g) {
  const c0 = g?.c || SWATCH[S.savings.length % SWATCH.length], dl = L('Deadline (optional)', 'Fecha límite (opcional)');
  modal(g ? L('Edit savings goal', 'Editar meta de ahorro') : L('New savings goal', 'Nueva meta de ahorro'), `
    <label class="f">${L('Name', 'Nombre')}<input class="in" name="n" value="${esc(g?.n || '')}" placeholder="${L('e.g. Emergency fund, Trip to Japan', 'p. ej. Fondo de emergencia, Viaje a Japón')}" required maxlength="60"></label>
    <div class="grid2"><label class="f">${L('Target', 'Objetivo')} (${esc(S.profile.currency)})<input class="in" name="target" inputmode="decimal" value="${g?.target || ''}" placeholder="5000" required></label>
    ${g ? `<label class="f">${dl}<input class="in" type="month" name="deadline" value="${g.deadline || ''}"></label>` : `<label class="f">${L('Already saved', 'Ya ahorrado')}<input class="in" name="start" inputmode="decimal" placeholder="0"></label>`}</div>
    ${g ? '' : `<label class="f">${dl}<input class="in" type="month" name="deadline"></label>`}
    <div class="fld"><span>${L('Colour', 'Color')}</span><div class="sw">${SWATCH.map(c => `<button type="button" class="${c === c0 ? 'on' : ''}" style="background:${c}" data-a="swPick" data-c="${c}" aria-label="${L('Colour', 'Color')} ${c}"></button>`).join('')}<input type="hidden" name="c" value="${c0}"></div></div>`,
    {
      submit: g ? L('Save', 'Guardar') : L('Create goal', 'Crear meta'), onSubmit: v => {
        const t = parseFloat(String(v.target).replace(',', '.')); if (!v.n.trim() || !(t > 0)) return false;
        if (g) Object.assign(g, { n: v.n.trim(), target: t, deadline: v.deadline || '', c: v.c });
        else { const st = parseFloat(String(v.start || '0').replace(',', '.')) || 0; S.savings.push({ id: uid(), n: v.n.trim(), target: t, deadline: v.deadline || '', c: v.c, hist: st ? [{ d: tkey(), a: st }] : [] }); }
        save(); if (cur === 'savings') flip(document.body, () => refresh(...svParts())); else refresh('savesnap');
        toast(g ? L('Goal updated', 'Meta actualizada') : L(`${v.n.trim()} created`, `${v.n.trim()} creada`), 'coins');
      }
    });
}
A.swPick = el => { const w = el.closest('.sw'); $$('button', w).forEach(b => b.classList.toggle('on', b === el)); $('input', w).value = el.dataset.c; pop(el); };
P.shist = () => {
  const all = S.savings.flatMap(g => g.hist.map(h => ({ ...h, g }))).sort((a, b) => b.d.localeCompare(a.d)).slice(0, 8);
  return `<div class="card s12" data-part="shist"><div class="ch"><h3>${ic('clock', 17)}${L('Recent contributions', 'Aportaciones recientes')}</h3></div>
    ${all.length ? `<div class="txl">${all.map(h => `<div class="tx"><span class="ci" style="background:${h.g.c}22;color:${h.g.c};box-shadow:inset 0 0 0 1px ${h.g.c}44">${ic(h.a >= 0 ? 'plus' : 'minus', 16, '', 2.2)}</span><div class="nm"><div>${esc(h.g.n)}</div><small>${esc(relDay(h.d))}</small></div><span class="am ${h.a >= 0 ? 'inc' : ''}">${h.a >= 0 ? '+' : '−'}${money(Math.abs(h.a), 2)}</span></div>`).join('')}</div>` : `<div class="empty">${L('Contributions will show up here.', 'Aquí aparecerán tus aportaciones.')}</div>`}</div>`;
};
