// tools/checks/tests/fixes1211.js: the small batch of 2026-12-11. POPS's line on your first chip drop (engine/deck.js
// deckFirstDrop), arrow keys on the bench's lists (engine/bench.js benchListKey), the main quest's shimmer
// (engine/fx.js shimmer), the deaths that skip die() still counting for the codex (engine/runend.js dieCodex), and G0D
// MAZE's place saved with the run (engine/save.js CORP_SAVE). Run by tools/test.js.
module.exports = { name: 'fixes1211', body: `
  await settle();
  save.ads = false;
  const clear = () => { CALL_QUEUE.length = 0; st.callBox = null; FEAT_QUEUE.length = 0; st.featBox = null; };
  save.deck = deckFreshSave(); save.deck.popsSeen = true; save.deck.off = [];
  save.legacy = save.legacy || {}; save.legacy.bench = 1;
  save.bench = { letters: { A: 2 }, locker: [null, null, null, null, null], pins: [], popsSeen: true, blankSeen: true, bpSeen: true };
  B.startRun('FIX1211', false); await settle('start');
  const run = st.run; run.practice = false; clear();

  // POPS's line on the first chip drop: once a save
  addItem(deckChipItem('KL9'));
  check(save.deck.dropSeen === true, 'the first chip drop is noted');
  check(CALL_QUEUE.some(c => c.who === 'pops' && /deck/.test(c.lines.join(' '))), 'POPS says how it gets home');
  clear(); addItem(deckChipItem('CT1'));
  check(!CALL_QUEUE.length, 'not on the next one');
  clear();

  // the bench's lists: left / right switch the sub-tab, up / down move the pick, up past the top goes to the sub-tabs
  openBench({ id: 'fx', type: 'repair' }); await sleep(800); clear();
  const b = st.bench;
  benchTab('book'); await settle('book'); await sleep(300); clear();
  st.kbFocus = st.hoverBtn = null;
  const k0 = bookKind();
  st.keyHandler('arrowright');
  check(bookKind() !== k0, 'BOOK: right switches the sub-tab (' + k0 + ' > ' + bookKind() + ')');
  b.bkSel = 0;
  st.keyHandler('arrowdown'); check(b.bkSel === 1, 'BOOK: down moves the pick: ' + b.bkSel);
  st.keyHandler('arrowup'); check(b.bkSel === 0, 'BOOK: up moves it back');
  st.keyHandler('arrowup'); check(st.kbFocus === 'bks_' + bookKind(), 'BOOK: up past the top: the sub-tabs: ' + st.kbFocus);
  st.keyHandler('arrowup'); check(st.kbFocus === 'bt_book', 'then the main tabs: ' + st.kbFocus);
  st.kbFocus = st.hoverBtn = null;
  benchTab('locker'); await settle('locker'); await sleep(300); clear();
  st.kbFocus = st.hoverBtn = null;
  st.keyHandler('arrowright'); check(b.lkView === 'store', 'LOCKER: right: STORE (' + b.lkView + ')');
  st.keyHandler('arrowleft'); check(b.lkView === 'take', 'LOCKER: left: TAKE');
  b.lkSel = 0; st.keyHandler('arrowdown'); check(b.lkSel === 1, 'LOCKER: down moves the pick');
  st.kbFocus = st.hoverBtn = null;
  benchLeave(); await settle('leave'); clear();

  // the main quest's shimmer: lights its letters now and then, never past alpha
  const S = FX_LOOKS.shimmer;
  let lit = 0, most = 0;
  for (let t = 0; t < S.every; t += 20) for (let i = 0; i < 14; i++) { const a = FX.shimmer(i, 14, t); if (a > 0) lit++; most = Math.max(most, a); }
  check(lit > 0 && most <= S.alpha + 1e-9, 'SHIMMER lights letters, at most alpha (' + most.toFixed(2) + ')');
  check(FX.shimmer(0, 14, S.ms + 10) === 0, 'and rests between passes');

  // a death that skips die() still counts for the codex
  const key = Object.keys(CORP_TELL)[0], c0 = st.corp;
  st.corp = { hasBoss: true, def: { key } };
  const lost0 = corpStat(key).lost;
  dieCodex(run);
  check(corpStat(key).lost === lost0 + 1, 'dieCodex: the corp\\'s loss is on its record');
  st.corp = c0;

  // G0D MAZE's place goes with the run
  check(CORP_SAVE.includes('maze'), 'the maze is in CORP_SAVE');
` };
