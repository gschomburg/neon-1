// tools/checks/tests/sneakernet.js: SNEAKERNET inside the game (docs/SNEAKERNET.md "The merge plan", step 2). It loads
// with the game and does nothing till it's opened; opened (engine/snk_host.js snkOpen), its own root covers the screen,
// a run is built, and the game's keys stand down; its CSS can't reach the game's page; closed, the game has its keys
// and its palette back. Run by tools/test.js (a headless page).
module.exports = { name: 'sneakernet', body: `
  await settle();
  check(typeof SNK === 'object' && !SNK.booted && !document.getElementById('snk'), 'loaded with the game, nothing running');
  check(SNK.CSS.split('\\n').filter(l => /^(html|body|canvas|button|:root|[*])/.test(l)).length === 0, 'its CSS: every rule inside its own root');
  snkOpen('SAME0'); await sleep(300);
  const root = document.getElementById('snk');
  check(st.snk && SNK.on && root && !root.hidden, 'open: its own root shows');
  check(window.__demo && __demo.S && __demo.S.floors.length === 3 && __demo.S.seed === 'SAME0', 'open: a run, from the seed it was given');
  const t0 = st.lastInput; document.dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
  check(st.lastInput === t0, 'open: the game takes no keys');
  __demo.setPal(__demo.PALS.indexOf(save.palette) + 1);   // (its dev panel's palette: a different one)
  SNK.stop(); await sleep(1500);
  check(!st.snk && !SNK.on && root.hidden, 'closed: its root hidden, the game has its keys');
  check(C.bg === PALETTES[save.palette].bg, 'closed: the game is back in its own palette');
  snkOpen('SAME1'); await sleep(300);
  check(SNK.on && !root.hidden && __demo.S.seed === 'SAME1' && document.querySelectorAll('#snk').length === 1, 'open again: the same root, a new run');
  SNK.stop();
` };
