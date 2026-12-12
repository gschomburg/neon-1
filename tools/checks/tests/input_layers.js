// tools/checks/tests/input_layers.js: the PIER and the WORKBENCH keyboard are input layers (code review F9,
// 2026-12-11: engine/fishing.js PIER_INPUT, engine/bench_view.js BENCH_INPUT). Real pointer events on the canvas go
// through the router: a press on the stream casts, a key on the keyboard types, and neither takes a press under the
// menu. Run by tools/test.js.
module.exports = { name: 'input_layers', body: `
  await settle();
  const ptr = (type, x, y) => cv.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, bubbles: true, pointerType: 'mouse' }));
  const tapAt = (x, y) => { ptr('pointerdown', x, y); ptr('pointerup', x, y); };
  const names = INPUT_LAYERS.map(l => l.name);
  check(names.indexOf('pier') >= 0 && names.indexOf('pier') < names.indexOf('game'), 'the pier layer is over the game: ' + names.join(' '));
  check(names.indexOf('bench') >= 0 && names.indexOf('bench') < names.indexOf('game'), 'the bench layer is over the game');

  // ---- the PIER: a press on the stream casts and holds; the lift lets go
  save.ads = false;
  await startMap('INPUTLY'); quiet();
  st.run.credits = 999;
  { const node = Object.values(st.run.map)[0];
    openPier(node); await sleep(700); quiet();
    check(st.mode === 'fish' && st.fish, 'on the PIER');
    const x = L.ox + 10.5 * L.cw, y = L.oy + (fishGeo().laneY(1) + 0.5) * L.chh;
    st.pause = true;
    ptr('pointerdown', x, y);
    check(fishCasts() === 0 && !st.fish.hook, 'under the menu: no cast');
    ptr('pointerup', x, y); st.pause = false;
    ptr('pointerdown', x, y);
    check(fishCasts() === 1 && st.fish.hook && st.fish.hold, 'a press on the stream casts and holds (casts ' + fishCasts() + ')');
    ptr('pointermove', x, y + 2 * L.chh);
    check(st.fish.hook.lane === 2, 'the hook follows the finger: lane ' + st.fish.hook.lane);
    ptr('pointerup', x, y + 2 * L.chh);
    check(!st.fish.hold, 'the lift lets go');
    await goMap(); }

  // ---- the WORKBENCH: a tap on a drawn key types it
  save.bench = { letters: { A: 3 }, locker: [null, null, null, null, null], pins: [], popsSeen: true, blankSeen: true, bpSeen: true };
  openBench({ id: 'il', type: 'repair' }); await sleep(900); quiet(); await sleep(100);
  { const b = st.bench, key = () => hits.find(h => h.kind === 'benchkey' && h.key === 'A');
    check(benchKbOn() && key(), 'the keyboard is out, with its A key');
    const k = key(), x = k.x + k.w / 2, y = k.y + k.h / 2;
    st.pause = true;
    tapAt(x, y);
    check(!b.slots[0], 'under the menu: the key takes no tap');
    st.pause = false; await sleep(50);
    tapAt(x, y);
    check(b.slots[0] === 'A', 'a tap on A puts it in the first slot: ' + b.slots[0]); }
` };
