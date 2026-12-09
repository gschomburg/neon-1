// tools/checks/tests/chimera.js: chimeras (engine/chimera.js; HELLO WORLD batch 2): a corp node whose layers each play
// as another corp. What it's made of, each layer swapping its corp in (and its clock, pay and tell), the carry not
// crossing corps (GENCORP after SPECTRA crashed), its name on the HUD and the rewards. Run by tools/test.js.
module.exports = { name: 'chimera', body: `
  B.startRun('CHIMTEST', false); await settle('start'); await B.pick(st.lv.safe); await settle('public'); if (st.mode !== 'map') { B.toMap(); await settle('map'); }
  if (st.evCard) closeEventCard();
  const run = st.run;

  // what they're made of
  let bad = 0, two = 0, three = 0;
  for (let i = 0; i < 300; i++) {
    const ch = chimMake('S' + i, '6:' + (i % 4), 1 + (i % 4), 4 + (i % 2)), parts = [...new Set(ch)];
    if (parts.length === 2) two++; else if (parts.length === 3) three++; else bad++;
    if (parts.some(k => CHIM_OUT.includes(k) || !CORPS[k]) || ch.length !== 4 + (i % 2)) bad++;
  }
  check(!bad && two > 50 && three > 50, '2 or 3 parts, each on a layer, none left out: ' + two + ' / ' + three + ' (bad ' + bad + ')');
  check(JSON.stringify(chimMake('X', '6:1', 2, 4)) === JSON.stringify(chimMake('X', '6:1', 2, 4)), 'the same seed and node, the same chimera');

  // a corp on the map made one
  const node = availableNodes().map(id => run.map[id]).find(n => n.type === 'corp');
  chimNode(node, run);
  check(node.chim && node.corp === node.chim[node.chim.length - 1], 'chimNode: its layers, the boss its corp: ' + node.chim.join(' '));
  check(/^[A-Z0-9]{2,15}$/.test(chimName(node)), 'a mashed name: ' + chimName(node));

  // its layers: each swaps its corp in
  await enterNode(node); await settle('corp');
  const c = st.corp;
  check(st.mode === 'play' && c.node === node, 'in the chimera');
  let ok = true, why = '';
  for (let i = 0; i < c.counts.length; i++) {
    if (i > 0) { c.idx = i; await enterLayer(); await settle('layer' + i); }
    const want = chimKey(node, i, c.counts.length), d = corpDef(want);
    const tm = d.timer ? Math.max(6, corpTimer(d, c.tier) - c.sector) : 0;
    if (c.def.key !== want || c.timer !== tm || c.pay !== corpPay(d, c.tier) || !(c.counts[i] >= 2) || st.lv.n !== c.counts[i]) { ok = false; why = i + ': ' + c.def.key + ' / ' + want; }
  }
  check(ok, 'every layer plays as its own corp, with its clock and pay ' + why);
  check(st.lv.boss && c.def.key === node.corp, 'the boss layer is the boss corp');

  // GENCORP after SPECTRA: the carry doesn't cross
  const n2 = availableNodes().map(id => run.map[id]).find(n => n.type === 'corp' && n !== node) || node;
  n2.chim = ['spectra', 'gencorp', 'gencorp', 'basic']; n2.corp = 'basic';
  await enterNode(n2); await settle('corp2');
  check(st.corp.def.key === 'spectra', 'the first layer is SPECTRA');
  st.corp.carry = { spec: 1 };
  let crashed = null;
  try { st.corp.idx = 1; await enterLayer(); await settle('gen'); } catch (e) { crashed = e; }
  check(!crashed && st.corp.def.key === 'gencorp' && st.lv && st.lv.n >= 2, 'GENCORP after SPECTRA: no crash' + (crashed ? ': ' + crashed.message : ''));
` };
