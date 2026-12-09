/* ================= SETTINGS ================= */
const CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF', 'MXN', 'ARS', 'COP', 'CLP', 'JPY'];
PAGES.settings = {
  t: 'Settings', es: 'Ajustes', ic: 'settings',
  render() {
    const p = S.profile;
    return `<div class="ph"><div><h1 data-reveal>${L('Settings', 'Ajustes')}</h1><p>${MODE === 'cloud' ? L('Signed in: your planner syncs across your devices.', 'Sesión iniciada: tu planner se sincroniza entre tus dispositivos.') : L('Demo mode: everything stays in this browser.', 'Modo demo: todo se queda en este navegador.')} ${L('Export a backup whenever you like.', 'Exporta una copia cuando quieras.')}</p></div></div>
    <div class="g">${P.account()}
      <div class="card s6"><div class="ch"><h3>${ic('home', 17)}${L('Profile & weather', 'Perfil y tiempo')}</h3></div><div class="set">
        <div class="sr"><div class="k"><div>${L('Your name', 'Tu nombre')}</div><small>${L('Used in the greeting', 'Se usa en el saludo')}</small></div><input class="in" id="stName" value="${esc(p.name)}" data-ch="stName" maxlength="40" aria-label="${L('Your name', 'Tu nombre')}"></div>
        <div class="sr" style="display:block"><div class="row sb"><div class="k"><div>${L('Weather location', 'Ubicación del tiempo')}</div><small>${esc(p.city)}${p.region ? ' · ' + esc(p.region) : ''}</small></div>
          <div class="seg sm" id="segUnit"><button class="${p.unit === 'C' ? 'on' : ''}" data-a="stUnit" data-v="C">°C</button><button class="${p.unit === 'F' ? 'on' : ''}" data-a="stUnit" data-v="F">°F</button></div></div>
          <form data-f="geo" class="addg" style="margin-top:10px"><input type="text" name="q" id="geoIn" placeholder="${L('Search a city…', 'Busca una ciudad…')}" autocomplete="off" aria-label="${L('City', 'Ciudad')}"><button class="btn sm pri">${ic('search', 15)}${L('Search', 'Buscar')}</button></form>
          <div class="geo" id="geoRes"></div></div>
      </div></div>
      <div class="card s6"><div class="ch"><h3>${ic('settings', 17)}${L('Preferences', 'Preferencias')}</h3></div><div class="set">
        <div class="sr"><div class="k"><div>${L('Language', 'Idioma')}</div><small>${L('Also follows the language you pick on danroca.com', 'También sigue el idioma que elijas en danroca.com')}</small></div>${langSwitch()}</div>
        ${P.setnotif()}
        <div class="sr"><div class="k"><div>${L('Sounds & vibration', 'Sonidos y vibración')}</div><small>${L('When you close a habit or a task. Vibration works on Android phones.', 'Al cerrar un hábito o una tarea. La vibración funciona en móviles Android.')}</small></div><div class="row" style="gap:14px;flex-wrap:wrap;justify-content:flex-end"><label class="row tgl" style="gap:8px;cursor:pointer;font-size:14px"><input type="checkbox" data-ch="stSound"${p.sound !== false ? ' checked' : ''}>${L('Sound', 'Sonido')}</label><label class="row tgl" style="gap:8px;cursor:pointer;font-size:14px"><input type="checkbox" data-ch="stHaptic"${p.haptic !== false ? ' checked' : ''}>${L('Vibration', 'Vibración')}</label></div></div>
        <div class="sr"><div class="k"><div>${L('Currency', 'Moneda')}</div></div><select class="in" style="width:120px" data-ch="stCur" aria-label="${L('Currency', 'Moneda')}">${CURRENCIES.map(c => `<option${p.currency === c ? ' selected' : ''}>${c}</option>`).join('')}</select></div>
        <div class="sr"><div class="k"><div>${L('Week starts on', 'La semana empieza el')}</div></div><div class="seg sm" id="segWs"><button class="${p.weekStart === 1 ? 'on' : ''}" data-a="stWs" data-v="1">${cap(dayName(1))}</button><button class="${p.weekStart === 0 ? 'on' : ''}" data-a="stWs" data-v="0">${cap(dayName(0))}</button></div></div>
        <div class="sr"><div class="k"><div>${L('Focus lengths', 'Duración del foco')}</div><small>${L('Pomodoro · short · long break, in minutes', 'Pomodoro · descanso corto · largo, en minutos')}</small></div><div class="row">${['pomodoro', 'short', 'long'].map(m => `<input class="in" type="number" min="1" max="180" style="width:66px" value="${S.focus.len[m]}" data-ch="stFocus" data-m="${m}" aria-label="${FMODES()[m]}">`).join('')}</div></div>
      </div></div>
      <div class="card s6"><div class="ch"><h3>${ic('spark', 17)}${L('Appearance', 'Apariencia')}</h3></div><div class="set">
        <div class="sr"><div class="k"><div>${L('Accent colour', 'Color de acento')}</div></div><div class="sw">${Object.entries(ACCENTS).map(([k, a]) => `${k === ACC_NEON[0] ? `<span class="swsep" aria-hidden="true"></span>` : ''}<button class="${p.accent === k ? 'on' : ''}${ACC_NEON.includes(k) ? ' neon' : ''}" style="background:${a[0]};--g:${a[0]}" data-a="stAcc" data-v="${k}" title="${nm2(ACC_NAME[k])}" aria-label="${nm2(ACC_NAME[k])}"></button>`).join('')}<label class="swc${p.accent && !ACCENTS[p.accent] ? ' on' : ''}" title="${L('Pick any colour', 'Elige cualquier color')}" style="${p.accent && !ACCENTS[p.accent] ? `--c:${p.accent}` : ''}"><input type="color" data-ch="stAccC" data-inp="stAccC" value="${p.accent && !ACCENTS[p.accent] ? p.accent : '#30D158'}" aria-label="${L('Custom colour', 'Color personalizado')}"></label></div></div>
        <div class="sr" style="display:block"><div class="k"><div>${L('Background', 'Fondo')}</div><small>${L('Pure black is easiest on OLED screens. Moving ones pause when motion is reduced.', 'El negro puro es el mejor para pantallas OLED. Los animados se paran si reduces el movimiento.')}</small></div>
          <div class="bgpick" role="radiogroup" aria-label="${L('Background', 'Fondo')}">${BG_ORDER.map(k => `<button type="button" role="radio" aria-checked="${(BGS[p.bg] ? p.bg : 'mountains') === k}" class="bgt${(BGS[p.bg] ? p.bg : 'mountains') === k ? ' on' : ''}" data-a="stBg" data-v="${k}"><i class="bgth th-${k}"></i><span>${L(...BG_NAME[k])}</span></button>`).join('')}</div></div>
        <div class="sr"><div class="k"><div>${L('Home screen', 'Pantalla principal')}</div><small>${L('Add, remove, resize and reorder widgets', 'Añade, quita, redimensiona y ordena widgets')}</small></div><button class="btn" data-a="stHome">${ic('board', 16)}${L('Customize', 'Personalizar')}</button></div>
        <div class="sr"><div class="k"><div>${L('Keyboard', 'Teclado')}</div><small><span class="kbd">${KBD_K}</span> ${L('search', 'buscar')} · <span class="kbd">N</span> ${L('new', 'nuevo')} · <span class="kbd">1</span>–<span class="kbd">7</span> ${L('pages', 'páginas')} · <span class="kbd">?</span> ${L('help', 'ayuda')} · <span class="kbd">Esc</span> ${L('close', 'cerrar')}</small></div><button class="btn sm ghost" data-a="shortcuts">${L('View all', 'Ver todos')}</button></div>
      </div></div>
      <div class="card s6"><div class="ch"><h3>${ic('file', 17)}${L('Your data', 'Tus datos')}</h3></div><div class="set">
        <div class="sr"><div class="k"><div>${L('Export a backup', 'Exportar una copia')}</div><small>${L('A JSON file with everything', 'Un archivo JSON con todo')}</small></div><button class="btn" data-a="stExport">${ic('down', 16)}${L('Export', 'Exportar')}</button></div>
        <div class="sr"><div class="k"><div>${L('Import a backup', 'Importar una copia')}</div><small>${L('Replaces what’s here now', 'Sustituye lo que hay ahora')}</small></div><label class="btn">${ic('upl', 16)}${L('Import', 'Importar')}<input type="file" accept=".json,application/json" data-ch="stImport" hidden></label></div>
        ${MODE === 'cloud' ? '' : `<div class="sr"><div class="k"><div>${L('Auto-save to a file', 'Guardar en un archivo')}</div><small>${fileHandle ? `${L('Linked to', 'Vinculado a')} <b>${esc(fileHandle.name)}</b>${lastFileSave ? L(' · saved ', ' · guardado ') + ago(lastFileSave) : ''}` : L('Keeps a JSON copy on disk on every change (Chrome / Edge)', 'Guarda una copia JSON en disco con cada cambio (Chrome / Edge)')}</small></div>${fileHandle ? `<button class="btn" data-a="stUnlink">${L('Unlink', 'Desvincular')}</button>` : `<button class="btn" data-a="stLink">${ic('link', 16)}${L('Link file', 'Vincular archivo')}</button>`}</div>`}
        ${S.sample ? `<div class="sr"><div class="k"><div>${L('Sample data', 'Datos de ejemplo')}</div><small>${L('Remove the examples and start fresh', 'Quita los ejemplos y empieza de cero')}</small></div><button class="btn" data-a="clearSample">${L('Clear sample data', 'Borrar datos de ejemplo')}</button></div>` : ''}
        <div class="sr"><div class="k"><div>${L('Reset everything', 'Borrarlo todo')}</div><small>${MODE === 'cloud' ? L('Empties your planner on every device (your account stays)', 'Vacía tu planner en todos tus dispositivos (la cuenta se mantiene)') : L('Deletes all data in this browser', 'Borra todos los datos de este navegador')}</small></div><button class="btn danger" data-a="stReset">${ic('trash', 16)}${L('Reset', 'Borrar')}</button></div>
      </div></div>
      <div class="card s12"><div class="ch"><h3>${ic('quote', 17)}${L('Your quotes', 'Tus frases')}</h3><span class="faint" style="font-size:13px">${L(`${QUOTES.length} built in · ${S.quotes.custom.length} yours · ${S.quotes.fav.length} favourites`, `${QUOTES.length} incluidas · ${S.quotes.custom.length} tuyas · ${S.quotes.fav.length} favoritas`)}</span></div>
        <form data-f="qAdd" novalidate style="display:grid;gap:10px"><div class="grid2"><input class="in" name="en" placeholder="${L('Quote', 'Frase')}" required maxlength="300" aria-label="${L('Quote', 'Frase')}"><input class="in" name="es" placeholder="${L('Original (optional)', 'Original (opcional)')}" maxlength="300" aria-label="${L('Original', 'Original')}"></div>
          <div class="row"><input class="in" name="a" placeholder="${L('Author', 'Autor')}" maxlength="80" aria-label="${L('Author', 'Autor')}"><input class="in" name="w" placeholder="${L('Work (optional)', 'Obra (opcional)')}" maxlength="80" aria-label="${L('Work', 'Obra')}"><button class="btn pri">${ic('plus', 16, '', 2.2)}${L('Add', 'Añadir')}</button></div></form>
        ${S.quotes.custom.length ? `<div class="ql" style="margin-top:12px">${S.quotes.custom.map((q, i) => `<div><p>“${esc(q.en)}” <small>— ${esc(q.a || L('Unknown', 'Anónimo'))}</small></p><button class="btn sm ic ghost" data-a="qDel" data-i="${i}" aria-label="${L('Delete', 'Borrar')}">${ic('x', 14)}</button></div>`).join('')}</div>` : ''}
      </div>
    </div>`;
  },
};
A.stHome = () => go('home').then(() => A.hEdit());
CH.stSound = el => { S.profile.sound = el.checked; save(); if (el.checked) SFX.done(); };
CH.stHaptic = el => { S.profile.haptic = el.checked; save(); if (el.checked) buzz([14, 50, 30]); };
CH.stName = el => { S.profile.name = el.value.trim(); save(); $$('.avatar').forEach(a => { a.innerHTML = avatarHTML(); }); updateCrumb(); toast(L('Name updated', 'Nombre actualizado')); };
A.stUnit = el => { S.profile.unit = el.dataset.v; save(); A.segPick(el); WX = null; loadWeather(); };
A.stWs = el => { S.profile.weekStart = +el.dataset.v; save(); A.segPick(el); };
A.stBg = el => { S.profile.bg = el.dataset.v; save(); $$('.bgpick .bgt').forEach(b => { b.classList.toggle('on', b === el); b.setAttribute('aria-checked', b === el); }); pop(el.querySelector('.bgth')); mountBg(); };
const nm2 = a => L(a[0], a[1]);
A.stAcc = el => { S.profile.accent = el.dataset.v; save(); applyTheme(); $$('.sw button', el.parentElement).forEach(b => b.classList.toggle('on', b === el)); el.parentElement.querySelector('.swc')?.classList.remove('on'); pop(el); };
IN.stAccC = el => { S.profile.accent = el.value; applyTheme(); const sw = el.closest('.sw'); $$('button', sw).forEach(b => b.classList.remove('on')); const c = el.parentElement; c.classList.add('on'); c.style.setProperty('--c', el.value); clearTimeout(U.accT); U.accT = setTimeout(save, 300); };
CH.stAccC = el => { IN.stAccC(el); save(); pop(el.parentElement); };
CH.stCur = el => { S.profile.currency = el.value; save(); toast(L(`Currency set to ${el.value}`, `Moneda: ${el.value}`)); };
CH.stWork = el => { S.work.daily = clamp(+el.value || 3, 1, 50); save(); };
CH.stFocus = el => { S.focus.len[el.dataset.m] = clamp(+el.value || 1, 1, 180); const f = S.focus.cur; if (f && !f.endAt && f.mode === el.dataset.m) f.left = S.focus.len[f.mode] * 60e3; save(); };
F.geo = async (f, d) => {
  const q = d.q?.trim(); if (!q) return fieldErr(f.q, L('Type a city name to search', 'Escribe el nombre de una ciudad'));
  const box = $('#geoRes'), btn = $('button', f);
  if (btn) { btn.classList.add('busy'); btn.disabled = true; }
  box.innerHTML = `<div class="faint" style="font-size:13px;padding:6px 2px">${L('Searching…', 'Buscando…')}</div>`;
  try {
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=${LANG}&format=json`); const j = await r.json();
    U.geo = j.results || [];
    box.innerHTML = U.geo.length ? U.geo.map((g, i) => `<button data-a="geoPick" data-i="${i}"><span>${esc(g.name)}</span><small>${esc([g.admin1, g.country].filter(Boolean).join(', '))}</small></button>`).join('') : `<div class="faint" style="font-size:13px;padding:6px 2px">${L('No places found.', 'No se ha encontrado ningún sitio.')}</div>`;
  } catch { box.innerHTML = `<div class="faint" style="font-size:13px;padding:6px 2px">${L('Can’t reach the search service — are you online?', 'No se puede buscar ahora mismo: ¿tienes conexión?')}</div>`; }
  finally { if (btn) { btn.classList.remove('busy'); btn.disabled = false; } }
};
A.geoPick = el => { const g = U.geo[+el.dataset.i]; Object.assign(S.profile, { city: g.name, region: [g.admin1, g.country].filter(Boolean).join(', '), lat: g.latitude, lon: g.longitude }); save(); WX = null; loadWeather(); render(false); toast(L(`Weather set to ${g.name}`, `Tiempo de ${g.name}`), 'sun'); };
A.stExport = () => {
  const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `daily-planner-backup-${tkey()}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast(L('Backup exported', 'Copia exportada'), 'down');
};
CH.stImport = el => {
  const file = el.files?.[0]; if (!file) return;
  const r = new FileReader(); r.onload = () => {
    try { const o = JSON.parse(r.result); if (!o || typeof o !== 'object' || !o.profile) throw 0; snapshot(); S = migrate(o); save(); applyTheme(); shell(); updateRail(true); render(false); toast(L('Backup imported', 'Copia importada'), 'upl', { undo: true }); }
    catch { toast(L('That file isn’t a Daily Planner backup', 'Ese archivo no es una copia del Daily Planner'), 'info'); }
  }; r.readAsText(file);
};
A.stLink = () => fileLink();
A.stUnlink = () => fileUnlink();
A.stReset = el => {
  if (el.dataset.sure !== '1') { el.dataset.sure = '1'; el.innerHTML = `${ic('trash', 16)}${L('Tap again to erase', 'Pulsa otra vez para borrar')}`; el.classList.add('pri'); el.style.background = 'var(--red)'; el.style.color = '#fff'; setTimeout(() => { if (el.isConnected) { el.dataset.sure = ''; render(false); } }, 4000); return; }
  snapshot(); S = DEF(); if (MODE === 'cloud') S.profile.name = ACCOUNT?.name || ''; save(); applyTheme(); shell(); updateRail(true); render(false); toast(L('Everything erased', 'Todo borrado'), 'trash', { undo: true });
};
F.qAdd = (f, d) => { if (!d.en?.trim()) return fieldErr(f.en, L('Write the quote text first', 'Escribe primero el texto de la frase')); S.quotes.custom.push({ en: d.en.trim(), es: d.es.trim(), a: d.a.trim() || L('Unknown', 'Anónimo'), w: d.w.trim() }); save(); render(false); toast(L('Quote added to the rotation', 'Frase añadida a la rotación'), 'quote'); };
A.qDel = el => { snapshot(); S.quotes.custom.splice(+el.dataset.i, 1); U.qi = null; save(); render(false); toast(L('Quote removed', 'Frase quitada'), 'trash', { undo: true }); };

P.account = () => {
  const { a, b } = syncText();
  if (MODE === 'cloud') return `<div class="card s12" data-part="account"><div class="ch"><h3>${ic('cloud', 17)}${L('Account', 'Cuenta')}</h3><span class="chip ${SY.status === 'synced' ? 'acc' : SY.status === 'error' ? 'red' : ''}">${esc(a)}</span></div>
    <div class="acct"><span class="avatar big">${avatarHTML()}</span><div class="k"><div>${esc(ACCOUNT?.name || S.profile.name || L('Signed in', 'Sesión iniciada'))}</div><small>${esc(ACCOUNT?.email || '')} · ${esc(b)}</small></div>
      <div class="row wrap"><button class="btn" data-a="privacy">${ic('info', 16)}${L('Privacy', 'Privacidad')}</button><button class="btn" data-a="signOut">${ic('right', 16)}${L('Sign out', 'Cerrar sesión')}</button><button class="btn danger" data-a="delAccount">${ic('trash', 16)}${L('Delete account', 'Eliminar cuenta')}</button></div></div>
    <div class="faint" style="font-size:13px;margin-top:12px">${L('Signing out removes the copy kept on this device. Deleting the account erases your planner from the cloud and your sign-in, for good.', 'Al cerrar sesión se borra la copia de este dispositivo. Eliminar la cuenta borra para siempre tu planner de la nube y tu acceso.')}</div></div>`;
  const can = cloudState !== 'off';
  return `<div class="card s12" data-part="account"><div class="ch"><h3>${ic('cloud', 17)}${L('Account', 'Cuenta')}</h3><span class="chip">${L('Demo mode', 'Modo demo')}</span></div>
    <div class="acct"><span class="avatar big">${ic('user', 22)}</span><div class="k"><div>${L('Your planner lives in this browser', 'Tu planner vive en este navegador')}</div><small>${can ? L('Sign in with Google to keep it in sync on your phone and other computers. Only your account can read it.', 'Entra con Google para tenerlo sincronizado en el móvil y en otros ordenadores. Solo tu cuenta puede leerlo.') : (U.cloudWhy === 'file' ? L('Open the page through Live Server or danroca.com to sign in.', 'Abre la página con Live Server o en danroca.com para iniciar sesión.') : L('Accounts aren’t switched on yet.', 'Las cuentas aún no están activadas.'))}</small></div>
      <div class="row wrap"><button class="btn" data-a="privacy">${ic('info', 16)}${L('Privacy', 'Privacidad')}</button>${can ? `<button class="btn pri" data-a="signIn">${ic('user', 16)}${L('Sign in with Google', 'Entrar con Google')}</button>` : ''}</div></div></div>`;
};

P.setnotif = () => { const st = notifState(); return `<div class="sr" data-part="setnotif"><div class="k"><div>${L('Reminder alerts', 'Avisos de recordatorios')}</div><small>${st === 'granted' ? L('On · while the planner is open on this device', 'Activados · mientras el planner esté abierto en este dispositivo') : st === 'denied' ? L('Blocked in this browser', 'Bloqueados en este navegador') : st === 'unsupported' ? L('Not available in this browser', 'No disponibles en este navegador') : L('Off', 'Desactivados')}</small></div>${st === 'default' ? `<button class="btn" data-a="notifOn">${ic('bell', 16)}${L('Turn on', 'Activar')}</button>` : st === 'granted' ? `<button class="btn" data-a="notifTest">${ic('bell', 16)}${L('Test', 'Probar')}</button>` : `<button class="btn ghost" data-a="notifHelp">${ic('info', 16)}${L('How?', '¿Cómo?')}</button>`}</div>`; };
A.notifTest = () => { showNotif('⏰ ' + L('Test reminder', 'Recordatorio de prueba'), L('Alerts work on this device ✓', 'Los avisos funcionan en este dispositivo ✓'), 'dp-test', {}); toast(L('Test alert sent', 'Aviso de prueba enviado'), 'bell'); };
