// NeoN+1 engine/g0dstand.js: the G0D fight's second stage, G0D FINAL STAND (his eyes, in order, against the clock).
// Moved out of engine/g0dfight.js (code review F5, 2026-12-11), which keeps G0DF, the start and stop, b0y, the maze and
// the fight. Loads after it.
'use strict';
NEON_FILES.push(['engine/g0dstand.js', 'v16.99']);
// ---------------- G0D FINAL STAND ----------------
// All his eyes, in order. Each cycles red, then blue: tap it while it's blue. Red taps cost 2s. A clock: he's getting
// away. Not all his eyes in time = it starts over.
function g0dfStandStart(p, opts = null) {
  const W = L.wc, H = L.gh, n = G0DF.standEyes, eyes = [];
  for (let i = 0; i < n; i++) {   // a loose ring
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.3, rx = W / 2 - 7, ry = H / 2 - 4;
    eyes.push({ x: Math.round(W / 2 + Math.cos(a) * rx * (0.6 + Math.random() * 0.4)), y: Math.round(H / 2 + Math.sin(a) * ry * (0.6 + Math.random() * 0.4)), alive: true });
  }
  for (const e of eyes) { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 2.5; e.vx = Math.cos(a) * v; e.vy = Math.sin(a) * v * 0.45; e.turnAt = 0; }
  const now0 = performance.now();
  const openMs = opts && opts.hole ? G0D_HOLE.ms : G0D_STAND_OPEN;   // (out of the fake win: wires and eyes out of the mold's hole: engine/heaven.js)
  p.stand = { eyes: shuffle(eyes, Math.random), cur: 0, cycleAt: now0 + openMs + 600, left: G0DF.standTime, trail: [], trailAt: 0, openUntil: now0 + openMs, openMs, openFrom: now0, hole: !!(opts && opts.hole), said: {}, traces: [] };
  boySay("i grab his eyes. you hit 'em!");
}
const g0dfStandRed = s => G0DF.red * Math.pow(0.9, s.cur);
const G0D_EYE_DIE = { burst: 260, off: 480, end: 700 };   // ms: a final stand eye dying (round 4): glitching, small, off like a TV
const G0D_STAND_OPEN = 1500;   // ms: the stand's opening (round 2 of the H3AV3N feedback): white traces, the network draws in
// Blue = you can hit it. With b0y: while he's latched onto it (round 6: he makes it vulnerable). Without him: it cycles.
function g0dfStandBlue(s, now) {
  if (s.forceBlue) return true;   // (a SHOE: it does not wait for blue)
  if (G0DF.boy) return now < (s.latchUntil || 0);
  const e = (now - s.cycleAt) / 1000, red = g0dfStandRed(s); return e >= 0 && (e % (red + G0DF.blue)) >= red;
}
// b0y in the final stand: one cursor. He chases the eye you're on; when he gets there he latches on (it goes blue) for a
// moment, then it throws him off (red again) and he goes after it.
function g0dfStandBoy(p, now, dt) {
  const s = p.stand, b = p.boy, c = b.curs[0], e = s.eyes[s.cur];
  b.single = true; b.phase = 'stand';
  if (!e) return;
  if (now < (s.latchUntil || 0)) { c.x = e.x; c.y = e.y - 1; return; }   // holding on
  if (s.latchUntil && !s.thrown) {   // thrown off
    s.thrown = true; s.offUntil = now + g0dfStandRed(s) * 1000;
    const a = Math.random() * Math.PI * 2; c.tx = clamp(e.x + Math.cos(a) * 12, 1, L.wc - 2); c.ty = clamp(e.y + Math.sin(a) * 5, 1, L.gh - 2);
    Sound.tick();
  }
  if (now < (s.offUntil || 0)) { c.x += (c.tx - c.x) * Math.min(1, dt * 5); c.y += (c.ty - c.y) * Math.min(1, dt * 5); return; }
  const dx = e.x - c.x, dy = e.y - 1 - c.y, d = Math.hypot(dx / 2, dy), sp = 16 * dt;   // the chase
  if (d < 0.8) { s.latchUntil = now + G0DF.blue * 1300; s.thrown = false; Sound.ping(1175); return; }
  c.x += dx / Math.max(d * 2, 1e-6) * sp * 2; c.y += dy / Math.max(d, 1e-6) * sp;
}
function g0dfStandTick(p, now, dt) {
  const s = p.stand;
  if (now < (s.openUntil || 0) && s.hole) return g0dHoleTick(p, s, now, dt);   // the opening out of the hole (engine/heaven.js)
  if (now < (s.openUntil || 0)) {   // the opening: white traces from all over, faster and more; no clock yet
    s.traceAcc = (s.traceAcc || 0) + dt * 45;
    while (s.traceAcc >= 1) { s.traceAcc -= 1; g0dfTraceSpawn(s.traces, Math.random() * L.wc, 1 + Math.random() * (L.gh - 2), 0.8, 'white'); }
    g0dfTraceTick(s.traces, dt, 1, L.wc, L.gh);
    return;
  }
  for (const e of s.eyes) if (!e.alive && e.deadAt != null && !e.burst && now - e.deadAt >= G0D_EYE_DIE.burst) {   // a dying eye bursts small
    e.burst = true; Sound.trap(); shake(4, 0.2);
    if (!reduced()) { const cells = []; for (let k = 0; k < 12; k++) cells.push({ ch: pickR(['(', ')', '-', "'", '.', '@'], Math.random), x: pxX(e.x + rand(-2, 2)), y: pxY(BOARD_Y + e.y + rand(-1, 1)), col: pickR([G0DF_RED, G0DF_BLUE, C.bright], Math.random), bg: Math.random() < 0.3 ? G0DF_RED : null }); explode(cells, pxX(e.x), pxY(BOARD_Y + e.y), { power: 0.7, grav: 1.2, life: [0.4, 0.9] }); }
  }
  s.left -= dt;
  if (s.left <= 0 && !p.card) { st.run.integrity = 0; return g0dfHurt(p, 0, 'he got away.', 'away'); }
  // the eyes drift (round 4) and keep apart; the mold streams off them, a trail that fades
  const W = L.wc, H = L.gh, live = s.eyes.filter(e => e.alive), fast = 1 + s.cur * 0.08;
  s.traces = s.traces || [];
  { const doom = clamp((G0DF.standTime - s.left) / G0DF.standBurn, 0, 1);   // from the start, up to full danger by standBurn (round 20)
    if (doom > 0) { s.traceAcc = (s.traceAcc || 0) + dt * (2 + 40 * doom * doom) * (0.35 + 0.65 * live.length / s.eyes.length); /* (the clock's urgency; fewer as his eyes go) */ while (s.traceAcc >= 1) { s.traceAcc -= 1; const e = pickR(live, Math.random); if (e) g0dfTraceSpawn(s.traces, e.x + rand(-2, 2), e.y + (Math.random() < 0.5 ? -1 : 1), doom); } }
    g0dfTraceTick(s.traces, dt, doom || 1, W, H); }
  for (const e of live) {
    if (now > e.turnAt) { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 2.5; e.vx = Math.cos(a) * v; e.vy = Math.sin(a) * v * 0.45; e.turnAt = now + 1500 + Math.random() * 2000; }
    e.x += e.vx * dt * fast; e.y += e.vy * dt * fast;
    if (e.x < 4 || e.x > W - 5) { e.vx *= -1; e.x = clamp(e.x, 4, W - 5); }
    if (e.y < 2 || e.y > H - 3) { e.vy *= -1; e.y = clamp(e.y, 2, H - 3); }
  }
  for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
    const a = live[i], b = live[j], dx = a.x - b.x, dy = a.y - b.y;
    if (Math.abs(dx) < 7 && Math.abs(dy) < 3.5) { const sx = Math.sign(dx) || 1; a.x += sx * 8 * dt; b.x -= sx * 8 * dt; }
  }
  if (now > s.trailAt) {
    s.trailAt = now + 60;
    for (const e of live) s.trail.push({ x: e.x + rand(-2, 2), y: e.y + (Math.random() < 0.5 ? -1.5 : 1.5) + rand(-0.5, 0.5), at: now, k: Math.random() });
    s.trail = s.trail.filter(o => now - o.at < 1600);
  }
  if (G0DF.boy) g0dfStandBoy(p, now, dt);
}
function g0dfStandTap(p, x, y, now) {
  if (now < (p.stand.openUntil || 0)) return;   // (the opening)
  const s = p.stand, i = s.eyes.findIndex(e => e.alive && Math.abs(x - Math.round(e.x)) <= 3 && Math.abs(y - Math.round(e.y)) <= 1);
  if (i < 0) return;
  if (i !== s.cur) { Sound.deny(); return g0dfMsg('> not that one. in order.', C.mid); }
  if (!g0dfStandBlue(s, now)) { s.left -= 2; Sound.deny(); flash(G0DF_RED, 0.15, 0.3); return g0dfMsg('> red! not yet. -2s', G0DF_RED); }
  const e = s.eyes[i];
  e.alive = false; e.deadAt = now; s.cur++; s.cycleAt = now + 250; s.latchUntil = 0; s.offUntil = 0; s.thrown = false;
  Sound.shatter(); shake(6, 0.3);
  if (!reduced()) { const cells = []; for (let k = 0; k < 14; k++) cells.push({ ch: pickR(['@', '(', ')', '*', '.'], Math.random), x: pxX(e.x + rand(-2, 2)), y: pxY(BOARD_Y + e.y), col: pickR([G0DF_BLUE, C.bright], Math.random) }); explode(cells, pxX(e.x), pxY(BOARD_Y + e.y), { power: 0.8 }); }
  if (s.cur >= s.eyes.length) {
    Sound.victory ? Sound.victory() : Sound.bossWin();
    return heavenCollapse(p);   // the collapse (engine/heaven.js), then the ending. (No "there will be others": Greg, 2026-11-05.)
  }
  if (s.cur === s.eyes.length - 1) boySay('last one!');
  g0dSay(pickR(G0DF_STAND_HURT, Math.random)); Sound.static();   // (round 5: he feels it)
}
const G0DF_STAND_HURT = ['N0.', 'GRAAAH.', 'st0p. ST0P.', 'y0u c4nn0t.', 'th4t w4s m1ne.', '#@%&!!', 'Y0U ARE MEAT.'];
function g0dfStandDraw(p, put, bg, now) {
  const s = p.stand, Y = BOARD_Y, { hs, moldCh } = G0D_LOOKS, t = Math.floor(now / 120);
  // the clock running out (round 6, a first go at it): under 10s the board glows red, harder and faster as it drops
  const doom = clamp((G0DF.standTime - s.left) / G0DF.standBurn, 0, 1);   // (the traces do the warning now; the trails turn red as it builds)
  const stTr = g0dfTraceCells(s.traces || [], now), onEye0 = (x, y) => s.eyes.some(e => e.alive && Math.abs(x - Math.round(e.x)) <= 3 && Math.abs(y - Math.round(e.y)) <= 1);
  for (const [k, [ch, col, head]] of stTr) { const [x, y] = k.split(',').map(Number); if (y >= 1 && y < L.gh && !onEye0(x, y)) put(x, Y + y, ch, col, 'fx', head); }
  const opening = now < (s.openUntil || 0), drawIn = opening && !s.hole ? 1 - (s.openUntil - now) / (s.openMs || G0D_STAND_OPEN) : 1;   // the network draws in during the opening (out of the hole: the mold over it clears instead)
  const fresh = (x, y) => { if (!s.hole || !opening || !s.clr) return false; const c = s.clr[(Y + y) * L.wc + x]; return c >= 0 && now - c < 380; };   // wires just out of the mold: white
  // the network under it all (round 21: ONION's circuit, like the fight's); it goes dark red as the burn builds
  const trailAt = new Set(s.trail.map(o => Math.round(o.x) + ',' + Math.round(o.y)));
  for (let y = 1; y < L.gh; y++) for (let x = 0; x < L.wc; x++) {
    const k = x + ',' + y;
    if (stTr.has(k) || trailAt.has(k) || (!opening && onEye0(x, y))) continue;
    const h = FX.hs(x * 1.3 + y * 7.9);
    if (opening && FX.hs(x * 2.3 + y * 4.1) > drawIn) continue;
    put(x, Y + y, g0dfCircuitCh(x, y, now, L.wc, L.gh), fresh(x, y) ? C.text : h < doom * 0.6 ? C.dangerDim : h < 0.25 ? C.mid : C.dim);
  }
  // the mold streaming off the eyes: thick and bright when fresh, thinning as it fades (round 4)
  const lastRow = L.gh, onEye = (x, y) => s.eyes.some(e => e.alive && Math.abs(x - Math.round(e.x)) <= 3 && Math.abs(y - Math.round(e.y)) <= 1);
  for (const o of s.trail) {
    const x = Math.round(o.x), y = Math.round(o.y), age = (now - o.at) / 1600;
    if (y < 1 || y >= lastRow || x < 0 || x >= L.wc || onEye(x, y) || stTr.has(x + ',' + y)) continue;
    const ch = '#&%;:,.'[Math.min(6, Math.floor(age * 7))];
    put(x, Y + y, ch, doom > 0 && FX.hs(o.k * 91) < doom ? (age < 0.5 ? G0DF_RED : C.dangerDim) : age < 0.3 ? G0DF_FRESH : moldCol(age < 0.65 ? 2.6 : 1, 2));   // (the final stand: stage 2's colors, out of the fight's end)
  }
  // (round 4) the eyes glitch a little: inverting cells, a jolt, G0D for a moment; more as you take them out
  const gl = 0.03 + 0.45 * Math.pow(s.cur / s.eyes.length, 1.3), gt = Math.floor(now / 70);
  // (round 5, the user: they need to stand out from the red lines: lots of invert glitch; the one you're on solid red,
  // b0y's grab solid blue, both glitching; a dark margin round each)
  const Pe = (x, y, ch, col, bold, g, inv0 = false) => {
    const flip = hs(x * 3.3 + y * 7.1 + gt) < g * 0.5, noise = hs(x * 5.7 + y * 1.9 + gt * 3) < g * 0.2, inv = inv0 !== flip;
    if (ch === ' ' && !inv) return;
    if (inv) { bg(x, Y + y, 1, col, 1); put(x, Y + y, noise ? noiseCh() : ch, C.bg, 'fx', true); } else put(x, Y + y, noise ? noiseCh() : ch, col, 'fx', bold);
  };
  const artAt = (art, x, y, col, bold, g, inv = false) => art.forEach((l, k) => { const yy = y - (art.length >> 1) + k, x0 = x - (l.length >> 1); bg(x0 - 1, Y + yy, l.length + 2, C.bg, 1); for (let j = 0; j < l.length; j++) Pe(x0 + j, yy, l[j], col, bold, g, inv); });
  for (const e0 of s.eyes) {   // a dying eye: glitches out, bursts small, off like a TV (like his death in the fight)
    if (e0.alive || e0.deadAt == null || now - e0.deadAt > G0D_EYE_DIE.end) continue;
    const de = now - e0.deadAt, x = Math.round(e0.x), y = Math.round(e0.y), fl = Math.floor(now / 50) % 3, col = fl === 0 ? G0DF_BLUE : fl === 1 ? G0DF_RED : C.bright;
    if (de < G0D_EYE_DIE.burst) artAt([' .-. ', `(${hs(gt * 1.7) < 0.5 ? 'G0D' : ' @ '})`, " '-' "], x + (hs(gt * 2.3) < 0.4 ? (hs(gt) < 0.5 ? -1 : 1) : 0), y, col, true, 0.75);
    else if (de < G0D_EYE_DIE.off) artAt([Math.floor(now / 50) % 2 ? '(@)' : '(O)'], x, y, col, true, 0.6);
    else { const k = (de - G0D_EYE_DIE.off) / (G0D_EYE_DIE.end - G0D_EYE_DIE.off); artAt([k < 0.3 ? '-----' : k < 0.6 ? '---' : k < 0.85 ? '-' : '·'], x, y, C.bright, true, 0); }
  }
  s.eyes.forEach((e0, i) => {
    if (!e0.alive) return;
    let e = { x: Math.round(e0.x), y: Math.round(e0.y) }, small = false;
    if (opening) {   // the eyes come after the opening; out of the hole, they come out of it
      if (!s.hole) return;
      const h = g0dHoleEye(s, i, now); if (!h) return;
      e = { x: Math.round(h.x), y: Math.round(h.y) }; small = !h.big;
    }
    if (small) { bg(e.x - 1, Y + e.y, 3, C.bg, 1); put(e.x - 1, Y + e.y, '(o)', G0DF_RED, 'fx', true); return; }
    const on = i === s.cur, blue = on && g0dfStandBlue(s, now), col = blue ? G0DF_BLUE : G0DF_RED;
    const pupil = on ? '@' : 'o', god = hs(gt * 0.37 + i * 13.1) < 0.04 + gl * 0.35, jolt = hs(gt * 1.3 + i * 5.7) < 0.05 + gl * 0.3 ? (hs(gt + i) < 0.5 ? -1 : 1) : 0;
    artAt([' .-. ', god ? '(G0D)' : `( ${pupil} )`, " '-' "], e.x + jolt, e.y, col, true, on ? 0.18 + gl * 0.6 : 0.3 + gl, on);
  });
  bg(0, Y, L.wc, C.bg, 1);
  put(0, Y, `FINAL STAND   eyes ${s.eyes.length - s.cur}`, C.text, 'fx');
  const urgent = s.left < 8 && Math.floor(now / 250) % 2;
  put(L.wc - 6, Y, `${Math.max(0, s.left).toFixed(1)}s`, urgent ? C.bright : C.danger, 'fx', true);
}
