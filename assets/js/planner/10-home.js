/* ================= TODAY (home) — a screen of widgets each person arranges ================= */
PAGES.home = {
  t: 'Today', es: 'Hoy', ic: 'home',
  render() {
    const T = today(), list = homeW();
    return `
    <div class="ph"><div>
      <h1 data-reveal>${esc(greet())}${S.profile.name ? ', ' + esc(S.profile.name) : ''}</h1>
      <p class="hsub">${cap(fd(T, { weekday: 'long', day: 'numeric', month: 'long' }))} · ${L('week', 'semana')} ${isoWeek(T)}${P.daychip()}${P.wxchip()}</p>
    </div><div class="acts"${U.hEdit && U.hActs ? ` style="min-width:${U.hActs.w}px;justify-content:flex-start"` : ''}>
      ${U.hEdit
        ? `<button class="btn pri" data-a="hDone" style="${U.hActs ? `min-width:${U.hActs.b}px;` : ''}justify-content:center">${ic('check', 16, '', 2.4)}${L('Done', 'Listo')}</button><button class="btn" data-a="wAdd">${ic('plus', 16, '', 2.2)}${L('Add widget', 'Añadir widget')}</button>`
        : `<button class="btn ghost" data-a="hEdit">${ic('board', 17)}${L('Customize', 'Personalizar')}</button><button class="btn" data-a="planTomorrow">${ic('cal', 17)}${L('Plan tomorrow', 'Planificar mañana')}</button>`}
    </div></div>
    ${U.hEdit ? `<div class="banner" data-in>${ic('board', 18)}<span>${homeMode() === 'free' ? L('<b>Days off layout.</b> ', '<b>Diseño de los días libres.</b> ') : L('<b>Work days layout.</b> ', '<b>Diseño de los días de trabajo.</b> ')}${L('Drag widgets to reorder them, pick a width at the top right, or tap the red button to remove one.', 'Arrastra los widgets para ordenarlos, elige su ancho arriba a la derecha o pulsa el botón rojo para quitar uno.')}</span><button class="btn sm ghost danger" data-a="wReset" style="margin-left:auto">${ic('reset', 14)}${L('Reset layout', 'Restablecer diseño')}</button></div>` : homeBanner()}
    <div class="g hgrid${U.hEdit ? ' editing' : ''}" data-list="home" data-group="home">${list.map(widgetHTML).join('')}</div>
    ${list.length ? '' : `<div class="card" data-in><div class="empty">${ic('board', 30)}${L('Your home screen is empty.', 'Tu pantalla principal está vacía.')}<br><button class="btn pri" style="margin-top:12px" data-a="wAdd">${ic('plus', 16, '', 2.2)}${L('Add widgets', 'Añadir widgets')}</button></div></div>`}`;
  },
  mount() { if (!WX || Date.now() - WX.at > 15 * 60e3 || WX.lat !== S.profile.lat || WX.unit !== S.profile.unit) loadWeather(); },
};
A.clearSample = () => clearSample();
A.hideBanner = () => { try { sessionStorage.setItem('dp.banHide', '1'); } catch { } U.banHide = true; flip(document.body, () => refresh('banner')); };
A.planTomorrow = () => itemModal({ d: ymd(addDays(today(), 1)) });
P.banner = () => homeBanner();
function homeBanner() {
  const html = bannerInner();
  return html ? html.replace('<div class="banner"', '<div class="banner" data-part="banner"') : '<div data-part="banner" hidden></div>';
}
function bannerInner() {
  if (MODE === 'cloud') return '';
  let hidden = U.banHide; if (!hidden) try { hidden = sessionStorage.getItem('dp.banHide') === '1'; } catch { }
  if (hidden) return '';
  const sign = cloudState !== 'off' ? `<button class="btn sm pri" data-a="signIn">${ic('user', 15)}${L('Sign in with Google', 'Entrar con Google')}</button>` : '';
  const dismiss = `<button class="btn sm ic ghost" data-a="hideBanner" aria-label="${L('Hide notice for now', 'Ocultar aviso por ahora')}" title="${L('Hide for now', 'Ocultar por ahora')}">${ic('x', 15)}</button>`;
  if (S.sample) return `<div class="banner" data-in>${ic('info', 18)}<span>${L('This is a demo with sample data.', 'Esto es una demo con datos de ejemplo.')} ${sign ? L('Sign in to start your own planner — it syncs across your devices.', 'Entra para empezar tu propio planner: se sincroniza entre tus dispositivos.') : L('Clear it whenever you want to start your own.', 'Bórralos cuando quieras empezar el tuyo.')}</span>${sign}<button class="btn sm" data-a="clearSample">${L('Clear sample data', 'Borrar datos de ejemplo')}</button>${dismiss}</div>`;
  return sign ? `<div class="banner" data-in>${ic('cloud', 18)}<span>${L('Demo mode: your planner lives in this browser only. Sign in to keep it in sync on your phone and other computers.', 'Modo demo: tu planner vive solo en este navegador. Entra para tenerlo sincronizado en el móvil y en otros ordenadores.')}</span>${sign}${dismiss}</div>` : '';
}

/* ---------- widgets ---------- */
const WSZ_FR = { s: .25, m: 1 / 3, l: .5, xl: 2 / 3, f: 1 };
// a tiny bar that fills as much of its frame as the widget fills the row
const wszIcon = z => `<svg viewBox="0 0 20 12" width="20" height="12" aria-hidden="true"><rect x=".75" y=".75" width="18.5" height="10.5" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".5"/><rect x="2.6" y="2.6" width="${(14.8 * WSZ_FR[z]).toFixed(2)}" height="6.8" rx="1.3" fill="currentColor"/></svg>`;
const WSZ_NAME = { s: ['Quarter width', 'Un cuarto'], m: ['A third', 'Un tercio'], l: ['Half width', 'La mitad'], xl: ['Two thirds', 'Dos tercios'], f: ['Full width', 'Ancho completo'] };
const WIDGETS = {
  rings: { p: 'rings', tone: 'var(--acc)', ic: 'spark', n: ['Your day', 'Tu día'], d: ['Today’s score, the last 14 days and your perfect days', 'La nota de hoy, los últimos 14 días y tus días perfectos'], size: 'm', sizes: ['s', 'm', 'l'] },
  clock: { p: 'clock', tone: '#5E5CE6', ic: 'clock', n: ['Clock & progress', 'Reloj y progreso'], d: ['Time, date and how much of the day, week, month and year has gone', 'Hora, fecha y cuánto llevas de día, semana, mes y año'], size: 's', sizes: ['s', 'm', 'l'] },
  weather: { p: 'wx', tone: '#64D2FF', ic: 'sun', n: ['Weather', 'El tiempo'], d: ['Now and the next four days', 'Ahora y los próximos cuatro días'], size: 's', sizes: ['s', 'm', 'l'] },
  quote: { p: 'quote', tone: '#AC8E68', ic: 'quote', n: ['Quote of the day', 'Frase del día'], d: ['Spanish writers, a new line every day', 'Escritores españoles, una frase nueva cada día'], size: 'l', sizes: ['m', 'l', 'xl', 'f'] },
  calendar: { p: 'cal', tone: '#FF453A', ic: 'cal', n: ['Calendar', 'Calendario'], d: ['The month, with a dot on busy days. Tap one to see it hour by hour', 'El mes, con un punto en los días con algo. Toca uno para verlo por horas'], size: 'm', sizes: ['m', 'l'] },
  focus: { p: 'focus', tone: '#BF5AF2', ic: 'bolt', n: ['Focus timer', 'Temporizador de foco'], d: ['Pomodoro with short and long breaks', 'Pomodoro con descansos cortos y largos'], size: 'm', sizes: ['s', 'm'] },
  habits: { p: 'habits', tone: '#FF9F0A', ic: 'flame', n: ['Habits', 'Hábitos'], d: ['Circles you close by holding, or fill step by step (20 pages, 8 glasses), with streaks', 'Círculos que cierras manteniendo pulsado o llenas paso a paso (20 páginas, 8 vasos), con rachas'], size: 'f', sizes: ['l', 'xl', 'f'] },
  work: { p: 'worknow', tone: '#0A84FF', ic: 'work', n: ['Work', 'Trabajo'], d: ['What’s in progress and what’s next', 'Lo que está en curso y lo siguiente'], size: 'm', sizes: ['m', 'l'] },
  money: { p: 'money', tone: '#FFB340', ic: 'wallet', n: ['Monthly spending', 'Gasto del mes'], d: ['Budget left and top categories', 'Presupuesto restante y categorías principales'], size: 'm', sizes: ['s', 'm', 'l'] },
  savings: { p: 'savesnap', tone: '#63E6BE', ic: 'coins', n: ['Savings', 'Ahorros'], d: ['Progress of every savings goal', 'El progreso de cada meta de ahorro'], size: 'm', sizes: ['s', 'm', 'l'] },
  gym: { p: 'gymweek', tone: '#FF375F', ic: 'gym', n: ['Gym this week', 'Gym esta semana'], d: ['Sessions, streak and today’s plan', 'Sesiones, racha y el plan de hoy'], size: 'm', sizes: ['m', 'l'] },
  note: { p: 'hnote', tone: '#FFD60A', ic: 'note', n: ['Today’s note', 'Nota de hoy'], d: ['A quick note for today', 'Una nota rápida para hoy'], size: 'm', sizes: ['s', 'm', 'l'] },
  month: { p: 'mgoals', tone: '#30D158', ic: 'flag', n: ['Month goals', 'Metas del mes'], d: ['What would make this month a win', 'Lo que haría de este mes un éxito'], size: 'm', sizes: ['s', 'm', 'l'] },
  year: { p: 'ygoals', tone: '#63E6BE', ic: 'flag', n: ['Year goals', 'Metas del año'], d: ['The big ones for this year', 'Las grandes metas de este año'], size: 'm', sizes: ['s', 'm', 'l'] },
  glance: { p: 'yglance', tone: '#BF5AF2', ic: 'spark', n: ['Year at a glance', 'El año de un vistazo'], d: ['Days left, workouts, savings and tickets closed', 'Días que quedan, entrenos, ahorro y tickets cerrados'], size: 'm', sizes: ['s', 'm', 'l'] },
  records: { p: 'prs', tone: '#FF9F0A', ic: 'trophy', n: ['Personal records', 'Récords personales'], d: ['Your heaviest lifts', 'Tus levantamientos más pesados'], size: 'm', sizes: ['m', 'l'] },
  weight: { p: 'bw', tone: '#FF375F', ic: 'scale', n: ['Bodyweight', 'Peso corporal'], d: ['The trend of your weigh-ins', 'La tendencia de tus pesajes'], size: 'm', sizes: ['m', 'l'] },
};
/* a calm first screen that fits the kind of day (v3, Dec 2026). Work day: up next, then appointments, tickets in progress
   and tasks, habits below. Day off: up next, then the tasks and appointments, habits, then the rest. Each kind of day
   keeps its own layout, customised on its own; everything else is one tap away in "Add widget". Older layouts start
   from these. (v19: Up next is the same card on both days, so the day off has the Tasks widget for ticking things off.) */
const HOME_V = 3;
const HOME_DEFAULT = {
  work: [['now', 'xl'], ['rings', 'm'], ['events', 'm'], ['work', 'm'], ['tasks', 'm'], ['habits', 'f'], ['gym', 'm'], ['money', 'm'], ['quote', 'f']],
  free: [['now', 'xl'], ['rings', 'm'], ['tasks', 'l'], ['events', 'm'], ['habits', 'f'], ['gym', 'm'], ['money', 'm'], ['quote', 'f']],
};
const wn = id => L(...WIDGETS[id].n);
const homeMode = () => dayMode(tkey());
function homeW(mode = homeMode()) {
  if (typeof nhSync === 'function') nhSync();          // v33: one widget per note pinned to Home (17-notes.js)
  const h = S.home, l = h && h.v === HOME_V && Array.isArray(h[mode]) ? h[mode] : h && h.v === 2 && mode === 'work' && Array.isArray(h.w) ? h.w : HOME_DEFAULT[mode].map(([id, size]) => ({ id, size }));
  const AL = { reminders: 'pnotes', goals: 'plan', upcoming: 'plan', agenda: 'plan' };
  return l.map(w => AL[w.id] ? { ...w, id: AL[w.id], size: AL[w.id] === 'plan' ? 'xl' : w.size } : w).filter((w, i, a) => WIDGETS[w.id] && a.findIndex(x => x.id === w.id) === i).map(w => ({ id: w.id, size: WIDGETS[w.id].sizes.includes(w.size) ? w.size : WIDGETS[w.id].size }));
}
/* saves the layout of today's kind of day; the other one stays as it was (or the default) */
function setHome(list, mode = homeMode()) {
  const h = S.home && S.home.v === HOME_V ? S.home : { v: HOME_V };
  S.home = { ...h, v: HOME_V, [mode]: list ? list.map(w => ({ id: w.id, size: w.size })) : undefined }; if (!list) delete S.home[mode];
  save();
}
function widgetHTML(w) {
  const t = document.createElement('template'); t.innerHTML = P[WIDGETS[w.id].p]().trim();
  const el = t.content.firstElementChild; decorateWidget(el, w.id); return el.outerHTML;
}
/* size class, identity and (in edit mode) the edit controls; also used by refresh() so a repainted widget keeps them */
function decorateWidget(el, id) {
  const def = WIDGETS[id]; if (!def || !el) return el;
  const size = homeW().find(x => x.id === id)?.size || def.size;
  el.className = (el.className.replace(/\b(s\d+|h-hab|h-up|w-(?:s|m|l|xl|f))\b/g, '').replace(/\s+/g, ' ').trim() + ' w-' + size);
  el.dataset.w = id; el.dataset.flip = 'w-' + id; el.style.setProperty('--tone', def.tone); el.style.setProperty('--tink', toneInk(def.tone));
  if (U.hEdit && cur === 'home') {
    const list = homeW(), ix = list.findIndex(x => x.id === id);
    el.dataset.drag = id;
    el.insertAdjacentHTML('beforeend', `<div class="wshade"></div>
      <button class="wdel" data-a="wDel" data-w="${id}" aria-label="${L('Remove', 'Quitar')} ${esc(wn(id))}">${ic('minus', 14, '', 3)}</button>
      <div class="wbar"><span class="wgrip" aria-hidden="true">${ic('grip', 16)}</span><span class="wname">${esc(wn(id))}</span>
      <span class="wmv" role="group" aria-label="${L('Reorder', 'Ordenar')} ${esc(wn(id))}"><button type="button" data-a="wMove" data-w="${id}" data-d="-1" aria-label="${L('Move earlier', 'Mover antes')}: ${esc(wn(id))}" title="${L('Move earlier', 'Mover antes')}"${ix <= 0 ? ' disabled' : ''}>${ic('cu', 14)}</button><button type="button" data-a="wMove" data-w="${id}" data-d="1" aria-label="${L('Move later', 'Mover después')}: ${esc(wn(id))}" title="${L('Move later', 'Mover después')}"${ix < 0 || ix >= list.length - 1 ? ' disabled' : ''}>${ic('cd', 14)}</button></span>
      ${sizeBtns(id, def, size)}</div>`);
  } else delete el.dataset.drag;
  return el;
}
const rehome = () => flip(document.body, () => render(false));
/* the width buttons a widget offers: one per width that actually looks different on this screen, so every tap shows */
function sizeBtns(id, def, size) {
  const by = new Map(); def.sizes.forEach(z => { const sp = spanOf(z), cur = by.get(sp); if (!cur || z === size) by.set(sp, z); });
  const zs = [...by.entries()].sort((a, b) => a[0] - b[0]).map(e => e[1]), on = by.get(spanOf(size));
  if (zs.length < 2) return '';
  return `<span class="wsz" role="group" aria-label="${L('Width', 'Ancho')}">${zs.map(z => `<button type="button" data-a="wSize" data-w="${id}" data-s="${z}" class="${z === on ? 'on' : ''}" title="${L(...WSZ_NAME[z])}" aria-label="${L(...WSZ_NAME[z])}" aria-pressed="${z === on}">${wszIcon(z)}</button>`).join('')}</span>`;
}
/* when the window crosses a width where the sizes change, redraw the edit controls */
{ let bk = [spanOf('s'), spanOf('l'), spanOf('xl')].join(); addEventListener('resize', () => { const nb = [spanOf('s'), spanOf('l'), spanOf('xl')].join(); if (nb !== bk) { bk = nb; if (cur === 'home' && U.hEdit && !DR.st) render(false); } }); }
/* 'Done' lands exactly where 'Customize' was, so a double click can't reset anything */
A.hEdit = el => { const a = el?.closest?.('.acts'); U.hActs = a ? { w: Math.round(a.getBoundingClientRect().width), b: Math.round(el.getBoundingClientRect().width) } : null; U.hEdit = true; rehome(); };
A.hDone = () => { U.hEdit = false; rehome(); toast(L('Home screen saved', 'Pantalla principal guardada'), 'check'); };
A.wDel = el => {
  const id = el.dataset.w, name = wn(id), n = id.startsWith('nh_') && S.pnotes.find(x => 'nh_' + x.id === id);
  snapshot(); if (n) pnHomeSet(n, false); else setHome(homeW().filter(w => w.id !== id));   // a pinned note taken off Home is unpinned, on both kinds of day
  rehome(); toast(n ? L('Taken off Home', 'Quitada de Inicio') : L(`${name} removed`, `${name} quitado`), 'minus', { undo: true });
};
A.wSize = el => { const l = homeW(), w = l.find(x => x.id === el.dataset.w); if (!w) return; w.size = el.dataset.s; setHome(l); rehome(); };
A.wMove = el => {
  const l = homeW(), id = el.dataset.w, d = +el.dataset.d, i = l.findIndex(x => x.id === id), j = i + d;
  if (i < 0 || j < 0 || j >= l.length) return;
  [l[i], l[j]] = [l[j], l[i]]; setHome(l); rehome();
  setTimeout(() => $(`[data-a="wMove"][data-w="${id}"][data-d="${d}"]`)?.focus({ preventScroll: true }), 40);
};
A.wReset = el => {
  if (!el?.classList.contains('sure')) { el?.classList.add('sure'); if (el) { el.lastChild.textContent = L('Tap again to reset', 'Pulsa otra vez para restablecer'); clearTimeout(U.wrT); U.wrT = setTimeout(() => { if (el.isConnected) { el.classList.remove('sure'); el.lastChild.textContent = L('Reset layout', 'Restablecer diseño'); } }, 3000); } return; }
  snapshot(); setHome(null); rehome(); toast(L('Default layout restored', 'Diseño por defecto restaurado'), 'reset', { undo: true });
};
A.wAdd = el => {
  U.addAfter = el?.dataset?.after || null;
  const on = new Set(homeW().map(w => w.id)), off = Object.keys(WIDGETS).filter(id => !on.has(id));
  modal(L('Add a widget', 'Añadir un widget'), off.length
    ? `<div class="wgal">${off.map(id => `<div class="wg"><span class="wg-ic">${ic(WIDGETS[id].ic, 20)}</span><div class="wg-t"><b>${esc(wn(id))}</b><small>${esc(L(...WIDGETS[id].d))}</small></div><button type="button" class="btn sm ok" data-a="wAddOne" data-w="${id}">${ic('plus', 14, '', 2.4)}${L('Add', 'Añadir')}</button></div>`).join('')}</div>`
    : `<div class="empty">${L('Every widget is already on your home screen.', 'Ya tienes todos los widgets en tu pantalla principal.')}</div>`,
    { submit: L('Done', 'Listo'), wide: true, onSubmit: () => { } });
};
A.wAddOne = el => {
  const id = el.dataset.w, l = homeW(), at = U.addAfter ? l.findIndex(w => w.id === U.addAfter) : -1; U.addAfter = null;
  l.splice(at < 0 ? l.length : at + 1, 0, { id, size: WIDGETS[id].size }); setHome(l); closeModal();
  if (!U.hEdit && cur === 'home') U.hEdit = true;
  rehome(); if (id === 'weather' && !WX) loadWeather();
  setTimeout(() => { const c = $(`[data-w="${id}"]`); c?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' }); pop(c); }, 120);
  toast(L(`${wn(id)} added`, `${wn(id)} añadido`), 'plus');
};
DROP.home = (id, list, ids) => { const by = Object.fromEntries(homeW().map(w => [w.id, w])); setHome(ids.map(i => by[i]).filter(Boolean)); rehome(); };

/* ---------- clock + progress ---------- */
P.clock = () => {
  const n = new Date(), T = today();
  const rows = [[L('Day', 'Día'), 'day'], [L('Year', 'Año'), 'year']];
  return `<div class="card clock s3" data-part="clock">
    <div class="ch"><h3>${ic('clock', 17)}${L('Now', 'Ahora')}</h3><span class="chip">${L('Week', 'Semana')} ${isoWeek(T)}</span></div>
    <div class="t" data-clock>${pad(n.getHours())}:${pad(n.getMinutes())}<small>${pad(n.getSeconds())}</small></div>
    <div class="dt">${cap(fd(T, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</div>
    <div class="prog">${rows.map(([l, k]) => `<div class="pr"><span>${l}</span><div class="bar thin"><i data-prog="${k}" style="width:${progValue(k)}%"></i></div><b data-progt="${k}">${Math.round(progValue(k))}%</b></div>`).join('')}</div>
  </div>`;
};

/* ---------- weather (Open-Meteo, no key) ---------- */
let WX = null;
try { WX = JSON.parse(localStorage.getItem('dp.wx') || 'null'); } catch { }
const WMO = c => c === 0 ? [L('Clear', 'Despejado'), 'sun'] : c <= 2 ? [L('Partly cloudy', 'Parcialmente nublado'), 'pcloud'] : c === 3 ? [L('Overcast', 'Cubierto'), 'cloud'] : c <= 48 ? [L('Fog', 'Niebla'), 'fog'] : c <= 57 ? [L('Drizzle', 'Llovizna'), 'rain'] : c <= 67 ? [L('Rain', 'Lluvia'), 'rain'] : c <= 77 ? [L('Snow', 'Nieve'), 'snow'] : c <= 82 ? [L('Showers', 'Chubascos'), 'rain'] : c <= 86 ? [L('Snow showers', 'Chubascos de nieve'), 'snow'] : [L('Thunderstorm', 'Tormenta'), 'storm'];
async function loadWeather(force) {
  if (U.wxBusy) return; U.wxBusy = true; U.wxErr = false;
  const wxBtns = $$('[data-a="wxRefresh"]'); wxBtns.forEach(b => b.classList.add('busy'));
  if (cur === 'home' && !WX) refresh('wxchip');
  const p = S.profile;
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max&timezone=auto&forecast_days=5${p.unit === 'F' ? '&temperature_unit=fahrenheit&wind_speed_unit=mph' : ''}`;
    const r = await fetch(url); if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    WX = { at: Date.now(), lat: p.lat, unit: p.unit, cur: j.current, d: j.daily };
    try { localStorage.setItem('dp.wx', JSON.stringify(WX)); } catch { }
  } catch (e) { U.wxErr = true; }
  U.wxBusy = false;
  $$('[data-a="wxRefresh"]').forEach(b => b.classList.remove('busy'));
  const m = $('#modal .wxm');
  if (m) { const t = document.createElement('template'); t.innerHTML = P.wx().trim(); const w = t.content.querySelector('.wx'); w?.querySelector('.ch')?.remove(); m.innerHTML = w ? w.innerHTML : ''; }
  if (force || cur === 'home') { refresh('wx', 'wxchip'); const c = $('[data-part="wx"]'); if (c && !reduced()) c.querySelector('.now')?.animate([{ opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 600, easing: CB }); }
}
A.wxRefresh = () => loadWeather(true);
/* the weather as a small chip next to the greeting; tap it for the forecast */
P.wxchip = () => {
  if (!WX || WX.lat !== S.profile.lat || !WX.cur) {
    if (U.wxBusy) return `<span class="wxc busy" data-part="wxchip" aria-live="off">${ic('sun', 15)}<span>${L('Loading weather…', 'Cargando tiempo…')}</span></span>`;
    if (U.wxErr) return `<button class="wxc err" data-part="wxchip" data-a="wxRefresh" aria-label="${L('Weather unavailable. Tap to retry', 'Tiempo no disponible. Pulsa para reintentar')}">${ic('cloud', 15)}<span>${L('Weather offline · retry', 'Sin tiempo · reintentar')}</span></button>`;
    return '<span data-part="wxchip" hidden></span>';
  }
  const c = WX.cur, [cond, i0] = WMO(c.weather_code), icn = !c.is_day ? (i0 === 'sun' ? 'moon' : i0 === 'pcloud' ? 'pmoon' : i0) : i0;
  return `<button class="wxc" data-part="wxchip" data-a="wxShow" title="${esc(cond)}" aria-label="${L('Weather', 'El tiempo')}: ${Math.round(c.temperature_2m)}°, ${esc(cond)}, ${esc(S.profile.city)}">${ic(icn, 17)}<b>${Math.round(c.temperature_2m)}°</b><span>${esc(S.profile.city)}</span></button>`;
};
A.wxShow = () => {
  const t = document.createElement('template'); t.innerHTML = P.wx().trim(); const w = t.content.querySelector('.wx'); w?.querySelector('.ch')?.remove();
  modal(`${L('Weather', 'El tiempo')} · ${S.profile.city}`, `<div class="wx wxm">${w ? w.innerHTML : ''}</div>`, { submit: L('Done', 'Listo'), onSubmit: () => { }, extra: `<button type="button" class="btn ghost" data-a="wxRefresh">${ic('reset', 15)}${L('Refresh', 'Actualizar')}</button>` });
};
P.wx = () => {
  const p = S.profile, deg = '°';
  const head = `<div class="ch"><h3>${ic('sun', 17)}${L('Weather', 'El tiempo')}</h3><span class="r"><span class="faint" style="font-size:13px">${esc(p.city)}</span><button class="btn sm ic ghost" data-a="wxRefresh" aria-label="${L('Refresh weather', 'Actualizar el tiempo')}">${ic('reset', 15)}</button></span></div>`;
  if (!WX || WX.lat !== p.lat) return `<div class="card s4" data-part="wx"><div class="wx">${head}
    <div class="empty">${ic(U.wxErr ? 'cloud' : 'sun', 30)}${U.wxErr ? `${L('Weather needs an internet connection.', 'El tiempo necesita conexión a internet.')}<br><button class="btn sm" style="margin-top:10px" data-a="wxRefresh">${L('Try again', 'Reintentar')}</button>` : L(`Checking the sky over ${esc(p.city)}…`, `Mirando el cielo de ${esc(p.city)}…`)}</div></div></div>`;
  const c = WX.cur, d = WX.d, [cond, icn0] = WMO(c.weather_code), night = !c.is_day;
  const icn = night ? (icn0 === 'sun' ? 'moon' : icn0 === 'pcloud' ? 'pmoon' : icn0) : icn0;
  const tone = night ? 'night' : (icn0 === 'sun' || icn0 === 'pcloud') ? '' : 'grey';
  const t = s => fTime(new Date(s)), now = new Date();
  const sunNext = new Date(d.sunrise[0]) > now ? ['sunrise', L('Sunrise', 'Amanece'), d.sunrise[0]] : new Date(d.sunset[0]) > now ? ['sunset', L('Sunset', 'Anochece'), d.sunset[0]] : ['sunrise', L('Sunrise', 'Amanece'), d.sunrise[1]];
  return `<div class="card s4" data-part="wx"><div class="wx">${head}
    <div class="now"><div class="ico ${tone}">${ic(icn, 30, '', 1.6)}</div>
      <div><div class="temp">${Math.round(c.temperature_2m)}${deg}</div><div class="cond">${cond} · ${L('feels like', 'sensación de')} ${Math.round(c.apparent_temperature)}${deg}</div></div></div>
    <div class="meta"><span>${L('H', 'Máx')} ${Math.round(d.temperature_2m_max[0])}${deg} · ${L('L', 'Mín')} ${Math.round(d.temperature_2m_min[0])}${deg}</span>
      <span>${ic('drop', 14)}${d.precipitation_probability_max?.[0] ?? 0}%</span>
      <span>${ic('wind', 14)}${Math.round(c.wind_speed_10m)} ${p.unit === 'F' ? 'mph' : 'km/h'}</span>
      <span>${ic(sunNext[0], 14)}${sunNext[1]} ${t(sunNext[2])}</span></div>
    <div class="days">${[1, 2, 3, 4].map(i => d.time[i] ? `<div class="day"><span>${i === 1 ? L('Tmrw', 'Mañ.') : cap(fd(d.time[i], { weekday: 'short' }))}</span>${ic(WMO(d.weather_code[i])[1], 18)}<span><b>${Math.round(d.temperature_2m_max[i])}${deg}</b> ${Math.round(d.temperature_2m_min[i])}${deg}</span></div>` : '').join('')}</div>
  </div></div>`;
};

/* ---------- quote ---------- */
const allQuotes = () => [...QUOTES, ...S.quotes.custom];
const quoteIdx = () => { const q = allQuotes(); return U.qi ?? ((doy(today()) + today().getFullYear()) % q.length); };
const qText = q => LANG === 'es' ? (q.esT || q.es || q.en) : q.en;
const qOrig = q => LANG === 'es' ? (q.esT ? q.es : '') : (q.es || '');
P.quote = () => {
  const q = allQuotes()[quoteIdx()] || QUOTES[0], fav = S.quotes.fav.includes(q.en), orig = qOrig(q);
  const w = L(q.w, q.wes || q.w);
  return `<div class="card s5" data-part="quote"><div class="quote">
    <div class="ch"><h3>${ic('quote', 18, 'qm')}${L('Quote of the day', 'Frase del día')}</h3><span class="r"><button class="btn sm ic ghost" data-a="favQuote" aria-label="${L('Favourite', 'Favorita')}" style="${fav ? 'color:var(--pink)' : ''}">${ic(fav ? 'heartf' : 'heart', 17)}</button></span></div>
    <blockquote id="qText">“${esc(qText(q))}”</blockquote>
    ${U.orig && orig ? `<div class="orig">“${esc(orig)}”</div>` : ''}
    <div class="by"><div>— <b>${esc(L(q.a, q.aes || q.a))}</b>${w ? `, <i>${esc(w)}</i>` : ''}</div>
      <div class="row">${orig ? `<button class="btn sm ghost" data-a="origQuote">${U.orig ? L('Hide original', 'Ocultar original') : 'Original'}</button>` : ''}<button class="btn sm ok" data-a="nextQuote">${ic('spark', 15)}${L('Another one', 'Otra')}</button></div></div>
  </div></div>`;
};
A.nextQuote = async () => {
  const n = allQuotes().length, old = quoteIdx(); let i = old;
  while (n > 1 && i === old) i = Math.floor(Math.random() * n);
  const bq = $('#qText');
  if (bq && !reduced()) await bq.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(10px)', transform: 'translateY(-6px)' }], { duration: 220, easing: 'ease-in' }).finished;
  U.qi = i; refresh('quote');
  const nb = $('#qText'); if (nb) revealWords(nb);
};
function revealWords(el) {
  if (reduced()) return;
  const txt = el.textContent; el.innerHTML = txt.split(' ').map(w => `<span style="display:inline-block">${esc(w)}</span>`).join(' ');
  $$('span', el).forEach((s, i) => s.animate([{ opacity: 0, filter: 'blur(8px)', transform: 'translateY(8px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 560, delay: i * 35, easing: CB, fill: 'backwards' }));
}
A.origQuote = () => { U.orig = !U.orig; refresh('quote'); };
A.favQuote = () => { const q = allQuotes()[quoteIdx()]; const f = S.quotes.fav; const i = f.indexOf(q.en); i >= 0 ? f.splice(i, 1) : f.push(q.en); save(); refresh('quote'); pop($('[data-a="favQuote"]')); };

/* ---------- calendar ---------- */
function monthCells(y, m) {
  const first = new Date(y, m, 1), start = weekStartOf(first), cells = [];
  const weeks = Math.ceil((daysBetween(start, first) + dim(y, m)) / 7);
  for (let i = 0; i < weeks * 7; i++) cells.push(addDays(start, i));
  return cells;
}
P.cal = () => {
  const sel = U.sel || tkey(), [y, m] = (U.calM || ymk(today())).split('-').map(Number), T = tkey();
  const cells = monthCells(y, m - 1), mk = `${y}-${pad(m)}`;
  const marks = cells.filter(d => d.getMonth() === m - 1).flatMap(d => dayMarks(ymd(d))), nE = marks.filter(x => x.k === 'ev').length, nT = marks.filter(x => x.k === 'task' || x.k === 'done').length, nG = marks.filter(x => x.k === 'gym').length;
  const sumUp = !nE && !nT && !nG ? L('Nothing planned this month', 'Nada planificado este mes') : [nE ? L(`${nE} appointment${nE === 1 ? '' : 's'}`, `${nE} cita${nE === 1 ? '' : 's'}`) : '', nT ? L(`${nT} task${nT === 1 ? '' : 's'}`, `${nT} tarea${nT === 1 ? '' : 's'}`) : '', nG ? L(`${nG} gym session${nG === 1 ? '' : 's'}`, `${nG} ${nG === 1 ? 'sesión' : 'sesiones'} de gym`) : ''].filter(Boolean).join(' · ');
  return `<div class="card s4 col-flex" data-part="cal">
    <div class="ch"><h3>${ic('cal', 17)}${cap(fd(new Date(y, m - 1, 1), { month: 'long', year: 'numeric' }))}</h3>
      <span class="r"><button class="btn sm ic ghost" data-a="calNav" data-d="-1" aria-label="${L('Previous month', 'Mes anterior')}">${ic('cl', 16)}</button><button class="btn sm ghost" data-a="calToday">${L('Today', 'Hoy')}</button><button class="btn sm ic ghost" data-a="calNav" data-d="1" aria-label="${L('Next month', 'Mes siguiente')}">${ic('cr', 16)}</button></span></div>
    <div class="cal"><div class="hd">${wdNames().map(w => `<span>${w.slice(0, 2)}</span>`).join('')}</div>
    <div class="gd">${cells.map(d => {
      const k = ymd(d), mk = dayMarks(k), ne = mk.filter(x => x.k === 'ev').length, nt = mk.length - ne;
      const dots = mk.slice(0, 3).map(x => `<i style="background:${x.c}"></i>`).join('');
      const what = [ne ? L(`${ne} appointment${ne === 1 ? '' : 's'}`, `${ne} cita${ne === 1 ? '' : 's'}`) : '', nt ? L(`${nt} more`, `${nt} más`) : ''].filter(Boolean).join(', ');
      return `<button class="dd${d.getMonth() !== m - 1 ? ' out' : ''}${k === T ? ' today' : ''}${mk.length ? ' has' : ''}" data-a="pickDay" data-k="${k}" aria-label="${fd(d, { weekday: 'long', day: 'numeric', month: 'long' })}${what ? ' · ' + what : ''} · ${L('see it hour by hour', 'verlo por horas')}"><span class="n">${d.getDate()}</span>${dots ? `<span class="dots">${dots}</span>` : ''}</button>`;
    }).join('')}</div></div>
    <div class="row sb push wrap" style="padding-top:12px"><span class="faint" style="font-size:13px;flex:1 1 150px;min-width:0">${sumUp}</span><a class="lnk" href="#planner" data-go="planner">${L('Open the planner', 'Abrir el planificador')} ${ic('right', 14)}</a></div>
  </div>`;
};
A.calNav = el => { const d = pd((U.calM || ymk(today())) + '-01'); U.calM = ymk(addMonths(d, +el.dataset.d)); refresh('cal', 'mgoals'); slideIn($('[data-part="cal"] .gd'), +el.dataset.d); };
/* the selected day: the Planner's day panel, its month grid and the home calendar always show the same one */
function selDay(k, dir, keepMonth) {
  const was = U.sel || tkey(), wasM = U.calM || ymk(today());
  U.sel = k; if (!keepMonth) U.calM = k.slice(0, 7);
  refresh('mgrid', 'pday', 'mgoals', 'cal', 'goals');
  if (k === was) return;
  const d = dir || (k > was ? 1 : -1);
  slideIn($('[data-part="pday"]'), d);
  if (U.calM !== wasM) slideIn($('.mgrid') || $('[data-part="cal"] .gd'), d);
}
A.calToday = () => selDay(tkey());
/* a day in the home calendar opens the Planner on that day, hour by hour */
A.pickDay = el => { const k = el.dataset.k; U.sel = k; U.calM = k.slice(0, 7); U.pv = 'month'; pop($('.n', el)); setTimeout(() => go('planner').then(() => openDay(k)), reduced() ? 0 : 140); };
function slideIn(el, dir) { if (el && !reduced()) el.animate([{ opacity: 0, transform: `translateX(${dir * 24}px)`, filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 460, easing: CB }); }

/* ---------- goals (shared by Today + Planner) ---------- */
const RULES = d => [['once', L('Once', 'Una vez')], ['daily', L('Every day', 'Cada día')], ['weekdays', L('Weekdays', 'Entre semana')], ['w' + d.getDay(), L('Every ', 'Cada ') + fd(d, { weekday: 'long' })]];
const ruleName = r => r === 'daily' ? L('every day', 'cada día') : r === 'weekdays' ? L('on weekdays', 'entre semana') : r?.[0] === 'w' ? L('every ', 'cada ') + dayName(+r.slice(1)) : '';
function goalList(key, quiet) {
  const gs = goalsFor(key).sort((a, b) => a.done - b.done);
  if (!gs.length && quiet) return '';
  if (!gs.length) return `<div class="empty">${ic('target', 28)}${key === tkey() ? L('Nothing planned for today yet.', 'Aún no hay nada planificado para hoy.') : L(`Nothing planned for ${esc(relDay(key))} yet.`, `Aún no hay nada para: ${esc(relDay(key))}.`)}<br>${L('Add a task or an appointment below.', 'Añade una tarea o una cita abajo.')}</div>`;
  return `<div class="goals">${gs.map(g => `<div class="gl${g.done ? ' done' : ''}" data-flip="${g.id}">
    <button class="ck${g.done ? ' on' : ''}" data-a="gToggle" data-k="${key}" data-id="${g.id}" aria-label="${g.done ? L('Mark as not done', 'Marcar como pendiente') : L('Mark as done', 'Marcar como hecha')}">${ic('check', 14, '', 3)}</button>
    ${g.s ? `<span class="tm">${g.s}</span>` : ''}<span class="tx" data-a="openTaskEl" data-id="${g.id}" data-k="${key}" role="button" tabindex="0">${esc(g.text)}</span>
    ${g.al != null && g.s ? `<span class="rp" title="${L('Alert', 'Aviso')}: ${alName(g.al)}">${ic('bell', 14)}</span>` : ''}${g.note ? `<span class="rp">${ic('note', 14)}</span>` : ''}
    ${g.rec ? `<span class="rp" title="${L('Repeats', 'Se repite')} ${repName(g.rec)}">${ic('repeat', 15)}</span>` : ''}
    ${g.target > 1 ? `<span class="cnt">${g.count}/${g.target}<button class="btn sm ic" data-a="gBump" data-k="${key}" data-id="${g.id}" aria-label="${L('Add one', 'Sumar uno')}">${ic('plus', 14, '', 2.2)}</button></span>` : ''}
    <button class="btn sm ic ghost del" data-a="gDel" data-k="${key}" data-id="${g.id}" aria-label="${L('Delete task', 'Borrar tarea')}">${ic('x', 15)}</button>
  </div>`).join('')}</div>`;
}
const shortDay = key => key === tkey() ? L('Today', 'Hoy') : fd(key, { day: 'numeric', month: 'short', ...(pd(key).getFullYear() !== today().getFullYear() ? { year: 'numeric' } : {}) });
function goalAdd(key, ctx) {
  const d = pd(key);
  return `<form data-f="addGoal" data-ctx="${ctx}">
    <div class="addg"><input type="text" id="gIn-${ctx}" name="text" placeholder="${L('Add a task or appointment…', 'Añade una tarea o cita…')}" autocomplete="off" maxlength="160" aria-label="${L('New task', 'Nueva tarea')}" data-inp="gQ" data-ctx="${ctx}">
      <label class="datebtn" title="${L('Plan it for another day', 'Planifícala para otro día')}">${ic('cal', 14)}<span>${shortDay(key)}</span><input type="date" name="date" value="${key}" data-ch="gDate" data-pk-dots aria-label="${L('Date', 'Fecha')}"></label>
      <button type="button" class="btn sm ic ghost" data-a="gOpts" aria-label="${L('All the options', 'Todas las opciones')}">${ic('more', 16)}</button>
      <button class="btn sm ic pri" aria-label="${L('Add', 'Añadir')}">${ic('plus', 16, '', 2.4)}</button></div>
    <div class="pqp" id="gQP-${ctx}"></div>
  </form>`;
}
function goalProgress(key) {
  const gs = goalsFor(key); if (!gs.length) return '';
  const pct = Math.round(sum(gs, g => g.count / g.target) / gs.length * 100);
  const pending = oneOffs(key).some(g => !(g.target > 1 ? g.count >= g.target : g.done)) && key <= tkey();
  return `<div class="gprog"><div class="row sb"><span>${L('Progress', 'Progreso')}</span><b class="tnum">${pct}%</b></div><div class="bar"><i style="width:${pct}%"></i></div>
    ${pending ? `<div class="row end"><button class="btn sm ghost" data-a="gMove" data-k="${key}">${ic('right', 14)}${key === tkey() ? L('Move unfinished to tomorrow', 'Pasar las pendientes a mañana') : L('Move unfinished to today', 'Pasar las pendientes a hoy')}</button></div>` : ''}</div>`;
}
P.goals = () => {
  const key = U.sel || tkey();
  return `<div class="card s5" data-part="goals">
    <div class="ch"><h3>${ic('target', 17)}${L('Tasks', 'Tareas')}</h3><span class="r">
      <button class="btn sm ic ghost" data-a="selShift" data-d="-1" aria-label="${L('Previous day', 'Día anterior')}">${ic('cl', 16)}</button>
      <button class="btn sm ghost" data-a="selToday" style="min-width:96px">${esc(relDay(key))}</button>
      <button class="btn sm ic ghost" data-a="selShift" data-d="1" aria-label="${L('Next day', 'Día siguiente')}">${ic('cr', 16)}</button></span></div>
    ${goalList(key)}${goalAdd(key, 'home')}${goalProgress(key)}
  </div>`;
};
const goalParts = () => ['goals', 'cal', 'pday', 'mgrid', 'agenda', 'rings'];
function regoal(focusSel) { flip(document.body, () => refresh(...goalParts())); if (focusSel) pop($(focusSel)); }
A.selShift = el => { selDay(ymd(addDays(pd(U.sel || tkey()), +el.dataset.d)), +el.dataset.d); slideIn($('[data-part="goals"] .goals, [data-part="goals"] .empty'), +el.dataset.d); };
A.selToday = () => selDay(tkey());
A.gToggle = el => { const k = el.dataset.k, g = goalsFor(k).find(x => x.id === el.dataset.id); if (!g) return; setGoalCount(k, g.id, g.done ? 0 : g.target); regoal(`[data-id="${g.id}"].ck`); if (!g.done && goalsFor(k).every(x => x.done)) confetti($(`[data-id="${g.id}"].ck`)), toast(L('Every goal done. Nice work!', 'Todas las metas hechas. ¡Bien hecho!'), 'spark'); };
A.gBump = el => { const k = el.dataset.k, g = goalsFor(k).find(x => x.id === el.dataset.id); if (!g) return; setGoalCount(k, g.id, g.count + 1); regoal(`[data-a="gBump"][data-id="${g.id}"]`); };
A.gDel = el => { snapshot(); const k = el.dataset.k, g = goalsFor(k).find(x => x.id === el.dataset.id); delGoal(k, el.dataset.id); regoal(); toast(g?.rec ? L('Repeating goal stopped from this day', 'La meta repetida termina en este día') : L('Goal deleted', 'Meta borrada'), 'trash', { undo: true }); };
A.gOpts = el => { const f = el.closest('form'), q = f.text.value.trim(), key = f.date.value || U.sel || tkey(); itemModal(q ? parseQuick(q, { defDate: key }) : { d: key }); };
IN.gQ = el => { const p = $(`#gQP-${el.dataset.ctx}`); if (!p) return; const v = el.value.trim(); p.textContent = v ? quickDesc(parseQuick(v, { defDate: el.form.date.value || U.sel || tkey() })) : ''; p.classList.toggle('on', !!v); };
A.gMove = el => { const k = el.dataset.k, to = k === tkey() ? ymd(addDays(today(), 1)) : tkey(); const n = moveUnfinished(k, to); regoal(); toast(L(`${n} goal${n > 1 ? 's' : ''} moved to ${relDay(to).toLowerCase()}`, `${n} meta${n > 1 ? 's' : ''} movida${n > 1 ? 's' : ''} a ${relDay(to).toLowerCase()}`), 'right'); };
CH.gDate = el => { const lab = el.parentElement.querySelector('span'); if (el.value) lab.textContent = shortDay(el.value); const rs = el.form.rule; if (rs && el.value) { const v = rs.value; rs.innerHTML = RULES(pd(el.value)).map(([a, b]) => `<option value="${a}">${b}</option>`).join(''); rs.value = v[0] === 'w' ? 'w' + pd(el.value).getDay() : v; } };
F.addGoal = (f, d) => {
  if (!d.text?.trim()) return fieldErr(f.text, L('Write a task or appointment first', 'Escribe primero una tarea o una cita'));
  const key = d.date || U.sel || tkey(), p = parseQuick(d.text, { defDate: key });
  if (!p.t) return fieldErr(f.text, L('Add a title as well as the date or time', 'Añade un título además de la fecha u hora'));
  const r = saveItem(p);
  if (!r) { f.text.focus(); return; }
  agendaRefresh(); regoal(); savedToast(r); const inp = document.getElementById(`gIn-${f.dataset.ctx}`); if (inp) { inp.value = ''; inp.focus(); } const p2 = $(`#gQP-${f.dataset.ctx}`); if (p2) { p2.textContent = ''; p2.classList.remove('on'); }
};
/* long-term goals: for a month or a whole year */
function goalModal(o = {}) {
  const key = o.date || U.sel || tkey();
  modal(L('New goal', 'Nueva meta'), `
    <label class="f">${L('What do you want to achieve?', '¿Qué quieres conseguir?')}<input class="in" name="text" required maxlength="160" placeholder="${L('e.g. Run a 10K, Save €3,000, Read 12 books', 'p. ej. Correr 10 km, Ahorrar 3.000 €, Leer 12 libros')}"></label>
    <div class="fld"><span>${L('For', 'Para')}</span><div class="seg" id="segScope"><button type="button" class="${o.scope === 'year' ? '' : 'on'}" data-a="segPick" data-v="month">${L('A month', 'Un mes')}</button><button type="button" class="${o.scope === 'year' ? 'on' : ''}" data-a="segPick" data-v="year">${L('The whole year', 'Todo el año')}</button><input type="hidden" name="scope" value="${o.scope === 'year' ? 'year' : 'month'}"></div></div>
    <label class="f">${L('Month (or any day in it)', 'Mes (o cualquier día de él)')}<input class="in" type="date" name="date" value="${key}"></label>
    <div class="faint" style="font-size:13px">${L('Day-to-day things are tasks: add them in Your agenda or the Planner.', 'Lo del día a día son tareas: añádelas en Tu agenda o en el Planificador.')}</div>`,
    {
      submit: L('Add goal', 'Añadir meta'), onSubmit: (v, f) => {
        if (!v.text.trim()) return fieldErr(f.text, L('Write what you want to achieve', 'Escribe qué quieres conseguir'));
        const k = v.date || key;
        if (v.scope === 'year') { listGoals('yearGoals', k.slice(0, 4)).push({ id: uid(), text: v.text.trim(), done: false }); save(); toast(L(`Added to ${k.slice(0, 4)} goals`, `Añadida a las metas de ${k.slice(0, 4)}`), 'flag'); }
        else { listGoals('monthGoals', k.slice(0, 7)).push({ id: uid(), text: v.text.trim(), done: false }); save(); toast(L(`Added to ${fd(k, { month: 'long', year: 'numeric' })} goals`, `Añadida a las metas de ${fd(k, { month: 'long', year: 'numeric' })}`), 'flag'); }
        render(false);
      }
    });
}
A.segPick = el => {
  const sg = el.closest('.seg'); $$('button', sg).forEach(b => b.classList.toggle('on', b === el));
  const h = $('input[type=hidden]', sg); if (h) h.value = el.dataset.v;
  slidePill($('.thumb', sg), el, 'x'); if (sg.id) segStates.set(sg.id, $('.thumb', sg)._st);
  sg.dispatchEvent(new CustomEvent('seg', { detail: el.dataset.v, bubbles: true }));
};

/* ---------- focus timer ---------- */
const FMODES = () => ({ pomodoro: L('Focus time', 'Concentración'), short: L('Short break', 'Descanso corto'), long: L('Long break', 'Descanso largo') });
const fcur = () => (S.focus.cur ||= { mode: 'pomodoro', endAt: null, left: S.focus.len.pomodoro * 60e3 });
const fLeft = () => { const f = fcur(); return f.endAt ? Math.max(0, f.endAt - Date.now()) : f.left; };
const fTotal = () => S.focus.len[fcur().mode] * 60e3;
/* the timer as a terminal (v24): a hexagon whose outline is the time left, drawn three times a hair apart in cyan and
   gold for the chromatic split; scanlines inside, a scan bar and a blinking cursor while it runs, and a glitch every
   few seconds. The outline uses pathLength 100, so focusTick only has to set a percentage. */
const FHEX = (() => {                              // flat-topped (wide, for the digits), drawn from the middle of the top edge clockwise
  const d = r => { const h = r * Math.sqrt(3) / 2, P = (x, y) => `${(100 + x).toFixed(2)} ${(100 + y).toFixed(2)}`;
    return `M${P(0, -h)}L${P(r / 2, -h)}L${P(r, 0)}L${P(r / 2, h)}L${P(-r / 2, h)}L${P(-r, 0)}L${P(-r / 2, -h)}Z`; };
  return { out: d(88), clip: d(79), lines: Array.from({ length: 40 }, (_, i) => `M0 ${20 + i * 4}H200`).join('') };
})();
const fOff = left => (100 * (1 - left / fTotal())).toFixed(2);
P.focus = () => {
  const f = fcur(), left = fLeft(), done = S.focus.done[tkey()] || 0, off = fOff(left), run = !!f.endAt, paused = !run && left < fTotal();
  const seg = (cls, tr = '') => `<path class="${cls}" d="${FHEX.out}" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${off}" data-fr${tr ? ` transform="${tr}"` : ''}/>`;
  return `<div class="card s3 col-flex" data-part="focus">
    <div class="ch"><h3>${ic('bolt', 17)}${L('Focus session', 'Sesión de foco')}</h3><span class="fdots" title="${L(`${done} sessions today`, `${done} sesiones hoy`)}">${Array.from({ length: Math.max(4, done) }, (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('')}</span></div>
    <div class="focus fterm${run ? ' run' : paused ? ' paused' : ''}" style="--sp:-${(Date.now() / 1000 % 60).toFixed(2)}s">
      <div class="ring fhex"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><clipPath id="fhClip"><path d="${FHEX.clip}"/></clipPath></defs>
        <path class="hx-bg" d="${FHEX.out}"/><g clip-path="url(#fhClip)"><path class="hx-sl" d="${FHEX.lines}"/><rect class="hx-scan" x="0" y="96" width="200" height="9"/></g>
        ${seg('hx-c', 'translate(-2 0)')}${seg('hx-y', 'translate(2 0)')}${seg('hx-fg')}
        <path class="hx-k" d="M18 26V14H30M182 26V14H170M18 174V186H30M182 174V186H170"/></svg>
        <div class="ctr"><b id="fTime">${mmss(left)}</b><span>// ${run ? FMODES()[f.mode] : paused ? L('paused', 'en pausa') : FMODES()[f.mode]}</span></div></div>
      <div class="row"><button class="btn pri" data-a="focusToggle" id="fBtn" style="min-width:110px">${f.endAt ? ic('pause', 15) + L('Pause', 'Pausa') : ic('play', 15) + (left < fTotal() ? L('Resume', 'Seguir') : L('Start', 'Empezar'))}</button><button class="btn ic" data-a="focusReset" aria-label="${L('Reset timer', 'Reiniciar')}">${ic('reset', 17)}</button></div>
      <div class="seg sm" id="segFocus">${[['pomodoro', 'Pomodoro'], ['short', L('Short', 'Corto')], ['long', L('Long', 'Largo')]].map(([m, n]) => `<button type="button" class="${f.mode === m ? 'on' : ''}" data-a="focusMode" data-m="${m}">${n}</button>`).join('')}</div>
    </div></div>`;
};
const mmss = ms => { const s = Math.ceil(ms / 1000); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
function focusStart() { const f = fcur(); if (f.endAt) return; f.endAt = Date.now() + f.left; save(); refresh('focus'); }
A.focusToggle = () => { const f = fcur(); if (f.endAt) { f.left = fLeft(); f.endAt = null; save(); refresh('focus'); } else focusStart(); };
A.focusReset = () => { const f = fcur(); f.endAt = null; f.left = fTotal(); save(); refresh('focus'); };
A.focusMode = el => { const f = fcur(); f.mode = el.dataset.m; f.endAt = null; f.left = fTotal(); save(); refresh('focus'); };
function focusTick() {
  const f = S.focus.cur; if (!f) return;
  const left = fLeft();
  const t = $('#fTime'); if (t) { t.textContent = mmss(left); const o = fOff(left); $$('[data-part="focus"] [data-fr]').forEach(r => r.style.strokeDashoffset = o); }
  if (f.endAt) document.title = `${mmss(left)} · ${FMODES()[f.mode]}`; else if (!document.title.startsWith('Daily Planner')) applyLang(LANG, false);
  if (f.endAt && left <= 0) {
    const was = f.mode; f.endAt = null;
    if (was === 'pomodoro') { S.focus.done[tkey()] = (S.focus.done[tkey()] || 0) + 1; f.mode = 'short'; } else f.mode = 'pomodoro';
    f.left = fTotal(); save(); applyLang(LANG, false); beep();
    toast(was === 'pomodoro' ? L('Focus session complete — take a short break', 'Sesión de foco terminada: tómate un descanso') : L('Break over — back to it', 'Se acabó el descanso: a por ello'), 'bolt');
    refresh('focus');
  }
}
function beep() { try { const a = new (window.AudioContext || window.webkitAudioContext)(); [0, .18, .36].forEach((t, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = [880, 1175, 1568][i]; g.gain.setValueAtTime(.0001, a.currentTime + t); g.gain.exponentialRampToValueAtTime(.18, a.currentTime + t + .02); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + t + .35); o.connect(g).connect(a.destination); o.start(a.currentTime + t); o.stop(a.currentTime + t + .4); }); } catch { } }

/* ---------- work snapshot ---------- */
P.worknow = () => {
  const T = tkey(), doing = S.tickets.filter(t => t.status === 'doing'), todo = S.tickets.filter(t => t.status === 'todo');
  const doneT = S.tickets.filter(t => t.status === 'done' && t.doneAt && ymd(new Date(t.doneAt)) === T).length;
  const list = (doing.length ? doing : [...todo].sort((a, b) => a.priority - b.priority || a.order - b.order)).slice(0, 3);
  return `<div class="card s5" data-part="worknow">
    <div class="ch"><h3>${ic('work', 17)}${L('Work', 'Trabajo')}</h3><a class="lnk" href="#work" data-go="work">${L('Open board', 'Abrir tablero')} ${ic('right', 14)}</a></div>
    <div class="stats3"><div><b data-count="${doing.length}">${doing.length}</b><span>${nm(STATUS.doing)}</span></div><div><b data-count="${todo.length}">${todo.length}</b><span>${nm(STATUS.todo)}</span></div><div><b data-count="${doneT}">${doneT}</b><span>${L('Done today', 'Hechos hoy')}</span></div></div>
    ${list.length ? `<div class="wn">${list.map(t => `<div class="it" data-a="openTk" data-id="${t.id}" role="button" tabindex="0">
      ${labById(t.lab) ? `<i class="wlab${t.status === 'doing' ? ' on' : ''}" style="--lc:${labById(t.lab).c}"></i>` : t.status === 'doing' ? '<i class="live"></i>' : `<i style="width:8px;height:8px;border-radius:50%;background:${PRI[t.priority].c};flex:none"></i>`}
      <div class="tt"><div>${esc(t.title)}</div><small class="mono">${esc(tcode(t))} · ${labById(t.lab) ? esc(labById(t.lab).n) + ' · ' : ''}${nm(PRI[t.priority])}</small></div>
      ${t.status === 'doing' ? `<span class="mono nowrap" style="font-size:13px;color:#7cc0ff" data-timer="${t.id}"><span>${hms(spentMs(t))}</span></span>` : `<span class="faint nowrap" style="font-size:12.5px">${t.due ? L('Due ', 'Vence: ') + esc(relDay(t.due)) : ''}</span>`}
    </div>`).join('')}</div>` : `<div class="empty">${L('Queue is clear. Enjoy it.', 'Cola vacía. Disfrútalo.')}</div>`}
  </div>`;
};
A.openTk = el => go('work').then(() => openTicket(el.dataset.id));

/* ---------- money + savings + gym snapshots ---------- */
P.money = () => {
  const p = perOf(), sp = spentP(p), b = S.budget || 0, pct = b ? Math.min(100, sp / b * 100) : 0, over = sp > b;
  const daysLeft = Math.max(1, daysBetween(today(), pd(p.e)));
  const cats = Object.entries(txP(p).filter(t => t.type === 'exp').reduce((a, t) => (a[t.cat] = (a[t.cat] || 0) + t.amt, a), {})).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const month = p.pay ? L(`since ${fd(p.s, { day: 'numeric', month: 'short' }).replace('.', '')}`, `desde el ${fd(p.s, { day: 'numeric', month: 'short' }).replace('.', '')}`) : fd(today(), { month: 'long' });
  return `<div class="card s4 money" data-part="money">
    <div class="ch"><h3>${ic('wallet', 17)}${p.pay ? L(`Spending ${month}`, `Gasto ${month}`) : L(`${cap(month)} spending`, `Gasto de ${month}`)}</h3><button class="btn sm" data-a="addExp">${ic('plus', 14, '', 2.2)}${L('Expense', 'Gasto')}</button></div>
    <div><span class="big" data-count="${sp}" data-fmt="money">${money(sp)}</span><span class="of">${L('of', 'de')} ${money(b)}</span></div>
    <div class="bar" style="margin-top:12px"><i style="width:${pct}%;${over ? 'background:var(--red);box-shadow:0 0 12px rgba(255,69,58,.5)' : ''}"></i></div>
    <div class="faint" style="font-size:13px;margin-top:8px">${over ? `<span class="down">${L(`${money(sp - b)} over budget`, `${money(sp - b)} por encima del presupuesto`)}</span>` : L(`${money(b - sp)} left · ${money((b - sp) / daysLeft)} a day for ${daysLeft} day${daysLeft > 1 ? 's' : ''}`, `Quedan ${money(b - sp)} · ${money((b - sp) / daysLeft)} al día durante ${daysLeft} día${daysLeft > 1 ? 's' : ''}`)}</div>
    <div class="catrows">${cats.map(([k, v]) => `<div class="catrow"><span class="nm"><i style="background:${CAT[k]?.c}"></i>${esc(nm(CAT[k]) || k)}</span><span class="am">${money(v)}</span><div class="bar thin"><i style="width:${sp ? v / sp * 100 : 0}%;background:${CAT[k]?.c};box-shadow:none"></i></div></div>`).join('')}</div>
  </div>`;
};
A.addExp = () => txModal('exp');
P.savesnap = () => {
  const tot = sum(S.savings, saved), tgt = sum(S.savings, g => g.target);
  return `<div class="card s4" data-part="savesnap">
    <div class="ch"><h3>${ic('coins', 17)}${L('Savings', 'Ahorros')}</h3><a class="lnk" href="#savings" data-go="savings">${L('All goals', 'Todas')} ${ic('right', 14)}</a></div>
    <div><span style="font-size:30px;font-weight:650;letter-spacing:-.02em" class="tnum" data-count="${tot}" data-fmt="money">${money(tot)}</span><span class="faint" style="margin-left:6px;font-size:14px">${L('of', 'de')} ${money(tgt)}</span></div>
    <div class="catrows">${S.savings.slice(0, 4).map(g => { const s = saved(g), p = Math.min(100, s / g.target * 100); return `<div class="catrow"><span class="nm"><i style="background:${g.c}"></i>${esc(g.n)}</span><span class="am">${Math.round(p)}%</span><div class="bar thin"><i style="width:${p}%;background:${g.c};box-shadow:0 0 10px ${g.c}66"></i></div></div>`; }).join('') || `<div class="empty">${L('No savings goals yet.', 'Aún no hay metas de ahorro.')}</div>`}</div>
  </div>`;
};
P.gymweek = () => {
  const ws = weekStartOf(today()), wk = weekWorkouts(), n = wk.filter(Boolean).length, T = tkey(), plan = S.gym.plan[today().getDay()];
  const doneToday = woOn(T).length > 0, lastW = [...S.workouts].sort((a, b) => b.date.localeCompare(a.date))[0];
  return `<div class="card s4" data-part="gymweek">
    <div class="ch"><h3>${ic('gym', 17)}${L('Gym this week', 'Gym esta semana')}</h3><a class="lnk" href="#gym" data-go="gym">${L('Training log', 'Entrenos')} ${ic('right', 14)}</a></div>
    <div class="wdots">${wk.map((on, i) => { const d = addDays(ws, i); return `<div><i class="${on ? 'on' : ''}${ymd(d) === T ? ' tdy' : ''}">${on ? ic('gym', 15, '', 2.2) : ''}</i>${fd(d, { weekday: 'narrow' })}</div>`; }).join('')}</div>
    <div class="row sb"><div><div style="font-size:15px;font-weight:600">${L(`${n} of ${S.gym.target} sessions`, `${n} de ${S.gym.target} sesiones`)}</div><div class="faint" style="font-size:13px">${L(`${weekStreak()}-week streak · today: ${doneToday ? 'done ✓' : esc(wt(plan).toLowerCase())}`, `Racha de ${weekStreak()} semana${weekStreak() === 1 ? '' : 's'} · hoy: ${doneToday ? 'hecho ✓' : esc(wt(plan).toLowerCase())}`)}</div></div>
    ${!doneToday && plan !== 'Rest' ? `<button class="btn sm ok" data-a="logWorkout">${ic('plus', 14, '', 2.2)}${L('Log', 'Apuntar')} ${esc(wt(plan).toLowerCase())}</button>` : ''}</div>
    ${lastW ? `<div class="lastwo">${L('Last', 'Último')}: <b>${esc(wt(lastW.type))}</b> · ${esc(relDay(lastW.date))} · ${lastW.min} min<div>${esc(lastW.ex.map(exLine).join(' · '))}</div></div>` : ''}
  </div>`;
};
A.logWorkout = () => workoutModal();

/* ---------- coming up ---------- */
A.upDay = el => go('planner').then(() => { selDay(el.dataset.k); openDay(el.dataset.k); });
A.planAhead = () => goalModal({ date: ymd(addDays(today(), 1)) });

/* ---------- today's note (extra widget) ---------- */
P.hnote = () => {
  const k = tkey();
  return `<div class="card col-flex" data-part="hnote"><div class="ch"><h3>${ic('note', 17)}${L('Today’s note', 'Nota de hoy')}</h3><span class="faint" style="font-size:13px">${cap(fd(today(), { weekday: 'short', day: 'numeric', month: 'short' }))}</span></div>
    <textarea class="in" id="homeNote" rows="5" style="flex:1" data-inp="note" data-k="${k}" placeholder="${L('Anything to remember today…', 'Algo que recordar hoy…')}">${esc(S.notes[k] || '')}</textarea></div>`;
};
