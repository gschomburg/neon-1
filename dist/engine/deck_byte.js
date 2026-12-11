// NeoN+1 engine/deck_byte.js: THE BYTE, YOUR DECK's secret codes (eight bits, ENTER): what each code does (DECK_CODES,
// BYTE_CALLS in engine/deck.js), the calls it rings, MONO. Its bits are drawn on the board and its card in
// engine/deck_screen.js. Moved out of deck_screen.js (code review F3, 2026-12-11).
'use strict';
NEON_FILES.push(['engine/deck_byte.js', 'v16.97']);


// A BYTE code that rings someone (engine/deck.js BYTE_CALLS). Each line is a training-style tag in their colors (engine/
// callouts.js showHint), a tap puts it away; the next comes up after its pause. A tap or key that isn't on a line (a
// chip, a menu, leaving THE DECK), or another popup, hangs up. st.byteCall: { who, lines, i, at (the last input it's
// seen), next (when the next line comes up), pop (the line that's up) }.
function byteCall(c) {
  byteHangUp();
  const bc = st.byteCall = { who: c.who, lines: c.lines, i: 0, at: st.lastInput || 0, next: performance.now() + c.lines[0][0], pop: null };
  bc.iv = setInterval(() => byteCallTick(bc), 100);
}
function byteHangUp() { const bc = st.byteCall; if (bc) clearInterval(bc.iv); st.byteCall = null; }
function byteCallTick(bc) {
  if (st.byteCall !== bc) return clearInterval(bc.iv);
  const now = performance.now();
  if (bc.pop) {   // a line is up: wait till it's put away (the tap that does it isn't "something else")
    if (st.hint && st.hint.pop === bc.pop) return;
    bc.pop = null; bc.at = st.lastInput || 0;
    if (++bc.i >= bc.lines.length) return byteHangUp();
    bc.next = now + bc.lines[bc.i][0];
    return;
  }
  if ((st.lastInput || 0) > bc.at || st.panelTitle !== 'THE DECK' || st.mode !== 'panel' || (st.hint && st.hint.pop) || st.callBox || st.pause) return byteHangUp();
  if (now < bc.next) return;
  const h = HACKERS[bc.who] || { name: bc.who.toUpperCase(), style: {} }, s = h.style || {};
  showHint({ col: { tag: s.fg || CALLOUT.col.tag, ink: s.bg || CALLOUT.col.ink, hint: s.bg || CALLOUT.col.hint, shadow: CALLOUT.col.shadow }, face: bc.who, name: h.name, text: bc.lines[bc.i][1] });
  bc.pop = st.hint.pop;
}
// MONO, THE BYTE's 00000001 (Greg, 2026-12-01): a hidden palette. The first time, it's yours (save.palsFound: SETTINGS
// offers it from then on, engine/core.js playerPalettes) and a card says so. Each time: on MONO, or back to BASIC if
// you're on it.
function byteMono() {
  const d = DECK, first = !(save.palsFound || []).includes('c_mono');
  if (first) { save.palsFound = (save.palsFound || []).concat('c_mono'); FEAT_QUEUE.push({ head: 'SECRET', lines: ['palette unlocked: MONO.', '', 'the color drains out.', 'enter it again for color.', '', 'MONO is in SETTINGS now too.'] }); }
  const off = save.palette === 'c_mono';
  save.palette = off ? DEFAULT_PALETTE : 'c_mono';
  refreshPalette(); persist(); Sound.buy();
  d.tick = { text: off ? '0x01: color back on.' : '0x01: MONO. the color drains out.', t: performance.now() };
}
function deckEnterByte() {
  const d = DECK, code = d.bits.join('');
  d.tick = { text: DECK_CODES[code] || 'NO CARRIER', t: performance.now() };
  Sound.ui();
  deckShow(22, 4, deckViewRows());   // the ticker answers on the board: bring it into view
  if (code === '01111111') setTimeout(() => d.bits.fill(0), 900);
  if (BYTE_CALLS[code]) byteCall(BYTE_CALLS[code]);
  if (code === '00000001') byteMono();
  if (code === '00001111') {   // OVERCLOCK: the cell at F, and it stays on (saved) until you enter it again
    d.overclock = !d.overclock; Sound.buy();
    if (!d.overclock) d.tick = { text: '0x0F: OVERCLOCK off. your cell runs at its own power.', t: performance.now() };
  }
}
