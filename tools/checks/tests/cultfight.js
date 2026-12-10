// tools/checks/tests/cultfight.js: the cult fight in the game (HELLO WORLD batches 7a and 7b; engine/cultfight.js the
// rules, engine/cultfight_view.js the screen). Stage 0 played through by a bot to its done box, then stage 1 won (its
// box, on to stage 2) and stage 2 won (the ASHLAR panel, JACK OUT); stages 1 and 2 lost (CONNECTION TERMINATED, b0y's
// tip, GO AGAIN starts it over, G0D.exe back to what it knew). Stage 2's loose keys: a tap puts one back, a real key
// takes 2. The story beats (callouts) hold the fight till ENTER. The keyboard is the game's (engine/keyboard.js) with
// no number row; keys come through the input router. The bots play with the story off (CULT.story).
// Run by tools/test.js.
module.exports = { name: 'cultfight', body: `
  await settle();
  CULT.story = false;
  const kd = (key, o = {}) => document.dispatchEvent(new KeyboardEvent('keydown', Object.assign({ key, bubbles: true }, o)));
  // the bot: the next letter of the word (or tag, or binding word) the cursor is on
  // (stage 2: a loose key first, then the cursor's word, unless G0D.exe has it)
  const next = S => {
    if (S.stage === 2) { const l = Object.keys(S.kst).find(k => S.kst[k].loose); if (l) return l; const w = S.words[S.cur]; return w.g0d ? null : w.s[w.typed]; }
    return S.stage === 1 && S.phase === 'bind' ? S.bind.words[S.bind.w][S.bind.typed] : S.focus ? (S.focus.text || S.focus.tag)[S.focus.typed] : null;
  };
  const drive = (S, ms, bot, until) => { for (let t = 0; t < ms; t += 50) { S.update(50); if (bot) { const ch = next(S); if (ch) S.type(ch); } if (until && until()) return true; } return !!(until && until()); };

  // ---- the tags: one a corp, 3 letters ----
  const tags = cfTags();
  check(tags.length >= 70 && tags.every(t => /^[A-Z]{3}$/.test(t)) && cfTagMap().AGS === 'aegis' && cfTagMap().BDB === 'bidblitz', 'tags from the corps\\' names (' + tags.length + ')');

  // ---- stage 0: the sim on its own ----
  const S0 = cfSim0(12345);
  check(S0.pass && S0.locked.length === S0.pass.length && S0.phase === 'intro', 'stage 0: a password, all blank, the intro first');
  drive(S0, 3000, false);
  check(S0.phase === 'play' && S0.words.length > 0, 'words come on (' + S0.words.length + ')');
  check(drive(S0, 240000, true, () => S0.finished === 'won'), 'the bot opens the lock: 3 passwords (pw ' + S0.pw + ')');
  check(S0.known.size > 0 && S0.stats.typed > 0, 'G0D.exe learned words (' + S0.known.size + ')');

  // ---- in the game: the dev's stage 0 ----
  cfOpen(0, { dev: true }); await sleep(200);
  check(st.mode === 'cultf' && st.cf && st.cf.S.stage === 0, 'cfOpen: the fight screen, stage 0');
  check(st.cfDrew, 'it paints its own screen');
  check(hits.some(h => h.kind === 'benchkey' && h.key === 'Q') && !hits.some(h => h.kind === 'benchkey' && h.key === '1'), 'the game keyboard, no number row');
  check(hits.some(h => h.id === 'bk_ENTER') && hits.some(h => h.id === 'bk_DEL'), 'ENTER and DEL');
  check(INPUT_LAYERS.some(l => l.name === 'cultfight' && l.on()), 'its input layer is on');
  const S = st.cf.S;
  drive(S, 3000, false, () => S.phase === 'play' && S.focus);
  const want = next(S), w0 = S.stats.wrong;
  kd(want.toLowerCase()); await sleep(30);
  check(S.focus && S.focus.typed === 1 || S.stats.typed > 0, 'a real key types the cursor\\'s word');
  const bad = [...'QXZJVKW'].find(c => c !== next(S) && !S.whites().some(w => w.typed === 0 && w.text[0] === c));
  kd(bad.toLowerCase()); await sleep(30);
  check(S.stats.wrong === w0 + 1, 'a wrong key counts');
  drive(S, 240000, true, () => st.cf.box);
  check(st.cf.box && /LOCK OPENS/.test(st.cf.box.lines[0]), 'stage 0 done: the box');
  { const m = gameMusicState();   // (cfMusic: the fight's own track, even with no run; low while the box is up; still stage 0's calm one)
    check(m.song === MUSIC_FOR.cultcalm && m.level === 0, 'its music: ' + m.song + ' at level ' + m.level + ' under the box'); }
  await sleep(60);
  check(hits.some(h => h.id === 'cfgo'), 'its button');
  const learned = S.known.size;
  kd('Enter'); await sleep(60);
  check(st.cf.S.stage === 1 && st.cf.S.known.size >= learned, 'ENTER: on to stage 1, G0D.exe keeps what it learned');

  // ---- stage 1, won: its box, on to stage 2 ----
  const S1 = st.cf.S;
  check(S1.cult.length === 0 && S1.filled() === CULT.s1Start, 'stage 1: their G0D part built (' + S1.filled() + ')');
  check(drive(S1, 600000, true, () => st.cf.box), 'the bot binds G0D.exe (' + S1.phase + ' filled ' + S1.filled() + ')');
  check(/BOUND TO YOU/.test(st.cf.box.lines[0]), 'stage 1 won: its box');
  kd('Enter'); await sleep(100);
  check(st.cf.S.stage === 2 && st.cf.S.phase === 'intro', 'ENTER: on to stage 2, HIRAM');

  // ---- stage 2: the keys, loose keys ----
  const S2 = st.cf.S;
  check(hits.some(h => h.kind === 'benchkey' && h.key === 'Q') && hits.some(h => h.id === 'bk_ENTER'), 'stage 2: the game keyboard');
  const kc = cfKbCells(), kq = kc.keys.find(k => k.label === 'Q');
  check(kc.keys.length === 28 && kq && kq.y > 29 && kc.bot > kq.y + kq.h - 0.01, 'its keys in cells, under the words (Q at ' + (kq && kq.y.toFixed(1)) + ', bottom ' + kc.bot.toFixed(1) + ')');
  drive(S2, 2500, false, () => S2.phase === 'play');
  Object.assign(S2.kst.Q, { loose: true, dx: 0.3, dy: -0.2, rot: 20 }); await sleep(60);
  check(hits.some(h => h.key === 'Q' && h.loose), 'a loose key is drawn on top, and takes the tap');
  S2.type('Q'); check(!S2.kst.Q.loose, 'a tap puts it back');
  Object.assign(S2.kst.Q, { loose: true, dx: 0.3, dy: -0.2, rot: 20 });
  kd('q'); await sleep(30); const half = S2.kst.Q.loose && S2.kst.Q.presses === 1;
  kd('q'); await sleep(30);
  check(half && !S2.kst.Q.loose, 'a real key takes 2 presses');
  // his letter on a key knocks it loose
  const kw = cfKbCells().keys.find(k => k.label === 'W');
  S2.his.push({ type: 'word', phase: 'fall', parts: [{ ch: 'X', col: Math.floor(kw.x + kw.w / 2), y: S2_KB, vy: 12, alive: true, shown: true, r: 0 }] });
  drive(S2, 1500, false, () => S2.looseN() > 0);
  check(S2.looseN() > 0 && S2.stats.knocked > 0, 'his letter knocks a key loose (' + Object.keys(S2.kst).filter(k => S2.kst[k].loose).join('') + ')');

  // ---- stage 2, won: the ASHLAR panel ----
  check(drive(S2, 600000, true, () => !st.cf), 'the bot beats HIRAM (' + (st.cf ? 'hp ' + Math.ceil(S2.hp) + ' loose ' + S2.looseN() : 'done') + ')');
  check(S2.stats.atk > 0 && S2.stats.def > 0 && S2.known.size > 0, 'attacks, walls, and G0D.exe learned words (' + S2.stats.atk + ' / ' + S2.stats.def + ' / ' + S2.known.size + ')');
  await sleep(100);
  check(st.panelTitle === 'ASHLAR' && panelLines().some(l => /HIRAM FALLS SILENT/.test(l.text || '')) && panelLines().some(l => l.id === 'ashout'), 'won: the ASHLAR panel, with a way out');

  // ---- stage 2's sparks are the screen's: the same seed plays the same with the sparks' look changed ----
  { const play = () => { const S = cfSim2(4242, [], cfKbDefault), ev = {}; S.on = k => { ev[k] = (ev[k] || 0) + 1; };
      drive(S, 60000, true); return { k: [S.t, S.hp, S.looseN(), JSON.stringify(S.stats)].join('|'), ev }; };
    const was = Object.assign({}, FX_LOOKS.sparks), a = play();
    Object.assign(FX_LOOKS.sparks, { set: '#', lift: 4, fall: 30 }); const b = play(); Object.assign(FX_LOOKS.sparks, was);
    check(a.k === b.k, 'a spark tweak leaves the fight alone (' + a.k + ' / ' + b.k + ')');
    check(a.ev.sparks > 0 && a.ev.puff > 0 && !('fx' in cfSim2(1, [], cfKbDefault)), 'the sim sends sparks and puffs, and keeps none (' + a.ev.sparks + ' / ' + a.ev.puff + ')'); }

  // ---- stage 2, lost: the keys fall apart ----
  cfOpen(2, { dev: true }); await sleep(100);
  const L2 = st.cf.S, k2 = L2.known.size;
  check(drive(L2, 900000, false, () => L2.result === 'lost'), 'no typing: he knocks the keys loose (' + L2.looseN() + ')');
  check(Object.values(L2.kst).every(k => k.loose), 'lost: every key flies loose');
  drive(L2, 3000, false, () => st.flatline);
  for (let i = 0; i < 200 && !(st.flatline && st.flatline.rv); i++) await sleep(50);
  const lines2 = (st.flatline && st.flatline.lines || []).map(l => l.text || '');
  check(lines2.includes('CONNECTION TERMINATED') && lines2.some(l => /^b0y: /.test(l)) && lines2.some(l => /stage 2 starts over/.test(l)), 'stage 2 lost: CONNECTION TERMINATED, b0y\\'s tip');
  st.flatline.lines.find(l => l.id === 'g0dagain').onTap(); await sleep(100);
  check(st.cf && st.cf.S !== L2 && st.cf.S.stage === 2 && st.cf.S.known.size === k2 && st.cf.S.looseN() === 0, 'GO AGAIN: stage 2 over, G0D.exe back to what it knew');
  cfLeave(); await sleep(60);

  // ---- stage 1, lost: CONNECTION TERMINATED, b0y's tip, GO AGAIN ----
  cfOpen(1, { dev: true }); await sleep(100);
  const L1 = st.cf.S, k0 = L1.known.size;
  check(drive(L1, 900000, false, () => L1.result === 'lost'), 'no typing: they build G0D');
  drive(L1, 3000, false, () => st.flatline);
  check(st.flatline, 'lost: the flatline');
  for (let i = 0; i < 200 && !(st.flatline && st.flatline.rv); i++) await sleep(50);
  const lines = (st.flatline && st.flatline.lines || []).map(l => l.text || '');
  check(lines.includes('CONNECTION TERMINATED') && lines.some(l => /^b0y: /.test(l)) && lines.some(l => /stage 1 starts over/.test(l)), 'CONNECTION TERMINATED, b0y\\'s tip: ' + lines.join(' / '));
  const again = st.flatline.lines.find(l => l.id === 'g0dagain');
  again.onTap(); await sleep(100);
  check(!st.flatline && st.cf && st.cf.S !== L1 && st.cf.S.stage === 1 && st.cf.S.phase === 'intro' && st.cf.S.known.size === k0, 'GO AGAIN: stage 1 over, G0D.exe back to what it knew');

  // ---- Esc with no run: out ----
  kd('Escape'); await sleep(100);
  check(!st.cf && st.mode === 'title', 'Esc, no run: back to the title');

  // ---- the story: b0y's cards hold the fight, ENTER goes on ----
  CULT.story = true;
  cfOpen(0, { dev: true }); await sleep(300);
  const SS = st.cf.S;
  check(st.cf.beats.length >= 2 && st.cf.beats[0].who === 'B0Y' && st.cf.co.pop && st.cf.co.pop.lay, 'stage 0 opens on b0y\\'s call, a callout (' + st.cf.beats.length + ' up)');
  check(SS.phase === 'intro' && SS.t === 0, 'the fight waits under it');
  const typed0 = SS.stats.wrong; kd('q'); await sleep(30);
  check(SS.stats.wrong === typed0, 'letters wait too');
  for (let i = 0; i < 40 && cfHolding(); i++) { kd('Enter'); await sleep(300); }
  check(!cfHolding(), 'ENTER goes through them');
  await sleep(300);
  check(SS.t > 0, 'then the fight goes on');
  cfLeave(); await sleep(60);
  cfOpen(2, { dev: true }); await sleep(100);
  check(st.cf.beats.length && /coming at you himself/.test(st.cf.beats[0].text), 'stage 2 opens on b0y\\'s card');
  const S2s = st.cf.S; S2s.phase = 'play';
  cfTick(performance.now(), 0); st.cf.beats = []; S2s.hp = S2s.hpMax * 0.5; cfTick(performance.now(), 0.016);
  check(st.cf.aside.pop && st.cf.aside.pop.name === 'HIRAM' && /OFFLINE/.test(st.cf.aside.pop.text), 'his line at 2/3 health: an aside, the fight going on');
  cfLeave(); await sleep(60);
  CULT.story = false;
` };
