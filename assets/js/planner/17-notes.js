/* ================= NOTES — Keep-style notes. The bell turns a note into a task (with a time and an alert) in the agenda ================= */
const NCOLS = ['', '#FF9F0A', '#FFD60A', '#30D158', '#64D2FF', '#7D7AFF', '#BF5AF2', '#FF375F', '#AC8E68'];
const REPS = () => [['none', L('Once', 'Una vez')], ['daily', L('Every day', 'Cada día')], ['weekdays', L('Weekdays', 'Entre semana')], ['weekly', L('Every week', 'Cada semana')], ['monthly', L('Every month', 'Cada mes')]];
const repName = r => (REPS().find(x => x[0] === r) || ['', ''])[1].toLowerCase();
/* the pending task made from a note, if any */
const noteTask = n => S.tasks.filter(t => t.note === n.id && !(isRep(t) ? false : t.done)).sort((a, b) => (a.d + a.s).localeCompare(b.d + b.s))[0];
const hasRem = n => !!noteTask(n);
const remWhen = n => { const t = noteTask(n); return t ? `${relDay(t.d)}${t.s ? ', ' + t.s : ''}` : ''; };
/* ---------- links (v33): "[what you see](https://…)" or a bare https://… / www.… address, in the title or the text. On the
   cards and the notes pinned to Home they open in a new tab; in the editor they're listed as chips under the title. Only
   web and mail addresses become links, never anything that could run code. ---------- */
const LINK_RE = /\[([^\]\n]{1,160})\]\(\s*((?:https?:\/\/|mailto:|www\.)(?:[^\s()]|\([^\s()]*\))+)\s*\)|((?:https?:\/\/|www\.)[^\s<>"'`]+)/gi;   // an address may hold (brackets), as Wikipedia's do
function linkParts(str) {
  const s = String(str || ''), out = []; let last = 0;
  for (const m of s.matchAll(LINK_RE)) {
    let url = m[2] || m[3], len = m[0].length;
    if (!m[1]) { const t = url.match(/[.,;:!?)\]]+$/); if (t && !(t[0][0] === ')' && url.includes('('))) { url = url.slice(0, -t[0].length); len = url.length; } }
    if (m.index > last) out.push({ t: s.slice(last, m.index) });
    out.push({ t: m[1] ? m[1].trim() : url, url: /^www\./i.test(url) ? 'https://' + url : url, named: !!m[1] });
    last = m.index + len;
  }
  if (last < s.length) out.push({ t: s.slice(last) });
  return out;
}
const richText = str => linkParts(str).map(p => p.url ? `<a class="nlk" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" title="${esc(p.url)}">${esc(p.t)}</a>` : esc(p.t)).join('');
const plainText = str => linkParts(str).map(p => p.t).join('');
const noteLinks = n => { const seen = new Set(); return [n.t, ...(n.k ? [] : (n.b || '').split('\n').filter(l => !imgOf(l)))].flatMap(linkParts).filter(p => p.url && !seen.has(p.t + p.url) && seen.add(p.t + p.url)); };
const ntitle = n => plainText(n.t) || (n.k === 'ink' ? L('Handwritten note', 'Nota a mano') : '') || plainText((n.b || '').split('\n').find(l => l.trim() && !imgOf(l))?.replace(/^\s*- \[[ xX]\] ?/, '')) || (noteImgs(n.b).length ? L('Photo', 'Foto') : L('Note', 'Nota'));
const autoH = el => { if (!el) return; el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight + 2, innerHeight * .62) + 'px'; };
function defaultAt() { const d = new Date(); d.setMinutes(0, 0, 0); d.setHours(d.getHours() + 1); return localISO(d); }
const newNote = (o = {}) => ({ id: uid(), t: '', b: '', c: '', pin: false, at: Date.now(), created: Date.now(), ...o });

PAGES.notes = {
  t: 'Notes', es: 'Notas', ic: 'note',
  render() { return `${P.nhead()}${P.pnotes()}`; },
  mount() { autoH($('#pnQB')); },
};
P.nhead = () => {
  const n = S.pnotes.length, p = S.pnotes.filter(x => x.pin).length;
  return `<div class="ph" data-part="nhead"><div><h1 data-reveal>${L('Notes', 'Notas')}</h1>
    <p>${L(`${n} note${n === 1 ? '' : 's'}${p ? ` · ${p} pinned` : ''} · tap the bell on one to be reminded of it`, `${n} nota${n === 1 ? '' : 's'}${p ? ` · ${p} fijada${p === 1 ? '' : 's'}` : ''} · pulsa la campana de una para que te la recuerde`)}</p></div>
    <div class="acts"><button class="btn" data-a="pnInkNew" title="${L('Write or draw by hand: Apple Pencil, finger or mouse', 'Escribe o dibuja a mano: Apple Pencil, dedo o ratón')}">${ic('pen', 17)}${L('Handwritten', 'A mano')}</button><button class="btn" data-a="pnCodeNew" title="${L('A note for code, with ABAP colours', 'Una nota para código, con colores ABAP')}">${ic('code', 17)}${L('Code', 'Código')}</button><button class="btn pri" data-a="pnNewBtn">${ic('plus', 17, '', 2.2)}${L('Note', 'Nota')}</button></div></div>`;
};

/* ---------- note cards ---------- */
function noteBody(b, id) {
  const ls = (b || '').split('\n'), isImg = ls.map(imgOf);
  return ls.map((l, i) => {
    if (isImg[i]) { const { id: im, w, h } = isImg[i]; return `<div class="nim"><img data-img="${im}" alt="" draggable="false" style="${imgRatio(w, h)}"></div>`; }
    if (!l.trim() && (isImg[i - 1] || isImg[i + 1])) return '';      // no blank line glued to a photo
    const m = ls[i].match(/^\s*- \[( |x|X)\] ?(.*)$/);
    if (m) { const on = m[1] !== ' '; return `<div class="nck${on ? ' on' : ''}"><button class="ck${on ? ' on' : ''}" data-a="pnCk" data-id="${id}" data-i="${i}" aria-label="${on ? L('Untick', 'Desmarcar') : L('Tick', 'Marcar')}">${ic('check', 12, '', 3)}</button><span>${m[2] ? richText(m[2]) : '&nbsp;'}</span></div>`; }
    return `<div class="nl">${l ? richText(l) : '&nbsp;'}</div>`;
  }).join('');
}
const remChip = n => { const t = noteTask(n); if (!t) return ''; const over = !isRep(t) && (t.d < tkey() || (t.d === tkey() && t.s && toMin(t.s) <= nowMin())); return `<button class="nrem${over ? ' over' : ''}" data-a="openTaskEl" data-id="${t.id}" data-k="${t.d}" title="${L('Edit the reminder', 'Cambiar el aviso')}">${ic(t.s ? 'bell' : 'check', 12)}<span>${remWhen(n)}</span>${isRep(t) ? ic('repeat', 12) : ''}</button>`; };
/* a code note (v20, n.k === 'code'): the first lines in ABAP colours, a copy button; it opens in the code editor */
const isCode = n => n.k === 'code';
const codeCard = n => { const ls = (n.b || '').split('\n'), shown = ls.slice(0, 14);
  return `<article class="nt ncd" data-a="pnOpen" data-id="${n.id}" data-flip="n-${n.id}"><button class="hitb" data-a="pnOpen" data-id="${n.id}">${L('Open note', 'Abrir nota')}: ${esc(ntitle(n))}</button>
  <div class="ncdh">${ic('code', 14)}<h4>${n.t ? richText(n.t) : L('Code', 'Código')}</h4><span class="ncdl">ABAP</span></div>
  ${n.b ? `<pre class="ncdb">${shown.map(l => `<div class="cl">${codeLine(l, true)}</div>`).join('')}</pre>` : `<div class="faint" style="font-size:13px">${L('Empty', 'Vacía')}</div>`}
  <div class="nfo"><span>${L(`${ls.length} line${ls.length === 1 ? '' : 's'}`, `${ls.length} línea${ls.length === 1 ? '' : 's'}`)} · ${ago(n.at)}</span><span class="sp"></span>
    <button class="btn sm ic ghost ncopy" data-a="pnCopy" data-id="${n.id}" title="${L('Copy the code', 'Copiar el código')}" aria-label="${L('Copy the code', 'Copiar el código')}">${ic('file', 15)}</button>
    ${nhBtn(n)}<button class="btn sm ic ghost npin${n.pin ? ' on' : ''}" data-a="pnPin" data-id="${n.id}" aria-label="${n.pin ? L('Unpin', 'Desfijar') : L('Pin', 'Fijar')}" title="${n.pin ? L('Unpin', 'Desfijar') : L('Pin to the top', 'Fijar arriba')}">${ic('pin', 15)}</button></div></article>`; };
const noteCard = n => isInk(n) ? inkCard(n) : isCode(n) ? codeCard(n) : `<article class="nt${n.c ? ' col' : ''}" style="${n.c ? `--nc:${n.c}` : ''}" data-a="pnOpen" data-id="${n.id}" data-flip="n-${n.id}"><button class="hitb" data-a="pnOpen" data-id="${n.id}">${L('Open note', 'Abrir nota')}: ${esc(ntitle(n))}</button>
  ${n.t ? `<h4>${richText(n.t)}</h4>` : ''}${n.b ? `<div class="nbd">${noteBody(n.b, n.id)}</div>` : ''}
  ${hasRem(n) ? `<div class="nwr">${remChip(n)}<button class="btn sm ic ghost nok" data-a="tkTog" data-id="${noteTask(n).id}" data-k="${noteTask(n).d}" title="${L('Done', 'Hecho')}" aria-label="${L('Done', 'Hecho')}">${ic('check', 14, '', 2.4)}</button></div>` : ''}
  <div class="nfo"><span>${n.home ? `<i class="nhm" title="${L('On Home', 'En Inicio')}">${ic('home', 12)}</i>` : ''}${ago(n.at)}</span><span class="sp"></span>
    <button class="btn sm ic ghost nbell${hasRem(n) ? ' on' : ''}" data-a="remSet" data-id="${n.id}" title="${hasRem(n) ? L('Change the reminder', 'Cambiar el aviso') : L('Remind me — adds it to your agenda', 'Recuérdamelo: la añade a tu agenda')}" aria-label="${L('Remind me', 'Recuérdamelo')}">${ic('bell', 15)}</button>
    ${nhBtn(n)}<button class="btn sm ic ghost npin${n.pin ? ' on' : ''}" data-a="pnPin" data-id="${n.id}" aria-label="${n.pin ? L('Unpin', 'Desfijar') : L('Pin', 'Fijar')}" title="${n.pin ? L('Unpin', 'Desfijar') : L('Pin to the top', 'Fijar arriba')}">${ic('pin', 15)}</button></div></article>`;
/* the notes in columns, Keep-style (v25). It used to be CSS columns, but Safari on the iPhone didn't paint a card in the
   second column (blurred glass and masks inside CSS columns) although you could tap it. Now the cards go into real
   column boxes, each to the shortest one, laid out again when the width changes (DRAW + ResizeObserver). */
DRAW.nmas = el => {
  el._cards ||= [...el.children];
  const ph = innerWidth <= 760, mid = innerWidth <= 1280, min = ph ? 150 : mid ? 200 : 230, gap = ph ? 10 : 14;
  const n = Math.max(1, Math.min(ph ? 2 : mid ? 3 : 4, Math.floor((el.clientWidth + gap) / (min + gap)), el._cards.length));
  if (el._n === n) return; el._n = n;
  const cols = Array.from({ length: n }, () => Object.assign(document.createElement('div'), { className: 'nmc' }));
  el.replaceChildren(...cols);
  for (const c of el._cards) cols.reduce((a, b) => b.offsetHeight < a.offsetHeight ? b : a).append(c);
};
function pnotesListHTML() {
  const q = (U.nq || '').trim().toLowerCase();
  const list = S.pnotes.filter(n => !q || `${n.t} ${noteText(n.b)}`.toLowerCase().includes(q));
  const rest = [...list].sort((a, b) => b.at - a.at), pins = rest.filter(n => n.pin), others = rest.filter(n => !n.pin);
  const grid = (title, icn, l, cls = '') => l.length ? `<div class="nsec${cls}">${icn ? ic(icn, 14) : ''}${title}<span>${l.length}</span></div><div class="ngrid" data-fn="nmas">${l.map(noteCard).join('')}</div>` : '';
  return `${grid(L('Pinned', 'Fijadas'), 'pin', pins)}${grid(pins.length ? L('Others', 'Otras') : L('Notes', 'Notas'), '', others)}
    ${!list.length ? `<div class="card"><div class="empty">${ic(q ? 'search' : 'note', 30)}${q ? `${L('No notes match your search.', 'Ninguna nota coincide con la búsqueda.')}<br><button type="button" class="btn sm empty-act" data-a="nSearchClr">${ic('x', 14)}${L('Clear search', 'Limpiar búsqueda')}</button>` : L('Your notes live here — ideas, lists, anything. Tap the bell on any note to be reminded of it.', 'Aquí viven tus notas: ideas, listas, lo que sea. Pulsa la campana de cualquier nota para que te la recuerde.')}</div></div>` : ''}`;
}
P.pnotes = () => `<div class="ncol" data-part="pnotes">
    <form class="card nquick" data-f="pnQuick"><input name="t" placeholder="${L('Title', 'Título')}" maxlength="120" autocomplete="off" aria-label="${L('Title', 'Título')}">
      <textarea name="b" id="pnQB" rows="2" placeholder="${L('Take a note…  (start a line with “- [ ]” for a checklist)', 'Escribe una nota…  (empieza una línea con «- [ ]» para hacer una lista)')}" data-inp="pnQB" aria-label="${L('Note', 'Nota')}"></textarea>
      <div class="row"><button type="button" class="btn sm ghost nqk" data-a="pnCodeNew" title="${L('Code note', 'Nota de código')}">${ic('code', 15)}<span>${L('Code note', 'Nota de código')}</span></button><button type="button" class="btn sm ghost nqk" data-a="pnInkNew" title="${L('Handwritten', 'A mano')}">${ic('pen', 15)}<span>${L('Handwritten', 'A mano')}</span></button><span class="faint hide-m" style="font-size:12.5px;margin-left:auto">${L('Ctrl+Enter to add', 'Ctrl+Enter para añadir')}</span><button class="btn sm pri">${ic('plus', 15, '', 2.2)}${L('Add', 'Añadir')}</button></div></form>
    ${S.pnotes.length > 3 ? `<div class="nsearch sbox">${ic('search', 16)}<input id="nSearch" data-inp="nSearch" value="${esc(U.nq || '')}" placeholder="${L('Search your notes…', 'Buscar en tus notas…')}" aria-label="${L('Search notes', 'Buscar notas')}"><button type="button" class="sclr${U.nq ? '' : ' hide'}" id="nSearchClr" data-a="nSearchClr" aria-label="${L('Clear search', 'Limpiar búsqueda')}">${ic('x', 15)}</button></div>` : ''}
    <div id="pnList" class="ncol">${pnotesListHTML()}</div>
  </div>`;
IN.pnQB = el => autoH(el);
IN.nSearch = el => { U.nq = el.value; $('#nSearchClr')?.classList.toggle('hide', !el.value); clearTimeout(U.nqT); U.nqT = setTimeout(() => { const box = $('#pnList'); if (box) flip(box, () => { box.innerHTML = pnotesListHTML(); }); }, 100); };
A.nSearchClr = () => { U.nq = ''; const s = $('#nSearch'); if (s) { s.value = ''; s.focus(); } $('#nSearchClr')?.classList.add('hide'); const box = $('#pnList'); if (box) flip(box, () => { box.innerHTML = pnotesListHTML(); }); };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && e.target.closest?.('[data-f="pnQuick"],[data-f="pnwQuick"]')) { e.preventDefault(); e.target.form?.requestSubmit(); } });
F.pnQuick = (f, d) => {
  if (!d.t?.trim() && !d.b?.trim()) return fieldErr(f.b, L('Write a title or note first', 'Escribe primero un título o una nota'));
  const n = newNote({ t: d.t.trim(), b: d.b.replace(/\s+$/, '') });
  S.pnotes.push(n); save(); notesRefresh(true); pop($(`[data-flip="n-${n.id}"]`));
};
A.pnNewBtn = () => A.pnNew();
A.pnNew = () => { const n = newNote(); S.pnotes.push(n); openPNote(n.id, true); };
A.pnOpen = el => openPNote(el.dataset.id);
A.pnCodeNew = () => { const n = newNote({ k: 'code' }); S.pnotes.push(n); openCodeNote(n.id); };
A.pnCopy = el => { const n = S.pnotes.find(x => x.id === el.dataset.id); if (!n) return; navigator.clipboard?.writeText(n.b || '').then(() => { toast(L('Code copied', 'Código copiado'), 'file'); pop(el); }, () => toast(L('Clipboard not available', 'Portapapeles no disponible'), 'info')); };
A.pnPin = el => { const n = S.pnotes.find(x => x.id === el.dataset.id); if (!n) return; n.pin = !n.pin; save(); flip(document.body, () => refresh('pnotes', 'pnw')); };
A.pnCk = el => {
  const n = S.pnotes.find(x => x.id === el.dataset.id); if (!n) return;
  const ls = n.b.split('\n'), i = +el.dataset.i; ls[i] = ls[i].replace(/- \[( |x|X)\]/, m => m.includes(' ]') ? '- [x]' : '- [ ]');
  n.b = ls.join('\n'); n.at = Date.now(); save(); refresh('pnotes', 'pnw'); pop($(`[data-a="pnCk"][data-id="${n.id}"][data-i="${i}"]`));
};
function notesRefresh(anim) { const f = () => refresh('pnotes', 'nhead', 'pnw'); anim ? flip(document.body, f) : f(); }

/* ---------- links in the editor (v33) ---------- */
function pnLinksBar(n) {
  const el = $('#pnLinks'); if (!el) return;
  const h = noteLinks(n).map(p => `<a class="nlchip" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" title="${esc(p.url)}">${ic('link', 12)}<span>${esc(p.t)}</span></a>`).join('');
  if (el._h !== h) { el._h = h; el.innerHTML = h; el.hidden = !h; }
}
/* pasting an address over a selected word or phrase makes it a link: [the words](address) */
function urlPaste(e, el) {
  const tx = e.clipboardData?.getData('text/plain')?.trim(), s = el.selectionStart, en = el.selectionEnd;
  if (!tx || !/^(https?:\/\/|www\.)\S+$/i.test(tx) || s === en) return false;
  const sel = el.value.slice(s, en); if (sel.includes('\n') || /[[\]]/.test(sel)) return false;
  e.preventDefault(); el.setRangeText(`[${sel.trim()}](${/^www\./i.test(tx) ? 'https://' + tx : tx})`, s, en, 'end'); el.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
}
/* the Link button: what to show (e.g. "SAP NOTE") and where it goes, put where the cursor was — in the title or the text */
A.pnLink = () => {
  const m = $('#modal.pned'); if (!m) return; if ($('.pnlk', m)) return $('.pnlk [name=u]', m)?.focus();
  const f = U.pnField && m.contains(U.pnField) ? U.pnField : $$('#pnBx textarea', m).pop();
  const s = f.selectionStart ?? f.value.length, e = f.selectionEnd ?? s, sel = f.value.slice(s, e);
  const p = document.createElement('form'); p.className = 'pnlk'; p.setAttribute('aria-label', L('Add a link', 'Añadir enlace'));
  p.innerHTML = `<b>${ic('link', 15)}${L('Add a link', 'Añadir enlace')}${f.id === 'pnT' ? `<small>${L('in the title', 'en el título')}</small>` : ''}</b>
    <label class="f">${L('Text you’ll see', 'Texto que se verá')}<input class="in sm" name="t" placeholder="SAP NOTE" maxlength="160" autocomplete="off" value="${esc(sel.includes('\n') ? '' : sel.trim())}"></label>
    <label class="f">${L('Address', 'Dirección')}<input class="in sm" name="u" placeholder="https://…" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" required></label>
    <div class="row"><span class="sp"></span><button type="button" class="btn sm ghost" data-x>${L('Cancel', 'Cancelar')}</button><button class="btn sm pri">${ic('plus', 14, '', 2.4)}${L('Add', 'Añadir')}</button></div>`;
  m.appendChild(p);
  const close = () => { p.remove(); f.focus({ preventScroll: true }); };
  $('[data-x]', p).onclick = close;
  p.addEventListener('keydown', ev => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); } });
  p.onsubmit = ev => {
    ev.preventDefault(); ev.stopPropagation();
    let u = p.elements.u.value.trim(); if (!u) return;
    if (!/^(https?:\/\/|mailto:)/i.test(u)) u = (/@/.test(u) && !/\//.test(u) ? 'mailto:' : 'https://') + u.replace(/^\/+/, '');
    const t = p.elements.t.value.trim().replace(/[[\]]/g, ''), ins = t ? `[${t}](${u.replace(/\)/g, '%29')})` : u;
    const pre = s > 0 && !/\s/.test(f.value[s - 1]) ? ' ' : '', post = e < f.value.length && !/\s/.test(f.value[e]) ? ' ' : '';   // keep it apart from the words around it
    p.remove(); f.focus({ preventScroll: true }); f.setRangeText(pre + ins + post, s, e, 'end'); f.dispatchEvent(new Event('input', { bubbles: true }));
  };
  if (!reduced()) p.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: CB });
  setTimeout(() => (sel && !sel.includes('\n') ? p.elements.u : p.elements.t).focus(), 30);
};

/* ---------- notes pinned to Home (v33): each one is a widget of its own, on both kinds of day ----------
   n.home marks it. Its widget is "nh_<id>" in the Home layouts; the widget list (WIDGETS) gets an entry for each pinned
   note every time Home is laid out (nhSync, called by homeW), so a note deleted elsewhere just drops off, and comes back
   if that's undone. Taking the widget off Home (edit mode, or its ✕) unpins the note; the note itself stays in Notes. */
const nhId = n => 'nh_' + n.id;
const nhParts = () => (S.pnotes || []).filter(n => n.home).map(nhId);
const nhIcon = n => isInk(n) ? 'pen' : isCode(n) ? 'code' : 'note';
function nhSync() {
  const on = new Set();
  for (const n of S.pnotes || []) {
    if (!n.home) continue; const id = nhId(n), t = ntitle(n); on.add(id);
    WIDGETS[id] = { p: id, tone: n.c || '#FFD60A', ic: nhIcon(n), n: [`Note · ${t}`, `Nota · ${t}`], d: ['A note pinned to Home', 'Una nota fijada en Inicio'], size: 'm', sizes: ['s', 'm', 'l', 'xl', 'f'], note: n.id };
    P[id] ||= () => nhCard(id.slice(3));
  }
  for (const k of Object.keys(WIDGETS)) if (k.startsWith('nh_') && !on.has(k)) delete WIDGETS[k];
}
function nhCard(id) {
  const n = S.pnotes.find(x => x.id === id); if (!n) return `<div class="card" data-part="nh_${id}" hidden></div>`;
  const body = isInk(n) ? `<div class="inkpv">${inkThumb(n)}</div>`
    : isCode(n) ? (n.b ? `<pre class="ncdb">${n.b.split('\n').slice(0, 14).map(l => `<div class="cl">${codeLine(l, true)}</div>`).join('')}</pre>` : '')
    : n.b ? noteBody(n.b, n.id) : '';
  return `<div class="card nhw${n.c ? ' col' : ''}" data-part="nh_${n.id}" style="${n.c ? `--nc:${n.c}` : ''}">
    <div class="ch"><h3>${ic(nhIcon(n), 17)}<span class="nhh">${n.t ? richText(n.t) : esc(ntitle(n))}</span></h3><span class="r">
      <button class="btn sm ic ghost" data-a="pnOpen" data-id="${n.id}" aria-label="${L('Open the note', 'Abrir la nota')}" title="${L('Open the note', 'Abrir la nota')}">${ic('edit', 15)}</button>
      <button class="btn sm ic ghost" data-a="pnHome" data-id="${n.id}" aria-label="${L('Take it off Home', 'Quitar de Inicio')}" title="${L('Take it off Home (the note stays in Notes)', 'Quitar de Inicio (la nota sigue en Notas)')}">${ic('x', 15)}</button></span></div>
    <div class="nhb" data-a="pnOpen" data-id="${n.id}">${body || `<span class="faint">${L('Empty note', 'Nota vacía')}</span>`}</div></div>`;
}
const nhBtn = n => `<button class="btn sm ic ghost nhome${n.home ? ' on' : ''}" data-a="pnHome" data-id="${n.id}" aria-pressed="${!!n.home}" aria-label="${n.home ? L('Take it off Home', 'Quitar de Inicio') : L('Pin to Home', 'Fijar en Inicio')}" title="${n.home ? L('On Home — tap to take it off', 'En Inicio: toca para quitarla') : L('Pin to Home, as a widget of its own', 'Fijar en Inicio, como un widget propio')}">${ic('home', 15)}</button>`;
function pnHomeSet(n, on) {
  n.home = on; nhSync();
  for (const mode of ['work', 'free']) {
    const l = homeW(mode).filter(w => w.id !== nhId(n));
    if (on) l.splice(Math.min(1, l.length), 0, { id: nhId(n), size: 'm' });        // right under the first widget
    setHome(l, mode);
  }
}
A.pnHome = el => {
  const n = S.pnotes.find(x => x.id === el.dataset.id); if (!n) return;
  snapshot(); pnHomeSet(n, !n.home); save();
  const b = $('#modal .nhb-ed'); if (b) { b.classList.toggle('on', !!n.home); b.setAttribute('aria-pressed', !!n.home); b.title = n.home ? L('On Home — tap to take it off', 'En Inicio: toca para quitarla') : L('Pin to Home, as a widget of its own', 'Fijar en Inicio, como un widget propio'); pop(b); }
  if (cur === 'home') rehome(); else notesRefresh(cur === 'notes');
  toast(n.home ? L('Pinned to Home', 'Fijada en Inicio') : L('Taken off Home', 'Quitada de Inicio'), 'home', { undo: true });
};


/* ---------- the note editor (with its reminder row) ---------- */
function openPNote(id, fresh) {
  const n = S.pnotes.find(x => x.id === id); if (!n) return;
  if (isCode(n)) return openCodeNote(id);
  if (isInk(n)) return openInk(id);
  const trigger = document.activeElement;
  closeOverlays(); U.pnEd = id;
  const m = document.createElement('div'); m.id = 'modal'; m.className = 'glass wide pned' + (n.c ? ' col' : ''); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', L('Note', 'Nota'));
  if (n.c) m.style.setProperty('--nc', n.c);
  m.innerHTML = `<input class="pnt" id="pnT" placeholder="${L('Title', 'Título')}" maxlength="600" value="${esc(n.t)}" autocomplete="off">
    <div class="pnlinks" id="pnLinks" hidden></div>
    ${pnEditorBody(n)}<input type="file" id="pnFile" accept="image/*" multiple hidden>
    <div class="pnf"><div class="pnfl"><div class="ncols" role="radiogroup" aria-label="${L('Colour', 'Color')}">${NCOLS.map(c => `<button type="button" role="radio" aria-checked="${n.c === c}" data-a="pnCol" data-c="${c}" class="${n.c === c ? 'on' : ''}${c ? '' : ' none'}" style="${c ? `background:${c}` : ''}" aria-label="${c || L('No colour', 'Sin color')}"></button>`).join('')}</div>
      <button type="button" class="btn sm ghost pnadd" data-a="pnImgAdd" title="${L('Add a photo or a screenshot where the cursor is (you can also paste or drop it)', 'Añade una foto o una captura donde está el cursor (también puedes pegarla o soltarla)')}">${ic('img', 16)}<span>${L('Photo', 'Foto')}</span></button>
      <button type="button" class="btn sm ghost pnadd" data-a="pnLink" title="${L('Add a link with the text you choose — e.g. “SAP NOTE” (or paste an address over a selected word)', 'Añade un enlace con el texto que quieras, p. ej. «SAP NOTE» (o pega una dirección encima de una palabra seleccionada)')}">${ic('link', 16)}<span>${L('Link', 'Enlace')}</span></button></div>
      <div class="pnfa"><span class="faint pnsv" id="pnSv"></span>
      <button class="btn sm ghost${hasRem(n) ? ' on' : ''}" data-a="edRemTog" id="edRemBtn" title="${L('Remind me — adds it to your agenda', 'Recuérdamelo: la añade a tu agenda')}">${ic('bell', 16)}<span>${hasRem(n) ? esc(remWhen(n)) : L('Remind me', 'Recuérdamelo')}</span></button>
      <button class="btn sm ic ghost nhb-ed${n.home ? ' on' : ''}" data-a="pnHome" data-id="${n.id}" aria-pressed="${!!n.home}" aria-label="${L('Pin to Home', 'Fijar en Inicio')}" title="${n.home ? L('On Home — tap to take it off', 'En Inicio: toca para quitarla') : L('Pin to Home, as a widget of its own', 'Fijar en Inicio, como un widget propio')}">${ic('home', 16)}</button>
      <button class="btn sm ic ghost${n.pin ? ' on' : ''}" data-a="pnPinEd" aria-pressed="${n.pin}" aria-label="${L('Pin', 'Fijar')}" title="${L('Pin to the top', 'Fijar arriba')}">${ic('pin', 16)}</button>
      <button class="btn sm ic ghost danger" data-a="pnDel" aria-label="${L('Delete note', 'Borrar nota')}" title="${L('Delete note', 'Borrar nota')}">${ic('trash', 16)}</button>
      <button class="btn sm pri" data-a="closeModal">${L('Done', 'Listo')}</button></div></div>`;
  document.body.appendChild(m); scrim(closeModal);
  if (typeof pushFocus === 'function') pushFocus(m, trigger);
  const T = $('#pnT', m), BX = $('#pnBx', m);
  const flash = () => { const sv = $('#pnSv'); if (sv) { sv.textContent = L('Saved', 'Guardado'); clearTimeout(sv._t); sv._t = setTimeout(() => { sv.textContent = ''; }, 1400); } };
  const sync = () => { n.t = T.value; n.b = pnSerial(BX); n.at = Date.now(); save(); flash(); pnLinksBar(n); };
  T.oninput = sync; pnWire(BX, sync); pnLinksBar(n);
  m.addEventListener('focusin', e => { if (e.target === T || e.target.matches?.('#pnBx textarea')) U.pnField = e.target; });
  T.onpaste = e => urlPaste(e, T);
  $('#pnFile', m).onchange = e => pnAddFiles(e.target.files);
  T.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('textarea', BX).focus(); } };
  m._onClose = () => {
    U.pnEd = null;
    if (!n.t.trim() && !n.b.trim() && !hasRem(n)) S.pnotes = S.pnotes.filter(x => x !== n);
    save(); notesRefresh(cur === 'notes');
  };
  if (!reduced()) m.animate([{ opacity: 0, transform: 'scale(.94)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 380, easing: CB });
  setTimeout(() => { const B = $$('textarea', BX).pop(), f = fresh || !n.t ? (n.b ? B : T) : B; f.focus({ preventScroll: true }); if (f === B) { B.setSelectionRange(B.value.length, B.value.length); BX._last = B; } }, 60);
}
const pnCur = () => S.pnotes.find(x => x.id === U.pnEd);
A.edRemTog = () => { const n = pnCur(); if (!n) return; closeModal(); setTimeout(() => remSetFor(n), 60); };
A.pnCol = el => { const n = pnCur(); if (!n) return; n.c = el.dataset.c; save(); const m = $('#modal'); m.classList.toggle('col', !!n.c); n.c ? m.style.setProperty('--nc', n.c) : m.style.removeProperty('--nc'); $$('.ncols button', m).forEach(b => { b.classList.toggle('on', b === el); b.setAttribute('aria-checked', b === el); }); pop(el); };
A.pnPinEd = el => { const n = pnCur(); if (!n) return; n.pin = !n.pin; save(); el.classList.toggle('on', n.pin); el.setAttribute('aria-pressed', n.pin); pop(el); };
A.pnDel = () => { const n = pnCur(); if (!n) return; snapshot(); S.pnotes = S.pnotes.filter(x => x !== n); S.tasks.forEach(t => { if (t.note === n.id) delete t.note; }); U.pnEd = null; save(); closeModal(); toast(L('Note deleted', 'Nota borrada'), 'trash', { undo: true }); };

/* ---------- a code note opens in the code editor (07-code.js), always with ABAP colours ---------- */
function openCodeNote(id) {
  const n = S.pnotes.find(x => x.id === id); if (!n) return;
  const wrap = nWrapOn();
  codeEditor({ kind: 'note', id, text: n.b, abap: true, label: L('Code', 'Código'),
    placeholder: L('Paste or write ABAP code… It saves as you type.', 'Pega o escribe código ABAP… Se guarda mientras escribes.'),
    head: `<span class="code">${ic('code', 15)}ABAP</span><input class="ntl" id="nTitle" data-inp="nTitle" value="${esc(n.t)}" placeholder="${L('Title (optional)', 'Título (opcional)')}" maxlength="120" autocomplete="off" aria-label="${L('Title', 'Título')}">
      <span class="nsv faint" id="nSaved"></span>
      <button class="btn sm ghost" data-a="nWrap" aria-pressed="${wrap}" title="${L('Wrap long lines', 'Ajustar líneas largas')}">${ic('queue', 15)}<span>${L('Wrap', 'Ajustar')}</span></button>
      <button class="btn sm ghost" data-a="nCopy" title="${L('Copy the code', 'Copiar el código')}">${ic('file', 15)}<span>${L('Copy', 'Copiar')}</span></button>
      <button class="btn sm ic ghost${n.pin ? ' on' : ''}" data-a="nPin" aria-pressed="${n.pin}" aria-label="${L('Pin', 'Fijar')}" title="${L('Pin to the top', 'Fijar arriba')}">${ic('pin', 16)}</button>
      <button class="btn sm ic ghost danger" data-a="nDel" aria-label="${L('Delete note', 'Borrar nota')}" title="${L('Delete note', 'Borrar nota')}">${ic('trash', 16)}</button>
      <button class="btn sm ic ghost" data-a="nClose" aria-label="${L('Close', 'Cerrar')}">${ic('x', 18)}</button>` });
}
const codeNote = () => NT?.kind === 'note' && S.pnotes.find(x => x.id === NT.id);
IN.nTitle = el => { const n = codeNote(); if (!n) return; n.t = el.value; n.at = Date.now(); clearTimeout(NT.tt); NT.tt = setTimeout(() => { save(); const sv = $('#nSaved'); if (sv) { sv.textContent = L('Saved', 'Guardado'); clearTimeout(sv._t); sv._t = setTimeout(() => { sv.textContent = ''; }, 1400); } }, 350); };
addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'nTitle') { e.preventDefault(); $('#nTa')?.focus(); } });
A.nPin = el => { const n = codeNote(); if (!n) return; n.pin = !n.pin; save(); el.classList.toggle('on', n.pin); el.setAttribute('aria-pressed', n.pin); pop(el); };
A.nDel = () => { const n = codeNote(); if (!n) return; snapshot(); clearTimeout(NT.timer); clearTimeout(NT.tt); NT.drop = true; S.pnotes = S.pnotes.filter(x => x !== n); save(); closeNotes(); toast(L('Note deleted', 'Nota borrada'), 'trash', { undo: true }); };

/* ---------- the bell: a task made from this note (title, day, time, alert) ---------- */
function remSetFor(n) {
  if (!n) return; const t = noteTask(n);
  if (t) return openTask(t.id, t.d);
  const h = new Date(); h.setMinutes(0, 0, 0); h.setHours(h.getHours() + 1);
  itemModal({ k: 'task', t: ntitle(n), note: n.id, d: ymd(h), s: `${pad(h.getHours())}:00`, al: 0 });
}
A.remSet = el => remSetFor(S.pnotes.find(x => x.id === el.dataset.id));
/* ---------- alerts ---------- */
const notifState = () => !('Notification' in window) ? 'unsupported' : Notification.permission;
function notifChip() {
  const s = notifState();
  return s === 'granted' ? `<span class="chip acc" title="${L('You will get an alert while the planner is open, even in another tab', 'Te avisará mientras el planner esté abierto, aunque sea en otra pestaña')}">${ic('bell', 12)}${L('Alerts on', 'Avisos activos')}</span>`
    : s === 'unsupported' ? `<button class="chip" data-a="notifHelp">${ic('info', 12)}${L('No alerts here', 'Sin avisos aquí')}</button>`
      : `<button class="chip orange" data-a="${s === 'denied' ? 'notifHelp' : 'notifOn'}">${ic('bell', 12)}${s === 'denied' ? L('Alerts blocked', 'Avisos bloqueados') : L('Turn on alerts', 'Activar avisos')}</button>`;
}
let SWR = null;
function swReg() {
  if (SWR) return SWR;
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return (SWR = Promise.resolve(null));
  SWR = navigator.serviceWorker.register('planner-sw.js', { scope: './planner' }).then(() => navigator.serviceWorker.ready).catch(e => { console.warn('[planner] sw', e); return null; });
  return SWR;
}
async function showNotif(title, body, tag, data) {
  const opts = { body, tag, data, icon: 'assets/img/planner-192.png', badge: 'assets/img/planner-192.png', renotify: true };
  try { const reg = await swReg(); if (reg?.showNotification) { await reg.showNotification(title, opts); return true; } } catch (e) { console.warn(e); }
  try { new Notification(title, opts); return true; } catch { return false; }
}
A.notifOn = async () => {
  if (notifState() === 'unsupported') return A.notifHelp();
  const p = await Notification.requestPermission();
  refresh('nhead', 'setnotif');
  if (p === 'granted') { await swReg(); showNotif(L('Alerts are on ✓', 'Avisos activados ✓'), L('This is how your reminders will look.', 'Así te llegarán los recordatorios.'), 'dp-test', {}); toast(L('Alerts on', 'Avisos activados'), 'bell'); }
  else if (p === 'denied') A.notifHelp();
};
A.notifHelp = () => modal(L('Reminder alerts', 'Avisos de recordatorios'), `<div class="prose">${notifState() === 'unsupported'
  ? `<p>${L('This browser can’t show alerts for web pages. On iPhone and iPad, add the planner to your Home Screen (Share → Add to Home Screen) and open it from there.', 'Este navegador no puede mostrar avisos de páginas web. En iPhone y iPad, añade el planner a la pantalla de inicio (Compartir → Añadir a pantalla de inicio) y ábrelo desde ahí.')}</p>`
  : `<p>${L('Alerts are blocked for this site. Click the padlock or the settings icon next to the address, allow <b>Notifications</b> and reload the page.', 'Los avisos están bloqueados para esta web. Pulsa el candado o el icono de ajustes junto a la dirección, permite <b>Notificaciones</b> y recarga la página.')}</p>`}
  <p class="faint">${L('Alerts arrive while the planner is open on that device, even in a background tab or minimised. For alerts with everything closed, open a task or appointment and use the “Google” button to add it to Google Calendar.', 'Los avisos llegan mientras el planner esté abierto en ese dispositivo, aunque sea en otra pestaña o minimizado. Para avisos con todo cerrado, abre una tarea o cita y usa el botón «Google» para añadirla a Google Calendar.')}</p></div>`, { submit: L('Got it', 'Entendido'), onSubmit: () => { } });

/* ---------- Today widget: pinned notes first, then the latest ---------- */
P.pnw = () => {
  const list = [...S.pnotes].sort((a, b) => b.pin - a.pin || b.at - a.at).slice(0, 5);
  const row = n => `<div class="pnwr" data-a="pnOpen" data-id="${n.id}" role="button" tabindex="0" style="${n.c ? `--nc:${n.c}` : ''}">${isInk(n) ? `<i class="dot cd">${ic('pen', 12)}</i>` : isCode(n) ? `<i class="dot cd">${ic('code', 12)}</i>` : `<i class="dot${n.c ? ' c' : ''}"></i>`}<span class="tt">${esc(ntitle(n))}</span>${hasRem(n) ? remChip(n) : n.pin ? `<span class="faint" style="font-size:12px">${ic('pin', 12)}</span>` : `<span class="faint" style="font-size:12px">${ago(n.at)}</span>`}</div>`;
  return `<div class="card col-flex" data-part="pnw"><div class="ch"><h3>${ic('note', 17)}${L('Notes', 'Notas')}</h3><span class="r"><a class="lnk" href="#notes" data-go="notes">${L('All', 'Todas')} ${ic('right', 14)}</a></span></div>
    ${list.length ? `<div class="pnwl">${list.map(row).join('')}</div>` : `<div class="empty" style="padding:12px 6px">${L('Ideas, lists, anything — jot it down here.', 'Ideas, listas, lo que sea: apúntalo aquí.')}</div>`}
    <form data-f="pnwQuick" class="rq mini push"><input class="in sm" name="t" placeholder="${L('New note…', 'Nueva nota…')}" maxlength="140" autocomplete="off" aria-label="${L('New note', 'Nueva nota')}"><button class="btn sm ic pri" aria-label="${L('Add note', 'Añadir nota')}">${ic('plus', 15, '', 2.4)}</button></form>
  </div>`;
};
F.pnwQuick = (f, d) => {
  if (!d.t?.trim()) { f.t.focus(); return; }
  const n = newNote({ t: d.t.trim() }); S.pnotes.push(n); save(); notesRefresh(true);
  const nf = $('[data-f="pnwQuick"] [name=t]'); if (nf) nf.focus();
  toast(L('Note added', 'Nota añadida'), 'note');
};
Object.assign(WIDGETS, {
  pnotes: { p: 'pnw', tone: '#FFD60A', ic: 'note', n: ['Notes', 'Notas'], d: ['Your pinned and latest notes', 'Tus notas fijadas y las últimas'], size: 'm', sizes: ['m', 'l', 'xl'] },
});
