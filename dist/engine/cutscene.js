// NeoN+1 engine/cutscene.js: the scene player (QUEST_SCENES in data/quests.js): full screen, a line at a time, typed
// in; a tap (or a key) finishes the line, then moves on. Strip scenes, upload frames, your lines and choices. Moved
// out of engine/quests.js (code review F1, 2026-12-11), which keeps the quests' steps and the CALL box.
'use strict';
NEON_FILES.push(['engine/cutscene.js', 'v17.00']);


// ---------------- The scene ----------------
// Full screen: one line at a time, typed in; a tap (or a key) finishes the line, then moves on. The last tap ends it.
function playScene(id, onEnd = null) {   // (onEnd: what comes after it: the H3AV3N ending)
  if (!QUEST_SCENES[id]) return;
  // An open CALL goes back to the front of the queue and comes up again after the scene, onClose and all (code review
  // I12: it was dropped). Its buttons and callClose clear st.callBox before they run (engine/quests.js), so one still
  // open here was cut off by something else (b0y's raid call vs the 'gate' scene).
  if (st.callBox) { const b = st.callBox; delete b.t0; CALL_QUEUE.unshift(b); }
  st.callBox = null;
  st.qScene = { id, i: 0, t0: performance.now(), onEnd, frames: QUEST_SCENES[id].map(sceneFrameIn), picks: {} };
  st.kbFocus = st.hoverBtn = null;
  Sound.whoosh && Sound.whoosh();
}
// ---- You, in a scene (Greg, 2026-12-01; docs/notes/2026-12-01-dialog-choices.md). Three more kinds of frame:
//   { you: 'text' }: a line from you: your handle on your card's colors (THE BOARD > YOU), then the line.
//   { ask: 'name', opts: [{ say, then: [frames] }] }: a choice. Your pick becomes your line, its then plays after it.
//   { if: { name: n or [n...] }, ...a frame }: only after that pick.
//   { ask: 'name', menu: true, opts: [..., { say, end: true }] }: a menu you come back to (HELLO WORLD batch 5, Greg
//   2026-12-09: "to get more about things"). After each answer it comes back, the ones you've asked dim; an `end`
//   option closes it. Its picks are every one you made, so `if: { name: 1 }` means "you asked that one".
//   (SNEAKERNET's training has its own menu like it: sneakernet.js tutEnd.)
// A play's frames are its own (sc.frames): a pick splices in. Skipping the scene skips the choice too: picks only
// matter inside the scene.
const sceneFrameIn = fr => fr.you != null ? Object.assign({}, fr, { who: 'you', text: fr.you }) : fr.ask ? Object.assign({ text: '' }, fr) : fr;
const sceneFrames = sc => sc.frames || QUEST_SCENES[sc.id];
const sceneIfOk = (fr, picks) => !fr.if || Object.keys(fr.if).every(k => [].concat(fr.if[k]).some(v => [].concat(picks[k]).includes(v)));
// a menu's first pick for the keys: the first one not asked yet (else its end)
const sceneAskStart = fr => { if (!fr.menu) return 0; const asked = fr.asked || [], n = fr.opts.findIndex((o, k) => !o.end && !asked.includes(k)); return n >= 0 ? n : Math.max(0, fr.opts.findIndex(o => o.end)); };
function scenePick(n) {
  const sc = st.qScene, frames = sc && sceneFrames(sc), fr = frames && frames[sc.i];
  if (!fr || !fr.ask || !fr.opts[n] || sc.out) return;
  const o = fr.opts[n], back = fr.menu && !o.end;
  sc.picks[fr.ask] = fr.menu ? [].concat(sc.picks[fr.ask] == null ? [] : sc.picks[fr.ask], n) : n;
  // (a menu that comes back: the rest waits unfiltered, since a later pick can still let a line in)
  const again = back ? [Object.assign({}, fr, { asked: [...new Set([...(fr.asked || []), n])] })] : [];
  const rest = frames.slice(sc.i + 1);
  sc.frames = [...frames.slice(0, sc.i), sceneFrameIn({ you: o.say }), ...(o.then || []).map(sceneFrameIn), ...again, ...(back ? rest : rest.filter(f => sceneIfOk(f, sc.picks)))];
  sc.lay = null; sc.askSel = again.length ? sceneAskStart(again[0]) : 0; sc.t0 = performance.now();
  st.hoverBtn = null; Sound.tick();
}
// who's talking: a hacker, or you (your handle, your card's colors)
const sceneYou = () => { let p = {}; try { p = profile() || {}; } catch (e) { /* no profile yet */ } return { name: p.name || 'YOU', sty: styleOf(p.style || 0) }; };
const sceneWhoName = who => who === 'you' ? sceneYou().name : HACKERS[who] ? HACKERS[who].name : who.toUpperCase();
// a speaker's name over their line: a hacker's in their ink; yours on your card's colors (old: a line gone by, dimmer)
function sceneWhoPut(ctx, x, y, who, old) {
  const name = sceneWhoName(who);
  if (who !== 'you') return ctx.put(x, y, name + ':', old ? C.mid : hkInk(who), 'hud', true);
  const sty = sceneYou().sty;
  ctx.bg(x, y, name.length, sty.bg, old ? 0.55 : 1);
  ctx.put(x, y, name, old ? mixHex(sty.fg, sty.bg, 0.35) : sty.fg, 'hud', true);
  ctx.put(x + name.length, y, ':', old ? C.mid : C.text, 'hud');
}
// a choice's options as rows (the strip's width): a blank row between options; n: which option (-1: the gap)
const sceneAskRows = fr => fr.opts.flatMap((o, n) => [...(n ? [{ t: '', n: -1 }] : []), ...wrapText(o.say, STRIP.w - 2).map((l, k) => ({ t: '  ' + l, n, first: !k }))]);
// a choice's options, drawn at rows y0.. (yOf: a layout row to the screen; inView: on screen): the keys' pick (sc.askSel)
// or the pointer's lit, a > on it; each option a button. A menu's asked ones are dim (still there to ask again).
function sceneAskDraw(ctx, sc, fr, x, rowY, inView) {
  const sel = sc.askSel || 0, asked = fr.asked || [];
  sceneAskRows(fr).forEach((r, k) => {
    const y = rowY(k);
    if (r.n < 0 || !inView(y)) return;
    const on = st.hoverBtn ? st.hoverBtn === 'qopt' + r.n : r.n === sel;
    ctx.put(x, y, (r.first ? (on ? '> ' : '- ') : '  ') + r.t.slice(2), on ? C.bright : asked.includes(r.n) ? C.dim : C.text, 'hud', on);
    ctx.addHit(x, y, STRIP.w, 1, { kind: 'btn', id: 'qopt' + r.n, onTap: () => scenePick(r.n) });
  });
}
const sceneTyped = (sc, now) => Math.floor((now - sc.t0) / 28);
// a frame's text as rows: wrapped at w, and a \n starts a new row (NEW USER's sign-up form: Greg, 2026-12-02). The
// typing counts each row plus one, so a \n types as a space would.
const sceneWrap = (text, w) => text.split('\n').flatMap(p => p ? wrapText(p, w) : ['']);
const frameLen = fr => fr.title ? 0 : fr.text.length;   // a title card is up at once
// ---- A strip scene (data/quests.js, disc): one tall page; each frame's art draws in, then its text types under it,
// and the page scrolls up to keep the newest at the bottom. Timings (ms): gap / reveal = a layer's default start step
// and draw-in time; type = a character; pause / comma = the extra wait after a sentence / a comma.
// Words that show on their own colors in a scene's text (the user, 2026-11-04): a hacker's id (their name, on their
// colors: d0g white on red), or { word, fg, bg } (palette names: a seed in the quest color).
const STRIP_CHIPS = ['d0g', 'b0y', { word: 'HAD3S', fg: 'bg', bg: 'rep' }, { word: 'H3AV3N', fg: 'bg', bg: 'rep' }];
const STRIP = { w: 32, gap: 420, reveal: 700, type: 28, pause: 480, comma: 160, top: 3, foot: 4, ease: 3 };
const isStrip = id => QUEST_SCENES[id].some(f => f.pic);
// A frame's art: a scene_art.js canvas, or a hacker's full logo block (their logo + mark and name, on their colors:
// logoBlock, engine/multiplayer.js) made into one.
function stripLogo(id, pic = {}) {
  const p = id === '@you' ? profile() : null;   // '@you': your own logo, name and colors (the ending)
  // (pic.name / pic.style: a logo with no hacker behind it, G0D's)
  const blk = p ? logoBlock(p.logo, p.name, styleOf(p.style)) : logoBlock(id, pic.name || (HACKERS[id] ? HACKERS[id].name : id), pic.style || hkStyle(id)), w = blk[0].text.length;
  return { w: 36, h: blk.length, fg: blk[0].col, bgc: blk[0].bgCol, bw: w, layers: { logo: { x: Math.floor((36 - w) / 2), y: 0, rows: blk.map(b => b.text) } } };
}
const stripArt = pic => pic.logo ? stripLogo(pic.logo, pic) : SCENE_ART[pic.art];
const picRows = pic => pic.rows || [0, stripArt(pic).h - 1];
const picLayers = pic => { if (!pic.logo) return pic.layers; const a = stripArt(pic); return [Object.assign({ n: 'logo', col: a.fg, glitch: true, dur: 900, box: { w: a.bw, col: a.bgc } }, HACKERS[pic.logo] && HACKERS[pic.logo].tics ? { tics: HACKERS[pic.logo].tics } : {}, pic.look || {})]; };   // (a hacker's tics: data/hackers.js)
const layerAt = (ly, k) => ly.at != null ? ly.at : k * STRIP.gap;
const layerEnd = (ly, k) => layerAt(ly, k) + (ly.dur || STRIP.reveal) + (ly.slide ? (ly.slide.at || 0) + ly.slide.ms : 0);   // (a progress runs on past it: the text doesn't wait)
const stripArtMs = fr => fr.pic ? Math.max(...picLayers(fr.pic).map(layerEnd)) + (fr.pic.hold || 0) : fr.upload ? UPLOAD.in : 0;
// ---- An upload frame (data/quests.js upload: PRODIGAL's DISC into b0y): a bar the mold has grown over draws in, the
// line types, then a tap starts the fill. The mold pushes it back twice (back: [time, fill] points, 0-1), then it's
// in. Its own tap to go on after. in / ms: how long the bar takes to draw in / to fill.
const UPLOAD = { w: 26, rows: 3, in: 900, ms: 4200, back: [[0, 0], [0.28, 0.4], [0.36, 0.22], [0.6, 0.68], [0.68, 0.5], [1, 1]],
  col: HACKERS.b0y.style.fg, moldCh: '%&#*@;' };   // (b0y's blue)
const uploadFill = u => { const b = UPLOAD.back; for (let i = 1; i < b.length; i++) if (u <= b[i][0]) { const [t0, f0] = b[i - 1], [t1, f1] = b[i]; return f0 + (f1 - f0) * (u - t0) / (t1 - t0); } return 1; };
const uploadU = (sc, now) => sc.upI === sc.i ? Math.min(1, (now - sc.up) / UPLOAD.ms) : -1;   // -1: not started
// Its top row on the page: its own rows, or (with a pic) under the art, or inside it (upload.at, a canvas row).
const uploadTop = (fr, at) => !fr.pic ? at.top : at.top + (fr.upload.at != null ? fr.upload.at : picRows(fr.pic)[1] + 1) - picRows(fr.pic)[0];
const uploadLabel = fr => fr.upload.from + '  >>  ' + fr.upload.to;
// The screen columns each of its three rows covers (a pic's marks don't draw there): its label, its bar, its status.
function uploadSpans(fr) {
  const W = UPLOAD.w, mid = n => Math.floor((L.wc - n) / 2), n0 = uploadLabel(fr).length;
  return [[mid(n0) - 1, mid(n0) + n0], [mid(W + 2) - 1, mid(W + 2) + W + 2], [mid(15) - 1, mid(15) + 15]];
}
// the fill as it goes: 'in' (filling), 'out' (the mold pushing it back), or null (not started, or in)
const uploadWay = u => u <= 0 || u >= 1 ? null : uploadFill(Math.min(1, u + 0.01)) >= uploadFill(u) ? 'in' : 'out';
function drawUpload(ctx, now, sc, fr, at, el, yOf, inView) {
  const { put, bg } = ctx, W = UPLOAD.w, x0 = Math.floor((L.wc - W - 2) / 2), cur = sc.lay[sc.i] === at;
  const u = cur ? uploadU(sc, now) : 1, fill = u < 0 ? 0 : uploadFill(u), lit = Math.round(fill * W), drawn = Math.min(1, el / UPLOAD.in);
  const mold = G0D_COLS.mold, top = uploadTop(fr, at), y0 = yOf(top), label = uploadLabel(fr);
  if (inView(y0)) put(Math.floor((L.wc - label.length) / 2), y0, label, C.mid, 'hud');
  const y1 = yOf(top + 1);
  if (inView(y1)) {
    put(x0, y1, '[', C.mid, 'hud'); put(x0 + W + 1, y1, ']', C.mid, 'hud');
    for (let c = 0; c < W; c++) {
      if (c / W > drawn) break;   // the mold creeps in from the left as the frame starts
      if (c < lit) { bg(x0 + 1 + c, y1, 1, UPLOAD.col, 0.35); put(x0 + 1 + c, y1, u >= 1 ? '#' : '=', UPLOAD.col, 'hud', true); continue; }
      const ch = UPLOAD.moldCh[Math.floor(FX.hash(c, 7, Math.floor(now / 260)) * UPLOAD.moldCh.length)];
      put(x0 + 1 + c, y1, ch, c === lit && u > 0 && u < 1 ? C.danger : mold, 'hud');   // (where it meets the fill: the fight)
    }
  }
  const y2 = yOf(top + 2);
  if (inView(y2) && u >= 0) {
    const t = u >= 1 ? 'UPLOAD COMPLETE' : 'uploading ' + Math.round(fill * 100) + '%';
    put(Math.floor((L.wc - t.length) / 2), y2, t, u >= 1 ? UPLOAD.col : C.mid, 'hud', u >= 1);
  }
  if (cur && u > 0) {   // its sounds: a crackle each time the mold pushes it back, a rise when it's in
    sc.fired = sc.fired || new Set();
    UPLOAD.back.forEach(([t, f], k) => { if (k && f < UPLOAD.back[k - 1][1] && u >= UPLOAD.back[k - 1][0] && !sc.fired.has('up' + k)) { sc.fired.add('up' + k); Sound.static && Sound.static(0.3); } });
    if (u >= 1 && !sc.fired.has('updone')) { sc.fired.add('updone'); Sound.hkRise && Sound.hkRise(); }
  }
}
// When each character of a line shows (ms from the start of its typing): a pause after a sentence, a short one after a comma.
const stripTimes = new WeakMap();
function textTimes(fr) {
  if (!stripTimes.has(fr)) {
    const out = [], s = fr.text; let t = 0;
    for (let i = 0; i < s.length; i++) {
      t += STRIP.type; out.push(t);
      if (s[i + 1] === ' ' && /[.?!]/.test(s[i])) t += STRIP.pause;
      else if (s[i + 1] === ' ' && /[,:;]/.test(s[i])) t += STRIP.comma;
    }
    stripTimes.set(fr, out);
  }
  return stripTimes.get(fr);
}
const typedBy = (fr, ms) => { const tt = textTimes(fr); let n = 0; while (n < tt.length && tt[n] <= ms) n++; return n; };
// (a floor's walk, engine/scene_floor.js: the text types while they walk, but the frame waits for them to get there)
const walkEnd = fr => fr.pic && !fr.pic.logo ? Math.max(0, ...picLayers(fr.pic).map((ly, k) => ly.floor ? layerAt(ly, k) + floorMs(ly, stripArt(fr.pic).layers[ly.n]) : 0)) : 0;
const frameMs = fr => fr.title ? 0 : Math.max(stripArtMs(fr) + (textTimes(fr).slice(-1)[0] || 0), walkEnd(fr));
// An upload inside a pic (upload.at: the canvas row its three rows start on) takes no rows of its own.
const uploadRows = fr => fr.upload && !(fr.pic && fr.upload.at != null) ? UPLOAD.rows : 0;
// where each frame sits on the page (rows). A pinned pic (pic.pin) stays put: the frames after it with no art of
// their own take its text's place, one at a time, under it (their look changes its layers), till the next art.
// (frames: the play's own, sceneFrames. A choice's lines are its options: sceneAskRows)
function stripLayout(frames) {
  let y = 0, pin = null;
  return frames.map((fr, i) => {
    if (fr.title) return null;
    const lines = fr.ask ? sceneAskRows(fr).map(r => r.t) : sceneWrap(fr.text, STRIP.w);
    if (pin && !fr.pic && !fr.upload) {
      const out = { top: pin.top, artH: 0, textTop: pin.base + (fr.who ? 1 : 0), lines, pin: pin.i };
      pin.group.push(out); pin.bottom = Math.max(pin.bottom, out.textTop + lines.length);
      for (const o of pin.group) o.bottom = pin.bottom;   // (one bottom for them all: the camera stays still)
      y = pin.bottom + 2;
      return out;
    }
    pin = null;
    const top = y, rr = fr.pic ? picRows(fr.pic) : null, artH = (rr ? rr[1] - rr[0] + 1 : 0) + uploadRows(fr);
    y += artH ? artH + 1 : 0;
    const base = y, textTop = y + (fr.who ? 1 : 0);
    y = textTop + lines.length;
    const out = { top, artH, textTop, lines, bottom: y };
    if (fr.pic && fr.pic.pin) { out.pin = i; pin = { i, top, base, bottom: y, group: [out] }; }
    y += 2;
    return out;
  });
}
// A pinned pic's layers as of the frame playing: each later frame's look ({ layer name: settings }) laid over them in
// turn. A look's fade (0-1: how much of the layer is gone, the mold off b0y) eases in from the one before it.
const PIN_FADE_MS = 2200;
function pinnedLayers(lys, frames, lay, j, sc, now) {
  if (!lay[j] || lay[j].pin !== j) return lys;
  return lys.map(ly => {
    let o = ly, from = ly.fade || 0, to = from, at = -1;
    for (let k = j + 1; k <= sc.i; k++) {
      const lk = lay[k] && lay[k].pin === j && frames[k].look && frames[k].look[ly.n];
      if (!lk) continue;
      o = Object.assign({}, o, lk);
      if (lk.fade != null) { from = to; to = lk.fade; at = k; }
    }
    if (at >= 0) o = Object.assign({}, o, { fade: from + (to - from) * (at === sc.i ? Math.min(1, (now - sc.t0) / PIN_FADE_MS) : 1) });
    return o;
  });
}
function buildStrip(ctx, now, sc, frames) {
  const { put, bg } = ctx, lay = sc.lay = sc.lay || stripLayout(frames), cur = lay[sc.i], fr0 = frames[sc.i];
  sc.fired = sc.fired || new Set();
  const once = (key, f) => { if (!sc.fired.has(key)) { sc.fired.add(key); f(); } };
  // the camera: a frame with hold keeps its art in place until it's all in (and a beat more), then the page scrolls
  const view = L.hc - STRIP.top - STRIP.foot, el0 = now - sc.t0;
  const restAt = at => Math.max(0, at.top + at.artH - view);   // its art's bottom at the bottom of the view
  const holding = fr0.pic && fr0.pic.hold && el0 < stripArtMs(fr0);
  const target = holding ? restAt(cur) : Math.max(0, cur.bottom + 1 - view);
  const dt = Math.min(0.1, Math.max(0, (now - (sc.last || now)) / 1000)); sc.last = now;
  if (sc.cam == null) sc.cam = target;
  sc.cam += (target - sc.cam) * (1 - Math.exp(-dt * STRIP.ease));
  const cam = sc.cam, yOf = r => STRIP.top + r - Math.round(cam), inView = y => y >= STRIP.top && y < L.hc - STRIP.foot + 1;
  for (let j = 0; j <= sc.i; j++) {
    const fr = frames[j], at = lay[j];
    if (!at) continue;
    const el = j < sc.i ? Infinity : now - sc.t0, textStart = stripArtMs(fr);
    if (fr.pic) {
      const art = stripArt(fr.pic), [r0, r1] = picRows(fr.pic), x0 = Math.floor((L.wc - art.w) / 2), lys = pinnedLayers(picLayers(fr.pic), frames, lay, j, sc, now);
      const taken = new Set(), base = restAt(at);
      // an upload in the art (upload.at): nothing draws behind its label, bar and status
      const upU = fr.upload ? (j === sc.i ? uploadU(sc, now) : 1) : null;
      if (fr.upload && fr.upload.at != null) uploadSpans(fr).forEach(([a, b], r) => { const sy = yOf(uploadTop(fr, at) + r); for (let X = a - x0; X < b - x0; X++) taken.add(X + ',' + sy); });
      // front to back: a mark hides what's behind it; a solid layer hides it all between its first and last mark on a row
      lys.map((ly, k) => [ly, k]).reverse().forEach(([ly, k]) => {
        const src = ly.fog || ly.fly ? null : art.layers[ly.n];
        if (!ly.fog && !ly.fly && !src) return;
        const t = el - layerAt(ly, k), dur = ly.dur || STRIP.reveal, p = Math.min(1, Math.max(0, t / dur)), col = FX.col(ly.col);
        if (p <= 0) return;
        const shift = ly.par ? Math.round(ly.par * Math.max(0, cam - base)) : 0;
        const rowY = Y => yOf(at.top + Y - r0 + shift);   // a canvas row on the screen
        // FLOOR: a SNEAKERNET-style floor plan, walked (engine/scene_floor.js)
        if (ly.floor) { floorDraw({ ly, src, t, now, put, bg, rowY, inView, x0, r0, r1, taken, col: ly.col, live: j === sc.i, gone: frames.slice(j + 1, sc.i + 1).some(f2 => f2.pic && f2.pic.layers && f2.pic.layers.some(l => l.floor)), once: (key, f) => once(j + ':' + k + ':' + key, f) }); return; }
        // PULSE: lights along its wires (FX.pulseAt, engine/fx.js; the look: data/fx.js pulse); pulse.upload: blue in as the upload fills, red out as
        // the mold pushes it back (pulse.in / pulse.out: those trains), nothing before or after
        let PT = null;
        if (ly.pulse) { const pu = ly.pulse, w = pu.upload ? (j === sc.i && upU != null ? uploadWay(upU) : null) : null; PT = pu.upload ? (w ? FX.pulseTrains(Object.assign({ to: pu.to }, pu[w])) : null) : FX.pulseTrains(pu); }
        // a slide: from an offset to where it's drawn, after it's in
        let dx = ly.off ? ly.off[0] : 0, dy = ly.off ? ly.off[1] : 0;   // (off: drawn this far from where it is in the save)
        if (ly.slide) {
          const s = ly.slide, k2 = Math.min(1, Math.max(0, (t - dur - (s.at || 0)) / s.ms)), e = FX.easeOut(k2);
          const to = s.to || [0, 0];
          dx += Math.round(s.from[0] + (to[0] - s.from[0]) * e); dy += Math.round(s.from[1] + (to[1] - s.from[1]) * e);
          if (k2 > 0 && s.startSound && j === sc.i) once(j + ':' + k + ':slide0', () => Sound[s.startSound] && Sound[s.startSound]((s.ms || 1000) / 1000));
          if (k2 >= 1 && s.sound && j === sc.i) once(j + ':' + k + ':slide', () => Sound[s.sound] && Sound[s.sound]());
        }
        // FLY: things crossing the sky right to left, off the grid (smooth), behind whatever is in front
        if (ly.fly) {
          for (const v of ly.fly) {
            const x = art.w + 1 - (((now + (v.delay || 0)) % v.every) / 1000) * v.speed, Y = v.y;
            if (x < -v.art.length - 1 || Y < r0 || Y > r1) continue;
            const sy = rowY(Y);
            if (!inView(sy)) continue;
            for (let i = 0; i < v.art.length; i++) {
              const X = x + i;
              if (v.art[i] === ' ' || X < 0 || X > art.w - 1 || taken.has(Math.round(X) + ',' + sy)) continue;
              put(x0 + X, sy, v.art[i], v.col ? FX.col(v.col) : col, 'hud');
            }
          }
          return;
        }
        // the layer's effects: data/fx.js's looks, with the layer's own settings over them
        const fl = ly.flicker ? FX.look('flicker', ly.flicker) : null, gl = ly.glitch ? FX.look('glitch', ly.glitch) : null;
        const BL = ly.blink && FX.look('blink', ly.blink), CU = ly.cue && FX.look('cue', ly.cue), LT = ly.lights && FX.look('lights', ly.lights);
        const SP = ly.spin && FX.look('spin', ly.spin), PR = ly.progress && FX.look('progress', ly.progress), EM = ly.ember && FX.look('ember', ly.ember);
        // on a mask (an effect's where: data/fx.js mask): glitch / flicker all along in drifting patches, tint pulling the color there
        const GW = gl && gl.where ? FX.where(gl.where) : null, FW = fl && fl.where ? FX.where(fl.where) : null;
        const TN = ly.tint ? FX.look('tint', ly.tint) : null, TW = TN && TN.where ? FX.where(TN.where) : null;
        // TICS (a glitchy logo, like G0D's flickers): a row tears sideways, marks swap (tics.swap: [[from, to]], d0g's
        // d -> b), a little cluster flashes to noise; all in tics.col
        const TC = ly.tics && p >= 1 ? FX.look('tics', ly.tics) : null, TR = TC && FX.look('tear', TC.tear);
        const SWP = TC && TC.swap && FX.swapOn(FX_LOOKS.swap, now), BU = TC && FX.burst(FX.look('burst', TC.burst), now, 0, r0, art.w, r1 - r0 + 1);
        // GLOW: a light that throws a cone down (a lamp): a faint wash behind, and the marks in it lit
        const GL = ly.glow ? FX.glow(FX.look('glow', ly.glow), now, t, dur) : null;
        if (GL) FX.glowWash(GL, (X, Y, w, c, a) => { if (Y < r0 || Y > r1) return; const sy = rowY(Y); if (inView(sy)) bg(x0 + X, sy, w, c, a); });
        const FG = ly.fog && FX.look('fog', ly.fog);
        const rows = FG ? FX.fogRows(FG, now, art.w) : src.rows, sx = FG ? 0 : src.x, syy = FG ? FG.rows[0] : src.y;
        const bottom = syy + rows.length - 1;
        // the cue: marks that stay dark until a word of the text types in, then glitch on (and flicker now and then)
        let cueT = null;
        if (CU) { const i = fr.text.indexOf(CU.word); cueT = i < 0 ? 0 : textStart + textTimes(fr)[i + CU.word.length - 1]; }
        rows.forEach((row, r) => {
          const Y = syy + r + dy;
          if (Y < r0 || Y > r1 || (ly.par && Y + shift > Math.min(bottom, r1))) return;
          const sy = rowY(Y);
          if (!inView(sy)) return;
          const cueAt = CU ? row.indexOf(CU.match) : -1, rel = (syy + r - r0) / Math.max(1, r1 - r0);
          const hid = ly.hide ? new Set(ly.hide.flatMap(h => { const out = []; let i = row.indexOf(h); while (i >= 0) { for (let q = 0; q < h.length; q++) out.push(i + q); i = row.indexOf(h, i + 1); } return out; })) : null;
          const blinkAt = BL ? row.indexOf(BL.match) : -1, meterAt = ly.meter ? row.indexOf(ly.meter) : -1;
          const tear = TC ? FX.tear(TR, now, r) : 0;
          if (ly.box) { const a = FX.boxIn(p, r, now), bc = FX.col(ly.box.col); bg(x0 + sx + dx + tear, sy, ly.box.w, bc, a); if (r < rows.length - 1) bg(x0 + sx + dx + tear, sy + 0.5, ly.box.w, bc, a); }   // a logo's block of color (the half step covers the gap between rows)
          // PROGRESS: the mark after progress.after on each row, top to bottom, lights up one by one, spinning
          const prAt = PR ? row.indexOf(PR.after) : -1, prC = prAt >= 0 ? prAt + PR.after.length : -1;
          const prList = PR ? (src._pr = src._pr || src.rows.map(rw => { const i = rw.indexOf(PR.after); return i >= 0 && PR.ch.includes(rw[i + PR.after.length]); })) : null;
          const prRank = prList && prList[r] ? prList.slice(0, r).filter(Boolean).length : -1, prN = prList ? prList.filter(Boolean).length : 0;
          for (let c = 0; c < row.length; c++) {
            const X = sx + c + dx;
            if (row[c] === ' ' || X < 0 || X >= art.w || taken.has(X + ',' + sy) || (hid && hid.has(c))) continue;
            // (the effects key on the mark's place in its layer, kx / ky, not where it's drawn: they ride along with a slide)
            const kx = sx + c, ky = syy + r, cell = { ch: row[c], ink: col, X: kx, Y: ky };
            if (ly.clip && !inRects(ly.clip, kx, ky)) continue;   // clip: only the marks in those rects
            if (ly.fade != null && !FX.decay(cell, ly.fade, now)) continue;   // fade: 0-1 of it gone, thinning down like weak mold (FX.decay; at 0 it just churns)
            if (ly.sub) {   // sub: [[from, to, share]]: marks shown as others (his b as a d), share of the time (default all)
              const s = ly.sub.find(s => s[0] === cell.ch);
              if (s && (s[2] == null || FX.hash(kx, ky, FX.step(now, 240)) < s[2])) { cell.ch = s[1]; if (s[2] != null) cell.ink = C.danger; }
            }
            if (meterAt >= 0 && c >= meterAt && c < meterAt + ly.meter.length && upU != null && upU >= 0) {   // meter: the upload's percent, then glitchy digits
              const n = ly.meter.length, i = c - meterAt;
              cell.ch = upU < 1 ? String(Math.round(uploadFill(upU) * 100)).padStart(n, '0')[i] : '0123456789'[Math.floor(FX.hash(c, r, FX.step(now, 160)) * 10)];
              if (upU < 1) cell.ink = UPLOAD.col;
            }
            if (blinkAt >= 0 && c >= blinkAt && c < blinkAt + BL.match.length) { const b = FX.blink(BL, now, c - blinkAt); if (b != null) cell.ch = b; }
            if (!FX.reveal(cell, p, FX.order(rel, ly.from, kx, ky), fl, gl, now)) continue;
            if (cueAt >= 0 && c >= cueAt && c < cueAt + CU.match.length) {   // the cue's marks
              const since = el - cueT;
              if (since >= 0 && j === sc.i) once(j + ':' + k + ':cue', () => Sound[CU.sound] && Sound[CU.sound]());
              if (!FX.cue(cell, CU, since, now, c, r)) continue;
            }
            if (LT) FX.lights(cell, LT, now);   // windows and LEDs: some go on and off, some (pulse) breathe
            if (GL) FX.glowCell(cell, GL);
            if (SP && j === sc.i && SP.ch.includes(cell.ch) && t > dur + SP.after) cell.ch = FX.spin(SP, now, r);   // the drive spins up
            if (prRank >= 0 && c === prC) {
              const k2 = (t - PR.at) / PR.ms, lit = Math.floor(k2 * prN);
              if (k2 >= 0 && PR.sound && j === sc.i) once(j + ':' + k + ':prog', () => Sound[PR.sound] && Sound[PR.sound](PR.ms / 1000));
              if (k2 >= 0 && prRank <= lit) {
                cell.ink = FX.col(PR.col);
                if (prRank === lit && k2 < 1) { cell.ch = FX.cycle(PR.head, now, PR.headMs); cell.ink = FX.col(PR.headCol); }   // the head of the bar
                else if (k2 >= 1) cell.ch = FX.cycle(PR.done, now, PR.doneMs, prRank);   // all in: they spin
              }
            }
            if (TC) {
              if (SWP) { const sw = TC.swap.find(s => s[0] === cell.ch); if (sw) { cell.ch = sw[1]; cell.ink = FX.col(TC.col); } }
              const nz = FX.burstCh(BU, kx, ky);
              if (nz) { cell.ch = nz; cell.ink = FX.col(TC.col); }
            }
            if (EM && kx === EM.x && ky === EM.y) FX.ember(cell, EM, now);   // EMBER: a cigarette's tip, glowing up now and then
            if (TN) FX.tint(cell, TN, TW ? FX.mask(TW, kx, ky, now, t) : 1);
            if (GW) FX.glitchOn(cell, gl, FX.mask(GW, kx, ky, now, t), now);
            if (FW && FX.flickerOff(cell, fl, FX.mask(FW, kx, ky, now, t), now)) continue;
            const pl = PT && FX.pulseAt(PT, src, kx, ky, now);
            if (pl) { cell.ink = mixHex(cell.ink, pl.col, Math.min(1, pl.f * 1.3)); bg(x0 + X + tear, sy, 1, pl.col, pl.alpha * pl.f); }
            put(x0 + X + tear, sy, cell.ch, cell.ink, 'hud', !!pl && pl.f > 0.6);
            taken.add(X + ',' + sy);
          }
          if (ly.cut && Y >= ly.cut.rows[0] && Y <= ly.cut.rows[1]) for (let X = 0; X < art.w; X++) if ((ly.cut.a || 1) * X + (ly.cut.b || 1) * Y >= ly.cut.c) taken.add(X + ',' + sy);   // CUT: hides what's behind past a line (a slot)
          if (ly.solid && (p >= 1 || p >= FX.orderRow(rel, ly.from))) {   // (a solid row hides what's behind once it starts in)
            const a = row.search(/\S/), b = row.length - 1 - [...row].reverse().join('').search(/\S/);
            for (let c = a; c <= b; c++) taken.add((sx + c + dx) + ',' + sy);
          }
        });
        if (gl && j === sc.i) once(j + ':' + k + ':glitch', () => Sound[gl.sound] && Sound[gl.sound](gl.vol));
        // SMOKE: puffs off a point, drifting up and fading out
        if (ly.smoke && p >= 1) FX.smoke(FX.look('smoke', ly.smoke), now, (X, Y, ch, ink) => { if (Y < r0 || Y > r1) return; const sy = rowY(Y); if (inView(sy)) put(x0 + X, sy, ch, ink, 'hud'); });
      });
    }
    if (fr.upload) drawUpload(ctx, now, sc, fr, at, el, yOf, inView);
    if (at.pin != null && lay.slice(j + 1, sc.i + 1).some(o => o && o.pin === at.pin)) continue;   // (under a pinned pic: a later line has its place)
    // its text, under the art (older frames dimmer), with a pause between sentences
    let budget = j < sc.i ? Infinity : typedBy(fr, el - textStart);
    if (j === sc.i) {   // a soft tick as each mark types in (a lower blip when someone's talking)
      if (sc.typedAt !== j) { sc.typedAt = j; sc.typed = 0; }
      const n = Math.min(budget, fr.text.length);
      if (n > sc.typed) { if (fr.text[n - 1] !== ' ' && now - (sc.tickAt || 0) > 38 && Sound.typeTick) { Sound.typeTick(!!fr.who); sc.tickAt = now; } sc.typed = n; }
    }
    const tx = Math.floor((L.wc - STRIP.w) / 2), old = j < sc.i;
    if (fr.ask) { sceneAskDraw(ctx, sc, fr, tx, k => yOf(at.textTop + k), inView); continue; }   // a choice (only ever the one playing: a pick replaces it)
    if (fr.who && budget > 0 && inView(yOf(at.textTop - 1))) sceneWhoPut(ctx, tx, yOf(at.textTop - 1), fr.who, old);
    at.lines.forEach((t, k) => {
      const s = t.slice(0, Math.max(0, budget)); budget -= t.length + 1;
      const y = yOf(at.textTop + k);
      if (s && inView(y)) {
        // a hacker's name in STRIP_CHIPS shows on their colors (d0g: white on his red), as much of it as has typed
        let plain = s;
        for (const id of STRIP_CHIPS) {
          const hk = typeof id === 'string', nm = hk ? (HACKERS[id] ? HACKERS[id].name : id) : id.word, sty = hk ? hkStyle(id) : { fg: FX.col(id.fg), bg: FX.col(id.bg) };
          for (let i = t.indexOf(nm); i >= 0 && i < s.length; i = t.indexOf(nm, i + 1)) {
            const part = s.slice(i, i + nm.length);
            bg(tx + i, y, part.length, sty.bg, old ? 0.55 : 1);
            put(tx + i, y, part, old ? mixHex(sty.fg, sty.bg, 0.35) : sty.fg, 'hud', true);
            plain = plain.slice(0, i) + ' '.repeat(part.length) + plain.slice(i + part.length);
          }
        }
        put(tx, y, plain, old ? C.mid : fr.who ? C.bright : C.text, 'hud', !!fr.who && !old);
      }
    });
  }
  put(1, 1, `- ${sc.i + 1} / ${frames.length} -`, C.dim, 'hud');
  const upU = fr0.upload ? uploadU(sc, now) : 1;   // (an upload frame: its own tap first, none while it fills)
  if (fr0.ask) return;   // (a choice: no "tap to go on" till you pick)
  if (el0 >= frameMs(fr0) && (upU < 0 || upU >= 1) && Math.floor(now / 500) % 2) {
    const t = upU < 0 ? 'tap to upload' : sc.i < frames.length - 1 ? 'tap to go on' : 'tap to end';
    put(Math.floor((L.wc - t.length) / 2), L.hc - 2, t, upU < 0 ? C.bright : C.dim, 'hud');
  }
}
// A scene's music (data/quests.js SCENE_MUSIC): its song; each frame's mood (or the last one's) says the levels and
// stages it wanders between, a new pick every step ms.
function sceneMusic(sc, now) {
  const M = SCENE_MUSIC[sc.id], frames = sceneFrames(sc);
  let mood = M.mood;
  for (let j = 0; j <= sc.i; j++) if (frames[j].mood) mood = frames[j].mood;
  sc.m0 = sc.m0 || now;
  const n = Math.floor((now - sc.m0) / M.step);
  return { song: M.song, level: mood.levels[Math.floor(FX.hash(n, 3) * mood.levels.length)], section: mood.stages[Math.floor(FX.hash(n, 8) * mood.stages.length)],
    urgency: 0, low: false, tempo: 1, pitch: 1 };
}
function sceneNext() {
  const sc = st.qScene;
  if (!sc) return;
  const fr = sceneFrames(sc)[sc.i], now = performance.now();
  if (fr.ask) return;   // (a choice waits for a pick: scenePick)
  if (isStrip(sc.id)) { if (now - sc.t0 < frameMs(fr)) { sc.t0 = now - frameMs(fr) - 1; return; } }   // (a strip: finish the art and the line first)
  if (fr.upload) {   // an upload frame: this tap starts it; taps while it fills do nothing
    const u = uploadU(sc, now);
    if (u < 0) { sc.up = now; sc.upI = sc.i; Sound.vcrSpin && Sound.vcrSpin(UPLOAD.ms / 1000 * 0.4); return; }
    if (u < 1) return;
  }
  else if (sceneTyped(sc, now) < frameLen(fr)) { sc.t0 = now - frameLen(fr) * 28 - 1; return; }   // finish the line first
  if (sc.i < sceneFrames(sc).length - 1) { sc.i++; sc.t0 = now; Sound.tick(); return; }
  sceneEnd();
}
// The beat after a scene (the user, 2026-11-06): the screen goes dark (the scene breaks up into it) and the music fades
// down; the QUEST card for the new step comes up there if there is one; then back to the screen you were on, decoding
// in. dark: ms to go dark; hold: ms it stays dark at least; music: ms the scene's song takes to fade (then silent until
// the next screen's); cardWait: ms it waits for the card to come up. (The editor's looped frames end at once.)
const SCENE_OUT = { dark: 700, hold: 900, music: 1300, cardWait: 2500 };
const sceneDark = now => !!(st.qScene && st.qScene.out && now - st.qScene.out.t0 >= SCENE_OUT.dark);
function sceneEnd() {
  const sc = st.qScene;
  if (!sc || sc.out) return;
  Sound.ui();
  const q0 = CALL_QUEUE.length;
  if (!sc.onEnd) for (const id of questsOn()) if (questStepInfo(id).scene === sc.id) questNext(id);   // the step's scene: on to the next step, on a QUEST card (any quest; one with its own onEnd moves itself: rootSigned)
  if (sc.fxLoop) { st.qScene = null; if (sc.onEnd) sc.onEnd(); return; }
  sc.out = { t0: performance.now(), card: CALL_QUEUE.length > q0 };
  st.hoverBtn = null;
  Music.fadeOut(SCENE_OUT.music / 1000);
}
function sceneOutTick(now) {
  const sc = st.qScene;
  if (!sc || !sc.out) return;
  const o = sc.out, el = now - o.t0;
  if (st.callBox && st.callBox.quest) o.shown = true;
  if (el < SCENE_OUT.dark + SCENE_OUT.hold || st.callBox || (o.card && !o.shown && el < SCENE_OUT.dark + SCENE_OUT.cardWait)) return;
  st.qScene = null;
  st.boardStart = now;   // the screen under it decodes back in
  if (sc.onEnd) sc.onEnd();
}
// The music while it's dark (engine/boot.js): silent once the scene's song has faded
const sceneOutMusic = now => st.qScene && st.qScene.out && now - st.qScene.out.t0 >= SCENE_OUT.music ? { song: 'none', level: 0, urgency: 0, low: false, tempo: 1, pitch: 1 } : null;
function sceneKey(k) {
  const sc = st.qScene; if (sc && sc.out) return;
  if (k === 'escape') return sceneEnd();
  const fr = sc && sceneFrames(sc)[sc.i];
  if (fr && fr.ask) {   // a choice: up / down pick, Enter takes it
    const n = fr.opts.length;
    if (k === 'arrowup' || k === 'arrowdown') { st.hoverBtn = null; sc.askSel = ((sc.askSel || 0) + (k === 'arrowdown' ? 1 : n - 1)) % n; Sound.tick(); }
    else if (k === 'enter' || k === ' ') scenePick(sc.askSel || 0);
    return;
  }
  if (k === 'enter' || k === ' ' || k === 'arrowright') sceneNext();
}
function buildScene_(ctx0, now) {
  const sc = st.qScene, frames = sceneFrames(sc), fr = frames[sc.i], { cells } = ctx0;
  const strip = isStrip(sc.id), dark = sc.out ? Math.min(1, (now - sc.out.t0) / SCENE_OUT.dark) : 0;
  { const ex = Math.ceil(L.ox / L.cw) + 1, ey = Math.ceil(L.oy / L.chh) + 1, bg = ctx0.bg;
    clearRect(cells, -ex, -ey, L.wc + 2 * ex, L.hc + 2 * ey);   // the page under it, past the content edges too (a stray [ of the board's [YOU] showed)
    if (strip || dark >= 0.5) for (let y = -ey; y < L.hc + ey; y++) { bg(-ex, y, L.wc + 2 * ex, C.bg, 1); bg(-ex, y + 0.5, L.wc + 2 * ex, C.bg, 1); }   // a strip: the dark bg, light text (the user, 2026-11-04)
    else popupBg(bg, 'scene', -ex, -ey, L.wc + 2 * ex, L.hc + 2 * ey, false); }   // the whole screen, past the content edges (POPUP_LOOK)
  ctx0.addHit(0, 0, L.wc, L.hc, { kind: 'scene' });
  if (dark >= 1) return;   // dark: the QUEST card (if any) comes up over it
  // going dark: the scene breaks up, a mark at a time (each at its own point in the fade)
  const gone = (x, y) => dark > 0 && FX.hash(Math.round(x * 2), Math.round(y * 2), 5) < dark;
  const ctx = !dark ? ctx0 : Object.assign({}, ctx0, {
    put: (x, y, str, col, own, bold) => { for (let k = 0; k < str.length; k++) if (str[k] !== ' ' && !gone(x + k, y)) ctx0.put(x + k, y, str[k], col, own, bold); },
    bg: (x, y, w, col, a) => { if (!gone(x, y)) ctx0.bg(x, y, w, col, a); },
    addHit: () => {} });
  const { put, bg, addHit } = ctx;
  const W = 30, x0 = Math.floor((L.wc - W) / 2), mid = Math.floor(L.hc / 2);
  if (strip && fr.title) put(1, 1, `- ${sc.i + 1} / ${frames.length} -`, C.dim, 'hud');   // a strip's title card: top left, like its other frames (the user: it sat low)
  else if (!strip) put(x0, mid - 8, `- ${String(sc.i + 1)} / ${frames.length} -`.padStart(W), C.dim, 'hud');   // (a strip: its own, top left)
  const skip = '[ SKIP ]';
  put(L.wc - skip.length - 1, 1, skip, st.hoverBtn === 'qskip' ? C.bright : C.mid, 'hud');
  addHit(L.wc - skip.length - 1, 1, skip.length, 1, { kind: 'btn', id: 'qskip', onTap: sceneEnd });
  if (fr.title) {   // a title card: the quest's name, the step under it
    // a long card (the ending's credits) is centered, with its tap under it (it ran over the last lines: the user)
    const n = fr.title.length, top = Math.min(mid - 2, mid - n), tapY = Math.max(mid + 6, top + 2 * n + 1);
    fr.title.forEach((t, k) => put(Math.floor((L.wc - t.length) / 2), top + k * 2, t, k ? C.mid : C.rep, 'hud', !k));
    if (Math.floor(now / 500) % 2) { const t = sc.i < frames.length - 1 ? 'tap to go on' : 'tap to end'; put(Math.floor((L.wc - t.length) / 2), tapY, t, C.dim, 'hud'); }
    return;
  }
  if (strip) return buildStrip(ctx, now, sc, frames);
  if (fr.ask) return sceneAskDraw(ctx, sc, fr, x0, k => mid + k, () => true);   // a choice (scenePick)
  if (fr.art) fr.art.forEach((l, k) => put(Math.floor((L.wc - l.length) / 2), mid - 6 + k, l, C.rep, 'hud', true));
  if (fr.who) {   // the speaker: face + name (you: no face, your handle on your card's colors)
    const face = fr.who === 'you' ? [] : (ART_FACES[fr.who] || { art: [] }).art, sty = hkStyle(fr.who), typing = sceneTyped(sc, now) < fr.text.length;
    const bob = typing && Math.floor(now / 160) % 2 ? -1 : 0;
    face.forEach((l, k) => { bg(x0, mid - 5 + k + bob, 5, sty.bg, 1); put(x0, mid - 5 + k + bob, l, sty.fg, 'hud', true); });
    sceneWhoPut(ctx, x0 + (face.length ? 7 : 0), mid - 4, fr.who, false);
  }
  const lines = sceneWrap(fr.text, W);
  let budget = sceneTyped(sc, now);
  lines.forEach((t, k) => { const s = t.slice(0, Math.max(0, budget)); budget -= t.length + 1; if (s) put(x0, mid + k, s, fr.who ? C.bright : C.mid, 'hud', !!fr.who); });
  if (sceneTyped(sc, now) >= fr.text.length && Math.floor(now / 500) % 2) {
    const t = sc.i < frames.length - 1 ? 'tap to go on' : 'tap to end';
    put(Math.floor((L.wc - t.length) / 2), mid + 6, t, C.dim, 'hud');
  }
}
// r o o t, each one you have on the quest color, the rest dim: THE BOARD > QUESTS, the bench's BOOK (engine/bench.js).
function rootLettersRow(ctx, x, y) {
  const need = rootNeed().split('');
  ctx.put(x, y, 'letters:', C.mid, 'ui');
  ROOT_WORD.split('').forEach((ch, i) => {
    const m = need.indexOf(ch), got = m < 0; if (!got) need.splice(m, 1);
    const cx = x + 10 + i * 2;
    if (got) { ctx.bg(cx, y, 1, C.rep, 1); ctx.put(cx, y, ch, C.bg, 'ui', true); } else ctx.put(cx, y, '_', C.dim, 'ui');
  });
  ctx.put(x + 19, y, `${4 - rootNeed().length} / 4`, C.rep, 'ui');
}
function sceneTap(h) {
  if (st.qScene && st.qScene.out) return;   // (going dark: taps wait)
  if (h && h.kind === 'btn' && (h.id === 'qskip' || /^qopt\d+$/.test(h.id))) return h.onTap();
  const sc = st.qScene, fr = sc && sceneFrames(sc)[sc.i];
  if (fr && fr.ask) return;   // (a choice: only its options take a tap)
  sceneNext();
}
