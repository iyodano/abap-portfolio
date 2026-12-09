/* ================= languages: English / Español =================
   Every text is written twice, side by side: L('English', 'Español').
   The choice lives in localStorage 'lang', the same key as the portfolio, so the planner opens
   in the language the visitor was reading danroca.com in; the flags switch it. */
let LANG = 'en';
const L = (en, es) => (LANG === 'es' && es != null) ? es : en;
const nm = o => o ? L(o.n, o.es) : '';                       // taxonomy entry {n, es}
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
function initLang() {
  let l = null;
  try { l = localStorage.getItem('lang'); } catch { }
  if (l !== 'en' && l !== 'es') l = (navigator.language || '').toLowerCase().startsWith('es') ? 'es' : 'en';
  applyLang(l, false);
}
function applyLang(l, persist = true) {
  LANG = l === 'es' ? 'es' : 'en';
  LOC = LANG === 'es' ? 'es-ES' : 'en-GB';
  document.documentElement.lang = LANG;
  document.title = L('Daily Planner · Daniel Cárdenas Roca', 'Daily Planner · Daniel Cárdenas Roca');
  document.getElementById('rail')?.setAttribute('aria-label', L('Main navigation', 'Navegación principal'));
  const sk = document.getElementById('skipLink'); if (sk) sk.textContent = L('Skip to content', 'Saltar al contenido');
  if (persist) try { localStorage.setItem('lang', LANG); } catch { }
}
function setLang(l) {
  if (l === LANG) return;
  applyLang(l);
  shell(); updateRail(true); render(false); welcomeUI();
  if ($('#sheet.on') && SH) drawSheet();
  toast(L('Language: English', 'Idioma: español'), 'info');
}
// on a phone the top bar shows only the current flag, so tapping it switches to the other language
A.lang = el => setLang(el.dataset.l === LANG && el.closest('.tb-lang') && matchMedia('(max-width:760px)').matches ? (LANG === 'en' ? 'es' : 'en') : el.dataset.l);
let flagN = 0;
const FLAG = {
  en: () => { const i = ++flagN; return `<svg class="flag" viewBox="0 0 60 30" aria-hidden="true"><clipPath id="fuk-s${i}"><path d="M0,0 v30 h60 v-30 z"/></clipPath><clipPath id="fuk-t${i}"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath><g clip-path="url(#fuk-s${i})"><path d="M0,0 v30 h60 v-30 z" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#fuk-t${i})" stroke="#C8102E" stroke-width="4"/><path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/></g></svg>`; },
  es: () => `<svg class="flag" viewBox="0 0 60 30" aria-hidden="true" preserveAspectRatio="none"><rect width="60" height="30" fill="#AA151B"/><rect y="7.5" width="60" height="15" fill="#F1BF00"/></svg>`,
};
const langSwitch = (cls = '') => `<div class="langsw ${cls}" role="group" aria-label="${L('Language', 'Idioma')}">${['en', 'es'].map(l => `<button type="button" data-a="lang" data-l="${l}" aria-pressed="${LANG === l}" title="${l === 'en' ? 'English' : 'Español'}">${FLAG[l]()}<span>${l.toUpperCase()}</span></button>`).join('')}</div>`;
