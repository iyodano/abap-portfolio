/* ================= date, time, month and day-of-month pickers =================
   Every <input type="date|time|month"> (and <input data-pick="dom"> for a day of the month) becomes a button that opens our
   own little window instead of the browser's. The input stays in its form, hidden, with the same value format
   (2026-12-01 · 10:30 · 2027-03 · 27), so forms, FormData and data-ch / data-inp handlers keep working as before.
   Setting .value from code updates the button too.
   Options on the input:  data-pk-clear  → offers “Clear” (the field may be empty)
                          data-pk-dots   → marks busy days (appointments, tasks, ticket due dates) in the calendar
                          min / max      → days or months outside are disabled                                       */
const PK_SEL = 'input[type=date],input[type=time],input[type=month],input[data-pick]';
const PK_VAL = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
let PK = null;                       // the open picker: { inp, k, el, y, m, view }
let pkSwallow = 0;                   // a tap outside closes the picker, not the window behind it

const pkv = inp => PK_VAL.get.call(inp);
const durTxt = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + pad(m % 60) : ''}`;
function pkHM(s) {
  const m = String(s || '').trim().toLowerCase().replace(/\s*h$/, '').match(/^(\d{1,2})(?:[:.,h ]?(\d{2}))?$/);
  if (!m || +m[1] > 23 || +(m[2] || 0) > 59) return null;
  return `${pad(+m[1])}:${pad(+(m[2] || 0))}`;
}
function pkDayName(v) {
  const d = pd(v), T = today(), rel = v === tkey() ? L('Today', 'Hoy') : v === ymd(addDays(T, 1)) ? L('Tomorrow', 'Mañana') : v === ymd(addDays(T, -1)) ? L('Yesterday', 'Ayer') : '';
  const s = fd(d, { weekday: 'short', day: 'numeric', month: 'short', ...(d.getFullYear() !== T.getFullYear() ? { year: 'numeric' } : {}) });
  return rel ? `${rel} · ${s}` : cap(s);
}

/* ---------- turning inputs into buttons ---------- */
function pkEnhance(root) {
  if (!root?.querySelectorAll) return;
  const list = root.matches?.(PK_SEL) ? [root] : [...root.querySelectorAll(PK_SEL)];
  for (const inp of list) {
    if (inp._pkBtn) continue;
    const k = inp.dataset.pick || inp.type, cls = inp.className;
    inp.dataset.pk = k; inp.type = 'text'; inp.classList.add('pk-src'); inp.tabIndex = -1;
    let b = inp.closest('.datebtn');
    if (b) { b.classList.add('pk-own'); b.tabIndex = 0; b.setAttribute('role', 'button'); }   // a styled label already does the job: it just opens ours
    else {
      b = document.createElement('button'); b.type = 'button'; b.className = `pk-btn ${cls}`.trim(); b.dataset.kind = k;
      const al = inp.getAttribute('aria-label'); if (al) b.setAttribute('aria-label', al);
      if (inp.style.cssText) b.style.cssText = inp.style.cssText;
      inp.before(b);                                                  // first in its <label>, so tapping the label opens it too
    }
    b._pk = inp; inp._pkBtn = b; b.setAttribute('aria-haspopup', 'dialog');
    Object.defineProperty(inp, 'value', { configurable: true, get() { return PK_VAL.get.call(this); }, set(v) { PK_VAL.set.call(this, v); pkLabel(this); } });
    pkLabel(inp);
  }
}
function pkLabel(inp) {
  const b = inp._pkBtn; if (!b || b.classList.contains('pk-own')) return;
  const v = pkv(inp), k = inp.dataset.pk;
  let t;
  if (!v) t = esc(inp.placeholder || (k === 'time' ? L('No time', 'Sin hora') : k === 'month' ? L('No date', 'Sin fecha') : k === 'dom' ? '—' : L('Pick a day', 'Elige un día')));
  else if (k === 'date') t = esc(pkDayName(v));
  else if (k === 'month') t = esc(cap(fd(v + '-01', { month: 'long', year: 'numeric' })));
  else if (k === 'time') { const s = inp.name === 'e' && inp.form?.elements.s ? pkv(inp.form.elements.s) : '', d = s ? toMin(v) - toMin(s) : 0; t = v + (d > 0 ? ` <small>· ${durTxt(d)}</small>` : ''); }
  else t = esc(v);
  b.innerHTML = (k === 'dom' ? '' : ic(k === 'time' ? 'clock' : 'cal', 15)) + `<span class="pk-v">${t}</span>`;
  b.classList.toggle('pk-none', !v);
}

/* ---------- the window ---------- */
function pkOpen(inp, kb) {
  if (PK?.inp === inp) return pkClose();
  pkClose();
  const k = inp.dataset.pk, v = pkv(inp), base = k === 'date' && v ? pd(v) : k === 'month' && v ? pd(v + '-01') : today();
  const el = document.createElement('div'); el.className = `pk glass pk-${k}`; el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', inp._pkBtn.getAttribute('aria-label') || inp.closest('label')?.firstChild?.textContent?.trim() || L('Pick', 'Elegir'));
  PK = { inp, k, el, y: base.getFullYear(), m: base.getMonth(), view: k === 'month' ? 'months' : 'days' };
  el.addEventListener('click', pkClick); el.addEventListener('keydown', pkKey); el.addEventListener('change', pkTyped);
  document.body.appendChild(el); inp._pkBtn.classList.add('open'); inp._pkBtn.setAttribute('aria-expanded', 'true');
  pkDraw(); pkPlace(true);
  if (typeof pushFocus === 'function') pushFocus(el, inp._pkBtn);
  if (kb) $('.on, .pk-ty, button:not([disabled])', el)?.focus({ preventScroll: true });
}
function pkClose(refocus) {
  if (!PK) return; const { el, inp } = PK; PK = null; el.classList.add('closing');
  inp._pkBtn?.classList.remove('open'); inp._pkBtn?.setAttribute('aria-expanded', 'false');
  if (typeof popFocus === 'function') popFocus(el, !!refocus);
  else if (refocus) inp._pkBtn?.focus();
  const bd = $('.pk-bd'); if (bd) { bd.classList.remove('on'); setTimeout(() => bd.remove(), 250); }
  if (reduced() || !el.isConnected) return el.remove();
  el.animate([{ opacity: 1 }, { opacity: 0, transform: el.classList.contains('sheet') ? 'translateY(30px)' : 'translateY(4px) scale(.98)' }], { duration: 160, easing: 'ease-in' }).finished.then(() => el.remove());
}
function pkPlace(first) {
  if (!PK) return; const { el, inp } = PK, b = inp._pkBtn;
  if (!b?.isConnected) return pkClose();
  const phone = innerWidth < 600; el.classList.toggle('sheet', phone);
  if (phone) {
    el.style.left = el.style.top = '';
    if (first) {
      const bd = document.createElement('div'); bd.className = 'pk-bd'; bd.onclick = () => pkClose(); document.body.appendChild(bd); requestAnimationFrame(() => bd.classList.add('on'));
      if (!reduced()) el.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 380, easing: CB });
    }
    return;
  }
  const r = b.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
  let top = r.bottom + 6; if (top + h > innerHeight - 8 && r.top - h - 6 > 8) top = r.top - h - 6;
  top = clamp(top, 8, Math.max(8, innerHeight - h - 8));
  el.style.left = clamp(r.left, 8, Math.max(8, innerWidth - w - 8)) + 'px'; el.style.top = top + 'px';
  if (first && !reduced()) el.animate([{ opacity: 0, transform: `translateY(${top < r.top ? 6 : -6}px) scale(.97)`, filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 260, easing: CB });
}
function pkDraw() {
  const { k, el, view } = PK;
  el.innerHTML = (el.classList.contains('sheet') || innerWidth < 600 ? '<div class="pk-grab"></div>' : '') + (k === 'time' ? pkTime() : k === 'dom' ? pkDom() : view === 'months' ? pkMonths() : pkDays());
}
const pkChip = (t, v, on) => `<button type="button" class="chip${on ? ' acc' : ''}" data-pkset="${v}">${t}</button>`;
const pkClear = inp => inp.hasAttribute('data-pk-clear') && pkv(inp) ? `<span style="flex:1"></span><button type="button" class="chip pk-clr" data-pkset="">${ic('x', 12)}${L('Clear', 'Borrar')}</button>` : '';

function pkDays() {
  const { inp, y, m } = PK, v = pkv(inp), T = tkey(), first = new Date(y, m, 1), start = weekStartOf(first);
  const min = inp.getAttribute('min') || '', max = inp.getAttribute('max') || '', dots = inp.hasAttribute('data-pk-dots'), ok = k => !(min && k < min) && !(max && k > max);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const chips = [[L('Today', 'Hoy'), T], [L('Tomorrow', 'Mañana'), ymd(addDays(today(), 1))], [L('In a week', 'En una semana'), ymd(addDays(today(), 7))]].filter(([, x]) => ok(x));
  return `<div class="pk-h"><button type="button" class="pk-nav" data-pkn="-1" aria-label="${L('Previous month', 'Mes anterior')}">${ic('cl', 16)}</button>
      <button type="button" class="pk-tt" data-pkview="months" title="${L('Pick the month', 'Elegir mes')}">${cap(fd(first, { month: 'long', year: 'numeric' }))}</button>
      <button type="button" class="pk-nav" data-pkn="1" aria-label="${L('Next month', 'Mes siguiente')}">${ic('cr', 16)}</button></div>
    <div class="pk-wd">${wdNames().map(w => `<span>${w.slice(0, 2)}</span>`).join('')}</div>
    <div class="pk-g">${cells.map(d => {
      const k = ymd(d), mk = dots ? dayMarks(k).slice(0, 3) : [];
      return `<button type="button" class="pk-d${d.getMonth() !== m ? ' out' : ''}${k === T ? ' now' : ''}${k === v ? ' on' : ''}" data-pkset="${k}"${ok(k) ? '' : ' disabled'} aria-label="${fd(d, { weekday: 'long', day: 'numeric', month: 'long' })}"${k === v ? ' aria-current="date"' : ''}>${d.getDate()}${mk.length ? `<span class="dots">${mk.map(x => `<i style="background:${x.c}"></i>`).join('')}</span>` : ''}</button>`;
    }).join('')}</div>
    <div class="pk-f">${chips.map(([t, x]) => pkChip(t, x, x === v)).join('')}${pkClear(inp)}</div>`;
}
function pkMonths() {
  const { inp, k, y } = PK, v = pkv(inp), cur = ymk(today()), sel = v.slice(0, 7);
  const min = (inp.getAttribute('min') || '').slice(0, 7), max = (inp.getAttribute('max') || '').slice(0, 7);
  const later = n => ymk(addMonths(pd(cur + '-01'), n));
  return `<div class="pk-h"><button type="button" class="pk-nav" data-pky="-1" aria-label="${L('Previous year', 'Año anterior')}">${ic('cl', 16)}</button>
      <b class="pk-tt">${y}</b>
      <button type="button" class="pk-nav" data-pky="1" aria-label="${L('Next year', 'Año siguiente')}">${ic('cr', 16)}</button></div>
    <div class="pk-mg">${Array.from({ length: 12 }, (_, i) => { const mk = `${y}-${pad(i + 1)}`, dis = (min && mk < min) || (max && mk > max);
      return `<button type="button" class="pk-mo${mk === cur ? ' now' : ''}${mk === sel ? ' on' : ''}" data-pkm="${i}"${dis ? ' disabled' : ''}>${cap(fd(new Date(y, i, 1), { month: 'short' }).replace('.', ''))}</button>`; }).join('')}</div>
    <div class="pk-f">${k === 'month' ? [[L('This month', 'Este mes'), cur], [L('In 6 months', 'En 6 meses'), later(6)], [L('In a year', 'En un año'), later(12)]].map(([t, x]) => pkChip(t, x, x === v)).join('') + pkClear(inp)
      : `<button type="button" class="chip" data-pkview="days">${ic('cl', 12)}${L('Back to the days', 'Volver a los días')}</button>`}</div>`;
}
function pkTime() {
  const { inp } = PK, v = pkv(inp), [h, mi] = v ? v.split(':').map(Number) : [-1, -1], nh = new Date().getHours();
  const s = inp.name === 'e' && inp.form?.elements.s ? pkv(inp.form.elements.s) : '', d = s && v ? toMin(v) - toMin(s) : 0;
  const day = inp.form?.elements.d ? pkv(inp.form.elements.d) : '', soon = toHM(Math.min(Math.ceil((nowMin() + 1) / 5) * 5, 1435));
  const chips = s ? [30, 60, 90, 120].map(x => pkChip(x < 60 ? `+${x} min` : `+${durTxt(x)}`, toHM(toMin(s) + x), toMin(s) + x === toMin(v)))
    : [...(!day || day === tkey() ? [pkChip(L('Now', 'Ahora'), soon, v === soon)] : []), ...['09:00', '13:00', '17:00', '20:00'].map(x => pkChip(x, x, x === v))];
  return `<div class="pk-th"><input class="pk-ty" value="${v}" placeholder="--:--" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="${L('Type a time', 'Escribe una hora')}">
      <span class="pk-dur">${d > 0 ? L(`lasts ${durTxt(d)}`, `dura ${durTxt(d)}`) : L('or tap below', 'o elige abajo')}</span></div>
    <div class="pk-lb">${L('Hour', 'Hora')}</div>
    <div class="pk-hs">${Array.from({ length: 24 }, (_, i) => `<button type="button" class="pk-hh${i === h ? ' on' : ''}${i === nh ? ' now' : ''}${i < 6 ? ' night' : ''}" data-pkh="${i}">${pad(i)}</button>`).join('')}</div>
    <div class="pk-lb">${L('Minutes', 'Minutos')}</div>
    <div class="pk-ms">${Array.from({ length: 12 }, (_, i) => `<button type="button" class="pk-mm${i * 5 === mi ? ' on' : ''}" data-pkmi="${i * 5}">:${pad(i * 5)}</button>`).join('')}</div>
    <div class="pk-f">${chips.join('')}${pkClear(inp)}</div>`;
}
function pkDom() {
  const v = +pkv(PK.inp);
  return `<div class="pk-h"><b class="pk-tt">${L('Day of the month', 'Día del mes')}</b></div>
    <div class="pk-g pk-dm">${Array.from({ length: 31 }, (_, i) => `<button type="button" class="pk-d${i + 1 === v ? ' on' : ''}" data-pkset="${i + 1}" aria-label="${L('Day', 'Día')} ${i + 1}"${i + 1 === v ? ' aria-current="date"' : ''}>${i + 1}</button>`).join('')}</div>
    <div class="pk-f faint">${L('In shorter months, the last day counts.', 'En los meses más cortos cuenta el último día.')}</div>`;
}

/* ---------- picking ---------- */
function pkSet(v, close) {
  const { inp } = PK, old = pkv(inp);
  inp.value = v;
  if (inp.dataset.pk === 'time' && inp.name === 's') {                       // moving the start keeps the length of an appointment
    const e = inp.form?.elements.e;
    if (e?.dataset?.pk === 'time') { if (old && v && pkv(e)) e.value = toHM(toMin(pkv(e)) + toMin(v) - toMin(old)); else pkLabel(e); }
  }
  inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true }));
  if (close) { const b = inp._pkBtn; pkClose(); pop(b); } else pkDraw();
}
function pkClick(e) {
  const b = e.target.closest('button'); if (!b || b.disabled || !PK) return;
  const ds = b.dataset;
  if ('pkset' in ds) return pkSet(ds.pkset, true);
  if (ds.pkn) { const d = addMonths(new Date(PK.y, PK.m, 1), +ds.pkn); PK.y = d.getFullYear(); PK.m = d.getMonth(); pkDraw(); return pkSlide(+ds.pkn); }
  if (ds.pky) { PK.y += +ds.pky; pkDraw(); return pkSlide(+ds.pky); }
  if (ds.pkview) { PK.view = ds.pkview; return pkDraw(); }
  if (ds.pkm) { if (PK.k === 'month') return pkSet(`${PK.y}-${pad(+ds.pkm + 1)}`, true); PK.m = +ds.pkm; PK.view = 'days'; return pkDraw(); }
  const v = pkv(PK.inp);
  if (ds.pkh) return pkSet(`${pad(+ds.pkh)}:${v ? v.slice(3) : '00'}`, false);
  if (ds.pkmi) { const s = PK.inp.name === 'e' && PK.inp.form?.elements.s ? pkv(PK.inp.form.elements.s) : ''; const h = v ? v.slice(0, 2) : pad(s ? Math.min(23, Math.floor(toMin(s) / 60) + 1) : new Date().getHours()); return pkSet(`${h}:${pad(+ds.pkmi)}`, true); }
}
function pkSlide(dir) { const g = $('.pk-g, .pk-mg', PK?.el); if (g && !reduced()) g.animate([{ opacity: 0, transform: `translateX(${dir * 14}px)` }, { opacity: 1, transform: 'none' }], { duration: 240, easing: CB }); }
function pkTyped(e) { if (!PK || !e.target.classList.contains('pk-ty')) return; e.stopPropagation(); const t = pkHM(e.target.value); if (t) pkSet(t, false); else if (!e.target.value.trim() && PK.inp.hasAttribute('data-pk-clear')) pkSet('', false); else e.target.value = pkv(PK.inp); }
function pkKey(e) {
  if (!PK) return;
  if (e.key === 'Enter' && e.target.classList.contains('pk-ty')) { e.preventDefault(); e.stopPropagation(); const t = pkHM(e.target.value); if (t) pkSet(t, true); else e.target.select(); }
  if (e.target.classList.contains('pk-ty')) e.stopPropagation();          // typing here isn't a keyboard shortcut
}

/* ---------- wiring ---------- */
document.addEventListener('click', e => {
  if (pkSwallow > Date.now() && e.target.closest?.('.scrim')) { e.stopPropagation(); e.preventDefault(); return; }
  const t = e.target.closest?.('.pk-btn,.pk-own'); if (!t?._pk) return;
  e.preventDefault(); e.stopPropagation(); pkOpen(t._pk, e.detail === 0);
}, true);
document.addEventListener('pointerdown', e => { if (PK && !PK.el.contains(e.target) && !PK.inp._pkBtn?.contains(e.target) && !e.target.closest?.('.pk-bd')) { pkSwallow = Date.now() + 600; pkClose(); } }, true);
document.addEventListener('keydown', e => {
  if (PK && e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); pkClose(true); }
  else if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('pk-own')) { e.preventDefault(); pkOpen(e.target._pk, true); }
}, true);
addEventListener('scroll', e => { if (PK && !PK.el.contains(e.target) && !PK.el.classList.contains('sheet')) pkPlace(); }, true);
addEventListener('resize', () => { if (PK) { pkDraw(); pkPlace(); } });
new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && !n.classList?.contains('pk')) pkEnhance(n); })
  .observe(document.documentElement, { childList: true, subtree: true });
