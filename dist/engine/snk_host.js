// NeoN+1 engine/snk_host.js: the game's side of SNEAKERNET's seam (docs/SNEAKERNET.md "The merge plan"). SNEAKERNET
// lives in dist/sneakernet/ (one global, SNK) and takes from the game only what this host gives it. While it's open,
// st.snk is set: the game draws no screen of its own (engine/scene.js), SNEAKERNET paints in the game's frame instead
// (engine/render.js snkPaint), and the game's keys and taps stand down (engine/input.js, engine/shell.js) unless one of
// the game's overlays or its menu is up.
// Loads after the sneakernet/ files.
'use strict';
NEON_FILES.push(['engine/snk_host.js', 'v16.02']);

// what SNEAKERNET gets: the palette (it draws in the game's colors, the player's palette to start), the effects, and
// done: called when it closes. It draws into the game's own frame: canvas (its taps come from it too), layout (the
// game's grid), font (the palette's), blocked (the game's menu or an overlay is up: its taps wait). render() calls
// snkPaint where a screen would draw (after the clear and the shake, before the game's cells), so the game's
// overlays, cutscenes and banners land on top of it, as on any screen.
const snkHost = () => ({ get C() { return C; }, PALETTES, CHIPS, applyPalette, mixHex, FX, get palKey() { return save.palette; }, done: snkClosed,
  canvas: cv, layout: () => L, font: bold => `${bold ? DRAW_FONT.bold : DRAW_FONT.weight} ${L.fs * DRAW_FONT.scale}px ${DRAW_FONT.family}`,
  blocked: () => menuCover() || !!overlayTop() });
const snkPaint = () => SNK.paint(g);
// open it (seed: a run's seed, or the set ones: TRAINING, BBS; none: a new one). job: why the game sent you (a quest's:
// engine/forty.js), with onDone(result) when it closes (SNK.result: win, banned, dropped...). No job: the dev menu's.
let snkDone = null;
function snkOpen(seed, job = null, onDone = null, opts = {}) {   // (opts: floors, name: a corp's building, engine/snk_nodes.js)
  if (typeof SNK === 'undefined' || !SNK.boot) return false;
  if (!SNK.booted) SNK.boot(snkHost());
  st.snk = true; snkDone = onDone;
  SNK.start(Object.assign({ seed, job }, opts));
  return true;
}
// Quick testing (Greg, 2026-11-27): index.html?snk=SEED opens the game straight into SNEAKERNET (?snk=TRAINING,
// ?snk=BBS: the set runs; ?snk=1: a new seed), once the game has booted
addEventListener('load', () => { const q = new URLSearchParams(location.search).get('snk'); if (q) setTimeout(() => snkOpen(q === '1' ? undefined : q), 600); });
// it closed: the game's keys back, and its palette (SNEAKERNET may have changed it)
function snkClosed(result) { st.snk = false; refreshPalette(); const d = snkDone; snkDone = null; if (d) d(result); }
