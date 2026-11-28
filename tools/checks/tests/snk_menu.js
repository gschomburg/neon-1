// tools/checks/tests/snk_menu.js: the game's menu over SNEAKERNET (Greg, 2026-11-28). Its NeoN+1 (top left) and Esc
// open the game's menu (engine/snk_host.js snkPauseLines: the settings, LEAVE SNEAKERNET); while it's up the run under
// it gets no keys or taps; LEAVE (tap twice) stops it partway, and a job's onDone gets over: false. M mutes in it.
// Run by tools/test.js (a headless page, tools/checks/harness.js).
module.exports = { name: 'snk_menu', body: `
  await settle();
  const D = () => __demo, kd = key => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  const tapAt = (cx, cy) => { const x = L.ox + (cx + 0.5) * L.cw, y = L.oy + (cy + 0.5) * L.chh;
    for (const t of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 9, pointerType: 'mouse', bubbles: true })); };
  snkOpen('SNKMENU'); await sleep(300); D().pickLoadout(); await sleep(200);
  tapAt(2, 0); await sleep(80);
  check(st.pause === true && st.snk, 'NeoN+1: the game menu, over SNEAKERNET');
  const pl = pauseLines().map(l => l.text || '').join('|');
  check(/SNEAKERNET/.test(pl) && /LEAVE SNEAKERNET/.test(pl) && !/ABANDON/.test(pl) && !/SHELL/.test(pl), 'its lines: SNEAKERNET, LEAVE, no ABANDON RUN');
  const t0 = D().S.turn; kd('ArrowLeft'); kd('ArrowUp'); await sleep(60);
  check(D().S.turn === t0 && st.pause === true, 'the run under it takes no keys');
  kd('Escape'); await sleep(60);
  check(!st.pause && SNK.on, 'Esc: shut, back in the run');
  if (D().helpOpen) { kd('Escape'); await sleep(60); check(!D().helpOpen && !st.pause, 'Esc: the help first (its first run opens it)'); }
  kd('Escape'); await sleep(60);
  check(st.pause === true, 'Esc with nothing out: the menu again');
  togglePause(); await sleep(30);
  const mu = !!save.muted; kd('m'); await sleep(30);
  check(!!save.muted !== mu && SNK.on, 'M mutes in SNEAKERNET'); kd('m');
  { const t1 = D().S.turn; TABS.away = true; kd('.'); await sleep(60); const still = D().S.turn === t1; TABS.away = false;   // (. : a wait, SNEAKERNET's; not a tap or Enter, which take the game back: a reload)
    check(still, 'another tab has the game: no keys reach the run'); kd('.'); await sleep(60); check(D().S.turn === t1 + 1, 'back: they do'); }
  SNK.stop(); await sleep(60);
  let got = null; snkOpen('SNKMENU2', 'corp', r => { got = r; }); await sleep(300); D().pickLoadout(); await sleep(200);
  togglePause(); await sleep(30);
  check(/sneaking in/.test(pauseLines()[1].text), 'a corp job: says so');
  snkLeave(); check(st.pause === true && SNK.on && st.abandonArmed, 'LEAVE once: armed');
  snkLeave(); await sleep(60);
  check(!st.pause && !st.snk && !SNK.on && got && got.over === false, 'LEAVE twice: out, the job gets over: false');
` };
