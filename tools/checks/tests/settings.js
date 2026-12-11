// tools/checks/tests/settings.js: SETTINGS' rows (Greg, 2026-12-10: batch 12d). A choice is `name [ < ] VALUE [ > ]`,
// an on/off `[x] name` (engine/menus.js settingRows), and a tap on the palette's name opens a list of every palette
// (palRow): a tap tries one, a second tap keeps it and goes back. The pause menus share the rows. Run by tools/test.js.
module.exports = { name: 'settings', body: `
  await settle();
  const keep = { palette: save.palette, corpColors: save.corpColors, ads: save.ads, effects: save.effects, tapMode: save.tapMode };
  const hit = id => { buildScene(performance.now()); return hits.find(h => h.id === id); };
  const txt = () => { const rows = {}; for (const c of buildScene(performance.now())) { const y = Math.round(c.cy), x = Math.round(c.cx); if (x < 0 || x >= L.wc) continue; (rows[y] = rows[y] || Array(L.wc).fill(' '))[x] = c.ch; } return Object.values(rows).map(r => r.join('')).join(String.fromCharCode(10)); };
  const off = () => buildScene(performance.now()).filter(c => c.own !== 'fx' && (c.cx < 0 || c.cx >= L.wc)).length;
  save.corpColors = true; save.ads = true; save.effects = 'full'; save.tapMode = 'one';
  openSettings(); await sleep(500);
  { const t = txt(); say(t);
    check(/palette +\\[ < \\] +\\S.*\\[ > \\]/.test(t) && /effects +\\[ < \\] +FULL +\\[ > \\]/.test(t) && /gear +\\[ < \\] +TAP ONCE +\\[ > \\]/.test(t), 'the choices: name [ < ] VALUE [ > ]');
    check(/\\[x\\] corp colors/.test(t) && /\\[x\\] ads/.test(t), 'the on/offs: [x] corp colors, [x] ads'); }
  check(off() === 0, 'nothing off the sides');
  // the steppers and the boxes
  const ks = playerPalettes(), p0 = save.palette;
  hit('pal').onTap(); check(save.palette === ks[(ks.indexOf(p0) + 1) % ks.length], '[ > ]: the next palette');
  hit('palL').onTap(); check(save.palette === p0, '[ < ]: back');
  hit('fx').onTap(); check(save.effects === 'reduced', 'effects: REDUCED'); hit('fxL').onTap(); check(save.effects === 'full', 'effects: FULL again');
  hit('ccol').onTap(); await sleep(50); check(!save.corpColors && /\\[ \\] corp colors/.test(txt()), 'corp colors: off, [ ]');
  hit('ads').onTap(); check(save.ads === false, 'ads: off');
  // the palette's list
  hit('palN').onTap(); await sleep(200);
  { const t = txt(); say(t); check(/PALETTE/.test(t) && !!hit('plk' + p0) && !!hit('pldone') && !hit('palN'), 'a tap on its name: the list, yours in it, DONE'); }
  check(off() === 0, 'the list: nothing off the sides');
  const other = ks.find(k => k !== p0 && hit('plk' + k));
  hit('plk' + other).onTap(); await sleep(50);
  check(save.palette === other && !!hit('pldone'), 'a tap tries one: it is yours, the list stays');
  hit('plk' + other).onTap(); await sleep(50);
  check(!hit('pldone') && !!hit('palN') && save.palette === other, 'a second tap keeps it: back to SETTINGS');
  hit('palN').onTap(); await sleep(100); st.keyHandler('escape'); await sleep(50);
  check(!hit('pldone') && !!hit('palN'), 'Esc in the list: back to SETTINGS');
  // SNEAKERNET's pause menu: the same rows, without gear and corp colors
  { const ls = snkPauseLines(), ids = ls.flatMap(l => l.row ? l.row.map(b => b.id) : [l.id]).filter(Boolean);
    check(ids.includes('ppalN') && ids.includes('pfx') && !ids.includes('ptap') && !ids.includes('pccol'), 'SNEAKERNET pause: palette and effects rows (' + ids.join(' ') + ')'); }
  Object.assign(save, keep); refreshPalette(); persist(); swapTo(showTitle);
` };
