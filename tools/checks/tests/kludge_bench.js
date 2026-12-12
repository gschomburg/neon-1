// tools/checks/tests/kludge_bench.js: KLUDGE's CREW JACK gives a failed build's letters back once a WORKBENCH, and
// leaving the bench and coming back doesn't give it again (code review B6: it lived on st.bench, now on the run).
// Run by tools/test.js.
module.exports = { name: 'kludge_bench', body: `
  await settle();
  save.ads = false;
  save.bench = { letters: { Q: 20, X: 10 }, locker: [null, null, null, null, null], pins: [], popsSeen: true, blankSeen: true, bpSeen: true };
  B.startRun('KLUDGEB', false); await settle('start');
  const run = st.run; run.practice = false; run.jacks = { kludge: 1 };
  quiet();
  const node = { id: 'kb1', type: 'repair' };
  const luck = [BENCH.near, BENCH.unknown]; BENCH.near = 0; BENCH.unknown = 0;   // (RUN ANYWAY's luck off: it always fizzles)
  const fizzle = async () => {   // QXQ: no recipe (QQQ would be a trade), so RUN ANYWAY fizzles
    st.bench.slots = ['Q', 'X', 'Q', null, null];
    for (let i = 0; i < 100 && benchBusy(); i++) await sleep(50);
    const a = benchSave().letters.Q;
    benchBuild(null, true);
    check(st.bench.anim, 'the build ran (Q: ' + a + ')');
    for (let i = 0; i < 100 && benchBusy(); i++) await sleep(50);
  };
  openBench(node); await sleep(800); quiet();
  await fizzle();
  check(benchSave().letters.Q === 20, 'the first fizzle: KLUDGE gives the letters back (' + benchSave().letters.Q + ')');
  await fizzle();
  check(benchSave().letters.Q < 20, 'the second at the same bench: they burn (' + benchSave().letters.Q + ')');
  const q = benchSave().letters.Q;
  // leave and come back to the same bench
  st.bench = null; openBench(node); await sleep(800); quiet();
  await fizzle();
  check(benchSave().letters.Q < q, 'back at the same bench: KLUDGE is spent (' + q + ' -> ' + benchSave().letters.Q + ')');
  check((run.kludged || []).includes('kb1'), 'the run keeps the bench it was spent at');
  // another bench: once again
  const q2 = benchSave().letters.Q;
  st.bench = null; openBench({ id: 'kb2', type: 'repair' }); await sleep(800); quiet();
  await fizzle();
  check(benchSave().letters.Q === q2, 'another bench: KLUDGE again (' + q2 + ' -> ' + benchSave().letters.Q + ')');
  [BENCH.near, BENCH.unknown] = luck;
` };
