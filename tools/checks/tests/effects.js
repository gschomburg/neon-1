// tools/checks/tests/effects.js: THE BOARD's YOU > EFFECTS (engine/the_board.js boardEffects; Greg, 2026-12-06): what's on
// for your runs, grouped by what it changes, a total first. Its INT and credits totals have to be what a real run starts
// with (engine/run.js startRun, engine/deck.js deckRunStart / deckRunCarry). And YOU's sub-tabs: CARD, EFFECTS, STATS
// (STATS moved here from under FEATS), drawn inside the screen. Run by tools/test.js.
module.exports = { name: 'effects', body: `
  await settle();
  const tb = id => hits.find(h => h.id === id);
  const screenText = () => {
    const cells = buildScene(performance.now()), rows = {};
    for (const c of cells) { const y = Math.round(c.cy), x = Math.round(c.cx); if (x < 0 || x >= L.wc) continue; (rows[y] = rows[y] || Array(L.wc).fill(' '))[x] = c.ch; }
    return { text: Object.keys(rows).sort((a, b) => a - b).map(y => rows[y].join('')).join(String.fromCharCode(10)), off: cells.filter(c => c.own !== 'fx' && (c.cx < 0 || c.cx >= L.wc)).length };
  };
  // posts and chips that touch INT, credits and REP; INSURANCE waiting from a death
  save.legacy = Object.assign(save.legacy || {}, { hard: 1, hard2: 1, cash: 1, clout: 1, wind: 1, dms: 1, market: 1 });
  { const slots = { PSU: 'RX9', BT1: 'TF1', SPL: 'ST0' };   // (as tests/chips.js deckWith: a slot runs once it's in order)
    save.deck = Object.assign(deckFreshSave(), { slots, order: Object.keys(slots), insured: 30 });
    for (const k of Object.values(slots)) save.deck.chips[k] = 1; persist(); }
  const g = boardEffects(), by = n => g.find(x => x.name === n) || { rows: [] };
  say(g.map(x => x.name + ' [' + x.total + '] ' + x.rows.map(r => r.name + (r.val ? '=' + r.val : '')).join(', ')).join(' / '));
  check(by('INT').rows.some(r => r.name === 'HARDENED II' && r.val === '+2'), 'INT: HARDENED II, by its top rung, +2');
  check(by('CREDITS').rows.some(r => r.name === 'TRUST FUND' && r.val === '+60cr'), 'CREDITS: TRUST FUND +60cr');
  check(by('CREDITS').rows.some(r => /INSURANCE/.test(r.name)), 'CREDITS: the INSURANCE payout');
  check(by('REP').total === 'x1.25', 'REP: CLOUT makes it x1.25 (' + by('REP').total + ')');
  check(by('MISC').rows.some(r => r.name === 'LOYALTY CARD'), 'MISC: the rest (LOYALTY CARD)');
  const intT = +by('INT').total.replace(/\\D/g, ''), crT = +by('CREDITS').total.replace(/\\D/g, '');
  // the same as a real run's start
  B.startRun('EFFX1', false); await settle('start');
  check(st.run.maxInt === intT, 'INT total = the run start (' + intT + ' vs ' + st.run.maxInt + ')');
  check(st.run.cr0 === crT, 'credits total = the run start (' + crT + ' vs ' + st.run.cr0 + ')');
  endRun(); await settle('end');
  for (let i = 0; i < 8 && overlayTop(); i++) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await sleep(400); }   // (the run's feat cards)
  // the tabs: YOU > EFFECTS and STATS, nothing off the sides; STATS isn't under FEATS now
  openBoard('you'); await sleep(400);
  check(!!tb('yus_effects') && !!tb('yus_stats'), "YOU's sub-tabs are there");
  tb('yus_effects').onTap(); await sleep(900);   // (past the tab's slide)
  let s = screenText(); say(s.text);
  check(/-- INT -+ start \\d+ --/.test(s.text) && /-- CREDITS/.test(s.text), 'EFFECTS shows its groups with totals');
  check(s.off === 0, 'EFFECTS: nothing off the sides (' + s.off + ')');
  tb('yus_stats').onTap(); await sleep(900);
  s = screenText();
  check(/runs/.test(s.text) && /deaths/.test(s.text) && s.off === 0, 'STATS on YOU');
  tb('tbf').onTap(); await sleep(400);
  check(!/-- STATS/.test(screenText().text), 'no STATS under FEATS');
` };
