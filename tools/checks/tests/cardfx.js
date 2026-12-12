// tools/checks/tests/cardfx.js: card colors that move (Greg's batch 5, 2026-11-30). data/palettes.js styles with fx
// (BOREALIS, CORRUPT, SIGNAL, BLOOM, KABOOM new; CHROME, PLASMA, MATRIX, VOID given one), drawn by engine/fx.js
// CARD_FX through engine/multiplayer.js styleFx; THE BOARD > YOU's color picker (engine/the_board.js drawColorPick).
// Run by tools/test.js.
module.exports = { name: 'cardfx', body: `
  await settle();
  const names = PLAYER_STYLES.map(s => s.name);
  check(PLAYER_STYLES.length === 32, '32 card colors (' + PLAYER_STYLES.length + ')');
  const moving = PLAYER_STYLES.filter(s => s.fx).map(s => s.name + ':' + s.fx).join(' ');
  check(['BLOOD:bleed', 'BOREALIS:aurora', 'CORRUPT:corrupt', 'SIGNAL:signal', 'BLOOM:bloom', 'KABOOM:kaboom', 'CHROME:shine', 'PLASMA:embers', 'MATRIX:rain', 'VOID:stars', 'SUNSET:shift', 'AMBER:tech', 'LAGOON:ripple'].every(k => moving.includes(k)), 'the ones that move: ' + moving);
  check(['BOREALIS', 'CORRUPT', 'SIGNAL', 'BLOOM', 'KABOOM'].every(n => PLAYER_STYLES[names.indexOf(n)].locked), 'the new five are locked (CHROMATOPHORE)');
  // each effect does something over a few seconds, on a 5-row card, and stays in its row
  for (const s of PLAYER_STYLES.filter(s => s.fx)) {
    let ops = 0, outside = 0; const text = '   ' + 'SOME NAME'.padEnd(20) + '   ', blank = ' '.repeat(text.length), card = [text, blank, text, blank, blank];   // (a card: rows of text and blank rows: BLOOD's drops fall from a letter, over the rows under it)
    for (let t = 0; t < 12000; t += 97) for (let row = 0; row < 5; row++) FX.card(s.fx, t, card[row], row, 5, 3, { rowText: r => card[r] || '',
      bg: (i, c, a) => { ops++; if (i < 0 || i >= text.length || !(a >= 0)) outside++; },
      put: (i, ch) => { ops++; if (i < 0 || i >= text.length || !ch) outside++; },
      set: (i) => { ops++; if (i < 0 || i >= text.length) outside++; },
      shift: () => { ops++; } });
    check(ops > 20 && outside === 0, s.name + ' (' + s.fx + '): ' + ops + ' marks in 12s, none outside the card');
  }
  // BLOOD's drops go over the letters and take their place (Greg, 2026-12-10): some marks land on a letter's cell
  { let onLetter = 0; const text = '   ' + 'SOME NAME'.padEnd(20) + '   ', card = [text, text, text, text];
    for (let t = 0; t < 12000; t += 97) for (let row = 0; row < 4; row++) FX.card('bleed', t, card[row], row, 4, 3, { rowText: r => card[r] || '',
      bg: () => {}, put: () => {}, set: (i, ch) => { if (card[row][i] !== ' ' && ch) onLetter++; }, shift: () => {} });
    check(onLetter > 20, 'BLOOD: its drops land over letters (' + onLetter + ')'); }
  // what's open (Greg, 2026-11-30): the first 12 (NEON to PLASMA; ROUGELIKE 3rd since 2026-12-10) from the start; a feat opens most of the rest; CHROMATOPHORE all
  { const l0 = save.legacy, f0 = save.feats; save.legacy = {}; save.feats = {};
    const open = PLAYER_STYLES.map((s, i) => styleOpen(i)); check(open.slice(0, 12).every(Boolean) && !open.slice(12).some(Boolean) && names[2] === 'ROUGELIKE' && PLAYER_STYLES[names.indexOf('BLOOD')].locked, 'with nothing: the first 12 (ROUGELIKE 3rd) are open, the rest (BLOOD) locked');
    const lag = names.indexOf('LAGOON'); save.feats.castaway = Date.now(); check(styleOpen(lag) && featColors('castaway')[0] === 'LAGOON', 'CAST AWAY opens LAGOON');
    check(featColors('beat_d0g')[0] === 'CORRUPT' && featColors('g0dslayer')[0] === 'BLOOM', 'd0g x5 opens CORRUPT, G0D SLAYER opens BLOOM');
    check(featPage({ feat: 'castaway' }).some(r => /unlocked color: LAGOON/.test(r.t)), 'the feat box says: unlocked color: LAGOON');
    check(PLAYER_STYLES.filter(s => s.feat).every(s => FEAT_BY_ID[s.feat]), 'every color feat is a real feat');
    save.feats = {}; save.legacy = { chroma: 1 }; check(PLAYER_STYLES.every((s, i) => styleOpen(i)), 'CHROMATOPHORE: all of them');
    save.legacy = l0; save.feats = f0; }
  // the picker: tap the color's name on YOU
  save.legacy = Object.assign(save.legacy || {}, { chroma: 0 }); const prof = profile(); prof.style = 0; persist();
  openBoard('you'); await sleep(500);
  const hit = id => { buildScene(performance.now()); return hits.find(h => h.id === id); };
  hit('pcolorN').onTap(); await sleep(200);
  check(!!hit('cpk0') && !!hit('cpk31') && !!hit('cpdone'), 'the picker: a swatch for every color, and DONE');
  const bor = names.indexOf('BOREALIS');
  hit('cpk' + bor).onTap(); await sleep(100);
  check(profile().style === 0, 'a locked one: not yours yet');
  save.legacy.chroma = 1; await sleep(150); hit('cpk' + bor).onTap(); await sleep(100);   // (a frame first: the swatch's tap is made as it draws)
  check(profile().style === bor, 'CHROMATOPHORE: BOREALIS is yours');
  // nothing off the sides while it moves
  let off = 0; for (let k = 0; k < 10; k++) { await sleep(120); off += buildScene(performance.now()).filter(c => c.own !== 'fx' && (c.cx < 0 || c.cx >= L.wc)).length; }
  check(off === 0, 'the picker: nothing off the sides (' + off + ')');
  hit('cpdone').onTap(); await sleep(200);
  check(!hit('cpk0') && !!hit('pcolorN'), 'DONE: the card again');
  hit('pcolorN').onTap(); await sleep(200); hit('cpk1').onTap(); hit('cpk1').onTap(); await sleep(200);
  check(profile().style === 1 && !hit('cpk0'), 'a double tap on a swatch: it is yours, and the picker closes');
  // the card in each moving color: nothing off the sides
  for (const s of PLAYER_STYLES.filter(s => s.fx)) { prof.style = names.indexOf(s.name); let o = 0; for (let k = 0; k < 6; k++) { await sleep(150); o += buildScene(performance.now()).filter(c => c.own !== 'fx' && (c.cx < 0 || c.cx >= L.wc)).length; } check(o === 0, 'YOU in ' + s.name + ': nothing off the sides'); }
  // a locked one: its name and buttons to its feat (FEATS) and CHROMATOPHORE (REP), not a long message (2026-11-30)
  const txt = () => { const rows = {}; for (const c of buildScene(performance.now())) { const y = Math.round(c.cy), x = Math.round(c.cx); if (x < 0 || x >= L.wc) continue; (rows[y] = rows[y] || Array(L.wc).fill(' '))[x] = c.ch; } return Object.values(rows).map(r => r.join('')).join(String.fromCharCode(10)); };
  save.legacy.chroma = 0; save.feats = {}; prof.style = 0; persist(); openBoard('you'); await sleep(400);
  hit('pcolorN').onTap(); await sleep(200); hit('cpk' + names.indexOf('LAGOON')).onTap(); await sleep(200);
  check(/LAGOON  . locked/.test(txt()) && !!hit('cpfeat') && !!hit('cpchroma') && profile().style === 0, 'LAGOON, locked: its name, [ CAST AWAY > ] and [ CHROMATOPHORE > ]');
  hit('cpfeat').onTap(); await sleep(FX_LOOKS.tabslide.ms + 300);   // (past the tab slide)
  check(/cast 250 times/.test(txt()) && !hit('cpk0'), 'CAST AWAY: the FEATS page, on that feat');
  openBoard('you'); await sleep(300); hit('pcolorN').onTap(); await sleep(200); hit('cpk' + names.indexOf('LILAC')).onTap(); await sleep(200);
  check(!hit('cpfeat') && !!hit('cpchroma'), 'LILAC: CHROMATOPHORE only');
  hit('cpk' + names.indexOf('BLOOD')).onTap(); await sleep(200);
  check(!hit('cpfeat') && !!hit('cpchroma'), 'BLOOD: CHROMATOPHORE only (as ROUGE was)');
  hit('cpchroma').onTap(); await sleep(FX_LOOKS.tabslide.ms + 300);
  { const tx = txt(); say(tx); check((/CHROMATOPHORE/.test(tx) || /SYSOP/.test(tx)) && !hit('cpk0'), 'CHROMATOPHORE: the REP page, on its post (or SYSOP, still locked)'); }
  prof.style = 0; persist();
` };
