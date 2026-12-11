// tools/checks/tests/chip_owned.js: Greg's meat notes, 2026-11-29 (second batch). A timer doesn't hide a corp's tell
// (engine/scene.js row 7: DIALTONE's beeps beside the clock); a chip in a rewards list says chip; the BOOK says OWNED
// on a chip your deck has; the deck's REP buttons show have/cost; the end screen's gear wraps onto more rows. Run by
// tools/test.js.
module.exports = { name: 'chip_owned', body: `
  B.startRun('FIX1129B', false); await settle('start');
  save.deck = save.deck || deckFreshSave(); save.deck.chips = save.deck.chips || {}; persist();
  const off = cells => cells.filter(c => c.own !== 'fx' && (c.cx < 0 || c.cx >= L.wc)).length;
  const rowsOf = cells => { const rows = {}; for (const c of cells) { const y = Math.round(c.cy), x = Math.round(c.cx); if (x < 0 || x >= L.wc) continue; (rows[y] = rows[y] || Array(L.wc).fill(' '))[x] = c.ch; } return rows; };
  const rowOf = (cells, s) => Object.values(rowsOf(cells)).map(r => r.join('')).find(t => t.includes(s)) || '';

  // a clock and DIALTONE's beeps: both on row 7
  { const corp0 = st.corp, timer0 = st.timer, dial0 = st.lv.dial;
    st.corp = Object.assign({}, corp0, { def: CORPS.dialtone, hasBoss: true }); st.lv.dial = { count: 4, done: 4, gap: 300, start: 0, screech: true }; st.timer = { left: 12, max: 20 };
    const r7 = (rowsOf(buildScene(performance.now()))[7] || []).join('');
    st.corp = corp0; st.timer = timer0; st.lv.dial = dial0;
    check(r7.includes('connect> oooo') && r7.includes('12s'), 'a timer and the tell share row 7: "' + r7.trim() + '"'); }

  await B.pick(st.lv.safe); await settle('public'); if (st.mode !== 'map') { B.toMap(); await settle('map'); }

  // a chip among the rewards says chip, not gear
  openChoice({ title: 'TEST', options: [{ kind: 'gear', key: 'chip_RF4', tier: 0, n: 1 }, { kind: 'gear', key: 'chip_GR8', tier: 0, n: 1 }] }); await sleep(1500);
  { const c = buildScene(performance.now()), l = rowOf(c, DECK_CHIPS.RF4[0]);
    check(/chip\\s*$/.test(l.trimEnd()) && !/gear\\s*$/.test(l.trimEnd()), 'the rewards list: a chip says chip: "' + l.trim() + '"'); }
  leavePanel(); await sleep(400);

  // the deck's REP buttons: have/cost on each
  { const rep0 = save.rep; save.rep = 123;
    const real = deckReal(); check(real.rep === 123, 'the real deck reads your REP');
    DECK = real; const t = deckRepText('INSTALL', 'fuse'); check(t.includes('123/' + deckCost('fuse')), 'INSTALL: have/cost: ' + t);
    save.rep = rep0; }

  // DEVELOPER: its card keeps what it does secret till it's bought
  { const u = LEGACY.find(p => p.key === 'backdoor'); check(u.secret && !u.secret.includes('dev.'), 'DEVELOPER: a cover line, no dev.start in it'); }

  // the codex: a long tell takes turns in pages of 3 (FOSSIL's is 12 rows), the page on the breached row
  { const keep = JSON.stringify(save.corpStats), seen0 = JSON.stringify(save.seen); for (const c of CODEX_CORPS) { corpStat(c).breached = 1; save.seen['corp_' + c] = 1; }
    CX_LAST.tab = 'corps'; CX_LAST.sel = CODEX_CORPS.indexOf('fossil'); CX_LAST.top = 0; openCodex('corps'); await sleep(300);
    const p1 = rowOf(buildScene(performance.now()), 'breached'); await sleep(5200); const p2 = rowOf(buildScene(performance.now()), 'breached');
    check(p1.includes('tell 1/') && p2.includes('tell 2/'), 'the codex: a long tell pages (' + p1.trim() + ' -> ' + p2.trim() + ')');
    leavePanel(); await sleep(300); save.corpStats = JSON.parse(keep); save.seen = JSON.parse(seen0); }

  // the ending's gifts on THE BOARD: the 1UP, REPLAYS, the gold mark, yours (OWNED) once you've beaten G0D, nothing to buy
  { const was = save.beatG0D; save.beatG0D = false; const before = ['oneup', 'replays', 'goldmark'].map(postLv).join('');
    save.beatG0D = true; const after = ['oneup', 'replays', 'goldmark'].map(postLv).join(''); save.beatG0D = was;
    check(before === '000' && after === '111' && LEGACY.filter(u => u.gift).every(u => u.pm === 'g0dslayer' && u.costs[0] === 0), 'the three ending gifts: owned once G0D is beaten (' + before + ' -> ' + after + ')'); }

  // the end screen: lots of chips wrap, nothing off the sides
  { const keep = st.run.items.slice();
    st.run.items = ['RF4', 'GR8', 'SD6', 'DM5', 'CD2', 'LW1'].filter(k => ITEMS['chip_' + k]).map(k => ({ key: 'chip_' + k, tier: 0, n: 1 }));
    await endRun(false); await sleep(1200);
    const c = buildScene(performance.now());
    check(st.mode === 'over' && off(c) === 0, 'the end screen: ' + st.result.items.length + ' chips, nothing off the sides (' + off(c) + ')');
    st.run.items = keep; }
` };
