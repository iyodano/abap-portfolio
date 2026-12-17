/* ================= PHOTOS in notes (v30): a photo or a screenshot sits exactly where you put it, between two lines =================
   A note's body stays plain text. A photo is one line of its own, "![img](<id>|<width>x<height>)", so it travels with the
   note (and its place in it) wherever the note goes; the size lets a card keep the photo's shape before it has loaded.
   The picture itself is kept apart, because it's far bigger than all the rest:
   - on this device, in IndexedDB ('dp-photos': 'i' holds the pictures, 'm' a few facts about each one),
   - in your account, one Firestore document per photo: users/{uid}/imgs/{id} (see firestore.rules).
   A photo is made smaller before it's kept (1800 px on its longest side, WebP where the browser can, else JPEG), so a
   screenshot is usually 100–400 KB. Another device downloads a photo the first time it shows it.
   Taking a photo out of a note doesn't delete it straight away: it's noted in S.imgGone and deleted three days later if no
   note has it again by then (undo, or another device), so nothing is lost by a slip. */
const IMG_RE = /^!\[img\]\(([a-z0-9]{4,24})(?:\|(\d+)x(\d+))?\)$/;
const IMG_MAX = 1800, IMG_BUDGET = 700000, IMG_KEEP = 3 * 864e5;
const imgOf = l => { const m = String(l).trim().match(IMG_RE); return m && { id: m[1], w: +m[2] || 0, h: +m[3] || 0 }; };
const imgMark = (id, w, h) => `![img](${id}|${w}x${h})`;
const noteImgs = b => (b || '').split('\n').map(imgOf).filter(Boolean);
const noteText = b => (b || '').split('\n').filter(l => !imgOf(l)).join('\n');
const imgRatio = (w, h) => w && h ? `aspect-ratio:${w}/${h}` : '';
const imgOwner = () => MODE === 'cloud' && UID ? UID : 'local';
const imgCloud = () => MODE === 'cloud' && UID && !SY.hold && typeof window.Cloud?.putImg === 'function';
const imgRefs = () => new Set([...(S.pnotes || []).flatMap(n => n.k ? [] : noteImgs(n.b)), ...(S.tickets || []).flatMap(t => noteImgs(t.notes)), ...(S.tx || []).flatMap(t => t.imgs || [])].map(x => x.id));   // notes, (v31) tickets' notes, (v32) expenses and income

/* ---------- this device: IndexedDB (in memory only if the browser won't give us one, e.g. some private windows) ---------- */
const PDB = (() => {
  let p;
  const open = () => p ||= new Promise((res, rej) => {
    if (!window.indexedDB) return rej(new Error('no-idb'));
    const r = indexedDB.open('dp-photos', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('i', { keyPath: 'id' }); r.result.createObjectStore('m', { keyPath: 'id' }); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const run = (store, mode, f) => open().then(db => new Promise((res, rej) => {
    const t = db.transaction(store, mode), q = f(t.objectStore(store)); t.oncomplete = () => res(q?.result); t.onerror = () => rej(t.error);
  }));
  const MEM = { i: new Map(), m: new Map() };
  const safe = (store, mode, f, mem) => run(store, mode, f).catch(() => mem(MEM[store]));
  return {
    get: (st, id) => safe(st, 'readonly', s => s.get(id), m => m.get(id)),
    put: (st, r) => safe(st, 'readwrite', s => s.put(r), m => m.set(r.id, r)),
    del: (st, id) => safe(st, 'readwrite', s => s.delete(id), m => m.delete(id)),
    all: st => safe(st, 'readonly', s => s.getAll(), m => [...m.values()]),
  };
})();
const IMGS = new Map();   // id -> data URL, for this session

/* ---------- making a photo small enough ---------- */
function imgPrep(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('not-an-image')); };
    im.onload = () => {
      URL.revokeObjectURL(url);
      let k = Math.min(1, IMG_MAX / Math.max(im.naturalWidth, im.naturalHeight)), d = '', w = 0, h = 0;
      for (let tries = 0; tries < 8; tries++) {
        w = Math.max(1, Math.round(im.naturalWidth * k)); h = Math.max(1, Math.round(im.naturalHeight * k));
        const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h);
        for (const q of [.86, .76, .64]) {
          d = c.toDataURL('image/webp', q);
          if (!d.startsWith('data:image/webp')) {                       // Safari can't write WebP: JPEG on white
            const j = document.createElement('canvas'); j.width = w; j.height = h; const x = j.getContext('2d');
            x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(c, 0, 0); d = j.toDataURL('image/jpeg', q);
          }
          if (d.length < IMG_BUDGET) return res({ d, w, h });
        }
        k *= .78;
      }
      res({ d, w, h });
    };
    im.src = url;
  });
}
async function imgStore(file) {
  const p = await imgPrep(file), id = uid();
  IMGS.set(id, p.d);
  await PDB.put('i', { id, d: p.d });
  await PDB.put('m', { id, w: p.w, h: p.h, o: imgOwner(), u: '', at: Date.now() });
  imgSoon();
  return { id, w: p.w, h: p.h };
}
const imgSoon = () => { clearTimeout(imgStore.t); imgStore.t = setTimeout(imgUpAll, 1200); };   // upload once it's saved somewhere

/* ---------- showing them: any <img data-img> that appears on the page gets its picture ---------- */
async function imgLoad(id) {
  if (IMGS.has(id)) return IMGS.get(id);
  const r = await PDB.get('i', id);
  if (r?.d) { IMGS.set(id, r.d); return r.d; }
  if (!imgCloud() || typeof Cloud.getImg !== 'function') return null;
  try {
    const c = await Cloud.getImg(UID, id); if (!c?.d) return null;
    IMGS.set(id, c.d); await PDB.put('i', { id, d: c.d }); await PDB.put('m', { id, w: c.w || 0, h: c.h || 0, o: UID, u: UID, at: Date.now() });
    return c.d;
  } catch (e) { console.warn('[planner] photo', id, e); return null; }
}
function imgHydrate() {
  imgHydrate.q = 0;
  for (const el of document.querySelectorAll('img[data-img]:not([data-ld])')) {
    el.dataset.ld = '1'; const box = el.closest('.nim,.pnimg,.imgv,.att');
    imgLoad(el.dataset.img).then(d => { if (d) { el.src = d; box?.classList.remove('miss'); } else if (box) { box.classList.add('miss'); box.dataset.miss = imgCloud() || MODE !== 'cloud' ? L('Photo not available', 'Foto no disponible') : L('The photo will show when you’re online', 'La foto se verá cuando tengas conexión'); } });
  }
}
{ const mo = new MutationObserver(() => { if (!imgHydrate.q) imgHydrate.q = requestAnimationFrame(imgHydrate); });
  const go = () => { mo.observe(document.body, { childList: true, subtree: true }); imgHydrate(); };
  document.body ? go() : addEventListener('DOMContentLoaded', go); }

/* ---------- your account: upload what isn't there yet; delete what's been out of every note for three days ---------- */
async function imgUpAll() {
  if (!imgCloud() || imgUpAll.busy) return; imgUpAll.busy = true;
  try {
    const refs = imgRefs();
    for (const m of await PDB.all('m')) {
      if (!refs.has(m.id) || m.u === UID) continue;
      const r = await PDB.get('i', m.id); if (!r?.d) continue;
      await Cloud.putImg(UID, m.id, { d: r.d, w: m.w, h: m.h });
      await PDB.put('m', { ...m, o: UID, u: UID });
    }
  } catch (e) {
    console.warn('[planner] photo upload', e);
    if (/permission/i.test(e?.code || e?.message || '') && !SY.imgWarned) { SY.imgWarned = true; toast(L('Photos stay on this device until the Firebase rules are updated (see PLANNER.md)', 'Las fotos se quedan en este dispositivo hasta que actualices las reglas de Firebase (mira PLANNER.md)'), 'info'); }
  } finally { imgUpAll.busy = false; }
}
async function imgGC() {
  const refs = imgRefs(), now = Date.now(), gone = S.imgGone ||= {}; let ch = false;
  for (const id of Object.keys(gone)) if (refs.has(id)) { delete gone[id]; ch = true; }
  const mine = (await PDB.all('m')).filter(m => m.o === imgOwner());
  for (const m of mine) if (!refs.has(m.id) && !gone[m.id]) { gone[m.id] = now; ch = true; }      // out of every note, however it happened
  for (const [id, t] of Object.entries(gone)) {
    if (now - t < IMG_KEEP) continue;
    try { if (imgCloud() && typeof Cloud.delImg === 'function') await Cloud.delImg(UID, id); else if (MODE === 'cloud') continue; }
    catch (e) { console.warn('[planner] photo delete', e); continue; }
    await PDB.del('i', id); await PDB.del('m', id); IMGS.delete(id); delete gone[id]; ch = true;
  }
  if (ch) save();
}
setTimeout(() => { imgUpAll(); imgGC(); }, 25000);
setInterval(() => { imgUpAll(); imgGC(); }, 36e5);
addEventListener('cloud:user', e => { if (e.detail) setTimeout(imgUpAll, 6000); });

/* ---------- the note editor: text, a photo, more text… (17-notes.js builds it with these) ---------- */
/* the body as blocks: text, photo, text, photo, …, text — there's always text around a photo, so you can write above and below */
function pnBlocks(b) {
  const out = []; let acc = [];
  for (const l of (b || '').split('\n')) { const im = imgOf(l); if (im) { out.push({ t: 'x', v: acc.join('\n') }, { t: 'i', ...im }); acc = []; } else acc.push(l); }
  out.push({ t: 'x', v: acc.join('\n') });
  return out;
}
const pnTa = (v, first, last) => `<textarea class="pnb"${first ? ' id="pnB"' : ''} rows="1" placeholder="${first ? L('Note…  “- [ ]” at the start of a line makes a checklist', 'Nota…  «- [ ]» al principio de una línea crea una lista') : last ? L('Keep writing…', 'Sigue escribiendo…') : ''}">${esc(v)}</textarea>`;
const pnFig = (id, w, h, del = 'pnImgDel') => `<figure class="pnimg${id ? '' : ' busy'}" data-id="${id || ''}" data-w="${w || 0}" data-h="${h || 0}" tabindex="-1"${id && w && h ? ` style="width:min(100%,${w}px,calc(min(60vh,620px) * ${(w / h).toFixed(4)}))"` : ''}>${id ? `<img data-img="${id}" alt="" draggable="false" style="${imgRatio(w, h)}">` : '<i class="pnspin"></i>'}
  <div class="pnimb"><button type="button" class="btn sm ic" data-a="pnImgView" aria-label="${L('See it big', 'Verla en grande')}" title="${L('See it big', 'Verla en grande')}">${ic('expand', 16)}</button><button type="button" class="btn sm ic danger" data-a="${del}" aria-label="${L('Take the photo out', 'Quitar la foto')}" title="${L('Take the photo out', 'Quitar la foto')}">${ic('trash', 16)}</button></div></figure>`;
function pnEditorBody(n) {
  const bl = pnBlocks(n.b), lastX = bl.length - 1;
  return `<div class="pnbx" id="pnBx">${bl.map((x, i) => x.t === 'x' ? pnTa(x.v, i === 0, i === lastX && i > 0) : pnFig(x.id, x.w, x.h)).join('')}</div>`;
}
const pnSerial = bx => [...bx.children].filter(e => e.matches('textarea') || e.dataset.id).map(e => e.matches('textarea') ? e.value : imgMark(e.dataset.id, e.dataset.w, e.dataset.h)).join('\n');
const autoB = el => { if (!el) return; el.style.height = 'auto'; el.style.height = el.scrollHeight + 2 + 'px'; };
function pnPlaceholders(bx) {
  const tas = $$('textarea', bx);
  tas.forEach((t, i) => { t.placeholder = i === 0 ? L('Note…  “- [ ]” at the start of a line makes a checklist', 'Nota…  «- [ ]» al principio de una línea crea una lista') : i === tas.length - 1 ? L('Keep writing…', 'Sigue escribiendo…') : ''; if (i === 0) t.id = 'pnB'; else t.removeAttribute('id'); autoB(t); });   // heights again: a box's minimum depends on where it is
}
/* photos go in where the cursor was: the text before stays above, the text after moves below them */
async function pnAddFiles(files, at) {
  const bx = $('#pnBx'); files = [...(files || [])].filter(f => /^image\//.test(f.type)); if (!bx || !files.length) return;
  let ta = at?.ta && bx.contains(at.ta) ? at.ta : bx._last && bx.contains(bx._last) ? bx._last : $$('textarea', bx).pop();
  let s = at?.s ?? ta.selectionStart ?? ta.value.length, e = at?.e ?? ta.selectionEnd ?? s;
  if (!at && ta !== bx._last) s = e = ta.value.length;
  for (const f of files) {
    const before = ta.value.slice(0, s).replace(/[ \t]*\n?$/, ''), after = ta.value.slice(e).replace(/^[ \t]*\n?/, '');   // the photo takes the place of the line break (or the space) where it went in
    ta.value = before; autoB(ta);
    ta.insertAdjacentHTML('afterend', pnFig('', 0, 0) + pnTa(after, false, false));
    const fig = ta.nextElementSibling, nt = fig.nextElementSibling; autoB(nt);
    pnPlaceholders(bx); bx._sync?.();
    try {
      const r = await imgStore(f);
      fig.outerHTML = pnFig(r.id, r.w, r.h);
    } catch (err) { fig.remove(); pnMerge(ta, nt); toast(L('That file couldn’t be read as a picture', 'Ese archivo no se pudo leer como imagen'), 'info'); continue; }
    pnPlaceholders(bx); bx._sync?.();
    ta = nt; s = e = 0;
  }
  ta.focus({ preventScroll: true }); ta.setSelectionRange(0, 0); bx._last = ta;
  ta.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
}
/* an exit animation that can't hold things up: done when it ends, or a moment later anyway */
const animOut = (el, kf, ms) => reduced() ? Promise.resolve() : Promise.race([el.animate(kf, { duration: ms, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => { }), new Promise(r => setTimeout(r, ms + 90))]);
function pnMerge(a, b) { const pos = a.value.length; a.value = a.value + (a.value && b.value ? '\n' : '') + b.value; b.remove(); autoB(a); return pos; }
function pnImgRemove(fig) {
  const bx = fig.closest('.pnbx'), a = fig.previousElementSibling, b = fig.nextElementSibling; if (!bx || !a || !b) return;
  const id = fig.dataset.id;
  const done = () => { fig.remove(); const pos = pnMerge(a, b); pnPlaceholders(bx); bx._sync?.(); a.focus({ preventScroll: true }); a.setSelectionRange(pos, pos); bx._last = a; };
  if (id) (S.imgGone ||= {})[id] = Date.now();
  if (fig._out) return; fig._out = true;
  animOut(fig, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], 160).then(done);
}
A.pnImgDel = el => pnImgRemove(el.closest('.pnimg'));
A.pnImgView = el => imgView(el.closest('.pnimg')?.dataset.id);
A.pnImgAdd = () => { const f = $('#pnFile'); if (f) { f.value = ''; f.click(); } };
/* the editor's own events: typing, pasting a picture, dropping one, and Backspace/Delete next to a photo */
function pnWire(bx, sync) {
  bx._sync = sync;
  bx.addEventListener('focusin', e => { if (e.target.matches('textarea')) { bx._last = e.target; $$('.pnimg.sel', bx).forEach(f => f.classList.remove('sel')); } });
  bx.addEventListener('input', e => { if (e.target.matches('textarea')) { autoB(e.target); sync(); } });
  bx.addEventListener('paste', e => {
    const files = [...(e.clipboardData?.files || [])].filter(f => /^image\//.test(f.type)); if (!e.target.matches('textarea')) return;
    if (!files.length) { if (typeof urlPaste === 'function') urlPaste(e, e.target); return; }   // v33: an address pasted over words makes a link
    e.preventDefault(); pnAddFiles(files, { ta: e.target, s: e.target.selectionStart, e: e.target.selectionEnd });
  });
  bx.addEventListener('dragover', e => { if ([...(e.dataTransfer?.items || [])].some(i => i.kind === 'file')) { e.preventDefault(); bx.classList.add('drop'); } });
  bx.addEventListener('dragleave', e => { if (!bx.contains(e.relatedTarget)) bx.classList.remove('drop'); });
  bx.addEventListener('drop', e => {
    const files = [...(e.dataTransfer?.files || [])].filter(f => /^image\//.test(f.type)); bx.classList.remove('drop'); if (!files.length) return;
    e.preventDefault(); const ta = e.target.closest?.('textarea');
    pnAddFiles(files, ta ? { ta, s: ta === bx._last ? ta.selectionStart : ta.value.length, e: ta === bx._last ? ta.selectionEnd : ta.value.length } : null);
  });
  bx.addEventListener('click', e => {
    const fig = e.target.closest('.pnimg'); if (!fig || e.target.closest('button')) return;
    const on = !fig.classList.contains('sel'); $$('.pnimg.sel', bx).forEach(f => f.classList.remove('sel')); fig.classList.toggle('sel', on);
  });
  bx.addEventListener('keydown', e => {
    const ta = e.target; if (!ta.matches('textarea')) return;
    const s = ta.selectionStart, en = ta.selectionEnd, prev = ta.previousElementSibling, next = ta.nextElementSibling;
    if (e.key === 'Backspace' && s === 0 && en === 0 && prev?.matches('.pnimg')) {
      e.preventDefault(); if (prev.classList.contains('sel')) pnImgRemove(prev); else { prev.classList.add('sel'); prev.scrollIntoView({ block: 'nearest' }); }
    } else if (e.key === 'Delete' && s === ta.value.length && en === s && next?.matches('.pnimg')) {
      e.preventDefault(); if (next.classList.contains('sel')) pnImgRemove(next); else { next.classList.add('sel'); next.scrollIntoView({ block: 'nearest' }); }
    } else if (e.key === 'ArrowUp' && prev?.matches('.pnimg') && !ta.value.slice(0, s).includes('\n')) {
      e.preventDefault(); const t = prev.previousElementSibling; t.focus(); t.setSelectionRange(t.value.length, t.value.length);
    } else if (e.key === 'ArrowDown' && next?.matches('.pnimg') && !ta.value.slice(en).includes('\n')) {
      e.preventDefault(); const t = next.nextElementSibling; t.focus(); t.setSelectionRange(0, 0);
    } else if (!['Shift', 'Control', 'Meta', 'Alt'].includes(e.key)) $$('.pnimg.sel', bx).forEach(f => f.classList.remove('sel'));
  });
  $$('textarea', bx).forEach(autoB);
}
/* a picture pasted into the quick box on Notes: the note opens with it under what you'd written */
addEventListener('paste', e => {
  if (e.target?.id !== 'pnQB') return;
  const files = [...(e.clipboardData?.files || [])].filter(f => /^image\//.test(f.type)); if (!files.length) return;
  e.preventDefault();
  const f = e.target.form, t = f?.elements.t?.value.trim() || '', b = e.target.value.replace(/\s+$/, '');
  const n = newNote({ t, b }); S.pnotes.push(n); save(); f?.reset(); notesRefresh(false);
  openPNote(n.id, true);
  setTimeout(() => { const ta = $$('#pnBx textarea').pop(); if (ta) pnAddFiles(files, { ta, s: ta.value.length, e: ta.value.length }); }, 80);
});

/* ---------- seeing one big ---------- */
function imgView(id) {
  if (!id) return;
  const v = document.createElement('div'); v.className = 'imgv'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', L('Photo', 'Foto'));
  v.innerHTML = `<img data-img="${id}" alt=""><button type="button" class="btn ic" aria-label="${L('Close', 'Cerrar')}">${ic('x', 20)}</button>`;
  document.body.appendChild(v);
  const close = () => { removeEventListener('keydown', key, true); v.style.pointerEvents = 'none'; animOut(v, [{ opacity: 1 }, { opacity: 0 }], 160).then(() => v.remove()); };
  const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); } };
  addEventListener('keydown', key, true); v.addEventListener('click', close);
  $('button', v).focus({ preventScroll: true });
  if (!reduced()) v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
}

/* ---------- attachments (v32): photos kept with something that isn't a text — the receipt or the invoice of an expense ----------
   A form gets attBox(list): the thumbnails, an "Attach photo" tile, and a hidden input "imgs" holding [{id, w, h}] as JSON,
   so the form's values carry them like any other field. Paste a picture anywhere in that form, or drop it on it. */
const attParse = v => { try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a.filter(x => /^[a-z0-9]{4,24}$/.test(x?.id || '')).map(x => ({ id: x.id, w: +x.w || 0, h: +x.h || 0 })) : []; } catch { return []; } };
const attThumb = (id, w, h) => id
  ? `<figure class="att" data-id="${id}" data-w="${w || 0}" data-h="${h || 0}"><button type="button" class="attv" data-a="attView" data-id="${id}" aria-label="${L('See it big', 'Verla en grande')}" title="${L('See it big', 'Verla en grande')}"><img data-img="${id}" alt="" draggable="false"></button><button type="button" class="attx" data-a="attDel" aria-label="${L('Remove the photo', 'Quitar la foto')}" title="${L('Remove the photo', 'Quitar la foto')}">${ic('x', 12, '', 2.6)}</button></figure>`
  : `<figure class="att busy" data-id=""><i class="pnspin"></i></figure>`;
const attBox = (imgs = []) => `<div class="attb" data-att><div class="atts">${imgs.map(x => attThumb(x.id, x.w, x.h)).join('')}<button type="button" class="attadd" data-a="attAdd" title="${L('Attach a photo or a screenshot — or paste it with Ctrl+V', 'Adjunta una foto o una captura, o pégala con Ctrl+V')}">${ic('img', 18)}<span>${L('Attach photo', 'Adjuntar foto')}</span></button></div><input type="hidden" name="imgs" value="${esc(JSON.stringify(imgs))}"><input type="file" accept="image/*" multiple hidden data-attfile></div>`;
const attSync = box => { const i = box && $('input[name="imgs"]', box); if (i) i.value = JSON.stringify($$('.att', box).filter(f => f.dataset.id).map(f => ({ id: f.dataset.id, w: +f.dataset.w, h: +f.dataset.h }))); };
const attClear = box => { if (!box) return; $$('.att', box).forEach(f => f.remove()); attSync(box); };
async function attAdd(box, files) {
  files = [...(files || [])].filter(f => /^image\//.test(f.type)); if (!box || !files.length) return;
  for (const f of files) {
    const add = $('.attadd', box); add.insertAdjacentHTML('beforebegin', attThumb('')); const fig = add.previousElementSibling;
    try { const r = await imgStore(f); if (fig.isConnected) fig.outerHTML = attThumb(r.id, r.w, r.h); }
    catch (e) { fig.remove(); toast(L('That file couldn’t be read as a picture', 'Ese archivo no se pudo leer como imagen'), 'info'); }
    attSync(box);
  }
}
A.attAdd = el => { const f = $('[data-attfile]', el.closest('[data-att]')); if (f) { f.value = ''; f.click(); } };
A.attDel = el => { const fig = el.closest('.att'), box = el.closest('[data-att]'); if (!fig) return; const go = () => { fig.remove(); attSync(box); }; animOut(fig, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.85)' }], 150).then(go); };
A.attView = el => imgView(el.dataset.id);
addEventListener('change', e => { if (e.target.matches?.('[data-attfile]')) attAdd(e.target.closest('[data-att]'), e.target.files); });
const attBoxFor = t => (t?.closest?.('form') || $('#modal form'))?.querySelector('[data-att]');
addEventListener('paste', e => {
  const box = attBoxFor(e.target); if (!box) return;
  const files = [...(e.clipboardData?.files || [])].filter(f => /^image\//.test(f.type)); if (!files.length) return;
  e.preventDefault(); attAdd(box, files);
});
addEventListener('dragover', e => { const box = e.target.closest?.('form')?.querySelector('[data-att]'); if (box && [...(e.dataTransfer?.items || [])].some(i => i.kind === 'file')) { e.preventDefault(); box.classList.add('drop'); } });
addEventListener('dragleave', e => { if (!e.relatedTarget) $$('.attb.drop').forEach(b => b.classList.remove('drop')); });
addEventListener('drop', e => {
  const box = e.target.closest?.('form')?.querySelector('[data-att]'); $$('.attb.drop').forEach(b => b.classList.remove('drop')); if (!box) return;
  const files = [...(e.dataTransfer?.files || [])].filter(f => /^image\//.test(f.type)); if (!files.length) return;
  e.preventDefault(); attAdd(box, files);
});

