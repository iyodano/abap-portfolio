'use strict';
/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => RM.matches;
const sum = (a, f = x => x) => a.reduce((s, x) => s + (+f(x) || 0), 0);
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ================= dates ================= */
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ymk = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const pd = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, 1);
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const tkey = () => ymd(new Date());
const dim = (y, m) => new Date(y, m + 1, 0).getDate();
const doy = d => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(d.getFullYear(), 0, 1)) / 864e5) + 1;
const diy = y => ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) ? 366 : 365;
const daysBetween = (a, b) => Math.round((pd(ymd(b)) - pd(ymd(a))) / 864e5);
const weekStartOf = d => { const ws = S.profile.weekStart ?? 1; const x = new Date(d); x.setHours(0, 0, 0, 0); return addDays(x, -((x.getDay() - ws + 7) % 7)); };
const isoWeek = d => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y0) / 864e5 + 1) / 7); };
let LOC = 'en-GB';
const fd = (d, o) => new Intl.DateTimeFormat(LOC, o).format(typeof d === 'string' ? pd(d) : d);
const fTime = d => fd(new Date(d), { hour: '2-digit', minute: '2-digit', hour12: false });
const wdNames = () => { const ws = S.profile.weekStart ?? 1, base = new Date(2023, 0, 1); return Array.from({ length: 7 }, (_, i) => cap(fd(addDays(base, (ws + i) % 7), { weekday: 'short' }).replace('.', ''))); };
const dayName = (w, style = 'long') => fd(addDays(new Date(2023, 0, 1), w), { weekday: style });   // 2023-01-01 was a Sunday
const relDay = key => {
  const n = daysBetween(today(), pd(key));
  if (n === 0) return L('Today', 'Hoy'); if (n === 1) return L('Tomorrow', 'Mañana'); if (n === -1) return L('Yesterday', 'Ayer');
  if (n > 1 && n < 7) return cap(fd(key, { weekday: 'long' }));
  const y = pd(key).getFullYear() !== today().getFullYear();
  return cap(fd(key, { weekday: 'short', day: 'numeric', month: 'short', ...(y ? { year: 'numeric' } : {}) }));
};
/* "Today", "Tomorrow", "In 3 days", "5 days ago": for a chip next to a full date */
const relNear = key => { const n = daysBetween(today(), pd(key)); return Math.abs(n) < 2 ? relDay(key) : n > 0 ? L(`In ${n} days`, `En ${n} días`) : L(`${-n} days ago`, `Hace ${-n} días`); };
const ago = ts => { const s = (Date.now() - ts) / 1000; if (s < 60) return L('just now', 'ahora mismo'); if (s < 3600) return L(Math.floor(s / 60) + 'm ago', 'hace ' + Math.floor(s / 60) + ' min'); if (s < 86400) return L(Math.floor(s / 3600) + 'h ago', 'hace ' + Math.floor(s / 3600) + ' h'); const d = Math.floor(s / 86400); return d === 1 ? L('yesterday', 'ayer') : L(d + 'd ago', 'hace ' + d + ' d'); };
const dur = ms => { const m = Math.round(ms / 60000); const h = Math.floor(m / 60); return h ? `${h}h ${pad(m % 60)}m` : `${m}m`; };
const hms = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`; };

/* ================= numbers ================= */
const money = (v, dec = 0) => { try { return new Intl.NumberFormat(LOC, { style: 'currency', currency: S.profile.currency || 'EUR', maximumFractionDigits: dec, minimumFractionDigits: dec }).format(v); } catch { return (+v).toFixed(dec); } };
const num = (v, dec = 0) => new Intl.NumberFormat(LOC, { maximumFractionDigits: dec, minimumFractionDigits: dec }).format(v);
const FMT = { int: v => num(Math.round(v)), dec1: v => num(v, 1), pct: v => Math.round(v) + '%', money: v => money(v), money2: v => money(v, 2), kg: v => num(v, 1) + ' kg', hm: v => dur(v) };

/* ================= icons ================= */
const IC = {
  code: '<path d="m8.5 7.5-4.5 4.5 4.5 4.5M15.5 7.5l4.5 4.5-4.5 4.5M13.4 5.5l-2.8 13"/>',
  logo: '<path d="M4 17.5h16"/><path d="M7 17.5a5 5 0 0 1 10 0"/><path d="M12 5v3M5.6 8.6l2 2M18.4 8.6l-2 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.4-3.8 4.3-5.7 7.5-5.7s6.1 1.9 7.5 5.7"/>',
  home: '<path d="M4 10.2 12 4l8 6.2V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
  work: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  wallet: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H17a1 1 0 0 1 1 1v2"/><rect x="4" y="8" width="16.5" height="11.5" rx="2.5"/><circle cx="16.3" cy="13.75" r="1.2" fill="currentColor" stroke="none"/>',
  coins: '<ellipse cx="12" cy="6.5" rx="7" ry="2.8"/><path d="M5 6.5v5c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8v-5"/><path d="M5 11.5v5c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8v-5"/>',
  gym: '<path d="M7 7v10M17 7v10M4 9.5v5M20 9.5v5M7 12h10"/>',
  settings: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  cl: '<path d="m15 6-6 6 6 6"/>', cr: '<path d="m9 6 6 6-6 6"/>', cd: '<path d="m6 9 6 6 6-6"/>', cu: '<path d="m6 15 6-6 6 6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  play: '<path d="M8 5.8v12.4a.8.8 0 0 0 1.2.7l9.9-6.2a.8.8 0 0 0 0-1.4L9.2 5.1A.8.8 0 0 0 8 5.8z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6.5" y="5.5" width="3.6" height="13" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.9" y="5.5" width="3.6" height="13" rx="1.2" fill="currentColor" stroke="none"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4"/>',
  trash: '<path d="M4.5 7h15M10 4h4M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4l.8-12M10 11v6M14 11v6"/>',
  edit: '<path d="M14.5 5.5l4 4M4 20l1-4.5L16 4.5a1.8 1.8 0 0 1 2.5 0l1 1a1.8 1.8 0 0 1 0 2.5L8.5 19z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  flame: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.4-5.4 3.6-8.3.4 2 1.4 3.2 2.6 3.8C12 7 13 4.6 15.2 3c-.4 3 3.3 5.6 3.3 10.4C18.5 18 15.9 21 12 21z"/>',
  drop: '<path d="M12 3.5s6 6.3 6 10.6A6 6 0 0 1 6 14.1C6 9.8 12 3.5 12 3.5z" fill="currentColor"/>',
  quote: '<path d="M10 6.5C6.6 7.4 5 9.9 5 13.3V18h5v-5H7.5c0-2 .9-3.4 3-4.1zM19 6.5c-3.4.9-5 3.4-5 6.8V18h5v-5h-2.5c0-2 .9-3.4 3-4.1z" fill="currentColor" stroke="none"/>',
  spark: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9-1.9 5.1-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  heartf: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" fill="currentColor"/>',
  flag: '<path d="M5 21V4.5M5 4.5h11l-2 4 2 4H5"/>',
  tag: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.3 6.3a1.5 1.5 0 0 1-2.1 0z"/><circle cx="8" cy="8" r="1.3"/>',
  queue: '<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"/>',
  board: '<rect x="3.5" y="4" width="4.6" height="16" rx="1.5"/><rect x="9.7" y="4" width="4.6" height="10.5" rx="1.5"/><rect x="15.9" y="4" width="4.6" height="13" rx="1.5"/>',
  grip: '<circle cx="9" cy="6.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="6.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="17.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="17.5" r="1.2" fill="currentColor" stroke="none"/>',
  arrow: '<path d="M7 17 17 7M8.5 7H17v8.5"/>', right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  ban: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
  bug: '<rect x="7.5" y="8" width="9" height="12" rx="4.5"/><path d="M12 11v9M9.5 5.5l1 2.5M14.5 5.5l-1 2.5M4 13.5h3.5M16.5 13.5H20M5 8.5l2.7 1.8M19 8.5l-2.7 1.8M5 19l2.7-1.8M19 19l-2.7-1.8"/>',
  req: '<path d="M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3.5V8h4.5M9 12.5h6M9 16h4"/>',
  ticket: '<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5v2a2.5 2.5 0 0 0 0 5v2a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5v-2a2.5 2.5 0 0 0 0-5z"/><path d="M14.5 6.5v11" stroke-dasharray="1.8 2.2"/>',
  task: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="m8.5 12.2 2.4 2.4 4.6-4.8"/>',
  down: '<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14"/>', upl: '<path d="M12 15.5V4.5m0 0L7.5 9M12 4.5 16.5 9M5 19.5h14"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  trend: '<path d="m3.5 16.5 5.5-5.5 4 4 7.5-7.5M15 7.5h5.5V13"/>',
  bank: '<path d="M3.5 9 12 4.5 20.5 9M5.5 10.5v7M10 10.5v7M14 10.5v7M18.5 10.5v7M3.5 20h17"/>',
  candles: '<path d="M8 3.5v3.5M8 16v4.5M16 5.5v3M16 15.5v3"/><rect x="5.5" y="7" width="5" height="9" rx="1.2"/><rect x="13.5" y="8.5" width="5" height="7" rx="1.2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
  cloud: '<path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.5 11a3.75 3.75 0 0 0 .5 7.5z"/>',
  pcloud: '<path d="M8 3.5v1.5M3.6 5.6l1 1M2.5 10H4M12.4 5.6l-1 1"/><path d="M5.3 12.6A3.5 3.5 0 1 1 11 8.4"/><path d="M9.5 20h8a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 9 13a3.5 3.5 0 0 0 .5 7z"/>',
  pmoon: '<path d="M11 5.2A4 4 0 0 0 5.4 11a4.3 4.3 0 0 1-2-.4A5.5 5.5 0 0 1 11 3.4z"/><path d="M9.5 20h8a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 9 13a3.5 3.5 0 0 0 .5 7z"/>',
  rain: '<path d="M7 15h10.5a3.6 3.6 0 0 0 .6-7.15A5.5 5.5 0 0 0 6.6 8.3 3.4 3.4 0 0 0 7 15z"/><path d="M8.5 18l-1 2.5M12.5 18l-1 2.5M16.5 18l-1 2.5"/>',
  snow: '<path d="M7 15h10.5a3.6 3.6 0 0 0 .6-7.15A5.5 5.5 0 0 0 6.6 8.3 3.4 3.4 0 0 0 7 15z"/><path d="M8.5 18.5h.01M12 20.5h.01M15.5 18.5h.01" stroke-width="2.6"/>',
  storm: '<path d="M7 15h10.5a3.6 3.6 0 0 0 .6-7.15A5.5 5.5 0 0 0 6.6 8.3 3.4 3.4 0 0 0 7 15z"/><path d="m12.5 15.5-2 3.2h3l-2 3.3"/>',
  fog: '<path d="M4 9h16M6 13h12M4 17h16"/>',
  sunrise: '<path d="M12 3v5M9.5 5.5 12 3l2.5 2.5M4.9 11.9l1.4 1.4M17.7 13.3l1.4-1.4M2.5 18.5h19M7.5 18.5a4.5 4.5 0 0 1 9 0"/>',
  sunset: '<path d="M12 8V3M9.5 5.5 12 8l2.5-2.5M4.9 11.9l1.4 1.4M17.7 13.3l1.4-1.4M2.5 18.5h19M7.5 18.5a4.5 4.5 0 0 1 9 0"/>',
  wind: '<path d="M3 9h11.5a2.5 2.5 0 1 0-2.5-2.5M3 13h15.5a2.5 2.5 0 1 1-2.5 2.5M3 17h7"/>',
  more: '<circle cx="6" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.3" fill="currentColor" stroke="none"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  repeat: '<path d="M17 3.5 20 6.5l-3 3M4 11.5v-1a4 4 0 0 1 4-4h12M7 20.5l-3-3 3-3M20 12.5v1a4 4 0 0 1-4 4H4"/>',
  note: '<rect x="5" y="4" width="14" height="16" rx="2.5"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>',
  leaf: '<path d="M5 19c0-8.5 5.2-13.6 14-14-.4 8.8-5.5 14-14 14z"/><path d="M5 19l7.5-7.5"/>',
  nophone: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2M3.5 3.5l17 17"/>',
  stretch: '<circle cx="12" cy="4.5" r="1.8"/><path d="M4.5 9.5 12 11l7.5-1.5M12 11v4.5M12 15.5 8.5 21M12 15.5l3.5 5.5"/>',
  run: '<circle cx="15" cy="4.5" r="1.8"/><path d="M7.5 21l3.2-5.6 3.3 2.6v3.5M6 11.6l3.4-3.4 4.2 1.1 2.4 3.3 3 .6M10.7 15.4l1.6-6"/>',
  pen: '<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z"/><path d="M13.5 7l3 3"/>',
  book: '<path d="M5 5.5A1.5 1.5 0 0 1 6.5 4H19v14H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/>',
  bolt: '<path d="M13 3 5 13.5h6.5L10.5 21 19 10.5h-6.5z"/>',
  scale: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9.5a4 4 0 0 1 6 0l-2 2.5h-2z"/>',
  trophy: '<path d="M8 4.5h8v5a4 4 0 0 1-8 0zM8 6.5H5a3 3 0 0 0 3 4M16 6.5h3a3 3 0 0 1-3 4M12 13.5V17M8.5 20h7M9.5 17h5v3h-5z"/>',
  cmd: '<path d="M9 6.5A2.5 2.5 0 1 0 6.5 9H9zM9 9v6M15 9H9M15 6.5A2.5 2.5 0 1 1 17.5 9H15zM15 9v6M9 15H6.5A2.5 2.5 0 1 0 9 17.5zM15 15h2.5a2.5 2.5 0 1 1-2.5 2.5z"/>',
  flask: '<path d="M9.5 3.5h5M10.5 3.5v5.4l-4.9 8.4a2 2 0 0 0 1.7 3h9.4a2 2 0 0 0 1.7-3l-4.9-8.4V3.5"/><path d="M7.6 14.5h8.8"/>',
  pin: '<path d="M9 3.5h6l-1 6.2 3.5 3.3h-11L10 9.7z"/><path d="M12 13v7.5"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2H4.5zM10 20.5a2 2 0 0 0 4 0"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>',
  inbox: '<path d="M4 13.5 6.5 5h11L20 13.5V19H4z"/><path d="M4 13.5h4.5l1 2h5l1-2H20"/>',
  file: '<path d="M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3.5V8h4.5"/>',
  img: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.7"/><path d="m4.5 17.5 4.6-4.6a1 1 0 0 1 1.4 0l3 3 2-2a1 1 0 0 1 1.4 0l3.6 3.6"/>',
  expand: '<path d="M14.5 4.5h5v5M9.5 19.5h-5v-5M19.5 4.5 13.5 10.5M4.5 19.5l6-6"/>',
  hl: '<path d="m8.5 13.5 7-7 3 3-7 7z"/><path d="m8.5 13.5-1.5 4.5h4.5l.5-1.5"/><path d="M4 20.5h9"/>',
  eraser: '<path d="M9 20h11"/><path d="m4.6 15.2 9.6-9.6a2 2 0 0 1 2.8 0l2.4 2.4a2 2 0 0 1 0 2.8L11.6 18.6a2 2 0 0 1-1.4.6H8.5a2 2 0 0 1-1.4-.6z"/><path d="m9.5 10.3 5.2 5.2"/>',
  undo: '<path d="M9 7 4.5 11.5 9 16"/><path d="M4.5 11.5H15a4.5 4.5 0 0 1 0 9h-3"/>',
  redo: '<path d="m15 7 4.5 4.5L15 16"/><path d="M19.5 11.5H9a4.5 4.5 0 0 0 0 9h3"/>',
  lines: '<path d="M5 7h14M5 12h14M5 17h14"/>',
  grid: '<path d="M4.5 4.5h15v15h-15zM4.5 9.5h15M4.5 14.5h15M9.5 4.5v15M14.5 4.5v15"/>',
  hand: '<path d="M9 12V5.5a1.5 1.5 0 0 1 3 0V11M12 10.5V4.5a1.5 1.5 0 0 1 3 0V11M15 10.5V6.5a1.5 1.5 0 0 1 3 0V14a6.5 6.5 0 0 1-6.5 6.5h-.6a6 6 0 0 1-4.6-2.2l-2.6-3.4a1.6 1.6 0 0 1 2.4-2.1L9 15"/>',
};
const ic = (n, s = 18, cls = '', sw = 1.8) => `<svg class="i ${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;

/* ================= motion ================= */
const EASE = {
  out3: t => 1 - Math.pow(1 - t, 3),
  inOut3: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  out4: t => 1 - Math.pow(1 - t, 4),
};
const CB = 'cubic-bezier(.22,1,.36,1)';
/* tween one numeric key on an object, like gsap.to(obj,{key}) */
function tweenKey(obj, key, to, ms, ease, onUpdate) {
  obj._tw = obj._tw || {};
  if (obj._tw[key]) cancelAnimationFrame(obj._tw[key]);
  const from = obj[key], t0 = performance.now();
  if (reduced() || ms <= 0) { obj[key] = to; onUpdate(); return; }
  const step = now => {
    const p = clamp((now - t0) / ms, 0, 1);
    obj[key] = from + (to - from) * ease(p);
    onUpdate();
    if (p < 1) obj._tw[key] = requestAnimationFrame(step); else delete obj._tw[key];
  };
  obj._tw[key] = requestAnimationFrame(step);
}
/* the reference "slidePill": the leading edge travels fast (0.36s power3.out), the trailing edge follows (0.55s power3.inOut) */
function slidePill(pill, target, axis = 'y', instant = false) {
  if (!pill || !target) return;
  const box = pill.parentElement, br = box.getBoundingClientRect(), tr = target.getBoundingClientRect();
  const to = { t: tr.top - br.top, b: tr.bottom - br.top, l: tr.left - br.left, r: tr.right - br.left };
  const st = pill._st || (pill._st = { ...to });
  const paint = () => {
    pill.style.transform = `translate(${st.l}px,${st.t}px)`;
    pill.style.width = Math.max(0, st.r - st.l) + 'px';
    pill.style.height = Math.max(0, st.b - st.t) + 'px';
  };
  if (instant || !pill._ready) { Object.assign(st, to); pill._ready = true; if (st._tw) Object.values(st._tw).forEach(cancelAnimationFrame); st._tw = {}; paint(); return; }
  const [A, B] = axis === 'y' ? ['t', 'b'] : ['l', 'r'];
  const [C, D] = axis === 'y' ? ['l', 'r'] : ['t', 'b'];
  const fwd = to[A] > st[A];
  const [lead, trail] = fwd ? [B, A] : [A, B];
  tweenKey(st, lead, to[lead], 360, EASE.out3, paint);
  tweenKey(st, trail, to[trail], 550, EASE.inOut3, paint);
  tweenKey(st, C, to[C], 360, EASE.out3, paint);
  tweenKey(st, D, to[D], 360, EASE.out3, paint);
}
/* split a heading into masked letters that rise in with a blur */
function revealText(el, delay = 0) {
  if (!el || el.dataset.split) return;
  const txt = el.textContent; el.dataset.split = 1; el.classList.add('rv'); el.setAttribute('aria-label', txt);
  el.innerHTML = txt.split(/(\s+)/).map(w => /^\s+$/.test(w) ? ' ' : `<span class="w" aria-hidden="true">${[...w].map(c => `<span class="c">${esc(c)}</span>`).join('')}</span>`).join('');
  if (reduced()) return;
  $$('.c', el).forEach((c, i) => c.animate([
    { transform: 'translateY(105%)', filter: 'blur(8px)', opacity: 0 },
    { transform: 'none', filter: 'blur(0)', opacity: 1 }
  ], { duration: 720, delay: delay + i * 22, easing: CB, fill: 'backwards' }));
}
function countUp(el, delay = 0) {
  const to = parseFloat(el.dataset.count); const f = FMT[el.dataset.fmt || 'int'] || FMT.int;
  if (isNaN(to)) return; if (reduced()) { el.textContent = f(to); return; }
  const t0 = performance.now() + delay; el.textContent = f(0);
  const step = now => { const p = clamp((now - t0) / 1000, 0, 1); el.textContent = f(to * EASE.out4(p)); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
/* staged entrance for a freshly rendered page */
function enter(root) {
  root.querySelectorAll('[data-reveal]').forEach(h => revealText(h, 40));
  if (reduced()) { root.querySelectorAll('[data-count]').forEach(e => countUp(e)); return; }
  const cards = $$('.card, [data-in]', root).filter(c => !c.parentElement.closest('.card,[data-in]'));
  cards.forEach((c, i) => c.animate([
    { opacity: 0, transform: 'translateY(18px) scale(.985)', filter: 'blur(10px)' },
    { opacity: 1, transform: 'none', filter: 'blur(0)' }
  ], { duration: 760, delay: 140 + Math.min(i, 14) * 55, easing: CB, fill: 'backwards' }));
  const base = 260;
  $$('.tk', root).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: base + Math.min(i, 18) * 40, easing: CB, fill: 'backwards' }));
  root.querySelectorAll('[data-count]').forEach(e => countUp(e, base + 80));
  growBars(root, base + 140);
  $$('[data-cell]', root).forEach(c => {
    const [r, k] = c.dataset.cell.split(',').map(Number);
    c.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: base + 120 + (r + k) * 14, easing: CB, fill: 'backwards' });
  });
  $$('[data-draw]', root).forEach(p => drawPath(p, base + 200));
  $$('[data-ring]', root).forEach(r => ringIn(r, base + 160));
}
function growBars(root, delay = 0) {
  if (reduced()) return;
  $$('.bar>i', root).forEach((b, i) => b.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 900, delay: delay + Math.min(i, 20) * 30, easing: CB, fill: 'backwards' }));
  $$('[data-grow]', root).forEach((b, i) => b.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 850, delay: delay + i * 35, easing: CB, fill: 'backwards' }));
}
function drawPath(p, delay = 0) {
  if (reduced() || !p.getTotalLength) return;
  const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
  p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 1200, delay, easing: CB, fill: 'forwards' }).onfinish = () => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; };
}
function ringIn(c, delay = 0) {
  const to = parseFloat(c.dataset.ring); const L = parseFloat(c.getAttribute('stroke-dasharray'));
  if (reduced()) return;
  c.animate([{ strokeDashoffset: L }, { strokeDashoffset: to }], { duration: 1100, delay, easing: CB, fill: 'backwards' });
}
/* FLIP: animate keyed elements from their old place to their new place across a re-render */
function flip(container, mutate) {
  const els = $$('[data-flip]', container);
  const first = new Map(els.map(e => [e.dataset.flip, e.getBoundingClientRect()]));
  mutate();
  if (reduced()) return;
  $$('[data-flip]', container).forEach(e => {
    const f = first.get(e.dataset.flip), l = e.getBoundingClientRect();
    if (!f) { e.animate([{ opacity: 0, transform: 'scale(.94)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 520, easing: CB }); return; }
    const dx = f.left - l.left, dy = f.top - l.top;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 620, easing: CB });
  });
}
function ripple(el, e) {
  if (reduced()) return;
  const r = el.getBoundingClientRect(), s = Math.max(r.width, r.height);
  const d = document.createElement('span'); d.className = 'ripple';
  d.style.cssText = `width:${s}px;height:${s}px;left:${(e?.clientX ?? r.left + r.width / 2) - r.left - s / 2}px;top:${(e?.clientY ?? r.top + r.height / 2) - r.top - s / 2}px`;
  el.appendChild(d); setTimeout(() => d.remove(), 650);
}
/* local date-time as used by <input type="datetime-local">: 2026-11-30T18:05 */
const localISO = d => `${ymd(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
