// NeoN+1 engine/snk_nodes.js: SNEAKERNET in a run (docs/SNEAKERNET.md "The merge plan" step 4). Once DIALUP's client is
// registered (NEW USER: save.snkOpen, engine/forty.js), about 1 corp in 4 has a way in by SNEAKERNET: a ▼ by it on
// the map, and [ SNEAK ] beside [ BREACH ] on its card (engine/mapview.js). SNEAK plays that corp's building in
// SNEAKERNET (engine/snk_host.js snkOpen, a job), its floors by the corp's level. Then (SNK.result):
//   the payload out: the corp counts as beaten (its reward screen), the CR you carried out, and bonus REP (SNK_NODE.rep:
//     more for your own door, more for not being seen), cashed out with the run's REP as ever
//   out without it: the CR you carried out, then the corp, as it is
//   caught (traced, fell...): nothing out, and the corp, +1 ICE a layer: they're awake (run.snkWary: engine/run.js corpPlan)
// What goes in is a stand-in (a sock puppet): its INT isn't yours, and getting caught never ends your run.
// Loads after engine/snk_host.js.
'use strict';
NEON_FILES.push(['engine/snk_nodes.js', 'v16.63']);

// odds: a corp's chance of a way in (never a sector boss); floors: by corp level (LV1-5; Greg, 2026-11-28);
// rep: the bonus for the payload out (door: your own door or THE ROOF, else another way out; ghost: never seen; quiet:
// seen 1-2 times). (The training's lines say so: sneakernet/sneakernet.js TUT 'out'.)
const SNK_NODE = { odds: 0.25, floors: [2, 2, 3, 3, 4], rep: { door: 8, other: 4, ghost: 4, quiet: 2 } };
const snkFloors = n => SNK_NODE.floors[Math.max(0, Math.min(4, (corpDef(n.corp).level || 1) - 1))];

// ---------------- The map ----------------
// A new sector (engine/map.js addSector): its corps get a way in, by the seed. Not a test or quest seed, not
// multiplayer, not THE BBS's corp.
function snkMark(nodes, seed, s) {
  if (!save.snkOpen || st.mp || testSeed(seed) || questSeed(seed)) return;
  for (const n of Object.values(nodes)) if (n.sector === s && n.type === 'corp' && !n.bbs && rngFor(seed, 'snk', n.id)() < SNK_NODE.odds) n.snk = true;
}
// a way in here: not been in, not tried this run. save.snkAll (dev, Greg 2026-12-04, for testing: the dev menu's
// [sneak: all], THE SHELL's snk.all): every corp but a sector boss and THE BBS's, on any map.
const snkAllHere = n => !!(save.snkAll && n.type === 'corp' && !n.bbs && n.id !== bossIdOf(n.sector));
const snkHere = n => !!(n && (n.snk || snkAllHere(n)) && st.run && !st.run.visited.includes(n.id) && !(st.run.snkTried || []).includes(n.id));
// THE BBS or a corp's: what the map marks and SNEAK plays ('bbs' / 'corp'), or null
const snkWayIn = n => fortyBbsHere(n) ? 'bbs' : snkHere(n) ? 'corp' : null;

// ---------------- SNEAK ----------------
// engine/run.js enterNode(node, false, false, 'corp') does the moving in, then this
function snkSneak(node) {
  const run = st.run, d = corpDef(node.corp);
  (run.snkTried = run.snkTried || []).push(node.id); run.pending = { kind: 'snk', id: node.id }; saveRun();   // (pending: closed mid-sneak, the resume goes into the corp: engine/menus.js resumeRun)
  if (!snkOpen(`${run.seed}-${node.id}`, 'corp', r => snkCorpDone(node, r), { floors: snkFloors(node), name: d.name })) startCorp(node);
}
// the bonus REP for getting the payload out (r: SNK.result). THE ROOF pays as your door does (Greg, 2026-12-01: you
// still go up through every floor, and call the hover and hold out); the FIRE EXIT and the rest, less.
const snkRep = r => (r.exit === 'door' || r.exit === 'roof' ? SNK_NODE.rep.door : SNK_NODE.rep.other) + (!r.seen ? SNK_NODE.rep.ghost : r.seen <= 2 ? SNK_NODE.rep.quiet : 0);
function snkCorpDone(node, r) {
  const run = st.run;
  if (!run) return;
  run.pending = null;
  if (r && r.out && r.cr) earn(r.cr, run);   // (the loot you carried out, as CR: Greg, 2026-11-28, for now)
  if (r && r.out && r.win) {
    const rep = snkRep(r);
    run.repBonus = (run.repBonus || 0) + rep;
    tally('snkJobs');   // (THE RECORD)
    setMsg(`> SNEAKERNET: out with it. +${rep} REP` + (r.cr ? `, +${r.cr} CR.` : '.'), C.rep);
    return snkCorpWon(node);
  }
  if (r && r.over && !r.out) (run.snkWary = run.snkWary || []).push(node.id);   // caught: they're awake
  saveRun();
  startCorp(node);
  setMsg(r && r.out ? `> SNEAKERNET: out, empty handed${r.cr ? `. +${r.cr} CR` : ''}. now the corp.` : r && r.over ? '> SNEAKERNET: caught. they know you\'re coming: +1 ICE a layer.' : '> SNEAKERNET: left. now the corp.', r && r.over && !r.out ? C.danger : C.dim);
}
// The corp counts as beaten, as if breached: a corp with no layers played (engine/run.js finishCorp: the record, the
// corp's reward screen). No boss, so none of a boss's own on-clear. (THE BBS too: engine/forty.js)
function snkCorpWon(node) {
  st.corp = { def: corpDef(node.corp), node, tier: node.tier, idx: 0, counts: [0], hasBoss: false, sector: node.sector || 0, snk: true };
  finishCorp();
}
