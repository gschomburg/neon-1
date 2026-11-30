// tools/checks/tests/pets.js: several pets at once (engine/pet.js; Greg's batch 7, 2026-11-29). Every pet you get
// stays (no one waves bye), up to PET_MAX; they keep apart while they walk; when you're idle they fall asleep one by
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
  check(petsOf().length === PET_MAX && !petsOf().some(p => p.kind === 'cat' || p.kind === 'dog'), 'a 5th sends the oldest off: ' + petsOf().map(p => p.kind).join(' '));
  // walking: they keep apart (sampled; now and then one passes)
  run.pets = petsOf().slice(0, 3); st.petS = null; st.lastInput = performance.now();
  let close = 0, samples = 0;
  for (let i = 0; i < 60; i++) { st.lastInput = performance.now(); await sleep(150); const xs = (st.petS || []).slice(0, 3).map(s => s.x); for (let a = 0; a < xs.length; a++) for (let b = a + 1; b < xs.length; b++) { samples++; if (Math.abs(xs[a] - xs[b]) < PET_W - 2) close++; } }
  check(samples > 0 && close / samples < 0.25, 'they keep apart: overlapping ' + close + ' of ' + samples);
  // idle: one sleeps first, then the rest go to sleep too (next to it, or one bumps it awake)
  st.lastInput = performance.now() - 16000; await sleep(400);
  const sleeping = () => (st.petS || []).filter((s, i) => s.napAt).length;
  const first = sleeping();
  check(first >= 1 && first < 3, 'idle 16s: one falls asleep first (' + first + ')');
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
