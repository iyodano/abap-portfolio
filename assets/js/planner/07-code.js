/* ================= CODE — the code editor (ticket notes and code notes) and ABAP colours =================
   The editor is a textarea laid over a coloured copy of the same text (a <pre> underneath, one <div> per line). Both sit
   in one scrolling box, so they can't drift apart, and only the lines that change are redrawn (a 4,000-line note stays
   quick). Long lines wrap by default and the line numbers follow the wrapped lines; "Wrap" turns it off for code you
   want to see as it is. Pasted text is cleaned up: SAP GUI pads every copied line with spaces to the end of the editor,
   which used to send the view far to the right and leave the code cut off (v20).
   ABAP colours follow the SAP GUI ABAP Editor: keywords blue, literals green, comments grey, the rest plain. */

/* ---------- ABAP colours ---------- */
const ABAP_KW = new Set(`ABAP-SOURCE ABBREVIATED ABSTRACT ACCEPTING ACCORDING ACTIVATION ACTUAL ADD ADD-CORRESPONDING ADJACENT
  AFTER ALIAS ALIASES ALIGN ALL ALLOCATE ANALYZER AND ANY APPEND APPENDAGE APPENDING APPLICATION AREA ARITHMETIC AS
  ASCENDING ASSERT ASSIGN ASSIGNED ASSIGNING ASSOCIATION AT ATTRIBUTES AUTHORITY-CHECK AVG BACK BACKGROUND BACKUP
  BADI BASE BEFORE BEGIN BETWEEN BINARY BIT BLANK BLOCK BOUND BOUNDARIES BOUNDS BOXED BREAK-POINT BT BUFFER BY BYPASSING
  BYTE BYTE-CA BYTE-CN BYTE-CO BYTE-CS BYTE-NA BYTE-NS CA CALL CALLING CASE CASTING CATCH CENTERED CHAIN CHAIN-INPUT
  CHAIN-REQUEST CHANGE CHANGING CHAR-TO-HEX CHARACTER CHECK CHECKBOX CLASS CLASS-DATA CLASS-EVENTS CLASS-METHODS
  CLASS-POOL CLEANUP CLEAR CLIENT CLOSE CN CO COLLECT COLOR COMMENT COMMIT COMMUNICATION COMPARING COMPONENT COMPONENTS
  COMPUTE CONCATENATE CONDENSE CONNECTION CONSTANTS CONTEXT CONTEXTS CONTINUE CONTROLS CONVERSION CONVERT COPIES COPY
  CORRESPONDING COUNTRY CP CREATE CRITICAL CS CURRENCY CURSOR CUSTOMER-FUNCTION DATA DATABASE DATASET DECIMALS DEFAULT
  DEFERRED DEFINE DEFINITION DELETE DELETING DEMAND DESCENDING DESCRIBE DESTINATION DETAIL DIALOG DIRECTORY DISPLAY
  DISTINCT DIVIDE DIVIDE-CORRESPONDING DO DUMMY DUPLICATE DUPLICATES DURING DYNAMIC EDIT EDITOR-CALL ELSE ELSEIF EMPTY
  ENABLED ENCODING END END-ENHANCEMENT-SECTION END-LINES END-OF-DEFINITION END-OF-FILE END-OF-PAGE END-OF-SELECTION
  END-TEST-INJECTION END-TEST-SEAM ENDAT ENDCASE ENDCATCH ENDCHAIN ENDCLASS ENDDO ENDENHANCEMENT ENDEXEC ENDFORM
  ENDFUNCTION ENDIAN ENDIF ENDING ENDINTERFACE ENDLOOP ENDMETHOD ENDMODULE ENDON ENDPROVIDE ENDSELECT ENDTRY ENDWHILE
  ENDWITH ENHANCEMENT ENHANCEMENT-POINT ENHANCEMENT-SECTION ENHANCEMENTS ENTRIES ENTRY ENVIRONMENT EQ EQUIV ERRORMESSAGE
  EVENT EVENTS EXACT EXCEPT EXCEPTION EXCEPTION-TABLE EXCEPTIONS EXCLUDE EXCLUDING EXEC EXECUTE EXIT EXIT-COMMAND
  EXPANDING EXPIRATION EXPLICIT EXPONENT EXPORT EXPORTING EXTENDED EXTENSION EXTRACT FETCH FIELD FIELD-GROUPS
  FIELD-SYMBOL FIELD-SYMBOLS FIELDS FILE FILTER FILTER-TABLE FILTERS FINAL FIND FIRST FIRST-LINE FIXED-POINT FLUSH
  FOR FORM FORMAT FORWARD FOUND FRAME FRAMES FREE FRIENDS FROM FUNCTION FUNCTION-POOL FUNCTIONALITY GE GENERATE GET
  GIVING GLOBAL GROUP GROUPS GT HANDLE HANDLER HARMLESS HASHED HAVING HEAD-LINES HEADER HEADING HELP-ID HELP-REQUEST
  HIDE HIGH HOLD HOTSPOT ID IF IGNORING IMMEDIATELY IMPLEMENTATION IMPLEMENTATIONS IMPLICIT IMPORT IMPORTING IN INCLUDE
  INCLUDING INCREMENT INDEX INDEX-LINE INFOTYPES INHERITING INIT INITIAL INITIALIZATION INNER INOUT INPUT INSERT INSTANCE
  INSTANCES INTENSIFIED INTERFACE INTERFACE-POOL INTERFACES INTERNAL INTERVALS INTO INVERSE INVERTED-DATE IS JOB JOIN
  KEEP KEEPING KERNEL KEY KEYS KIND LANGUAGE LAST LATE LAYOUT LE LEADING LEAVE LEFT LEFT-JUSTIFIED LEFTPLUS LEFTSPACE
  LEGACY LENGTH LET LEVEL LEVELS LIKE LINE LINE-COUNT LINE-SELECTION LINE-SIZE LINEFEED LINES LIST LIST-PROCESSING
  LISTBOX LOAD LOAD-OF-PROGRAM LOB LOCAL LOCALE LOCATOR LOG-POINT LOGFILE LOGICAL LONG LOOP LOW LOWER LPI LT MAIL MAIN
  MAJOR-ID MAPPING MARGIN MARK MASK MATCH MATCHCODE MAX MAXIMUM MEDIUM MEMBERS MEMORY MESH MESSAGE MESSAGE-ID MESSAGES
  MESSAGING METHOD METHODS MIN MINIMUM MINOR-ID MODE MODIF MODIFIER MODIFY MODULE MOVE MOVE-CORRESPONDING MULTIPLY
  MULTIPLY-CORRESPONDING NA NAME NAMESPACE NATIVE NB NE NESTING NEW NEW-LINE NEW-PAGE NEW-SECTION NEXT NO NO-DISPLAY
  NO-EXTENSION NO-GAP NO-GAPS NO-GROUPING NO-HEADING NO-SCROLLING NO-SIGN NO-TITLE NO-TOPOFPAGE NO-ZERO NODE NODES
  NON-UNICODE NON-UNIQUE NOT NP NS NULL NUMBER OBJECT OBJECTS OBLIGATORY OCCURRENCE OCCURRENCES OCCURS OF OFF OFFSET ON
  ONLY OPEN OPTION OPTIONAL OPTIONS OR ORDER OTHER OTHERS OUT OUTER OUTPUT OUTPUT-LENGTH OVERLAY PACK PACKAGE PAD PADDING
  PAGE PAGES PARAMETER PARAMETER-TABLE PARAMETERS PART PARTIALLY PATTERN PERCENTAGE PERFORM PERFORMING PERSON PLACES
  POSITION PRAGMAS PRECOMPILED PREFERRED PRESERVING PRIMARY PRINT PRINT-CONTROL PRIORITY PRIVATE PROCEDURE PROCESS
  PROGRAM PROPERTY PROTECTED PROVIDE PUBLIC PUSHBUTTON PUT QUEUE-ONLY QUICKINFO RADIOBUTTON RAISE RAISING RANGE RANGES
  RAW READ READ-ONLY READER RECEIVE RECEIVED RECEIVER RECEIVING REDEFINITION REDUCE REF REFERENCE REFRESH REGEX REJECT
  RENAMING REPLACE REPLACEMENT REPORT REQUEST REQUESTED RESERVE RESET RESOLUTION RESPECTING RESPONSIBLE RESULT RESULTS
  RESUMABLE RESUME RETRY RETURN RETURNCODE RETURNING RIGHT RIGHT-JUSTIFIED RIGHTPLUS RIGHTSPACE RISK RMC_COMMUNICATION_FAILURE
  ROLLBACK ROWS RUN SAP SAP-SPOOL SAVING SCALE_PRESERVING SCAN SCIENTIFIC SCREEN SCROLL SCROLL-BOUNDARY SCROLLING SEARCH
  SECONDARY SECONDS SECTION SELECT SELECT-OPTIONS SELECTION SELECTION-SCREEN SELECTION-SET SELECTION-SETS SELECTION-TABLE
  SELECTIONS SEND SEPARATE SEPARATED SET SHARED SHIFT SHORT SHORTDUMP-ID SIGN SIMPLE SIMULATION SINGLE SIZE SKIP SKIPPING
  SMART SOME SORT SORTABLE SORTED SOURCE SPECIFIED SPLIT SPOOL SPOTS SQL STABLE STAMP STANDARD START-OF-SELECTION STARTING
  STATE STATEMENT STATEMENTS STATIC STATICS STATUSINFO STEP-LOOP STOP STRUCTURE STRUCTURES STYLE SUBKEY SUBMATCHES SUBMIT
  SUBROUTINE SUBSCREEN SUBSTRING SUBTRACT SUBTRACT-CORRESPONDING SUFFIX SUM SUMMARY SUMMING SUPPLIED SUPPLY SUPPRESS
  SWITCH SYMBOL SYNCPOINTS SYNTAX SYNTAX-CHECK SYNTAX-TRACE SYSTEM-CALL SYSTEM-EXCEPTIONS TAB TABBED TABLE TABLES
  TABLEVIEW TABSTRIP TASK TEST TEST-INJECTION TEST-SEAM TESTING THEN THREAD TIME TIMES TITLE TITLEBAR TO TOKENIZATION
  TOKENS TOP-LINES TOP-OF-PAGE TRACE-FILE TRACE-TABLE TRAILING TRANSACTION TRANSFER TRANSFORMATION TRANSLATE
  TRANSPORTING TRMAC TRUNCATE TRUNCATION TRY TYPE TYPE-POOL TYPE-POOLS TYPES ULINE UNASSIGN UNDER UNICODE UNION UNIQUE
  UNIT UNIX UNPACK UNTIL UNWIND UP UPDATE UPPER USER USER-COMMAND USING UTF-8 VALID VALUE VALUE-REQUEST VALUES VARY
  VARYING VERIFICATION-MESSAGE VERSION VIA VISIBLE WAIT WARNING WHEN WHENEVER WHERE WHILE WIDTH WINDOW WINDOWS WITH
  WITH-HEADING WITH-TITLE WITHOUT WORD WORK WRITE WRITER XML XSD YES ZERO ZONE
  COND CONV CAST ME SUPER INTERSECT OPTIONAL ABAP_TRUE ABAP_FALSE SPACE`.split(/\s+/).filter(Boolean));
/* words SAP colours even right before "(": inline declarations and constructor operators */
const ABAP_KW_CALL = new Set(['DATA', 'FINAL', 'FIELD-SYMBOL', 'NEW', 'VALUE', 'CONV', 'COND', 'SWITCH', 'REF', 'CAST', 'EXACT', 'REDUCE', 'FILTER', 'CORRESPONDING']);
const hlSpan = (cls, s) => `<span class="${cls}">${esc(s)}</span>`;
/* one line of ABAP as coloured HTML. Comments: "*" in the first column, or from a double quote on. Literals: '…', `…`
   and |string templates| (their { embedded expressions } are coloured as code). A word right after - ~ -> => is a
   component or a method, not a keyword (ls_vbak-vbeln, vbak~erdat, lo_x->get), and so is a name followed by "(" or right
   after one with no space (ABAP puts spaces inside brackets, so DATA(lt) declares a variable called lt). */
function abapLine(l) {
  if (l[0] === '*') return hlSpan('hc', l);
  let out = '', i = 0, plain = '';
  const flush = () => { if (plain) { out += esc(plain); plain = ''; } };
  const lit = (from, to) => { flush(); out += hlSpan('hs', l.slice(from, to)); };
  const word = /[A-Za-z_\/][\w\/]*(?:-[A-Za-z_][\w\/]*)*/y;
  const code = (stop) => {                                        // code until the end, or until a "}" closing a template expression
    while (i < l.length) {
      const c = l[i];
      if (stop && c === '}') { flush(); return; }
      if (c === '"') { flush(); out += hlSpan('hc', l.slice(i)); i = l.length; return; }
      if (c === "'" || c === '`') { let j = i + 1; for (; j < l.length; j++) { if (l[j] === c) { if (l[j + 1] === c) { j++; continue; } break; } } lit(i, Math.min(l.length, j + 1)); i = j + 1; continue; }
      if (c === '|') { tmpl(); continue; }
      if (c === '#' && l[i + 1] === '#') { const m = /##[\w*]+/y; m.lastIndex = i; const r = m.exec(l); if (r) { flush(); out += hlSpan('hp', r[0]); i += r[0].length; continue; } }
      word.lastIndex = i; const w = /[A-Za-z_\/]/.test(c) && !/[\w\/]/.test(l[i - 1] || '') ? word.exec(l) : null;
      if (w) {
        const t = w[0], U = t.toUpperCase(), p1 = l[i - 1] || '', p2 = l[i - 2] || '';
        const comp = p1 === '-' || p1 === '~' || p1 === '<' || p1 === '(' || (p1 === '>' && (p2 === '-' || p2 === '='));   // ls_x-f, vbak~erdat, <fs>, lo->m, cl=>m, DATA(lt)
        let kw = !comp && ABAP_KW.has(U);                         // END-OF-SELECTION, FIELD-SYMBOLS, NO-GAP… are single words; ls_vbak-vbeln is a name
        if (kw && l[i + t.length] === '(' && !ABAP_KW_CALL.has(U)) kw = false;   // lines( ), condense( ): a function call, not the statement
        flush(); out += kw ? hlSpan('hk', t) : esc(t); i += t.length; continue;
      }
      plain += c; i++;
    }
  };
  const tmpl = () => {                                            // |text { expr } more text|
    let from = i; i++;
    while (i < l.length) {
      const c = l[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '|') { i++; break; }
      if (c === '{') { lit(from, i + 1); i++; code(true); from = i; if (l[i] === '}') { i++; out += hlSpan('hs', '}'); from = i; } continue; }
      i++;
    }
    if (i > from) lit(from, Math.min(i, l.length));
  };
  code(false); flush();
  return out;
}
const codeLine = (l, abap) => (abap ? abapLine(l) : esc(l)) || '​';

/* ---------- pasted text: SAP GUI line padding, Windows line ends, non-breaking spaces ---------- */
const cleanCode = s => s.replace(/\r\n?/g, '\n').replace(/ /g, ' ').replace(/[ \t]+$/gm, '');

/* ---------- the editor ---------- */
let NT = null; // the open editor: { kind: 'ticket' | 'note', id, back, timer, lines, abap }
const cePref = (k, def) => { try { const v = localStorage.getItem(k); return v == null ? def : v === '1'; } catch { return def; } };
const ceSetPref = (k, on) => { try { localStorage.setItem(k, on ? '1' : '0'); } catch { } };
const nWrapOn = () => cePref('dp.wrap2', true);          // v20: wraps by default (the old 'dp.nwrap' started unwrapped)
/* o: { kind, id, back, head (header HTML), text, abap, label, placeholder, colour } */
function codeEditor(o) {
  closeOverlays(); NT = { kind: o.kind, id: o.id, back: o.back, abap: !!o.abap, lines: [] };
  const wrap = nWrapOn();
  const n = document.createElement('div'); n.id = 'notes'; n.className = 'glass' + (wrap ? ' wrap' : '') + (o.abap ? ' abap' : ''); n.setAttribute('role', 'dialog'); n.setAttribute('aria-modal', 'true');
  if (o.colour) n.style.setProperty('--lc', o.colour);
  n.innerHTML = `<div class="nh">${o.head}</div>
    <div class="nb ce" id="nBox"><div class="ce-in"><div class="ce-gut" aria-hidden="true"><div id="nGut"></div></div>
      <div class="ce-ed"><pre class="ce-hl" id="nHl" aria-hidden="true"></pre><textarea id="nTa" class="ce-ta" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="${wrap ? 'soft' : 'off'}" aria-label="${esc(o.label)}" placeholder="${esc(o.placeholder)}"></textarea></div></div></div>
    <div class="nf"><span id="nCount"></span><span id="nWarn"></span><span class="sp"></span><span class="nhint">${L('Tab indents · Esc closes', 'Tab sangra · Esc cierra')}</span></div>`;
  document.body.appendChild(n); scrim(closeNotes);
  if (typeof pushFocus === 'function') pushFocus(n);
  const ta = $('#nTa', n), text = cleanCode(o.text || '');
  ta.value = text; if (text !== (o.text || '')) NT.dirty = true;          // notes pasted before v20 lose their padding too
  ta.addEventListener('input', nInput); ta.addEventListener('keydown', nKeys); ta.addEventListener('paste', nPaste);
  ta.addEventListener('scroll', () => { if (ta.scrollTop || ta.scrollLeft) { ta.scrollTop = 0; ta.scrollLeft = 0; } });   // the box scrolls, never the textarea
  nPaint(true); nCount();
  if (!reduced()) n.animate([{ opacity: 0, transform: 'translateY(16px) scale(.97)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 420, easing: CB });
  setTimeout(() => { if (o.focusTitle) { $('#nTitle')?.focus(); return; } ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); nReveal(); }, 60);
  return n;
}
/* redraw only the lines that changed; the numbers sit in the gutter (unwrapped) or beside each line (wrapped) */
function nPaint(all) {
  const ta = $('#nTa'), hl = $('#nHl'), g = $('#nGut'); if (!ta || !hl || !NT) return;
  const nl = ta.value.split('\n'), ol = all ? [] : NT.lines;
  if (all) hl.innerHTML = '';
  let a = 0; const max = Math.min(nl.length, ol.length);
  while (a < max && nl[a] === ol[a]) a++;
  let b = 0; while (b < max - a && nl[nl.length - 1 - b] === ol[ol.length - 1 - b]) b++;
  const kids = hl.children, rm = ol.length - a - b;
  for (let i = 0; i < rm; i++) kids[a].remove();
  const html = nl.slice(a, nl.length - b).map(l => `<div class="cl">${codeLine(l, NT.abap)}</div>`).join('');
  if (html) (kids[a] || null) ? kids[a].insertAdjacentHTML('beforebegin', html) : hl.insertAdjacentHTML('beforeend', html);
  NT.lines = nl;
  if (+g.dataset.n !== nl.length) { g.dataset.n = nl.length; g.textContent = Array.from({ length: nl.length }, (_, i) => i + 1).join('\n'); }
  if (ta.scrollTop || ta.scrollLeft) { ta.scrollTop = 0; ta.scrollLeft = 0; }
}
/* keep the caret in view: the box scrolls, so the browser's own "scroll to the caret" isn't enough sideways */
function nReveal() {
  const ta = $('#nTa'), box = $('#nBox'), hl = $('#nHl'); if (!ta || !box || !hl) return;
  const pos = ta.selectionEnd, v = ta.value, li = v.slice(0, pos).split('\n').length - 1, line = hl.children[li]; if (!line) return;
  const col = pos - (v.lastIndexOf('\n', pos - 1) + 1);
  let x = null, y = line.offsetTop, h = line.offsetHeight;
  const r = document.createRange(); let left = col, done = false;
  (function walk(nd) { if (done) return; if (nd.nodeType === 3) { const len = nd.data === '​' ? 0 : nd.data.length; if (left <= len) { r.setStart(nd, Math.min(left, nd.data.length)); r.collapse(true); done = true; } else left -= len; return; } for (const c of nd.childNodes) walk(c); })(line);
  if (done) { const rr = r.getClientRects()[0] || r.getBoundingClientRect(), br = box.getBoundingClientRect(); if (rr && (rr.left || rr.top)) { x = rr.left - br.left + box.scrollLeft; y = rr.top - br.top + box.scrollTop; h = rr.height || 20; } }
  const gw = $('.ce-gut', box)?.offsetWidth || 0, pad = 24;
  if (y < box.scrollTop + 8) box.scrollTop = Math.max(0, y - 8);
  else if (y + h > box.scrollTop + box.clientHeight - 8) box.scrollTop = y + h - box.clientHeight + 8;
  if (x != null && !$('#notes').classList.contains('wrap')) {
    if (x < box.scrollLeft + gw + pad) box.scrollLeft = Math.max(0, x - gw - pad);
    else if (x > box.scrollLeft + box.clientWidth - pad) box.scrollLeft = x - box.clientWidth + pad * 2;
  }
}
function nCount() {
  const ta = $('#nTa'); if (!ta || !NT) return; const v = ta.value, lines = v ? v.split('\n').length : 0;
  $('#nCount').textContent = L(`${lines} line${lines === 1 ? '' : 's'} · ${num(v.length)} characters`, `${lines} línea${lines === 1 ? '' : 's'} · ${num(v.length)} caracteres`);
  const w = $('#nWarn'), used = NT.kind === 'ticket' ? JSON.stringify(S.tickets).length / NOTES_MAX : partSize('days') / PART_MAX;
  w.className = used > .9 ? 'down' : 'faint';
  w.textContent = used > .6 ? (NT.kind === 'ticket' ? L(` · ticket space ${Math.round(used * 100)}% used`, ` · espacio de tickets al ${Math.round(used * 100)} %`) : L(` · notes space ${Math.round(used * 100)}% used`, ` · espacio de notas al ${Math.round(used * 100)} %`)) : '';
}
const NOTES_MAX = 900000; // the whole ticket list syncs as one document of up to ~900 KB
const PART_MAX = 900000;  // so do the days (tasks, appointments, notes…)
const partSize = p => { try { return JSON.stringify(Object.fromEntries((PARTS[p] || []).map(k => [k, S[k]]))).length; } catch { return 0; } };
function nSave() {
  const ta = $('#nTa'); if (!NT || !ta || NT.drop) return;
  const v = ta.value, ok = NT.kind === 'ticket' ? (() => { const t = tkById(NT.id); if (!t || (t.notes || '') === v) return false; t.notes = v; return true; })() : (() => { const n = S.pnotes.find(x => x.id === NT.id); if (!n || n.b === v) return false; n.b = v; n.at = Date.now(); return true; })();
  NT.dirty = false; if (!ok) return;
  save(); nCount();
  const sv = $('#nSaved'); if (sv) { sv.textContent = L('Saved', 'Guardado'); clearTimeout(sv._t); sv._t = setTimeout(() => { sv.textContent = ''; }, 1600); }
}
function nInput() { nPaint(); nReveal(); clearTimeout(NT?.timer); if (NT) NT.timer = setTimeout(nSave, 350); }
const nType = (ta, text) => { if (!document.execCommand('insertText', false, text)) ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end'); };
function nPaste(e) {
  const raw = e.clipboardData?.getData('text/plain'); if (raw == null) return;
  const t = cleanCode(raw); if (t === raw) return;                 // nothing to tidy: let the browser paste it
  e.preventDefault(); nType(e.currentTarget, t); nInput();
}
function nKeys(e) {
  const ta = e.currentTarget, { selectionStart: a, selectionEnd: b, value: v } = ta;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); clearTimeout(NT?.timer); NT.dirty = true; nSave(); const sv = $('#nSaved'); if (sv && !sv.textContent) { sv.textContent = L('Saved', 'Guardado'); setTimeout(() => { sv.textContent = ''; }, 1400); } return; }
  if (e.key === 'Tab') {
    e.preventDefault();
    if (a === b && !e.shiftKey) { nType(ta, '  '); }
    else {
      const ls = v.lastIndexOf('\n', a - 1) + 1, block = v.slice(ls, b);
      const out = block.split('\n').map(l => e.shiftKey ? l.replace(/^ {1,2}|^\t/, '') : '  ' + l).join('\n');
      ta.setSelectionRange(ls, b); nType(ta, out); ta.setSelectionRange(ls, ls + out.length);
    }
    nInput(); return;
  }
  if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && a === b) {
    const ls = v.lastIndexOf('\n', a - 1) + 1, ind = (v.slice(ls, a).match(/^[ \t]*/) || [''])[0];
    if (ind) { e.preventDefault(); nType(ta, '\n' + ind); nInput(); }
  }
  if (/^(Arrow|Page|Home|End)/.test(e.key)) requestAnimationFrame(nReveal);
}
function closeNotes() {
  const n = $('#notes'); if (!n) return;
  clearTimeout(NT?.timer); nSave();
  const was = NT; NT = null;
  n.id = ''; unscrim();
  if (typeof popFocus === 'function') popFocus(n, true);
  if (was?.kind === 'note') { clearTimeout(was.tt); const c = S.pnotes.find(x => x.id === was.id); if (c && !c.t.trim() && !c.b.trim()) S.pnotes = S.pnotes.filter(x => x !== c); save(); }   // an empty code note isn't kept
  const done = () => { n.remove(); if (was?.kind === 'ticket') { if (cur === 'work') flip(document.body, () => refresh('wbody')); if (was.back) setTimeout(() => openTicket(was.id), 60); } else if (was?.kind === 'note') notesRefresh(cur === 'notes'); };
  if (reduced()) return done();
  n.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px) scale(.98)' }], { duration: 180, easing: 'ease-in' }).finished.then(done);
}
A.nClose = () => closeNotes();
A.nWrap = el => {
  const on = !nWrapOn(); ceSetPref('dp.wrap2', on);
  const n = $('#notes'), box = $('#nBox'); n.classList.toggle('wrap', on); $('#nTa').setAttribute('wrap', on ? 'soft' : 'off'); el.setAttribute('aria-pressed', on);
  if (on) box.scrollLeft = 0; $('#nTa')?.focus({ preventScroll: true }); nReveal();
};
/* ABAP colours in a ticket's notes: off by default there (notes are often prose); code notes always have them */
A.nAbap = el => {
  if (!NT || NT.kind !== 'ticket') return;
  const on = !NT.abap; NT.abap = on; ceSetPref('dp.nabap', on);
  $('#notes').classList.toggle('abap', on); el.setAttribute('aria-pressed', on); nPaint(true); $('#nTa')?.focus({ preventScroll: true });
};
A.nCopy = () => { const v = $('#nTa')?.value || ''; navigator.clipboard?.writeText(v).then(() => toast(NT?.kind === 'note' ? L('Code copied', 'Código copiado') : L('Notes copied', 'Notas copiadas'), 'file'), () => toast(L('Clipboard not available', 'Portapapeles no disponible'), 'info')); };
addEventListener('beforeunload', () => { if (NT) { nSave(); try { writeLocal(); } catch { } } });
addEventListener('resize', () => { if (NT) nReveal(); });
