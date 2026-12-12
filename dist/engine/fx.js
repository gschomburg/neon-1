// NeoN+1 engine/fx.js: the effects library (docs/EFFECTS.md). The shared building blocks (one hash, beats, picking,
// easing, colors) and the named effects built on them. Their settings are data/fx.js (FX_LOOKS).
// Needs engine/core.js (mixHex, C) and data/fx.js first. Used by the cutscene strips (engine/cutscene.js buildStrip),
// corrupted loot names (data/mods.js glitchName), G0D's mold glitch (engine/g0d.js), G0D's eyes (the title:
// engine/scene.js; the eyes transition: engine/effects.js), the chimeras' looks (the dev screen: engine/dev.js
// openChimeraFx), and HELLO WORLD's cult fight, the WORKBENCH's bulbs and THE KILN (LIGHT-UP and the rest).
// (Particles, shakes and flashes are engine/effects.js: they work in pixels, not cells.)
'use strict';
NEON_FILES.push(['engine/fx.js', 'v16.99']);

const FX = (() => {
  // ---------- building blocks ----------
  // The one hash: a steady 0-1 for (x, y, z). Put a time step in z for something that changes every so often.
  const hash = (x, y, z = 0) => ((((x + 11) * 73856093) ^ ((y + 7) * 19349663) ^ ((z + 3) * 83492791)) >>> 0) % 1000 / 1000;
  const pick = (set, h) => set[Math.floor(h * set.length)];
  const step = (now, ms) => Math.floor(now / ms);                                    // a number that ticks every ms
  const cycle = (set, now, ms, off = 0) => set[(step(now, ms) + off) % set.length];   // a mark that cycles through set
  const clamp01 = v => Math.min(1, Math.max(0, v));
  const easeOut = k => 1 - Math.pow(1 - k, 3);
  // A color: '#hex', a palette name (C.*), or 'ink:<hacker id>' for a hacker's ink.
  const col = c => c && c[0] === '#' ? c : c && c.startsWith('ink:') ? hkInk(c.slice(4)) : C[c] || C.text;
  // A look: the named settings, with a place's own over them (true = as they are).
  const look = (name, over) => over && typeof over === 'object' ? Object.assign({}, FX_LOOKS[name], over) : FX_LOOKS[name];

  // ---------- the ticker: one line for text that doesn't fit (CLAUDE.md "Screen space") ----------
  // A beat on the start, then it scrolls a character every `ms`, around and around. t0: when it started showing.
  // Used by the UPLINK's rows (engine/runend.js), the tray's gear tips (engine/tray.js) and the map's node card.
  const TICK = { beat: 900, ms: 140 };
  function ticker(text, w, t0, now, gap = 5) {
    if (text.length <= w) return text;
    const full = text + ' '.repeat(gap), o = Math.max(0, Math.floor((now - t0 - TICK.beat) / TICK.ms)) % full.length;
    return (full + full).slice(o, o + w);
  }
  // A ticker that starts over when its text does: slot names the place on screen (one ticker each), key what it shows
  // there now (a new key: a beat, then it scrolls from the start). The tray's tips, the map's node card, a panel's tipLine.
  const TICK_AT = {};
  function tickerFor(slot, key, text, w, now, gap = 5) {
    const t = TICK_AT[slot] && TICK_AT[slot].key === key ? TICK_AT[slot] : (TICK_AT[slot] = { key, t0: now });
    return ticker(text, w, t.t0, now, gap);
  }
  // Lines that take turns on one row: each up for `hold` ms, or until its ticker has gone round once (a long one).
  // Says { text, k } for now (k: which line).
  function swapLines(lines, w, t0, now, hold = 2600) {
    if (lines.length < 2) return { text: ticker(lines[0] || '', w, t0, now), k: 0 };
    const dur = s => s.length <= w ? hold : TICK.beat + (s.length + 5) * TICK.ms;
    const total = lines.reduce((a, s) => a + dur(s), 0);
    let t = (now - t0) % total, k = 0;
    while (t >= dur(lines[k])) { t -= dur(lines[k]); k++; }
    return { text: ticker(lines[k], w, now - t, now), k };
  }

  // ---------- smooth noise and the mask ----------
  // Value noise: smooth blobs (0-1) instead of one random number per cell. noise1: the same along one line (time).
  const smooth = t => t * t * (3 - 2 * t);   // (smoothstep, 0-1: shared as FX.smooth)
  function noise2(x, y, z = 0) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = smooth(x - xi), yf = smooth(y - yi);
    const a = hash(xi, yi, z), b = hash(xi + 1, yi, z), c = hash(xi, yi + 1, z), d = hash(xi + 1, yi + 1, z);
    const top = a + (b - a) * xf, bot = c + (d - c) * xf;
    return top + (bot - top) * yf;
  }
  const noise1 = (t, z = 0) => { const i = Math.floor(t), f = smooth(t - i), a = hash(i, 0, z + 31), b = hash(i + 1, 0, z + 31); return a + (b - a) * f; };
  // THE MASK (data/fx.js mask): where an effect sits, and how strongly. A cell's strength (0-1) at (X, Y), in the
  // content's own coordinates (so it rides along with scrolling). W = FX.look('mask', ...): rect [x, y, w, h] (none = all
  // of it), scale (blob size, cells), drift [x, y] (cells a second), density (how much is covered) swinging up and down
  // by `swing` over about swingMs, soft (the edge fade), strength (the most it gets), fade (ms to come in, from t = 0).
  function mask(W, X, Y, now, t = Infinity) {
    if (W.rect) { const [rx, ry, rw, rh] = W.rect; if (X < rx || Y < ry || X >= rx + rw || Y >= ry + rh) return 0; }
    const s = Math.max(0.5, W.scale), sec = now / 1000;
    const v = noise2((X + W.drift[0] * sec) / s, (Y + W.drift[1] * sec) * 2 / s, W.seed);   // (cells are twice as tall as wide: blobs come out round)
    const d = W.density + W.swing * (noise1(now / W.swingMs, W.seed) * 2 - 1);
    const k = W.soft > 0 ? clamp01((d - v) / W.soft) : v < d ? 1 : 0;
    return k * W.strength * (W.fade > 0 ? clamp01(t / W.fade) : 1);
  }
  const where = over => look('mask', over === true ? null : over);   // a place's `where` settings over the mask's

  // ---------- drawing in ----------
  // When a mark lands, 0-1 of the draw-in: by its row (rel: 0 top, 1 bottom; from: 'top' or 'bottom'), plus jitter.
  const order = (rel, from, X, Y) => FX_LOOKS.reveal.pos * (from === 'top' ? rel : 1 - rel) + FX_LOOKS.reveal.jitter * hash(X, Y);
  const orderRow = (rel, from) => FX_LOOKS.reveal.pos * (from === 'top' ? rel : 1 - rel);   // (a row's earliest mark)
  // A cell { ch, ink, X, Y } at draw-in progress p: false = not in yet. fl / gl = the flicker / glitch looks, or null.
  function reveal(c, p, ord, fl, gl, now) {
    if (p >= 1) return true;
    if (p < ord) return false;
    const fresh = p - ord;
    if (fl && fresh < fl.window && hash(c.X, c.Y, step(now, fl.ms)) < fl.share) return false;
    if (gl && fresh < gl.window) { c.ch = pick(gl.set, hash(c.X, c.Y, step(now, gl.ms))); c.ink = col(gl.col); }
    else if (fresh < FX_LOOKS.reveal.flash) c.ink = col(FX_LOOKS.reveal.flashCol);
    return true;
  }
  const boxIn = (p, r, now) => p < 1 ? (hash(r, 1, step(now, FX_LOOKS.reveal.boxMs)) < p ? 1 : 0) : 1;   // a logo's color block, row r

  // ---------- riding on a mask (an effect's `where`) ----------
  // Each takes a cell { ch, ink, X, Y } and its mask strength s (0-1). GLITCH: it swaps to a glitch mark now and then
  // (rate x s of the windows). FLICKER: it blinks off (share x s). TINT: its color pulls toward col (amount x s).
  function glitchOn(c, G, s, now) {
    if (s > 0 && hash(c.X, c.Y, step(now, G.ms) + 77) < s * G.rate) { c.ch = pick(G.set, hash(c.X, c.Y, step(now, G.ms))); c.ink = col(G.col); }
  }
  const flickerOff = (c, F, s, now) => s > 0 && hash(c.X, c.Y, step(now, F.ms) + 91) < s * F.share;
  function tint(c, T, s) { if (s > 0) c.ink = mixHex(c.ink.length === 7 ? c.ink : C.text, col(T.col), clamp01(s * T.amount)); }
  // Any of those over a list of screen cells ({ ch, cx, cy, col }): a new list. over = that effect's settings, with
  // `where` for its mask; origin [x, y] = where the content's (0, 0) is on screen now (so the mask scrolls with it);
  // t = ms since it started (for the mask's fade).
  function apply(cells, name, over, now = performance.now(), t = Infinity, origin = [0, 0]) {
    const E = look(name, over), W = where(E.where || true);
    return cells.map(c => {
      const s = mask(W, c.cx - origin[0], c.cy - origin[1], now, t);
      if (s <= 0) return c;
      const cell = { ch: c.ch, ink: c.col, X: Math.round(c.cx - origin[0]), Y: Math.round(c.cy - origin[1]) };
      if (name === 'flicker') return flickerOff(cell, E, s, now) ? Object.assign({}, c, { ch: ' ' }) : c;
      if (name === 'glitch') glitchOn(cell, E, s, now); else if (name === 'tint') tint(cell, E, s);
      return Object.assign({}, c, { ch: cell.ch, col: cell.ink });
    });
  }

  // ---------- on and off ----------
  // BLINK: the mark to show for match position i right now, or null.
  function blink(B, now, i) {
    const per = B.every, n = step(now, per), ph = now % per - hash(n, 9) * per * B.drift, ms = B.ms;
    return (ph >= 0 && ph < ms) || (hash(n, 4) < B.twice && ph >= ms * 2 && ph < ms * 3) ? B.to[i] : null;
  }
  // CUE: `since` = ms since its word typed in. false = hidden this frame. (cc, r: the mark's place in its row, for the swap.)
  function cue(c, Q, since, now, cc, r) {
    if (!(since >= 0)) return false;
    c.ink = col(Q.col);
    if (since < Q.glitchMs) {
      if (hash(c.X, c.Y, step(now, Q.hideMs)) < Q.hide) return false;
      if (hash(c.X, c.Y, step(now, Q.swapMs)) < Q.swap) c.ch = pick(Q.set, hash(cc, r, step(now, Q.swapMs)));
    } else if (hash(0, 0, step(now, Q.every)) < Q.share && step(now, Q.flickMs) % 3 === 0) return false;
    return true;
  }
  // LIGHTS: a light mark goes on and off, or breathes.
  function lights(c, Lt, now) {
    if (!Lt.ch.includes(c.ch)) return;
    const h = hash(c.Y, c.X), lit = col(Lt.col), lv = Lt.level, [b0, b1] = Lt.breathe;
    if (Lt.pulse && h < Lt.pulse) c.ink = mixHex(C.dim, lit, (b0 + b1 * (0.5 + 0.5 * Math.sin(now / Lt.period * 6.283 + h * 40))) * lv);
    else if (hash(c.X, c.Y, Math.floor((now + h * Lt.rate) / Lt.rate)) >= Lt.off) c.ink = mixHex(C.dim, lit, lv);
    else { c.ink = C.dim; if (Lt.offCh) c.ch = Lt.offCh; }
  }
  // EMBER: one mark glows up now and then.
  function ember(c, E, now) {
    const ph = (now + 1000 * hash(c.X, c.Y)) % E.every;
    if (ph < E.ms) c.ink = mixHex(c.ink.length === 7 ? c.ink : C.text, col(E.col), Math.sin(Math.PI * ph / E.ms));
  }
  // SPIN: the mark for row r right now.
  const spin = (S, now, r) => cycle(S.set, now, S.ms, r);

  // ---------- light ----------
  // GLOW: null before it's on; else { G, k: its stutter (1 = full) } for glowCone / glowCell / the wash.
  function glow(G, now, t, dur) {
    if (!G || !(t > dur * G.after)) return null;
    return { G, k: hash(1, 2, step(now, G.flickMs)) < G.flickShare ? G.dimTo : 1 };
  }
  function glowCone(g, X, Y) {   // 0-1: how lit (X, Y) is
    if (!g) return 0;
    const G = g.G, d = Y - G.y;
    if (d < 1 || d > G.rows || Math.abs(X - G.x) > d * G.spread) return 0;
    return (1 - (d - 1) / G.rows) * g.k;
  }
  function glowCell(c, g) {
    const G = g.G;
    if (c.X === G.x && c.Y === G.y) { c.ink = mixHex(C.bright, col(G.col), G.srcMix * g.k + G.srcBase); return; }
    const k = glowCone(g, c.X, c.Y);
    if (k > 0) c.ink = mixHex(c.ink, mixHex(C.bright, col(G.col), G.srcMix), G.lit * k);
  }
  // The wash: calls wash(X0, Y, w, color, alpha) for each row of the cone.
  function glowWash(g, wash) {
    const G = g.G;
    for (let d = 1; d <= G.rows; d++) {
      const half = Math.round(d * G.spread);
      wash(G.x - half, G.y + d, half * 2 + 1, col(G.col), G.alpha * (1 - (d - 1) / G.rows) * g.k);
    }
  }

  // ---------- noise ----------
  // TEAR: -1, 0 or 1: how far row r jumps right now.
  function tear(T, now, r) {
    const k = step(now, T.every);
    return now % T.every < T.ms && hash(k, r, 2) < T.share ? (hash(k, r, 4) < 0.5 ? -1 : 1) : 0;
  }
  // SWAP: true while the swap window is open.
  const swapOn = (S, now) => now % S.every < S.ms && hash(step(now, S.every), 11) < S.share;
  // BURST: this window's cluster in an area (x, y, w, h), or null. burstCh: the noise mark at (X, Y), or null.
  function burst(B, now, x, y, w, h) {
    if (now % B.every >= B.ms) return null;
    const k = step(now, B.every);
    return { B, k, bx: x + hash(k, 5) * w, by: y + hash(k, 6) * h, rad: B.size[0] + hash(k, 7) * B.size[1] };
  }
  function burstCh(b, X, Y) {
    if (!b || Math.hypot((X - b.bx) / 2, Y - b.by) >= b.rad || hash(X * 13 + Y * 7, b.k) <= b.B.gaps) return null;
    return pick(b.B.set, hash(X + Y, b.k));
  }
  // TICS on a block of text rows (a hacker's logo: the rival card, the death screen). T = FX.look('tics', ...): { swap,
  // col, tear, burst }. Gives each row's { tear: cells to shift it, marks: [[i, ch, ink]] to draw over it right now }.
  // (The cutscenes do the same per cell in buildStrip, engine/quests.js: keep the two alike.)
  function tics(rows, T, now) {
    const w = Math.max(0, ...rows.map(r => r.length)), ink = col(T.col), TR = look('tear', T.tear);
    const b = burst(look('burst', T.burst), now, 0, 0, w, rows.length), sw = T.swap && swapOn(FX_LOOKS.swap, now);
    return rows.map((row, r) => {
      const marks = [];
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ' ') continue;
        let ch = null;
        if (sw) { const p = T.swap.find(s => s[0] === row[i]); if (p) ch = p[1]; }
        ch = burstCh(b, i, r) || ch;
        if (ch) marks.push([i, ch, ink]);
      }
      return { tear: tear(TR, now, r), marks };
    });
  }
  // Draws a row with its tics: the plain marks, then the changed ones over the gaps left for them.
  function putTics(put, x, y, text, tk, fg, own = 'hud', bold = true) {
    if (!tk) return put(x, y, text, fg, own, bold);
    const s = [...text];
    for (const [i] of tk.marks) if (i < s.length) s[i] = ' ';
    put(x + tk.tear, y, s.join(''), fg, own, bold);
    for (const [i, ch, ink] of tk.marks) if (i < text.length) put(x + tk.tear + i, y, ch, ink, own, bold);
  }
  // A burst over any list of screen cells ({ ch, cx, cy, col }): a new list, the ones in it swapped to noise.
  function burstCells(cells, B, now, x, y, w, h) {
    const b = burst(B, now, x, y, w, h);
    if (!b) return cells;
    const ink = col(B.col);
    return cells.map(c => { const ch = burstCh(b, c.cx, c.cy); return ch ? Object.assign({}, c, { ch, col: ink }) : c; });
  }

  // ---------- drifting things ----------
  // SMOKE: calls put(X, Y, ch, ink) for each puff (X may be fractional).
  function smoke(S, now, put) {
    for (let n = step(now, S.every); n * S.every > now - S.life; n--) {
      const age = (now - n * S.every) / S.life;
      if (age < 0 || age > 1) continue;
      const X = S.x + S.dx * age + Math.sin(n * 1.7 + age * 6) * S.wobble, Y = Math.round(S.y + S.dy * age);
      put(X, Y, age < 0.18 ? (n % 2 ? '"' : '~') : age < 0.6 ? '~' : age < 0.85 ? '-' : '.', mixHex(C.mid, C.bg, age * S.fade));
    }
  }
  // FOG: rows of dots and colons, w wide, for rows f.rows[0]..f.rows[1].
  function fogRows(f, now, w) {
    const off = Math.floor(now / 1000 * f.drift), out = [];
    for (let y = f.rows[0]; y <= f.rows[1]; y++) {
      let s = '';
      for (let x = 0; x < w; x++) { const v = hash(x + off, y, 5); s += v < f.density * f.colons ? ':' : v < f.density ? '.' : ' '; }
      out.push(s);
    }
    return out;
  }

  // ---------- text ----------
  // GARBLE: one of a few versions of a line, some letters glitched, a little different every moment.
  function garble(alts, seed = 0, G = FX_LOOKS.garble, now = performance.now()) {
    const f = step(now, G.ms), base = alts[Math.floor(now / G.swapMs + seed) % alts.length];
    let out = '';
    for (let i = 0; i < base.length; i++) out += base[i] !== ' ' && hash(i, f, seed) < G.share ? pick(G.set, hash(i, f, seed + 50)) : base[i];
    return out;
  }

  // DECRYPT: a line as ciphertext, `k` of its letters (0-1, each in its own order) already clear. The rest churn through
  // D.set: slowly at rest (idleMs), fast while it's decoding (fast: ms). seed: one per line (seedOf), so each scrambles its own way.
  function decrypt(text, k, seed = 0, now = performance.now(), fast = false, D = FX_LOOKS.decrypt) {
    const churn = step(now, fast ? D.ms : D.idleMs);
    let out = '';
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      out += ch === ' ' || hash(i, seed, 7) < k ? ch : pick(D.set, hash(i, seed, churn));
    }
    return out;
  }
  // A steady number for a string (a codex key): decrypt's seed.
  const seedOf = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; };

  // ---------- chimeras (LIMBO's corps and the cult fight: docs/quests/hello_world.md "HELLO WORLD"; data/fx.js splice, mixname, iconmix) ----------
  // Each is made of 2 or 3 corps (its parts), and draws from the time and its seed alone, so a chimera looks the same
  // wherever it shows. A part's index (k) comes back with each mark, for the caller to color it in that corp's colors;
  // k = -1 is a glitch mark (the effect's col).
  // A window that's open now: once an `every` (each j at its own time), for `ms`, `share` of the windows.
  const winOn = (every, ms, share, now, seed, j) => {
    const t = now + hash(seed, j, 409) * every;
    return t % every < ms && hash(seed, j, step(t, every) + 410) < share;
  };
  // SPLICE: a logo cut from its parts' logos (arts: their rows): H rows (the tallest of them), in bands top to bottom,
  // a band a part, each part's logo stretched to H rows and centered in the widest. Now and then (S.every, S.ms) a
  // band shows another part (`swap`), a seam slips a row (`slip`), a row tears a cell sideways (`tear`); the rows by a
  // seam glitch `rate` of the time (a new mark every glitchMs). Calls put(x, y, ch, k) for each mark. Says { w, h }.
  function splice(arts, S, now, seed, put) {
    const n = arts.length;
    if (!n) return { w: 0, h: 0 };
    const H = Math.max(...arts.map(a => a.length)), W = Math.max(...arts.map(a => Math.max(0, ...a.map(l => l.length))));
    const cuts = [0];
    for (let b = 1; b < n; b++) {
      let c = Math.round(H * b / n + hash(seed, b, 401) - 0.5);
      if (winOn(S.every, S.ms, S.slip, now, seed, 20 + b)) c += hash(seed, b, step(now, S.every) + 402) < 0.5 ? -1 : 1;
      cuts.push(Math.max(cuts[b - 1] + 1, Math.min(H - (n - b), c)));
    }
    cuts.push(H);
    const g = step(now, S.glitchMs);
    for (let b = 0; b < n; b++) {
      const k0 = winOn(S.every, S.ms, S.swap, now, seed, b) ? (b + 1 + Math.floor(hash(seed, b, step(now, S.every) + 403) * (n - 1))) % n : b;
      for (let y = cuts[b]; y < cuts[b + 1]; y++) {
        const art = arts[k0], row = art[Math.min(art.length - 1, Math.floor(y * art.length / H))] || '';
        const x0 = Math.floor((W - Math.max(0, ...art.map(l => l.length))) / 2);
        const tr = winOn(S.every, S.ms, S.tear, now, seed, 40 + y) ? (hash(seed, y, step(now, S.every) + 404) < 0.5 ? -1 : 1) : 0;
        const seam = (b > 0 && y === cuts[b]) || (b < n - 1 && y === cuts[b + 1] - 1);
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ' ') continue;
          const gl = seam && hash(i, y, g + seed) < S.rate;
          put(x0 + i + tr, y, gl ? pick(S.set, hash(i, y, g + seed + 1)) : row[i], gl ? -1 : k0);
        }
      }
    }
    return { w: W, h: H };
  }
  // MASH: a chimera's name from its parts' names (each name's first word): the front of the first, the middle of any
  // between, the back of the last, cut at seeded spots; 15 letters at most (CLAUDE.md: the longest name that fits).
  function mash(names, seed) {
    const ws = names.map(s => String(s).split(/\s+/)[0].replace(/[^A-Za-z0-9]/g, '').toUpperCase()).filter(Boolean);
    if (ws.length < 2) return (ws[0] || '').slice(0, 15);
    let out = '';
    ws.forEach((w, i) => {
      const a = i === 0 ? 0 : Math.min(w.length - 1, Math.floor(w.length * (0.25 + 0.3 * hash(seed, i, 411))));
      const b = i === ws.length - 1 ? w.length : Math.max(a + 2, Math.ceil(w.length * (0.35 + 0.3 * hash(seed, i, 412))));
      out += w.slice(a, b);
    });
    return out.slice(0, 15);
  }
  // MIXNAME: a mashed name that won't hold still: each letter, now and then (M.every, M.ms, `swap` of the windows),
  // turns into the letter at that spot in one of its parts' names; `glitch` of them are glitch marks (a new one every
  // glitchMs). Says [[ch, k]] a letter (k: the part it came from, -1 a glitch mark, null as it is).
  function mixName(base, names, M, now, seed) {
    const ws = names.map(s => String(s).toUpperCase()), g = step(now, M.glitchMs), out = [];
    for (let i = 0; i < base.length; i++) {
      const ch = base[i];
      if (ch === ' ') { out.push([ch, null]); continue; }
      if (hash(i, seed, g + 413) < M.glitch) { out.push([pick(M.set, hash(i, seed, g + 414)), -1]); continue; }
      if (ws.length && winOn(M.every, M.ms, M.swap, now, seed, 60 + i)) {
        const k = Math.floor(hash(seed, i, step(now, M.every) + 415) * ws.length), w = ws[k];
        const c = w[Math.floor(i * w.length / Math.max(1, base.length))];
        if (c && c !== ' ') { out.push([c, k]); continue; }
      }
      out.push([ch, null]);
    }
    return out;
  }
  // ICONMIX: a chimera's map code (3 letters): each letter steps through its parts' codes, a part every `cycle` ms
  // (each letter on its own clock, so the code is never one corp's for long), and now and then (I.every, I.ms, `swap`)
  // jumps to another; `glitch` of them are marks from I.set (digits: the map's own marks, [ ] $ ? ! ~ & >, mean other
  // things), a new one every glitchMs. The chip behind each letter is garbled too: any of `pool` colors, a new one
  // every bgMs. Says [[ch, k, b]] a letter: k its part (for its colors; -1 a glitch mark), b its background (0 to
  // pool - 1, for the caller's list of colors).
  function iconMix(codes, I, now, seed, pool = 1) {
    const n = codes.length, g = step(now, I.glitchMs), out = [];
    for (let i = 0; i < 3; i++) {
      let k = (i + step(now + hash(seed, i, 419) * I.cycle, I.cycle)) % n;
      if (n > 1 && winOn(I.every, I.ms, I.swap, now, seed, 80 + i)) k = (k + 1 + Math.floor(hash(seed, i, step(now, I.every) + 416) * (n - 1))) % n;
      const b = Math.floor(hash(seed, i, step(now + hash(seed, i, 420) * I.bgMs, I.bgMs) + 421) * pool);
      if (hash(i, seed, g + 417) < I.glitch) out.push([pick(I.set, hash(i, seed, g + 418)), -1, b]);
      else out.push([(codes[k] || '???')[i] || '?', k, b]);
    }
    return out;
  }

  // ---------- G0D's eyes (data/fx.js eyes, eyewipe) ----------
  // The eyes, small to big: open and shut rows, and the pupil (its row, its middle column, how far it can look, its mark).
  // The small one can't look sideways: its pupil swaps marks instead.
  const EYE_ART = {
    small: { open: ['( )'], shut: ['(-)'], py: 0, px: 1, range: 0, pupil: 'o', glance: 'o@O' },
    mid: { open: ['(   )'], shut: ['(---)'], py: 0, px: 2, range: 1, pupil: 'o' },
    big: { open: ['.-~~~-.', '(     )', "'-~~~-'"], shut: ['.-~~~-.', '(-----)', "'-~~~-'"], py: 1, px: 3, range: 2, pupil: '@' },
  };
  const eyeSize = kind => { const A = EYE_ART[kind]; return [A.open[0].length, A.open.length]; };
  // One eye's marks right now: [{ x, y, ch, col, bold }] (x, y from its top-left). e = { kind, t0, life, seed, still }:
  // it glitches in over E.inMs (each cell settling on its own), looks around (not when still) and blinks, glitches now
  // and then, and glitches out over the last E.outMs. Nothing before t0 or after t0 + life.
  function eyeMarks(e, E, now) {
    const age = now - e.t0;
    if (!(age >= 0 && age <= e.life)) return [];
    const A = EYE_ART[e.kind], s = e.seed, red = col(E.col), rim = mixHex(C.bg, red, E.rim), left = e.life - age;
    const live = age > E.inMs && left > E.outMs;
    const shut = live && (age + hash(s, 41) * E.blinkEvery) % E.blinkEvery < E.blinkMs;
    const g = step(age, E.look), look = e.still || hash(g, s, 43) < 0.4 ? 0 : Math.round((hash(g, s, 44) * 2 - 1) * A.range);
    const pupil = A.glance && !e.still && hash(g, s, 45) < 0.5 ? pick(A.glance, hash(g, s, 46)) : A.pupil;
    const rows = shut ? A.shut : A.open, out = [];
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      const inAt = hash(x, y, s + 51) * E.inMs, outAt = hash(x, y, s + 52) * E.outMs;
      if (age < inAt * 0.4 || left < outAt * 0.4) return;   // not in yet / gone already
      const noisy = age < inAt || left < outAt || hash(x, y, step(now, E.ms) + s) < E.glitch;
      const eye = !shut && y === A.py && x === A.px + look;
      if (noisy) out.push({ x, y, ch: pick(E.set, hash(x, y, step(now, E.ms) + s + 7)), col: red, bold: false });
      else if (eye) out.push({ x, y, ch: pupil, col: red, bold: true });
      else if (ch !== ' ') out.push({ x, y, ch, col: rim, bold: false });
    }));
    return out;
  }
  // Eyes coming and going in an area (x, y, w, h), only where free(x, y, w, h) says the spot is clear. A slot comes up
  // every E.every ms; `share` of them get an eye, of `big` / `mid` / small size, living life[0] + up to life[1] ms; each
  // tries a few spots. Older eyes keep their spots. `anywhere` of them skip free() and land on anything (the UI too).
  // Calls put(x, y, ch, col, bold) for every mark, and cover(x, y, w, h) for an eye on top of things (clear under it).
  function eyes(E, now, x0, y0, w, h, free, put, cover) {
    if (typeof reduced === 'function' && reduced()) return;   // (reduced motion: no eyes)
    const maxLife = E.life[0] + E.life[1], taken = [];
    for (let n = step(now - maxLife, E.every) - 1; n <= step(now, E.every); n++) {
      if (hash(n, 21, E.seed) >= E.share) continue;
      const t0 = (n + hash(n, 22, E.seed)) * E.every, life = E.life[0] + hash(n, 23, E.seed) * E.life[1];
      if (now < t0 || now > t0 + life) continue;
      const over = hash(n, 47, E.seed) < (E.anywhere || 0), k = hash(n, 24, E.seed), kind = k < E.big ? 'big' : k < E.big + E.mid ? 'mid' : 'small', [ew, eh] = eyeSize(kind);
      for (let tr = 0; tr < 6; tr++) {
        const x = x0 + Math.floor(hash(n, 25 + tr, E.seed) * (w - ew + 1)), y = y0 + Math.floor(hash(n, 35 + tr, E.seed) * (h - eh + 1));
        if (taken.some(([tx, ty, tw, th]) => x < tx + tw + 1 && tx < x + ew + 1 && y < ty + th && ty < y + eh)) continue;
        if (!over && !free(x - 1, y - 1, ew + 2, eh + 2)) continue;   // (a clear ring around it, so it sits in empty space)
        taken.push([x, y, ew, eh]);
        const marks = eyeMarks({ kind, t0, life, seed: n }, E, now);
        if (over && marks.length && cover) cover(x, y, ew, eh);
        for (const m of marks) put(x + m.x, y + m.y, m.ch, m.col, m.bold);
        break;
      }
    }
  }
  // Eyes over a list of screen cells ({ ch, cx, cy }) in an area: a new list, the eyes added (own 'fx') and anything
  // under an `anywhere` eye gone.
  function eyeCells(cells, E, now, x0, y0, w, h) {
    const used = new Set(cells.map(c => Math.round(c.cx) + ',' + Math.round(c.cy))), out = [], gone = new Set();
    const free = (x, y, fw, fh) => { for (let yy = y; yy < y + fh; yy++) for (let xx = x; xx < x + fw; xx++) if (used.has(xx + ',' + yy)) return false; return true; };
    const cover = (x, y, cw, ch) => { for (let yy = y; yy < y + ch; yy++) for (let xx = x; xx < x + cw; xx++) gone.add(xx + ',' + yy); };
    eyes(E, now, x0, y0, w, h, free, (cx, cy, ch, ink, bold) => out.push({ ch, cx, cy, col: ink, own: 'fx', bold }), cover);
    return (gone.size ? cells.filter(c => !gone.has(Math.round(c.cx) + ',' + Math.round(c.cy))) : cells).concat(out);
  }

  // hs: a fast hash of one number to [0, 1) (G0D's looks, the mold: was G0D_LOOKS.hs). The other hashes in the game give
  // other numbers, so they stay where they are (swapping one would change a look): h01 (engine/corpkit.js), hash2
  // (engine/effects.js, the wipes), hh (engine/bench.js), decodeDelay (engine/scene.js).
  const hs = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- PULSE: lights running along wires, into a point or out of it (PRODIGAL's wires, Greg 2026-11-29) ----------
  // src: { x, y, rows } (a layer: its wires are the marks in FX_LOOKS.pulse.wires). Each run of wire (marks touching,
  // diagonals too) counts its cells from its end nearest `to`; the pulses run along that count. A train: the look's
  // settings with a place's own over them, plus to: [x, y] and dir: 'in' | 'out'. pulseAt: the brightest train on a
  // cell, { f: 0-1 (its head the brightest), col, alpha }, or null.
  const pulsePreps = new WeakMap();
  function pulseDist(src, to, wires) {
    const byTo = pulsePreps.get(src) || new Map(); pulsePreps.set(src, byTo);
    const tk = to + '|' + wires; if (byTo.has(tk)) return byTo.get(tk);
    const wire = new Map(), key = (x, y) => x + ',' + y;
    src.rows.forEach((row, r) => [...row].forEach((ch, c) => { if (wires.includes(ch)) wire.set(key(src.x + c, src.y + r), [src.x + c, src.y + r]); }));
    const dist = new Map(), near = ([x, y]) => [-1, 0, 1].flatMap(j => [-1, 0, 1].map(i => key(x + i, y + j))).filter(k => wire.has(k));
    for (const [k0] of wire) {
      if (dist.has(k0)) continue;
      const run = [k0], seen = new Set([k0]);
      for (let i = 0; i < run.length; i++) for (const n of near(wire.get(run[i]))) if (!seen.has(n)) { seen.add(n); run.push(n); }
      const d2 = k => { const [x, y] = wire.get(k); return Math.hypot(x - to[0], (y - to[1]) * 2); };
      const q = [run.reduce((a, b) => d2(b) < d2(a) ? b : a)];
      dist.set(q[0], 0);
      for (let i = 0; i < q.length; i++) for (const n of near(wire.get(q[i]))) if (!dist.has(n)) { dist.set(n, dist.get(q[i]) + 1); q.push(n); }
    }
    byTo.set(tk, dist);
    return dist;
  }
  const pulseTrains = p => (Array.isArray(p) ? p : [p]).filter(Boolean).map(t => look('pulse', t));
  function pulseAt(trains, src, x, y, now) {
    let best = null;
    for (const P of trains) {
      if (!P.to) continue;
      const d = pulseDist(src, P.to, P.wires).get(x + ',' + y); if (d == null) continue;
      const run = P.speed * now / 1000, q = (((P.dir === 'out' ? d - run : d + run) % P.gap) + P.gap) % P.gap;
      if (q >= P.len) continue;
      const f = P.dir === 'out' ? (q + 1) / P.len : 1 - q / P.len;
      if (!best || f > best.f) best = { f, col: col(P.col), alpha: P.alpha };
    }
    return best;
  }
  // ---------- DECAY: a layer going away, its marks thinning down like the weaker mold (the mold off b0y) ----------
  // fade: 0-1 of it gone. A mark has its own moment (a hash); over the last `band` before it, it steps down `set`
  // (thick to thin), churning a step every `ms`, and dims toward the background. `churn` of the whole marks churn too,
  // so it's never still. Changes cell (ch, ink); false: it's gone.
  function decay(cell, fade, now, D = FX_LOOKS.decay, bgCol = C.bg) {
    const life = (hash(cell.X, cell.Y, 41) * (1 - D.band) + D.band - fade) / D.band;   // (all whole at fade 0, all gone at 1)
    if (life <= 0) return false;
    const jit = hash(cell.X, cell.Y, step(now, D.ms) + 9), n = D.set.length;
    if (life < 1) {
      const i = Math.min(n - 1, Math.max(0, Math.floor((1 - life) * n) + (jit < 0.3 ? 1 : jit > 0.8 ? -1 : 0)));
      cell.ch = D.set[i]; cell.ink = mixHex(cell.ink, bgCol, (1 - life) * D.dim);
    } else if (jit < D.churn) cell.ch = D.set[Math.floor(hash(cell.X, cell.Y, step(now, D.ms)) * Math.min(3, n))];
    return true;
  }
  // ---------- SNEAKERNET's effects, moved here (its effects pass, step 1: Greg 2026-11-29). It reaches them through its
  // host as GAME.FX (it doesn't reach into the game's globals). docs/notes/2026-11-29-sneakernet-effects-survey.md ----------
  // SCRAMBLE: marks as noise made from a word (a seed), new every step n (ECHO's walls: its turn). A mark for (x, y):
  // one of the word's letters or, `digits` of the time, a digit; lower case `lower` of the time.
  function scramble(word, x, y, n, S = FX_LOOKS.scramble) {
    const w = String(word || 'ECHO').replace(/[^A-Za-z0-9]/g, '') || 'ECHO';
    const ch = hash(x, y, n) < S.digits ? String(Math.floor(hash(x, y, n + 101) * 10)) : w[(x + y * 3) % w.length];
    return hash(x, y, n + 202) < S.lower ? ch.toLowerCase() : ch.toUpperCase();
  }
  // SWEEP: a band across an area, showing what's under it (LOADING: a floor wiping in). k: 0-1 through it. It fills
  // in from the left over `fill` of the time, holds for `hold`, then clears from the left. Is column x (of w) showing?
  function sweepOn(k, x, w, S = FX_LOOKS.sweep) {
    if (k < 0 || k >= 1) return false;
    const b = S.fill + S.hold, edge = k < S.fill ? k / S.fill : k < b ? 1 : 1 - (k - b) / (1 - b), cut = Math.round(edge * w);
    return k < b ? x < cut : x >= w - cut;
  }
  // BOOM: marks flying out from a cell (a CHARGE, a MINE). t: ms since it went off. put(dx, dy, ch, ink) for each mark
  // (dx, dy: from the cell); false once it's over. ink(name): the palette's color (a place with its own palette gives
  // its own).
  const BOOM_DIRS = [[-2, 0], [2, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  function boom(t, put, ink = col, B = FX_LOOKS.boom) {
    const k = t / B.ms; if (k < 0 || k >= 1) return false;
    const far = 1 + k * B.spread, c = ink(k < B.turn ? B.col : B.col2);
    for (const [dx, dy] of BOOM_DIRS) put(Math.round(dx * far), Math.round(dy * far), B.ch, c);
    return true;
  }
  // RING: a ring going out from a cell to r cells over `ms` (SNEAKERNET's EMP), its marks from `set`, in col, thinning
  // as it goes. put(dx, dy, ch, ink) for each mark (dy counts rows: a cell's twice as tall as wide, so dx goes 2 to
  // 1). false once it's over.
  function ring(t, r, put, ink = col, R = FX_LOOKS.emp) {
    const k = t / R.ms; if (k < 0 || k >= 1 || r <= 0) return false;
    const rad = 0.5 + k * r, n = Math.max(8, Math.round(rad * 6)), seen = new Set();
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, dx = Math.round(Math.cos(a) * rad * 2), dy = Math.round(Math.sin(a) * rad), key = dx + ',' + dy;
      if (seen.has(key) || hash(i, n, 37) < k * 0.5) continue;   // (thinning out as it goes)
      seen.add(key); put(dx, dy, R.set[Math.floor(hash(i, step(t, 60), 39) * R.set.length)], ink(R.col));
    }
    return true;
  }
  // HEARTBEAT: two quick blinks once a `period` (`ms` each, `gap` apart): the HUD's INT bar at 1 left
  // (engine/hud.js), and SNEAKERNET's @ at 1 INT. True while one's on.
  const heartbeat = (now, H = FX_LOOKS.heartbeat) => { const t = now % H.period; return t < H.ms || (t > H.gap && t < H.gap + H.ms); };
  // ---------- SNEAKERNET's juice (its effects pass, step 2: Greg, 2026-12-04) ----------
  // SWEEP's edge: how near column x (of w) is to the moving edge at k, 0-1 (1: on it), within `churn` cells on the side
  // that's showing. LOADING churns the floor there (the cells it's just reached, the ones it's about to drop).
  function sweepNear(k, x, w, S = FX_LOOKS.sweep) {
    if (k < 0 || k >= 1 || !S.churn) return 0;
    const b = S.fill + S.hold, edge = k < S.fill ? k / S.fill : k < b ? 1 : 1 - (k - b) / (1 - b), cut = edge * w;
    if (k >= S.fill && k < b) return 0;
    const d = k < b ? cut - x : x - (w - cut);   // (cells inside the showing side, from the edge)
    return d >= 0 && d < S.churn ? 1 - d / S.churn : 0;
  }
  // ECHO SCAN: a front down an area of h rows, a pass every `period` (taking `ms` of it), ragged by column. For a cell: the
  // step (passes so far, plus one once the front's gone by: ECHO's letters change as it passes), how near the front is
  // (0-1), and a glitch character near it (`glitch` of them, or null). { n, near, glitch }
  function scan(now, x, y, h, S = FX_LOOKS.echoscan) {
    const t = now / S.period, n = Math.floor(t), at = (t - n) * S.period / S.ms * (h + S.band) - hash(x, n, 17) * S.ragged;
    const d = at - y;
    const near = d >= 0 && d < S.band ? 1 - d / S.band : 0;
    return { n: n + (d >= 0 ? 1 : 0), near, glitch: near && hash(x, y, step(now, 60) + 41) < near * S.glitch ? pick(S.set, hash(x, y, step(now, 60))) : null };
  }
  // ZZZ: little z's drifting up off a sleeper (SNEAKERNET's OUT COLD), `count` at a time, each rising `rise` cells over
  // `ms`, swaying `sway` cells, growing as they go and fading out. seed: one per sleeper, so they're out of step.
  // put(dx, dy, ch, ink, scale, alpha) for each (dx, dy: cells from the sleeper's, fractional).
  function zzz(now, seed, put, ink = col, Z = FX_LOOKS.zzz) {
    for (let k = 0; k < Z.count; k++) {
      const t = now / Z.ms + k / Z.count + hash(seed, k, 5), n = Math.floor(t), q = t - n;
      const a = q < 0.15 ? q / 0.15 : 1 - (q - 0.15) / 0.85;
      put(0.2 + q * 0.3 + Math.sin((q * 1.5 + hash(seed, n, k)) * Math.PI * 2) * Z.sway, -0.25 - q * Z.rise, Z.ch, ink(Z.col), 0.45 + 0.35 * q, a);
    }
  }
  // DRILL: a thin beam reaching out a cell every `step` ms along the cut, then it blows out: each cell goes down
  // through `blocks` (█▓▒░) over `blow` ms, a little apart, and `bits` bits fly off it, `spread` cells. t: ms since it
  // started; n: cells in the cut; across: the cut's sideways (a beam ━, else ┃). put(i, dx, dy, ch, ink) for cell i of
  // the cut (dx, dy: off it, a bit's); wall(i): cell i not reached yet, still a wall. false once it's over.
  function drill(t, n, across, put, wall, ink = col, D = FX_LOOKS.drill) {
    const reach = n * D.step;
    if (t < 0 || t >= reach + D.blow) return false;
    for (let i = 0; i < n; i++) {
      if (t < reach) { if (t < (i + 1) * D.step) wall(i); else put(i, 0, 0, t < (i + 2) * D.step ? (across ? '╸' : '╻') : across ? '━' : '┃', ink(i === Math.floor(t / D.step) - 1 ? D.col2 : D.col)); continue; }
      const q = (t - reach) / D.blow - hash(i, n, 23) * 0.25;   // (each cell a little apart)
      if (q < 0) { put(i, 0, 0, D.blocks[0], ink(D.col2)); continue; }
      if (q < 1) put(i, 0, 0, D.blocks[Math.min(D.blocks.length - 1, Math.floor(q * D.blocks.length))], ink(q < 0.4 ? D.col2 : D.col));
      for (let b = 0; b < D.bits; b++) {
        if (hash(i, b, 29) > 0.5 || q >= 1) continue;   // (half the cells throw a bit each way)
        const s = b % 2 ? 1 : -1, far = 0.6 + q * D.spread, side = (hash(i, b, 31) - 0.5) * 1.6;
        put(i, across ? Math.round(side) : Math.round(s * far * 2), across ? Math.round(s * far) : Math.round(side), D.bit, ink(D.col));
      }
    }
    return true;
  }
  // ---------- TRAILS and their ends (THE DECK's slot burst; Greg, 2026-12-06: its own effects, for SNEAKERNET too) ----------
  // TRAILS: count[0] to count[1] lines shoot out of a box (bx: { x, y, w, h }, in cells) in rounded box lines, each from
  // a random cell on its edge heading away, len[0] to len[1] cells, turning `turn` of the steps, `stagger` ms apart, a
  // cell every ms[0] to ms[1]. ok(x, y): a cell it may go on (the area's edges; the box itself is never on). Returns
  // [{ path: [[x, y]...], ch: [...], t0, ms, tail }]. Where each one stops, its `end` (trailEnd). rnd: 0-1 randoms.
  const TRAIL_CH = { h: '─', v: '│', ul: '╯', ur: '╰', dl: '╮', dr: '╭' };
  function trailChars(path, C2 = TRAIL_CH) {   // a cell's line from where the path comes in and goes out
    return path.map(([x, y], j) => {
      const nb = [path[j - 1], path[j + 1]].filter(Boolean).map(([a, b]) => [a - x, b - y]);
      const h = nb.some(([a]) => a), v = nb.some(([, b]) => b);
      if (!h || !v) return h ? C2.h : C2.v;
      const l = nb.some(([a]) => a < 0), u = nb.some(([, b]) => b < 0);
      return u ? (l ? C2.ul : C2.ur) : (l ? C2.dl : C2.dr);
    });
  }
  function trails(bx, now, ok, T = FX_LOOKS.trails, rnd = Math.random) {
    const inBox = (a, b) => a >= bx.x && a < bx.x + bx.w && b >= bx.y && b < bx.y + bx.h, out = [];
    const ring = [];   // the cells around the box, heading away from it
    for (let x = bx.x; x < bx.x + bx.w; x++) ring.push([x, bx.y - 1, 0, -1], [x, bx.y + bx.h, 0, 1]);
    for (let y = bx.y; y < bx.y + bx.h; y++) ring.push([bx.x - 1, y, -1, 0], [bx.x + bx.w, y, 1, 0]);
    const starts = ring.filter(([x, y]) => ok(x, y)), n = T.count[0] + Math.floor(rnd() * (T.count[1] - T.count[0] + 1));
    for (let i = 0; i < n && starts.length; i++) {
      let [x, y, hx, hy] = starts[Math.floor(rnd() * starts.length)];
      const path = [[x, y]], seen = new Set([x + ',' + y]), len = T.len[0] + Math.floor(rnd() * (T.len[1] - T.len[0] + 1));
      for (let k = 0; k < len; k++) {
        const turn = rnd() < T.turn, dirs = (turn ? [[hy, hx], [-hy, -hx], [hx, hy]] : [[hx, hy], [hy, hx], [-hy, -hx]]).filter(([dx, dy]) => {
          const a = x + dx, b = y + dy; return ok(a, b) && !seen.has(a + ',' + b) && !inBox(a, b); });
        if (!dirs.length) break;
        const [dx, dy] = turn && dirs.length > 1 && rnd() < 0.5 ? dirs[1] : dirs[0];
        hx = dx; hy = dy; x += dx; y += dy; seen.add(x + ',' + y); path.push([x, y]);
      }
      out.push({ path, ch: trailChars(path), t0: now + i * T.stagger, ms: T.ms[0] + rnd() * (T.ms[1] - T.ms[0]), tail: T.tail });
    }
    return out;
  }
  // A trail now: its lit cells [[x, y, ch, j]] (j: 0 the head, up to tail), with .ended (the head's on its last cell,
  // or past it) and .done (all gone). Works on any { path, ch, t0, ms, tail } (THE DECK's under-traces too).
  function trailCells(tr, now) {
    const hd = Math.floor((now - tr.t0) / tr.ms), tl = tr.tail || 5, out = [];
    out.ended = hd >= tr.path.length - 1; out.done = hd - tl >= tr.path.length;
    if (hd < 0 || out.done) return out;
    for (let j = 0; j <= tl; j++) { const c = tr.path[hd - j]; if (c) out.push([c[0], c[1], tr.ch[hd - j], j]); }
    return out;
  }
  // a trail cell's color: the head col, `glow` of the way to bright; the tail fades from col down to the dim
  const trailInk = (c, j, tl, T = FX_LOOKS.trails) => j ? mixHex(C.dim, c, 1 - j / (tl + 2)) : mixHex(c, C.bright, T.glow);
  // TRAIL ENDS: what a trail leaves where it stops (TRAILS' `end`): a TECH blob, a CRUMBLE or a MOLD spot (FX_LOOKS
  // techend / crumble / moldend). trailEnd(kind, x, y, c, now, ok, have) places one (ok(x, y): a cell it may use;
  // have: the ones still up, kept apart) and returns it, or null if there's no room; endCells(e, now, put) draws it,
  // put(x, y, text, ink, bold), and says false once it's over. c: its color (a palette color; MOLD keeps its own).
  const TRAIL_END_LOOK = { tech: 'techend', crumble: 'crumble', mold: 'moldend' };
  const END_NEAR = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [-1, -1], [-1, 1]];
  function trailEnd(kind, x, y, c, now, ok, have = [], rnd = Math.random) {
    const kd = kind === 'crumble' || kind === 'mold' ? kind : 'tech', E = FX_LOOKS[TRAIL_END_LOOK[kd]];
    const t = kd === 'tech' ? pick(E.set.split('|'), rnd()) : '', w = kd === 'tech' ? t.length : 1;
    for (const [dx, dy] of END_NEAR) {
      const bx = x + dx - Math.floor((w - 1) / 2), by = y + dy;
      if ([...Array(w)].some((_, i) => !ok(bx + i, by))) continue;
      if (have.some(o => o.y === by && bx < o.x + o.w + 1 && o.x < bx + w + 1)) continue;
      return { kind: kd, x: bx, y: by, w, t, c, t0: now, seed: Math.floor(rnd() * 1000),
        life: E.life[0] + rnd() * (E.life[1] - E.life[0]), ok };
    }
    return null;
  }
  function endCells(e, now, put) {
    const a = now - e.t0, k = a / e.life;
    if (k >= 1) return false;
    if (a < 0) return true;
    if (e.kind === 'tech') {   // scrambled, then it settles and glows, then dims out to dots
      const E = FX_LOOKS.techend, txt = a < E.scramble ? [...e.t].map((_, i) => pick(FX_NOISE, hash(i, e.seed, step(now, 50)))).join('') : k > E.dots ? e.t.replace(/./g, '.') : e.t;
      put(e.x, e.y, txt, a < E.scramble ? C.bright : mixHex(e.c, C.dim, clamp01((k - E.fade) / (1 - E.fade))), k < E.fade);
    } else if (e.kind === 'crumble') {   // a lump that breaks down through `set`, bits falling off it as it goes
      const E = FX_LOOKS.crumble, bits = [[0, 0]].concat([...Array(E.bits)].map((_, b) => [Math.round((hash(b, e.seed, 61) - 0.5) * 2 * E.spread), 0]));
      bits.forEach(([dx], b) => {
        const q = clamp01(k * (1 + 0.5 * hash(b, e.seed, 62)) - (b ? 0.15 : 0)), fall = b ? Math.floor(q * E.fall + 0.3) : 0, x = e.x + dx, y = e.y + fall;
        if (q >= 1 || (b && q <= 0) || !e.ok(x, y)) return;
        put(x, y, E.set[Math.min(E.set.length - 1, Math.floor(q * E.set.length))], mixHex(e.c, C.dim, q), !b && q < 0.3);
      });
    } else {   // MOLD: a spot of G0D's mold grows out to `size`, holds, then thins away (engine/fx.js moldCol, MOLD)
      const E = FX_LOOKS.moldend, grow = Math.min(1, k / E.grow), thin = k > 1 - E.thin ? (k - (1 - E.thin)) / E.thin : 0, R = E.size * grow;
      for (let dy = -Math.ceil(R / 2); dy <= Math.ceil(R / 2); dy++) for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) {
        const dist = Math.hypot(dx * 0.6, dy), edge = R * (0.55 + 0.45 * hash(dx, dy, e.seed));
        if (dist > edge || hash(dx, dy, e.seed + 7) < thin || !e.ok(e.x + dx, e.y + dy)) continue;
        const th = Math.max(0, Math.min(3.9, (1 - dist / Math.max(edge, 0.01)) * 4.2 * (1 - thin)));
        put(e.x + dx, e.y + dy, E.set[Math.min(E.set.length - 1, Math.floor((4 - th) * 2))], moldCol(th), th > 3);
      }
    }
    return true;
  }
  // BREATHE: a 0-1 wave, out and back, once a `period` (the training's boxes; THE LOADOUT's title gives its own period).
  const breathe = (now, period = FX_LOOKS.breathe.period) => (Math.sin(now * 2 * Math.PI / period) + 1) / 2;
  // TWINKLE: glints that come and go (a quest item). spots: how many places one can show; returns [{ at, ch }] for now.
  const twinkle = (now, seed, spots) => {
    const T = FX_LOOKS.twinkle, len = T.ch.length * T.ms, per = len + T.gap, out = [];
    for (let k = 0; k < T.count; k++) {
      const t = now + k * per / T.count + seed * 97, n = Math.floor(t / per), ph = t - n * per;
      if (ph < len) out.push({ at: Math.floor(hash(n, k, seed) * spots), ch: T.ch[Math.floor(ph / T.ms)] });
    }
    return out;
  };
  // SHIMMER: a soft light runs along a line of text, once an `every` (the main quest's name on THE BOARD > QUESTS).
  // How lit letter i of len is now (0 to alpha): mix its color toward FX.col(S.col) by it. seed shifts the clock.
  const shimmer = (i, len, now, seed = 0, S = FX_LOOKS.shimmer) => {
    const ph = (now + seed * 131) % S.every; if (ph >= S.ms) return 0;
    const head = ph / S.ms * (len + 2 * S.size) - S.size;
    return Math.max(0, 1 - Math.abs(i - head) / S.size) * S.alpha;
  };
  // ---------- CARD COLORS: a player color that moves (data/palettes.js styles, fx: one of these) ----------
  // (Greg, 2026-11-30: batch 5.) One row of a card at a time: text is the row's text, row / rows where it sits in the
  // card (a one-line name: 0 / 1), seed tells two cards apart. Everything comes from the time and the cell, so a card
  // drawn row by row (or again next frame) agrees with itself. o: bg(i, col, a) tints cell i; put(i, ch, col) draws on
  // a blank cell; set(i, ch, col, bold) changes a cell of the text (null: keep); shift(dx) moves the row's text.
  // engine/multiplayer.js styleFx is the one caller (it gives o for the textboard, the intro and the picker).
  // A new one: a function here, its settings in data/fx.js (same key), its card in tools/data/fx_file.js LOOKS, and its
  // key in tools/editor/palette.js CARD_FX_KEYS (the PALETTE tab's "moves" list).
  const CARD_FX = {
    // BOREALIS: bands of color sliding across, a stripey noise drifting through them
    aurora(L, now, text, row, rows, seed, o) {
      const cols = [L.col, L.col2, L.col3];
      for (let i = 0; i < text.length; i++) cols.forEach((c, b) => {
        const v = noise2(i / L.size - now / L.ms * (1 + b * 0.35) + seed, row * 0.45 + b * 5.3, 17 + b);
        const stripe = 0.75 + 0.25 * Math.sin(i * 1.1 - now / 260 + row * 0.8 + b);
        const a = Math.max(0, (v - 0.45) / 0.55) * stripe * L.alpha;
        if (a > 0.03) o.bg(i, c, a);
      });
    },
    // CORRUPT: d0g's glitch, now and then: letters swap to glitch marks, the row tears a cell sideways. `small` of the
    // flashes only hit a patch (`r` cells around a spot); after one, `spots` little patches stay glitched a while longer
    // (up to `after` ms), each going on its own: an aftershock (Greg, 2026-11-30).
    corrupt(L, now, text, row, rows, seed, o) {
      const n = Math.floor(now / L.every), ph = now - n * L.every - hash(n, seed, 5) * (L.every - L.ms - L.after);
      if (ph < 0 || ph >= L.ms + L.after) return;
      const f = Math.floor(now / 60), small = hash(n, seed, 8) < L.small;
      const cx = hash(n, seed, 6) * text.length, cy = hash(n, seed, 7) * rows;
      const near = (i, x, y, r) => Math.hypot((i - x) / 2, row - y) < r;
      const glitch = (i, share) => { if (hash(i + f * 31, row, seed) >= share) return; const ch = FX_GLITCH[Math.floor(hash(i, f, row) * FX_GLITCH.length)]; if (text[i] === ' ') o.put(i, ch, L.col); else o.set(i, ch, L.col, true); };
      if (ph < L.ms) {   // the flash
        if (!small && hash(n, row, seed) < L.tear) o.shift(hash(f, row, 9) < 0.5 ? -1 : 1);
        for (let i = 0; i < text.length; i++) if (!small || near(i, cx, cy, L.r)) glitch(i, L.share);
      }
      for (let j = 0; j < L.spots; j++) {   // the aftershocks: inside where it hit, each lasting its own while
        const end = L.ms + L.after * (0.3 + 0.7 * hash(n, j, seed + 9)); if (ph >= end) continue;
        const sx = small ? cx + (hash(n, j, 4) - 0.5) * L.r * 2 : hash(n, j, seed + 10) * text.length, sy = small ? cy + (hash(n, j, 3) - 0.5) * L.r : hash(n, j, seed + 11) * rows;
        for (let i = 0; i < text.length; i++) if (near(i, sx, sy, 1.3)) glitch(i, 0.7);
      }
    },
    // SIGNAL: a blob of noise washes over the card now and then, and fades. Its size varies: from half `size` to all of it.
    signal(L, now, text, row, rows, seed, o) {
      const n = Math.floor(now / L.every), ph = now - n * L.every;
      if (ph >= L.ms) return;
      const k = ph / L.ms, env = Math.sin(k * Math.PI), f = Math.floor(now / 90), size = L.size * (0.5 + 0.5 * hash(n, seed, 3));
      const cx = (hash(n, seed, 1) * 1.4 - 0.2 + k * 0.4) * text.length, cy = hash(n, seed, 2) * rows;
      for (let i = 0; i < text.length; i++) {
        const d = Math.hypot((i - cx) / 2, row - cy) / size, v = (1 - d) * env + (noise2(i * 0.6, row, f) - 0.5) * 0.5;
        if (v <= 0.2) continue;
        o.bg(i, L.col, Math.min(1, v) * L.alpha);
        if (hash(i, row, f) < v * 0.8) { const ch = FX_NOISE[Math.floor(hash(i, f, row) * FX_NOISE.length)]; if (text[i] === ' ') o.put(i, ch, L.col2); else o.set(i, ch, L.col2, false); }
      }
    },
    // BLOOM: `blobs` patches of mold, each on its own clock (a cycle of about `ms`, give or take a third): it creeps in
    // for `grow` of it, sits till `hold`, dies back, then comes up somewhere else. Each is a lumpy shape (noise around
    // its edge), mostly under half of `size`, now and then all of it (Greg, 2026-11-30: out of step, not circles).
    bloom(L, now, text, row, rows, seed, o) {
      const blobs = [];
      for (let j = 0; j < L.blobs; j++) {
        const per = L.ms * (0.7 + 0.6 * hash(j, seed, 51)), t = now + hash(j, seed, 52) * per, n = Math.floor(t / per), k = (t - n * per) / per;
        const g = k < L.grow ? k / L.grow : k < L.hold ? 1 : k < 0.92 ? 1 - (k - L.hold) / (0.92 - L.hold) : 0;
        if (g <= 0) continue;
        const big = hash(n, j, seed + 53);
        blobs.push({ j, n, R: g * L.size * (0.25 + 0.75 * big * big), x: hash(n, j, seed + 1) * text.length, y: hash(n, j, seed + 2) * rows });
      }
      if (!blobs.length) return;
      for (let i = 0; i < text.length; i++) {
        let best = -Infinity, bn = 0;
        for (const b of blobs) {
          const dx = (i - b.x) / 2, dy = row - b.y, a = Math.atan2(dy, dx), wob = 0.6 + 0.8 * noise2(Math.cos(a) * 1.3 + b.n * 3.1, Math.sin(a) * 1.3 + b.j * 5.7, 61);
          const over = b.R * wob - Math.hypot(dx, dy); if (over > best) { best = over; bn = b.n; }
        }
        if (best <= 0) continue;
        const depth = Math.min(1, best / 2.5), ramp = [L.r1, L.r2, L.r3], col = ramp[Math.min(ramp.length - 1, Math.floor(depth * ramp.length))];
        o.bg(i, col, 0.35 + depth * 0.5);
        if (text[i] === ' ') { if (hash(i, row, bn + 7) < 0.6) o.put(i, L.ch[Math.min(L.ch.length - 1, Math.floor(depth * L.ch.length))], L.col); }
        else o.set(i, null, L.col, true);
      }
    },
    // KABOOM: cells heat up, glow, and pop: the letter and a few bits of it fall apart and fly off (o.pop: the game's
    // crumble, engine/effects.js explode, like an INT hit or scraping mold), the cell sits empty, then it's back. A few
    // at a time, all over. (Greg, 2026-11-30.) o.pop(i, key) comes every frame of the pop: key tells pops apart.
    kaboom(L, now, text, row, rows, seed, o) {
      const per = L.heat + L.pop + L.rest;
      const at = (i, r) => {   // a cell's state now: { k } heating (0-1), { p } popping (0-1), or null
        const off = hash(i, r, seed) * per, t = now + off, n = Math.floor(t / per), ph = t - n * per;
        if (hash(i + n * 13, r, seed + 3) >= L.share) return null;
        return ph < L.heat ? { k: ph / L.heat } : ph < L.heat + L.pop ? { p: (ph - L.heat) / L.pop } : null;
      };
      for (let i = 0; i < text.length; i++) {
        const s = at(i, row); if (!s) continue;
        if (s.k != null) { o.bg(i, s.k < 0.6 ? L.col : L.col2, s.k * L.alpha); if (text[i] !== ' ') o.set(i, null, s.k > 0.5 ? L.hot : null, s.k > 0.5); }
        else {   // popped: gone for now (the pieces are flying)
          if (text[i] !== ' ') o.set(i, ' ', null, null);
          const off = hash(i, row, seed) * per;
          if (o.pop) o.pop(i, i + ',' + row + ',' + Math.floor((now + off) / per));
        }
      }
    },
    // CHROME: a shine sweeps across now and then
    shine(L, now, text, row, rows, seed, o) {
      const n = Math.floor(now / L.every), ph = now - n * L.every;
      if (ph >= L.ms) return;
      const head = ph / L.ms * (text.length + 8) - 4;
      for (let i = 0; i < text.length; i++) {
        const a = Math.max(0, 1 - Math.abs(i - head + row * 0.7) / L.size) * L.alpha;
        if (a > 0.03) { o.bg(i, L.col, a); if (a > L.alpha * 0.5 && text[i] !== ' ') o.set(i, null, L.col, true); }
      }
    },
    // PLASMA: blobs of ember glow (a soft noise, `size` cells, drifting slowly) breathing in and out, once an `ms`, each
    // part of a blob a little out of step (Greg, 2026-11-30: blobbier, not single cells)
    embers(L, now, text, row, rows, seed, o) {
      const dx = now / 9000, b0 = now / L.ms * Math.PI * 2;
      for (let i = 0; i < text.length; i++) {
        const v = noise2(i / L.size + dx + seed, row * 2 / L.size, 71);
        if (v < 0.5) continue;
        const a = (v - 0.5) / 0.5 * (0.5 + 0.5 * Math.sin(b0 + noise2(i / 7, row / 3, 72) * 4)) * L.alpha;
        if (a > 0.03) o.bg(i, L.col, a);
      }
    },
    // SUNSET: the color shifts slowly toward col and back, once an `ms`, through a still noise (`size` cells): some
    // spots get there sooner than others (Greg, 2026-11-30)
    shift(L, now, text, row, rows, seed, o) {
      for (let i = 0; i < text.length; i++) {
        const v = noise2(i / L.size + seed, row * 2 / L.size, 81), a = (Math.sin(now / L.ms * Math.PI * 2 - v * L.spread) + 1) / 2 * L.alpha;
        if (a > 0.03) o.bg(i, L.col, a);
      }
    },
    // LAGOON: water: a few waves (Gerstner-ish: sharp crests, wide troughs) rolling across the background, lighter at
    // their crests (col), at most `alpha`; a pass about every `ms` (Greg, 2026-11-30: subtle)
    ripple(L, now, text, row, rows, seed, o) {
      const t = now / L.ms * Math.PI * 2;
      for (let i = 0; i < text.length; i++) {
        const v = 0.5 * Math.sin(i / L.size + row * 0.9 - t) + 0.3 * Math.sin(i / (L.size * 1.9) - row * 0.6 - t * 0.7 + 1.3) + 0.2 * Math.sin((i + row * 2) / (L.size * 3.1) - t * 0.45 + seed);
        const crest = Math.pow((v + 1) / 2, 3) * L.alpha;
        if (crest > 0.03) o.bg(i, L.col, crest);
      }
    },
    // AMBER: the deck's tech blobs (engine/deck_fx.js DECK_TECH) popping up on the blank cells: `count` at a time
    // in a row, each lasting `life` (its first `flash` in col2), then `gap`, then somewhere else
    tech(L, now, text, row, rows, seed, o) {
      const set = L.set.split('|'), per = L.life + L.gap;
      for (let j = 0; j < L.count; j++) {
        const t = now + hash(j, row, seed + 91) * per, n = Math.floor(t / per), ph = t - n * per;
        if (ph >= L.life) continue;
        const b = set[Math.floor(hash(n, j, row + 92) * set.length)], x = Math.floor(hash(n, j, row + 93) * (text.length - b.length));
        if ([...b].some((_, k) => text[x + k] !== ' ')) continue;
        for (let k = 0; k < b.length; k++) o.put(x + k, b[k], ph < L.flash ? L.col2 : L.col);
      }
    },
    // VOID: stars that come and go on the blank cells
    stars(L, now, text, row, rows, seed, o) {
      const steps = L.ch.length, len = steps * L.step, per = len + L.gap;
      for (let i = 0; i < text.length; i++) {
        if (text[i] !== ' ' || hash(i, row, seed + 21) >= L.share) continue;
        const t = now + hash(i, row, seed + 22) * per, ph = t % per;
        if (ph < len) o.put(i, L.ch[Math.floor(ph / L.step)], L.col);
      }
    },
    // MATRIX: falling code down a few columns (on the blank cells)
    rain(L, now, text, row, rows, seed, o) {
      const span = rows + L.tail + 2;
      for (let i = 0; i < text.length; i++) {
        if (hash(i, 0, seed + 31) >= L.share) continue;
        const head = ((now / L.ms + hash(i, 1, seed + 31) * span) % span) - 1, d = head - row;
        if (d < 0 || d > L.tail || text[i] !== ' ') continue;
        const ch = L.set[Math.floor(hash(i, row, Math.floor(now / 110)) * L.set.length)];
        o.put(i, ch, d < 1 ? L.col2 : L.col);
      }
    },
    // RUST: patina (col) creeping in and out in patches, and now and then a flake falls off (o.pop: the crumble, in
    // the rust and patina colors), rarer than KABOOM's pops, no heat first (Greg, 2026-11-30)
    patina(L, now, text, row, rows, seed, o) {
      const per = L.flake + L.gap;
      for (let i = 0; i < text.length; i++) {
        const v = noise2(i / L.size + seed, row * 2 / L.size, 101), a = Math.max(0, (v - 0.5) / 0.5) * L.alpha * (0.65 + 0.35 * Math.sin(now / L.ms * Math.PI * 2 + v * 5));
        if (a > 0.03) o.bg(i, L.col, a);
        const off = hash(i, row, seed + 102) * per, t = now + off, n = Math.floor(t / per), ph = t - n * per;
        if (ph < L.flake && hash(i + n * 17, row, seed + 103) < L.share) {
          if (text[i] !== ' ') o.set(i, ' ', null, null);
          if (o.pop) o.pop(i, i + ',' + row + ',' + n, { hot: L.col2, col: L.col, col2: L.col2, bits: L.bits, power: L.power });
        }
      }
    },
    // LAVA: PLASMA's blobs, hotter: their cores go yellow and near white (the letters there go dark), and dark cracks
    // run through them (a thin line where a second noise crosses its middle) (Greg, 2026-11-30)
    magma(L, now, text, row, rows, seed, o) {
      const dx = now / 12000, b0 = now / L.ms * Math.PI * 2;
      for (let i = 0; i < text.length; i++) {
        const v = noise2(i / L.size + dx + seed, row * 2 / L.size, 111), crack = Math.abs(noise2(i / (L.size * 0.7) - dx, row * 2 / (L.size * 0.7), 112) - 0.5);
        if (v < 0.45) continue;
        const heat = Math.min(1, (v - 0.45) / 0.55 * (0.75 + 0.25 * Math.sin(b0 + v * 6)));
        if (crack < L.crack && heat > 0.3) { o.bg(i, L.dark, 0.85); continue; }   // (cracks only in the hot crust, not scattered)
        o.bg(i, heat < 0.5 ? L.col : heat < 0.88 ? L.col2 : L.col3, 0.3 + heat * 0.65);
        if (heat > 0.75 && text[i] !== ' ') o.set(i, null, L.dark, true);
      }
    },
    // STEEL: a wide sheen: a bright line with a gradient trailing off behind it, sliding across, stopping, sliding
    // back, stopping, then resting (Greg, 2026-11-30: like CHROME, wider, not just one pass)
    sheen(L, now, text, row, rows, seed, o) {
      // the legs: [how long, what]: slide right, stop (at the right), slide left, stop (at the left), rest (gone)
      const w = text.length + L.tail * 2, legs = [[L.ms, 'right'], [L.hold, 'atRight'], [L.ms, 'left'], [L.hold, 'atLeft'], [L.rest, 'rest']];
      let ph = now % legs.reduce((a, l) => a + l[0], 0), pos = 0, dir = 1;
      for (const [d, what] of legs) {
        if (ph >= d) { ph -= d; continue; }
        if (what === 'rest') return;
        const k = ph / d, e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);   // (eased in and out)
        if (what === 'right') { pos = e; dir = 1; } else if (what === 'left') { pos = 1 - e; dir = -1; } else if (what === 'atRight') { pos = 1; dir = 1; } else { pos = 0; dir = -1; }
        break;
      }
      const head = pos * w - L.tail;
      for (let i = 0; i < text.length; i++) {
        const d = (i - head + row * 0.5) * dir;   // > 0: ahead of the line; < 0: behind it (the gradient)
        const a = Math.abs(d) < 0.8 ? L.alpha : d < 0 ? L.alpha * 0.45 * Math.pow(Math.max(0, 1 + d / L.tail), 2) : 0;
        if (a > 0.03) { o.bg(i, L.col, a); if (a > L.alpha * 0.7 && text[i] !== ' ') o.set(i, null, L.ink, true); }
      }
    },
    // BUBBLEGUM: bubbles (. o O) float up the blank cells, wobbling, and pop (* then gone) partway up
    bubbles(L, now, text, row, rows, seed, o) {
      const per = L.rise * (rows + 2) + L.gap;
      for (let j = 0; j < L.count; j++) {
        const t = now + hash(j, seed, 121) * per, n = Math.floor(t / per), ph = t - n * per;
        const x0 = Math.floor(hash(n, j, seed + 122) * text.length), size = Math.floor(hash(n, j, seed + 123) * L.ch.length);
        const top = Math.floor(hash(n, j, seed + 124) * Math.max(1, rows - 1)), y = rows - ph / L.rise;   // it rises from just under the card
        const x = Math.max(0, Math.min(text.length - 1, x0 + Math.round(Math.sin(ph / 400 + j) * 0.6)));
        if (y < top) { if (top - y < L.popMs / L.rise && Math.round(top) === row && text[x] === ' ') o.put(x, '*', L.col2); continue; }   // popped
        if (Math.round(y) === row && text[x] === ' ') o.put(x, L.ch[size], L.col);
      }
    },
    // COBALT: a scanline (a CRT's) rolling slowly down the card, a soft glow behind it, now and then a flicker
    scan(L, now, text, row, rows, seed, o) {
      const span = rows + L.tail + 2, y = (now / L.ms) % span - 1, d = y - row;
      if (d < -0.6 || d > L.tail) return;
      const flick = hash(Math.floor(now / 70), seed, 131) < L.flicker ? 0.4 : 1;
      const a = (d < 0.6 ? L.alpha : L.alpha * 0.5 * (1 - d / L.tail)) * flick;
      for (let i = 0; i < text.length; i++) o.bg(i, L.col, a * (0.85 + 0.15 * hash(i, row, Math.floor(now / 120))));
    },
    // BLOOD: it bleeds (THE SPILL's drips, engine/g0d.js): a drop forms on a letter, over it (`ch`[0], then [1]),
    // falls a row every `fall` to the card's bottom, over letters and blanks alike, a trail behind it (`trail`, col2),
    // and stays `linger`. `count` drops, each its own while, `gap` between (Greg, 2026-11-30; over the letters, not
    // only the blanks under them, and BLOOD's, not ROUGE's: Greg, 2026-12-10)
    bleed(L, now, text, row, rows, seed, o) {
      const at = r => (o.rowText ? o.rowText(r) : r === row ? text : '');
      const mark = (x, ch, col) => text[x] === ' ' ? o.put(x, ch, col) : o.set ? o.set(x, ch, col) : o.put(x, ch, col);   // (a letter's cell: the drop takes its place)
      const per = L.form + L.fall * (rows + 1) + L.gap;
      for (let j = 0; j < L.count; j++) {
        const t = now + hash(j, seed, 141) * per, n = Math.floor(t / per), ph = t - n * per;
        const r0 = Math.floor(hash(n, j, seed + 142) * rows), src = at(r0);
        let x = Math.floor(hash(n, j, seed + 143) * text.length);
        for (let k = 0; k < src.length && (src[x] || ' ') === ' '; k++) x = (x + 1) % Math.max(1, src.length);   // (on the next letter along)
        if ((src[x] || ' ') === ' ' || x >= text.length) continue;
        const end = rows - 1, y = ph < L.form ? r0 : Math.min(end, r0 + (ph - L.form) / L.fall), yi = Math.floor(y);
        if (ph >= L.form + (end - r0) * L.fall + L.linger) continue;   // landed, and gone
        if (row === yi) mark(x, ph < L.form * 0.5 ? L.ch[0] : L.ch[1], L.col);
        else if (row >= r0 && row < yi && hash(x, row, n) < 0.8) mark(x, L.trail[(row + n) % L.trail.length], L.col2);
      }
    },
    // LILAC: petals (o 0 O) falling through the blank cells, drifting down and to the left on a gentle breeze, a bit
    // of a sway (Greg, 2026-11-30)
    petals(L, now, text, row, rows, seed, o) {
      const per = L.fall * (rows + 3) + L.gap;
      for (let j = 0; j < L.count; j++) {
        const t = now + hash(j, seed, 151) * per, n = Math.floor(t / per), ph = t - n * per, y = ph / L.fall - 1;
        if (Math.round(y) !== row) continue;
        const x = Math.round(hash(n, j, seed + 152) * (text.length + rows * L.drift) - y * L.drift + Math.sin(ph / 500 + j) * 0.7);
        if (x < 0 || x >= text.length || text[x] !== ' ') continue;
        o.put(x, L.ch[Math.floor(hash(n, j, seed + 153) * L.ch.length)], hash(n, j, seed + 154) < 0.5 ? L.col : L.col2);
      }
    },
  };
  // Effects that share a way of moving, with their own settings (FX_LOOKS, the same key): MINT twinkles like VOID,
  // CANDY shifts like SUNSET, BRUISE blotches like PLASMA (Greg, 2026-11-30)
  Object.assign(CARD_FX, { sparkle: CARD_FX.stars, melon: CARD_FX.shift, blotch: CARD_FX.embers });
  function card(kind, now, text, row, rows, seed, o) {
    const fn = CARD_FX[kind], L = FX_LOOKS[kind];
    if (fn && L) fn(L, now, text, row, Math.max(1, rows || 1), seed || 0, o);
  }
  // ---------- HELLO WORLD's cult fight, moved here (the effects and audio pass, step 1: Greg, 2026-12-09) ----------
  // The fight draws in pixels and fractions of a cell (its own frame: engine/cultfight_view.js), so these give numbers
  // back and the place draws them. Anything random takes the place's own `rnd`, so a seeded fight plays the same.
  // hs2: the sine hash of two numbers (the cult fight's, THE DECK screen's). A fraction in gives a new number, so
  // floor a time first for something that holds still a while.
  const hs2 = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
  const easeInOut = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  // LIGHT-UP (data/fx.js lightup): piece p of a block that lit `age` ms ago. on: is it in yet (each piece comes on at
  // its own moment in the first `stagger` ms; 0: all at once). inv: its colors swapped, a glitch (`share` of the time,
  // re-rolled every `glitchStep`, for the first `glitchMs`). h: the hash (the bench keeps its own: its bulbs' order).
  // Used by the fight's chips (cfChip), the WORKBENCH's bulbs (engine/bench_view.js benchBlock), THE KILN (engine/wall.js).
  function lightUp(p, age, seed = 0, Lk = FX_LOOKS.lightup, h = hs2) {
    return { on: !(Lk.stagger > 0) || age >= h(p, seed) * Lk.stagger, inv: age < Lk.glitchMs && h(p + 11, Math.floor(age / Lk.glitchStep)) < Lk.share };
  }
  // WAVE (data/fx.js wave): letter i of a word the cursor landed on `since` ms ago swells to 1 + `up` and settles over
  // `ms`, each letter `step` ms after the one before. Its scale (1: still).
  function wave(since, i, W = FX_LOOKS.wave) { const k = (since - i * W.step) / W.ms; return k >= 0 && k < 1 ? 1 + W.up * Math.sin(Math.PI * k) : 1; }
  // BREAK-UP: a word's letters coming off in a random order. breakOrder: that order, made once; brokenOff: is letter
  // i gone, k (0-1) of the way through.
  function breakOrder(n, rnd = Math.random) {
    const a = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const brokenOff = (order, i, k) => order.indexOf(i) < Math.floor(k * order.length);
  // RING and ZIP (data/fx.js ringzip): letters fly up from where they sat into a ring around (v.cx, v.cy), each turned
  // with its top out, and the ring spins; then it zips at a target, faster and faster. aspect: a cell's width in rows
  // (so the ring and the flight are round in cells). ringSpin turns the ring (v: { t, rot, dir }; slower while they rise).
  // ringPlace puts letter l ({ sx, sy, a, rr, ph, lag }: where it sat, its angle, radius, wobble phase, delay) on it:
  // sets l.x, l.y, l.ang, l.turn.
  const ringSpin = (v, dt, R = FX_LOOKS.ringzip) => { v.rot += v.dir * R.spin * (v.t < R.rise ? 0.4 : 1) * dt; };
  function ringPlace(v, l, aspect, R = FX_LOOKS.ringzip) {
    const k = Math.min(1, Math.max(0, v.t - l.lag) / R.rise), e = 1 - (1 - k) * (1 - k);
    l.ang = v.rot * (1.25 - 0.4 * l.rr / 4) + l.a;   // the middle turns a touch faster: it churns
    const rr = l.rr + R.wobble * Math.sin(v.t * 0.008 + l.ph);
    const rx = v.cx + Math.cos(l.ang) * rr, ry = v.cy + Math.sin(l.ang) * rr * aspect;
    l.x = l.sx + (rx - l.sx) * e; l.y = l.sy + (ry - l.sy) * e;
    l.turn = (l.ang + Math.PI / 2) * e;   // its top points out of the ring
  }
  // ZIP: v ({ cx, cy, vx, vy, sp }) heads for (tx, ty), leaving at `zip` cells a second and `accel` faster each second.
  // It steers hard (`steer` ms to turn), so it barely curves. True once it's there (it hasn't moved that step).
  function zipStep(v, tx, ty, dt, aspect, zip, accel, steer = FX_LOOKS.ringzip.steer) {
    v.sp = (v.sp || zip) + accel * dt / 1000;
    const dx = tx - v.cx, dy = (ty - v.cy) / aspect, d = Math.hypot(dx, dy), q = Math.min(1, dt / steer);
    if (d < Math.max(1.2, v.sp * dt / 1000 * 1.5)) return true;
    v.vx += (dx / d * v.sp - v.vx) * q; v.vy += (dy / d * v.sp - v.vy) * q;
    v.cx += v.vx * dt / 1000; v.cy += v.vy * aspect * dt / 1000;
    return false;
  }
  // SPARKS (data/fx.js sparks): a burst of ASCII bits (no stroked circles: Greg, 2026-12-09) pushed onto list: n of
  // them from (x, y) (cells, rows), out at up to `sp` cells a second and kicked up `lift`, each living `life` ms or a
  // little less. puff: a few slow bits (a wall cell popping off). sparkTick moves a list (gravity `fall`) and drops the
  // dead; a bit fades over its last `fade` ms (sparkAlpha). col is the place's (a name it knows).
  function sparks(list, x, y, col, n, sp, life, aspect, rnd = Math.random, S = FX_LOOKS.sparks) {
    const r = (a, b) => a + rnd() * (b - a), set = [...S.set];
    for (let i = 0; i < n; i++) {
      const a = r(0, 6.283), v = sp * r(0.4, 1);
      list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * aspect - S.lift, ch: set[Math.floor(rnd() * set.length)], col, life: life * r(0.6, 1) });
    }
  }
  function puff(list, x, y, col, n, rnd = Math.random, S = FX_LOOKS.sparks) {
    const r = (a, b) => a + rnd() * (b - a), set = [...S.puff];
    for (let i = 0; i < n; i++) list.push({ x: x + 0.5, y: y + 0.5, vx: r(-4, 4), vy: r(-2.7, 0.5), ch: set[Math.floor(rnd() * set.length)], col, life: 500 });
  }
  const sparkTick = (list, dt, S = FX_LOOKS.sparks) => list.filter(f => { f.life -= dt; f.x += f.vx * dt / 1000; f.y += f.vy * dt / 1000; f.vy += S.fall * dt / 1000; return f.life > 0; });
  const sparkAlpha = (f, S = FX_LOOKS.sparks) => Math.min(1, f.life / S.fade);
  // TUMBLE (data/fx.js tumble): a word knocked loose, `t` ms on: letter i of n drifts out from the middle (spin: -1 or
  // 1, which way), a cell every `spreadX` ms across and `spreadY` down, fading out over `life`. { dx, dy, a }.
  function tumble(t, spin, i, n, T = FX_LOOKS.tumble) {
    const m = i - (n - 1) / 2;
    return { dx: spin * m * t / T.spreadX, dy: spin * m * t / T.spreadY, a: Math.max(0, 1 - t / T.life) };
  }
  // GATHER (data/fx.js gather): a knot of noise that grows, then bursts (the place bursts it). k: 0-1 of the way; f: a
  // frame count (a new knot each one). put(dx, dy, ch) for each mark, out from the middle (cells, rows).
  function gather(k, f, put, G = FX_LOOKS.gather) {
    const n = G.n + Math.floor(k * G.grow), set = [...G.set];
    for (let i = 0; i < n; i++) {
      const a = hs2(f, i) * Math.PI * 2, r = hs2(f, i + 40) * (G.r + k * G.rGrow);
      put(Math.cos(a) * r * G.wide, Math.sin(a) * r, set[Math.floor(hs2(f, i + 80) * set.length)]);
    }
  }
  // COVER (data/fx.js cover): noise over some of a thing's cells, so it shows through (a loose key's letter). Every `ms`,
  // `few` or `many` (a coin, `share`) of its n cells get a mark of `set`. t: the time; i: which thing (they differ).
  // put(j, ch) for each covered cell j.
  function cover(t, i, n, put, Cv = FX_LOOKS.cover) {
    const tick = Math.floor(t / Cv.ms), m = hs2(tick, i * 7 + 1) < Cv.share ? Cv.few : Cv.many, set = [...Cv.set];
    [...Array(n).keys()].map(j => [hs2(tick, i * n + j), j]).sort((a, b) => a[0] - b[0]).slice(0, m)
      .forEach(([, j]) => put(j, set[Math.floor(hs2(tick + 0.5, i * n + j) * set.length)]));
  }
  // DANGER PULSE (data/fx.js danger): past `from` of the way to losing (fr, 0-1), a 0-1 throb that quickens as it
  // climbs (its beat: `ms` ms, `quicken` less at the end). 0 below it. t: the time.
  const dangerPulse = (fr, t, D = FX_LOOKS.danger) => fr > D.from ? 0.5 + 0.5 * Math.sin(t / (D.ms - D.quicken * fr)) : 0;

  // ---------- THE KILN's (THE WHEEL: engine/kiln_view.js; docs/FX_AUDIO.md GLOW and LASER, Greg 2026-12-10) ----------
  // LINE: the cells between two cells, by its steps (Bresenham): ─ across, │ down, ╱ ╲ both. [{ x, y, ch, i }]. The
  // ends are left off (nodes sit there) unless `ends`: a shape made of short pieces needs them, or it's gaps.
  function lineCells(x1, y1, x2, y2, ends = false) {
    x1 = Math.round(x1); y1 = Math.round(y1); x2 = Math.round(x2); y2 = Math.round(y2);
    const dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1), sx = Math.sign(x2 - x1), sy = Math.sign(y2 - y1), out = [];
    const whole = 2 * dy < dx ? '─' : 2 * dx < dy ? '│' : sx * sy > 0 ? '╲' : '╱';
    if (ends) out.push({ x: x1, y: y1, ch: whole, i: 0 });
    let err = dx - dy, x = x1, y = y1, i = 0;
    while (!(x === x2 && y === y2)) {
      const e2 = 2 * err; let mx = 0, my = 0;
      if (e2 > -dy) { err -= dy; x += sx; mx = sx; }
      if (e2 < dx) { err += dx; y += sy; my = sy; }
      if (x === x2 && y === y2) { if (ends) out.push({ x, y, ch: whole, i: ++i }); break; }
      out.push({ x, y, ch: mx && my ? (mx * my > 0 ? '╲' : '╱') : mx ? '─' : '│', i: ++i });
    }
    return out;
  }
  // LASER (data/fx.js laser): a bright stream from a source cell into a cell, as something is set there (a weld), or
  // now and then as a machine's busywork. k: 0-1 through its life (it fades `fade` of the way). put(x, y, ch, ink, a):
  // the line in ink, `flicker` of its cells a dot (re-rolled every flickMs), a `hit` mark where it lands, `src` at the source.
  function laser(from, to, k, now, put, ink, Lz = FX_LOOKS.laser) {
    const a = 1 - k * Lz.fade, t = step(now, Lz.flickMs);
    for (const c of lineCells(from[0], from[1], to[0], to[1])) put(c.x, c.y, hash(c.x * 31 + c.y, t) < Lz.flicker ? '·' : c.ch, ink, a);
    put(Math.round(to[0]), Math.round(to[1]), Lz.hit, col(Lz.hitCol), 1 - k);
    put(Math.round(from[0]), Math.round(from[1]), Lz.src, ink, 1 - k);
  }
  // SOFT GLOW (data/fx.js softglow; Greg, 2026-12-10: round 2 SKY's, not cell blocks): a small soft round glow under each
  // of some cells, `r` cells out, pulsing between `low` and 1 every pulseMs. A big group gets fainter ones, so it never
  // blooms. Drawn on the canvas g (pixels) under the cells; xy(x, y): a cell's middle in pixels.
  function softGlow(g, cells, ink, a, now, xy, cw, Gl = FX_LOOKS.softglow) {
    if (a <= 0 || !cells.length) return;
    const pulse = Gl.low + (1 - Gl.low) * (0.5 + 0.5 * Math.sin(now / Gl.pulseMs * 6.283)), r = Gl.r * cw;
    g.save(); g.globalAlpha = Math.min(1, a * Gl.a * pulse * Math.min(1, 3 / Math.sqrt(cells.length)));
    for (const [x, y] of cells) {
      const [px, py] = xy(x, y), gr = g.createRadialGradient(px, py, 0, px, py, r);
      gr.addColorStop(0, rgba(ink, 1)); gr.addColorStop(1, rgba(ink, 0));
      g.fillStyle = gr; g.fillRect(px - r, py - r, r * 2, r * 2);
    }
    g.restore();
  }
  // MELT (data/fx.js melt): a cell of molten pool: { bg, ch, fg }. back: 0-1, how far toward the back (brighter: you
  // see into it). Its marks from `set`, re-rolled every ms (the column's own clock, so it rolls).
  function meltCell(x, y, back, now, M = FX_LOOKS.melt) {
    const n = hash(x * 7 + y, Math.floor(now / M.ms + x * 0.3)), b = clamp01(back) * M.back;
    return { bg: mixHex(col(M.lo), col(M.hi), clamp01(n * 0.6 + b)), ch: M.set[Math.floor(n * M.set.length) % M.set.length], fg: mixHex(col(M.hi), col(M.glint), clamp01(n * 0.7 + b)) };
  }

  return { lineCells, laser, softGlow, meltCell, hs2, easeInOut, rgba, lightUp, wave, breakOrder, brokenOff, ringSpin, ringPlace, zipStep, sparks, puff, sparkTick, sparkAlpha, tumble, gather, cover, dangerPulse,
    card, CARD_FX, hs, hash, pulseTrains, pulseAt, decay, scramble, sweepOn, sweepNear, scan, zzz, drill, trails, trailChars, trailCells, trailInk, trailEnd, endCells, heartbeat, ring, boom, breathe, twinkle, shimmer, pick, step, cycle, clamp01, easeOut, smooth, col, look, ticker, tickerFor, swapLines, decrypt, seedOf, splice, mash, mixName, iconMix, noise1, noise2, mask, where, glitchOn, flickerOff, tint, apply, order, orderRow, reveal, boxIn, blink, cue, lights, ember, spin,
    glow, glowCone, glowCell, glowWash, tear, swapOn, burst, burstCh, burstCells, tics, putTics, smoke, fogRows, garble,
    EYE_ART, eyeSize, eyeMarks, eyes, eyeCells };
})();

// ---------- The M0LD's colors (moved here from engine/g0d.js: the fight, heaven, HAD3S, the wipes and events use them) ----------
// ---------------- Over a screen ----------------
// ---------------- THE MOLD's colors: one place for every mold in the game (the user, 2026-10-31) ----------------
// Tweak them here and every mold follows: the G0D fight, the wake-up, his death, the fake win, the final stand, the
// sector M0LD (light and deep), CERBERUS, the maze's edges, the spill, the editor's g0d tab.
// ramps: four shades, thin to thick (steps: the thickness where each starts), one ramp per stage of how close G0D is
// (it goes gradually more yellow): 0 green (sector 1's M0LD, CERBERUS, the wake-up, the fight's stage 1, the maze),
// 1 yellower (heaven's deep M0LD, CERBERUS's boss layer, the fight's stage 2), 2 amber (the fight's stage 3, his
// death, the fake win and the final stand that come out of it). fresh: new growth. clue: the cyan over a buried eye.
const MOLD = {
  ramps: [['#4f6120', '#6f8a2a', '#9fc13a', '#c3e34e'], ['#5a6420', '#848e28', '#b8bd38', '#e2df58'], ['#62521e', '#917228', '#c69834', '#f0c252']],
  steps: [1.6, 2.5, 3.4],
  fresh: '#d8ff70',
  clue: '#5fe0d8',
};
const moldMixCache = new Map();
function moldMix(a, b, k) {   // a hex color k of the way to b (cached)
  const key = a + b + k; let v = moldMixCache.get(key); if (v) return v;
  const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b);
  v = '#' + A.map((c, i) => Math.round(c + (B[i] - c) * k).toString(16).padStart(2, '0')).join('');
  moldMixCache.set(key, v); return v;
}
// The mold's color at a thickness (0-5), a stage (0-2), and how much of the clue's cyan (0-1)
function moldCol(th, stage = 0, clue = 0) {
  const r = MOLD.ramps[clamp(stage | 0, 0, MOLD.ramps.length - 1)], s = MOLD.steps, c = r[th < s[0] ? 0 : th < s[1] ? 1 : th < s[2] ? 2 : 3];
  return clue > 0.04 ? moldMix(c, MOLD.clue, Math.round(clue * 20) / 20) : c;
}

// ---------------- Seq: the cutscenes' shared timing pieces (G0D waking, dying, the fake win, the stand's hole, the end) ----------------
// Each cutscene keeps its own timing table (G0D_WAKE, G0D_DIE... in engine/heaven.js, tuned by eye) and its own state.
// cue(state, e): say(key, at, fn) runs fn once, the first frame e >= at (state.said remembers which ran).
// canSkip(e, beat): a tap may skip it (G0DF.tapSkip on, and the first beat has passed).
// skipTip(e, beat): the dim "tap to skip" cells, bottom right of the board (none when a tap can't skip).
const Seq = {
  cue: (state, e) => (k, at, fn) => { if (e >= at && !state.said[k]) { state.said[k] = true; fn(); } },
  canSkip: (e, beat) => !!G0DF.tapSkip && e > beat,
  skipTip: (e, beat) => {
    if (!Seq.canSkip(e, beat)) return [];
    const tip = 'tap to skip';
    return [...tip].map((ch, k) => ({ ch, cx: L.wc - tip.length + k, cy: BOARD_Y + L.gh - 1, col: C.dim, own: 'fx', bold: false }));
  },
};
