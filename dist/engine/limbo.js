// NeoN+1 engine/limbo.js: LIMBO, HELLO WORLD's seed of orphaned code (docs/QUESTS.md "LIMBO, the seed where you find
// the DIVINE letters"; docs/BACKLOG.md HELLO WORLD batch 3). A mesh map: every node links up, straight and diagonal,
// and sideways, never down (Greg, 2026-12-09). Endless. Every corp is a chimera (engine/chimera.js), and each sector
// ends in a chimera boss with an UPLINK after. Each sector has THE ROADMAP, the cult's route through it: a step from a
// route node onto another, with G0D'S EYE slotted, gives a DIVINE letter (the one you have fewest of), and its rewards
// screen can offer another as a pick. Your trail on it goes DIVINE red.
// The seed's entry: engine/seeds.js SEED_DEFS.limbo. engine/map.js addSector calls limboSector for its sectors.
// Needs engine/seeds.js, engine/map.js and engine/chimera.js first.
'use strict';
NEON_FILES.push(['engine/limbo.js', 'v16.78']);

const LIMBO = {
  side: 0.35,   // THE ROADMAP: the chance it takes a sideways step in a row, as well as going up
  pick: 0.35,   // a corp on THE ROADMAP: the chance its rewards screen offers a DIVINE letter as one of the picks too
  red: CHIPS.divine.bg,   // DIVINE red (engine/core.js CHIPS.divine; the trail, the lines)
  dim: '#7a1c1c',   // THE ROADMAP's links you haven't walked, while the eye is on (batch 4: the eye's own effect)
};
const DIVINE_LETTERS = ['G', '0', 'D'];   // (a chip costs 9 of each: docs/QUESTS.md)
const limboRun = (run = st.run) => !!(run && run.quest === 'limbo');
// G0D'S EYE slotted: no letters and no ROADMAP without it (Greg, 2026-12-09). The chip is batch 4; till then only the
// dev menu's [ G0D'S EYE ] turns it on, for the run.
const limboEye = (run = st.run) => !!(run && run.devEye);

// ---------- the map ----------
// A LIMBO sector (engine/map.js addSector hands it over): rows 1-4 of three lanes, two chimeras and a stop each (rest
// stops as addSector keeps them: the market in row 3 and one more), the chimera boss on top, and THE ROADMAP.
function limboSector(nodes, seed, s) {
  const r = rngFor(seed, 'limbo', s), base = SECTOR_STEPS * s;
  const add = (step, lane, type, extra = {}) => {
    const id = `${step}:${lane}`;
    return (nodes[id] = Object.assign({ id, step, lane, sector: s, type, next: [] }, extra));
  };
  const chim = (n, target) => { n.chim = chimMake(seed, n.id, target, CONFIG.corpLayers); n.corp = n.chim[n.chim.length - 1]; return n; };
  const stops = [null, s === 0 ? 'corp' : r() < 0.5 ? 'shop' : 'repair', r() < 0.5 ? 'cache' : 'repair', 'shop', r() < 0.5 ? 'cache' : 'repair'];
  const keep = new Set([3, ...shuffle([1, 2, 4].filter(ls => stops[ls] !== 'corp'), r).slice(0, REST_STOPS - 1)]);
  for (let ls = 1; ls <= 4; ls++) {
    let types = shuffle(['corp', 'corp', keep.has(ls) ? stops[ls] : 'corp'], r);
    if (typeof pierOn === 'function' && pierOn()) { const pr = rngFor(seed, 'pier', s, ls); types = types.map(t => t === 'cache' && pr() < 0.5 ? 'pier' : t); }   // PIER: as addSector
    types.forEach((type, lane) => { const n = add(base + ls, lane, type, type === 'corp' ? { tier: tierAt(s, ls) } : {}); if (type === 'corp') chim(n, targetLevel(s, ls)); });
  }
  chim(add(base + 5, 1, 'final', { tier: 3 + s }), Math.min(5, s + 3));
  // the mesh: up to the lanes beside you too, sideways both ways, row 4 to the boss
  const at = (ls, lane) => nodes[`${base + ls}:${lane}`];
  const start = nodes[`${base}:1`];   // (the public net, or the last sector's boss)
  for (let lane = 0; lane < 3; lane++) start.next.push(at(1, lane).id);
  for (let ls = 1; ls <= 4; ls++) for (let lane = 0; lane < 3; lane++) {
    const n = at(ls, lane);
    if (ls < 4) for (let l2 = lane - 1; l2 <= lane + 1; l2++) if (l2 >= 0 && l2 < 3) n.next.push(at(ls + 1, l2).id);
    if (ls === 4) n.next.push(bossIdOf(s));
    for (const d of [-1, 1]) if (lane + d >= 0 && lane + d < 3) n.next.push(at(ls, lane + d).id);
  }
  nodes[bossIdOf(s)].route = limboRoadmap(seed, s);
  return nodes;
}
// THE ROADMAP for sector s: node ids from the sector's start to its boss, each linked to the one before. Up a row each
// time (straight or diagonal), now and then a sideways step in a row first.
function limboRoadmap(seed, s) {
  const r = rngFor(seed, 'roadmap', s), base = SECTOR_STEPS * s, route = [`${base}:1`];
  let lane = Math.floor(r() * 3);
  for (let ls = 1; ls <= 4; ls++) {
    route.push(`${base + ls}:${lane}`);
    if (r() < LIMBO.side) { lane += lane === 0 ? 1 : lane === 2 ? -1 : r() < 0.5 ? -1 : 1; route.push(`${base + ls}:${lane}`); }
    if (ls < 4) lane = clamp(lane + Math.floor(r() * 3) - 1, 0, 2);
  }
  route.push(bossIdOf(s));
  return route;
}
const limboRoute = (s, run = st.run) => (run && run.map[bossIdOf(s)] && run.map[bossIdOf(s)].route) || [];
// a and b next to each other on a sector's ROADMAP (the start node is on two: its own sector's and the next one's)
function limboRoad(a, b, run = st.run) {
  for (let s = 0; s <= (run.sector || 0); s++) { const rt = limboRoute(s, run), i = rt.indexOf(a), j = rt.indexOf(b); if (i >= 0 && j >= 0 && Math.abs(i - j) === 1) return true; }
  return false;
}
// The color of the map's link a-b (engine/mapview.js): DIVINE red where you walked THE ROADMAP, dim red where it goes and
// you haven't; null: the link's usual color. Only with the eye on.
function limboLinkCol(a, b, walked, run = st.run) {
  if (!limboRun(run) || !limboEye(run) || !limboRoad(a, b, run)) return null;
  return walked ? LIMBO.red : LIMBO.dim;
}

// ---------- the letters ----------
const divineSave = () => save.divine || (save.divine = { G: 0, '0': 0, D: 0 });
const divineHave = ch => DIVINE_LETTERS.includes(ch) ? divineSave()[ch] || 0 : 0;
const divineLeast = () => DIVINE_LETTERS.reduce((a, k) => divineHave(k) < divineHave(a) ? k : a);   // (a tie: G, then 0, then D)
function divineGive(letter = divineLeast()) { divineSave()[letter] = divineHave(letter) + 1; persist(); return letter; }
const divineCount = () => DIVINE_LETTERS.map(k => k + ' ' + divineHave(k)).join('  ');
// You've stepped onto node: from a ROADMAP node onto the next, with the eye on, its letter (once a node). Kept in
// run.limboLetters, so the rewards screen can say so (and say it again on a resume). Null: no letter here.
function limboStep(node, run = st.run) {
  if (!limboRun(run) || !limboEye(run) || !node) return null;
  const got = run.limboLetters = run.limboLetters || {};
  if (got[node.id]) return null;
  const i = run.visited.lastIndexOf(node.id);
  if (i < 1 || !limboRoad(run.visited[i - 1], node.id, run)) return null;
  got[node.id] = divineGive();
  return got[node.id];
}
// the rewards screen's line for it (openReward, openOmniReward: under the loot line)
function limboLines(node, run = st.run) {
  const l = node && run && run.limboLetters && run.limboLetters[node.id];
  return l ? [[`+ DIVINE ${l}   have: ${divineCount()}`, LIMBO.red]] : [];
}
// a stop's letter (a market, a cache...: engine/run.js enterNode, once its screen is up)
function limboSay(letter) {
  if (!letter) return;
  Sound.loot(); setMsg(`> DIVINE ${letter}. have: ${divineCount()}`, LIMBO.red);
}
// a corp on THE ROADMAP: now and then a letter is one of its picks too (a LOOT TABLE-style pick: engine/panels.js)
function limboPick(node, run = st.run) {
  if (!limboRun(run) || !node || !(run.limboLetters || {})[node.id]) return [];
  return rngFor(run.seed, 'limbopick', node.id)() < LIMBO.pick ? [{ kind: 'spoil', key: 'divine' }] : [];
}
