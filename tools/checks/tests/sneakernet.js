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
  check(__demo.screen === 'loadout', 'a run opens on THE LOADOUT');
  __demo.pickLoadout(); check(!__demo.screen, 'dive in: the run');
  if (__demo.helpOpen) __demo.toggleHelp();   // (a first run opens the help)
  { const t0 = __demo.S.turn, f0 = st.kbFocus, m0 = st.mode; document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));   // (space: a wait, SNEAKERNET's; the game's would press its focus)
    check(__demo.S.turn === t0 + 1 && st.kbFocus === f0 && st.mode === m0 && !st.pause, 'open: its keys, not the game\\'s'); }
  // it paints inside the game's frame (render: snkPaint), on the game's canvas; its own canvas stays hidden
  { const p0 = SNK.paint; let n = 0; SNK.paint = gg => { n++; p0(gg); }; await sleep(400); SNK.paint = p0;
    check(n > 3 && st.snkDrew, 'it paints in the game frames (' + n + ' in 0.4s)');
    check(root.classList.contains('hosted') && getComputedStyle(document.getElementById('cv')).display === 'none', 'its own canvas hidden: the game canvas only'); }
  // a tap on its [ NEW ] (top right: a new run) takes; with the game's menu up, the tap waits and the menu draws
  const tapAt = (cx, cy) => { const x = L.ox + (cx + 0.5) * L.cw, y = L.oy + (cy + 0.5) * L.chh;
    for (const t of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 7, pointerType: 'mouse', bubbles: true })); };
  st.pause = true; await sleep(100); const sdP = __demo.S.seed; tapAt(32, 0); await sleep(100);
  check(__demo.S.seed === sdP && !st.snkDrew, 'the game menu up: it draws over, and the tap is not SNEAKERNET\\'s');
  st.pause = false; await sleep(100); tapAt(32, 0); await sleep(100);
  check(__demo.S.seed !== sdP, 'a tap on its [ NEW ]: a new run');
  __demo.setPal(__demo.PALS.indexOf(save.palette) + 1);   // (its dev panel's palette: a different one)
  SNK.stop(); await sleep(1500);
  check(!st.snk && !SNK.on && root.hidden, 'closed: its root hidden, the game has its keys');
  check(C.bg === PALETTES[save.palette].bg, 'closed: the game is back in its own palette');
  snkOpen('SAME1'); await sleep(300);
  check(SNK.on && !root.hidden && __demo.S.seed === 'SAME1' && document.querySelectorAll('#snk').length === 1, 'open again: the same root, a new run');
  // its music: its own track, sneaking (level 1), then the ALARM (level 3)
  { const m = musicState(); check(m.song === trackFor('sneakernet') && m.level === 1, 'its music: its own track, low (' + m.song + ' ' + m.level + ')'); }
  __demo.pickLoadout(); __demo.trip(); await sleep(50);
  { const m = musicState(); check(m.level === 3, 'its music: the ALARM brings the level up (' + m.level + ')'); }
  // a run's end: [ BACK  OUT ] (under the result's buttons) takes you back to the game
  __demo.S.over = { win: false, head: 'T E S T', lines: ['a test.'] }; await sleep(150);
  tapAt(14, 8 + 8 + 12); await sleep(150);
  check(!st.snk && !SNK.on && root.hidden, 'the result screen: [ BACK  OUT ] goes back to the game');
  // the dev menu: [training] and [the BBS] open the set runs
  const hit = devMenuLines().flatMap(l => l.row || [l]).find(b => b.id === 'snktr');
  check(!!hit, 'the dev menu: a [training] button');
  if (hit) { hit.onTap(); await sleep(300); check(SNK.on && __demo.S.training, 'the dev menu: [training] opens THE TRAINING'); }
  SNK.stop();
` };
