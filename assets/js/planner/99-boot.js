/* ================= boot ================= */
async function boot() {
  initLang();
  const sess = readSession();
  if (sess?.mode === 'cloud' && sess.uid) { MODE = 'cloud'; UID = sess.uid; ACCOUNT = { uid: sess.uid, name: sess.name, email: sess.email, photo: sess.photo }; loadMeta(); SY.blank = !load(); SY.status = 'syncing'; }
  else load();
  if (subsRun()) save();                      // subscriptions and fixed expenses due since the last visit
  applyTheme(); shell(); bindGlobal(); initDrag();
  if (!sess) showWelcome(); else if (MODE === 'cloud' && SY.blank) splash(true);
  const privacy = location.hash === '#privacy';
  try { const f = sessionStorage.getItem('dp.flash'); if (f) { sessionStorage.removeItem('dp.flash'); setTimeout(() => toast(f, 'check'), 900); } } catch { }
  U.sel = tkey(); U.calM = ymk(today()); lastDay = tkey();
  addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[role=button]') && !e.target.matches('button,a,input,select,textarea')) {
      e.preventDefault(); e.target.click();
    }
  });
  const h = location.hash.slice(1);
  await go(h || 'home', { instant: true });
  if (privacy) A.privacy();
  // signed in last time but this device has no copy and Firebase never answers: fall back to the demo
  if (MODE === 'cloud') setTimeout(() => { if (SY.blank && cloudState !== 'ready') { splash(false); toast(L('Couldn’t reach your account — showing this device only', 'No se pudo conectar con tu cuenta: se muestra solo este dispositivo'), 'info'); } }, 9000);
  requestAnimationFrame(() => updateRail(true));
  if (!reduced()) {
    $('#rail').animate([{ opacity: 0, transform: 'translateX(-18px)', filter: 'blur(10px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 800, easing: CB });
    $('#top').animate([{ opacity: 0, transform: 'translateY(-12px)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 800, delay: 60, easing: CB });
  }
  setInterval(heartbeat, 1000);
  fileRestore().then(() => { if (fileHandle) fileMirror(); });
}
boot();
