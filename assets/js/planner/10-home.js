/* ================= TODAY (home) — a screen of widgets each person arranges ================= */
PAGES.home = {
  t: 'Today', es: 'Hoy', ic: 'home',
  render() {
    const T = today(), k = tkey(), gl = goalsFor(k), left = gl.filter(g => !g.done).length, list = homeW();
    const sub = left ? L(`<b>${left} goal${left > 1 ? 's' : ''}</b> left today`, `<b>${left} meta${left > 1 ? 's' : ''}</b> pendiente${left > 1 ? 's' : ''} hoy`)
      : gl.length ? L('<b>All goals done</b> today', '<b>Todas las metas hechas</b> hoy') : L('a clean slate today', 'hoy empiezas de cero');
    return `
    <div class="ph"><div>
      <h1 data-reveal>${esc(greet())}${S.profile.name ? ', ' + esc(S.profile.name) : ''}</h1>
      <p>${cap(fd(T, { weekday: 'long', day: 'numeric', month: 'long' }))} · ${sub}</p>
    </div><div class="acts">
      ${U.hEdit
        ? `<button class="btn ghost" data-a="wReset">${ic('reset', 16)}${L('Reset', 'Restablecer')}</button><button class="btn" data-a="wAdd">${ic('plus', 16, '', 2.2)}${L('Add widget', 'Añadir widget')}</button><button class="btn pri" data-a="hDone">${ic('check', 16, '', 2.4)}${L('Done', 'Listo')}</button>`
        : `<button class="btn ghost" data-a="hEdit">${ic('board', 17)}${L('Customize', 'Personalizar')}</button><button class="btn" data-a="planTomorrow">${ic('cal', 17)}${L('Plan tomorrow', 'Planificar mañana')}</button><button class="btn pri" data-a="newMenu">${ic('plus', 17, '', 2.2)}${L('Quick add', 'Añadir')}</button>`}
    </div></div>
    ${U.hEdit ? `<div class="banner" data-in>${ic('board', 18)}<span>${L('Drag widgets to reorder them, pick a width at the top right, or tap the red button to remove one.', 'Arrastra los widgets para ordenarlos, elige su ancho arriba a la derecha o pulsa el botón rojo para quitar uno.')}</span></div>` : homeBanner()}
    <div class="g hgrid${U.hEdit ? ' editing' : ''}" data-list="home" data-group="home">${list.map(widgetHTML).join('')}</div>
    ${list.length ? '' : `<div class="card" data-in><div class="empty">${ic('board', 30)}${L('Your home screen is empty.', 'Tu pantalla principal está vacía.')}<br><button class="btn pri" style="margin-top:12px" data-a="wAdd">${ic('plus', 16, '', 2.2)}${L('Add widgets', 'Añadir widgets')}</button></div></div>`}`;
  },
  mount() { if (homeW().some(w => w.id === 'weather') && (!WX || Date.now() - WX.at > 15 * 60e3 || WX.lat !== S.profile.lat || WX.unit !== S.profile.unit)) loadWeather(); },
};
A.clearSample = () => clearSample();
A.planTomorrow = () => goalModal({ date: ymd(addDays(today(), 1)) });
P.banner = () => homeBanner();
function homeBanner() {
  const html = bannerInner();
  return html ? html.replace('<div class="banner"', '<div class="banner" data-part="banner"') : '<div data-part="banner" hidden></div>';
}
function bannerInner() {
  if (MODE === 'cloud') return '';
  const sign = cloudState !== 'off' ? `<button class="btn sm pri" data-a="signIn">${ic('user', 15)}${L('Sign in with Google', 'Entrar con Google')}</button>` : '';
  if (S.sample) return `<div class="banner" data-in>${ic('info', 18)}<span>${L('This is a demo with sample data.', 'Esto es una demo con datos de ejemplo.')} ${sign ? L('Sign in to start your own planner — it syncs across your devices.', 'Entra para empezar tu propio planner: se sincroniza entre tus dispositivos.') : L('Clear it whenever you want to start your own.', 'Bórralos cuando quieras empezar el tuyo.')}</span>${sign}<button class="btn sm" data-a="clearSample">${L('Clear sample data', 'Borrar datos de ejemplo')}</button></div>`;
  return sign ? `<div class="banner" data-in>${ic('cloud', 18)}<span>${L('Demo mode: your planner lives in this browser only. Sign in to keep it in sync on your phone and other computers.', 'Modo demo: tu planner vive solo en este navegador. Entra para tenerlo sincronizado en el móvil y en otros ordenadores.')}</span>${sign}</div>` : '';
}

/* ---------- widgets ---------- */
const WSZ_FR = { s: .25, m: 1 / 3, l: .5, xl: 2 / 3, f: 1 };
// a tiny bar that fills as much of its frame as the widget fills the row
const wszIcon = z => `<svg viewBox="0 0 20 12" width="20" height="12" aria-hidden="true"><rect x=".75" y=".75" width="18.5" height="10.5" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".5"/><rect x="2.6" y="2.6" width="${(14.8 * WSZ_FR[z]).toFixed(2)}" height="6.8" rx="1.3" fill="currentColor"/></svg>`;
const WSZ_NAME = { s: ['Quarter width', 'Un cuarto'], m: ['A third', 'Un tercio'], l: ['Half width', 'La mitad'], xl: ['Two thirds', 'Dos tercios'], f: ['Full width', 'Ancho completo'] };
const WIDGETS = {
  rings: { p: 'rings', tone: 'var(--acc)', ic: 'spark', n: ['Your day', 'Tu día'], d: ['Goals, habits and water as three rings to close', 'Metas, hábitos y agua en tres anillos que cerrar'], size: 'l', sizes: ['m', 'l', 'xl'] },
  clock: { p: 'clock', tone: '#5E5CE6', ic: 'clock', n: ['Clock & progress', 'Reloj y progreso'], d: ['Time, date and how much of the day, week, month and year has gone', 'Hora, fecha y cuánto llevas de día, semana, mes y año'], size: 's', sizes: ['s', 'm', 'l'] },
  weather: { p: 'wx', tone: '#64D2FF', ic: 'sun', n: ['Weather', 'El tiempo'], d: ['Now and the next four days', 'Ahora y los próximos cuatro días'], size: 's', sizes: ['s', 'm', 'l'] },
  quote: { p: 'quote', tone: '#AC8E68', ic: 'quote', n: ['Quote of the day', 'Frase del día'], d: ['Spanish writers, a new line every day', 'Escritores españoles, una frase nueva cada día'], size: 'l', sizes: ['m', 'l', 'xl', 'f'] },
  calendar: { p: 'cal', tone: '#FF453A', ic: 'cal', n: ['Calendar', 'Calendario'], d: ['The month, with your planned goals', 'El mes, con tus metas planificadas'], size: 'm', sizes: ['m', 'l'] },
  goals: { p: 'goals', tone: 'var(--acc)', ic: 'target', n: ['Daily goals', 'Metas diarias'], d: ['Today’s goals, or any other day’s', 'Las metas de hoy o de cualquier otro día'], size: 'm', sizes: ['m', 'l', 'xl'] },
  focus: { p: 'focus', tone: '#BF5AF2', ic: 'bolt', n: ['Focus timer', 'Temporizador de foco'], d: ['Pomodoro with short and long breaks', 'Pomodoro con descansos cortos y largos'], size: 'm', sizes: ['s', 'm'] },
  habits: { p: 'habits', tone: '#FF9F0A', ic: 'flame', n: ['Habit tracker', 'Hábitos'], d: ['This week’s habits and your streaks', 'Los hábitos de la semana y tus rachas'], size: 'xl', sizes: ['l', 'xl', 'f'] },
  work: { p: 'worknow', tone: '#0A84FF', ic: 'work', n: ['Work', 'Trabajo'], d: ['What’s in progress and what’s next', 'Lo que está en curso y lo siguiente'], size: 'm', sizes: ['m', 'l'] },
  money: { p: 'money', tone: '#FFB340', ic: 'wallet', n: ['Monthly spending', 'Gasto del mes'], d: ['Budget left and top categories', 'Presupuesto restante y categorías principales'], size: 'm', sizes: ['s', 'm', 'l'] },
  savings: { p: 'savesnap', tone: '#63E6BE', ic: 'coins', n: ['Savings', 'Ahorros'], d: ['Progress of every savings goal', 'El progreso de cada meta de ahorro'], size: 'm', sizes: ['s', 'm', 'l'] },
  gym: { p: 'gymweek', tone: '#FF375F', ic: 'gym', n: ['Gym this week', 'Gym esta semana'], d: ['Sessions, streak and today’s plan', 'Sesiones, racha y el plan de hoy'], size: 'm', sizes: ['m', 'l'] },
  water: { p: 'water', tone: '#40C8E0', ic: 'drop', n: ['Water intake', 'Agua'], d: ['Glasses today and over the last week', 'Vasos de hoy y de la última semana'], size: 'm', sizes: ['s', 'm', 'l'] },
  upcoming: { p: 'upcoming', tone: '#7D7AFF', ic: 'flag', n: ['Coming up', 'Próximamente'], d: ['Planned goals and ticket due dates', 'Metas planificadas y vencimientos de tickets'], size: 'xl', sizes: ['m', 'l', 'xl', 'f'] },
  note: { p: 'hnote', tone: '#FFD60A', ic: 'note', n: ['Today’s note', 'Nota de hoy'], d: ['A quick note for today', 'Una nota rápida para hoy'], size: 'm', sizes: ['s', 'm', 'l'] },
  month: { p: 'mgoals', tone: '#30D158', ic: 'flag', n: ['Month goals', 'Metas del mes'], d: ['What would make this month a win', 'Lo que haría de este mes un éxito'], size: 'm', sizes: ['s', 'm', 'l'] },
  year: { p: 'ygoals', tone: '#63E6BE', ic: 'flag', n: ['Year goals', 'Metas del año'], d: ['The big ones for this year', 'Las grandes metas de este año'], size: 'm', sizes: ['s', 'm', 'l'] },
  glance: { p: 'yglance', tone: '#BF5AF2', ic: 'spark', n: ['Year at a glance', 'El año de un vistazo'], d: ['Days left, workouts, savings and tickets closed', 'Días que quedan, entrenos, ahorro y tickets cerrados'], size: 'm', sizes: ['s', 'm', 'l'] },
  records: { p: 'prs', tone: '#FF9F0A', ic: 'trophy', n: ['Personal records', 'Récords personales'], d: ['Your heaviest lifts', 'Tus levantamientos más pesados'], size: 'm', sizes: ['m', 'l'] },
  weight: { p: 'bw', tone: '#FF375F', ic: 'scale', n: ['Bodyweight', 'Peso corporal'], d: ['The trend of your weigh-ins', 'La tendencia de tus pesajes'], size: 'm', sizes: ['m', 'l'] },
};
// a calm first screen: the day at a glance, then what to do; everything else is one tap away in "Add widget"
const HOME_DEFAULT = ['rings', 'clock', 'weather', 'goals', 'calendar', 'quote', 'habits', 'work', 'upcoming', 'reminders'];
const HOME_SIZE = { clock: 's', weather: 's', rings: 'l', goals: 'm', calendar: 'm', quote: 'm', habits: 'xl', work: 'm', upcoming: 'xl', focus: 'm', reminders: 'm' };
const wn = id => L(...WIDGETS[id].n);
function homeW() {
  const l = S.home && Array.isArray(S.home.w) ? S.home.w : HOME_DEFAULT.map(id => ({ id, size: HOME_SIZE[id] || WIDGETS[id].size }));
  return l.filter(w => WIDGETS[w.id]).map(w => ({ id: w.id, size: WIDGETS[w.id].sizes.includes(w.size) ? w.size : WIDGETS[w.id].size }));
}
function setHome(list) { S.home = { w: list.map(w => ({ id: w.id, size: w.size })) }; save(); }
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
    el.dataset.drag = id;
    el.insertAdjacentHTML('beforeend', `<div class="wshade"></div>
      <button class="wdel" data-a="wDel" data-w="${id}" aria-label="${L('Remove', 'Quitar')} ${esc(wn(id))}">${ic('minus', 14, '', 3)}</button>
      <div class="wbar"><span class="wgrip">${ic('grip', 16)}</span><span class="wname">${esc(wn(id))}</span>
      <span class="wsz" role="group" aria-label="${L('Width', 'Ancho')}">${def.sizes.map(z => `<button type="button" data-a="wSize" data-w="${id}" data-s="${z}" class="${z === size ? 'on' : ''}" title="${L(...WSZ_NAME[z])}" aria-label="${L(...WSZ_NAME[z])}" aria-pressed="${z === size}">${wszIcon(z)}</button>`).join('')}</span></div>`);
  } else delete el.dataset.drag;
  return el;
}
const rehome = () => flip(document.body, () => render(false));
A.hEdit = () => { U.hEdit = true; rehome(); };
A.hDone = () => { U.hEdit = false; rehome(); toast(L('Home screen saved', 'Pantalla principal guardada'), 'check'); };
A.wDel = el => { snapshot(); setHome(homeW().filter(w => w.id !== el.dataset.w)); rehome(); toast(L(`${wn(el.dataset.w)} removed`, `${wn(el.dataset.w)} quitado`), 'minus', { undo: true }); };
A.wSize = el => { const l = homeW(), w = l.find(x => x.id === el.dataset.w); if (!w) return; w.size = el.dataset.s; setHome(l); rehome(); };
A.wReset = () => { snapshot(); S.home = null; save(); rehome(); toast(L('Default layout restored', 'Diseño por defecto restaurado'), 'reset', { undo: true }); };
A.wAdd = () => {
  const on = new Set(homeW().map(w => w.id)), off = Object.keys(WIDGETS).filter(id => !on.has(id));
  modal(L('Add a widget', 'Añadir un widget'), off.length
    ? `<div class="wgal">${off.map(id => `<div class="wg"><span class="wg-ic">${ic(WIDGETS[id].ic, 20)}</span><div class="wg-t"><b>${esc(wn(id))}</b><small>${esc(L(...WIDGETS[id].d))}</small></div><button type="button" class="btn sm ok" data-a="wAddOne" data-w="${id}">${ic('plus', 14, '', 2.4)}${L('Add', 'Añadir')}</button></div>`).join('')}</div>`
    : `<div class="empty">${L('Every widget is already on your home screen.', 'Ya tienes todos los widgets en tu pantalla principal.')}</div>`,
    { submit: L('Done', 'Listo'), wide: true, onSubmit: () => { } });
};
A.wAddOne = el => {
  const id = el.dataset.w; setHome([...homeW(), { id, size: WIDGETS[id].size }]); closeModal();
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
  const p = S.profile;
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max&timezone=auto&forecast_days=5${p.unit === 'F' ? '&temperature_unit=fahrenheit&wind_speed_unit=mph' : ''}`;
    const r = await fetch(url); if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    WX = { at: Date.now(), lat: p.lat, unit: p.unit, cur: j.current, d: j.daily };
    try { localStorage.setItem('dp.wx', JSON.stringify(WX)); } catch { }
  } catch (e) { U.wxErr = true; }
  U.wxBusy = false;
  if (force || cur === 'home') { refresh('wx'); const c = $('[data-part="wx"]'); if (c && !reduced()) c.querySelector('.now')?.animate([{ opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 600, easing: CB }); }
}
A.wxRefresh = () => loadWeather(true);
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
  const planned = sum(Object.keys(S.goals).filter(k => k.startsWith(mk)), k => S.goals[k].length);
  return `<div class="card s4 col-flex" data-part="cal">
    <div class="ch"><h3>${ic('cal', 17)}${cap(fd(new Date(y, m - 1, 1), { month: 'long', year: 'numeric' }))}</h3>
      <span class="r"><button class="btn sm ic ghost" data-a="calNav" data-d="-1" aria-label="${L('Previous month', 'Mes anterior')}">${ic('cl', 16)}</button><button class="btn sm ghost" data-a="calToday">${L('Today', 'Hoy')}</button><button class="btn sm ic ghost" data-a="calNav" data-d="1" aria-label="${L('Next month', 'Mes siguiente')}">${ic('cr', 16)}</button></span></div>
    <div class="cal"><div class="hd">${wdNames().map(w => `<span>${w.slice(0, 2)}</span>`).join('')}</div>
    <div class="gd">${cells.map(d => {
      const k = ymd(d), gs = oneOffs(k);
      const dots = gs.slice(0, 3).map(g => `<i class="${(g.target > 1 ? g.count >= g.target : g.done) ? '' : 'a'}"></i>`).join('');
      return `<button class="dd${d.getMonth() !== m - 1 ? ' out' : ''}${k === T ? ' today' : ''}${k === sel ? ' sel' : ''}" data-a="pickDay" data-k="${k}" aria-label="${fd(d, { day: 'numeric', month: 'long' })}"><span class="n">${d.getDate()}</span>${dots ? `<span class="dots">${dots}</span>` : ''}</button>`;
    }).join('')}</div></div>
    <div class="row sb push" style="padding-top:12px"><span class="faint" style="font-size:13px">${L(`${planned} goal${planned === 1 ? '' : 's'} planned this month`, `${planned} meta${planned === 1 ? '' : 's'} planificada${planned === 1 ? '' : 's'} este mes`)}</span><a class="lnk" href="#planner" data-go="planner">${L('Open the planner', 'Abrir el planificador')} ${ic('right', 14)}</a></div>
  </div>`;
};
A.calNav = el => { const d = pd((U.calM || ymk(today())) + '-01'); U.calM = ymk(addMonths(d, +el.dataset.d)); refresh('cal', 'mgoals'); slideIn($('[data-part="cal"] .gd'), +el.dataset.d); };
A.calToday = () => { U.calM = ymk(today()); U.sel = tkey(); refresh('cal', 'goals', 'mgoals'); };
A.pickDay = el => {
  U.sel = el.dataset.k; const m = el.dataset.k.slice(0, 7), moved = m !== (U.calM || ymk(today())); if (moved) U.calM = m;
  refresh('cal', 'goals', 'pday', ...(moved ? ['mgrid', 'mgoals'] : []));
  if (!moved) $$('.mc').forEach(c => c.classList.toggle('sel', c.dataset.k === U.sel));
  pop($(`[data-part="cal"] [data-k="${U.sel}"] .n`)); const pd0 = $('[data-part="pday"]'); if (pd0 && !reduced()) pd0.animate([{ opacity: .4, filter: 'blur(6px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 380, easing: CB });
};
function slideIn(el, dir) { if (el && !reduced()) el.animate([{ opacity: 0, transform: `translateX(${dir * 24}px)`, filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 460, easing: CB }); }

/* ---------- goals (shared by Today + Planner) ---------- */
const RULES = d => [['once', L('Once', 'Una vez')], ['daily', L('Every day', 'Cada día')], ['weekdays', L('Weekdays', 'Entre semana')], ['w' + d.getDay(), L('Every ', 'Cada ') + fd(d, { weekday: 'long' })]];
const ruleName = r => r === 'daily' ? L('every day', 'cada día') : r === 'weekdays' ? L('on weekdays', 'entre semana') : r?.[0] === 'w' ? L('every ', 'cada ') + dayName(+r.slice(1)) : '';
function goalList(key) {
  const gs = goalsFor(key).sort((a, b) => a.done - b.done);
  if (!gs.length) return `<div class="empty">${ic('target', 28)}${key === tkey() ? L('Nothing planned for today yet.', 'Aún no hay nada planificado para hoy.') : L(`Nothing planned for ${esc(relDay(key))} yet.`, `Aún no hay nada para: ${esc(relDay(key))}.`)}<br>${L('Add a goal below — or pick another date to plan ahead.', 'Añade una meta abajo o elige otra fecha para planificar.')}</div>`;
  return `<div class="goals">${gs.map(g => `<div class="gl${g.done ? ' done' : ''}" data-flip="${g.id}">
    <button class="ck${g.done ? ' on' : ''}" data-a="gToggle" data-k="${key}" data-id="${g.id}" aria-label="${g.done ? L('Mark as not done', 'Marcar como pendiente') : L('Mark as done', 'Marcar como hecha')}">${ic('check', 14, '', 3)}</button>
    <span class="tx">${esc(g.text)}</span>
    ${g.rec ? `<span class="rp" title="${L('Repeats', 'Se repite')} ${ruleName(g.rec)}">${ic('repeat', 15)}</span>` : ''}
    ${g.target > 1 ? `<span class="cnt">${g.count}/${g.target}<button class="btn sm ic" data-a="gBump" data-k="${key}" data-id="${g.id}" aria-label="${L('Add one', 'Sumar uno')}">${ic('plus', 14, '', 2.2)}</button></span>` : ''}
    <button class="btn sm ic ghost del" data-a="gDel" data-k="${key}" data-id="${g.id}" aria-label="${L('Delete goal', 'Borrar meta')}">${ic('x', 15)}</button>
  </div>`).join('')}</div>`;
}
const shortDay = key => key === tkey() ? L('Today', 'Hoy') : fd(key, { day: 'numeric', month: 'short', ...(pd(key).getFullYear() !== today().getFullYear() ? { year: 'numeric' } : {}) });
function goalAdd(key, ctx) {
  const d = pd(key);
  return `<form data-f="addGoal" data-ctx="${ctx}">
    <div class="addg"><input type="text" id="gIn-${ctx}" name="text" placeholder="${L('Add a goal…', 'Añade una meta…')}" autocomplete="off" maxlength="160" aria-label="${L('New goal', 'Nueva meta')}">
      <label class="datebtn" title="${L('Plan it for another day', 'Planifícala para otro día')}">${ic('cal', 14)}<span>${shortDay(key)}</span><input type="date" name="date" value="${key}" data-ch="gDate" aria-label="${L('Date', 'Fecha')}"></label>
      <button type="button" class="btn sm ic ghost" data-a="gOpts" aria-label="${L('More options', 'Más opciones')}">${ic('more', 16)}</button>
      <button class="btn sm ic pri" aria-label="${L('Add goal', 'Añadir meta')}">${ic('plus', 16, '', 2.4)}</button></div>
    <div class="row wrap gopts${U.gOpts ? '' : ' hide'}" style="margin-top:8px;font-size:13px;color:var(--ink3)">
      <span>${L('Repeat', 'Repetir')}</span><select class="mini-sel" name="rule">${RULES(d).map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select>
      <span>${L('Times', 'Veces')}</span><input class="mini-sel" name="target" type="number" min="1" max="999" value="1" style="width:58px" aria-label="${L('Times', 'Veces')}">
      <span class="faint">${L('e.g. “Read pages” × 20', 'p. ej. «Leer páginas» × 20')}</span></div>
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
    <div class="ch"><h3>${ic('target', 17)}${L('Daily goals', 'Metas diarias')}</h3><span class="r">
      <button class="btn sm ic ghost" data-a="selShift" data-d="-1" aria-label="${L('Previous day', 'Día anterior')}">${ic('cl', 16)}</button>
      <button class="btn sm ghost" data-a="selToday" style="min-width:96px">${esc(relDay(key))}</button>
      <button class="btn sm ic ghost" data-a="selShift" data-d="1" aria-label="${L('Next day', 'Día siguiente')}">${ic('cr', 16)}</button></span></div>
    ${goalList(key)}${goalAdd(key, 'home')}${goalProgress(key)}
  </div>`;
};
const goalParts = () => ['goals', 'cal', 'pday', 'mgrid', 'upcoming', 'rings'];
function regoal(focusSel) { flip(document.body, () => refresh(...goalParts())); if (focusSel) pop($(focusSel)); }
A.selShift = el => { U.sel = ymd(addDays(pd(U.sel || tkey()), +el.dataset.d)); U.calM = U.sel.slice(0, 7); refresh('goals', 'cal', 'pday', 'mgrid'); slideIn($('[data-part="goals"] .goals, [data-part="goals"] .empty'), +el.dataset.d); };
A.selToday = () => { U.sel = tkey(); U.calM = ymk(today()); refresh('goals', 'cal'); };
A.gToggle = el => { const k = el.dataset.k, g = goalsFor(k).find(x => x.id === el.dataset.id); if (!g) return; setGoalCount(k, g.id, g.done ? 0 : g.target); regoal(`[data-id="${g.id}"].ck`); if (!g.done && goalsFor(k).every(x => x.done)) confetti($(`[data-id="${g.id}"].ck`)), toast(L('Every goal done. Nice work!', 'Todas las metas hechas. ¡Bien hecho!'), 'spark'); };
A.gBump = el => { const k = el.dataset.k, g = goalsFor(k).find(x => x.id === el.dataset.id); if (!g) return; setGoalCount(k, g.id, g.count + 1); regoal(`[data-a="gBump"][data-id="${g.id}"]`); };
A.gDel = el => { snapshot(); const k = el.dataset.k, g = goalsFor(k).find(x => x.id === el.dataset.id); delGoal(k, el.dataset.id); regoal(); toast(g?.rec ? L('Repeating goal stopped from this day', 'La meta repetida termina en este día') : L('Goal deleted', 'Meta borrada'), 'trash', { undo: true }); };
A.gOpts = () => { U.gOpts = !U.gOpts; $$('.gopts').forEach(o => o.classList.toggle('hide', !U.gOpts)); };
A.gMove = el => { const k = el.dataset.k, to = k === tkey() ? ymd(addDays(today(), 1)) : tkey(); const n = moveUnfinished(k, to); regoal(); toast(L(`${n} goal${n > 1 ? 's' : ''} moved to ${relDay(to).toLowerCase()}`, `${n} meta${n > 1 ? 's' : ''} movida${n > 1 ? 's' : ''} a ${relDay(to).toLowerCase()}`), 'right'); };
CH.gDate = el => { const lab = el.parentElement.querySelector('span'); if (el.value) lab.textContent = shortDay(el.value); const rs = el.form.rule; if (rs && el.value) { const v = rs.value; rs.innerHTML = RULES(pd(el.value)).map(([a, b]) => `<option value="${a}">${b}</option>`).join(''); rs.value = v[0] === 'w' ? 'w' + pd(el.value).getDay() : v; } };
F.addGoal = (f, d) => {
  if (!d.text?.trim()) { f.text.focus(); return; }
  const key = d.date || U.sel || tkey(); addGoal(key, d.text, { rule: d.rule || 'once', target: d.target });
  const shown = U.sel || tkey();
  if (key !== shown) toast(L(`Planned for ${relDay(key)}`, `Planificada para: ${relDay(key)}`), 'cal');
  regoal(); const inp = document.getElementById(`gIn-${f.dataset.ctx}`); if (inp) { inp.value = ''; inp.focus(); }
};
function goalModal(o = {}) {
  const key = o.date || U.sel || tkey(), d = pd(key);
  modal(L('New goal', 'Nueva meta'), `
    <label class="f">${L('What do you want to get done?', '¿Qué quieres conseguir?')}<input class="in" name="text" required maxlength="160" placeholder="${L('e.g. Run 5 km, Call the bank, Read 20 pages', 'p. ej. Correr 5 km, Llamar al banco, Leer 20 páginas')}"></label>
    <div class="fld"><span>${L('Scope', 'Alcance')}</span><div class="seg" id="segScope"><button type="button" class="on" data-a="segPick" data-v="day">${L('Day', 'Día')}</button><button type="button" data-a="segPick" data-v="month">${L('Month', 'Mes')}</button><button type="button" data-a="segPick" data-v="year">${L('Year', 'Año')}</button><input type="hidden" name="scope" value="day"></div></div>
    <div class="grid2"><label class="f">${L('Date', 'Fecha')}<input class="in" type="date" name="date" value="${key}" data-ch="gDate"></label>
    <label class="f">${L('Repeat', 'Repetir')}<select class="in" name="rule">${RULES(d).map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label></div>
    <label class="f">${L('Times to complete', 'Veces para completarla')}<input class="in" type="number" name="target" min="1" max="999" value="1"></label>`,
    {
      submit: L('Add goal', 'Añadir meta'), onSubmit: v => {
        if (!v.text.trim()) return false;
        const k = v.date || key;
        if (v.scope === 'month') { listGoals('monthGoals', k.slice(0, 7)).push({ id: uid(), text: v.text.trim(), done: false }); save(); toast(L(`Added to ${fd(k, { month: 'long', year: 'numeric' })} goals`, `Añadida a las metas de ${fd(k, { month: 'long', year: 'numeric' })}`), 'flag'); }
        else if (v.scope === 'year') { listGoals('yearGoals', k.slice(0, 4)).push({ id: uid(), text: v.text.trim(), done: false }); save(); toast(L(`Added to ${k.slice(0, 4)} goals`, `Añadida a las metas de ${k.slice(0, 4)}`), 'flag'); }
        else { addGoal(k, v.text, { rule: v.rule, target: v.target }); toast(L(`Goal planned for ${relDay(k)}`, `Meta planificada para: ${relDay(k)}`), 'target'); }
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
P.focus = () => {
  const f = fcur(), left = fLeft(), C = 2 * Math.PI * 88, done = S.focus.done[tkey()] || 0;
  return `<div class="card s3 col-flex" data-part="focus">
    <div class="ch"><h3>${ic('bolt', 17)}${L('Focus session', 'Sesión de foco')}</h3><span class="fdots" title="${L(`${done} sessions today`, `${done} sesiones hoy`)}">${Array.from({ length: Math.max(4, done) }, (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('')}</span></div>
    <div class="focus">
      <div class="ring"><svg viewBox="0 0 200 200"><circle class="tr" cx="100" cy="100" r="88" fill="none" stroke-width="9"/><circle id="fRing" class="fg" cx="100" cy="100" r="88" fill="none" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - left / fTotal())}"/></svg>
        <div class="ctr"><b id="fTime">${mmss(left)}</b><span>${FMODES()[f.mode]}</span></div></div>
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
  const t = $('#fTime'); if (t) { t.textContent = mmss(left); const r = $('#fRing'); if (r) r.style.strokeDashoffset = 2 * Math.PI * 88 * (1 - left / fTotal()); }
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

/* ---------- habits ---------- */
function habitStreak(h) { let n = 0, d = today(); if (!S.habitLog[ymd(d)]?.[h.id]) d = addDays(d, -1); while (S.habitLog[ymd(d)]?.[h.id]) { n++; d = addDays(d, -1); } return n; }
P.habits = () => {
  const ws = weekStartOf(today()), days = Array.from({ length: 7 }, (_, i) => addDays(ws, i)), T = tkey();
  const doneToday = S.habits.filter(h => S.habitLog[T]?.[h.id]).length;
  return `<div class="card s7 h-hab" data-part="habits">
    <div class="ch"><h3>${ic('flame', 17)}${L('Habit tracker', 'Hábitos')}</h3><span class="r"><span class="faint" style="font-size:13px">${L(`${doneToday} of ${S.habits.length} done today`, `${doneToday} de ${S.habits.length} hechos hoy`)}</span><button class="btn sm ghost" data-a="habitsEdit">${ic('edit', 14)}${L('Edit', 'Editar')}</button></span></div>
    ${S.habits.length ? `<div style="overflow-x:auto"><table class="hab"><thead><tr><th>${L('Habit', 'Hábito')}</th>${days.map(d => `<th class="${ymd(d) === T ? 'now' : ''}">${fd(d, { weekday: 'narrow' })}</th>`).join('')}<th></th></tr></thead><tbody>
    ${S.habits.map(h => `<tr><td>${esc(h.n)}</td>${days.map(d => { const k = ymd(d), on = !!S.habitLog[k]?.[h.id]; return `<td><button class="hbtn${on ? ' on' : ''}${k > T ? ' fut' : ''}" data-a="habitTog" data-k="${k}" data-h="${h.id}" aria-label="${esc(h.n)} ${fd(d, { weekday: 'long' })}">${on ? ic('check', 14, '', 3) : ''}</button></td>`; }).join('')}<td class="st">${ic('flame', 13)} ${habitStreak(h)}${L('d', ' d')}</td></tr>`).join('')}
    </tbody></table></div>` : `<div class="empty">${L('No habits yet.', 'Aún no hay hábitos.')}<br><button class="btn sm" style="margin-top:10px" data-a="habitsEdit">${L('Add habits', 'Añadir hábitos')}</button></div>`}
  </div>`;
};
A.habitTog = el => { const { k, h } = el.dataset; const Lg = (S.habitLog[k] ||= {}); Lg[h] ? delete Lg[h] : Lg[h] = 1; save(); refresh('habits', 'rings'); pop($(`[data-a="habitTog"][data-k="${k}"][data-h="${h}"]`)); };
A.habitsEdit = () => modal(L('Habits', 'Hábitos'), `<div class="fld"><span>${L('One habit per line — reorder by moving lines', 'Un hábito por línea; cambia el orden moviendo las líneas')}</span><textarea class="in" name="list" rows="8">${esc(S.habits.map(h => h.n).join('\n'))}</textarea></div>`, {
  onSubmit: v => { const names = v.list.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 20); S.habits = names.map(n => S.habits.find(h => h.n === n) || { id: uid(), n }); save(); render(false); }
});

/* ---------- work snapshot ---------- */
P.worknow = () => {
  const T = tkey(), doing = S.tickets.filter(t => t.status === 'doing'), todo = S.tickets.filter(t => t.status === 'todo');
  const doneT = S.tickets.filter(t => t.status === 'done' && t.doneAt && ymd(new Date(t.doneAt)) === T).length;
  const list = (doing.length ? doing : [...todo].sort((a, b) => a.priority - b.priority || a.order - b.order)).slice(0, 3);
  return `<div class="card s5" data-part="worknow">
    <div class="ch"><h3>${ic('work', 17)}${L('Work', 'Trabajo')}</h3><a class="lnk" href="#work" data-go="work">${L('Open board', 'Abrir tablero')} ${ic('right', 14)}</a></div>
    <div class="stats3"><div><b data-count="${doing.length}">${doing.length}</b><span>${nm(STATUS.doing)}</span></div><div><b data-count="${todo.length}">${todo.length}</b><span>${nm(STATUS.todo)}</span></div><div><b data-count="${doneT}">${doneT}</b><span>${L('Done today', 'Hechos hoy')}</span></div></div>
    ${list.length ? `<div class="wn">${list.map(t => `<div class="it" data-a="openTk" data-id="${t.id}">
      ${labById(t.lab) ? `<i class="wlab${t.status === 'doing' ? ' on' : ''}" style="--lc:${labById(t.lab).c}"></i>` : t.status === 'doing' ? '<i class="live"></i>' : `<i style="width:8px;height:8px;border-radius:50%;background:${PRI[t.priority].c};flex:none"></i>`}
      <div class="tt"><div>${esc(t.title)}</div><small class="mono">${esc(tcode(t))} · ${labById(t.lab) ? esc(labById(t.lab).n) + ' · ' : ''}${nm(PRI[t.priority])}</small></div>
      ${t.status === 'doing' ? `<span class="mono nowrap" style="font-size:13px;color:#7cc0ff" data-timer="${t.id}"><span>${hms(spentMs(t))}</span></span>` : `<span class="faint nowrap" style="font-size:12.5px">${t.due ? L('Due ', 'Vence: ') + esc(relDay(t.due)) : ''}</span>`}
    </div>`).join('')}</div>` : `<div class="empty">${L('Queue is clear. Enjoy it.', 'Cola vacía. Disfrútalo.')}</div>`}
  </div>`;
};
A.openTk = el => go('work').then(() => openTicket(el.dataset.id));

/* ---------- money + savings + gym snapshots ---------- */
P.money = () => {
  const mk = ymk(today()), sp = spentIn(mk), b = S.budget || 0, pct = b ? Math.min(100, sp / b * 100) : 0, over = sp > b;
  const daysLeft = dim(today().getFullYear(), today().getMonth()) - today().getDate() + 1;
  const cats = Object.entries(txIn(mk).filter(t => t.type === 'exp').reduce((a, t) => (a[t.cat] = (a[t.cat] || 0) + t.amt, a), {})).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const month = fd(today(), { month: 'long' });
  return `<div class="card s4 money" data-part="money">
    <div class="ch"><h3>${ic('wallet', 17)}${L(`${cap(month)} spending`, `Gasto de ${month}`)}</h3><button class="btn sm" data-a="addExp">${ic('plus', 14, '', 2.2)}${L('Expense', 'Gasto')}</button></div>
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

/* ---------- water ---------- */
P.water = () => {
  const n = S.water[tkey()] || 0, t = S.waterTarget;
  return `<div class="card s4 col-flex" data-part="water">
    <div class="ch"><h3>${ic('drop', 17)}${L('Water intake', 'Agua')}</h3><span class="faint" style="font-size:13px">${num(n * .25, 2)} L ${L('of', 'de')} ${num(t * .25, 1)} L</span></div>
    <div class="drops">${Array.from({ length: Math.max(t, n) }, (_, i) => `<button class="${i < n ? 'on' : ''}" data-a="water" data-n="${i + 1}" aria-label="${L(`${i + 1} glasses`, `${i + 1} vasos`)}">${ic('drop', 26, '', 1.4)}</button>`).join('')}</div>
    <div class="row sb"><span style="font-size:15px;font-weight:600">${L(`${n} of ${t} glasses`, `${n} de ${t} vasos`)}</span><span class="row"><button class="btn sm ic" data-a="waterStep" data-d="-1" aria-label="${L('One less', 'Uno menos')}">${ic('minus', 15)}</button><button class="btn sm ic ok" data-a="waterStep" data-d="1" aria-label="${L('One more', 'Uno más')}">${ic('plus', 15, '', 2.2)}</button></span></div>
    <div class="wbars">${Array.from({ length: 7 }, (_, i) => { const d = addDays(today(), i - 6), v = S.water[ymd(d)] || 0; return `<div class="${i === 6 ? 't' : ''}" title="${L(`${v} glasses`, `${v} vasos`)}"><i data-grow style="height:${Math.min(100, v / t * 100)}%"></i>${fd(d, { weekday: 'narrow' })}</div>`; }).join('')}</div>
    <div class="faint" style="font-size:12.5px">${L(`Last 7 days · goal ${t} glasses`, `Últimos 7 días · objetivo ${t} vasos`)}</div>
  </div>`;
};
A.water = el => { const k = tkey(), n = +el.dataset.n; S.water[k] = (S.water[k] === n ? n - 1 : n); save(); refresh('water', 'rings'); pop($(`[data-a="water"][data-n="${n}"]`)); };
A.waterStep = el => { const k = tkey(); S.water[k] = clamp((S.water[k] || 0) + +el.dataset.d, 0, 30); save(); refresh('water', 'rings'); if (+el.dataset.d > 0 && S.water[k] === S.waterTarget) toast(L('Hydration goal reached', 'Objetivo de agua cumplido'), 'drop'); };

/* ---------- coming up ---------- */
P.upcoming = () => {
  const T = tkey(), items = [];
  Object.keys(S.goals).filter(k => k > T).sort().forEach(k => S.goals[k].forEach(g => items.push({ k, t: g.text, kind: L('Goal', 'Meta'), cls: 'acc' })));
  S.tickets.filter(t => t.due && t.due >= T && t.status !== 'done').forEach(t => items.push({ k: t.due, t: `${tcode(t)} · ${t.title}`, kind: L('Due', 'Vence'), cls: 'blue', id: t.id }));
  (S.rem || []).filter(r => !r.done && r.at.slice(0, 10) >= T).forEach(r => items.push({ k: r.at.slice(0, 10), t: `${fTime(new Date(r.at))} · ${r.t}`, kind: L('Reminder', 'Aviso'), cls: 'orange', rem: r.id }));
  items.sort((a, b) => a.k.localeCompare(b.k));
  return `<div class="card s8 h-up" data-part="upcoming">
    <div class="ch"><h3>${ic('flag', 17)}${L('Coming up', 'Próximamente')}</h3><button class="btn sm" data-a="planAhead">${ic('cal', 14)}${L('Plan ahead', 'Planificar')}</button></div>
    ${items.length ? `<div class="up-list">${items.slice(0, 7).map(i => `<div class="up-it"${i.id ? ` data-a="openTk" data-id="${i.id}" style="cursor:pointer"` : i.rem ? ` data-a="remEdit" data-id="${i.rem}" style="cursor:pointer"` : ''}><span class="when">${esc(relDay(i.k))}</span><span class="what">${esc(i.t)}</span><span class="chip ${i.cls}">${i.kind}</span></div>`).join('')}</div>` : `<div class="empty">${L('Nothing scheduled yet. Plan a goal for any future date — even next January.', 'Aún no hay nada programado. Planifica una meta para cualquier fecha futura, incluso el próximo enero.')}</div>`}
  </div>`;
};
A.planAhead = () => goalModal({ date: ymd(addDays(today(), 1)) });

/* ---------- today's note (extra widget) ---------- */
P.hnote = () => {
  const k = tkey();
  return `<div class="card col-flex" data-part="hnote"><div class="ch"><h3>${ic('note', 17)}${L('Today’s note', 'Nota de hoy')}</h3><span class="faint" style="font-size:13px">${cap(fd(today(), { weekday: 'short', day: 'numeric', month: 'short' }))}</span></div>
    <textarea class="in" id="homeNote" rows="5" style="flex:1" data-inp="note" data-k="${k}" placeholder="${L('Anything to remember today…', 'Algo que recordar hoy…')}">${esc(S.notes[k] || '')}</textarea></div>`;
};

/* ---------- your day: three rings to close (goals, habits, water) ---------- */
const RING_COL = { goals: 'var(--acc)', habits: '#FF9F0A', water: '#40C8E0' };
function dayRings() {
  const k = tkey(), gs = goalsFor(k), gd = sum(gs, g => Math.min(1, g.count / g.target));
  const hd = S.habits.filter(h => S.habitLog[k]?.[h.id]).length, w = S.water[k] || 0;
  return [
    { k: 'goals', v: gs.length ? gd / gs.length : 0, a: Math.round(gd), b: gs.length, n: L('Goals', 'Metas') },
    { k: 'habits', v: S.habits.length ? hd / S.habits.length : 0, a: hd, b: S.habits.length, n: L('Habits', 'Hábitos') },
    { k: 'water', v: S.waterTarget ? Math.min(1, w / S.waterTarget) : 0, a: w, b: S.waterTarget, n: L('Glasses of water', 'Vasos de agua') },
  ];
}
P.rings = () => {
  const R = dayRings(), all = R.every(r => r.v >= 1), pct = Math.round(sum(R, r => r.v) / 3 * 100);
  const radii = [82, 60, 38];
  return `<div class="card col-flex" data-part="rings">
    <div class="ch"><h3>${ic('spark', 17)}${L('Your day', 'Tu día')}</h3><span class="chip ${all ? 'acc' : ''}">${all ? L('All rings closed', 'Anillos cerrados') : `${pct}%`}</span></div>
    <div class="rings">
      <svg viewBox="0 0 200 200" class="rg" role="img" aria-label="${R.map(r => `${r.n}: ${r.a}/${r.b}`).join(', ')}">${R.map((r, i) => { const rr = radii[i], C = 2 * Math.PI * rr, off = C * (1 - r.v); return `<circle cx="100" cy="100" r="${rr}" fill="none" stroke="${RING_COL[r.k]}" stroke-opacity=".16" stroke-width="18"/><circle cx="100" cy="100" r="${rr}" fill="none" stroke="${RING_COL[r.k]}" stroke-width="18" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${r.v >= 1 ? 0 : Math.max(off, r.v > 0 ? 0 : C)}" data-ring="${r.v >= 1 ? 0 : off}" transform="rotate(-90 100 100)" style="filter:drop-shadow(0 0 6px color-mix(in srgb, ${RING_COL[r.k]} 55%, transparent))"/>`; }).join('')}</svg>
      <div class="rlist">${R.map(r => `<div class="rli" style="--c:${RING_COL[r.k]}"><i></i><div><b class="tnum">${r.a}<small>/${r.b}</small></b><span>${r.n}</span></div>${r.k === 'water' ? `<button class="btn sm ic ok" data-a="waterStep" data-d="1" aria-label="${L('One more glass', 'Un vaso más')}">${ic('plus', 15, '', 2.4)}</button>` : r.k === 'goals' ? `<button class="btn sm ic ghost" data-a="ringGoals" aria-label="${L('Go to the goals', 'Ir a las metas')}">${ic('right', 15)}</button>` : `<button class="btn sm ic ghost" data-a="ringHabits" aria-label="${L('Go to the habits', 'Ir a los hábitos')}">${ic('right', 15)}</button>`}</div>`).join('')}</div>
    </div>
  </div>`;
};
const toWidget = (id, fallback) => { const c = $(`[data-w="${id}"]`); if (c) { c.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' }); pop(c); } else fallback?.(); };
A.ringGoals = () => toWidget('goals', () => go('planner'));
A.ringHabits = () => toWidget('habits', () => A.habitsEdit());
