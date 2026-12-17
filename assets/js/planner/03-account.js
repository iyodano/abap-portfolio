/* ================= accounts + sync =================
   Guest (demo): everything lives in this browser (localStorage 'dp.planner.v1').
   Signed in with Google: a local copy per account ('dp.planner.u.<uid>') for instant start and offline use,
   kept in sync with Firestore in five parts, so one change only uploads its own part.
   cloud.js (ES module) does the Firebase work and talks to this file through window events. */
const PARTS = {
  core: ['v', 'sample', 'profile', 'work', 'gym', 'quotes', 'focus', 'seq', 'waterTarget', 'budget', 'fin', 'habits', 'home'],
  days: ['goals', 'rec', 'recDone', 'tasks', 'monthGoals', 'yearGoals', 'notes', 'habitLog', 'habitFix', 'dayMode', 'water', 'pnotes', 'rem', 'events', 'imgGone'],
  tickets: ['tickets'],
  money: ['tx', 'savings', 'subs', 'inv'],
  gym: ['workouts', 'weight'],
  ink: ['inks'],                 // handwritten notes (v27): a part of their own, so their strokes never crowd 'days'
};
const DEVICE = (() => { try { let d = localStorage.getItem('dp.device'); if (!d) { d = uid() + uid(); localStorage.setItem('dp.device', d); } return d; } catch { return uid(); } })();
const SY = { status: 'local', last: 0, pending: 0, revs: {}, sent: {}, hold: false, blank: false, unwatch: null, timer: 0, leaving: false, toastAt: 0 };
let ACCOUNT = null, cloudState = 'loading';
const cloudReady = new Promise(res => {
  addEventListener('cloud:ready', () => { cloudState = 'ready'; res(true); syncUI(); refresh('banner'); }, { once: true });
  addEventListener('cloud:off', e => { cloudState = 'off'; U.cloudWhy = e.detail?.reason; res(false); syncUI(); welcomeUI(); refresh('banner'); if (MODE === 'cloud') setSync('offline'); }, { once: true });
});
addEventListener('cloud:user', e => onCloudUser(e.detail));

const strHash = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
const partJSON = p => JSON.stringify(Object.fromEntries(PARTS[p].map(k => [k, S[k]])));
const SESSION = 'dp.session';
function readSession() { try { return JSON.parse(localStorage.getItem(SESSION) || 'null'); } catch { return null; } }
function writeSession(o) { try { localStorage.setItem(SESSION, JSON.stringify(o)); } catch { } }
const metaKey = () => 'dp.sync.' + UID;
function loadMeta() { SY.revs = {}; SY.sent = {}; try { const m = JSON.parse(localStorage.getItem(metaKey()) || '{}'); SY.revs = m.revs || {}; SY.sent = m.sent || {}; } catch { } }
function saveMeta() { try { localStorage.setItem(metaKey(), JSON.stringify({ revs: SY.revs, sent: SY.sent })); } catch { } }
function readGuest() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } }
const hasContent = g => !!(g && ((g.tickets || []).length || Object.keys(g.goals || {}).length || (g.tasks || []).length || (g.tx || []).length || (g.workouts || []).length || (g.savings || []).length || (g.inv?.b || []).length));
function dropLocalAccount() { if (!UID) return; try { localStorage.removeItem('dp.planner.u.' + UID); localStorage.removeItem(metaKey()); } catch { } SY.unwatch?.(); SY.unwatch = null; }

/* ---------- status pill ---------- */
const SYNC_TXT = () => ({
  local: [L('Demo', 'Demo'), L('In this browser only', 'Solo en este navegador')],
  syncing: [L('Syncing…', 'Sincronizando…'), L('Connecting to your account', 'Conectando con tu cuenta')],
  saving: [L('Saving…', 'Guardando…'), L('Uploading your changes', 'Subiendo tus cambios')],
  synced: [L('Synced', 'Sincronizado'), ''],
  offline: [L('Offline', 'Sin conexión'), L('Changes are kept on this device and sync when you’re back online', 'Los cambios se guardan en este dispositivo y se sincronizan al volver la conexión')],
  error: [L('Sync paused', 'Sincronización en pausa'), L('Couldn’t reach your account — retrying on the next change', 'No se pudo conectar con tu cuenta; se reintenta con el próximo cambio')] });
function setSync(s) { SY.status = s; if (s === 'synced') SY.last = Date.now(); syncUI(); }
function syncText() { const T = SYNC_TXT(), [a, b] = T[SY.status] || T.local; return { a, b: SY.status === 'synced' ? `${L('All changes saved', 'Todo guardado')} ${SY.last ? ago(SY.last) : ''}` : b }; }
function syncUI() {
  const p = $('#syncPill'); if (p) { const { a, b } = syncText(); p.className = 'syncp ' + SY.status; p.title = b; p.innerHTML = `${ic('cloud', 16)}<span>${a}</span>`; }
  if (cur === 'settings') refresh('account');
}

/* ---------- pushing local changes ---------- */
function schedulePush() { if (MODE !== 'cloud' || SY.hold) return; clearTimeout(SY.timer); SY.timer = setTimeout(flushPush, 1200); }
function flushPush() {
  clearTimeout(SY.timer);
  if (MODE !== 'cloud' || SY.hold || !window.Cloud || !UID) return;
  let any = false;
  for (const p of Object.keys(PARTS)) {
    if (p === 'ink' && !SY.revs.ink && !Object.keys(S.inks || {}).length) continue;   // nothing handwritten yet: don't create the part
    const j = partJSON(p), h = strHash(j);
    if (h === SY.sent[p]) continue;
    const rev = Math.max(Date.now(), (SY.revs[p] || 0) + 1);
    SY.revs[p] = rev; SY.sent[p] = h; SY.pending++; any = true;
    window.Cloud.push(UID, p, j, rev, DEVICE)
      .then(() => { if (--SY.pending === 0) setSync('synced'); })
      .catch(e => { console.warn('[planner] push', p, e); SY.pending--; SY.sent[p] = null;
        if (p === 'ink' && /permission/i.test(e?.code || e?.message || '')) {   // the Firestore rules don't know the 'ink' part yet (see firestore.rules)
          if (!SY.inkWarned) { SY.inkWarned = true; toast(L('Handwritten notes stay on this device until the Firebase rules are updated (see PLANNER.md)', 'Las notas a mano se quedan en este dispositivo hasta que actualices las reglas de Firebase (mira PLANNER.md)'), 'info'); }
          if (!SY.pending) setSync('synced'); return; }
        setSync('error'); });
  }
  if (any) { saveMeta(); setSync(navigator.onLine === false ? 'offline' : 'saving'); }
}
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushPush(); });
addEventListener('pagehide', flushPush);
addEventListener('online', () => { if (MODE !== 'cloud') return; if (SY.hold && ACCOUNT) enterCloud(ACCOUNT); else { flushPush(); if (!SY.pending) setSync('synced'); } });
addEventListener('offline', () => { if (MODE === 'cloud') setSync('offline'); });

/* ---------- receiving ---------- */
function mergePart(p, d) {
  let o; try { o = JSON.parse(d.json); } catch { return false; }
  PARTS[p].forEach(k => { if (k in o) S[k] = o[k]; });
  SY.revs[p] = d.rev; SY.sent[p] = strHash(d.json); return true;
}
function watchRemote() {
  if (SY.unwatch || !window.Cloud) return;
  SY.unwatch = window.Cloud.watch(UID, (p, d, pending) => {
    if (pending || !PARTS[p] || !d || d.by === DEVICE || !(d.rev > (SY.revs[p] || 0))) return;
    if (!mergePart(p, d)) return;
    S = migrate(S); if (subsRun()) save(); writeLocal(); saveMeta();
    clearTimeout(U.remoteT); U.remoteT = setTimeout(() => {
      if (SH && !SH.isNew) SH.t = tkById(SH.t.id) || SH.t;
      applyTheme(); render(false); setSync('synced');
      if (Date.now() - SY.toastAt > 60e3) { SY.toastAt = Date.now(); toast(L('Updated from your other device', 'Actualizado desde tu otro dispositivo'), 'cloud'); }
    }, 250);
  });
}

/* ---------- signing in / out ---------- */
async function onCloudUser(u) {
  if (SY.leaving) return;
  if (u) { if (MODE === 'cloud' && UID === u.uid && SY.unwatch) return; await enterCloud(u); }
  else if (MODE === 'cloud') { dropLocalAccount(); writeSession({ mode: 'guest' }); location.reload(); }
}
async function enterCloud(u) {
  closeWelcome();
  const switching = MODE !== 'cloud' || UID !== u.uid;
  ACCOUNT = u; writeSession({ mode: 'cloud', uid: u.uid, name: u.name, email: u.email, photo: u.photo });
  if (switching) { clearTimeout(saveT); if (MODE === 'guest') writeLocal(); MODE = 'cloud'; UID = u.uid; loadMeta(); SY.blank = !load(); }
  if (SY.blank) splash(true);
  setSync('syncing');
  const remote = window.Cloud ? await window.Cloud.pull(UID) : null;
  if (!remote) {                    // can't reach the server: keep what this device has, upload nothing until we can compare
    SY.hold = true; setSync('offline');
    if (SY.blank && !S.profile.name) S.profile.name = u.name || '';
    splash(false); shell(); updateRail(true); render(switching); return;
  }
  SY.hold = false;
  const names = Object.keys(remote).filter(p => PARTS[p]);
  if (names.length) {
    for (const p of names) if (SY.blank || remote[p].rev > (SY.revs[p] || 0)) mergePart(p, remote[p]);
    S = migrate(S); SY.blank = false; if (subsRun()) save(); writeLocal(); saveMeta(); applyTheme();
  } else if (SY.blank) {            // a brand-new account
    const g = readGuest(), bring = g && !g.sample && hasContent(g) ? await askBring() : false;
    S = bring ? migrate(g) : DEF();
    if (!S.profile.name) S.profile.name = u.name || '';
    S.sample = false;
    SY.blank = false; writeLocal(); applyTheme();
    setTimeout(() => toast(bring ? L('Your demo data is now in your account', 'Tus datos de la demo ya están en tu cuenta') : L(`Welcome${firstName() ? ', ' + firstName() : ''}! Your planner is ready`, `¡Hola${firstName() ? ', ' + firstName() : ''}! Tu planner está listo`), 'spark'), 600);
  }
  if (u.created) { const c = ymd(new Date(u.created)); if (c && (!S.profile.since || c < S.profile.since)) { S.profile.since = c; save(); } }
  flushPush(); if (!SY.pending) setSync('synced');
  watchRemote(); splash(false);
  shell(); updateRail(true); render(switching);
}
function askBring() {
  return new Promise(res => {
    let done = false; const fin = v => { if (!done) { done = true; res(v); } };
    modal(L('Bring your data along?', '¿Te traes tus datos?'), `<p class="muted" style="margin:0">${L('You’ve already been using the planner in this browser without an account. Move that data into your account, or start with an empty planner?', 'Ya has usado el planner en este navegador sin cuenta. ¿Pasas esos datos a tu cuenta o empiezas con el planner vacío?')}</p>`,
      { submit: L('Move my data', 'Pasar mis datos'), extra: `<button type="button" class="btn ghost" data-a="bringNo">${L('Start fresh', 'Empezar de cero')}</button>`, onSubmit: () => fin(true) });
    A.bringNo = () => { fin(false); closeModal(); };
    const iv = setInterval(() => { if (!$('#modal')) { clearInterval(iv); fin(false); } }, 300);
  });
}
const AUTH_MSG = () => ({ 'auth/unauthorized-domain': L('This address isn’t authorised in Firebase yet — add it under Authentication → Settings', 'Esta dirección aún no está autorizada en Firebase: añádela en Authentication → Configuración'), 'auth/network-request-failed': L('No connection — try again in a moment', 'Sin conexión: inténtalo en un momento'), 'auth/operation-not-allowed': L('Google sign-in isn’t enabled in Firebase yet', 'El acceso con Google aún no está activado en Firebase'), 'auth/popup-blocked': L('Allow pop-ups for this site to sign in', 'Permite las ventanas emergentes de esta web para entrar') });
A.signIn = async () => {
  if (cloudState === 'loading') await cloudReady;
  if (cloudState !== 'ready') { toast(U.cloudWhy === 'file' ? L('Sign-in needs the page served over http — use Live Server', 'Para entrar, la página tiene que abrirse por http: usa Live Server') : L('Sign-in isn’t available right now', 'El acceso no está disponible ahora mismo'), 'info'); return; }
  try { await window.Cloud.signIn(); } catch (e) { console.warn(e); toast(AUTH_MSG()[e.code] || `${L('Sign-in didn’t work', 'No se pudo entrar')} (${e.code || e.message})`, 'info'); }
};
A.signOut = async () => {
  if (!window.Cloud) return; SY.leaving = true; flushPush(); toast(L('Signing out…', 'Cerrando sesión…'), 'cloud');
  try { await window.Cloud.signOut(); } catch (e) { console.warn(e); }
  dropLocalAccount(); writeSession({ mode: 'guest' }); location.reload();
};
A.delAccount = async el => {
  if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.innerHTML = `${ic('trash', 16)}${L('Tap again: delete everything', 'Pulsa otra vez: borrar todo')}`; el.style.background = 'var(--red)'; el.style.color = '#fff'; setTimeout(() => { if (el.isConnected) refresh('account'); }, 5000); return; }
  SY.leaving = true; el.disabled = true; el.textContent = L('Deleting…', 'Borrando…');
  try { await window.Cloud.remove(UID); }
  catch (e) { SY.leaving = false; console.warn(e); toast(L('Couldn’t delete the account — check your connection and try again', 'No se pudo borrar la cuenta: revisa la conexión y vuelve a intentarlo'), 'info'); refresh('account'); return; }
  dropLocalAccount(); writeSession({ mode: 'guest' });
  try { sessionStorage.setItem('dp.flash', L('Your account and all its data were deleted', 'Tu cuenta y todos sus datos se han borrado')); } catch { }
  location.reload();
};
A.tryDemo = () => { writeSession({ mode: 'guest' }); closeWelcome(); toast(L('Demo mode — your changes stay in this browser', 'Modo demo: tus cambios se quedan en este navegador'), 'info'); };

/* ---------- account menu ---------- */
A.acctMenu = el => {
  const { a, b } = syncText();
  const items = MODE === 'cloud'
    ? [{ h: ACCOUNT?.name || S.profile.name || L('Signed in', 'Sesión iniciada'), s: ACCOUNT?.email || '' }, { h: a, s: b, dot: SY.status }, '-',
      { ic: 'settings', t: pt('settings'), fn: () => go('settings') }, { ic: 'info', t: L('Privacy', 'Privacidad'), fn: () => A.privacy() }, '-', { ic: 'right', t: L('Sign out', 'Cerrar sesión'), fn: () => A.signOut() }]
    : [{ h: L('Demo mode', 'Modo demo'), s: L('Your data stays in this browser', 'Tus datos se quedan en este navegador') }, '-',
      ...(cloudState !== 'off' ? [{ ic: 'cloud', t: L('Sign in with Google to sync', 'Entrar con Google para sincronizar'), fn: () => A.signIn() }] : []),
      { ic: 'settings', t: pt('settings'), fn: () => go('settings') }, { ic: 'info', t: L('Privacy', 'Privacidad'), fn: () => A.privacy() }];
  menu(el, items);
};
const avatarHTML = () => { const ph = MODE === 'cloud' && ACCOUNT?.photo; return ph && /^https:\/\//.test(ph) ? `<img src="${esc(ph)}" alt="" referrerpolicy="no-referrer">` : (initials() ? esc(initials()) : ic('user', 18)); };

/* ---------- welcome + splash ---------- */
function welcomeHTML() {
  const can = cloudState !== 'off';
  return `<div class="w-card glass">
    ${langSwitch('w-lang')}
    <div class="logo">${ic('logo', 26, '', 2)}</div>
    <h1 id="wTitle">Daily Planner</h1>
    <p class="w-lead">${L('Plan your days, months and years in one calm place.', 'Organiza tus días, meses y años en un solo sitio, con calma.')}</p>
    <ul class="w-feats">
      <li>${ic('ticket', 18)}<span>${L('Work tickets that run like a kitchen order rail', 'Tickets de trabajo que funcionan como un comandero')}</span></li>
      <li>${ic('target', 18)}<span>${L('Daily goals you can plan months ahead', 'Metas diarias que puedes planificar con meses de antelación')}</span></li>
      <li>${ic('wallet', 18)}<span>${L('Money, savings, gym and habits', 'Finanzas, ahorros, gym y hábitos')}</span></li>
    </ul>
    ${can ? `<button class="btn pri w-btn" data-a="signIn">${ic('user', 18)}${L('Continue with Google', 'Continuar con Google')}</button>` : ''}
    <button class="btn w-btn" data-a="tryDemo">${can ? L('Try the demo — no account', 'Probar la demo, sin cuenta') : L('Open the demo', 'Abrir la demo')}</button>
    <p class="w-fine">${can ? L('Signed in, your planner syncs across your devices and only your account can read it. ', 'Con tu cuenta, el planner se sincroniza entre tus dispositivos y solo tú puedes leerlo. ') : L('Accounts aren’t switched on yet. ', 'Las cuentas aún no están activadas. ')}${L('The demo keeps everything in this browser.', 'La demo lo guarda todo en este navegador.')}<br><a href="#privacy" data-a="privacy">${L('Privacy', 'Privacidad')}</a> · <a href="./">danroca.com</a></p>
  </div>`;
}
function showWelcome() {
  let w = $('#welcome'); if (!w) { w = document.createElement('div'); w.id = 'welcome'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'wTitle'); document.body.appendChild(w); }
  w.innerHTML = welcomeHTML(); w.className = 'on';
  if (typeof pushFocus === 'function') pushFocus(w);
  if (!reduced()) $('.w-card', w).animate([{ opacity: 0, transform: 'translateY(16px) scale(.97)', filter: 'blur(10px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 700, delay: 150, easing: CB, fill: 'backwards' });
  setTimeout(() => $('.w-btn', w)?.focus({ preventScroll: true }), 80);
}
function welcomeUI() { const w = $('#welcome'); if (w && !w.dataset.splash) w.innerHTML = welcomeHTML(); }
function closeWelcome() { const w = $('#welcome'); if (!w || w.dataset.splash) return; if (typeof popFocus === 'function') popFocus(w, false); w.classList.remove('on'); setTimeout(() => w.remove(), 450); }
function splash(on) {
  let w = $('#welcome');
  if (on) { if (!w) { w = document.createElement('div'); w.id = 'welcome'; document.body.appendChild(w); } w.dataset.splash = 1; w.className = 'on'; w.innerHTML = `<div class="w-card glass w-splash"><div class="logo">${ic('logo', 26, '', 2)}</div><p>${L('Opening your planner…', 'Abriendo tu planner…')}</p><div class="w-spin"></div></div>`; }
  else if (w && w.dataset.splash) { w.classList.remove('on'); setTimeout(() => w.remove(), 450); }
}

/* ---------- privacy ---------- */
A.privacy = (el, e) => {
  e?.preventDefault?.();
  const P2 = LANG === 'es' ? [
    ['Modo demo.', 'Todo lo que escribes se queda en el almacenamiento de este navegador. No se envía nada a ninguna parte.'],
    ['Con tu cuenta de Google.', 'Tu planner se guarda en Google Firebase (Firestore), bajo el identificador de tu cuenta. Las reglas de la base de datos solo permiten leerlo o cambiarlo a una petición hecha con tu sesión. Firebase Authentication guarda tu nombre de Google, tu correo y tu foto de perfil para que puedas entrar.'],
    ['Quién puede verlo.', 'Nadie más que use el planner. Daniel Cárdenas Roca, que gestiona esta web, podría técnicamente abrir la base de datos desde la consola de administración de Google; no lo hace, y los datos nunca se venden, se comparten ni se usan para otra cosa que mostrarte tu planner.'],
    ['El tiempo.', 'Las coordenadas de la ciudad que elijas se envían a Open-Meteo para obtener la previsión. No va con ellas ningún dato tuyo ni de tu cuenta.'],
    ['Sin rastreo.', 'Sin analíticas, sin anuncios y sin más cookies que las que necesita el propio inicio de sesión.'],
    ['Tus derechos.', 'Puedes exportarlo todo en JSON desde Ajustes → Tus datos, y borrar tu cuenta con todos sus datos desde Ajustes → Cuenta, cuando quieras. Para cualquier duda, la sección de contacto de <a href="./">danroca.com</a>.']]
  : [
    ['Demo mode.', 'Everything you enter stays in this browser’s storage. Nothing is sent anywhere.'],
    ['Signed in with Google.', 'Your planner is stored in Google Firebase (Firestore), under your account’s ID. The database rules only let a request signed in as you read or change it. Firebase Authentication keeps your Google name, email address and profile photo so you can sign in.'],
    ['Who can see it.', 'Nobody else using the planner. Daniel Cárdenas Roca, who runs this site, could technically open the database from Google’s admin console; he doesn’t, and the data is never sold, shared or used for anything but showing you your planner.'],
    ['Weather.', 'The coordinates of the city you pick are sent to Open-Meteo to get the forecast. No account or personal data goes with them.'],
    ['No tracking.', 'No analytics, no ads, no cookies beyond what the sign-in itself needs.'],
    ['Your rights.', 'Export everything as JSON from Settings → Your data, and delete your account and every piece of its data from Settings → Account, at any time. Questions: the contact section on <a href="./">danroca.com</a>.']];
  modal(L('Privacy', 'Privacidad'), `<div class="privacy">${P2.map(([b, t]) => `<p><b>${b}</b> ${t}</p>`).join('')}</div>`, { submit: L('Got it', 'Entendido'), onSubmit: () => { } });
};
