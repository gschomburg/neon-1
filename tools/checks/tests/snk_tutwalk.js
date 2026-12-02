// tools/checks/tests/snk_tutwalk.js: SNEAKERNET's training, played start to end (Greg's notes, 2026-12-02: the copy
// pass). The kit pick on THE LOADOUT, the real kit picker with SYSOP's two LITE kits (his lines over it, pointing at its
// parts, then "> pick GHOST LITE"; diving in with BRUTE LITE shakes and he says why in the prompt), his prompt under the map (not on the message line), a walk and two WAITs,
// RULE 1 in a box, the FLARE first in the dark room, what he points at pulsing, KNOCK on a rack, the duct's cubby,
// the questions at the end. Moves are teleports plus a WAIT (a look) where walking isn't the point.
// Run by tools/test.js. With the page's #shots it also says a screenshot at each step, for a person to look at.
module.exports = { name: 'snk_tutwalk', body: `
  await settle();
  const D = () => __demo, S = () => __demo.S, kd = key => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  const shot = n => { if (location.hash === '#shots') say('SHOT ' + n + ' ' + document.querySelector('canvas').toDataURL('image/png')); };
  const beat = () => D().tutBeat() && D().tutBeat().id;
  const isLine = () => S().popup && (S().popup.title === 'DIALUP' || S().popup.ask);
  // his lines: on through them (a question: the first pick), and say each one's beat
  const talk = async (name, shotAt = -1) => { let n = 0; const b0 = beat(); for (let i = 0; i < 40 && isLine() && beat() === b0; i++) { await sleep(n === shotAt ? 900 : 30); if (n === shotAt) shot(name + '_' + n); D().chooseStation(0); n++; await sleep(30); } return n; };
  const tp = async (x, y) => { S().x = x; S().y = y; S().inDuct = false; D().act(0, 0); await sleep(60); };   // (a WAIT there: a look, a tick)
  const doAct = async re => { const a = D().actions().find(a => re.test(a[0])); if (!a) return false; a[2](); await sleep(60); return true; };
  const pick = async re => { const p = S().popup; const i = p ? p.opts.findIndex(o => re.test(o[0])) : -1; if (i < 0) return false; D().chooseStation(i); await sleep(60); return true; };
  snkOpen('TRAINING'); await sleep(1200);
  check(beat() === 'intro' && isLine(), 'the intro: his lines');
  await talk('intro');
  // ---- the kit: THE LOADOUT, his lines over it, then his prompt
  check(beat() === 'kit' && D().screen === 'loadout' && isLine(), 'the kit pick: THE LOADOUT, his lines over it');
  check(D().scr.kitFor.filter(Boolean).length === 2, 'two kits on it: the LITE ones');
  const pts = []; for (let i = 0; i < 10 && isLine() && beat() === 'kit'; i++) { await sleep(i === 3 ? 900 : 40); if (i === 3) shot('kit_line'); pts.push(D().pulseNow().length); D().chooseStation(0); await sleep(30); }
  check(pts.join() === '0,1,1,1,1', 'his lines point at the tabs, the card, the tools, then GHOST LITE (' + pts.join() + ')');
  await sleep(300);
  check(D().taskOn() && D().co.pop && D().co.pop.mini && D().co.pop.act === 'pick GHOST LITE' && D().co.pop.row === 27, 'then his prompt under the button: pick GHOST LITE');
  check(D().pulseNow().length === 1 && D().pulseNow()[0].y === 22, 'GHOST LITE is up: the dive-in button pulses');
  shot('kit_prompt');
  const n0 = D().co.nudge; D().scr.tab = D().scr.kitFor.indexOf('NK3'); await sleep(300); shot('kit_brute'); D().scr.go(); await sleep(300);
  check(D().screen === 'loadout' && !S().kitPicked && D().co.nudge > n0 && /BRUTE/.test(D().co.pop.altFull || ''), 'BRUTE LITE: it shakes, and he says why in his prompt');
  check(D().pulseNow().length === 1 && D().pulseNow()[0].y === 3, 'BRUTE LITE is up: the GHOST LITE tab pulses');
  shot('kit_wrong');
  D().scr.tab = D().scr.kitFor.indexOf('NK1'); D().scr.go(); await sleep(100);
  check(S().kitPicked && S().kit === 'NK1' && !D().screen, 'GHOST LITE: taken, THE LOADOUT goes');  check(S().kitPicked && S().kit === 'NK1', 'GHOST: taken');
  // ---- you: a walk, two WAITs
  check(beat() === 'start', 'then the start (' + beat() + ')');
  await talk('start', 1);
  check(D().taskOn() && /steps/.test(D().co.pop.act), 'his task: take a few steps');
  for (let i = 0; i < 3; i++) { D().act(0, -1); await sleep(80); }
  await sleep(100);
  check(beat() === 'wait', 'three steps: on to WAIT (' + beat() + ')');
  check(D().pulseNow().length === 1, 'WAIT line: the WAIT button pulses');
  await sleep(900); shot('wait_line');
  await talk('wait');
  D().act(0, 0); await sleep(60); check(beat() === 'wait', 'one WAIT: not yet');
  D().act(0, 0); await sleep(100); check(beat() === 'sign', 'two: on to the sign (' + beat() + ')');
  await talk('sign');
  await sleep(500); shot('sign_task');
  // RULE 1: a tap, a box
  D().mapTap({ x: 1, y: 8 + 15 }); await sleep(100);
  check(S().popup && /RULE 1/.test(S().popup.title) && S().popup.read, 'the sign: RULE 1 in a box');
  shot('sign_box');
  kd('Enter'); await sleep(100);
  check(beat() === 'supply1' && isLine(), 'put away: on to the RE-UP (' + beat() + ')');
  await talk('supply1');
  await tp(7, 14); await doAct(/RE-UP/); await pick(/./); await sleep(100);
  check(beat() === 'toB', 'the FLARE taken (' + beat() + ')');
  await talk('toB');
  // ---- the dark room: the FLARE first, then the cover, lit
  await tp(11, 16);
  check(beat() === 'dark', 'in the dark room (' + beat() + ')');
  await talk('dark');
  check(D().taskOn() && /FLARE/.test(D().co.pop.act), 'his task: the FLARE');
  await sleep(700); shot('dark_task');
  await (async () => { const a = S().gear.find(g => g.key === 'flare'); if (a) D().useGear('flare'); })(); await sleep(150);
  check(beat() === 'cover' && isLine(), 'lit: the cover, one thing a popup (' + beat() + ')');
  D().chooseStation(0); await sleep(60);
  check(D().pulseNow().length === 2, 'the desks line: the two desks pulse (' + D().pulseNow().length + ')');
  await sleep(900); shot('cover_desks');
  await talk('cover');
  check(beat() === 'cam' && isLine(), 'the FLARE showed the CAM: its lines (' + beat() + ')');
  await talk('cam', 2);
  // ---- the guard: from behind
  await tp(27, 6);
  check(beat() === 'guard', 'the guard post (' + beat() + ')');
  await talk('guard');
  D().act(0, -1); await sleep(100);
  check(S().floors[0].pats.some(p => p.guard && p.ko > 0), 'stepped into it from behind: out');
  await tp(9, 8); await sleep(60);
  check(beat() === 'chips', 'the SKILL BOOK (' + beat() + ')');
  await talk('chips');
  await doAct(/SKILL BOOK/); await pick(/./); await sleep(60);
  check(beat() === 'stairs', 'a passive: on to the stairs (' + beat() + ')');
  await talk('stairs');
  await tp(7, 4); await doAct(/^DOWN/); await sleep(600);
  check(S().fi === 1 && beat() === 'hack', 'F2: the TERMINAL (' + beat() + ')');
  // the GLIMPSE: lit through the rest of the beat's lines
  D().chooseStation(0); await sleep(30); D().chooseStation(0); await sleep(30);
  const lit = S().vis[1][10]; D().chooseStation(0); await sleep(200);
  check(lit && S().glimpse && S().vis[1][10], 'the TERMINAL lit, and still lit on the next line');
  await sleep(700); shot('hack_glimpse');
  await talk('hack');
  await tp(10, 2); await doAct(/TERMINAL/); await pick(/CAMS/); await sleep(100);
  check(beat() === 'toHall', 'the CAM off (' + beat() + ')');
  await tp(16, 3); await sleep(60);
  check(beat() === 'darts', 'the DARTS (' + beat() + ')');
  await talk('darts'); await tp(17, 4); await doAct(/RE-UP/); await pick(/./); await sleep(60);
  check(!D().actions().some(a => a[0] === 'KNOCK'), 'KNOCK held back till the patrol');
  { const p = S().floors[1].pats.find(p => !p.guard); p.x = 23; p.y = 5; }   // (the patrol where you'll see it)
  await tp(22, 4); await sleep(60);
  check(beat() === 'patrol', 'the patrol (' + beat() + ')');
  await talk('patrol', 5);
  // KNOCK, on a rack (the shelves the patrol walks round), not only a wall
  { const f = S().floors[1]; S().x = 24; S().y = 7; S().inDuct = false;
    check(f.t[7][25] === 'r' && D().actions().some(a => a[0] === 'KNOCK'), 'KNOCK: beside the racks'); }
  // the duct: its far end in the cubby, off the hall
  { const f = S().floors[1], d = f.ducts[0], e = d.cells[d.cells.length - 1];
    check(e[0] === 27 && e[1] === 14 && f.t[14][27] === 'v' && f.t[14][28] === '.' && f.t[15][28] === '.', 'the duct ends in the cubby, the hall clear (' + e + ')'); }
  await tp(28, 14); await sleep(60);
  check(beat() === 'captcha', 'the CAPTCHA door (' + beat() + ')');
  await talk('captcha');
  await tp(28, 15); await doAct(/CAPTCHA/); { const c = [...S().floors[1].captcha.values()][0]; D().chooseStation(S().popup.opts.findIndex(o => o[0] === c.glyph)); await sleep(60); }   // (no dollar-quote here: the harness's replace would read it)
  await tp(28, 17); await sleep(60);
  check(beat() === 'payload', 'the payload (' + beat() + ')');
  await talk('payload');
  await tp(28, 18); await doAct(/TAKE PAYLOAD/); await sleep(100);
  check(beat() === 'out' && S().have, 'the payload: out (' + beat() + ')');
  await talk('out', 1);
  await tp(35, 17); await tp(35, 18); await doAct(/^EXIT/); await sleep(200);
  // the questions: the last one ends it
  check(isLine(), 'at the exit: his questions');
  for (let i = 0; i < 20 && !S().over; i++) { if (S().popup && S().popup.ask) D().chooseStation(S().popup.opts.length - 1); else D().chooseStation(0); await sleep(40); }
  check(S().over && S().over.win, 'the end screen');
  check(!(window.__errs || []).length, 'no errors (' + (window.__errs || []).join(' | ') + ')');
  SNK.stop();
` };
