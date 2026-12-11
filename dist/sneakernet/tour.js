// NeoN+1 sneakernet/tour.js: THE DRUM's tour (Greg, 2026-12-06), split out of sneakernet.js (code review F6). The deck's
// SNEAKERNET tour (engine/tutorial.js snkDeckTutScript) has you tap SKILL TREE, and DIALUP carries on in here: turn the
// drum, the trees' themes, skills, augments, then TOOLS, then BACK to the deck (where he signs off). The words are the
// game's (data/tutorial.js, the s_ lines: opts.train.line(id) gives { text, act }). A step with text: his line,
// pointing at `at` (in cells); a tap or a key: on. One with `done`: his "do this" pill (act) on the line over the card,
// and the drum answers as ever; done: on. Drawn with the game's callouts, as the training's (coDraw).
// SNK.makeTour(K) (sneakernet/parts.js) gives { start(line), stop(), step(), said(), lineUp(), on(), draw(now), busy() }.
// From K: GAME (its callouts, GAME.callout, read at each draw), DIALUP_CALLOUT (box.js), and SCR (THE DRUM's screen).
// Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/tour.js', 'v16.98']);
var SNK = window.SNK = window.SNK || {};

SNK.makeTour = (K) => {
  const { GAME, DIALUP_CALLOUT } = K;
  const tree = () => { const s = K.SCR; return s && s.tree; };
  const DRUM_TOUR = [
    { id: 's_drum', at: { sx: 21, sy: 3, w: 14, h: 1 } },   // (the trees' names, up top: the two on the right)
    { id: 's_turn', done: () => tree() !== DT.tree0 },
    { id: 's_themes', at: { sx: 1, sy: 28, w: 34, h: 1 } },   // (the tree's card)
    { id: 's_skills' }, { id: 's_augs' }, { id: 's_term' },
    { id: 's_totools', done: () => K.SCR.tab === 'tools', at: { sx: 19, sy: 1, w: 9, h: 1 } },   // (drum.js draw: [ TOOLS ])
    { id: 's_tools' },
    { id: 's_back', done: () => false, at: { sx: 0, sy: 0, w: 8, h: 1 } },   // (BACK: SNK.stop ends the tour with the drum)
  ];
  let DT = null;   // { line, i, said (its text is done), tree0 }
  const DRUM_CO_ROW = 26;   // (his pill: on THE DRUM's "drag to turn" row (sneakernet/drum.js draw), which says the same; not over the card)
  const DCO = { pop: null, leaving: null, nudge: 0, src: null };   // (its callouts' holder, as CO)
  const step = () => DT && DRUM_TOUR[DT.i];
  const lineUp = () => { const s = step(); return !!(s && !DT.said && DT.line(s.id).text); };
  function next() {   // on to the next step (or the next half of this one: its line said, now its task)
    const s = step();
    if (s && !DT.said && s.done && DT.line(s.id).text) { DT.said = true; DT.tree0 = tree(); return; }
    DT.i++; DT.said = false;
    if (!step()) { DT = null; return; }
    DT.tree0 = tree();
    if (!DT.line(step().id).text) DT.said = true;   // (a task with no line: straight to its pill)
  }
  function draw(now) {
    const CA = GAME.callout; if (!CA) return;
    if (DT && DT.said && step().done && step().done()) next();
    const s = step(), line = s && !DT.said, src = s ? s.id + (line ? ':line' : ':task') : null;
    if (src !== DCO.src) {
      if (DCO.pop && DCO.pop.lay) DCO.leaving = { pop: DCO.pop, t0: now };
      const l = s && DT.line(s.id);
      DCO.pop = !s ? null : line ? Object.assign({ t0: now, ok: true, text: l.text }, DIALUP_CALLOUT) : Object.assign({ t0: now, mini: true, act: l.act || '', row: DRUM_CO_ROW }, DIALUP_CALLOUT);
      DCO.src = src;
    }
    if (DCO.leaving) { const te = now - DCO.leaving.t0; if (te > CA.exitMs(DCO.leaving.pop)) DCO.leaving = null; else CA.draw(DCO, DCO.leaving.pop, now, te); }
    if (DCO.pop) { const a = s && s.at; DCO.pop.lay = CA.layout(DCO.pop, DCO.pop.mini || !a ? null : { x: a.sx, y: a.sy, w: a.w, h: a.h }); CA.draw(DCO, DCO.pop, now, -1); }
  }
  function on() {   // a tap or a key on his line: the whole line first (still coming in), then on
    const p = DCO.pop, CA = GAME.callout;
    if (p && CA && p.lay) { const now = performance.now(); if (CA.skip(p, now)) return; if (now - p.t0 - CA.times(p).done < 250) return; }
    next();
  }
  return {
    start(line) { DT = line ? { line, i: -1 } : null; if (DT) next(); },
    stop() { DT = null; DCO.pop = null; DCO.leaving = null; DCO.src = null; },
    step, lineUp, on, draw,
    said: () => !!(DT && DT.said),
    busy: () => !!(DT || DCO.pop || DCO.leaving),   // (anything of his still on screen)
  };
};
