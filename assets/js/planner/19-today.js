/* ================= TODAY — the redesigned home =================
   One shape for each kind of thing: habits are circles that fill, tasks are boxes you tick, appointments are blocks of time.
   Widgets here: Up next (with an add bar and the day as a strip of hours), Your day (one score, the last 14 days, the perfect day), Habits,
   Tasks and Appointments. Closing something should feel good: a ring that fills while you hold, a burst of sparks,
   a rising chord and, on Android, a buzz. Sound and vibration can be switched off in Settings. */

/* ---------- feel: sound, vibration, bursts ---------- */
const FEEL = { ac: null };
function feelWake() {
  if (S.profile.sound === false) return;
  try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; FEEL.ac ||= new AC(); if (FEEL.ac.state === 'suspended') FEEL.ac.resume(); } catch { }
}
function tone(notes) {
  if (S.profile.sound === false) return; feelWake(); const a = FEEL.ac; if (!a) return;
  try {
    const t0 = a.currentTime + .01;
    for (const [f, d = 0, v = .08, len = .32] of notes) {
      const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t0 + d); g.gain.exponentialRampToValueAtTime(v, t0 + d + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + d + len);
      o.connect(g); g.connect(a.destination); o.start(t0 + d); o.stop(t0 + d + len + .02);
    }
  } catch { }
}
const buzz = p => { if (S.profile.haptic === false) return; try { navigator.vibrate?.(p); } catch { } };
const SFX = {
  hold: () => { tone([[196, 0, .035, .5], [247, .32, .03, .4]]); buzz(6); },
  step: v => { tone([[330 * 2 ** (Math.min(v, 24) / 12), 0, .07, .22]]); buzz(8); },        // a semitone higher with every page
  done: () => { tone([[523, 0], [659, .07], [784, .14], [1047, .21, .1, .45]]); buzz([14, 50, 30]); },
  task: () => { tone([[880, 0, .05, .18], [1320, .05, .045, .25]]); buzz(10); },
  perfect: () => { tone([[523, 0], [659, .08], [784, .16], [1047, .24], [1319, .34, .1, .6], [1568, .46, .08, .8]]); buzz([20, 60, 20, 60, 40]); },
};
/* a ring of sparks around an element, drawn over the page so a repaint underneath doesn't cut it short */
function burst(el, c, big) {
  if (!el?.getBoundingClientRect || reduced()) return;
  const r = el.getBoundingClientRect(); if (!r.width) return;
  const x = r.left + r.width / 2, y = r.top + r.height / 2, R0 = Math.min(r.width, r.height) / 2;
  const box = document.createElement('div'); box.className = 'burst'; box.setAttribute('aria-hidden', 'true'); box.style.cssText = `left:${x}px;top:${y}px;--c:${c}`; document.body.appendChild(box);
  const w = document.createElement('i'); w.className = 'bw'; w.style.cssText = `width:${R0 * 2}px;height:${R0 * 2}px;margin:${-R0}px 0 0 ${-R0}px`; box.appendChild(w);
  w.animate([{ transform: 'scale(.85)', opacity: .9 }, { transform: 'scale(1.8)', opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'forwards' });
  const n = big ? 22 : 14;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'), a = i / n * Math.PI * 2 + (i % 2) * .2, d = R0 + (big ? 74 : 48) + Math.random() * 26, s = i % 3 ? 6 : 9;
    p.style.cssText = `width:${s}px;height:${s}px;margin:${-s / 2}px 0 0 ${-s / 2}px;background:${i % 4 ? 'var(--c)' : '#fff'}`; box.appendChild(p);
    p.animate([{ transform: `translate(${Math.cos(a) * R0 * .9}px,${Math.sin(a) * R0 * .9}px) scale(1)`, opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.2)`, opacity: 0 }], { duration: 750 + Math.random() * 250, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
  }
  setTimeout(() => box.remove(), 1150);
}
const popIn = el => { if (el && !reduced()) el.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.1)' }, { transform: 'none' }], { duration: 520, easing: CB }); };

/* ---------- habits: circles that fill ---------- */
const ORB_C = 2 * Math.PI * 51;        // ring length in the 120×120 circle
const habBy = el => S.habits.find(h => h.id === el?.dataset?.h);
const unitOf = h => (h.u || '').trim();
/* yes/no habits: one ring that fills while you hold. Counted ones: one segment per unit (up to 40), or a smooth ring past that */
function orbRing(h, k) {
  const t = habT(h), v = habV(k, h), done = habDone(k, h);
  if (t > 1 && t <= 40) {
    const seg = ORB_C / t, gap = t > 24 ? 2 : 3.5, on = done ? t : Math.min(v, t), d = `${(seg - gap).toFixed(2)} ${gap}`;
    return `<circle class="tr" cx="60" cy="60" r="51" stroke-dasharray="${d}"/><circle class="fl" cx="60" cy="60" r="51" stroke-dasharray="${(Array(on).fill(d).join(' ') + ` 0 ${ORB_C.toFixed(1)}`).trim()}"/>`;
  }
  return `<circle class="tr" cx="60" cy="60" r="51"/><circle class="fl rd" cx="60" cy="60" r="51" stroke-dasharray="${ORB_C.toFixed(1)}" stroke-dashoffset="${(ORB_C * (1 - habFrac(k, h))).toFixed(1)}"/>`;
}
/* the tactical HUD around each habit (v24): a precision scale, four arcs that turn once it's closed (fast while you
   hold it), a fine inner ring and crosshair marks, all in the habit's colour; the same for every habit, so built once */
const HUD_DECOR = (() => {
  const P = (r, a) => `${(60 + r * Math.cos(a)).toFixed(2)} ${(60 + r * Math.sin(a)).toFixed(2)}`, rad = d => d * Math.PI / 180;
  const ticks = Array.from({ length: 60 }, (_, i) => `M${P(i % 5 ? 58.5 : 56.5, i * Math.PI / 30)}L${P(61, i * Math.PI / 30)}`).join('');
  const arc = (a0, a1) => `<path d="M${P(65, rad(a0))}A65 65 0 0 1 ${P(65, rad(a1))}"/>`;
  return `<g class="hud"><path class="hud-t" d="${ticks}"/><g class="hud-a">${arc(8, 58) + arc(100, 128) + arc(190, 250) + arc(292, 318)}</g><circle class="hud-i" cx="60" cy="60" r="43.5"/><path class="hud-x" d="M60 -7V-2M60 122v5M-7 60h5M122 60h5"/></g>`;
})();
function habCell(h, k) {
  const t = habT(h), v = habV(k, h), done = habDone(k, h), qty = t > 1, c = habCol(h), st = habitStreak(h), fix = !done && canFix(h), u = unitOf(h);
  const sub = qty ? (done ? (v > t ? L(`${v} ${u} · ${v - t} extra!`, `${v} ${u} · ¡${v - t} de más!`) : L(`${t} ${u} · closed`, `${t} ${u} · cerrado`)) : v ? L(`${t - v} ${u} to go`, `faltan ${t - v} ${u}`) : `${t} ${u}`).replace(/\s+/g, ' ') : '';
  const streak = habStreakTxt(h, st, done);
  const center = done ? ic('check', 38, 'ok', 2.8) : qty ? `<b class="ct">${v}</b><small>${L('of', 'de')} ${t}</small>` : ic(habIc(h), 32, '', 1.8);
  const label = qty ? L(`${h.n}: ${v} of ${t} ${u}. Tap to add one`, `${h.n}: ${v} de ${t} ${u}. Toca para sumar uno`) : done ? L(`${h.n}, done. Tap to undo`, `${h.n}, hecho. Toca para deshacer`) : L(`${h.n}. Press and hold to complete`, `${h.n}. Mantén pulsado para completarlo`);
  return `<div class="hb${done ? ' on' : ''}${qty ? ' q' : ''}" style="--c:${c}" data-h="${h.id}">
    <button class="orb" ${qty ? 'data-a="habAdd" data-n="1"' : 'data-a="habTap" data-hold="1"'} data-h="${h.id}" aria-label="${esc(label)}" aria-pressed="${done}"><svg viewBox="0 0 120 120" aria-hidden="true">${HUD_DECOR}${orbRing(h, k)}</svg><span class="oc">${center}</span></button>
    <button class="hb-n" data-a="habOpen" data-h="${h.id}" title="${L('History and streaks', 'Historial y rachas')}">${esc(h.n)}</button>
    ${sub ? `<small class="hb-s">${esc(sub)}</small>` : ''}
    ${fix ? `<button class="hb-fix" data-a="habFix" data-h="${h.id}" title="${L(`Use one of this month’s passes (${fixesLeft()} left)`, `Usa un comodín del mes (te quedan ${fixesLeft()})`)}">${ic('repeat', 13, '', 2.2)}${habFixTxt(h)}</button>` : `<span class="hb-st">${ic('flame', 13, '', 2.2)}<span>${streak}</span></span>`}
    ${qty ? `<span class="hb-q"><button class="btn sm ghost" data-a="habAdd" data-h="${h.id}" data-n="-1" aria-label="${L(`One less: ${h.n}`, `Uno menos: ${h.n}`)}">−1</button>${t >= 10 ? `<button class="btn sm ghost" data-a="habAdd" data-h="${h.id}" data-n="5" aria-label="${L(`Five more: ${h.n}`, `Cinco más: ${h.n}`)}">+5</button>` : ''}${!done ? `<button class="btn sm ghost hb-done" data-a="habFill" data-h="${h.id}" title="${L(`Complete all (${t}${u ? ' ' + u : ''})`, `Completar todo (${t}${u ? ' ' + u : ''})`)}" aria-label="${L(`Complete ${h.n} (${t}${u ? ' ' + u : ''})`, `Completar ${h.n} (${t}${u ? ' ' + u : ''})`)}">${ic('check', 13, '', 2.6)}${L('All', 'Todo')}</button>` : ''}</span>` : ''}
  </div>`;
}
/* "5 days in a row", "4 Saturdays in a row", "3 times in a row" */
function habStreakTxt(h, st, done) {
  const one = !habEvery(h) && h.days.length === 1 ? dayNames(h.days[0]) : '';
  if (done) return st > 1 ? (habEvery(h) ? L(`${st} days in a row!`, `¡${st} días seguidos!`) : one ? L(`${st} ${one} in a row!`, `¡${st} ${one} seguidos!`) : L(`${st} times in a row!`, `¡${st} veces seguidas!`)) : L('Streak started!', '¡Racha empezada!');
  if (!st) return L('start today', 'empieza hoy');
  return habEvery(h) ? L(`${st}-day streak`, `racha de ${st} día${st === 1 ? '' : 's'}`) : one ? L(`streak of ${st} ${st === 1 ? dayName(h.days[0]) : one}`, `racha de ${st} ${st === 1 ? dayName(h.days[0]) : one}`) : L(`streak of ${st}`, `racha de ${st} ${st === 1 ? 'vez' : 'veces'}`);
}
/* "Mend yesterday", or the last day it was on: "Mend Wednesday" */
const habFixTxt = h => { const p = habPrev(h, tkey()); return p === ymd(addDays(today(), -1)) ? L('Mend yesterday', 'Reparar ayer') : L(`Mend ${dayName(pd(p).getDay())}`, `Reparar el ${dayName(pd(p).getDay())}`); };
const yearTotal = h => { const y = String(today().getFullYear()); return sum(Object.keys(S.habitLog).filter(k => k.startsWith(y)), k => habV(k, h)); };
/* one line under the circles: how much is left of a counted habit, the perfect day, or how it works */
function habTip(k) {
  if (perfectDay(k)) return `<span class="hb-tip-row">${ic('spark', 15, '', 2)}<span>${L('Perfect day: habits and plan, all done. See you tomorrow.', 'Día perfecto: hábitos y plan, todo hecho. Mañana más.')}</span></span>`;
  if (habsAll(k)) return `<span class="hb-tip-row">${ic('check', 15, '', 2)}<span>${L('Every habit closed. Finish today’s plan for a perfect day.', 'Hábitos cerrados. Termina el plan de hoy para un día perfecto.')}</span></span>`;
  const on = habsOn(k), hasHold = on.some(h => habT(h) === 1 && !habDone(k, h));
  const q = on.find(h => habT(h) > 1 && !habDone(k, h) && habV(k, h) > 0) || on.find(h => habT(h) > 1 && !habDone(k, h));
  const holdHint = `<span class="hb-tip-row">${ic('info', 15, '', 2)}<span>${L('Hold a yes/no circle to close it, or tap a counted one to add.', 'Mantén pulsado un círculo sí/no para cerrarlo, o toca los de cantidad para sumar.')}</span></span>`;
  if (q) {
    const left = habT(q) - habV(k, q), u = unitOf(q), pages = habIc(q) === 'book', tot = yearTotal(q);
    const mins = pages ? L(`, about ${Math.max(1, Math.round(left * 1.5))} min`, `, unos ${Math.max(1, Math.round(left * 1.5))} min`) : '';
    const qRow = `<span class="hb-tip-row">${ic(habIc(q), 15, '', 2)}<span>${L(`${q.n}: ${left} ${u} to go${mins}.`, `${q.n}: faltan ${left} ${u}${mins}.`)}${tot ? L(` ${tot.toLocaleString(LOC)} ${u} so far this year.`, ` Llevas ${tot.toLocaleString(LOC)} ${u} este año.`) : ''}</span></span>`;
    return hasHold ? `${qRow}${holdHint}` : qRow;
  }
  return `<span class="hb-tip-row">${ic('info', 15, '', 2)}<span>${L('Press and hold a circle to close it.', 'Mantén pulsado un círculo para cerrarlo.')}</span></span>`;
}
P.habits = () => {
  const k = tkey(), on = habsOn(k), off = S.habits.filter(h => !habOn(h, k)), n = on.length, d = on.filter(h => habDone(k, h)).length;
  const offLine = off.length ? `<p class="hb-off">${ic('moon', 14, '', 2)}<span>${L('Not today', 'Hoy no tocan')}: ${off.map(h => `<button type="button" data-a="habOpen" data-h="${h.id}">${esc(h.n)}</button> <small>${esc(habDaysTxt(h).toLowerCase())}</small>`).join(' · ')}</span></p>` : '';
  return `<div class="card hab2" data-part="habits">
    <div class="ch"><h3>${ic('flame', 17)}${L('Habits', 'Hábitos')}</h3><span class="r">${n ? `<span class="faint hb-tot">${L(`${d} of ${n} today`, `${d} de ${n} hoy`)}</span>` : ''}<button class="btn sm ghost" data-a="habitsEdit">${ic('edit', 14)}${L('Edit', 'Editar')}</button></span></div>
    ${S.habits.length ? `${n ? `<div class="hbs" style="--sp:-${(Date.now() / 1000 % 60).toFixed(2)}s">${on.map(h => habCell(h, k)).join('')}</div><p class="hb-tip">${habTip(k)}</p>` : `<div class="empty hb-none">${ic('moon', 26)}${L('No habits on today. A day off from them.', 'Hoy no toca ningún hábito. Día de descanso.')}</div>`}${offLine}`
      : `<div class="empty">${ic('flame', 30)}${L('No habits yet. Small daily things you want to keep.', 'Aún no hay hábitos: cosas pequeñas que quieres hacer cada día.')}<br><button class="btn sm pri" style="margin-top:12px" data-a="habitsEdit">${ic('plus', 14, '', 2.4)}${L('Add habits', 'Añadir hábitos')}</button></div>`}
  </div>`;
};
const habParts = () => ['habits', 'rings', 'now', 'pday'];
function habRefresh(id) { refresh(...habParts()); if (id) popIn($(`.hb[data-h="${id}"] .orb`)); }
function celebratePerfect() {
  setTimeout(() => {
    SFX.perfect(); const r = $('[data-part="rings"] .dring') || $('[data-part="habits"]');
    burst(r, '#FFD60A', true); confetti(r); toast(L('Perfect day! Every habit closed', '¡Día perfecto! Todos los hábitos cerrados'), 'spark');
  }, 420);
}
const habsAll = k => { const on = habsOn(k); return on.length > 0 && on.every(h => habDone(k, h)); };
/* after closing a habit: the perfect day, or (habits all closed, plan still open) a nudge */
function habAfter(k, was, wasAll) {
  if (!was && perfectDay(k)) return celebratePerfect();
  if (!wasAll && habsAll(k)) { const left = tasksOn(k).filter(t => !t.done).length + (gymOn(k) && !gymOn(k).done ? 1 : 0); toast(left ? L(`Every habit closed · ${left} left in today’s plan`, `Hábitos cerrados · te ${left === 1 ? 'queda 1 cosa' : `quedan ${left} cosas`} del plan`) : L('Every habit closed', 'Hábitos cerrados'), 'flame'); }
}
function habComplete(h, el) {
  const k = tkey(), was = perfectDay(k), wasAll = habsAll(k);
  (S.habitLog[k] ||= {})[h.id] = habT(h); save();
  SFX.done(); burst(el, habCol(h)); habRefresh(h.id);
  habAfter(k, was, wasAll);
}
function habUndo(h) {
  const k = tkey(); snapshot();
  if (S.habitLog[k]) delete S.habitLog[k][h.id]; save(); habRefresh();
  toast(L(`${h.n}: not done`, `${h.n}: desmarcado`), 'reset', { undo: true });
}
/* press and hold a yes/no habit: the ring fills; let go early and it drains back */
const HOLD = { ms: 650, st: null, justAt: 0 };
function holdStart(b, h, e) {
  holdEnd(true);
  const fl = $('.fl', b); b.classList.add('holding'); SFX.hold();
  const anim = reduced() || !fl ? null : fl.animate([{ strokeDashoffset: ORB_C }, { strokeDashoffset: 0 }], { duration: HOLD.ms, easing: 'linear', fill: 'forwards' });
  const st = HOLD.st = { b, h, anim, x: e.clientX, y: e.clientY, t0: performance.now(), pid: e.pointerId };
  const stop = ev => { if (ev.pointerId !== st.pid) return; if (ev.type === 'pointermove' && Math.hypot(ev.clientX - st.x, ev.clientY - st.y) < 12) return; holdEnd(); };
  st.detach = () => { removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); removeEventListener('pointermove', stop); };
  addEventListener('pointerup', stop); addEventListener('pointercancel', stop); addEventListener('pointermove', stop, { passive: true });
  st.timer = setTimeout(() => { st.detach(); HOLD.st = null; HOLD.justAt = Date.now(); habComplete(h, b); }, HOLD.ms);
}
function holdEnd(silent) {
  const st = HOLD.st; if (!st) return; HOLD.st = null; clearTimeout(st.timer); st.detach();
  st.b.classList.remove('holding');
  if (st.anim) { st.anim.updatePlaybackRate(-2.6); st.anim.onfinish = () => st.anim.cancel(); }
  if (silent || performance.now() - st.t0 > HOLD.ms * .9) return;
  const s = $('.hb-st span', st.b.parentElement); if (!s) return;            // let go too soon: say how it works
  const old = s.textContent; s.textContent = L('Keep holding…', 'Mantén pulsado…'); s.parentElement.classList.add('hint');
  clearTimeout(s._t); s._t = setTimeout(() => { if (s.isConnected) { s.textContent = old; s.parentElement.classList.remove('hint'); } }, 1600);
}
addEventListener('pointerdown', e => {
  const b = e.target.closest?.('.orb[data-hold]'); if (!b || e.button !== 0) return;
  const h = habBy(b); if (!h || habDone(tkey(), h)) return;
  feelWake(); holdStart(b, h, e);
});
addEventListener('contextmenu', e => { if (e.target.closest?.('.orb')) e.preventDefault(); });
A.habTap = (el, e) => {
  if (Date.now() - HOLD.justAt < 700) return;
  const h = habBy(el); if (!h) return;
  if (habDone(tkey(), h)) return habUndo(h);
  if (e && e.detail === 0) habComplete(h, el);                                  // keyboard: Enter or Space closes it right away
};
/* counted habits: every tap adds one (past the goal too: extra pages count) */
A.habAdd = el => {
  const h = habBy(el); if (!h) return; feelWake();
  const k = tkey(), t = habT(h), n = +el.dataset.n || 1, v0 = habV(k, h), v = clamp(v0 + n, 0, 999); if (v === v0) return;
  const was = habDone(k, h), wasP = perfectDay(k), wasAll = habsAll(k), orb = $(`.hb[data-h="${h.id}"] .orb`);
  const log = (S.habitLog[k] ||= {}); if (v) log[h.id] = v; else delete log[h.id]; save();
  if (!was && habDone(k, h)) { SFX.done(); burst(orb, habCol(h)); } else if (n > 0) SFX.step(Math.min(v, t + 4));
  refresh(...habParts()); const no = $(`.hb[data-h="${h.id}"] .orb`); if (no) popIn(!was && habDone(k, h) ? no : $('.ct', no) || no);
  habAfter(k, wasP, wasAll);
};
/* complete a counted habit in one tap (with Undo) */
A.habFill = el => {
  const h = habBy(el); if (!h) return; feelWake();
  const k = tkey(), t = habT(h), v0 = habV(k, h); if (v0 >= t) return;
  const wasP = perfectDay(k), wasAll = habsAll(k), orb = $(`.hb[data-h="${h.id}"] .orb`), u = unitOf(h);
  snapshot(); (S.habitLog[k] ||= {})[h.id] = t; save();
  SFX.done(); burst(orb, habCol(h)); habRefresh(h.id);
  habAfter(k, wasP, wasAll);
  if (!perfectDay(k) || wasP) toast(L(`${h.n}: ${t}${u ? ' ' + u : ''} done`, `${h.n}: ${t}${u ? ' ' + u : ''} · hecho`), 'check', { undo: true });
};
A.habFix = el => {
  const h = habBy(el); if (!h || !canFix(h)) return;
  snapshot(); const y = habPrev(h, tkey()), yest = y === ymd(addDays(today(), -1)), wd = dayName(pd(y).getDay()); (S.habitFix[y] ||= {})[h.id] = 1; save();
  SFX.step(7); habRefresh(h.id); const left = fixesLeft();
  if (!yest) return toast(L(`${cap(wd)} mended: a streak of ${habitStreak(h)} · ${left} pass${left === 1 ? '' : 'es'} left this month`, `El ${wd} reparado: racha de ${habitStreak(h)} · te ${left === 1 ? 'queda 1 comodín' : `quedan ${left} comodines`} este mes`), 'repeat', { undo: true });
  toast(L(`Yesterday mended: a ${habitStreak(h)}-day streak · ${left} pass${left === 1 ? '' : 'es'} left this month`, `Ayer reparado: racha de ${habitStreak(h)} día${habitStreak(h) === 1 ? '' : 's'} · te ${left === 1 ? 'queda 1 comodín' : `quedan ${left} comodines`} este mes`), 'repeat', { undo: true });
};

/* ---------- one habit: streaks and a month you can fill in ---------- */
function habDetailBody(h, ym) {
  const [y, m] = ym.split('-').map(Number), cells = monthCells(y, m - 1), T = tkey(), t = habT(h), u = unitOf(h);
  const tot = yearTotal(h), daysDone = Object.keys(S.habitLog).filter(k => k.startsWith(String(today().getFullYear())) && habDone(k, h)).length;
  const stat = (b, s) => `<div><b>${b}</b><span>${s}</span></div>`;
  return `${habDaysRow(h, 'habDaysTog')}<div class="hdx-st">${stat(habitStreak(h), habEvery(h) ? L('day streak', 'días de racha') : h.days.length === 1 ? L(`${dayNames(h.days[0])} in a row`, `${dayNames(h.days[0])} seguidos`) : L('times in a row', 'veces seguidas'))}${stat(habitBest(h), L('best streak', 'mejor racha'))}${stat(t > 1 ? tot.toLocaleString(LOC) : daysDone, t > 1 ? L(`${u} this year`, `${u} este año`) : L('days this year', 'días este año'))}</div>
    <div class="hdx-nav"><button type="button" class="btn sm ic ghost" data-a="habMon" data-h="${h.id}" data-d="-1" aria-label="${L('Previous month', 'Mes anterior')}">${ic('cl', 16)}</button><b>${cap(fd(new Date(y, m - 1, 1), { month: 'long', year: 'numeric' }))}</b><button type="button" class="btn sm ic ghost" data-a="habMon" data-h="${h.id}" data-d="1" aria-label="${L('Next month', 'Mes siguiente')}"${ym >= ymk(today()) ? ' disabled' : ''}>${ic('cr', 16)}</button></div>
    <div class="hcal"><div class="hd">${wdNames().map(w => `<span>${w.slice(0, 2)}</span>`).join('')}</div><div class="gd">${cells.map(d => {
      const k = ymd(d), out = d.getMonth() !== m - 1, fut = k > T, f = habFrac(k, h), fx = habFixed(k, h), dn = habDone(k, h);
      return `<button type="button" class="hd-d${out ? ' out' : ''}${dn ? ' on' : ''}${fx ? ' fx' : ''}${habOn(h, k) ? '' : ' off'}${k === T ? ' t' : ''}" style="--f:${f.toFixed(2)}" data-a="habDay" data-h="${h.id}" data-k="${k}"${fut || out ? ' disabled' : ''} aria-pressed="${dn}" aria-label="${fd(d, { weekday: 'long', day: 'numeric', month: 'long' })}${t > 1 ? ` · ${habV(k, h)} / ${t}` : ''}${fx ? ' · ' + L('mended', 'reparado') : ''}">${d.getDate()}</button>`;
    }).join('')}</div></div>
    <p class="hdx-f">${ic('repeat', 14, '', 2)}<span>${L(`Missed a day? Two passes a month mend it so a slip doesn’t break the streak. ${fixesLeft()} left this month.`, `¿Se te pasó un día? Tienes dos comodines al mes para repararlo sin perder la racha. Te ${fixesLeft() === 1 ? 'queda 1' : `quedan ${fixesLeft()}`} este mes.`)}</span></p>`;
}
function habDetail(id) {
  const h = S.habits.find(x => x.id === id); if (!h) return; U.habYm = ymk(today());
  const m = modal(h.n, `<div class="hdx" style="--c:${habCol(h)}">${habDetailBody(h, U.habYm)}</div>`, { submit: L('Done', 'Listo'), onSubmit: () => { }, extra: `<button type="button" class="btn ghost" data-a="habitsEdit">${ic('edit', 15)}${L('Edit habits', 'Editar hábitos')}</button>` });
  m.classList.add('hdm');
}
A.habOpen = el => habDetail(el.dataset.h);
/* seven toggles, in the week's order, for the days a habit is on */
function habDaysRow(h, act) {
  const on = habEvery(h) ? [0, 1, 2, 3, 4, 5, 6] : h.days, Lt = WD_LETTER();
  return `<div class="hdays"><span class="hdays-t">${esc(habDaysTxt(h))}</span><span class="hdays-b">${weekOrder().map(w => `<button type="button" class="${on.includes(w) ? 'on' : ''}" data-a="${act}" data-h="${h.id}" data-w="${w}" aria-pressed="${on.includes(w)}" aria-label="${esc(cap(dayName(w)))}" title="${esc(cap(dayName(w)))}">${Lt[w]}</button>`).join('')}</span></div>`;
}
const daysToggle = (cur, w) => { const s = new Set(cur && cur.length ? cur : [0, 1, 2, 3, 4, 5, 6]); s.has(w) ? s.delete(w) : s.add(w); return s.size && s.size < 7 ? [...s].sort() : undefined; };
/* in a habit's window: change its days and see it straight away */
A.habDaysTog = el => {
  const h = habBy(el); if (!h) return;
  const d = daysToggle(h.days, +el.dataset.w); if (d) h.days = d; else delete h.days; save();
  const b = $('#modal .hdx'); if (b) b.innerHTML = habDetailBody(h, U.habYm); refresh(...habParts());
};
A.habMon = el => { const h = habBy(el); if (!h) return; U.habYm = ymk(addMonths(pd(U.habYm + '-01'), +el.dataset.d)); const b = $('#modal .hdx'); if (b) { b.innerHTML = habDetailBody(h, U.habYm); slideIn($('.hcal .gd', b), +el.dataset.d); } };
/* tap a past day to fill it in or clear it (counted habits go to the full amount) */
A.habDay = el => {
  const h = habBy(el), k = el.dataset.k; if (!h || !k || k > tkey()) return;
  const log = (S.habitLog[k] ||= {});
  if (habDone(k, h)) { delete log[h.id]; if (S.habitFix[k]) delete S.habitFix[k][h.id]; } else log[h.id] = habT(h);
  save(); if (habDone(k, h)) SFX.step(5); refresh(...habParts());
  const b = $('#modal .hdx'); if (b) { b.innerHTML = habDetailBody(h, U.habYm); popIn($(`.hd-d[data-k="${k}"]`, b)); }
};

/* ---------- editing the list ---------- */
const HAB_COL_N = () => [L('Green', 'Verde'), L('Orange', 'Naranja'), L('Sky', 'Celeste'), L('Purple', 'Morado'), L('Yellow', 'Amarillo'), L('Pink', 'Rosa'), L('Blue', 'Azul'), L('Mint', 'Menta')];
const HAB_IC_N = () => ({ leaf: L('Leaf', 'Hoja'), gym: L('Weights', 'Pesas'), book: L('Book', 'Libro'), nophone: L('No phone', 'Sin móvil'), sun: L('Sun', 'Sol'), drop: L('Water', 'Agua'), run: L('Run', 'Correr'), stretch: L('Stretch', 'Estirar'), moon: L('Moon', 'Luna'), pen: L('Write', 'Escribir'), heart: L('Heart', 'Corazón'), spark: L('Spark', 'Chispa') });
function habEdRow(h) {
  return `<div class="hed-r" data-id="${h.id}" data-c="${h.c || ''}" data-ic="${h.ic || ''}" data-days="${habEvery(h) ? '' : h.days.join(',')}" style="--c:${habCol(h)}">
    <button type="button" class="hed-c" data-a="habEdCol" aria-label="${L('Colour', 'Color')}"><i></i></button>
    <button type="button" class="hed-i" data-a="habEdIc" aria-label="${L('Icon', 'Icono')}">${ic(habIc(h), 18)}</button>
    <input class="in hed-n" data-inp="habEdN" value="${esc(h.n)}" maxlength="40" placeholder="${L('Habit', 'Hábito')}" aria-label="${L('Habit', 'Hábito')}">
    <input class="in hed-t" type="number" min="1" max="999" inputmode="numeric" value="${habT(h)}" aria-label="${L('How much a day (1 = yes/no)', 'Cantidad al día (1 = sí/no)')}" title="${L('How much a day (1 = yes/no)', 'Cantidad al día (1 = sí/no)')}">
    <input class="in hed-u" value="${esc(h.u || '')}" maxlength="16" placeholder="${L('unit', 'unidad')}" aria-label="${L('Unit', 'Unidad')}">
    ${habDaysRow({ id: h.id, days: h.days }, 'habEdDay').replace('class="hdays"', 'class="hdays hed-d"')}
    <span class="hed-mv"><button type="button" class="btn sm ic ghost" data-a="habEdMv" data-d="-1" aria-label="${L('Move up', 'Subir')}">${ic('cu', 15)}</button><button type="button" class="btn sm ic ghost" data-a="habEdMv" data-d="1" aria-label="${L('Move down', 'Bajar')}">${ic('cd', 15)}</button><button type="button" class="btn sm ic ghost danger" data-a="habEdDel" aria-label="${L('Remove', 'Quitar')}">${ic('trash', 15)}</button></span>
  </div>`;
}
A.habitsEdit = () => {
  modal(L('Habits', 'Hábitos'), `<p class="hed-tip">${L('How much a day: 1 is a simple yes/no you close by holding the circle. More (20 pages, 8 glasses) fills the circle step by step with every tap.', 'Cantidad al día: 1 es un sí/no que cierras manteniendo pulsado el círculo. Más (20 páginas, 8 vasos) llena el círculo paso a paso con cada toque.')}</p>
    <div class="hed">${S.habits.map(habEdRow).join('')}</div>
    <button type="button" class="btn sm" data-a="habEdAdd" style="margin-top:8px">${ic('plus', 14, '', 2.4)}${L('Add a habit', 'Añadir hábito')}</button>`, {
    wide: true, onSubmit: (v, f) => {
      const rows = $$('.hed-r', f).map(r => ({ id: r.dataset.id, n: $('.hed-n', r).value.trim(), t: clamp(parseInt($('.hed-t', r).value) || 1, 1, 999), u: $('.hed-u', r).value.trim(), c: r.dataset.c, ic: r.dataset.ic, days: r.dataset.days ? r.dataset.days.split(',').map(Number) : null })).filter(r => r.n).slice(0, 20);
      snapshot();
      S.habits = rows.map(r => ({ id: r.id, n: r.n, ...(r.t > 1 ? { t: r.t, ...(r.u ? { u: r.u } : {}) } : {}), ...(r.c ? { c: r.c } : {}), ...(r.ic ? { ic: r.ic } : {}), ...(r.days && r.days.length && r.days.length < 7 ? { days: r.days } : {}) }));
      save(); render(false); toast(L('Habits saved', 'Hábitos guardados'), 'flame', { undo: true });
    }
  });
};
A.habEdAdd = () => { const box = $('#modal .hed'); if (!box) return; const t = document.createElement('template'); t.innerHTML = habEdRow({ id: uid(), n: '' }).trim(); const r = t.content.firstElementChild; box.appendChild(r); $('.hed-n', r).focus(); };
/* the icon and colour follow the name until you pick your own ("Leer" → a book, "Agua" → a drop) */
IN.habEdN = el => { const r = el.closest('.hed-r'); if (!r || r.dataset.ic) return; const i = habIc({ n: el.value }); $('.hed-i', r).innerHTML = ic(i, 18); if (!r.dataset.c) r.style.setProperty('--c', HAB_IC_COL[i] || HAB_COLS[0]); };
A.habEdDay = el => { const r = el.closest('.hed-r'); if (!r) return; const d = daysToggle(r.dataset.days ? r.dataset.days.split(',').map(Number) : null, +el.dataset.w); r.dataset.days = d ? d.join(',') : ''; const n = $('.hed-d', r); if (n) n.outerHTML = habDaysRow({ id: r.dataset.id, days: d }, 'habEdDay').replace('class="hdays"', 'class="hdays hed-d"'); };
A.habEdDel = el => {
  const r = el.closest('.hed-r'); if (!r) return;
  const name = $('.hed-n', r)?.value?.trim();
  if (!name) { r.remove(); return; }
  const bar = document.createElement('div'); bar.className = 'row-undo'; bar._row = r;
  bar.innerHTML = `${ic('trash', 14)}<span>${L(`“${esc(name)}” removed`, `«${esc(name)}» quitado`)}</span><button type="button" class="btn sm ghost" data-a="habEdUndo">${ic('reset', 13)}${L('Undo', 'Deshacer')}</button>`;
  r.replaceWith(bar); $('button', bar)?.focus();
};
A.habEdUndo = el => {
  const bar = el.closest('.row-undo'), r = bar?._row; if (!r) return;
  bar.replaceWith(r); $('.hed-n', r)?.focus();
};
A.habEdMv = el => { const r = el.closest('.hed-r'), d = +el.dataset.d, o = d < 0 ? r.previousElementSibling : r.nextElementSibling; if (!o) return; d < 0 ? o.before(r) : o.after(r); $(`[data-a="habEdMv"][data-d="${d}"]`, r)?.focus(); };
A.habEdCol = el => { const r = el.closest('.hed-r'), N = HAB_COL_N(); menu(el, HAB_COLS.map((c, i) => ({ c, t: N[i], on: r.style.getPropertyValue('--c').trim().toUpperCase() === c, fn: () => { r.dataset.c = c; r.style.setProperty('--c', c); } }))); };
A.habEdIc = el => {
  const r = el.closest('.hed-r'), N = HAB_IC_N(), cur = r.dataset.ic || habIc({ n: $('.hed-n', r).value });
  menu(el, HAB_ICS.map(n => ({ ic: n, t: N[n], on: n === cur, fn: () => { r.dataset.ic = n; el.innerHTML = ic(n, 18); } })));
};

/* ---------- your day: one score, the last two weeks, the perfect day ---------- */
function todayScore(k = tkey()) {
  const ts = tasksOn(k), g = gymOn(k), nT = ts.length + (g ? 1 : 0), tf = sum(ts, t => Math.min(1, t.count / t.target)) + (g?.done ? 1 : 0), hf = habDay(k);
  const parts = [hf, nT ? tf / nT : null].filter(x => x != null);
  const on = habsOn(k);
  return { pct: parts.length ? Math.round(sum(parts, x => x) / parts.length * 100) : 0, hD: on.filter(h => habDone(k, h)).length, hN: on.length, tD: ts.filter(t => t.done).length + (g?.done ? 1 : 0), tN: nT };
}
function perfectRun() { let n = 0, d = today(); if (!perfectDay(ymd(d))) d = addDays(d, -1); while (perfectDay(ymd(d)) && n < 3650) { n++; d = addDays(d, -1); } return n; }
/* Your day as a chip (v24): the 28 pins light up clockwise as the day fills, every twelfth of it one more trace starts
   carrying current into the core, and a perfect day turns the chip gold with its core pulsing. What lit up since the last
   time it was drawn pops in (the pins one after another), so closing a habit shows where it went. */
const CPU = { k: '', pct: 0, perfect: false };
const CPU_TR = [['M35 6L42 13V21', 35, 6], ['M60 4V21', 60, 4], ['M85 6L78 13V21', 85, 6]];   // the three traces on a side, pad → pin (the current runs in)
function cpuChip(pct, perfect, k) {
  const first = CPU.k !== k, from = first ? 0 : Math.min(CPU.pct, pct), lock = !first && perfect && !CPU.perfect && !reduced();
  Object.assign(CPU, { k, pct, perfect });
  const nP = Math.round(pct / 100 * 28), nP0 = Math.round(from / 100 * 28), nT = Math.floor(pct / 100 * 12 + 1e-9), nT0 = Math.floor(from / 100 * 12 + 1e-9);
  let sides = '';
  for (let s = 0; s < 4; s++) {                     // drawn for the top side, turned 90° for each of the others: clockwise all round
    let g = '';
    CPU_TR.forEach(([d, x, y], j) => { const i = s * 3 + j, on = i < nT, nw = on && i >= nT0;
      g += `<path class="tb" d="${d}"/>${on ? `<path class="tl${nw ? ' nw' : ''}" d="${d}" pathLength="40"${nw ? ` style="animation-delay:${(i - nT0) * 90}ms"` : ''}/><path class="tf" d="${d}"/>` : ''}<circle class="pad${on ? ' on' : ''}" cx="${x}" cy="${y}" r="2.3"/>`; });
    for (let j = 0; j < 7; j++) { const i = s * 7 + j, on = i < nP, nw = on && i >= nP0;
      g += `<rect class="pin${on ? ' on' : ''}${nw ? ' nw' : ''}" x="${31.4 + j * 9}" y="21" width="3.2" height="6" rx="1"${nw ? ` style="animation-delay:${(i - nP0) * 32}ms"` : ''}/>`; }
    sides += s ? `<g transform="rotate(${s * 90} 60 60)">${g}</g>` : g;
  }
  return `<div class="dring cpu" style="--f:${(pct / 100).toFixed(2)}"><svg viewBox="0 0 120 120" role="img" aria-label="${L(`Today ${pct} % done`, `Hoy al ${pct} %`)}"${lock ? ' class="lock"' : ''}>${sides}
    <rect class="bg" x="27" y="27" width="66" height="66" rx="10"/><rect class="bd" x="27" y="27" width="66" height="66" rx="10"/><rect class="cr" x="33.5" y="33.5" width="53" height="53" rx="6"/>
    <path class="ck" d="M33.5 41V33.5H41M86.5 41V33.5H79M33.5 79V86.5H41M86.5 79V86.5H79"/></svg><b>${pct}<small>%</small></b></div>`;
}
P.rings = () => {
  const k = tkey(), s = todayScore(k), perfect = perfectDay(k);
  const days = Array.from({ length: 14 }, (_, i) => ymd(addDays(today(), i - 13))), nP = days.filter(perfectDay).length, run = perfectRun();
  const chain = days.map(d => { const f = (d === k ? s : todayScore(d)).pct / 100; return `<i class="${perfectDay(d) ? 'p' : ''}${d === k ? ' t' : ''}" style="--f:${f.toFixed(2)}" title="${cap(fd(d, { weekday: 'short', day: 'numeric', month: 'short' }))} · ${Math.round(f * 100)} %"></i>`; }).join('');
  const title = perfect ? L('Perfect day!', '¡Día perfecto!') : s.hN && s.hD === s.hN && s.tD < s.tN ? L('Habits done, the plan to go', 'Hábitos hechos, falta el plan') : s.tN && s.tD === s.tN && s.hD < s.hN ? L('Plan done, a few habits to go', 'Plan hecho, faltan hábitos') : s.pct >= 75 ? L('Almost there', 'Ya casi lo tienes') : s.pct >= 50 ? L('More than half done', 'Más de la mitad hecha') : s.pct > 0 ? L('Good start, keep going', 'Buen comienzo, sigue así') : L('A fresh day to fill', 'Un día por estrenar');
  const sub = [s.hN ? L(`${s.hD} of ${s.hN} habits`, `${s.hD} de ${s.hN} hábitos`) : '', s.tN ? L(`${s.tD} of ${s.tN} in the plan`, `${s.tD} de ${s.tN} del plan`) : ''].filter(Boolean).join(' · ');
  return `<div class="card col-flex tday${perfect ? ' gold' : ''}" data-part="rings">
    <div class="ch"><h3>${ic('spark', 17)}${L('Your day', 'Tu día')}</h3>${run > 1 ? `<span class="chip ${perfect ? 'gold' : 'acc'}">${ic('flame', 12, '', 2.2)}${L(`${run} perfect days in a row`, `${run} días perfectos seguidos`)}</span>` : ''}</div>
    <div class="td-top">${cpuChip(s.pct, perfect, k)}
      <div class="td-t"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</div></div>
    <div class="chain" role="img" aria-label="${L(`Last 14 days: ${nP} perfect`, `Últimos 14 días: ${nP} perfectos`)}">${chain}</div>
    <div class="td-f"><span>${L('Last 14 days', 'Últimos 14 días')}</span><span><b>${nP}</b> ${L(`perfect day${nP === 1 ? '' : 's'}`, `día${nP === 1 ? '' : 's'} perfecto${nP === 1 ? '' : 's'}`)}</span></div>
  </div>`;
};

/* ---------- up next, and the day as a strip of hours ---------- */
function stripHTML(k) {
  const nm0 = nowMin(), g = gymOn(k);
  const blocks = [...evOn(k).map(e => ({ a: 'openEvEl', id: e.id, t: e.t, s: toMin(e.s), e: Math.max(toMin(e.e), toMin(e.s) + 15), c: e.c || EVCOLS[0] })),
    ...(g?.s ? [{ a: 'gymMenu', t: wt(g.type), full: g.text, gym: 1, s: toMin(g.s), e: toMin(g.s) + g.dur, c: g.c, dn: g.done }] : []),
    ...tkPlansOn(k).map(p => ({ a: 'openTk2', id: p.id, t: p.tk.title || p.code, full: `${p.code} · ${p.tk.title}`, tk: 1, s: toMin(p.s), e: Math.max(toMin(p.e), toMin(p.s) + 15), c: p.c, dn: p.done }))].sort((x, y) => x.s - y.s);
  const pins = tasksOn(k).filter(t => t.s).map(t => ({ id: t.id, t: t.text, s: toMin(t.s), dn: t.done }));
  const all = [...blocks.map(b => [b.s, b.e]), ...pins.map(p => [p.s, p.s + 30])];
  const lo = Math.max(0, Math.min(420, ...all.map(x => Math.floor(x[0] / 60) * 60))), hi = Math.min(1440, Math.max(1380, ...all.map(x => Math.ceil(x[1] / 60) * 60))), W = hi - lo;
  const X = m => `${((clamp(m, lo, hi) - lo) / W * 100).toFixed(2)}%`;
  const lanes = []; for (const b of blocks) { let l = lanes.findIndex(end => end <= b.s); if (l < 0) { l = lanes.length; lanes.push(0); } lanes[l] = b.e; b.l = l; }
  const nl = Math.max(1, lanes.length), lh = 100 / nl;
  const ticks = []; for (let m = Math.ceil(lo / 120) * 120; m <= hi - 60; m += 120) if (Math.abs(m - nm0) > 50) ticks.push(m);
  return `<div class="dstrip" data-a="dayOpen" data-k="${k}" title="${L('See it hour by hour', 'Verlo por horas')}"><button class="hitb" data-a="dayOpen" data-k="${k}">${L('Today’s schedule strip — open hour by hour', 'Franja del día: abrir horario por horas')}</button>
    <div class="ds-t">${blocks.map(b => `<button class="dsb${b.dn ? ' dn' : ''}" style="left:${X(b.s)};width:max(6px,calc(${X(b.e)} - ${X(b.s)}));top:calc(${b.l * lh}% + 7px);height:calc(${lh}% - ${nl > 1 ? 9 : 14}px);--c:${b.c}" data-a="${b.a}" ${b.id ? `data-id="${b.id}"` : ''} data-k="${k}" aria-label="${esc(b.full || b.t)}, ${toHM(b.s)}–${toHM(b.e)}" title="${esc(b.full || b.t)} · ${toHM(b.s)}–${toHM(b.e)}">${b.gym ? ic('gym', 12) : b.tk ? ic('ticket', 12) : ''}<span>${esc(b.t)}</span></button>`).join('')}
      ${pins.map(p => `<button class="dsp${p.dn ? ' dn' : ''}" style="left:${X(p.s)}" data-a="openTaskEl" data-id="${p.id}" data-k="${k}" aria-label="${esc(p.t)}, ${toHM(p.s)}" title="${toHM(p.s)} · ${esc(p.t)}"></button>`).join('')}
      ${k === tkey() && nm0 > lo ? `<i class="ds-past" style="width:${X(nm0)}"></i>${nm0 < hi ? `<i class="ds-now" style="left:${X(nm0)}"></i>` : ''}` : ''}</div>
    <div class="ds-h">${ticks.map(m => `<span style="left:${X(m)}">${toHM(m)}</span>`).join('')}${k === tkey() && nm0 > lo && nm0 < hi ? `<span class="now" style="left:${X(nm0)}">${toHM(nm0)}</span>` : ''}</div>
  </div>`;
}
const eveBar = () => { const n = pendToday().length; return nowMin() >= 20 * 60 && n ? `<div class="eve">${ic('moon', 15, '', 2)}<span>${L(`${n} still to do today`, `Te ${n === 1 ? 'queda 1 cosa' : `quedan ${n} cosas`} de hoy`)}</span><button class="btn sm ghost" data-a="pendTomorrow">${L('Move to tomorrow', 'Pasar a mañana')}</button></div>` : ''; };
/* the add bar in Up next: "two episodes", "SAP practice at 5"… straight into today */
IN.hqQ = el => { const p = $('#hqQP'); if (!p) return; const v = el.value.trim(); p.textContent = v ? quickDesc(parseQuick(v)) : ''; p.classList.toggle('on', !!v); };
F.hqQuick = (f, v) => { const q = v.q?.trim(); if (!q) return fieldErr(f.q, L('Write a task or appointment first', 'Escribe primero una tarea o una cita')); const p = parseQuick(q); if (!p.t) return fieldErr(f.q, L('Add a title as well as the date or time', 'Añade un título además de la fecha u hora')); const r = saveItem(p); if (!r) return; f.q.value = ''; agendaRefresh(); savedToast(r); setTimeout(() => $('[data-f="hqQuick"] [name=q]')?.focus(), 0); };
/* Up next (v19): the same card on a work day and a day off — what's now or next, the two counters, a bar to add to
   the plan and the day as a strip of hours. The day off used to swap it for a big list of the day's tasks; the
   Tasks widget and Your agenda already have that list. */
P.now = () => {
  const k = tkey();
  const { cur: cu, nx } = nextUp(agendaDays(2)), ts = tasksOn(k), g = gymOn(k);
  const tLeft = ts.filter(t => !t.done).length + (g && !g.done ? 1 : 0), hLeft = habsOn(k).filter(h => !habDone(k, h)).length;
  const it = cu || nx, col = it ? (it.ev ? it.it.c || EVCOLS[0] : 'var(--acc)') : 'var(--acc)';
  const eye = cu ? L(`Now · until ${cu.it.e}`, `Ahora · hasta las ${cu.it.e}`) : nx ? `${L('Next up', 'Lo siguiente')} · ${untilTxt(nx.a - Date.now())}` : L('The rest of today', 'El resto de hoy');
  const title = it ? (it.ev ? it.it.t : it.it.text) : L('Nothing else with a time today', 'Nada más con hora hoy');
  const sub = (it?.tk ? it.it.code + ' · ' : '') + (cu ? `${cu.it.s} – ${cu.it.e}` : nx ? `${nx.k !== k ? cap(relDay(nx.k)) + ', ' : ''}${nx.it.s}${nx.ev ? ' – ' + nx.it.e : ''}` : tLeft ? L(`${tLeft} task${tLeft === 1 ? '' : 's'} to do whenever you can`, `${tLeft} tarea${tLeft === 1 ? '' : 's'} para cuando puedas`) : L('Enjoy the free time', 'Disfruta del tiempo libre'));
  const open = it ? it.tk ? `data-a="openTk2" data-id="${it.it.id}"` : (it.ev ? (it.it.id ? `data-a="openEvEl" data-id="${it.it.id}" data-k="${it.k}"` : `data-a="gymMenu" data-k="${it.k}"`) : `data-a="openTaskEl" data-id="${it.it.id}" data-k="${it.k}"`) : '';
  return `<div class="card nowc${cu ? ' nlive' : ''}" data-part="now" style="--c:${col}">
    <div class="nw-top"><div class="nw-l"><div class="nw-h"${open ? ` ${open} role="button" tabindex="0"` : ''}><span class="nw-e">${eye}</span><b class="nw-t">${esc(title)}</b><span class="nw-s">${esc(sub)}</span></div>
      <form class="pq hq" data-f="hqQuick"><input name="q" data-inp="hqQ" placeholder="${L('Add to the plan: “call the bank at 5”, “watch two episodes”…', 'Añadir al plan: «llamar al banco a las 5», «ver dos caps de GOT»…')}" autocomplete="off" aria-label="${L('Add to today’s plan', 'Añadir al plan de hoy')}"><button class="btn sm ic pri" aria-label="${L('Add', 'Añadir')}">${ic('plus', 15, '', 2.4)}</button><div class="pqp" id="hqQP"></div></form></div>
      <div class="nw-n"><button class="nw-k t" data-a="nwGo" data-to="tasks"><b>${tLeft}</b><span>${L(`task${tLeft === 1 ? '' : 's'} to do`, `tarea${tLeft === 1 ? '' : 's'} por hacer`)}</span></button><button class="nw-k h" data-a="nwGo" data-to="habits"><b>${hLeft}</b><span>${L(`habit${hLeft === 1 ? '' : 's'} to close`, `hábito${hLeft === 1 ? '' : 's'} por cerrar`)}</span></button></div></div>
    ${stripHTML(k)}
  </div>`;
};
/* the two counters jump to their widget (or to the place they live when the widget isn't on Today) */
A.nwGo = el => { const id = el.dataset.to, c = $(`[data-w="${id}"]`); if (c) { c.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' }); popIn(c); } else if (id === 'habits') A.habitsEdit(); else go('planner'); };

/* ---------- tasks: boxes you tick ---------- */
function tkRow(k, x) {
  const late = !x.done && x.s && k === tkey() && toMin(x.s) < nowMin(), multi = x.target > 1;
  const box = multi && !x.done ? `<span class="tpc" style="--f:${(x.count / x.target).toFixed(2)}"></span>` : ic('check', 14, '', 3.2);
  return `<div class="tk2${x.done ? ' dn' : ''}${late ? ' late' : ''}">
    <button class="tck" data-a="${multi ? 'tkInc' : 'tkTog'}" data-id="${x.id}" data-k="${k}" aria-pressed="${x.done}" aria-label="${esc(x.text)}: ${x.done ? L('done, tap to undo', 'hecha, toca para deshacer') : multi ? L(`${x.count} of ${x.target}, tap to add one`, `${x.count} de ${x.target}, toca para sumar una`) : L('mark as done', 'marcar como hecha')}"><span class="tbx">${box}</span></button>
    <span class="tt" data-a="openTaskEl" data-id="${x.id}" data-k="${k}" role="button" tabindex="0">${esc(x.text)}${multi ? `<small>${L(`${x.count} of ${x.target}`, `${x.count} de ${x.target}`)}${x.u ? ' ' + esc(x.u) : ''}</small>` : ''}</span>
    <span class="tm">${x.s ? `<span>${x.s}</span>` : ''}${x.rec ? ic('repeat', 12) : ''}${x.note ? ic('note', 12) : ''}</span>
  </div>`;
}
function tkGymRow(k, g) {
  return `<div class="tk2 gym${g.done ? ' dn' : ''}" style="--c:${g.c}">
    <button class="tck" data-a="gymTog" data-k="${k}" aria-pressed="${g.done}" aria-label="${g.done ? L('Undo the workout', 'Quitar el entreno') : L('Log the workout', 'Apuntar el entreno')}"><span class="tbx">${ic('check', 14, '', 3.2)}</span></button>
    <span class="tt" data-a="gymMenu" data-k="${k}" role="button" tabindex="0">${ic('gym', 14)}${esc(g.text)}</span>
    <span class="tm">${g.s ? `<span>${g.s}</span>` : ''}</span>
  </div>`;
}
P.tasks = () => {
  const k = tkey(), od = overdueTasks(), ts = tasksOn(k), g = gymOn(k), at = x => x.s ? toMin(x.s) : -1;
  const pend = [...ts.filter(t => !t.done).map(t => ({ m: at(t), h: () => tkRow(k, t) })), ...(g && !g.done ? [{ m: at(g), h: () => tkGymRow(k, g) }] : [])].sort((a, b) => a.m - b.m);
  const doneT = ts.filter(t => t.done).sort((a, b) => (b.task?.doneAt || 0) - (a.task?.doneAt || 0)).map(t => () => tkRow(k, t));
  const done = [...(g?.done ? [() => tkGymRow(k, g)] : []), ...doneT], total = ts.length + (g ? 1 : 0), nd = done.length;
  const showAll = U.tkAll || nd <= 3;
  return `<div class="card col-flex tasks2" data-part="tasks">
    <div class="ch"><h3>${ic('check', 17)}${L('Tasks', 'Tareas')}</h3><span class="r">${total ? `<span class="faint tk-n">${L(`${nd} of ${total}`, `${nd} de ${total}`)}</span>` : ''}<button class="btn sm ic ghost" data-a="qAdd" aria-label="${L('Add with all the options', 'Añadir con todas las opciones')}">${ic('more', 15)}</button></span></div>
    ${total ? `<div class="tk-bar"><i style="width:${(nd / total * 100).toFixed(1)}%"></i></div>` : ''}
    ${od.length ? `<div class="tk-od"><span>${L(`Overdue · ${od.length}`, `Atrasadas · ${od.length}`)}</span><button class="btn sm ghost" data-a="tkToday">${L('Move to today', 'Pasar a hoy')}</button></div>${(U.odAll ? od : od.slice(0, 3)).map(t => tkRow(t.d, taskAt(t, t.d))).join('')}${od.length > 3 ? `<button class="tk-more" data-a="odAll">${U.odAll ? L('Show fewer overdue', 'Ver menos atrasadas') : L(`Show ${od.length - 3} more overdue`, `Ver ${od.length - 3} atrasadas más`)}</button>` : ''}` : ''}
    <div class="tk-l">${pend.map(x => x.h()).join('')}${!pend.length && total ? `<div class="tk-all">${ic('spark', 16, '', 2)}${L('All done for today', 'Todo hecho por hoy')}</div>` : ''}
      ${(showAll ? done : done.slice(0, 2)).map(f => f()).join('')}
      ${showAll ? (U.tkAll && nd > 3 ? `<button class="tk-more" data-a="tkAll">${L('Show fewer', 'Ver menos')}</button>` : '') : `<button class="tk-more" data-a="tkAll">${L(`${nd - 2} more done`, `${nd - 2} hechas más`)}</button>`}
      ${!total && !od.length ? `<div class="tk-empty">${L('Nothing to tick off today yet.', 'Nada que marcar hoy todavía.')}</div>` : ''}</div>
    ${eveBar()}
    <form class="pq tkq" data-f="tkQuick"><input name="q" data-inp="tkQ" placeholder="${L('Add: “call the bank Friday”, “dentist tomorrow 10-11”…', 'Añadir: «llamar al banco el viernes», «dentista mañana 10-11»…')}" autocomplete="off" aria-label="${L('Add a task or appointment', 'Añadir tarea o cita')}"><button class="btn sm ic pri" aria-label="${L('Add', 'Añadir')}">${ic('plus', 15, '', 2.4)}</button><div class="pqp" id="tkQP"></div></form>
  </div>`;
};
A.tkAll = () => { U.tkAll = !U.tkAll; refresh('tasks'); };
A.odAll = () => { U.odAll = !U.odAll; refresh('tasks', 'agenda'); };
/* a task done several times a day: each tap adds one */
A.tkInc = el => {
  const k = el.dataset.k, t = S.tasks.find(x => x.id === el.dataset.id); if (!t) return;
  const a = taskAt(t, k), v = a.done ? 0 : a.count + 1, wasP = perfectDay(tkey()); setTaskCount(k, t.id, v);
  if (v >= a.target) SFX.task(); else if (v) SFX.step(v);
  agendaRefresh(); popIn($(`[data-a="tkInc"][data-id="${t.id}"][data-k="${k}"] .tbx`) || $(`[data-a="tkTog"][data-id="${t.id}"][data-k="${k}"] .tbx`));
  if (v >= a.target) planDone(el, wasP);
};
IN.tkQ = el => { const p = $('#tkQP'); if (!p) return; const v = el.value.trim(); p.textContent = v ? quickDesc(parseQuick(v)) : ''; p.classList.toggle('on', !!v); };
F.tkQuick = (f, v) => { const q = v.q?.trim(); if (!q) return fieldErr(f.q, L('Write a task or appointment first', 'Escribe primero una tarea o una cita')); const p = parseQuick(q); if (!p.t) return fieldErr(f.q, L('Add a title as well as the date or time', 'Añade un título además de la fecha u hora')); const r = saveItem(p); if (!r) return; f.q.value = ''; agendaRefresh(); savedToast(r); setTimeout(() => $('[data-f="tkQuick"] [name=q]')?.focus(), 0); };

/* ---------- appointments: blocks of time ---------- */
function evBlock(k, e, nm0, isT) {
  const dur = Math.max(5, toMin(e.e) - toMin(e.s)), live = isT && toMin(e.s) <= nm0 && toMin(e.e) > nm0;
  const when = evWhen(k, e, nm0, isT);
  return `<button class="evb${live ? ' elive' : ''}" style="--c:${e.c || EVCOLS[0]};--h:${Math.round(clamp(44 + (dur - 30) * .35, 44, 92))}px" data-a="openEvEl" data-id="${e.id}" data-k="${k}">
    <span class="et">${e.s}</span><span class="eb"><b>${esc(e.t)}</b><small>${durName(dur)}${when ? ' · ' + when : ''}${isRep(e) ? ic('repeat', 12) : ''}</small></span></button>`;
}
/* "in 20 min", "now · until 13:00", nothing once it's over or on another day */
function evWhen(k, e, nm0, isT) {
  if (!isT || toMin(e.e) <= nm0) return '';
  return toMin(e.s) <= nm0 ? L(`now · until ${e.e}`, `ahora · hasta las ${e.e}`) : untilTxt(atTime(k, e.s) - Date.now());
}
P.evs = () => {
  const T = tkey(), nm0 = nowMin(), tod = evOn(T), left = tod.filter(e => toMin(e.e) > nm0), past = tod.length - left.length;
  const flood = e => e.rep === 'daily' || e.rep === 'weekdays', ahead = [];
  for (let i = 1; i <= 7 && ahead.length < 4; i++) { const k = ymd(addDays(today(), i)), es = evOn(k).filter(e => i === 1 || !flood(e)), sp = S.events.filter(e => e.d2 && e.d === k); if (es.length || sp.length) ahead.push({ k, sp, es: es.slice(0, 4 - ahead.reduce((a, x) => a + x.es.length, 0)) }); }
  return `<div class="card col-flex evs2" data-part="evs">
    <div class="ch"><h3>${ic('cal', 17)}${L('Appointments', 'Citas')}</h3><span class="r"><button class="btn sm ic ghost" data-a="evAdd" aria-label="${L('New appointment', 'Nueva cita')}">${ic('plus', 15, '', 2.2)}</button><a class="lnk" href="#planner" data-go="planner">${L('Week', 'Semana')} ${ic('right', 14)}</a></span></div>
    <div class="ev-l">${spansOn(T).map(e => spanPill(T, e, 'evspan')).join('')}${left.length ? left.map(e => evBlock(T, e, nm0, true)).join('') : !tod.length && spansOn(T).length ? '' : `<div class="ev-none">${tod.length ? L('No more appointments today', 'No quedan más citas hoy') : L('No appointments today', 'Sin citas hoy')}</div>`}
      ${past ? `<div class="ev-past">${L(`${past} already over today`, `${past} ya pasaron hoy`)}</div>` : ''}
      ${ahead.map(d => `<div class="ev-d">${cap(relDay(d.k))}<small>${cap(fd(d.k, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''))}</small></div>${d.sp.map(e => spanPill(d.k, e, 'evspan')).join('')}${d.es.map(e => evBlock(d.k, e, nm0, false)).join('')}`).join('')}</div>
  </div>`;
};

/* ---------- the kind of day, next to the date: worked out on its own, one tap to change ---------- */
const DAYM = () => ({ work: [L('Work day', 'Día de trabajo'), 'work'], free: [L('Day off', 'Día libre'), 'sun'] });
P.daychip = () => { const k = tkey(), m = dayMode(k), [n, i] = DAYM()[m]; return `<button class="dmc ${m}" data-part="daychip" data-a="dayModeMenu" aria-label="${L('Kind of day', 'Tipo de día')}: ${n}. ${L('Change', 'Cambiar')}">${ic(i, 15, '', 2)}<span>${n}</span>${ic('cd', 12, '', 2.4)}</button>`; };
A.dayModeMenu = el => {
  const k = tkey(), m = dayMode(k), auto = dayAuto(k), D = DAYM(), set = v => { if (v === auto) delete S.dayMode[k]; else S.dayMode[k] = v; save(); U.hEdit = false; rehome(); toast(L(`Today: ${D[v][0].toLowerCase()}`, `Hoy: ${D[v][0].toLowerCase()}`), D[v][1]); };
  menu(el, ['work', 'free'].map(v => ({ ic: D[v][1], t: D[v][0] + (v === auto ? ' · ' + L('usual', 'lo normal') : ''), on: v === m, fn: () => set(v) })));
};

/* ---------- register + keep fresh ---------- */
Object.assign(WIDGETS, {
  now: { p: 'now', tone: '#30D158', ic: 'clock', n: ['Up next', 'Lo siguiente'], d: ['What’s next and your day as a strip of hours', 'Lo siguiente y tu día en una franja de horas'], size: 'xl', sizes: ['l', 'xl', 'f'] },
  tasks: { p: 'tasks', tone: '#30D158', ic: 'check', n: ['Tasks', 'Tareas'], d: ['Today’s tasks to tick off, the gym included, and a bar to add more', 'Las tareas de hoy para marcar, gym incluido, y una barra para añadir'], size: 'm', sizes: ['m', 'l', 'xl'] },
  events: { p: 'evs', tone: '#0A84FF', ic: 'cal', n: ['Appointments', 'Citas'], d: ['Today’s appointments as blocks of time, then the next days', 'Las citas de hoy como bloques de tiempo y después los próximos días'], size: 'm', sizes: ['m', 'l'] },
});
setInterval(() => { if (cur === 'home' && !HOLD.st && !DR.st && !document.hidden) { refresh('now', 'evs'); if (!$('[data-f="tkQuick"] [name=q]:focus')) refresh('tasks'); } }, 60000);
