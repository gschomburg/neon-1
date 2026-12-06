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

  // GRAPPLE picks a cell (Greg, 2026-12-06): tap it and the cells it reaches light up; a tap on one zips you there, and
  // stops there; a tap anywhere else puts it away. (MAP_Y 8: the board's first map row)
  { snkOpen('GRAP1'); await sleep(300); __demo.pickLoadout(); await sleep(100);
    const D = __demo, S = D.S, f = S.floors[S.fi], T = (x, y) => (f.t[y] || [])[x]; let spot = null;
    for (let y = 1; y < f.t.length - 1 && !spot; y++) for (let x = 1; x < f.t[0].length - 6 && !spot; x++)
      if ([0, 1, 2, 3, 4, 5].every(i => T(x + i, y) === '.') && !f.pats.some(p => p.y === y && p.x >= x && p.x <= x + 5)) spot = [x, y];
    if (!spot) check(false, 'a run of floor to GRAPPLE along'); else {
      S.x = spot[0]; S.y = spot[1]; S.gear = [{ key: 'grapple', n: 2 }];
      D.useGear('grapple');
      check(S.aim === 'GRAPPLE', 'GRAPPLE: aiming');
      D.mapTap({ x: spot[0] + 3, y: spot[1] + 8 }); await sleep(900);
      check(S.x === spot[0] + 3 && S.y === spot[1] && S.gear[0].n === 1 && !S.aim, 'a tap on a lit cell: zipped there and stopped (' + (S.x - spot[0]) + ')');
      D.useGear('grapple');
      const x0 = S.x, y0 = S.y; D.mapTap({ x: x0 + 1, y: y0 + 1 + 8 }); await sleep(200);   // (a slant: not one of its lines)
      check(!S.aim && S.x === x0 && S.y === y0 && S.gear[0].n === 1, 'a tap off the lit cells: put away, nothing spent'); }
    SNK.stop(); await sleep(300); }
` };
