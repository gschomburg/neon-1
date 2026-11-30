// tools/checks/tests/g0dexe.js: G0D.exe, step 1 (engine/g0dexe.js; docs/BACKLOG.md, Greg 2026-11-08). The dev menu gives
// it; a tap switches it on (the card once), and it plays a corp you've beaten perfectly, a click a tap; a corp you
// haven't, by guessing; its own gear pauses it; out of clicks, it stops. It's never in a drop or a market.
module.exports = { name: 'g0dexe', body: `
  await settle();
  B.startRun('G0DX1', true); await settle('start');
  if (st.mode !== 'map') { B.toMap(); await sleep(1500); }
  st.god = true;
  save.g0dx = { clicks: 500, speed: 4, beaten: 1 };
  save.ads = false;   // (no random ads: fresh() starts corps from the map with no tap, so one could sit under a corp; the ad check below opens its own)
  check(!pickGearDrop.toString().includes('g0dexe') && !gearAllowed('g0dexe') && !shopGear().includes('g0dexe'), 'never dropped or sold in a market');
  check(g0dxGive() && holds('g0dexe') && st.run.g0dx.left === 500 && !g0dxOn(), 'the dev menu gives it, off, 500 clicks');
  const slot = () => st.run.items.findIndex(s => s.key === 'g0dexe');
  const node = Object.values(st.run.map).find(n => n.type === 'corp');
  const untilDone = async (corp, ms) => { for (let i = 0; i < ms / 100 && st.corp === corp && st.mode === 'play'; i++) { if (st.hkCard) B.state.hkCard.t0 = 0, hkCardClose(); if (st.intro) st.intro.skip = true; if (st.bossIntro) st.bossIntro.skip = true; await sleep(100); } };
  // a corp you've beaten: the real node every time
  corpStat('basic').breached = 1;
  node.corp = 'basic'; node.tier = 1; startCorp(node, 0);
  const ready = async () => { for (let i = 0; i < 100 && !(st.lv && st.lv.readyAt != null && !st.busy && !st.transitioning && !st.wipe); i++) { if (st.intro) st.intro.skip = true; await sleep(100); } };
  await ready();
  useItem(slot());
  check(g0dxOn() && holds('g0dexe'), 'a tap switches it on (and it stays on the belt)');
  await sleep(300);
  check(!!(st.hkCard && st.hkCard.id === 'g0dexe') || !!(st.hkCards || []).find(c => c.id === 'g0dexe'), 'its card comes up, like a crew CALL');
  const corp = st.corp, layers = corp.counts.length, hp = st.run.integrity;
  await untilDone(corp, 40000);
  check(st.corp !== corp || st.mode !== 'play', 'it plays the corp through (mode ' + st.mode + ')');
  check(st.run.g0dx.used - layers <= 1, 'one click a layer in a corp it knows (and maybe one on the rewards after): ' + st.run.g0dx.used + ' for ' + layers);
  check(!(corp.hk || []).some(h => h.id === 'g0dexe' && h.out), 'it never runs out of bars');
  say('log: ' + (st.run.g0dx.log || []).join(' / '));
  // a corp you haven't beaten: it guesses (more clicks than layers, most of the time)
  corpStat('basic').breached = 0;
  const fresh = async tier => { const was = st.run.g0dx.on; st.run.g0dx.on = false; for (let i = 0; i < 40 && (st.hkCard || st.busy); i++) { if (st.hkCard) { st.hkCard.t0 = 0; hkCardClose(); } await sleep(50); } await settle('leave');   /* (a hand-off card that came up as it stopped held the layer: the flake, 2026-11-08) */ st.run.ended = false; st.corp = null; B.toMap(); await sleep(1200); node.corp = 'basic'; node.tier = tier; startCorp(node, 0); await ready(); st.run.g0dx.on = was; };
  const at = () => 'mode ' + st.mode + ' busy ' + !!st.busy + ' trans ' + !!st.transitioning + ' on ' + g0dxOn() + ' left ' + st.run.g0dx.left + ' lv ' + !!st.lv;
  await fresh(3);
  const used0 = st.run.g0dx.used;
  await sleep(1500);
  check(st.run.g0dx.used > used0, 'it guesses in a corp you have not beaten (' + at() + ')');
  check(!st.hkCard && !(st.hkCards || []).find(c => c.id === 'g0dexe'), 'the card only comes the first time');
  // an ad between layers comes up while the last layer's wipe is still out: it closes it (it used to wait forever;
  // Greg, 2026-11-12: "god.exe gets hung up on some ads")
  await fresh(3); await sleep(300);
  await wipeOut(1); showAd(Object.keys(ADS)[0]);
  let wiped = true;
  for (let i = 0; i < 100 && st.ad; i++) { wiped = wiped && !!st.wipe; await sleep(100); }
  check(!st.ad && wiped, "an ad over a layer's wipe: it closes it (" + at() + ' wipe ' + wiped + ')');
  st.wipe = null;
  // its gear pauses it
  await fresh(3);
  useItem(slot());
  check(!g0dxOn() && /paused/.test(st.msg), 'a tap on its gear pauses it (' + at() + ' msg ' + st.msg + ')');
  const used1 = st.run.g0dx.used; await sleep(1500);
  check(st.run.g0dx.used === used1, 'paused, it taps nothing');
  // out of clicks
  st.run.g0dx.left = 1; useItem(slot());
  for (let i = 0; i < 40 && st.run.g0dx.left > 0; i++) await sleep(100);
  await sleep(300);
  check(st.run.g0dx.left === 0 && !g0dxOn() && !holds('g0dexe') && st.g0dxStop && /spent/.test(st.g0dxStop.why), 'out of clicks: it stops and the gear is spent (' + at() + ')');
  check(!hkUp('g0dexe'), 'its cursor goes (it floats away, like crew leaving)');
  // two on the belt: the next one is ready, fresh clicks
  st.g0dxStop = null; addItem('g0dexe', 0); addItem('g0dexe', 0);
  await fresh(3);
  st.run.g0dx.left = 2; useItem(slot());
  let sawCard = false;
  for (let i = 0; i < 120 && !(st.run.g0dx.chained && !st.hkCard && st.run.g0dx.left < save.g0dx.clicks); i++) { if (st.hkCard && st.hkCard.chain) sawCard = true; await sleep(50); }
  check(st.run.g0dx.chained === 1 && g0dxCount() === 1 && g0dxOn() && !st.g0dxStop, 'a stack: its last click switches the next one on, no stop (' + g0dxCount() + ' left, chained ' + st.run.g0dx.chained + ')');
  check(sawCard && !st.hkCard && st.run.g0dx.left <= save.g0dx.clicks - 1, "the new one's card comes up and it closes it itself (its first click): saw " + sawCard + ' card ' + !!st.hkCard + ' ' + at() + ' stop ' + (st.g0dxStop && st.g0dxStop.why));
  st.run.g0dx.on = false;
  st.g0dxStop = null; await settle('its last tap');
  // the last one spent, then a new one given (the editor's GIVE): fresh clicks
  st.run.items = st.run.items.filter(s => s.key !== 'g0dexe'); st.run.g0dx.left = 0; addItem('g0dexe', 0);
  useItem(slot());
  check(g0dxOn() && st.run.g0dx.left === save.g0dx.clicks, 'a new one after the last was spent: fresh clicks');
  st.run.g0dx.on = false;
  // put on the belt some other way (the editor, [fill gear]): its first tap sets it up, on the map too
  await settle('the last tap');
  st.run.items = st.run.items.filter(s => s.key !== 'g0dexe'); st.run.g0dx = null; st.run.ended = false;
  st.corp = null; B.toMap(); await sleep(1500);
  addItem('g0dexe', 0);
  check(canUse(st.run.items[slot()]), 'added without its setup: it can still be switched on (' + whyNotItem(st.run.items[slot()]) + ')');
  useItem(slot());
  check(g0dxOn() && st.run.g0dx.left === save.g0dx.clicks && st.run.practice, 'the first tap sets it up and switches it on, on the map');
  st.run.g0dx.on = false;
  check(chipOf('divine').bg === '#ff3b3b' && RARITY.divine.label === 'DIVINE', 'DIVINE: G0D red');
` };
