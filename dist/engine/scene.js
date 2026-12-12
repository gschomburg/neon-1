// NeoN+1 engine/scene.js: building each frame (buildScene): the HUD, the overlays, and which screen draws. The parts
// it calls live in engine/board.js, tray.js, mapview.js and textboard.js (split out 2026-11-05).
'use strict';
NEON_FILES.push(['engine/scene.js', 'v16.99']);

// ---------------- Scene ----------------
let hits = [];
let overlayHits = 0;   // where the top overlay's hits start in `hits`: while one is up, only those take hovers (engine/input.js)
let bgs = [];           // background-tinted cells for the current frame
const pad2 = n => String(n).padStart(2, '0');
const rule = w => '- '.repeat(Math.ceil(w / 2)).slice(0, w);
const decodeDelay = (cx, cy) => 40 + ((((Math.round(cx * 2) + 1) * 374761393) ^ ((Math.round(cy * 2) + 1) * 668265263)) >>> 0) % 380;

// raw = skip transitions (used for snapshots).
// (the HUD's INT and its animations: engine/hud.js)

// ---------- Overlays: the boxes that come up over everything ----------
// In drawing order, bottom first. on(): it's up. shown(): not hidden by another (a card waits under an ad). The top
// one that's up and shown takes taps and keys (overlayTop: engine/input.js), so what you see is what you tap. None of
// them draw or take input while the dev menu is open. tick: runs every frame it's collected (timers, queues).
// (The training's popup isn't here: it lets some taps through; boot, corp and boss intros are skipped by any tap.)
const OVERLAYS = [
  // a screen's own popups, under the rest (an ad or a card comes up over them): THE KILN's recipes, the PIER's LANDED card
  { id: 'kilnbox', on: () => kilnBoxUp(), shown: () => true, build: c => kilnRecipeBox(c), tap: h => kilnBoxTap(h), key: k => kilnBoxKey(k) },   // engine/kiln_view.js
  { id: 'ad', on: () => !!st.ad, shown: () => true, build: (c, now) => buildAd(Object.assign(c, { under: true }), now), tap: h => adTap(h, performance.now()), key: k => adKey(k, performance.now()) },   // engine/ads.js
  { id: 'event', on: () => !!st.evCard, shown: () => !st.ad && evCardReady(), build: (c, now) => buildEventCard(c, now), tap: h => evTap(h), key: k => evKey(k) },   // a SECTOR EVENT card, engine/events.js
  { id: 'hacker', on: () => !!st.hkCard, shown: () => !st.ad, tick: now => hkCardTick(now), build: (c, now) => buildHkCard(c, now), tap: () => hkCardTap(), key: k => hkCardKey(k) },   // a rival coming in, crew you called: engine/hackers.js
  { id: 'feat', on: () => !!st.featBox, shown: () => !st.ad && !st.evCard, tick: now => featBoxTick(now), build: (c, now) => buildFeatBox(c, now), tap: h => featTap(h), key: k => featKey(k) },   // engine/feats.js
  // a quest scene, full screen (engine/quests.js): under the CALL box, which only comes up once the scene has gone dark
  { id: 'scene', on: () => !!st.qScene, shown: () => true, tick: now => sceneOutTick(now), build: (c, now) => buildScene_(c, now), tap: h => sceneTap(h), key: k => sceneKey(k) },
  // PH1SH's spam ad (ROOT's quest, engine/ads.js): over everything, the bench's keyboard steps aside
  { id: 'phish', on: () => !!st.phish, shown: () => !st.ad, tick: now => phishTick(now), build: (c, now) => buildPhish(c, now), tap: h => phishTap(h), key: k => phishKey(k) },
  { id: 'call', on: () => !!st.callBox, shown: () => !st.ad && !st.evCard && !st.featBox && !st.phish, tick: now => callTick(now), build: (c, now) => buildCallBox(c, now), tap: h => callTap(h), key: k => callKey(k) },   // a CALL, engine/quests.js
];
// The NeoN+1 menu (st.pause === true; the LOOT bag is a pause too, but stays on the board) covers everything, like the
// dev menu: the header, the tray, the training's popups and the overlays wait under it (Greg, 2026-11-12).
const menuCover = () => !!(st.dev || st.pause === true);
const overlayTop = () => { if (menuCover()) return null; for (let i = OVERLAYS.length - 1; i >= 0; i--) { const o = OVERLAYS[i]; if (o.on() && o.shown()) return o; } return null; };
// A drawing layer over the scene: its own put (into cells, added after), bg into bgs. cells: what's already drawn.
function layerCtx(ctx, cells, bgs, owner = 'hud') {
  const out = [];
  const put = (cx, cy, str, col, own = owner, bold = false) => { for (let k = 0; k < str.length; k++) if (str[k] !== ' ') out.push({ ch: str[k], cx: cx + k, cy, col, own, bold }); };
  const c = Object.assign({}, ctx, { put, bg: (cx, cy, w, col, alpha) => bgs.push({ cx, cy, w, col, alpha }) });
  if (cells) c.cells = cells;
  return { ctx: c, cells: out };
}

// ---------- the way out: [< TITLE] top left, [LEAVE >] top right ----------
// (Greg, 2026-11-21: brighter than the grey they were; the arrow nudges its way now and then, and a shimmer slides
// across, to draw the eye.) Used by the header (here) and the bench's own top line (engine/bench.js). ctx: put, bg, addHit.
const WAYOUT = { nudgeEvery: 2600, nudgeMs: 520, nudge: 0.35, shineEvery: 4300, shineMs: 650 };
function wayOutBtn(ctx, x, y, label, id, onTap, now) {
  const W = WAYOUT, hov = st.hoverBtn === id, ai = label.search(/[<>]/), dir = ai >= 0 && label[ai] === '>' ? 1 : -1;
  const tn = now % W.nudgeEvery, bump = tn < W.nudgeMs ? Math.sin(Math.PI * 2 * tn / W.nudgeMs) ** 2 : 0;   // two little pushes, then rest
  const ts = (now + 1700) % W.shineEvery, pos = ts < W.shineMs ? (ts / W.shineMs) * (label.length + 4) - 2 : -99;   // (offset: not on the nudge)
  for (let i = 0; i < label.length; i++) {
    if (label[i] === ' ') continue;
    const shine = Math.abs(i - pos) < 1.3, col = hov ? C.accent : shine ? C.bright : C.text;
    ctx.put(x + i + (i === ai ? dir * W.nudge * bump : 0), y, label[i], col, 'ui', shine);
  }
  if (hov) ctx.bg(x, y, label.length, C.accent, 0.2);
  ctx.addHit(x, y, label.length, 1, { kind: 'btn', id, onTap, noFocus: true });
}
// The message line (setMsg): inverted, on a band of its color across the whole row, so it reads as its own thing
// (players missed it under the HUD). It types in. Row 6 in a run; THE KILN's is in its open rows (engine/kiln_view.js).
function msgBand(ctx, y, now) {
  if (!st.msg) return;
  const col = (st.msgSlot && C[st.msgSlot]) || st.msgCol || C.text;
  ctx.bg(0, y, L.wc, col, 1);
  // the text: the palette's background, unless the band is about as light (POPS's yellow on a light palette): then its text color
  const lum = c => /^#[0-9a-f]{6}$/i.test(c) ? hexLum(c) : 0.5;
  const dBg = Math.abs(lum(col) - lum(C.bg)), ink = st.msgInk ? st.msgInk : dBg < 0.25 && Math.abs(lum(col) - lum(C.text)) > dBg ? C.text : C.bg;   // (only when it can't be read: every other band stays as it was)
  ctx.put(0, y, st.msg.slice(0, Math.min(L.wc, Math.floor((now - st.msgT) / 16))), ink, 'hud', true);
}
// The game's menu can open in a run: the header's NeoN+1 button and Esc (engine/input.js gameKey) both ask this.
// (G0D's fight: you can still quit, but not while you wake up.)
function runMenuOk() {
  const m = st.mode;
  return !!(!st.mp && st.run && !(st.g0df && st.g0df.wake) && (m === 'map' || m === 'play' || m === 'panel' || m === 'fish' || (m === 'g0df' && st.g0df && st.g0df.real)));
}
function buildScene(now, collectHits, raw = false) {
  const cells = [];
  const frameBgs = [];
  const put = (cx, cy, str, col, own = 'hud', bold = false) => {
    for (let k = 0; k < str.length; k++) {
      if (str[k] !== ' ') cells.push({ ch: str[k], cx: cx + k, cy, col, own, bold });
    }
  };
  const putC = (cy, str, col, own) => put(Math.floor((L.wc - str.length) / 2), cy, str, col, own);
  const putR = (cy, str, col, own) => put(L.wc - str.length, cy, str, col, own);
  const bg = (cx, cy, w, col, alpha) => frameBgs.push({ cx, cy, w, col, alpha });
  st.frameBgs = frameBgs;   // (H3AV3N's fake win reads a cell's background: what falls out of the hole falls with it)
  const addHit = (cx, cy, w, h, hit) => {
    if (!collectHits) return;
    let x = L.ox + cx * L.cw, y = L.oy + cy * L.chh, pw = w * L.cw, ph = h * L.chh;
    if (ph < 40) { y -= (40 - ph) / 2; ph = 40; }   // finger-sized tap targets
    if (pw < 40) { x -= (40 - pw) / 2; pw = 40; }
    if (hit.kind === 'btn' && hit.onTap && st.tut && !tutAllows('btn', hit.id)) hit = Object.assign({}, hit, { onTap: tutNo });   // the training run: only what it asks for
    hits.push(Object.assign({ x, y, w: pw, h: ph, cr: [cx, cy, w, h] }, hit));
  };
  const ctx = { now, put, putC, putR, addHit, bg, cells, collectHits };

  if (st.hideAll) { if (st.hkDeath && !st.dev) buildHkDeath(ctx, now); if (collectHits) bgs = frameBgs.slice(); return cells; }   // (a hacker's last word over the fall-out)
  const run = st.run;

  const boardEnd = BOARD_Y + L.gh;
  // Hover / keyboard cursor look, the same everywhere: a background highlight
  // (plus a > marker for the keyboard cursor). Buttons keep their own colors.
  // marker = false where the > would land on neighboring text (tightly packed rows).
  const hl = (x, y, w, h, id, marker = true) => {
    if (st.hoverBtn !== id) return;
    for (let r = 0; r < h; r++) bg(x, y + r, w, C.accent, st.kbFocus === id ? 0.3 : 0.2);
    if (marker && st.kbFocus === id && x >= 2) put(x - 2, y + Math.floor((h - 1) / 2), '>', C.accent, 'ui', true);
  };
  ctx.hl = hl;

  // The title gets the whole screen: no header, HUD or tray.
  const versionTag = `neon+1 ${VERSION} [?]`;
  // Footer, bottom row on every screen: [DEV] (when dev access is on) + build version. The
  // version is the link to the INFO page (not during a run or a multiplayer game).
  const footerRight = () => {
    if (save.trailerNoFooter || st.trailerHold) return;   // TRAILER MODE's footers off, and its black hold (engine/dev.js)
    const y = L.hc - 1, x0 = L.wc - versionTag.length, live = !st.run && !st.mp && !st.busy && !st.transitioning;
    putR(y, versionTag, st.hoverBtn === 'info' ? C.accent : C.dim);
    if (live) {
      if (st.hoverBtn === 'info') bg(x0, y, versionTag.length, C.accent, 0.2);
      addHit(x0, y, versionTag.length, 1, { kind: 'btn', id: 'info', onTap: () => swapTo(openInfo), noFocus: true });
    }
    if (st.devAccess || st.dev) {   // ?dev=1 in the URL, or dev.start in THE SHELL (until a refresh)
      const label = '[DEV]', x = L.wc - versionTag.length - label.length - 2;
      put(x, y, label, st.dev ? C.accent : C.mid, 'ui');
      if (st.hoverBtn === 'dev') bg(x, y, label.length, C.accent, 0.2);
      addHit(x, y, label.length, 1, { kind: 'btn', id: 'dev', onTap: toggleDev, noFocus: true });
    }
  };
  const cover = menuCover();
  if (!cover && st.boot) {
    buildIntro(ctx, now);   // the boot / login intro (engine/intro.js)
  } else if (!cover && st.bossIntro) {
    buildBossIntro(ctx, now);
  } else if (!cover && st.mode === 'over' && st.overReveal) {
    buildOverReveal(ctx, now);
    footerRight();
  } else if (!cover && st.flatline && st.flatline.rv) {   // dying to G0D (engine/g0dfight.js g0dfFlatline)
    buildReveal(ctx, now, st.flatline.rv, st.flatline.lines);
    footerRight();
  } else if (!cover && st.mode === 'panel' && st.panelReveal && !st.panelReveal.done) {
    buildReveal(ctx, now, st.panelReveal, panelLines());
  } else if (st.pause === true && !st.dev) {
    buildTextBoard(ctx, pauseLines(), { top: 0, h: L.hc });
    put(0, 0, 'NeoN+1', C.accent, 'ui', true);   // still the button that closes it
    bg(0, 0, 6, C.accent, 0.2);
    addHit(0, 0, 6, 1, { kind: 'btn', id: 'menu', onTap: togglePause, noFocus: true });
  } else if (st.snk && !st.dev) {
    st.snkDrew = true;   // SNEAKERNET is open: no screen of the game's; it paints its own in render (engine/snk_host.js)
  } else if (st.mode === 'kiln' && st.kiln && !st.dev) {
    st.kilnDrew = true; buildKiln(ctx, now);   // THE KILN (engine/kiln_view.js): its own screen, in the game's cells
  } else if (st.mode === 'cultf' && st.cf && !st.dev) {
    st.cfDrew = true;   // the cult fight: it paints its own screen in render, the same way (engine/cultfight_view.js)
  } else if (fullScreen() || st.dev) {
    buildTextBoard(ctx, st.dev ? devLines() : st.mode === 'title' ? titleLines(now) : panelLines(), { top: 0, h: L.hc });
    footerRight();
    // a full-screen menu's way out, top left (openPanel's opts.top: [< TITLE]); it takes the 'back' id, so the keys find it
    const tp = !st.dev && st.mode === 'panel' && st.panelTop;
    if (tp) { const s = typeof tp.text === 'function' ? tp.text() : tp.text;
      bg(0, 0, s.length, C.bg, 1); wayOutBtn({ put, bg, addHit }, 0, 0, s, 'back', tp.onTap, now); }
    if (st.mode === 'title' && !st.dev) cells.splice(0, cells.length, ...FX.eyeCells(cells, FX.look('eyes', TITLE_EYES), now, 0, 0, L.wc, L.hc));   // G0D's eyes (engine/fx.js; the title's own settings: data/title.js TITLE_EYES)
  } else {

  // Header
  const headerBtn = (x, label, id, onTap, active) => {
    put(x, 0, label, active ? C.accent : C.mid, 'ui');
    if (st.hoverBtn === id) bg(x, 0, label.length, C.accent, 0.2);
    addHit(x, 0, label.length, 1, { kind: 'btn', id, onTap, noFocus: true });
  };
  // The name is the menu button during a run (no [MENU] of its own).
  const menuOk = runMenuOk();   // (one rule with Esc: code review I6)
  put(0, 0, 'NeoN+1', C.accent, menuOk ? 'ui' : undefined, menuOk && st.pause === true);
  if (menuOk) {
    if (st.hoverBtn === 'menu' || st.pause === true) bg(0, 0, 6, C.accent, 0.2);
    addHit(0, 0, 6, 1, { kind: 'btn', id: 'menu', onTap: togglePause, noFocus: true });
  }
  if (st.mp) headerBtn(12, '[LEAVE]', 'leave', mpLeave, false);
  else if (!menuOk) put(12, 0, `// ${VERSION}`, C.dim);
  // LEAVE a place in a run: top right, on this line (Greg, 2026-11-21: the market, THE FENCE, the PIER; the bench, full
  // screen, has its own on its top line). openPanel's opts.leave; the PIER's is its own.
  const lv = !st.mp && run && (st.mode === 'panel' && st.panelLeave ? st.panelLeave : st.mode === 'fish' && st.fish && !st.fish.card ? { text: '[LEAVE >]', id: 'fleave', onTap: leavePier } : null);
  if (lv) wayOutBtn({ put, bg, addHit }, L.wc - lv.text.length, 0, lv.text, lv.id || 'leave', lv.onTap, now);
  put(0, 1, rule(L.wc), C.dim);

  // HUD
  if (st.mp && st.mp.state && st.mode === 'play') {
    // Up to 6 players, 3 per row: logo + name + integrity. Current turn highlighted.
    const m = st.mp, S = m.state;
    S.order.forEach((id, i) => {
      const mem = mpMember(id), x = (i % 3) * 12, y = 2 + Math.floor(i / 3);
      const out = !S.alive[id], turn = S.turn === id && !S.winner;
      const hp = out ? 'xxxx'.slice(0, S.max) : '#'.repeat(Math.max(0, S.hp[id])) + '-'.repeat(Math.max(0, S.max - S.hp[id]));
      const col = out ? C.dim : mpColor(id), back = mpBg(id);
      if (back && !out) bg(x, y, 12, back, turn ? 1 : 0.6);   // their style's background
      else if (turn) bg(x, y, 12, col, 0.25);
      if (turn && back && Math.floor(now / 400) % 2) bg(x, y, 12, col, 0.18);   // current turn pulses
      put(x, y, logoChar(mem.logo), col, 'hud', true);
      put(x + 1, y, mpShort(id), col, 'hud', id === m.me);
      put(x + 8, y, hp, out ? C.dim : S.hp[id] <= 1 ? C.danger : col, 'hud');
    });
  } else if (run && st.mode !== 'title' && st.mode !== 'over') {
    buildHudRows(ctx, run, now);   // rows 2-3: LAYER, INT and its status chip, where you are, CR (engine/hud.js)
  } else {
    put(0, 2, `BEST ${pad2(save.best)}   RUNS ${save.runs}   WINS ${save.wins}`, C.mid);
  }
  const ruleCol = st.mp && mpMine() ? (Math.floor(now / 350) % 2 ? C.accent : C.mid) : C.dim;   // glows on your turn
  put(0, 4, rule(L.wc), ruleCol);

  // Row 5: odds in a layer, seed elsewhere
  if (st.mode === 'play' && st.lv) {
    const cand = candidates().length, reals = Math.max(1, candidates().filter(isReal).length);
    const open = st.lv.tiles.filter(t => t.state === 'closed').length;
    put(0, 5, 'OPEN ', C.mid); put(5, 5, `${pad2(open)}/${pad2(st.lv.n)}`, C.text);
    if (cand > 0 && !corpFlag('noOdds')) {   // (G0D MAZE: no odds: every node goes somewhere)
      const pct = Math.round(100 * Math.min(reals, cand) / cand);   // QUANTUM: 2 IN n
      const col = cand <= reals ? C.accent : pct < 25 ? C.danger : C.text;
      const val = `${Math.min(reals, cand)} IN ${cand}  ${String(pct).padStart(3)}%`;
      putR(5, val, col);
      put(L.wc - val.length - 5, 5, 'ODDS', C.mid);
    }
  }

  // The terminal line: inverted, on a band of its color across the whole row, so it reads as its own thing
  // (players missed it under the HUD). It types in as before.
  // a hacker's line has had its time: the game's line from before comes back, as it was (engine/hackers.js hkSay)
  if (st.msgChat && now > st.msgChat.until) {
    const w = st.msgChat.was; st.msgChat = null;
    if (w.lv === st.lv) { if (w.msg) { setMsg(w.msg, w.col, w.ink); st.msgT = now - 1e5; } else st.msg = ''; }
  }
  msgBand(ctx, 6, now);

  // Row 7: clock or boss warning
  if (st.mode === 'play' && st.lv) {
    // Mod notes (FORECAST, SPELLBOUND...): right side of the row. `ms` notes show briefly.
    const lvn = st.lv;
    const live = (lvn.notes || []).filter(nt => !nt.ms || (lvn.readyAt != null && now - lvn.readyAt < nt.ms));
    const brief = live.filter(nt => nt.ms);   // a brief note (PHOTOGRAPHIC) gets the row to itself
    // A corp's button (CALL, BID, TITHE...) sits on the right; notes give it the room.
    const act = !st.mp ? corpHook('action', st.lv) || null : null;
    const actLabel = act ? `[${act.label}]` : '';
    const tl = legacyLv('tellscope') && st.lv && st.lv.hasTell && !st.mp && st.corp && st.corp.hasBoss ? (st.lv.tellOn ? 'TELL ON' : 'TELL OFF') : '';   // TELL LIGHT (THE BOARD)
    const notes = act ? '' : [tl].concat((brief.length ? brief : live).map(nt => nt.text)).filter(Boolean).join('  ');
    if (act) {
      const ax = L.wc - actLabel.length, canAct = act.ok && !st.busy;
      put(ax, 7, actLabel, act.hot ? C.danger : canAct ? C.accent : C.dim, 'ui', true);
      if (st.hoverBtn === 'corpact' && canAct) bg(ax, 7, actLabel.length, C.accent, 0.2);
      addHit(ax, 7, actLabel.length, 1, { kind: 'btn', id: 'corpact', noFocus: true, onTap: () => { const a2 = corpHook('action', st.lv); if (a2 && a2.ok && !st.busy && st.mode === 'play') a2.use(); else Sound.deny(); } });
    }
    // A clock and a corp's hint (a tell, like DIALTONE's beeps): the clock shrinks to its seconds and the hint goes
    // beside it, so a timer never hides a tell (Greg, 2026-11-29). Mod notes take turns with the hint. A hint pinned
    // to a column (h.x: TOLLGATE's gate) takes turns with the whole clock instead.
    const th = st.timer && !st.mp ? corpHook('hint', st.lv, now) || null : null;
    const thTurn = th && th.x != null && Math.floor(now / 2500) % 2;
    if (th && th.x == null) {
      const low = st.timer.left <= 3, sec = `${Math.ceil(st.timer.left)}s`, room = (act ? L.wc - actLabel.length - 1 : L.wc) - 5;
      put(0, 7, sec, low ? C.danger : C.text, 'hud', low);
      const showNotes = notes && (th.text.length + notes.length + 2 <= room || Math.floor(now / 2500) % 2);
      const fits = !notes || th.text.length + notes.length + 2 <= room;
      if (fits || !showNotes) put(5, 7, th.text.slice(0, room), th.col || C.text);
      if (showNotes) putR(7, notes.slice(0, room), C.accent);
    } else if (thTurn) {
      put(th.x, 7, th.text.slice(0, L.wc - th.x), th.col || C.text);
    } else if (st.timer) {
      const w = notes || act ? 10 : 20, f = Math.max(0, st.timer.left / st.timer.max);
      const fill = Math.ceil(f * w);
      const low = st.timer.left <= 3;
      put(0, 7, 'CLOCK ', C.mid);
      put(6, 7, '=' .repeat(fill), low ? C.danger : C.text);
      put(6 + w, 7, '|', C.dim);
      put(6 + w + 2, 7, `${Math.ceil(st.timer.left)}s`, low ? C.danger : C.text);
      if (notes) putR(7, notes.slice(0, L.wc - w - 12), C.accent);
    } else if (st.mp && st.mp.state) {
      // The turn bar: the whole row in the current player's colors; the brighter part is
      // what's left of the turn clock. Flashes red on your last 5 seconds.
      const S = st.mp.state, mine = mpMine(), id = S.turn;
      let textCol = C.mid;
      if (!S.winner) {
        const sty = mpStyle(id), barCol = sty ? sty.bg : mpColor(id);
        const left = mpClockLeft(now), sec = mpClock();
        const hurry = mine && left != null && left <= 5 && Math.floor(now / 250) % 2;
        bg(0, 7, L.wc, hurry ? C.danger : barCol, 0.4);
        bg(0, 7, left == null ? L.wc : Math.ceil(L.wc * left / sec), hurry ? C.danger : barCol, 1);
        textCol = sty ? sty.fg : C.bg;
        put(0, 7, mine ? '>> YOUR TURN' : `.. ${mpName(id).slice(0, 12)}`, textCol, 'hud', true);
      }
      const sp = st.lv.spec;
      if (sp) { const tag = `L${pad2(S.layer)} ${CORPS[sp.corp] ? CORPS[sp.corp].name.split(' ')[0] : corpDef(sp.corp).name}${sp.boss ? ' BOSS' : ''}`; putR(7, tag, textCol); }
    } else {
      // The corp's hint (corp kit), or the boss warning. Mod notes go on the right; if they
      // don't fit next to the hint, the two take turns.
      const h = corpHook('hint', st.lv, now) || null;
      const left = h ? h.text : st.lv.boss && st.corp ? '!! ' + st.corp.def.bossDesc : '';
      const fits = !notes || (h && h.x != null) || left.length + notes.length + 2 <= L.wc;
      const showNotes = notes && (fits || Math.floor(now / 2500) % 2);
      const room = act ? L.wc - actLabel.length - 1 : L.wc;
      if (left && (fits || !showNotes)) {
        if (h) put(h.x != null ? h.x : 0, 7, h.text.slice(0, room - (h.x || 0)), h.col || C.text);
        else put(0, 7, left.slice(0, room), C.dangerDim);
      }
      if (showNotes) putR(7, notes.slice(0, L.wc), C.accent);
    }
  }

  // Board
  if (st.pause) buildTextBoard(ctx, pauseLines());
  else if (!st.hideBoard) {
    if (st.mode === 'play' && st.lv) {
      if (st.mp && mpCardOn(now)) mpTurnCard(ctx);   // the turn card covers the board for a moment
      else { if (st.mp) mpTurnFrame(ctx); buildBoard(ctx); if (st.mp) { mpDrawCursors(ctx); mpTurnBanner(ctx); } }
    }
    else if (st.mode === 'map') buildMap(ctx);
    else if (st.mode === 'g0df') buildG0df(ctx);   // the G0D prototype (engine/g0dfight_loop.js)
    else if (st.mode === 'g0dfake') buildG0dFake(ctx);   // H3AV3N: the fake win (engine/heaven.js)
    else if (st.mode === 'g0dend') buildG0dEnd(ctx);   // H3AV3N: the collapse
    else if (st.mode === 'g0ddie') buildG0dDie(ctx);   // H3AV3N: G0D dies (before the fake win)
    else if (st.mode === 'fish') buildFish(ctx);   // the PIER (engine/fishing.js)
    else buildTextBoard(ctx, panelLines());
  }

  // Tray: mods, items, info
  put(0, boardEnd + 1, rule(L.wc), ruleCol);
  buildTray(ctx, boardEnd + 2);
  buildLootBtn(ctx, boardEnd + 1);   // [$], the LOOT bag, at the rule's right end (engine/loot.js)
  buildBoyBtn(ctx, boardEnd + 1);   // [b], b0y, at its left end (H3AV3N: engine/heaven.js)
  buildPetBtn(ctx, boardEnd + 1);   // [P], which little pet is out (after [b] when it is there: engine/pet.js)
  buildPet(ctx, boardEnd + 1);   // the pet, sitting on the rule over the tray, over the buttons there too (engine/pet.js)

  // Footer: the run's seed, small and out of the way.
  // Left side of the footer, clipped so it never runs into [DEV] / the version.
  const footRoom = L.wc - versionTag.length - (st.devAccess || st.dev ? 8 : 1) - 1;
  if (save.trailerNoFooter) { /* TRAILER MODE: footers off */ }
  else if (run && st.mode !== 'over') put(0, boardEnd + 6, `seed ${run.seed}${run.quest ? ' quest' : run.practice ? ' practice' : run.seeded ? ' replay' : ''}`.slice(0, footRoom), C.dim);
  else if (st.mp) put(0, boardEnd + 6, `room ${st.mp.code}`, C.dim);
  footerRight();
  }

  let result = cells;
  if (!raw) {
    if (st.wipe && !cover) result = applyWipe(cells, now);
    else if (st.slide && !cover) result = applySlide(cells, now);   // a tab change (engine/effects.js tabSlide)
    else {
      // Board characters "decode" in when a screen appears without a wipe.
      const age = now - st.boardStart;
      if (age < 500) {
        for (const c of cells) {
          if (c.cy >= BOARD_Y && c.cy < boardEnd && age < decodeDelay(c.cx, c.cy)) { c.ch = noiseCh(); c.col = C.dim; }
        }
      }
    }
    if (st.moldLag && !cover) result = applyMoldLag(result, now);   // the mold a wipe left behind, clearing late (engine/effects.js)
    if (st.eyeWipe && !cover) result = applyEyeWipe(result, now);   // G0D's eyes in a wipe, going a little late (engine/effects.js)
  }
  // A fake ad goes over everything, after the wipe too (a wipe between layers holds the screen while
  // an ad is up; drawn under the wipe, the ad was invisible). Its characters and backgrounds are kept
  // apart and added on top; what was under the box is dropped.
  const adBgs = [];
  // The editor's G0D tab (engine/g0d.js): a G0D design or effect drawn over this screen. Never in play.
  if ((st.g0d || st.g0dBar) && !cover) result = g0dOverlay(result, now, adBgs);
  if (st.mode === 'g0df' && !cover) result = g0dfOverlay(result, now, adBgs);   // the G0D prototype: its bar, the mold on your INT
  if ((st.mode === 'play' || st.mode === 'panel') && !cover) result = moldOverlay(result, now, adBgs);   // H3AV3N: the M0LD in a corp (and on the broken UPLINK)
  if (st.g0dFake && !cover) result = g0dFakeOverlay(result, now, adBgs);   // H3AV3N: the fake win (over the rewards screen)
  if (st.mode === 'g0ddie' && !cover) result = g0dDieOverlay(result, now, adBgs);   // H3AV3N: G0D dies
  if (st.mode === 'g0dend' && !cover) result = g0dEndOverlay(result, now, adBgs);   // H3AV3N: the collapse
  // The overlays (OVERLAYS, below): bottom first, so the top one is drawn last.
  if (collectHits) overlayHits = 0;
  for (const o of OVERLAYS) {
    if (collectHits && o.tick) o.tick(now);
    if (!cover && o.on() && o.shown()) { if (collectHits) overlayHits = hits.length; const lc = layerCtx(ctx, result, adBgs); o.build(lc.ctx, now); result = result.concat(lc.cells); }
  }
  if (!cover && st.g0dxD) { const lc = layerCtx(ctx, result, adBgs); g0dxDrawScreen(lc.ctx, now); result = result.concat(lc.cells); }   // G0D.exe's cursor off the board, over it all (engine/g0dexe.js)
  // The training run's popup (engine/tutorial.js): over everything but an ad, the same way.
  // (real frames only: a wipe's or a snapshot's build laid the popup out on throwaway cells. While one leaves too, so the
  // header copy stays live: the flicker, audit 2026-11-23)
  if (st.tut && (st.tut.pop || st.tut.leaving) && collectHits && !cover && !st.ad && (!st.wipe || st.tut.curtain)) {
    const lc = layerCtx(ctx, null, adBgs, 'tut');
    buildTutorial(lc.ctx, now, result);
    result = result.concat(lc.cells);
  }
  if (st.hint && st.hint.pop && !cover && (!st.ad || st.hint.pop.overAd) && !st.wipe) buildHint(ctx, now, result);   // a hint (engine/callouts.js showHint): laid out on what's drawn
  const wTop = st.wipe && st.wipe.top != null ? st.wipe.top : BOARD_Y, wBot = st.wipe && st.wipe.bot != null ? st.wipe.bot : boardEnd;
  if (collectHits) bgs = (st.wipe && !cover ? (st.wipe.full && st.wipe.top == null ? [] : frameBgs.filter(b => b.cy < wTop || b.cy >= wBot)) : frameBgs).concat(adBgs);
  if (collectHits && st.slide && !st.wipe && !cover) bgs = slideBgs(bgs);   // (a tab change: its backgrounds slide too)
  if (collectHits) st.focusables = hits.filter(h => h.kind === 'btn' && !h.noFocus).sort((a, b) => a.y - b.y || a.x - b.x).map(h => ({ id: h.id, onTap: h.onTap }));
  return result;
}
