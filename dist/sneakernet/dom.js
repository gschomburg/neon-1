// NeoN+1 sneakernet/dom.js: SNEAKERNET's own markup and CSS (the canvas, the dev forms, the popups, the dev panel, the
// floor viewer), moved out of the demo page (the merge, step 2a). SNK.boot puts them in a <div id="snk"> of its own;
// every rule is scoped to it (#snk), so none of it reaches the game. Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/dom.js', 'v16.02']);
var SNK = window.SNK = window.SNK || {};
SNK.CSS = `/* SNEAKERNET, a playable demo (Greg, 2026-11-23): not the game. Lives in dist/lab/ (uploaded with the game, not linked
   from it) so it can load the game's palettes (data/palettes.js, engine/core.js) and effects (engine/fx.js); nothing else. The real screen: the
   game's 36 x 38 grid (docs/LAYOUT.md), the 23 board rows are the floor, the tray rows hold the d-pad. Floors: F1 is
   generated, or 1 run in 4 THE RING (its rings fixed, what's in them from the seed); F2 and F3 come from the seed (rooms, halls, ducts). Turn based: you step, they step. Notes:
   docs/SNEAKERNET.md; the mockups: sneakernet.html, sneakernet_v2.html. */
#snk { color-scheme: dark; }
#snk, #snk * { box-sizing: border-box; }
#snk { position: fixed; inset: 0; z-index: 50; background: var(--bg, #06090a); overflow: hidden; }
#snk[hidden] { display: none; }
/* hosted (in the game): it paints on the game's canvas, so its own is hidden, and the root lets taps through to it;
   its dev forms and popups (HTML, till the real screens) still take theirs */
#snk.hosted { background: transparent; pointer-events: none; }
#snk.hosted > * { pointer-events: auto; }
#snk.hosted #cv { display: none; }
/* modal: a form by itself over the game (the SKILL TREE from THE DECK: SNK.openTree): the root takes the taps, dimmed */
#snk.hosted.modal { pointer-events: auto; background: rgba(0, 0, 0, 0.6); }
#snk canvas { display: block; touch-action: none; }
/* a phone (Greg, 2026-11-24): a long press shouldn't select text (it caught the DEV button's), pop Safari's callout or
   flash a tap highlight. A light pass: the game will have its own. The dev panel's dropdowns still work. */
#snk { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
#snk button { touch-action: manipulation; }
/* the dev panel (Greg, 2026-11-23): plain form controls, folded away by its button. Two layouts, picked by devPlace():
   - beside the game (#snk.dev-side: a wide window, room on the left): both on the window's left edge.
   - a phone (no room beside): the button on the footer's right end, the panel across the map, big enough to tap.
   (16px in the dropdowns: smaller, and an iPhone zooms the page when you tap one.) */
#dev-btn, #dev { position: fixed; font: 16px "JetBrains Mono", Consolas, monospace; color: var(--text); z-index: 2; touch-action: manipulation; }
#dev-btn { background: var(--bg); border: 1px solid var(--dim); color: var(--money); padding: 0 12px; cursor: pointer; }
#dev { box-sizing: border-box; background: var(--bg); border: 1px solid var(--dim); padding: 12px; display: grid; grid-template-columns: auto 1fr; gap: 10px 12px; align-items: center; opacity: 0.96; }
#dev label { color: var(--mid); }
#dev .dev-row { display: flex; gap: 8px; }
#dev .dev-row button { flex: 1; font: inherit; background: var(--bg); color: var(--accent); border: 1px solid var(--dim); min-height: 40px; cursor: pointer; }
#dev .dev-row button:disabled { color: var(--dim); cursor: default; }
#snk.dev-side #dev .dev-row button { min-height: 0; padding: 3px 6px; }
#dev select { font: inherit; background: var(--bg); color: var(--text); border: 1px solid var(--dim); padding: 4px; min-height: 40px; width: 100%; min-width: 0; }
#dev input[type=checkbox] { accent-color: var(--accent); justify-self: start; width: 26px; height: 26px; margin: 0; }
#snk.dev-side #dev-btn, #snk.dev-side #dev { left: 8px; font-size: 14.4px; }
#snk.dev-side #dev-btn { top: 8px; padding: 3px 8px; }
#snk.dev-side #dev { top: 40px; max-width: calc(100vw - 16px); padding: 10px; gap: 7px 10px; }
#snk.dev-side #dev select { min-height: 0; padding: 3px; width: auto; }
#snk.dev-side #dev input[type=checkbox] { width: 17px; height: 17px; }
/* the floor viewer: a dozen generated floors at once (to see what the generator gets wrong). Over everything. */
#viewer { position: fixed; inset: 0; z-index: 3; background: var(--bg); color: var(--text); overflow: auto; font: 14px "JetBrains Mono", Consolas, monospace; }
#viewer .v-bar { position: sticky; top: 0; background: var(--bg); border-bottom: 1px solid var(--dim); padding: 8px 12px; display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; }
#viewer .v-bar b { color: var(--accent); font-weight: 700; }
#viewer .v-note { color: var(--mid); }
#viewer select, #viewer button { font: 16px "JetBrains Mono", Consolas, monospace; background: var(--bg); color: var(--accent); border: 1px solid var(--dim); min-height: 36px; padding: 2px 10px; cursor: pointer; }
#viewer { display: flex; flex-direction: column; overflow: hidden; }
#viewer .v-stage { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 6px; }
#viewer .v-arrow { min-height: 64px; min-width: 40px; font-size: 22px; padding: 0; flex: none; }
#v-cvs { display: block; touch-action: none; }
#v-cap { text-align: center; color: var(--mid); padding: 0 12px 12px; }
#v-cap b { color: var(--money); font-weight: 400; }
/* the LOADOUT form (Greg, 2026-11-24): a dev form, not the game's grid. The game gets its own screen for this later,
   so it's plain HTML: any length of text, and it scrolls. Over everything but the viewer. */
#kit-form { position: fixed; inset: 0; z-index: 2; background: rgba(0, 0, 0, 0.6); display: flex; align-items: center; justify-content: center; padding: 12px; font: 15px/1.4 "JetBrains Mono", Consolas, monospace; color: var(--text); }
#kit-form .kit-box { background: var(--bg); border: 1px solid var(--dim); max-width: 560px; width: 100%; max-height: 100%; overflow: auto; padding: 14px; }
#kit-form h2 { margin: 0 0 2px; font-size: 16px; color: var(--bright); }
#kit-form .kit-note { color: var(--mid); margin: 0 0 12px; }
#kit-form .kit { display: block; width: 100%; text-align: left; font: inherit; color: var(--text); background: var(--bg); border: 1px solid var(--dim); padding: 10px 12px; margin: 0 0 10px; cursor: pointer; touch-action: manipulation; }
#kit-form .kit.on { border-color: var(--accent); }
#kit-form .kit:hover, #kit-form .kit:focus-visible { border-color: var(--money); outline: none; }
#kit-form .kit-name { display: block; color: var(--accent); font-weight: 700; margin-bottom: 4px; }
#kit-form .kit-pass b, #kit-form li b { color: var(--money); font-weight: 400; }
#kit-form ul { margin: 6px 0 0; padding-left: 18px; color: var(--mid); }
#kit-form li { margin-top: 4px; }
#kit-form i { color: var(--dim); font-style: normal; }
#kit-form .kit-tabs { display: flex; gap: 8px; margin: 0 0 12px; }
#kit-form .kit-tabs button { flex: 1; font: inherit; background: var(--bg); color: var(--mid); border: 1px solid var(--dim); min-height: 40px; cursor: pointer; }
#kit-form .kit-tabs button.on { color: var(--accent); border-color: var(--accent); }
#kit-custom label { display: block; color: var(--mid); margin-top: 10px; }
#kit-custom select { font: 16px "JetBrains Mono", Consolas, monospace; background: var(--bg); color: var(--text); border: 1px solid var(--dim); padding: 4px; min-height: 40px; width: 100%; margin-top: 4px; }
#kit-custom .kc-d { margin: 6px 0 0; color: var(--mid); }
#kit-custom .kc-d b { color: var(--money); font-weight: 400; }
#kit-custom .kc-sum { color: var(--text); margin: 14px 0 10px; }
#kit-form .kit-use { font: inherit; background: var(--bg); color: var(--accent); border: 1px solid var(--accent); padding: 6px 14px; min-height: 44px; width: 100%; margin-bottom: 10px; cursor: pointer; }
/* the SKILL TREE (batch J): a tree a block; its branches side by side; a node a button */
#tree-form .t-tree { margin: 0 0 14px; }
#tree-form .t-tree h3 { margin: 0 0 6px; font-size: 15px; color: var(--rep); }
#tree-form .t-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
#tree-form .t-node input { accent-color: var(--accent); margin: 0 4px 0 0; vertical-align: middle; }
#tree-form .t-node { display: block; font: inherit; text-align: left; background: var(--bg); color: var(--mid); border: 1px solid var(--dim); padding: 6px 8px; cursor: pointer; }
#tree-form .t-node.wide { grid-column: 1 / -1; }
#tree-form .t-node b { display: block; font-weight: 700; }
#tree-form .t-node.own { color: var(--text); border-color: var(--accent); }
#tree-form .t-node.own b { color: var(--accent); }
#tree-form .t-node.can { color: var(--text); border-color: var(--money); }
#tree-form .t-node.can b { color: var(--bright); }
#tree-form .t-node.aug { border-style: double; border-width: 3px; }
#tree-form .t-node:hover, #tree-form .t-node:focus-visible { border-color: var(--money); outline: none; }
#tree-form .t-tools { color: var(--mid); margin: 6px 0 0; font-size: 13px; }
#kit-form .kit-close { font: inherit; background: var(--bg); color: var(--mid); border: 1px solid var(--dim); padding: 6px 14px; min-height: 40px; cursor: pointer; }
/* every other popup too (Greg, 2026-11-24): stations, ACTIONS, the help. Dev forms, not the grid, while what's in
   them settles; the game's own UI later. Same look as the LOADOUT form. */
.devpop { position: fixed; inset: 0; z-index: 2; background: rgba(0, 0, 0, 0.6); display: flex; align-items: center; justify-content: center; padding: 12px; font: 15px/1.4 "JetBrains Mono", Consolas, monospace; color: var(--text); }
/* a blocked tap or key (deny): the popup's box shakes, as the screen does */
@keyframes deny-shake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 40% { transform: translateX(6px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(2px); } }
.devpop .kit-box.denied { animation: deny-shake 0.3s; }
.devpop .kit-box { background: var(--bg); border: 1px solid var(--dim); max-width: 560px; width: 100%; max-height: 100%; overflow: auto; padding: 14px; }
.devpop h2 { margin: 0 0 2px; font-size: 16px; color: var(--bright); }
.devpop .kit-note { color: var(--mid); margin: 0 0 12px; }
.devpop .pop-opt { display: block; width: 100%; text-align: left; font: inherit; color: var(--text); background: var(--bg); border: 1px solid var(--dim); padding: 10px 12px; margin: 0 0 10px; cursor: pointer; touch-action: manipulation; }
.devpop .pop-opt:hover, .devpop .pop-opt:focus-visible { border-color: var(--money); outline: none; }
.devpop .pop-opt b { display: block; color: var(--accent); font-weight: 700; }
.devpop .pop-opt span { color: var(--mid); }
.devpop .kit-close { font: inherit; background: var(--bg); color: var(--mid); border: 1px solid var(--dim); padding: 6px 14px; min-height: 40px; cursor: pointer; }
.devpop .legend { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 4px 12px; margin: 0 0 12px; }
.devpop .legend i { font-style: normal; display: inline-block; min-width: 1.4em; text-align: center; margin-right: 6px; }
.devpop h3 { margin: 12px 0 4px; font-size: 15px; color: var(--bright); }
.devpop p { margin: 0 0 8px; }
[hidden] { display: none !important; }
/* the training's task line: small, over the top of the map, blocking nothing (syncTask) */
#pop-line { white-space: pre-line; }   /* (DIALUP's lines: a blank line between thoughts) */
#tut-task { position: fixed; z-index: 4; box-sizing: border-box; padding: 4px 8px; pointer-events: none; font: 13px/1.35 "JetBrains Mono", Consolas, monospace; color: var(--money); background: rgba(0, 0, 0, 0.78); border: 1px solid var(--money); }
`;
SNK.HTML = `<canvas id="cv"></canvas>
<button id="dev-btn" type="button" title="the dev panel">DEV</button>
<div id="tut-task" hidden></div>
<div id="pop" class="devpop" hidden>
  <div class="kit-box"><h2 id="pop-title"></h2><p class="kit-note" id="pop-line"></p><div id="pop-opts"></div>
    <button class="kit-close" id="pop-close" type="button">CLOSE</button></div>
</div>
<div id="help-pop" class="devpop" hidden>
  <div class="kit-box"><h2>WHAT YOU SEE</h2><div class="legend" id="help-legend"></div><p class="kit-note">* hide behind it. ** hide in it.</p>
    <h3 id="help-ui"></h3><p id="help-hint"></p>
    <p class="kit-note">keys: wasd/arrows step, space waits, enter: actions, 1-4 tools, ? help.</p>
    <button class="kit-close" id="help-close" type="button">GOT IT</button></div>
</div>
<div id="kit-form" hidden>
  <div class="kit-box">
    <h2>LOADOUT</h2>
    <p class="kit-note">your skills are always on; a kit adds an augment, lends you skills and gives tools. <button type="button" id="kit-tree" class="kit-close">SKILL TREE</button></p>
    <div class="kit-tabs"><button type="button" id="kt-pre" data-tab="pre">PREDEFINED</button><button type="button" id="kt-custom" data-tab="custom">CUSTOM</button></div>
    <div id="kit-list"></div>
    <div id="kit-custom" hidden>
      <p class="kit-note" id="kc-note">your skills are always on. 2 augments, 2 tool slots (the same tool in both: twice as many).</p>
      <label for="kc-p0">AUGMENT 1</label><select id="kc-p0"></select><p class="kc-d" id="kc-p0-d"></p>
      <label for="kc-p1">AUGMENT 2</label><select id="kc-p1"></select><p class="kc-d" id="kc-p1-d"></p>
      <label for="kc-g0">TOOL 1</label><select id="kc-g0"></select><p class="kc-d" id="kc-g0-d"></p>
      <label for="kc-g1">TOOL 2</label><select id="kc-g1"></select><p class="kc-d" id="kc-g1-d"></p>
      <p class="kc-sum" id="kc-sum"></p>
      <button class="kit-use" id="kc-use" type="button">GO IN WITH THIS</button>
    </div>
    <button class="kit-close" id="kit-close" type="button">KEEP</button>
  </div>
</div>
<!-- THE SKILL TREE (batch J): a dev form, as the LOADOUT. The game's screen: docs/mockups/skilltree_ui.html -->
<div id="tree-form" class="devpop" hidden>
  <div class="kit-box"><h2>SKILL TREE</h2><p class="kit-note" id="tree-rep"></p><div id="tree-list"></div>
    <button class="kit-close" id="tree-close" type="button">CLOSE</button></div>
</div>
<div id="viewer" hidden>
  <div class="v-bar">
    <b id="v-title">FLOOR VIEWER</b>
    <select id="v-floor"><option value="1">F1 THE LOBBY</option><option value="2">F2 THE STACKS</option><option value="3">F3 THE VAULT</option><option value="4">THE ROOF</option>
      <option value="ep1a">TRAINING: F1 THE LOBBY</option><option value="ep1b">TRAINING: F2 THE FILE AREAS</option><option value="mall">THE BBS: F1 THE MALL</option><option value="office">THE BBS: F2 THE BACK OFFICE</option></select>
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
  <label for="dev-pal">palette</label><select id="dev-pal"></select>
  <label for="dev-ui">controls</label><select id="dev-ui"></select>
  <label for="dev-bld">building</label><select id="dev-bld"></select>
  <label for="dev-floor">floor</label><select id="dev-floor"></select>
  <span></span><span class="dev-row"><button id="dev-up" type="button">▲ UP</button><button id="dev-down" type="button">▼ DOWN</button></span>
  <label for="dev-timed">timed</label><input id="dev-timed" type="checkbox">
  <label for="dev-clock">clock off</label><input id="dev-clock" type="checkbox">
  <label for="dev-reveal">show all</label><input id="dev-reveal" type="checkbox">
  <span></span><span class="dev-row"><button id="dev-viewer" type="button">FLOOR VIEWER</button></span>
  <span></span><span class="dev-row"><button id="dev-tree" type="button">SKILL TREE</button><button id="dev-treeclear" type="button">RESET TREE</button></span>
  <span></span><span class="dev-row"><button id="dev-ep1" type="button">TRAINING</button><button id="dev-bbs" type="button">THE BBS</button></span>
  <span></span><span class="dev-row"><button id="dev-exit" type="button" hidden>EXIT TO NEON</button></span>
</div>
`;
