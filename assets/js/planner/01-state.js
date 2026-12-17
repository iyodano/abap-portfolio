/* ================= quotes (Spanish letters; English translations mine) =================
   en: English text · es: original (Spanish, or Latin for Seneca) · esT: Spanish text when the original isn't Spanish
   a/aes: author (English / Spanish name) · w/wes: work (English / Spanish title) */
const QUOTES = [
  { en: 'Each of us is the maker of our own fortune.', es: 'Cada uno es artífice de su ventura.', a: 'Miguel de Cervantes', w: 'Don Quixote', wes: 'Don Quijote' },
  { en: 'No one is worth more than another unless they do more than another.', es: 'No es un hombre más que otro si no hace más que otro.', a: 'Miguel de Cervantes', w: 'Don Quixote', wes: 'Don Quijote' },
  { en: 'Where one door closes, another one opens.', es: 'Donde una puerta se cierra, otra se abre.', a: 'Miguel de Cervantes', w: 'Don Quixote', wes: 'Don Quijote' },
  { en: 'Patience, and shuffle the cards.', es: 'Paciencia y barajar.', a: 'Miguel de Cervantes', w: 'Don Quixote', wes: 'Don Quijote' },
  { en: 'Diligence is the mother of good fortune.', es: 'La diligencia es madre de la buena ventura.', a: 'Miguel de Cervantes', w: 'Don Quixote', wes: 'Don Quijote' },
  { en: 'Whoever reads a lot and walks a lot, sees a lot and knows a lot.', es: 'El que lee mucho y anda mucho, ve mucho y sabe mucho.', a: 'Miguel de Cervantes', w: 'Don Quixote', wes: 'Don Quijote' },
  { en: 'Freedom, Sancho, is one of the most precious gifts that heaven ever gave to us.', es: 'La libertad, Sancho, es uno de los más preciosos dones que a los hombres dieron los cielos.', a: 'Miguel de Cervantes', w: 'Don Quixote', wes: 'Don Quijote' },
  { en: 'Trust in time, which often brings sweet endings to many bitter difficulties.', es: 'Confía en el tiempo, que suele dar dulces salidas a muchas amargas dificultades.', a: 'Miguel de Cervantes', w: '' },
  { en: 'Traveller, there is no road; the road is made by walking.', es: 'Caminante, no hay camino, se hace camino al andar.', a: 'Antonio Machado', w: 'Campos de Castilla' },
  { en: 'Slowly, and in a fair hand: doing things well matters more than doing them.', es: 'Despacito y buena letra: el hacer las cosas bien importa más que el hacerlas.', a: 'Antonio Machado', w: 'Proverbios y cantares' },
  { en: 'In matters of culture and knowledge, you only lose what you keep; you only gain what you give.', es: 'En cuestiones de cultura y de saber, sólo se pierde lo que se guarda; sólo se gana lo que se da.', a: 'Antonio Machado', w: '' },
  { en: 'Good things, when brief, are twice as good.', es: 'Lo bueno, si breve, dos veces bueno.', a: 'Baltasar Gracián', w: 'The Art of Worldly Wisdom', wes: 'Oráculo manual y arte de prudencia' },
  { en: 'A person of great peace is a person of long life.', es: 'Hombre de gran paz, hombre de mucha vida.', a: 'Baltasar Gracián', w: 'The Art of Worldly Wisdom', wes: 'Oráculo manual y arte de prudencia' },
  { en: 'Even in dreams, doing good is never wasted.', es: 'Aun en sueños no se pierde el hacer bien.', a: 'Pedro Calderón de la Barca', w: 'Life Is a Dream', wes: 'La vida es sueño' },
  { en: 'I am myself and my circumstance, and if I do not save it, I do not save myself.', es: 'Yo soy yo y mi circunstancia, y si no la salvo a ella no me salvo yo.', a: 'José Ortega y Gasset', w: 'Meditations on Quixote', wes: 'Meditaciones del Quijote' },
  { en: 'To be surprised, to wonder, is to begin to understand.', es: 'Sorprenderse, extrañarse, es comenzar a entender.', a: 'José Ortega y Gasset', w: 'The Revolt of the Masses', wes: 'La rebelión de las masas' },
  { en: 'Anyone can, if they set their mind to it, be the sculptor of their own brain.', es: 'Todo hombre puede ser, si se lo propone, escultor de su propio cerebro.', a: 'Santiago Ramón y Cajal', w: '' },
  { en: 'Let us strive to be parents of our future rather than children of our past.', es: 'Procuremos más ser padres de nuestro porvenir que hijos de nuestro pasado.', a: 'Miguel de Unamuno', w: '' },
  { en: 'Don’t run, go slowly: the only place you have to reach is yourself.', es: 'No corras, ve despacio, que adonde tienes que ir es a ti solo.', a: 'Juan Ramón Jiménez', w: '' },
  { en: 'Let nothing disturb you, let nothing frighten you; all things pass.', es: 'Nada te turbe, nada te espante; todo se pasa.', a: 'Teresa of Ávila', aes: 'Santa Teresa de Jesús', w: '' },
  { en: 'As long as there is a mystery for mankind, there will be poetry.', es: 'Mientras haya un misterio para el hombre, ¡habrá poesía!', a: 'Gustavo Adolfo Bécquer', w: 'Rimas' },
  { en: 'It is not that we have little time, but that we waste much of it.', es: 'Non exiguum temporis habemus, sed multum perdidimus.', esT: 'No es que tengamos poco tiempo, sino que perdemos mucho.', a: 'Seneca of Córdoba', aes: 'Séneca', w: 'On the Shortness of Life', wes: 'Sobre la brevedad de la vida' },
  { en: 'While we postpone, life slips by.', es: 'Dum differtur vita transcurrit.', esT: 'Mientras se aplaza, la vida pasa.', a: 'Seneca of Córdoba', aes: 'Séneca', w: 'Letters to Lucilius', wes: 'Cartas a Lucilio' },
];

/* ================= taxonomies (n: English, es: Spanish) ================= */
const PRI = { 1: { n: 'Critical', es: 'Crítica', s: 'P1', c: 'var(--red)' }, 2: { n: 'High', es: 'Alta', s: 'P2', c: 'var(--orange)' }, 3: { n: 'Medium', es: 'Media', s: 'P3', c: 'var(--yellow)' }, 4: { n: 'Low', es: 'Baja', s: 'P4', c: 'var(--gray)' } };
const TYPES = { ticket: { n: 'Ticket', es: 'Ticket', p: 'TCK', ic: 'ticket' }, req: { n: 'Requirement', es: 'Requisito', p: 'REQ', ic: 'req' }, bug: { n: 'Bug', es: 'Bug', p: 'BUG', ic: 'bug' }, task: { n: 'Task', es: 'Tarea', p: 'TSK', ic: 'task' } };
/* colours a person can give their tickets: one named colour per kind of work (e.g. "FM" blue, "Report" orange) */
const LCOLS = ['#0A84FF', '#64D2FF', '#63E6BE', '#30D158', '#FFD60A', '#FF9F0A', '#FF6B4A', '#FF375F', '#BF5AF2', '#7D7AFF', '#AC8E68', '#8E8E93'];
const labById = id => id ? (S.work.labels || []).find(l => l.id === id) : null;
const STATUS = { doing: { n: 'In progress', es: 'En curso', ic: 'play' }, test: { n: 'In test', es: 'En test', ic: 'flask' }, blocked: { n: 'Blocked', es: 'Bloqueado', ic: 'ban' }, todo: { n: 'Up next', es: 'En cola', ic: 'inbox' }, done: { n: 'Done', es: 'Hecho', ic: 'check' } };
const EXP = [
  { k: 'housing', n: 'Housing', es: 'Vivienda', c: '#5E5CE6' }, { k: 'groceries', n: 'Groceries', es: 'Supermercado', c: '#30D158' }, { k: 'eating', n: 'Eating out', es: 'Comer fuera', c: '#FF9F0A' },
  { k: 'transport', n: 'Transport', es: 'Transporte', c: '#64D2FF' }, { k: 'bills', n: 'Bills & utilities', es: 'Facturas y suministros', c: '#0A84FF' }, { k: 'subs', n: 'Subscriptions', es: 'Suscripciones', c: '#BF5AF2' },
  { k: 'health', n: 'Health & gym', es: 'Salud y gym', c: '#FF375F' }, { k: 'shopping', n: 'Shopping', es: 'Compras', c: '#FFD60A' }, { k: 'leisure', n: 'Leisure', es: 'Ocio', c: '#FF6482' },
  { k: 'travel', n: 'Travel', es: 'Viajes', c: '#40C8E0' }, { k: 'other', n: 'Other', es: 'Otros', c: '#8E8E93' }];
const INC = [{ k: 'salary', n: 'Salary', es: 'Nómina', c: '#30D158' }, { k: 'freelance', n: 'Freelance', es: 'Freelance', c: '#64D2FF' }, { k: 'gift', n: 'Gifts', es: 'Regalos', c: '#FF9F0A' }, { k: 'otherinc', n: 'Other income', es: 'Otros ingresos', c: '#8E8E93' }];
const CAT = Object.fromEntries([...EXP, ...INC].map(c => [c.k, c]));
const WTYPES = ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Full body', 'Cardio', 'Mobility', 'Rest'];   // stored in English, shown with wt()
const WT_ES = { Push: 'Empuje', Pull: 'Tirón', Legs: 'Pierna', Upper: 'Tren superior', Lower: 'Tren inferior', 'Full body': 'Cuerpo completo', Cardio: 'Cardio', Mobility: 'Movilidad', Rest: 'Descanso' };
const wt = t => L(t, WT_ES[t] || t);
const GYM_DEF = () => WTYPES.filter(t => t !== 'Rest').map(n => ({ n, c: WCOL[n] }));
const gymTypes = () => (S.gym.types && S.gym.types.length ? S.gym.types : GYM_DEF());
const wcol = t => gymTypes().find(x => x.n === t)?.c || WCOL[t] || '#8E8E93';
const WCOL = { Push: '#FF9F0A', Pull: '#0A84FF', Legs: '#BF5AF2', Upper: '#FF375F', Lower: '#5E5CE6', 'Full body': '#64D2FF', Cardio: '#30D158', Mobility: '#FFD60A', Rest: '#8E8E93' };
const ACCENTS = {
  green: ['#30D158', '48,209,88', '#03140a'], mint: ['#66D4CF', '102,212,207', '#032220'], teal: ['#64D2FF', '100,210,255', '#04202b'], blue: ['#0A84FF', '10,132,255', '#ffffff'],
  indigo: ['#7D7AFF', '125,122,255', '#0b0a2a'], purple: ['#BF5AF2', '191,90,242', '#1a0626'], pink: ['#FF375F', '255,55,95', '#ffffff'], red: ['#FF453A', '255,69,58', '#ffffff'],
  orange: ['#FF9F0A', '255,159,10', '#2a1700'], yellow: ['#FFD60A', '255,214,10', '#2a2200'], gold: ['#E8C268', '232,194,104', '#2a1f00'], silver: ['#D1D1D6', '209,209,214', '#111114'],
  matrix: ['#00FF41', '0,255,65', '#002a0b'], lime: ['#B6FF3B', '182,255,59', '#1a2600'], cyan: ['#00F0FF', '0,240,255', '#00262a'], magenta: ['#FF2BD6', '255,43,214', '#2a0024'],
  volt: ['#7CFFCB', '124,255,203', '#002a1c'], sunset: ['#FF6B35', '255,107,53', '#2a0d00'],
};
const ACC_NEON = ['matrix', 'lime', 'cyan', 'magenta', 'volt', 'sunset'];
const ACC_NAME = { green: ['Green', 'Verde'], mint: ['Mint', 'Menta'], teal: ['Sky', 'Celeste'], blue: ['Blue', 'Azul'], indigo: ['Indigo', 'Índigo'], purple: ['Purple', 'Morado'], pink: ['Pink', 'Rosa'], red: ['Red', 'Rojo'], orange: ['Orange', 'Naranja'], yellow: ['Yellow', 'Amarillo'], gold: ['Gold', 'Oro'], silver: ['Silver', 'Plata'], matrix: ['Matrix green', 'Verde Matrix'], lime: ['Acid lime', 'Lima ácida'], cyan: ['Neon cyan', 'Cian neón'], magenta: ['Neon magenta', 'Magenta neón'], volt: ['Volt', 'Voltio'], sunset: ['Neon sunset', 'Atardecer neón'] };
/* any #rrggbb works too: the text on top goes dark or light depending on how bright the colour is */
function accentOf(v) {
  if (ACCENTS[v]) return ACCENTS[v];
  const m = /^#([0-9a-f]{6})$/i.exec(v || ''); if (!m) return ACCENTS.green;
  const n = parseInt(m[1], 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
  const lin = c => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }, lum = .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
  return [v, `${r},${g},${b}`, lum > .18 ? '#0b0b0f' : '#ffffff'];
}

/* ================= habits =================
   S.habits = [{ id, n, t: how much a day (1 = a simple yes/no), u: unit ('pages'), c: colour, ic: icon,
                 days: the weekdays it's on, 0 = Sunday (none = every day) }]
   S.habitLog[day][id] = how much was done (1 for a yes/no habit); S.habitFix[day][id] = 1 when a missed day was mended
   with one of the month's two passes, so one slip doesn't break a streak. */
const HAB_DEF = () => LANG === 'es'
  ? [['Meditar'], ['Ejercicio'], ['Leer', 20, 'páginas'], ['Sin móvil antes de las 9'], ['Madrugar'], ['Beber agua', 8, 'vasos']]
  : [['Meditate'], ['Exercise'], ['Read', 20, 'pages'], ['No phone before 9'], ['Wake up early'], ['Drink water', 8, 'glasses']];
const HAB_COLS = ['#30D158', '#FF9F0A', '#64D2FF', '#BF5AF2', '#FFD60A', '#FF375F', '#0A84FF', '#63E6BE'];
const HAB_ICS = ['leaf', 'gym', 'book', 'nophone', 'sun', 'drop', 'run', 'stretch', 'moon', 'pen', 'heart', 'spark'];
const habT = h => Math.max(1, parseInt(h?.t) || 1);
const habV = (k, h) => { const v = S.habitLog[k]?.[h.id]; return v === true ? 1 : +v || 0; };
const habFixed = (k, h) => !!S.habitFix?.[k]?.[h.id];
const habDone = (k, h) => habFixed(k, h) || habV(k, h) >= habT(h);
const habFrac = (k, h) => habFixed(k, h) ? 1 : Math.min(1, habV(k, h) / habT(h));
const HAB_IC_COL = { leaf: '#30D158', gym: '#FF375F', book: '#FF9F0A', nophone: '#BF5AF2', sun: '#FFD60A', drop: '#64D2FF', run: '#63E6BE', stretch: '#0A84FF', moon: '#7D7AFF', pen: '#FF9F0A', heart: '#FF375F' };
const habCol = h => h.c || HAB_IC_COL[habIc(h)] || HAB_COLS[Math.max(0, S.habits.indexOf(h)) % HAB_COLS.length];
function habIc(h) {
  if (h.ic) return h.ic;
  const n = (h.n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return /lee|lect|libro|read|book|pagin|page/.test(n) ? 'book' : /agua|water|beber|drink|vaso|glass/.test(n) ? 'drop' : /medit|respir|breath|yoga|calm/.test(n) ? 'leaf'
    : /movil|phone|pantalla|screen|redes|social/.test(n) ? 'nophone' : /madrug|despert|wake|early|sol|sun/.test(n) ? 'sun' : /estir|stretch|movilid/.test(n) ? 'stretch'
    : /corr|run|camin|walk|paso|step/.test(n) ? 'run' : /gym|ejerc|exerc|entren|train|pesas|deporte|sport/.test(n) ? 'gym' : /dorm|sleep|cama|bed|noche|night/.test(n) ? 'moon'
    : /escrib|diario|journal|write|nota/.test(n) ? 'pen' : 'spark';
}
/* which days a habit is on (v17): every day, or only some weekdays (Wednesdays, Monday to Friday, Saturdays…) */
const habEvery = h => !Array.isArray(h.days) || !h.days.length || h.days.length >= 7;
const habOn = (h, k) => habEvery(h) || h.days.includes(pd(k).getDay());
const habsOn = (k = tkey()) => S.habits.filter(h => habOn(h, k));
const WD_LETTER = () => LANG === 'es' ? ['D', 'L', 'M', 'X', 'J', 'V', 'S'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const weekOrder = () => { const ws = S.profile?.weekStart ?? 1; return Array.from({ length: 7 }, (_, i) => (ws + i) % 7); };
/* "Every day", "Monday to Friday", "Weekends", "Wednesdays", "Mon, Wed and Fri" */
function habDaysTxt(h) {
  if (habEvery(h)) return L('Every day', 'Cada día');
  const d = [...h.days].sort((a, b) => weekOrder().indexOf(a) - weekOrder().indexOf(b)), is = (...x) => d.length === x.length && x.every(v => d.includes(v));
  if (is(1, 2, 3, 4, 5)) return L('Monday to Friday', 'De lunes a viernes');
  if (is(0, 6)) return L('Weekends', 'Fines de semana');
  if (d.length === 1) return cap(dayNames(d[0]));
  const ns = d.map(w => cap(dayName(w, 'short').replace('.', '')));
  return ns.slice(0, -1).join(', ') + L(' and ', ' y ') + ns[ns.length - 1];
}
/* the last day it was on before a given day */
function habPrev(h, k) { let d = addDays(pd(k), -1); for (let i = 0; i < 7 && !habOn(h, ymd(d)); i++) d = addDays(d, -1); return ymd(d); }
/* times in a row it was done on its days (days it's off don't count or break it; today counts once it's done) */
function habitStreak(h) {
  let n = 0, d = today(); if (!habOn(h, ymd(d)) || !habDone(ymd(d), h)) d = pd(habPrev(h, ymd(d)));
  while (n < 3650 && habDone(ymd(d), h)) { n++; d = pd(habPrev(h, ymd(d))); }
  return n;
}
function habitBest(h) { let best = 0, run = 0; const keys = Object.keys(S.habitLog).concat(Object.keys(S.habitFix || {})).sort(); if (!keys.length) return 0; for (let d = pd(keys[0]), T = today(); d <= T; d = addDays(d, 1)) { const k = ymd(d); if (!habOn(h, k)) continue; if (habDone(k, h)) { run++; best = Math.max(best, run); } else if (k < ymd(T)) run = 0; } return best; }
/* two passes a month to mend a missed day */
const FIX_MAX = 2;
const fixesUsed = (ym = ymk(today())) => Object.entries(S.habitFix || {}).filter(([k]) => k.startsWith(ym)).reduce((a, [, o]) => a + Object.keys(o || {}).length, 0);
const fixesLeft = () => Math.max(0, FIX_MAX - fixesUsed());
/* the last day it was on slipped but the one before was done: one pass keeps the streak alive */
function canFix(h) { const y = habPrev(h, tkey()), y2 = habPrev(h, y); return fixesLeft() > 0 && !habDone(y, h) && habDone(y2, h); }
/* how complete a day's habits are, 0–1 (null when there are no habits) */
const habDay = k => { const hs = habsOn(k); return hs.length ? sum(hs, h => habFrac(k, h)) / hs.length : null; };
/* a perfect day: every habit closed and the day's plan (its tasks, the gym session included) done */
function perfectDay(k) {
  const on = habsOn(k), hs = on.length ? on.every(h => habDone(k, h)) : null;
  const ts = tasksOn(k), g = gymOn(k), td = ts.length || g ? ts.every(t => t.done) && (!g || g.done) : null;
  return (hs !== null || td !== null) && hs !== false && td !== false;
}

/* ================= kind of day =================
   A work day or a free day changes what Today puts first. It's worked out from the date (weekends and, in Spain,
   the national holidays are free) and can be changed for any one day: S.dayMode[day] = 'work' | 'free'. */
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
function holiday(k) {
  if (!/spain|españa/i.test(S.profile.region || '')) return false;
  const y = +k.slice(0, 4), md = k.slice(5);
  return ['01-01', '01-06', '05-01', '08-15', '10-12', '11-01', '12-06', '12-08', '12-25'].includes(md) || k === ymd(addDays(easter(y), -2));
}
const dayAuto = k => { const w = pd(k).getDay(); return w === 0 || w === 6 || holiday(k) ? 'free' : 'work'; };
const dayMode = (k = tkey()) => S.dayMode?.[k] || dayAuto(k);

/* ================= state ================= */
const KEY = 'dp.planner.v1';
const DEF = () => ({
  v: 1, sample: false,
  profile: { name: '', city: 'Madrid', region: L('Community of Madrid, Spain', 'Comunidad de Madrid, España'), lat: 40.4168, lon: -3.7038, unit: 'C', currency: 'EUR', weekStart: 1, accent: 'green', bg: 'mountains', agAhead: 3, sound: true, haptic: true },
  goals: {}, rec: [], recDone: {}, tasks: [], monthGoals: {}, yearGoals: {}, notes: {},
  habits: HAB_DEF().map(([n, t, u]) => ({ id: uid(), n, ...(t ? { t, u } : {}) })), habitLog: {}, habitFix: {}, dayMode: {},
  home: null,
  tickets: [], seq: { ticket: 1190, req: 2052, bug: 322, task: 77 },
  pnotes: [], rem: [], events: [], inks: {}, imgGone: {},
  work: { view: 'queue', sort: 'priority', type: 'all', lab: 'all', labels: [], showAllDone: false, daily: 3 },
  tx: [], subs: [], budget: 1800, fin: { mode: 'month', day: 27, carry: true, hint: true },
  savings: [], inv: { b: [], done: '' },
  workouts: [], gym: { target: 4, types: null, from: null, plan: { 1: 'Push', 2: 'Pull', 3: 'Cardio', 4: 'Legs', 5: 'Upper', 6: 'Rest', 0: 'Rest' }, times: {}, at: {}, day: {}, al: 15, fired: '', agenda: true }, weight: [],
  quotes: { custom: [], fav: [] },
  water: {}, waterTarget: 8,
  focus: { done: {}, len: { pomodoro: 25, short: 5, long: 15 }, cur: null },
});
let S;
let MODE = 'guest', UID = null;            // 'guest' (demo, this browser) | 'cloud' (Google account, see 03-account.js)
const storeKey = () => MODE === 'cloud' ? 'dp.planner.u.' + UID : KEY;
function migrate(o) {
  const d = DEF(); const out = Object.assign(d, o);
  for (const k of ['profile', 'work', 'gym', 'quotes', 'focus', 'seq']) out[k] = Object.assign(DEF()[k], o[k] || {});
  if (out.home && !Array.isArray(out.home.w) && !Array.isArray(out.home.work) && !Array.isArray(out.home.free)) out.home = null;   // v3 keeps one layout per kind of day
  // v19: on a day off, Up next no longer lists the day's tasks, so a day-off layout with no list of tasks gets the Tasks widget
  // right after it, once (removing it afterwards sticks)
  if (out.home && Array.isArray(out.home.free) && !out.home.tk19) {
    const f = out.home.free, i = f.findIndex(w => w.id === 'now');
    if (i >= 0 && !f.some(w => ['tasks', 'plan', 'agenda', 'upcoming', 'goals'].includes(w.id))) f.splice(f[i + 1]?.id === 'rings' ? i + 2 : i + 1, 0, { id: 'tasks', size: 'l' });
    out.home.tk19 = 1;
  }
  if (!Array.isArray(out.work.labels)) out.work.labels = [];
  if (!Array.isArray(out.gym.types) || !out.gym.types.length) out.gym.types = GYM_DEF();
  out.gym.plan = Object.assign(DEF().gym.plan, o.gym?.plan || {});    // older saves may have only some days planned
  { const old = ymd(addDays(today(), -60)); out.gym.day = out.gym.day || {}; for (const k of Object.keys(out.gym.off || {})) out.gym.day[k] = 'Rest'; delete out.gym.off;
    for (const m of ['at', 'day']) { out.gym[m] = out.gym[m] || {}; for (const k of Object.keys(out.gym[m])) if (k < old) delete out.gym[m][k]; } out.gym.times = out.gym.times || {}; }
  if (!Array.isArray(out.pnotes)) out.pnotes = [];
  if (!Array.isArray(out.events)) out.events = [];
  if (!out.inks || typeof out.inks !== 'object' || Array.isArray(out.inks)) out.inks = {};
  if (!out.imgGone || typeof out.imgGone !== 'object' || Array.isArray(out.imgGone)) out.imgGone = {};
  if (!out.inv || typeof out.inv !== 'object' || Array.isArray(out.inv)) out.inv = { b: [], done: '' };   // investments (v34, 21-invest.js)
  if (!Array.isArray(out.inv.b)) out.inv.b = [];   // photos taken out of notes, deleted 3 days later (v30, 09-photos.js)   // handwritten notes' strokes (v27, 08-ink.js)
  if (!out.habitFix || typeof out.habitFix !== 'object') out.habitFix = {};
  if (!out.dayMode || typeof out.dayMode !== 'object') out.dayMode = {};
  if (!Array.isArray(out.habits)) out.habits = [];
  out.fin = Object.assign(DEF().fin, o.fin || {});
  if (!out.profile.since) {                          // the day this planner started: the earliest thing in it, or today
    const T = ymd(new Date()), ds = [...(out.workouts || []).map(w => w.date), ...(out.weight || []).map(w => w.d), ...(out.tickets || []).map(t => t.createdAt && ymd(new Date(t.createdAt))), ...(out.pnotes || []).map(n => n.created && ymd(new Date(n.created)))].filter(x => x && x <= T).sort();
    out.profile.since = ds[0] || T;
  }
  if (Array.isArray(out.rem) && out.rem.length) {
    out.rem.filter(r => !r.done).forEach(r => out.pnotes.push({ id: r.id, t: r.t, b: '', c: '', pin: false, at: Date.now(), created: Date.now(), rem: { at: r.at, rep: r.rep || 'none', fired: r.fired || null } }));
    out.rem = [];
  }
  migrateTasks(out);
  if (out.work.lab !== 'all' && out.work.lab !== 'none' && !out.work.labels.some(l => l.id === out.work.lab)) out.work.lab = 'all';
  return out;
}
/* true when this device already had data for the current mode */
function load() {
  try { const raw = localStorage.getItem(storeKey()); if (raw) { S = migrate(JSON.parse(raw)); return true; } } catch (e) { console.warn(e); }
  S = DEF();
  if (MODE === 'guest') { seed(); writeLocal(); }
  return false;
}
function writeLocal() { try { localStorage.setItem(storeKey(), JSON.stringify(S)); } catch (e) { toast(L('Could not save on this device — storage is full or blocked', 'No se pudo guardar en este dispositivo: el almacenamiento está lleno o bloqueado'), 'info'); } }
let saveT;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => { writeLocal(); fileMirror(); schedulePush(); }, 200);
}
let undoSnap = null;
function snapshot() { undoSnap = JSON.stringify(S); }
function undo() { if (!undoSnap) return; S = migrate(JSON.parse(undoSnap)); undoSnap = null; save(); applyTheme(); render(false); }

/* ================= tasks: things you do (optionally at a time, repeating, with an alert) =================
   S.tasks = [{ id, t, d: 'YYYY-MM-DD', s: 'HH:MM' | '', rep: none|daily|weekdays|weekly|monthly, al: minutes before | null,
                done, doneAt, doneOn: { date: count } (repeating), target, count, skip: [dates], until, note: noteId, fired }]
   Long-term goals live apart, in monthGoals / yearGoals. */
function repOn(base, rep, key, skip, until) {
  if (!base || key < base || skip?.includes(key) || (until && key > until)) return false;
  if (!rep || rep === 'none') return key === base;
  const d = pd(key), b = pd(base), w = d.getDay();
  if (rep === 'daily') return true;
  if (rep === 'weekdays') return w >= 1 && w <= 5;
  if (rep === 'weekly') return w === b.getDay();
  if (rep === 'monthly') { const n = dim(d.getFullYear(), d.getMonth()); return d.getDate() === Math.min(b.getDate(), n); }
  return false;
}
const isRep = t => t.rep && t.rep !== 'none';
const taskOn = (t, key) => repOn(t.d, t.rep, key, t.skip, t.until);
/* a task as it stands on one day */
function taskAt(t, key) {
  const tg = t.target || 1, c = isRep(t) ? (t.doneOn?.[key] || 0) : (tg > 1 ? (t.count || 0) : (t.done ? 1 : 0));
  return { id: t.id, text: t.t, s: t.s || '', rec: isRep(t) ? t.rep : null, al: t.al, note: t.note, target: tg, count: c, u: tg > 1 ? t.u || '' : '', done: c >= tg, task: t };
}
const tasksOn = key => S.tasks.filter(t => taskOn(t, key)).map(t => taskAt(t, key)).sort((a, b) => (a.s || '').localeCompare(b.s || ''));
const overdueTasks = () => { const T = tkey(); return S.tasks.filter(t => !isRep(t) && t.d < T && !(((t.target || 1) > 1 ? (t.count || 0) >= t.target : t.done))).sort((a, b) => a.d.localeCompare(b.d)); };
function addTask(o) {
  const t = { id: uid(), t: (o.t || '').trim(), d: o.d || tkey(), s: o.s || '', rep: o.rep || 'none', al: o.s && o.al != null && o.al !== '' ? +o.al : null, done: false, target: clamp(parseInt(o.target) || 1, 1, 999), count: 0, created: Date.now(), ...(o.note ? { note: o.note } : {}), ...(o.u && (parseInt(o.target) || 1) > 1 ? { u: String(o.u).trim().slice(0, 16) } : {}) };
  if (!t.t) return null;
  if (t.rep === 'weekly' && o.wd != null) { let d = pd(t.d); while (d.getDay() !== +o.wd) d = addDays(d, 1); t.d = ymd(d); }
  S.tasks.push(t); save(); return t;
}
function setTaskCount(key, id, v) {
  const t = S.tasks.find(x => x.id === id); if (!t) return;
  const tg = t.target || 1; v = clamp(v, 0, tg);
  if (isRep(t)) { t.doneOn ||= {}; if (v) t.doneOn[key] = v; else delete t.doneOn[key]; }
  else { if (tg > 1) t.count = v; t.done = v >= tg; t.doneAt = t.done ? Date.now() : null; }
  save();
}
/* delete one day of a repeating task (or the rest of the series), or the whole one-off task */
function delTask(key, id, all) {
  const t = S.tasks.find(x => x.id === id); if (!t) return;
  if (isRep(t) && !all) (t.skip ||= []).push(key);
  else if (isRep(t) && key > t.d && all !== 'every') t.until = ymd(addDays(pd(key), -1));
  else S.tasks = S.tasks.filter(x => x !== t);
  save();
}
/* goals of a day = its tasks (kept for the shared day lists and the year view) */
const goalsFor = tasksOn;
const oneOffs = key => S.tasks.filter(t => !isRep(t) && t.d === key);
const addGoal = (key, text, { rule = 'once', target = 1 } = {}) => addTask({ t: text, d: key, rep: rule === 'once' ? 'none' : rule[0] === 'w' && rule !== 'weekdays' ? 'weekly' : rule, wd: rule[0] === 'w' && rule !== 'weekdays' ? +rule.slice(1) : null, target });
const setGoalCount = setTaskCount;
const delGoal = (key, id) => delTask(key, id);
function moveUnfinished(fromKey, toKey) {
  const left = oneOffs(fromKey).filter(t => !taskAt(t, fromKey).done);
  left.forEach(t => { t.d = toKey; t.fired = null; }); if (left.length) save(); return left.length;
}
/* older saves: daily goals, repeating goals and notes with a reminder all become tasks */
function migrateTasks(out) {
  if (!Array.isArray(out.tasks)) out.tasks = [];
  const has = new Set(out.tasks.map(t => t.id));
  for (const [k, list] of Object.entries(out.goals || {})) for (const g of list || []) if (!has.has(g.id)) {
    const tg = g.target || 1; out.tasks.push({ id: g.id, t: g.text, d: k, s: '', rep: 'none', al: null, done: tg > 1 ? (g.count || 0) >= tg : !!g.done, target: tg, count: g.count || 0 });
  }
  out.goals = {};
  for (const r of out.rec || []) if (!has.has(r.id)) {
    const rep = r.rule === 'daily' ? 'daily' : r.rule === 'weekdays' ? 'weekdays' : 'weekly';
    let d = pd(r.from || ymd(new Date())); if (rep === 'weekly') { const wd = +String(r.rule).slice(1); while (d.getDay() !== wd) d = addDays(d, 1); }
    const doneOn = {}; for (const [k, m] of Object.entries(out.recDone || {})) if (m?.[r.id]) doneOn[k] = m[r.id];
    out.tasks.push({ id: r.id, t: r.text, d: ymd(d), s: '', rep, al: null, done: false, doneOn, target: r.target || 1, count: 0, skip: r.skip || [], until: r.until || '' });
  }
  out.rec = []; out.recDone = {};
  for (const n of out.pnotes || []) if (n.rem?.at) {
    const title = n.t || (n.b || '').split('\n').find(l => l.trim())?.replace(/^\s*- \[[ xX]\] ?/, '') || 'Note';
    out.tasks.push({ id: 'n' + n.id, t: title, d: n.rem.at.slice(0, 10), s: n.rem.at.slice(11, 16), rep: n.rem.rep || 'none', al: 0, done: false, target: 1, count: 0, note: n.id, fired: n.rem.fired ? n.rem.fired : null });
    delete n.rem;
  }
}
/* list goals for month / year buckets */
function listGoals(bucket, k) { return (S[bucket][k] ||= []); }

/* ================= tickets ================= */
const spentMs = t => (t.spent || 0) + (t.timerStart ? Date.now() - t.timerStart : 0);
function setStatus(t, st, note) {
  if (t.status === st) return;
  const now = Date.now();
  if (t.status === 'doing' && t.timerStart) { t.spent = (t.spent || 0) + now - t.timerStart; t.timerStart = null; }
  if (st === 'doing') { t.timerStart = now; t.startedAt ??= now; }
  t.doneAt = st === 'done' ? now : null;
  if (st === 'blocked' && note !== undefined) t.blockedReason = note;
  (t.log ||= []).push({ t: now, s: st });
  t.status = st; save();
}
function newTicket(o = {}) {
  const type = o.type || 'ticket'; S.seq[type] = (S.seq[type] || 0) + 1;
  const t = { id: uid(), num: S.seq[type], ref: '', type, title: '', desc: '', priority: 3, status: 'todo', order: Date.now() / 1e6, due: '', tags: [], checklist: [], createdAt: Date.now(), log: [{ t: Date.now(), s: 'created' }], spent: 0, timerStart: null, ...o };
  return t;
}
const tcode = t => t.ref || `${TYPES[t.type].p}-${t.num}`;
function trackedOn(key) {
  const d0 = pd(key).getTime(), d1 = d0 + 864e5; let ms = 0;
  for (const t of S.tickets) {
    const L = t.log || [];
    for (let i = 0; i < L.length; i++) if (L[i].s === 'doing') {
      const a = L[i].t, b = L[i + 1] ? L[i + 1].t : (t.status === 'doing' ? Date.now() : a);
      ms += Math.max(0, Math.min(b, d1) - Math.max(a, d0));
    }
  }
  return ms;
}

/* ================= money / gym helpers ================= */
const txIn = k => S.tx.filter(t => t.date.startsWith(k));
/* ---------- money periods: a calendar month, or pay day to pay day ----------
   With S.fin.mode = 'pay', a period starts on the pay day (S.fin.day). If a salary is logged up to 6 days before
   or after that day, the period starts on the day it actually arrived. Periods are [s, e): e is the next start. */
function payAnchor(y, m) {
  const n = dim(y, m), nom = new Date(y, m, Math.min(S.fin.day || 1, n)), lo = ymd(addDays(nom, -6)), hi = ymd(addDays(nom, 6));
  const sal = S.tx.filter(t => t.type === 'inc' && t.cat === 'salary' && t.date >= lo && t.date <= hi).map(t => t.date).sort()[0];
  return sal || ymd(nom);
}
function perOf(key) {
  key = key || tkey();
  if (S.fin?.mode !== 'pay') { const s = key.slice(0, 8) + '01'; return { s, e: ymd(addMonths(pd(s), 1)), pay: false }; }
  const d = pd(key), A = o => { const x = new Date(d.getFullYear(), d.getMonth() + o, 1); return payAnchor(x.getFullYear(), x.getMonth()); };
  const as = [-2, -1, 0, 1, 2].map(A), s = as.filter(a => a <= key).pop() || as[0], e = as.find(a => a > s) || ymd(addMonths(pd(s), 1));
  return { s, e, pay: true };
}
const perPrev = p => perOf(ymd(addDays(pd(p.s), -1)));
const perNext = p => perOf(p.e);
const perDays = p => daysBetween(pd(p.s), pd(p.e));
const txP = p => S.tx.filter(t => t.date >= p.s && t.date < p.e);
const spentP = p => sum(txP(p).filter(t => t.type === 'exp'), t => t.amt);
const incomeP = p => sum(txP(p).filter(t => t.type === 'inc'), t => t.amt);
/* what was left over before this period: everything in and out since the first income you logged */
function carryP(p) {
  if (!S.fin?.carry) return 0;
  const first = S.tx.filter(t => t.type === 'inc').map(t => t.date).sort()[0]; if (!first || first >= p.s) return 0;
  return sum(S.tx.filter(t => t.date >= first && t.date < p.s), t => t.type === 'inc' ? t.amt : -t.amt);
}
function perLabel(p, long) {
  if (!p.pay) return cap(fd(p.s, { month: 'long', ...(long || p.s.slice(0, 4) != today().getFullYear() ? { year: 'numeric' } : {}) }));
  const last = ymd(addDays(pd(p.e), -1)), o = { day: 'numeric', month: 'short' };
  return `${fd(p.s, o).replace('.', '')} – ${fd(last, { ...o, ...(last.slice(0, 4) != today().getFullYear() ? { year: 'numeric' } : {}) }).replace('.', '')}`;
}
const spentIn = k => sum(txIn(k).filter(t => t.type === 'exp'), t => t.amt);

/* ---------- subscriptions and fixed expenses (v15) ----------
   S.subs = [{ id, n, amt, cat, every: 'm' | 'y', day (1–31), mon (0–11, yearly ones), start (first charge, YYYY-MM-DD),
              since (YYYY-MM: never log charges before this month), end ('' or the day it was cancelled), skip: [YYYY-MM] }]
   Each charge is logged as a normal expense on its day: { id: 's:<sub>:<YYYY-MM>', sub, sk: YYYY-MM, ... }.
   The fixed id and the sk make it safe to run on every device and every load: a charge is never logged twice,
   and one you delete (its sk goes into skip) or move to another date stays that way. */
const subDate = (s, y, m) => ymd(new Date(y, m, Math.min(s.day || 1, dim(y, m))));
function subOccur(s, from, to) {                  // [sk, date] of every charge between from and to (both included)
  const out = [], end = pd(to); let d = pd(from.slice(0, 8) + '01');
  while (d <= end) {
    const y = d.getFullYear(), m = d.getMonth();
    if (s.every !== 'y' || m === s.mon) { const dt = subDate(s, y, m); if (dt >= from && dt <= to && dt >= s.start) out.push([`${y}-${pad(m + 1)}`, dt]); }
    d = new Date(y, m + 1, 1);
  }
  return out;
}
const subLive = (s, k = tkey()) => !s.end || k < s.end;
const subTxOf = s => S.tx.filter(t => t.sub === s.id);
/* the next charge on or after a day (null once it's cancelled) */
function subNext(s, from = tkey()) {
  const o = subOccur(s, from, ymd(addMonths(pd(from), 13))).find(([k]) => !(s.skip || []).includes(k) && !S.tx.some(t => t.sub === s.id && t.sk === k));
  return o && subLive(s, o[1]) ? o[1] : null;
}
/* log every charge that is due today or earlier and isn't logged yet; returns how many were added */
function subsRun() {
  if (!S.subs?.length) return 0;
  const T = tkey(), have = new Set(S.tx.filter(t => t.sub).map(t => t.sub + '|' + t.sk)), ids = new Set(S.tx.map(t => t.id)); let n = 0;
  for (const s of S.subs) {
    if (!s.start || !(s.amt > 0)) continue;
    const from = [s.start, (s.since || s.start.slice(0, 7)) + '-01'].sort().pop(), to = s.end ? [T, ymd(addDays(pd(s.end), -1))].sort()[0] : T;
    if (from > to) continue;
    for (const [k, dt] of subOccur(s, from, to)) {
      const id = `s:${s.id}:${k}`;
      if (have.has(s.id + '|' + k) || ids.has(id) || (s.skip || []).includes(k)) continue;
      S.tx.push({ id, date: dt, type: 'exp', cat: s.cat, amt: s.amt, note: s.n, sub: s.id, sk: k }); ids.add(id); n++;
    }
  }
  return n;
}
const incomeIn = k => sum(txIn(k).filter(t => t.type === 'inc'), t => t.amt);
const saved = g => sum(g.hist, h => h.a);
const woOn = key => S.workouts.filter(w => w.date === key);
/* the gym as part of your days: a session on the training days of the weekly plan (from today on, unless you skip that day),
   at the weekly time or a time moved for that day only, and any day with a workout logged. It counts like a task. */
const gymTypeOn = k => S.gym.day?.[k] ?? S.gym.plan?.[pd(k).getDay()];       // what's planned that day: the weekly plan, or a change for that day only
function gymOn(k, all) {
  if (S.gym.agenda === false && !all) return null;                             // some people keep the gym out of their agenda
  const wd = pd(k).getDay(), w = woOn(k), ty = gymTypeOn(k), plan = ty && ty !== 'Rest';
  if (!w.length && (!plan || k < tkey())) return null;
  const type = w[0]?.type || ty, s = S.gym.at?.[k] ?? S.gym.times?.[wd] ?? '';
  const last = w.length ? null : S.workouts.reduce((a, x) => x.type === type && (!a || x.date > a.date) ? x : a, null);
  return { k, type, s, done: w.length > 0, w, dur: w[0]?.min || (last ? Math.max(15, Math.round(last.min / 15) * 15) : type === 'Cardio' ? 45 : 60), text: `Gym · ${wt(type)}`, c: wcol(type) };
}
function weekWorkouts(d = today()) { const s = weekStartOf(d); return Array.from({ length: 7 }, (_, i) => woOn(ymd(addDays(s, i))).length > 0); }
function weekStreak() {
  let n = 0; let s = weekStartOf(today());
  const cnt = st => sum(Array.from({ length: 7 }, (_, i) => woOn(ymd(addDays(st, i))).length ? 1 : 0));
  if (cnt(s) >= S.gym.target) n++;
  for (let k = 1; k < 200; k++) { s = addDays(s, -7); if (cnt(s) >= S.gym.target) n++; else break; }
  return n;
}
const exLine = e => `${e.n}${(e.sets > 1 || e.reps > 1) ? ` ${e.sets}×${e.reps}` : ''}${e.kg ? ` @ ${num(e.kg, e.kg % 1 ? 1 : 0)} kg` : ''}`;

/* ================= sample data ================= */
function seed() {
  const R = rng(20261129), T = today(), K = tkey(), pick = a => a[Math.floor(R() * a.length)];
  const Y = T.getFullYear(), g = (text, o = {}) => ({ id: uid(), text, done: false, target: 1, count: 0, ...o });
  S.sample = true;
  // goals
  const pool = LANG === 'es'
    ? ['Revisar pull requests', 'Llamar a mamá', 'Planificar las comidas de la semana', 'Pedir cita en el dentista', 'Limpiar el piso', 'Escribir en el diario', 'Contestar correos pendientes', 'Poner lavadoras', 'Preparar la demo del sprint', 'Pagar la factura de la luz', 'Leer 20 páginas', '30 minutos de guitarra', 'Actualizar el CV', 'Pedir zapatillas nuevas de correr']
    : ['Review pull requests', 'Call mum', 'Plan meals for the week', 'Book the dentist', 'Clean the flat', 'Write in my journal', 'Reply to pending emails', 'Do the laundry', 'Prepare sprint demo', 'Pay the electricity bill', 'Read 20 pages', '30 minutes of Spanish guitar', 'Update my CV', 'Order new running shoes'];
  const tsk = (t, d, o = {}) => ({ id: uid(), t, d: typeof d === 'number' ? ymd(addDays(T, d)) : d, s: '', rep: 'none', al: null, done: false, target: 1, count: 0, ...o });
  S.tasks = [];
  for (let i = 40; i >= 1; i--) if (R() < .6) for (let n = 1 + Math.floor(R() * 3); n > 0; n--) S.tasks.push(tsk(pick(pool), -i, { done: true }));
  const nowH = new Date().getHours();
  S.tasks.push(
    tsk(L('Plan my day', 'Planificar el día'), 0, { done: true }), tsk(L('Deep work sessions', 'Bloques de trabajo profundo'), 0, { target: 2, count: 1 }),
    tsk(L(`Review ${fd(T, { month: 'long' })} budget`, `Revisar el presupuesto de ${fd(T, { month: 'long' })}`), 0), tsk(L('Call mum', 'Llamar a mamá'), 0, { s: '19:30', al: 0 }),
    tsk(L('Send the weekly report to the team', 'Enviar el informe semanal al equipo'), 1, { s: '10:00', al: 0 }),
    tsk(L('Change the car oil', 'Cambiar el aceite del coche'), 3), tsk(L('Order new running shoes', 'Pedir zapatillas de correr nuevas'), -2),
    tsk(L('Write my year in review', 'Escribir el resumen de mi año'), `${Y}-12-31`), tsk(L(`Start the ${Y + 1} reading list`, `Empezar la lista de lectura de ${Y + 1}`), `${Y + 1}-01-01`),
  );
  const from = ymd(addDays(T, -60)), daily = tsk(L('Stretch for 10 minutes', 'Estirar 10 minutos'), from, { rep: 'daily', doneOn: {} }), wkd = tsk(L('Inbox zero', 'Bandeja de entrada a cero'), from, { rep: 'weekdays', doneOn: {} });
  for (let i = 60; i >= 1; i--) { const k = ymd(addDays(T, -i)); [daily, wkd].forEach(t => { if (taskOn(t, k) && R() < .72) t.doneOn[k] = 1; }); }
  S.tasks.push(daily, wkd);
  S.monthGoals[ymk(T)] = [{ id: uid(), text: L(`${S.gym.target * 4} gym sessions`, `${S.gym.target * 4} sesiones de gym`), done: false }, { id: uid(), text: L('Spend under €1,800', 'Gastar menos de 1.800 €'), done: false }, { id: uid(), text: L('Finish two books', 'Terminar dos libros'), done: true }];
  S.monthGoals[ymk(addMonths(T, 1))] = [{ id: uid(), text: L('Book flights for the holidays', 'Reservar los vuelos de vacaciones'), done: false }];
  S.yearGoals[Y] = [{ id: uid(), text: L('Read 24 books', 'Leer 24 libros'), done: false }, { id: uid(), text: L('Save €10,000', 'Ahorrar 10.000 €'), done: false }, { id: uid(), text: L('Run a half marathon', 'Correr una media maratón'), done: true }, { id: uid(), text: L('Cook 10 new recipes', 'Cocinar 10 recetas nuevas'), done: true }];
  S.yearGoals[Y + 1] = [{ id: uid(), text: L('Visit Japan', 'Viajar a Japón'), done: false }, { id: uid(), text: L('Bench press 100 kg', 'Press de banca con 100 kg'), done: false }];
  S.notes[K] = L('Client call moved to Tuesday 10:00. Bring the export mock-ups.', 'La llamada con el cliente pasa al martes a las 10:00. Llevar los bocetos de la exportación.');
  // habits
  const hp = [.7, .62, .78, .5, .66, .82];
  if (S.habits[1]) S.habits[1].days = [1, 3, 5];       // exercise on Monday, Wednesday and Friday
  if (S.habits[4]) S.habits[4].days = [1, 2, 3, 4, 5];  // wake up early on weekdays
  for (let i = 120; i >= 0; i--) { const k = ymd(addDays(T, -i)); S.habitLog[k] = {}; S.habits.forEach((h, j) => { if (!habOn(h, k)) return; const t = habT(h); if (R() < (i === 0 ? .4 : hp[j] + (habEvery(h) ? 0 : .15))) S.habitLog[k][h.id] = t; else if (t > 1 && R() < .7) S.habitLog[k][h.id] = 1 + Math.floor(R() * (t - 1)); }); }
  S.habits.forEach(h => { const t = habT(h); if (t > 1) S.habitLog[K][h.id] = Math.round(t * .4); });   // today half-way through the counted ones
  for (let i = 7; i >= 1; i--) S.water[ymd(addDays(T, -i))] = 4 + Math.floor(R() * 5);
  S.water[K] = 5;
  for (let i = 10; i >= 1; i--) S.focus.done[ymd(addDays(T, -i))] = Math.floor(R() * 5);
  S.focus.done[K] = 2;
  // tickets
  const H = 36e5, D = 864e5, now = Date.now();
  const tk = (type, num, title, desc, priority, status, ext = {}) => {
    const created = now - (ext.age || 3) * D;
    const t = newTicket({ type, num, title, desc, priority, status: 'todo', createdAt: created, log: [{ t: created, s: 'created' }], ...ext });
    delete t.age;
    if (status === 'doing') { t.status = 'doing'; t.timerStart = now - (ext.run || 1) * H; t.startedAt = t.timerStart - (ext.prev || 0); t.spent = ext.prev || 0; t.log.push({ t: t.timerStart, s: 'doing' }); }
    if (status === 'blocked') { t.status = 'blocked'; t.spent = 2.5 * H; t.startedAt = now - 2 * D; t.log.push({ t: now - 2 * D, s: 'doing' }, { t: now - 2 * D + 2.5 * H, s: 'blocked' }); }
    if (status === 'done') { t.status = 'done'; t.doneAt = now - (ext.doneAgo || 1) * D; t.spent = (ext.took || 3) * H; t.startedAt = t.doneAt - t.spent; t.log.push({ t: t.startedAt, s: 'doing' }, { t: t.doneAt, s: 'done' }); }
    delete t.run; delete t.prev; delete t.doneAgo; delete t.took;
    S.tickets.push(t);
  };
  const cl = (arr, n) => arr.map((x, i) => ({ id: uid(), t: x, done: i < n }));
  tk('req', 2041, L('Export the monthly report as PDF', 'Exportar el informe mensual a PDF'), L('Finance wants a one-click PDF of the monthly report with the company header and page numbers.', 'Finanzas quiere el informe mensual en PDF con un clic, con la cabecera de la empresa y números de página.'), 2, 'doing', { run: 1.4, prev: 2 * H, age: 6, order: 1, due: ymd(addDays(T, 2)), tags: [L('reports', 'informes')], checklist: cl(LANG === 'es' ? ['Acordar el diseño con finanzas', 'Cabecera y pie', 'Saltos de página en tablas largas', 'Botón de descarga', 'Pruebas en Safari'] : ['Agree layout with finance', 'Render header & footer', 'Page breaks for long tables', 'Download button', 'QA on Safari'], 2) });
  tk('bug', 318, L('Login loop on Safari after a password reset', 'Bucle de login en Safari tras cambiar la contraseña'), L('Users land back on /login after resetting their password. Only Safari 18, cookies look fine.', 'Tras cambiar la contraseña, los usuarios vuelven a /login. Solo en Safari 18; las cookies parecen correctas.'), 1, 'doing', { run: .4, age: 1, order: 0, tags: ['auth'], checklist: cl(LANG === 'es' ? ['Reproducir', 'Revisar la cookie SameSite', 'Corregir y probar'] : ['Reproduce', 'Check SameSite cookie', 'Patch & test'], 1) });
  tk('bug', 322, L('Totals off by one cent with mixed VAT rates', 'Totales con un céntimo de diferencia con IVA mixto'), L('Invoices with 10% and 21% lines round each line instead of the total.', 'Las facturas con líneas al 10 % y al 21 % redondean cada línea en vez del total.'), 1, 'todo', { age: 2, order: 2, due: K, tags: [L('billing', 'facturación')] });
  tk('req', 2052, L('Filters on the orders table', 'Filtros en la tabla de pedidos'), L('Status, date range and customer filters. Keep them in the URL.', 'Filtros de estado, rango de fechas y cliente. Que se guarden en la URL.'), 2, 'todo', { age: 4, order: 3, tags: [L('orders', 'pedidos')], checklist: cl(LANG === 'es' ? ['Filtro de estado', 'Rango de fechas', 'Búsqueda de cliente', 'Guardar en la URL'] : ['Status filter', 'Date range', 'Customer search', 'Persist in URL'], 0) });
  tk('ticket', 1187, L('Client asks to change the invoice address', 'El cliente pide cambiar la dirección de facturación'), L('Acme Ltd moved offices. Update the billing address from next invoice on.', 'Acme S.L. se ha mudado. Actualizar la dirección a partir de la próxima factura.'), 3, 'todo', { age: 1, order: 4, due: ymd(addDays(T, 1)), ref: '' });
  tk('task', 77, L('Prepare the sprint demo', 'Preparar la demo del sprint'), L('Five minutes: PDF export, Safari fix, new filters.', 'Cinco minutos: exportación a PDF, arreglo de Safari y filtros nuevos.'), 3, 'todo', { age: 3, order: 5, due: ymd(addDays(T, 3)), tags: [L('team', 'equipo')] });
  tk('ticket', 1190, L('Access request for the new hire', 'Solicitud de acceso para la nueva incorporación'), L('Give Marta read access to the staging dashboard.', 'Dar a Marta acceso de lectura al panel de preproducción.'), 4, 'todo', { age: 0.3, order: 6 });
  tk('req', 2033, L('Single sign-on with Azure AD', 'Inicio de sesión único con Azure AD'), L('SAML for the enterprise plan.', 'SAML para el plan Enterprise.'), 2, 'blocked', { age: 9, order: 7, blockedReason: L('Waiting for the client’s tenant credentials', 'Esperando las credenciales del tenant del cliente'), tags: ['auth', 'enterprise'] });
  tk('bug', 311, L('Crash when uploading HEIC photos', 'Error al subir fotos HEIC'), L('Convert to JPEG server-side.', 'Convertir a JPEG en el servidor.'), 1, 'done', { age: 4, doneAgo: 1, took: 3.5 });
  tk('ticket', 1179, L('Reset 2FA for account #4471', 'Restablecer el 2FA de la cuenta #4471'), L('Identity verified by phone.', 'Identidad verificada por teléfono.'), 2, 'done', { age: 1, doneAgo: .2, took: .3 });
  tk('req', 2019, L('CSV import with column mapping', 'Importación de CSV con mapeo de columnas'), L('Let users map columns before importing.', 'Que el usuario elija las columnas antes de importar.'), 2, 'done', { age: 12, doneAgo: 3, took: 9 });
  tk('task', 71, L('Update the API docs for v2', 'Actualizar la documentación de la API v2'), '', 3, 'done', { age: 8, doneAgo: 5, took: 2 });
  // colours for the kinds of work, so the board reads at a glance
  const LB = [[L('Development', 'Desarrollo'), '#0A84FF'], [L('Fixes', 'Correcciones'), '#FF375F'], [L('Support', 'Soporte'), '#FF9F0A'], [L('Team', 'Equipo'), '#BF5AF2']].map(([n, c]) => ({ id: uid(), n, c }));
  S.work.labels = LB;
  const byType = { req: LB[0].id, bug: LB[1].id, ticket: LB[2].id, task: LB[3].id };
  S.tickets.forEach(t => { t.lab = byType[t.type] || ''; });
  // personal notes and reminders
  const nt = (t, b, c, pin, ago) => ({ id: uid(), t, b, c, pin, at: now - ago * H, created: now - ago * H });
  S.pnotes = [
    nt(L('Weekend ideas', 'Ideas para el finde'), L('- [x] Book the padel court\n- [ ] Try the new ramen place\n- [ ] Long run by the river\n- [ ] Call Laura about Sunday', '- [x] Reservar la pista de pádel\n- [ ] Probar el ramen nuevo\n- [ ] Tirada larga por el río\n- [ ] Llamar a Laura por lo del domingo'), '#30D158', true, 5),
    nt(L('Books to read', 'Libros pendientes'), L('Four Thousand Weeks — Oliver Burkeman\nDon Quixote (again, properly this time)\nThe Pragmatic Programmer', 'Cuatro mil semanas — Oliver Burkeman\nEl Quijote (otra vez, esta vez entero)\nThe Pragmatic Programmer'), '#FFD60A', false, 30),
    nt(L('Gift ideas', 'Ideas de regalos'), L('Mum: the blue scarf from the market\nPablo: climbing chalk bag\nLaura: concert tickets?', 'Mamá: la bufanda azul del mercado\nPablo: bolsa de magnesio para escalar\nLaura: ¿entradas para el concierto?'), '#BF5AF2', false, 72),
    nt('', L('The quiet hours before 9 are the best for deep work. Protect them.', 'Las horas tranquilas antes de las 9 son las mejores para concentrarse. Protégelas.'), '', false, 120),
  ];
  const bill = { id: uid(), t: L('Pay the electricity bill', 'Pagar la factura de la luz'), b: L('Account ending 4471 · due this week', 'Cuenta acabada en 4471 · vence esta semana'), c: '#FF9F0A', pin: false, at: now - 2 * H, created: now - 2 * H };
  const standup = { id: uid(), t: L('Stand-up notes', 'Notas de la daily'), b: L('- [ ] Demo of the PDF export\n- [ ] Ask about the Safari bug', '- [ ] Demo de la exportación a PDF\n- [ ] Preguntar por el bug de Safari'), c: '#64D2FF', pin: false, at: now - 3 * H, created: now - 3 * H };
  S.pnotes.push(bill, standup);
  S.tasks.push(tsk(bill.t, 0, { s: `${pad(Math.min(23, nowH + 2))}:00`, al: 0, note: bill.id }), tsk(L('Renew the gym membership', 'Renovar la cuota del gym'), 5, { s: '10:00', al: 0, rep: 'monthly' }));
  S.rem = [];
  // meetings and appointments for the day view
  const ev = (days, s, e, t, c, rep = 'none', n = '') => ({ id: uid(), t, d: ymd(addDays(T, days)), s, e, rep, c, n });
  const thu = (4 - T.getDay() + 7) % 7;
  S.events = [
    ev(0, '09:30', '09:45', L('Daily stand-up', 'Daily'), '#64D2FF', 'weekdays'),
    ev(0, '12:00', '13:00', L('Sprint review', 'Revisión del sprint'), '#7D7AFF', 'none', L('Show the PDF export', 'Enseñar la exportación a PDF')),
    ev(0, '16:30', '17:15', L('Call with finance', 'Llamada con Finanzas'), '#FF9F0A'),
    ev(1, '11:00', '11:45', L('Dentist', 'Dentista'), '#FF375F', 'none', L('Calle Mayor 12', 'Calle Mayor 12')),
    ev(thu || 7, '15:00', '15:30', L('1:1 with Marta', '1:1 con Marta'), '#30D158', 'weekly'),
    ev(6, '21:00', '23:00', L('Dinner with Laura & Pablo', 'Cena con Laura y Pablo'), '#BF5AF2', 'none', L('Book a table for 4', 'Reservar mesa para 4')),
  ];
  S.events.forEach(e => { e.al = 15; });
  S.events.push({ id: uid(), t: L('Conference in Valencia', 'Congreso en Valencia'), d: ymd(addDays(T, 9)), d2: ymd(addDays(T, 11)), s: '', e: '', rep: 'none', c: '#FF375F', n: L('Hotel near the venue', 'Hotel cerca del palacio'), al: null });   // several days (v26)
  // money
  const add = (d, type, cat, amt, note) => { if (ymd(d) <= K) S.tx.push({ id: uid(), date: ymd(d), type, cat, amt: Math.round(amt * 100) / 100, note }); };
  for (let m = -5; m <= 0; m++) {
    const b = addMonths(T, m), y = b.getFullYear(), mo = b.getMonth(), at = n => new Date(y, mo, Math.min(n, dim(y, mo)));
    add(at(1), 'inc', 'salary', 2650, L('Monthly salary', 'Nómina')); add(at(4), 'exp', 'bills', 42 + R() * 30, L('Electricity', 'Luz'));
    for (let d = 2; d <= 28; d += 3 + Math.floor(R() * 3)) add(at(d), 'exp', 'groceries', 22 + R() * 55, pick(['Mercadona', 'Lidl', L('Local market', 'Mercado del barrio'), 'Carrefour Express']));
    for (let i = 0; i < 6; i++) add(at(2 + Math.floor(R() * 27)), 'exp', 'eating', 9 + R() * 38, pick(LANG === 'es' ? ['Comida cerca de la oficina', 'Cena con amigos', 'Café y bollo', 'Noche de sushi', 'Tapas'] : ['Lunch near the office', 'Dinner with friends', 'Coffee & pastry', 'Sushi night', 'Tapas']));
    for (let i = 0; i < 2; i++) add(at(3 + Math.floor(R() * 25)), 'exp', 'leisure', 9 + R() * 40, pick(LANG === 'es' ? ['Cine', 'Entradas de concierto', 'Librería', 'Pista de pádel'] : ['Cinema', 'Concert tickets', 'Bookshop', 'Padel court']));
    add(at(8 + Math.floor(R() * 18)), 'exp', 'shopping', 25 + R() * 90, pick(LANG === 'es' ? ['Zapatillas nuevas', 'Abrigo de invierno', 'Pedido de Amazon', 'Lámpara de escritorio'] : ['New trainers', 'Winter jacket', 'Amazon order', 'Desk lamp']));
    if (R() < .5) add(at(10 + Math.floor(R() * 15)), 'exp', 'health', 6 + R() * 18, L('Pharmacy', 'Farmacia'));
    if (m % 2 === 0) add(at(18), 'inc', 'freelance', 300 + Math.round(R() * 300), L('Freelance invoice', 'Factura freelance'));
  }
  // subscriptions and fixed expenses: they log themselves every month (Netflix went up two months ago; Disney+ was cancelled)
  const m5 = ymd(addMonths(new Date(T.getFullYear(), T.getMonth(), 1), -5)), sub = (n, amt, cat, day, o = {}) => ({ id: uid(), n, amt, cat, every: 'm', day, mon: 0, start: m5.slice(0, 8) + pad(day), since: m5.slice(0, 7), end: '', skip: [], ...o });
  const amz = new Date(T.getFullYear(), T.getMonth() + 3, 20);
  S.subs = [sub(L('Rent', 'Alquiler'), 850, 'housing', 1), sub(L('Metro pass', 'Abono de transporte'), 21.8, 'transport', 1), sub(L('Gym membership', 'Cuota del gym'), 39.9, 'health', 2),
    sub(L('Internet & phone', 'Internet y móvil'), 45, 'bills', 5), sub('Spotify', 11.99, 'subs', 7), sub('Netflix', 13.99, 'subs', 12), sub('iCloud+', 2.99, 'subs', 15),
    sub('Disney+', 8.99, 'subs', 20, { end: ymd(addMonths(new Date(T.getFullYear(), T.getMonth(), 21), -2)) }),
    { id: uid(), n: 'Amazon Prime', amt: 49.9, cat: 'subs', every: 'y', day: 20, mon: amz.getMonth(), start: ymd(amz), since: ymk(T), end: '', skip: [] }];
  subsRun();
  { const nf = S.subs[5]; S.tx.filter(t => t.sub === nf.id && t.date < ymd(addMonths(new Date(T.getFullYear(), T.getMonth(), 1), -1))).forEach(t => { t.amt = 12.99; }); }
  // savings
  const hist = (months, amt, startExtra = 0) => { const h = []; if (startExtra) h.push({ d: ymd(addMonths(T, -months - 1)), a: startExtra }); for (let i = months; i >= 0; i--) h.push({ d: ymd(new Date(addMonths(T, -i).getFullYear(), addMonths(T, -i).getMonth(), 2)), a: amt }); return h.filter(x => x.d <= K); };
  S.savings = [
    { id: uid(), n: L('Emergency fund', 'Fondo de emergencia'), target: 6000, deadline: '', c: '#64D2FF', hist: hist(13, 300) },
    { id: uid(), n: L('Index fund', 'Fondo indexado'), target: 3000, deadline: `${Y}-12`, c: '#30D158', hist: hist(10, 175, 175) },
    { id: uid(), n: L('Trip to Japan', 'Viaje a Japón'), target: 3500, deadline: `${Y + 1}-10`, c: '#FF375F', hist: hist(8, 150) },
    { id: uid(), n: L('New laptop', 'Portátil nuevo'), target: 1800, deadline: `${Y + 1}-03`, c: '#7D7AFF', hist: hist(6, 130, 10) }];
  { const ef = S.savings[0], id = uid(); S.tx.push({ id, date: tkey(), type: 'sav', cat: 'savings', amt: 200, note: ef.n, goal: ef.id }); ef.hist.push({ d: tkey(), a: 200, tx: id }); }   // one transfer, to show how it works
  invSample(T);
  // gym
  const X = (en, es) => L(en, es);
  const EX = {
    Push: [[X('Bench press', 'Press de banca'), 4, 8, 70], [X('Overhead press', 'Press militar'), 3, 8, 42.5], [X('Incline dumbbell press', 'Press inclinado con mancuernas'), 3, 10, 26], [X('Triceps pushdown', 'Extensión de tríceps en polea'), 3, 12, 25]],
    Pull: [[X('Deadlift', 'Peso muerto'), 3, 5, 110], [X('Pull-ups', 'Dominadas'), 4, 8, 0], [X('Barbell row', 'Remo con barra'), 4, 8, 60], [X('Biceps curl', 'Curl de bíceps'), 3, 12, 12]],
    Legs: [[X('Back squat', 'Sentadilla'), 4, 6, 90], [X('Romanian deadlift', 'Peso muerto rumano'), 3, 8, 80], [X('Leg press', 'Prensa de piernas'), 3, 12, 160], [X('Calf raise', 'Elevación de gemelos'), 4, 15, 60]],
    Upper: [[X('Bench press', 'Press de banca'), 3, 6, 75], [X('Pull-ups', 'Dominadas'), 3, 8, 0], [X('Dumbbell shoulder press', 'Press de hombro con mancuernas'), 3, 10, 20], [X('Seated cable row', 'Remo sentado en polea'), 3, 12, 55]],
    Cardio: [[X('Zone 2 run', 'Carrera en zona 2'), 1, 1, 0]],
  };
  for (let i = 84; i >= 1; i--) {
    const d = addDays(T, -i), ty = S.gym.plan[d.getDay()];
    if (ty === 'Rest' || R() > .82) continue;
    const step = Math.floor((84 - i) / 21) * 2.5;
    S.workouts.push({ id: uid(), date: ymd(d), type: ty, min: ty === 'Cardio' ? 35 + Math.floor(R() * 15) : 50 + Math.floor(R() * 25), notes: '', ex: EX[ty].map(([n, s, r, kg]) => ({ n, sets: s, reps: r, kg: kg ? kg + (kg >= 40 ? step : 0) : 0 })) });
  }
  S.gym.times = { 1: '18:30', 2: '18:30', 3: '07:30', 4: '18:30', 5: '18:00' };
  for (let i = 12; i >= 0; i--) S.weight.push({ d: ymd(addDays(T, -i * 7 - 1)), kg: Math.round((78.6 - (12 - i) * .15 + (R() - .5) * .5) * 10) / 10 });
}
function clearSample() {
  snapshot();
  Object.assign(S, { goals: {}, rec: [], recDone: {}, tasks: [], monthGoals: {}, yearGoals: {}, notes: {}, habitLog: {}, habitFix: {}, dayMode: {}, tickets: [], tx: [], subs: [], savings: [], inv: { b: [], done: '' }, workouts: [], weight: [], water: {}, pnotes: [], rem: [], events: [], inks: {}, imgGone: {}, sample: false });
  S.work.labels = []; S.work.lab = 'all';
  S.focus.done = {}; save(); render(false);
  toast(L('Sample data cleared — it’s all yours now', 'Datos de ejemplo borrados: ahora es todo tuyo'), 'check', { undo: true });
}

/* ================= optional auto-save to a file (Chrome / Edge) ================= */
let fileHandle = null, lastFileSave = 0;
const idb = (mode, fn) => new Promise((res, rej) => { const r = indexedDB.open('dp-files', 1); r.onupgradeneeded = () => r.result.createObjectStore('h'); r.onsuccess = () => { const tx = r.result.transaction('h', mode); const st = tx.objectStore('h'); const q = fn(st); tx.oncomplete = () => res(q?.result); tx.onerror = () => rej(tx.error); }; r.onerror = () => rej(r.error); });
async function fileRestore() { try { fileHandle = await idb('readonly', s => s.get('data')) || null; } catch { fileHandle = null; } }
async function fileLink() {
  if (!window.showSaveFilePicker) { toast(L('Your browser can’t link files — use Export instead', 'Tu navegador no puede vincular archivos: usa Exportar'), 'info'); return; }
  try { fileHandle = await showSaveFilePicker({ suggestedName: 'daily-planner-data.json', types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }] }); await idb('readwrite', s => s.put(fileHandle, 'data')); await fileMirror(true); toast(L('Auto-save file linked', 'Archivo de autoguardado vinculado'), 'check'); render(false); } catch (e) { if (e.name !== 'AbortError') toast(L('Could not link the file', 'No se pudo vincular el archivo'), 'info'); }
}
async function fileUnlink() { fileHandle = null; try { await idb('readwrite', s => s.delete('data')); } catch { } render(false); }
async function fileMirror(force) {
  if (!fileHandle) return;
  try {
    let p = await fileHandle.queryPermission?.({ mode: 'readwrite' });
    if (p !== 'granted' && force) p = await fileHandle.requestPermission?.({ mode: 'readwrite' });
    if (p !== 'granted') return;
    const w = await fileHandle.createWritable(); await w.write(JSON.stringify(S, null, 1)); await w.close();
    lastFileSave = Date.now();
  } catch (e) { console.warn('file save', e); }
}
