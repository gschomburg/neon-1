// NeoN+1 engine/deck_fx.js: YOUR DECK's show (docs/DECK.md "Socketing gets a show"): a chip going in, the mk upgrades,
// the tech blobs and snakes, how alive the deck is (deckEnergy). Moved out of engine/deck_screen.js (code review F3,
// 2026-12-11).
'use strict';
NEON_FILES.push(['engine/deck_fx.js', 'v17.00']);


// ---------- the show (docs/DECK.md "Socketing gets a show", Greg 2026-11-16) ----------
// A chip goes in with power: a burst of confetti and tech blobs (more the rarer it is), and a wave of light runs out of
// its socket along the traces. No power: the light drains back into the socket, the board goes dim, then fills again,
// with static sparks around the chip. d.fx = { kind: 'in' | 'dead', sid, t0, lvl, burst }.
// The board's own look, toned back so it isn't noisy: the traces lean to the mk's color (mk II rare, III epic, IV
// exotic: Greg), silkscreen part numbers in the empty spots, vias, and now and then a data packet running a trace.
// (Greg, 2026-11-16: rare, epic, then legendary; but mk IV takes the exotic gold, he likes it better than the orange)
const DECK_MK_RARITY = { 2: 'rare', 3: 'epic', 4: 'exotic' };
const deckTraceCol = () => rarityCol(DECK_MK_RARITY[DECK.mk] || 'rare');
const DECK_LVL = { scrap: 0, common: 0, rare: 1, epic: 2, legendary: 3, exotic: 4 };
const DECK_TRACE = '-|=:.+o_/\\';   // the characters light runs along
const DECK_WAVE_MS = 13, DECK_DRAIN_MS = 7;   // ms a cell: the wave out, the drain in (and the fill back)
function deckFx(kind, sid, key) {
  const d = DECK; d.fx = { kind, sid, t0: performance.now(), lvl: key ? DECK_LVL[DECK_CHIPS[key][2]] || 0 : 0, burst: false };
  if (kind === 'in' && !reduced()) {
    (d.snakes = d.snakes || []).push(...deckSnakes(sid, 3 + 2 * d.fx.lvl, 12 + 5 * d.fx.lvl, d.fx.t0));   // (snakes along the wires: Greg)
    if (key) d.snakes.push(...deckRoundSnakes(sid, rarityCol(DECK_CHIPS[key][2]), d.fx.t0 + 100));   // ...and a burst of rounded ones out of the chip
  }
  if (kind === 'in') Sound.chipIn(d.fx.lvl); else Sound.chipDead();
}
// how far each of the board's cells is from a socket (cached per socket). The art's traces have gaps (it's ASCII), so
// the light spreads out as a ring across the board's lines, a cell's distance jittered a little so the edge crackles.
// (y counts double: a cell is twice as tall as it is wide.)
const deckDists = {};
function deckDist(sid) {
  if (deckDists[sid]) return deckDists[sid];
  const ART = deckArt(), s = deckSock(sid) || DECK_PARTS.find(p => p.id === sid), m = new Map();
  let max = 0;
  for (let y = 0; y < ART.length; y++) for (let x = 0; x < DECK_ART_W; x++) {
    if ((ART[y][x] || ' ') === ' ') continue;
    const dx = x - clamp(x, s.x, s.x + s.w - 1), dy = y - clamp(y, s.y, s.y + s.h - 1), j = ((x * 37 + y * 91) % 7) / 4;
    const dd = Math.sqrt(dx * dx + 4 * dy * dy) + j; m.set(y * 64 + x, dd); max = Math.max(max, dd);
  }
  return (deckDists[sid] = { m, max });
}
// silkscreen (toned back): part numbers, mounting holes, the board's name. Each one only goes where the art is empty.
const DECK_SILK = [[0, 0, '(o)'], [33, 0, '(o)'], [8, 13, 'U1'], [14, 21, '<XTAL>'], [22, 26, 'R12'], [27, 26, '-/\\/-'],
  [12, 39, 'C7'], [26, 39, '+5V'], [2, 52, 'GND'], [2, 53, 'Q2'], [16, 52, 'NEON+1 DECK'], [19, 53, 'REV E'], [0, 55, '(o)'], [33, 55, '(o)']];
let deckSilkCells = null;
function deckLook() {   // the silkscreen's cells and the vias, worked out once
  if (deckSilkCells) return deckSilkCells;
  const ART = deckArt(), cover = (x, y) => DECK_SOCKETS.concat(DECK_PARTS).some(r => x >= r.x - 1 && x < r.x + r.w + 1 && y >= r.y && y < r.y + r.h);
  // (nothing from here in the G0D section: board v08's edge row and below, its art has gaps on purpose. Moves with the art)
  // (and its teeth above it, the `vv v vv` between SU3 and HT3)
  const god = DECK_PARTS.find(p => p.id === 'god'), inGod = (x, y) => !!god && (y > god.y || (y >= god.y - 3 && x >= god.x + 3 && x < god.x + 10));
  const free = (x, y) => ART[y] && !inGod(x, y) && x >= 0 && x < DECK_ART_W && (ART[y][x] || ' ') === ' ' && !cover(x, y);
  const silk = DECK_SILK.filter(([x, y, t]) => [...t].every((_, i) => free(x + i, y) && free(x + i - 1, y) && free(x + i + 1, y)));
  const vias = [];
  for (let y = 0; y < ART.length; y++) for (let x = 0; x < DECK_ART_W; x++) {
    if (!free(x, y) || silk.some(([sx, sy, t]) => sy === y && x >= sx - 1 && x <= sx + t.length)) continue;
    const near = [[1, 0], [-1, 0]].some(([dx]) => DECK_TRACE.includes((ART[y] || '')[x + dx] || ' '));
    if (near && ((x * 73 + y * 151) % 41) === 0) vias.push([x, y]);
  }
  // hidden tech blobs: dim (or dark) until your deck is alive enough, or a ripple passes (Greg)
  const blobs = [];
  for (let y = 0; y < ART.length; y++) for (let x = 0; x < DECK_ART_W; x++) {
    if (!free(x, y) || silk.some(([sx, sy, t]) => sy === y && x >= sx - 1 && x <= sx + t.length) || vias.some(([vx, vy]) => vx === x && vy === y)) continue;
    const h = ((x * 2654435761 + y * 40503) >>> 0) % 1000 / 1000;
    if (h < 0.07) blobs.push([x, y, 'o*=#:.+'[Math.floor(h * 1000) % 7], h / 0.07]);
  }
  return (deckSilkCells = { silk, vias, blobs });
}
// The wires as a graph (Greg, 2026-11-16: "the pulse should follow the traces"): a wire char links to the wire chars
// around it (a diagonal only through / or \). Snakes: a lit head with a short tail running a random walk along it, a
// few out of a socket when a chip goes in (more and longer the rarer), and now and then on their own.
const DECK_WIRE = '-|=:+o_/\\<>^v{}';
let deckWireMap = null;
function deckWires() {
  if (deckWireMap) return deckWireMap;
  const ART = deckArt(), is = (x, y) => DECK_WIRE.includes((ART[y] || '')[x] || ' '), m = new Map();
  for (let y = 0; y < ART.length; y++) for (let x = 0; x < DECK_ART_W; x++) {
    if (!is(x, y)) continue;
    const n = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if ((!dx && !dy) || !is(x + dx, y + dy)) continue;
      if (dx && dy && !'/\\'.includes(ART[y][x]) && !'/\\'.includes(ART[y + dy][x + dx])) continue;
      n.push([x + dx, y + dy]);
    }
    m.set(y * 64 + x, n);
  }
  return (deckWireMap = m);
}
// a walk along the wires from [x, y]: it keeps its heading when it can
function deckWalk(x, y, len, avoid) {
  const W = deckWires(), path = [[x, y]], seen = new Set([y * 64 + x]);
  let hx = 0, hy = 0;
  for (let i = 0; i < len; i++) {
    const [px, py] = path[path.length - 1];
    const nx = (W.get(py * 64 + px) || []).filter(([a, b]) => !seen.has(b * 64 + a) && !(avoid && avoid(a, b)));
    if (!nx.length) break;
    const ahead = nx.filter(([a, b]) => a - px === hx && b - py === hy);
    const [a, b] = ahead.length && Math.random() < 0.7 ? ahead[0] : nx[Math.floor(Math.random() * nx.length)];
    hx = a - px; hy = b - py; seen.add(b * 64 + a); path.push([a, b]);
  }
  return path;
}
// snakes out of a socket (or a part): from the wires touching it, outward
function deckSnakes(sid, n, len, now, delay = 40) {
  const s = deckSock(sid) || DECK_PARTS.find(p => p.id === sid), W = deckWires(), inside = (x, y) => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h;
  const starts = [];
  for (let y = s.y - 1; y <= s.y + s.h; y++) for (let x = s.x - 1; x <= s.x + s.w; x++) if (!inside(x, y) && W.has(y * 64 + x)) starts.push([x, y]);
  if (!starts.length) return [];
  return Array.from({ length: n }, (_, i) => { const [x, y] = starts[Math.floor(Math.random() * starts.length)]; return { path: deckWalk(x, y, len + Math.floor(Math.random() * len / 2), inside), t0: now + i * delay, ms: 26 }; });
}
// The slot burst (Greg, 2026-11-16): 4 to 7 snakes in rounded box lines, out of the chip in random directions,
// gone in about 2 seconds. Their paths are fresh each time and go anywhere on the board, but they run under the
// sockets and the parts (deckUnderAt: they don't draw there), so they never cover a chip. They're the library's
// TRAILS (engine/fx.js trails, data/fx.js trails; Greg, 2026-12-06), and where each stops, its trail end (deckEnd).
const deckUnderAt = (x, y) => DECK_SOCKETS.concat(DECK_PARTS).some(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
function deckRoundSnakes(sid, rc, now) {
  const H = deckArt().length;
  return FX.trails(deckSock(sid), now, (x, y) => x >= 0 && y >= 0 && x < DECK_ART_W && y < H).map(t => Object.assign(t, { rc, under: true }));
}
// tech blobs around a socket: they pop up, decode, glow in its rarity, then fade (the selected socket gets one now and
// then: deck_screen.js). d.techs = [{ x, y, t, t0, life, col }]
const DECK_TECH = ['o', '#', '=o=', '[]', '0x', '::', '<>', '+', '*', '1o', '=#'];
function deckTechs(sid, lvl, col, now, n = 5 + 3 * lvl) {
  const s = deckSock(sid), ART = deckArt(), rects = DECK_SOCKETS.concat(DECK_PARTS), out = [];
  const blocked = (x, y) => x < 0 || y < 0 || x >= DECK_ART_W || y >= ART.length || rects.some(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
  const have = DECK.techs || [];
  for (let tries = 0; out.length < n && tries < n * 12; tries++) {
    const t = pickR(DECK_TECH, Math.random), x = s.x - 3 + Math.floor(Math.random() * (s.w + 6)), y = s.y - 1 + Math.floor(Math.random() * (s.h + 2));
    if ([...t].some((_, i) => blocked(x + i, y)) || out.concat(have).some(o => o.y === y && x < o.x + o.t.length + 1 && o.x < x + t.length + 1)) continue;
    out.push({ x, y, t, t0: now + Math.random() * (250 + 60 * lvl), life: 650 + Math.random() * (400 + 120 * lvl), col });
  }
  return out;
}
// ...and where a slot burst's snake ends (Greg, 2026-11-16: the wires go out and run around, then a tech blob where
// each one ends, in the chip's rarity): FX.trailEnd, the kind from data/fx.js trails.end (tech, crumble, mold; the FX
// tab's show can try one: DECK.endTry). On the end cell or next to it, never on a socket, a part or another one.
function deckEnd(x, y, col, now) {
  const d = DECK, H = deckArt().length, have = d.ends || [];
  const e = FX.trailEnd(d.endTry || FX_LOOKS.trails.end, x, y, col, now, (a, b) => a >= 0 && a < DECK_ART_W && b >= 0 && b < H && !deckUnderAt(a, b) && deckOpen(deckBand(b)), have);
  if (e) d.ends = have.concat(e);
}
// How alive your deck is (0-1): more chips in, more power used, a higher mk (Greg: more tech blobs, more active, as you
// slot more and your deck levels up). It sets how many hidden blobs glow and how often snakes run on their own.
function deckEnergy(pw) {
  const d = DECK, open = DECK_SOCKETS.filter(s => deckOpen(s.mk) && s.g !== 'glyph');
  const filled = open.length ? open.filter(s => d.slots[s.id] && pw.on.has(s.id)).length / open.length : 0;
  const pf = pw.budget ? pw.used / pw.budget : 0;
  return clamp(0.12 + 0.45 * filled + 0.25 * pf + 0.18 * (d.mk - 2) / 2, 0, 1);
}
