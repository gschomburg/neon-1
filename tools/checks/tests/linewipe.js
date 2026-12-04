// tools/checks/tests/linewipe.js: THE LINE WIPE (engine/effects.js; Greg, 2026-12-04), SNEAKERNET's way in and out:
// the old frame held as a snapshot, then rows top down (a fill in a palette color, the swap, the clear), stalls now and
// then, done in its time. Out of a sneak it starts on its own (engine/snk_host.js snkClosed). Run by tools/test.js.
module.exports = { name: 'linewipe', query: 'nointro=1', body: `
  await settle();
  const errs = () => (window.__errs || []).length, e0 = errs(), F = FX_LOOKS.linewipe;
  save.effects = 'full';
  // held: the old frame, till go
  await lineWipeOut();
  const w = st.lineWipe;
  check(w && w.snap && w.snap.width === cv.width && w.snap.height === cv.height && w.go == null, 'out: a snapshot of the frame, held');
  lineWipeGo();
  check(w.go != null && w.rows.length * w.rh >= cv.height - 1 && w.rows.every(r => LINE_PAL.includes(r.col) && r.col !== '#000000'), 'go: rows down the whole screen, each a palette color (not black)');
  check(w.rows.every((r, i) => !i || r.fill[0][0] > w.rows[i - 1].fill[0][0]) && w.rows.every(r => r.swap === r.fill[r.fill.length - 1][0] + 1 && r.clear === r.swap + F.hold), 'top down, a row a step: fill, swap, then the color clears');
  check(w.rows.every(r => r.fill.length === 1 || (r.fill.length === 2 && r.fill[0][1] > 0 && r.fill[0][1] < 1)), 'a stalled row stops partway');
  // stalls: about \`stall\` of the rows, over a few wipes
  { let n = 0, stalled = 0;
    for (let k = 0; k < 6; k++) { st.lineWipe = { snap: w.snap, t0: performance.now(), go: null }; lineWipeGo(); n += st.lineWipe.rows.length; stalled += st.lineWipe.rows.filter(r => r.fill.length === 2).length; }
    check(stalled > 0 && stalled < n / 3, 'now and then a row stalls (' + stalled + ' of ' + n + ')'); }
  await sleep(st.lineWipe.endsAt - performance.now() + 100);
  check(!st.lineWipe && errs() === e0, 'done in its time, no errors');
  // nobody says go: it goes anyway
  await lineWipeOut(); await sleep(F.wait * 8 + 80);
  check(st.lineWipe && st.lineWipe.go != null, 'no go: it goes on its own');
  await sleep(st.lineWipe.endsAt - performance.now() + 100);
  // out of a sneak: on its own, and gone
  snkOpen('LWSEED'); await sleep(400);
  SNK.stop(); await sleep(30);
  check(st.lineWipe && st.lineWipe.go != null && !st.snk, 'out of a sneak: the line wipe');
  await sleep(st.lineWipe.endsAt - performance.now() + 100);
  check(!st.lineWipe && errs() === e0, 'and gone, no errors');
  // REDUCED: no wipe
  save.effects = 'reduced'; await lineWipeOut();
  check(!st.lineWipe, 'REDUCED effects: none');
  save.effects = 'full';
` };
