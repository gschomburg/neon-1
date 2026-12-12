// tools/checks/tests/cultfight_run.js: the cult fight in a real HELLO WORLD run, the story on (code review, group 2's
// missing tests: hello.js calls cfEnd, and the bots in cultfight.js play with CULT.story off). A bot plays all three
// stages through the fight's own input (cfPress) and clock (cfTick); the story's cards hold it till ENTER (cfBeatTap,
// in real time, so their delays count). Winning: the NPU bound, HELLO WORLD's next step, ASHLAR's panel pending. Then
// abandoning mid-fight, on CONNECTION TERMINATED (H8): nothing of the fight is left on the title. Run by tools/test.js.
module.exports = { name: 'cultfight_run', body: `
  await settle();
  save.ads = false; save.cfTold = [];
  CULT.story = true;
  // the bot: the next letter of the word (or tag, or binding word) the cursor is on (as tests/cultfight.js)
  const next = S => {
    if (S.stage === 2) { const l = Object.keys(S.kst).find(k => S.kst[k].loose); if (l) return l; const w = S.words[S.cur]; return w.g0d ? null : w.s[w.typed]; }
    return S.stage === 1 && S.phase === 'bind' ? S.bind.words[S.bind.w][S.bind.typed] : S.focus ? (S.focus.text || S.focus.tag)[S.focus.typed] : null;
  };
  const toAshlar = async what => {
    save.quests = { hello: { step: 'hiram' } }; save.npu = { at: Date.now() }; persist();
    await startMap('TH3W4LL', what); quiet(); if (st.mode !== 'map') await goMap(what + ' map'); quiet();
    // (ASHLAR is past THE KILN: engine/wall.js wallSector. The NPU's made, so the KILN only lets you on)
    await enterNode(st.run.map[WALL.kiln]); await settle(what + ' kiln'); quiet();
    kilnLeave(); await settle(what + ' kiln out'); if (st.mode !== 'map') await goMap(what + ' map2'); quiet();
    await enterNode(st.run.map[WALL.ashlar]); await settle(what + ' ashlar'); quiet();
    say(what + ': at ' + st.run.at + ', ' + st.mode);
  };

  // ---- won through play, the story on ----
  await toAshlar('win');
  check(st.mode === 'cultf' && st.cf && st.cf.node && !st.cf.dev && st.cf.S.stage === 0, 'ASHLAR: the fight, stage 0, a real one');
  check(st.run.pending && st.run.pending.kind === 'ashlar', 'the fight is pending (a reload comes back to it)');
  let beats = 0, boxes = 0, lost = 0, stages = new Set(), held = false;
  for (let i = 0; i < 60000 && st.cf; i++) {
    if (st.flatline) { lost++; const again = st.flatline.lines && st.flatline.lines.find(l => l.id === 'g0dagain'); if (again && st.flatline.rv) again.onTap(); await sleep(50); continue; }
    if (st.callBox || st.featBox) { quiet(); continue; }
    if (cfHolding()) {   // a story card or flash: ENTER, as a player would (a card waits its okDelay first)
      if (!held) { held = true; const S = st.cf.S, t0 = S.t; cfTick(performance.now(), 0.05); if (S.t !== t0) check(false, 'a card holds the fight'); }
      cfPress('ENTER'); beats++; await sleep(80); continue;
    }
    if (st.cf.box) { cfPress('ENTER'); boxes++; await sleep(20); continue; }
    stages.add(st.cf.S.stage);
    cfTick(performance.now(), 0.05);
    if (!st.cf) break;
    const ch = next(st.cf.S); if (ch) cfPress(ch);
    if (i % 300 === 0) await sleep(0);
  }
  say('beats ' + beats + ', boxes ' + boxes + ', lost ' + lost);
  check(!st.cf, 'the bot got through the fight (' + (st.cf ? 'stage ' + st.cf.S.stage + ' ' + st.cf.S.phase : 'done') + ')');
  check(stages.has(0) && stages.has(1) && stages.has(2), 'all three stages played (' + [...stages].join(' ') + ')');
  check(held && beats > 0, 'the story held it, ENTER went on (' + beats + ' presses)');
  check(boxes >= 2, 'the done boxes between stages, ENTER past them (' + boxes + ')');
  check((save.cfTold || []).length > 0, 'its cards are told once ever: saved (' + (save.cfTold || []).join(' ') + ')');
  await sleep(150);
  check(st.mode === 'panel' && st.panelTitle === 'ASHLAR' && hits.some(h => h.id === 'ashout'), 'won: the ASHLAR panel, JACK OUT (' + st.mode + ' ' + st.panelTitle + ')');
  check(npuBound(), 'the NPU is bound');
  check(helloStep() === 'end', 'HELLO WORLD moves on: ' + helloStep());
  check(st.run && st.run.pending && st.run.pending.kind === 'ashlarDone', 'the panel is pending (a reload brings it back)');
  quiet(); endRun(); await settle('win out');

  // ---- abandoned mid-fight, on CONNECTION TERMINATED (H8) ----
  CULT.story = false;
  await toAshlar('quit');
  check(st.mode === 'cultf' && st.cf, 'the fight again');
  cfStage(1);
  for (let i = 0; i < 20000 && !st.flatline; i++) { cfTick(performance.now(), 0.05); if (i % 500 === 0) await sleep(0); }
  check(st.flatline, 'stage 1 lost: CONNECTION TERMINATED');
  togglePause(); await sleep(50);
  abandonRun(); abandonRun(); await settle('abandoned'); await sleep(300);
  check(st.mode === 'title' && !st.run, 'abandoned: the title (' + st.mode + ')');
  check(!st.cf && !st.flatline, 'nothing of the fight left: st.cf ' + !!st.cf + ', flatline ' + !!st.flatline);
  check(!st.savedRun, 'no run to CONTINUE');
  check(helloStep() === 'hiram' && !npuBound(), 'HELLO WORLD waits at ASHLAR, the NPU unbound (' + helloStep() + ')');
` };
