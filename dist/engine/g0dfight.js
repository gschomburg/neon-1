// NeoN+1 engine/g0dfight.js: the G0D fight (it began as the G0D prototype, 2026-10-30; docs/quests/system_failure.md, "G0D's fights").
// Two stages: G0D FIGHT (the M0LD, the eye, HANDS OFF, the mold stealing) and G0D FINAL STAND. b0y (3 cursors that point,
// never tap) helps. It runs as its own screen (st.mode 'g0df') inside H3AV3N (engine/heaven.js starts it, and takes over
// when G0D dies). The maze before it is a real corp, HEAVEN.maze (engine/heaven.js), which reads G0DF_SEQ and the maze
// numbers here. The numbers are all in G0DF; the neon editor's g0d tab can change them.
// The final stand is engine/g0dstand.js; the gear and the loop, board, taps and bar are engine/g0dfight_loop.js.
'use strict';
NEON_FILES.push(['engine/g0dfight.js', 'v16.99']);

const G0DF = {
  boy: true,                 // b0y helps (his cursors and his lines)
  skipCine: false,           // H3AV3N: skip the cinematics (the editor's toggle)
  tapSkip: false,            // H3AV3N: a tap skips a cinematic (after a beat). Off by default (the user, 2026-10-30)
  // the maze
  mazeLost: 6,               // wrong layers deep before the next tap sends you back (and costs 1 INT)
  mazeNodes: [8, 9, 10, 10, 12, 12],   // nodes per layer, by depth
  // the fight
  hp: 18,                    // G0D's hits (round 24: tankier)
  hitsPerEye: 2,             // hits before the eye closes (the first eye node)
  eyeOpen: 7,                // s the eye stays open
  eyeBonusTime: 4,           // the second eye node, found while the eye is open: this many more seconds...
  eyeBonusHits: 3,           // ...and this many more hits
  corpHeal: 1,               // a corp node tapped heals G0D this much (and costs you 1 INT)
  // stages (round 24): G0D's health in thirds; each stage adds corp nodes, spews faster, HANDS OFF comes sooner
  stageDecoys: 2, stageSpew: 0.3, stageHands: 0.23,   // per stage: + nodes, + spew (x), - HANDS OFF wait (x)
  decoys: 4,                 // corp nodes in the network (besides the eye's node)
  spew: 1.6,                 // mold a node spews a second (thickness, at its middle)
  creep: 0.25,               // how fast mold creeps on its own
  handsEvery: 22,            // s between HANDS OFF attacks
  charge: 4,                 // s: the charge (eyes appear, red fades in; no damage; the counter works)
  burn: 3,                   // s: the burn (all red: every tap costs 1 INT)
  stealEvery: 3,             // s of thick mold on the INT / credits corner before it steals
  // the final stand
  standEyes: 6, standTime: 15, red: 0.7, blue: 0.7,   // eyes, the clock (s), an eye's red and blue (s; red gets shorter as you win) (round 20: 10s, it all burns)
  standBurn: 5.5,            // s into the final stand until the traces are at full danger
};
const G0DF_BLUE = HACKERS.b0y.style.fg, G0DF_RED = CHIPS.divine.bg, G0DF_FRESH = MOLD.fresh;   // (b0y's blue: data/hackers.js; G0D's red: engine/core.js CHIPS.divine)   // (the mold's colors: MOLD, engine/g0d.js)

// (its lines, the maze clue: data/heaven.js G0DF_LINES, G0DF_CLUE)
const G0DF_SAY_BG = CHIPS.divine.fg;   // G0D's terminal lines: dark red with red text, apart from his bar (round 17)
const g0dSay = text => g0dfMsg('> G0D: ' + text, G0DF_SAY_BG, G0DF_RED);
// G0D's line for its stage (G0DF_LINES g0d / hit / hands / flat / first). Before the fight (the maze) and after it (the
// final stand): stage 0 / 2. The corp-copy glitch lines (g0dLow) cut in as it comes apart: some in stage 1 when it's
// low, more in stage 2 (Greg likes the glitching: keep it).
function g0dfVoice(key, p = st.g0df) {
  const f = p && p.fight, stage = f ? (f.stage || 0) : p && p.stage === 'stand' ? 2 : 0, low = f && f.hp / G0DF.hp < 0.4;
  const glitch = (key === 'g0d' || key === 'hit') && Math.random() < (stage >= 2 ? 0.4 : low ? 0.3 : 0);
  const pick = glitch ? G0DF_LINES.g0dLow : G0DF_LINES[key][Math.min(stage, 2)];
  return Array.isArray(pick) ? pickR(pick, Math.random) : pick;
}
// b0y's lines: in the terminal, and on the board's bottom row a few seconds (the terminal gets stepped on; the user, round 1)
// (round 12: no line of his own at the bottom any more: his lines hold the terminal a moment and the rest wait)
const G0DF_BOY_HOLD = 2600;
const boySay = text => { if (!G0DF.boy) return; setMsg('> b0y: ' + text, G0DF_BLUE); if (st.g0df) st.g0df.boyHold = performance.now() + G0DF_BOY_HOLD; };
function g0dfMsg(text, col, ink = null) {   // the prototype's terminal lines: while b0y has the terminal, the newest one waits
  const p = st.g0df;
  if (p && performance.now() < (p.boyHold || 0)) { p.pend = [text, col, ink]; return; }
  setMsg(text, col, ink);
}

// ---------------- Start / stop ----------------
// stage: 'maze' | 'fight' | 'stand'
// opts.real (H3AV3N, engine/heaven.js): the run's own fight: its INT and credits as they are (a restart puts back what you
// walked in with), and its node (the end leads back to the run). Without it: the editor's prototype (full INT).
function g0dfStart(stage, opts = null) {
  const run = st.run;
  if (!run) return;
  if (!opts || !opts.real) run.integrity = run.maxInt;
  const p = st.g0df = { stage, t0: performance.now(), boy: g0dfBoyNew(), startCr: opts && opts.startCr != null ? opts.startCr : run.credits,
    real: !!(opts && opts.real), node: opts && opts.node, startInt: opts && opts.startInt != null ? opts.startInt : run.integrity };
  p.fightInt = opts && opts.fightInt != null ? opts.fightInt : p.startInt; p.fightCr = opts && opts.fightCr != null ? opts.fightCr : p.startCr;   // (what you walked into the fight with: failing the final stand starts the fight over)
  if (stage === 'fight') g0dfFightStart(p, opts && opts.wake);
  if (stage === 'stand') g0dfStandStart(p, opts);
  showBoard('g0df');
  if (opts && opts.noWipe) { st.wipe = null; st.boardStart = -1e9; }   // (straight in, no wipe, no decode: the fake win into the stand's opening; the map into the wake-up)
  Sound.bossDrop(); shake(6, 0.4);
}
function g0dfStop() { st.g0df = null; if (st.mode === 'g0df') toMap(); }
// A card between stages (or after a fail): lines, then a tap goes on.
function g0dfCard(p, lines, next, col = C.text) { p.card = { lines, next, col, at: performance.now() }; }
// INT: lose some (0: the stage starts over), get some back
// What hurt you (round 16): the flatline card says it, with how not to; at 1 INT b0y warns you about it.
const G0DF_CAUSE = {
  clock: { tip: "the clock ate you. any node heals: keep moving.", warn: 'keep moving! any node heals.' },
  lost: { tip: "too deep on a wrong path. follow the codex order.", warn: "we're lost. the codex order!" },
  steal: { tip: "the M0LD ate your INT. scrape it off your INT and credits before it gets there.", warn: "it's eating your INT! scrape it!" },
  burn: { tip: "you touched it in the burn. when it all goes red: hands off.", warn: 'red means hands off!' },
  corp: { tip: "that was a corp node: it hurt you and fed him. only the blue (o) nodes open him up.", warn: 'only the blue (o)!' },
  away: { tip: "he got away. hit each eye while it's blue.", warn: '' },
};
function g0dfHurt(p, n, why, cause) {
  const run = st.run;
  if (n > 0 && run.shield > 0) { run.shield--; Sound.shield(); flash(C.accent, 0.12, 0.3); g0dfMsg('> the firewall takes it.' + (run.shield ? ' ' + fwTag(run.shield) : ''), C.accent); return; }   // FWALL (gear in the fight)
  run.integrity = Math.max(0, run.integrity - n);
  if (p.real && n > 0) run.g0dHurt = (run.g0dHurt || 0) + n;   // (the ending's UNTOUCHED: engine/heaven.js)
  Sound.trap(); flash(C.danger, 0.25, 0.5); shake(7, 0.35);
  if (why) g0dfMsg('> ' + why, C.danger);
  const c = G0DF_CAUSE[cause];
  if (run.integrity === 1 && c && c.warn && !p.card) boySay(c.warn);   // one left: b0y warns you (round 16)
  if (run.integrity <= 0 && !p.card) {
    g0dSay(g0dfVoice('flat', p));
    const stage = p.stage, tip = c ? wrapText(c.tip, 34) : [], back = p.real && stage === 'stand' ? 'fight' : stage;   // (the run: failing the final stand starts the G0D fight over; the user, 2026-10-31)
    g0dfFlatline(p, stage === 'stand' ? 'HE GOT AWAY' : 'FLATLINED', tip, back === 'maze' ? 'the maze starts over.' : back === 'fight' ? 'the fight starts over.' : 'the final stand starts over.', () => {
      const again = g0dfAgain(p);
      if (back !== stage) { again.startInt = p.fightInt; again.startCr = p.fightCr; }
      st.run.credits = back !== stage ? p.fightCr : p.startCr;
      if (p.real) { stimDown(); st.run.integrity = back !== stage ? p.fightInt : p.startInt; }   // (the run: what you walked in with; a STIM wears off)
      g0dfStart(back, again);
    });
  }
}
// Dying to G0D (the user's note, 2026-11-12: it just popped up the retry card): a run's death. The music powers down,
// the screen glitches out, CONNECTION TERMINATED types in, then what got you and the GO AGAIN box come in under it
// (engine/screens.js buildReveal; no initials, no map). st.flatline: { song } while it falls out, + { rv, lines } after.
// (TRAILER MODE holds on CONNECTION TERMINATED first: engine/screens.js trailerHold.)
// grab: what's on screen to fall out (a screen that paints its own: the cult fight, engine/cultfight_view.js cfCells);
// none: the game's cells.
function g0dfFlatline(p, head, tip, after, go, grab = null) {
  p.card = { lines: [], next: null, col: C.danger, at: Infinity };   // holds the fight: no ticks, no taps
  st.flatline = { song: Music.current() };   // (g0dMusic: the fight's track, sagging, then silence)
  st.busy = true; st.dying = true;
  Sound.death();
  const finish = () => {
    if (!st.flatline || !st.flatline.rv) return;
    st.flatline = null; p.card = null; st.trailerHold = false;
    go();
  };
  (async () => {
    await wait(1100);
    const cells = grab ? grab() : snapshot(() => true);
    st.hideAll = true; st.wipe = null;
    const ms = fallOut(cells); flash(C.danger, 0.2, 0.4);
    Sound.collapse(ms / 1000);
    await wait(ms + 150);
    st.hideAll = false; st.dying = false;
    st.flatline.lines = [
      { text: 'CONNECTION TERMINATED', col: C.danger },
      { text: '' },
      { text: head, col: C.dangerDim, bold: true },
      ...tip.map(t => ({ text: t, col: C.mid })),
      { text: '' },
      { text: after, col: C.text },
      { text: '' },
      { box: true, text: 'G O   A G A I N', sub: '- tap to try again -', id: 'g0dagain', onTap: finish, minW: 30 },
    ];
    st.flatline.rv = { t0: performance.now() + 200, shown: 0, typed: 0, y: null, lt: 0, trailer: !!save.trailerMode };
    st.busy = false;
  })();
}
const g0dfAgain = p => (p.real ? { real: true, node: p.node, startInt: p.startInt, startCr: p.startCr, fightInt: p.fightInt, fightCr: p.fightCr } : null);   // the same fight, again
const g0dfHeal = n => { const run = st.run; run.integrity = Math.min(run.maxInt, run.integrity + n); };

// ---------------- b0y: 3 cursors. They wander to 3 nodes (one is right), then come together on the right one. ----------------
function g0dfBoyNew() { return { curs: [0, 1, 2].map(i => ({ x: 6 + i * 4, y: 1, tx: 6 + i * 4, ty: 1 })), phase: 'rest', until: performance.now() + 1500 }; }
// targets: { right: {x, y} | null, others: [{x, y}...] } (board cells, the spot to hover over)
function g0dfBoyTick(p, now, dt, targets) {
  const b = p.boy;
  if (!G0DF.boy || !b) return;
  if (now > b.until) {
    if (b.phase === 'rest' || b.phase === 'hold') {   // scatter: each to a different node, the right one among them
      const opts = targets.right ? [targets.right, ...shuffle(targets.others, Math.random).slice(0, 2)] : shuffle(targets.others, Math.random).slice(0, 3);
      const spots = shuffle(opts, Math.random);
      b.curs.forEach((c, i) => { const s = spots[i % Math.max(1, spots.length)] || { x: c.x, y: c.y }; c.tx = s.x; c.ty = s.y; c.at = s; c.tag = s.name ? s.name + '?' : ''; });
      b.phase = 'scatter'; b.until = now + 2300; b.right = targets.right;
    } else if (b.phase === 'scatter') {   // converge, one at a time
      b.phase = 'converge'; b.until = now + 1700; b.k = 0; b.kAt = now;
    } else if (b.phase === 'converge') { b.phase = 'hold'; b.until = now + 2600; }
  }
  if (b.phase === 'converge' && b.right) {
    while (b.k < 3 && now - b.kAt > b.k * 380) { const c = b.curs[b.k]; c.tx = b.right.x; c.ty = b.right.y; c.at = b.right; c.tag = b.k === 0 && b.right.name ? 'here: ' + b.right.name : ''; b.k++; }
  }
  if (b.phase === 'hold' && now > b.until - 900) b.curs.forEach((c, i) => { c.tx = 4 + i * 3; c.ty = 0; c.at = null; });   // drift off to rest
  if (b.phase === 'hold' && targets.right) b.right = targets.right;
  for (const c of b.curs) {   // glide (a bit of jitter while hovering)
    const jx = b.phase === 'scatter' ? Math.sin(now / 160 + c.tx) * 0.6 : 0;
    c.x += (c.tx + jx - c.x) * Math.min(1, dt * 6); c.y += (c.ty - c.y) * Math.min(1, dt * 6);
  }
}
// The fight's b0y (round 1: three cursors got in the way): one cursor, and it takes him a while. He hops to a node or
// two, then finds the right one and sits by it; then he goes off to look again.
// (round 5, the user: his tags: "break the m0ld" / "find the (0)" while he looks (a :, not pointing), "here" when he's
// found it, "protect" at the mold on your INT, "stop it" at the eye node in HANDS OFF's charge (tap it: the counter),
// "go for his eyes!" when the eye opens. c.point: he's pointing (a v that bobs).)
function g0dfBoyTick1(p, now, dt, targets) {
  const b = p.boy;
  if (!G0DF.boy || !b) return;
  b.single = true;
  const c = b.curs[0];
  // b0y v2 (the user, 2026-10-30): hidden unless he's useful (resting, he sits in the tray); popping out, he comes up from the tray.
  const popOut = () => { if (b.phase === 'rest') { c.x = 2; c.y = L.gh; } };
  const aim = (phase, at, tag) => { if (b.phase !== phase) { popOut(); b.phase = phase; } c.tx = at.x; c.ty = at.y; c.tag = tag; c.point = true; b.until = now + 800; };
  const rest = ms => { b.phase = 'rest'; b.until = now + ms; c.tag = ''; c.point = false; };
  if (targets.stop) aim('stop', targets.stop, 'stop it');
  else if (targets.hush) { if (b.phase !== 'rest') rest(1200); else b.until = now + 1200; }   // HANDS OFF: he hides (round 3)
  else if (targets.warn) aim('warn', targets.warn, 'protect');   // the mold on your INT / CR (round 16)
  else if (targets.eye) aim('eye', targets.eye, 'go for his eyes!');
  else if (targets.done) rest(1500);   // you found it: back to the tray (round 9)
  else if (now > b.until) {
    const next = { rest: 'look1', look1: 'look2', look2: 'found', found: 'rest' }[b.phase] || 'look1';
    if (next === 'look1') popOut();
    b.phase = next; c.point = false;
    if (next === 'look1' || next === 'look2') { c.tx = 4 + Math.random() * (L.wc - 14); c.ty = 2 + Math.random() * (L.gh - 5); b.until = now + 1400; c.tag = Math.random() < 0.5 ? 'break the m0ld' : 'find the (0)'; }   // (round 3: searching, he just wanders: he never points at what isn't the one)
    if (next === 'found') { b.until = now + 3000; c.tag = 'here'; c.point = true; }
    if (next === 'rest') rest(2500);
  }
  if (b.phase === 'found') { if (targets.right) { c.tx = targets.right.x; c.ty = targets.right.y; } else rest(1500); }   // it moves: he keeps up with it
  const jx = b.phase.startsWith('look') ? Math.sin(now / 200) * 0.8 : 0, k = Math.min(1, dt * (c.point ? 10 : 3.5));
  c.x += (c.tx + jx - c.x) * k; c.y += (c.ty - c.y) * k;
}
// b0y's cursor: the hackers' cursor (engine/hackers.js drawHkCursor; Greg, 2026-11-06: one look everywhere), what he's
// saying in his tag. Pointing (c.point), his v sits on the spot (a node's top right) and bobs, his cursor just above
// it (below, when there's no room above: the top of the board). Looking (no v), just his cursor where he is.
// Where his marks go this frame: [{ x, y (his mark's left cell), say, v: {x, y} | null, i }] (screen cells)
function g0dBoyPlace(sx, sy, point, top = BOARD_Y) {
  if (!point) return { x: sx - 1, y: sy, v: null };
  return sy - 2 >= top ? { x: sx - 1, y: sy - 2, v: { x: sx, y: sy } } : { x: sx - 1, y: sy + 1, v: { x: sx, y: sy } };
}
const g0dfBoyResting = b => b.phase === 'rest' || (b.phase === 'hold' && performance.now() > b.until - 900);
function g0dfBoyMarks(p, now) {
  const b = p.boy, out = [];
  if (!G0DF.boy || !b || g0dfBoyResting(b)) return out;   // resting: hidden (the tray shows him: g0dfOverlay)
  b.curs.forEach((c, i) => {
    if (b.single && i > 0) return;
    const maze = p.stage === 'maze', point = maze || p.stage === 'stand' || !!c.point, tracer = maze && i === 2;
    const sx = Math.round(c.x), sy = BOARD_Y + Math.round(c.y);
    if (sy < BOARD_Y || sy >= BOARD_Y + L.gh) return;   // (up in the header: g0dfOverlay draws him, over the spill)
    const at = g0dBoyPlace(sx, sy, point);
    out.push({ x: at.x, y: at.y, v: at.v, say: tracer ? null : c.tag || null, tag: !tracer, i });
  });
  return out;
}
// the cells his marks take (nothing else draws there: round 5, the mold drew over him)
function g0dfBoyCells(p, now) {
  const out = new Set();
  for (const m of g0dfBoyMarks(p, now)) {
    for (const [x, y] of hkCursorCells(m.x, m.y, 'b0y', { say: m.say, tag: m.tag })) out.add(x + ',' + y);
    if (m.v) { out.add(m.v.x + ',' + m.v.y); out.add(m.v.x + ',' + (m.v.y + 1)); }   // (the v slides into the cell below)
  }
  return out;
}
function g0dfBoyDraw(p, put, bg, now) {
  for (const m of g0dfBoyMarks(p, now)) {
    drawHkCursor(put, bg, m.x, m.y, 'b0y', { say: m.say, tag: m.tag });
    if (m.v) drawHkPoint(put, bg, m.v.x, m.v.y, 'b0y', now, m.i);
  }
}

// A glyph's name (the codex's), for b0y's tags: 'diamond', 'the cross'...
function g0dfGlyphName(gl) {
  if (!gl) return '';
  if (sameGlyph(gl, JACK_GLYPH)) return 'prompt';
  const i = MOTIFS.findIndex(m => sameGlyph(m, gl));
  return i >= 0 && ART_GLYPHS[i] ? ART_GLYPHS[i].name.toLowerCase() : '';
}

// ---------------- G0D MAZE ----------------
// The right path is the codex order: PROMPT, DIAMOND, THE CROSS, STORAGE UNIT, UPLINK, THE WATCHER. Every node you tap
// is a perfect (+1 INT). Off the path, everything below is wrong; 6 wrong layers deep, the next tap costs 1 INT and
// sends you back to the start. Every layer has a clock: out, -1 INT, and it starts again.
const G0DF_SEQ = () => {
  const by = n => MOTIFS[ART_GLYPHS.findIndex(g => g.name === n)];
  return [JACK_GLYPH, by('DIAMOND'), by('THE CROSS'), by('STORAGE UNIT'), by('UPLINK'), by('THE WATCHER')];
};
// ---------------- G0D FIGHT ----------------
// The board is G0D's network under the M0LD. Corp nodes drift under it and spew mold as they go (fresh mold is
// brighter: that's how you track them). Tap mold to scrape it (a few taps where it's thick); scraping over a node pins it
// for a moment. Dig out the eye node (it looks like THE WATCHER) and tap it: G0D's eye opens, blue, for a few seconds:
// tap it to hurt G0D. A corp node tapped is the wrong one: -1 INT. The mold creeps up toward your INT and credits (the
// top right): sit there too long and it steals them, into [#] and [$] nodes in the network (tap them to get it back).
// HANDS OFF: eyes appear, everything fades red (the charge: no damage; tap the eye node to counter it, and one of the
// eyes opens blue), then the burn: every tap costs 1 INT. Hurt G0D and the mold grows back in.
function g0dfFightStart(p, wake = null) {
  const W = L.wc, H = L.gh;
  const f = p.fight = { W, H, m: new Float32Array(W * H), fresh: new Float32Array(W * H), nodes: [], hp: G0DF.hp, eye: null,
    hands: null, nextHands: performance.now() + G0DF.handsEvery * 1000, steal: 0, steals: 0, nextLine: performance.now() + 6000, hitAt: 0, creepAt: 0 };
  for (let i = 0; i < f.m.length; i++) f.m[i] = 0.9 + Math.random() * 1.4;   // the mold has already filled in (thinner on the top right: it creeps up there)
  for (let y = 0; y < 4; y++) for (let x = W - 14; x < W; x++) f.m[y * W + x] *= 0.4;
  const corps = shuffle(Object.keys(CORPS), Math.random);
  for (let i = 0; i < G0DF.decoys; i++) f.nodes.push(g0dfNode(f, 'corp', corpCode(corpDef(corps[i]))));
  f.nodes.push(g0dfNode(f, 'eye', '(o)'), g0dfNode(f, 'eye', '(o)'));   // two eye nodes (round 24)
  f.stage = 0; f.fightAt = performance.now();
  if (wake) { f.target = f.m.slice(); f.m.fill(0); p.wake = g0dWakeNew(p, wake); return; }   // H3AV3N: the wake-up first (engine/heaven.js); its mold grows in up to this
  boySay(G0DF_LINES.boyFight[0]);
  setTimeout(() => { if (st.g0df === p) g0dSay(g0dfVoice('first', p)); }, 2200);
}
const g0dfSpewNow = f => G0DF.spew * (1 + G0DF.stageSpew * (f.stage || 0));
const g0dfHandsNow = f => G0DF.handsEvery * Math.max(0.3, 1 - G0DF.stageHands * (f.stage || 0)) * 1000;
const G0DF_STAGE_LINES = ['', "you're not compost. you're THEM.", 'ENOUGH. ssss. hhhh. m&&t.'];   // the turn into THE SPECIMEN, then THE SPORE TONGUE (G0DF_LINES)
// A stage break (round 24): the eye slams shut, the mold surges, more corp nodes come up, G0D gets louder.
function g0dfStageUp(p, stage, now) {
  const f = p.fight;
  f.stage = stage; f.stageAt = now;
  const ex = f.eye ? f.eye.x : f.W / 2, ey = f.eye ? f.eye.y : f.H / 2;
  if (f.eye) { f.shut = { x: f.eye.x, y: f.eye.y, at: now, scream: true }; g0dfEyeClose(p, now, null, true); }
  g0dfRegrow(p, f.W / 2, f.H / 2, 2.6, true, 120);   // (round 26: in from the edges)
  f.traces = f.traces || [];
  for (let k = 0; k < 34; k++) g0dfTraceSpawn(f.traces, ex + rand(-3, 3), ey + rand(-1, 1), 1, k % 2 ? 'box' : 'tint');   // red traces fire out of it
  const corps = shuffle(Object.keys(CORPS), Math.random);
  for (let i = 0; i < G0DF.stageDecoys; i++) f.nodes.push(g0dfNode(f, 'corp', corpCode(corpDef(corps[i]))));
  f.nextHands = Math.min(f.nextHands, now + g0dfHandsNow(f));
  Sound.bossDrop(); shake(14, 0.7); flash(G0DF_RED, 0.35, 0.8);
  g0dSay(G0DF_STAGE_LINES[stage] || 'again.');
  setTimeout(() => { if (st.g0df === p) boySay(stage === 2 ? 'last stretch. keep digging!' : "he's mad. there's more of them!"); }, 1600);
}
function g0dfNode(f, kind, label, at) {
  const sp = kind === 'corp' || kind === 'eye' ? 1 : 0;
  const a = Math.random() * Math.PI * 2, v = (2 + Math.random() * 2) * sp;
  return { kind, label, gid: Math.random() * 1000, x: at ? at.x : 3 + Math.random() * (f.W - 9), y: at ? at.y : 3 + Math.random() * (f.H - 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.45, pin: 0, turnAt: 0, amount: 0 };
}
const g0dfIdx = (f, x, y) => (x < 0 || y < 0 || x >= f.W || y >= f.H) ? -1 : y * f.W + x;
// Mold in a feathered blob around (cx, cy): r is the radius in rows (twice that across: cells are tall)
function g0dfMold(f, cx, cy, r, amt, fresh) {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r * 2.2); x <= Math.ceil(cx + r * 2.2); x++) {
    const i = g0dfIdx(f, x, y); if (i < 0) continue;
    const d = Math.hypot((x - cx) / 2.2, y - cy) / r; if (d >= 1) continue;
    const k = 1 - d * d;
    f.m[i] = clamp(f.m[i] + amt * k, 0, 5);
    if (fresh && amt > 0) f.fresh[i] = Math.max(f.fresh[i], k);
  }
}
// Is a node showing (the mold over its label thin)?
function g0dfShows(f, n) {
  for (let k = 0; k < 3; k++) { const i = g0dfIdx(f, Math.round(n.x) + k, Math.round(n.y)); if (i >= 0 && f.m[i] >= G0DF_SEE) return false; }
  return true;   // every letter shows (round 7: what you can see you can hit; a half-dug node doesn't count, a tap on one scrapes)
}
function g0dfFightTick(p, now, dt) {
  const f = p.fight;
  // the nodes drift and spew
  for (const n of f.nodes) {
    const pinned = now < n.pin;
    if (n.vx || n.vy) {
      if (now > n.turnAt) { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 2; n.vx = Math.cos(a) * v; n.vy = Math.sin(a) * v * 0.45; n.turnAt = now + 1800 + Math.random() * 2500; }
      const s = pinned ? 0.15 : 1;
      n.x += n.vx * dt * s; n.y += n.vy * dt * s;
      if (n.x < 2 || n.x > f.W - 5) { n.vx *= -1; n.x = clamp(n.x, 2, f.W - 5); }
      if (n.y < 2 || n.y > f.H - 2) { n.vy *= -1; n.y = clamp(n.y, 2, f.H - 2); }
    }
    if (!pinned && !(f.eye && n.kind === 'eye')) g0dfMold(f, n.x + 1, n.y, n.kind === 'corp' || n.kind === 'eye' ? 2 : 2.4, g0dfSpewNow(f) * dt, true);
  }
  // when a node comes into view (the user, 2026-10-31: fast taps hit red nodes you never saw): it can't be hit for a beat
  for (const n of f.nodes) { const s = g0dfShows(f, n); if (s && !n.seen) n.seenAt = now; n.seen = s; }
  // nothing overlaps (round 4): nodes push each other apart, and the open eye pushes them out of its way
  g0dfSpread(f.nodes, f, 6, 2, dt);
  if (f.eye) for (const n of f.nodes) g0dfPush(n, f.eye.x - 1, f.eye.y, 10, 4, dt, f);
  if (f.hands) for (const e of f.hands.eyes) for (const n of f.nodes) g0dfPush(n, e.x - 1, e.y, 6, 2, dt, f);   // and the HANDS OFF eyes
  // it creeps on its own, toward the top right (your INT and credits) more than anywhere
  if (now > f.creepAt) {
    f.creepAt = now + 100;
    for (let k = 0; k < 30; k++) {
      const x = Math.floor(Math.random() * f.W), y = Math.floor(Math.random() * f.H), i = g0dfIdx(f, x, y);
      const nb = [g0dfIdx(f, x - 1, y), g0dfIdx(f, x + 1, y), g0dfIdx(f, x, y + 1), g0dfIdx(f, x, y - 1)].filter(j => j >= 0 && f.m[j] > 1);
      const pull = 1 + (x > f.W * 0.6 ? 1 : 0) + (y < f.H * 0.35 ? 1 : 0);
      const cap = pull >= 3 ? 4.2 : 2.8;   // creep alone doesn't build thick mold (the nodes do), except where it reaches for you
      if (nb.length && f.m[i] < cap) f.m[i] = Math.min(cap, f.m[i] + G0DF.creep * pull * 0.5);
    }
  }
  for (let i = 0; i < f.fresh.length; i++) if (f.fresh[i] > 0) f.fresh[i] = Math.max(0, f.fresh[i] - dt * 0.45);
  // the eye
  if (f.eye && now > f.eye.until) g0dfEyeClose(p, now, 'it closes.');
  if (f.eye) g0dfMold(f, f.eye.x, f.eye.y, 3.6, -8 * dt, false);   // the open eye keeps itself clear
  // HANDS OFF
  if (!f.hands && !f.eye && now > f.nextHands) {
    f.hands = { at: now, eyes: [] };
    g0dSay(g0dfVoice('hands', p));
    if (G0DF.boy) setTimeout(() => { if (st.g0df === p) boySay(G0DF_LINES.boyHands); }, 900);
    Sound.alarm();
  }
  // the red traces (round 10): out of the network nodes while it charges, flat out in the burn, then they die away
  f.traces = f.traces || [];
  { const heat = f.hands ? Math.min(1, (now - f.hands.at) / 1000 / G0DF.charge) : 0;
    if (f.hands) { f.traceAcc = (f.traceAcc || 0) + dt * (3 + 45 * heat * heat); while (f.traceAcc >= 1) { f.traceAcc -= 1; const n = pickR(f.nodes.filter(o => !o.gone), Math.random); if (n) g0dfTraceSpawn(f.traces, n.x + 1, n.y, heat, Math.random() < 0.5 ? 'box' : 'tint'); } }
    g0dfTraceTick(f.traces, dt, f.hands ? heat : 1, f.W, f.H); }
  if (f.hands) {
    const h = f.hands, e = (now - h.at) / 1000;
    while (e < G0DF.charge && h.eyes.length < 1 + Math.floor(e / (G0DF.charge / 4))) { h.eyes.push(g0dfFreeSpot(f, h.eyes, 7, 2)); Sound.nodeOn(); }   // (never on a node: round 4)
    h.red = e < G0DF.charge ? 0.15 + 0.6 * e / G0DF.charge : 1;
    if (e >= G0DF.charge && !h.burning) {
      h.burning = true; Sound.bossDrop(); shake(8, 0.5); flash(G0DF_RED, 0.3, 0.6);
      // (round 5, the user: more flashes while it's all red, weaker each time, not even; the last one at its end)
      const n = 3 + Math.floor(Math.random() * 3), T = G0DF.burn, ts = [];
      for (let i = 0; i < n; i++) ts.push(0.25 + Math.random() * (T - 0.7));
      ts.sort((a, b) => a - b); ts.push(T - 0.06);
      h.fl = ts.map((t, i) => ({ t: G0DF.charge + t, pw: 0.24 * Math.pow(0.72, i + 1) }));
    }
    for (const fl of h.fl || []) if (!fl.done && e >= fl.t) { fl.done = true; flash(G0DF_RED, fl.pw, fl.pw * 2.2); shake(2 + fl.pw * 14, 0.2); Sound.pulse(fl.pw); }
    if (e >= G0DF.charge + G0DF.burn) { f.hands = null; f.nextHands = now + g0dfHandsNow(f); }
  }
  // the steal (round 12): the spill has to crawl up onto INT / CR; sitting on them long enough it takes your credits
  // (first), then INT
  g0dfSpillTick(f, dt);
  let s = 0, c = 0;
  for (let y = 2; y <= 3; y++) for (let x = f.W - 10; x < f.W; x++) { s += f.sp[y * f.W + x]; c++; }
  f.press = s / c / 3;
  if (f.press > 0.66) f.steal += dt; else f.steal = Math.max(0, f.steal - dt * 2);
  if (f.steal >= G0DF.stealEvery) {
    f.steal = 0; f.steals++;
    const run = st.run;
    if (f.steals <= 2 && run.credits > 0) {
      const cr = Math.min(run.credits, 15); run.credits -= cr;
      f.nodes.push(Object.assign(g0dfNode(f, 'cr', '[$]'), { amount: cr }));
      g0dfMsg(`> the M0LD took ${cr}cr. it's in there somewhere.`, C.money); Sound.trash();
    } else {
      f.nodes.push(Object.assign(g0dfNode(f, 'int', '[#]'), { amount: 1 }));
      g0dfHurt(p, 1, 'the M0LD took 1 INT. it wants more.', 'steal');
    }
  }
  // G0D talks
  if (now > f.nextLine && !f.hands) {
    f.nextLine = now + 9000 + Math.random() * 6000;
    g0dSay(g0dfVoice('g0d', p));
  }
  // b0y: the eye node (or the open eye)
  const eyeN = f.nodes.find(n => n.kind === 'eye' && !n.gone && !g0dfShows(f, n));   // one still buried (round 24: the second, once the eye is open)
  const spot = n => ({ x: n.x + 4, y: n.y - 1 });   // the node's top right, never on its letters (round 7)
  const stopN = f.hands && !f.hands.burning ? f.nodes.find(n => n.kind === 'eye' && !n.gone && n.seen && g0dfShows(f, n)) : null;   // the charge: an eye node out (tap it: the counter)
  const eyeAt = f.eye && now - f.eye.at < 2600 ? { x: f.eye.x, y: Math.max(1, f.eye.y - 3) } : null;   // the eye just opened
  g0dfBoyTick1(p, now, dt, { right: eyeN ? spot(eyeN) : null, others: f.nodes.filter(n => n.kind === 'corp').map(spot), stop: stopN ? spot(stopN) : null, eye: eyeAt,
    done: !eyeN || !!(f.eye && f.eye.bonus) || !!f.opening, hush: !!f.hands,
    warn: f.press > 0.45 ? g0dfWorstSpill(f) : null });   // uncovered (or the eye is open): nothing left to show
}
// Keep things apart: a pushed off b's spot if they're closer than w across / h down (cells), a little each frame.
function g0dfPush(a, bx, by, w, h, dt, f) {
  const dx = a.x - bx, dy = a.y - by;
  if (Math.abs(dx) >= w || Math.abs(dy) >= h) return;
  const sx = dx === 0 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(dx), sy = dy === 0 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(dy);
  const x0 = a.x, y0 = a.y, alongX = (w - Math.abs(dx)) / w < (h - Math.abs(dy)) / h;   // the shorter way out
  if (alongX) a.x += sx * Math.min(w - Math.abs(dx), 14 * dt); else a.y += sy * Math.min(h - Math.abs(dy), 6 * dt);
  a.x = clamp(a.x, 2, f.W - 5); a.y = clamp(a.y, 2, f.H - 2);
  // against a wall that way (the user: nodes overlapping in the fight): out the other way instead
  if (a.x === x0 && a.y === y0) {
    if (alongX) { a.y = clamp(a.y + (a.y <= 2 ? 1 : a.y >= f.H - 2 ? -1 : sy) * 6 * dt, 2, f.H - 2); }
    else { a.x = clamp(a.x + (a.x <= 2 ? 1 : a.x >= f.W - 5 ? -1 : sx) * 14 * dt, 2, f.W - 5); }
  }
}
function g0dfSpread(list, f, w, h, dt) {
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i], b = list[j]; g0dfPush(a, b.x, b.y, w, h, dt, f); g0dfPush(b, a.x, a.y, w, h, dt, f); }
  // still on top of each other (drawn on the same row, labels touching): a row apart now, not a little each frame
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j];
    if (Math.round(a.y) !== Math.round(b.y) || Math.abs(a.x - b.x) >= 5) continue;
    const m = a.pin > performance.now() ? b : a, d = m.y <= 2 ? 1 : m.y >= f.H - 2 ? -1 : (m === a ? a.y - b.y : b.y - a.y) >= 0 ? 1 : -1;
    m.y = clamp(Math.round(m.y) + d, 2, f.H - 2);
  }
}
// A free spot for an eye: away from every node (and the other eyes), else the best try.
function g0dfFreeSpot(f, others, w = 9, h = 3) {
  let best = null, bestD = -1;
  for (let k = 0; k < 40; k++) {
    const x = 6 + Math.random() * (f.W - 13), y = 3 + Math.random() * (f.H - 6);
    const d = Math.min(99, ...f.nodes.map(n => Math.max(Math.abs(n.x + 1 - x) / w, Math.abs(n.y - y) / h)), ...others.map(o => Math.max(Math.abs(o.x - x) / w, Math.abs(o.y - y) / h)));
    if (d >= 1) return { x, y };
    if (d > bestD) { bestD = d; best = { x, y }; }
  }
  return best;
}
// The eye node breaking apart: its pieces fly, a crack, a blue flash. It's gone until G0D's eye shuts again.
function g0dfBurst(n, now) {
  n.gone = true;
  Sound.shatter(); shake(5, 0.25); flash(G0DF_BLUE, 0.15, 0.3);
  if (reduced()) return;
  const cx = pxX(n.x + 1.5), cy = pxY(BOARD_Y + n.y), cells = [];
  for (const [k, ch] of [...'(o)'].entries()) cells.push({ ch, x: pxX(n.x + k + 0.5), y: cy, col: G0DF_BLUE });
  for (let k = 0; k < 14; k++) cells.push({ ch: pickR(['.', '*', 'o', '-', '\'', '`'], Math.random), x: cx + rand(-1.5, 1.5) * L.cw, y: cy + rand(-0.4, 0.4) * L.chh, col: pickR([G0DF_BLUE, C.bright], Math.random) });
  explode(cells, cx, cy, { power: 1.1, grav: 0.9, life: [0.4, 0.9] });
}
// THE SPILL (round 12): the mold off the board. f.sp holds thickness for every screen row; the board's rows stay in f.m.
// Up: through the terminal band and the rule into the header (thinner the higher, except over INT / CR, where it
// reaches for you); down: over the tray (it covers things and gets in the way of your gear). A tap on it smashes it.
const G0DF_BAR_ROW = BOARD_Y - 3;   // G0D's bar: the row over the terminal band (round 14)
const G0DF_HEAD_LOW = G0DF_BAR_ROW - 1;   // the header's lowest row (the rule)
// (round 14: never on the bar's row or the terminal band; the header grows straight off the board's top edge, behind them)
const g0dfSpillRows = () => { const out = []; for (let y = 2; y <= G0DF_HEAD_LOW; y++) out.push(y); out.push(BOARD_Y - 1); for (let y = BOARD_Y + L.gh; y <= BOARD_Y + L.gh + 4; y++) out.push(y); return out; };   // (round 17: + the line under the terminal)
const g0dfReadout = (x, y) => y >= 2 && y <= 3 && x >= L.wc - 10;   // INT and CR
function g0dfSpillCap(x, y) {
  if (y <= G0DF_HEAD_LOW && x >= L.wc - 12) return 4.2;   // it reaches for INT / CR
  const patch = 0.25 + 1.0 * g0dfNoise3(x * 0.22, y * 0.6, 3.3);   // it spills in fingers, not a sheet
  if (y === BOARD_Y - 1) return patch * 2.6;   // the line under the terminal
  if (y < BOARD_Y) return patch * [0, 1.6, 1.1, 0.8][Math.min(3, G0DF_HEAD_LOW - y + 1)];
  return patch * [0, 2.6, 2.2, 1.8, 1.4, 1.0][Math.min(5, y - (BOARD_Y + L.gh) + 1)];
}
// thickness at a screen cell, on the board or off it
function g0dfAt(f, x, y) {
  if (x < 0 || x >= f.W) return 0;
  if (y >= BOARD_Y && y < BOARD_Y + f.H) return f.m[(y - BOARD_Y) * f.W + x];
  return f.sp ? (f.sp[y * f.W + x] || 0) : 0;
}
function g0dfSpillTick(f, dt) {
  const W = f.W, rows = g0dfSpillRows();
  f.sp = f.sp || new Float32Array(W * (L.hc + 2));
  const now = performance.now();
  if (now < (f.spillAt || 0)) return;   // a step every 100ms, like the board's creep (round 13: it ran every frame, ~15x too fast)
  f.spillAt = now + 100;
  for (let k = 0; k < 40; k++) {
    const y = rows[Math.floor(Math.random() * rows.length)], x = Math.floor(Math.random() * W), i = y * W + x;
    const below = y === G0DF_HEAD_LOW ? g0dfAt(f, x, BOARD_Y) : g0dfAt(f, x, y + 1);   // the header's lowest row: fed from behind the terminal
    const nb = Math.max(g0dfAt(f, x, y - 1), below, g0dfAt(f, x - 1, y), g0dfAt(f, x + 1, y));
    const cap = g0dfSpillCap(x, y);
    if (nb > 1.0 && f.sp[i] < cap) f.sp[i] = Math.min(cap, f.sp[i] + G0DF.creep * 0.5 * (y < BOARD_Y && x >= L.wc - 12 ? 1.6 : 1));
  }
}
// smash it: around (x, y), a screen cell. Returns true if there was mold there.
function g0dfSpillSmash(p, x, y) {
  const f = p.fight;
  if (!f.sp) return false;
  let hit = 0; const bits = [];
  for (let yy = y - 2; yy <= y + 2; yy++) for (let xx = x - 4; xx <= x + 4; xx++) {
    if (yy >= BOARD_Y && yy < BOARD_Y + f.H) continue;
    const i = yy * f.W + xx; if (xx < 0 || xx >= f.W || yy < 0 || !(f.sp[i] >= 0.6)) continue;
    const d = Math.hypot((xx - x) / 2.2, yy - y); if (d > 2) continue;
    hit++; const was = f.sp[i]; f.sp[i] = d < 1 ? 0 : Math.max(0, was - 3 * (1 - d / 2.4));   // the middle clears outright (round 13)
    if (Math.random() < 0.7) bits.push({ ch: g0dfMoldGlyph(was, xx, yy, performance.now()), x: pxX(xx), y: pxY(yy), col: moldCol(was, f.stage) });
  }
  if (!hit) return false;
  if (y === G0DF_HEAD_LOW || y === G0DF_HEAD_LOW - 1 || y === BOARD_Y - 1) g0dfMold(f, x, 0, 1.6, -1.6, false);   // the header's low rows: the board's top edge that feeds them too
  f.steal = Math.max(0, (f.steal || 0) - 0.6);
  Sound.moldBreak(2);
  if (bits.length && !reduced()) explode(bits, pxX(x), pxY(y) - L.chh * 0.5, { power: 0.45, grav: 1.4, life: [0.3, 0.7] });
  return true;
}
// Where the spill is thickest on INT / CR (board cells: a negative y is up in the header)
function g0dfWorstSpill(f) {
  let best = null, bv = 0;
  for (let y = 2; y <= 3; y++) for (let x = f.W - 10; x < f.W; x++) { const v = f.sp[y * f.W + x]; if (v > bv) { bv = v; best = { x: x - 1, y: y - 1 - BOARD_Y }; } }
  return best || { x: f.W - 6, y: 1 - BOARD_Y };
}
function g0dfEyeOpen(p, x, y, now) {
  const f = p.fight;
  f.eye = { x: clamp(x, 8, f.W - 9), y: clamp(y, 4, f.H - 4), until: now + G0DF.eyeOpen * 1000, hits: 0, at: now, cap: G0DF.hitsPerEye, bonus: false, seed: Math.random() * 100 };
  g0dfMold(f, f.eye.x, f.eye.y, 4, -10, false);
  Sound.bossBuild(); flash(G0DF_BLUE, 0.2, 0.4);
  g0dfMsg('> the eye is open. hit it!', G0DF_BLUE);
}
// The mold grows back (round 18): a wave out from (cx, cy) in 3 quick rings. The holes fill the most, thick mold barely
// moves, nothing past 3 (mid thick). New growth shows bright (fresh) so you see it come back.
function g0dfRegrow(p, cx, cy, amt, inward = false, delay = 0) {
  const f = p.fight, far = Math.hypot(f.W / 2.2, f.H);
  [0, 1, 2].forEach(k => setTimeout(() => {
    if (st.g0df !== p || p.fight !== f) return;
    for (let y = 0; y < f.H; y++) for (let x = 0; x < f.W; x++) {
      const d0 = Math.hypot((x - cx) / 2.2, y - cy) / far, d = inward ? Math.max(0, 0.75 - d0) : d0;   // 0 (here) to ~1 (far side); inward: the edges first
      if (d < k / 3 || d >= (k + 1) / 3 + (k === 2 ? 1 : 0)) continue;
      if (f.eye && Math.abs(x - f.eye.x) <= 7 && Math.abs(y - f.eye.y) <= 3) continue;   // (the open eye keeps itself clear)
      const i = y * f.W + x, m = f.m[i], add = amt * (m < 0.6 ? 1 : m < 1.6 ? 0.75 : m < 2.5 ? 0.35 : 0) * (0.7 + 0.6 * Math.random());
      if (add <= 0) continue;
      f.m[i] = Math.min(3, m + add);
      if (m < 1.6) f.fresh[i] = Math.max(f.fresh[i], 0.75);
    }
    if (k === 0) Sound.whoosh();
  }, delay + k * 140));
}
function g0dfEyeClose(p, now, why, quiet = false) {
  const f = p.fight, ex = f.eye ? f.eye.x : f.W / 2, ey = f.eye ? f.eye.y : f.H / 2;
  if ((f.pendStage || 0) > (f.stage || 0)) { const s2 = f.pendStage; f.pendStage = 0; return g0dfStageUp(p, s2, now); }   // (it screams shut there)   // a break held back by a combo
  if (!quiet && f.eye) f.shut = { x: f.eye.x, y: f.eye.y, at: now, scream: false };   // it shuts (drawn a moment: round 26)
  f.eye = null;
  if (!quiet) g0dfRegrow(p, ex, ey, 1.8);   // the mold grows back in (round 18: a wave)
  for (const eyeN of f.nodes.filter(n => n.kind === 'eye')) { eyeN.x = 3 + Math.random() * (f.W - 9); eyeN.y = 3 + Math.random() * (f.H - 6); eyeN.gone = false; }   // the eye nodes come back, somewhere else
  if (why) g0dfMsg('> ' + why + ' the M0LD grows back.', C.mid);
}
function g0dfFightTap(p, x, y, now) {
  const f = p.fight, run = st.run;
  // the open eye
  if (f.eye && Math.abs(x - f.eye.x) <= 6 && Math.abs(y - f.eye.y) <= 2) {
    const blueWas = g0dfEyeBlue(f.eye);
    f.hp--; f.eye.hits++; f.hitAt = now;
    g0dfEyeChip(f.eye, blueWas);   // its blue blasts off (round 27)
    // round 26: the mold right round the eye recoils (a ring blown out), then the regrow rushes back in
    { const ring = g0dfChunks(f, f.eye.x, f.eye.y, 6).filter(([cx, cy]) => Math.hypot((cx - f.eye.x) / 2.2, cy - f.eye.y) > 3.2);
      g0dfMold(f, f.eye.x, f.eye.y, 6, -1.6, false); g0dfCrumble(f, ring, f.eye.x, f.eye.y, 1.1); }
    g0dfRegrow(p, f.eye.x, f.eye.y, 1.2, false, 260);   // every hit: the mold surges back in (round 18)
    g0dfBarBreak(f.hp + 1, f.hp);
    Sound.hkBoom(); shake(10, 0.45); flash(G0DF_BLUE, 0.3, 0.5);
    g0dSay(g0dfVoice('hit', p));
    if (f.hp <= 0) {
      return heavenDie(p);   // G0D dies (engine/heaven.js), the fake win, then the final stand
    }
    const st2 = f.hp <= G0DF.hp / 3 ? 2 : f.hp <= G0DF.hp * 2 / 3 ? 1 : 0;   // a stage break (round 24)
    if (st2 > (f.stage || 0)) {
      if (!f.eye.bonus) return g0dfStageUp(p, st2, now);   // one eye: the break slams it shut
      f.pendStage = Math.max(f.pendStage || 0, st2);   // a combo (both eyes): it plays out, the break waits for the eye to shut (round 25)
    }
    if (f.eye.hits >= f.eye.cap) g0dfEyeClose(p, now, 'it shuts.');
    return;
  }
  // the burn: hands off
  if (f.hands && f.hands.burning) return g0dfHurt(p, 1, 'HANDS OFF. -1 INT.', 'burn');
  // a node that shows
  const n = f.nodes.find(o => !o.gone && g0dfShows(f, o) && o.seen && now - (o.seenAt || 0) > G0DF_SEEN_MS && x >= Math.round(o.x) - 1 && x <= Math.round(o.x) + 3 && y === Math.round(o.y));
  if (n) {
    if (n.kind === 'eye' && (f.eye || f.opening)) {   // the second eye node, while it's open: more time, more hits (round 24)
      g0dfBurst(n, now);
      const give = () => { if (!f.eye) return; f.eye.until += G0DF.eyeBonusTime * 1000; f.eye.cap += G0DF.eyeBonusHits; f.eye.bonus = true; f.eye.bonusAt = performance.now(); };
      if (f.eye) give(); else setTimeout(give, 360);
      Sound.bossBuild(); flash(G0DF_BLUE, 0.3, 0.5); shake(6, 0.3);
      g0dfMsg(`> the second eye! +${G0DF.eyeBonusTime}s, +${G0DF.eyeBonusHits} hits. he's wide open.`, G0DF_BLUE);
      return;
    }
    if (n.kind === 'eye') {   // it bursts (round 5), then G0D's eye comes in
      g0dfBurst(n, now);
      let at;
      if (f.hands) {   // the counter: the attack stops, and one of its eyes is the real one
        at = pickR(f.hands.eyes, Math.random) || { x: n.x, y: n.y };
        f.hands = null; f.nextHands = now + g0dfHandsNow(f);
        g0dfMsg('> countered! one of them is real.', G0DF_BLUE);
      } else at = g0dfFreeSpot(f, [], 13, 4);   // somewhere clear of the nodes (round 4)
      f.opening = true;
      setTimeout(() => { if (st.g0df !== p || p.fight !== f) return; f.opening = false; g0dfEyeOpen(p, at.x, at.y, performance.now()); }, 320);
      return;
    }
    if (n.kind === 'corp') { n.pin = now + 1200; f.hp = Math.min(G0DF.hp, f.hp + G0DF.corpHeal); f.healAt = now; return g0dfHurt(p, 1, `wrong node: ${n.label}. G0D feeds. -1 INT.`, 'corp'); }   // (round 24: it heals him)
    if (n.kind === 'int') { g0dfHeal(n.amount); Sound.buy(); g0dfMsg(`> got it back: +${n.amount} INT.`, C.accent); }
    if (n.kind === 'cr') { run.credits += n.amount; Sound.buy(); g0dfMsg(`> got it back: +${n.amount}cr.`, C.money); }
    f.nodes.splice(f.nodes.indexOf(n), 1);
    return;
  }
  // the mold (round 1: a bigger scrape; the charge doesn't lock it, only the burn hurts)
  // it ripples (round 5): a tight break where you tap, then a wider, lighter ring a beat later
  const bl = has('bleach') ? 1.4 : 1;   // BLEACH (CERBERUS's mod): bigger scrapes
  const before = g0dfChunks(f, x, y, 1.3 * bl);
  g0dfMold(f, x, y, 1.3 * bl, -2.4 * bl, false);
  for (const o of f.nodes) if (Math.abs(o.x + 1 - x) < 4 && Math.abs(o.y - y) < 2) o.pin = now + 1200;   // scraped over a node: it holds still a moment
  { const th = before.reduce((a, c) => Math.max(a, c[2]), 0); if (th >= 0.6) Sound.moldBreak(th); else Sound.tick(); }   // (round 5: you hear it break)
  g0dfCrumble(f, before, x, y, 0.35);
  setTimeout(() => {
    if (st.g0df !== p || p.fight !== f) return;
    const ring = g0dfChunks(f, x, y, 2.7 * bl).filter(([cx, cy]) => Math.hypot((cx - x) / 2.2, cy - y) >= 1);
    g0dfMold(f, x, y, 2.7 * bl, -1.3 * bl, false);
    g0dfCrumble(f, ring, x, y, 0.5);
  }, 90);
}
// A tap on the mold over INT / CR: it scrapes the board's top right corner (where it climbs from), a wide swipe.
function g0dfScrapeHud(p, x, now) {
  const f = p.fight;
  if (f.hands && f.hands.burning) return g0dfHurt(p, 1, 'HANDS OFF. -1 INT.', 'burn');
  const showing = f.press > 0.4, reach = Math.min(1, Math.max(0, (f.press - 0.4) / 0.3));   // is there mold on the readouts (g0dfOverlay draws it past 0.4)
  g0dfMold(f, x, 0, 1.8, -2.4, false); g0dfMold(f, x, 2, 1.4, -1.6, false);
  f.steal = Math.max(0, f.steal - 0.6);
  if (!showing) return;   // nothing up there: no bits, no sound (round 12)
  Sound.tick();
  if (!reduced()) { const cells = []; for (let k = 0; k < 2 + Math.round(5 * reach); k++) cells.push({ ch: pickR(['%', ';', '&', ':'], Math.random), x: pxX(x + rand(-2, 2)), y: pxY(2 + Math.floor(Math.random() * 2)), col: pickR([moldCol(2.6, f.stage), moldCol(1, f.stage)], Math.random) }); explode(cells, pxX(x), pxY(2), { power: 0.4, grav: 1.3, life: [0.3, 0.6] }); }
}
const G0DF_MOLD_CH = ' .:;%&#';
const G0DF_CORP_RED = [G0DF_RED, '#e02c2c', '#c21f26', '#ff5a4a', '#9e1a22'];   // a corp node's red shades (round 23)
// The flowing mold (round 10, the user): each thickness has its own ramp of characters, and a slow 3D noise (x, y, and
// time as z) picks one per cell. It only changes the look: how thick the mold is (how many taps) never moves.
const G0DF_RAMP = [null,
  ['.', ',', '.', '`', "'", ',', '.', '.'],
  [':', ',', ';', '.', ':', "'", ':', ';'],
  [';', ':', 'i', ';', '!', ':', 'j', ';'],
  ['%', 'x', '%', '*', '&', '%', '?', 'x'],
  ['&', '%', '8', '&', 'B', '%', '&', '@'],
  ['#', '@', '#', '8', 'M', '#', 'W', '@']];
const G0DF_FLOW = { sx: 0.32, sy: 0.6, speed: 0.0011 };   // the noise: its scale across / down, and how fast z moves (per ms)
function g0dfNoise3(x, y, z) {   // value noise, smooth, 0-1
  const h = (a, b, c) => FX.hs(a * 127.1 + b * 311.7 + c * 74.7);
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf), L2 = (a, b, k) => a + (b - a) * k;
  const c = (dz) => L2(L2(h(xi, yi, zi + dz), h(xi + 1, yi, zi + dz), u), L2(h(xi, yi + 1, zi + dz), h(xi + 1, yi + 1, zi + dz), u), v);
  return L2(c(0), c(1), w);
}
// Its colors (round 5, the user: more steps; it shifts through the fight; cyan over a buried eye node, a clue): MOLD and
// moldCol in engine/g0d.js, the one place for every mold's colors.
const g0dfMoldCol = moldCol;
const g0dfMoldGlyph = (th, x, y, now) => { const ramp = G0DF_RAMP[Math.min(6, Math.floor(th) + 1)] || G0DF_RAMP[6]; return ramp[Math.min(ramp.length - 1, Math.floor(g0dfNoise3(x * G0DF_FLOW.sx, y * G0DF_FLOW.sy, now * G0DF_FLOW.speed) * ramp.length))]; };

// The red traces (round 10, the user: like the title's circuit lights): they grow out of the network, run in straight
// lines and turn at random, more and faster as the charge builds; at the top the burn hits. When it's over no new ones
// start and the ones on screen eat themselves away from the tail. The final stand uses them as the clock runs down.
// A trace: { pts: [[x, y, ch]], x, y, dx, dy, acc, len, done }
const G0DF_TRACE = { max: 70, steps: [10, 34], life: [10, 34] };   // most at once; cells a second (slow -> fast); length
const G0DF_CORNER = { '1,0>0,1': '╮', '1,0>0,-1': '╯', '-1,0>0,1': '╭', '-1,0>0,-1': '╰', '0,1>1,0': '╰', '0,1>-1,0': '╯', '0,-1>1,0': '╭', '0,-1>-1,0': '╮' };
function g0dfTraceSpawn(list, x, y, heat, kind = 'box') {
  if (list.length >= G0DF_TRACE.max) return;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], [dx, dy] = dirs[Math.floor(Math.random() * 4)];
  const len = Math.round(G0DF_TRACE.life[0] + (G0DF_TRACE.life[1] - G0DF_TRACE.life[0]) * (0.4 * Math.random() + 0.6 * heat));
  const t = { pts: [[Math.round(x), Math.round(y), dx ? '─' : '│']], x: Math.round(x), y: Math.round(y), dx, dy, acc: 0, len, done: false, heat, kind };
  list.push(t); return t;
}
// rate: new traces a second (0: none, the cool down); W, H: the board
function g0dfTraceTick(list, dt, heat, W, H) {
  const speed = G0DF_TRACE.steps[0] + (G0DF_TRACE.steps[1] - G0DF_TRACE.steps[0]) * heat;
  for (let i = list.length - 1; i >= 0; i--) {
    const t = list[i];
    t.acc += dt * speed * (t.dy ? 0.55 : 1);   // (cells are tall: down is slower)
    while (t.acc >= 1) {
      t.acc -= 1;
      if (t.done || t.pts.length >= t.len) { t.done = true; t.pts.shift(); continue; }   // spent: it eats itself from the tail
      let { dx, dy } = t;
      if (Math.random() < (t.out ? 0.2 : 0.16)) {   // a turn (an outward trace, t.out: mostly away from where it came out)
        const away = t.out && Math.random() < 0.8, coin = Math.random() < 0.5 ? 1 : -1;
        const nd = dx ? [0, away ? Math.sign(t.y - t.out[1]) || coin : coin] : [away ? Math.sign(t.x - t.out[0]) || coin : coin, 0];
        const last = t.pts[t.pts.length - 1];
        last[2] = G0DF_CORNER[dx + ',' + dy + '>' + nd[0] + ',' + nd[1]] || '+';
        [dx, dy] = nd; t.dx = dx; t.dy = dy;
      }
      t.x += dx; t.y += dy;
      if (t.x < 0 || t.y < 1 || t.x >= W || t.y >= H) { t.done = true; continue; }
      t.pts.push([t.x, t.y, dx ? '─' : '│']);
    }
    if (t.done && !t.pts.length) list.splice(i, 1);
  }
}
// cells: Map 'x,y' -> [ch, col, head, tint] (the head is a white dot, the line red, the tail end dim). A tint trace's
// cells have no character of their own (ch null): what's under them takes its red.
const G0DF_TINTS = ['#ff6a6a', '#e83030', '#b81f2a', '#7a1620'];   // a tint trace, head to tail
function g0dfTraceCells(list, now) {
  const out = new Map();
  for (const t of list) t.pts.forEach(([x, y, ch], k) => {
    const head = !t.done && k === t.pts.length - 1, fromTail = k / Math.max(1, t.pts.length - 1), tint = t.kind === 'tint';
    const key = x + ',' + y, had = out.get(key);
    if (had && !had[3] && tint) return;   // a box line wins a cell over a tint
    if (head) return out.set(key, ['•', C.bright, true, tint]);
    if (t.kind === 'white') return out.set(key, [ch, fromTail < 0.3 ? C.dim : fromTail < 0.7 ? C.mid : C.text, false, false]);   // white / grey (the final stand's opening)
    out.set(key, tint ? [null, G0DF_TINTS[Math.min(3, Math.floor((1 - fromTail) * 4))], false, true] : [ch, fromTail < 0.25 ? C.dangerDim : G0DF_RED, false, false]);
  });
  return out;
}
// ONION's circuit ring (engine/g0d.js THE ONION), all over the board: the network the mold sits on. Rings around the
// middle, turning slowly; what you see where you've dug through.
function g0dfCircuitCh(x, y, now, W, H) {
  const X = (x - W / 2) / 2.1, Y2 = y - H / 2, d = Math.hypot(X, Y2), a2 = Math.atan2(Y2, X) - now / 110 * 0.012;
  return '─│┼┐└┘┌·'[Math.floor((a2 + 10) * 5 + d * 1.5) & 7];
}
// A scrape's falling bits (round 4: "the rest of the board could use some more"): the cells it thinned, before, as
// [x, y, thickness]; then each one that lost mold drops its own character, more for thicker mold.
function g0dfChunks(f, cx, cy, r) {
  const out = [];
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r * 2.2); x <= Math.ceil(cx + r * 2.2); x++) {
    const i = g0dfIdx(f, x, y); if (i < 0 || f.m[i] < 0.6 || Math.hypot((x - cx) / 2.2, y - cy) >= r) continue;
    out.push([x, y, f.m[i], f.fresh[i]]);
  }
  return out;
}
function g0dfCrumble(f, before, cx, cy, power = 0.45) {
  if (reduced()) return;
  const cells = [];
  for (const [x, y, th, fr] of before) {
    const now2 = f.m[g0dfIdx(f, x, y)], lost = th - now2;
    if (lost <= 0.2 || Math.random() > 0.35 + lost * 0.25) continue;
    const ch = G0DF_MOLD_CH[Math.min(6, Math.floor(th) + 1)] || '%';
    cells.push({ ch, x: pxX(x), y: pxY(BOARD_Y + y), col: fr > 0.45 ? G0DF_FRESH : g0dfMoldCol(th, f.stage) });
    if (cells.length >= 26) break;
  }
  if (cells.length) explode(cells, pxX(cx), pxY(BOARD_Y + cy) - L.chh * 0.6, { power, grav: 1.4, life: [0.35, 0.8] });
}
const G0DF_SEEN_MS = 450;   // a node just dug out (or just drifted out from under the mold) can't be tapped this long: you see it first
const G0DF_SEE = 1.6;   // mold under this thickness (a . or ,) lets a node's letters show through (the user, round 2)
function g0dfFightDraw(p, put, bg, now) {
  const f = p.fight, Y = BOARD_Y, { hs } = G0D_LOOKS, t = Math.floor(now / 140);
  const red = f.hands ? f.hands.red : 0, clear = (x, y) => { const i = g0dfIdx(f, x, y); return i < 0 || f.m[i] < 0.6; };
  const taken = new Set(), take = (x, y, w) => { for (let k = 0; k < w; k++) taken.add((x + k) + ',' + y); };
  // on top of the mold: HANDS OFF's eyes, the open eye, the status line
  if (f.hands) for (const e of f.hands.eyes) { const x = Math.round(e.x), y = Math.round(e.y); take(x - 1, y, 5); put(x - 1, Y + y, f.hands.burning ? '(@@)' : ' (@) ', G0DF_RED, 'fx', true); }
  if (f.eye) g0dfEyeDraw(p, f, put, bg, take, now, Y);
  else if (f.shut && now - f.shut.at < 450) {   // shutting: a squeeze (a stage break: it screams, red)
    const k = (now - f.shut.at) / 450, x = Math.round(f.shut.x), y = Math.round(f.shut.y), col = f.shut.scream ? (Math.floor(now / 60) % 2 ? G0DF_RED : C.bright) : G0DF_BLUE;
    const art = f.shut.scream ? ['  \\ \\ | / //  ', '  ->>=XXX=<<-  ', '  // / | \\ \\  '] : k < 0.5 ? ['   .-----.   ', '  (---@---)   ', "   '-----'   "] : ['             ', '   --------  ', '             '];
    art.forEach((l, j) => { take(x - 6, y - 1 + j, 13); put(x - 6, Y + y - 1 + j, l, col, 'fx', true); });
  }
  const underThin = new Set();   // node letters under thin mold
  const nodeAt = new Set();
  for (const n of f.nodes) if (!n.gone) for (let k = -1; k < 4; k++) nodeAt.add((Math.round(n.x) + k) + ',' + Math.round(n.y));
  const traces = g0dfTraceCells(f.traces || [], now);
  const tint = new Map();
  for (const [k, [ch, col, head, isTint]] of traces) {
    if (taken.has(k) || nodeAt.has(k)) continue;
    if (isTint && !head) { tint.set(k, col); continue; }   // it colors what's there (below)
    const [x, y] = k.split(',').map(Number); put(x, Y + y, ch, col, 'fx', head); taken.add(k);
  }
  // the network under it, where the mold is thin: faint dots, then the nodes (a letter at a time as you dig)
  for (let y = 1; y < f.H; y++) for (let x = 0; x < f.W; x++) {   // the circuit, where the mold is gone (round 11: ONION's network)
    const k = x + ',' + y;
    if (!clear(x, y) || taken.has(k) || nodeAt.has(k)) continue;
    const tc = tint.get(k);
    put(x, Y + y, g0dfCircuitCh(x, y, now, f.W, f.H), tc || (FX.hs(x * 1.3 + y * 7.9) < 0.25 ? C.mid : C.dim));
  }
  for (const n of f.nodes) {
    const x = Math.round(n.x), y = Math.round(n.y);
    if (n.gone) continue;
    const corp = n.kind === 'corp', hs = FX.hs;
    // a corp node glitches (round 23): now and then the whole label flips to G0D for a moment, and letters swap out
    const flip = corp && hs(n.gid + Math.floor(now / 650) * 3.1) > 0.86;
    let lab = n.kind === 'eye' ? (f.hands ? '(@)' : Math.floor(now / 700) % 3 === 2 ? '(.)' : '(o)') : flip ? 'G0D' : n.label;
    if (corp && !flip) lab = [...lab].map((ch, k) => hs(n.gid * 1.7 + k * 13 + Math.floor(now / 90)) > 0.93 ? noiseCh() : ch).join('');
    const col = n.kind === 'eye' ? (f.hands ? G0DF_RED : G0DF_BLUE) : n.kind === 'int' ? C.accent : n.kind === 'cr' ? C.money : C.text;   // the eye node: blue (round 1)
    if (g0dfShows(f, n)) { const fc = corp ? G0DF_RED : col === C.text ? C.mid : col; if (!taken.has((x - 1) + ',' + y)) { put(x - 1, Y + y, '[', fc, 'fx'); take(x - 1, y, 1); } if (!taken.has((x + 3) + ',' + y)) { put(x + 3, Y + y, ']', fc, 'fx'); take(x + 3, y, 1); } }   // dug out: framed, now it counts
    for (let k = 0; k < lab.length; k++) {   // under thin mold (a . or ,) the letter shows through, dimmed; thick mold hides it
      const i = g0dfIdx(f, x + k, y), th = i < 0 ? 0 : f.m[i];
      if (th >= G0DF_SEE || taken.has((x + k) + ',' + y)) continue;
      const thin = th >= 0.6;
      if (thin) underThin.add((x + k) + ',' + y);
      if (corp) {   // shades of red behind dark letters, flickering a cell at a time (thin mold over it: dimmer)
        const sh = G0DF_CORP_RED[Math.floor(hs(n.gid + k * 5.3 + Math.floor(now / 140)) * G0DF_CORP_RED.length)];
        bg(x + k, Y + y, 1, flip ? C.bright : sh, thin ? 0.45 : 1);
        put(x + k, Y + y, lab[k], thin ? C.danger : C.bg, 'fx', !thin);
        continue;
      }
      put(x + k, Y + y, lab[k], thin ? col : col, 'fx', !thin);
    }
  }
  if (G0DF.boy && p.boy) for (const k of g0dfBoyCells(p, now)) { const [x, y] = k.split(',').map(Number); take(x, y - BOARD_Y, 1); }   // b0y stays on top (round 14): his cursor, tag and v
  // the M0LD (round 5: its colors: g0dfMoldCol; a little cyan over a buried eye node)
  const cyan = new Map();
  for (const n of f.nodes) {
    if (n.kind !== 'eye' || n.gone || g0dfShows(f, n)) continue;
    const nx = n.x + 1, ny = n.y;
    for (let y = Math.floor(ny - 3); y <= Math.ceil(ny + 3); y++) for (let x = Math.floor(nx - 7); x <= Math.ceil(nx + 7); x++) {
      const d = Math.hypot((x - nx) / 2.2, y - ny) / 3.2; if (d >= 1) continue;
      const k = x + ',' + y; cyan.set(k, Math.max(cyan.get(k) || 0, 0.42 * (1 - d)));
    }
  }
  for (let y = 0; y < f.H; y++) for (let x = 0; x < f.W; x++) {
    const i = y * f.W + x, th = f.m[i];
    if (th < 0.6 || taken.has(x + ',' + y)) continue;
    if (underThin.has(x + ',' + y)) { put(x, Y + y, th < 1.1 ? '.' : ',', moldCol(2.6, f.stage), 'fx', true); continue; }   // thin mold over a node: a speck over its letter
    const ch = g0dfMoldGlyph(th, x, y, now);   // the flow (round 10)
    let col = g0dfMoldCol(th, f.stage, cyan.get(x + ',' + y) || 0);
    if (f.fresh[i] * (f.freshFrom ? clamp((now - f.freshFrom) / 2500, 0, 1) : 1) > 0.45) col = G0DF_FRESH;   // (after the wake-up the glow fades up: no cut)
    if (f.hands && f.hands.burning) col = th > 2.5 ? G0DF_RED : C.dangerDim;   // the burn: all of it red (the charge is the traces now)
    else if (tint.has(x + ',' + y)) col = tint.get(x + ',' + y);   // a tint trace running through the mold
    put(x, Y + y, ch, col);
  }
}
