// NeoN+1 sneakernet/dom.js: SNEAKERNET's own markup and CSS (its dev side: the DEV panel, the SKILL TREE form, the
// floor viewer), moved out of the demo page (the merge, step 2a). It draws in the game's canvas (code review F11: its
// own canvas and the kit form are gone). SNK.boot puts them in a <div id="snk"> of its own;
// every rule is scoped to it (#snk), so none of it reaches the game. Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/dom.js', 'v16.99']);
var SNK = window.SNK = window.SNK || {};
SNK.CSS = `/* SNEAKERNET's dev side (docs/SNEAKERNET.md). It paints on the game's canvas; this root lies over it and lets taps
   through, and its dev forms take theirs. */
#snk { color-scheme: dark; }
#snk, #snk * { box-sizing: border-box; }
#snk { position: fixed; inset: 0; z-index: 50; background: transparent; pointer-events: none; overflow: hidden; }
#snk > * { pointer-events: auto; }
#snk [hidden], #snk[hidden] { display: none !important; }
#snk canvas { display: block; touch-action: none; }
/* a phone (Greg, 2026-11-24): a long press shouldn't select text (it caught the DEV button's), pop Safari's callout or
   flash a tap highlight. A light pass: the game will have its own. The dev panel's dropdowns still work. */
#snk { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
#snk button { touch-action: manipulation; }
/* the dev panel (Greg, 2026-11-23): plain form controls, folded away by its button. Two layouts, picked by devPlace():
   - beside the game (#snk.dev-side: a wide window, room on the left): both on the window's left edge.
   - a phone (no room beside): the button on the footer's right end, the panel across the map, big enough to tap.
   (16px in the dropdowns: smaller, and an iPhone zooms the page when you tap one.) */
#snk #dev-btn, #snk #dev { position: fixed; font: 16px "JetBrains Mono", Consolas, monospace; color: var(--text); z-index: 2; touch-action: manipulation; }
#snk #dev-btn { background: var(--bg); border: 1px solid var(--dim); color: var(--money); padding: 0 12px; cursor: pointer; }
#snk #dev { box-sizing: border-box; background: var(--bg); border: 1px solid var(--dim); padding: 12px; display: grid; grid-template-columns: auto 1fr; gap: 10px 12px; align-items: center; opacity: 0.96; }
#snk #dev label { color: var(--mid); }
#snk #dev .dev-row { display: flex; gap: 8px; }
#snk #dev .dev-row button { flex: 1; font: inherit; background: var(--bg); color: var(--accent); border: 1px solid var(--dim); min-height: 40px; cursor: pointer; }
#snk #dev .dev-row button:disabled { color: var(--dim); cursor: default; }
#snk.dev-side #dev .dev-row button { min-height: 0; padding: 3px 6px; }
#snk #dev select { font: inherit; background: var(--bg); color: var(--text); border: 1px solid var(--dim); padding: 4px; min-height: 40px; width: 100%; min-width: 0; }
#snk #dev input[type=checkbox] { accent-color: var(--accent); justify-self: start; width: 26px; height: 26px; margin: 0; }
#snk.dev-side #dev-btn, #snk.dev-side #dev { left: 8px; font-size: 14.4px; }
#snk.dev-side #dev-btn { top: 8px; padding: 3px 8px; }
#snk.dev-side #dev { top: 40px; max-width: calc(100vw - 16px); padding: 10px; gap: 7px 10px; }
#snk.dev-side #dev select { min-height: 0; padding: 3px; width: auto; }
#snk.dev-side #dev input[type=checkbox] { width: 17px; height: 17px; }
/* (Greg, 2026-12-02) a quest's run (SNK.job): only what still works there, clock off and show all; the rest would start
   another run under it. Not a dev in the game (host.dev): no DEV at all. */
#snk.dev-job #dev [data-free] { display: none; }
#snk:not(.dev-ok) #dev-btn, #snk:not(.dev-ok) #dev { display: none; }
/* the floor viewer: a dozen generated floors at once (to see what the generator gets wrong). Over everything. */
#snk #viewer { position: fixed; inset: 0; z-index: 3; background: var(--bg); color: var(--text); overflow: auto; font: 14px "JetBrains Mono", Consolas, monospace; }
#snk #viewer .v-bar { position: sticky; top: 0; background: var(--bg); border-bottom: 1px solid var(--dim); padding: 8px 12px; display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; }
#snk #viewer .v-bar b { color: var(--accent); font-weight: 700; }
#snk #viewer .v-note { color: var(--mid); }
#snk #viewer select, #viewer button { font: 16px "JetBrains Mono", Consolas, monospace; background: var(--bg); color: var(--accent); border: 1px solid var(--dim); min-height: 36px; padding: 2px 10px; cursor: pointer; }
#snk #viewer { display: flex; flex-direction: column; overflow: hidden; }
#snk #viewer .v-stage { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 6px; }
#snk #viewer .v-arrow { min-height: 64px; min-width: 40px; font-size: 22px; padding: 0; flex: none; }
#snk #v-cvs { display: block; touch-action: none; }
#snk #v-cap { text-align: center; color: var(--mid); padding: 0 12px 12px; }
#snk #v-cap b { color: var(--money); font-weight: 400; }
/* the SKILL TREE (batch J): a tree a block; its branches side by side; a node a button */
#snk #tree-form .t-tree { margin: 0 0 14px; }
#snk #tree-form .t-tree h3 { margin: 0 0 6px; font-size: 15px; color: var(--rep); }
#snk #tree-form .t-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
#snk #tree-form .t-node input { accent-color: var(--accent); margin: 0 4px 0 0; vertical-align: middle; }
#snk #tree-form .t-node { display: block; font: inherit; text-align: left; background: var(--bg); color: var(--mid); border: 1px solid var(--dim); padding: 6px 8px; cursor: pointer; }
#snk #tree-form .t-node.wide { grid-column: 1 / -1; }
#snk #tree-form .t-node b { display: block; font-weight: 700; }
#snk #tree-form .t-node.own { color: var(--text); border-color: var(--accent); }
#snk #tree-form .t-node.own b { color: var(--accent); }
#snk #tree-form .t-node.can { color: var(--text); border-color: var(--money); }
#snk #tree-form .t-node.can b { color: var(--bright); }
#snk #tree-form .t-node.aug { border-style: double; border-width: 3px; }
#snk #tree-form .t-node:hover, #tree-form .t-node:focus-visible { border-color: var(--money); outline: none; }
#snk #tree-form .t-tools { color: var(--mid); margin: 6px 0 0; font-size: 13px; }
/* the SKILL TREE form's box (the stations, ACTIONS and the help were these once; they're drawn in the frame now) */
#snk .devpop { position: fixed; inset: 0; z-index: 2; background: rgba(0, 0, 0, 0.6); display: flex; align-items: center; justify-content: center; padding: 12px; font: 15px/1.4 "JetBrains Mono", Consolas, monospace; color: var(--text); }
#snk .devpop .kit-box { background: var(--bg); border: 1px solid var(--dim); max-width: 560px; width: 100%; max-height: 100%; overflow: auto; padding: 14px; }
#snk .devpop h2 { margin: 0 0 2px; font-size: 16px; color: var(--bright); }
#snk .devpop .kit-note { color: var(--mid); margin: 0 0 12px; }
#snk .devpop .pop-opt { display: block; width: 100%; text-align: left; font: inherit; color: var(--text); background: var(--bg); border: 1px solid var(--dim); padding: 10px 12px; margin: 0 0 10px; cursor: pointer; touch-action: manipulation; }
#snk .devpop .pop-opt:hover, .devpop .pop-opt:focus-visible { border-color: var(--money); outline: none; }
#snk .devpop .pop-opt b { display: block; color: var(--accent); font-weight: 700; }
#snk .devpop .pop-opt span { color: var(--mid); }
#snk .devpop .kit-close { font: inherit; background: var(--bg); color: var(--mid); border: 1px solid var(--dim); padding: 6px 14px; min-height: 40px; cursor: pointer; }
#snk .devpop .legend { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 4px 12px; margin: 0 0 12px; }
#snk .devpop .legend i { font-style: normal; display: inline-block; min-width: 1.4em; text-align: center; margin-right: 6px; }
#snk .devpop h3 { margin: 12px 0 4px; font-size: 15px; color: var(--bright); }
#snk .devpop p { margin: 0 0 8px; }
`;
SNK.HTML = `<button id="dev-btn" type="button" title="the dev panel">DEV</button>
<!-- THE SKILL TREE (batch J): a dev form. The game's screen: docs/mockups/skilltree_ui.html -->
<div id="tree-form" class="devpop" hidden>
  <div class="kit-box"><h2>SKILL TREE</h2><p class="kit-note" id="tree-rep"></p><div id="tree-list"></div>
    <button class="kit-close" id="tree-close" type="button">CLOSE</button></div>
</div>
<div id="viewer" hidden>
  <div class="v-bar">
    <b id="v-title">FLOOR VIEWER</b>
    <select id="v-floor"></select>
    <select id="v-bld" title="the building type (AUTO: the seed picks)"></select>
    <select id="v-count" title="how many of the room (AUTO: as many as fit)" hidden><option value="auto">AUTO</option><option value="1">1</option><option value="2">2</option><option value="4">4</option><option value="6">6</option><option value="9">9</option></select>
    <button id="v-reroll" type="button" title="a new seed for this floor (R)">REROLL</button>
    <button id="v-labels" type="button" title="the rooms' labels, on or off (L)">LABELS ON</button>
    <button id="v-play" type="button">PLAY IT</button>
    <button id="v-close" type="button">CLOSE</button>
  </div>
  <div class="v-stage">
    <button id="v-prev" class="v-arrow" type="button" title="the floor before (left arrow, or swipe right)">◄</button>
    <canvas id="v-cvs"></canvas>
    <button id="v-next" class="v-arrow" type="button" title="the next floor (right arrow, or swipe left)">►</button>
  </div>
  <div id="v-cap"></div>
</div>
<div id="dev" hidden>
  <label for="dev-pal" data-free>palette</label><select id="dev-pal" data-free></select>
  <label for="dev-ui" data-free>controls</label><select id="dev-ui" data-free></select>
  <label for="dev-bld" data-free>building</label><select id="dev-bld" data-free></select>
  <label for="dev-floor" data-free>floor</label><select id="dev-floor" data-free></select>
  <span data-free></span><span class="dev-row" data-free><button id="dev-up" type="button">▲ UP</button><button id="dev-down" type="button">▼ DOWN</button></span>
  <label for="dev-timed" data-free>timed</label><input id="dev-timed" type="checkbox" data-free>
  <label for="dev-clock">clock off</label><input id="dev-clock" type="checkbox">
  <label for="dev-reveal">show all</label><input id="dev-reveal" type="checkbox">
  <span data-free></span><span class="dev-row" data-free><button id="dev-viewer" type="button">FLOOR VIEWER</button></span>
  <span data-free></span><span class="dev-row" data-free><button id="dev-tree" type="button">SKILL TREE</button><button id="dev-treeclear" type="button">RESET TREE</button></span>
  <span data-free></span><span class="dev-row" data-free><button id="dev-ep1" type="button">TRAINING</button><button id="dev-bbs" type="button">THE BBS</button></span>
  <span></span><span class="dev-row"><button id="dev-exit" type="button">EXIT TO NEON</button></span>
</div>
`;
