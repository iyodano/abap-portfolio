/* ================= BACKGROUNDS — night mountains, pure black and five "coding" scenes ================= */
const BG_ORDER = ['mountains', 'black', 'term', 'git', 'city', 'hud', 'factory', 'editor', 'grid', 'rain', 'synth', 'circuit'];
const BG_NAME = {
  mountains: ['Night mountains', 'Montañas de noche'], black: ['Pure black', 'Negro puro'], editor: ['Code editor', 'Editor de código'],
  grid: ['Glow grid', 'Rejilla de luz'], term: ['Neon terminal', 'Terminal neón'], git: ['Git graph', 'Git graph'], city: ['Neon city', 'Ciudad neón'], hud: ['Cyber HUD', 'HUD'], factory: ['Neon factory', 'Fábrica neón'], rain: ['Code rain', 'Lluvia de código'], synth: ['Synthwave', 'Synthwave'], circuit: ['Circuit board', 'Circuito'],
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

/* ---------- git graph: a live repo log — branches fork, merge and push in at the top ---------- */
BGS.git = {
  cls: 'bg-git', mount(bg) {
    bg.innerHTML = '<canvas></canvas><div class="vig"></div>';
    const c = $('canvas', bg), x = c.getContext('2d'), R = bgRand(29), mob = innerWidth < 760;
    const lh = mob ? 26 : 32, sp = mob ? 14 : 18, x0 = mob ? 18 : 122, MAX = mob ? 4 : 6, fs = mob ? 11 : 12.5;
    const COLS = ['#00f0ff', '#ff2bd6', '#39ff88', '#ffd400', '#a78bfa', '#ff8a3d'];
    const BR = ['feature/fm-report', 'fix/sy-subrc-4', 'feature/cds-tickets', 'hotfix/invoice-rounding', 'refactor/oo-alv', 'feature/gym-calendar', 'feat/neon-terminal', 'fix/sync-parts'];
    const MSG = ['feat: add CDS view Z_I_TICKET', 'fix(ZCL_INVOICE): handle sy-subrc = 4', 'refactor: extract method build_payload', 'perf: FOR ALL ENTRIES → INNER JOIN', 'test: unit tests for ZCL_DAILY_PLANNER', 'chore: bump abapGit', 'feat(api): expose OData V4 service', 'fix: rounding on 0.01 € differences', 'docs: update PLANNER.md', 'style: pretty printer', 'feat: drag tickets into In test', 'fix: race in sync worker', 'refactor: replace FORM with methods', 'feat: BAdI for month-end report', 'ci: run ATC checks on push', 'fix(ui): flicker on reload', 'feat: SELECT ... INTO TABLE @DATA(lt)', 'chore: transport K900142 released'];
    const WHO = ['dan', 'dan', 'dan', 'marta', 'luis', 'ci-bot', 'ana'];
    const hex = () => Array.from({ length: 7 }, () => '0123456789abcdef'[Math.floor(R() * 16)]).join('');
    let slots, rows, tick = 0;
    /* one commit, in time order. Edges join this row to the older row below it: lanes alive in both go straight down,
       a new branch curves down into the lane it forked from, a merge pulls the finished lane up into its target */
    const commit = () => {
      const before = slots.slice(), act = before.map((b, i) => b ? i : -1).filter(i => i >= 0), r = R();
      let at = 0, ref = '', merged = null, extra = null;
      if (r < .16 && act.length < MAX) {
        const from = act[Math.floor(R() * act.length)], free = slots.findIndex(b => !b), to = free >= 0 ? free : slots.length;
        slots[to] = { c: COLS[to % COLS.length], n: BR[Math.floor(R() * BR.length)] }; at = to; ref = slots[to].n; extra = [to, from, slots[to].c];
      } else if (r < .3 && act.length > 1) {
        const cand = act.filter(i => i), m = cand[Math.floor(R() * cand.length)], others = act.filter(i => i !== m);
        at = R() < .75 ? 0 : others[Math.floor(R() * others.length)]; merged = before[m]; extra = [at, m, merged.c]; slots[m] = null;
      } else {
        at = R() < .45 ? 0 : act[Math.floor(R() * act.length)];
        if (at === 0 && R() < .12) ref = `v1.${4 + Math.floor(tick / 9)}.${tick % 9}`;
      }
      const edges = []; before.forEach((b, i) => { if (b && slots[i] === b) edges.push([i, i, b.c]); }); if (extra) edges.push(extra);
      tick++;
      return { at, c: slots[at].c, edges, h: hex(), ref, msg: merged ? `Merge branch '${merged.n}'` : MSG[Math.floor(R() * MSG.length)], who: WHO[Math.floor(R() * WHO.length)], born: performance.now() };
    };
    let W, H, n, shift = 0, shiftAt = 0, next = 0;
    const fill = () => { slots = [{ c: COLS[0], n: 'main' }]; rows = []; const t = performance.now(); for (let i = 0; i < n + 2; i++) { const r = commit(); r.born = t - (n + 2 - i) * 47000; rows.push(r); } rows.reverse(); };
    const size = () => { const d = bgDpr(); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); const k = Math.ceil(H / lh) + 2; if (!rows || k > n) { n = k; fill(); } else n = k; };
    const X = i => x0 + i * sp;
    const draw = t => {
      const p = shift ? Math.min(1, (t - shiftAt) / 520) : 1, off = (1 - (1 - (1 - p) ** 3)) * lh * (shift ? 1 : 0);
      if (p >= 1) shift = 0;
      x.clearRect(0, 0, W, H); x.lineWidth = 2; x.lineCap = 'round'; x.textBaseline = 'middle';
      const tx = x0 + MAX * sp + 18;
      rows.forEach((r, i) => {
        const y = 40 + i * lh - off, y1 = y + lh, older = rows[i + 1];
        if (y > H + lh) return;
        for (const [a, b, col] of r.edges) {
          if (!older) break;
          x.strokeStyle = col; x.globalAlpha = .75; x.beginPath(); x.moveTo(X(a), y);
          a === b ? x.lineTo(X(b), y1) : x.bezierCurveTo(X(a), y + lh * .55, X(b), y1 - lh * .55, X(b), y1); x.stroke();
        }
        x.globalAlpha = 1;
        const age = (t - r.born) / 1000, glow = i === 0 ? .5 + .5 * Math.sin(t / 380) : 0;
        x.shadowColor = r.c; x.shadowBlur = i === 0 ? 10 + glow * 10 : 6; x.fillStyle = '#05040b'; x.strokeStyle = r.c; x.lineWidth = 2.4;
        x.beginPath(); x.arc(X(r.at), y, i === 0 ? 5.5 : 4.5, 0, 7); x.fill(); x.stroke(); x.shadowBlur = 0; x.lineWidth = 2;
        if (r.msg.startsWith('Merge')) { x.fillStyle = r.c; x.beginPath(); x.arc(X(r.at), y, 2, 0, 7); x.fill(); }
        x.font = `600 ${fs}px "SF Mono",ui-monospace,Consolas,monospace`; let px = tx;
        x.fillStyle = 'rgba(255,196,80,.85)'; x.fillText(r.h, px, y); px += x.measureText(r.h).width + 10;
        const pill = (txt, col) => { x.font = `700 ${fs - 1.5}px "SF Mono",ui-monospace,Consolas,monospace`; const w = x.measureText(txt).width + 12; x.fillStyle = col + '26'; x.strokeStyle = col + 'aa'; x.lineWidth = 1; x.beginPath(); x.roundRect ? x.roundRect(px, y - 9, w, 18, 6) : x.rect(px, y - 9, w, 18); x.fill(); x.stroke(); x.fillStyle = col; x.fillText(txt, px + 6, y + .5); px += w + 8; x.lineWidth = 2; };
        if (i === 0) pill('HEAD → ' + (slots[r.at]?.n || 'main'), '#39ff88');
        if (r.ref) pill(r.ref, r.ref.startsWith('v') ? '#ffd400' : r.c);
        x.font = `500 ${fs}px "SF Mono",ui-monospace,Consolas,monospace`; x.fillStyle = i === 0 ? 'rgba(240,244,255,.95)' : 'rgba(220,226,255,.62)'; x.fillText(r.msg, px, y); px += x.measureText(r.msg).width + 12;
        x.fillStyle = 'rgba(150,160,200,.4)'; x.fillText(`${r.who} · ${age < 60 ? Math.max(1, Math.round(age)) + 's' : age < 3600 ? Math.round(age / 60) + 'm' : Math.round(age / 3600) + 'h'}`, px, y);
      });
      if (t > next) { rows.unshift(commit()); rows.length = Math.min(rows.length, n + 2); shift = 1; shiftAt = t; next = t + 2400 + R() * 2600; }
    };
    size(); addEventListener('resize', size);
    const stop = bgLoop(draw, mob ? 20 : 30);
    return () => { stop(); removeEventListener('resize', size); };
  }
};

/* ---------- neon city: rainy cyberpunk skyline, flickering signs, searchlights and flying cars ---------- */
BGS.city = {
  cls: 'bg-city', mount(bg) {
    const W = 1600, H = 900, R = bgRand(41), WC = ['#00f0ff', '#ff2bd6', '#ffd400', '#ff8a3d', '#a78bfa'];
    const layer = (base, minH, maxH, fill, lit, glowA, signs) => {
      let x = -20, out = '', sg = '';
      while (x < W + 20) {
        const w = 40 + R() * 90, h = minH + R() * (maxH - minH), top = base - h;
        out += `<path d="M${x.toFixed(0)},${base} V${top.toFixed(0)}${R() < .3 ? ` h${(w * .3).toFixed(0)} v-${(10 + R() * 30).toFixed(0)} h${(w * .4).toFixed(0)} v${(10 + R() * 30).toFixed(0)}` : ''} H${(x + w).toFixed(0)} V${base} Z" fill="${fill}"/>`;
        if (R() < .25) out += `<line x1="${(x + w / 2).toFixed(0)}" y1="${top.toFixed(0)}" x2="${(x + w / 2).toFixed(0)}" y2="${(top - 20 - R() * 50).toFixed(0)}" stroke="${fill}" stroke-width="2"/><circle cx="${(x + w / 2).toFixed(0)}" cy="${(top - 22 - R() * 46).toFixed(0)}" r="1.8" fill="#ff3b5c" class="blink" style="animation-delay:${(-R() * 2).toFixed(2)}s"/>`;
        for (let wy = top + 10; wy < base - 8; wy += 13) for (let wx = x + 6; wx < x + w - 6; wx += 10) if (R() < lit) out += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="4" height="6" fill="${R() < .7 ? '#ffd9a0' : WC[Math.floor(R() * WC.length)]}" opacity="${(glowA * (.4 + R() * .6)).toFixed(2)}"/>`;
        if (signs && R() < .22 && h > 240) {
          const col = WC[Math.floor(R() * 3)], txt = ['ABAP', 'SAP', '24H', 'NEON', 'ラーメン', 'バー', 'CODE', 'RFC'][Math.floor(R() * 8)], vx = x + w * .5, vy = top + 40 + R() * 60, vert = R() < .55;
          sg += vert ? `<g class="sign" style="animation-delay:${(-R() * 9).toFixed(2)}s;color:${col}"><rect x="${(vx - 13).toFixed(0)}" y="${vy.toFixed(0)}" width="26" height="${txt.length * 22 + 12}" rx="4" fill="rgba(5,3,12,.85)" stroke="currentColor" stroke-width="2"/>${[...txt].map((ch, i) => `<text x="${vx.toFixed(0)}" y="${(vy + 26 + i * 22).toFixed(0)}" text-anchor="middle" font-size="17" font-weight="800" fill="currentColor">${ch}</text>`).join('')}</g>`
            : `<g class="sign" style="animation-delay:${(-R() * 9).toFixed(2)}s;color:${col}"><rect x="${(vx - txt.length * 9 - 8).toFixed(0)}" y="${vy.toFixed(0)}" width="${txt.length * 18 + 16}" height="30" rx="5" fill="rgba(5,3,12,.85)" stroke="currentColor" stroke-width="2"/><text x="${vx.toFixed(0)}" y="${(vy + 22).toFixed(0)}" text-anchor="middle" font-size="18" font-weight="800" letter-spacing="2" fill="currentColor">${txt}</text></g>`;
        }
        x += w + (R() < .2 ? 6 + R() * 20 : 0);
      }
      return out + `<g filter="url(#bgcg)" font-family="'SF Mono',ui-monospace,Consolas,monospace">${sg}</g>`;
    };
    const rainTile = (n, len, op) => { let l = ''; for (let i = 0; i < n; i++) { const x = (R() * 300).toFixed(0), y = (R() * 300).toFixed(0); l += `<line x1='${x}' y1='${y}' x2='${x - 4}' y2='${+y + len}' stroke='rgba(170,210,255,${op})' stroke-width='1'/>`; } return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'>${l}</svg>`)}")`; };
    bg.innerHTML = `<div class="sky"></div><div class="beam b1"></div><div class="beam b2"></div>
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><filter id="bgcg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <linearGradient id="bgcf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff2bd6" stop-opacity="0"/><stop offset="1" stop-color="#ff2bd6" stop-opacity=".22"/></linearGradient></defs>
        ${layer(H, 260, 560, '#1a0b33', .05, .5)}<rect x="0" y="${H - 420}" width="${W}" height="420" fill="url(#bgcf)"/>${layer(H, 180, 440, '#0e0620', .09, .7)}${layer(H, 120, 380, '#05030b', .14, 1, true)}</svg>
      <div class="cars"><i style="top:34%;animation-duration:14s"></i><i class="l" style="top:41%;animation-duration:19s;animation-delay:-6s"></i><i style="top:27%;animation-duration:23s;animation-delay:-13s"></i><i class="l" style="top:48%;animation-duration:11s;animation-delay:-3s"></i></div>
      <div class="rain r1" style="background-image:${rainTile(60, 18, .22)}"></div><div class="rain r2" style="background-image:${rainTile(40, 26, .3)}"></div>
      <div class="fog"></div><div class="vig"></div>`;
  }
};

/* ---------- cyber HUD: radar sweep, rotating rings, live readouts ---------- */
BGS.hud = {
  cls: 'bg-hud', mount(bg) {
    const W = 1600, H = 900, cx = 1190, cy = 590, R = bgRand(53);
    const ticks = (r, n, len, w) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, l = i % 5 ? len : len * 2; return `<line x1="${(cx + Math.cos(a) * r).toFixed(1)}" y1="${(cy + Math.sin(a) * r).toFixed(1)}" x2="${(cx + Math.cos(a) * (r - l)).toFixed(1)}" y2="${(cy + Math.sin(a) * (r - l)).toFixed(1)}" stroke-width="${w}"/>`; }).join('');
    const arc = (r, a0, a1) => { const p = a => `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`; return `M${p(a0)} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)}`; };
    const blips = Array.from({ length: 7 }, () => { const a = R() * 7, d = 60 + R() * 250; return `<circle class="blip" cx="${(cx + Math.cos(a) * d).toFixed(0)}" cy="${(cy + Math.sin(a) * d).toFixed(0)}" r="${(3 + R() * 3).toFixed(1)}" style="animation-delay:${(-R() * 6).toFixed(2)}s"/>`; }).join('');
    const bars = Array.from({ length: 14 }, (_, i) => `<i style="animation-delay:${(-R() * 3).toFixed(2)}s"></i>`).join('');
    bg.innerHTML = `<div class="hexg"></div>
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="#00f0ff">
        <g opacity=".5"><circle cx="${cx}" cy="${cy}" r="330" stroke-opacity=".35"/><circle cx="${cx}" cy="${cy}" r="240" stroke-opacity=".28"/><circle cx="${cx}" cy="${cy}" r="150" stroke-opacity=".25"/><circle cx="${cx}" cy="${cy}" r="60" stroke-opacity=".3"/>
          <line x1="${cx - 360}" y1="${cy}" x2="${cx + 360}" y2="${cy}" stroke-opacity=".18"/><line x1="${cx}" y1="${cy - 360}" x2="${cx}" y2="${cy + 360}" stroke-opacity=".18"/></g>
        <g class="rot r1" style="transform-origin:${cx}px ${cy}px" stroke-opacity=".55">${ticks(372, 120, 6, 1.2)}</g>
        <g class="rot r2" style="transform-origin:${cx}px ${cy}px" stroke="#ff2bd6" stroke-opacity=".6" stroke-width="3"><path d="${arc(395, .2, 1.3)}"/><path d="${arc(395, 2.4, 2.9)}"/><path d="${arc(395, 4.1, 5.6)}"/></g>
        <g class="rot r3" style="transform-origin:${cx}px ${cy}px" stroke="#ffb340" stroke-opacity=".55" stroke-width="2" stroke-dasharray="2 10"><circle cx="${cx}" cy="${cy}" r="282"/></g>
        <g class="rot r4" style="transform-origin:${cx}px ${cy}px" stroke-opacity=".5" stroke-width="6" stroke-dasharray="40 26"><circle cx="${cx}" cy="${cy}" r="196"/></g>
        <g fill="#00f0ff" stroke="none">${blips}</g>
        <g stroke-opacity=".55" stroke-width="2"><path d="M40,110 V40 H110"/><path d="M${W - 110},40 H${W - 40} V110"/><path d="M40,${H - 110} V${H - 40} H110"/><path d="M${W - 110},${H - 40} H${W - 40} V${H - 110}"/></g>
        <g font-family="'SF Mono',ui-monospace,Consolas,monospace" font-size="13" fill="#00f0ff" stroke="none" fill-opacity=".55" letter-spacing="1.5"><text x="${cx + 20}" y="${cy - 336}">N 000°</text><text x="${cx + 340}" y="${cy - 8}">E 090°</text><text x="${cx + 20}" y="${cy + 352}">S 180°</text><text x="${cx - 395}" y="${cy - 8}">W 270°</text></g>
      </svg>
      <div class="sweep" style="--x:${(cx / W * 100).toFixed(2)}%;--y:${(cy / H * 100).toFixed(2)}%"></div>
      <div class="ro tl"><b>SYS://PLANNER</b><span data-h="clock"></span><span data-h="up"></span><span data-h="loc"></span></div>
      <div class="ro br"><span data-h="cpu"></span><div class="bars">${bars}</div><span data-h="net"></span><span data-h="sync"></span></div>
      <div class="scan"></div><div class="vig"></div>`;
    const t0 = Date.now(), set = (k, v) => { const e = bg.querySelector(`[data-h="${k}"]`); if (e) e.textContent = v; };
    const fmt = n => String(n).padStart(2, '0');
    const tickHud = () => {
      const d = new Date(), up = Math.floor((Date.now() - t0) / 1000), p = S.profile;
      set('clock', `T ${fmt(d.getHours())}:${fmt(d.getMinutes())}:${fmt(d.getSeconds())} · ${d.toISOString().slice(0, 10)}`);
      set('up', `UPTIME ${fmt(Math.floor(up / 3600))}:${fmt(Math.floor(up / 60) % 60)}:${fmt(up % 60)}`);
      set('loc', `LOC ${Math.abs(p.lat || 0).toFixed(4)}${(p.lat || 0) >= 0 ? 'N' : 'S'} ${Math.abs(p.lon || 0).toFixed(4)}${(p.lon || 0) >= 0 ? 'E' : 'W'} · ${(p.city || '—').toUpperCase()}`);
      set('cpu', `CPU ${18 + Math.floor(Math.random() * 40)}% · MEM ${52 + Math.floor(Math.random() * 18)}%`);
      set('net', `NET ↑${(Math.random() * 3).toFixed(1)} ↓${(4 + Math.random() * 20).toFixed(1)} MB/s`);
      set('sync', `SYNC ${typeof MODE !== 'undefined' && MODE === 'cloud' ? 'CLOUD ●' : 'LOCAL ●'} OK`);
    };
    tickHud(); const iv = reduced() ? 0 : setInterval(tickHud, 1000);
    return () => clearInterval(iv);
  }
};

/* ---------- neon factory: a top-down automated plant — belts, inserters, assemblers, furnaces, pipes, drones ---------- */
BGS.factory = {
  cls: 'bg-factory', mount(bg) {
    bg.innerHTML = '<canvas></canvas><div class="vig"></div>';
    const c = $('canvas', bg), x = c.getContext('2d'), mob = innerWidth < 760, T = mob ? 22 : 28;
    const TIER = [{ c: '#ffd400', v: 26 }, { c: '#ff2b6a', v: 42 }, { c: '#00f0ff', v: 60 }];        // three belt speeds, px/s
    const ITEM = ['#ffb340', '#00f0ff', '#ff2bd6', '#39ff88', '#a78bfa'];
    const LAB = ['CPU', 'ABAP', 'CHIP', 'RFC', 'IDOC', 'BAPI', 'CDS', 'ALV', 'GPU', 'SQL'];
    let W, H, st, belts, mach, ins, pipes, bots, sprites, R;
    const sprite = col => { const k = document.createElement('canvas'), z = 18; k.width = k.height = z * 2; const g = k.getContext('2d'); g.scale(2, 2); g.shadowColor = col; g.shadowBlur = 6; g.fillStyle = col; g.beginPath(); g.roundRect ? g.roundRect(5, 5, 8, 8, 2) : g.rect(5, 5, 8, 8); g.fill(); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(6.5, 6.5, 3, 2); return k; };
    const build = () => {
      R = bgRand(61); const d = bgDpr(); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
      const Wt = Math.ceil(W / T) + 1, Ht = Math.ceil(H / T) + 1; belts = []; mach = []; ins = []; pipes = []; bots = [];
      sprites = ITEM.map(sprite);
      const rows = []; for (let r = Math.ceil(300 / T); r < Ht + 4; r += 11) rows.push(r);           // first main belt sits below the page header
      const bx = mob ? 2 : 5;
      rows.forEach((r, i) => {
        const tier = TIER[i % 3], dir = i % 2 ? -1 : 1;
        belts.push({ x0: 0, y0: r * T + T / 2, x1: W + T, y1: r * T + T / 2, tier, dir, len: W + T });
        for (let gx = bx; gx < Wt - 2; gx += 8) {
          const up = (gx / 8 + i) % 2 === 0, kind = R() < .22 ? 'furnace' : R() < .1 ? null : 'asm';
          if (kind) {
            const sz = kind === 'asm' ? 3 : 2, my = up ? r - 1 - sz : r + 2, mx = gx + (kind === 'asm' ? 0 : .5);
            mach.push({ kind, x: mx * T, y: my * T, s: sz * T, p: 2.4 + R() * 3, ph: R() * 5, col: ITEM[Math.floor(R() * ITEM.length)], lab: LAB[Math.floor(R() * LAB.length)], fan: .6 + R() * 1.6 });
            ins.push({ x: (gx + 1) * T + T / 2, y: (up ? r - 1 : r + 1) * T + T / 2, up, p: 1.1 + R() * .7, ph: R() * 3, col: ITEM[Math.floor(R() * ITEM.length)] });
          }
          if (i < rows.length - 1 && R() < .55) {                                        // links between this bus and the next one
            const vx = (gx + 5) * T + T / 2, ya = r * T + T / 2, yb = rows[i + 1] * T + T / 2;
            if (R() < .55) belts.push({ x0: vx, y0: ya, x1: vx, y1: yb, tier: TIER[Math.floor(R() * 3)], dir: R() < .5 ? 1 : -1, len: yb - ya, v: true });
            else pipes.push({ pts: [[vx, ya + T], [vx, (ya + yb) / 2], [vx + T * 1.5, (ya + yb) / 2], [vx + T * 1.5, yb - T]], col: R() < .5 ? '#00f0ff' : '#39ff88', ph: R() });
          }
        }
        if (i < rows.length - 1) { const py = (r + 5.5) * T; pipes.push({ pts: [[-T, py], [W * .38, py], [W * .38 + T, py + T], [W + T, py + T]], col: '#ff2bd6', ph: R() }); }
      });
      belts.forEach(b => { b.items = [0, 1].map(() => { const a = []; for (let o = R() * 20; o < b.len; o += 16 + R() * 40) a.push({ o, k: Math.floor(R() * ITEM.length) }); return a; }); });
      const ports = mach.filter(m => m.kind === 'asm'); for (let i = 0; i < (mob ? 4 : 9) && ports.length > 1; i++) { const a = ports[Math.floor(R() * ports.length)]; bots.push({ a, b: ports[Math.floor(R() * ports.length)], t0: -R() * 6, d: 3 + R() * 4, col: R() < .5 ? '#ffb340' : '#00f0ff' }); }
      st = document.createElement('canvas'); st.width = c.width; st.height = c.height; const g = st.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
      /* the floor: concrete tiles with a faint grid and a few hazard stripes */
      g.fillStyle = '#07070d'; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(120,140,255,.05)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= Wt; i++) { g.moveTo(i * T + .5, 0); g.lineTo(i * T + .5, H); } for (let j = 0; j <= Ht; j++) { g.moveTo(0, j * T + .5); g.lineTo(W, j * T + .5); } g.stroke();
      for (let i = 0; i < Wt * Ht * .04; i++) { g.fillStyle = `rgba(255,255,255,${(.01 + R() * .02).toFixed(3)})`; g.fillRect(Math.floor(R() * Wt) * T, Math.floor(R() * Ht) * T, T, T); }
      /* pipes */
      pipes.forEach(p => { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#151827'; g.lineWidth = 9; g.beginPath(); p.pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); g.strokeStyle = p.col + '40'; g.lineWidth = 1.5; g.stroke(); p.pts.forEach(([a, b]) => { g.fillStyle = '#1d2133'; g.beginPath(); g.arc(a, b, 6, 0, 7); g.fill(); g.strokeStyle = p.col + '55'; g.stroke(); }); });
      /* belt beds */
      belts.forEach(b => { const w = T * .78; g.fillStyle = '#10111b'; b.v ? g.fillRect(b.x0 - w / 2, b.y0 - T / 2, w, b.len + T) : g.fillRect(b.x0, b.y0 - w / 2, b.len, w); g.strokeStyle = b.tier.c + '55'; g.lineWidth = 1.5; g.beginPath(); if (b.v) { g.moveTo(b.x0 - w / 2, b.y0 - T / 2); g.lineTo(b.x0 - w / 2, b.y1 + T / 2); g.moveTo(b.x0 + w / 2, b.y0 - T / 2); g.lineTo(b.x0 + w / 2, b.y1 + T / 2); } else { g.moveTo(0, b.y0 - w / 2); g.lineTo(W, b.y0 - w / 2); g.moveTo(0, b.y0 + w / 2); g.lineTo(W, b.y0 + w / 2); } g.stroke(); });
      /* machine bodies */
      mach.forEach(m => {
        const p = 3; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(m.x + p + 4, m.y + p + 5, m.s - p * 2, m.s - p * 2);
        g.fillStyle = m.kind === 'asm' ? '#141726' : '#1a1210'; g.strokeStyle = m.kind === 'asm' ? m.col + '88' : '#ff8a3d88'; g.lineWidth = 1.5; g.beginPath(); g.roundRect ? g.roundRect(m.x + p, m.y + p, m.s - p * 2, m.s - p * 2, 6) : g.rect(m.x + p, m.y + p, m.s - p * 2, m.s - p * 2); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.06)'; g.strokeRect(m.x + p + 4, m.y + p + 4, m.s - p * 2 - 8, m.s - p * 2 - 8);
        if (m.kind === 'asm') { g.font = `700 ${mob ? 8 : 9}px "SF Mono",ui-monospace,Consolas,monospace`; g.fillStyle = m.col + 'aa'; g.textAlign = 'left'; g.fillText(m.lab, m.x + p + 6, m.y + p + 13); }
        for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.fillStyle = '#2a2f45'; g.fillRect(m.x + p + 3 + a * (m.s - p * 2 - 9), m.y + p + 3 + b * (m.s - p * 2 - 9), 3, 3); }
      });
      ins.forEach(n => { g.fillStyle = '#1d2133'; g.strokeStyle = 'rgba(255,212,0,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(n.x, n.y, T * .22, 0, 7); g.fill(); g.stroke(); });
    };
    const along = (b, o, lane) => { const off = (lane ? 1 : -1) * T * .17; return b.v ? [b.x0 + off, b.dir > 0 ? b.y0 + o : b.y1 - o] : [b.dir > 0 ? b.x0 + o : b.x1 - o - T, b.y0 + off]; };
    let last = 0;
    const draw = t => {
      const dt = last ? Math.min(.1, (t - last) / 1000) : 0, s = t / 1000; last = t;
      x.drawImage(st, 0, 0, W, H);
      /* belts: moving chevrons and the items riding on them */
      belts.forEach(b => {
        const sh = (s * b.tier.v) % 14; x.strokeStyle = b.tier.c + '66'; x.lineWidth = 1.6; x.beginPath();
        for (let o = -14 + sh; o < b.len + T; o += 14) { if (b.v) { const y = b.dir > 0 ? b.y0 + o : b.y1 - o, k = b.dir * 3.5; x.moveTo(b.x0 - 5, y - k); x.lineTo(b.x0, y); x.lineTo(b.x0 + 5, y - k); } else { const xx = b.dir > 0 ? b.x0 + o : b.x1 - o - T, k = b.dir * 3.5; x.moveTo(xx - k, b.y0 - 5); x.lineTo(xx, b.y0); x.lineTo(xx - k, b.y0 + 5); } }
        x.stroke();
        b.items.forEach((lane, li) => lane.forEach(it => { it.o += b.tier.v * dt; if (it.o > b.len) it.o -= b.len; const [px, py] = along(b, it.o, li); x.drawImage(sprites[it.k], px - 9, py - 9, 18, 18); }));
      });
      /* pipes: pulses of fluid */
      pipes.forEach(p => { let tot = 0; const seg = p.pts.slice(1).map((q, i) => { const a = p.pts[i], l = Math.hypot(q[0] - a[0], q[1] - a[1]); tot += l; return [a, q, l]; }); for (let k = 0; k < 3; k++) { let u = ((s * .12 + p.ph + k / 3) % 1) * tot; for (const [a, q, l] of seg) { if (u <= l) { const px = a[0] + (q[0] - a[0]) * u / l, py = a[1] + (q[1] - a[1]) * u / l; x.fillStyle = p.col; x.shadowColor = p.col; x.shadowBlur = 8; x.beginPath(); x.arc(px, py, 2.4, 0, 7); x.fill(); x.shadowBlur = 0; break; } u -= l; } } });
      /* machines: progress, spinning fans, furnace fire */
      mach.forEach(m => {
        const cx = m.x + m.s / 2, cy = m.y + m.s / 2;
        if (m.kind === 'asm') {
          const pr = ((s + m.ph) % m.p) / m.p, flash = pr < .08 ? 1 - pr / .08 : 0;
          x.save(); x.translate(cx, cy + 2); x.rotate(s * m.fan * Math.PI); x.strokeStyle = m.col + 'cc'; x.lineWidth = 2.2; x.beginPath(); for (let k = 0; k < 3; k++) { const a = k * 2.094; x.moveTo(0, 0); x.lineTo(Math.cos(a) * T * .42, Math.sin(a) * T * .42); } x.stroke(); x.restore();
          x.fillStyle = '#0b0c14'; x.beginPath(); x.arc(cx, cy + 2, 3.5, 0, 7); x.fill();
          const bw = m.s - 18; x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(m.x + 9, m.y + m.s - 11, bw, 3); x.fillStyle = m.col; x.fillRect(m.x + 9, m.y + m.s - 11, bw * pr, 3);
          if (flash) { x.strokeStyle = m.col; x.globalAlpha = flash; x.shadowColor = m.col; x.shadowBlur = 16; x.lineWidth = 2; x.strokeRect(m.x + 3, m.y + 3, m.s - 6, m.s - 6); x.shadowBlur = 0; x.globalAlpha = 1; }
        } else {
          const f = .55 + .25 * Math.sin(s * 7 + m.ph * 3) + .2 * Math.sin(s * 13.7 + m.ph);
          const gr = x.createRadialGradient(cx, cy, 1, cx, cy, m.s * .42); gr.addColorStop(0, `rgba(255,220,140,${(.9 * f).toFixed(2)})`); gr.addColorStop(.45, `rgba(255,110,40,${(.6 * f).toFixed(2)})`); gr.addColorStop(1, 'rgba(255,60,20,0)');
          x.fillStyle = gr; x.fillRect(m.x + 6, m.y + 6, m.s - 12, m.s - 12);
        }
      });
      /* inserters: swing from the belt to the machine, carrying an item on the way in */
      ins.forEach(n => {
        const ph = ((s + n.ph) % n.p) / n.p, sw = ph < .5 ? ph * 2 : 2 - ph * 2, e = sw * sw * (3 - 2 * sw), base = n.up ? Math.PI / 2 : -Math.PI / 2, a = base + e * Math.PI * (n.up ? -1 : 1) * -1;
        const L1 = T * .78, ex = n.x + Math.cos(a) * L1, ey = n.y + Math.sin(a) * L1;
        x.strokeStyle = '#ffd400'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(n.x, n.y); x.lineTo(ex, ey); x.stroke();
        x.fillStyle = '#2a2f45'; x.beginPath(); x.arc(n.x, n.y, 3, 0, 7); x.fill();
        if (ph < .5) x.drawImage(sprites[ITEM.indexOf(n.col)], ex - 7, ey - 7, 14, 14);
      });
      /* drones flying between assemblers */
      bots.forEach(b => {
        const u = (((s - b.t0) % (b.d * 2)) + b.d * 2) % (b.d * 2) / b.d, k = u < 1 ? u : 2 - u, e = k * k * (3 - 2 * k);
        const ax = b.a.x + b.a.s / 2, ay = b.a.y + b.a.s / 2, bx2 = b.b.x + b.b.s / 2, by2 = b.b.y + b.b.s / 2, px = ax + (bx2 - ax) * e, py = ay + (by2 - ay) * e - Math.sin(e * Math.PI) * 30;
        x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(px + 10, py + 16, 6, 3, 0, 0, 7); x.fill();
        x.fillStyle = '#c9d1ff'; x.beginPath(); x.arc(px, py, 3.8, 0, 7); x.fill();
        x.fillStyle = b.col; x.shadowColor = b.col; x.shadowBlur = 10; x.beginPath(); x.arc(px, py, 1.8, 0, 7); x.fill(); x.shadowBlur = 0;
      });
    };
    build(); const rs = () => { build(); draw(performance.now()); }; addEventListener('resize', rs);
    const stop = bgLoop(draw, mob ? 24 : 30);
    return () => { stop(); removeEventListener('resize', rs); };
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
