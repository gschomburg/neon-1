// NeoN+1 engine/snk_host.js: the game's side of SNEAKERNET's seam (docs/SNEAKERNET.md "The merge plan"). SNEAKERNET
// lives in dist/sneakernet/ (one global, SNK) and takes from the game only what this host gives it. While it's open,
// st.snk is set: the game's keys stand down (engine/input.js, engine/shell.js) and its own root covers the screen.
// Loads after the sneakernet/ files.
'use strict';
NEON_FILES.push(['engine/snk_host.js', 'v16.02']);

// what SNEAKERNET gets: the palette (it draws in the game's colors, the player's palette to start), the effects, and
// done: called when it closes
const snkHost = () => ({ get C() { return C; }, PALETTES, CHIPS, applyPalette, mixHex, FX, get palKey() { return save.palette; }, done: snkClosed });
// open it (seed: a run's seed, or the set ones: TRAINING, BBS; none: a new one). For now from the dev menu only.
function snkOpen(seed) {
  if (typeof SNK === 'undefined' || !SNK.boot) return;
  if (!SNK.booted) SNK.boot(snkHost());
  st.snk = true;
  SNK.start({ seed });
}
// it closed: the game's keys back, and its palette (SNEAKERNET may have changed it)
function snkClosed() { st.snk = false; refreshPalette(); }
