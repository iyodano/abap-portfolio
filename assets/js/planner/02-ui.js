/* ================= registries ================= */
const PAGES = {};      // id -> {t, ic, render(), mount?()}
const P = {};          // part renderers: name -> () => html (root element carries data-part)
const A = {};          // click actions: data-a
const CH = {};         // change handlers: data-ch
const IN = {};         // input handlers: data-inp
const F = {};          // form submit handlers: form[data-f]
const DROP = {};       // drag & drop handlers by group
const DRAW = {};       // size-aware charts: [data-fn] -> DRAW[fn](el, first)
const NAV = ['home', 'work', 'planner', 'finance', 'notes', 'gym'];
let cur = null;
const U = { sel: null, calM: null, wxBusy: false };   // ephemeral UI state

/* ================= theme + background ================= */
function applyTheme() {
  const a = accentOf(S.profile.accent), r = document.documentElement.style;
  r.setProperty('--acc', a[0]); r.setProperty('--acc-rgb', a[1]); r.setProperty('--on-acc', a[2]);
  if (typeof mountBg === 'function') mountBg();
}
function scene() {
  const W = 1600, H = 900;
  const ridge = (base, amp, seed, step) => {
    const r = rng(seed), p = [r() * 6, r() * 6, r() * 6], pts = [];
    for (let x = -20; x <= W + 20; x += step) {
      const n = .5 * Math.sin(x * .0042 + p[0]) + .32 * Math.sin(x * .011 + p[1]) + .18 * Math.sin(x * .029 + p[2]) + (r() - .5) * .12;
      pts.push(`${x.toFixed(0)},${(base - amp * n).toFixed(1)}`);
    }
    return `M-20,${H} L${pts.join(' L')} L${W + 20},${H} Z`;
  };
  const r = rng(11);
  const stars = Array.from({ length: 150 }, (_, i) => `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * 480).toFixed(0)}" r="${(.3 + r() * .9).toFixed(2)}" fill="#fff" opacity="${(.12 + r() * .55).toFixed(2)}"${i % 9 === 0 ? ` class="tw" style="animation-delay:${(r() * 6).toFixed(1)}s"` : ''}/>`).join('');
  return `<div class="aurora"></div><div class="moon"></div><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs>
    <linearGradient id="m1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121826"/><stop offset="1" stop-color="#06080d"/></linearGradient>
    <linearGradient id="m2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0f18"/><stop offset="1" stop-color="#040508"/></linearGradient>
    <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa6d8" stop-opacity="0"/><stop offset=".6" stop-color="#8fa6d8" stop-opacity=".06"/><stop offset="1" stop-color="#8fa6d8" stop-opacity="0"/></linearGradient>
    <radialGradient id="moonglow"><stop offset="0" stop-color="#dfe8ff" stop-opacity=".22"/><stop offset="1" stop-color="#dfe8ff" stop-opacity="0"/></radialGradient>
    <mask id="cres"><rect width="${W}" height="${H}" fill="#fff"/><circle cx="1068" cy="90" r="16" fill="#000"/></mask>
  </defs>
  <g>${stars}</g>
  <path d="${ridge(560, 150, 3, 22)}" fill="url(#m1)" opacity=".95"/>
  <rect x="0" y="520" width="${W}" height="200" fill="url(#fog)"/>
  <path d="${ridge(680, 95, 8, 18)}" fill="url(#m2)"/>
  <rect x="0" y="650" width="${W}" height="160" fill="url(#fog)" opacity=".7"/>
  <path d="${ridge(790, 55, 15, 14)}" fill="#030406"/>
  </svg>`;
}

/* ================= shell ================= */
function greet() { const h = new Date().getHours(); return LANG === 'es' ? (h >= 5 && h < 13 ? 'Buenos días' : h >= 13 && h < 21 ? 'Buenas tardes' : 'Buenas noches') : (h >= 5 && h < 12 ? 'Good morning' : h >= 12 && h < 20 ? 'Good afternoon' : 'Good evening'); }
const pt = k => L(PAGES[k].t, PAGES[k].es);   // page title in the current language
const initials = () => (S.profile.name || '').trim().split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
const greetName = () => `${greet()}${firstName() ? ', ' + firstName() : ''}`;
const firstName = () => (S.profile.name || '').split(/\s+/)[0];
/* every section has its own colour (iOS Settings style): rail icon, page badge and card icons */
const PTONE = { home: 'var(--acc)', work: '#0A84FF', planner: '#7D7AFF', finance: '#FFB340', notes: '#FFD60A', gym: '#FF375F', settings: '#8E8E93' };
const LIGHT_TONES = ['#FFD60A', '#FFB340', '#63E6BE', '#64D2FF', '#40C8E0', '#AC8E68'];
const toneInk = c => LIGHT_TONES.includes(c) ? '#141414' : '#fff';
function decoratePh(root) {
  $$('.ph', root).forEach(ph => { const d = ph.firstElementChild; if (d && !d.querySelector('.pbadge')) d.insertAdjacentHTML('afterbegin', `<span class="pbadge" aria-hidden="true">${ic(PAGES[cur].ic, 24, '', 2)}</span>`); });
}
function shell() {
  mountBg();
  $('#rail').innerHTML = `<div class="pill"></div>
    <div class="logo" title="Daily Planner">${ic('logo', 22, '', 2)}</div>
    <nav>${NAV.map(k => `<button class="rb" data-go="${k}" aria-label="${pt(k)}" style="--tone:${PTONE[k]};--tink:${toneInk(PTONE[k])}">${ic(PAGES[k].ic, 21)}<span class="tip">${pt(k)}</span></button>`).join('')}</nav>
    <div class="sp"></div>
    <button class="rb rset" data-go="settings" aria-label="${pt('settings')}" style="--tone:${PTONE.settings}">${ic('settings', 21)}<span class="tip">${pt('settings')}</span></button>
    <button class="avatar" data-a="acctMenu" aria-label="${L('Account', 'Cuenta')}">${avatarHTML()}</button>`;
  $('#top').innerHTML = `<div class="crumb"><span id="greet"></span><span class="sep">/</span><b class="pg" id="crumbPg"></b></div>
    <div class="sp"></div>
    ${langSwitch('tb-lang')}
    <button class="syncp ${SY.status}" id="syncPill" data-a="acctMenu" aria-label="${L('Account and sync', 'Cuenta y sincronización')}"></button>
    <button class="search" data-a="palette" aria-label="${L('Search', 'Buscar')}">${ic('search', 17)}<span>${L('Search or jump to…', 'Buscar o ir a…')}</span><span class="kbd">⌘K</span></button>
    <button class="btn pri newb" data-a="newMenu" aria-label="${L('New', 'Nuevo')}">${ic('plus', 17, '', 2.2)}<span>${L('New', 'Nuevo')}</span></button>
    <button class="avatar tb-av" data-a="acctMenu" aria-label="${L('Account', 'Cuenta')}">${avatarHTML()}</button>`;
  syncUI();
}
function updateRail(instant) {
  const pill = $('#rail .pill');
  const target = $$(`#rail [data-go="${cur}"]`).find(b => b.classList.contains('rb') && b.offsetParent);
  $$('#rail .rb').forEach(b => b.classList.toggle('on', b.dataset.go === cur)); remBadge();
  document.documentElement.style.setProperty('--ptone', PTONE[cur] || 'var(--acc)');
  pill.style.opacity = target ? 1 : 0;
  if (target) slidePill(pill, target, innerWidth <= 760 ? 'x' : 'y', instant);
}
function updateCrumb() { $('#greet').textContent = greetName(); $('#crumbPg').textContent = PAGES[cur] ? pt(cur) : ''; }

/* ================= router + render ================= */
async function go(page, opts = {}) {
  // savings now lives inside Finance, as its second tab
  if (page === 'savings') { U.ftab = 'savings'; page = 'finance'; if (cur === 'finance') { render(false); enter($('#view')); return; } }
  if (!PAGES[page]) page = 'home';
  if (page === cur && !opts.force) return;
  closeOverlays();
  const v = $('#view'), prev = cur;
  cur = page; if (page !== 'home') U.hEdit = false; updateRail(opts.instant || !prev); updateCrumb();
  if (location.hash.slice(1) !== page) history.replaceState(null, '', '#' + page);
  if (prev && !reduced() && !opts.instant) {
    const tk = (U.navTok = (U.navTok || 0) + 1);
    await v.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-8px) scale(.995)' }], { duration: 160, easing: 'cubic-bezier(.4,0,1,1)' }).finished.catch(() => { });
    if (tk !== U.navTok) return;
  }
  render(true);
  scrollTo({ top: 0 });
}
function render(animate) {
  const v = $('#view'), fid = document.activeElement?.id, scroll = scrollY;
  const segs = segMemory();
  v.style.setProperty('--tone', PTONE[cur]); v.style.setProperty('--tink', toneInk(PTONE[cur]));
  v.innerHTML = PAGES[cur].render(); decoratePh(v);
  PAGES[cur].mount?.(v);
  initSegs(v, segs, animate); mountDraws(v, animate); masonry();
  if (animate) enter(v); else scrollTo({ top: scroll });
  if (fid) { const f = document.getElementById(fid); if (f && f !== document.body) f.focus({ preventScroll: true }); }
  updateCrumb(); tick();
}
/* re-render named parts in place (no entrance animation) */
function refresh(...names) {
  const fid = document.activeElement?.id; const segs = segMemory(); let hit = false;
  for (const n of names) {
    for (const el of $$(`[data-part="${n}"]`)) {
      if (!P[n]) continue; hit = true;
      const t = document.createElement('template'); t.innerHTML = P[n]().trim();
      const oldRings = $$('[data-ring]', el).map(c => c.getAttribute('stroke-dashoffset'));
      const sx = $$('.hscroll', el).map(e => e.scrollLeft);
      const nu = t.content.firstElementChild; if (el.dataset.w) { decorateWidget(nu, el.dataset.w); nu.style.gridRowEnd = el.style.gridRowEnd; } el.replaceWith(nu); $$('.hscroll', nu).forEach((e, i) => { if (sx[i]) e.scrollLeft = sx[i]; }); if (nu.classList.contains('ph')) decoratePh(nu.parentElement); initSegs(nu, segs, false); mountDraws(nu, false);
      // progress rings glide from their old value to the new one
      if (!reduced()) $$('[data-ring]', nu).forEach((c, i) => { const o = oldRings[i], v = c.getAttribute('stroke-dashoffset'); if (o != null && o !== v) c.animate([{ strokeDashoffset: o }, { strokeDashoffset: v }], { duration: 750, easing: CB }); });
    }
  }
  if (fid) { const f = document.getElementById(fid); if (f) f.focus({ preventScroll: true }); }
  masonry(); tick(); return hit;
}
/* charts drawn at their real pixel size, redrawn on resize */
const ROS = new Set();
function mountDraws(root, animate) {
  ROS.forEach(o => { if (!o.el.isConnected) { o.disconnect(); ROS.delete(o); } });
  const els = root.matches?.('[data-fn]') ? [root] : []; els.push(...$$('[data-fn]', root));
  els.forEach(el => {
    let first = animate; let lastW = 0;
    const ro = new ResizeObserver(() => { const w = el.clientWidth; if (!w || w === lastW) return; lastW = w; DRAW[el.dataset.fn]?.(el, first); first = false; });
    ro.el = el; ro.observe(el); ROS.add(ro);
  });
}
/* segmented controls with the same stretchy thumb */
const segStates = new Map();
function segMemory() { return segStates; }
function initSegs(root, mem, instant) {
  const all = root.matches?.('.seg[id]') ? [root] : [];
  all.push(...$$('.seg[id]', root));
  all.forEach(sg => {
    let th = $('.thumb', sg); if (!th) { th = document.createElement('i'); th.className = 'thumb'; sg.prepend(th); }
    const on = $('button.on', sg); if (!on) { th.style.opacity = 0; return; }
    const prev = mem.get(sg.id);
    if (prev && !instant) { th._st = prev; th._ready = true; th.style.transform = `translate(${prev.l}px,${prev.t}px)`; th.style.width = (prev.r - prev.l) + 'px'; th.style.height = (prev.b - prev.t) + 'px'; }
    requestAnimationFrame(() => { slidePill(th, on, 'x', !prev || instant); mem.set(sg.id, th._st); });
  });
}

/* ================= overlays ================= */
let scrimEl = null;
function scrim(onClick) {
  if (!scrimEl) { scrimEl = document.createElement('div'); scrimEl.className = 'scrim'; document.body.appendChild(scrimEl); }
  scrimEl.onclick = onClick; requestAnimationFrame(() => scrimEl.classList.add('on'));
}
function unscrim() { if (scrimEl) { const s = scrimEl; scrimEl = null; s.classList.remove('on'); setTimeout(() => s.remove(), 300); } }
function modal(title, body, { wide = false, onSubmit, onMount, submit = L('Save', 'Guardar'), extra = '' } = {}) {
  closeOverlays();
  const m = document.createElement('div'); m.id = 'modal'; m.className = 'glass' + (wide ? ' wide' : ''); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
  m.innerHTML = `<h2>${esc(title)}</h2><form novalidate>${body}<div class="row end" style="margin-top:6px">${extra}<span style="flex:1"></span><button type="button" class="btn ghost" data-a="closeModal">${L('Cancel', 'Cancelar')}</button><button class="btn pri">${esc(submit)}</button></div></form>`;
  document.body.appendChild(m); scrim(closeModal);
  const f = $('form', m);
  f.onsubmit = e => { e.preventDefault(); const r = onSubmit?.(Object.fromEntries(new FormData(f)), f); if (r !== false) closeModal(); };
  onMount?.(m); initSegs(m, new Map(), true);
  if (!reduced()) m.animate([{ opacity: 0, transform: 'scale(.94)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 420, easing: CB });
  setTimeout(() => $('input:not([type=hidden]),textarea,select', m)?.focus(), 60);
  return m;
}
function closeModal() {
  const m = $('#modal'); if (!m) return; m.id = ''; unscrim(); try { m._onClose?.(); } catch (e) { console.warn(e); }
  if (reduced()) return m.remove();
  m.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], { duration: 180, easing: 'ease-in' }).finished.then(() => m.remove());
}
A.closeModal = closeModal;
function openSheet(html, onMount) {
  closeMenus(); closePalette();
  let sh = $('#sheet'); if (!sh) { sh = document.createElement('aside'); sh.id = 'sheet'; sh.className = 'glass'; document.body.appendChild(sh); }
  sh.innerHTML = html; onMount?.(sh); initSegs(sh, new Map(), true);
  scrim(closeSheet); requestAnimationFrame(() => sh.classList.add('on'));
}
function closeSheet() { const sh = $('#sheet'); if (!sh || !sh.classList.contains('on')) return; sh.classList.remove('on'); unscrim(); sheetClosed?.(); }
let sheetClosed = null;
A.closeSheet = closeSheet;
function closeMenus() { $$('.menu').forEach(m => m.remove()); }
function closeOverlays() { closeModal(); closeSheet(); closeMenus(); closePalette(); if (typeof closeNotes === 'function') closeNotes(); }
function menu(anchor, items) {
  closeMenus();
  const m = document.createElement('div'); m.className = 'menu glass';
  m.innerHTML = items.map((it, i) => it === '-' ? '<hr>' : it.h ? `<div class="mh">${it.dot ? `<i class="sd ${it.dot}"></i>` : ''}<b>${esc(it.h)}</b>${it.s ? `<small>${esc(it.s)}</small>` : ''}</div>` : `<button data-mi="${i}"${it.on ? ' class="on"' : ''}>${it.c ? `<i class="mdot" style="background:${it.c}"></i>` : ic(it.ic, 17)}<span>${esc(it.t)}</span>${it.on ? ic('check', 15, 'mck', 2.4) : ''}</button>`).join('');
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect(), mw = m.offsetWidth, mh = m.offsetHeight;
  let x = Math.min(r.right - mw, innerWidth - mw - 10); x = Math.max(10, x);
  let y = r.bottom + 8; if (y + mh > innerHeight - 10) y = r.top - mh - 8;
  m.style.left = x + 'px'; m.style.top = y + 'px';
  m.onclick = e => { const b = e.target.closest('[data-mi]'); if (!b) return; closeMenus(); items[+b.dataset.mi].fn(); };
  if (!reduced()) m.animate([{ opacity: 0, transform: 'translateY(-6px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: CB });
  setTimeout(() => addEventListener('pointerdown', function off(e) { if (!m.contains(e.target)) { m.remove(); removeEventListener('pointerdown', off); } }), 0);
}
function toast(msg, icn = 'check', o = {}) {
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `${ic(icn, 18)}<span>${esc(msg)}</span>${o.undo ? `<button class="btn sm">${L('Undo', 'Deshacer')}</button>` : ''}`;
  $('#toasts').appendChild(t);
  if (o.undo) $('button', t).onclick = () => { undo(); kill(); };
  const kill = () => { if (!t.isConnected) return; t.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(8px) scale(.96)' }], { duration: 220 }).finished.then(() => t.remove()); };
  if (!reduced()) t.animate([{ opacity: 0, transform: 'translateY(14px) scale(.96)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 420, easing: CB });
  setTimeout(kill, o.undo ? 6000 : 3200);
}
/* a small burst of confetti from an element, for things worth celebrating */
function confetti(from) {
  if (reduced()) return;
  const r = from?.getBoundingClientRect ? from.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 };
  const x = r.left + r.width / 2, y = r.top + r.height / 2, cols = ['#30D158', '#0A84FF', '#FFD60A', '#FF375F', '#BF5AF2', '#FF9F0A', '#64D2FF'];
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true'); document.body.appendChild(box);
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('i'), a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 170, w = 5 + Math.random() * 5;
    p.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${w * (Math.random() < .35 ? 1 : 1.8)}px;margin:${-w / 2}px 0 0 ${-w / 2}px;background:${cols[i % cols.length]};border-radius:${Math.random() < .35 ? '50%' : '2px'}`;
    box.appendChild(p);
    const dx = Math.cos(a) * v, dy = Math.sin(a) * v - 110;
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(${Math.random() * 540 - 270}deg)`, opacity: 1, offset: .5 }, { transform: `translate(${dx * 1.25}px,${dy + 240}px) rotate(${Math.random() * 900 - 450}deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
  }
  setTimeout(() => box.remove(), 2100);
}
function pop(el) { if (el && !reduced()) el.animate([{ transform: 'scale(.7)' }, { transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 420, easing: CB }); }

/* ================= command palette ================= */
let palIdx = 0, palItems = [];
function closePalette() { const p = $('#pal'); if (p) { p.remove(); unscrim(); } }
function palette() {
  closeOverlays();
  const p = document.createElement('div'); p.id = 'pal'; p.className = 'glass';
  p.innerHTML = `<div class="pi">${ic('search', 20)}<input id="palIn" placeholder="${L('Jump to a page, run an action or find a ticket…', 'Ve a una página, haz una acción o busca un ticket…')}" autocomplete="off"><span class="kbd">esc</span></div><div class="pl"></div>`;
  document.body.appendChild(p); scrim(closePalette);
  const inp = $('#palIn'); inp.oninput = () => { palIdx = 0; palDraw(inp.value); }; palDraw('');
  inp.onkeydown = e => {
    if (e.key === 'ArrowDown') { palIdx = Math.min(palIdx + 1, palItems.length - 1); palDraw(inp.value, true); e.preventDefault(); }
    if (e.key === 'ArrowUp') { palIdx = Math.max(palIdx - 1, 0); palDraw(inp.value, true); e.preventDefault(); }
    if (e.key === 'Enter') { const it = palItems[palIdx]; if (it) { closePalette(); it.fn(); } }
  };
  if (!reduced()) p.animate([{ opacity: 0, transform: 'translateY(-10px) scale(.97)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 380, easing: CB });
  setTimeout(() => inp.focus(), 20);
}
function palDraw(q, keep) {
  const ql = q.trim().toLowerCase();
  const base = [
    ...[...NAV, 'settings'].map(k => ({ g: L('Go to', 'Ir a'), ic: PAGES[k].ic, t: pt(k), fn: () => go(k) })),
    ...[['check', L('Add a task or appointment', 'Añadir una tarea o cita'), () => itemModal()],
      ['cal', L('Open today hour by hour', 'Ver hoy por horas'), () => go('planner').then(() => openDay(tkey()))],
      ['flag', L('New goal for the month or year', 'Nueva meta del mes o del año'), () => goalModal()],
      ['ticket', L('New ticket', 'Nuevo ticket'), () => { go('work').then(() => openTicket(null)); }],
      ['wallet', L('Log an expense', 'Apuntar un gasto'), () => txModal('exp')],
      ['trend', L('Log income', 'Apuntar un ingreso'), () => txModal('inc')],
      ['gym', L('Log a workout', 'Registrar un entreno'), () => workoutModal()],
      ['coins', L('New savings goal', 'Nueva meta de ahorro'), () => savingsModal()],
      ['clock', L('Start a focus session', 'Empezar una sesión de foco'), () => { go('home').then(() => focusStart()); }],
      ['spark', L('Another quote', 'Otra frase'), () => { go('home').then(() => A.nextQuote()); }],
      ['board', L('Customize the home screen', 'Personalizar la pantalla principal'), () => { go('home').then(() => A.hEdit()); }],
      ['info', LANG === 'es' ? 'Switch to English' : 'Cambiar a español', () => setLang(LANG === 'es' ? 'en' : 'es')]].map(([i, t, fn]) => ({ g: L('Actions', 'Acciones'), ic: i, t, fn })),
  ];
  const tks = S.tickets.map(t => ({ g: 'Tickets', ic: TYPES[t.type].ic, t: `${tcode(t)}  ${t.title}`, k: `${t.desc} ${(t.tags || []).join(' ')}`, s: nm(STATUS[t.status]), fn: () => go('work').then(() => openTicket(t.id)) }));
  palItems = (ql ? [...base, ...tks].filter(x => ql.split(/\s+/).every(w => `${x.t} ${x.k || ''}`.toLowerCase().includes(w))) : base).slice(0, 40);
  let g = ''; const pl = $('#pal .pl');
  pl.innerHTML = palItems.map((x, i) => { const h = x.g !== g ? `<div class="pg">${x.g}</div>` : ''; g = x.g; return `${h}<div class="po${i === palIdx ? ' on' : ''}" data-pi="${i}">${ic(x.ic, 18)}<span>${esc(x.t)}</span>${x.s ? `<small>${esc(x.s)}</small>` : ''}</div>`; }).join('') || `<div class="empty">${L('Nothing found', 'Sin resultados')}</div>`;
  pl.onclick = e => { const o = e.target.closest('[data-pi]'); if (o) { closePalette(); palItems[+o.dataset.pi].fn(); } };
  if (keep) $('.po.on', pl)?.scrollIntoView({ block: 'nearest' });
}
A.palette = palette;
A.newMenu = el => menu(el, [
  { ic: 'check', t: L('Task', 'Tarea'), fn: () => itemModal({ k: 'task' }) },
  { ic: 'cal', t: L('Appointment', 'Cita'), fn: () => itemModal(evDefaults()) },
  { ic: 'flag', t: L('Goal (month or year)', 'Meta (del mes o del año)'), fn: () => goalModal() },
  '-',
  { ic: 'ticket', t: L('Work ticket', 'Ticket de trabajo'), fn: () => go('work').then(() => openTicket(null)) },
  '-',
  { ic: 'wallet', t: L('Expense', 'Gasto'), fn: () => txModal('exp') },
  { ic: 'trend', t: L('Income', 'Ingreso'), fn: () => txModal('inc') },
  { ic: 'coins', t: L('Savings goal', 'Meta de ahorro'), fn: () => savingsModal() },
  '-',
  { ic: 'note', t: L('Note', 'Nota'), fn: () => A.pnNew() },
  '-',
  { ic: 'gym', t: L('Workout', 'Entreno'), fn: () => workoutModal() },
  { ic: 'scale', t: L('Bodyweight', 'Peso corporal'), fn: () => weightModal() },
]);

/* ================= drag & drop (pointer based, with lift + FLIP) ================= */
/* ---------- home widgets in tidy bands ----------
   Widgets go left to right in their saved order and make bands that always fill the width (a band that can't be
   filled spreads the missing width over its narrowest widgets). Under a widget shorter than its neighbours, the next
   widgets of the same width stack up while that evens the band out. Then every column stretches to the band's bottom
   (the extra shared by the widgets in it), so each band ends on one straight line and every gap is the same.
   Heights are each widget's own content, measured at the width it gets. The grid has 2px rows; positions are explicit.
   Laid out after each render and refresh, when the window changes width and when a widget grows. ---------- */
const MROW = 2;
const HL = { raf: 0, sig: '' };
const masonryRO = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (!HL.raf) HL.raf = requestAnimationFrame(() => { HL.raf = 0; masonry(); }); }) : null;
/* the width a widget asks for, in twelfths, as the screen allows (same steps as the CSS) */
function wantSpan(el) {
  const z = (el.className.match(/\bw-(s|m|l|xl|f)\b/) || [])[1] || 'm', vw = innerWidth;
  if (vw <= 760) return 12;
  if (vw <= 980) return { s: 6, m: 6, l: 12, xl: 12, f: 12 }[z];
  if (vw <= 1280) return { s: 6, m: 6, l: 6, xl: 12, f: 12 }[z];
  return { s: 3, m: 4, l: 6, xl: 8, f: 12 }[z];
}
function bandLayout(g) {
  const els = $$(':scope > *', g).filter(e => !e.hidden && !e.classList.contains('dragghost') && getComputedStyle(e).display !== 'none');
  if (!els.length) return;
  const C = 12, gap = parseFloat(getComputedStyle(g).columnGap) || 16, gR = Math.round(gap / MROW);
  g.classList.add('mz');                                   // measuring: widgets as tall as their content
  const hc = new Map(), hAt = (it, s) => { const k = it.el; let m = hc.get(k); if (!m) hc.set(k, m = {}); if (m[s] == null) { it.el.style.gridColumn = `1 / span ${s}`; it.el.style.gridRow = 'auto'; m[s] = Math.ceil(it.el.offsetHeight / MROW); } return m[s]; };
  const rest = els.map(el => ({ el, span: wantSpan(el) })), place = [];
  let y = 0;
  while (rest.length) {
    /* 1. the band: in order, then whatever of the next few still fits the width */
    const row = [rest.shift()]; let w = row[0].span;
    while (w < C) { const k = rest.findIndex((it, i) => i < 4 && it.span <= C - w); if (k < 0) break; row.push(rest.splice(k, 1)[0]); w += row.at(-1).span; }
    while (w < C) { row.reduce((a, it) => it.span < a.span ? it : a).span++; w++; }      // fill the width, narrowest first
    let x = 0; const cols = row.map(it => { const c = { x, span: it.span, items: [it], h: hAt(it, it.span) }; x += it.span; return c; });
    /* 2. even it out: stack the next widgets (as wide as the column or narrower, then widened) under any column,
       one move at a time, while that leaves less empty space in the band */
    // squared, so one card stretched a lot counts worse than two stretched a little
    const empty = (hs, H) => cols.reduce((a, c, j) => a + (H - hs[j]) ** 2 * c.span, 0);
    for (let guard = 0; guard < 16 && cols.length > 1; guard++) {
      const hs = cols.map(c => c.h), H = Math.max(...hs), cur = empty(hs, H);
      if ((H - Math.min(...hs)) * MROW < 24) break;
      let best = null;
      cols.forEach((c, j) => rest.forEach((it, i) => {
        if (i >= 6 || it.span > c.span) return;
        const nh = c.h + gR + hAt(it, c.span), hs2 = hs.map((h, q) => q === j ? nh : h), H2 = Math.max(H, nh), area = empty(hs2, H2);
        const score = area * (1 + (it.span < c.span ? .15 : 0) + i * .04);           // keep widths and order when it's close
        if (area < cur && (!best || score < best.score)) best = { c, i, nh, score };
      }));
      if (!best) break;
      const it = rest.splice(best.i, 1)[0]; it.span = best.c.span; best.c.items.push(it); best.c.h = best.nh;
    }
    /* 3. every column ends on the band's bottom: the extra is shared by its widgets */
    const H = Math.max(...cols.map(c => c.h));
    for (const c of cols) {
      let extra = H - c.h, top = y; const n = c.items.length;
      c.items.forEach((it, i) => { const add = Math.floor(extra / (n - i)); extra -= add; const h = hAt(it, c.span) + add; place.push([it.el, c.x, c.span, top, h]); top += h + gR; });
    }
    y += H + gR;
  }
  g.classList.remove('mz');
  for (const [el, x, sp, top, h] of place) { el.style.gridColumn = `${x + 1} / span ${sp}`; el.style.gridRow = `${top + 1} / span ${h}`; }
}
function masonry() {
  $$('.hgrid').forEach(g => {
    if (masonryRO && !g._mro) { g._mro = 1; masonryRO.observe(g); }
    $$(':scope > *', g).forEach(el => { if (masonryRO && !el._mro) { el._mro = 1; masonryRO.observe(el); } });
    bandLayout(g);
  });
  // the Planner's day column follows you down the month, but only when all of it fits on screen
  $$('.pside').forEach(c => { if (masonryRO && !c._mro) { c._mro = 1; masonryRO.observe(c); } c.classList.toggle('stick', c.offsetHeight <= innerHeight - 104); });
}
const mFit = () => masonry();
const DR = { st: null, just: false };
function layoutRect(it) { const L = it.parentElement.getBoundingClientRect(); return { left: L.left + it.offsetLeft, top: L.top + it.offsetTop, width: it.offsetWidth, height: it.offsetHeight }; }
function initDrag() {
  addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const card = e.target.closest('[data-drag]'); if (!card) return;
    if (e.target.closest('button,input,select,textarea,a,label,[data-nodrag]')) return;
    const list = card.closest('[data-list]'); if (!list) return;
    const st = { card, home: list, x0: e.clientX, y0: e.clientY, id: card.dataset.drag, pid: e.pointerId, touch: e.pointerType === 'touch', started: false, armed: false };
    const lp = st.touch ? setTimeout(() => { st.armed = true; DR.st = st; navigator.vibrate?.(8); card.animate([{ transform: 'scale(1)' }, { transform: 'scale(.97)' }, { transform: 'scale(1)' }], { duration: 260 }); }, 280) : null;
    const move = ev => {
      if (ev.pointerId !== st.pid) return;
      const dx = ev.clientX - st.x0, dy = ev.clientY - st.y0;
      if (!st.started) {
        if (st.touch && !st.armed) { if (Math.hypot(dx, dy) > 8) end(); return; }
        if (!st.touch && Math.hypot(dx, dy) < 6) return;
        dragStart(st);
      }
      ev.preventDefault(); dragMove(st, ev);
    };
    const up = ev => { if (ev.pointerId !== st.pid) return; end(); if (st.started) dragDrop(st); };
    const end = () => { clearTimeout(lp); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!st.started) DR.st = null; };
    addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  addEventListener('touchmove', e => { if (DR.st && (DR.st.armed || DR.st.started)) e.preventDefault(); }, { passive: false });
  addEventListener('click', e => { if (DR.just) { e.stopPropagation(); e.preventDefault(); DR.just = false; } }, true);
}
function dragStart(st) {
  const c = st.card, r = c.getBoundingClientRect();
  st.dx = st.x0 - r.left; st.dy = st.y0 - r.top; st.started = true; DR.st = st;
  const g = c.cloneNode(true); g.classList.add('dragghost'); g.removeAttribute('data-flip');
  Object.assign(g.style, { width: r.width + 'px', height: r.height + 'px', left: 0, top: 0, transform: `translate(${r.left}px,${r.top}px)` });
  document.body.appendChild(g); st.g = g;
  st.cx = st.tx = r.left; st.cy = st.ty = r.top; st.tilt = 0; st.maxT = r.width > 260 ? 2.2 : 7; st.lift = r.width > 260 ? 1.03 : 1.08;
  if (!reduced()) {
    g.animate([{ scale: 1 }, { scale: st.lift }], { duration: 240, easing: CB, fill: 'forwards' });
    // follow the pointer with a little inertia, tilting towards where it's going
    const follow = () => {
      if (!st.g || st.dropping) return;
      st.cx += (st.tx - st.cx) * .34; st.cy += (st.ty - st.cy) * .34;
      st.tilt += (clamp((st.tx - st.cx) * .16, -st.maxT, st.maxT) - st.tilt) * .22;
      g.style.transform = `translate(${st.cx.toFixed(1)}px,${st.cy.toFixed(1)}px)`; g.style.rotate = st.tilt.toFixed(2) + 'deg';
      st.raf = requestAnimationFrame(follow);
    };
    st.raf = requestAnimationFrame(follow);
  }
  if (st.home.dataset.group === 'days') { st.h = r.height; c.classList.add('gone'); } else c.classList.add('dph');
  document.body.classList.add('dragging');
  st.lists = $$('[data-list]').filter(l => l.dataset.group === st.home.dataset.group);
  st.lastMove = 0;
}
function dragMove(st, ev) {
  st.tx = ev.clientX - st.dx; st.ty = ev.clientY - st.dy;
  if (reduced()) { st.cx = st.tx; st.cy = st.ty; st.g.style.transform = `translate(${st.tx}px,${st.ty}px)`; }
  st.vy = ev.clientY < 90 ? -14 : ev.clientY > innerHeight - 90 ? 14 : 0;
  if (st.vy && !st.scr) { const loop = () => { if (!st.vy || !DR.st) { st.scr = 0; return; } scrollBy(0, st.vy); st.scr = requestAnimationFrame(loop); }; st.scr = requestAnimationFrame(loop); }
  const over = st.lists.find(l => { const r = l.getBoundingClientRect(); return ev.clientX >= r.left - 8 && ev.clientX <= r.right + 8 && ev.clientY >= r.top - 14 && ev.clientY <= r.bottom + 14; });
  st.lists.forEach(l => l.classList.toggle('over', l === over && over !== st.home));
  if (!over) return;
  if (st.home.dataset.group === 'days') { st.over = over; return daySlot(st, over); }
  const items = $$(':scope > [data-drag]', over).filter(i => i !== st.card);
  let before = null; const lw = over.clientWidth;
  if (over.classList.contains('hgrid')) {                  // masonry: reading order isn't top-to-bottom, so go by the widget under the pointer
    const hit = items.find(it => { const r = layoutRect(it); return ev.clientX >= r.left && ev.clientX <= r.left + r.width && ev.clientY >= r.top && ev.clientY <= r.top + r.height; });
    if (!hit) { if (!items.length || ev.clientY > Math.max(...items.map(i => { const r = layoutRect(i); return r.top + r.height; }))) before = null; else return; }
    else { const r = layoutRect(hit), first = r.width > lw * .7 ? ev.clientY < r.top + r.height / 2 : ev.clientX < r.left + r.width / 2; before = first ? hit : hit.nextElementSibling === st.card ? st.card.nextElementSibling : hit.nextElementSibling; }
    return moveTo(st, over, before);
  }
  // side by side items: left half goes before; an item that fills the row (phones, wide widgets): top half goes before
  for (const it of items) { const r = layoutRect(it); if (ev.clientY < r.top) { before = it; break; } if (ev.clientY <= r.top + r.height && (r.width > lw * .7 ? ev.clientY < r.top + r.height / 2 : ev.clientX < r.left + r.width / 2)) { before = it; break; } }
  moveTo(st, over, before);
}
/* where a chip lands in a day of the month, the same order the month uses: gym without a time, tasks without a time,
   then everything with a time by the clock, then what's done, then deliveries */
const chipRank = g => { const t = (g.title || '').match(/^(\d\d:\d\d)/); return g.classList.contains('due') ? [4, ''] : g.classList.contains('dn2') ? [3, ''] : t ? [2, t[1]] : g.classList.contains('gym') ? [0, ''] : [1, '']; };
const rankCmp = (a, b) => a[0] - b[0] || a[1].localeCompare(b[1]);
function daySlot(st, over) {
  const me = chipRank(st.card), gis = $$(':scope > .gi', over).filter(g => g !== st.card);
  const nxt = gis.find(g => rankCmp(chipRank(g), me) > 0) || (gis.length ? gis[gis.length - 1].nextElementSibling : $('.dn', over)?.nextElementSibling) || null;
  let slot = st.slot;
  if (slot && slot.parentElement === over && slot.nextElementSibling === nxt) return;
  const cells = new Set([over, slot?.parentElement].filter(Boolean)), first = new Map();
  cells.forEach(c => $$(':scope > .gi, :scope > .more', c).forEach(e => first.set(e, e.getBoundingClientRect().top)));
  const fresh = !slot || slot.parentElement !== over;
  if (slot && fresh) { slot.remove(); slot = null; }
  if (!slot) { slot = document.createElement('div'); slot.className = 'gslot'; slot.style.setProperty('--t', getComputedStyle(st.card).getPropertyValue('--t')); slot.style.height = st.h + 'px'; }
  over.insertBefore(slot, nxt); st.slot = slot;
  if (reduced()) return;
  first.forEach((t, e) => { if (!e.isConnected) return; const d = t - e.getBoundingClientRect().top; if (Math.abs(d) > .5) e.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 260, easing: CB }); });
  if (fresh) slot.animate([{ height: '0px', opacity: 0, marginTop: '-4px' }, { height: st.h + 'px', opacity: 1, marginTop: '0px' }], { duration: 220, easing: CB });
}
function moveTo(st, over, before) {
  const same = st.card.parentElement === over && (before ? st.card.nextElementSibling === before : !$$(':scope > [data-drag]', over).some(i => i !== st.card && (st.card.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_FOLLOWING)));
  if (same) return;
  const now = performance.now(); if (now - st.lastMove < 70) return; st.lastMove = now;
  const conts = new Set([over, st.card.parentElement]);
  const first = new Map(); conts.forEach(cn => $$(':scope > [data-drag]', cn).forEach(i => first.set(i, i.getBoundingClientRect())));
  over.insertBefore(st.card, before);
  if (over.classList.contains('hgrid')) bandLayout(over);
  if (reduced()) return;
  first.forEach((f, i) => { const l = i.getBoundingClientRect(); const dx = f.left - l.left, dy = f.top - l.top; if (Math.abs(dx) + Math.abs(dy) > 1) i.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 320, easing: CB }); });
}
function dragDrop(st) {
  st.vy = 0; st.dropping = true; cancelAnimationFrame(st.raf);
  const days = st.home.dataset.group === 'days', list = days ? (st.over || st.home) : st.card.parentElement, ids = $$(':scope > [data-drag]', list).map(e => e.dataset.drag);
  if (days && !reduced()) return dropDay(st, list, ids);
  if (days) st.slot?.remove();
  const r = st.card.getBoundingClientRect();
  const fin = () => {
    st.g.remove(); st.card.classList.remove('dph', 'gone'); document.body.classList.remove('dragging');
    st.lists.forEach(l => l.classList.remove('over')); DR.st = null; DR.just = true; setTimeout(() => DR.just = false, 50);
    DROP[list.dataset.group]?.(st.id, list.dataset.list, ids);
  };
  if (reduced()) return fin();
  st.g.animate([{ transform: st.g.style.transform, scale: st.lift, rotate: st.g.style.rotate || '0deg' }, { transform: `translate(${r.left}px,${r.top}px)`, scale: 1, rotate: '0deg' }], { duration: 300, easing: CB, fill: 'forwards' }).onfinish = fin;
}
/* a task, appointment, delivery or gym session dropped on a day of the month: the data changes and the month redraws
   first, so the chip flies straight to where it really ends up (already in time order) while the others slide into place */
function dropDay(st, list, ids) {
  const g = st.g, [kind, from, xid] = st.id.split('|'), to = list.dataset.list;
  const first = new Map(); $$('.mgrid .gi[data-fk]').forEach(el => { if (el !== st.card) first.set(el.dataset.fk, el.getBoundingClientRect()); });
  document.body.classList.remove('dragging'); st.lists.forEach(l => l.classList.remove('over'));
  DR.st = null; DR.just = true; setTimeout(() => DR.just = false, 50);
  DROP.days(st.id, to, ids);
  const at = kind === 'g' && gymTypeOn(from) !== 'Rest' ? from : to;            // a gym session that couldn't move flies home
  const me = $(`.mgrid .gi[data-fk="${at}:${kind === 'g' ? 'gym' : xid}"]`);
  $$('.mgrid .gi[data-fk]').forEach(el => {
    if (el === me) return; const f = first.get(el.dataset.fk); if (!f) return;
    const r = el.getBoundingClientRect(), dx = f.left - r.left, dy = f.top - r.top;
    if (Math.abs(dx) + Math.abs(dy) > 1) el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 380, easing: CB });
  });
  if (!me) { g.animate([{ opacity: 1 }, { opacity: 0, scale: .85 }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).onfinish = () => g.remove(); return; }
  const r = me.getBoundingClientRect(); me.style.transition = 'none'; me.style.opacity = '0';
  g.animate([{ transform: g.style.transform, scale: st.lift, rotate: g.style.rotate || '0deg', width: g.style.width, height: g.style.height },
    { transform: `translate(${r.left}px,${r.top}px)`, scale: 1, rotate: '0deg', width: r.width + 'px', height: r.height + 'px' }],
    { duration: 460, easing: 'cubic-bezier(.2,1.3,.35,1)', fill: 'forwards' }).onfinish = () => {
    me.style.opacity = ''; g.remove(); requestAnimationFrame(() => requestAnimationFrame(() => { me.style.transition = ''; }));   // no fade: the ghost hands over in the same frame
    me.animate([{ filter: 'brightness(1.7)', scale: 1.06 }, { filter: 'none', scale: 1 }], { duration: 360, easing: CB });
  };
}

/* ================= live ticking ================= */
let lastDay = null;
function tick() {
  const now = new Date();
  $$('[data-clock]').forEach(e => { e.innerHTML = `${pad(now.getHours())}:${pad(now.getMinutes())}<small>${pad(now.getSeconds())}</small>`; });
  $$('[data-timer]').forEach(e => { const t = S.tickets.find(x => x.id === e.dataset.timer); if (t) e.lastChild.textContent = hms(spentMs(t)); });
  focusTick();
}
function heartbeat() {
  tick();
  const k = tkey();
  if (lastDay && k !== lastDay) { if (subsRun()) save(); U.sel = k; U.calM = ymk(today()); render(false); }
  lastDay = k;
  if (now10()) { $$('[data-prog]').forEach(e => { e.style.width = progValue(e.dataset.prog) + '%'; }); $$('[data-progt]').forEach(e => { e.textContent = Math.round(progValue(e.dataset.progt)) + '%'; }); updateCrumb(); }
}
let hb10 = 0; const now10 = () => (++hb10 % 10) === 0;
function progValue(kind) {
  const n = new Date();
  if (kind === 'day') return (n.getHours() * 60 + n.getMinutes()) / 1440 * 100;
  if (kind === 'month') return ((n.getDate() - 1) + (n.getHours() / 24)) / dim(n.getFullYear(), n.getMonth()) * 100;
  if (kind === 'week') { const ws = weekStartOf(n); return (n - ws) / (7 * 864e5) * 100; }
  return (doy(n) - 1 + n.getHours() / 24) / diy(n.getFullYear()) * 100;
}

/* ================= global events ================= */
function bindGlobal() {
  addEventListener('click', e => {
    const g = e.target.closest('[data-go]'); if (g) { if (g.classList.contains('rb')) ripple(g, e); go(g.dataset.go, g.dataset.force ? { force: true } : {}); return; }
    const a = e.target.closest('[data-a]'); if (a && A[a.dataset.a]) A[a.dataset.a](a, e);
  });
  addEventListener('change', e => { const a = e.target.closest('[data-ch]'); if (a && CH[a.dataset.ch]) CH[a.dataset.ch](a, e); });
  addEventListener('input', e => { const a = e.target.closest('[data-inp]'); if (a && IN[a.dataset.inp]) IN[a.dataset.inp](a, e); });
  addEventListener('submit', e => { const f = e.target.closest('form[data-f]'); if (!f) return; e.preventDefault(); F[f.dataset.f]?.(f, Object.fromEntries(new FormData(f))); });
  addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#pal') ? closePalette() : palette(); return; }
    if (e.key === 'Escape') { if (U.hEdit && cur === 'home' && !$('#modal, #pal, #sheet.on, .menu, #notes')) A.hDone(); else closeOverlays(); return; }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'n') { e.preventDefault(); cur === 'work' ? openTicket(null) : A.newMenu($('.newb')); }
    if (k >= '1' && k <= '7') { e.preventDefault(); go([...NAV, 'settings'][+k - 1]); }
  });
  let raf = 0;
  addEventListener('pointermove', e => {
    if (raf) return; raf = requestAnimationFrame(() => {
      raf = 0; const c = e.target.closest?.('.card'); if (!c) return;
      const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }, { passive: true });
  addEventListener('resize', () => { updateRail(true); $$('.seg[id]').forEach(sg => { const th = $('.thumb', sg), on = $('button.on', sg); if (th && on) slidePill(th, on, 'x', true); }); });
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && h !== cur) go(h); });
}
