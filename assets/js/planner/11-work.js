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
  const q = (U.wq || '').trim().toLowerCase(), ty = S.work.type;
  return S.tickets.filter(t => (ty === 'all' || t.type === ty) && (!q || `${tcode(t)} ${t.title} ${t.desc} ${(t.tags || []).join(' ')}`.toLowerCase().includes(q)));
}
function tkSorted(st, list = visTickets()) {
  const l = list.filter(t => t.status === st);
  return st === 'done' ? l.sort((a, b) => b.doneAt - a.doneAt) : l.sort(CMP[S.work.sort] || CMP.priority);
}
const weekStartTs = () => weekStartOf(today()).getTime();

PAGES.work = {
  t: 'Work', es: 'Trabajo', ic: 'work',
  render() {
    return `${P.whead()}${P.wkpi()}
    <div class="toolbar" data-in>
      <div class="seg" id="segWView"><button class="${S.work.view === 'queue' ? 'on' : ''}" data-a="wView" data-v="queue">${ic('queue', 16)}${L('Queue', 'Cola')}</button><button class="${S.work.view === 'board' ? 'on' : ''}" data-a="wView" data-v="board">${ic('board', 16)}${L('Board', 'Tablero')}</button></div>
      <div class="seg" id="segWType">${[['all', L('All', 'Todos')], ...Object.keys(TYPES).map(k => [k, L(...TYPES_PL[k])])].map(([k, n]) => `<button class="${S.work.type === k ? 'on' : ''}" data-a="wType" data-v="${k}">${n}</button>`).join('')}</div>
      <span class="sp"></span>
      <input class="in" id="wSearch" placeholder="${L('Search code, title, tag…', 'Buscar código, título, etiqueta…')}" data-inp="wSearch" value="${esc(U.wq || '')}" aria-label="${L('Search tickets', 'Buscar tickets')}">
      <select class="in" style="width:auto;height:38px" data-ch="wSort" aria-label="${L('Sort', 'Ordenar')}">${Object.entries(SORTS).map(([k, n]) => `<option value="${k}"${S.work.sort === k ? ' selected' : ''}>${L('Sort', 'Orden')}: ${L(...n)}</option>`).join('')}</select>
    </div>
    ${P.wbody()}`;
  },
};
P.whead = () => {
  const doing = S.tickets.filter(t => t.status === 'doing').length, todo = S.tickets.filter(t => t.status === 'todo').length, tr = dur(trackedOn(tkey()));
  return `<div class="ph" data-part="whead"><div><h1 data-reveal>${L('Work', 'Trabajo')}</h1>
    <p>${L(`<b>${doing} in progress</b> · ${todo} up next · ${tr} tracked today`, `<b>${doing} en curso</b> · ${todo} en cola · ${tr} registrados hoy`)}</p></div>
    <div class="acts"><button class="btn" data-a="palette">${ic('search', 16)}${L('Find', 'Buscar')}</button><button class="btn pri" data-a="newTk">${ic('plus', 17, '', 2.2)}${L('New ticket', 'Nuevo ticket')}</button></div></div>`;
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
  if (S.work.view === 'board') {
    return `<div class="board" data-part="wbody">${['todo', 'doing', 'blocked', 'done'].map(st => {
      let l = tkSorted(st, vis); const n = l.length; if (st === 'done' && !S.work.showAllDone) l = l.slice(0, 8);
      return `<div class="col glass"><div class="colh"><span class="ic ic-${st}">${ic(STATUS[st].ic, 13, '', 2.2)}</span>${nm(STATUS[st])}<span class="n">${n}</span></div>
      <div class="tklist" data-list="${st}" data-group="work">${l.map(t => tkCard(t, true)).join('') || `<div class="drop-hint">${drop}</div>`}</div>
      ${st === 'done' && n > 8 ? `<button class="btn sm ghost" style="width:100%;margin-top:8px" data-a="wAllDone">${S.work.showAllDone ? L('Show fewer', 'Ver menos') : L(`Show all ${n}`, `Ver los ${n}`)}</button>` : ''}</div>`;
    }).join('')}</div>`;
  }
  const sec = (st, hint) => {
    const all = tkSorted(st, vis); let l = all; if (st === 'done' && !S.work.showAllDone) l = all.slice(0, 6);
    return `<section class="sec"><div class="sec-h"><span class="ic ic-${st}">${ic(STATUS[st].ic, 13, '', 2.2)}</span>${nm(STATUS[st])}<span class="n">${all.length}</span><span class="sp"></span><span class="faint" style="font-size:12.5px;font-weight:500">${hint}</span></div>
      <div class="tklist" data-list="${st}" data-group="work">${l.map(t => tkCard(t)).join('') || `<div class="drop-hint">${st === 'doing' ? L('Drag a ticket here — or press Start — to begin', 'Arrastra un ticket aquí, o pulsa Empezar, para comenzar') : drop}</div>`}</div>
      ${st === 'done' && all.length > 6 ? `<div class="row end" style="margin-top:10px"><button class="btn sm ghost" data-a="wAllDone">${S.work.showAllDone ? L('Show fewer', 'Ver menos') : L(`Show all ${all.length} done`, `Ver los ${all.length} hechos`)}${ic(S.work.showAllDone ? 'cu' : 'cd', 14)}</button></div>` : ''}</section>`;
  };
  const anyBlocked = vis.some(t => t.status === 'blocked');
  return `<div data-part="wbody">
    ${sec('doing', L('Live timers · drag to reorder', 'Cronómetros en vivo · arrastra para ordenar'))}
    ${anyBlocked ? sec('blocked', L('Waiting on someone', 'Esperando a alguien')) : ''}
    ${sec('todo', S.work.sort === 'priority' ? L('Sorted by priority · drag across to re-prioritise', 'Por prioridad · arrastra entre otros para cambiarla') : S.work.sort === 'manual' ? L('Your order · drag to reorder', 'Tu orden · arrastra para reordenar') : L(`Sorted by ${L(...SORTS[S.work.sort]).toLowerCase()}`, `Ordenado por ${L(...SORTS[S.work.sort]).toLowerCase()}`))}
    ${sec('done', L('Kept for the record', 'Se guardan como registro'))}
  </div>`;
};
function dueChip(t) {
  if (!t.due) return '';
  const n = daysBetween(today(), pd(t.due)), late = t.status !== 'done' && n < 0, soon = t.status !== 'done' && n <= 1;
  return `<span class="chip ${late ? 'red' : soon ? 'orange' : ''}">${ic('cal', 12)}${late ? L('Overdue · ', 'Vencido · ') : L('Due ', 'Vence: ')}${esc(relDay(t.due))}</span>`;
}
function tkCard(t, compact) {
  const p = PRI[t.priority], ty = TYPES[t.type], cl = t.checklist || [], cd = cl.filter(c => c.done).length;
  const last = (t.log || []).slice(-1)[0];
  const foot = {
    todo: `<span class="when">${ic('clock', 13)} ${ago(t.createdAt)}</span><span class="sp"></span><button class="btn sm blue" data-a="tkStart" data-id="${t.id}">${ic('play', 13)}${L('Start', 'Empezar')}</button>`,
    doing: `<span class="timer" data-timer="${t.id}"><i class="live"></i><span>${hms(spentMs(t))}</span></span><span class="sp"></span><button class="btn sm ic" data-a="tkPause" data-id="${t.id}" title="${L('Pause — back to the queue', 'Pausar: vuelve a la cola')}" aria-label="${L('Pause', 'Pausar')}">${ic('pause', 14)}</button><button class="btn sm ok" data-a="tkDone" data-id="${t.id}">${ic('check', 14, '', 2.4)}${L('Done', 'Hecho')}</button>`,
    blocked: `<span class="when">${ic('ban', 13)} ${L('blocked', 'bloqueado')} ${last ? ago(last.t) : ''}</span><span class="sp"></span><button class="btn sm" data-a="tkStart" data-id="${t.id}">${ic('play', 13)}${L('Resume', 'Reanudar')}</button>`,
    done: `<span class="when">${ic('check', 13)} ${t.doneAt ? (ymd(new Date(t.doneAt)) === tkey() ? L('today ', 'hoy ') + fTime(t.doneAt) : relDay(ymd(new Date(t.doneAt)))) : ''} · ${dur(t.spent || 0)}</span><span class="sp"></span><button class="btn sm ghost" data-a="tkReopen" data-id="${t.id}">${L('Reopen', 'Reabrir')}</button>`,
  }[t.status];
  const meta = [dueChip(t), ...(t.tags || []).slice(0, compact ? 1 : 3).map(g => `<span class="chip">#${esc(g)}</span>`)].filter(Boolean).join('');
  return `<article class="tk ${t.status}" style="--pc:${p.c}" data-drag="${t.id}" data-flip="${t.id}" data-a="openTk2" data-id="${t.id}" tabindex="0" aria-label="${esc(tcode(t))} ${esc(t.title)}">
    <div class="th"><span class="code">${esc(tcode(t))}</span><span class="ty">${ic(ty.ic, 13)}${nm(ty)}</span><span class="pri" title="${L(`${p.n} priority`, `Prioridad ${p.es.toLowerCase()}`)}"><i></i>${p.s}${compact ? '' : ' · ' + nm(p)}</span></div>
    <div class="tear"></div>
    <div class="tt">${esc(t.title) || `<span class="faint">${L('Untitled', 'Sin título')}</span>`}</div>
    ${t.desc && !compact && t.status !== 'done' ? `<div class="ds">${esc(t.desc)}</div>` : ''}
    ${t.status === 'blocked' && t.blockedReason ? `<div class="ds" style="color:#d9a6f7">${esc(t.blockedReason)}</div>` : ''}
    ${meta ? `<div class="mt">${meta}</div>` : ''}
    ${cl.length && t.status !== 'done' ? `<div class="cl">${ic('task', 14)}<span>${cd}/${cl.length}</span><div class="bar thin"><i style="width:${cd / cl.length * 100}%"></i></div></div>` : ''}
    <div class="ft">${foot}</div>
  </article>`;
}
function rework(msg, icn) { save(); flip(document.body, () => refresh('wbody', 'wkpi', 'whead', 'worknow')); if (msg) toast(msg, icn); }
A.wView = el => { S.work.view = el.dataset.v; save(); A.segPick(el); setTimeout(() => { refresh('wbody'); enter($('[data-part="wbody"]')); }, 120); };
A.wType = el => { S.work.type = el.dataset.v; save(); A.segPick(el); flip(document.body, () => refresh('wbody')); };
CH.wSort = el => { S.work.sort = el.value; save(); flip(document.body, () => refresh('wbody')); };
IN.wSearch = el => { U.wq = el.value; clearTimeout(U.wqT); U.wqT = setTimeout(() => flip(document.body, () => refresh('wbody')), 120); };
A.wAllDone = () => { S.work.showAllDone = !S.work.showAllDone; save(); flip(document.body, () => refresh('wbody')); };
A.newTk = () => openTicket(null);
A.openTk2 = el => openTicket(el.dataset.id);
A.tkStart = el => { const t = tkById(el.dataset.id); setStatus(t, 'doing'); rework(L(`Started ${tcode(t)}`, `${tcode(t)} en marcha`), 'play'); };
A.tkPause = el => { const t = tkById(el.dataset.id); setStatus(t, 'todo'); rework(L(`${tcode(t)} paused · ${dur(t.spent)} tracked`, `${tcode(t)} en pausa · ${dur(t.spent)} registrados`), 'pause'); };
A.tkDone = el => { const t = tkById(el.dataset.id); setStatus(t, 'done'); rework(L(`${tcode(t)} done in ${dur(t.spent)}`, `${tcode(t)} hecho en ${dur(t.spent)}`), 'check'); };
A.tkReopen = el => { const t = tkById(el.dataset.id); setStatus(t, 'todo'); rework(L(`${tcode(t)} is back in the queue`, `${tcode(t)} vuelve a la cola`), 'reset'); };
DROP.work = (id, st, ids) => {
  const t = tkById(id); if (!t) return; const was = t.status;
  if (st !== t.status) setStatus(t, st);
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
  openSheet(sheetHTML(), sh => setTimeout(() => { if (SH?.isNew) $('#tkTitle')?.focus(); }, 350));
}
function drawSheet() { const sh = $('#sheet'); if (!sh || !SH) return; const b = $('.sh-b', sh), sc = b?.scrollTop || 0, fid = document.activeElement?.id; sh.innerHTML = sheetHTML(); initSegs(sh, segStates, false); $('.sh-b', sh).scrollTop = sc; if (fid) document.getElementById(fid)?.focus(); }
function sheetHTML() {
  const { t, isNew } = SH, cl = t.checklist || [], cd = cl.filter(c => c.done).length;
  const seg = (id, f, opts) => `<div class="seg" id="${id}" style="flex-wrap:wrap">${opts.map(([v, n]) => `<button type="button" class="${String(t[f]) === String(v) ? 'on' : ''}" data-a="tkSeg" data-f="${f}" data-v="${v}">${n}</button>`).join('')}</div>`;
  const fmtLog = l => ({ created: L('Created', 'Creado'), doing: L('Started', 'Empezado'), todo: L('Back to queue', 'Vuelta a la cola'), blocked: L('Blocked', 'Bloqueado'), done: L('Done', 'Hecho') }[l.s] || l.s);
  return `<div class="sh-h"><span class="mono" style="font-size:13px;color:var(--ink2);font-weight:600">${esc(tcode(t))}</span><span class="chip ${t.status === 'doing' ? 'blue' : t.status === 'done' ? 'acc' : t.status === 'blocked' ? 'purple' : ''}">${nm(STATUS[t.status])}</span>
    ${t.status === 'doing' ? `<span class="mono" style="font-size:13px;color:#7cc0ff" data-timer="${t.id}"><span>${hms(spentMs(t))}</span></span>` : ''}
    <span style="flex:1"></span>${isNew ? '' : `<button class="btn sm ic ghost" data-a="tkMenu" aria-label="${L('More', 'Más')}">${ic('more', 18)}</button>`}<button class="btn sm ic ghost" data-a="closeSheet" aria-label="${L('Close', 'Cerrar')}">${ic('x', 18)}</button></div>
  <div class="sh-b">
    <input class="ttl-in" id="tkTitle" placeholder="${L('What needs doing?', '¿Qué hay que hacer?')}" value="${esc(t.title)}" data-inp="tkF" data-f="title" maxlength="200" aria-label="${L('Title', 'Título')}">
    <textarea class="in" id="tkDesc" rows="4" placeholder="${L('Details, acceptance criteria, links…', 'Detalles, criterios de aceptación, enlaces…')}" data-inp="tkF" data-f="desc" aria-label="${L('Description', 'Descripción')}">${esc(t.desc)}</textarea>
    <div class="fld"><span>${L('Status', 'Estado')}</span>${seg('segTkS', 'status', ['todo', 'doing', 'blocked', 'done'].map(k => [k, nm(STATUS[k])]))}</div>
    ${t.status === 'blocked' ? `<label class="f">${L('Blocked by', 'Bloqueado por')}<input class="in" id="tkBlk" value="${esc(t.blockedReason || '')}" placeholder="${L('Who or what are you waiting for?', '¿A quién o qué estás esperando?')}" data-inp="tkF" data-f="blockedReason"></label>` : ''}
    <div class="fld"><span>${L('Priority', 'Prioridad')}</span>${seg('segTkP', 'priority', Object.entries(PRI).map(([k, p]) => [k, `<i style="width:8px;height:8px;border-radius:50%;background:${p.c}"></i>${nm(p)}`]))}</div>
    <div class="fld"><span>${L('Type', 'Tipo')}</span>${seg('segTkT', 'type', Object.entries(TYPES).map(([k, v]) => [k, ic(v.ic, 14) + nm(v)]))}</div>
    <div class="grid2"><label class="f">${L('Reference', 'Referencia')}<input class="in" id="tkRef" value="${esc(t.ref || '')}" placeholder="${TYPES[t.type].p}-${t.num}" data-inp="tkF" data-f="ref"></label>
      <label class="f">${L('Due date', 'Vencimiento')}<input class="in" type="date" id="tkDue" value="${t.due || ''}" data-ch="tkF" data-f="due"></label></div>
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
function shChanged(redraw) { if (!SH) return; if (!SH.isNew) { save(); clearTimeout(shT); shT = setTimeout(() => flip(document.body, () => refresh('wbody', 'wkpi', 'whead', 'worknow')), 250); } if (redraw) drawSheet(); }
IN.tkF = el => { if (!SH) return; SH.t[el.dataset.f] = el.value; shChanged(false); };
CH.tkF = el => { if (!SH) return; const f = el.dataset.f; SH.t[f] = f === 'tags' ? el.value.split(',').map(s => s.trim().replace(/^#/, '')).filter(Boolean) : el.value; shChanged(false); };
A.tkSeg = el => {
  if (!SH) return; const { f, v } = el.dataset, t = SH.t;
  if (f === 'status') { if (SH.isNew) t.status = v; else setStatus(t, v); }
  else if (f === 'priority') t.priority = +v;
  else if (f === 'type') { if (SH.isNew || !t.ref) { if (t.type !== v) { S.seq[v] = (S.seq[v] || 0) + 1; t.num = S.seq[v]; } } t.type = v; }
  A.segPick(el); setTimeout(() => shChanged(true), 380);
};
A.tkClTog = el => { const c = SH.t.checklist[+el.dataset.i]; c.done = !c.done; shChanged(true); pop($(`[data-a="tkClTog"][data-i="${el.dataset.i}"]`)); };
A.tkClDel = el => { SH.t.checklist.splice(+el.dataset.i, 1); shChanged(true); };
IN.tkClTxt = el => { SH.t.checklist[+el.dataset.i].t = el.value; shChanged(false); };
F.tkCl = (f, d) => { if (!d.t?.trim()) return; (SH.t.checklist ||= []).push({ id: uid(), t: d.t.trim(), done: false }); shChanged(true); setTimeout(() => $('#tkClIn')?.focus(), 0); };
A.tkCreate = () => {
  const t = SH.t; if (!t.title.trim()) { $('#tkTitle').focus(); $('#tkTitle').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 300 }); return; }
  const st = t.status; t.status = 'todo'; t.order = Math.min(0, ...S.tickets.map(x => x.order)) - 1;
  if (st !== 'todo') setStatus(t, st);
  S.tickets.push(t); save(); SH = null; closeSheet();
  const msg = L(`${tcode(t)} created`, `${tcode(t)} creado`);
  if (cur === 'work') setTimeout(() => rework(msg, 'ticket'), 200); else toast(msg, 'ticket');
};
A.tkDelete = () => { const t = SH.t; snapshot(); S.tickets = S.tickets.filter(x => x !== t); SH = null; closeSheet(); setTimeout(() => { rework(); toast(L(`${tcode(t)} deleted`, `${tcode(t)} borrado`), 'trash', { undo: true }); }, 150); };
A.tkMenu = el => menu(el, [
  { ic: 'plus', t: L('Duplicate', 'Duplicar'), fn: () => { const src = JSON.parse(JSON.stringify(SH.t)); delete src.num; delete src.ref; const c = newTicket({ ...src, id: uid(), status: 'todo', spent: 0, timerStart: null, doneAt: null, startedAt: null, createdAt: Date.now(), log: [{ t: Date.now(), s: 'created' }], title: SH.t.title + L(' (copy)', ' (copia)') }); S.tickets.push(c); save(); closeSheet(); setTimeout(() => rework(L(`Duplicated as ${tcode(c)}`, `Duplicado como ${tcode(c)}`), 'plus'), 200); } },
  { ic: 'file', t: L('Copy code & title', 'Copiar código y título'), fn: () => { navigator.clipboard?.writeText(`${tcode(SH.t)} — ${SH.t.title}`).then(() => toast(L('Copied to clipboard', 'Copiado al portapapeles')), () => toast(L('Clipboard not available', 'Portapapeles no disponible'), 'info')); } },
  '-',
  { ic: 'trash', t: L('Delete ticket', 'Borrar ticket'), fn: () => A.tkDelete() },
]);
