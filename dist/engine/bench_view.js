// NeoN+1 engine/bench_view.js: THE WORKBENCH's screen: the panel's lines for each tab (BUILD, SHRED, BOOK, LOCKER),
// the build and shred shows, and the keyboard layer (pixels, after the grid: render.js calls benchKeys) with its
// pointer. The bench's rules (recipes, letters, judge, build, shred, give, the locker, its keys) are engine/bench.js.
// Moved out of bench.js (code review F4, 2026-12-11).
'use strict';
NEON_FILES.push(['engine/bench_view.js', 'v17.00']);


// ---------------- the screen (panel lines; the grid) ----------------
const ease3 = t => 1 - Math.pow(1 - t, 3);
const hh = (a, b = 0) => ((((a * 2 + 1) * 374761393) ^ ((b * 2 + 1) * 668265263)) >>> 0) % 1000 / 1000;   // a steady 0-1 for (a, b)
// A letter at 3x size in a 3x3 block of cells: 9 cells, each with its piece of the letter (render.js drawPiece).
// t0: when it went in: the pieces blink on like old bulbs (one lags, flickering; a cell's colors glitch).
// miss: a letter you don't have (BOOK). ox, oy, a: an offset / fade for the whole block (the build).
// chip: its colors ({ fg, bg }), when it isn't a component (the leaderboard's initials: engine/leaders.js).
// size: 3 (a letter slot, 3x3) or 2 (the extra slot after the letters, 2x2: Greg, 2026-11-21)
function benchBlock(ctx, x, y, ch, { t0 = 0, miss = false, ox = 0, oy = 0, a = 1, seed = 0, chip: chipIn = null, size = 3 } = {}) {
  const now = ctx.now, chip = chipIn || (miss ? BENCH_MISS : letterChip(ch));
  const age = t0 ? now - t0 : 1e9, lag = Math.floor(hh(seed + 3, Math.floor(t0) % 97) * 9);
  for (let p = 0; p < size * size; p++) {
    const px = p % size, py = Math.floor(p / size);
    let { on, inv } = FX.lightUp(p, age, seed, FX_LOOKS.lightup, hh);   // (the library's LIGHT-UP, on the bench's own hash: its bulbs' order)
    if (p === lag && age < 420) on = age > 60 && (Math.floor(age / 55) % 3 !== 1) && !(age > 200 && age < 250);   // the lagging bulb
    if (!on) continue;
    const pa = (miss ? 0.5 : 1) * a;
    const f = benchFace(ch);   // (a DIVINE token shows its letter)
    ctx.cells.push({ ch: f, cx: x + px + ox, cy: y + py + oy, col: inv ? chip.bg : chip.fg, own: 'board', bold: true, piece: { ch: f, px, py, n: size, bg: inv ? chip.fg : chip.bg, a: pa } });
  }
}
// A letter taken out: it blinks off (a quick flicker, no falling).
function benchFx(ctx) {
  const b = st.bench, now = ctx.now;
  b.fx = b.fx.filter(f => {
    const age = now - f.t0;
    if (age > 240) return false;
    if (Math.floor(age / 45) % 2) return true;
    const chip = letterChip(f.ch);
    for (let p = 0; p < 9; p++) if (hh(p, Math.floor(age / 45)) > age / 260) ctx.cells.push({ ch: benchFace(f.ch), cx: f.x + p % 3, cy: f.y + Math.floor(p / 3), col: chip.fg, own: 'fx', bold: true, piece: { ch: benchFace(f.ch), px: p % 3, py: Math.floor(p / 3), bg: chip.bg, a: 0.8 } });
    return true;
  });
}
// A small burst of characters (confetti) at a cell.
function benchConfetti(cx, cy, n = 14) {
  const cs = [C.accent, C.money, C.bright, chipOf('epic').bg, chipOf('rare').bg];
  const cells = [];
  for (let i = 0; i < n; i++) cells.push({ ch: pickR(['+', '*', '.', "'", ':', 'x', '#'], Math.random), x: pxX(cx) + rand(-L.cw, L.cw), y: pxY(cy), col: pickR(cs, Math.random) });
  explode(cells, pxX(cx), pxY(cy), { power: 0.45, grav: 0.8, life: [0.5, 0.9] });
}
// A tappable bit of text on the grid (hover: the usual background).
function benchBtn(ctx, x, y, text, col, id, onTap) {
  if (ctx.hl) ctx.hl(x, y, text.length, 1, id);
  ctx.put(x, y, text, col, 'ui');
  ctx.addHit(x, y, text.length, 1, { kind: 'btn', id, onTap });
}
// A list row like the game's (32 wide, centered): code chip, name, right text.
function benchRow(ctx, y, code, rarity, name, right, rightCol, id, onTap, faded = false) {
  const LW = 32, x = Math.floor((L.wc - LW) / 2);
  if (st.hoverBtn === id) ctx.bg(x, y, LW, C.accent, 0.2);
  const ch = chipOf(rarity);
  ctx.bg(x + 1, y, code.length, ch.bg, 1); ctx.put(x + 1, y, code, ch.fg, 'ui', true);
  ctx.put(x + 5, y, name.slice(0, 17), faded ? C.mid : C.bright, 'ui');
  if (right) ctx.put(x + LW - right.length, y, right, rightCol || C.mid, 'ui');
  if (onTap) ctx.addHit(x, y, LW, 1, { kind: 'btn', id, onTap });
}
// Where things land: the LOCKER tab (its middle, row 4) and the [£] over the keyboard.
const BENCH_TABS = ['build', 'shred', 'book', 'locker'];
// The LOCKER's sub-tabs, in their order on the strip (LOST: with LOST LOOT). A change slides (engine/effects.js tabSlide).
const LOCKER_VIEWS = ['take', 'store', 'comps', 'lost'];
function benchLockerView(v) {
  const b = st.bench; if (!b || b.lkView === v) return;
  tabSlide(Math.sign(LOCKER_VIEWS.indexOf(v) - LOCKER_VIEWS.indexOf(b.lkView)), 'lv' + b.lkView);
  b.lkView = v; b.lkT = performance.now(); Sound.tick();
}
function benchTabX(t) { const labs = BENCH_TABS.map(x => `[${x.toUpperCase()}]`), w = labs.join(' ').length; let x = Math.floor((L.wc - w) / 2); for (let i = 0; i < BENCH_TABS.indexOf(t); i++) x += labs[i].length + 1; return x; }
const benchLockerSpot = () => ({ x: benchTabX('locker') + 4, y: 4 });
const benchLootRow = () => Math.max(20, Math.floor((benchKbGeom().top - L.oy) / L.chh) - 1);
const benchLootSpot = () => ({ x: L.wc - 2, y: benchLootRow() });

function benchLines(T, B, X, lines) {
  const b = st.bench;
  if (!b) return;
  // header: NeoN+1, the rule, where you are and [LEAVE]; the tabs (a flash on LOCKER when something lands)
  X({ h: 5, draw: (ctx, y) => {
    ctx.put(0, y, 'NeoN+1', C.accent, 'hud');
    ctx.put(0, y + 1, rule(L.wc), C.dim, 'hud');
    const at = b.node && b.node.type !== 'rest' ? 'REMOTE // ' : 'SAFEHOUSE // ';   // (REMOTE ACCESS: from the public node)
    ctx.put(0, y + 2, at, C.mid, 'hud'); ctx.put(at.length, y + 2, 'WORKBENCH', C.bright, 'hud');
    wayOutBtn(ctx, L.wc - 9, y, '[LEAVE >]', 'bkleave', benchLeave, ctx.now || performance.now());   // (engine/scene.js)   // (top right, NeoN+1's line, like every LEAVE: Greg, 2026-11-21)
    const fl = b.flash && b.flash.to === 'locker' ? (ctx.now - b.flash.t0) / 700 : 1;
    BENCH_TABS.forEach(t => {
      const s = `[${t.toUpperCase()}]`, x = benchTabX(t), on = b.tab === t;
      if (t === 'locker' && fl < 1) ctx.bg(x, y + 4, s.length, C.money, 0.7 * (1 - fl));
      if (on) ctx.bg(x, y + 4, s.length, C.accent, 0.22); else if (ctx.hl) ctx.hl(x, y + 4, s.length, 1, 'bt_' + t, false);
      ctx.put(x, y + 4, s, on ? C.accent : t === 'locker' && fl < 1 ? C.money : C.bright, 'ui', on);
      ctx.addHit(x, y + 4, s.length, 1, { kind: 'btn', id: 'bt_' + t, onTap: () => benchTab(t) });
    });
  } });
  // sub-tabs (engine/textboard.js drawSubTabs): the BOOK's GEAR MODS CHIPS, the LOCKER's TAKE STORE, SHRED's GEAR MODS LOOT (Greg, 2026-11-21)
  if (b.tab === 'locker') X({ h: 1, draw: (ctx, y) => drawSubTabs(ctx, y, [['take', 'TAKE'], ['store', 'STORE'], ['comps', 'COMPS']].concat(lostOn() ? [['lost', 'LOST' + (lostList().length ? ' ' + lostList().length : '')]] : []).map(([v, t]) => ({ id: 'lv' + v, text: t, on: b.lkView === v, onTap: () => benchLockerView(v) }))) });
  else if (b.tab === 'book') X({ h: 1, draw: (ctx, y) => drawSubTabs(ctx, y, BOOK_TABS.map(([k, t]) => ({ id: 'bks_' + k, text: t, on: bookKind() === k, onTap: () => bookPickKind(k) }))) });
  else if (b.tab === 'shred') { const all = benchShredList(), on = shredKind(); X({ h: 1, draw: (ctx, y) => drawSubTabs(ctx, y, SHRED_TABS.map(([k, t]) => { const n = all.filter(e => e.kind === k).length; return { id: 'shs_' + k, text: n ? `${t} ${n}` : t, on: on === k, onTap: () => shredPickKind(k) }; })) }); }
  else T('');
  if (b.tab === 'build') benchBuildLines(T, B, X);
  else if (b.tab === 'shred') benchShredLines(T, B, X);
  else if (b.tab === 'book') benchBookLines(T, B, X, lines);
  else benchLockerLines(T, B, X);
  // fill to the bottom, so the screen sits at the top (the footer has the last row)
  const hOf = ln => ln.box ? (ln.sub ? 4 : 3) : ln.draw ? ln.h || 1 : 1;
  let used = lines.reduce((a, ln) => a + hOf(ln), 0);
  while (used++ < L.hc - 1) T('');
}

function benchBuildLines(T, B, X) {
  const b = st.bench;
  X({ h: 16, draw: (ctx, y0) => {
    const { put } = ctx, now = ctx.now, a = b.anim;
    // the terminal: the last 3 lines
    b.log.slice(-3).forEach((l, i, arr) => put(1, y0 + i, l.slice(0, L.wc - 1), i === arr.length - 1 ? C.text : C.mid, 'board'));
    // pinned recipes: each letter you have in its color, missing in magenta
    const pins = benchSave().pins.filter(c => benchRecipes()[c]).slice(0, BENCH.pins);
    put(1, y0 + 4, 'PINNED', C.mid, 'board');
    if (!pins.length) put(8, y0 + 4, 'pin recipes in the BOOK.', C.dim, 'board');
    pins.forEach((code, i) => {
      const y = y0 + 5 + i, rc = benchRecipes()[code], v = recipeView(rc), miss = benchMissing(code).split('');
      if (st.hoverBtn === 'pin' + code) ctx.bg(1, y, L.wc - 2, C.accent, 0.2);
      put(1, y, '*', C.money, 'board');
      const cc = chipOf(v.rarity); ctx.bg(3, y, 3, cc.bg, 1); put(3, y, code, cc.fg, 'board', true);
      put(7, y, v.name.slice(0, 9), C.bright, 'board');
      const left = miss.slice();
      code.split('').forEach((ch, k) => {
        const x = 17 + k * 2, m = left.indexOf(ch);
        const lc = m >= 0 ? (left.splice(m, 1), BENCH_MISS) : letterChip(ch);
        ctx.bg(x, y, 1, lc.bg, 1); put(x, y, ch, lc.fg, 'board', true);
      });
      put(24, y, (miss.length ? 'need ' + miss.join('') : 'ready').slice(0, L.wc - 28), miss.length ? BENCH_MISS.fg : C.accent, 'board');
      ctx.addHit(1, y, L.wc - 5, 1, { kind: 'btn', id: 'pin' + code, onTap: () => benchFill(code) });
      // [x]: unpin it here (meat notes, Greg 2026-11-30: the BOOK was the only place to take a pin off)
      put(L.wc - 4, y, '[x]', st.hoverBtn === 'unpin' + code ? C.bright : C.mid, 'board');
      ctx.addHit(L.wc - 4, y, 3, 1, { kind: 'btn', id: 'unpin' + code, onTap: () => { const p = benchSave(); p.pins = p.pins.filter(x => x !== code); persist(); Sound.tick(); } });
    });
    // the prompt: $ build, a frame round three plain 3x3 slots, the x slot for a digit
    const sy = y0 + 9; b.slotY = sy; b.slotX = [10, 14, 18];
    put(1, sy + 1, '$', C.accent, 'board', true); put(3, sy + 1, 'build', C.accent, 'board', true);
    const wm = !a && benchWordMode(), fw = 11, fc = wm ? wm.col() : C.dim;   // (a word's letters: the frame goes its color)
    put(9, sy - 1, '+' + '-'.repeat(fw) + '+', fc, 'board'); put(9, sy + 3, '+' + '-'.repeat(fw) + '+', fc, 'board');
    for (let r = 0; r < 3; r++) { put(9, sy + r, '|', fc, 'board'); put(10 + fw, sy + r, '|', fc, 'board'); }
    const cur = a ? -1 : b.slots.slice(0, 3).findIndex(s => !s), blink = Math.floor(now / 500) % 2;
    if (!a) b.slots.slice(0, 3).forEach((ch, i) => {
      const x = b.slotX[i];
      if (ch) benchBlock(ctx, x, sy, ch, { t0: b.slotT[i], seed: i });
      else {
        for (let r = 0; r < 3; r++) ctx.bg(x, sy + r, 3, C.dim, 0.45);
        if (i === cur && blink) put(x, sy + 2, '___', C.accent, 'board', true);   // the cursor, across the slot's bottom
      }
      ctx.addHit(x, sy, 3, 3, { kind: 'benchslot', slot: i });
    });
    // the extra slot: a digit 2-9 (x: a chance of that many) or a BLANK. With a word's letters in, it's their 4th letter.
    const d = b.slots[3];
    if (wm && wm.word.length <= 3) put(BENCH_BLANK_X, sy + 3, wm.label, wm.col(), 'board', true);   // (G0D: three letters, no 4th slot; its name where the x slot was)
    else if (wm) {
      // a special word: its 4th letter goes in the extra slot (Greg, 2026-11-21: "just make it work for the t")
      const bx = BENCH_BLANK_X, wcol = wm.col();
      if (d) benchBlock(ctx, bx, sy + 1, d, { t0: b.slotT[3], seed: 3, size: 2 });
      else { put(bx, sy + 1, '::', wcol, 'board'); put(bx, sy + 2, cur < 0 && blink ? '__' : '::', wcol, 'board', cur < 0 && blink); }
      put(bx, sy + 3, wm.label, wcol, 'board');
      ctx.addHit(bx, sy + 1, 2, 2, { kind: 'benchslot', slot: 3 });
    } else {
      // the extra slot (Greg, 2026-11-21: one slot for both): smaller (2x2) and dotted, so it reads as optional. It
      // takes a digit 2-9 (x: a chance of that many, gear) or a BLANK (the slots spell a chip). Inside, the digit is
      // slot 3 and the BLANK slot 4: the two never sit in it together (benchPlace).
      const bx = BENCH_BLANK_X, cm = !a && isBlank(b.slots[4]), bc = chipOf(letterTier(BENCH_BLANK)), dc = chipOf('legendary');
      if (!a && cm) benchBlock(ctx, bx, sy + 1, BENCH_BLANK, { t0: b.slotT[4], seed: 4, size: 2 });
      else if (!a && d) benchBlock(ctx, bx, sy + 1, d, { t0: b.slotT[3], seed: 3, size: 2 });   // (just the digit: the label under it says x3)
      else if (!a) { put(bx, sy + 1, '::', C.dim, 'board'); put(bx, sy + 2, '::', C.dim, 'board'); }
      if (!a) { const lab = cm ? 'BLANK' : d ? `x${d} ${Math.round(BENCH.multi * 100)}%` : 'x2-9 BLANK'; put(bx, sy + 3, lab, cm ? bc.bg : d ? dc.bg : C.dim, 'board', cm || !!d); }
      ctx.addHit(bx, sy + 1, 2, 2, { kind: 'benchslot', slot: cm ? 4 : 3 });
    }
    if (a) { benchBuildAnim(ctx, a); benchFx(ctx); benchLoot(ctx); return; }
    const j = benchJudge();
    if (j.kind === 'word' || j.kind === 'wpartial' || j.kind === 'wbad') {   // a special word (ROOT's: engine/quests.js PAPERWORK)
      const W = j.w, wl = W.lines, wcol = W.col();
      if (j.kind === 'word') { const x0 = Math.floor((L.wc - 24) / 2), ry = sy + 4; ctx.bg(x0, ry, W.mark.length, wcol, 1); put(x0, ry, W.mark, C.bg, 'board', true); put(x0 + W.mark.length + 1, ry, wl.sign, C.bright, 'board', true); benchBtn(ctx, x0 + 14, ry, wl.btn, wcol, 'bkbuild', () => benchBuild()); }   // (under the letters, like a build)
      const y = sy + 5, l1 = j.kind === 'wbad' ? wl.bad(j.typed) : j.kind === 'word' ? wl.ok : wl.hint, l2 = j.kind === 'word' ? '' : wl.wild;
      put(Math.floor((L.wc - l1.length) / 2), y, l1, j.kind === 'wbad' ? C.danger : wcol, 'board');
      if (l2) put(Math.floor((L.wc - l2.length) / 2), y + 1, l2, C.mid, 'board');
      if (j.kind === 'wbad') { const r2 = '[ CLEAR ]'; benchBtn(ctx, Math.floor((L.wc - r2.length) / 2), y + 2, r2, C.bright, 'bkcancel', () => [3, 2, 1, 0].forEach(i => benchUnplace(i))); }
      benchFx(ctx); benchLoot(ctx); return;
    }
    if (j.kind === 'ok') {   // under the letters (Greg, 2026-11-21: the right side has the BLANK now): code, name, [ BUILD ]
      const v = recipeView(benchRecipes()[j.code]), cc = chipOf(v.rarity), btn = j.wild ? '[ via * ]' : '[ BUILD ]';
      const nm = v.name.slice(0, L.wc - 8 - btn.length), x0 = Math.floor((L.wc - (3 + 1 + nm.length + 2 + btn.length)) / 2), ry = sy + 4;
      ctx.bg(x0, ry, 3, cc.bg, 1); put(x0, ry, j.code, cc.fg, 'board', true);
      put(x0 + 4, ry, nm, C.bright, 'board', true);
      benchBtn(ctx, x0 + 4 + nm.length + 2, ry, btn, j.wild ? C.money : C.accent, 'bkbuild', () => benchBuild());
    }
    if (j.kind === 'trade') {   // three of a kind (benchTrade): the three, what they're for, [ TRADE ]
      const cc = letterChip(j.ch), nm = 'TRADE 3', btn = '[ TRADE ]', x0 = Math.floor((L.wc - (3 + 1 + nm.length + 2 + btn.length)) / 2), ry = sy + 4;
      ctx.bg(x0, ry, 3, cc.bg, 1); put(x0, ry, j.w, cc.fg, 'board', true);
      put(x0 + 4, ry, nm, C.bright, 'board', true);
      benchBtn(ctx, x0 + 4 + nm.length + 2, ry, btn, C.accent, 'bkbuild', () => benchTrade(j.ch));
    }
    // under the prompt: what fits / what went wrong
    const y = sy + 5;
    if (j.kind === 'partial') {
      const m = benchMatches();
      if (m.length) {
        put(1, y - 1, 'MATCHES', C.mid, 'board');
        m.forEach((code, i) => { const rc = benchRecipes()[code], v = recipeView(rc), miss = benchMissing(code), lock = recipeLocked(rc);
          benchRow(ctx, y + i, code, v.rarity, v.name, lock ? 'blueprint' : miss ? 'need ' + missText(miss) : 'tap: fill', lock ? C.dangerDim : miss ? BENCH_MISS.fg : C.accent, 'm' + code, () => benchFill(code), !!miss || lock); });
      } else {
        const msg = !benchCount() ? '> no components. shred something.' : b.slots.some(Boolean) ? '> no code fits. a secret?' : '> select components';
        put(1, y, msg, C.mid, 'board');
      }
    } else if (j.kind === 'ok') {
      const rc = benchRecipes()[j.code], v = recipeView(rc), full = rc.kind === 'chip' ? DECK_CHIPS[rc.chip][6] : v.tip || '';   // (a chip: its short text; the belt tip is long)
      const tip = full.length > L.wc - 2 ? FX.ticker(full, L.wc - 2, Math.max(0, ...b.slotT), performance.now(), 6) : full;   // (too long, FORK's "+4 charges." ran off: it scrolls. Greg, 2026-12-06)
      put(Math.floor((L.wc - tip.length) / 2), y, tip, C.text, 'board');
      const note = rc.kind === 'chip' ? 'a chip: it goes into your deck.' : d && rc.kind === 'mod' ? `x${d}: mods don't stack.` : d ? `x${d}: ${Math.round(BENCH.multi * 100)}% you get ${d}.` : 'it goes up to the locker.';
      put(Math.floor((L.wc - note.length) / 2), y + 1, note, d ? C.money : C.dim, 'board');
      { const r2 = '[ CLEAR ]'; benchBtn(ctx, Math.floor((L.wc - r2.length) / 2), y + 2, r2, C.mid, 'bkclear', () => [4, 3, 2, 1, 0].forEach(i => benchUnplace(i))); }   // a way out of a good recipe too (Greg, 2026-11-21)
    } else if (j.kind === 'trade') {
      const few = benchTradeFewest(j.ch), have = benchSave().letters[few[0]] || 0;
      const l1 = 'you get one of your fewest comps:', l2 = (few.length <= 8 ? (few.length > 1 ? 'one of: ' : '') + few.join(' ') : few.length + ' of them') + ` (you have ${have})`;
      put(Math.floor((L.wc - l1.length) / 2), y, l1.slice(0, L.wc), C.text, 'board');
      put(Math.floor((L.wc - l2.length) / 2), y + 1, l2, C.money, 'board');
      { const r2 = '[ CLEAR ]'; benchBtn(ctx, Math.floor((L.wc - r2.length) / 2), y + 2, r2, C.mid, 'bkclear', () => [4, 3, 2, 1, 0].forEach(i => benchUnplace(i))); }
    } else if (j.kind === 'pick') {
      put(1, y - 1, `* FITS ${j.fit.length}: PICK ONE`, C.money, 'board');
      j.fit.slice(0, 3).forEach((code, i) => { const v = recipeView(benchRecipes()[code]); benchRow(ctx, y + i, code, v.rarity, v.name, 'build', C.accent, 'pk' + code, () => benchBuild(code)); });
    } else if (j.kind === 'near' || j.kind === 'bad') {
      const l1 = `${j.w}: command not found.`, l2 = j.kind === 'near' ? `close to ${j.code}. ${Math.round(BENCH.near * 100)}% it works.` : `a secret? ${Math.round(BENCH.unknown * 100)}% it's something.`;
      put(Math.floor((L.wc - l1.length) / 2), y, l1, j.kind === 'near' ? C.money : C.danger, 'board');
      put(Math.floor((L.wc - l2.length) / 2), y + 1, l2, C.mid, 'board');
      const r1 = '[ RUN ANYWAY ]', r2 = '[ CANCEL ]', x = Math.floor((L.wc - r1.length - r2.length - 2) / 2);
      benchBtn(ctx, x, y + 2, r1, C.money, 'bkforce', () => benchBuild(null, true));
      benchBtn(ctx, x + r1.length + 2, y + 2, r2, C.bright, 'bkcancel', () => [0, 1, 2, 3].forEach(i => benchUnplace(i)));
    } else {
      const l = j.kind === 'owned' ? `${j.w}: you have that chip.` : j.kind === 'lock' ? `${j.w}: needs a blueprint.` : j.kind === 'blank' ? `${j.w}: a chip. it needs a BLANK.` : j.kind === 'notchip' ? `${j.w}: a BLANK only makes chips.` : '';
      const l2 = j.kind === 'owned' ? 'one of each is all a deck holds.' : j.kind === 'lock' ? 'shred one and you learn it.' : j.kind === 'blank' ? 'shred chips for BLANKs.' : j.kind === 'notchip' ? 'take the BLANK out to build it.' : '';
      put(Math.floor((L.wc - l.length) / 2), y, l, j.kind === 'lock' ? C.danger : C.money, 'board');
      if (l2) put(Math.floor((L.wc - l2.length) / 2), y + 1, l2, C.mid, 'board');
    }
    benchFx(ctx);
    benchLoot(ctx);
  } });
}
// The LOOT bag's button over the keyboard: - - - [£] (crafted loot drops into it).
function benchLoot(ctx) {
  const b = st.bench, y = benchLootRow(), n = (st.run.loot || []).reduce((a, s) => a + s.n, 0);
  const fl = b.flash && b.flash.to === 'loot' ? (ctx.now - b.flash.t0) / 700 : 1;
  ctx.put(0, y, rule(L.wc - 4), C.dim, 'board');
  if (fl < 1) ctx.bg(L.wc - 3, y, 3, C.money, 0.8 * (1 - fl));
  ctx.put(L.wc - 3, y, '[£]', n ? C.money : C.dim, 'ui', !!n);
}
// The build, step by step: CHARGE (the letters shake and glitch), SPLIT (the pieces slip apart), FORM (they pull into
// what you built: its code chip and name), HOLD, then FLY up to the LOCKER tab (or down to the [£]). Nothing built:
// the pieces crumble.
function benchBuildAnim(ctx, a) {
  const T = BENCH.build, t = ctx.now - a.t0, put = ctx.put;
  const e1 = T.charge, e2 = e1 + T.split, e3 = e2 + T.form, e4 = e3 + T.hold, e5 = e4 + T.fly;
  const cx = 15, cy = a.y + 1;   // where it forms (over the middle slot)
  const W = a.word && BENCH_WORDS.find(w => w.id === a.word);
  if (W && t >= e1 + 500) {   // a special word: it charges, the screen fills with fine print, then its sign() takes over (ROOT: the scene)
    st.bench.anim = null; benchSay(W.lines.built);
    return W.sign();
  }
  if (W && t >= e1) {
    for (let r = 0; r < 14; r++) put(0, a.y - 8 + r, Array.from({ length: L.wc }, (_, i) => hh(i, r + Math.floor(t / 50)) < (t - e1) / 500 ? W.fine[Math.floor(hh(i + 3, r + Math.floor(t / 70)) * W.fine.length)] : ' ').join(''), W.col(), 'fx');
    return;
  }
  if (t < e1) {   // CHARGE
    const k = t / e1, amp = 0.04 + 0.22 * k * k;
    a.slots.forEach((ch, i) => benchBlock(ctx, a.x[i], a.y, ch, { ox: (hh(i, Math.floor(t / 33)) - 0.5) * amp * 2, oy: (hh(i + 5, Math.floor(t / 33)) - 0.5) * amp * 2, seed: i }));
    for (let i = 0; i < 3; i++) if (hh(i + 20, Math.floor(t / 70)) < k * 0.6) ctx.bg(a.x[i] + Math.floor(hh(i, Math.floor(t / 70)) * 3), a.y + Math.floor(hh(i + 9, Math.floor(t / 70)) * 3), 1, C.bright, 0.5);
    return;
  }
  if (!a.formed && t >= e2) { a.formed = true; if (a.rc) Sound.form(); else Sound.fizzle(); }
  if (t < e3 || !a.rc) {   // SPLIT, then FORM (or crumble)
    a.slots.forEach((ch, i) => {
      const chip = letterChip(ch);
      for (let p = 0; p < 9; p++) {
        const px = p % 3, py = Math.floor(p / 3), ang = hh(p, i) * Math.PI * 2, dist = 1.5 + hh(p + 3, i) * 2.5;
        const sx = a.x[i] + px, sy0 = a.y + py;
        let x = sx, y = sy0, al = 1;
        if (t < e2) { const k = ease3((t - e1) / T.split); x += Math.cos(ang) * dist * k; y += Math.sin(ang) * dist * k * 0.6; }
        else if (a.rc) { const k = ease3((t - e2) / T.form); const ex = sx + Math.cos(ang) * dist, ey = sy0 + Math.sin(ang) * dist * 0.6; x = ex + (cx - ex) * k; y = ey + (cy - ey) * k; al = 1 - k * 0.9; }
        else { const k = (t - e2) / 600; if (k > 1) continue; x += Math.cos(ang) * dist; y += Math.sin(ang) * dist * 0.6 + k * k * 9; al = 1 - k; }
        ctx.cells.push({ ch: benchFace(ch), cx: x, cy: y, col: chip.fg, own: 'fx', bold: true, piece: { ch: benchFace(ch), px, py, bg: chip.bg, a: al } });
      }
    });
    if (!a.rc && t > e2 + 650) benchBuildDone(a);
    return;
  }
  // HOLD, then FLY: what you built, as just its code (3 letters, x2 if more). It arcs: out to the right first, then up
  // to the LOCKER tab (or down to the [£]).
  const v = a.view, label = a.rc.code + (a.n > 1 ? ` x${a.n}` : ''), w = label.length;
  const to = a.where === 'loot' ? benchLootSpot() : benchLockerSpot();
  const x0 = cx - Math.floor(w / 2), y0 = cy;
  let x = x0, y = y0, al = 1;
  if (t >= e4) { const k = Math.min(1, (t - e4) / T.fly); x = x0 + (to.x - w / 2 - x0) * (1 - Math.pow(1 - k, 2.4)); y = y0 + (to.y - y0) * Math.pow(k, 2.2); al = 1 - k * 0.3; }
  const ch = chipOf(v.rarity), glitch = t < e3 + 140 && Math.floor(t / 35) % 2;
  if (!glitch) { ctx.bg(x, y, a.rc.code.length, ch.bg, al); put(x, y, a.rc.code, ch.fg, 'fx', true); if (a.n > 1) put(x + 3, y, ` x${a.n}`, C.money, 'fx', true); }
  if (t < e3 + 200) for (let i = 0; i < 6; i++) put(cx - 4 + Math.floor(hh(i, Math.floor(t / 40)) * 9), cy - 1 + Math.floor(hh(i + 7, Math.floor(t / 40)) * 3), noiseCh(), C.bright, 'fx');
  if (t >= e5) { benchConfetti(to.x, to.y, 24); Sound.fanfare(); benchBuildDone(a); }
}

function benchShredLines(T, B, X) {
  const b = st.bench, list = benchShredShown();
  T('S H R E D', C.danger);
  T('it comes apart into components.', C.text);
  T('');
  b.shSel = clamp(b.shSel, 0, Math.max(0, list.length - 1));
  const rows = 8;
  if (!list.length) { T('nothing to shred.', C.dim); for (let i = 1; i < rows; i++) T(''); }
  else {
    const items = list.map((e, i) => {
      const v = shredView(e);
      const row = { list: true, id: 'sh' + i, onTap: () => { if (!benchBusy()) { b.shSel = i; Sound.tick(); } }, sel: i === b.shSel, name: v.name + (e.n > 1 ? 'x' + e.n : ''), right: e.kind, rightCol: rarityCol(v.rarity) };   // (one rule: the kind in its rarity's color. Greg, 2026-11-21: mods were yellow, gear and loot grey)
      if (e.kind === 'mod') Object.assign(row, { badge: e.key, badgeTier: e.tier }); else Object.assign(row, { gear: e.key, gearTier: e.tier });
      return row;
    });
    scrollFollow(b.shArea, b.shSel, items.length, rows);
    scrollArea(X, T, b.shArea, items, rows, 'sha');
  }
  T(SEP, C.dim);
  const e = list[b.shSel], sa = b.shredAnim;
  if (sa) X({ h: 8, draw: (ctx, y) => benchShredAnim(ctx, y, sa) });
  else if (e) {
    const v = shredView(e), code = shredCode(e);
    X(e.kind === 'mod' ? { badge: e.key, badgeTier: e.tier } : { gearHead: e.key, gearTier: e.tier, text: v.name });
    const txt = wrapText(v.tip || v.desc || '', 34).slice(0, 2);   // (a long one wraps to 2 rows, the blank under SHRED gives the room: LIFTED WALLET ran off, Greg 2026-11-30)
    txt.forEach(l => T(l, C.text)); if (!txt.length) T('');
    T(benchBound(e) ? (benchBp(shredRecipeCode(e)) ? 'bound to you. it won\'t come apart.' : 'bound to you: a shred learns its blueprint. it stays.') : e.kind === 'mod' ? 'an equipped mod. it goes for good.' : e.kind === 'loot' ? `loot. it sells for ${gearValue(e.key, e.tier)}cr.` : `gear${e.n > 1 ? `, you have ${e.n}` : ''}.`, e.kind === 'mod' ? C.dangerDim : C.mid);
    X({ box: true, text: 'S H R E D', sub: ITEMS[e.key] && ITEMS[e.key].corrupt ? '- ? ? ? -' : `- ${code.split('').join(' ')} + ? -`, id: 'bkshred', onTap: () => benchShred(benchShredShown()[b.shSel]), minW: 22, col: C.danger });
    if (txt.length < 2) T('');
  } else for (let i = 0; i < 8; i++) T('');
  T(SEP, C.dim);
  T(b.log[b.log.length - 1].replace(/^> /, ''), C.accent);
  T(`${benchCount()} components banked`, C.mid);
}
// The shred: its letters jumble in the grinder (the box shakes), get sucked down, then the components drop out one by
// one and fly up to the LOCKER tab.
function benchShredAnim(ctx, y0, sa) {
  const T = BENCH.shred, t = ctx.now - sa.t0, put = ctx.put, now = ctx.now;
  const bw = 22, bx = Math.floor((L.wc - bw) / 2), by = y0 + 3, shake = t < T.jumble + T.suck ? (hh(1, Math.floor(t / 30)) - 0.5) * 0.5 : 0;
  // the grinder: the box, its teeth
  const edge = '+' + '='.repeat(bw - 2) + '+';
  put(bx + shake, by, edge, C.danger, 'ui', true); put(bx + shake, by + 3, edge, C.danger, 'ui', true);
  put(bx + shake, by + 1, '|', C.danger, 'ui', true); put(bx + bw - 1 + shake, by + 1, '|', C.danger, 'ui', true);
  put(bx + shake, by + 2, '|', C.danger, 'ui', true); put(bx + bw - 1 + shake, by + 2, '|', C.danger, 'ui', true);
  const teeth = Array.from({ length: bw - 4 }, (_, i) => '\\|/'[(i + Math.floor(now / 60)) % 3]).join('');
  put(bx + 2 + shake, by + 2, teeth, t < T.jumble + T.suck ? C.danger : C.dangerDim, 'ui');
  put(Math.floor((L.wc - sa.name.length) / 2), by + 1, sa.name, C.mid, 'ui');
  if (t < T.jumble) {   // JUMBLE: its letters bounce around over the box
    sa.letters.forEach((ch, i) => {
      const x = bx + 3 + hh(i, Math.floor(t / 70)) * (bw - 7), y = y0 + hh(i + 4, Math.floor(t / 70)) * 2.4;
      const c = letterChip(ch), shown = Math.floor(t / 90 + i) % 4 ? ch : noiseCh();
      ctx.bg(x, y, 1, c.bg, 1); put(x, y, shown, c.fg, 'fx', true);
    });
    return;
  }
  if (t < T.jumble + T.suck) {   // SUCK: down into the teeth
    const k = (t - T.jumble) / T.suck;
    sa.letters.forEach((ch, i) => { const sx = bx + 6 + i * 4, x = sx + (L.wc / 2 - sx) * k, y = y0 + 1 + (by + 2 - y0 - 1) * k * k; const c = letterChip(ch); ctx.bg(x, y, 1, c.bg, 1 - k * 0.6); put(x, y, ch, c.fg, 'fx', true); });
    return;
  }
  // DROP: the components fall out under the box, one by one, then fly up to the LOCKER tab
  const t2 = t - T.jumble - T.suck, to = benchLockerSpot();
  sa.landed = sa.landed || 0;
  sa.got.forEach((ch, i) => {
    const ti = t2 - i * T.drop;
    if (ti < 0) return;
    const c = letterChip(ch), sx = Math.floor(L.wc / 2) - sa.got.length + i * 2;
    let x = sx, y = ti < 140 ? by + 2 + (ti / 140) * 3 : by + 5;
    const tf = ti - 260;
    if (tf > 0) { const k = ease3(Math.min(1, tf / T.fly)); x += (to.x - x) * k; y += (to.y - y) * k; }
    if (tf >= T.fly) { if (sa.landed <= i) { sa.landed = i + 1; Sound.comp(); st.bench.flash = { to: 'locker', t0: now }; } return; }
    ctx.bg(x, y, 1, c.bg, 1); put(x, y, ch, c.fg, 'fx', true);
  });
  // ROOT's letter (its quest: engine/quests.js): it drops out after the rest and stays under the shredder, sparkling, with a
  // little fanfare; then the QUEST card (the first one) and PH1SH's ad (engine/ads.js phishShow) show it; then it flies up
  // to the LOCKER too, or it's gone (PH1SH ate it).
  const qx = Math.floor(L.wc / 2), qy = by + 5;
  if (sa.quest) {
    const tq = t2 - sa.got.length * T.drop;
    if (tq >= 0 && sa.qPhase !== 'gone' && sa.qPhase !== 'home') {
      let x = qx, y = tq < 140 ? by + 2 + (tq / 140) * 3 : qy;
      if (sa.qPhase === 'fly') {
        const k = ease3(Math.min(1, (now - sa.qT) / T.fly)); x += (to.x - x) * k; y += (to.y - y) * k;
        if (k >= 1) { sa.qPhase = 'home'; Sound.comp(); st.bench.flash = { to: 'locker', t0: now }; benchConfetti(to.x, to.y, 16); }
      } else if (tq >= 140) for (let i = 0; i < 6; i++) {   // the sparkle round it
        const a = now / 300 + i * Math.PI / 3; put(x + Math.round(Math.cos(a) * 2), y + Math.round(Math.sin(a)), Math.floor(now / 160 + i) % 2 ? '*' : '+', C.rep, 'fx');
      }
      const c = letterChip(sa.quest); ctx.bg(x, y, 1, c.bg, 1); put(x, y, sa.quest, c.fg, 'fx', true);
    }
    if (tq >= 140 && !sa.qLand) { sa.qLand = true; Sound.jingle(); benchConfetti(qx, qy, 18); }   // it lands: the fanfare
    if (tq >= 1100 && !sa.qPhase) { sa.qPhase = 'wait'; benchRootFound(sa); }   // then, after a beat to see it, the popups
  }
  if (t2 > (sa.got.length - 1) * T.drop + 260 + T.fly + 60 && (!sa.quest || sa.qPhase === 'home' || sa.qPhase === 'gone')) {
    st.bench.shredAnim = null;
    benchConfetti(to.x, to.y, 12);
    benchSay(`> shred ${sa.name}: +${sa.got.concat(sa.qPhase === 'home' ? [sa.quest] : []).join(' +')}`);
    if (sa.quest) rootCheck();
  }
}
// ROOT's letter is out: the first one gets a QUEST card (the letter big in it), then PH1SH's spam ad (always the first
// time, then ROOT_ODDS.phish of the time). Close it and the letter flies home; take the bait and he eats it (and some of
// your credits). POPS has a word either way, the first times.
function benchRootFound(sa) {
  const q = questOf('root'), first = !q.letters1, ch = sa.quest;
  const fly = () => { sa.qPhase = 'fly'; sa.qT = performance.now(); };
  const after = eaten => {
    if (eaten) {
      const l = benchSave().letters; l[ch]--; if (l[ch] <= 0) delete l[ch];
      sa.qPhase = 'gone'; queueCall('pops', q.bit ? QUEST_LINES.rootBitAgain : QUEST_LINES.rootBit); q.bit = (q.bit || 0) + 1;
    } else { fly(); if (!q.closed) queueCall('pops', QUEST_LINES.rootClosed); q.closed = (q.closed || 0) + 1; }
    persist();
  };
  const ad = () => first || Math.random() < ROOT_ODDS.phish ? phishShow(ch, after) : fly();
  if (!first) return ad();
  q.letters1 = true; q.news = true; persist();
  const v = questView('root');
  CALL_QUEUE.push({ who: 'root', quest: { name: QUEST_INFO.root.name, step: `STEP ${v.at + 1}: ${v.name}` }, lines: QUEST_LINES.rootFirst, letter: ch, onClose: ad });
}

function benchBookLines(T, B, X, lines) {
  const b = st.bench, codes = bookList(), R = benchRecipes();
  const found = codes.filter(c => save.seen[R[c].key] && recipeKnown(R[c])).length;   // (this tab's: GEAR, MODS or CHIPS)
  X({ h: 1, draw: (ctx, y) => { const x = Math.floor((L.wc - 32) / 2), n = `${benchCount()} comps`; ctx.put(x, y, `${found}/${codes.length} found`, C.mid, 'ui');   /* (no BOOK: the sub-tab over it says which list, Greg) */ ctx.put(x + 32 - n.length, y, n, C.mid, 'ui'); } });
  const rq = ['letters', 'spell'].includes(rootStep());   // ROOT's paperwork: its letters, over the recipes (engine/quests.js)
  if (rq) X({ h: 1, draw: (ctx, y) => rootLettersRow(ctx, Math.floor((L.wc - 32) / 2), y) });
  const d0 = lines.length;   // (the details: drawn here, moved under the list at the end, like every list: Greg, 2026-11-23)
  T(SEP, C.dim);
  b.bkSel = clamp(b.bkSel, 0, codes.length - 1);
  const pick = i => { if (i !== b.bkSel) { b.bkSel = i; b.bkT = performance.now(); Sound.tick(); } };
  const code = codes[b.bkSel], rc = R[code], v = recipeView(rc), seen = !!save.seen[rc.key] && recipeKnown(rc), lock = recipeLocked(rc), miss = benchMissing(code);
  if (seen) {
    X(rc.kind === 'mod' ? { badge: rc.key, badgeTier: 0 } : { gearHead: rc.key, gearTier: 0, text: v.name });
    T(`${rarityFull(v.rarity).toLowerCase()} ${rc.kind === 'chip' ? DECK_GROUPS[DECK_CHIPS[rc.chip][1]][0] + ' chip' : rc.kind}${rc.kind === 'chip' && deckHave(rc.chip) ? ' · OWNED' : ''}`, C.mid);   // (OWNED: Greg, 2026-11-29; a chip: its socket group, BIOS / SUDO..., meat notes 2026-11-30)
    { const full = rc.kind === 'chip' ? DECK_CHIPS[rc.chip][6] : v.tip || '', t0 = b.bkT || 0;   // (a chip: its short text; the belt tip is long)
      if (full.length <= L.wc) T(full, C.text);   // (too long, FORK's "+4 charges." ran off: it scrolls. Greg, 2026-12-06)
      else X({ h: 1, draw: (ctx, y) => ctx.put(0, y, FX.ticker(full, L.wc, t0, ctx.now, 6), C.text, 'ui') }); }
  } else { T('???', C.dim); T('not found yet.', C.mid); T(rc.kind === 'chip' ? 'see one to log it.' : 'own one to log it. or spell it.', C.dim); }
  X({ h: 3, draw: (ctx, y) => {
    const left = miss.split('');
    code.split('').forEach((ch, i) => { const m = left.indexOf(ch); if (m >= 0) left.splice(m, 1);
      if (seen) benchBlock(ctx, 12 + i * 4, y, ch, { miss: m >= 0, t0: b.bkT + i * 60, seed: i + b.bkSel });
      else { for (let r = 0; r < 3; r++) ctx.bg(12 + i * 4, y + r, 3, C.dim, 0.3); ctx.put(13 + i * 4, y + 1, '?', C.dim, 'ui'); } });
  } });
  T(!seen ? '' : lock ? 'needs a blueprint: shred one.' : miss ? 'missing: ' + (miss.replace(BENCH_BLANK, '').split('').join(' ') + (miss.includes(BENCH_BLANK) ? ' +BLANK' : '')).trim() : rc.kind === 'chip' ? 'you have the components and a BLANK.' : 'you have the components.', lock ? C.danger : miss ? BENCH_MISS.fg : C.accent);
  const pins = benchSave().pins, pinned = pins.includes(code), canBuild = seen && !lock && !miss && !benchOwned(rc);   // (OWNED: nothing to build. Code review B1)
  X({ gap: 2, row: [
    { text: pinned ? '[ UNPIN ]' : '[ PIN ]', id: 'bkpin', disabled: !seen, onTap: () => { const p = benchSave(); p.pins = pinned ? p.pins.filter(x => x !== code) : [code].concat(p.pins.filter(x => x !== code)).slice(0, BENCH.pins); persist(); Sound.tick(); } },
    { text: '[ BUILD ]', id: 'bkbook', disabled: !canBuild, onTap: () => { if (!canBuild) return; if (!benchTutOn()) b.pending = code; benchTab('build'); } },   // (the training: you type it yourself)
  ] });
  T(SEP, C.dim);
  const d1 = lines.length;
  const rows = Math.max(6, L.hc - 1 - 6 - 11 - 1 - (rq ? 1 : 0));
  const items = codes.map((c, i) => {
    const r = R[c], s = !!save.seen[r.key] && recipeKnown(r), vv = recipeView(r), mm = benchMissing(c), lk = recipeLocked(r);
    const own = r.kind === 'chip' && deckHave(r.chip);   // (a chip your deck has: OWNED, like the belt and the CHIP DEALER. Greg, 2026-11-29)
    return s ? { list: true, id: 'bk' + i, sel: i === b.bkSel, onTap: () => pick(i), name: vv.name, faded: !!mm || lk || own,
      right: (pins.includes(c) ? '* ' : '') + (own ? 'OWNED' : lk ? 'blueprint' : mm ? 'need ' + missText(mm) : 'ready'), rightCol: own ? C.mid : lk ? C.dangerDim : mm ? BENCH_MISS.fg : C.accent,
      ...(r.kind === 'mod' ? { badge: r.key, badgeTier: 0 } : { gear: r.key, gearTier: 0 }) }
      : { list: true, id: 'bk' + i, sel: i === b.bkSel, onTap: () => pick(i), name: '???', faded: true, right: 'not found', rightCol: C.dim };
  });
  scrollFollow(b.bkArea, b.bkSel, items.length, rows);
  scrollArea(X, T, b.bkArea, items, rows, 'bka');
  lines.push(...lines.splice(d0, d1 - d0));
}

function benchLockerLines(T, B, X) {
  const b = st.bench, lk = benchSave().locker;
  // (TAKE / STORE / COMPS: the sub-tab strip under the main tabs, benchLines. No rule under it: the TAKE page needs the
  // rows for BIG LOCKER's 10 slots, Greg 2026-11-22.)
  T('');
  if (b.lkView === 'lost' && !lostOn()) b.lkView = 'take';
  if (b.lkView === 'comps') return benchCompsLines(T, X);
  if (b.lkView === 'lost') return benchLostLines(T, X);
  const rowOf = (e, i, sel, onTap, right, rightCol) => {
    const v = e.kind === 'mod' ? modView(e.key, e.tier) : itemView(e.key, e.tier);
    const row = { list: true, id: 'lk' + b.lkView + i, sel, onTap, name: v.name + (e.n > 1 ? 'x' + e.n : ''), right, rightCol };
    return Object.assign(row, e.kind === 'mod' ? { badge: e.key, badgeTier: e.tier } : { gear: e.key, gearTier: e.tier });
  };
  let e = null, box = null;
  if (b.lkView === 'take') {
    T(`in the locker  ${lk.filter(Boolean).length}/${lk.length}`, C.rep);
    T('');
    b.lkSel = clamp(b.lkSel, 0, lk.length - 1);
    lk.forEach((x, i) => x ? X(rowOf(x, i, i === b.lkSel, () => { b.lkSel = i; Sound.tick(); }, benchUpNote(x) || x.kind, benchUpNote(x) === 'upgrade' ? C.money : benchUpNote(x) ? C.dim : undefined))
      : X({ list: true, id: 'lkempty' + i, sel: i === b.lkSel, onTap: () => { b.lkSel = i; Sound.tick(); }, name: ':  .  :  empty', faded: true }));
    e = lk[b.lkSel];
    const up = e && benchUpNote(e);
    if (e) box = { box: true, text: up === 'upgrade' ? 'U P G R A D E' : 'T A K E', sub: up === 'upgrade' ? `- yours goes up to ${tierLabel(modView(e.key, upgradeTo(e.key, e.tier || 0)))} -` : up ? '- yours is maxed -' : e.kind === 'mod' ? '- into a mod slot -' : '- onto your belt -',
      id: 'bktake', onTap: () => benchTake(b.lkSel), minW: 22, col: up === 'upgrade' ? C.money : undefined, disabled: up === 'maxed' };
  } else {
    const list = benchStoreList();
    T('from your tray', C.rep);
    T('');
    b.stSel = clamp(b.stSel, 0, Math.max(0, list.length - 1));
    for (let i = 0; i < Math.max(5, list.length); i++) { const x = list[i];
      if (x) X(rowOf(x, i, i === b.stSel, () => { b.stSel = i; Sound.tick(); }, x.kind === 'mod' ? 'mod: equipped' : 'gear', x.kind === 'mod' ? C.money : C.mid));
      else T(''); }
    e = list[b.stSel];
    const full = !lk.some(x => !x);
    if (e) box = { box: true, text: 'S T O R E', sub: full ? '- the locker is full -' : e.kind === 'mod' ? '- unequip it -' : '- into the locker -', id: 'bkstore', onTap: () => benchStore(benchStoreList()[b.stSel]), minW: 22, col: C.rep, disabled: full && !(e.kind === 'gear' && lk.some(x => x && x.key === e.key)) };
  }
  if (lk.length <= BENCH.locker || b.lkView !== 'take') T('');   // (10 slots: no room for the gap)
  T(SEP, C.dim);
  if (e) { const v = e.kind === 'mod' ? modView(e.key, e.tier) : itemView(e.key, e.tier);
    X(e.kind === 'mod' ? { badge: e.key, badgeTier: e.tier } : { gearHead: e.key, gearTier: e.tier, text: v.name });
    const tip = v.tip || '', t0 = b.lkT || 0; X({ h: 1, draw: (ctx, y) => { const s = FX.ticker(tip, L.wc - 2, t0, ctx.now, 6); ctx.put(Math.floor((L.wc - s.length) / 2), y, s, C.text, 'ui'); } });   // (a chip's text is long, FORK's ran off: a ticker, as THE LOST's below. Greg, 2026-12-06)
    X(box); }
  else { T(b.lkView === 'take' ? 'an empty slot.' : 'nothing on you.', C.mid); T('what you build lands here.', C.dim); T(''); T(''); T(''); T(''); }
  T(SEP, C.dim);
  T(b.log[b.log.length - 1].replace(/^> /, ''), C.accent);
}

// The LOCKER's LOST: LOST LOOT (a REP post: engine/deck.js lostLoot), the chips that dropped with your belt full. A shelf
// that lasts (Greg, 2026-11-30): TAKE puts one on your belt (cash out with it to keep it), SHRED breaks it into components.
function benchLostLines(T, X) {
  const b = st.bench, lost = lostList();
  T(`lost loot  ${lost.length}/${LOST_MAX}`, C.rep);
  T('');
  b.lsSel = clamp(b.lsSel || 0, 0, Math.max(0, lost.length - 1));
  for (let i = 0; i < LOST_MAX; i++) { const x = lost[i];
    if (x) X({ list: true, id: 'lklost' + i, sel: i === b.lsSel, onTap: () => { b.lsSel = i; b.lsT = performance.now(); Sound.tick(); }, name: ITEMS[x.key].name, gear: x.key, gearTier: 0, right: deckHave(deckItemChip(x.key)) ? 'OWNED' : 'chip', rightCol: C.mid });
    else X({ list: true, id: 'lklostempty' + i, sel: false, name: ':  .  :  empty', faded: true }); }
  T('');
  T(SEP, C.dim);
  const e = lost[b.lsSel];
  if (e) { const v = itemView(e.key, 0); X({ gearHead: e.key, gearTier: 0, text: v.name });
    const tip = v.tip || '', t0 = b.lsT || 0; X({ h: 1, draw: (ctx, y) => { const s = FX.ticker(tip, L.wc - 2, t0, ctx.now, 6); ctx.put(Math.floor((L.wc - s.length) / 2), y, s, C.text, 'ui'); } });   // (a chip's text is long: a ticker)
    const room = itemRoom(e.key, 0), rip = ITEMS[e.key].ripped;
    X({ boxes: [
      { text: 'TAKE', sub: room ? (rip ? 'rivals want it' : 'onto belt') : 'belt full', id: 'bklost', disabled: !room, disCol: C.mid, col: C.accent,
        onTap: () => { const n = lostTake(b.lsSel); if (n) benchSay(`> ${n.toLowerCase()}: onto your belt. cash out with it to keep it.`); } },
      { text: 'SHRED', sub: 'into comps', id: 'bklostshred', col: C.money,
        onTap: () => { const r = lostShred(b.lsSel); if (r) { benchSay(`> ${r.name.toLowerCase()} shredded: ${r.got.join(' ')}`); Sound.buy(); } } },
    ] }); }
  else { T('nothing lost.', C.mid); T('a chip that comes with your belt full', C.dim); T('waits here, run after run.', C.dim); T(''); T(''); }
  T(SEP, C.dim);
  T(b.log[b.log.length - 1].replace(/^> /, ''), C.accent);
}

// The LOCKER's COMPS: the components you've banked (they live here too, between runs), each a 2x2 chip with its count
// (Greg, 2026-11-22: their own sub-tab, bigger). A row of air between rows of chips when it fits over the keyboard.
function benchCompsLines(T, X) {
  const b = st.bench, letters = benchSave().letters, keys = Object.keys(letters).filter(ch => letters[ch] > 0)
    .sort((p, q) => (p === '*') - (q === '*') || /[0-9]/.test(p) - /[0-9]/.test(q) || p.localeCompare(q));
  T(`components  ${benchCount()}`, C.rep);
  T('');
  if (!keys.length) { T('none yet. shred things.', C.dim); return; }
  const per = clamp(Math.floor((L.wc + 1) / 5), 5, 8), lines = Math.ceil(keys.length / per);
  const room = Math.max(20, Math.floor((benchKbGeom().top - L.oy) / L.chh)) - 9;   // (the header, sub-tabs and the two lines above)
  const pitch = lines * 3 - 1 <= room ? 3 : 2;
  X({ h: lines * pitch - (pitch - 2), draw: (ctx, y) => {
    const x0 = Math.floor((L.wc - (per * 5 - 1)) / 2);
    keys.forEach((ch, i) => { const x = x0 + (i % per) * 5, yy = y + Math.floor(i / per) * pitch;
      benchBlock(ctx, x, yy, ch, { size: 2, t0: b.lkT || 0, seed: i });
      ctx.put(x + 2, yy + 1, String(letters[ch]), C.mid, 'ui'); });
  } });
}

// ---------------- the keyboard layer (pixels; render.js calls this after the grid) ----------------
// The keyboard itself is engine/keyboard.js (kbDraw): the bench gives it its SPECIAL row, DEL, ENTER, its counts and its
// slide in and out.
const benchKbGeom = () => kbGeom(true);
// The keyboard is out: the WORKBENCH's panel, no menu, and nothing over it (a CALL, PH1SH's ad, a quest scene (ROOT's,
// over BUILD: Greg 2026-11-21), a FEAT box or an ad: the keyboard steps aside). benchKeys draws by it and benchPointer
// takes taps by it, so what you see is what you can tap (code review F9: it was written three ways).
const benchKbOn = () => !!st.bench && st.mode === 'panel' && st.panelFn === benchLines && !st.dev && !st.pause
  && !st.callBox && !st.phish && !st.qScene && !st.featBox && !st.ad;
function benchKeys(now) {
  const b = st.bench;
  if (!benchKbOn()) return;
  const G = benchKbGeom(), k = clamp((now - b.kb.t0) / BENCH.slideMs, 0, 1);
  const off = b.kb.up ? (1 - ease3(k)) * (G.h + SAFE.b + 8) : ease3(k) * (G.h + SAFE.b + 8);
  if (!b.kb.up && k >= 1) return;
  if (b.kb.up && k <= 0) return;
  const press = b.press, pch = press && press.moved && press.px != null ? (press.kind === 'benchkey' ? press.key : b.slots[press.slot]) : null;
  kbDraw({
    top: G.top + off, live: b.kb.up && k >= 1 && !benchBusy(),
    special: BENCH_SPECIAL.concat(...BENCH_WORDS.filter(w => !w.divine).map(w => w.word.split('').filter((c, i, a) => a.indexOf(c) === i))).filter(ch => benchHave(ch) > 0)   // (the special words' letters: ROOT's; the DIVINE ones are keys of their own)
      .concat(benchDivineKeys()),
    count: benchHave,
    del: benchDel,
    enter: { label: 'ENTER', onTap: benchEnter },
    press: pch ? { ch: benchFace(pch), look: DIVINE_FACE[pch] ? BENCH_DIVINE_LOOK : null, px: press.px, py: press.py } : null,
    gate: (bid, fn) => st.tut && !tutAllows('btn', bid) ? tutNo : fn,   // (the training gates them: engine/tutorial.js)
  });
}
// A big letter's glyph, n cells across: its part for cell (px, py) of it, with that cell's corner at pixel (x, y) (clip
// to the cell first). The font is 2.7 x n/3 of a cell's; bold / family: the player's DRAW_FONT, or the cult fight's own
// fixed FONT. scale: smaller (the fight's inset chips). The bench's pieces (drawPiece) and the cult fight's chips and big
// letters (engine/cultfight_view.js cfChip, cfBigLetter) all draw through it.
function bigGlyph(ch, n, px, py, x, y, bold = DRAW_FONT.bold, family = DRAW_FONT.family, scale = 1) {
  g.font = `${bold} ${L.fs * 2.7 * n / 3 * scale}px ${family}`;
  g.fillText(ch, x + (n / 2 - px) * L.cw, y + (n / 2 + 0.05 - py) * L.chh);
}
// One piece of a big letter (a cell with its part of a 3x size letter; render.js).
function drawPiece(c) {
  const p = c.piece, x = L.ox + c.cx * L.cw, y = L.oy + c.cy * L.chh;
  g.save();
  g.globalAlpha = p.a == null ? 1 : p.a;
  g.beginPath(); g.rect(x, y, L.cw + 0.6, L.chh + 0.6); g.clip();
  g.fillStyle = p.bg; g.fillRect(x, y, L.cw + 0.6, L.chh + 0.6);
  const n = p.n || 3;   // (a 3x3 letter, or the extra slot's 2x2)
  g.fillStyle = c.col; bigGlyph(p.ch, n, p.px, p.py, x, y);
  g.restore();
}

// Pointer: press a key (or a filled slot); lift in place = a tap, drag onto a slot = put it there.
function benchPointer(type, e) {
  const b = st.bench;
  if (!benchKbOn() || st.swap) return false;
  const [px, py] = ptXY(e);
  if (type === 'down') {
    if (benchBusy() || b.tab !== 'build' || (st.tut && st.tut.pop && st.tut.pop.ok)) return false;   // (a training popup takes the tap: engine/tutorial.js)
    const h = hitAt(px, py);
    if (h && h.kind === 'benchkey' && !tutAllows('key', h.key)) { tutNo(); return true; }
    if (h && h.kind === 'benchkey') { b.press = { kind: 'benchkey', key: h.key, x: px, y: py, moved: false }; Sound.benchKey(); return true; }
    if (h && h.kind === 'benchslot' && b.slots[h.slot]) { b.press = { kind: 'benchslot', slot: h.slot, x: px, y: py, moved: false }; return true; }
    return false;
  }
  const p = b.press;
  if (!p) return false;
  if (type === 'move') { if (!p.moved && Math.hypot(px - p.x, py - p.y) > 8) p.moved = true; p.px = px; p.py = py; return false; }
  if (type === 'cancel') { b.press = null; return true; }
  b.press = null;
  if (!p.moved) { if (p.kind === 'benchkey') benchPlace(p.key); else benchUnplace(p.slot); return true; }
  const s = hits.slice().reverse().find(h => h.kind === 'benchslot' && px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h);
  if (p.kind === 'benchkey') { if (s) benchPlace(p.key, s.slot); }
  else if (s && s.slot !== p.slot && s.slot < 3 && p.slot < 3) { const a = b.slots[p.slot]; b.slots[p.slot] = b.slots[s.slot]; b.slots[s.slot] = a; b.slotT[p.slot] = b.slotT[s.slot] = performance.now(); Sound.lamp(); }
  else if (!s) benchUnplace(p.slot);
  return true;
}
// Its input layer (code review F9): engine/input.js puts it in the stack (this file loads before input.js). A press on
// a key or a filled slot is its own; anything else goes on to the game's chain. Move and cancel pass on too.
const BENCH_INPUT = { name: 'bench', z: 30, on: () => !!st.bench,
  down: e => {
    if (st.boot || overlayTop() || !benchPointer('down', e)) return 'pass';
    Field.blur();   // (as the game's chain does for any tap)
  },
  move: e => { benchPointer('move', e); return 'pass'; },   // a key riding your finger
  up: e => { if (!benchPointer('up', e)) return 'pass'; st.drag = null; },
  cancel: e => { benchPointer('cancel', e); return 'pass'; },
};
