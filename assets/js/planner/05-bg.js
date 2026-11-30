/* ================= BACKGROUNDS — night mountains, pure black and five "coding" scenes ================= */
const BG_ORDER = ['mountains', 'black', 'term', 'editor', 'grid', 'rain', 'synth', 'circuit'];
const BG_NAME = {
  mountains: ['Night mountains', 'Montañas de noche'], black: ['Pure black', 'Negro puro'], editor: ['Code editor', 'Editor de código'],
  grid: ['Glow grid', 'Rejilla de luz'], term: ['Neon terminal', 'Terminal neón'], rain: ['Code rain', 'Lluvia de código'], synth: ['Synthwave', 'Synthwave'], circuit: ['Circuit board', 'Circuito'],
};
let BGCUR = null, BGSTOP = () => { };
const bgRand = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const bgDpr = () => Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 2);
/* an animation loop that runs at a set frame rate, stops in hidden tabs (rAF) and draws once with reduced motion */
function bgLoop(draw, fps) {
  if (reduced()) { draw(0); return () => { }; }
  let raf, last = 0;
  const f = t => { raf = requestAnimationFrame(f); if (t - last < 1000 / fps) return; last = t; draw(t); };
  raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
}
function mountBg(force) {
  const v = BGS[S.profile.bg] ? S.profile.bg : 'mountains';
  if (!force && v === BGCUR) return;
  BGSTOP(); BGSTOP = () => { }; BGCUR = v;
  const bg = $('#bg'); document.body.classList.toggle('black', v === 'black');
  bg.className = BGS[v].cls ? 'cy ' + BGS[v].cls : ''; bg.removeAttribute('style');
  bg.innerHTML = '';
  BGSTOP = BGS[v].mount(bg) || (() => { });
  if (!reduced() && force !== 'boot') bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: 'ease-out' });
}
const BGS = {
  mountains: { mount: bg => { bg.innerHTML = scene(); } },
  black: { mount: bg => { bg.innerHTML = scene(); } },

  /* code rain: green and cyan streams, with ABAP words hidden in them */
  rain: {
    cls: 'bg-rain', mount(bg) {
      const c = document.createElement('canvas'); bg.append(c); bg.insertAdjacentHTML('beforeend', '<div class="vig"></div>');
      const x = c.getContext('2d'), R = bgRand(7), fs = innerWidth < 760 ? 14 : 16;
      const G = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎ0123456789ABCDEF<>{}[]=+*;:'.split('');
      const WORDS = ['SELECT', 'LOOP AT', 'ENDLOOP', 'METHOD', 'READ TABLE', 'APPEND', 'COMMIT WORK', 'sy-subrc', 'ENDMETHOD', 'DATA(', 'TRY.', 'CATCH', 'FIELD-SYMBOLS', 'async', 'await', '=>'];
      let W, H, cols;
      const draw = () => {
        x.fillStyle = 'rgba(2,3,6,.065)'; x.fillRect(0, 0, W, H); x.font = `500 ${fs - 2}px "SF Mono",ui-monospace,Consolas,monospace`;
        cols.forEach((col, i) => {
          const prev = Math.floor(col.y); col.y += col.v; if (Math.floor(col.y) === prev) return;
          if (!col.word && R() < .004) col.word = WORDS[Math.floor(R() * WORDS.length)];
          const ch = col.word ? col.word[0] : G[Math.floor(R() * G.length)]; if (col.word) col.word = col.word.slice(1);
          const yy = Math.floor(col.y) * fs;
          x.fillStyle = col.cyan ? 'rgba(80,220,255,.85)' : 'rgba(60,230,120,.8)'; x.fillText(ch, i * fs, yy - fs);
          x.fillStyle = '#e8fff4'; x.fillText(ch, i * fs, yy);
          if (yy > H && R() > .96) col.y = -R() * 20;
        });
      };
      const size = () => {
        const d = bgDpr(); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
        x.fillStyle = '#020306'; x.fillRect(0, 0, W, H);
        cols = Array.from({ length: Math.ceil(W / fs) }, () => ({ y: R() * H / fs, v: .35 + R() * .6, word: '', cyan: R() < .22 }));
        for (let i = 0; i < 160; i++) draw();
      };
      size(); addEventListener('resize', size);
      const stop = bgLoop(draw, innerWidth < 760 ? 20 : 26);
      return () => { stop(); removeEventListener('resize', size); };
    }
  },

  /* synthwave: neon grid floor, striped sun, wireframe mountains */
  synth: {
    cls: 'bg-synth', mount(bg) {
      const W = 1600, Hm = 200;
      const ridge = (base, amp, seed, step) => { const r = bgRand(seed); const p = []; for (let i = 0; i <= W; i += step) p.push(`${i},${(base - (Math.abs(Math.sin(i * .006 + seed)) * .6 + r() * .4) * amp).toFixed(1)}`); return `M0,${Hm} L${p.join(' L')} L${W},${Hm} Z`; };
      bg.innerHTML = `<div class="stars"></div><div class="sun"></div>
        <svg class="mtn" viewBox="0 0 ${W} ${Hm}" preserveAspectRatio="none" aria-hidden="true"><path d="${ridge(Hm, 150, 3, 40)}" fill="#12052a" stroke="rgba(255,46,151,.55)" stroke-width="1.5"/><path d="${ridge(Hm, 90, 9, 28)}" fill="#0a0318" stroke="rgba(0,234,255,.5)" stroke-width="1.5"/></svg>
        <div class="floor"><div class="grid"></div></div><div class="haze"></div><div class="vig"></div>`;
    }
  },

  /* circuit board: traces, pads and chips, with light pulses running along */
  circuit: {
    cls: 'bg-circuit', mount(bg) {
      const W = 1600, H = 900, Sg = 24, R = bgRand(11);
      let traces = '', pulses = '', pads = '';
      const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (let i = 0; i < 90; i++) {
        let x = Math.round(R() * W / Sg) * Sg, y = Math.round(R() * H / Sg) * Sg, d = dirs[Math.floor(R() * 4)], p = `M${x},${y}`;
        pads += `<circle cx="${x}" cy="${y}" r="3.5" fill="none" stroke="rgba(0,234,255,.35)" stroke-width="1.5"/>`;
        for (let k = 0, n = 2 + Math.floor(R() * 4); k < n; k++) {
          const len = (2 + Math.floor(R() * 8)) * Sg, diag = d[0] && d[1]; x += d[0] * len * (diag ? .5 : 1); y += d[1] * len * (diag ? .5 : 1); p += ` L${x},${y}`;
          const j = dirs.indexOf(d); d = dirs[R() < .5 ? (j < 4 ? 4 + Math.floor(R() * 4) : Math.floor(R() * 4)) : j];
        }
        pads += `<circle cx="${x}" cy="${y}" r="4" fill="#020509" stroke="rgba(0,234,255,.45)" stroke-width="1.5"/>`;
        const mag = R() < .18;
        traces += `<path d="${p}" fill="none" stroke="${mag ? 'rgba(255,46,151,.22)' : 'rgba(0,234,255,.16)'}" stroke-width="2" stroke-linejoin="round"/>`;
        if (R() < .35) pulses += `<path class="pulse" pathLength="1000" d="${p}" fill="none" stroke="${mag ? '#ff4fae' : '#7ff3ff'}" stroke-width="2.5" stroke-linecap="round" style="animation-delay:${(-R() * 5).toFixed(2)}s;animation-duration:${(3.5 + R() * 4).toFixed(1)}s"/>`;
      }
      const chip = (x, y, w, h, label) => { let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#060b12" stroke="rgba(0,234,255,.35)" stroke-width="1.5"/>`; for (let i = x + 12; i < x + w - 6; i += 14) s += `<line x1="${i}" y1="${y}" x2="${i}" y2="${y - 10}" stroke="rgba(0,234,255,.3)" stroke-width="2"/><line x1="${i}" y1="${y + h}" x2="${i}" y2="${y + h + 10}" stroke="rgba(0,234,255,.3)" stroke-width="2"/>`; return s + `<text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" fill="rgba(0,234,255,.45)" font-family="ui-monospace,Consolas,monospace" font-size="14" letter-spacing="2">${label}</text>`; };
      bg.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><filter id="bgpg"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
        ${traces}${pads}${chip(1180, 120, 200, 90, 'ABAP·7.58')}${chip(220, 640, 160, 80, 'S/4·CORE')}${chip(760, 760, 140, 70, 'RFC·BUS')}<g filter="url(#bgpg)">${pulses}</g></svg><div class="vig"></div>`;
    }
  },

  /* code editor: a night-theme IDE that keeps typing ABAP, CDS and TypeScript */
  editor: {
    cls: 'bg-editor', mount(bg) {
      bg.innerHTML = `<div class="ed"><div class="ed-lines"></div></div><div class="ed-map"></div><div class="vig"></div>`;
      const box = $('.ed-lines', bg), map = $('.ed-map', bg), lh = innerWidth < 760 ? 22 : 26;
      const rows = () => Math.ceil(innerHeight / lh) + 1;
      const src = ED_CODE.flatMap(b => b.lines.map(t => ({ t, lang: b.lang })));
      map.innerHTML = src.map(l => `<i style="width:${Math.min(100, l.t.trimEnd().length * 1.4)}%;margin-left:${(l.t.length - l.t.trimStart().length) * 1.4}%;background:${edMapCol(l)}"></i>`).join('');
      let n = 0, k = 0;
      const lineEl = (l, txt) => { const d = document.createElement('div'); d.className = 'l'; d.innerHTML = `<i>${++n}</i><span>${edHl(txt, l.lang)}</span>`; return d; };
      const first = Math.floor(rows() * .55);
      for (let i = 0; i < first; i++) { box.append(lineEl(src[k], src[k].t)); k = (k + 1) % src.length; }
      if (reduced()) return;
      let cur = null, pos = 0, wait = 0, t0 = 0, timer = 0;
      const step = () => {
        timer = setTimeout(step, 38);
        if (document.hidden) return;
        if (wait > 0) { wait -= 38; return; }
        const l = src[k];
        if (!cur) {
          cur = lineEl(l, ''); box.append(cur); pos = l.t.length - l.t.trimStart().length;
          if (box.children.length > rows() - 3) { const f = box.firstElementChild; f.animate([{ marginTop: '0px' }, { marginTop: -lh + 'px' }], { duration: 260, easing: 'ease-out' }).finished.then(() => f.remove()); }
        }
        pos = Math.min(l.t.length, pos + (l.t[pos] === ' ' ? 2 : 1));
        cur.lastElementChild.innerHTML = edHl(l.t.slice(0, pos), l.lang) + '<b class="caret"></b>';
        if (pos >= l.t.length) { cur.lastElementChild.innerHTML = edHl(l.t, l.lang); cur = null; k = (k + 1) % src.length; wait = l.t.trim() ? 120 + Math.random() * 260 : 700; }
      };
      timer = setTimeout(step, 600);
      return () => clearTimeout(timer);
    }
  },

  /* glow grid: dot grid with drifting aurora, light beams and a spotlight that follows the pointer */
  grid: {
    cls: 'bg-grid', mount(bg) {
      const R = bgRand(5), beams = [];
      for (let i = 0; i < 6; i++) {
        const h = i % 2 === 0, at = (2 + Math.floor(R() * 8)) * 96, col = ['#64D2FF', '#7D7AFF', '#30D158', '#BF5AF2'][i % 4];
        beams.push(`<i class="beam ${h ? 'bh' : 'bv'}" style="${h ? 'top' : 'left'}:${at}px;--c:${col};animation-delay:${(-R() * 9).toFixed(1)}s;animation-duration:${(6 + R() * 6).toFixed(1)}s"></i>`);
      }
      bg.innerHTML = `<div class="aur a1"></div><div class="aur a2"></div><div class="aur a3"></div><div class="lines"></div><div class="dots"></div><div class="spot"></div><div class="glow"></div>${beams.join('')}<div class="vig"></div>`;
      let raf = 0, idle = 0;
      const mv = e => {
        if (raf) return; raf = requestAnimationFrame(() => {
          raf = 0; bg.classList.add('ptr'); bg.style.setProperty('--sx', e.clientX + 'px'); bg.style.setProperty('--sy', e.clientY + 'px');
          clearTimeout(idle); idle = setTimeout(() => bg.classList.remove('ptr'), 5000);
        });
      };
      if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', mv, { passive: true });
      return () => { removeEventListener('pointermove', mv); clearTimeout(idle); cancelAnimationFrame(raf); raf = 0; };
    }
  },
};

/* ---------- neon terminal: a hacker log typing itself, hex grid, scanlines and glitches ---------- */
BGS.term = {
  cls: 'bg-term', mount(bg) {
    bg.innerHTML = `<svg class="hex" aria-hidden="true"><defs><pattern id="bghex" width="56" height="97" patternUnits="userSpaceOnUse" patternTransform="scale(.9)"><path d="M28 0 56 16v32L28 64 0 48V16zM28 64v33M0 112" fill="none" stroke="rgba(0,240,255,.09)" stroke-width="1"/></pattern></defs><rect width="100%" height="100%" fill="url(#bghex)"/></svg>
      <canvas></canvas><div class="sig">SYS://PLANNER</div><div class="scan"></div><div class="vig"></div>`;
    const c = $('canvas', bg), x = c.getContext('2d'), R = bgRand(17), mob = innerWidth < 760, fs = mob ? 11.5 : 13, lh = mob ? 18 : 21;
    const C = { ts: 'rgba(0,240,255,.55)', ok: '#39ff88', warn: '#ffd400', sys: '#ff2bd6', net: '#00f0ff', hex: 'rgba(190,140,255,.6)', tx: 'rgba(230,235,255,.78)', dim: 'rgba(160,170,210,.45)' };
    const pick = a => a[Math.floor(R() * a.length)];
    const hex = n => Array.from({ length: n }, () => Math.floor(R() * 256).toString(16).toUpperCase().padStart(2, '0')).join(' ');
    const ts = () => { const d = new Date(); return `[${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}]`; };
    const objs = ['ZCL_DAILY_PLANNER', 'Z_I_TICKET', 'ZFM_SYNC_PARTS', 'ZR_MONTH_REPORT', 'BAPI_SALESORDER_GETLIST', 'node-07', 'auth.service', 'sync.worker'];
    const gen = () => pick([
      () => [[ts(), C.ts], [' [OK]   ', C.ok], [pick(['handshake · AES-256-GCM', `${Math.floor(R() * 900 + 20)} rows · sy-subrc = 0`, 'tokens rotated', 'cache warm · 12ms', 'unit tests 48/48 passed']), C.tx]],
      () => [[ts(), C.ts], [' [SYS]  ', C.sys], [pick(['compiling ', 'activating ', 'transporting ', 'deploying ']) + pick(objs), C.tx]],
      () => [[ts(), C.ts], [' [WARN] ', C.warn], [pick(['latency 48ms · retrying ', 'deprecated call in ', 'lock wait on ', 'memory 81% on ']) + pick(objs), C.tx]],
      () => [[ts(), C.ts], [' [NET]  ', C.net], [`10.0.${Math.floor(R() * 9)}.${Math.floor(R() * 250)} → 10.0.${Math.floor(R() * 9)}.${Math.floor(R() * 250)}  :${pick(['443', '3200', '8000', '50000'])}  ${pick(['ESTABLISHED', 'SYN_SENT', 'LISTEN'])}`, C.dim]],
      () => [[`0x${Math.floor(R() * 0xffffffff).toString(16).toUpperCase().padStart(8, '0')}  `, C.hex], [hex(8) + '  ' + hex(8), C.dim]],
      () => [['>>> ', C.sys], [pick(['git push origin main', 'npm run build', 'ssh dan@s4-prd', 'SE80 → ' + pick(objs), 'abapgit pull', 'docker compose up -d']), C.ok]],
      () => { const p = Math.floor(R() * 10); return [['▓'.repeat(p) + '░'.repeat(10 - p), C.net], [`  ${p * 10}%  ${pick(['indexing', 'compiling', 'syncing', 'decrypting'])} ${pick(objs)}`, C.tx]]; },
    ])();
    let W, H, rows, lines = [], cur = null, pos = 0, glitch = 0;
    const len = l => l.reduce((a, [t]) => a + t.length, 0);
    const draw = () => {
      x.clearRect(0, 0, W, H); x.font = `500 ${fs}px "SF Mono",ui-monospace,Consolas,monospace`; x.textBaseline = 'top';
      const all = cur ? [...lines, cur] : lines, x0 = mob ? 14 : 116;
      all.forEach((l, i) => {
        let px = x0, left = l === cur ? pos : Infinity; const y = H - (all.length - i) * lh - 26;
        for (const [t, col] of l) { if (left <= 0) break; const s = t.slice(0, left); x.fillStyle = col; x.fillText(s, px, y); px += x.measureText(s).width; left -= t.length; }
        if (l === cur) { x.fillStyle = '#00f0ff'; x.fillRect(px + 2, y + 1, 8, fs); }
      });
      if (glitch > 0) {
        for (let k = 0; k < 4; k++) { const y = R() * H, h = 6 + R() * 26, dx = (R() - .5) * 60; x.drawImage(c, 0, y * c.width / W, c.width, h * c.width / W, dx, y, W, h); x.fillStyle = R() < .5 ? 'rgba(255,43,214,.10)' : 'rgba(0,240,255,.10)'; x.fillRect(0, y, W, h); }
        glitch--;
      }
    };
    const size = () => { const d = bgDpr(); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); rows = Math.ceil(H / lh); while (lines.length < rows) lines.push(gen()); draw(); };
    size(); addEventListener('resize', size);
    if (reduced()) return () => removeEventListener('resize', size);
    let nextGlitch = performance.now() + 3000;
    const stop = bgLoop(t => {
      if (!cur) { cur = gen(); pos = 0; }
      pos += 2 + Math.floor(R() * 3);
      if (pos >= len(cur)) { lines.push(cur); cur = null; if (lines.length > rows) lines.splice(0, lines.length - rows); }
      if (t > nextGlitch) { glitch = 3; bg.classList.add('gl'); setTimeout(() => bg.classList.remove('gl'), 180); nextGlitch = t + 3500 + R() * 5000; }
      draw();
    }, mob ? 20 : 30);
    return () => { stop(); removeEventListener('resize', size); };
  }
};

/* ---------- the code the editor background types ---------- */
const ED_CODE = [
  { lang: 'abap', lines: [
    'CLASS zcl_daily_planner DEFINITION PUBLIC FINAL CREATE PUBLIC.',
    '  PUBLIC SECTION.',
    '    METHODS get_open_tickets',
    '      IMPORTING iv_user           TYPE syuname',
    '      RETURNING VALUE(rt_tickets) TYPE ztt_tickets.',
    'ENDCLASS.',
    '',
    'CLASS zcl_daily_planner IMPLEMENTATION.',
    '  METHOD get_open_tickets.',
    '    " Everything still waiting for me, most urgent first',
    '    SELECT id, title, priority, status',
    '      FROM ztickets',
    '      WHERE assignee = @iv_user',
    "        AND status  <> 'DONE'",
    '      ORDER BY priority ASCENDING',
    '      INTO TABLE @rt_tickets',
    '      UP TO 50 ROWS.',
    '',
    '    LOOP AT rt_tickets ASSIGNING FIELD-SYMBOL(<ls_ticket>).',
    "      <ls_ticket>-label = COND #( WHEN <ls_ticket>-priority = 1 THEN 'P1' ELSE 'P' && <ls_ticket>-priority ).",
    '    ENDLOOP.',
    '  ENDMETHOD.',
    'ENDCLASS.',
    '',
  ] },
  { lang: 'cds', lines: [
    "@AbapCatalog.sqlViewName: 'ZVTICKETS'",
    "@EndUserText.label: 'Open tickets'",
    'define view Z_I_Ticket as select from ztickets',
    '  association [0..*] to Z_I_Note as _Notes on $projection.id = _Notes.ticket_id',
    '{',
    '  key id,',
    '      title,',
    '      priority,',
    '      _Notes',
    '}',
    '',
  ] },
  { lang: 'ts', lines: [
    '// sync.ts — push only the parts that changed',
    'export async function syncParts(state: PlannerState): Promise<void> {',
    '  const changed = PARTS.filter(p => hash(state[p]) !== sent[p]);',
    '  for (const part of changed) {',
    '    await cloud.push(uid, part, JSON.stringify(state[part]));',
    '    sent[part] = hash(state[part]);',
    '  }',
    '  console.log(`synced ${changed.length} parts ✓`);',
    '}',
    '',
    'const focus = useTimer({ minutes: 25, onDone: () => confetti() });',
    "const today = goals.filter(g => g.date === todayKey() && !g.done);",
    '',
  ] },
];
const ED_KW = new Set(('CLASS ENDCLASS DEFINITION IMPLEMENTATION PUBLIC FINAL CREATE SECTION METHODS METHOD ENDMETHOD IMPORTING EXPORTING RETURNING VALUE TYPE '
  + 'SELECT FROM WHERE AND OR ORDER BY ASCENDING DESCENDING INTO TABLE UP TO ROWS LOOP AT ENDLOOP ASSIGNING FIELD-SYMBOL COND WHEN THEN ELSE '
  + 'define view as select association on key export async function const for of await return new if').split(' '));
function edHl(t, lang) {
  const e = s => esc(s);
  if (lang === 'abap' && /^\s*"/.test(t)) return `<em class="c">${e(t)}</em>`;
  if (lang === 'ts' && /^\s*\/\//.test(t)) return `<em class="c">${e(t)}</em>`;
  if (lang === 'cds' && /^\s*@/.test(t)) { const i = t.indexOf(':'); return i < 0 ? `<em class="a">${e(t)}</em>` : `<em class="a">${e(t.slice(0, i))}</em>${edHl(t.slice(i), 'abap')}`; }
  return t.replace(/('[^']*'?|`[^`]*`?|<[a-z_]+>|\b\d+(?:\.\d+)?\b|[A-Za-z_$][\w$-]*|[^\sA-Za-z_$\d'`<]+|<|\s+)/g, (m, _g, off) => {
    if (/^['`]/.test(m)) return `<em class="s">${e(m)}</em>`;
    if (/^<[a-z_]+>$/.test(m)) return `<em class="v">${e(m)}</em>`;
    if (/^\d/.test(m)) return `<em class="n">${e(m)}</em>`;
    if (ED_KW.has(m)) return `<em class="k">${e(m)}</em>`;
    if (/^[A-Za-z_$][\w$-]*$/.test(m)) { const nx = t.slice(off + m.length).trimStart()[0]; return nx === '(' ? `<em class="f">${e(m)}</em>` : /^[A-Z][a-z]/.test(m) ? `<em class="t">${e(m)}</em>` : e(m); }
    if (/^\s+$/.test(m)) return m;
    return `<em class="o">${e(m)}</em>`;
  });
}
const edMapCol = l => !l.t.trim() ? 'transparent' : /^\s*("|\/\/)/.test(l.t) ? '#5c6b8a' : /^\s*@/.test(l.t) ? '#ffcb6b' : /^\s*(CLASS|METHOD|define|export|ENDCLASS|ENDMETHOD)/.test(l.t) ? '#c792ea' : '#82aaff';
