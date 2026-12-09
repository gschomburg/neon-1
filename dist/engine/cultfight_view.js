// NeoN+1 engine/cultfight_view.js: the cult fight's screen (HELLO WORLD batch 7a): ASHLAR's node opens it (engine/
// wall.js openAshlar), the dev menu too. Stage 0, THE PASSWORD, hands over to stage 1, THE REAPING; losing stage 1 is
// CONNECTION TERMINATED (the G0D fight's, engine/g0dfight.js g0dfFlatline) with b0y's tip, and the stage starts over
// (G0D.exe forgets what it learned in it); winning it shows what you did and JACK OUT (stage 2 comes in batch 7b).
// Like SNEAKERNET it paints its own screen in the game's frame (engine/render.js cfPaint, where a screen draws), so the
// game's menu and overlays land on top. It paints in its own palette (CULT.pal), not the player's. Its keys and taps
// are a layer in the game's input router ('cultfight'). Its rules: engine/cultfight.js; numbers and words:
// data/cultfight.js. Drawing ported from the lab page (dist/lab/cultfight.html).
// Loads after engine/cultfight.js, engine/keyboard.js and engine/g0dfight.js.
'use strict';
NEON_FILES.push(['engine/cultfight_view.js', 'v16.82']);

// ---------- the fight's palette (Greg, 2026-12-09: fixed, like BASIC) ----------
let CF_PALC = null;
function cfPal() {
  if (CF_PALC) return CF_PALC;
  const p = PALETTES[CULT.pal] || PALETTES[DEFAULT_PALETTE];
  CF_PALC = Object.assign({}, p, { boy: CULT.boy });
  if (!p.rep) CF_PALC.rep = p.accent;   // (a palette from before rep: engine/core.js applyPalette)
  return CF_PALC;
}
const cfRgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
const cfHash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };

// ---------- open, a stage, close ----------
// st.cf: { S (the stage's sim), node (ASHLAR's, in a run), dev, seed, tries, known1 (what G0D.exe knew going into
// stage 1: a loss puts it back), box (the done box over stage 0) }
function cfOpen(stage = 0, opts = {}) {
  const run = st.run;
  st.cf = { node: opts.node || null, dev: !!opts.dev, seed: run ? hashStr(run.seed + ':ashlar') : (Math.random() * 4294967296) >>> 0, tries: 0, known1: null, S: null, box: null };
  cfStage(stage);
  showBoard('cultf');
  st.wipe = null;   // (each stage's intro brings it on)
  Sound.bossDrop();
}
function cfStage(ix, known = null) {
  const c = st.cf;
  c.tries++; c.box = null;
  const seed = (c.seed + c.tries * 0x9e3779b9) >>> 0;
  if (ix === 1 && !c.known1) c.known1 = [...new Set([...cfKnownTags(), ...(known || [])])];   // (G0D.exe knows the corps you've beaten, and what it learned in stage 0)
  c.S = ix === 1 ? cfSim1(seed, c.known1) : cfSim0(seed);
  c.S.on = cfOn;
}
function cfStop() { st.cf = null; }
// leave without finishing (the dev's: Esc with no run under it)
function cfLeave() { cfStop(); Sound.ui(); if (st.run) toMap(); else showTitle(); }
const cfUp = () => !!(st.cf && st.mode === 'cultf');

// What the sims say happened: sounds and shakes (the game's voices: engine/sound.js), and the ends.
function cfOn(kind, a) {
  const S = st.cf && st.cf.S;
  switch (kind) {
    case 'key': Sound.benchKey(); break;
    case 'g0dkey': Sound.keyclick(); break;
    case 'step': Sound.tick(); break;
    case 'wrong': Sound.deny(); shakeNo(); break;
    case 'lock': Sound.slotIn(); break;
    case 'miss': Sound.whiff(); break;
    case 'seal': Sound.lineOk(); Sound.whoosh(); break;   // a password: a pair of candles goes out
    case 'open': Sound.fanfare(); break;   // the third: the lock opens
    case 'trap': if (a === 'you') Sound.lineOk(); else Sound.comp(); break;
    case 'shred': Sound.grind(0.5); break;
    case 'fill': Sound.crunch(); break;
    case 'blow': Sound.shatter(); break;
    case 'swarm': Sound.charge(0.9); break;
    case 'burst': Sound.burst(); shake(5, 0.3); break;
    case 'bind': Sound.deckUp(); break;
    case 'bindword': Sound.chipIn(); break;
    case 'slip': Sound.chipDead(); break;
    case 'lost': Sound.powerDown(); break;
    case 'won': if (S && S.stage === 0) cfDone0(); else Sound.bossWin(); break;
    case 'end': if (a === 'lost') cfLost(); else cfWon(); break;
  }
}
// Stage 0 done: what you did, then on to stage 1 (stage 0 is training: no losing it).
function cfDone0() {
  const c = st.cf, s = c.S.stats;
  c.box = { lines: ['THE LOCK OPENS', 'stage 0 done', '', 'words you typed: ' + s.typed, 'G0D.exe typed: ' + s.g0d, 'words missed: ' + s.missed,
    'wrong keys: ' + s.wrong, 'time: ' + cfMmss(c.S.elapsed)], btn: 'O N   T O   S T A G E   1', go: () => { Sound.ui(); cfStage(1, [...c.S.known]); } };
}
// Stage 1 lost: they built G0D. CONNECTION TERMINATED, b0y's tip, and the stage again (the G0D fight's way of losing:
// Greg, 2026-12-09). G0D.exe forgets what it learned in it: the stage starts from what it knew going in (c.known1).
function cfLost() {
  const c = st.cf, tips = CULT_TIPS[c.S.stage] || [];
  const tip = tips.length ? lootWrap('b0y: ' + pickR(tips, Math.random), 34) : [];
  g0dfFlatline(c, 'THEY BUILT G0D', tip, 'stage 1 starts over.', () => { if (st.cf) cfStage(1); }, () => cfCells());
}
// Stage 1 won: G0D.exe is bound to you. Till stage 2 (batch 7b), a panel with what you did and JACK OUT.
function cfWon() {
  const c = st.cf, s = c.S.stats, dev = c.dev, t = cfMmss(c.S.elapsed);
  cfStop();
  openPanel('ASHLAR', (T, B) => {
    T('G0D.exe IS BOUND TO YOU', C.rep);
    T('stage 1 done', C.text);
    T('');
    T('tags you trapped: ' + s.typed, C.mid);
    T('G0D.exe trapped: ' + s.g0d, C.mid);
    T('pieces blown out: ' + s.blown, C.mid);
    T('pieces they added: ' + s.filled, C.mid);
    T('wrong keys: ' + s.wrong, C.mid);
    T('time: ' + t, C.mid);
    T('');
    T('(HIRAM himself, stage 2, goes in here: batch 7b)', C.dim);
    T('');
    if (dev && !st.run) B('[ BACK ]', 'ashout', () => showTitle());
    else if (dev) B('[ BACK ]', 'ashout', () => toMap());
    else B('[ JACK OUT ]', 'ashout', cashOut);
  });
}

// ---------- the clock (engine/render.js frameBody) ----------
// The fight waits under the game's menu, an overlay, CONNECTION TERMINATED and another tab having the game.
function cfTick(now, dt) {
  if (!cfUp() || st.pause || st.dev || st.flatline || TABS.away || overlayTop()) return;
  const c = st.cf;
  if (c.box) return;
  c.S.update(Math.min(100, dt * 1000));
}

// ---------- input: the drawn keys, and a real keyboard ----------
function cfPress(label) {
  const c = st.cf; if (!c) return;
  if (c.box) { if (label === 'ENTER') c.box.go(); return; }
  if (label === 'ENTER') c.S.step(1);
  else if (label === 'DEL') c.S.step(-1);
  else c.S.type(label);
}
// its NeoN+1 (top left) and Esc: the game's menu in a run; the dev's fight with no run: leave
function cfMenu() { if (st.run) togglePause(); else cfLeave(); }
inputLayer({ name: 'cultfight', z: 40, on: () => cfUp() && !st.dev && !menuCover() && !overlayTop() && !st.flatline,
  down: e => {
    const [px, py] = ptXY(e);
    if (py < L.oy + 2 * L.chh && px < L.ox + 8 * L.cw) { cfMenu(); return; }   // NeoN+1 (and a thumb's room around it)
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
    if (k === 'enter') { cfPress('ENTER'); e.preventDefault(); return; }
    if (k === 'backspace') { cfPress('DEL'); e.preventDefault(); return; }
    if (/^[a-z]$/.test(k)) { cfPress(k.toUpperCase()); e.preventDefault(); }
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
// cells come on one by one and glitch (engine/bench.js benchBlock's bulbs). a: its alpha.
function cfChip(x, y, ch, fg, bg, { n = 2, inset = 0, age = 1e9, seed = 0, a = 1 } = {}) {
  g.globalAlpha = a;
  for (let p = 0; p < n * n; p++) {
    const px = p % n, py = Math.floor(p / n);
    if (age < 400 && age < cfHash(p, seed) * 110) continue;
    const inv = age < 260 && cfHash(p + 11, Math.floor(age / 40)) < 0.12;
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
    g.fillStyle = fl ? P.bright : lit ? bg : cfRgba(P.dim, 0.3); g.fillRect(px + 0.5, py + 0.5, w - 0.4, h - 0.4);
    g.fillStyle = fl ? P.bg : lit ? fg : cfRgba(P.mid, 0.4);
    g.fillText(ch, (x + 1.5 * sc) * L.cw, (y + 1.55 * sc) * L.chh);
    g.restore();
  }
}
// the chips' looks, from the fight's palette
const cfLook = () => { const P = cfPal(); return {
  lock: ['#140a26', P.rep],                     // a locked letter: quest purple (engine/mods.js chipOf('quest'))
  open: ['', cfRgba(P.dim, 0.45)],              // an empty slot
  want: [P.money, cfRgba(P.dim, 0.45)],         // the letter this word locks: gold, waiting
  wantF: [P.bg, P.money],                       // ...typed
  N: [P.bright, cfRgba(P.bright, 0.12)],        // a cross word's letter (stage 1's tag look)
  NF: [P.bg, P.accent],                         // typed
  K: [P.danger, cfRgba(P.danger, 0.16)],        // a word G0D.exe knows
  KF: [P.bg, P.danger],                         // G0D.exe typing it
  flash: [P.bg, P.bright], lost: [P.bg, P.danger],
}; };
// The wave when the cursor lands on a word (Greg, 2026-12-07): letter i swells and settles, each a beat after the one
// before. cfPopped(S, i, cx, cy, draw) draws a letter scaled about its middle (cx, cy in cells).
const CF_POP_MS = 200, CF_POP_STEP = 55, CF_POP_UP = 0.35;
function cfPopped(S, i, cx, cy, draw) {
  const k = (S.t - S.focusT - i * CF_POP_STEP) / CF_POP_MS, sc = k >= 0 && k < 1 ? 1 + CF_POP_UP * Math.sin(Math.PI * k) : 1;
  if (sc === 1) { draw(); return; }
  g.save(); g.translate(cx * L.cw, cy * L.chh); g.scale(sc, sc); g.translate(-cx * L.cw, -cy * L.chh); draw(); g.restore();
}
// A box over the fight (a password solved, stage 0 done): a NEON box in the frame. btn: its one button (ENTER too).
// Hits go in absolute pixels.
function cfBox(O, lines, btn, live) {
  const w = Math.max(26, ...lines.map(l => l.length + 4), btn ? btn.length + 8 : 0), h = lines.length + (btn ? 6 : 2);
  const x0 = Math.floor((CF_W - w) / 2), y0 = Math.max(8, Math.floor((CF_ROWS - 8 - h) / 2));
  for (let y = y0; y < y0 + h; y++) {
    const top = y === y0, bot = y === y0 + h - 1;
    cfTxt(O, x0, y, top ? '╔' + '═'.repeat(w - 2) + '╗' : bot ? '╚' + '═'.repeat(w - 2) + '╝' : '║' + ' '.repeat(w - 2) + '║', 'm', true);
  }
  lines.forEach((l, i) => cfTxt(O, x0 + Math.floor((w - l.length) / 2), y0 + 1 + i, l, i === 0 ? 'b' : i === 1 ? 'p' : 't'));
  if (!btn) return;
  const bw = btn.length + 4, bx = x0 + Math.floor((w - bw) / 2), by = y0 + lines.length + 2;
  cfTxt(O, bx, by, '┌' + '─'.repeat(bw - 2) + '┐', 'a'); cfTxt(O, bx, by + 1, '│ ' + btn + ' │', 'a'); cfTxt(O, bx, by + 2, '└' + '─'.repeat(bw - 2) + '┘', 'a');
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
  if (S.stage === 1) cfDraw1(S, G, O); else cfDraw0(S, G, O);
  const box = c.box ? { lines: c.box.lines, btn: c.box.btn } : S.box ? { lines: S.box.lines } : null;
  if (box) { cfBox(O, box.lines, box.btn, live); cfDrawGrid(O); }
  g.restore();
  cfLastGrid = [G, O];
  // the keyboard: the game's (engine/keyboard.js), 3 rows, no counts, its keys flashing as you and G0D.exe type
  const K = kbGeom(false, false), hint = !box ? S.hint() : null;
  kbDraw({ top: K.top, live: live && !box, numbers: false, counts: false, pal: P, hint,
    look: ch => { const f = S.keys[ch]; return f ? (f.who === 'you' ? { fg: P.bg, bg: P.accent } : { fg: P.bg, bg: P.danger }) : null; },
    del: () => cfPress('DEL'), enter: { label: 'ENTER', onTap: () => cfPress('ENTER') } });
}
// the screen's characters as the game's cells (pixels), for the fall-out when you lose (engine/effects.js fallOut)
function cfCells() {
  const out = [], P = cfPal();
  if (!cfLastGrid) return out;
  for (const G of cfLastGrid) for (let y = 0; y < CF_ROWS; y++) for (let x = 0; x < CF_W; x++) {
    const ch = G.ch[y][x]; if (ch === ' ') continue;
    out.push({ ch, x: L.ox + cfPx(x), y: L.oy + cfPy(y), col: P[(CF_KIND[G.k[y][x]] || CF_KIND.t)[0]] });
  }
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
    const h = Math.floor(cfHash(x, y) * 19);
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
  // a missed word's letters go in w.order: letter i is gone once its place in the order is passed
  const broken = (w, i) => w.state === 'break' && w.order.indexOf(i) < Math.floor(w.t / CULT.fadeMs * w.text.length);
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
    const y = CF_FIELD0 + (CF_FIELD1 + 2 - CF_FIELD0) * cfEaseOut(Math.min(1, S.phaseT / CF_INTRO0_MS));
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
    const h = Math.floor(cfHash(x, y) * 29);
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
  const intro = S.phase === 'intro' ? cfEaseOut(Math.min(1, S.phaseT / CF_INTRO1_MS)) : 1;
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
    [...sh.tag].forEach((c, i) => cfTxt(G, 16 + i, 3, p > 0.2 + 0.22 * i ? '▓▒░'[Math.floor(cfHash(f, i) * 3)] : c, sh.trapped ? tk : 'r'));
    if (p > 0.35) for (let i = 0; i < 4; i++) cfTxt(G, 14 + Math.floor(cfHash(f, i + 7) * 7), 2 + Math.floor(cfHash(f, i + 13) * 3), '░▒·'[i % 3], sh.trapped ? tk : 'm');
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
    const q = cfEaseOut(Math.min(1, fly.t / CF_SHOW_MS)), tx = 22 + fly.gi * 4 + fly.ci % 3, ty = 2 + Math.floor(fly.ci / 3);
    cfPlate(17 + (tx - 17) * q, 4 + (ty - 4) * q, '▪', P.danger, null);
  }
  // the corps: their tags, a fraction of a cell at a time. A corrupted tag hides its letters some of the time
  // (CULT.s1Hide), behind a faint red plate; a fast one has a ».
  for (const c of S.cult) {
    const [cx, cy1] = S.at(c), cy = cy1 - (c.hop ? 1.1 * Math.sin(Math.PI * Math.min(1, c.t / c.dur)) : 0);
    const known = S.known.has(c.tag) && !c.corrupt, g0n = S.g0d && S.g0d.c === c ? S.g0d.n : 0;
    [...c.tag].forEach((ch, i) => {
      const hide = c.corrupt && !c.trapped && i >= c.typed && cfHash(Math.floor(S.t / 170) + c.id * 3.1, i) * 100 < CULT.s1Hide;
      let look = c.trapped ? [P.bg, trapCol] : i < g0n ? lk.KF : known ? lk.K : i < c.typed ? lk.NF : lk.N;
      if (c.corrupt && !c.trapped && i >= c.typed) look = [look[0], cfRgba(P.danger, 0.18)];
      const dr = () => cfPlate(cx - 1 + i, cy, hide ? '▓▒░'[Math.floor(cfHash(S.t / 90, c.id + i) * 3)] : ch, look[0], look[1]);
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
  // tags the burst knocked off: they tumble, letters scattering a little, and fade
  for (const k of S.falling) {
    g.globalAlpha = Math.max(0, 1 - k.t / 1400);
    [...k.tag].forEach((ch, i) => cfPlate(k.x - 1 + i + k.spin * (i - 1) * k.t / 900, k.y + k.spin * (i - 1) * k.t / 1200, ch, P.bg, trapCol));
    g.globalAlpha = 1;
  }
  // the swarm gathering in the middle: a knot of noise that grows, then bursts
  if (S.swarm) {
    const k = S.swarm.t / S.swarmMs, [sx, sy] = S.swarmAt, n = 3 + Math.floor(k * 14);
    for (let i = 0; i < n; i++) {
      const a = cfHash(f, i) * Math.PI * 2, r = cfHash(f, i + 40) * (0.6 + k * 2.4);
      cfGlyph(sx + Math.cos(a) * r * 1.6, sy + Math.sin(a) * r, '░▒▓'[Math.floor(cfHash(f, i + 80) * 3)], f % 2 ? 'r' : 'm');
    }
  }
  cfDrawGrid(O);
}
