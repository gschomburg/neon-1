// NeoN+1 engine/cerberus.js: CERBERUS, the H3AV3N seed's sector 1 boss (docs/quests/system_failure.md). Registered on HEAVEN
// (engine/heaven.js), not CORPS: corpDef looks there too. Moved out of engine/heaven.js (code review F2, 2026-12-11).
'use strict';
NEON_FILES.push(['engine/cerberus.js', 'v17.00']);


// ---------------- CERBERUS (the H3AV3N seed's sector 1 boss; docs/quests/system_failure.md, settled 2026-10-30/31) ----------------
// A corp d0g built. Three heads: three eyes, sitting on the nodes (they aren't nodes). Each goes red, then blue, then
// hops to another node. Tap a blue eye: it looks at the real node, and the node blinks a second. Tap a red one: it
// bites (-1 INT). The eyes show through everything. The board is under the M0LD, and here you can break it: a tap on a
// node under mold scrapes it (the way you'll dig in the G0D fight); a node you can see is a pick. The mold grows back.
// Its boss layer: thicker mold, faster eyes. b0y doesn't help much here: he tells you what to do ([b]: a tip).
// Its mod: BLEACH (data/mods.js). Its music: ROOT ACCESS (the user's notes: "cerberus maybe").
// (Round 2, the user 2026-10-31, walking in blind it wasn't clear:) each layer starts clear and the mold grows in, in
// fingers from the edges (grow ms; the eyes come once it's in); you can dig anywhere on the board (boardTap: input.js);
// on the first layer b0y walks you through it, a line as each thing happens; an eye that lands on the real node leaves
// before it goes blue (it never sits there a whole cycle).
// (A plain CERBERUS for the regular game, without the mold, is a note in docs/quests/system_failure.md.)
// HAD3S's CERBERUS (cb.plain, the user 2026-11-04): no mold at all, the eyes are the whole tell; blue is shorter
// (CERB.plainBlue / plainBossBlue) so it still bites; b0y isn't with you yet: no teaching.
const CERB = { eyes: 3, red: 1.9, blue: 1.0, bossRed: 1.35, bossBlue: 0.75, plainBlue: 0.8, plainBossBlue: 0.6, mold: [1.7, 1.6], bossMold: [2.3, 1.6], regrow: 0.14, scrape: 2.1, look: 1100, hold: 900, grow: 2800, cellGrow: 300 };   // (hold: the clear board a beat first)
const CERB_TEACH = { grow: "it's growing over the nodes.", dig: 'tap the mold. it breaks here.', eyes: 'the eyes. wait for blue. tap.', look: "that's the real one. dig it!" };   // (b0y, the first layer; ~30 fit)
const cerbTeach = (cb, k) => { if (!cb.teach || cb.taught[k] || !G0DF.boy) return; cb.taught[k] = true; setMsg('> b0y: ' + CERB_TEACH[k], G0DF_BLUE); };
// Break the mold around a cell (screen x, y): returns how thick it was there (0: nothing to break)
function cerbScrape(cb, cx, cy, now) {
  const W = L.wc, bl = has('bleach') ? 1.4 : 1, R = 1.8 * bl, bits = [];
  let th = 0;
  for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) for (let x = Math.floor(cx - R * 2.2); x <= Math.ceil(cx + R * 2.2); x++) {
    if (x < 0 || x >= W || y < BOARD_Y || y >= BOARD_Y + L.gh) continue;
    const d = Math.hypot((x - cx) / 2.2, y - cy) / R; if (d >= 1) continue;
    const j = y * W + x, was = cb.m[j]; cb.scr[j] = 1;
    if (was < 0.6) continue;
    th = Math.max(th, was);
    cb.m[j] = Math.max(0, was - CERB.scrape * bl * (1 - d * 0.5));
    if (bits.length < 18 && Math.random() < 0.6 && !reduced()) bits.push({ ch: g0dfMoldGlyph(was, x, y, now), x: pxX(x), y: pxY(y), col: moldCol(was, cb.boss ? 1 : 0) });
  }
  if (!th) return 0;
  if (bits.length) explode(bits, pxX(cx), pxY(cy) - L.chh * 0.5, { power: 0.45, grav: 1.4, life: [0.3, 0.7] });
  Sound.moldBreak(th);
  if (!cb.said && !cb.teach) { cb.said = true; setMsg('> the mold breaks here. dig it out.', moldCol(2.6, 0)); }
  return th;
}
const CERB_TIPS = ['blue eye: tap it. it looks.', 'red eye: hands off. it bites.', 'the mold breaks here. dig.', 'i built this. wait for blue.'];   // (the terminal fits ~30 after b0y:)
HEAVEN.cerberus = {
  key: 'cerberus', name: 'CERBERUS', code: 'CB', level: 5,
  intel: '"three heads. none of them sleep."',
  tell: null, pay: 1.6, noOdds: true,
  bossDesc: 'boss: thicker mold, faster eyes.',
  rules: () => st.run && st.run.quest === 'had3s' ? 'tap blue eyes. red ones bite.' : 'tap blue eyes. dig the mold.',   // (the map's box: one line, the user)
  mods: ['bleach'],
  layerMsg: (lv, c) => ({ text: lv.cb && lv.cb.boss ? '> faster eyes. thicker mold.' : `> ${lv.n} nodes. three eyes. one is real.`, col: C.text }),
  dress(lv, k) {
    const plain = !!(st.run && st.run.quest === 'had3s');   // HAD3S: no mold
    lv.cb = { boss: k.boss, plain, seed: k.r() * 1000, eyes: [], m: null, look: null, said: false, teach: !plain && k.idx === 0 && !(st.corp && st.corp.cbTaught), taught: {} };
  },
  // a tap anywhere else on the board (not a node): it digs
  boardTap(x, y) {
    const lv = st.lv, cb = lv && lv.cb;
    if (!cb || !cb.m || lv.shownAt == null || st.busy) return false;
    return !!cerbScrape(cb, x, y, performance.now());
  },
  hint(lv) { return lv.cb ? { text: lv.cb.plain ? 'blue: tap it. red: hands off.' : 'blue: tap it. red: hands off. dig.', col: C.mid } : null; },
  // a tap: an eye (blue: it looks; red: it bites), the mold (it breaks), or a pick
  intercept(i) {
    const lv = st.lv, cb = lv && lv.cb, t = lv && lv.tiles[i], now = performance.now();
    if (!cb || !t || !cb.m || lv.shownAt == null) return false;
    const e = cb.eyes.find(o => o.tile === t);
    if (e) {
      if (cerbBlue(e, now)) {   // it looks at the real node
        cb.look = { from: t, at: now }; e.hop = true;
        Sound.ping(1568); flash(G0DF_BLUE, 0.12, 0.25);
        if (cb.teach && !cb.taught.look) { cerbTeach(cb, 'look'); if (st.corp) st.corp.cbTaught = true; }
        else setMsg('> it looks. there.', G0DF_BLUE);
      } else {   // it bites
        hurt(1); Sound.trap(); flash(G0DF_RED, 0.25, 0.5); shake(7, 0.35);
        setMsg('> red. it bites. -1 INT.', C.danger);
        if (st.run.integrity <= 0) die();
      }
      return true;
    }
    const { tx, ty } = tileOrigin(t), W = L.wc;
    let th = 0; for (let y = ty + 1; y <= ty + 3; y++) for (let x = tx + 1; x <= tx + 5; x++) th = Math.max(th, cb.m[y * W + x] || 0);
    if (th >= 0.6) { cerbScrape(cb, tx + 3, ty + 2, now); return true; }   // under the mold: it breaks
    return false;   // you can see it: a pick
  },
  overlay(ctx, lv, now) {
    const cb = lv.cb;
    if (!cb || lv.shownAt == null) return;
    const W = L.wc, Y = BOARD_Y, H = L.gh, hs = FX.hs, dt = Math.min(0.05, (now - (cb.last || now)) / 1000); cb.last = now;
    const base = cb.boss ? CERB.bossMold : CERB.mold;
    if (!cb.m) {   // the mold: it grows in over the clear board, in fingers from the edges (arr: when it gets to a cell)
      cb.m = new Float32Array(W * L.hc); cb.cap = new Float32Array(W * L.hc); cb.arr = new Float32Array(W * L.hc); cb.scr = new Uint8Array(W * L.hc); cb.t0 = now;
      const maxE = Math.max(1, Math.min(W / 4.4, H / 2));
      for (let y = Y; y < Y + H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, sx = Math.min(x, W - 1 - x) / 2.2, sy = Math.min(y - Y, Y + H - 1 - y), e = Math.min(1, Math.min(sx, sy) / maxE);
        const n = sx < sy ? g0dfNoise3(x * 0.1, y * 0.55, cb.seed + 7) : g0dfNoise3(x * 0.5, y * 0.12, cb.seed + 7);   // (fingers: along the way in from the nearest edge)
        cb.cap[i] = cb.plain ? 0 : base[0] + base[1] * g0dfNoise3(x * 0.3, y * 0.5, cb.seed);   // (plain: no mold)
        cb.arr[i] = CERB.hold + e * CERB.grow * (0.12 + 0.88 * Math.pow(n, 1.6));
      }
    }
    const ge = now - cb.t0, growing = ge < CERB.hold + CERB.grow + CERB.cellGrow;
    if (growing) for (let i = 0; i < cb.m.length; i++) {   // it grows in (where you haven't dug)
      if (!cb.cap[i] || cb.scr[i]) continue;
      const g = clamp((ge - cb.arr[i]) / CERB.cellGrow, 0, 1) * cb.cap[i];
      if (g > cb.m[i]) cb.m[i] = g;
    }
    if (cb.teach && ge > CERB.hold) cerbTeach(cb, 'grow');
    if (cb.teach && ge > CERB.hold + CERB.grow + 400 && cb.taught.grow) cerbTeach(cb, 'dig');
    // it grows back (slowly; not where an eye just looked)
    const lookOn = cb.look && now - cb.look.at < CERB.look;
    if (!st.busy) for (let i = 0; i < cb.m.length; i++) if ((!growing || cb.scr[i]) && cb.m[i] < cb.cap[i]) cb.m[i] = Math.min(cb.cap[i], cb.m[i] + CERB.regrow * dt * (cb.m[i] < 0.6 ? 0.35 : 1));
    // the eyes: on closed nodes, red then blue, then they hop (once the mold is in); one on the real node leaves before blue
    const closed = lv.tiles.filter(t => t.state === 'closed' && !t.hidden), red = cb.boss ? CERB.bossRed : CERB.red, real0 = lv.tiles[lv.safe];
    const blue = cb.plain ? (cb.boss ? CERB.plainBossBlue : CERB.plainBlue) : cb.boss ? CERB.bossBlue : CERB.blue;
    if (!cb.eyes.length && closed.length) for (let k = 0; k < Math.min(CERB.eyes, closed.length); k++) cb.eyes.push({ tile: null, at: now, wait: cb.t0 + (cb.plain ? 700 : CERB.hold + CERB.grow) + k * 520, red, blue, k });   // (plain: no mold to wait for)
    for (const e of cb.eyes) {
      if (e.wait) { if (now < e.wait) continue; e.wait = 0; if (cb.teach && cb.taught.dig) setTimeout(() => cerbTeach(cb, 'eyes'), 1600); }
      if (e.rest) { if (now < e.rest) continue; e.rest = 0; }
      const cyc = (e.tile === real0 ? red : red + blue) * 1000;   // (on the real node: it leaves before it goes blue)
      if (!e.tile || e.tile.state !== 'closed' || e.hop || now - e.at > cyc) {   // a new spot (not where another eye is)
        const free = closed.filter(t => t !== e.tile && !cb.eyes.some(o => o !== e && o.tile === t));   // (somewhere new)
        // only the real node left for it (VIRUS burned the rest, the other eyes on what's left): it rests a cycle off the
        // board. Before, it kept landing back on the real node, red, and you couldn't tap it (the user's playtest)
        if (!free.some(t => t !== real0)) { e.tile = null; e.hop = false; e.rest = now + red * 1000; continue; }
        e.tile = pickR(free, Math.random); e.at = now + (e.hop ? 250 : 0); e.hop = false;
      }
    }
    // draw: the mold (it hides the nodes), the look, the eyes over everything
    const covered = new Set();
    for (let y = Y; y < Y + H; y++) for (let x = 0; x < W; x++) if (cb.m[y * W + x] >= 0.6) covered.add(x + ',' + y);
    const keep = ctx.cells.filter(c => !covered.has(Math.round(c.cx) + ',' + Math.round(c.cy)));
    ctx.cells.length = 0; ctx.cells.push(...keep);
    for (const k of covered) { const [x, y] = k.split(',').map(Number), th = cb.m[y * W + x]; ctx.put(x, y, g0dfMoldGlyph(th, x, y, now), g0dfMoldCol(th, cb.boss ? 1 : 0), 'fx'); }
    const real = lv.tiles[lv.safe];
    if (lookOn && real && real.state === 'closed') {   // it looks: a line of dots to the real node; the node's corners blink
      const a = tileOrigin(cb.look.from), b = tileOrigin(real), k = (now - cb.look.at) / CERB.look;
      const steps = Math.max(Math.abs(b.tx - a.tx), Math.abs(b.ty - a.ty) * 2);
      for (let s = 1; s < steps; s++) { if (s / steps > k * 2.2) break; const x = Math.round(a.tx + 3 + (b.tx - a.tx) * s / steps), y = Math.round(a.ty + 2 + (b.ty - a.ty) * s / steps); if (s % 2 === 0) ctx.put(x, y, '·', G0DF_BLUE, 'fx', true); }
      if (Math.floor(now / 120) % 2) for (const [dx, dy, ch] of [[0, 0, '+'], [6, 0, '+'], [0, 4, '+'], [6, 4, '+']]) { ctx.bg(b.tx + dx, b.ty + dy, 1, G0DF_BLUE, 1); ctx.put(b.tx + dx, b.ty + dy, ch, C.bg, 'fx', true); }
    }
    const gt = Math.floor(now / 70);
    for (const e of cb.eyes) {
      if (!e.tile || now < e.at) continue;
      const { tx, ty } = tileOrigin(e.tile), isBlue = cerbBlue(e, now), col = isBlue ? G0DF_BLUE : G0DF_RED;
      const age = now - e.at, opening = age < 160, dart = Math.round(Math.sin(now / 380 + e.k * 2.1) * 1.2);
      const mid = opening ? '( - )' : '(' + ' '.repeat(1 + dart) + '@' + ' '.repeat(1 - dart) + ')';
      [' .-. ', mid, " '-' "].forEach((l, j) => {
        for (let q = 0; q < 5; q++) {
          const x = tx + 1 + q, y = ty + 1 + j, ch = l[q];
          const inv = isBlue ? hs(x * 3.3 + y * 7.1 + gt) > 0.15 : hs(x * 3.3 + y * 7.1 + gt) < 0.2;   // blue: solid (glitching); red: a glitch now and then
          if (inv) { ctx.bg(x, y, 1, col, 1); ctx.put(x, y, ch === ' ' ? ' ' : ch, C.bg, 'fx', true); }
          else { ctx.bg(x, y, 1, C.bg, 1); if (ch !== ' ') ctx.put(x, y, ch, col, 'fx', true); }
        }
      });
    }
  },
  counts: t => Array.from({ length: 4 }, (_, i) => clamp(t + 2 + i, 4, 9)),
};
const cerbBlue = (e, now) => (now - e.at) / 1000 >= e.red;
CORP_TELL.cerberus = 'three eyes sit on the nodes. each goes red, then blue, then moves. tap a blue eye and it looks at the real node, which blinks. tap a red one and it bites. the board is under the mold: tap a node under it to break it, then pick it.';
MUSIC_FOR.cerberus = 'rootaccess';
