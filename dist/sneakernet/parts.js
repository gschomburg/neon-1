// NeoN+1 sneakernet/parts.js: how sneakernet.js and the parts split out of it share one set of names (code review F6).
// sneakernet.js makes one object, K, at the end of boot: its values (GAME, C, MAP_Y...), its functions by name, and
// get / set pairs for its changing lets (SCR, SCREEN, hits, L, g, helpOpen, MOUSE...). Each part is
// SNK.makeX(K): it takes values and main's functions straight from K, and functions from other parts through
// PARTS.late (made in any order: the name is looked up when it's called). The parts' names go back on K (PARTS.add).
// The run, S, is the one let a part keeps its own copy of (hot code reads it a lot): a part that needs it returns
// setRun(s), and sneakernet.js newRun (the one place S is assigned) calls PARTS.setRun, which tells them all.
// Loads before the parts and sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/parts.js', 'v17.00']);
var SNK = window.SNK = window.SNK || {};

SNK.makeParts = (K) => {
  const runs = [];
  return {
    // late.x(...a): K.x(...a), looked up at the call (a part made later is there by then)
    late: new Proxy({}, { get: (o, n) => (...a) => K[n](...a) }),
    // a part's names onto K (a getter it gives stays a getter: input.js's K.ui, K.G); its setRun into the list newRun tells
    add(p) { const d = Object.getOwnPropertyDescriptors(p); if (d.setRun) runs.push(p.setRun); delete d.setRun; Object.defineProperties(K, d); return p; },
    setRun(s) { for (const f of runs) f(s); },
  };
};
