// tools/checks/tests/tabslide.js: changing tabs slides the page (engine/effects.js tabSlide; the UI pass, Greg
// 2026-11-30): HOW TO PLAY, THE CODEX, THE BOARD, the leaderboard. The rows under the tab strip slide, rows the same on
// both pages hold still, it ends on its own, and REDUCED effects turn it off. Run by tools/test.js.
module.exports = { name: 'tabslide', body: `
  await settle();
  const frames = async n => { for (let i = 0; i < n; i++) await new Promise(r => requestAnimationFrame(r)); };
  const rowOf = id => { const h = hits.find(x => x.id === id); return h ? h.cr[1] : null; };
  openHelp('intro'); await sleep(700);
  const subRow = rowOf('hsub_intro');
  st.keyHandler('arrowright');
  check(!!st.slide && st.slide.dir === 1, 'HOW TO PLAY: arrow right slides');
  check(st.slide && st.slide.top === subRow + 1, 'under the sub-tabs (' + (st.slide && st.slide.top) + ' / ' + subRow + ')');
  await frames(3);
  check(st.slide && st.slide.same && st.slide.same.size > 0, 'rows the same on both pages hold still: ' + (st.slide && st.slide.same ? st.slide.same.size : 0));
  check(st.slide && st.slide.dxOld <= 0, 'the old page goes left');
  await sleep(FX_LOOKS.tabslide.ms + 220); await frames(2);
  check(!st.slide, 'it ends');
  st.keyHandler('arrowleft'); check(st.slide && st.slide.dir === -1, 'arrow left slides the other way');
  await sleep(FX_LOOKS.tabslide.ms + 220);
  // a main tab: under the main tabs
  const mainRow = rowOf('htab0');
  hits.find(x => x.id === 'htab1').onTap();
  check(st.slide && st.slide.top === mainRow + 1, 'a main tab slides under the main tabs');
  await sleep(FX_LOOKS.tabslide.ms + 220);
  // REDUCED: none
  save.effects = 'reduced';
  st.keyHandler('arrowright'); check(!st.slide, 'no slide with REDUCED effects');
  save.effects = 'full';
  await sleep(300);
  // THE CODEX
  openCodex('items'); await sleep(700);
  st.keyHandler('arrowright'); check(!!st.slide, 'THE CODEX slides');
  await sleep(FX_LOOKS.tabslide.ms + 220);
  // THE BOARD
  openBoard(); await sleep(800); CALL_QUEUE.length = 0; st.callBox = null; FEAT_QUEUE.length = 0; st.featBox = null;
  st.keyHandler('arrowright'); check(!!st.slide, 'THE BOARD slides');
  // another screen while it slides: it stops
  openHelp('intro'); await frames(3);
  check(!st.slide, 'another screen stops it');
  await sleep(FX_LOOKS.tabslide.ms + 220);
  // the arrows as a cursor (engine/textboard.js tabKeys): HOW TO PLAY
  const key = async k => { st.keyHandler(k); await sleep(80); };
  st.kbFocus = st.hoverBtn = null;
  await key('arrowup'); check(st.kbFocus === 'hsub_intro', 'HOW TO PLAY: up from the page: the sub-tabs: ' + st.kbFocus);
  await key('arrowright'); check(HELP_LAST.page === 1 && st.kbFocus === 'hsub_net', 'right on the sub-tabs: NET, the cursor with it');
  await key('arrowup'); check(st.kbFocus === 'htab0', 'up: the main tabs');
  await key('arrowright'); check(st.kbFocus === 'htab1' && HELP_PAGES[HELP_LAST.page].id === 'runs', 'right on the main tabs: ADVANCED');
  await key('arrowdown'); check(st.kbFocus === 'hsub_runs', 'down: the sub-tabs');
  await key('arrowdown'); check(!st.kbFocus, 'down: the page');
  await key('arrowright'); check(HELP_PAGES[HELP_LAST.page].id === 'board' && !st.kbFocus, 'right in the page: the next sub-tab');
  await key('arrowleft'); await key('arrowleft'); check(HELP_PAGES[HELP_LAST.page].id === 'pier', 'left round its own group: ' + HELP_PAGES[HELP_LAST.page].id);
  // THE BOARD: REP's levels are its sub-tabs
  openBoard('rep'); await sleep(800); CALL_QUEUE.length = 0; st.callBox = null; FEAT_QUEUE.length = 0; st.featBox = null;
  st.kbFocus = st.hoverBtn = null;
  for (let i = 0; i < 30; i++) st.keyHandler('arrowup');
  check(st.kbFocus === 'tbr', 'THE BOARD: up and up from REP\\'s list reaches the main tabs: ' + st.kbFocus);
  await key('arrowdown'); check(/^rps_/.test(st.kbFocus), 'down: REP\\'s levels: ' + st.kbFocus);
  st.kbFocus = st.hoverBtn = null;
` };
