// NeoN+1 engine/g0dfight_loop.js: the G0D fight's gear (what works there), and its loop, board, taps, bar and overlay
// (engine/render.js, scene.js, input.js call in here).
// Moved out of engine/g0dfight.js (code review F5, 2026-12-11), which keeps G0DF, the start and stop, b0y, the maze and
// the fight. Loads after it.
'use strict';
NEON_FILES.push(['engine/g0dfight_loop.js', 'v16.99']);
// ---------------- Gear in the G0D fight and the final stand (the user, 2026-10-30: "stim should work") ----------------
// engine/active.js asks here when you're on this screen (canUse / whyNotItem / gearFx). What works: PATCH (as anywhere),
// LOTTO, ENCORE; FWALL (it takes the next INT loss: g0dfHurt); STIM; SHOE (it hits the open eye; in the final stand it
// takes out the eye you're on: INFIDEL); FRAG (big holes in the mold; it can hit the open eye); PURGE (corp nodes go);
// REWIND (the eye stays open longer; the final stand's clock); SPLIT / 0DAY (the eye nodes show through); MAGNET (what
// the mold stole comes back). Not: map gear, NUKE, the gear that clears a layer.
// (the list: data/heaven.js G0DF_GEAR)
function g0dfGearOk(stack) {
  const p = st.g0df, key = stack.key, f = p && p.fight, s = p && p.stand;
  if (!p || p.card || st.busy || p.wake) return false;
  if (key === 'stim') return !st.run.stim && !zombie() && !bloodMoney() && p.stage !== 'maze';
  if (key === 'shoe') return (f && !!f.eye) || (s && s.cur < s.eyes.length && performance.now() >= (s.openUntil || 0));
  if (key === 'frag') return !!f;
  if (key === 'purge') return !!f && f.nodes.some(n => n.kind === 'corp');
  if (key === 'rewind') return (f && !!f.eye) || !!s || (p.maze && true);
  if (key === 'split' || key === 'zeroday') return !!f && f.nodes.some(n => n.kind === 'eye' && !n.gone && !g0dfShows(f, n));
  if (key === 'magnet') return !!f && f.nodes.some(n => n.kind === 'int' || n.kind === 'cr');
  return false;
}
function g0dfGearWhy(stack) {
  const key = stack.key, p = st.g0df;
  if (!G0DF_GEAR.includes(key) && !['patch', 'lotto', 'encore', 'wall'].includes(key)) return 'no use against G0D.';
  if (key === 'shoe') return p && p.fight ? 'throw it at the open eye.' : 'nothing to throw it at.';
  if (key === 'rewind') return 'when his eye is open.';
  if (key === 'split' || key === 'zeroday') return 'no eye node buried.';
  if (key === 'magnet') return 'nothing stolen to pull back.';
  if (key === 'stim') return st.run.stim ? 'already stimmed.' : 'not now.';
  return 'not now.';
}
function g0dfGearUse(key, tier) {
  const p = st.g0df, f = p.fight, s = p.stand, now = performance.now();
  if (key === 'stim') { const run = st.run, add = Math.max(1, Math.round(run.maxInt / 2)); run.stim = { node: 'g0d', add }; run.maxInt += add; run.integrity = run.maxInt; Sound.shield(); flash(C.accent, 0.15, 0.35); return g0dfMsg(`> stim: +${add} max int.`, C.accent); }
  if (key === 'shoe') {
    if (s) { const e = s.eyes[s.cur]; if (e) { g0dfMsg('> THE SHOE. right in the eye.', C.bright); s.forceBlue = true; s.shoeKill = true; g0dfStandTap(p, Math.round(e.x), Math.round(e.y), now); s.forceBlue = false; s.shoeKill = false; return; } return; }   // (shoeKill: the last one by a shoe: "..with a shoe")
    st.run.g0dShoe = true;   // (INFIDEL: G0D, beaten with a shoe)
    g0dfMsg('> you throw a shoe. it hits him in the eye.', C.bright);
    return g0dfFightTap(p, Math.round(f.eye.x), Math.round(f.eye.y), now);
  }
  if (key === 'frag') {
    const n = [3, 4, 5, 5][tier] || 3;
    Sound.trap(); shake(10, 0.5); flash(C.danger, 0.2, 0.4);
    for (let k = 0; k < n; k++) setTimeout(() => {
      if (st.g0df !== p) return;
      const x = 3 + Math.random() * (f.W - 6), y = 2 + Math.random() * (f.H - 4), before = g0dfChunks(f, x, y, 3);
      g0dfMold(f, x, y, 3, -4, false); g0dfCrumble(f, before, x, y, 1); shake(5, 0.2);
      if (f.eye && Math.random() < 0.3) { g0dfMsg('> frag: shrapnel in the eye!', C.bright); g0dfFightTap(p, Math.round(f.eye.x), Math.round(f.eye.y), performance.now()); }
    }, k * 160);
    return g0dfMsg(`> frag: ${n} blasts in the mold.`, C.danger);
  }
  if (key === 'purge') {
    const gone = f.nodes.filter(n => n.kind === 'corp').slice(0, tier + 1);
    for (const n of gone) { g0dfBurst(n, now); f.nodes.splice(f.nodes.indexOf(n), 1); }
    return g0dfMsg(`> purged ${gone.length} corp node${gone.length === 1 ? '' : 's'}.`, C.accent);
  }
  if (key === 'rewind') {
    if (s) { s.left += tier >= 1 ? 8 : 5; return g0dfMsg(`> rewind: +${tier >= 1 ? 8 : 5}s. he slows down.`, C.accent); }
    if (f && f.eye) { f.eye.until += (tier >= 1 ? 5 : 3) * 1000; return g0dfMsg(`> rewind: his eye stays open +${tier >= 1 ? 5 : 3}s.`, C.accent); }
    return;
  }
  if (key === 'split' || key === 'zeroday') {
    const eyes = f.nodes.filter(n => n.kind === 'eye' && !n.gone && !g0dfShows(f, n)).slice(0, key === 'zeroday' && tier >= 1 ? 2 : 1);
    for (const n of eyes) g0dfMold(f, n.x + 1, n.y, 1.4, -9, false);
    Sound.ping(1568); return g0dfMsg('> ' + (key === 'split' ? 'split' : '0day') + ': an eye node, exposed.', G0DF_BLUE);
  }
  if (key === 'magnet') {
    const back = f.nodes.filter(n => n.kind === 'int' || n.kind === 'cr');
    for (const n of back) { if (n.kind === 'int') g0dfHeal(n.amount); else st.run.credits += n.amount; f.nodes.splice(f.nodes.indexOf(n), 1); }
    Sound.buy(); return g0dfMsg('> magnet: what it stole, back.', C.money);
  }
}

// ---------------- The loop, the board, taps (engine/render.js, engine/scene.js, engine/input.js) ----------------
function g0dfTick(now, dt) {
  const p = st.g0df;
  if (!p || st.mode !== 'g0df' || st.pause || st.dev || st.shell || st.wipe || p.card) return;
  if (p.pend && now >= (p.boyHold || 0)) { setMsg(p.pend[0], p.pend[1], p.pend[2] || null); p.pend = null; }   // the line that waited for b0y
  if (p.wake) return g0dWakeTick(p, now, dt);   // the wake-up (engine/heaven.js)
  if (p.stage === 'fight') g0dfFightTick(p, now, dt);
  if (p.stage === 'stand') g0dfStandTick(p, now, dt);
}
function buildG0df(ctx) {
  const p = st.g0df, { put, bg, now } = ctx;
  if (!p) return;
  if (p.card) {   // a card between stages
    const c = p.card, y0 = BOARD_Y + Math.floor((L.gh - c.lines.length) / 2);
    c.lines.forEach((l, k) => put(Math.floor((L.wc - l.length) / 2), y0 + k, l, k === 0 ? c.col : l.startsWith('tap') ? (Math.floor(now / 500) % 2 ? C.bright : C.mid) : C.text, 'ui', k === 0));
    return;
  }
  if (p.wake) return g0dWakeDraw(p, put, bg, now);
  const keep = g0dfBoyCells(p, now);   // b0y on top: nothing draws under his marks (round 5)
  const put2 = keep.size ? (x, y, s, ...r) => { s = String(s); for (let k = 0; k < s.length; k++) if (!keep.has((x + k) + ',' + y)) put(x + k, y, s[k], ...r); } : put;
  if (p.stage === 'fight') g0dfFightDraw(p, put2, bg, now);
  if (p.stage === 'stand') g0dfStandDraw(p, put2, bg, now);
  g0dfBoyDraw(p, put, bg, now);
}
// A tap at (cx, cy) in cells (the whole screen). Returns true when the prototype took it.
function g0dfTap(cx, cy) {
  const p = st.g0df;
  if (!p || st.mode !== 'g0df') return false;
  const x = Math.floor(cx), y = Math.floor(cy) - BOARD_Y, now = performance.now();
  if (p.wake) { if (y >= 0 && y < L.gh) g0dWakeSkip(); return y >= 0 && y < L.gh; }   // the wake-up: taps wait for the mold
  // the fight: mold spilled off the board (the header, the terminal, the tray) is smashed where you tap it, before
  // whatever is under it (your gear) gets the tap (round 12)
  if (p.stage === 'fight' && !p.card && (y < 0 || y >= L.gh)) {
    const ay = y + BOARD_Y;
    if (!(g0dfAt(p.fight, x, ay) >= 0.6 || g0dfAt(p.fight, x - 1, ay) >= 0.6 || g0dfAt(p.fight, x + 1, ay) >= 0.6)) return false;
    if (p.fight.hands && p.fight.hands.burning) { g0dfHurt(p, 1, 'HANDS OFF. -1 INT.', 'burn'); return true; }
    return g0dfSpillSmash(p, x, ay);
  }
  if (y < 0 || y >= L.gh) return false;
  if (p.card) { if (now - p.card.at > 500) { const go = p.card.next; p.card = null; go(); } return true; }
  if (p.stage === 'fight') g0dfFightTap(p, x, y, now);
  if (p.stage === 'stand') g0dfStandTap(p, x, y, now);
  return true;
}
// Over the finished screen: G0D's bar in the header (the fight, the final stand), the mold reaching for your INT.
// G0D's bar (round 15): one row, all the way across, G0D in the middle. Health left is a solid block (the text in the
// background color on it), health gone is a dim line (the text in red). A hit flashes the chunk it took.
function g0dfBar(cells, bgs, hp) {
  const y = G0DF_BAR_ROW, w = L.wc, n = Math.max(0, Math.min(w, Math.round(hp.f * w))), was = hp.hit ? Math.round(hp.was * w) : n;
  const label = ' G0D ', at = Math.floor((w - label.length) / 2);
  const out = cells.filter(c => Math.round(c.cy) !== y);
  for (let i = 0; i < w; i++) {
    const full = i < n, lost = i >= n && i < was, tch = i >= at && i < at + label.length ? label[i - at] : null;
    if ((full || lost) && bgs) bgs.push({ cx: i, cy: y, w: 1, col: lost ? C.bright : C.danger, alpha: 1 });
    const ch = tch && tch !== ' ' ? tch : full || lost ? null : '─';
    if (ch) out.push({ ch, cx: i, cy: y, col: full || lost ? C.bg : tch ? C.danger : C.dangerDim, own: 'hud', bold: !!tch });
  }
  return out;
}
// G0D's eye (round 26): 13 x 5. It looks around (the pupil slides), blinks now and then, flinches when hit (squeezes, jolts),
// gets bloodshot as his health drops; found the second eye: it widens, a ring pulses round it. Under it: time left, hits left.
function g0dfEyeDraw(p, f, put, bg, take, now, Y) {
  const e = f.eye, hs = FX.hs, age = now - e.at, hurt = now - f.hitAt < 320, left = Math.max(0, (e.until - now) / 1000);
  const jolt = now - f.hitAt < 200 ? (Math.floor(now / 50) % 2 ? 1 : -1) : 0;
  const x = Math.round(e.x) + jolt, y = Math.round(e.y);
  const look = Math.round(Math.sin(now / 700 + e.at) * 1.6 + Math.sin(now / 263) * 0.6);   // -2..2: where it's looking
  const blink = !hurt && (now + e.at) % 3400 < 140;
  const pupil = hurt ? 'o' : e.bonus ? '@' : (Math.floor(now / 500) % 5 === 4 ? 'O' : '@');
  const iris = '  ' + ' '.repeat(2 + look) + '(' + pupil + ')' + ' '.repeat(2 - look) + '  ';   // 11 wide
  let art = blink || hurt
    ? ['   .-----.   ', " .'       '. ", hurt ? '(  >-----<  )' : '(  -------  )', " '.       .' ", "   '-----'   "]
    : ['   .-----.   ', " .'       '. ", '(' + iris + ')', " '.       .' ", "   '-----'   "];
  if (age < 110) art = ['             ', '             ', '     (o)     ', '             ', '             '];   // it opens (round 5)
  else if (age < 230) art = ['             ', '    .---.    ', '   ( (@) )   ', "    '---'    ", '             '];
  // the eye is its own hit counter (round 27): blue = hits left, scattered over it; one eye node found: about half blue,
  // both: all blue; every hit blasts some blue off and it turns red; all red: it shuts. Its last 2s it flickers.
  const frac = g0dfEyeBlue(e), ending = left < 2 && Math.floor(now / (left < 1 ? 70 : 130)) % 2;
  art.forEach((l, j) => {
    take(x - 6, y - 2 + j, 13);
    for (let k = 0; k < l.length; k++) {
      const ch = l[k]; if (ch === ' ') continue;
      if (j === 4 && k >= 4 && k <= 8 && age >= 230) continue;   // (the timer's spot)
      const inner = '()@oO><-'.includes(ch) && j === 2;
      const blue = hs(k * 7.7 + j * 3.1 + e.seed) < frac;
      put(x - 6 + k, Y + y - 2 + j, ch, ending ? C.dim : hurt && inner ? C.bright : blue ? G0DF_BLUE : G0DF_RED, 'fx', inner || blue);
    }
  });
  if (age >= 230) {   // the time left, in the bottom edge of the eye (round 28): '--7s-'; it flashes when the second eye adds time
    const t = Math.ceil(left) + 's', mid = ('-'.repeat(Math.floor((5 - t.length) / 2)) + t).padEnd(5, '-').slice(0, 5);
    const fresh = e.bonusAt && now - e.bonusAt < 500;
    put(x - 6 + 4, Y + y + 2, mid, ending ? C.dim : fresh ? C.bright : left < 2 ? G0DF_RED : C.text, 'fx', true);
  }
  if (e.bonus) {   // the combo: a ring pulses round it
    const pulse = Math.floor((now - (e.bonusAt || now)) / 110) % 2;
    for (let k = -7; k <= 7; k += 2) { const cx = x + k + (pulse ? 1 : 0); put(cx, Y + y - 3, '·', G0DF_BLUE, 'fx', true); put(cx, Y + y + 3, '·', G0DF_BLUE, 'fx', true); take(cx, y - 3, 1); take(cx, y + 3, 1); }
    for (const dy of [-2, -1, 0, 1, 2]) { put(x - 8, Y + y + dy, ':', G0DF_BLUE, 'fx', !!pulse); put(x + 8, Y + y + dy, ':', G0DF_BLUE, 'fx', !!pulse); take(x - 8, y + dy, 1); take(x + 8, y + dy, 1); }
  }
}
// How blue the eye is: hits left, out of what it can take (one eye node: half of it; both: all of it).
const g0dfEyeBlue = e => Math.max(0, e.cap - e.hits) / (e.bonus ? e.cap : e.cap * 2);
// A hit: the blue that turns red blasts off the eye (round 27).
function g0dfEyeChip(e, before) {
  if (reduced()) return;
  const after = g0dfEyeBlue(e), hs = FX.hs, cells = [], art = ['   .-----.   ', " .'       '. ", '(           )', " '.       .' ", "   '-----'   "];
  art.forEach((l, j) => { for (let k = 0; k < l.length; k++) { if (l[k] === ' ') continue; const v = hs(k * 7.7 + j * 3.1 + e.seed); if (v < before && v >= after) cells.push({ ch: l[k], x: pxX(e.x - 6 + k), y: pxY(BOARD_Y + e.y - 2 + j), col: G0DF_BLUE }); } });
  for (let k = 0; k < 8; k++) cells.push({ ch: pickR(['*', '.', 'o', ',', '`'], Math.random), x: pxX(e.x + rand(-5, 5)), y: pxY(BOARD_Y + e.y + rand(-2, 2)), col: pickR([G0DF_BLUE, C.bright], Math.random) });
  explode(cells, pxX(e.x), pxY(BOARD_Y + e.y), { power: 1.2, grav: 0.9, life: [0.4, 0.9] });
}
// The chunk a hit takes off G0D's bar breaks off and falls (round 26).
function g0dfBarBreak(from, to) {
  if (reduced()) return;
  const w = L.wc, a = Math.round(to / G0DF.hp * w), b = Math.round(from / G0DF.hp * w), y = G0DF_BAR_ROW, cells = [];
  for (let x = a; x < Math.max(b, a + 1); x++) for (let k = 0; k < 3; k++) cells.push(k === 0 ? { ch: ' ', x: pxX(x), y: pxY(y), col: C.bg, bg: G0DF_RED } : { ch: pickR(['▓', '▒', '█', '#', '%'], Math.random), x: pxX(x + rand(-0.3, 0.3)), y: pxY(y), col: pickR([G0DF_RED, C.danger, C.bright], Math.random) });
  for (let k = 0; k < 10; k++) cells.push({ ch: pickR(['*', '+', '·', "'"], Math.random), x: pxX((a + b) / 2 + rand(-2, 2)), y: pxY(y), col: pickR([C.bright, '#ffd36a', G0DF_RED], Math.random) });   // (round 5: it pops)
  explode(cells, pxX((a + b) / 2), pxY(y) - L.chh * 0.8, { power: 1.4, grav: 1.6, life: [0.5, 1.2] });
  Sound.barPop(); flash(C.bright, 0.06, 0.12);
}
function g0dfOverlay(cells, now, bgs) {
  const p = st.g0df;
  if (!p || p.card) return cells;
  if (p.wake) return g0dWakeOverlay(cells, now, bgs);   // the wake-up: his bar comes in
  let out = cells;
  if (p.stage === 'fight') {
    const f = p.fight;
    out = g0dfBar(out, bgs, { f: f.hp / G0DF.hp, was: (f.hp + 1) / G0DF.hp, hit: now - f.hitAt < 260 || now - (f.healAt || 0) < 260 });
    if (f.stageAt && now - f.stageAt < 1400 && Math.floor((now - f.stageAt) / 140) % 2 === 0) {   // STAGE 2 / 3 (round 24)
      const t = `STAGE ${f.stage + 1}`, x0 = Math.floor((L.wc - t.length - 4) / 2), y = BOARD_Y + Math.floor(f.H / 2);
      out = out.filter(c => !(Math.round(c.cy) === y && c.cx >= x0 && c.cx < x0 + t.length + 4));
      if (bgs) bgs.push({ cx: x0, cy: y, w: t.length + 4, col: G0DF_RED, alpha: 1 });
      [...('  ' + t + '  ')].forEach((ch, k) => out.push({ ch, cx: x0 + k, cy: y, col: C.bg, own: 'fx', bold: true }));
    }
    if (f.sp) {   // the spill (round 12)
      const burn = f.hands && f.hands.burning, heat = f.hands ? Math.min(1, (now - f.hands.at) / 1000 / G0DF.charge) : 0, cover = new Set(), add = [];
      for (const y of g0dfSpillRows()) for (let x = 0; x < f.W; x++) {
        const th = f.sp[y * f.W + x]; if (!(th >= 0.6)) continue;
        const red = burn || (heat && FX.hs(x * 3.7 + y * 11.3) < heat * 0.7);   // the charge reddens it bit by bit, the burn all of it (round 17)
        const col = red ? (th > 2.5 ? G0DF_RED : C.dangerDim) : g0dfMoldCol(th, f.stage);
        if (th >= G0DF_SEE) { cover.add(x + ',' + y); if (bgs) bgs.push({ cx: x, cy: y, w: 1, col: C.bg, alpha: 1 }); add.push({ ch: g0dfMoldGlyph(th, x, y, now), cx: x, cy: y, col, own: 'fx', bold: false }); }
        else add.push({ ch: g0dfMoldGlyph(th, x, y, now), cx: x, cy: y, col: red ? C.dangerDim : moldCol(2.6, f.stage), own: 'fx', bold: true });   // thin: a speck over what's there (it flows too)
      }
      out = out.filter(c => !cover.has(Math.round(c.cx) + ',' + Math.round(c.cy))).concat(add);
    }
  }
  if (p.stage === 'stand') { const s = p.stand; out = s.hole && now < s.openUntil ? g0dHoleOverlay(out, now, bgs, s) : g0dfBar(out, bgs, { f: (s.eyes.length - s.cur) / s.eyes.length }); }   // (out of the hole: the mold and his bar coming back: engine/heaven.js)
  if (p.stage === 'fight' && G0DF.boy && p.boy && !g0dfBoyResting(p.boy)) {   // b0y up in the header (pointing at the mold on your INT) (round 5: not while he rests: he's in the tray then)
    const c = p.boy.curs[0], sx = Math.round(c.x), sy = BOARD_Y + Math.round(c.y);
    if (sy >= 1 && sy < BOARD_Y) {   // (up here his cursor goes under the spot: there's no room above)
      const at = g0dBoyPlace(sx, sy, !!c.point, L.hc), cellsOf = (x, y) => Math.round(y) * 1000 + x;
      const put = (x, y, str, col, own, bold) => { str = String(str); for (let k = 0; k < str.length; k++) { const key = cellsOf(x + k, y); out = out.filter(o => cellsOf(Math.round(o.cx), o.cy) !== key); out.push({ ch: str[k], cx: x + k, cy: y, col, own: 'fx', bold }); } };
      const bg = (x, y, w, col, alpha) => { if (bgs) bgs.push({ cx: x, cy: y, w, col, alpha }); };
      drawHkCursor(put, bg, at.x, at.y, 'b0y', { say: c.tag || null });   // (the hackers' cursor: engine/hackers.js)
      if (at.v) drawHkPoint(put, bg, at.v.x, at.v.y, 'b0y', now);
    }
  }
  return out;   // (b0y resting: the [b] button shows him, engine/heaven_mold.js buildBoyBtn)
}
