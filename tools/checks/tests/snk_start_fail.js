// tools/checks/tests/snk_start_fail.js: SNEAKERNET's start throwing doesn't leave the game drawing nothing (engine/
// snk_host.js snkOpen; code review, 2026-12-11). snkOpen says no, st.snk comes back down, no onDone comes, and the next
// open works. Run by tools/test.js.
module.exports = { name: 'snk_start_fail', body: `
  await settle();
  save.ads = false;
  if (!SNK.booted) SNK.boot(snkHost());
  const start = SNK.start; let called = 0;
  SNK.start = () => { throw new Error('test: a broken start'); };
  const ok = snkOpen('FAIL1', 'corp', () => { called++; });
  SNK.start = start;
  check(ok === false, 'snkOpen says no');
  check(!st.snk, 'st.snk is down: the game draws again');
  await sleep(300);
  check(called === 0, 'no onDone for a run that never started');
  check(buildScene(performance.now(), false).length > 50, 'the game draws its screen');
  check(snkOpen('FAIL2') === true && st.snk, 'the next open works');
  snkQuiet();
  check(!st.snk, 'and closes');
` };
