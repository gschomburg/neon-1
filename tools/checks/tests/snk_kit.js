// tools/checks/tests/snk_kit.js: Greg's meat notes, 2026-12-04, on SNEAKERNET: every description fits THE LOADOUT's
// card (5 lines of 34); the kit's message line names only its augments; YOUR KIT is a list (augments, skills, tools;
// tap one for its text); SABOTEUR cuts a PRESSURE TILE you've found by stepping on it; a new floor gets THE LINE WIPE.
// Run by tools/test.js.
module.exports = { name: 'snk_kit', query: 'nointro=1', body: `
  await settle();
  const D = () => __demo, errs = () => (window.__errs || []).length, e0 = errs();
  save.effects = 'full'; save.snk = { help: 1, owned: ['NP5', 'NP1', 'NPJ', 'NPM', 'NPW', 'NPN', 'NP2', 'NPE'], kit: 'CUSTOM', custom: { p: ['NPJ', 'NPW'], g: ['smoke', 'flea'] } }; save.snkOpen = true; persist();
  // every augment's, skill's and tool's text fits the card (sneakernet/loadout.js: 5 lines of 34)
  { const long = [];
    for (const [k, c] of Object.entries(SNK.CHIPS)) if (c[1] === 'snkp' && SNK.wrap(c[4], 34).length > 5) long.push(c[0]);
    for (const [k, it] of Object.entries(SNK.ITEMS)) if (SNK.wrap(it.desc, 34).length > 5) long.push(it.name);
    check(!long.length, 'every text fits THE LOADOUT card: ' + (long.join(', ') || 'yes')); }
  snkOpen('KITSEED'); await sleep(400);
  // the DEV panel's SKILL TREE form over THE LOADOUT: Esc closes the form, not THE LOADOUT under it (code review S8)
  { const kd = key => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })), form = document.getElementById('tree-form');
    check(D().screen === 'loadout', 'THE LOADOUT is up (' + D().screen + ')');
    D().tree.openTree(); check(!form.hidden, 'the SKILL TREE form opens');
    kd('Escape'); await sleep(50);
    check(form.hidden, 'Esc closes the form');
    check(D().screen === 'loadout', 'and THE LOADOUT stays'); }
  D().pickLoadout(); await sleep(300);
  check(D().S.msg === 'SHINOBI: SHADOW + LOADING.', 'the kit line: its name (SHADOW first: SHINOBI), its augments only (' + D().S.msg + ')');
  // YOUR KIT: a line each, augments, then skills, then tools; tapping one shows its text
  D().openKit(); await sleep(100);
  { const p = D().S.popup, tags = p.mine.map(m => m[0]), order = ['AUG', 'SKILL', 'TOOL', 'FEAT'];
    check(p && p.mine && tags.every((t, i) => !i || order.indexOf(t) >= order.indexOf(tags[i - 1])), 'YOUR KIT: augments, then skills, then tools (' + tags.join(' ') + ')');
    const i = tags.indexOf('TOOL'); D().chooseStation(i); await sleep(60);
    check(p.sel === i && D().S.popup === p, 'YOUR KIT: tap one, it shows that one'); }
  D().S.popup = null;
  // SABOTEUR: step onto a PRESSURE TILE you've found and it's cut, quietly
  { const S = D().S, f = S.floors[S.fi]; D().givePassives(['NPE']);
    let c = null; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!c && (f.t[S.y + j] || [])[S.x + i] === '.' && !(f.stations && f.stations.has((S.x + i) + ',' + (S.y + j)))) c = [i, j];
    if (!c) check(false, 'a free cell by you'); else {
      const k = (S.x + c[0]) + ',' + (S.y + c[1]), h0 = S.heat || 0; f.ptiles = new Map([[k, { armed: true, known: true }]]);
      D().act(c[0], c[1]); await sleep(80);
      check(!f.ptiles.get(k).armed && (S.heat || 0) === h0, 'SABOTEUR: a found tile stepped on is cut, no ALERT'); } }
  // LONG ARM (Greg, 2026-12-04): a machine you can see, from any distance: USE it (a TERMINAL: HACK); not the TELEPORTER
  { const S = D().S, f = S.floors[S.fi]; D().givePassives(['NPG']);
    let c = null; for (let y = 0; y < S.vis.length && !c; y++) for (let x = 0; x < S.vis[y].length && !c; x++) if (S.vis[y][x] && f.t[y][x] === '.' && Math.abs(x - S.x) + Math.abs(y - S.y) > 1 && !(f.stations && f.stations.has(x + ',' + y))) c = [x, y];
    if (!c) check(false, 'a seen cell away from you'); else {
      const k = c[0] + ',' + c[1], ids = async kind => { f.stations.set(k, { kind }); S.info = { x: c[0], y: c[1], glyph: '?', name: kind, text: '' }; D().draw(); await sleep(60); const r = D().hits.map(h => h.id); f.stations.delete(k); return r; };
      check((await ids('J')).includes('reach'), 'LONG ARM: USE a JUNCTION BOX across the room');
      check((await ids('T')).includes('hack'), 'LONG ARM: HACK a TERMINAL across the room');
      check(!(await ids('O')).includes('reach'), 'LONG ARM: not the TELEPORTER');
      S.info = null; } }
  // a new floor: THE LINE WIPE
  { st.lineWipe = null; D().goFloor(1); await sleep(30);
    check(!!st.lineWipe, 'a new floor: THE LINE WIPE'); await sleep(1500); }
  check(errs() === e0, 'no errors');
  SNK.stop(); await sleep(200);
` };
