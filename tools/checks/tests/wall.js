// tools/checks/tests/wall.js: TH3 W4LL (engine/wall.js; HELLO WORLD batch 6): a dev-only seed, one sector of two art
// nodes (THE KILN, ASHLAR's), THE KILN's three 3x3 letters filled from your DIVINE letters, no leaving till the NPU's
// made, and ASHLAR's door sending you back while there's no NPU. Run by tools/test.js.
module.exports = { name: 'wall', body: `
  st.devAccess = false;
  check(questSeed('TH3W4LL') === null, 'without ?dev=1, TH3W4LL is a plain seed');
  st.devAccess = true;
  check(questSeed('TH3W4LL') === 'wall' && questSeed(cleanSeed('th3 w4ll')) === 'wall', 'with it, the TH3 W4LL quest seed (typed with a space too)');

  save.npu = null; save.kiln = null; save.divine = { G: 9, '0': 10, D: 4 };
  B.startRun('TH3W4LL', false); await settle('start'); await B.pick(st.lv.safe); await settle('public'); if (st.mode !== 'map') { B.toMap(); await settle('map'); }
  const run = st.run, map = run.map;
  check(run.quest === 'wall' && run.practice, 'a TH3 W4LL run, practice');
  check(Object.keys(map).sort().join(' ') === '0:1 2:1 5:1' && map['2:1'].type === 'kiln' && map['5:1'].type === 'ashlar', 'three nodes: the public net, THE KILN, ASHLAR: ' + Object.keys(map).join(' '));
  check(JSON.stringify(availableNodes()) === '["2:1"]', 'THE KILN first');
  check(nodeLabel(map['2:1']) === '[K]' && wallInfo && nodeInfo(map['5:1']).lines.some(l => /NPU first/.test(l.text)), 'labels and cards');
  await sleep(400);
  check(hits.some(h => h.kind === 'node' && h.id === '2:1' && h.h > L.chh * 3), 'the whole art is the KILN node');
  { const m = gameMusicState(); check(m.song === MUSIC_FOR.cultcalm && m.level === 0, "the map plays the fight's stage 0 track, low: " + m.song + ' ' + m.level); }

  // THE KILN: put letters in, no leaving while it's short
  await enterNode(map['2:1']); await settle('kiln');
  check(st.kiln && st.panelFn === kilnLines && !kilnCanLeave(), 'THE KILN is up; no LEAVE yet');
  { const m = gameMusicState(); check(m.song === MUSIC_FOR.kiln && m.level === 1, 'THE KILN plays its own track: ' + m.song + ' ' + m.level); }
  check(kilnPut('G') && kilnFill().G === 1 && divineHave('G') === 8, 'a G in: from your stock into the kiln');
  kilnFillAll();
  check(kilnFill().G === 9 && kilnFill()['0'] === 9 && kilnFill().D === 4 && divineHave('0') === 1 && divineHave('D') === 0, 'FILL: all you can (' + JSON.stringify(kilnFill()) + ')');
  check(!kilnPut('G') && !kilnPut('D'), 'G full, no D left');
  kilnFire(); await sleep(50);
  check(!st.kiln.fire && !npuMade(), 'short: no firing');
  kilnLeave(); await sleep(200);
  check(st.kiln && st.panelFn === kilnLines, 'no leaving');
  check(JSON.stringify(save.kiln) === JSON.stringify(kilnFill()) && save.kiln.D === 4, 'what went in is kept in the save');

  // the rest, then FIRE IT
  divineSave().D = 6;
  kilnKey('d'); kilnKey('enter');
  check(kilnFull() && divineHave('D') === 1, 'Enter fills the rest');
  kilnKey('enter'); await sleep(WALL.fire + 300);
  check(npuMade() && st.kiln.done && !save.kiln && kilnCanLeave(), 'FIRE IT: the NPU, and you can leave');
  check(panelLines().some(l => /isn't G0D.exe yet/.test(l.text || '')), 'it says it isn\\'t G0D.exe yet');
  kilnLeave(); await settle('left');
  check(st.mode === 'map' && !st.kiln && JSON.stringify(availableNodes()) === '["5:1"]', 'back on the map: ASHLAR next');

  // ASHLAR's door without an NPU (a reload before the kiln was done): back to the kiln, on its node
  save.npu = null;
  await enterNode(map['5:1']); await settle('door');
  check(st.kiln && run.at === '2:1' && !run.visited.includes('5:1'), 'no NPU: back to THE KILN, on its node');
  save.npu = { at: 1 }; st.kiln.done = 0;
  check(kilnCanLeave(), 'an NPU from before: you can leave');
  kilnLeave(); await settle('left2');
  await enterNode(map['5:1']); await settle('ashlar');
  check(st.mode === 'cultf' && st.cf && st.cf.node === map['5:1'] && st.cf.S.stage === 0, "ASHLAR's node: the cult fight, stage 0 (engine/cultfight_view.js)");
  cfStop(); toMap();
  save.npu = null; save.kiln = null; save.divine = null;
` };
