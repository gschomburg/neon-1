// tools/checks/tests/limbo.js: LIMBO (engine/limbo.js; HELLO WORLD batch 3): a dev-only seed, its mesh of chimeras
// (up and sideways, never down), THE ROADMAP through each sector, the DIVINE letters on it (only with G0D'S EYE; the one
// you have fewest of; a stop's on arrival, a corp's when it's beaten, now and then a pick too), the red trail, the
// WORKBENCH's keys, and G0D.exe not knowing a chimera. Run by tools/test.js.
module.exports = { name: 'limbo', body: `
  st.devAccess = false;
  check(questSeed('LIMBO') === null, 'without ?dev=1, LIMBO is a plain seed');
  st.devAccess = true;
  check(questSeed('LIMBO') === 'limbo', 'with it, the LIMBO quest seed');

  B.startRun('LIMBO', false); await settle('start'); await B.pick(st.lv.safe); await settle('public'); if (st.mode !== 'map') { B.toMap(); await settle('map'); }
  if (st.evCard) closeEventCard();
  const run = st.run, map = run.map;
  check(run.quest === 'limbo' && run.practice, 'a LIMBO run, practice');

  // the map: every corp a chimera, the boss too; links only up or sideways, to the lanes beside you
  const sec0 = Object.values(map).filter(n => n.sector === 0 && n.step > 0);
  check(sec0.filter(n => n.type === 'corp' || n.type === 'final').every(n => n.chim && n.corp === n.chim[n.chim.length - 1]), 'every corp and the boss a chimera');
  check(map[bossIdOf(0)].type === 'final', 'a boss on top');
  let down = 0, far = 0;
  for (const n of Object.values(map)) for (const id of n.next) { const m = map[id]; if (m.step < n.step) down++; if (m.type !== 'final' && n.type !== 'start' && Math.abs(m.lane - n.lane) > 1) far++; }
  check(!down && !far, 'no link goes down or skips a lane (' + down + ' / ' + far + ')');
  const row2 = map['2:1'];
  check(['3:0', '3:1', '3:2', '2:0', '2:2'].every(id => row2.next.includes(id)), 'the middle of a row links to all three above and both beside: ' + row2.next.join(' '));
  check(!Object.values(map).some(n => n.ev), 'no sector events');

  // THE ROADMAP: start to boss, each step a link
  const rt = limboRoute(0, run);
  check(rt[0] === '0:1' && rt[rt.length - 1] === bossIdOf(0) && rt.length >= 6, 'the roadmap runs from the start to the boss: ' + rt.join(' '));
  check(rt.every((id, i) => !i || map[rt[i - 1]].next.includes(id)), 'every step on it is a link');
  check(JSON.stringify(limboRoadmap('LIMBO', 0)) === JSON.stringify(rt), 'the same seed, the same roadmap');

  // G0D.exe: a chimera is never known
  const corpNode = sec0.find(n => n.type === 'corp');
  corpStat(corpNode.corp).breached = 9;
  check(g0dxKnows(corpNode.corp) && !g0dxKnows(corpNode.corp, corpNode), 'G0D.exe knows the corp, not the chimera');

  // without the eye: no letter, no red
  save.divine = null;
  check(!limboEye(run) && limboLinkCol(rt[0], rt[1], true, run) === null, 'no eye: the trail keeps its color');
  run.visited.push(rt[1]); run.at = rt[1];
  check(limboStep(map[rt[1]], run) === null && divineCount() === 'G 0  0 0  D 0', 'no eye: no letter');
  run.visited.pop(); run.at = '0:1';

  // with it: a letter each step on the roadmap, the one you have fewest of
  run.devEye = true;
  check(limboLinkCol(rt[0], rt[1], true, run) === LIMBO.red && limboLinkCol(rt[0], rt[1], false, run) === null, 'the eye: walked red, ahead its usual color');

  // G0D'S EYE (batch 4): the trail runs up the roadmap now and then; the card's sigil draws it
  st.limboTrail = null; st.evCard = null;
  const t0 = 1e6, tr0 = limboTrail(run, t0, true);
  check(tr0 && limboTrailCol(tr0, rt[0], rt[1], 0) === C.bright, 'the trail starts at once, at the start');
  const trMid = limboTrail(run, t0 + LIMBO.trace / 2, true);
  check(trMid && limboTrailCol(trMid, rt[0], rt[1], 0) === null && limboTrailCol(trMid, '9:0', '9:1', 0) === null, 'halfway: gone from the start; nothing off the roadmap');
  check(!limboTrail(run, t0 + LIMBO.trace + 200, true) && limboTrail(run, t0 + LIMBO.every + 10, true), 'then a gap, then again');
  check(!limboTrail(run, t0, false) && !st.limboTrail, 'not while the map climbs');
  const sig = limboSigil(0, run);
  check(sig.length === 11 && sig.every(l => l.length === 9) && sig[0].trim() === '#' && sig[10].trim() === '@', 'the sigil: 11 rows, the boss on top, you at the bottom:\\n' + sig.join('\\n'));
  check(sig.join('').split('o').length - 1 === rt.length - 2, 'a node mark for each roadmap node between');
  run.evSeen = []; B.toMap(); await settle('card');
  check(st.evCard && st.evCard.ev === 'roadmap', 'the eye: the ROADMAP card opens the sector');
  check(eventCardRows('roadmap', 0).length + 2 <= 23, 'it fits a phone');
  closeEventCard();
  check((run.evSeen || []).includes(0), 'once a sector');

  // the chip: slotted, it's the eye; earned on the 10th G0D win once HELLO WORLD asks for it
  run.devEye = false; run.chips = (run.chips || []).concat('EYE');
  check(limboEye(run), "G0D'S EYE slotted: the eye");
  run.chips = run.chips.filter(k => k !== 'EYE'); run.devEye = true;
  const sq = save.quests, sw = save.g0dWins, sc = save.deck && JSON.stringify(save.deck);
  save.quests = Object.assign({}, sq); save.g0dWins = 10; FEAT_QUEUE.length = 0; if (!save.deck) save.deck = { chips: {} };
  check(!g0dEyeEarn(), 'not before the quest asks');
  save.quests.hello = { step: 'eye' }; save.g0dWins = 9;
  check(!g0dEyeEarn(), 'not at 9 wins');
  save.g0dWins = 10;
  check(g0dEyeEarn() && deckHave('EYE') && FEAT_QUEUE.length === 1, 'the 10th win: the chip');
  check(!g0dEyeEarn(), 'once');
  save.quests = sq; save.g0dWins = sw; save.deck = sc ? JSON.parse(sc) : undefined; FEAT_QUEUE.length = 0;
  divineSave().G = 2; divineSave()['0'] = 1;
  check(divineLeast() === 'D', 'the letter you have fewest of');
  const first = map[rt[1]];
  await enterNode(first); await settle('first');
  if (first.type === 'corp') { finishCorp(); await settle('reward'); }
  check(divineHave('D') === 1 && run.limboLetters[first.id] === 'D', 'a step on the roadmap: D (' + first.type + ')');
  if (first.type === 'corp') check(panelLines && JSON.stringify(st.choice || {}).length > 0, 'its rewards screen is up');
  check(limboStep(first, run) === null, 'once a node');

  // off the roadmap: none
  if (st.mode !== 'map') { B.toMap(); await settle('map2'); }
  const off = availableNodes().map(id => map[id]).find(n => !rt.includes(n.id));
  if (off) {
    const had = divineCount();
    await enterNode(off); await settle('off');
    if (off.type === 'corp') { finishCorp(); await settle('reward2'); }
    check(divineCount() === had, 'off the roadmap: no letter (' + off.id + ')');
  }

  // the pick: on a roadmap corp, now and then; it gives the one you have fewest of
  let picks = 0;
  for (let i = 0; i < 200; i++) { const n = { id: 'x' + i }; run.limboLetters['x' + i] = 'G'; if (limboPick(n, run).length) picks++; delete run.limboLetters['x' + i]; }
  check(picks > 40 && picks < 110, 'a letter pick about a third of the time: ' + picks + '/200');
  check(limboPick({ id: 'nope' }, run).length === 0, 'no pick where no letter dropped');

  // the WORKBENCH: the letters you hold, on the SPECIAL row, not for crafting
  const keys = benchDivineKeys();
  check(keys.length === 3 && keys.every(k => k.n === divineHave(k.ch) && k.onTap), 'the WORKBENCH shows them: ' + keys.map(k => k.ch + k.n).join(' '));

  // the next sector: its own roadmap
  addSector(map, run.seed, 1);
  const rt1 = map[bossIdOf(1)].route;
  check(rt1 && rt1[0] === bossIdOf(0) && map[bossIdOf(1)].chim, 'sector 2: from the last boss, its own roadmap, a chimera boss');
  run.devEye = false; save.divine = null;
` };
