// NeoN+1 engine/hackers.js: hackers in play (docs/PROGRESSION.md step 3). Rivals come in with the RIVAL anomaly (one
// per corp, for the whole corp); crew come in when you use CALL gear (for the rest of the corp). Who they are, their
// colors and their lines: data/hackers.js. How each one plays: HK_AI below.
//
// st.corp.hk: the hackers in this corp: [{ id, side, hp, max, lv2, out, stole, took, row, refrozen }]
// st.lv.hks: per layer, per hacker: { next, aim, cur: { x, y } (their cursor, in cells), ... }
// Rivals: beat one (breach the corp it's in) and it counts toward its logo (5: the feat). Crew: each call counts (5:
// CREW on THE BOARD; 10: LVL 2). Crew never take your pay.
'use strict';
NEON_FILES.push(['engine/hackers.js', 'v16.67']);

const HK_RIVALS = Object.keys(HACKERS).filter(k => HACKERS[k].side === 'bad');
const HK_CREW = Object.keys(HACKERS).filter(k => HACKERS[k].side === 'good');
const hkDef = id => HACKERS[id];
const hkStyle = id => (hkDef(id) && hkDef(id).style) || { fg: C.bright, bg: C.dim };
// Their color as text on the game's background: the style's text color, or its background when that's the light one (POPS).

const hkInk = id => { const s = hkStyle(id); return s.ink || (hexLum(s.fg) < 0.25 ? s.bg : s.fg); };   // (style.ink: a text color of its own)
// D0PPEL wears your name, glitched
const hkName = id => id === 'doppel' ? String((profile().name || 'RUNNER')).toUpperCase().replace(/A/g, '4').replace(/E/g, '3').replace(/I/g, '1').replace(/O/g, '0').slice(0, 9) : hkDef(id).name;
const hkList = () => (st.corp && st.corp.hk) || [];
const hkUp = id => hkList().find(h => h.id === id && !h.out) || null;   // in this corp and still going
const hkRivalsUp = () => hkList().filter(h => h.side === 'bad' && !h.out);
const hkCrewOn = id => legacyLv('crew_' + id) > 0;   // CREW: NAME bought on THE BOARD
const hkLvl2 = id => legacyLv('crew2_' + id) > 0;
const hkBars = h => '#'.repeat(Math.max(0, h.hp)) + '-'.repeat(Math.max(0, h.max - h.hp));
const hkLine = (h, k) => { const d = hkDef(h.id), l = d[k]; return Array.isArray(l) ? pickR(l, Math.random) : l || ''; };

// ---------------- Coming in ----------------
// A rival for a corp with the RIVAL anomaly: one of the cast, fixed by the seed (d0g too, from sector 2: the user, 2026-10-30).
function hkRivalFor(node) {
  const d0gGone = hkCrewOn('b0y');   // d0g is b0y now, on your crew: never a rival again (docs/QUESTS.md step 8)
  const dog = d0gGone ? 'w00f' : 'd0g';   // (w00f: the dog without the boy, from then on)
  if (seedDef() && seedDef().rival === 'dog') return (st.run.banned || []).includes(dog) ? null : dog;   // a quest seed's (HAD3S): only ever the dog (thrown out: nobody)
  const pool = HK_RIVALS.filter(k => (k !== 'd0g' && k !== 'w00f' || (k === dog && (node.sector || 0) >= 1)) && !(st.run.banned || []).includes(k));   // (EXORCIST: not one thrown out)
  if (!pool.length) return null;
  return pickR(pool, rngFor(st.run.seed, 'rival', node.id));
}
// Bring one in (its card first). how: 'rival' | 'call'
function hkSpawn(id, how) {
  const c = st.corp, d = hkDef(id);
  if (!c || !d || hkUp(id)) return null;
  if (d.side === 'bad' && st.run && (st.run.banned || []).includes(id)) return null;   // EXORCIST (epic): out of the run
  const lv2 = d.side === 'good' && hkLvl2(id);
  const max = d.hp + (lv2 && (id === 'brick') ? 2 : 0) + (lv2 && (id === 'baud' || id === 'mother') ? 2 : 0);
  const h = { id, side: d.side, hp: max, max, lv2, out: false, stole: 0, took: 0, row: 0 };
  (c.hk = c.hk || []).push(h);
  markSeen('hk_' + id);   // the codex
  tally(how === 'call' ? 'hack:call:' + id : 'hack:met:' + id);
  if (how === 'call' && st.lv) { st.lv.calls = (st.lv.calls || 0) + 1; if (st.lv.calls === 2) tally('doubleCall'); }   // CONFERENCE CALL (engine/feats.js)
  if (how === 'call') questCalled(id);   // POPS: the first call puts him on your crew (engine/quests.js)
  hkCard(h);
  petHacker(h);   // your pet notices (engine/pet.js)
  if (st.lv) hkLayerStart(st.lv);   // into the layer that's up
  // counters that work the moment they arrive
  if (id === 'nana' && hkUp('ggez')) hkOut(hkUp('ggez'), 'LANGUAGE. *logs off*');
  if (id === 'ggez' && hkUp('nana')) hkOut(h, 'LANGUAGE. *logs off*');
  if (id === 'kludge' && canHeal() && !c.kludgeHealed) { c.kludgeHealed = true; heal(1); }
  if (d.side === 'bad') deckNullJack(h);   // NULL (a CREW JACK: engine/deck.js)
  return h;
}

// ---------------- The card ----------------
// When a hacker comes in: their logo in their colors, name, shtick and their line. The layer's clock holds while
// it's up; a tap (or a key) closes it.
function hkCard(h) {
  (st.hkCards = st.hkCards || []).push({ id: h.id, side: h.side });
  hkSay(h, hkLine(h, 'enter'));
}
function hkCardTick(now) {
  if (!st.hkCard && st.hkCards && st.hkCards.length && !st.wipe && !st.transitioning && !st.intro && !st.bossIntro && st.mode === 'play') {
    st.hkCard = Object.assign(st.hkCards.shift(), { t0: now });
    Sound.alarm && st.hkCard.side === 'bad' ? Sound.alarm() : Sound.shield();
    if (st.lv) { st.hkCard.hold = st.lv.holdUntil || 0; st.lv.holdUntil = Infinity; }
  }
}
function hkCardClose() {
  const c = st.hkCard;
  if (!c || performance.now() - c.t0 < 400) return;   // (G0D.exe waits this out before it closes its own card: engine/g0dexe.js g0dxPlan)
  st.hkCard = null;
  if (st.lv && st.lv.holdUntil === Infinity && !st.lv.frozen && !(st.corp && st.corp.frozen)) st.lv.holdUntil = c.hold && c.hold > performance.now() ? c.hold : 0;
  Sound.ui();
}
const hkCardTap = () => hkCardClose();
function hkCardKey(k) { if (k === 'enter' || k === ' ' || k === 'escape' || k === 'x') hkCardClose(); }
function buildHkCard(ctx, now) {
  const { put, bg, cells, addHit } = ctx, cd = st.hkCard, d = hkDef(cd.id), sty = hkStyle(cd.id);
  const W = 34, art = hackerArt(cd.id), lines = [
    ...art.map(l => ({ t: l, col: sty.fg, bgc: sty.bg, bold: true })),
    { t: '' },
    { t: `${hkName(cd.id)}  //  ${d.side === 'bad' ? 'RIVAL' : 'CREW'}`, col: C.bright, bold: true },
    ...wrapText(d.shtick, W - 4).map(l => ({ t: l, col: C.text })),
    { t: '' },
    ...wrapText(`"${hkLine({ id: cd.id }, 'enter')}"`, W - 4).map(l => ({ t: l, col: hkInk(cd.id), bold: true })),
    { t: '' },
    { t: '[ tap ]', col: C.mid, btn: true },
  ];
  const h = lines.length + 2, x0 = Math.max(0, Math.floor((L.wc - W) / 2)), y0 = Math.max(0, Math.floor((L.hc - h) / 2));
  clearRect(cells, x0, y0, W, h);
  popupBg(bg, 'hacker', x0, y0, W, h);   // (its look: POPUP_LOOK, engine/render.js)
  addHit(x0, y0, W, h, { kind: 'hkcard' });
  const fc = d.side === 'bad' ? C.danger : C.accent, head = d.side === 'bad' ? ' RIVAL INCOMING ' : ' CREW ON THE LINE ';
  put(x0, y0, ('+-' + head + '-'.repeat(W)).slice(0, W - 1) + '+', fc, 'hud', true);
  put(x0, y0 + h - 1, '+' + '-'.repeat(W - 2) + '+', fc, 'hud', true);
  for (let r = 1; r < h - 1; r++) { put(x0, y0 + r, '|', fc, 'hud'); put(x0 + W - 1, y0 + r, '|', fc, 'hud'); }
  // a glitchy logo (d0g): data/hackers.js tics, on the logo and his name line (the d -> b swap is in his name)
  const tc = d.tics ? FX.tics(lines.slice(0, art.length + 2).map(l => l.t.slice(0, W - 4)), FX.look('tics', d.tics), now) : null;
  lines.forEach((ln, r) => {
    const t = ln.t.slice(0, W - 4), x = x0 + Math.floor((W - t.length) / 2), y = y0 + 1 + r, tk = tc && r < tc.length ? tc[r] : null;
    if (ln.bgc) bg(x0 + 2 + (tk ? tk.tear : 0), y, W - 4, ln.bgc, 1);
    if (t) FX.putTics(put, x, y, t, tk, ln.col || C.text, 'hud', !!ln.bold);
  });
}

// ---------------- Talking ----------------
// A hacker's line in the terminal, in their colors, with their face bouncing by their cursor.
// The terminal (the user, 2026-10-29: hacker lines sat on top of the game's tips): a hacker's line goes away after a while
// and the game's line comes back (scene.js); chat (taunts, clues, emotes) skips its turn when the game just said something.
const HK_MSG = { chat: 3500, line: 6000, fresh: 3000 };
const HK_TAG_MAX = 20;   // a chat line this short can go in their cursor's tag
function hkSay(h, text, last = false, chat = false) {
  if (!text || (h.out && !last)) return;   // out is out: a late line (a timer, a hook) doesn't get through
  const now = performance.now();
  // (the user, 2026-10-31: the crew and rivals catch up to b0y) a short chat line goes in their cursor's tag, like b0y's
  // (Greg, 2026-11-06: always; it was half the time). Longer ones go to the terminal.
  if (chat && st.lv && text.length <= HK_TAG_MAX) { const s = hkS(st.lv, h); s.bubble = { text, until: now + HK_MSG.chat }; s.faceAt = now; return; }
  if (chat && !st.msgChat && st.msg && now - st.msgT < HK_MSG.fresh) return;
  const was = st.msgChat ? st.msgChat.was : { msg: st.msg, col: st.msgCol, ink: st.msgInk, lv: st.lv };
  const sty = hkStyle(h.id);
  const band = hkInk(h.id);
  setMsg(`> ${hkName(h.id).toLowerCase()}: ${text}`, band, band === sty.bg ? sty.fg : null);   // POPS: his black on his yellow, on any palette
  st.msgChat = { was, until: now + (chat ? HK_MSG.chat : HK_MSG.line) };
  if (st.lv) { const s = hkS(st.lv, h); s.faceAt = performance.now(); }
}
// Out: beaten (rivals) or out of bars (crew). Their face glitches away by their cursor.
function hkOut(h, text) {
  if (!h || h.out) return;
  h.out = true; h.hp = 0;
  hkSay(h, text || hkLine(h, 'out'), true);
  if (st.lv) { const s = hkS(st.lv, h); s.goneAt = performance.now(); }
  hkDieFx(h);   // their face pops up and goes to pieces (rivals blow up and fall, crew float up)
  if (h.side === 'bad' && h.took) {   // LEECH coughs up half
    const back = Math.floor(h.took / 2); st.run.credits += back;
    setMsg(`> ${hkName(h.id).toLowerCase()} dropped off. +${back}cr back.`, C.money);
  }
}
function hkHurt(h, n = 1) {
  if (!h || h.out || h.id === 'g0dexe') return;   // (G0D.exe plays as you: it has no bars to lose)
  h.hp = Math.max(0, h.hp - n);
  if (h.hp <= 0) hkOut(h);
}

// ---------------- Each layer ----------------
const hkS = (lv, h) => { lv.hks = lv.hks || {}; return lv.hks[h.id] = lv.hks[h.id] || { next: 0, aim: null, cur: null }; };
const hkCands = lv => lv.tiles.filter(t => t.state === 'closed' && !t.loaded && !t.skel);   // (not SKELETON KEY's door)
const hkIce = lv => hkCands(lv).filter(t => !isReal(t));
const hkCell = t => { const { tx, ty } = tileOrigin(t); return { x: tx + 3, y: ty + 2 }; };
function hkLayerStart(lv) {
  if (!lv || lv.n < 2) return;
  const now = performance.now(), tier = st.corp.tier || 1;
  for (const h of hkList()) {
    if (h.out) continue;
    const s = hkS(lv, h), ai = HK_AI[h.id];
    if (s.started) continue;
    s.started = true;
    s.next = now + 1800 + Math.random() * 1200 - Math.min(800, tier * 120);
    if (ai && ai.layer) ai.layer(lv, h, s, now);
  }
}
// Every frame in a layer (engine/run.js layerTick): each hacker's own rules, then their cursors drift.
function hkTick(lv, now) {
  g0dxEnsure(lv);   // G0D.exe switched on: it's in every corp (engine/g0dexe.js)
  if (!lv || lv.n < 2 || st.hkCard || !hkList().length) return;
  hkLayerStart(lv);
  for (const h of hkList()) {
    if (h.out) continue;
    const s = hkS(lv, h), ai = HK_AI[h.id];
    const held = h.side === 'bad' && (hkHeld(lv, h, s, now) || hkPossessed() === h);   // rival gear: asleep (H0NEY), chasing the BONE, or POSSESSed
    if (!held && ai && ai.tick && !st.busy && lv.readyAt != null && !(st.dying)) ai.tick(lv, h, s, h.side === 'bad' ? hkClock(s, now) : now);   // (LEASH: their clock runs at half speed)
    if (st.lv !== lv || st.busy && !s.aim) { /* a pick is resolving: cursors still move */ }
    // the cursor glides to its aim (or wanders near the middle)
    const to = s.aim && s.aim.t ? hkCell(s.aim.t) : s.home || (s.home = { x: L.gx + rand(2, Math.max(3, lv.cols * (TILE_W + GAP_X) - 2)), y: BOARD_Y + rand(1, Math.max(2, lv.rows * (TILE_H + GAP_Y) - 2)) });
    if (!s.cur) s.cur = { x: to.x, y: to.y - 2 };
    s.cur.x += (to.x - s.cur.x) * 0.12; s.cur.y += (to.y - s.cur.y) * 0.12;
    if (!s.aim && Math.random() < 0.01) s.home = null;
    if (hkDef(h.id).heads) hkHeads(s, now);
    if (hkDef(h.id).split && s.split) hkSplit(s);
    if (h.side === 'good' || HK_AI[h.id].emotes) { if (!s.emoteAt || now > s.emoteAt) { s.emoteAt = now + 5000 + Math.random() * 6000; if (Math.random() < 0.5) hkSay(h, hkLine(h, h.side === 'bad' ? 'taunt' : 'clue'), false, true); } }
    else if (!s.tauntAt || now > s.tauntAt) { s.tauntAt = now + 6000 + Math.random() * 6000; if (s.tauntAt && Math.random() < 0.4) hkSay(h, hkLine(h, 'taunt'), false, true); }
  }
  hkNotes(lv);
}
// d0g's three heads (data/hackers.js heads; the user, 2026-11-06): stacked as one while he thinks; as he's about to tap
// (lead ms before) the other two burst out to the sides, hover there (hover ms after), then drift back in. Only the
// middle one taps. spread: 0 (stacked) - 1 (apart), eased; out / back: how fast.
const HK_HEADS = { lead: 450, hover: 900, out: 0.35, back: 0.08, offs: [[-5, -1.5], [5, -1]] };
function hkHeads(s, now) {
  if (s.aim && s.aim.t && now > s.aim.at - HK_HEADS.lead && now < s.aim.at) s.headsTill = now + HK_HEADS.hover;
  const want = now < (s.headsTill || 0) ? 1 : 0;
  s.spread = (s.spread || 0) + (want - (s.spread || 0)) * (want ? HK_HEADS.out : HK_HEADS.back);
}
// b0y's other two cursors (split): each glides to its node, the way the main one does
function hkSplit(s) {
  s.sp = s.sp || [];
  s.split.slice(1).forEach((t, i) => {
    const to = hkCell(t), p = s.sp[i] || (s.sp[i] = { x: s.cur.x, y: s.cur.y });
    p.x += (to.x - p.x) * 0.12; p.y += (to.y - p.y) * 0.12; p.t = t;
  });
  s.sp.length = Math.max(0, s.split.length - 1);
}
// The notes row: each hacker's name and bars (rivals: vs NAME ###; crew: +NAME ###)
function hkNotes(lv) {
  lv.notes = (lv.notes || []).filter(n => !n.hk);
  for (const h of hkList()) lv.notes.push({ hk: true, text: h.id === 'g0dexe' ? g0dxNote() : h.out ? `${hkName(h.id).slice(0, 8).toLowerCase()} x_x` : h.side === 'bad' && hkPossessed() === h ? `you>${hkName(h.id).slice(0, 8)} ${hkBars(h)}` : h.side === 'bad' && hkAsleep() ? `${hkName(h.id).slice(0, 8).toLowerCase()} zzz` : `${h.side === 'bad' ? 'vs ' : '+'}${hkName(h.id).slice(0, 8)} ${hkBars(h)}`, tag: 'hk_' + h.id });
}
// A rival taps a node: ICE locks for you (and maybe costs it a bar); the real node: it takes the layer's pay.
function hkTap(lv, h, t, iceCost = 1) {
  if (!t || t.state !== 'closed') return;
  if (isReal(t)) { if (hkMuzzled()) { if (Math.random() < 0.6) hkSay(h, 'mmph. MMPH.'); Sound.deny(); return; } return hkSteal(lv, h, t); }   // MUZZLE: they bounce off it
  lockTile(t, C.danger, 'rival');
  if (iceCost) hkHurt(h, iceCost);
  if (!h.out && Math.random() < 0.3) hkSay(h, hkLine(h, 'taunt'), false, true);
}
function hkSteal(lv, h, t, burned = false) {
  const c = st.corp; if (c && c.counts && c.idx === c.counts.length - 1) h.stoleLast = true;   // (the corp's last node: they escaped, no win: DOG DAYS)
  h.stole++; lv.payCut = 1; lv.scanned = true; st.busy = true;
  Sound.trap(); flash(C.danger, 0.15, 0.3);
  setMsg(burned ? '> the fire got the real node. no pay.' : `> ${hkName(h.id).toLowerCase()} got it first. no pay.`, C.danger);
  (async () => { await wait(500); if (st.lv === lv) await onSafe(t); })();
}
// Aim, then tap a beat later (the cursor shows where): s.aim = { t, at, fn }
function hkAim(s, t, ms, fn, now) { s.aim = { t, at: now + ms, fn }; }
function hkFire(lv, h, s, now) {
  if (!s.aim) return false;
  if (now < s.aim.at) return true;
  const a = s.aim; s.aim = null;
  if (a.t.state === 'closed') a.fn(a.t);
  return true;
}

// ---------------- Rival gear (data/mods.js: LEASH, BONE, MUZZLE, H0NEY) ----------------
// (w00f plays as d0g does: HK_AI.w00f, set after HK_AI below)
// On any rival. LEASH: the rest of the corp at half speed (their own clock: hkClock). MUZZLE / H0NEY: this layer and
// the next (st.corp.muzzleTo / honeyTo: the last layer index it covers). BONE: lv.bone, an ICE node they all circle for
// 8s; then it's chewed up (locked) for you.
const hkRivals = () => hkList().filter(h => h.side === 'bad' && !h.out);
const hkAsleep = () => !!(st.corp && st.corp.honeyTo != null && st.corp.idx <= st.corp.honeyTo);
const hkMuzzled = () => !!(st.corp && st.corp.muzzleTo != null && st.corp.idx <= st.corp.muzzleTo);
function hkClock(s, now) {
  if (s.vt == null || !(st.corp && st.corp.leash)) { s.vt = now; s.vlast = now; return now; }
  s.vt += (now - s.vlast) * 0.5; s.vlast = now;
  return s.vt;
}
function hkHeld(lv, h, s, now) {
  if (hkAsleep()) { s.aim = null; return true; }
  const b = lv.bone;
  if (!b) return false;
  if (now < b.until && b.t.state === 'closed') { s.aim = { t: b.t, at: Infinity, fn: () => {} }; return true; }
  lv.bone = null; s.aim = null;
  if (b.t.state === 'closed' && !isReal(b.t)) { lockTile(b.t, C.mid, 'bone'); Sound.crunch ? Sound.crunch() : Sound.tick(); setMsg('> they chewed the bone up. that ICE is done.', C.accent); }
  return false;
}
function hkLeash() { st.corp.leash = true; Sound.thunk(); setMsg('> leash on. the rivals move at half speed this corp.', C.accent); }
function hkMuzzle() { st.corp.muzzleTo = st.corp.idx + 1; Sound.thunk(); setMsg("> muzzled. they can't take the real node: this layer and the next.", C.accent); }
function hkHoney() { st.corp.honeyTo = st.corp.idx + 1; Sound.shield(); for (const h of hkRivals()) hkSay(h, 'zzz...', false, true); setMsg('> h0ney. the rivals doze off: this layer and the next.', C.money); }
function hkBone(lv) {
  const t = pickR(hkIce(lv), Math.random);
  if (!t) return;
  lv.bone = { t, until: performance.now() + 8000 };
  t.hkCover = { text: 'o=o', until: lv.bone.until, col: C.bright };
  Sound.whiff(); setMsg('> bone thrown. the rivals go after it.', C.accent);
}

// ---------------- How each one plays ----------------
const HK_AI = {
  // ---- rivals
  iceman: {   // re-freezes ICE (locked or ruled out), faster with every ICE you hit
    tick(lv, h, s, now) {
      if (now < s.next) return;
      s.next = now + Math.max(1500, 4000 - 400 * (h.fed || 0));
      const t = pickR(lv.tiles.filter(o => !isReal(o) && ((o.state === 'locked' && o.lockedBy !== 'hit') || (o.state === 'closed' && o.ruledOut))), Math.random);
      if (!t) return;
      s.aim = { t, at: now + 400, fn: () => {} };
      setTimeout(() => { if (st.lv !== lv || h.out) return; t.state = 'closed'; t.ruledOut = false; t.refrozen = true; delete t.lockedBy; s.aim = null; Sound.tick(); hkSay(h, 'refrozen.'); }, 400);
    },
    clear(lv, h, perfect) { if (perfect) hkHurt(h); },
    ice(h, t) { h.fed = (h.fed || 0) + 1; if (t.refrozen && hkUp('brick')) hkHurt(h); },   // BRICK hits back
  },
  ggez: {   // only emotes: they stick on nodes and cover them
    tick(lv, h, s, now) {
      if (now < s.next) return;
      s.next = now + 1000 + Math.random() * 1000;
      const t = pickR(hkCands(lv), Math.random);
      if (!t) return;
      t.hkCover = { text: pickR(['xD', 'GG', 'EZ', ':P', 'L', '??', 'lol', 'rekt'], Math.random), until: now + 3000, col: hkStyle(h.id).fg };
      s.aim = { t, at: now + 300, fn: () => {} }; setTimeout(() => { s.aim = null; }, 300);
    },
    clear(lv, h, perfect) { h.row = perfect ? h.row + 1 : 0; if (h.row >= 2) hkOut(h, 'ur hacking. reported. *rage quits*'); },
  },
  turbo: {   // taps in reading order, fast, never reads the tell
    tick(lv, h, s, now) {
      if (hkFire(lv, h, s, now) || now < s.next) return;
      s.next = now + 600;
      const t = hkCands(lv)[0];
      if (t) hkAim(s, t, 250, x => hkTap(lv, h, x, hkUp('baud') ? 2 : 1), now);   // BAUD races him
    },
  },
  doppel: {   // copies your taps, flipped left to right, a beat late
    tick(lv, h, s, now) {
      if (!s.mirror || now < s.mirror.at) return;
      const m = s.mirror; s.mirror = null;
      const t = lv.tiles.find(o => o.col === m.col && o.row === m.row);
      if (t && t.state === 'closed') { s.aim = { t, at: now, fn: () => {} }; hkTap(lv, h, t); setTimeout(() => { s.aim = null; }, 200); }
    },
    you(lv, h, s, t) {
      if (hkUp('hype')) return;   // it copies HYPE instead
      const col = lv.cols - 1 - t.col;
      if (col !== t.col) { s.mirror = { col, row: t.row, at: performance.now() + 900 }; s.aim = { t: lv.tiles.find(o => o.col === col && o.row === t.row), at: Infinity, fn: () => {} }; }
    },
  },
  sysop: {   // ACCESS DENIED on a node for 3s
    tick(lv, h, s, now) {
      if (now < s.next || hkUp('dialup')) return;   // DIALUP: old friends
      s.next = now + 4000;
      const t = pickR(hkCands(lv), Math.random);
      if (!t) return;
      t.denied = now + 3000;
      s.aim = { t, at: Infinity, fn: () => {} }; setTimeout(() => { if (s.aim && s.aim.t === t) s.aim = null; }, 3000);
    },
    clear(lv, h) { hkHurt(h); },
  },
  vulture: {   // waits until 3 nodes are left, then dives
    tick(lv, h, s, now) {
      if (hkFire(lv, h, s, now)) return;
      const c = hkCands(lv);
      if (c.length > 3 || hkUp('pops') || now < s.next) return;   // POPS guards the last three
      s.next = now + 1500;
      const real = c.find(isReal), t = real && Math.random() < 2 / 3 ? real : pickR(c.filter(o => !isReal(o)), Math.random) || real;
      if (t) { hkSay(h, 'mine.'); hkAim(s, t, 700, x => hkTap(lv, h, x), now); }
    },
  },
  phish: {   // fake tells and lies
    layer(lv, h, s) {
      if (hkUp('root')) return;   // ROOT: the fakes don't show
      const t = pickR(hkIce(lv), Math.random);
      if (t) { t.say = ['PICK', 'ME', ':)']; t.phished = true; }
    },
    tick(lv, h, s, now) {
      if (now < s.next) return;
      s.next = now + 5000 + Math.random() * 3000;
      const real = lv.tiles[lv.safe], lie = Math.random() < 0.75;
      const pool = hkCands(lv).filter(o => lie ? !isReal(o) : isReal(o));
      const t = pickR(pool, Math.random);
      if (!t) return;
      const where = `${t.row < lv.rows / 2 ? 'top' : 'bottom'} ${t.col < lv.cols / 2 ? 'left' : 'right'}`;
      hkSay(h, `psst: it's the ${where} one :)${hkUp('root') ? (lie ? '  [ROOT: FALSE]' : '  [ROOT: TRUE]') : ''}`);
      s.aim = { t, at: Infinity, fn: () => {} }; setTimeout(() => { s.aim = null; }, 1500);
      void real;
    },
    clear(lv, h, perfect) { if (perfect) hkHurt(h); },
  },
  d0g: {   // reads the tell: picks only nodes that could be it, often right
    tick(lv, h, s, now) {
      if (hkFire(lv, h, s, now) || now < s.next) return;
      s.next = now + 2200 - Math.min(600, (st.corp.tier || 1) * 80);
      const c = hkCands(lv).filter(o => !o.ruledOut), real = c.find(isReal);
      const read = !hkUp('null') && !hkMuzzled();   // NULL: he can't read it (nor muzzled)
      const t = real && read && Math.random() < 0.3 + 0.5 / Math.max(1, c.length) ? real : pickR(c, Math.random);
      if (t) hkAim(s, t, 600, x => hkTap(lv, h, x, 0), now);   // ICE doesn't cost him
    },
    clear(lv, h) { hkHurt(h); },
  },
  hcf: {   // random taps; ICE it hits catches fire, and fire spreads
    tick(lv, h, s, now) {
      // the fire: each second it spreads to a closed neighbor of a burning node
      if (!s.fireAt || now > s.fireAt) {
        s.fireAt = now + 1000;
        const burning = lv.tiles.filter(o => o.fire && now - o.fire < 3500);
        for (const b of burning) {
          const n = pickR(lv.tiles.filter(o => o.state === 'closed' && Math.abs(o.col - b.col) + Math.abs(o.row - b.row) === 1), Math.random);
          if (!n || Math.random() < 0.4) continue;
          if (isReal(n)) { if (hkUp('kludge')) continue; n.fire = now; hkSteal(lv, h, n, true); return; }   // KLUDGE puts it out
          n.fire = now; lockTile(n, C.danger, 'fire');
        }
      }
      if (hkFire(lv, h, s, now) || now < s.next) return;
      s.next = now + 800;
      const t = pickR(hkCands(lv), Math.random);
      if (t) hkAim(s, t, 300, x => { if (!isReal(x)) x.fire = performance.now(); hkTap(lv, h, x); }, now);
    },
  },
  leech: {   // takes a quarter of your pay; perfects knock it off, ICE feeds it
    clear(lv, h, perfect) { if (perfect) hkHurt(h); },
    ice(h) { if (h.hp < h.max) h.hp++; },
  },
  // ---- crew
  pops: {   // burns an ICE he can read, every 3s (LVL 2: 2s)
    tick(lv, h, s, now) {
      if (hkFire(lv, h, s, now) || now < s.next) return;
      s.next = now + (h.lv2 ? 2000 : 3000);
      const t = pickR(hkIce(lv).filter(o => !o.ruledOut), Math.random);
      if (t && hkCands(lv).length > 2) hkAim(s, t, 500, x => { lockTile(x, C.accent, 'crew'); hkHurt(h); }, now);   // (a bar a burn, like BAUD: the user, 2026-10-31)
    },
  },
  brick: {},   // takes your ICE hits (hkTakeHit)
  null: {   // hunts the rivals: a bar off one every 4s (LVL 2: 2s)
    tick(lv, h, s, now) {
      if (now < s.next) return;
      s.next = now + (h.lv2 ? 2000 : 4000);
      const r = pickR(hkRivalsUp(), Math.random);
      if (!r) { if (!s.idle) { s.idle = true; hkSay(h, 'nothing to do.'); } return; }
      hkHurt(r); Sound.tick(); hkSay(h, `${hkName(r.id).toLowerCase()}: -1.`);
    },
  },
  nana: {   // heals after each layer you clear; when you hit ICE, she locks 2 out of spite
    clear(lv, h) { if (canHeal()) heal(h.lv2 ? 2 : 1); },
    youIce(h, lv) { for (const t of shuffle(hkIce(lv), Math.random).slice(0, 2)) lockTile(t, C.accent, 'crew'); hkSay(h, 'nobody does that to my grandkid.'); },
  },
  dialup: {   // connects (8s, LVL 2: 4s), then rules out half the ICE, once a layer
    layer(lv, h, s, now) { s.conn = now + (h.lv2 ? 4000 : 8000); },
    tick(lv, h, s, now) {
      if (s.done || now < s.conn) return;
      s.done = true;
      const ice = hkIce(lv).filter(o => !o.ruledOut);
      for (const t of shuffle(ice, Math.random).slice(0, Math.floor(ice.length / 2))) t.ruledOut = true;
      Sound.shield(); hkSay(h, 'connected. half of these are junk.');
    },
  },
  baud: {   // burns an ICE every 0.8s, a bar each; stops at 2 nodes left
    tick(lv, h, s, now) {
      if (hkFire(lv, h, s, now) || now < s.next) return;
      s.next = now + 800;
      if (hkCands(lv).length <= 2) return;
      const t = pickR(hkIce(lv), Math.random);
      if (t) hkAim(s, t, 300, x => { lockTile(x, C.accent, 'crew'); hkHurt(h); }, now);
    },
  },
  mother: {},   // stops a tap on ICE at your last integrity (hkStopTap)
  b0y: {   // a guide (docs/QUESTS.md): hovers over 3 maybes, then 2, then the real node lights up; he never taps it
    tick(lv, h, s, now) {
      const c = hkCands(lv), real = c.find(isReal);
      if (!real) return;
      if (!s.maybe || s.maybeLv !== lv) { s.maybeLv = lv; s.maybe = shuffle([real, ...shuffle(c.filter(o => o !== real), Math.random).slice(0, 2)], Math.random); s.m0 = now; s.mAt = 0; s.mi = 0; s.said = false; }
      s.maybe = s.maybe.filter(t => t.state === 'closed');
      const left = Math.max(1, 3 - Math.floor((now - s.m0) / (h.lv2 ? 2000 : 3200)));
      while (s.maybe.length > left) { const i = s.maybe.findIndex(t => t !== real); if (i < 0) break; s.maybe.splice(i, 1); }
      if (!s.maybe.length) return;
      // his three cursors (split; Greg, 2026-11-06, like his in H3AV3N): one on each maybe; as a maybe drops, its cursor
      // goes over to the real node, till they're all on it
      if (!s.split || s.splitLv !== lv) { s.splitLv = lv; s.split = s.maybe.slice(); }
      s.split = s.split.map(t => s.maybe.includes(t) ? t : real);
      s.aim = { t: s.split[0], at: Infinity, fn: () => {} };
      if (s.maybe.length === 1 && !s.said) { s.said = true; real.zd = true; Sound.ping(1568); hkSay(h, hkLine(h, 'clue')); }   // (lit up gold, like 0DAY)
    },
  },
  root: {   // marks ICE (LVL 2: 2) each layer
    layer(lv, h) { for (const t of shuffle(hkIce(lv).filter(o => !o.ruledOut), Math.random).slice(0, h.lv2 ? 2 : 1)) t.ruledOut = true; },
  },
  kludge: {   // tapes 2 nodes (LVL 2: 3) each layer: ICE locks; the tape won't stick to the real node
    layer(lv, h) {
      for (const t of shuffle(hkCands(lv), Math.random).slice(0, h.lv2 ? 3 : 2)) {
        if (isReal(t)) { t.tapeFell = performance.now(); setTimeout(() => hkSay(h, "huh. tape won't stick to that one."), 900); }
        else { t.taped = true; lockTile(t, C.accent, 'crew'); }
      }
    },
  },
  hype: {},   // cheers: a perfect streak pays more (hkPayMult)
};
HK_AI.w00f = HK_AI.d0g;   // w00f: d0g's game, nobody inside
for (const k of ['ggez', 'hype']) HK_AI[k].emotes = true;

// ---------------- Hooks (engine/run.js, engine/active.js) ----------------
// You tapped a node (D0PPEL copies it).
function hkYouTap(t) { const lv = st.lv; for (const h of hkList()) if (!h.out && HK_AI[h.id] && HK_AI[h.id].you) HK_AI[h.id].you(lv, h, hkS(lv, h), t); }
// SYSOP: a denied node can't be tapped.
function hkDenied(t) { if (t.denied && t.denied > performance.now()) { Sound.deny(); setMsg('> ACCESS DENIED.', hkStyle('sysop').fg); return true; } return false; }
// MOTHER: at your last integrity, a tap on ICE is stopped (it costs her a bar).
function hkStopTap(t) {
  const m = hkUp('mother');
  if (!m || isReal(t) || godOn() || zombie() || st.run.integrity > 1) return false;
  hkSay(m, 'no, dear.'); hkHurt(m); Sound.shield();
  return true;
}
// ---------------- TAUNT, POSSESS, MEAT SHIELD (Greg, meat notes 2026-11-22; built 2026-11-23) ----------------
// TAUNT (gear): a rival comes in, picked the way the RIVAL anomaly picks (a quest seed's own: HAD3S, the dog), but on
// your use: a seeded roll per corp and use, from the cast you haven't thrown out.
function hkTauntPick() {
  const c = st.corp; if (!c || !st.run) return null;
  if (seedDef() && seedDef().rival) return hkRivalFor(c.node);
  const dog = hkCrewOn('b0y') ? 'w00f' : 'd0g', sector = (c.node && c.node.sector) || 0;
  const pool = HK_RIVALS.filter(k => (k !== 'd0g' && k !== 'w00f' || (k === dog && sector >= 1)) && !(st.run.banned || []).includes(k) && !hkUp(k));
  return pool.length ? pickR(pool, rngFor(st.run.seed, 'taunt', c.node ? c.node.id : '', c.idx, c.taunts || 0)) : null;
}
function hkTaunt() {
  const c = st.corp, id = hkTauntPick(); if (!id) return;
  c.taunts = (c.taunts || 0) + 1;
  const h = hkSpawn(id, 'rival');
  if (h) setMsg(`> you called ${hkName(id).toLowerCase()} out. here they come.`, C.danger);
}
// POSSESS (gear): you ride a rival (the one with the most bars): it stops playing (hkTick), and your ICE hits cost its
// bars, not your INT (hits.js blockHit: hkPossessHit). Out of bars, it drops, and the hits are yours again.
const hkPossessed = () => (st.corp && st.corp.possess && hkUp(st.corp.possess)) || null;
function hkPossess() {
  const h = hkRivals().slice().sort((a, b) => b.hp - a.hp)[0]; if (!h) return;
  st.corp.possess = h.id;
  hkSay(h, '...what? get OUT of my head!', false, true); Sound.shield(); flash(C.rep, 0.15, 0.35);
  setMsg(`> possessed: ${hkName(h.id).toLowerCase()}. your ICE hits are theirs now.`, C.rep);
}
function hkPossessHit() {
  const h = hkPossessed(); if (!h) return null;
  hkHurt(h); Sound.shield(); shake(4);
  return h.out ? `> ICE. ${hkName(h.id).toLowerCase()} took it, and dropped. it's on you again.` : `> ICE. ${hkName(h.id).toLowerCase()} took it. ${hkBars(h)}`;
}
// MEAT SHIELD (a chip, BIOS: data/chips.js MS7): the crew you've called into this corp take your ICE hits, the one with
// the most bars first. Never b0y (the OMNI RAID needs him there) or G0D.exe (no bars), and off in H3AV3N (b0y's run).
function hkMeatHit() {
  if (!chipOn('MS7') || (st.run && st.run.heaven)) return null;
  const h = hkList().filter(x => x.side === 'good' && !x.out && x.hp > 0 && x.id !== 'b0y' && x.id !== 'g0dexe').sort((a, b) => b.hp - a.hp)[0];
  if (!h) return null;
  hkHurt(h); Sound.shield(); shake(4);
  return h.out ? `> ICE. ${hkName(h.id).toLowerCase()} took it for you, and dropped.` : `> ICE. ${hkName(h.id).toLowerCase()} took it for you. ${hkBars(h)}`;
}
// BRICK: an ICE hit costs him a bar instead (returns the terminal line, or null).
function hkTakeHit() {
  const b = hkUp('brick');
  if (!b) return null;
  hkHurt(b); Sound.shield(); shake(4);
  return b.out ? '> ICE. brick took it. brick is down.' : `> ICE. brick took it. ${hkBars(b)}`;
}
// Your ICE hit: rivals feed on it (LEECH, ICE MAN), NANA locks 2 out of spite.
function hkOnIce(t) {
  const lv = st.lv;
  for (const h of hkList()) {
    if (h.out) continue;
    const ai = HK_AI[h.id];
    if (ai && ai.ice) ai.ice(h, t);
    if (ai && ai.youIce && lv) ai.youIce(h, lv);
  }
}
// A layer you cleared: rivals lose bars by their rules, NANA heals, HYPE counts the streak.
function hkOnClear(lv, perfect) {
  const c = st.corp;
  if (!c || !hkList().length || lv.n < 2) return;
  c.hypeRow = perfect ? (c.hypeRow || 0) + 1 : 0;
  for (const h of hkList()) { if (h.out) continue; const ai = HK_AI[h.id]; if (ai && ai.clear) ai.clear(lv, h, perfect); }
  const n = hkUp('null'); if (n && !hkRivalsUp().length && hkS(lv, n).idle) hkOut(n, 'nothing here. logging off.');
}
// Pay: LEECH takes a quarter (not with MOTHER up); HYPE adds 10% (LVL 2: 15%) per perfect in the streak (up to 5).
function hkPayMult(lv) {
  let m = 1;
  if (hkUp('leech') && !hkUp('mother')) m *= 0.75;
  const hy = hkUp('hype');
  if (hy && st.corp.hypeRow) m *= 1 + (hy.lv2 ? 0.15 : 0.1) * Math.min(5, st.corp.hypeRow);
  return m;
}
function hkAfterPay(pay) { const l = hkUp('leech'); if (l && pay && !hkUp('mother')) l.took += Math.round(pay / 3); }
// The corp is done: rivals there are beaten (the record), the old RIVAL bonus, then everyone leaves.
function hkCorpEnd(c) {
  const run = st.run;
  for (const h of c.hk || []) {
    if (h.side !== 'bad') continue;
    tally('hack:beat:' + h.id);
    if (h.id === 'd0g') questD0g(h);   // DOG DAYS (engine/quests.js): a win for POPS, or he escaped
    const bonus = (h.exorcised ? 0 : h.out ? earnInt(ECON.rival.flatlined) : h.stole === 0 ? earnInt(ECON.rival.beat) : 0) * deckRivalPay();   // (EXORCIST: thrown out, not beaten: no bonus) (LOUD, a chip: double)
    if (bonus) { earn(bonus, run); setMsg(h.out ? `> ${hkName(h.id).toLowerCase()} flatlined. +${bonus}cr` : `> you beat ${hkName(h.id).toLowerCase()}. +${bonus}cr`, C.money); }
    if (!h.exorcised && (h.out || h.stole === 0)) { const cm = deckRivalChip(h); if (cm) setTimeout(() => setMsg(cm, C.rep), 1400); }   // a chip, now and then: RIPPED (engine/deck.js)
    else if (!h.exorcised && h.stoleLast) { const tm = deckRivalTakes(h); if (tm) setTimeout(() => setMsg(tm, C.danger), 1400); }   // it took the boss layer: it takes a RIPPED chip back (Greg, 2026-11-21: beat the boss and you keep them)
  }
}
// You died with hackers there: a rival's logo and taunt, or a crew member calling your name, as the screen falls apart.
function hkDeathFor() {
  const all = hkList(), r = all.find(h => h.side === 'bad' && !h.out), crew = all.find(h => h.side === 'good' && !h.out);
  if (r) return { id: r.id, side: 'bad', text: hkLine(r, 'kill') };
  if (crew) return { id: crew.id, side: 'good', text: hkLine(crew, 'snake').replace(/\{name\}/g, profile().name) };
  return null;
}
function buildHkDeath(ctx, now) {
  const { put, bg } = ctx, dd = st.hkDeath, sty = hkStyle(dd.id), age = now - dd.t0;
  if (age < 250) return;
  const rows = dd.side === 'bad' ? hackerArt(dd.id) : (ART_FACES[dd.id] || { art: [] }).art;
  const y0 = Math.floor(L.hc / 2) - rows.length - 1, w = dd.side === 'bad' ? LOGO_W + 4 : 9, x0 = Math.floor((L.wc - w) / 2);
  const shakeX = dd.side === 'good' ? Math.round(Math.sin(age / 50) * (age < 1500 ? 1 : 0)) : 0;
  const d = hkDef(dd.id), tc = dd.side === 'bad' && d && d.tics ? FX.tics(rows, FX.look('tics', d.tics), now) : null;   // a glitchy logo (d0g)
  rows.forEach((l, k) => {
    const tk = tc ? tc[k] : null;
    bg(x0 + shakeX + (tk ? tk.tear : 0), y0 + k, w, sty.bg, 1);
    FX.putTics(put, x0 + shakeX + Math.floor((w - l.length) / 2), y0 + k, l, tk, sty.fg, 'hud', true);
  });
  const text = dd.text.slice(0, Math.floor((age - 250) / 40));
  put(Math.floor((L.wc - dd.text.length) / 2), y0 + rows.length + 1, text, hkInk(dd.id), 'hud', true);
}

// ---------------- Going down (the user, 2026-10-28) ----------------
// A rival out: their face pops up mid-board and blows up in 3 bursts over ~1.2s (a boom each, a little shake); what's
// left of the face and their cursor falls down like your own death. Crew out: no bursts; it all floats up instead.
// The music is left alone. st.hkFx: the ones going (engine/board.js draws them over the board).
function hkDieFx(h) {
  const s = st.lv && st.lv.hks && st.lv.hks[h.id], bad = h.side === 'bad';
  if (reduced() || !st.lv) { if (bad) Sound.hkBoom(); else Sound.hkRise(); return; }
  const face = (ART_FACES[h.id] || { art: [] }).art, fx = Math.floor((L.wc - 5) / 2), fy = BOARD_Y + Math.floor(L.gh / 2) - 2;
  const cells = [];
  face.forEach((l, k) => [...l].forEach((ch, i) => { if (ch !== ' ') cells.push({ ch, cx: fx + i, cy: fy + k, face: true }); }));
  if (s && s.cur) {   // the cursor and its name tag go too
    const x = Math.round(s.cur.x - 1), y = Math.round(s.cur.y);
    [...logoMark(h.id)].forEach((ch, i) => cells.push({ ch, cx: x + i, cy: y }));
    [...hkName(h.id).toLowerCase().slice(0, 8)].forEach((ch, i) => cells.push({ ch, cx: x + i, cy: y + 1 }));
  }
  (st.hkFx = st.hkFx || []).push({ id: h.id, bad, t0: performance.now(), cells, booms: bad ? [180, 600, 1050] : [], endAt: bad ? 1300 : 650, fx, fy });
  if (!bad) Sound.hkRise();
}
function buildHkFx(ctx, now) {
  const { put, bg } = ctx;
  st.hkFx = (st.hkFx || []).filter(f => {
    const sty = hkStyle(f.id), age = now - f.t0;
    if (age > f.endAt + 3000) return false;   // (not drawn for a while: let it go)
    const px = c => ({ ch: c.ch, x: pxX(c.cx), y: pxY(c.cy), col: sty.fg });
    while (f.booms.length && age >= f.booms[0]) {   // a burst: a third of what's left blows apart
      f.booms.shift();
      const alive = f.cells.filter(c => !c.gone), n = f.booms.length ? Math.ceil(alive.length / 3) : Math.ceil(alive.length / 2);
      const pick = shuffle(alive.slice(), Math.random).slice(0, n);
      pick.forEach(c => { c.gone = true; });
      const ox = pxX(f.fx + rand(0, 4)), oy = pxY(f.fy + rand(0, 2));
      const junk = Array.from({ length: 8 }, () => ({ ch: noiseCh(), x: ox, y: oy, col: Math.random() < 0.5 ? sty.fg : C.danger }));
      explode(pick.map(px).concat(junk), ox, oy, { power: 0.55, grav: 0.8, life: [0.4, 0.9] });
      Sound.hkBoom(); shake(3, 0.2); flash(sty.fg, 0.07, 0.2);
    }
    if (age >= f.endAt) {   // the rest: falls (a rival) or floats up (crew)
      const left = f.cells.filter(c => !c.gone).map(px), top = L.oy, h = L.hc * L.chh;
      if (f.bad) {
        for (const c of left) parts.push({ mode: 'fall', ch: c.ch, x: c.x, y: c.y, x0: c.x, y0: c.y, col: c.col, base: c.col, drop: Math.random() * 0.3, vy: 0, t: 0, life: 0, rot: 0, alpha: 1, scr: 0 });
        Sound.hkFall();
      } else for (const c of left) parts.push({ mode: 'rise', ch: c.ch, x: c.x, y: c.y, x0: c.x, y0: c.y, col: c.col, base: c.col, drop: Math.random() * 0.25, riseT: 0.8, vy: 0, t: 0, life: 0, rot: 0, alpha: 1, scr: 0 });
      return false;
    }
    for (const c of f.cells) if (!c.gone) { bg(c.cx, c.cy, 1, sty.bg, 1); put(c.cx, c.cy, c.ch, sty.fg, 'fx', true); }
    return true;
  });
  if (!st.hkFx.length) st.hkFx = null;
}

// ---------------- The rival defeated (the user, 2026-10-28) ----------------
// CORP BREACHED's reveal (engine/screens.js buildReveal) brings the rival's logo in under the title, then this stamp
// lands across it in your colors and your logo replaces theirs row by row. y: the stamp's top row (it's 3 tall).
function hkStamp(ctx, y, id, w, age, every = 70, covered = () => false, word = 'DEFEATED') {   // covered(r): your logo's row is over stamp row r; word: ESCAPED when they took the last node
  // the rival's colors inverted (their text color is the band), DEFEATED spread across the logo's width, a letter at a time
  const { put, bg, cells } = ctx, sty = hkStyle(id);
  const gap = Math.max(1, Math.min(3, Math.floor((w - 2) / word.length) - 1));   // spaces between letters: as wide as fits
  const text = [...word].join(' '.repeat(gap)), sx = Math.floor((L.wc - w) / 2), tx = sx + Math.floor((w - text.length) / 2);
  for (let r = 0; r < 3; r++) if (!covered(r)) { clearRect(cells, sx, Math.round(y) + r, w, 1); bg(sx, y + r, w, sty.fg, 1); }   // (it covers the rival's logo; your rows cover it)
  const n = clamp(Math.floor(age / every) + 1, 0, word.length);   // the letters land one at a time
  if (!covered(1)) for (let i = 0; i < n; i++) put(tx + i * (gap + 1), y + 1, word[i], sty.bg, 'hud', true);
  return n;
}

// ---------------- A hacker's cursor ----------------
// One look for everyone: rivals, crew and b0y (Greg, 2026-11-06). Their mark on their colors (3 cells at x, y), and
// their tag under it: their name while they're quiet, or what they're saying, inverted (their colors swapped: b0y's
// blue with dark letters). The tag stays on the screen. Used by buildHackers, and by b0y in H3AV3N (the maze, the
// M0LD's hold: engine/heaven.js) and the G0D fight (engine/g0dfight.js): change the look here, for all of them.
// opts: say (their words, or null), tag: false (no tag: b0y's extra cursors).
const hkTagText = (id, say) => say ? ' ' + say + ' ' : hkName(id).toLowerCase().slice(0, 8);
function hkCursorCells(x, y, id, opts = {}) {
  const out = [[x, y], [x + 1, y], [x + 2, y]];
  if (opts.tag === false) return out;
  const tag = hkTagText(id, opts.say), tx = clamp(x, 0, Math.max(0, L.wc - tag.length));
  for (let k = 0; k < tag.length; k++) out.push([tx + k, y + 1]);
  return out;
}
function drawHkCursor(put, bg, x, y, id, opts = {}) {
  const sty = hkStyle(id);
  bg(x, y, 3, sty.bg, 1); put(x, y, logoMark(id), sty.fg, 'fx', true);
  if (opts.tag === false) return;
  const tag = hkTagText(id, opts.say), tx = clamp(x, 0, Math.max(0, L.wc - tag.length));
  if (opts.say) { bg(tx, y + 1, tag.length, sty.fg, 1); put(tx, y + 1, tag, sty.bg, 'fx', true); }
  else { bg(tx, y + 1, tag.length, sty.bg, 0.8); put(tx, y + 1, tag, sty.fg, 'fx'); }
}
// Pointing: their v over what they mean (a node's top), sliding half a cell down and back (i: out of step with the others).
const hkBob = (now, i = 0) => 0.25 * (1 - Math.cos((now + i * 170) / 520 * Math.PI * 2));   // 0 .. 0.5 of a cell
function drawHkPoint(put, bg, x, y, id, now, i = 0) {
  const sty = hkStyle(id), dy = hkBob(now, i);
  bg(x, y + dy, 1, sty.bg, 1); put(x, y + dy, 'v', sty.fg, 'fx', true);
}

// ---------------- On the board ----------------
// Cursors (the full mark on their colors, the name under it), faces when they talk, emote covers, denied nodes,
// fire, tape. (engine/board.js, after the board)
function buildHackers(ctx, lv, now) {
  const { put, bg } = ctx;
  for (const t of lv.tiles) {
    if (t.state !== 'closed' && !t.fire) continue;
    const { tx, ty } = tileOrigin(t);
    if (t.hkCover && t.hkCover.until > now && t.state === 'closed') { const s = t.hkCover.text; bg(tx + 1, ty + 2, 5, C.bg, 1); put(tx + 1 + Math.floor((5 - s.length) / 2), ty + 2, s, t.hkCover.col, 'fx', true); }
    if (t.denied && t.denied > now && t.state === 'closed') { bg(tx, ty + 2, TILE_W, hkStyle('sysop').bg, 1); put(tx, ty + 2, 'DENIED!', hkStyle('sysop').fg, 'fx', true); }
    if (t.fire && now - t.fire < 3500) put(tx + 1, ty, Math.floor(now / 150) % 2 ? '^v^v^' : 'v^v^v', C.danger, 'fx', true);
    if (t.taped && t.state !== 'closed') put(tx + 1, ty + 2, '#TAPE', C.mid, 'fx');
    if (t.tapeFell && now - t.tapeFell < 1200) put(tx + 1, ty + 4 + Math.floor((now - t.tapeFell) / 300), '#tape', C.dim, 'fx');
  }
  for (const h of hkList()) {
    const s = lv.hks && lv.hks[h.id];
    if (!s || !s.cur) continue;
    const sty = hkStyle(h.id), mark = logoMark(h.id), x = Math.round(s.cur.x - 1), y = Math.round(s.cur.y);
    if (h.out) {   // gone: the face glitches out
      if (reduced() && s.goneAt && now - s.goneAt < 900) { const f = (ART_FACES[h.id] || { art: [] }).art; f.forEach((l, k) => put(x - 1, y - 3 + k, [...l].map(ch => Math.random() < (now - s.goneAt) / 900 ? ' ' : ch).join(''), sty.fg, 'fx', true)); }
      continue;
    }
    if (hkDef(h.id).heads && s.spread > 0.03 && !reduced()) HK_HEADS.offs.forEach(([ox, oy], i) => {   // the other two heads
      const hx = Math.round(x + ox * s.spread), hy = Math.round((y + oy * s.spread + Math.sin(now / 240 + i * 2.1) * 0.4 * s.spread) * 2) / 2;
      bg(hx, hy, 3, sty.bg, 0.8); put(hx, hy, mark, mixHex(sty.fg, sty.bg, 0.3), 'fx', true);
    });
    // b0y split over the maybes: no cursors (they sat on the glyphs; Greg, 2026-11-12), just a v over each node with one
    // letter of his mark beside it (b / 0 / y). They glide like the cursors did; two on one node sit side by side.
    if (hkDef(h.id).split && s.sp && s.split && s.split.length > 1) {
      const pts = [s.cur, ...s.sp], took = new Map();
      pts.forEach((p, i) => {
        const px = Math.round(p.x), py = Math.round(p.y) - 3, key = px + ',' + py, k = took.get(key) || 0, dy = hkBob(now, i);
        took.set(key, k + 1);
        if (!k) { bg(px, py + dy, 1, sty.bg, 1); put(px, py + dy, 'v', sty.fg, 'fx', true); }
        bg(px + 1 + k, py + dy, 1, sty.bg, 1); put(px + 1 + k, py + dy, mark[i] || '', sty.fg, 'fx', true);
      });
      if (s.bubble && now < s.bubble.until) {   // what he's saying, under the main one's node
        const tag = hkTagText(h.id, s.bubble.text), tx = clamp(x, 0, Math.max(0, L.wc - tag.length));
        bg(tx, y + 3, tag.length, sty.fg, 1); put(tx, y + 3, tag, sty.bg, 'fx', true);
      }
      continue;
    }
    if (HK_AI[h.id] && HK_AI[h.id].draw) { HK_AI[h.id].draw({ put, bg }, lv, h, s, now); continue; }   // a cursor of its own (G0D.exe: engine/g0dexe.js)
    // their cursor, and their tag under it: their name, or what they're saying (a chat line in the cursor, like b0y's)
    drawHkCursor(put, bg, x, y, h.id, { say: s.bubble && now < s.bubble.until ? s.bubble.text : null });
    // pointing: while they aim at a node, a v of theirs bobs over it (where their tap is going)
    if (s.aim && s.aim.t && s.aim.t.state === 'closed' && now < s.aim.at) {
      const o = tileOrigin(s.aim.t);
      drawHkPoint(put, bg, o.tx + 3, o.ty - 1, h.id, now);
    }
    if (s.faceAt && now - s.faceAt < 1600) {   // talking: the face bounces up above the cursor
      const f = (ART_FACES[h.id] || { art: [] }).art, hop = Math.round(Math.abs(Math.sin((now - s.faceAt) / 120)) * 1);
      f.forEach((l, k) => { bg(x - 1, y - 4 + k - hop, 5, sty.bg, 1); put(x - 1, y - 4 + k - hop, l, sty.fg, 'fx', true); });
    }
  }
}

// ---------------- CALL gear ----------------
// In a corp's layer: CALL brings a random crew member who isn't here; a named one brings them.
// Who a plain CALL brings, by weight (the user, 2026-10-29): POPS is likelier until he's on your crew (the main quest
// needs him); crew you've called fewer than 5 times (not posted on THE BOARD yet) are likelier than ones you have.
// shop: how much likelier a plain CALL is in a market's gear than its rarity alone makes it.
// boss: the chance a corp boss's reward has an extra pick, a CALL stack; own: with crew, the chance it's one of your
// crew's own CALLs. plainN: how many plain CALLs; ownN: how many of a crew member's (fewest, most).
const CALL_ODDS = { pops: 6, fresh: 2, known: 1, shop: 3, boss: 0.5, own: 0.5, plainN: 3, ownN: [1, 2] };
const callWeight = id => id === 'pops' && !hkCrewOn('pops') ? CALL_ODDS.pops : id === 'b0y' && questOf('pops').step === 'raid' ? CALL_ODDS.pops : statOf('hack:call:' + id) < 5 ? CALL_ODDS.fresh : CALL_ODDS.known;   // (b0y: likelier while the OMNI RAID is on)
const hkCallableId = k => !HACKERS[k].quest || hkCrewOn(k);   // (quest crew, b0y: only once he's on your crew)
// A corp boss's extra pick, a CALL stack (the user, 2026-10-29: CALL gear was still rare), or null: plain CALL x3, or
// (with crew) one of your crew's own x1-2. Its own roll, so the rest of the reward stays the same.
function callReward(r) {
  if (r() >= CALL_ODDS.boss) return null;
  const crew = HK_CREW.filter(hkCrewOn);
  if (crew.length && r() < CALL_ODDS.own) {
    const key = 'call_' + pickR(crew, r), [lo, hi] = CALL_ODDS.ownN;
    if (ITEMS[key]) return { kind: 'gear', key, tier: 0, n: lo + Math.floor(r() * (hi - lo + 1)) };
  }
  return { kind: 'gear', key: 'call', tier: 0, n: CALL_ODDS.plainN };
}
const hkCallable = () => !!st.corp && st.corp.hasBoss && !!st.lv && st.lv.n > 1;
const CALL_GEAR = {
  call: {
    ok: () => hkCallable() && HK_CREW.some(k => !hkUp(k) && hkCallableId(k)),
    why: () => !hkCallable() ? 'only in a corp.' : 'nobody left to call.',
    use() {
      const free = HK_CREW.filter(k => !hkUp(k) && hkCallableId(k)), fresh = free.filter(k => !hkList().find(h => h.id === k));
      const c = st.corp, id = pickWeighted(fresh.length ? fresh : free, callWeight, rngFor(st.run.seed, 'call', c ? c.node.id : '', c ? c.idx : 0, (st.run.calls = (st.run.calls || 0) + 1)));   // (who answers: on the seed)
      Sound.ui(); hkSpawn(id, 'call');
    },
  },
};
for (const id of HK_CREW.filter(k => ITEMS['call_' + k])) CALL_GEAR['call_' + id] = {   // (crew with a CALL of their own: not G0D.exe)
  ok: () => hkCallable() && !hkUp(id),
  why: () => !hkCallable() ? 'only in a corp.' : `${HACKERS[id].name.toLowerCase()} is already here.`,
  use() { Sound.ui(); hkSpawn(id, 'call'); },
};
Object.assign(BOSS_GEAR, CALL_GEAR);   // engine/active.js runs them like the boss gear
// A crew member's own gear only turns up once they're in your crew (engine/panels.js shopGear, engine/run.js loot).
const gearAllowed = k => !ITEMS[k].quest && !ITEMS[k].only && snkShown(ITEMS[k]) && !(k === 'patch' && chipOn('NM0')) && (!ITEMS[k].hunt || !!(seedDef() && seedDef().gear === 'hunt')) && (!ITEMS[k].crew || hkCrewOn(ITEMS[k].crew));   // (quest gear drops by its quest's rules: engine/quests.js; hunt gear: HAD3S only; only: from its corp)
