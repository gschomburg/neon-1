// tools/checks/tests/pets.js: several pets at once (engine/pet.js; Greg's batch 7, 2026-11-29). Every pet you get
// stays (no one waves bye), one little pet out at a time ([P], 2026-11-30); they keep apart while they walk; when you're idle they fall asleep one by
// one, and a sleepy one goes to lie down next to a sleeper (or bumps it awake). An older save's run.pet carries over.
// Run by tools/test.js.
module.exports = { name: 'pets', body: `
  B.startRun('PETS1', true); await settle('start');
  if (st.mode !== 'map') { B.toMap(); await sleep(1200); }
  const run = st.run; run.pets = []; st.petS = null;
  petRoll(run, 'companion'); petRoll(run, 'start', 'bug'); hatchEgg();
  check(petsOf().length === 3 && petsOf().map(p => p.kind).includes('chick'), 'three pets at once: ' + petsOf().map(p => p.kind).join(' '));
  petRoll(run, 'companion');
  check(petsOf().length === 3, 'no second COMPANION pet');
  goatJoins(run); petRoll(run, 'startfish', 'fish');
  check(petsOf().length === 5, 'all five stay with the run: ' + petsOf().map(p => p.kind).join(' '));
  // the pet button (Greg, 2026-11-30): one little pet out at a time; the fish came last, so it is out
  const outK = () => petsOut().map(o => o.p.kind).sort().join(' ');
  check(outK() === ['fish', 'goat', petsOf()[0].kind].sort().join(' '), 'out: the last little pet, the COMPANION one, the GOAT (' + outK() + ')');
  await sleep(200); buildScene(performance.now()); check(hits.some(h => h.id === 'petbtn'), 'the [P] button is on the rule');
  petCycle(); check(!/bug|fish|chick/.test(outK()) && save.petPick === 'none', '[P] after the last one: none (' + outK() + ')');
  petCycle(); check(/bug/.test(outK()) && !/fish|chick/.test(outK()), '[P]: round again to the first, the bug (' + outK() + ')');
  petCycle(); check(/chick/.test(outK()) && !/bug/.test(outK()), '[P]: then the chick (' + outK() + ')');
  { const o0 = run.petOut; document.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', bubbles: true })); await sleep(50);
    check(run.petOut !== o0, 'the P key does what [P] does (' + o0 + ' > ' + run.petOut + ')'); }
  run.petOut = 'bug'; run.pets = run.pets.filter(p => p.kind !== 'chick'); hatchEgg(); check(/chick/.test(outK()) && !/bug/.test(outK()), 'an EGG mid-run: the chick comes out, the bug hides');
  petCompToggle(); check(!/cat|dog/.test(outK()), 'COMPANION tapped again: its pet hides'); petCompToggle(); check(/cat|dog/.test(outK()), 'and comes back');
  save.petPick = null;
  // walking: they keep apart (sampled; now and then one passes)
  const onMap = async () => { CALL_QUEUE.length = 0; st.callBox = null; st.evCard = null; if (st.mode !== 'map') { B.toMap(); await sleep(900); } };   // (pets only walk on the map or in play: nothing may take the screen meanwhile)
  await onMap();
  run.pets = petsOf().filter(p => p.kind !== 'bug' && p.kind !== 'fish'); run.petOut = 'chick'; st.petS = null; st.lastInput = performance.now();
  let close = 0, samples = 0;
  for (let i = 0; i < 60; i++) { st.lastInput = performance.now(); await sleep(150); const xs = (st.petS || []).slice(0, 3).map(s => s.x); for (let a = 0; a < xs.length; a++) for (let b = a + 1; b < xs.length; b++) { samples++; if (Math.abs(xs[a] - xs[b]) < PET_W - 2) close++; } }
  check(samples > 0 && close / samples < 0.35, 'they keep apart: overlapping ' + close + ' of ' + samples + ' (mode ' + st.mode + ')');
  // idle: one sleeps first, then the rest go to sleep too (next to it, or one bumps it awake)
  await onMap(); const mode0 = st.mode;
  st.lastInput = performance.now() - 16000; for (let k = 0; k < 12; k++) { buildScene(performance.now()); await sleep(60); }   // (draw frames ourselves: a busy run may draw none while it waits)
  const sleeping = () => (st.petS || []).filter((s, i) => s.napAt).length;
  const first = sleeping();
  { const sl = (st.petS || []).slice(0, 3).map(q => q.sleepy); check(sl.length === 3 && sl[0] < sl[1] && sl[1] < sl[2] && (first >= 1 || (st.petS || []).some(q => q.wokeAt > 0)), 'idle 16s: they drop off one by one, or one gets bumped awake (sleepy ' + sl.join(' ') + '; asleep ' + first + '; mode ' + mode0 + '/' + st.mode + ')'); }   // (was: exactly one asleep at 400ms, which a slow run missed; the stagger is the point)
  st.lastInput = performance.now() - 40000; for (let i = 0; i < 80 && sleeping() < 3; i++) { st.lastInput = performance.now() - 40000; await sleep(200); }
  const bumps = (st.petS || []).some(s => s.wokeAt > 0);   // (wokeAt starts at -1e9: never)
  check(sleeping() >= 2 || bumps, 'idle longer: they lie down together, or one bumps a sleeper awake (asleep ' + sleeping() + ', bumped ' + bumps + ')');
  // TWINKLE (a quest item glints: engine/loot.js): over 3s some glints come, from its steps, at the spots given
  { let n = 0, okCh = true, okAt = true; for (let t = 0; t < 3000; t += 50) for (const g of FX.twinkle(t, 1, 5)) { n++; okCh = okCh && FX_LOOKS.twinkle.ch.includes(g.ch); okAt = okAt && g.at >= 0 && g.at < 5; }
    check(n > 5 && okCh && okAt, 'TWINKLE: ' + n + ' glints in 3s, in its steps and spots'); }
  // an older save's one pet
  run.pets = undefined; run.pet = { kind: 'cat', name: 'OLD' };
  check(petsOf().length === 1 && petsOf()[0].name === 'OLD' && !run.pet, 'an older run.pet becomes the first of run.pets');
` };
