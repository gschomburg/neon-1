// NeoN+1 engine/snk_host.js: the game's side of SNEAKERNET's seam (docs/SNEAKERNET.md "The merge plan"). SNEAKERNET
// lives in dist/sneakernet/ (one global, SNK) and takes from the game only what this host gives it. While it's open,
// st.snk is set: the game draws no screen of its own (engine/scene.js), SNEAKERNET paints in the game's frame instead
// (engine/render.js snkPaint), and the game's keys and taps stand down (engine/input.js, engine/shell.js) unless one of
// the game's overlays or its menu is up.
// Loads after the sneakernet/ files.
'use strict';
NEON_FILES.push(['engine/snk_host.js', 'v16.99']);

// what SNEAKERNET gets: the palette (it draws in the game's colors, the player's palette to start), the effects, and
// done: called when it closes. It draws into the game's own frame: canvas (its taps come from it too), layout (the
// game's grid), font (the palette's), blocked (the game's menu or an overlay is up: its taps wait). render() calls
// snkPaint where a screen would draw (after the clear and the shake, before the game's cells), so the game's
// overlays, cutscenes and banners land on top of it, as on any screen.
const snkHost = () => ({ get C() { return C; }, PALETTES, CHIPS, applyPalette, mixHex, FX, get palKey() { return save.palette; }, done: snkClosed,
  canvas: cv, layout: () => L, font: bold => `${bold ? DRAW_FONT.bold : DRAW_FONT.weight} ${L.fs * DRAW_FONT.scale}px ${DRAW_FONT.family}`,
  blocked: () => TABS.away || st.shell || menuCover() || !!overlayTop(),   // (TABS.away: another tab has the game, engine/save.js)
  // its taps and keys: a layer in the game's input router (engine/input.js inputLayer), under THE SHELL and another tab
  // having the game, off while the game's menu or an overlay is up (those are the game's chain, under it). M / N
  // still mute and stop the music (not while typing in its DEV panel).
  input: h => inputLayer({ name: 'sneakernet', z: 50, on: () => st.snk && !menuCover() && !overlayTop(),
    down: h.down, move: h.move, up: h.up, cancel: h.cancel, wheel: h.wheel,
    key: (e, k) => {
      const typing = e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName);
      if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && (k === 'm' || k === 'n')) return k === 'm' ? toggleMusic() : toggleMute();   // (M music, N sound effects: engine/input.js)
      h.key(e);
    } }),
  // the meta (the merge, step 5): its save (one key, save.snk: the tree, the kit, the custom loadout), the game's REP
  // (the tree is bought with it), and its record into the game's (stats 'snk:...', its feats on THE BOARD: snkFeatsIn)
  store: { load: () => save.snk || null, save: o => { save.snk = o; persist(); } },
  rep: { have: () => save.rep || 0, spend: n => { if ((save.rep || 0) < n) return false; save.rep -= n; persist(); return true; } },
  tally: (stat, v, isBest) => isBest ? best('snk:' + stat, v) : tally('snk:' + stat, v),
  sound: k => { if (Sound[k]) Sound[k](); },   // (THE DRUM's BUY: buy / deny)
  synth: Sound.synth,   // (its own sounds, made on the game's voices and bus: sneakernet/sound.js)
  bought: (node, cost, owned) => statSnkBuy(node, cost, owned),   // (THE DRUM: the game's stats, engine/stats.js)
  // the game's callouts (engine/callouts.js: POPS's training tags, b0y's hint), lent so DIALUP's training lines and his
  // "do this" pill look the game's way, in his colors (SNEAKERNET keeps their state: holder { pop, leaving, nudge }).
  // rect: the target in cells, or null.
  // you, for the training's questions (Greg, 2026-12-01): your handle on your card's colors (engine/cutscene.js sceneYou)
  you: () => { const y = sceneYou(); return { name: y.name, fg: y.sty.fg, bg: y.sty.bg }; },
  // the training played for DIALUP's quest (its EPISODE 1 step), not as practice after (Greg, 2026-12-02: its last line
  // only names the next job then: sneakernet.js TUT_END)
  onQuest: () => fortyStep() === 'ep1',
  // the game's box frame (engine/popup.js popupBox: the title on the border, [X] at the top right), so SNEAKERNET's
  // boxes look the game's way (Greg, 2026-12-10); it draws through SNEAKERNET's own pen, in its colors
  box: (pen, x0, y0, w, h, o) => popupBox(pen, x0, y0, w, h, o),
  callout: { layout: (p, rect) => p.mini ? tutMiniLayout(p, rect, []) : tutLayout(p, rect), draw: (holder, p, now, te) => drawTutPop(holder, p, now, te),
    times: p => tutTimes(p), exitMs: p => tutExitMs(p), skip: (p, now) => tutSkip(p, now) },
  // the game's menu (its NeoN+1, top left, and Esc: Greg, 2026-11-28): the game's own, over SNEAKERNET, with its settings
  // and a way out (snkPauseLines). reduced: the game's effects setting (no shake).
  menu: () => togglePause(), reduced: () => reduced(),
  dev: () => !!(st.devAccess || EDITOR),   // (its DEV panel: only for a dev, as the game's [DEV]; Greg 2026-12-02)
  // the game's screen shake (engine/effects.js): cells wide (SNEAKERNET's sizes are in cells), ms, its style
  shake: (cells, ms, style) => shake(cells * L.cw * 16 / L.fs, ms / 1000, style),
  // THE LINE WIPE (engine/effects.js), off what's on screen now onto what's next: SNEAKERNET's floors, its LOADOUT's dive in
  wipe: () => { if (!st.lineWipe) lineWipeOut().then(() => lineWipeGo()); },
  deny: () => shakeNo(),   // (a wrong move: the game's one shake for it, data/fx.js deny)
  // the game's falling bits (engine/hud.js hpBurst, engine/effects.js explode): chars thrown off a point (px, py: the
  // canvas's), in col: SNEAKERNET's INT lost (the same as the game's INT bar), a HONEYPOT shedding its disguise
  burst: (px, py, chars, col, power = 0.35) => { if (reduced()) return; explode(chars.map(ch => ({ ch, x: px + rand(-0.3, 0.3) * L.cw, y: py + rand(-0.3, 0.3) * L.chh, col })), px, py + L.chh * 0.8, { col, power, grav: 1, life: [0.55, 0.95] }); },
});
// The game's menu while SNEAKERNET is open (engine/menus.js pauseLines): its settings, and LEAVE in place of ABANDON RUN
// (the NEON run underneath isn't what you're leaving). Leaving is SNK.stop partway (SNK.result over: false), which each
// job already takes: a corp's sneak, its breach; THE BBS, the corp itself; the training, nothing (dial in again).
function snkPauseLines() {
  const lines = [], T = (text, col = C.text) => lines.push({ text, col }), B = (text, id, onTap) => lines.push({ text, id, onTap });
  const job = typeof SNK !== 'undefined' && SNK.job, r = typeof SNK !== 'undefined' && SNK.result ? SNK.result() : null;
  T('PAUSED', C.accent);
  T(job === 'corp' ? 'SNEAKERNET: sneaking in' : job === 'crash' ? 'SNEAKERNET: SAFE MODE' : job === 'bbs' ? 'SNEAKERNET: THE BBS' : job === 'ep1' ? 'SNEAKERNET: the training' : 'SNEAKERNET', C.text);
  T(r && r.seed && !r.training && !r.bbs ? `seed ${r.seed}` : '', C.mid);
  T('');
  lines.push({ box: true, text: 'R E S U M E', id: 'resume', onTap: togglePause, minW: 22 });
  T('');
  settingRows(ln => lines.push(ln), 'p', null, { corp: false, gear: false });   // (engine/menus.js: the settings' rows)
  if (save.deck || shellDev()) B('[ SHELL ]', 'pshell', () => { togglePause(); shellOpen(); });   // (as the game's menu: how a phone opens it)
  audioLines(ln => lines.push(ln), 'p_');
  T('');
  B(st.abandonArmed ? '[ TAP AGAIN TO LEAVE ]' : '[ LEAVE SNEAKERNET ]', 'abandon', snkLeave);
  T(!st.abandonArmed ? (job === 'corp' ? (st.corp && st.corp.snkHeld ? 'leave now: back to the layer.' : 'leave now: you breach the corp instead.') : job === 'crash' ? 'leave now: you die.' : job === 'bbs' ? 'leave now: the corp itself, no account.' : job === 'ep1' ? (snkPractice ? 'leave now: back to HOW TO PLAY.' : 'leave now: dial in again from THE BOARD.') : 'back to NEON.')
    : 'gone. nothing you carried comes out.', st.abandonArmed ? C.danger : C.dim);
  return lines;
}
function snkLeave() {
  if (!st.abandonArmed) { st.abandonArmed = true; Sound.deny(); return; }
  st.pause = false; st.abandonArmed = false; st.kbFocus = null; Sound.ui();
  if (typeof SNK !== 'undefined' && SNK.on) SNK.stop(); else st.snk = false;
}
const snkPaint = () => SNK.paint(g);
// open it (seed: a run's seed, or the set ones: TRAINING, BBS; none: a new one). job: why the game sent you (a quest's:
// engine/forty.js), with onDone(result) when it closes (SNK.result: win, banned, dropped...). No job: the dev menu's.
let snkDone = null, snkT0 = 0;   // (snkT0: when it opened, for the stats' secs)
function snkOpen(seed, job = null, onDone = null, opts = {}) {   // (opts: floors, name: a corp's building, engine/snk_nodes.js)
  if (typeof SNK === 'undefined' || !SNK.boot) return false;
  if (!SNK.booted) SNK.boot(snkHost());
  if (st.snk) snkQuiet();   // (one already up: shut, its job dropped. Its onDone never came before: code review 2026-12-11 S4)
  st.snk = true; snkDone = onDone; snkT0 = Date.now();
  // A throw in its start left st.snk up and the game drawing nothing (code review): put the game back and say no,
  // so the callers' fallbacks run (a corp node plays as a corp: engine/snk_nodes.js, forty.js)
  try { SNK.start(Object.assign({ seed, job }, opts)); }
  catch (e) {
    console.error('NeoN+1: SNEAKERNET would not start', e);
    try { snkQuiet(); } catch (e2) { snkDone = null; snkT0 = 0; st.snk = false; }
    return false;
  }
  return true;
}
// Quick testing (Greg, 2026-11-27): index.html?snk=SEED opens the game straight into SNEAKERNET (?snk=TRAINING,
// ?snk=BBS: the set runs; ?snk=1: a new seed), once the game has booted
addEventListener('load', () => { const q = new URLSearchParams(location.search).get('snk'); if (q) setTimeout(() => snkOpen(q === '1' ? undefined : q), 600); });
// THE DECK's SNEAKERNET jack (engine/deck_screen.js): THE DRUM, its skill tree (sneakernet/drum.js), over the deck as
// SNEAKERNET's own screen (st.snk: the game draws nothing and takes no keys); its BACK closes it, back to the deck.
// From the deck's SNEAKERNET tour (engine/tutorial.js snkDeckTutScript), DIALUP's tour of THE DRUM comes with it: its
// words are data/tutorial.js's s_ lines (tutLine), lent so SNEAKERNET reads none of the game's globals.
function snkTree() { if (typeof SNK === 'undefined' || !SNK.boot) return; if (!SNK.booted) SNK.boot(snkHost()); Sound.ui(); st.snk = true; snkDone = null;
  SNK.openDrum(st.tut && st.tut.snkDeck ? { train: { line: id => { const l = tutLine(id); return { text: l.text || '', act: l.act || '' }; } } } : {}); }
// what THE DECK's slot shows: skills owned (save.snk), of all the tree's
const snkOwned = () => ((save.snk && save.snk.owned) || []).length;
const snkNodeCount = () => typeof SNK !== 'undefined' && SNK.treeNodeCount ? SNK.treeNodeCount() : 40;   // (sneakernet/data/trees.js: the shape)
// Its feats (sneakernet/data/feats.js) join the game's, in their own group on THE BOARD (engine/the_board.js FEAT_GROUPS 'snk'),
// counting its stats as 'snk:' + stat (host.tally). Shown once SNEAKERNET's open (or one's done).
(function snkFeatsIn() {
  if (typeof SNK === 'undefined' || !SNK.FEATS) return;
  for (const f of SNK.FEATS) { if (FEAT_BY_ID[f.id]) continue; const g = Object.assign({}, f, { group: 'snk', stat: 'snk:' + f.stat }); FEATS.push(g); FEAT_BY_ID[g.id] = g; }
})();
// it closed: the game's keys back, and its palette (SNEAKERNET may have changed it)
// Shut it with no word to its job (THE SHELL: a run thrown away or a new one started under it; engine/shell.js
// shellEndRun, engine/run.js startRun). Its result goes nowhere: a corp's sneak doesn't fall through to the breach.
function snkQuiet() { snkDone = null; snkT0 = 0; if (typeof SNK !== 'undefined' && SNK.on) SNK.stop(); st.snk = false; }
function snkClosed(result, job) {
  if (snkT0) lineWipeOut();   // (back out of a sneak (not THE DRUM): SNEAKERNET's last frame, wiped off a line at a time; engine/effects.js)
  st.snk = false; refreshPalette(); const d = snkDone; snkDone = null;
  if (snkT0) { statSnkEnd(result, job, Math.round((Date.now() - snkT0) / 1000)); snkT0 = 0; }   // (a run's end, not THE DRUM's: engine/stats.js)
  if (d) d(result);
  lineWipeGo();
}
