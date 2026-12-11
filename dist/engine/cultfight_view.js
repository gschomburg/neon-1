// NeoN+1 engine/cultfight_view.js: the cult fight's screen (HELLO WORLD batches 7a and 7b): ASHLAR's node opens it
// (engine/wall.js openAshlar), the dev menu too. Stage 0, THE PASSWORD, hands over to stage 1, THE REAPING, then to
// stage 2, HIRAM; losing stage 1 or 2 is CONNECTION TERMINATED (the G0D fight's, engine/g0dfight.js g0dfFlatline) with
// b0y's tip, and the stage starts over (G0D.exe forgets what it learned in it); beating HIRAM shows what you did and
// JACK OUT. The story beats (b0y's cards, HIRAM's lines) are the game's callouts (engine/callouts.js).
// Like SNEAKERNET it paints its own screen in the game's frame (engine/render.js cfPaint, where a screen draws), so the
// game's menu and overlays land on top. It paints in its own palette (CULT.pal), not the player's. Its keys and taps
// are a layer in the game's input router ('cultfight'). Its rules: engine/cultfight.js; numbers and words:
// data/cultfight.js. Drawing ported from the lab page (retired; git history has it).
// Loads after engine/cultfight.js, engine/keyboard.js and engine/g0dfight.js.
'use strict';
NEON_FILES.push(['engine/cultfight_view.js', 'v16.97']);

// ---------- the fight's palette (Greg, 2026-12-09: fixed, its own: ASHLAR, data/palettes.js) ----------
let CF_PALC = null;
function cfPal() {
  if (CF_PALC) return CF_PALC;
  const p = PALETTES[CULT.pal] || PALETTES[DEFAULT_PALETTE];
  CF_PALC = Object.assign({}, p, { boy: CULT.boy });
  if (!p.rep) CF_PALC.rep = p.accent;   // (a palette from before rep: engine/core.js applyPalette)
  return CF_PALC;
}

// ---------- open, a stage, close ----------
// st.cf: { S (the stage's sim), node (ASHLAR's, in a run), dev, seed, tries, known1 / known2 (what G0D.exe knew going
// into stage 1 / 2: a loss puts it back), box (the done box between stages), the story: beats (cards and flashes
// waiting, the first one up), told (the beats told this fight), co / aside (their callouts: engine/callouts.js) }
function cfOpen(stage = 0, opts = {}) {
  const run = st.run;
  st.cf = { node: opts.node || null, dev: !!opts.dev, seed: run ? hashStr(run.seed + ':ashlar') : (Math.random() * 4294967296) >>> 0, tries: 0, known1: null, known2: null, S: null, box: null,
    beats: [], told: new Set(), co: { pop: null, leaving: null, nudge: 0 }, aside: { pop: null, leaving: null } };
  if (stage === 0) cfTell('s0_call');
  cfStage(stage);
  showBoard('cultf');
  st.wipe = null;   // (each stage's intro brings it on)
  Sound.bossDrop();
}
// (moved from engine/cultfight.js, which keeps no game state; the tags themselves, cfTags / cfTagMap, stay there)
// What G0D.exe knows going in: the tags of the corps you've beaten (engine/g0dexe.js g0dxKnows).
const cfKnownTags = () => cfTags().filter(t => g0dxKnows(cfTagMap()[t]));
function cfStage(ix, known = null) {
  const c = st.cf;
  c.tries++; c.box = null; c.fx = [];
  const seed = (c.seed + c.tries * 0x9e3779b9) >>> 0;
  if (ix === 1 && !c.known1) c.known1 = [...new Set([...cfKnownTags(), ...(known || [])])];   // (G0D.exe knows the corps you've beaten, and what it learned in stage 0)
  if (ix === 2 && !c.known2) {   // (stage 2's words are its own: it knows a few going in, CULT.s2Knows %)
    const R = mulberry32(c.seed ^ 0x85ebca6b);
    c.known2 = [...CULT_S2_ATK, ...CULT_S2_DEF].filter(() => R() * 100 < CULT.s2Knows);
  }
  c.S = ix === 2 ? cfSim2(seed, c.known2, cfKbCells) : ix === 1 ? cfSim1(seed, c.known1) : cfSim0(seed);
  c.S.on = cfOn;
  cfTell('s' + ix + '_open');
  if (ix === 1) cfTell('s1_hello');
}
// The game keyboard's keys in the fight's cells and rows (stage 2's letters land on them: engine/cultfight.js cfSim2).
const CF_KB = { top: 0, numbers: false, del: true, enter: { label: 'ENTER' } };   // (the keyboard cfPaint draws)
function cfKbCells() {
  const G = kbGeom(false, false);
  const keys = kbKeys(Object.assign({}, CF_KB, { top: G.top })).map(k => ({ label: k.label, x: (k.x - L.ox) / L.cw, y: (k.y - L.oy) / L.chh, w: k.w / L.cw, h: k.h / L.chh }));
  return { keys, top: (G.top - L.oy) / L.chh, bot: (H - L.oy) / L.chh };
}
function cfStop() { st.cf = null; }
// The fight's music (engine/boot.js gameMusicState asks): MUSIC_FOR.cultfight, a staged track. Stage 0 is calm and
// climbs a level a password; stage 1 is section A, rising as the cult fills their G0D; stage 2 is B, then C for
// HIRAM's last third. A story card or the box between stages drops it low. A loss: the G0D fight's flatline.
function cfMusic() {
  const c = st.cf; if (!c || !c.S || st.mode !== 'cultf') return null;
  if (st.flatline) return g0dMusic();
  // (stage 0 has its calm track, MUSIC_FOR.cultcalm; stages 1 and 2 share the staged one)
  const S = c.S, o = x => Object.assign({ song: trackFor(S.stage === 0 ? 'cultcalm' : 'cultfight'), level: 2, urgency: 0, low: false, tempo: 1, pitch: 1, section: 'A' }, x);
  const card = c.beats[0] && c.beats[0].kind === 'card';
  if (c.box || card || S.phase === 'intro') return o({ level: S.stage === 0 ? 0 : 1, section: S.stage === 2 ? 'B' : 'A' });
  if (S.stage === 0) return o({ level: Math.min(3, 1 + (S.pw || 0)) });
  if (S.stage === 1) {
    const full = S.bench ? S.bench.flat().filter(Boolean).length / 27 : 0;   // (27: a full bench, they built G0D: cfSim1)
    return o({ level: S.phase === 'bind' ? 4 : full > 0.5 ? 3 : 2, urgency: full * 0.6, section: S.phase === 'bind' ? 'B' : 'A' });
  }
  const hurt = 1 - S.hp / S.hpMax, last = hurt >= 2 / 3;
  return o({ level: last ? 4 : 3, section: last ? 'C' : 'B', urgency: hurt * 0.5, tempo: 1 + (last ? 0.04 : 0) });
}
// leave without finishing (the dev's: Esc with no run under it)
function cfLeave() { cfStop(); Sound.ui(); if (st.run) toMap(); else showTitle(); }
const cfUp = () => !!(st.cf && st.mode === 'cultf');

// What the sims say happened: sounds and shakes (the game's voices: engine/sound.js), and the ends.
// A sound spec from data/sounds.js (CULT_SOUNDS): names split by spaces, each with an optional number after a colon,
// played together ('lineOk whoosh', 'charge:0.9'). tools/data/sound_file.js parts reads them the same way.
function cfSound(spec) {
  for (const p of String(spec || '').trim().split(/\s+/)) {
    const [k, x] = p.split(':');
    if (k && typeof Sound[k] === 'function') Sound[k](x == null ? undefined : +x);
  }
}
// The fight's events (engine/cultfight.js S.on): each plays its sound from data/sounds.js CULT_SOUNDS (the neon editor's
// SOUND tab swaps them), and some do more here.
function cfOn(kind, a) {
  const S = st.cf && st.cf.S;
  if (kind === 'trap') cfSound(CULT_SOUNDS[a === 'you' ? 'trap' : 'trapG0d']);
  else if (kind !== 'won' || (S && S.stage !== 0)) cfSound(CULT_SOUNDS[kind]);   // (stage 0's win is its story card)
  switch (kind) {
    case 'wrong': shakeNo(); break;
    case 'burst': shake(5, 0.3); break;
    case 'won': if (S && S.stage === 0) cfTell('s0_done', cfDone0); break;
    case 'end': cfTell('s' + S.stage + '_' + a, a === 'lost' ? cfLost : cfWon); break;
    case 'shake': if (!reduced()) shake(a[0] * L.cw * 16 / L.fs, a[1] / 1000); break;   // (cells, ms: as SNEAKERNET's, engine/snk_host.js)
    // stage 2's sparks, puffs and sprayed letters (the library's SPARKS): the screen's own, on its own random, so the
    // fight's seeded random stays the fight's (st.cf.fx, moved in cfTick, drawn in cfDraw2Over)
    case 'sparks': if (st.cf) FX.sparks(st.cf.fx, a.x, a.y, a.col, a.n, a.sp, a.life, S2_A); break;
    case 'puff': if (st.cf) FX.puff(st.cf.fx, a.x, a.y, a.hot ? 'money' : 'mid', a.hot ? 3 : 1); break;
    case 'spray': if (st.cf) for (const l of a) st.cf.fx.push({ x: l.x, y: l.y, vx: Math.cos(l.ang) * (6 + Math.random() * 10), vy: Math.sin(l.ang) * (3 + Math.random() * 5) - 2, piece: l, col: 'hot', life: 560 }); break;
  }
}
// Stage 0 done: what you did, then on to stage 1 (stage 0 is training: no losing it).
function cfDone0() {
  const c = st.cf, s = c.S.stats;
  c.box = { lines: ['THE LOCK OPENS', 'stage 0 done', '', 'words you typed: ' + s.typed, 'G0D.exe typed: ' + s.g0d, 'words missed: ' + s.missed,
    'wrong keys: ' + s.wrong, 'time: ' + cfMmss(c.S.elapsed)], btn: 'O N   T O   S T A G E   1', go: () => { Sound.ui(); cfStage(1, [...c.S.known]); } };
}
// Stage 1 or 2 lost: CONNECTION TERMINATED, b0y's tip, and the stage again (the G0D fight's way of losing: Greg,
// 2026-12-09). G0D.exe forgets what it learned in it: the stage starts from what it knew going in (c.known1 / known2).
function cfLost() {
  const c = st.cf; if (!c) return;
  const ix = c.S.stage, tips = CULT_TIPS[ix] || [];
  const tip = tips.length ? lootWrap('b0y: ' + pickR(tips, Math.random), 34) : [];
  g0dfFlatline(c, ix === 2 ? 'YOUR KEYS FELL APART' : 'THEY BUILT G0D', tip, 'stage ' + ix + ' starts over.', () => { if (st.cf) cfStage(ix); }, () => cfCells());
}
// Stage 1 won: G0D.exe is bound to you, what you did, then HIRAM himself (stage 2). Stage 2 won: the end (cfEnd).
function cfWon() {
  const c = st.cf; if (!c) return;
  const s = c.S.stats;
  if (c.S.stage === 2) { cfEnd(); return; }
  c.box = { lines: ['G0D.exe IS BOUND TO YOU', 'stage 1 done', '', 'tags you trapped: ' + s.typed, 'G0D.exe trapped: ' + s.g0d, 'pieces blown out: ' + s.blown,
    'pieces they added: ' + s.filled, 'wrong keys: ' + s.wrong, 'time: ' + cfMmss(c.S.elapsed)], btn: 'O N   T O   S T A G E   2', go: () => { Sound.ui(); cfStage(2); } };
}
// HIRAM beaten: the NPU is bound (engine/npu.js; at ASHLAR's node, not the dev menu's fight), what you did, and JACK
// OUT. HELLO WORLD's next step (b0y's call, CUTSCENE 5, the feat, TH3 K1LN): engine/quests.js helloBound.
function cfEnd() {
  const c = st.cf, s = c.S.stats, dev = c.dev, t = cfMmss(c.S.elapsed);
  const bound = !!c.node && npuBind();
  if (c.node && !dev) helloBound();   // HELLO WORLD: b0y calls, CUTSCENE 5 (engine/quests.js)
  if (c.node && !dev && st.run) { st.run.pending = { kind: 'ashlarDone', id: c.node.id }; saveRun(); }   // (a reload brings this panel back, without the numbers: engine/menus.js resumeRun)
  cfStop();
  cfEndPanel(s, t, bound, dev);
}
// The panel after HIRAM (s: the fight's stats; null: back from a reload, the numbers are gone)
function cfEndPanel(s, t, bound, dev = false) {
  openPanel('ASHLAR', (T, B) => {
    T('HIRAM FALLS SILENT', C.rep);
    T('G0D.exe is yours', C.text);
    if (bound) { T(`the NPU is bound: ${NPU.clicks} clicks.`, LIMBO.red); T('it goes in your deck: the G0D socket.', C.mid); }
    T('');
    if (s) {
      T('attacks you typed: ' + s.atk, C.mid);
      T('walls you raised: ' + s.def, C.mid);
      T('G0D.exe typed: ' + s.g0d, C.mid);
      T('his letters you shot down: ' + s.cancel, C.mid);
      T('keys knocked loose: ' + s.knocked, C.mid);
      T('wrong keys: ' + s.wrong, C.mid);
      T('time: ' + t, C.mid);
      T('');
    }
    if (dev && !st.run) B('[ BACK ]', 'ashout', () => showTitle());
    else if (dev) B('[ BACK ]', 'ashout', () => toMap());
    else B('[ JACK OUT ]', 'ashout', cashOut);
  });
}

// ---------- the story beats (data/cultfight.js CULT_STORY) ----------
// The game's callouts (engine/callouts.js: POPS's training tags, b0y's hint) in each speaker's colors and face. A card
// or a flash holds the fight (cfTick) and comes a speaker's lines at a time, two lines at most a callout; an aside sits
// at the top while the fight goes on. Each is told once a fight, and a card or aside once ever. then: what happens
// after it (a stage's end).
function cfTell(id, then = null) {
  const c = st.cf, b = CULT_STORY[id];
  // Cards and asides are told once ever (save.cfTold; batch 9), flashes (his taunts) every fight. A dev fight tells all.
  const ever = c && c.node && !c.dev && b && b.kind !== 'flash';
  if (!c || !CULT.story || !b || c.told.has(id) || (ever && (save.cfTold || []).includes(id))) { if (c && then) then(); return; }
  c.told.add(id);
  if (ever) { (save.cfTold = save.cfTold || []).push(id); persist(); }
  if (b.kind === 'aside') { cfAside(b.lines); if (then) then(); return; }
  const pops = [];
  for (const [who, text] of b.lines) {
    const p = pops[pops.length - 1];
    if (p && p.who === who && p.lines.length < 2) p.lines.push(text); else pops.push({ who, lines: [text] });
  }
  pops.forEach((p, i) => c.beats.push({ kind: b.kind, ms: (b.ms || 0) * p.lines.length / b.lines.length, who: p.who, text: p.lines.join('\n\n'), then: i === pops.length - 1 ? then : null }));
}
const cfHolding = () => !!(st.cf && st.cf.beats.length);
// a speaker's callout: their name, face and colors (CULT_WHO)
function cfPop(who, text, more) {
  const w = CULT_WHO[who] || {};
  return Object.assign({ name: w.name || who, face: w.face, col: w.col, text, t0: performance.now() }, more);
}
function cfAside(lines) {
  const A = st.cf.aside;
  if (A.pop) tutClose(A);
  A.pop = cfPop(lines[0][0], lines.map(l => l[1]).join('\n'), { passive: true, ok: false, life: 4200, aside: true });
  Sound.talk();
}
// the next beat up, its time running (a flash goes on its own), the aside's time running (none over a stage's end)
function cfStoryTick(dt) {
  const c = st.cf, b = c.beats[0], now = performance.now();
  if (b && !b.pop) { b.pop = c.co.pop = cfPop(b.who, b.text, { ok: b.kind === 'card', timer: b.kind === 'flash' ? b.ms : 0 }); b.t = 0; Sound.talk(); }
  if (b && b.kind === 'flash' && (b.t += dt * 1000) >= b.ms + (b.pop.lay ? tutTimes(b.pop).done : 0)) cfBeatNext();
  const A = c.aside;
  if (A.pop && ((A.pop.life -= dt * 1000) <= 0 || c.S.finished || c.box)) tutClose(A);
  if (A.leaving && now - A.leaving.t0 > tutExitMs(A.leaving.pop)) A.leaving = null;
  if (c.co.leaving && now - c.co.leaving.t0 > tutExitMs(c.co.leaving.pop)) c.co.leaving = null;
}
function cfBeatNext() {
  const c = st.cf, b = c.beats.shift();
  if (c.co.pop) tutClose(c.co);
  if (b && b.then) b.then();
}
// ENTER or a tap while a beat is up: a card's whole text first (it's still coming in), then on. A flash: skip it.
function cfBeatTap() {
  const c = st.cf, b = c.beats[0], p = b && b.pop;
  if (!p || !p.lay) return;
  const now = performance.now();
  if (tutSkip(p, now)) return;
  if (b.kind === 'card' && now - Math.max(p.t0 + tutTimes(p).done, p.shownAt || 0) < CALLOUT.okDelay) return;
  Sound.tick();
  cfBeatNext();
}
// drawn over everything (cfPaint): laid out each frame; an aside sits under the header and stage 2's bar
function cfDrawStory(now) {
  const c = st.cf;
  for (const H of [c.aside, c.co]) {
    if (H.leaving) drawTutPop(H, H.leaving.pop, now, now - H.leaving.t0);
    const p = H.pop;
    if (!p) continue;
    p.lay = tutLayout(p, null);
    if (p.aside) p.lay.y = L.oy + 2.6 * L.chh;   // (under his bar, its face clear of the header)
    drawTutPop(H, p, now, -1);
  }
}

// ---------- the clock (engine/render.js frameBody) ----------
// The fight waits under the game's menu, an overlay, CONNECTION TERMINATED and another tab having the game, and while
// a story card or flash is up.
function cfTick(now, dt) {
  if (!cfUp() || st.pause || st.dev || st.flatline || TABS.away || overlayTop()) return;
  const c = st.cf;
  cfStoryTick(dt);
  if (c.box || cfHolding()) return;
  c.S.update(Math.min(100, dt * 1000));
  c.fx = FX.sparkTick(c.fx, Math.min(100, dt * 1000));   // (stage 2's sparks: cfOn)
  if (st.cf === c) cfWatch(c.S);
}
// What the beats wait for, read off the stage's sim (the sims don't know about the story). A stage's end tells its own
// (cfOn 'won' and 'end').
function cfWatch(S) {
  if (S.stage === 0) {
    if (S.phase === 'play' && S.whites().length >= 2) cfTell('s0_cursor');
    if (S.words.some(w => w.g0d && w.state === 'wait')) cfTell('s0_g0d');
  } else if (S.stage === 1) {
    if (S.swarm) cfTell('s1_swarm');
    if (S.phase === 'play' && S.cult.some(c => c.corrupt)) cfTell('s1_corrupt');
    if (S.phase === 'bind') cfTell('s1_bind');
  } else if (S.stage === 2 && S.phase === 'play') {
    if (S.his.some(a => a.type === 'eye')) cfTell('s2_eye');
    if (S.hp <= S.hpMax * 0.66) cfTell('s2_hurt1');
    if (S.hp <= S.hpMax * 0.33) cfTell('s2_hurt2');
    if (S.looseN() >= 6) cfTell('s2_keys');
  }
}

// ---------- input: the drawn keys, and a real keyboard ----------
// real: a real keyboard's key, not a drawn one (stage 2: a loose key takes 2 real presses, 1 tap)
function cfPress(label, real = false) {
  const c = st.cf; if (!c) return;
  if (cfHolding()) { if (label === 'ENTER') cfBeatTap(); return; }   // a story beat: ENTER goes on, the rest waits
  if (c.box) { if (label === 'ENTER') c.box.go(); return; }
  if (label === 'ENTER') c.S.step(1);
  else if (label === 'DEL') c.S.step(-1);
  else c.S.type(label, real);
}
// its NeoN+1 (top left) and Esc: the game's menu in a run; the dev's fight with no run: leave
function cfMenu() { if (st.run) togglePause(); else cfLeave(); }
inputLayer({ name: 'cultfight', z: 40, on: () => cfUp() && !st.dev && !menuCover() && !overlayTop() && !st.flatline,
  down: e => {
    const [px, py] = ptXY(e);
    if (py < L.oy + 2 * L.chh && px < L.ox + 8 * L.cw) { cfMenu(); return; }   // NeoN+1 (and a thumb's room around it)
    if (cfHolding()) { cfBeatTap(); return; }   // a tap anywhere goes on
    const h = hitAt(px, py);
    if (!h) return;
    if (h.kind === 'benchkey') cfPress(h.key);
    else if (h.kind === 'btn' && h.onTap) h.onTap();
  },
  key: (e, k) => {
    if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return 'pass';
    if (e.ctrlKey || e.metaKey || e.altKey || k === '`') return 'pass';   // (THE SHELL's key)
    if (k === 'escape') { cfMenu(); return; }
    if (k === 'tab') { cfPress(e.shiftKey ? 'DEL' : 'ENTER'); e.preventDefault(); return; }
    if (k === 'enter' || (k === ' ' && cfHolding())) { cfPress('ENTER'); e.preventDefault(); return; }
    if (k === 'backspace') { cfPress('DEL'); e.preventDefault(); return; }
    if (/^[a-z]$/.test(k)) { cfPress(k.toUpperCase(), true); e.preventDefault(); }
  } });

// ---------- the frame: the game's cells, drawn the lab's way ----------
// A grid of the game's 36 x 38 cells, painted here (not the game's cells: this is the fight's own screen). Each
// character is centered in its cell (engine/render.js's cell loop); big letters are chips a cell at a time (engine/
// bench.js drawPiece); what moves is drawn off the grid, a fraction of a cell at a time.
const CF_KIND = { d: ['dim', 0], m: ['mid', 0], t: ['text', 0], b: ['bright', 1], a: ['accent', 1], r: ['danger', 1], $: ['money', 1], p: ['rep', 1], y: ['boy', 1] };
const cfGrid = () => ({ ch: Array.from({ length: CF_ROWS }, () => Array(CF_W).fill(' ')), k: Array.from({ length: CF_ROWS }, () => Array(CF_W).fill('')), solid: Array.from({ length: CF_ROWS }, () => Array(CF_W).fill(false)) });
function cfTxt(G, x, y, s, k = 't', solid = false) {
  let i = 0;
  for (const c of s) {
    const xx = x + i++;
    if (y < 0 || y >= CF_ROWS || xx < 0 || xx >= CF_W || (c === ' ' && !solid)) continue;
    G.ch[y][xx] = c; G.k[y][xx] = k; G.solid[y][xx] = solid || G.solid[y][xx];   // (text on a box keeps its fill)
  }
}
// (cell x, y to its middle, in pixels from the grid's corner: the paint is translated to L.ox, L.oy)
const cfPx = cx => cx * L.cw + L.cw / 2, cfPy = cy => cy * L.chh + L.chh / 2;
const cfFont = bold => `${bold ? 700 : 400} ${L.fs}px ${FONT}`;
function cfDrawGrid(G) {
  const P = cfPal();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let y = 0; y < CF_ROWS; y++) for (let x = 0; x < CF_W; x++) if (G.solid[y][x]) { g.fillStyle = P.bg; g.fillRect(x * L.cw, y * L.chh, L.cw + 0.6, L.chh + 0.6); }
  for (const bold of [0, 1]) {
    g.font = cfFont(bold);
    for (let y = 0; y < CF_ROWS; y++) for (let x = 0; x < CF_W; x++) {
      const c = G.ch[y][x]; if (c === ' ') continue;
      const [col, b] = CF_KIND[G.k[y][x]] || CF_KIND.t; if (b !== bold) continue;
      g.fillStyle = P[col]; g.fillText(c, cfPx(x), cfPy(y));
    }
  }
}
// a character off the grid: x a fraction of a cell
function cfGlyph(x, y, ch, kind) { const [col, b] = CF_KIND[kind]; g.font = cfFont(b); g.fillStyle = cfPal()[col]; g.fillText(ch, cfPx(x), cfPy(y)); }
// A big letter over n x n cells, a cell at a time (as engine/bench.js drawPiece: the letter 2.7 x n/3 of the font).
// inset: px kept clear above and below (the password's chips packed a row apart). age: ms since it lit; young, its
// cells come on one by one and glitch (the library's LIGHT-UP: engine/fx.js lightUp). a: its alpha.
function cfChip(x, y, ch, fg, bg, { n = 2, inset = 0, age = 1e9, seed = 0, a = 1 } = {}) {
  g.globalAlpha = a;
  for (let p = 0; p < n * n; p++) {
    const px = p % n, py = Math.floor(p / n), lu = FX.lightUp(p, age, seed);
    if (!lu.on) continue;
    const inv = lu.inv;
    const cx = (x + px) * L.cw, cy = (y + py) * L.chh, t = py === 0 ? inset : 0, b = py === n - 1 ? inset : 0;
    g.save();
    g.beginPath(); g.rect(cx, cy + t, L.cw + 0.6, L.chh + 0.6 - t - b); g.clip();
    g.fillStyle = inv ? fg : bg; g.fillRect(cx, cy, L.cw + 0.6, L.chh + 0.6);
    if (ch) {
      g.fillStyle = inv ? bg : fg; g.font = `700 ${L.fs * 2.7 * n / 3 * (inset ? 0.9 : 1)}px ${FONT}`;
      g.fillText(ch, cx + (n / 2 - px) * L.cw, cy + (n / 2 + 0.05 - py) * L.chh);
    }
    g.restore();
  }
  g.globalAlpha = 1;
}
// a letter on a plate, one cell, anywhere (x, y fractions of a cell): a tag's letter
function cfPlate(x, y, ch, fg, bg) {
  const px = x * L.cw, py = y * L.chh;
  g.fillStyle = cfPal().bg; g.fillRect(px, py, L.cw + 0.6, L.chh + 0.6);
  if (bg) { g.fillStyle = bg; g.fillRect(px, py, L.cw + 0.6, L.chh + 0.6); }
  g.fillStyle = fg; g.font = cfFont(1); g.fillText(ch, cfPx(x), cfPy(y));
}
// A big letter in 3x3 pieces (sc: cells a piece). on(p): is piece p in. An empty piece shows the letter's ghost.
// flash(p): bright.
function cfBigLetter(x, y, ch, sc, on, fg, bg, flash) {
  const P = cfPal(), w = L.cw * sc, h = L.chh * sc;
  g.font = '700 ' + (L.fs * 2.7 * sc) + 'px ' + FONT;
  for (let p = 0; p < 9; p++) {
    const px = (x + (p % 3) * sc) * L.cw, py = (y + Math.floor(p / 3) * sc) * L.chh, lit = on(p), fl = flash && flash(p);
    g.save(); g.beginPath(); g.rect(px, py, w + 0.6, h + 0.6); g.clip();
    g.fillStyle = P.bg; g.fillRect(px, py, w + 0.6, h + 0.6);
    g.fillStyle = fl ? P.bright : lit ? bg : FX.rgba(P.dim, 0.3); g.fillRect(px + 0.5, py + 0.5, w - 0.4, h - 0.4);
    g.fillStyle = fl ? P.bg : lit ? fg : FX.rgba(P.mid, 0.4);
    g.fillText(ch, (x + 1.5 * sc) * L.cw, (y + 1.55 * sc) * L.chh);
    g.restore();
  }
}
// the chips' looks, from the fight's palette
const cfLook = () => { const P = cfPal(); return {
  lock: ['#140a26', P.rep],                     // a locked letter: quest purple (engine/mods.js chipOf('quest'))
  open: ['', FX.rgba(P.dim, 0.45)],              // an empty slot
  want: [P.money, FX.rgba(P.dim, 0.45)],         // the letter this word locks: gold, waiting
  wantF: [P.bg, P.money],                       // ...typed
  N: [P.bright, FX.rgba(P.bright, 0.12)],        // a cross word's letter (stage 1's tag look)
  NF: [P.bg, P.accent],                         // typed
  K: [P.danger, FX.rgba(P.danger, 0.16)],        // a word G0D.exe knows
  KF: [P.bg, P.danger],                         // G0D.exe typing it
  flash: [P.bg, P.bright], lost: [P.bg, P.danger],
}; };
// The wave when the cursor lands on a word (Greg, 2026-12-07; the library's WAVE: engine/fx.js wave): letter i swells
// and settles, each a beat after the one before. cfPopped(S, i, cx, cy, draw) draws a letter scaled about its middle
// (cx, cy in cells).
function cfPopped(S, i, cx, cy, draw) {
  const sc = FX.wave(S.t - S.focusT, i);
  if (sc === 1) { draw(); return; }
  g.save(); g.translate(cx * L.cw, cy * L.chh); g.scale(sc, sc); g.translate(-cx * L.cw, -cy * L.chh); draw(); g.restore();
}
// A box over the fight (a password solved, stage 0 done): a NEON box in the frame. btn: its one button (ENTER too).
// Hits go in absolute pixels.
function cfBox(O, lines, btn, live) {
  const head = lines[0]; lines = lines.slice(1);   // (its first line: the title, on the top border)
  const w = Math.max(26, head.length + 6, ...lines.map(l => l.length + 4), btn ? btn.length + 8 : 0), h = lines.length + (btn ? 6 : 2);
  const x0 = Math.floor((CF_W - w) / 2), y0 = Math.max(8, Math.floor((CF_ROWS - 8 - h) / 2));
  // its frame: popupBox's (engine/render.js), drawn into the fight's own grid in its own palette (k: the palette's key)
  const pen = { put: (x, y, s, k) => cfTxt(O, x, y, s, k, true), clear: () => {}, btn: () => {},
    fill: (x, y, ww, hh) => { for (let r = 0; r < hh; r++) cfTxt(O, x, y + r, ' '.repeat(ww), 'm', true); } };
  popupBox(pen, x0, y0, w, h, { col: 'm', title: ' ' + head + ' ', titleCol: 'b' });   // (no [X]: you go on)
  lines.forEach((l, i) => cfTxt(O, x0 + Math.floor((w - l.length) / 2), y0 + 1 + i, l, i === 0 ? 'p' : 't'));
  if (!btn) return;
  // its button: the game's big button's frame (engine/textboard.js drawBox: +==+)
  const bw = btn.length + 4, bx = x0 + Math.floor((w - bw) / 2), by = y0 + lines.length + 2;
  cfTxt(O, bx, by, '+' + '='.repeat(bw - 2) + '+', 'a', true); cfTxt(O, bx, by + 1, '| ' + btn + ' |', 'a', true); cfTxt(O, bx, by + 2, '+' + '='.repeat(bw - 2) + '+', 'a', true);
  if (live) hits.push({ x: L.ox + bx * L.cw, y: L.oy + by * L.chh, w: bw * L.cw, h: 3 * L.chh, kind: 'btn', id: 'cfgo', onTap: () => st.cf && st.cf.box && st.cf.box.go() });
}

// ---------- a frame (engine/render.js, where a screen draws) ----------
let cfLastGrid = null;
function cfPaint(now) {
  const c = st.cf; if (!c) return;
  const S = c.S, P = cfPal(), live = !menuCover() && !overlayTop() && !st.flatline;
  const G = cfGrid(), O = cfGrid();
  g.save();
  g.fillStyle = P.bg; g.fillRect(-W, -H, 3 * W, 3 * H);   // (its own background, the whole canvas)
  g.translate(L.ox, L.oy);
  cfExtra = [];
  if (S.stage === 2) cfDraw2(S, G, O); else if (S.stage === 1) cfDraw1(S, G, O); else cfDraw0(S, G, O);
  const box = c.box ? { lines: c.box.lines, btn: c.box.btn } : S.box ? { lines: S.box.lines } : null;
  g.restore();
  cfLastGrid = [G, O];
  // the keyboard: the game's (engine/keyboard.js), 3 rows, no counts, its keys flashing as you and G0D.exe type. Stage
  // 2's keys get knocked loose (grey, off kilter, over their slots), the board goes redder the closer you are to losing,
  // flashes on a hit, and past half every key pulses red (Greg, 2026-12-08).
  const K = kbGeom(false, false), hint = !box && !cfHolding() ? S.hint() : null;
  const o = Object.assign({}, CF_KB, { top: K.top, live: live && !box && !cfHolding(), counts: false, pal: P, hint,
    look: ch => { const f = S.keys[ch]; return f ? (f.who === 'you' ? { fg: P.bg, bg: P.accent } : { fg: P.bg, bg: P.danger }) : null; },
    del: () => cfPress('DEL'), enter: { label: 'ENTER', onTap: () => cfPress('ENTER') } });
  if (S.stage === 2) {
    const fr = Math.min(1, S.looseN() / Math.max(1, CULT.s2LoseAt)), pulse = S.phase === 'play' ? FX.dangerPulse(fr, S.t) : 0;   // (the library's DANGER PULSE)
    o.loose = ch => { const s = S.kst[ch]; return s && s.loose ? { dx: s.dx, dy: s.dy, rot: s.rot, ring: s.presses > 0, flash: s.flash } : null; };
    o.flash = ch => !!(S.kst[ch] && S.kst[ch].flash);
    o.tint = { a: fr * 0.3 + (S.kbFlash ? 0.25 : 0) + pulse * 0.15, pulse: pulse * fr };
  }
  kbDraw(o);
  if (S.stage === 2) { g.save(); g.translate(L.ox, L.oy); cfDraw2Over(S); g.restore(); }
  // the box (between stages, a password solved): over it all, what's behind it dimmed (the game's box rules, Greg
  // 2026-12-10: engine/popup.js POPUP_DIM)
  if (box) {
    const B = cfGrid();
    g.save(); g.globalAlpha = POPUP_DIM; g.fillStyle = P.bg; g.fillRect(-W, -H, 3 * W, 3 * H); g.restore();
    g.save(); g.translate(L.ox, L.oy); cfBox(B, box.lines, box.btn, live); cfDrawGrid(B); g.restore();
  }
  cfDrawStory(now);
}
// the screen's characters as the game's cells (pixels), for the fall-out when you lose (engine/effects.js fallOut):
// the grids, and what a stage drew off them that should fall too (cfExtra: stage 2's wall and his face)
let cfExtra = [];
function cfCells() {
  const out = [], P = cfPal();
  if (!cfLastGrid) return out;
  for (const G of cfLastGrid) for (let y = 0; y < CF_ROWS; y++) for (let x = 0; x < CF_W; x++) {
    const ch = G.ch[y][x]; if (ch === ' ') continue;
    out.push({ ch, x: L.ox + cfPx(x), y: L.oy + cfPy(y), col: P[(CF_KIND[G.k[y][x]] || CF_KIND.t)[0]] });
  }
  for (const e of cfExtra) out.push({ ch: e.ch, x: L.ox + cfPx(e.x), y: L.oy + cfPy(e.y), col: e.col });
  return out;
}

// ---------- stage 0: THE ALTAR up top, the password down the channel ----------
function cfAltar(S, G, solved, line) {
  cfTxt(G, 0, 0, 'NeoN+1', 'a'); cfTxt(G, 24, 0, 'THE PASSWORD', 'b');
  // the candles: short outside, tall inside; a pair goes out (the outer first) each password solved
  [[1, 3], [3, 2], [5, 1]].forEach(([dx, fy], i) => {
    const out = i < solved;
    for (const x of [dx, 34 - dx]) {
      if (out) { cfTxt(G, x, fy, '˜', 'd'); if (fy > 1) cfTxt(G, x, fy - 1, '·', 'd'); }
      else { const fl = Math.floor(S.t / 160 + x * 7) % 5 === 0; cfTxt(G, x, fy, '♦', '$'); if (fy > 1) cfTxt(G, x, fy - 1, fl ? "'" : '.', '$'); }
      for (let y = fy + 1; y <= 4; y++) cfTxt(G, x, y, '║', out ? 'd' : 'b');
    }
  });
  cfTxt(G, 0, 5, '═╧═╧═╧═', 'm'); cfTxt(G, 28, 5, '═╧═╧═╧═', 'm');
  // the bust: stone, its eyes lit while it speaks
  const lit = line ? 'r' : 'm';
  cfTxt(G, 16, 1, '/^\\', 'm');
  cfTxt(G, 15, 2, '(', 'm'); cfTxt(G, 16, 2, '•', lit); cfTxt(G, 17, 2, '_', 'm'); cfTxt(G, 18, 2, '•', lit); cfTxt(G, 19, 2, ')', 'm');
  cfTxt(G, 14, 3, '╱─────╲', 'm');
  cfTxt(G, 7, 4, '╔' + '═'.repeat(6) + '╧═════╧' + '═'.repeat(6) + '╗', 'm');
  cfTxt(G, 7, 5, '║ ◇ ═╪═   ✝   ═╪═ ◇ ║', 'm'); cfTxt(G, 17, 5, '✝', 'r');
  if (line) { const s = '« ' + line + ' »'; cfTxt(G, Math.floor((CF_W - s.length) / 2), 6, s, 'b'); }
}
function cfDraw0(S, G, O) {
  const lk = cfLook(), P = cfPal();
  cfAltar(S, G, S.pw, S.say);
  const lay = S.layout(), cx = S.cx(), rowOf = w => lay.y0 + w.at * lay.step;
  const wordRows = new Set(); for (const w of S.words) { wordRows.add(rowOf(w)); wordRows.add(rowOf(w) + 1); }
  // the texture (stage 1's wall), not on the channel or the words' rows
  for (let y = CF_FIELD0; y <= CF_FIELD1; y++) for (let x = 0; x < CF_W; x++) {
    if ((x >= Math.floor(cx) - 1 && x <= Math.ceil(cx) + 2) || wordRows.has(y)) continue;
    const h = Math.floor(FX.hs2(x, y) * 19);
    if (h === 0) cfTxt(G, x, y, '░', 'd'); else if (h === 1) cfTxt(G, x, y, '.', 'd'); else if (h === 2) cfTxt(G, x, y, ':', 'd');
  }
  // the track: where the channel sits, and the middle
  cfTxt(G, 0, 28, '·'.repeat(CF_W), 'd');
  for (let x = Math.floor(cx); x <= Math.ceil(cx) + 1; x++) cfTxt(G, x, 28, ' ', 'd', true);
  if (Math.abs(cx - CF_MIDX) > 1) cfTxt(G, CF_MIDX, 28, '¦', 'd');
  // row 29: G0D.exe
  cfTxt(G, 0, 29, 'G0D.exe', 'r');
  const gw = S.words.find(w => w.g0d && w.state === 'wait');
  const gm = gw ? 'is typing ' + gw.text : S.g0dMsg || 'watching you type';
  cfTxt(G, 8, 29, gm, gw || S.g0dMsg ? 'b' : 'm');
  const kn = 'knows ' + S.known.size;
  if (8 + gm.length + 1 + kn.length <= CF_W) cfTxt(G, CF_W - kn.length, 29, kn, 'm');
  cfDrawGrid(G);
  // the channel's rails and its mark on the track, off the grid (they slide with it)
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let y = CF_FIELD0; y <= CF_FIELD1; y++) if (!wordRows.has(y)) { cfGlyph(cx - 1, y, '┊', 'd'); cfGlyph(cx + 2, y, '┊', 'd'); }
  cfGlyph(cx, 28, '▲', 'm'); cfGlyph(cx + 1, 28, '▲', 'm');
  // the password down the channel
  const inset = lay.packed ? 2 : 0;
  // a missed word's letters go in w.order (the library's BREAK-UP: engine/fx.js brokenOff)
  const broken = (w, i) => w.state === 'break' && FX.brokenOff(w.order, i, w.t / CULT.fadeMs);
  // a word's own letter sits there (till it breaks off)
  const sitting = new Set(S.words.filter(w => w.state === 'wait' || (w.state === 'break' && !broken(w, w.k))).map(w => w.at));
  [...S.pass].forEach((ch, j) => {
    if (sitting.has(j)) return;
    const y = lay.y0 + j * lay.step, fx = S.fx[j], age = fx ? S.t - fx.t0 : 1e9;
    let look = S.locked[j] ? lk.lock : lk.open;
    if (fx && fx.kind === 'lock' && age < 450) look = age < 120 ? lk.flash : lk.lock;
    if (fx && fx.kind === 'lost') look = age < 600 ? lk.lost : look;
    if (S.phase === 'outro') { const q = S.phaseT / 110 - j; if (q >= 0 && q < 2) look = lk.flash; }
    cfChip(cx, y, S.locked[j] || (fx && fx.kind === 'lost') ? ch : '', look[0], look[1], { inset, age: fx && fx.kind === 'lock' ? age : 1e9, seed: j });
  });
  // the cross words
  for (const w of S.words) {
    const wy = rowOf(w), done = w.state === 'done';
    [...w.text].forEach((ch, i) => {
      const x = w.x + CF_WP * i; if (x < -2 || x > CF_W) return;
      if (done && i === w.k) return;   // it's locked in the channel now
      if (broken(w, i)) return;
      let look;
      if (done) look = w.g0d ? lk.KF : lk.NF;
      else if (i === w.k) look = i < w.typed ? lk.wantF : lk.want;
      else if (w.g0d) look = i < w.typed ? lk.KF : lk.K;
      else look = i < w.typed ? lk.NF : lk.N;
      const dr = () => cfChip(x, wy, ch, look[0], look[1], { a: done ? 1 - w.t / 350 : 1 });
      if (w === S.focus) cfPopped(S, i, x + 1, wy + 1, dr); else dr();
    });
    const x0 = w.x * L.cw, x1 = (w.x + CF_WP * w.text.length) * L.cw;
    if (w.state === 'wait' && !w.g0d) {   // its time: a bar under it that runs out
      const left = Math.max(0, 1 - w.t / w.life);
      g.fillStyle = left < 0.3 ? P.danger : P.mid;
      g.fillRect(x0, (wy + 2) * L.chh, (x1 - x0) * left, 2);
    }
    if (w === S.focus && !S.box) { g.textAlign = 'center'; g.textBaseline = 'middle'; cfGlyph(w.x - 1, wy + 0.5, '>', 'a'); }   // the cursor: a > in the cell left of the word
  }
  if (S.phase === 'intro') {   // the intro placeholder: the field comes on from the top
    const y = CF_FIELD0 + (CF_FIELD1 + 2 - CF_FIELD0) * FX.easeOut(Math.min(1, S.phaseT / CF_INTRO0_MS));
    g.fillStyle = P.bg; g.fillRect(0, y * L.chh, CF_W * L.cw, (CF_FIELD1 + 2 - y) * L.chh);
  }
  cfDrawGrid(O);
}

// ---------- stage 1: the machine up top, the routes below ----------
// The wall and the routes, worked out once a stage (rounded box lines, the texture). q: how far along its path a cell
// is, so the intro can draw the routes in from the doors (-1: the texture, always there).
const cfArtCache = new WeakMap();
function cfArt1(S) {
  if (cfArtCache.has(S)) return cfArtCache.get(S);
  const cells = [], on = new Set(S.paths.flatMap(p => p.c).map(([x, y]) => x + ',' + y)), far = {};
  for (let y = CF_MOUTH + 1; y <= CF_FIELD_BOT; y++) for (let x = 0; x < CF_W; x++) {
    if (on.has(x + ',' + y) || on.has(x + ',' + (y - 1))) continue;
    const h = Math.floor(FX.hs2(x, y) * 29);
    if (h <= 2) cells.push([x, y, '░.:'[h], 'd', -1]);
  }
  for (const p of S.paths) p.c.forEach(([x, y], i) => { const k = x + ',' + y; far[k] = Math.min(far[k] == null ? 1 : far[k], i / (p.c.length - 1)); });
  const GL = { 0: '·', 1: '│', 2: '│', 3: '│', 4: '─', 8: '─', 12: '─', 5: '╯', 6: '╮', 9: '╰', 10: '╭', 7: '┤', 11: '├', 13: '┴', 14: '┬', 15: '┼' };
  for (const k of on) {
    const [x, y] = k.split(',').map(Number);
    const m = (on.has(x + ',' + (y - 1)) ? 1 : 0) | (on.has(x + ',' + (y + 1)) ? 2 : 0) | (on.has((x - 1) + ',' + y) ? 4 : 0) | (on.has((x + 1) + ',' + y) ? 8 : 0);
    cells.push([x, y, GL[m], 'm', far[k]]);
  }
  cfArtCache.set(S, cells);
  return cells;
}
function cfDraw1(S, G, O) {
  const lk = cfLook(), P = cfPal(), f = Math.floor(S.t / 120), out = S.phase === 'outro' ? S.result : null;
  const intro = S.phase === 'intro' ? FX.easeOut(Math.min(1, S.phaseT / CF_INTRO1_MS)) : 1;
  const trapCol = P.rep, tk = 'p';
  cfTxt(G, 0, 0, 'NeoN+1', 'a'); cfTxt(G, 25, 0, 'THE REAPING', 'b');
  for (const [x, y, ch, k, q] of cfArt1(S)) if (q < intro) cfTxt(G, x, y, ch, k);   // the intro: the routes come up from the doors
  // the hub: a box between the tracks. Red while a swarm gathers in it, accent while you bind in it.
  const hub = S.hub;
  if (intro >= 1) {
    const bindHere = S.bind && (S.phase === 'bind' || out === 'won');
    const hk = S.swarm ? (f % 2 ? 'r' : 'm') : bindHere ? (S.t - S.bind.lostT < 500 && f % 2 ? 'r' : 'a') : 'd';
    const { x, y, w, h } = hub, x1 = x + w - 1, y1 = y + h - 1;
    for (let yy = y; yy <= y1; yy++) for (let xx = x; xx <= x1; xx++) {
      const edgeX = xx === x || xx === x1, edgeY = yy === y || yy === y1;
      cfTxt(G, xx, yy, edgeX && edgeY ? (yy === y ? (xx === x ? '╔' : '╗') : (xx === x ? '╚' : '╝')) : edgeY ? '═' : edgeX ? '║' : ' ', hk);
    }
    if (bindHere && out !== 'won') { const lb = '╡' + (S.bind.w + 1) + '/' + S.bind.words.length + '╞'; cfTxt(G, x + Math.floor((w - lb.length) / 2), y1, lb, 'm'); }
  }
  // ---------- the machine: the leader's cab (x 0-13), the shredder (x 14-20), the cult's bench (x 21-34) ----------
  const sh = S.shreds.filter(x => !x.done).pop() || S.shreds[S.shreds.length - 1], chew = sh && !sh.done;   // it shows the newest
  const frame = out === 'lost' ? (f % 2 ? 'r' : 'm') : out === 'won' ? 'd' : chew ? (f % 2 ? 'r' : 'm') : 'm';
  cfTxt(G, 0, 1, '╔' + '═'.repeat(12) + '╦' + '═'.repeat(7) + '╦' + '═'.repeat(12) + '╗', frame);
  for (const y of [2, 3, 4]) for (const x of [0, 13, 21, 34]) cfTxt(G, x, y, '║', frame);
  cfTxt(G, 0, 5, '╚' + '═'.repeat(12) + '╩══╛ ╘══╩' + '═'.repeat(12) + '╝', frame);
  // the leader in his cab, walking it
  const ld = S.leader.look();
  cfTxt(G, ld.x, 1, ld.hat, '$');
  [...ld.face].forEach((c, i) => cfTxt(G, ld.x + i, 2, c, i === 1 || i === 3 ? 'r' : 'b'));
  cfTxt(G, ld.x, 3, ld.body, 'b');
  // the shredder: three rows of turning teeth (stopped when he's beaten); a corp chewed on the middle row
  const tf = out === 'won' ? 0 : f;
  for (const y of [2, 3, 4]) for (let i = 0; i < 7; i++) cfTxt(G, 14 + i, y, (i + tf + y) % 2 ? '╲' : '╱', chew ? (f % 2 ? 'r' : 'm') : 'd');
  if (chew) {
    const p = sh.t / CF_SHRED_MS;
    [...sh.tag].forEach((c, i) => cfTxt(G, 16 + i, 3, p > 0.2 + 0.22 * i ? '▓▒░'[Math.floor(FX.hs2(f, i) * 3)] : c, sh.trapped ? tk : 'r'));
    if (p > 0.35) for (let i = 0; i < 4; i++) cfTxt(G, 14 + Math.floor(FX.hs2(f, i + 7) * 7), 2 + Math.floor(FX.hs2(f, i + 13) * 3), '░▒·'[i % 3], sh.trapped ? tk : 'm');
  }
  // row 29: G0D.exe
  cfTxt(G, 0, 29, 'G0D.exe', 'r');
  const gm = S.g0d ? 'is typing ' + S.g0d.c.tag : S.msg || (S.phase === 'bind' ? 'guarding you' : 'watching');
  cfTxt(G, 8, 29, gm, S.g0d || S.msg ? 'b' : 'm');
  const kn = 'knows ' + S.known.size;
  if (8 + gm.length + 1 + kn.length <= CF_W) cfTxt(G, CF_W - kn.length, 29, kn, 'm');
  cfDrawGrid(G);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  // the cult's bench: their G0D, three 3x3 letters, a piece a cell (the one flying in shows once it lands)
  const fly = S.flying;
  for (let gi = 0; gi < 3; gi++) {
    cfBigLetter(22 + gi * 4, 2, 'G0D'[gi], 1,
      p => S.bench[gi][p] && !(fly && fly.gi === gi && fly.ci === p),
      P.bg, P.danger, p => S.benchFx[gi + ',' + p] != null && f % 2);
  }
  if (fly) {   // a piece flies from the mouth to its place
    const q = FX.easeOut(Math.min(1, fly.t / CF_SHOW_MS)), tx = 22 + fly.gi * 4 + fly.ci % 3, ty = 2 + Math.floor(fly.ci / 3);
    cfPlate(17 + (tx - 17) * q, 4 + (ty - 4) * q, '▪', P.danger, null);
  }
  // the corps: their tags, a fraction of a cell at a time. A corrupted tag hides its letters some of the time
  // (CULT.s1Hide), behind a faint red plate; a fast one has a ».
  for (const c of S.cult) {
    const [cx, cy1] = S.at(c), cy = cy1 - (c.hop ? 1.1 * Math.sin(Math.PI * Math.min(1, c.t / c.dur)) : 0);
    const known = S.known.has(c.tag) && !c.corrupt, g0n = S.g0d && S.g0d.c === c ? S.g0d.n : 0;
    [...c.tag].forEach((ch, i) => {
      const hide = c.corrupt && !c.trapped && i >= c.typed && FX.hs2(Math.floor(S.t / 170) + c.id * 3.1, i) * 100 < CULT.s1Hide;
      let look = c.trapped ? [P.bg, trapCol] : i < g0n ? lk.KF : known ? lk.K : i < c.typed ? lk.NF : lk.N;
      if (c.corrupt && !c.trapped && i >= c.typed) look = [look[0], FX.rgba(P.danger, 0.18)];
      const dr = () => cfPlate(cx - 1 + i, cy, hide ? FX.pick(FX_LOOKS.cover.set, FX.hs2(S.t / 90, c.id + i)) : ch, look[0], look[1]);   // (COVER's marks)
      if (c === S.focus) cfPopped(S, i, cx - 0.5 + i, cy + 0.5, dr); else dr();
    });
    if (c.fast && !c.trapped) cfGlyph(cx + 2, cy, '»', 'r');
    if (c === S.focus) cfGlyph(cx - 2, cy, '>', 'a');
  }
  // the binding in the hub: your G0D (3x3 letters, as the bench), lit a piece a key; the word under it, a plate a
  // letter. With no binding yet, G0D's ghost waits there.
  if (intro >= 1) {
    const b = S.bind && (S.phase === 'bind' || out === 'won') ? S.bind : null, lit = out === 'won' ? 27 : b ? S.bindLit() : 0;
    const gx = hub.x + Math.floor((hub.w - 11) / 2), gy = hub.y + 1;
    for (let gi = 0; gi < 3; gi++) cfBigLetter(gx + gi * 4, gy, 'G0D'[gi], 1, p => gi * 9 + p < lit, P.bg, P.accent, null);
    if (b && out !== 'won') {
      const word = b.words[b.w], x0 = Math.round(hub.x + hub.w / 2 - word.length / 2), wy = gy + 3;
      [...word].forEach((ch, i) => { const look = i < b.typed ? lk.NF : lk.N; cfPopped(S, i, x0 + i + 0.5, wy + 0.5, () => cfPlate(x0 + i, wy, ch, look[0], look[1])); });
    }
  }
  // tags the burst knocked off: they tumble, letters scattering a little, and fade (the library's TUMBLE)
  for (const k of S.falling) [...k.tag].forEach((ch, i) => {
    const tb = FX.tumble(k.t, k.spin, i, k.tag.length);
    g.globalAlpha = tb.a; cfPlate(k.x - 1 + i + tb.dx, k.y + tb.dy, ch, P.bg, trapCol); g.globalAlpha = 1;
  });
  // the swarm gathering in the middle: a knot of noise that grows, then bursts (the library's GATHER)
  if (S.swarm) { const [sx, sy] = S.swarmAt; FX.gather(S.swarm.t / S.swarmMs, f, (dx, dy, ch) => cfGlyph(sx + dx, sy + dy, ch, f % 2 ? 'r' : 'm')); }
  cfDrawGrid(O);
}

// ---------- stage 2: HIRAM up top, the wall, your two words ----------
// your words' colors (data/cultfight.js s2Atk / s2Def): the attack's is also the shots', the defend's the bricks'
const cfS2Col = kind => kind === 'atk' ? CULT.s2Atk : CULT.s2Def;
// a letter you typed, flying: a chip's look (its word's colors, no outline; Greg, 2026-12-09), one cell, turned by rot
function cfS2Piece(x, y, ch, rot, a = 1) {
  const P = cfPal(), w = L.cw, h = L.chh;
  g.save(); g.globalAlpha = a; g.translate(x * w, y * h); g.rotate(rot || 0);
  g.fillStyle = cfS2Col('atk'); g.fillRect(-w / 2, -h / 2, w + 0.6, h + 0.6);
  g.fillStyle = P.bg; g.font = cfFont(1); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(ch, 0, 0);
  g.restore();
}
function cfDraw2(S, G, O) {
  const lk = cfLook(), P = cfPal(), f = Math.floor(S.t / 120), out = S.phase === 'outro' ? S.result : null;
  const intro = S.phase === 'intro' ? Math.min(1, S.phaseT / CF_INTRO2_MS) : 1;
  cfTxt(G, 0, 0, 'NeoN+1', 'a'); cfTxt(G, CF_W - 5, 0, 'HIRAM', 'b');
  // one hit from losing: the prompt, flashing (Greg, 2026-12-08: the count itself is hidden); else what G0D.exe learned
  const pr = 'ONE MORE HIT · PUT KEYS BACK';
  if (S.phase === 'play' && CULT.s2LoseAt - S.looseN() <= 1) { if (f % 3) cfTxt(O, Math.floor((CF_W - pr.length) / 2), S2_PROMPT, pr, 'r'); }
  else if (S.g0dMsg) cfTxt(O, Math.floor((CF_W - S.g0dMsg.length) / 2), S2_PROMPT, S.g0dMsg, 'b');
  cfDrawGrid(G);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  // his bar (as G0D's: engine/g0dfight.js g0dfBar): a row all the way across, his title in the middle
  const n = Math.round(S.hp / S.hpMax * CF_W), label = ' GRAND WARDEN OF THE ROADMAP ', at = Math.floor((CF_W - label.length) / 2), dDim = P.dangerDim || FX.rgba(P.danger, 0.35);
  for (let i = 0; i < CF_W; i++) {
    const tch = i >= at && i < at + label.length && label[i - at] !== ' ' ? label[i - at] : null;
    if (i < n) cfPlate(i, 1, tch || '', P.bg, S.hurt ? P.bright : P.danger);
    else cfPlate(i, 1, tch || '─', tch ? P.danger : dDim, null);
  }
  // his head (it comes down in the intro; it comes apart when he's beaten)
  const h = S.head, eyeAtk = S.his.find(a => a.type === 'eye'), sermon = S.his.find(a => a.type === 'sermon' && a.phase === 'go');
  const hy = S2_FACE_Y - (1 - FX.easeOut(intro)) * 9, q = out === 'won' ? S.phaseT / 1000 : 0;
  g.font = cfFont(1);
  cultFace(!!eyeAtk && eyeAtk.parts[0].alive && !eyeAtk.parts[0].vy, !!sermon, S.hurt > 0).forEach((l, j) => [...l].forEach((c, i) => {
    if (c === ' ') return;
    const r = FX.hs2(i, j), x = h.x + i + (r - 0.5) * 6 * q, y = hy + j + q * q * (3 + r * 12) - q * 2 * FX.hs2(j, i);
    const col = S.hurt || (out === 'won' && f % 2) ? P.bright : '◢◣█▄'.includes(c) ? P.danger : c === '‿' ? P.mid : P.rep;
    g.fillStyle = col; g.fillText(c, cfPx(x), cfPy(y));
    cfExtra.push({ ch: c, x, y, col });
  }));
  if (eyeAtk && eyeAtk.phase !== 'fall' && eyeAtk.parts[0].alive && !out) {   // the third eye opens, a letter forms in it
    const p = eyeAtk.parts[0];
    cfGlyph(h.x + 6, hy + 1, '◢', 'r'); cfGlyph(h.x + 8, hy + 1, '◣', 'r');
    if (eyeAtk.phase === 'form') cfPlate(h.x + 7, hy + 1, p.ch, P.bg, P.money); else cfGlyph(h.x + 7, hy + 1, '◉', 'r');
  }
  // the wall: the max height's line, then the cells (in the intro the shredder's junk falls into place)
  const topY = S2_FB - CULT.s2MaxH + 1;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let x = 0; x < CF_W; x++) cfGlyph(x, topY - 1, '·', 'd');
  const brick = cfS2Col('def'), WALL = { P1: [P.bright, FX.rgba(brick, 0.45)], P2: [P.bright, FX.rgba(brick, 0.33)], R1: [P.mid, FX.rgba(P.dim, 0.75)], R2: [FX.rgba(P.mid, 0.75), FX.rgba(P.dim, 0.5)] };
  for (let y = S2_TOP; y <= S2_FB; y++) for (let x = 0; x < CF_W; x++) {
    const c = S.wall[y][x]; if (!c) continue;
    let yy = y;
    if (intro < 1) { const k = Math.min(1, Math.max(0, (S.phaseT - c.drop * 900) / 500)); if (k <= 0) continue; yy = y - (1 - k * k) * (y + 2); }
    const [fg, bg] = WALL[c.k];
    cfPlate(x, yy, c.ch, fg, c.fresh ? FX.rgba(brick, 0.75) : bg);
    if (c.ch !== ' ') cfExtra.push({ ch: c.ch, x, y: yy, col: c.k[0] === 'P' ? brick : P.mid });
  }
  // his words forming: the cells marked out, letters filling in
  for (const a of S.his) for (const p of a.parts) {
    if (!p.alive || a.type !== 'word' || a.phase !== 'form') continue;
    if (p.shown) cfPlate(p.col, p.y, p.ch, P.bg, P.money);
    else { g.strokeStyle = FX.rgba(P.money, 0.55); g.lineWidth = 1; g.strokeRect(p.col * L.cw + 1.5, p.y * L.chh + 1.5, L.cw - 3, L.chh - 3); }
  }
  // your words: 2x2 chips, centered, attack over defend; the color says which (Greg, 2026-12-08: no icons)
  for (const kind of ['atk', 'def']) {
    const w = S.words[kind], x0 = cfS2ChipX(w), y = kind === 'atk' ? S2_ATK : S2_DEF, col = cfS2Col(kind);
    if (S.cur === kind && !w.g0d && S.phase === 'play') cfGlyph(x0 - 1, y + 0.5, '>', 'a');
    [...w.s].forEach((ch, i) => {
      const typed = i < w.typed, loose = !typed && S.keyLoose(ch);
      const [fg, bg] = w.g0d ? (typed ? lk.KF : lk.K) : typed ? [P.bg, col] : [col, FX.rgba(col, 0.2)];
      cfChip(x0 + 2 * i, y, ch, fg, bg);
      // its key is loose: noise in front of the letter, a whole cell each, on 2 or 3 of its 4 cells at a time,
      // flickering, grey (the loose keys' color), so the letter still shows through (Greg, 2026-12-08; the library's COVER)
      if (loose) FX.cover(S.t, i, 4, (j, m) => cfPlate(x0 + 2 * i + (j % 2), y + (j >> 1), m, P.mid, P.dim));
    });
  }
  // his letters falling (over your words): the forehead letter trails red sparks (Greg, 2026-12-09: no ring), the
  // sermon's are a duller gold
  for (const a of S.his) for (const p of a.parts) {
    if (!p.alive || !p.vy || p.y >= S2_KB - 0.5) continue;
    cfPlate(p.col, p.y, p.ch, P.bg, a.type === 'sermon' ? FX.rgba(P.money, 0.72) : P.money);
    if (p.r) for (let j = 0; j < 4; j++) {
      const r1 = FX.hs2(Math.floor(S.t / 70), j + p.col);
      cfGlyph(p.col + (r1 - 0.5) * 2.4, p.y - 0.8 - j * 0.55 - r1 * 0.4, '*+·\''[(j + Math.floor(S.t / 90)) % 4], j < 2 ? 'r' : 'd');
    }
  }
  // your letters flying: the ring, and what's left of one after it hits his attack
  if (!out) {
    for (const s of S.shots) cfS2Piece(s.x, s.y, s.ch, s.turn);
    for (const v of S.volleys) for (const l of v.pieces) cfS2Piece(l.x, l.y, l.ch, l.turn);
  }
  cfDrawGrid(O);
}
// over the keyboard: his letters getting into it, and the sparks over everything
function cfDraw2Over(S) {
  const P = cfPal();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const a of S.his) for (const p of a.parts) if (p.alive && p.vy && p.y >= S2_KB - 0.5) cfPlate(p.col, p.y, p.ch, P.bg, P.money);
  for (const fx of st.cf.fx) {
    const a = FX.sparkAlpha(fx);   // (the library's SPARKS)
    if (fx.piece) { cfS2Piece(fx.x, fx.y, fx.piece.ch, fx.piece.turn + (560 - fx.life) * 0.012, a); continue; }
    g.globalAlpha = a; g.fillStyle = fx.col === 'hot' ? cfS2Col('atk') : P[fx.col] || P.money; g.font = cfFont(1);
    g.fillText(fx.ch, fx.x * L.cw, fx.y * L.chh);
    g.globalAlpha = 1;
  }
}
