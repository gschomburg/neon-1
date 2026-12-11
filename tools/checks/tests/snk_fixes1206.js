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

  // CUSTOM's name (Greg, 2026-12-06): the first augment's, unless a combo has one of its own; TEMP with neither
  { const n = (p, g) => SNK.customName({ p, g });
    check(n(['NPJ', '-'], ['flare', 'noise']) === 'SHINOBI' && n(['-', 'NPW'], ['flare', 'noise']) === 'INSPECTOR', 'by its augment (' + n(['NPJ', '-'], ['flare', 'noise']) + ')');
    check(n(['NPH', 'NPJ'], ['flare', 'noise']) === 'PHANTOM' && n(['NP4', '-'], ['flare', 'adren']) === 'FLASH' && n(['-', '-'], ['drill', 'smoke']) === 'FIREMAN', 'combos, any order');
    check(n(['-', '-'], ['flare', 'noise']) === 'TEMP', 'no augment, no combo: TEMP');
    const all = Object.values(SNK.AUG_NAMES).concat(SNK.COMBO_NAMES.map(c => c[0]), ['TEMP']);
    check(all.every(s => s.length <= 9), 'every name 9 letters at most (the header puts ALERT after it)'); }

  // CUSTOM's picker: a tap on a row opens it; a tap picks (it stays up), a second tap on it closes it
  { save.snk = { help: 1, owned: ['NP5', 'NPJ', 'NPH'], kit: 'CUSTOM', custom: { p: ['-', '-'], g: ['flare', 'noise'] } }; persist();   // (as tests/snk_kit.js)
    snkOpen('PICK1'); await sleep(400);
    const D = __demo;
    const L = D.scr; L.tab = 5; await sleep(150);   // (CUSTOM: after the 5 trees)
    L.tap(20, 12); await sleep(150);
    check(!!L.pick && L.pick.row === 0, 'a tap on an AUG row opens its picker');
    L.tap(10, 13); await sleep(150);   // (its list: - none -, then the augments you own)
    check(!!L.pick && L.name === 'SHINOBI', 'a tap picks it, the picker stays up, the name follows (' + L.name + ')');
    L.tap(10, 13); await sleep(150);
    check(!L.pick, 'a second tap on it closes the picker');
    L.tap(20, 14); await sleep(150); L.tap(10, 13); await sleep(150); L.tap(20, 0); await sleep(150);   // (the second AUG row; its list leaves SHADOW out: FADE is second; then a tap off the box)
    check(!L.pick && L.name === 'PHANTOM', 'SHADOW and FADE: PHANTOM; a tap off the box closes it (' + L.name + ')');
    SNK.stop(); await sleep(300); }

  // a long list in CUSTOM's picker: the game's "more" rows (2026-12-10, the deck's windows de-duplicated). A "more" tap
  // scrolls it, past the pick, and the picker stays up. (Two nodes in every tree: every tree's tools.)
  { save.snk = { help: 1, owned: ['NP5', 'NPB', 'NPM', 'NPL', 'pk:sec', 'NP2', 'NPU', 'NP3', 'NPN', 'NP8'], kit: 'CUSTOM', custom: { p: ['-', '-'], g: ['flare', 'noise'] } }; persist();
    snkOpen('PICK2'); await sleep(400);
    const L = __demo.scr; L.tab = 5; await sleep(150);
    L.tap(20, 16); await sleep(150);   // (the first TOOL row)
    check(!!L.pick && L.pick.row === 2, 'a tap on a TOOL row opens its picker');
    const top0 = L.pick.top;
    L.tap(20, 25); await sleep(150);   // (the "more" row at the bottom: the box's rows 11-26)
    check(!!L.pick && L.pick.top === top0 + 3, 'the bottom "more" scrolls it down 3 (' + top0 + ' to ' + L.pick.top + ')');
    L.tap(20, 12); await sleep(150);
    check(!!L.pick && L.pick.top === top0, 'the top "more" scrolls it back (' + L.pick.top + ')');
    SNK.stop(); await sleep(300); }
` };
