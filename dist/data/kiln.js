// NeoN+1 data/kiln.js: THE KILN's numbers, its shape and its recipes (THE WHEEL: docs/KILN.md, from the mockup
// docs/mockups/kiln_wheel_v1.html, where they were tuned). Its rules are engine/kiln.js, its screen engine/kiln_view.js;
// the node, the save's fill and the craft are engine/wall.js. A number to tune: change it here.
'use strict';
NEON_FILES.push(['data/kiln.js', 'v17.00']);

const KILN = {
  // THE WHEEL's shape (Greg, 2026-12-10: BELTS; the mockup also had CRUMPLE and RIBBON: engine/kiln.js kwMesh)
  shape: 'BELTS',
  // BELTS are geared: each belt turns its own way at a share of the wheel's turn, from the bottom
  gear: [1, -1.4, 0.7, -0.9, 1.25, -0.6, 1.1],
  // the projection: eye distance, x and y scale, tilt (radians), and the wheel's base row up from the machine's
  // bottom row (the mockup: rows 4-22, its base row 17)
  view: { d: 8, kx: 76, ky: 37.5, tilt: 0.42, base: 5 },
  // the spin: its idle speed and while it fires (radians a second), how fast it eases back to that, a drag's turn
  // per cell, a flick's top speed, an arrow key's turn
  spin: { idle: 0.55, fire: 2.4, ease: 0.8, drag: 0.09, flick: 7, arrow: 0.6 },
  see: 0.25,   // a spot faces you enough to read (and fill) above this; 2x2 above big
  big: 0.8,
  fly: 420,   // ms: a letter's flight from its key to its spot
  fire: { grow: 0.7, sink0: 0.4, sinkT: 1.8, drop: 18, rise0: 2.5, riseT: 1.1, hold: 0.6, r: 1.45 },   // FIRE's beats (s); r: the base's radius
  takeIn: 0.9,   // s after FIRE's part has risen till THE TAKE screen's lines come in
  // the lasers, two a side (Greg, 2026-12-10), in rows up from the wheel's base row; a weld comes from the nearer
  guns: [9, 2],
  touchUp: [1.6, 2.5],   // the lasers' touch-ups on lit patches (the machine's busywork): every [0] s, plus up to [1] s more
  // its own colors (the DIVINE red's: engine/core.js CHIPS.divine; the empty spots: engine/bench.js BENCH_DIVINE_LOOK)
  look: {
    clay: { light: '#c98a58', mid: '#9a5a34', dark: '#5a2a14' },
    hot: { red: '#ff3b3b', orange: '#ff8a4a', yellow: '#ffd84a', white: '#fff3c4' },
    lit: '#5a1016', touch: '#ff9090', ink: '#1a0504',
  },
};

// The recipes: what goes in, the pot's profile (radius by height), its bands of spots (bottom up) and height, and what
// comes out: its outline, its name in it (label: [text, x, y]) and a couple of lines about it (THE TAKE screen,
// like an item in a store). Only the NPU for now (docs/KILN.md "Later recipes"). A recipe may ask for any letter.
const KILN_RECIPES = {
  NPU: {
    name: 'NPU', counts: { G: 9, '0': 9, D: 9 }, seed: 9,
    pot: { prof: [[0, 0.62], [0.12, 0.95], [0.32, 1.15], [0.55, 0.98], [0.75, 0.6], [0.9, 0.48], [1, 0.64]], bands: [4, 6, 7, 6, 4], h: 2.3 },
    label: ['G0D', 10, 4],
    art: [
      '      .---------.      ',
      '     /     |     \\     ',
      '    /    -----    \\    ',
      '   /               \\   ',
      '  {--~---     ---~--}  ',
      '   \\               /   ',
      '    \\    -----    /    ',
      '     \\     |     /     ',
      "      '---------'      ",
    ],
  },
};

// ---------------- TH3 W4LL's map art ----------------
// (engine/wall.js draws them: wallArtOf, wallArtBox)
// The art nodes (placeholders: Greg draws them in asXii when he likes). top: the art's first row, from the node's row.
// name: the row the node's name is on (the > < marks go there).
const WALL_ART = {
  kiln: { top: -3, name: 2, lines: [
    '  )  (  )  ',
    ' _|_____|_ ',
    '|  .:::.  |',
    '| [KILN ] |',
    "'========='",
  ] },
  ashlar: { top: 0, name: 3, lines: [
    '|__|__/\\__|__|',
    '__|__/  \\__|__',
    '|__|/____\\|__|',
    '  A S H L A R ',
  ] },
};
