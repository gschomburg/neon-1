// tools/checks/tests/hello_seeds.js: THE BOARD's HELLO WORLD seed buttons (code review, group 2's missing tests). On
// the QUESTS page, each step with a seed has a big button; a tap starts that seed's run, on its own map: LIMBO's mesh,
// TH3 W4LL's KILN and ASHLAR, TH3 K1LN's KILN alone. Greyed while a run's going. Run by tools/test.js.
module.exports = { name: 'hello_seeds', body: `
  await settle();
  save.ads = false;
  const hit = id => hits.find(h => h.id === id);
  const types = () => Object.values(st.run.map).map(n => n.type);
  const STEPS = [
    ['limbo', 'LIMBO', () => questSeed(st.run.seed) === 'limbo'],
    ['wall', 'TH3W4LL', () => st.run.map[WALL.kiln] && st.run.map[WALL.kiln].type === 'kiln' && !!st.run.map[WALL.ashlar]],
    ['hiram', 'TH3W4LL', () => !!st.run.map[WALL.ashlar]],
    ['done', 'TH3K1LN', () => types().sort().join() === 'kiln,start'],   // (just THE KILN: it sits at ASHLAR's node id, engine/wall.js kilnSector)
  ];
  for (const [step, seed, mapOk] of STEPS) {
    if (st.run) { endRun(); await settle('out ' + step); }
    clearRun(); st.savedRun = null; quiet();
    save.quests = { hello: { step } }; save.questPick = 'hello'; persist();
    showTitle(); await sleep(100);
    openBoard('quests'); await sleep(500);
    const b = hit('qplay');
    check(b && !b.disabled, step + ': the seed button is up');
    if (!b) continue;
    b.onTap(); await settle(step);
    check(st.run && st.run.seed === seed, step + ': it starts ' + seed + ' (' + (st.run && st.run.seed) + ')');
    if (st.mode !== 'map' && st.lv) { await B.pick(st.lv.safe); await settle('public ' + step); }
    check(st.run && st.run.map && mapOk(), step + ': its own map (' + (st.run ? types().join(' ') : 'no run') + ')');
  }
  // with a run going, the button is greyed
  openBoard('quests'); await sleep(500);
  check(!hit('qplay'), 'mid-run: the seed button is greyed (no hit)');
  if (st.run) { endRun(); await settle('end'); }
` };
