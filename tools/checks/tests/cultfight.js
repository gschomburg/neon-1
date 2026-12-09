// tools/checks/tests/cultfight.js: the cult fight in the game (HELLO WORLD batch 7a; engine/cultfight.js the rules,
// engine/cultfight_view.js the screen). Stage 0 played through by a bot to its done box, then stage 1: won (the
// ASHLAR panel, JACK OUT) and lost (CONNECTION TERMINATED, b0y's tip, GO AGAIN starts it over, G0D.exe back to what it
// knew). The keyboard is the game's (engine/keyboard.js) with no number row; keys come through the input router.
// Run by tools/test.js.
module.exports = { name: 'cultfight', body: `
  await settle();
  const kd = (key, o = {}) => document.dispatchEvent(new KeyboardEvent('keydown', Object.assign({ key, bubbles: true }, o)));
  // the bot: the next letter of the word (or tag, or binding word) the cursor is on
  const next = S => S.stage === 1 && S.phase === 'bind' ? S.bind.words[S.bind.w][S.bind.typed] : S.focus ? (S.focus.text || S.focus.tag)[S.focus.typed] : null;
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
  await sleep(60);
  check(hits.some(h => h.id === 'cfgo'), 'its button');
  const learned = S.known.size;
  kd('Enter'); await sleep(60);
  check(st.cf.S.stage === 1 && st.cf.S.known.size >= learned, 'ENTER: on to stage 1, G0D.exe keeps what it learned');

  // ---- stage 1, won: the panel ----
  const S1 = st.cf.S;
  check(S1.cult.length === 0 && S1.filled() === CULT.s1Start, 'stage 1: their G0D part built (' + S1.filled() + ')');
  check(drive(S1, 600000, true, () => !st.cf), 'the bot binds G0D.exe (' + (st.cf ? st.cf.S.phase + ' filled ' + st.cf.S.filled() : 'done') + ')');
  await sleep(100);
  check(st.panelTitle === 'ASHLAR' && panelLines().some(l => /BOUND TO YOU/.test(l.text || '')) && panelLines().some(l => l.id === 'ashout'), 'won: the ASHLAR panel, with a way out');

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
` };
