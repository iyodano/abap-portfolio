// Daily Planner · cloud layer (ES module). Google sign-in + Firestore, loaded from Google's CDN.
// Talks to the app only through window events and window.Cloud:
//   cloud:off   {reason}     Firebase is not configured or could not load → the app stays in demo mode
//   cloud:ready              window.Cloud is usable
//   cloud:user  {uid,…}|null the signed-in user changed
// Data model: users/{uid}/parts/{part} = { json, rev, by, v, at }  (see firestore.rules)
//             users/{uid}/imgs/{id}    = { d, w, h, at }            the photos in notes, one per document (v30)
const V = '13.4.0';
const CDN = `https://www.gstatic.com/firebasejs/${V}/`;
const emit = (type, detail) => dispatchEvent(new CustomEvent(type, { detail }));
const cfg = window.PLANNER_FIREBASE || {};

async function start() {
  if (!cfg.apiKey || !cfg.projectId) return emit('cloud:off', { reason: 'not-configured' });
  if (location.protocol === 'file:') return emit('cloud:off', { reason: 'file' });
  let A, F, app;
  try {
    const [appMod, authMod, fsMod] = await Promise.all([import(CDN + 'firebase-app.js'), import(CDN + 'firebase-auth.js'), import(CDN + 'firebase-firestore.js')]);
    A = authMod; F = fsMod; app = appMod.initializeApp(cfg);
  } catch (e) { console.warn('[planner] Firebase did not load', e); return emit('cloud:off', { reason: 'load-failed' }); }

  const auth = A.getAuth(app);
  let db;
  try { db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
  catch (e) { db = F.getFirestore(app); }   // private windows without IndexedDB: memory cache
  const google = () => { const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; };
  const parts = uid => F.collection(db, 'users', uid, 'parts');
  const img = (uid, id) => F.doc(db, 'users', uid, 'imgs', id);

  window.Cloud = Object.freeze({
    async signIn() {
      try { await A.signInWithPopup(auth, google()); }
      catch (e) {
        if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') return;
        if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') return A.signInWithRedirect(auth, google());
        throw e;
      }
    },
    async signOut() {
      await Promise.race([F.waitForPendingWrites(db), new Promise(r => setTimeout(r, 4000))]).catch(() => { });
      await A.signOut(auth);
      try { await F.terminate(db); await F.clearIndexedDbPersistence(db); } catch (e) { /* other tabs still open */ }
    },
    // every part of this user: { [part]: { json, rev, by } }, or null when the server can't be reached
    async pull(uid) {
      let snap;
      try { snap = await F.getDocsFromServer(parts(uid)); } catch (e) { return null; }
      const out = {}; snap.forEach(d => { out[d.id] = d.data(); }); return out;
    },
    push(uid, part, json, rev, by) {
      return F.setDoc(F.doc(db, 'users', uid, 'parts', part), { json, rev, by, v: 1, at: F.serverTimestamp() });
    },
    // live changes from other devices; returns the unsubscribe function
    watch(uid, cb) {
      return F.onSnapshot(parts(uid), snap => snap.docChanges().forEach(ch => {
        if (ch.type !== 'removed') cb(ch.doc.id, ch.doc.data(), ch.doc.metadata.hasPendingWrites);
      }), e => console.warn('[planner] live sync stopped', e));
    },
    // a photo of a note: the picture as a data URL, and its size
    putImg(uid, id, { d, w, h }) { return F.setDoc(img(uid, id), { d, w: +w || 0, h: +h || 0, at: F.serverTimestamp() }); },
    async getImg(uid, id) { const s = await F.getDoc(img(uid, id)); return s.exists() ? s.data() : null; },
    delImg(uid, id) { return F.deleteDoc(img(uid, id)); },
    // delete every part and photo, then the Google sign-in itself
    async remove(uid) {
      const user = auth.currentUser; if (!user || user.uid !== uid) throw new Error('not-signed-in');
      const snap = await F.getDocsFromServer(parts(uid));
      await Promise.all(snap.docs.map(d => F.deleteDoc(d.ref)));
      const pics = await F.getDocsFromServer(F.collection(db, 'users', uid, 'imgs')).catch(() => null);
      if (pics) await Promise.all(pics.docs.map(d => F.deleteDoc(d.ref)));
      try { await A.deleteUser(user); }
      catch (e) { if (e.code !== 'auth/requires-recent-login') throw e; await A.reauthenticateWithPopup(user, google()); await A.deleteUser(user); }
      try { await F.terminate(db); await F.clearIndexedDbPersistence(db); } catch (e) { /* ignore */ }
    },
  });

  emit('cloud:ready');
  A.getRedirectResult(auth).catch(e => console.warn('[planner] redirect sign-in', e));
  A.onAuthStateChanged(auth, u => emit('cloud:user', u ? { uid: u.uid, name: u.displayName || '', email: u.email || '', photo: u.photoURL || '', created: Date.parse(u.metadata?.creationTime || '') || null } : null));
}
start();
