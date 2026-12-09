// NeoN+1 engine/cultfight.js: the cult fight's rules (HELLO WORLD batches 7a and 7b: stages 0, 1 and 2, moved in from
// the lab page, dist/lab/cultfight.html, nearly as they were there, with the options Greg picked). Rules only: no drawing, no input, no game state. A stage is a
// sim, made with a seed and what G0D.exe knows; its update(ms) moves it on; it tells the screen what happened through
// S.on(kind, arg) (sounds, shakes: engine/cultfight_view.js). Its numbers and words: data/cultfight.js. Design:
// docs/QUESTS.md "The fight's stages". Stage 2, HIRAM, came in with batch 7b; the lab page is retired.
// Loads after data/cultfight.js, before engine/cultfight_view.js.
'use strict';
NEON_FILES.push(['engine/cultfight.js', 'v16.84']);

// The fight's screen: the game's 36 x 38. Stage 0's field is rows 7-27, its channel's middle at 17.
const CF_W = 36, CF_ROWS = 38, CF_FIELD0 = 7, CF_FIELD1 = 27, CF_MIDX = 17;
const CF_WP = 2;   // a cross word's chips: one every 2 cells, touching (Greg, 2026-12-07)
const cfEaseOut = k => 1 - Math.pow(1 - k, 3);   // (engine/fx.js easeOut)
const cfEaseInOut = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
// Every stage has an intro and an outro (placeholders: the vault door, the altar opening wait for their effects).
const CF_INTRO0_MS = 1400, CF_OUTRO0_MS = 1600, CF_INTRO1_MS = 1800, CF_OUTRO1_MS = 1800;
const cfMmss = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
// The tags: a corp's name, its first letter then its consonants, 3 letters (AEGIS: AGS, BIDBLITZ: BDB; letters only:
// the keyboard has no number row). Each tag is one corp's: one that would clash is left out. { tag: corp key }
let CF_TAGS = null;
function cfTagMap() {
  if (CF_TAGS) return CF_TAGS;
  CF_TAGS = {};
  for (const k of Object.keys(CORPS).sort()) {
    const s = String(CORPS[k].name || k).toUpperCase().replace(/[^A-Z]/g, '');
    let t = s[0] + s.slice(1).replace(/[AEIOU]/g, '');
    if (t.length < 3) t = (t + s.slice(1)).slice(0, 3);   // (a short name: its vowels too)
    t = t.slice(0, 3);
    if (t.length === 3 && !CF_TAGS[t]) CF_TAGS[t] = k;
  }
  return CF_TAGS;
}
const cfTags = () => Object.keys(cfTagMap()).sort();
// What G0D.exe knows going in: the tags of the corps you've beaten (engine/g0dexe.js g0dxKnows).
const cfKnownTags = () => cfTags().filter(t => g0dxKnows(cfTagMap()[t]));

// ======================= STAGE 0: THE PASSWORD =======================
// A password stands down a channel, its letters blank. Cross words come across it, one letter on a blank: type the word
// and that letter locks. Too slow: the word breaks up, no penalty. A wrong key unlocks your last letter. A word you've
// typed once, G0D.exe learns: it comes back red and G0D.exe types it. Three passwords open the lock. Training: no losing.
// The channel slides so a word fits: as near the middle as it allows. (A word starts at cell 1 or later: cell 0 is
// kept for the cursor, the > at its left.)
const cfChannelX = (len, k) => Math.max(1 + CF_WP * k, Math.min(CF_MIDX, 34 - CF_WP * (len - 1 - k)));
// Where letter i of a word can cross a channel at cx and still fit on screen.
const cfFitsAt = (len, i, cx) => 1 + CF_WP * i <= cx && cx + CF_WP * (len - 1 - i) <= 34;
const cfLive = w => w.state === 'in' || w.state === 'wait';
// time a white word has left (one still sliding in: all of it, plus the slide)
const cfTimeLeft = w => w.state === 'wait' ? w.life - w.t : w.life + Math.max(0, w.dur - w.t);
function cfSim0(seed, known = []) {
  const K = CULT, R = mulberry32(seed), pick = a => a[Math.floor(R() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const S = { stage: 0, phase: 'intro', phaseT: 0, finished: null, focusT: -1e9, on: () => {},
    seed, t: 0, pw: 0, pass: '', locked: [], order: [], fx: {}, used: [], known: new Set(known), words: [], focus: null, next: 800,
    chan: { a: CF_MIDX, b: CF_MIDX, t: 0, dur: 0 }, keys: {}, say: null, sayT: 0, quiet: 1500, g0dMsg: '', g0dT: 0, box: null, done: false,
    deny: -1e9, elapsed: 0, stats: { typed: 0, g0d: 0, missed: 0, wrong: 0 } };
  const say = (kind, ms = 2200) => { S.say = pick(CULT_SAY[kind]); S.sayT = ms; };
  // the channel: where it is now (a fraction of a cell while it slides), and whether it has stopped
  S.cx = () => { const c = S.chan; return c.dur ? c.a + (c.b - c.a) * cfEaseInOut(Math.min(1, c.t / c.dur)) : c.b; };
  const chanStill = () => S.chan.t >= S.chan.dur;
  function moveChannel(to) {
    const from = S.cx();
    S.chan = { a: from, b: to, t: 0, dur: Math.abs(to - from) / K.chanSpeed * 1000 };
  }
  function newPass() {
    const left = CULT_PASSWORDS.filter(p => !S.used.includes(p));
    S.pass = pick(left.length ? left : CULT_PASSWORDS); S.used.push(S.pass);
    S.locked = Array(S.pass.length).fill(false); S.order = []; S.words = []; S.focus = null; S.next = 700;
    S.plan = { phase: 'hold', t: 0, next: null };
  }
  // The password moves on its own (K.chanMove; Greg, 2026-12-07): it holds still, gets ready (it picks where it goes,
  // and only words that fit there too come on: short ones), then slides there with every word on it (pinned at their
  // crossing letter). Its stops are over on the other side of the middle, not all the way out (K.chanReach).
  // Where the channel has to fit a new word: where it is, where it's sliding from, where it's going next.
  const fitXs = () => {
    const xs = [S.chan.b];
    if (!chanStill()) xs.push(S.chan.a);
    if (K.chanMove && S.plan.phase === 'prep') xs.push(S.plan.next);
    return xs;
  };
  const fitsAll = (len, i, xs) => xs.every(x => cfFitsAt(len, i, x));
  function pickStop() {
    const cur = S.chan.b, up = S.words.filter(cfLive), r = K.chanReach;
    const ok = x => Math.abs(x - cur) >= 4 && up.every(w => cfFitsAt(w.text.length, w.k, x));
    const side = cur > CF_MIDX + 1 ? -1 : cur < CF_MIDX - 1 ? 1 : R() < 0.5 ? -1 : 1;
    const far = [], any = [];
    for (let x = CF_MIDX - r; x <= CF_MIDX + r; x++) if (ok(x)) { any.push(x); if (Math.sign(x - CF_MIDX) === side && Math.abs(x - CF_MIDX) >= r / 2) far.push(x); }
    return far.length ? pick(far) : any.length ? pick(any) : null;
  }
  function plan(dt) {
    const P = S.plan;
    P.t += dt;
    if (P.phase === 'hold') {
      if (P.t >= K.chanHold && chanStill()) { const x = pickStop(); if (x != null) { P.phase = 'prep'; P.t = 0; P.next = x; } }
    } else if (P.t >= K.chanPrep) {
      if (S.words.filter(cfLive).every(w => cfFitsAt(w.text.length, w.k, P.next))) { moveChannel(P.next); P.phase = 'hold'; P.t = 0; P.next = null; }
      else if (P.t >= K.chanPrep + 3000) { P.phase = 'hold'; P.t = K.chanHold; }   // a long word won't go: pick again
    }
  }
  newPass();
  // the password's layout: up to 7 letters a row apart (a chip every 3 rows), 8-9 packed (every 2 rows)
  S.layout = () => {
    const n = S.pass.length, step = n > 7 ? 2 : 3;
    return { n, step, packed: n > 7, y0: CF_FIELD0 + Math.floor((CF_FIELD1 - CF_FIELD0 + 1 - (step * n - (step - 2))) / 2) };
  };
  // The white words (yours) up now, top to bottom: the cursor (S.focus) moves through these.
  S.whites = () => S.words.filter(w => cfLive(w) && !w.g0d).sort((a, b) => a.at - b.at);
  // The cursor lost its word (typed, missed): it goes to the word with the least time left (Greg, 2026-12-07).
  const setFocus = w => { if (w !== S.focus) S.focusT = S.t; S.focus = w; };
  function keepFocus() {
    const ws = S.whites();
    if (!ws.includes(S.focus)) setFocus(ws.slice().sort((a, b) => cfTimeLeft(a) - cfTimeLeft(b))[0] || null);
  }
  // The cursor moves off a word you started: it clears (K.leaveClears).
  function moveFocus(to) {
    if (S.focus && S.focus !== to && K.leaveClears) S.focus.typed = 0;
    setFocus(to);
  }
  // A new word: a white one while there's room for one more; it may be a known word instead (red: G0D.exe's), which
  // doesn't take a white word's room. With K.chanMove off, the first word on screen picks where the channel goes; else
  // every word has to fit where it is (and where it's going: fitXs).
  function spawn() {
    const up = S.words.filter(cfLive), whites = up.filter(w => !w.g0d), g0dUp = up.some(w => w.g0d);
    if (whites.length >= K.whites) return false;
    const sep = S.layout().packed ? 2 : 1, free = !K.chanMove && !S.words.length, xs = fitXs();
    // a row is taken while any word is on it, one breaking up or fading included: words never cross
    const open = S.locked.map((l, j) => l || S.words.some(w => Math.abs(w.at - j) < sep) ? -1 : j).filter(j => j >= 0);
    const ksOf = (w, ch) => [...w].map((c, i) => c === ch && (free || fitsAll(w.length, i, xs)) ? i : -1).filter(i => i >= 0);
    const clash = w => up.some(o => o.text === w || (!o.g0d && o.text[0] === w[0]));   // two white words never start alike
    for (const at of shuffle(open)) {
      const ch = S.pass[at];
      let pool = CULT_WORDS.filter(w => w.length >= K.minLen && w.length <= K.maxLen && w !== S.lastWord && ksOf(w, ch).length && !clash(w));
      if (!pool.length) pool = CULT_WORDS.filter(w => ksOf(w, ch).length && !clash(w));
      const kn = pool.filter(w => S.known.has(w)), fresh = pool.filter(w => !S.known.has(w));
      let text = null;
      if (!g0dUp && kn.length && R() * 100 < K.comeback) text = pick(kn);
      else if (fresh.length) text = pick(fresh);
      else {   // no word has the letter (that fits): make one up around it
        const n = 3 + Math.floor(R() * 3), ks = [...Array(n).keys()].filter(i => free || fitsAll(n, i, xs));
        if (ks.length) { const k = pick(ks); text = ''; for (let i = 0; i < n; i++) text += i === k ? ch : pick([...'BCDFGHJKLMNPRSTVWXZ']); }
      }
      if (!text) continue;
      const k = pick(ksOf(text, ch)), len = text.length;
      if (free) moveChannel(cfChannelX(len, k));
      const side = K.sides === 'right' ? 1 : K.sides === 'left' ? -1 : R() < 0.5 ? -1 : 1;
      const x0 = side < 0 ? -CF_WP * len : CF_W, tx = S.chan.b - CF_WP * k;   // (it chases the channel: see update)
      S.words.push({ text, k, at, side, x0, x: x0, dur: Math.abs(tx - x0) / K.slide * 1000, state: 'in', t: 0,
        life: K.timeBase + K.timePer * len, typed: 0, g0d: S.known.has(text), gT: 0 });
      S.lastWord = text;
      keepFocus();
      return true;
    }
    return false;
  }
  function lock(w) {
    S.locked[w.at] = true; S.order.push(w.at); S.fx[w.at] = { kind: 'lock', t0: S.t };
    if (!w.g0d && !S.known.has(w.text)) { S.known.add(w.text); S.g0dMsg = 'learned ' + w.text; S.g0dT = 1800; }
    if (w.g0d) S.stats.g0d++; else S.stats.typed++;
    w.state = 'done'; w.t = 0;
    keepFocus();
    if (S.locked.every(Boolean)) {
      S.pw++;
      S.words = [w]; S.focus = null;   // the rest go with the password
      if (S.pw >= 3) { S.done = true; say('done', 1e9); S.phase = 'outro'; S.phaseT = 0; S.on('open'); }
      else { say('seal', 2600); S.box = { kind: 'seal', t: 2400, lines: ['PASSWORD ' + S.pw + ' OF 3', S.pass, '', 'a pair of candles goes out'] }; S.on('seal'); }
    } else { say('lock', 1800); S.on('lock'); }
  }
  function wrong(ch, w) {
    S.keys[ch] = { who: 'bad', t: 260 }; S.stats.wrong++; S.deny = S.t;
    if (K.wrongClears && w) w.typed = 0;
    const j = S.order.pop();
    if (j != null) { S.locked[j] = false; S.fx[j] = { kind: 'lost', t0: S.t }; }
    say('wrong', 1800); S.on('wrong', j != null);
  }
  // A key from you (A-Z): it goes to the cursor's word. A key that starts another white word moves the cursor there, if
  // the cursor's word isn't started (K.autoSwitch). No white word up: the key does nothing.
  S.type = ch => {
    if (S.box || S.done || S.phase !== 'play') return;
    keepFocus();
    let w = S.focus;
    if (!w) return;
    if (w.text[w.typed] !== ch && K.autoSwitch && w.typed === 0) {
      const o = S.whites().find(o => o.typed === 0 && o.text[0] === ch);
      if (o) { moveFocus(o); w = o; }
    }
    if (w.text[w.typed] !== ch) { wrong(ch, w); return; }
    S.keys[ch] = { who: 'you', t: 160 }; S.on('key');
    if (++w.typed >= w.text.length) lock(w);
  };
  // ENTER: the cursor to the next white word down (the bottom one wraps to the top); DEL: up. DEL deletes nothing:
  // every letter typed is right, so there's nothing to take back (Greg, 2026-12-07).
  S.step = d => {
    const ws = S.whites(); if (ws.length < 2) return;
    const i = ws.indexOf(S.focus);
    moveFocus(ws[((i < 0 ? 0 : i + d) % ws.length + ws.length) % ws.length]);
    S.on('step');
  };
  // the key you'd press next (the training's hint)
  S.hint = () => {
    if (K.hint === 'off' || (K.hint === 'first' && S.pw > 0) || S.box || S.phase !== 'play') return null;
    keepFocus();
    return S.focus ? S.focus.text[S.focus.typed] : null;
  };
  S.update = dt => {
    S.t += dt;
    if (!S.done) S.elapsed += dt;
    for (const k in S.keys) if ((S.keys[k].t -= dt) <= 0) delete S.keys[k];
    for (const j in S.fx) if (S.t - S.fx[j].t0 > 700) delete S.fx[j];
    if (S.g0dT > 0 && (S.g0dT -= dt) <= 0) S.g0dMsg = '';
    if (S.sayT > 0) { if ((S.sayT -= dt) <= 0) { S.say = null; S.quiet = 2500; } }
    else if ((S.quiet -= dt) <= 0) say('idle', 3500);
    S.chan.t += dt;
    S.phaseT += dt;
    if (S.phase === 'intro') { if (S.phaseT >= (K.introOutro ? CF_INTRO0_MS : 0)) { S.phase = 'play'; S.phaseT = 0; } return; }
    for (const w of S.words) {
      w.t += dt;
      if (w.state !== 'in') w.x = S.cx() - CF_WP * w.k;   // pinned to the channel at its crossing letter
      if (w.state === 'done') { if (w.t > 350) w.gone = true; continue; }
      if (S.box) continue;
      if (w.state === 'in') {   // it eases in: fast at first, slowing as it lands
        w.x = w.x0 + (S.cx() - CF_WP * w.k - w.x0) * cfEaseOut(Math.min(1, w.t / w.dur));
        if (w.t >= w.dur && chanStill()) { w.state = 'wait'; w.t = 0; if (w.g0d && R() < 0.5) say('g0d', 1800); }
      } else if (w.state === 'wait') {
        if (w.g0d) {   // G0D.exe types a word it knows, a letter at a time
          if ((w.gT += dt) >= K.g0dMs) { w.gT = 0; S.keys[w.text[w.typed]] = { who: 'g0d', t: 120 }; S.on('g0dkey'); if (++w.typed >= w.text.length) lock(w); }
        } else if (w.t >= w.life) {   // too slow: it breaks up where it stands, no penalty (Greg, 2026-12-07)
          w.state = 'break'; w.t = 0; w.typed = 0; w.order = shuffle([...w.text].map((c, i) => i));
          S.stats.missed++; say('miss', 1800); keepFocus(); S.on('miss');
        }
      } else if (w.state === 'break') {   // its letters go one by one, in w.order
        if (w.t >= K.fadeMs) w.gone = true;
      }
    }
    S.words = S.words.filter(w => !w.gone);
    if (S.box && S.box.kind === 'seal') { if ((S.box.t -= dt) <= 0) { S.box = null; newPass(); } return; }
    if (S.phase === 'outro') {   // the lock opens; then the done box
      if (!S.finished && S.phaseT >= (K.introOutro ? CF_OUTRO0_MS : 0)) { S.finished = 'won'; S.on('won'); }
      return;
    }
    if (S.done || S.box) return;
    if (K.chanMove) plan(dt);
    if ((S.next -= dt) <= 0) S.next = spawn() ? K.gap : 150;
  };
  return S;
}

// ======================= STAGE 1: THE REAPING =======================
// Corps climb a route to the machine at the top: the leader's cab (left), the shredder (middle), the cult's bench
// (right), where they're building G0D: three 3x3 letters, G 0 D, some pieces already in. Each corp carries a 3-letter
// tag: type it and the corp is trapped. Whatever reaches the mouth gets chewed: a clean corp fills a piece of their G0D,
// a trapped one blows a piece out. They fill all 27: they win. You empty them: the binding, where you type a few words
// to bind G0D.exe to yourself while G0D.exe handles the corps behind you. (docs/QUESTS.md "Stage 1, THE REAPING".)
const CF_MOUTH = 6, CF_FIELD_BOT = 28, CF_SHRED_MS = 900, CF_SHOW_MS = 500;
// A path's cells, one step apart, and its turns (where a corp rests: Greg, 2026-12-07, "steps").
function cfBuildPath(def, flip) {
  const fx = x => flip ? 34 - x : x, c = [[fx(def.from[0]), def.from[1]]];
  const to = (x2, y2) => {
    let [px, py] = c[c.length - 1];
    while (px !== x2) { px += Math.sign(x2 - px); c.push([px, py]); }
    while (py !== y2) { py += Math.sign(y2 - py); c.push([px, py]); }
  };
  for (const m of def.moves) {
    if (m[0] === 'to') to(fx(m[1]), m[2]);
    else if (m[0] === 'stairs') for (const run of m[2]) { const [x, y] = c[c.length - 1], dx = (flip ? -m[1] : m[1]) * run; to(x + dx, y); to(x + dx, y - 1); }
  }
  const turns = [];
  for (let i = 1; i < c.length - 1; i++) {
    const [a, b, d] = [c[i - 1], c[i], c[i + 1]];
    if (b[0] - a[0] !== d[0] - b[0] || b[1] - a[1] !== d[1] - b[1]) turns.push(i);
  }
  turns.push(c.length - 1);
  return { c, turns };
}
const cfRoute = key => CULT_ROUTES[key] || CULT_ROUTES.twin;
const cfRoutePaths = key => { const r = cfRoute(key); return r.paths.flatMap(p => r.mirror ? [cfBuildPath(p, false), cfBuildPath(p, true)] : [cfBuildPath(p, false)]); };

// The leader: a character you can put animations on (Greg, 2026-12-07). With nothing else on, he walks back and forth
// in his cab. To add a move: a face or body in CULT_LEADER, an anim, and a line here.
function cfLeader(R, x0, x1) {   // x0..x1: where his left edge can go
  const LD = CULT_LEADER, A = { x: x0 + 2, to: x0 + 2, mood: null, moodT: 0, t: 0, stepT: 0, restT: 900 };
  A.feel = (mood, ms) => { A.mood = mood; A.moodT = ms; };
  A.update = dt => {
    A.t += dt;
    if (A.moodT > 0 && (A.moodT -= dt) <= 0) A.mood = null;
    if (A.mood) return;
    if (A.x === A.to) { if ((A.restT -= dt) <= 0) { A.to = x0 + Math.floor(R() * (x1 - x0 + 1)); A.restT = 900 + R() * 2200; } return; }
    if ((A.stepT += dt) >= LD.stepMs) { A.stepT = 0; A.x += Math.sign(A.to - A.x); }
  };
  A.look = () => {
    const walk = !A.mood && A.x !== A.to, an = LD.anims.walk;
    const face = LD.faces[A.mood] || (A.t % LD.blinkEvery < LD.blinkMs ? LD.faces.blink : LD.faces.idle);
    const body = walk ? LD.bodies[an.bodies[Math.floor(A.t / an.ms) % an.bodies.length]] : LD.bodies[A.mood] || LD.bodies.idle;
    return { x: A.x, hat: LD.hat, face, body };
  };
  return A;
}

function cfSim1(seed, known = []) {
  const K = CULT, R = mulberry32(seed), pick = a => a[Math.floor(R() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const paths = cfRoutePaths(K.s1Route), hub = cfRoute(K.s1Route).hub, TAGS = cfTags();
  const S = { stage: 1, phase: 'intro', phaseT: 0, finished: null, result: null, focus: null, focusT: -1e9, on: () => {},
    seed, t: 0, keys: {}, deny: -1e9, elapsed: 0, paths, cult: [], known: new Set(known),
    bench: [Array(9).fill(false), Array(9).fill(false), Array(9).fill(false)], benchFx: {}, flying: null, bind: null,
    shreds: [], g0d: null, g0dWait: 600, msg: 'the reaping begins', msgT: 2200, next: 400, ids: 0,
    swarm: null, swarmOwed: 0, swarmFirst: false, hub,
    stats: { typed: 0, g0d: 0, wrong: 0, filled: 0, blown: 0, lost: 0, hops: 0, swarmed: 0, knocked: 0 }, falling: [] };
  S.leader = cfLeader(R, 1, 8);
  // the cult's pieces at the start: random, no letter full
  { const all = []; for (let gi = 0; gi < 3; gi++) for (let ci = 0; ci < 9; ci++) all.push([gi, ci]);
    let n = 0; for (const [gi, ci] of shuffle(all)) { if (n >= K.s1Start) break; if (S.bench[gi].filter(Boolean).length < 8) { S.bench[gi][ci] = true; n++; } }
    S.startFill = n; }
  const filled = () => S.bench.flat().filter(Boolean).length;
  S.filled = filled;
  const rem = c => c.p.c.length - 1 - c.pos;
  // where a corp is: a fraction of a cell while it moves
  S.at = c => {
    if (c.state === 'fly') {   // the swarm: out from the middle through a scatter point, onto its cell (a curve)
      const k = cfEaseOut(Math.min(1, c.t / c.dur)), u = 1 - k, [x0, y0] = c.fly[0], [x1, y1] = c.fly[1], [x2, y2] = c.p.c[c.pos];
      return [u * u * x0 + 2 * u * k * x1 + k * k * x2, u * u * y0 + 2 * u * k * y1 + k * k * y2];
    }
    const p = c.p.c, i = Math.min(p.length - 1, Math.floor(c.pos)), j = Math.min(p.length - 1, i + 1), q = c.pos - i;
    return [p[i][0] + (p[j][0] - p[i][0]) * q, p[i][1] + (p[j][1] - p[i][1]) * q];
  };
  const say = (m, ms = 1800) => { S.msg = m; S.msgT = ms; };
  const near = (a, b) => Math.abs(a[1] - b[1]) < 1 && Math.abs(a[0] - b[0]) <= 3;   // within a tag's width, on its row
  // A corp waits at a turn if one further along stands near any cell it would walk through. One in the air (a hop, the
  // swarm flying in) counts where it will land, whichever side of it that is.
  const landing = o => o.state === 'fly' ? o.p.c[o.pos] : o.hop ? o.p.c[o.to] : null;
  function blockers(c, to, skip) {
    const bs = [];
    for (const o of S.cult) {
      if (o === c || (skip && skip.includes(o))) continue;
      const oc = landing(o) || (rem(o) < rem(c) || (rem(o) === rem(c) && o.id < c.id) ? S.at(o) : null);
      if (!oc) continue;
      // one walking counts where it's going too (two meeting where the twin's stairs join started together once)
      const ot = !landing(o) && o.state === 'walk' ? o.p.c[o.to] : null;
      for (let i = Math.floor(c.pos) + 1; i <= to; i++) if (ot && near(ot, c.p.c[i])) { bs.push(o); break; }
      if (bs.includes(o)) continue;
      for (let i = Math.floor(c.pos) + 1; i <= to; i++) if (near(oc, c.p.c[i])) { bs.push(o); break; }
    }
    return bs;
  }
  // Overtaking (Greg, 2026-12-07): a fast corp held up only by slow ones hops over them to the first turn past them
  // that's clear. It's in the air while it hops (drawn on an arc), so nobody waits on it.
  function hopTo(c, bs) {
    if (!c.fast || bs.some(o => o.fast)) return -1;
    for (const t of c.p.turns) {
      if (t <= c.pos) continue;
      const cell = c.p.c[t];
      if (bs.some(o => near(S.at(o), cell) || (o.state === 'walk' && o.p === c.p && o.to >= t))) continue;   // still on them
      if (blockers(c, t, bs).length) return -1;
      if (!landFree(cell, c)) continue;
      return t;
    }
    return -1;
  }
  // A cell nobody is on, nobody is walking through, and nobody is flying to.
  function landFree(cell, self) {
    for (const o of S.cult) {
      if (o === self) continue;
      if (o.state === 'fly' ? near(o.p.c[o.pos], cell) : near(S.at(o), cell)) return false;
      if (o.state === 'walk' || o.hop) for (let i = Math.floor(o.pos) + 1; i <= o.to; i++) if (near(o.p.c[i], cell)) return false;
    }
    return true;
  }
  // G0D.exe can't read a corrupted tag, so those are always yours. While you bind, it takes every clean tag.
  const g0dCan = c => !c.trapped && !c.corrupt && c.state !== 'fly' && (S.phase === 'bind' || S.known.has(c.tag));
  // The cursor goes through your tags (white: not trapped, not G0D.exe's), top to bottom. None while you bind.
  const white = c => S.phase === 'play' && !c.trapped && c.state !== 'fly' && (c.corrupt || !S.known.has(c.tag));
  S.white = white;
  S.whites = () => S.cult.filter(white).sort((a, b) => S.at(a)[1] - S.at(b)[1] || S.at(a)[0] - S.at(b)[0]);
  const setFocus = c => { if (c !== S.focus) S.focusT = S.t; S.focus = c; };
  // the cursor lost its tag: it goes to the one nearest the mouth (the least time left, as stage 0)
  function keepFocus() { const ws = S.whites(); if (!ws.includes(S.focus)) setFocus(ws.slice().sort((a, b) => rem(a) - rem(b))[0] || null); }
  function moveFocus(c) { if (S.focus && S.focus !== c && K.leaveClears) S.focus.typed = 0; setFocus(c); }
  // Trapped. A tag you trap, G0D.exe learns: another corp with it on screen turns red and G0D.exe finishes it (Greg,
  // 2026-12-07). A corrupted one it still can't read.
  function trap(c, who) {
    c.trapped = true;
    if (who === 'you' && S.phase === 'play' && K.s1SwarmEvery > 0 && (S.stats.typed + 1) % K.s1SwarmEvery === 0) S.swarmOwed++;
    if (who === 'you') { S.stats.typed++; if (!S.known.has(c.tag)) { S.known.add(c.tag); say('learned ' + c.tag); } }
    else S.stats.g0d++;
    S.on('trap', who);
    keepFocus();
  }
  // A corp: the emptier their G0D, the likelier it's corrupted.
  const prog = () => Math.max(0, Math.min(1, 1 - filled() / S.startFill));
  const newCorp = (p, pos) => ({ id: S.ids++, p, pos, tag: pick(TAGS), trapped: false, typed: 0, state: 'rest', t: 0, from: pos, to: pos, dur: 0,
    corrupt: S.phase === 'play' && R() * 100 < K.s1CorruptMin + (K.s1CorruptMax - K.s1CorruptMin) * prog(), fast: R() * 100 < K.s1Fast });
  // The swarm (Greg, 2026-12-07): one right off the bat (K.s1SwarmFirst), then one every K.s1SwarmEvery tags you trap
  // yourself (G0D.exe's don't count). They gather in the hub, then 5-9 burst out and latch onto the nearest wire they
  // can. A swarm corp is a corp like the rest once it lands. Not while you bind.
  const SWARM_GATHER_MS = 900, SWARM_FLY_MS = 750;
  S.swarmAt = [hub.x + (hub.w - 1) / 2, hub.y + (hub.h - 1) / 2];
  S.swarmMs = SWARM_GATHER_MS;
  function swarmLand(from) {   // the nearest cell on any wire that's free, not by a door, not by the mouth
    let best = null, bd = 1e9;
    for (const p of paths) for (let i = 3; i < p.c.length - 6; i++) {
      const d = Math.hypot(p.c[i][0] - from[0], (p.c[i][1] - from[1]) * 1.6);
      if (d < bd && landFree(p.c[i], null)) { bd = d; best = { p, i }; }
    }
    return best;
  }
  S.swarmNow = () => { if (S.phase === 'play' && !S.swarm) { S.swarm = { t: 0 }; S.on('swarm'); } };
  function burst() {
    const n = K.s1SwarmMin + Math.floor(R() * (Math.max(K.s1SwarmMin, K.s1SwarmMax) - K.s1SwarmMin + 1));
    const [cx, cy] = S.swarmAt;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + R() * 0.6, r = 4 + R() * 5;
      const via = [cx + Math.cos(a) * r * 1.6, cy + Math.sin(a) * r];   // it scatters out, then curves onto its cell
      const land = swarmLand(via);
      if (!land) continue;   // no room on the wires: that one fizzles
      const c = newCorp(land.p, land.i);
      c.state = 'fly'; c.fly = [[cx, cy], via]; c.dur = SWARM_FLY_MS + R() * 300;
      S.cult.push(c); S.stats.swarmed++;
    }
    S.leader.feel('glee', 1200); say('a swarm latches on', 1800); S.on('burst');
    // The burst knocks your trapped tags off the wires (Greg, 2026-12-07): K.s1Knock% of them, the nearest first. They
    // tumble away from the burst and fall off the board: none of them blows a piece out.
    const tr = S.cult.filter(c => c.trapped && c.state !== 'fly').map(c => ({ c, d: Math.hypot(S.at(c)[0] - cx, (S.at(c)[1] - cy) * 1.6) })).sort((a, b) => a.d - b.d);
    for (const { c } of tr.slice(0, Math.round(tr.length * K.s1Knock / 100))) {
      const [x, y] = S.at(c), d = Math.hypot(x - cx, y - cy) || 1;
      S.falling.push({ tag: c.tag, x, y, vx: (x - cx) / d * 9, vy: (y - cy) / d * 6 - 5, t: 0, spin: R() < 0.5 ? -1 : 1 });
      c.gone = true; S.stats.knocked++;
      if (S.g0d && S.g0d.c === c) S.g0d = null;
    }
    if (tr.length && K.s1Knock > 0) say(tr.length > 1 ? 'the swarm knocks your tags off' : 'the swarm knocks a tag off', 1800);
    S.cult = S.cult.filter(c => !c.gone); keepFocus();
  }
  // the cult's bench: a clean corp fills a piece, a trapped one blows one out
  function fillPiece() {
    const open = []; S.bench.forEach((l, gi) => l.forEach((on, ci) => { if (!on) open.push([gi, ci]); }));
    if (!open.length) return;
    const [gi, ci] = pick(open);
    S.bench[gi][ci] = true; S.stats.filled++;
    S.flying = { gi, ci, t: 0 };   // it flies from the mouth to its place (drawn as empty till it lands)
    S.leader.feel('glee', 800); S.on('fill');
    if (filled() >= 27) { S.result = 'lost'; S.leader.feel('won', 1e9); S.phase = 'outro'; S.phaseT = 0; S.cult = []; S.focus = null; S.g0d = null; S.on('lost'); }
  }
  function blowPiece() {
    const on = []; S.bench.forEach((l, gi) => l.forEach((x, ci) => { if (x) on.push([gi, ci]); }));
    if (!on.length) return;
    const [gi, ci] = pick(on);
    S.bench[gi][ci] = false; S.stats.blown++;
    S.benchFx[gi + ',' + ci] = S.t;   // it shatters
    S.leader.feel('mad', 800); S.on('blow');
    if (!filled()) startBind();
  }
  // Their G0D is empty: the binding. Words come one at a time; each right key lights a piece of your G0D.
  function startBind() {
    const words = shuffle(CULT_BIND).slice(0, K.s1BindWords);
    S.bind = { words, w: 0, typed: 0, total: words.join('').length, done: 0, lostT: -1e9 };
    S.phase = 'bind'; S.phaseT = 0; S.focus = null; S.focusT = S.t;
    S.leader.feel('fizz', 1e9);
    say('bind it to you', 2400); S.on('bind');
    for (const c of S.cult) { c.typed = 0; c.corrupt = false; }   // their hold is broken: G0D.exe reads every tag now
  }
  // how many of your 27 pieces are lit: letters typed so far, of all the binding's letters
  S.bindLit = () => { const b = S.bind; if (!b) return 0; return Math.floor(27 * (b.words.slice(0, b.w).join('').length + b.typed) / b.total); };
  function bindKey(ch) {
    const b = S.bind, word = b.words[b.w];
    if (word[b.typed] !== ch) { S.keys[ch] = { who: 'bad', t: 260 }; S.stats.wrong++; S.deny = S.t; if (K.wrongClears) b.typed = 0; S.on('wrong'); return; }
    S.keys[ch] = { who: 'you', t: 160 }; S.on('key');
    if (++b.typed >= word.length) {
      b.w++; b.typed = 0; S.focusT = S.t;
      if (b.w >= b.words.length) { S.result = 'won'; S.leader.feel('beat', 1e9); S.phase = 'outro'; S.phaseT = 0; S.g0d = null; S.on('won'); }
      else S.on('bindword');
    }
  }
  // A key from you: in the fight it goes to the cursor's tag (a first letter can move the cursor, as stage 0); while
  // you bind, to the binding's word.
  S.type = ch => {
    if (S.phase === 'bind') { bindKey(ch); return; }
    if (S.phase !== 'play') return;
    keepFocus();
    let c = S.focus;
    if (!c) return;
    if (c.tag[c.typed] !== ch && K.autoSwitch && c.typed === 0) {
      const o = S.whites().filter(o => o.typed === 0 && o.tag[0] === ch).sort((a, b) => rem(a) - rem(b))[0];
      if (o) { moveFocus(o); c = o; }
    }
    if (c.tag[c.typed] !== ch) { S.keys[ch] = { who: 'bad', t: 260 }; S.stats.wrong++; S.deny = S.t; if (K.wrongClears) c.typed = 0; S.on('wrong'); return; }
    S.keys[ch] = { who: 'you', t: 160 }; S.on('key');
    if (++c.typed >= 3) trap(c, 'you');
  };
  // ENTER: the cursor down a tag (the bottom one wraps to the top); DEL: up (as stage 0)
  S.step = d => {
    if (S.phase !== 'play') return;
    const ws = S.whites(); if (ws.length < 2) return;
    const i = ws.indexOf(S.focus);
    moveFocus(ws[((i < 0 ? 0 : i + d) % ws.length + ws.length) % ws.length]);
    S.on('step');
  };
  S.hint = () => {
    if (K.hint !== 'all') return null;
    if (S.phase === 'bind') return S.bind.words[S.bind.w][S.bind.typed];
    if (S.phase !== 'play') return null;
    keepFocus(); return S.focus ? S.focus.tag[S.focus.typed] : null;
  };
  S.update = dt => {
    S.t += dt; S.phaseT += dt;
    if (!S.finished) S.elapsed += dt;
    for (const k in S.keys) if ((S.keys[k].t -= dt) <= 0) delete S.keys[k];
    for (const k in S.benchFx) if (S.t - S.benchFx[k] > 500) delete S.benchFx[k];
    if (S.flying && (S.flying.t += dt) >= CF_SHOW_MS) S.flying = null;
    if (S.msgT > 0 && (S.msgT -= dt) <= 0) S.msg = '';
    S.leader.update(dt);
    if (S.phase === 'intro') { if (S.phaseT >= (K.introOutro ? CF_INTRO1_MS : 0)) { S.phase = 'play'; S.phaseT = 0; } return; }
    if (S.phase === 'outro') { if (!S.finished && S.phaseT >= (K.introOutro ? CF_OUTRO1_MS : 0)) { S.finished = S.result; S.on('end', S.result); } return; }
    // the shredder takes every corp that comes, each on its own clock
    for (const sh of S.shreds.slice()) {
      sh.t += dt;
      if (!sh.done && sh.t >= CF_SHRED_MS) {
        sh.done = true;
        if (S.phase === 'bind') {   // one got through while you bind: it costs you a word (K.s1BindLoss)
          if (!sh.trapped && K.s1BindLoss && S.bind.w > 0) { S.bind.w--; S.bind.typed = 0; S.bind.lostT = S.t; S.stats.lost++; say('a word slips', 1600); S.on('slip'); }
        } else if (sh.trapped) blowPiece(); else fillPiece();
        if (S.phase === 'outro') break;   // that one ended it
      }
    }
    S.shreds = S.shreds.filter(sh => sh.t < CF_SHRED_MS + CF_SHOW_MS);
    if (S.phase !== 'play' && S.phase !== 'bind') return;
    // the swarm: it gathers, then bursts. One right off the bat, then one for every K.s1SwarmEvery tags you trap.
    if (S.phase === 'play' && !S.swarm && !S.swarmFirst && K.s1SwarmFirst > 0 && S.phaseT >= K.s1SwarmFirst) { S.swarm = { t: 0 }; S.swarmFirst = true; S.leader.feel('glee', SWARM_GATHER_MS); S.on('swarm'); }
    if (S.phase === 'play' && !S.swarm && S.swarmOwed > 0) { S.swarm = { t: 0 }; S.swarmOwed--; S.leader.feel('glee', SWARM_GATHER_MS); S.on('swarm'); }
    if (S.swarm && (S.swarm.t += dt) >= SWARM_GATHER_MS) { S.swarm = null; if (S.phase === 'play') burst(); }
    // a new corp at a door; the emptier their G0D, the more come corrupted
    if ((S.next -= dt) <= 0) {
      const p = pick(paths);
      if (!S.cult.some(o => near(S.at(o), p.c[0]))) { S.cult.push(newCorp(p, 0)); keepFocus(); }
      S.next = K.s1SpawnMin + R() * Math.max(0, K.s1SpawnMax - K.s1SpawnMin);
    }
    // They move in steps (Greg, 2026-12-07): ease along to the next turn, rest there (K.s1Pause), then on. A fast one
    // steps quicker and barely rests. The ones in front go first.
    for (const c of S.cult.slice().sort((a, b) => rem(a) - rem(b))) {
      c.t += dt;
      if (c.state === 'fly') {   // landing: if the cell got taken while it flew, it picks the next free one
        if (c.t >= c.dur) {
          if (landFree(c.p.c[c.pos], c)) { c.state = 'rest'; c.t = 0; c.from = c.to = c.pos; }
          else { const l = swarmLand(c.p.c[c.pos]); if (l) { c.fly = [S.at(c), S.at(c)]; c.p = l.p; c.pos = l.i; c.t = 0; c.dur = 400; } else c.gone = true; }
        }
      } else if (c.state === 'walk') {
        c.pos = c.from + (c.to - c.from) * cfEaseInOut(Math.min(1, c.t / c.dur));
        if (c.t >= c.dur) { c.pos = c.to; c.state = 'rest'; c.t = 0; c.hop = false; }
      } else if (c.t >= K.s1Pause * (c.fast ? 0.35 : 1)) {
        if (c.pos >= c.p.c.length - 1) {   // at the mouth: in, when the shredder is free
          S.shreds.push({ tag: c.tag, trapped: c.trapped, t: 0 }); c.gone = true; if (S.g0d && S.g0d.c === c) S.g0d = null; S.on('shred', c.trapped);
        } else {
          const to = c.p.turns.find(i => i > c.pos);
          const bs = blockers(c, to), hop = bs.length ? hopTo(c, bs) : -1;
          if (!bs.length || hop >= 0) {
            c.state = 'walk'; c.t = 0; c.from = c.pos; c.to = hop >= 0 ? hop : to; c.hop = hop >= 0;
            c.dur = (c.to - c.pos) / (K.s1Speed * (c.fast ? 1.7 : 1)) * 1000;
            if (c.hop) { c.dur = Math.max(c.dur, 380); S.stats.hops++; }
          }
        }
      }
    }
    S.cult = S.cult.filter(c => !c.gone);
    // knocked tags fall (cells a second; gravity pulls them down off the board)
    for (const k of S.falling) { k.t += dt; k.x += k.vx * dt / 1000; k.y += k.vy * dt / 1000; k.vy += 28 * dt / 1000; }
    S.falling = S.falling.filter(k => k.t < 1400 && k.y < 30);
    keepFocus();
    // G0D.exe: the tag it can type nearest the mouth, a key every K.s1G0dMs
    if (S.g0d) {
      const c = S.g0d.c;
      if (c.gone || c.trapped) { S.g0d = null; S.g0dWait = 300; }
      else if ((S.g0d.t += dt) >= K.s1G0dMs) {
        S.g0d.t = 0; S.keys[c.tag[S.g0d.n]] = { who: 'g0d', t: 140 }; S.on('g0dkey');
        if (++S.g0d.n >= 3) { trap(c, 'g0d'); S.g0d = null; S.g0dWait = K.s1G0dWait; }
      }
    } else if ((S.g0dWait -= dt) <= 0) {
      const c = S.cult.filter(g0dCan).sort((a, b) => rem(a) - rem(b))[0];
      if (c) S.g0d = { c, n: 0, t: 0 };
    }
  };
  return S;
}

// ======================= STAGE 2: HIRAM =======================
// HIRAM up top, a wall between you (docs/QUESTS.md "Stage 2"; moved in from the lab page with its picks). Two words sit
// over the keys: an attack and a defend. A defend word comes up from below, under the wall's lowest part, and pushes
// the cells above it up; past the max height they pop off. An attack word swirls into a ring, spins (its charge), then
// zips at him or at one of his attacks (chance), speeding up till it hits. His words form, then fall: a letter blows
// out a wall cell. The forehead letter blows out a round. The sermon rains down as his head sweeps. What gets through
// goes over your words and knocks keys loose: a tap puts one back, a real key takes 2. Too many loose: you lose.
// G0D.exe learns the words you type, and types them when they come up (it needs the keys too).
// Rows: his bar 1, his head 2-7, the field 9-24 (the wall's bottom row 24), the prompt 25, your words 26-29 (2x2
// chips), the keys under row 30.
const S2_TOP = 9, S2_FB = 24, S2_PROMPT = 25, S2_ATK = 26, S2_DEF = 28, S2_KB = 30, S2_FACE_Y = 2, S2_FACE_W = 16;
const S2_A = 0.6 / LINE_H;   // a cell's width in rows (the font's 0.6), for round blasts and flight
const CF_INTRO2_MS = 1800, CF_OUTRO2_MS = 1800;
// your words' 2x2 chips: the first cell, centered (no icons beside them: the color says which)
const cfS2ChipX = w => Math.floor((CF_W - 2 * w.s.length) / 2);
// The keyboard in cells (x) and rows (y), so his letters can find the keys: the screen gives it the game keyboard's
// (engine/cultfight_view.js cfKbCells, from engine/keyboard.js kbKeys). Without a screen (a check in Node): the lab
// page's, the same sizes on a 36 x 38 frame. { keys: [{ label, x, y, w, h }], top, bot }
function cfKbDefault() {
  const gap = 0.35, gy = gap * S2_A, kw = (CF_W - 9 * gap) / 10, kh = Math.min(kw * 1.3 * S2_A, 2.2), pad = 2 * gy, keys = [];
  const top = CF_ROWS - (3 * kh + 3 * gy + 2 * pad);
  let y = top + pad;
  ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].forEach((row, r) => {
    const side = kw * 1.5, extra = r === 2 ? 2 * (side + gap) : 0;
    let x = (CF_W - (row.length * kw + (row.length - 1) * gap + extra)) / 2;
    if (r === 2) { keys.push({ label: 'DEL', x, y, w: side, h: kh }); x += side + gap; }
    for (const ch of row) { keys.push({ label: ch, x, y, w: kw, h: kh }); x += kw + gap; }
    if (r === 2) keys.push({ label: 'ENTER', x, y, w: side, h: kh });
    y += kh + gy;
  });
  return { keys, top, bot: CF_ROWS };
}

// known: the words G0D.exe knows going in. kbAt(): where the keys are now (cfKbDefault's shape).
function cfSim2(seed, known = [], kbAt = cfKbDefault) {
  const K = CULT, R = mulberry32(seed), pick = a => a[Math.floor(R() * a.length)], rand = (a, b) => a + R() * (b - a);
  const lerp = (a, b, f) => a + (b - a) * f;
  const S = { stage: 2, phase: 'intro', phaseT: 0, finished: null, result: null, on: () => {}, seed, t: 0, keys: {}, deny: -1e9, elapsed: 0,
    hp: K.s2Hp, hpMax: K.s2Hp, hurt: 0, wall: [], head: { x: 10, tx: 10, stepAt: 0, moveAt: 2000, busy: null }, his: [], shots: [], fx: [],
    words: {}, cur: 'atk', nextAtk: 0, known: new Set(known), typedN: {}, volleys: [], g0dMsg: '', g0dT: 0, g0dAt: 0, kbFlash: 0,
    kst: {}, stats: { atk: 0, def: 0, g0d: 0, cancel: 0, knocked: 0, wrong: 0 } };
  // each key's state (a loose key's offset is a fraction of its size, so it holds if the keyboard is redrawn bigger)
  for (const k of kbAt().keys) S.kst[k.label] = { loose: false, dx: 0, dy: 0, rot: 0, presses: 0, flash: 0 };
  const kst = L => S.kst[L] || (S.kst[L] = { loose: false, dx: 0, dy: 0, rot: 0, presses: 0, flash: 0 });
  // the shredder's junk: across the whole width, at least K.s2Junk deep, a little more in places (Greg, 2026-12-08)
  S.wall = [...Array(S2_KB)].map(() => Array(CF_W).fill(null));
  const ph = R() * 6;
  for (let x = 0; x < CF_W; x++) {
    const more = Math.max(0, Math.round((1 + Math.sin(x / 2.6 + ph)) * 0.75 + R() * 0.5 - 0.25));
    const h = Math.min(K.s2MaxH, K.s2Junk + more), drop = R();
    for (let i = 0; i < h; i++) S.wall[S2_FB - i][x] = { ch: '▒▓░▒▓░╬'[Math.floor(R() * 7)], k: R() < 0.5 ? 'R1' : 'R2', drop: drop * 0.7 + (h - i) * 0.04 };
  }
  function newWord(kind) {
    const o = S.words[kind === 'atk' ? 'def' : 'atk'];
    const pool = (kind === 'atk' ? CULT_S2_ATK : CULT_S2_DEF).filter(w => !o || w[0] !== o.s[0]);   // never the same first letter
    return { s: pick(pool), typed: 0, g0d: false, kind };
  }
  S.words.atk = newWord('atk'); S.words.def = newWord('def');
  S.looseN = () => Object.values(S.kst).filter(k => k.loose).length;
  S.keyLoose = L => !!(S.kst[L] && S.kst[L].loose);
  const dmg = () => 1 - S.hp / S.hpMax;   // 0 at the start, 1 at the end
  // a hit's shake: amp in cells, ms (the screen turns it into the game's: engine/effects.js shake)
  const shake = (amp, ms) => S.on('shake', [amp, ms]);
  function end(result) {
    if (S.phase !== 'play') return;
    S.result = result; S.phase = 'outro'; S.phaseT = 0; S.shots = []; S.volleys = [];
    if (result === 'lost') {   // the board comes apart: every key flies loose
      for (const L in S.kst) Object.assign(S.kst[L], { loose: true, dx: rand(-1, 1), dy: rand(-0.6, 0.4), rot: rand(-60, 60), flash: 300 });
      shake(1.2, 700); S.on('lost');
    } else S.on('won');
  }

  // ---------- the wall ----------
  const colTop = x => { for (let y = S2_TOP; y <= S2_FB; y++) if (S.wall[y][x]) return y; return S2_FB + 1; };
  // a burst of ASCII sparks (x, y in cells and rows; sp in cells a second): no stroked circles (Greg, 2026-12-09)
  function sparks(x, y, col, n, sp = 9, life = 420) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, 6.283), v = sp * rand(0.4, 1);
      S.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * S2_A - 1.5, ch: pick(['*', '+', '·', '\'', ',', '`', '.']), col, life: life * rand(0.6, 1) });
    }
  }
  function puff(x, y, hot) { for (let i = 0; i < (hot ? 3 : 1); i++) S.fx.push({ x: x + 0.5, y: y + 0.5, vx: rand(-4, 4), vy: rand(-2.7, 0.5), ch: pick(['·', '*', '\'', ',']), col: hot ? 'money' : 'mid', life: 500 }); }
  // A defend word goes into the wall (Greg, 2026-12-08): under the lowest part (the span with the most empty cells under
  // the max line, holes counted) it comes up from the bottom, its columns shifting up a row; past the max, cells pop off.
  let brickN = 0;
  function pushBrick(word) {
    const w = word.length + 2, k = (brickN++ % 2) ? 'P1' : 'P2', topY = S2_FB - K.s2MaxH + 1;
    const empties = c => { let n = 0; for (let y = topY; y <= S2_FB; y++) if (!S.wall[y][c]) n++; return n; };
    let best = 0, bs = -1e9;
    for (let x = 0; x + w <= CF_W; x++) {
      let s = 0; for (let i = 0; i < w; i++) s += empties(x + i);
      s += R() * 0.5; if (s > bs) { bs = s; best = x; }
    }
    for (let c = best; c < best + w; c++) {
      for (let y = S2_TOP; y < S2_FB; y++) S.wall[y][c] = S.wall[y + 1][c];
      const i = c - best - 1;
      S.wall[S2_FB][c] = { ch: i >= 0 && i < word.length ? word[i] : ' ', k, fresh: 400 };
      for (let y = S2_TOP; y < topY; y++) if (S.wall[y][c]) { S.wall[y][c] = null; puff(c, y); }
    }
    S.on('brick');
  }
  function blowCell(x, y) { if (x < 0 || x >= CF_W || y < S2_TOP || y > S2_FB) return; if (S.wall[y][x]) { S.wall[y][x] = null; puff(x, y, true); } }

  // ---------- his attacks: { type, parts, ... }; a part is a letter { ch, col, y, vy, alive, shown, r } ----------
  function startWord() {
    const max = Math.round(lerp(K.s2LenStart, K.s2LenEnd, dmg())), len = Math.max(3, max - (R() < 0.5 ? 1 : 0));
    const s = pick(CULT_S2_HIS[Math.min(9, len)] || CULT_S2_HIS[5]);
    const nc = s.length >= 5 && R() * 100 < K.s2Split ? 2 : 1;
    const x = Math.floor(rand(1, CF_W - 1 - nc)), y0 = S2_TOP + 1;
    const parts = [...s].map((ch, i) => ({ ch, col: x + (i % nc), y: y0 + Math.floor(i / nc), vy: 0, alive: true, shown: false, r: 0 }));
    S.his.push({ type: 'word', parts, nextAt: S.t + K.s2FormMs, phase: 'form' });
  }
  function startEye() {
    S.head.busy = 'eye';
    S.his.push({ type: 'eye', parts: [{ ch: pick([...'ABCDEFGHIJKLMNOPRSTUVWY']), col: S.head.x + 7, y: S2_FACE_Y + 1, vy: 0, alive: true, shown: false, r: K.s2Radius }], phase: 'shut', at: S.t + 450 });
    S.on('eye');
  }
  function startSermon() {
    S.head.busy = 'sermon';
    S.his.push({ type: 'sermon', parts: [], line: pick(CULT_SAY.idle), i: 0, dir: S.head.x < (CF_W - S2_FACE_W) / 2 ? 1 : -1, phase: 'go', at: S.t + 300 });
  }
  function hisTick() {
    if (S.t >= S.nextAtk) {
      const opts = ['word', 'word'];
      if (K.s2Eye && !S.head.busy) opts.push('eye');
      if (K.s2Sermon && !S.head.busy && S.hp / S.hpMax * 100 < K.s2SermonAt && !S.his.some(a => a.type === 'sermon')) opts.push('sermon');
      const t = pick(opts);
      if (t === 'word') startWord(); else if (t === 'eye') startEye(); else startSermon();
      S.nextAtk = S.t + lerp(K.s2IntStart, K.s2IntEnd, dmg()) * rand(0.8, 1.2);
    }
    for (const a of S.his) {
      if (a.type === 'word' && a.phase === 'form' && S.t >= a.nextAt) {
        const p = a.parts.find(p => p.alive && !p.shown);
        if (p) { p.shown = true; a.nextAt = S.t + K.s2FormMs; S.on('form'); }
        else { a.phase = 'fall'; a.parts.forEach(p => { p.vy = K.s2Drop; }); }
      }
      if (a.type === 'eye') {
        const p = a.parts[0];
        if (a.phase === 'shut' && S.t >= a.at) { a.phase = 'form'; a.at = S.t + 550; p.shown = true; }
        else if (a.phase === 'form') { p.col = S.head.x + 7; if (S.t >= a.at) { a.phase = 'fall'; p.vy = 26; S.head.busy = null; S.on('drop'); } }
      }
      if (a.type === 'sermon' && a.phase === 'go' && S.t >= a.at) {
        // the head steps a cell; the mouth drops the line's next letter (a space just steps)
        const ch = a.line[a.i++];
        if (ch && ch !== ' ') { a.parts.push({ ch, col: S.head.x + 7 + (a.i % 2), y: S2_FACE_Y + 5, vy: 8, alive: true, shown: true, r: 0 }); S.on('preach'); }
        const nx = S.head.x + a.dir;
        if (nx < 0 || nx > CF_W - S2_FACE_W) a.dir = -a.dir; else S.head.x = nx;
        S.head.tx = S.head.x;
        a.at = S.t + K.s2SermonStep;
        if (a.i >= a.line.length) { a.phase = 'rain'; S.head.busy = null; }
      }
    }
  }
  // the keys where they are now (a loose one: off its slot)
  const keyAt = k => { const s = kst(k.label); return { x: k.x + s.dx * k.w, y: k.y + s.dy * k.h }; };
  // a letter of his falling: it blows out the wall cell it lands on (with a radius: a round), or goes on over your words
  // to the keys
  function partTick(p, dt) {
    if (!p.alive || !p.vy) return;
    p.y += p.vy * dt / 1000;
    const r = Math.floor(p.y + 1);
    if (r >= S2_TOP && r <= S2_FB && S.wall[r][p.col]) { blast(p, p.col, r); return; }
    if (p.y >= S2_KB - 0.5) {
      const KB = kbAt(), px = p.col + 0.5, py = p.y + 0.5;
      const k = KB.keys.find(k => !kst(k.label).loose && px >= k.x && px <= k.x + k.w && py >= k.y && py <= k.y + k.h);
      if (k) { p.alive = false; hitKeys(px, py, p.r); }
      else if (py > KB.bot) p.alive = false;
    }
  }
  function blast(p, x, y) {
    p.alive = false;
    if (!p.r) { blowCell(x, y); shake(0.15, 160); S.on('cell'); return; }
    for (let yy = y - 6; yy <= y + 6; yy++) for (let xx = x - 13; xx <= x + 13; xx++) if (Math.hypot((xx - x) * S2_A, yy - y) <= p.r) blowCell(xx, yy);
    sparks(x + 0.5, y + 0.5, 'money', Math.round(6 + p.r * 6), 6 + p.r * 5, 500);
    shake(0.45, 280); S.on('round');
  }
  // a hit on the keyboard (cells, rows): knocks the key loose; a round blast knocks every key in its radius
  function hitKeys(px, py, r) {
    const KB = kbAt();
    for (const k of KB.keys) {
      if (k.label.length > 1) continue;
      const s = kst(k.label), at = keyAt(k), cx = at.x + k.w / 2, cy = at.y + k.h / 2;
      const inside = r ? Math.hypot((cx - px) * S2_A, cy - py) <= r + k.w * S2_A / 2 : px >= k.x && px <= k.x + k.w && py >= k.y && py <= k.y + k.h;
      if (!inside) continue;
      if (!s.loose) { Object.assign(s, { loose: true, presses: 0, dx: rand(-0.45, 0.45), dy: rand(-0.35, 0.35), rot: rand(-28, 28) }); S.stats.knocked++; }
      else { s.dx += rand(-0.4, 0.4); s.dy += rand(-0.3, 0.3); s.rot += rand(-20, 20); }
      // (it stays on the keyboard)
      s.dx = Math.max(-k.x / k.w, Math.min((CF_W - k.x - k.w) / k.w, s.dx)); s.dy = Math.max((KB.top - k.y) / k.h, Math.min((KB.bot - k.y - k.h) / k.h, s.dy));
      s.flash = 300;
    }
    S.kbFlash = 260; shake(0.8, 360); S.on('knock');
    sparks(px, py, 'danger', r ? 14 : 7, r ? 12 : 8);
    if (S.looseN() >= K.s2LoseAt) end('lost');
  }

  // ---------- your side ----------
  // A key from you. A loose key: a tap puts it back; a real keyboard takes 2 presses (the first nudges it home). Else it
  // types the cursor's word, or moves the cursor to the other word by its first letter (K.autoSwitch).
  S.type = (ch, real = false) => {
    if (S.phase !== 'play') return;
    const s = S.kst[ch];
    if (s && s.loose) {
      s.presses++;
      if (!real || s.presses >= 2) { Object.assign(s, { loose: false, dx: 0, dy: 0, rot: 0, presses: 0, flash: 160 }); S.on('keyback'); }
      else { s.dx *= 0.4; s.dy *= 0.4; s.rot *= 0.4; S.on('nudge'); }
      return;
    }
    let w = S.words[S.cur];
    if (w.g0d || w.s[w.typed] !== ch) {
      const o = S.words[S.cur === 'atk' ? 'def' : 'atk'];
      if (K.autoSwitch && !o.g0d && o.typed === 0 && o.s[0] === ch && (w.typed === 0 || w.g0d)) { S.cur = o.kind; w = o; }
      else if (!o.g0d && o.typed > 0 && o.s[o.typed] === ch && w.typed === 0) { S.cur = o.kind; w = o; }
      else { S.keys[ch] = { who: 'bad', t: 260 }; S.stats.wrong++; S.deny = S.t; S.on('wrong'); return; }
    }
    S.keys[ch] = { who: 'you', t: 160 }; S.on('key');
    if (++w.typed >= w.s.length) finish(w);
  };
  // ENTER and DEL: the other word
  S.step = () => { if (S.phase !== 'play') return; const o = S.cur === 'atk' ? 'def' : 'atk'; if (!S.words[o].g0d) { S.cur = o; S.on('step'); } };
  S.hint = () => { if (K.hint !== 'all' || S.phase !== 'play') return null; const w = S.words[S.cur]; return w.g0d ? null : w.s[w.typed]; };
  function finish(w) {
    if (w.g0d) S.stats.g0d++; else S.stats[w.kind]++;
    // G0D.exe learns the words you type (Greg, 2026-12-08): by the end it types most of them, and your job is keeping the
    // keys on the board. After you've typed it K.s2LearnAfter times.
    if (!w.g0d && !S.known.has(w.s) && (S.typedN[w.s] = (S.typedN[w.s] || 0) + 1) >= K.s2LearnAfter) { S.known.add(w.s); S.g0dMsg = 'G0D.exe learned ' + w.s; S.g0dT = 1600; }
    if (w.kind === 'def') pushBrick(w.s); else fire(w);
    S.words[w.kind] = newWord(w.kind);
    keepCursor();
  }
  function keepCursor() {
    if (S.words[S.cur].g0d) S.cur = S.cur === 'atk' ? 'def' : 'atk';
    if (S.words.atk.g0d && S.words.def.g0d) S.cur = 'atk';
  }
  // Your attack (Greg, 2026-12-08/09): its whole letters fly up a little and swirl into a ring, each turned with its top
  // out, spin a beat in one spot (the charge), then the ring zips at the target, speeding up till it hits, and bursts
  // (volleyTick). Where it goes is chance, split evenly over his head and his attacks out. At one of his attacks the
  // letters left home on its other letters one by one (shotTick). A few can be up at once, each a little off the middle.
  function fire(w) {
    const tgt = pick(['head', ...S.his.filter(a => a.parts.some(p => p.alive && p.shown))]), x0 = cfS2ChipX(w);
    const n = w.s.length, dir = R() < 0.5 ? -1 : 1, r0 = Math.max(1.5, n * 1.4 / 6.283);
    S.volleys.push({ tgt, cx: CF_W / 2 + rand(-6, 6), cy: S2_ATK - rand(3.5, 5.5), vx: 0, vy: -6, t: 0, rot: rand(0, 6.3), dir, n, per: 1,
      pieces: [...w.s].map((ch, i) => ({ ch, sx: x0 + 2 * i + 1, sy: S2_ATK + 1, x: x0 + 2 * i + 1, y: S2_ATK + 1,
        a: i / n * 6.283 + rand(-0.3, 0.3), rr: r0 + rand(-0.25, 0.45), ph: rand(0, 6.3), turn: 0, lag: i * 25 })) });
    S.on('fire');
  }
  const VOLLEY_RISE = 380;
  function volleyTick(v, dt) {
    v.t += dt;
    v.rot += v.dir * 0.0128 * (v.t < VOLLEY_RISE ? 0.4 : 1) * dt;
    if (v.t >= VOLLEY_RISE + K.s2SpinMs) {
      // the spin was the charge; now it zips (Greg, 2026-12-09): it leaves at K.s2Zip and keeps speeding up till it
      // hits, then bursts. It steers hard at its target, so it barely curves.
      if (!v.sp) S.on('zip');
      const T = shotTarget(v);
      v.sp = (v.sp || K.s2Zip) + K.s2Accel * dt / 1000;
      const dx = T.x - v.cx, dy = (T.y - v.cy) / S2_A, d = Math.hypot(dx, dy), q = Math.min(1, dt / 50);
      if (d < Math.max(1.2, v.sp * dt / 1000 * 1.5)) {
        if (T.p) {   // one of his attacks: the letter it hits goes, and the rest burst out, then home on his attack's
                     // other letters one by one (shotTick), or on his head after
          T.p.alive = false; S.stats.cancel++; if (v.tgt.type === 'eye') S.head.busy = null;
          sparks(T.x, T.y, 'hot', 10, 12); shake(0.15, 140); S.on('cancel');
          for (const l of v.pieces.slice(1)) { const a = rand(0, 6.283), o = rand(10, 20);
            S.shots.push({ ch: l.ch, x: T.x, y: T.y, tgt: v.tgt, dmg: 1, turn: l.turn, spin: v.dir * rand(4, 9), vx: Math.cos(a) * o, vy: Math.sin(a) * o }); }
        } else {     // his head: it bursts, a hit a letter, all at once; the letters spray out
          S.hp = Math.max(0, S.hp - v.n); S.hurt = 260; shake(0.35, 260); S.on('hit', v.n);
          for (const l of v.pieces) S.fx.push({ x: l.x, y: l.y, vx: Math.cos(l.ang) * rand(6, 16), vy: Math.sin(l.ang) * rand(3, 8) - 2, piece: l, col: 'hot', life: 560 });
          sparks(v.cx, v.cy, 'hot', 12, 12);
          if (S.hp <= 0) end('won');
        }
        return false;
      }
      v.vx += (dx / d * v.sp - v.vx) * q; v.vy += (dy / d * v.sp - v.vy) * q;
      v.cx += v.vx * dt / 1000; v.cy += v.vy * S2_A * dt / 1000;
    }
    for (const l of v.pieces) {
      const k = Math.min(1, Math.max(0, v.t - l.lag) / VOLLEY_RISE), e = 1 - (1 - k) * (1 - k);
      l.ang = v.rot * (1.25 - 0.4 * l.rr / 4) + l.a;   // the middle turns a touch faster: it churns
      const rr = l.rr + 0.3 * Math.sin(v.t * 0.008 + l.ph);
      const rx = v.cx + Math.cos(l.ang) * rr, ry = v.cy + Math.sin(l.ang) * rr * S2_A;
      l.x = l.sx + (rx - l.sx) * e; l.y = l.sy + (ry - l.sy) * e;
      l.turn = (l.ang + Math.PI / 2) * e;   // its top points out of the ring
    }
    return true;
  }
  function shotTarget(s) {
    if (s.tgt !== 'head') {
      const ps = s.tgt.parts.filter(p => p.alive && p.shown);
      if (S.his.includes(s.tgt) && ps.length) { const p = ps.reduce((a, b) => (b.y > a.y ? b : a)); return { x: p.col + 0.5, y: p.y + 0.5, p }; }
      s.tgt = 'head';
    }
    return { x: S.head.x + S2_FACE_W / 2, y: S2_FACE_Y + 3 };
  }
  // a letter steers toward its target (a curve, not a line); its speed is in cells, so up and across match (S2_A)
  function shotTick(s, dt) {
    const T = shotTarget(s), dx = T.x - s.x, dy = (T.y - s.y) / S2_A, d = Math.hypot(dx, dy), sp = K.s2ShotSpeed;
    if (d < 0.9) {
      if (T.p) { T.p.alive = false; S.stats.cancel++; sparks(T.x, T.y, 'hot', 7, 8); S.on('cancel'); if (s.tgt.type === 'eye') S.head.busy = null; }
      else { S.hp = Math.max(0, S.hp - s.dmg); S.hurt = 220; sparks(s.x, s.y, 'hot', 2, 6, 260); S.on('hit', s.dmg); if (S.hp <= 0) end('won'); }
      return false;
    }
    const q = Math.min(1, dt / 120);
    s.vx += (dx / d * sp - s.vx) * q; s.vy += (dy / d * sp - s.vy) * q;
    s.x += s.vx * dt / 1000; s.y += s.vy * S2_A * dt / 1000;
    s.turn += s.spin * dt / 1000;
    return true;
  }
  // G0D.exe: takes a word it knows that you haven't started (the defend word first), and types it (it needs the keys too)
  function g0dTick() {
    for (const kind of ['def', 'atk']) {
      const w = S.words[kind], o = S.words[kind === 'atk' ? 'def' : 'atk'];
      if (!w.g0d && w.typed === 0 && S.known.has(w.s) && !o.g0d) { w.g0d = true; keepCursor(); break; }
    }
    if (S.t < S.g0dAt) return;
    for (const kind of ['atk', 'def']) {
      const w = S.words[kind];
      if (!w.g0d || S.keyLoose(w.s[w.typed])) continue;
      S.keys[w.s[w.typed]] = { who: 'g0d', t: 120 }; S.on('g0dkey');
      S.g0dAt = S.t + K.s2G0dMs;
      if (++w.typed >= w.s.length) finish(w);
      break;
    }
  }
  function headTick() {
    const h = S.head;
    if (!h.busy && S.t >= h.moveAt) { h.tx = Math.floor(rand(0, CF_W - S2_FACE_W + 1)); h.moveAt = S.t + rand(1500, 3200); }
    if (!h.busy && h.x !== h.tx && S.t >= h.stepAt) { h.x += Math.sign(h.tx - h.x); h.stepAt = S.t + 150; }
  }
  S.update = dt => {
    S.t += dt; S.phaseT += dt;
    if (!S.finished) S.elapsed += dt;
    for (const k in S.keys) if ((S.keys[k].t -= dt) <= 0) delete S.keys[k];
    S.fx = S.fx.filter(f => { f.life -= dt; f.x += f.vx * dt / 1000; f.y += f.vy * dt / 1000; f.vy += 9 * dt / 1000; return f.life > 0; });
    for (const L in S.kst) if (S.kst[L].flash) S.kst[L].flash = Math.max(0, S.kst[L].flash - dt);
    S.hurt = Math.max(0, S.hurt - dt); S.kbFlash = Math.max(0, S.kbFlash - dt);
    if (S.g0dT > 0 && (S.g0dT -= dt) <= 0) S.g0dMsg = '';
    if (S.phase === 'intro') { if (S.phaseT >= (K.introOutro ? CF_INTRO2_MS : 0)) { S.phase = 'play'; S.phaseT = 0; S.nextAtk = S.t + 2600; } return; }
    if (S.phase === 'outro') { if (!S.finished && S.phaseT >= (K.introOutro ? CF_OUTRO2_MS : 0)) { S.finished = S.result; S.on('end', S.result); } return; }
    headTick(); hisTick(); g0dTick();
    for (const a of S.his) a.parts.forEach(p => partTick(p, dt));
    if (S.phase !== 'play') return;   // that hit ended it
    S.his = S.his.filter(a => a.parts.some(p => p.alive) || (a.type === 'sermon' && a.phase === 'go') || (a.type === 'eye' && a.phase === 'shut'));
    S.shots = S.shots.filter(s => shotTick(s, dt));
    S.volleys = S.volleys.filter(v => volleyTick(v, dt));
    for (let y = S2_TOP; y <= S2_FB; y++) for (let x = 0; x < CF_W; x++) { const c = S.wall[y][x]; if (c && c.fresh) c.fresh = Math.max(0, c.fresh - dt); }
  };
  return S;
}
