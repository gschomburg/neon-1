// tools/checks/tests/g0dx_quests.js: G0D.exe in the quest runs (docs/BACKLOG.md batch 1, Greg 2026-11-29). In HAD3S,
// CERBERUS's digging and H3AV3N (the maze, the broken UPLINK, the fight) it either plays on or stops with a reason
// ("it doesn't know this screen", "it got stuck in ..."); never sits there on, doing nothing, and no errors. Also: a
// full belt of gear it uses makes room for a new one with a spare CALL (engine/g0dexe.js g0dxSpareSlot), and a game key
// pauses it (engine/input.js gameKey). Run by tools/test.js.
module.exports = { name: 'g0dx_quests', body: `
  const errs = []; let phase = 'start'; window.addEventListener('error', e => errs.push(phase + ': ' + e.message)); window.addEventListener('unhandledrejection', e => { errs.push(phase + ': ' + (e.reason && e.reason.stack || e.reason)); e.preventDefault(); });
  await settle();
  save.g0dx = { clicks: 9999, speed: 4, beaten: 1 }; save.ads = false;
  // Watch it for a while: each second, did it click, is it still on, did it stop (and why)?
  const watch = async (label, secs) => {
    let idle = 0, worst = 0, lastLeft = st.run.g0dx.left, why = '';
    for (let i = 0; i < secs; i++) {
      if (st.hkCard && st.hkCard.id === 'g0dexe') { st.hkCard.t0 = 0; hkCardClose(); }
      await sleep(1000);
      if (st.run && !st.run.ended && st.run.integrity > 0) st.run.integrity = Math.max(st.run.integrity, st.run.maxInt || 10);   // (kept alive, to see it further in)
      const g = st.run && st.run.g0dx; if (!g) { why = 'run gone'; break; }
      if (!g.on) { why = (g.log || []).slice(-1)[0] || 'off'; break; }
      if (g.left !== lastLeft) { lastLeft = g.left; idle = 0; } else worst = Math.max(worst, ++idle);
    }
    const msg = label + ': ' + (why ? 'stopped: ' + (why.text || why) : 'still playing') + ', longest idle ' + worst + 's, mode ' + st.mode;
    say(msg); check(worst < 20, 'never on and idle 20s: ' + msg);
  };
  const stopIt = async () => { if (st.run && st.run.g0dx) st.run.g0dx.on = false; await sleep(400); try { await settle('switch'); } catch (e) {} await sleep(400); };
  const goOn = () => { st.god = true; if (!holds('g0dexe')) g0dxGive(); if (!g0dxOn()) useItem(st.run.items.findIndex(s => s.key === 'g0dexe')); };

  // HAD3S: the hunt, two sectors
  startRun('HAD3S', false); await settle('had3s');
  phase = 'had3s'; goOn(); await watch('HAD3S', 60); await stopIt();

  // CERBERUS's digging (a HAD3S corp)
  if (st.run) { if (st.mode !== 'map') { B.toMap(); await sleep(1200); } const node = Object.values(st.run.map).find(n => n.type === 'corp');
    node.corp = 'cerberus'; node.tier = 2; startCorp(node, 0); await sleep(1500); phase = 'cerberus'; goOn(); await watch('CERBERUS', 45); await stopIt(); }

  // H3AV3N: the mold, the maze, the broken UPLINK
  startRun('H3AV3N', true); await settle('h3av3n');
  phase = 'h3av3n'; goOn(); await watch('H3AV3N', 300); await stopIt();
  // the broken UPLINK and G0D's fight, jumped to (THE SHELL's heaven: engine/shell.js shellHeaven)
  startRun('H3AV3N', true); await settle('h3av3n 2'); phase = 'broken uplink'; openBrokenUplink(); await sleep(800); goOn(); await watch('the broken UPLINK', 40); await stopIt();
  phase = 'g0d fight'; shellHeaven('fight'); await sleep(2500); goOn(); await watch('the G0D fight', 40); await stopIt(); phase = 'after';
  check(!errs.length, 'no errors: ' + errs.slice(0, 3).join(' | '));

  // a full belt of gear it uses: a new WARP pushes out a spare CALL, not a lone PATCH
  B.startRun('G0DXQ', true); await settle('belt'); st.god = true; g0dxGive();
  const calls = Object.keys(ITEMS).filter(k => k.startsWith('call')).slice(0, 3);
  st.run.beltSlots = 6; st.run.items = [{ key: 'g0dexe', tier: 0, n: 1 }, ...calls.map(key => ({ key, tier: 0, n: STACK_MAX })), { key: 'patch', tier: 0, n: 1 }, { key: 'skip', tier: 0, n: 1 }];
  const full = !itemRoom('warp', 0), j = g0dxRoomSlot('warp');
  check(full && j >= 0 && st.run.items[j].key.startsWith('call'), 'a full belt: room for a WARP from a spare CALL (slot ' + j + ': ' + (st.run.items[j] || {}).key + ')');
  { const c = g0dxRoomSlot(calls[0]); check(c < 0 || !st.run.items[c].key.startsWith('call'), 'a CALL never pushes out a CALL'); }

  // a game key pauses it, its own number only pauses it
  if (st.mode !== 'map') { B.toMap(); await sleep(1200); }
  st.run.items = [{ key: 'g0dexe', tier: 0, n: 1 }]; useItem(0); if (st.hkCard) { st.hkCard.t0 = 0; hkCardClose(); }
  check(g0dxOn(), 'on');
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await sleep(50);
  check(!g0dxOn(), 'an arrow key on the map pauses it');
  useItem(0); if (st.hkCard) { st.hkCard.t0 = 0; hkCardClose(); } await sleep(50);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true })); await sleep(50);
  check(!g0dxOn() && holds('g0dexe'), 'its own number pauses it (and doesn\\'t switch it straight back on)');
` };
