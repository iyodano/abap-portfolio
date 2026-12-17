/* ================= WORK — the order-ticket board ================= */
const SORTS = { priority: ['Priority', 'Prioridad'], due: ['Due date', 'Vencimiento'], newest: ['Newest', 'Más recientes'], manual: ['Manual', 'Manual'] };
const CMP = {
  priority: (a, b) => a.priority - b.priority || a.order - b.order,
  due: (a, b) => (a.due || '9999').localeCompare(b.due || '9999') || a.priority - b.priority || a.order - b.order,
  newest: (a, b) => b.createdAt - a.createdAt,
  manual: (a, b) => a.order - b.order,
};
const TYPES_PL = { ticket: ['Tickets', 'Tickets'], req: ['Requirements', 'Requisitos'], bug: ['Bugs', 'Bugs'], task: ['Tasks', 'Tareas'] };
const tkById = id => S.tickets.find(t => t.id === id);
function visTickets() {
  const q = (U.wq || '').trim().toLowerCase(), lb = S.work.lab || 'all';
  return S.tickets.filter(t => (lb === 'all' || (lb === 'none' ? !labById(t.lab) : t.lab === lb)) && (!q || `${tcode(t)} ${t.title} ${t.desc} ${(t.tags || []).join(' ')} ${labById(t.lab)?.n || ''}`.toLowerCase().includes(q)));
}
function tkSorted(st, list = visTickets()) {
  const l = list.filter(t => t.status === st);
  return st === 'done' ? l.sort((a, b) => b.doneAt - a.doneAt) : l.sort(CMP[S.work.sort] || CMP.priority);
}
const weekStartTs = () => weekStartOf(today()).getTime();

PAGES.work = {
  t: 'Work', es: 'Trabajo', ic: 'work',
  render() {
    return `${P.whead()}
    <div class="toolbar" data-in>
      <div class="seg" id="segWView"><button class="${S.work.view === 'queue' ? 'on' : ''}" data-a="wView" data-v="queue">${ic('queue', 16)}${L('Queue', 'Cola')}</button><button class="${S.work.view === 'board' ? 'on' : ''}" data-a="wView" data-v="board">${ic('board', 16)}${L('Board', 'Tablero')}</button></div>
      ${labFilter()}
      <span class="sp"></span>
      <div class="sbox"><input class="in" id="wSearch" placeholder="${L('Search code, title, tag…', 'Buscar código, título, etiqueta…')}" data-inp="wSearch" value="${esc(U.wq || '')}" aria-label="${L('Search tickets', 'Buscar tickets')}"><button type="button" class="sclr${U.wq ? '' : ' hide'}" id="wSearchClr" data-a="wSearchClr" aria-label="${L('Clear search', 'Limpiar búsqueda')}">${ic('x', 15)}</button></div>
      <select class="in" style="width:auto;height:38px" data-ch="wSort" aria-label="${L('Sort', 'Ordenar')}">${Object.entries(SORTS).map(([k, n]) => `<option value="${k}"${S.work.sort === k ? ' selected' : ''}>${L('Sort', 'Orden')}: ${L(...n)}</option>`).join('')}</select>
    </div>
    ${P.wbody()}`;
  },
};
P.whead = () => {
  const doing = S.tickets.filter(t => t.status === 'doing').length, todo = S.tickets.filter(t => t.status === 'todo').length, tr = dur(trackedOn(tkey()));
  const dw = S.tickets.filter(t => t.status === 'done' && t.doneAt >= weekStartTs()).length, ts = S.tickets.filter(t => t.status === 'test').length;
  return `<div class="ph" data-part="whead"><div><h1 data-reveal>${L('Work', 'Trabajo')}</h1>
    <p>${L(`<b>${doing} in progress</b> · ${ts ? `${ts} in test · ` : ''}${todo} up next · ${dw} done this week · ${tr} tracked today`, `<b>${doing} en curso</b> · ${ts ? `${ts} en test · ` : ''}${todo} en cola · ${dw} hecho${dw === 1 ? '' : 's'} esta semana · ${tr} registrados hoy`)}</p></div>
    <div class="acts"><button class="btn pri" data-a="newTk">${ic('plus', 17, '', 2.2)}${L('New ticket', 'Nuevo ticket')}</button></div></div>`;
};
P.wkpi = () => {
  const T = S.tickets, wk = weekStartTs();
  const doing = T.filter(t => t.status === 'doing'), todo = T.filter(t => t.status === 'todo'), blocked = T.filter(t => t.status === 'blocked');
  const doneWk = T.filter(t => t.status === 'done' && t.doneAt >= wk), crit = todo.filter(t => t.priority === 1).length;
  const overdue = T.filter(t => t.status !== 'done' && t.due && t.due < tkey()).length;
  const od = L(`${overdue} overdue`, `${overdue} vencido${overdue === 1 ? '' : 's'}`);
  const k = [
    ['play', nm(STATUS.doing), doing.length, doing.length ? L(`longest ${dur(Math.max(...doing.map(spentMs)))}`, `el más largo, ${dur(Math.max(...doing.map(spentMs)))}`) : L('nothing running', 'nada en marcha')],
    ['inbox', nm(STATUS.todo), todo.length, crit ? `<b class="down">${L(`${crit} critical`, `${crit} crítico${crit === 1 ? '' : 's'}`)}</b>${overdue ? ` · ${od}` : ''}` : overdue ? `<b class="down">${od}</b>` : L('all calm', 'todo en calma')],
    ['ban', nm(STATUS.blocked), blocked.length, blocked.length ? L('waiting on others', 'esperando a otros') : L('no blockers', 'sin bloqueos')],
    ['check', L('Done this week', 'Hechos esta semana'), doneWk.length, L(`${dur(sum(doneWk, t => t.spent || 0))} of work`, `${dur(sum(doneWk, t => t.spent || 0))} de trabajo`)],
  ];
  return `<div class="g" data-part="wkpi" style="margin-bottom:18px">${k.map(([i, l, v, s]) => `<div class="card kpi s3"><div class="lb">${ic(i, 16)}${l}</div><div class="v" data-count="${v}">${v}</div><div class="sub">${s}</div></div>`).join('')}</div>`;
};
P.wbody = () => {
  const vis = visTickets(), drop = L('Drop here', 'Suelta aquí');
  const filtered = !!((U.wq || '').trim() || (S.work.lab && S.work.lab !== 'all'));
  if (!vis.length && S.tickets.length && filtered) {
    return `<div class="card" data-part="wbody"><div class="empty">${ic('search', 30)}${L('No tickets match your search or colour filter.', 'Ningún ticket coincide con tu búsqueda o filtro de color.')}<br><button type="button" class="btn sm empty-act" data-a="wClearFilters">${ic('x', 14)}${L('Clear filters', 'Limpiar filtros')}</button></div></div>`;
  }
  const cols = ['todo', 'doing', 'test', 'blocked', 'done'];
  if (S.work.view === 'board') {
    const nav = `<div class="bnav hfade" role="tablist" aria-label="${L('Jump to column', 'Ir a columna')}">${cols.map((st, i) => `<button type="button" class="${i === 0 ? 'on' : ''}" data-a="bJump" data-st="${st}">${nm(STATUS[st])}<small>${tkSorted(st, vis).length}</small></button>`).join('')}</div>`;
    return `<div data-part="wbody">${nav}<div class="board hfade" id="wBoard">${cols.map(st => {
      let l = tkSorted(st, vis); const n = l.length; if (st === 'done' && !S.work.showAllDone) l = l.slice(0, 8);
      return `<div class="col glass" data-col="${st}"><div class="colh"><span class="ic ic-${st}">${ic(STATUS[st].ic, 13, '', 2.2)}</span>${nm(STATUS[st])}<span class="n">${n}</span></div>
      <div class="tklist" data-list="${st}" data-group="work">${l.map(t => tkCard(t, true)).join('') || `<div class="drop-hint">${drop}</div>`}</div>
      ${st === 'done' && n > 8 ? `<button class="btn sm ghost" style="width:100%;margin-top:8px" data-a="wAllDone">${S.work.showAllDone ? L('Show fewer', 'Ver menos') : L(`Show all ${n}`, `Ver los ${n}`)}</button>` : ''}</div>`;
    }).join('')}</div></div>`;
  }
  const sec = (st, hint) => {
    const all = tkSorted(st, vis); let l = all; if (st === 'done' && !S.work.showAllDone) l = all.slice(0, 6);
    return `<section class="sec"><div class="sec-h"><span class="ic ic-${st}">${ic(STATUS[st].ic, 13, '', 2.2)}</span>${nm(STATUS[st])}<span class="n">${all.length}</span><span class="sp"></span><span class="faint" style="font-size:12.5px;font-weight:500">${hint}</span></div>
      <div class="tklist" data-list="${st}" data-group="work">${l.map(t => tkCard(t)).join('') || `<div class="drop-hint">${st === 'doing' ? L('Drag a ticket here — or press Start — to begin', 'Arrastra un ticket aquí, o pulsa Empezar, para comenzar') : st === 'test' ? L('Drag here what’s waiting to be tested', 'Arrastra aquí lo que está pendiente de probar') : st === 'blocked' ? L('Drag here what’s waiting on someone else', 'Arrastra aquí lo que depende de otros') : drop}</div>`}</div>
      ${st === 'done' && all.length > 6 ? `<div class="row end" style="margin-top:10px"><button class="btn sm ghost" data-a="wAllDone">${S.work.showAllDone ? L('Show fewer', 'Ver menos') : L(`Show all ${all.length} done`, `Ver los ${all.length} hechos`)}${ic(S.work.showAllDone ? 'cu' : 'cd', 14)}</button></div>` : ''}</section>`;
  };
  return `<div data-part="wbody">
    ${sec('doing', L('Live timers · drag to reorder', 'Cronómetros en vivo · arrastra para ordenar'))}
    ${sec('test', L('Ready to be tested', 'Listo para probar'))}
    ${sec('blocked', L('Waiting on someone', 'Esperando a alguien'))}
    ${sec('todo', S.work.sort === 'priority' ? L('Sorted by priority · drag across to re-prioritise', 'Por prioridad · arrastra entre otros para cambiarla') : S.work.sort === 'manual' ? L('Your order · drag to reorder', 'Tu orden · arrastra para reordenar') : L(`Sorted by ${L(...SORTS[S.work.sort]).toLowerCase()}`, `Ordenado por ${L(...SORTS[S.work.sort]).toLowerCase()}`))}
    ${sec('done', L('Kept for the record', 'Se guardan como registro'))}
  </div>`;
};
function dueChip(t) {
  if (!t.due) return '';
  const n = daysBetween(today(), pd(t.due)), late = t.status !== 'done' && n < 0, soon = t.status !== 'done' && n <= 1;
  return `<span class="chip ${late ? 'red' : soon ? 'orange' : ''}">${ic('cal', 12)}${late ? L('Overdue · ', 'Vencido · ') : L('Due ', 'Vence: ')}${esc(relDay(t.due))}</span>`;
}
function planChip(t) {
  if (!t.plan?.d || !t.plan.s || t.status === 'done' || t.plan.d < tkey()) return '';
  return `<span class="chip tkpc" style="--c:${labById(t.lab)?.c || TKP_COL}" title="${L('Planned in your agenda', 'Planificado en tu agenda')}">${ic('cal', 12)}${esc(relDay(t.plan.d))} ${t.plan.s}</span>`;
}
function tkCard(t, compact) {
  const p = PRI[t.priority], ty = TYPES[t.type], cl = t.checklist || [], cd = cl.filter(c => c.done).length;
  const last = (t.log || []).slice(-1)[0];
  const ntx = t.notes ? noteText(t.notes) : '', nl = ntx.trim() ? ntx.split('\n').length : 0, np = t.notes ? noteImgs(t.notes).length : 0;   // v31: photos aren't lines
  const ntt = [nl ? L(`${nl} line${nl > 1 ? 's' : ''}`, `${nl} línea${nl > 1 ? 's' : ''}`) : '', np ? L(`${np} photo${np > 1 ? 's' : ''}`, `${np} foto${np > 1 ? 's' : ''}`) : ''].filter(Boolean).join(' · ');
  const nb = `<button class="btn sm ghost tnote${nl || np ? ' has' : ''}" data-a="tkNotes" data-id="${t.id}" title="${ntt ? L('Notes', 'Notas') + ' · ' + ntt : L('Notes', 'Notas')}" aria-label="${L('Notes', 'Notas')}">${ic('note', 15)}${nl ? `<span>${nl}</span>` : ''}${np ? `<span class="tnp">${ic('img', 13)}${np > 1 ? np : ''}</span>` : ''}</button>`;
  const foot = {
    todo: `<span class="when">${ic('clock', 13)} ${ago(t.createdAt)}</span><span class="fta">${nb}<button class="btn sm blue" data-a="tkStart" data-id="${t.id}">${ic('play', 13)}${L('Start', 'Empezar')}</button></span>`,
    doing: `<span class="timer" data-timer="${t.id}"><i class="live"></i><span>${hms(spentMs(t))}</span></span><span class="fta">${nb}<button class="btn sm ic" data-a="tkPause" data-id="${t.id}" title="${L('Pause — back to the queue', 'Pausar: vuelve a la cola')}" aria-label="${L('Pause', 'Pausar')}">${ic('pause', 14)}</button><button class="btn sm ic" data-a="tkTest" data-id="${t.id}" title="${L('Send to test', 'Pasar a test')}" aria-label="${L('Send to test', 'Pasar a test')}">${ic('flask', 14)}</button><button class="btn sm ok" data-a="tkDone" data-id="${t.id}">${ic('check', 14, '', 2.4)}${L('Done', 'Hecho')}</button></span>`,
    test: `<span class="when">${ic('flask', 13)} ${L('in test', 'en test')} ${last ? ago(last.t) : ''}</span><span class="fta">${nb}<button class="btn sm ic" data-a="tkStart" data-id="${t.id}" title="${L('Back to work', 'Volver a trabajar')}" aria-label="${L('Back to work', 'Volver a trabajar')}">${ic('play', 13)}</button><button class="btn sm ok" data-a="tkDone" data-id="${t.id}">${ic('check', 14, '', 2.4)}${L('Done', 'Hecho')}</button></span>`,
    blocked: `<span class="when">${ic('ban', 13)} ${L('blocked', 'bloqueado')} ${last ? ago(last.t) : ''}</span><span class="fta">${nb}<button class="btn sm" data-a="tkStart" data-id="${t.id}">${ic('play', 13)}${L('Resume', 'Reanudar')}</button></span>`,
    done: `<span class="when">${ic('check', 13)} ${t.doneAt ? (ymd(new Date(t.doneAt)) === tkey() ? L('today ', 'hoy ') + fTime(t.doneAt) : relDay(ymd(new Date(t.doneAt)))) : ''} · ${dur(t.spent || 0)}</span><span class="fta">${nb}<button class="btn sm ghost" data-a="tkReopen" data-id="${t.id}">${L('Reopen', 'Reabrir')}</button></span>`,
  }[t.status];
  const meta = [planChip(t), dueChip(t), ...(t.tags || []).slice(0, compact ? 1 : 3).map(g => `<span class="chip">#${esc(g)}</span>`)].filter(Boolean).join('');
  const lb = labById(t.lab);
  return `<article class="tk ${t.status}${lb ? ' lab' : ''}" style="--pc:${p.c}${lb ? `;--lc:${lb.c}` : ''}" data-drag="${t.id}" data-flip="${t.id}" data-a="openTk2" data-id="${t.id}"><button class="hitb" data-a="openTk2" data-id="${t.id}">${L('Open', 'Abrir')} ${esc(tcode(t))} ${esc(t.title)}</button>
    <div class="th"><span class="code">${esc(tcode(t))}</span>${lb ? `<span class="lbp">${esc(lb.n)}</span>` : `<span class="ty">${ic(ty.ic, 13)}${nm(ty)}</span>`}<span class="pri" title="${L(`${p.n} priority`, `Prioridad ${p.es.toLowerCase()}`)}"><i></i>${p.s}${compact ? '' : ' · ' + nm(p)}</span></div>
    <div class="tear"></div>
    <div class="tt">${esc(t.title) || `<span class="faint">${L('Untitled', 'Sin título')}</span>`}</div>
    ${t.desc && !compact && t.status !== 'done' ? `<div class="ds">${esc(t.desc)}</div>` : ''}
    ${t.status === 'blocked' && t.blockedReason ? `<div class="ds" style="color:#d9a6f7">${esc(t.blockedReason)}</div>` : ''}
    ${meta ? `<div class="mt">${meta}</div>` : ''}
    ${cl.length && t.status !== 'done' ? `<div class="cl">${ic('task', 14)}<span>${cd}/${cl.length}</span><div class="bar thin"><i style="width:${cd / cl.length * 100}%"></i></div></div>` : ''}
    <div class="ft">${foot}</div>
  </article>`;
}
function rework(msg, icn) { save(); flip(document.body, () => refresh('wbody', 'wkpi', 'whead', 'worknow', 'agenda', 'now', 'pday', 'mgrid')); if (msg) toast(msg, icn); }
A.wView = el => { S.work.view = el.dataset.v; save(); A.segPick(el); setTimeout(() => { refresh('wbody'); enter($('[data-part="wbody"]')); }, 120); };
A.wLab = el => { S.work.lab = el.dataset.v; save(); $$('.lfil button[data-v]').forEach(b => b.classList.toggle('on', b === el)); flip(document.body, () => refresh('wbody')); };
CH.wSort = el => { S.work.sort = el.value; save(); flip(document.body, () => refresh('wbody')); };
IN.wSearch = el => { U.wq = el.value; $('#wSearchClr')?.classList.toggle('hide', !el.value); clearTimeout(U.wqT); U.wqT = setTimeout(() => flip(document.body, () => refresh('wbody')), 120); };
A.wSearchClr = () => { U.wq = ''; const i = $('#wSearch'); if (i) { i.value = ''; i.focus(); } $('#wSearchClr')?.classList.add('hide'); flip(document.body, () => refresh('wbody')); };
A.wClearFilters = () => { U.wq = ''; S.work.lab = 'all'; save(); render(false); };
A.bJump = el => {
  const b = $('#wBoard'), col = b && $(`[data-col="${el.dataset.st}"]`, b);
  if (col) col.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', inline: 'start', block: 'nearest' });
  $$('.bnav button').forEach(x => x.classList.toggle('on', x === el));
};
A.wAllDone = () => { S.work.showAllDone = !S.work.showAllDone; save(); flip(document.body, () => refresh('wbody')); };
A.newTk = () => openTicket(null);
A.openTk2 = el => openTicket(el.dataset.id);
A.tkStart = el => { const t = tkById(el.dataset.id); setStatus(t, 'doing'); rework(L(`Started ${tcode(t)}`, `${tcode(t)} en marcha`), 'play'); };
A.tkPause = el => { const t = tkById(el.dataset.id); setStatus(t, 'todo'); rework(L(`${tcode(t)} paused · ${dur(t.spent)} tracked`, `${tcode(t)} en pausa · ${dur(t.spent)} registrados`), 'pause'); };
A.tkDone = el => { const t = tkById(el.dataset.id); confetti(el); setStatus(t, 'done'); rework(L(`${tcode(t)} done in ${dur(t.spent)}`, `${tcode(t)} hecho en ${dur(t.spent)}`), 'check'); };
A.tkTest = el => { const t = tkById(el.dataset.id); setStatus(t, 'test'); rework(L(`${tcode(t)} is in test`, `${tcode(t)} en test`), 'flask'); };
A.tkReopen = el => { const t = tkById(el.dataset.id); setStatus(t, 'todo'); rework(L(`${tcode(t)} is back in the queue`, `${tcode(t)} vuelve a la cola`), 'reset'); };
DROP.work = (id, st, ids) => {
  const t = tkById(id); if (!t) return; const was = t.status;
  if (st !== t.status) { setStatus(t, st); if (st === 'done') setTimeout(() => confetti($(`.tk[data-id="${id}"]`)), 380); }
  let priMsg = '';
  if (st !== 'done' && (S.work.sort === 'priority' || S.work.sort === 'manual')) {
    const Lt = ids.map(tkById), i = ids.indexOf(id), prev = Lt[i - 1], next = Lt[i + 1];
    let lo = null, hi = null;
    if (S.work.sort === 'priority') {
      let p = t.priority; if (prev && p < prev.priority) p = prev.priority; if (next && p > next.priority) p = next.priority;
      if (p !== t.priority) { t.priority = p; priMsg = L(`now ${PRI[p].n} priority`, `ahora con prioridad ${PRI[p].es.toLowerCase()}`); }
      if (prev && prev.priority === p) lo = prev.order; if (next && next.priority === p) hi = next.order;
    } else { lo = prev?.order ?? null; hi = next?.order ?? null; }
    t.order = lo == null && hi == null ? t.order : lo == null ? hi - 1 : hi == null ? lo + 1 : (lo + hi) / 2;
  }
  rework(was !== st ? `${tcode(t)} → ${nm(STATUS[st])}${priMsg ? ' · ' + priMsg : ''}` : priMsg ? `${tcode(t)}: ${priMsg}` : '', priMsg && was === st ? 'flag' : STATUS[st].ic);
};
addEventListener('keydown', e => { if (e.key === 'Enter' && document.activeElement?.classList.contains('tk')) openTicket(document.activeElement.dataset.id); });

/* ---------- ticket sheet ---------- */
let SH = null; // { t, isNew }
function openTicket(id) {
  const t = id ? tkById(id) : newTicket({ priority: 3 });
  if (!t) return;
  SH = { t, isNew: !id };
  sheetClosed = () => { SH = null; };
  openSheet(sheetHTML(), sh => setTimeout(() => { if (SH?.isNew) $('#tkTitle')?.focus(); }, 350), id ? `${tcode(t)} ${t.title}` : L('New ticket', 'Nuevo ticket'));
}
function drawSheet() { const sh = $('#sheet'); if (!sh || !SH) return; const b = $('.sh-b', sh), sc = b?.scrollTop || 0, fid = document.activeElement?.id; sh.innerHTML = sheetHTML(); initSegs(sh, segStates, false); $('.sh-b', sh).scrollTop = sc; if (fid) document.getElementById(fid)?.focus(); }
function sheetHTML() {
  const { t, isNew } = SH, cl = t.checklist || [], cd = cl.filter(c => c.done).length;
  const seg = (id, f, opts) => `<div class="seg" id="${id}" style="flex-wrap:wrap">${opts.map(([v, n]) => `<button type="button" class="${String(t[f]) === String(v) ? 'on' : ''}" data-a="tkSeg" data-f="${f}" data-v="${v}">${n}</button>`).join('')}</div>`;
  const fmtLog = l => ({ created: L('Created', 'Creado'), test: L('In test', 'En test'), doing: L('Started', 'Empezado'), todo: L('Back to queue', 'Vuelta a la cola'), blocked: L('Blocked', 'Bloqueado'), done: L('Done', 'Hecho') }[l.s] || l.s);
  return `<div class="sh-h"><span class="mono" style="font-size:13px;color:var(--ink2);font-weight:600">${esc(tcode(t))}</span><span class="chip ${t.status === 'doing' ? 'blue' : t.status === 'done' ? 'acc' : t.status === 'blocked' ? 'purple' : t.status === 'test' ? 'orange' : ''}">${nm(STATUS[t.status])}</span>
    ${t.status === 'doing' ? `<span class="mono" style="font-size:13px;color:#7cc0ff" data-timer="${t.id}"><span>${hms(spentMs(t))}</span></span>` : ''}
    <span style="flex:1"></span>${isNew ? '' : `<button class="btn sm ic ghost" data-a="tkMenu" aria-label="${L('More', 'Más')}">${ic('more', 18)}</button>`}<button class="btn sm ic ghost" data-a="closeSheet" aria-label="${L('Close', 'Cerrar')}">${ic('x', 18)}</button></div>
  <div class="sh-b">
    <input class="ttl-in" id="tkTitle" placeholder="${L('What needs doing?', '¿Qué hay que hacer?')}" value="${esc(t.title)}" data-inp="tkF" data-f="title" maxlength="200" aria-label="${L('Title', 'Título')}">
    <textarea class="in" id="tkDesc" rows="4" placeholder="${L('Details, acceptance criteria, links…', 'Detalles, criterios de aceptación, enlaces…')}" data-inp="tkF" data-f="desc" aria-label="${L('Description', 'Descripción')}">${esc(t.desc)}</textarea>
    ${isNew ? '' : `<div class="fld"><span>${L('Notes', 'Notas')}</span><button type="button" class="npv${t.notes ? ' has' : ''}" data-a="tkNotesSheet">${t.notes ? `<code>${esc(t.notes.split('\n').slice(0, 5).map(l => imgOf(l) ? `[${L('photo', 'foto')}]` : l).join('\n'))}</code><span class="lnk">${ic('note', 13)}${(() => { const tl = noteText(t.notes).split('\n').length, tp = noteImgs(t.notes).length; return L(`Open notes · ${tl} lines${tp ? ` · ${tp} photo${tp > 1 ? 's' : ''}` : ''}`, `Abrir notas · ${tl} líneas${tp ? ` · ${tp} foto${tp > 1 ? 's' : ''}` : ''}`); })()}</span>` : `<span class="faint">${ic('note', 15)}${L('Open notes — paste code, steps, links… no size limit', 'Abrir notas: pega código, pasos, enlaces… sin límite de tamaño')}</span>`}</button></div>`}
    <div class="fld"><span>${L('Colour', 'Color')}<button type="button" class="lnk" data-a="labManage" style="margin-left:auto">${ic('edit', 13)}${L('Edit colours', 'Editar colores')}</button></span>${labPicker(t)}</div>
    <div class="fld"><span>${L('Status', 'Estado')}</span>${seg('segTkS', 'status', ['todo', 'doing', 'test', 'blocked', 'done'].map(k => [k, nm(STATUS[k])]))}</div>
    ${t.status === 'blocked' ? `<label class="f">${L('Blocked by', 'Bloqueado por')}<input class="in" id="tkBlk" value="${esc(t.blockedReason || '')}" placeholder="${L('Who or what are you waiting for?', '¿A quién o qué estás esperando?')}" data-inp="tkF" data-f="blockedReason"></label>` : ''}
    <div class="fld"><span>${L('Priority', 'Prioridad')}</span>${seg('segTkP', 'priority', Object.entries(PRI).map(([k, p]) => [k, `<i style="width:8px;height:8px;border-radius:50%;background:${p.c}"></i>${nm(p)}`]))}</div>
    <div class="fld"><span>${L('Type', 'Tipo')}</span>${seg('segTkT', 'type', Object.entries(TYPES).map(([k, v]) => [k, ic(v.ic, 14) + nm(v)]))}</div>
    <div class="grid2"><label class="f">${L('Reference', 'Referencia')}<input class="in" id="tkRef" value="${esc(t.ref || '')}" placeholder="${TYPES[t.type].p}-${t.num}" data-inp="tkF" data-f="ref"></label>
      <label class="f">${L('Due date', 'Vencimiento')}<input class="in" type="date" id="tkDue" value="${t.due || ''}" data-ch="tkF" data-f="due" data-pk-clear></label></div>
    <div class="fld" id="tkPlanF"><span>${L('In your agenda', 'En tu agenda')}${t.plan ? `<button type="button" class="lnk" data-a="tkPlanOff" style="margin-left:auto">${ic('x', 13)}${L('Take it out', 'Quitarlo')}</button>` : ''}</span>
      ${t.plan ? `<div class="tkpl"><label class="f">${L('Day', 'Día')}<input class="in" type="date" id="tkPlD" value="${t.plan.d}" data-ch="tkPlan" data-f="d"></label><label class="f">${L('From', 'De')}<input class="in" type="time" id="tkPlS" value="${t.plan.s}" data-ch="tkPlan" data-f="s"></label><label class="f">${L('To', 'A')}<input class="in" type="time" id="tkPlE" value="${tkPlanEnd(t.plan)}" data-ch="tkPlan" data-f="e"></label></div>
        <small class="faint tkplh">${ic('cal', 12)}${L(`Shows in your agenda ${relDay(t.plan.d).toLowerCase()} at ${t.plan.s}, with its code and title`, `Sale en tu agenda ${relDay(t.plan.d).toLowerCase()} a las ${t.plan.s}, con su código y su título`)}</small>`
      : `<button type="button" class="btn sm tkpadd" data-a="tkPlanOn">${ic('cal', 15)}${L('Plan it for a day and a time', 'Planificarlo para un día y una hora')}</button>`}</div>
    <label class="f">${L('Tags', 'Etiquetas')}<input class="in" id="tkTags" value="${esc((t.tags || []).join(', '))}" placeholder="${L('billing, auth, client-x', 'facturación, auth, cliente-x')}" data-ch="tkF" data-f="tags"></label>
    <div class="fld"><span>${L('Checklist', 'Pasos')}${cl.length ? ` · ${cd}/${cl.length}` : ''}</span>
      ${cl.length ? `<div class="bar thin" style="margin-bottom:4px"><i style="width:${cd / cl.length * 100}%"></i></div>` : ''}
      <div>${cl.map((c, i) => `<div class="cli${c.done ? ' on' : ''}"><button class="ck${c.done ? ' on' : ''}" data-a="tkClTog" data-i="${i}" aria-label="${L('Toggle step', 'Marcar paso')}">${ic('check', 14, '', 3)}</button><input class="t" id="tkCl${i}" value="${esc(c.t)}" data-inp="tkClTxt" data-i="${i}" aria-label="${L('Step', 'Paso')}"><button class="btn sm ic ghost" data-a="tkClDel" data-i="${i}" aria-label="${L('Remove step', 'Quitar paso')}">${ic('x', 14)}</button></div>`).join('')}</div>
      <form class="addg" data-f="tkCl"><input type="text" name="t" id="tkClIn" placeholder="${L('Add a step…', 'Añade un paso…')}" autocomplete="off" aria-label="${L('New step', 'Nuevo paso')}"><button class="btn sm ic pri" aria-label="${L('Add step', 'Añadir paso')}">${ic('plus', 16, '', 2.4)}</button></form></div>
    ${isNew ? '' : `<div class="fld"><span>${L('Time & history', 'Tiempo e historial')}</span><div class="logl">
      <div><b>${L('Tracked', 'Registrado')}</b><span class="mono">${dur(spentMs(t))}</span></div>
      ${(t.log || []).slice(-8).reverse().map(l => `<div><b>${fmtLog(l)}</b><span>${cap(fd(new Date(l.t), { weekday: 'short', day: 'numeric', month: 'short' }))} · ${fTime(l.t)}</span></div>`).join('')}</div></div>`}
  </div>
  <div class="sh-f">${isNew ? `<button class="btn ghost" data-a="closeSheet">${L('Cancel', 'Cancelar')}</button><span style="flex:1"></span><button class="btn pri" data-a="tkCreate">${ic('plus', 16, '', 2.2)}${L('Create ticket', 'Crear ticket')}</button>`
      : `<button class="btn ghost danger" data-a="tkDelete">${ic('trash', 16)}${L('Delete', 'Borrar')}</button><span style="flex:1"></span><button class="btn pri" data-a="closeSheet">${L('Done', 'Listo')}</button>`}</div>`;
}
let shT;
function shChanged(redraw) { if (!SH) return; if (!SH.isNew) { save(); clearTimeout(shT); shT = setTimeout(() => flip(document.body, () => refresh('wbody', 'wkpi', 'whead', 'worknow', 'agenda', 'now', 'pday', 'mgrid')), 250); } if (redraw) drawSheet(); }
IN.tkF = el => { if (!SH) return; SH.t[el.dataset.f] = el.value; shChanged(false); };
CH.tkF = el => { if (!SH) return; const f = el.dataset.f; SH.t[f] = f === 'tags' ? el.value.split(',').map(s => s.trim().replace(/^#/, '')).filter(Boolean) : el.value; shChanged(false); };
A.tkSeg = el => {
  if (!SH) return; const { f, v } = el.dataset, t = SH.t;
  if (f === 'status') { if (SH.isNew) t.status = v; else setStatus(t, v); }
  else if (f === 'priority') t.priority = +v;
  else if (f === 'type') { if (SH.isNew || !t.ref) { if (t.type !== v) { S.seq[v] = (S.seq[v] || 0) + 1; t.num = S.seq[v]; } } t.type = v; }
  A.segPick(el); setTimeout(() => shChanged(true), 380);
};
/* plan a ticket for a day and a time: it shows in Your agenda, Up next and the planner (v20). The first tap suggests the
   next full hour today, or tomorrow at 9 from 5 pm on ("tonight I plan tomorrow"); then you adjust it. */
function tkPlanDefault() {
  const m = nowMin(); if (m < 17 * 60) { const s = Math.max(9 * 60, Math.ceil((m + 1) / 60) * 60); return { d: tkey(), s: toHM(s), e: toHM(Math.min(s + 60, 1439)) }; }
  return { d: ymd(addDays(today(), 1)), s: '09:00', e: '10:00' };
}
const tkPlanChanged = () => { shChanged(true); if (!SH?.isNew) agendaRefresh(); };
A.tkPlanOn = () => { if (!SH) return; SH.t.plan = tkPlanDefault(); tkPlanChanged(); setTimeout(() => { const f = $('#tkPlanF'); f?.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); }, 60); };
A.tkPlanOff = () => { if (!SH) return; delete SH.t.plan; tkPlanChanged(); };
CH.tkPlan = el => {
  if (!SH?.t.plan) return; const p = SH.t.plan, f = el.dataset.f, v = el.value;
  if (f === 'd') { if (!v) { delete SH.t.plan; return tkPlanChanged(); } p.d = v; }
  else if (f === 's') { if (!v) return; const len = Math.max(15, toMin(tkPlanEnd(p)) - toMin(p.s)); p.s = v; p.e = toHM(Math.min(toMin(v) + len, 1439)); }   // moving the start keeps the length
  else { p.e = v && toMin(v) > toMin(p.s) ? v : toHM(Math.min(toMin(p.s) + 60, 1439)); }
  tkPlanChanged();
};
A.tkClTog = el => { const c = SH.t.checklist[+el.dataset.i]; c.done = !c.done; shChanged(true); pop($(`[data-a="tkClTog"][data-i="${el.dataset.i}"]`)); };
A.tkClDel = el => { SH.t.checklist.splice(+el.dataset.i, 1); shChanged(true); };
IN.tkClTxt = el => { SH.t.checklist[+el.dataset.i].t = el.value; shChanged(false); };
F.tkCl = (f, d) => { if (!d.t?.trim()) return; (SH.t.checklist ||= []).push({ id: uid(), t: d.t.trim(), done: false }); shChanged(true); setTimeout(() => $('#tkClIn')?.focus(), 0); };
A.tkCreate = () => {
  const t = SH.t; if (!t.title.trim()) return fieldErr($('#tkTitle'), L('Write a title for the ticket', 'Escribe un título para el ticket'));
  const st = t.status; t.status = 'todo'; t.order = Math.min(0, ...S.tickets.map(x => x.order)) - 1;
  if (st !== 'todo') setStatus(t, st);
  S.tickets.push(t); save(); SH = null; closeSheet();
  const msg = L(`${tcode(t)} created`, `${tcode(t)} creado`);
  if (cur === 'work') setTimeout(() => rework(msg, 'ticket'), 200); else toast(msg, 'ticket');
};
A.tkDelete = () => { const t = SH.t; snapshot(); S.tickets = S.tickets.filter(x => x !== t); SH = null; closeSheet(); setTimeout(() => { rework(); toast(L(`${tcode(t)} deleted`, `${tcode(t)} borrado`), 'trash', { undo: true }); }, 150); };
A.tkMenu = el => menu(el, [
  { ic: 'plus', t: L('Duplicate', 'Duplicar'), fn: () => { const src = JSON.parse(JSON.stringify(SH.t)); delete src.num; delete src.ref; const c = newTicket({ ...src, id: uid(), status: 'todo', spent: 0, timerStart: null, doneAt: null, startedAt: null, createdAt: Date.now(), log: [{ t: Date.now(), s: 'created' }], title: SH.t.title + L(' (copy)', ' (copia)') }); S.tickets.push(c); save(); closeSheet(); setTimeout(() => rework(L(`Duplicated as ${tcode(c)}`, `Duplicado como ${tcode(c)}`), 'plus'), 200); } },
  { ic: 'cal', t: SH.t.plan ? L('Change when you plan it', 'Cambiar cuándo lo planificas') : L('Plan it in your agenda', 'Planificarlo en tu agenda'), fn: () => { if (!SH.t.plan) A.tkPlanOn(); else { const f = $('#tkPlanF'); f?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); setTimeout(() => $('#tkPlD')?.focus(), 250); } } },
  { ic: 'file', t: L('Copy code & title', 'Copiar código y título'), fn: () => { navigator.clipboard?.writeText(`${tcode(SH.t)} — ${SH.t.title}`).then(() => toast(L('Copied to clipboard', 'Copiado al portapapeles')), () => toast(L('Clipboard not available', 'Portapapeles no disponible'), 'info')); } },
  '-',
  { ic: 'trash', t: L('Delete ticket', 'Borrar ticket'), fn: () => A.tkDelete() },
]);

/* ---------- colours: each person names their own (FM, Report, Meeting…) ---------- */
const LAB_EX = () => L('e.g. FM, Report, Meeting', 'p. ej. FM, Report, Reunión');
const labCount = id => S.tickets.filter(t => t.status !== 'done' && (id === 'none' ? !labById(t.lab) : t.lab === id)).length;
function labFilter() {
  const Ls = S.work.labels, cur0 = S.work.lab || 'all';
  if (!Ls.length) return `<button class="btn lnew" data-a="labManage">${ic('plus', 15, '', 2.2)}${L('Colour your tickets', 'Dale color a tus tickets')}</button>`;
  const none = S.tickets.some(t => t.status !== 'done' && !labById(t.lab));
  return `<div class="lfil hfade" role="group" aria-label="${L('Filter by colour', 'Filtrar por color')}">
    <button class="${cur0 === 'all' ? 'on' : ''}" data-a="wLab" data-v="all">${L('All', 'Todos')}</button>
    ${Ls.map(l => `<button class="${cur0 === l.id ? 'on' : ''}" data-a="wLab" data-v="${l.id}" style="--lc:${l.c}"><i></i>${esc(l.n)}<small>${labCount(l.id) || ''}</small></button>`).join('')}
    ${none ? `<button class="${cur0 === 'none' ? 'on' : ''}" data-a="wLab" data-v="none"><i class="no"></i>${L('No colour', 'Sin color')}</button>` : ''}
    <button class="lset" data-a="labManage" aria-label="${L('Edit colours', 'Editar colores')}" title="${L('Edit colours', 'Editar colores')}">${ic('edit', 15)}</button>
  </div>`;
}
function labPicker(t) {
  return `<div class="lpick">${S.work.labels.map(l => `<button type="button" class="${t.lab === l.id ? 'on' : ''}" data-a="tkLab" data-v="${l.id}" style="--lc:${l.c}"><i></i>${esc(l.n)}</button>`).join('')}
    <button type="button" class="${labById(t.lab) ? '' : 'on'}" data-a="tkLab" data-v=""><i class="no"></i>${L('None', 'Ninguno')}</button>
    <form class="lnewf" data-f="labQuick"><input name="n" maxlength="24" placeholder="${L('New colour…', 'Nuevo color…')}" aria-label="${L('New colour name', 'Nombre del nuevo color')}" title="${LAB_EX()}"><button class="btn sm ic ok" aria-label="${L('Add colour', 'Añadir color')}">${ic('plus', 14, '', 2.4)}</button></form></div>`;
}
const nextCol = () => LCOLS.find(c => !S.work.labels.some(l => l.c === c)) || LCOLS[S.work.labels.length % LCOLS.length];
function addLabel(n) { const l = { id: uid(), n: n.trim().slice(0, 24), c: nextCol() }; S.work.labels.push(l); return l; }
const reworkLabs = () => { save(); flip(document.body, () => refresh('wbody', 'worknow', 'upcoming')); const tb = $('.lfil, .lnew'); if (tb) { const t = document.createElement('template'); t.innerHTML = labFilter().trim(); tb.replaceWith(t.content.firstElementChild); } };
A.tkLab = el => { if (!SH) return; SH.t.lab = el.dataset.v; $$('.lpick button', $('#sheet')).forEach(b => b.classList.toggle('on', b === el)); pop(el); if (!SH.isNew) reworkLabs(); };
F.labQuick = (f, d) => { if (!SH || !d.n?.trim()) return; const l = addLabel(d.n); SH.t.lab = l.id; if (!SH.isNew) reworkLabs(); else save(); drawSheet(); toast(L(`New colour: ${l.n}`, `Nuevo color: ${l.n}`), 'tag'); };
/* right-click a ticket to colour it */
addEventListener('contextmenu', e => {
  const tk = e.target.closest?.('.tk[data-id]'); if (!tk || !S.work.labels.length) return;
  e.preventDefault(); const t = tkById(tk.dataset.id); if (!t) return;
  const set = id => { t.lab = id; reworkLabs(); };
  menu(tk, [{ h: L('Colour', 'Color'), s: `${tcode(t)} · ${t.title}` }, ...S.work.labels.map(l => ({ c: l.c, t: l.n, on: t.lab === l.id, fn: () => set(l.id) })), { c: 'transparent', t: L('No colour', 'Sin color'), on: !labById(t.lab), fn: () => set('') }, '-', { ic: 'edit', t: L('Edit colours…', 'Editar colores…'), fn: () => A.labManage() }]);
});
/* manage colours: rename, recolour, add, remove */
A.labManage = () => {
  U.labDraft = JSON.parse(JSON.stringify(S.work.labels));
  if (!U.labDraft.length) U.labDraft.push({ id: uid(), n: '', c: LCOLS[0] });
  modal(L('Colours for your work', 'Colores para tu trabajo'), `<p class="faint" style="margin:0 0 4px;font-size:14px">${L('Give each kind of work its own colour — FM, Report, Meeting… whatever you do. Right-click a ticket to colour it quickly.', 'Dale a cada tipo de trabajo su color: FM, Report, Reunión… lo que sea que hagas. Con clic derecho sobre un ticket lo coloreas al momento.')}</p><div id="labRows" class="lrows">${labRows()}</div>
    <button type="button" class="btn sm ghost" data-a="labAddRow" style="justify-self:start">${ic('plus', 14, '', 2.2)}${L('Add colour', 'Añadir color')}</button>`, {
    submit: L('Save', 'Guardar'), onSubmit: (v, f) => {
      $$('.lrow', f).forEach(r => { const d = U.labDraft.find(x => x.id === r.dataset.id); if (d) d.n = r.querySelector('input').value.trim().slice(0, 24); });
      const keep = U.labDraft.filter(l => !l._del && l.n);
      S.work.labels = keep; const ids = new Set(keep.map(l => l.id));
      S.tickets.forEach(t => { if (t.lab && !ids.has(t.lab)) t.lab = ''; });
      if (!['all', 'none'].includes(S.work.lab) && !ids.has(S.work.lab)) S.work.lab = 'all';
      save(); if (cur === 'work') flip(document.body, () => render(false)); if (SH) drawSheet();
      toast(L('Colours saved', 'Colores guardados'), 'tag');
    }
  });
  setTimeout(() => { const i = $('#labRows input'); if (i && !i.value) i.focus(); }, 300);
};
function labRows() {
  return U.labDraft.map(l => l._del
    ? `<div class="row-undo" data-id="${l.id}">${ic('trash', 14)}<span>${L(`“${esc(l.n)}” removed`, `«${esc(l.n)}» quitado`)}</span><button type="button" class="btn sm ghost" data-a="labUndo" data-id="${l.id}">${ic('reset', 13)}${L('Undo', 'Deshacer')}</button></div>`
    : `<div class="lrow" data-id="${l.id}" style="--lc:${l.c}">
    <button type="button" class="ldot" data-a="labOpen" aria-label="${L('Change colour', 'Cambiar color')}"></button>
    <input class="in sm" value="${esc(l.n)}" maxlength="24" placeholder="${LAB_EX()}" aria-label="${L('Name', 'Nombre')}">
    <span class="faint tnum" style="font-size:12.5px;min-width:22px;text-align:right" title="${L('Open tickets', 'Tickets abiertos')}">${S.tickets.filter(t => t.lab === l.id && t.status !== 'done').length || ''}</span>
    <button type="button" class="btn sm ic ghost" data-a="labDel" aria-label="${L('Remove colour', 'Quitar color')}">${ic('trash', 14)}</button>
    <div class="lsw">${LCOLS.map(c => `<button type="button" data-a="labCol" data-c="${c}" class="${c === l.c ? 'on' : ''}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div></div>`).join('');
}
const labSync = () => $$('#labRows .lrow').forEach(r => { const d = U.labDraft.find(x => x.id === r.dataset.id); if (d) d.n = r.querySelector('input').value; });
A.labOpen = el => { const r = el.closest('.lrow'), was = r.classList.contains('open'); $$('#labRows .lrow').forEach(x => x.classList.remove('open')); r.classList.toggle('open', !was); };
A.labCol = el => { const r = el.closest('.lrow'), d = U.labDraft.find(x => x.id === r.dataset.id); d.c = el.dataset.c; r.style.setProperty('--lc', d.c); $$('.lsw button', r).forEach(b => b.classList.toggle('on', b === el)); r.classList.remove('open'); pop(r.querySelector('.ldot')); };
A.labDel = el => {
  labSync(); const id = el.closest('.lrow').dataset.id, d = U.labDraft.find(x => x.id === id);
  if (!d) return;
  if (!d.n.trim()) U.labDraft = U.labDraft.filter(x => x.id !== id);
  else d._del = true;
  $('#labRows').innerHTML = labRows();
  $(`#labRows [data-a="labUndo"][data-id="${id}"]`)?.focus();
};
A.labUndo = el => {
  labSync(); const id = el.dataset.id, d = U.labDraft.find(x => x.id === id);
  if (d) delete d._del;
  $('#labRows').innerHTML = labRows();
  $(`#labRows .lrow[data-id="${id}"] input`)?.focus();
};
A.labAddRow = () => { labSync(); const used = new Set(U.labDraft.map(l => l.c)); U.labDraft.push({ id: uid(), n: '', c: LCOLS.find(c => !used.has(c)) || LCOLS[0] }); $('#labRows').innerHTML = labRows(); $('#labRows .lrow:last-child input').focus(); };

/* ---------- ticket notes: a big plain-text editor for code, steps, links ---------- */
/* a ticket's notes open in the code editor (07-code.js): wrapped by default, pasted SAP code cleaned, ABAP colours on request */
function openNotes(id, back = false) {
  const t = tkById(id); if (!t) return;
  const lb = labById(t.lab), wrap = nWrapOn(), abap = cePref('dp.nabap', false);
  codeEditor({ kind: 'ticket', id, back, text: t.notes || '', abap, photos: true, colour: lb?.c, label: L('Notes', 'Notas'),
    placeholder: L('Paste code, steps, links, anything about this ticket… It saves as you type.', 'Pega código, pasos, enlaces, lo que sea de este ticket… Se guarda mientras escribes.'),
    head: `<span class="code">${esc(tcode(t))}</span>${lb ? `<span class="lbp">${esc(lb.n)}</span>` : ''}<b class="ntl">${esc(t.title) || L('Untitled', 'Sin título')}</b>
      <span class="nsv faint" id="nSaved"></span>
      <button class="btn sm ghost" data-a="nAbap" aria-pressed="${abap}" title="${L('ABAP colours, as in the SAP editor', 'Colores ABAP, como en el editor de SAP')}">${ic('code', 15)}<span>ABAP</span></button>
      <button class="btn sm ghost" data-a="nWrap" aria-pressed="${wrap}" title="${L('Wrap long lines', 'Ajustar líneas largas')}">${ic('queue', 15)}<span>${L('Wrap', 'Ajustar')}</span></button>
      <button class="btn sm ghost" data-a="ceImgAdd" title="${L('Add a photo or a screenshot where the cursor is (you can also paste or drop it)', 'Añade una foto o una captura donde está el cursor (también puedes pegarla o soltarla)')}">${ic('img', 15)}<span>${L('Photo', 'Foto')}</span></button>
      <button class="btn sm ghost" data-a="nCopy" title="${L('Copy everything', 'Copiarlo todo')}">${ic('file', 15)}<span>${L('Copy', 'Copiar')}</span></button>
      <button class="btn sm ic ghost" data-a="nClose" aria-label="${L('Close', 'Cerrar')}">${ic('x', 18)}</button>` });
}
A.tkNotes = el => openNotes(el.dataset.id);
A.tkNotesSheet = () => { if (!SH || SH.isNew) return; const id = SH.t.id; SH = null; closeSheet(); setTimeout(() => openNotes(id, true), 120); };
