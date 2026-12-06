// tools/checks/tests/snk_fixes1206.js: SNEAKERNET fixes from Greg's 2026-12-06 notes. A SCANNER's beam in view drew
// with armBeam, which stayed in sneakernet/look.js when floors' look moved there: the frame threw, and everything under
// that row (you, the buttons) went undrawn till the beam swung away (Greg saw it with friendly CAMs on). Run by tools/test.js.
module.exports = { name: 'snk_fixes1206', body: `
  await settle();
  save.ads = false; save.snkOpen = true;
  snkOpen('ARM1'); await sleep(600); if (__demo.screen === 'loadout') { __demo.scr.go(); await sleep(800); }
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(300);
  const S = __demo.S, f = S.floors[S.fi];
  // a SCANNER on you, its beam along the row (a beam goes till a wall), and the whole floor seen and in view
  f.arm = { x: S.x, y: S.y, dir: 0, off: 0 };
  for (let y = 0; y < f.seen.length; y++) for (let x = 0; x < f.seen[y].length; x++) { f.seen[y][x] = true; if (S.vis && S.vis[y]) S.vis[y][x] = true; }
  // (SNEAKERNET paints as the frame renders: watch the game's frame errors for a few frames)
  const errs = [], oe = console.error;
  console.error = (...x) => { errs.push(x.map(String).join(' ')); oe.apply(console, x); };
  await sleep(600);
  console.error = oe;
  check(f.t[S.y][S.x + 1] !== '#', 'the beam has room to show (' + f.t[S.y][S.x + 1] + ')');
  check(!errs.some(e => /frame error/.test(e)), 'the frame draws with a SCANNER beam in view' + (errs.length ? ' (' + errs[0].slice(0, 120) + ')' : ''));
  SNK.stop(); await sleep(300);
` };
