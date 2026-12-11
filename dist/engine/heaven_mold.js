// NeoN+1 engine/heaven_mold.js: THE MOLD IN THE CORPS, the H3AV3N seed's mold (batch 2 of "H3AV3N as a seed"). Moved
// out of engine/heaven.js (code review F2, 2026-12-11).
'use strict';
NEON_FILES.push(['engine/heaven_mold.js', 'v16.97']);


// ---------------- THE MOLD IN THE CORPS (batch 2 of H3AV3N as a seed; the user, 2026-10-31) ----------------
// A corp tagged M0LD (data/events.js): the mold hides part of the board. Light (sector 1): a few patches grow up, sit a
// second or two, crumble, while new ones grow somewhere else. Heavy (THE DEEP M0LD, heaven): it covers nearly all of
// it, the holes drifting slowly. The light mold only hides things (taps go through). The deep mold breaks (the user's
// playtest, 2026-10-31: it didn't seem clickable): a tap on it digs a hole that closes again (MOLD_FX.hole ms); a node
// mostly under it digs out first, then it's a pick.
// b0y ([b]) holds it back once a layer: it clears from the middle out for a few seconds.
const MOLD_FX = { patches: 2, gap: [400, 1300], r: [1.6, 3.3], grow: 600, sit: [1200, 2200], crumble: 700, heavy: 0.3, wipe: 3200, hole: 3400, holeR: 2.2, holeClose: 900 };
function moldLevel() {
  const run = st.run;
  if (st.mode === 'panel' && st.panelTitle === 'UPLINK' && run && run.quest === 'h3av3n' && (run.sector || 0) === 0 && !st.panelReveal) return 'light';   // the broken UPLINK (the user's playtest): the mold comes and goes on it too
  if (st.mode !== 'play' || !run || !st.lv || st.g0df) return null;
  const n = run.map[run.at];
  if (!n || n.mod !== 'mold') return null;
  return sectorEvent(n.sector || 0) === 'deepmold' ? 'heavy' : 'light';
}
function moldOverlay(cells, now, bgs) {
  const lvl = moldLevel();
  if (!lvl) { st.moldFx = null; return cells; }
  let m = st.moldFx;
  if (!m || m.lv !== st.lv) m = st.moldFx = { lv: st.lv, patches: [], nextAt: now + 300, wipe: null, used: false, holes: [] };
  m.heavy = lvl === 'heavy';
  const W = L.wc, y0 = BOARD_Y, y1 = BOARD_Y + L.gh, hs = FX.hs, cover = new Map(), bits = [];
  // the light patches: spawn, grow, sit, crumble
  const live = m.patches.filter(p => now - p.born < MOLD_FX.grow + p.sit + MOLD_FX.crumble);
  m.patches = live;
  if (live.length < MOLD_FX.patches + (lvl === 'heavy' ? 1 : 0) && now >= m.nextAt) {
    m.patches.push({ x: 4 + Math.random() * (W - 8), y: y0 + 1 + Math.random() * (L.gh - 4), r: (MOLD_FX.r[0] + Math.random() * (MOLD_FX.r[1] - MOLD_FX.r[0])) * (has('bleach') ? 0.65 : 1) /* (BLEACH: smaller) */, born: now, sit: rand(MOLD_FX.sit[0], MOLD_FX.sit[1]), seed: Math.random() * 100, fell: new Set() });
    m.nextAt = now + rand(MOLD_FX.gap[0], MOLD_FX.gap[1]);
  }
  for (const p of m.patches) {
    const e = now - p.born, gk = 1 - Math.pow(1 - clamp(e / MOLD_FX.grow, 0, 1), 2), ck = clamp((e - MOLD_FX.grow - p.sit) / MOLD_FX.crumble, 0, 1), R = p.r * gk;
    for (let y = Math.floor(p.y - p.r - 1); y <= Math.ceil(p.y + p.r + 1); y++) for (let x = Math.floor(p.x - p.r * 2.2 - 2); x <= Math.ceil(p.x + p.r * 2.2 + 2); x++) {
      if (x < 0 || x >= W || y < y0 || y >= y1) continue;
      const d = Math.hypot((x - p.x) / 2.2, y - p.y) + hs(x * 7.3 + y * 3.1 + p.seed) * 1.1;
      if (d >= R) continue;
      const k = x + ',' + y, v = hs(x * 2.9 + y * 5.7 + p.seed);
      if (v < ck) {   // crumbled: it falls
        if (!p.fell.has(k)) { p.fell.add(k); if (bits.length < 30 && !reduced()) { const th = 1 + 3 * (1 - d / p.r); bits.push({ ch: g0dfMoldGlyph(th, x, y, now), x: pxX(x), y: pxY(y), col: g0dfMoldCol(th, 0) }); } }
        continue;
      }
      cover.set(k, Math.max(cover.get(k) || 0, 1 + 3 * clamp(1 - d / p.r, 0, 1)));
    }
  }
  if (bits.length) explode(bits, pxX(W / 2), pxY(y0), { power: 0.12, grav: 2, life: [0.5, 1] });
  // the deep mold: nearly all of it, the holes drifting
  if (lvl === 'heavy') for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
    const v = g0dfNoise3(x * 0.16, y * 0.34, now * 0.00025);
    if (v > MOLD_FX.heavy + (has('bleach') ? 0.12 : 0)) cover.set(x + ',' + y, Math.max(cover.get(x + ',' + y) || 0, 1.2 + 3 * (v - MOLD_FX.heavy) / (1 - MOLD_FX.heavy)));
  }
  // b0y holds it back: a hole from the middle out, then it closes again
  if (m.wipe) {
    const e = now - m.wipe.at;
    if (e > MOLD_FX.wipe) m.wipe = null;
    else {
      // (the user's playtest: it could be better) it opens to just short of the corners: his blue edge holds the mold
      // there, trembling, his cursors on it (engine/hackers.js drawHkCursor)
      const k = Math.min(1, e / 500) * (e > MOLD_FX.wipe - 700 ? (MOLD_FX.wipe - e) / 700 : 1), Rw = k * Math.hypot(W / 4.4, L.gh / 2) * 0.86 + Math.sin(now / 90) * 0.15, cx = (W - 1) / 2, cy = y0 + L.gh / 2;
      const dOf = (x, y) => Math.hypot((x - cx) / 2.2, y - cy) + hs(x * 1.7 + y * 9.1) * 1.5;
      for (const key of [...cover.keys()]) { const [x, y] = key.split(',').map(Number); if (dOf(x, y) < Rw) cover.delete(key); }
      m.rim = { Rw, dOf };
    }
  }
  if (!m.wipe) m.rim = null;
  // the holes you dug (the deep mold): open, then they close in again
  m.holes = m.holes.filter(h => now - h.at < MOLD_FX.hole);
  for (const h of m.holes) {
    const e = now - h.at, R = h.r * (e > MOLD_FX.hole - MOLD_FX.holeClose ? (MOLD_FX.hole - e) / MOLD_FX.holeClose : 1);
    for (const key of [...cover.keys()]) { const [x, y] = key.split(',').map(Number); if (Math.hypot((x - h.x) / 2.2, y - h.y) + hs(x * 3.7 + y * 1.9) * 0.6 < R) cover.delete(key); }
  }
  m.cover = cover;
  if (!cover.size) return cells;
  const out = cells.filter(c => !cover.has(Math.round(c.cx) + ',' + Math.round(c.cy)));
  const rim = [];
  for (const [k, th] of cover) {
    const [x, y] = k.split(',').map(Number), onRim = m.rim && m.rim.dOf(x, y) - m.rim.Rw < 1.1;
    if (bgs) bgs.push({ cx: x, cy: y, w: 1, col: C.bg, alpha: 1 });
    if (onRim) rim.push([x, y]);
    out.push({ ch: g0dfMoldGlyph(th, x, y, now), cx: x, cy: y, col: onRim ? G0DF_BLUE : g0dfMoldCol(th, lvl === 'heavy' ? 1 : 0), own: 'fx', bold: onRim });
  }
  if (rim.length > 4 && bgs) {   // b0y's cursors on his edge (the hackers' cursor: engine/hackers.js): one up at the top left ("hold"), one down at the bottom right
    const by = f => rim.reduce((a, c) => (f(c) < f(a) ? c : a));
    const marks = [[by(c => c[0] + 2.2 * (c[1] - y0)), 'hold'], [by(c => -(c[0] + 2.2 * (c[1] - y0))), null]];
    const put = (x, y, str, col, own, bold) => { str = String(str); for (let k = 0; k < str.length; k++) { const cx = x + k, i = out.findIndex(c => Math.round(c.cx) === cx && Math.round(c.cy) === y); if (i >= 0) out.splice(i, 1); out.push({ ch: str[k], cx, cy: y, col, own: 'fx', bold }); } };
    const bg = (x, y, w, col, alpha) => bgs.push({ cx: x, cy: y, w, col, alpha });
    for (const [[x, y], say] of marks) drawHkCursor(put, bg, clamp(x - 1, 0, W - 3), y, 'b0y', say ? { say } : { tag: false });   // (the bottom one: no tag, it would hang off the board)
  }

  return out;
}
// Dig the deep mold at a cell (screen x, y): true if there was mold there to break
function moldDig(cx, cy) {
  const m = st.moldFx, now = performance.now();
  if (!m || !m.heavy || !m.cover || st.busy || moldLevel() !== 'heavy') return false;
  let th = 0; for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 2; x <= cx + 2; x++) th = Math.max(th, m.cover.get(x + ',' + y) || 0);
  if (!th) return false;
  m.holes.push({ x: cx, y: cy, at: now, r: MOLD_FX.holeR * (has('bleach') ? 1.4 : 1) });
  if (!reduced()) { const bits = []; for (let k = 0; k < 14; k++) { const x = cx + Math.round(rand(-4, 4)), y = cy + Math.round(rand(-1.5, 1.5)), t = m.cover.get(x + ',' + y); if (t) bits.push({ ch: g0dfMoldGlyph(t, x, y, now), x: pxX(x), y: pxY(y), col: moldCol(t, 1) }); } if (bits.length) explode(bits, pxX(cx), pxY(cy) - L.chh * 0.5, { power: 0.45, grav: 1.4, life: [0.3, 0.7] }); }
  Sound.moldBreak(th);
  if (!m.dugMsg) { m.dugMsg = true; setMsg('> it breaks. it grows back. quick.', moldCol(2.6, 1)); }
  return true;
}
// A tap on a node mostly under the deep mold digs it out (not a pick)
function moldDigTile(t) {
  const m = st.moldFx;
  if (!t || !m || !m.heavy || !m.cover || moldLevel() !== 'heavy') return false;
  const { tx, ty } = tileOrigin(t); let n = 0;
  for (let y = ty + 1; y <= ty + 3; y++) for (let x = tx + 1; x <= tx + 5; x++) if (m.cover.has(x + ',' + y)) n++;
  return n >= 6 && moldDig(tx + 3, ty + 2);
}
// b0y's button: [b] in his blue, at the rule's left end (across from LOOT). On a heaven run (the H3AV3N seed, the
// editor's jump) and in the G0D prototype. Tap it: he comes out. In the maze he only comes out when called (his tip:
// his cursors and the next glyph); in a M0LD corp he holds the mold back (once a layer); in the fight he comes out now.
const boyOn = () => G0DF.boy && ((st.run && st.run.heaven) || st.mode === 'g0df');
// The OMNI RAID (Greg, 2026-11-06): b0y rides in the tray ([b]) until you clear the sector (run.boyTray: engine/quests.js
// questRunStart / questSector). Tap it in a corp: he's called in like a CALL, for the rest of the corp (once a corp).
const boyTrayOn = () => !!(st.run && st.run.boyTray && !st.run.heaven);
function boyTrayCall() {
  const c = st.corp;
  if (hkUp('b0y')) { Sound.ping(1568); return setMsg('> b0y: ' + hkLine({ id: 'b0y' }, 'clue'), G0DF_BLUE); }
  if (!hkCallable()) { Sound.deny(); return setMsg('> b0y: call me in when we hit a corp.', G0DF_BLUE); }
  if (c.boyTrayUsed) { Sound.deny(); return setMsg("> b0y: lost the signal. next corp.", G0DF_BLUE); }
  c.boyTrayUsed = true; Sound.ping(1175);
  hkSpawn('b0y', 'call');
}
// The OMNI RAID's first call puts away to a hint (Greg, 2026-11-06): the training's popup, in his blue, its arrow on [b].
function boyTrayHint() {
  if (!boyTrayOn()) return;
  showHint({ target: { btn: 'b0y' }, col: B0Y_HINT_COL, face: 'b0y', name: 'b0y', text: QUEST_LINES.raidHint.join(' '), at: 'above' });
}
function buildBoyBtn(ctx, y) {
  if (!(boyOn() || boyTrayOn()) || st.mode === 'title' || st.mode === 'over' || st.mp) return;
  const { put, bg, addHit, now } = ctx, x = 0, c = st.corp, p = st.g0df;
  const out = (c && c.boyCall && now < c.boyCall) || (p && p.boy && !g0dfBoyResting(p.boy)) || (st.moldFx && st.moldFx.wipe) || (boyTrayOn() && !!hkUp('b0y'));
  clearRect(ctx.cells, x, y, 3, 1);
  if (out) bg(x, y, 3, G0DF_BLUE, 1);
  // (the user, 2026-10-31: it cycles b, 0, y: his name, a letter at a time; b most of the time)
  const ph = Math.floor(now / 380) % 10, ch = ph === 7 ? '0' : ph === 8 ? 'y' : 'b';
  put(x, y, '[' + ch + ']', out ? C.bg : G0DF_BLUE, 'ui', true);
  if (st.hoverBtn === 'b0y' && !out) bg(x, y, 3, G0DF_BLUE, 0.2);
  addHit(x, y, 3, 1, { kind: 'btn', id: 'b0y', onTap: boyCall, noFocus: true });
}
// Heaven's market (the user's playtest): a REROLL there always brings an exotic. BLOOD MONEY first (it pays for INT).
function heavenExotic(r) {
  const ok = k => MODS[k] && !has(k) && !clashLockedOut(k);
  if (ok('bloodmoney')) return 'bloodmoney';
  const got = pickMods(r, modsOfKind('exotic').filter(ok), 1);
  return got.length ? got[0].key : null;
}
// b0y in a market ([b]): his shopping list
const BOY_SHOP = ['patches. lots of patches.', 'a BUFFER keeps you up.', 'reroll here. trust me.', 'shoes. he hates shoes.', 'FWALL. the eye bites.', 'buy now. no refunds later.'];
const BOY_TIPS = ['the mold comes and goes.', 'tap [b] when you need me.', 'keep your INT up. patches.', 'the corps up here are his.'];   // (the terminal fits ~30 after b0y:)
function boyCall() {
  if (boyTrayOn() && !boyOn()) return boyTrayCall();
  const now = performance.now(), c = st.corp, p = st.g0df;
  Sound.ping(1175);
  if (p && p.boy) {   // the fight (and the prototype): he comes out now
    if (g0dfBoyResting(p.boy)) { p.boy.until = 0; p.boy.phase = 'rest'; }
    return;
  }
  if (c && c.def && c.def.key === 'maze' && st.lv) {   // the maze: one round of his help (his cursors, the next glyph)
    c.boyCall = now + 7000; c.boy = null;
    return setMsg(MAZE_TIP(c), G0DF_BLUE);
  }
  if (c && c.def && c.def.key === 'cerberus') return setMsg('> b0y: ' + pickR(CERB_TIPS, Math.random), G0DF_BLUE);   // CERBERUS: he tells you what to do
  const lvl = moldLevel();
  if (lvl && st.moldFx) {   // a M0LD corp: he holds it back, once a layer
    if (st.moldFx.used) { Sound.deny(); return setMsg("> b0y: can't. not again so soon.", G0DF_BLUE); }
    st.moldFx.used = true; st.moldFx.wipe = { at: now };
    Sound.whoosh();
    return setMsg("> b0y: i'll hold it back. quick!", G0DF_BLUE);
  }
  if (st.mode === 'panel' && st.shop && st.run && st.shop.node === st.run.at && (st.run.map[st.run.at] || {}).type === 'shop') { Sound.ping(1568); return setMsg('> b0y: ' + pickR(BOY_SHOP, Math.random), G0DF_BLUE); }   // in a market: what to buy
  setMsg('> b0y: ' + pickR(BOY_TIPS, Math.random), G0DF_BLUE);
}
const MAZE_TIP = c => {
  const words = ['prompt', 'diamond', 'the cross', 'storage unit', 'uplink', 'the watcher'];
  return c.maze && c.maze.lost ? '> b0y: hm. not sure about this.' : '> b0y: ' + words[(c.maze && c.maze.path) || 0] + ' next.';
};
