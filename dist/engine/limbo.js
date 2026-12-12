// NeoN+1 engine/limbo.js: LIMBO, HELLO WORLD's seed of orphaned code (docs/quests/hello_world.md "LIMBO, the seed where you find
// the DIVINE letters"; docs/BACKLOG.md HELLO WORLD batch 3). A mesh map: every node links up, straight and diagonal,
// and sideways, never down (Greg, 2026-12-09). Endless. Every corp is a chimera (engine/chimera.js), and each sector
// ends in a chimera boss with an UPLINK after. Each sector has THE ROADMAP, the cult's route through it: a step from a
// route node onto another, with G0D'S EYE slotted, gives a DIVINE letter (the one you have fewest of), and its rewards
// screen can offer another as a pick. Your trail on it goes DIVINE red.
// The seed's entry: engine/seeds.js SEED_DEFS.limbo (open once HELLO WORLD gets there: engine/hello.js helloAt). engine/map.js addSector calls limboSector for its sectors.
// Needs engine/seeds.js, engine/map.js and engine/chimera.js first.
'use strict';
NEON_FILES.push(['engine/limbo.js', 'v16.99']);

const LIMBO = {
  side: 0.35,   // THE ROADMAP: the chance it takes a sideways step in a row, as well as going up
  pick: 0.35,   // a corp on THE ROADMAP: the chance its rewards screen offers a DIVINE letter as one of the picks too
  red: CHIPS.divine.bg,   // DIVINE red (engine/core.js CHIPS.divine; the trail, the lines)
  dim: '#7a1c1c',   // the eye's trail fading out, and the sigil's other nodes
  every: 5000,   // the eye's trail: it traces THE ROADMAP every this many ms (the first right as the sector opens)...
  trace: 1400,   // ...taking this long, start to boss...
  tail: 9,   // ...this many dots long
};
const DIVINE_LETTERS = ['G', '0', 'D'];   // (a chip costs 9 of each: data/kiln.js KILN_RECIPES.NPU)
const limboRun = (run = st.run) => !!(run && run.quest === 'limbo');
// G0D'S EYE slotted (a BOSS chip, data/chips.js EYE): no letters and no ROADMAP without it (Greg, 2026-12-09). The dev
// menu's [ G0D'S EYE ] turns it on for the run, without the chip.
const limboEye = (run = st.run) => !!(run && (run.devEye || chipOn('EYE', run)));
// The chip: on the 10th G0D win, or the next one if you had 10 already when HELLO WORLD started (q.need: engine/
// hello.js helloStart), while the quest is on its 'eye' step. engine/heaven_end.js g0dEndCall calls it on each win.
const G0D_EYE_WINS = 10;
function g0dEyeEarn() {
  const q = save.quests && save.quests.hello;   // (not questOf: that would start the quest)
  if (!q || q.step !== 'eye') return false;
  q.wins = save.g0dWins || 0; q.news = true; persist();   // (THE BOARD's counter)
  if (q.wins < (q.need || G0D_EYE_WINS)) return false;
  if (!deckHave('EYE')) deckQuestChip('EYE', `G0D, down ${save.g0dWins} times. what he saw with, you keep.`);   // (one from THE SHELL already: just the step)
  helloEyeGot();
  return true;
}

// ---------- the map ----------
// A LIMBO sector (engine/map.js addSector hands it over): rows 1-4 of three lanes, two chimeras and a stop each (rest
// stops as addSector keeps them: the market in row 3 and one more), the chimera boss on top, and THE ROADMAP.
function limboSector(nodes, seed, s) {
  const r = rngFor(seed, 'limbo', s), base = SECTOR_STEPS * s;
  const add = (step, lane, type, extra = {}) => {
    const id = `${step}:${lane}`;
    return (nodes[id] = Object.assign({ id, step, lane, sector: s, type, next: [] }, extra));
  };
  // (not chimera.js chimNode: LIMBO's are made with the map, before any run's layer count, and its boss's level is its own)
  const chim = (n, target) => { n.chim = chimMake(seed, n.id, target, CONFIG.corpLayers); n.corp = n.chim[n.chim.length - 1]; return n; };
  const stops = [null, s === 0 ? 'corp' : r() < 0.5 ? 'shop' : 'repair', r() < 0.5 ? 'cache' : 'repair', 'shop', r() < 0.5 ? 'cache' : 'repair'];
  const keep = new Set([3, ...shuffle([1, 2, 4].filter(ls => stops[ls] !== 'corp'), r).slice(0, REST_STOPS - 1)]);
  for (let ls = 1; ls <= 4; ls++) {
    let types = shuffle(['corp', 'corp', keep.has(ls) ? stops[ls] : 'corp'], r);
    types = pierSwap(types, seed, s, ls);   // (engine/map.js)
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
// The color of the map's link a-b (engine/mapview.js): DIVINE red where you walked THE ROADMAP; null: the link's usual
// color (the eye's trail shows where it goes: limboTrail). Only with the eye on.
function limboLinkCol(a, b, walked, run = st.run) {
  if (!limboRun(run) || !limboEye(run) || !walked || !limboRoad(a, b, run)) return null;
  return LIMBO.red;
}
// The eye's trail (Greg, 2026-12-09: "a trail tracing up and through the sector"): every LIMBO.every ms a bright head
// runs up this sector's ROADMAP, start to boss, a red tail behind it. The first goes as the sector opens (once the
// climb's settled and its ROADMAP card is closed). Built once a frame (engine/mapview.js buildMap); null between runs
// of it. Its dots are the map's own (linkDots), so it lights the links where they are.
function limboTrail(run, now, settled) {
  if (!limboRun(run) || !limboEye(run)) return null;
  const s = run.sector || 0, rt = limboRoute(s, run);
  if (!settled || st.evCard || rt.length < 2) { st.limboTrail = null; return null; }
  let t = st.limboTrail;
  if (!t || t.seed !== run.seed || t.sector !== s) t = st.limboTrail = { seed: run.seed, sector: s, t0: now };
  const e = (now - t.t0) % LIMBO.every;
  if (e > LIMBO.trace) return null;
  const pos = id => ({ x: mapX(run.map[id]), row: mapRowOf(run.map[id]) }), segs = new Map();
  let total = 0;
  for (let i = 1; i < rt.length; i++) { const n = linkDots(pos(rt[i - 1]), pos(rt[i])).length; segs.set(rt[i - 1] + '>' + rt[i], { at: total, n }); total += n; }
  return { segs, head: e / LIMBO.trace * (total + LIMBO.tail) };
}
// A dot of link a-b (the k-th of linkDots(a, b)) in the trail: its color, or null.
function limboTrailCol(tr, a, b, k) {
  if (!tr) return null;
  let sg = tr.segs.get(a + '>' + b), i;
  if (sg) i = sg.at + k;
  else if ((sg = tr.segs.get(b + '>' + a))) i = sg.at + sg.n - 1 - k;
  else return null;
  const d = tr.head - i;
  return d < 0 || d > LIMBO.tail ? null : d < 1.5 ? C.bright : d < LIMBO.tail * 0.6 ? LIMBO.red : LIMBO.dim;
}

// ---------- the ROADMAP card ----------
// Each LIMBO sector opens with it, with the eye on (Greg, 2026-12-09: "a sector event at each sector's start showing
// the route as simplified ASCII"): the sector's ROADMAP as a sigil, in the SECTOR EVENT card (engine/events.js
// showEventCard: its ev is 'roadmap'; engine/run.js toMap opens it).
function limboSigil(s, run = st.run) {
  const rt = limboRoute(s, run), base = SECTOR_STEPS * s, on = new Set(rt);
  const X = lane => lane * 4, W = 9, rows = [];
  const line = () => Array(W).fill(' ');
  const nodeRow = ids => { const l = line(); for (const id of ids) { const lane = +id.split(':')[1]; l[X(lane)] = on.has(id) ? 'o' : '.'; } return l; };
  const step = (a, b) => rt.some((id, i) => i && ((rt[i - 1] === a && id === b) || (rt[i - 1] === b && id === a)));
  const top = line(); top[X(1)] = '#'; rows.push(top);   // the boss
  for (let ls = 4; ls >= 0; ls--) {
    const ids = ls ? [0, 1, 2].map(l => `${base + ls}:${l}`) : [`${base}:1`], up = ls === 4 ? [bossIdOf(s)] : [0, 1, 2].map(l => `${base + ls + 1}:${l}`);
    const link = line();
    for (const a of ids) for (const b of up) if (step(a, b)) { const la = +a.split(':')[1], lb = b === bossIdOf(s) ? 1 : +b.split(':')[1]; link[X(Math.min(la, lb)) + (la === lb ? 0 : 2)] = la === lb ? '|' : lb > la ? '/' : '\\'; }
    rows.push(link);
    const nr = nodeRow(ids);
    for (let l = 0; l < 2; l++) if (step(`${base + ls}:${l}`, `${base + ls}:${l + 1}`)) for (let x = X(l) + 1; x < X(l + 1); x++) nr[x] = '-';   // a sideways step
    if (!ls) nr[X(1)] = '@';   // where you are
    rows.push(nr);
  }
  return rows.map(l => l.join(''));
}
function limboCardRows(s) {
  const rows = [], R = (t, col = C.text, o = {}) => rows.push(Object.assign({ t, col }, o));
  R(`SECTOR ${s + 1} // G0D'S EYE`, LIMBO.red);
  R('');
  for (const a of limboSigil(s)) R(a, LIMBO.red, { x: 'c', bold: true });
  R('');
  R('T H E   R O A D M A P', C.bright, { x: 'c', bold: true });
  R('');
  R('the cult walked this way.', C.text);
  R('step where they stepped.', C.text);
  R('');
  R('[ CONTINUE ]', C.accent, { x: 'c', btn: true, bold: true });
  return rows;
}

// ---------- the letters ----------
const divineSave = () => save.divine || (save.divine = { G: 0, '0': 0, D: 0 });
const divineHave = ch => DIVINE_LETTERS.includes(ch) ? divineSave()[ch] || 0 : 0;
const divineLeast = () => DIVINE_LETTERS.reduce((a, k) => divineHave(k) < divineHave(a) ? k : a);   // (a tie: G, then 0, then D)
function divineGive(letter = divineLeast()) { divineSave()[letter] = divineHave(letter) + 1; persist(); helloLetters(); return letter; }   // (HELLO WORLD: 9 of each, b0y calls: engine/quests.js)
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
