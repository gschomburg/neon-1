// NeoN+1 sneakernet/stations.js: what you use on a floor: THE TERMINAL's commands and packs (TERM_CMDS, termOffer),
// PHONE RING, every station's popup (stationMenu: VENDING, COFFEE, a LOOT CACHE, SLOTS, THE ORACLE, a JUNCTION BOX, a
// TELEPORTER, RE-UP, BAG SWAP, a SKILL BOOK), the station beside you, and a pick from a popup (chooseStation). Split
// out of sneakernet.js (code review F6).
// SNK.makeStations(K) (sneakernet/parts.js): made after tree.js (it takes NODES and setLoadout as it's made). From K:
// GAME, C, GEN, the data and the finds, main's verbs (F, say, look, tick, heatUp, boom, wakeMimic, pass...); the box's
// POP (K.POP), draw and tutCheck at a call. The tree, K.TREE.
// Gives { TERM_CMDS, TERM_PACKS, ownedPacks, termOffer, ringRoom, stationMenu, stationBeside, stationsBeside, takeLoot,
// openStation, chooseStation, setRun }.
// Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/stations.js', 'v16.99']);
var SNK = window.SNK = window.SNK || {};

SNK.makeStations = (K) => {
const { C, F, GEAR_SLOTS, KITS, SNK_CHIPS, SNK_ITEMS, CEO_FINDS, LOOT_FINDS, TRASH_FINDS, NODES, boom, gearList, itemDesc, itemName, itemTip, pass,
  heatUp, look, say, setLoadout, setPassives, tick, wakeMimic } = K;
const { MH, MW, D4, at, bfs, exitNear, hashStr, inb, phoneAt, rngFrom, set, shuffled, unitName } = K.GEN;
const { draw, tutCheck } = K.late;
let S = null;   // (the run: setRun)
const loadoutOpts = skip => KITS.filter(k => k !== skip).map(k => { const c = SNK_CHIPS[k], p = SNK_CHIPS[c[7].aug || c[7].passive];
  return [c[0] + ': ' + p[6].replace(/\.$/, ''), gearList(c[7].gear), () => { setLoadout(k); say(c[0] + ': ' + p[0] + '. ' + gearList(c[7].gear) + '.', C.rep); }]; });
// THE TERMINAL'S COMMANDS (Greg, 2026-11-24): a pool, in packs (TERM_PACKS, termOffer; stationMenu). Each:
// name, note (any length: the popup is a dev form), when it's on offer (when), what it does (run).
const TERM_CMDS = {
  camsoff: { name: 'CAMS OFF', note: 'every CAM on this floor goes dead, for good.', when: f => f.cams.some(c => !c.dead && c.off !== Infinity),
    run: f => { for (const c of f.cams) c.off = Infinity; say('TERMINAL: this floor\'s CAMs are off for good.', C.accent); } },
  // (ALARM split in two, batch F: DELAY is BASICS' and works once you have the payload; OFF is ADMIN's, before it)
  delay: { name: 'ALARM DELAY', note: 'holds off the next SECURITY: +20 turns.', when: () => S.have,
    run: f => { S.alarm += 20; say('TERMINAL: SECURITY is held off. +20 turns.', C.accent); } },
  alarmoff: { name: 'ALARM OFF', note: 'clears the ALERT meter and any backup on its way. the patrols stand down.', when: () => !S.have,
    run: f => { f.trip = 0; S.heat = 0; for (const p of f.pats) p.chase = 0; say('TERMINAL: ALERT clear. they stand down.', C.accent); } },
  map: { name: 'MAP', note: 'this floor\'s layout and its ducts.', when: () => true,
    run: f => { for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(f, x, y) !== ' ') f.seen[y][x] = true; for (const d of f.ducts) d.known = true; say('TERMINAL: the floor\'s map is yours.', C.accent); } },
  lights: { name: 'LIGHTS OUT', note: 'the power\'s off for 25 turns: every room dark, the belts stop.', when: () => true,
    run: f => { f.powerOff = 25; say('TERMINAL: the power\'s out. 25 turns.', C.accent); } },
  lockdown: { name: 'LOCKDOWN', note: 'every patrol and guard on this floor freezes where it stands for 15 turns. frozen, they see nothing; take them from any side.', when: f => f.pats.some(p => !p.dead),
    run: f => { for (const p of f.pats) if (!p.dead) { p.stun = 15; p.chase = 0; } say('TERMINAL: LOCKDOWN. they\'re frozen, 15 turns.', C.accent); } },
  drill: { name: 'FIRE DRILL', note: 'every patrol heads for the nearest way out (the fire exit, the chute, or the stairs up) for 10 turns.', when: f => f.pats.some(p => !p.dead && !p.guard),
    run: f => { for (const p of f.pats) if (!p.dead && !p.guard) { const e = exitNear(f, p); if (e) { p.chase = 10; p.lx = e[0]; p.ly = e[1]; } } say('TERMINAL: FIRE DRILL. the patrols head out.', C.accent); } },
  recall: { name: 'RECALL', note: 'the patrol nearest you is called off the floor: it walks to the nearest way out and is gone.', when: f => f.pats.some(p => !p.dead && !p.leave),
    run: f => { const p = f.pats.filter(p => !p.dead && !p.leave).sort((a, b) => Math.hypot(a.x - S.x, a.y - S.y) - Math.hypot(b.x - S.x, b.y - S.y))[0]; p.leave = true; p.chase = 0; say('TERMINAL: RECALL. one ' + unitName(p) + ' is called away.', C.accent); } },
  belts: { name: 'REVERSE BELTS', note: 'every belt on this floor runs the other way (the press moves to the other end).', when: f => f.belts && f.belts.length > 0,
    run: f => { for (const b of f.belts) { b.cells.reverse(); b.cells.forEach(([x, y], i) => f.beltAt.set(x + ',' + y, { b, i })); } say('TERMINAL: the belts run backwards.', C.accent); } },
  ring: { name: 'PHONE RING', note: 'ring a phone in any room you\'ve seen: pick it on the map (each shows a #). the nearest patrol or guard goes to answer it.', when: f => f.pats.some(p => !p.dead) && phoneRooms(f).length > 1,
    run: f => { S.ring = true; say('PHONE RING: tap a # to ring it.', C.accent); } },
  tiles: { name: 'TILES OFF', note: 'this floor\'s pressure tiles go dead, for good, and they show on your map.', when: f => !!f.ptiles && [...f.ptiles.values()].some(t => t.armed),
    run: f => { for (const t of f.ptiles.values()) { t.armed = false; t.known = true; } say('TERMINAL: the pressure tiles are off.', C.accent); } },
  // (Greg, 2026-11-26: FACILITIES') the SCANNERS work for you: no burn for you; a unit a beam sweeps, stunned 3
  beams: { name: 'FRIENDLY BEAMS', note: 'this floor\'s SCANNERS work for you: their beams don\'t burn you, and any guard or patrol they sweep is stunned 3 turns.', when: f => !f.friendlyBeams && (!!f.arm || (f.wscans || []).length > 0),
    run: f => { f.friendlyBeams = true; say('TERMINAL: the SCANNERS are yours. they sweep the staff now.', C.accent); } },
  friendly: { name: 'FRIENDLY CAMS', note: 'this floor\'s CAMs work for you: they don\'t raise the ALERT, and you see what they see, live. what you see through them counts as seen (BLINDER, JAMMER).', when: f => !f.friendly && f.cams.some(c => !c.dead),
    run: f => { f.friendly = true; say('TERMINAL: the CAMs are yours. you see what they see.', C.accent); } },
};
// THE PACKS (Greg, 2026-11-25; SNEAKERNET.md batch F): the commands come in packs, bought on the tree (HACK). A
// terminal offers 2 of BASICS (free), 1 of each pack you own, and the BONUS: 1 more, any command not on the list
// already, owned or not. ROOTKIT: every command you own, and the BONUS. ROOT: 2 picks. (REVERSE BELTS is
// FACILITIES' third, now PHONE RING's in BASICS.) Till the tree's in the demo (batch J), you own every pack.
const TERM_PACKS = { basics: ['map', 'delay', 'ring'], sec: ['camsoff', 'friendly', 'tiles'], fac: ['lights', 'drill', 'belts', 'beams'], admin: ['lockdown', 'recall', 'alarmoff'] };
const ownedPacks = () => S.packs || [...new Set([...K.TREE.owned.filter(k => k.startsWith('pk:')).map(k => k.slice(3)), ...(S.lentPacks || [])])];   // (batch J: the tree's, and a kit's)
// a terminal's offer: [command, bonus?]. Its own order, from the seed: the same terminal, the same picks.
function termOffer(f, key, st) {
  const can = k => TERM_CMDS[k] && TERM_CMDS[k].when(f);
  if (st.cmds) return st.cmds.filter(can).map(k => [k, false]);   // (a set floor's terminal: its own list, by hand)
  const order = shuffled(Object.keys(TERM_CMDS), rngFrom(hashStr(S.seed + ':term:' + key + ':' + S.fi)));
  const from = (list, n) => order.filter(k => list.includes(k) && can(k)).slice(0, n);
  const owned = ['basics', ...ownedPacks()].flatMap(p => TERM_PACKS[p]);
  const list = pass('NPF') ? owned.filter(can) : [...from(TERM_PACKS.basics, 2), ...ownedPacks().flatMap(p => from(TERM_PACKS[p], 1))];
  const bonus = order.find(k => can(k) && !list.includes(k));
  return list.map(k => [k, false]).concat(bonus ? [[bonus, true]] : []);
}
// the nearest way out for a patrol (FIRE DRILL): a fire exit or chute on the floor, else the stairs up
function ringRoom(f, o) {
  S.ring = false;
  const at0 = phoneAt(f, o);
  const d = bfs(f, at0[0], at0[1]), units = f.pats.filter(p => !p.dead && !(p.ko > 0) && !(p.blind > 0) && !p.leave && d[p.y][p.x]);
  const p = units.sort((a, b) => d[a.y][a.x] - d[b.y][b.x])[0];
  if (!p) { say('the phone rings. nobody comes.', C.mid); return draw(); }
  p.chase = Math.max(12, d[p.y][p.x] + 4); p.lx = at0[0]; p.ly = at0[1]; p.stun = 0;
  say('the phone rings. a ' + unitName(p) + ' goes to answer it.', C.accent); draw();
}
function stationMenu(kind, f, key) {
  const gear = k => S.gear.find(g => g.key === k);
  if (kind === 'T') {
    // the packs (termOffer): BASICS, a slot a pack, the BONUS; ROOTKIT: every command you own
    const st = f.stations.get(key), list = termOffer(f, key, st);
    return { title: 'TERMINAL', line: 'one thing, then it locks you out.' + (pass('NPF') ? ' ROOTKIT: every command you own.' : ''), opts: list.map(([k, bonus]) => { const c = TERM_CMDS[k]; return [(typeof c.name === 'function' ? c.name() : c.name) + (bonus ? ' · BONUS' : ''), (bonus ? 'a BONUS: not one of yours, this once. ' : '') + (typeof c.note === 'function' ? c.note() : c.note), () => c.run(f)]; }) };
  }
  // THE BREAK ROOM's machines. VENDING: your loot's CR for +1 of a gear you carry (CR_LEFT), again and again (keep: not
  // spent). COFFEE: +1 INT, but loud (+1 ALERT).
  // the BREAK ROOM's machines (Greg, 2026-11-25): ROOT gets you into them, free, once each; without it they're locked
  if ((kind === 'V' || kind === 'C') && !pass('NP2')) return { title: kind === 'V' ? 'VENDING' : 'COFFEE', line: 'locked. it takes ROOT (SECURITY) to talk to it.', info: true, opts: [] };
  if (kind === 'V') return { title: 'VENDING', line: 'ROOT: it\'s on the house. one thing.', opts: S.gear.map(({ key: k }) => ['+1 ' + itemName(SNK_ITEMS[k]), itemTip(SNK_ITEMS[k]) + '. you have ' + S.gear.find(g => g.key === k).n + '.', () => { S.gear.find(g => g.key === k).n++; say('VENDING: +1 ' + SNK_ITEMS[k].name + '.', C.money); }]) };
  if (kind === 'C') return { title: 'COFFEE', line: 'it\'s an old machine. it makes a racket.', opts: [['DRINK', '+1 INT. loud: +1 ALERT.', () => { S.int = Math.min(S.intMax, S.int + 1); heatUp(f, 'the coffee machine hisses. +1 INT.'); }]] };
  if (kind === 'L') { const st = f.stations.get(key), pick = st.finds || (st.finds = shuffled(st.rich ? CEO_FINDS : st.trash ? TRASH_FINDS : LOOT_FINDS, f.beltR).slice(0, 2));
    return { title: 'LOOT CACHE', line: 'room for one of them.', opts: pick.map(([n, v]) => [n, v + ' CR', () => { (S.loot = S.loot || []).push([n, v]); say('you take ' + n.toLowerCase() + ': ' + v + ' CR.', C.money); }]) }; }
  // A SLOT MACHINE (batch L4; open to anyone, Greg 2026-11-26): one pull, loud (the patrols near come to look), and
  // a random thing: nothing much, a tool, INT, a find, now and then a jackpot
  if (kind === '7') { const [mx, my] = key.split(',').map(Number); return { title: 'SLOT MACHINE', line: 'one pull. it\'s loud.', opts: [['PULL', 'and see', () => {
    boom(mx, my); for (const p of f.pats) if (!p.dead && !(p.ko > 0) && !p.sysop && Math.hypot(p.x - mx, (p.y - my) * 2) <= 14) { p.chase = 6; p.lx = mx; p.ly = my; }
    const v = Math.random();
    if (v < 0.4) say('the reels spin. nothing. and everyone heard it.', C.mid);
    else if (v < 0.65) { const k = S.gear.length ? S.gear[Math.floor(Math.random() * S.gear.length)] : null; if (k) { k.n++; say('SLOTS: +1 ' + SNK_ITEMS[k.key].name + '. loud, though.', C.money); } else say('SLOTS: a token. useless. loud.', C.mid); }
    else if (v < 0.8) { S.int = Math.min(S.intMax, S.int + 1); say('SLOTS: +1 INT. loud, though.', C.green); }
    else if (v < 0.95) { (S.loot = S.loot || []).push(['A CUP OF TOKENS', 25]); say('SLOTS: a cup of tokens (25 CR). loud.', C.money); }
    else { (S.loot = S.loot || []).push(['THE JACKPOT', 200]); say('JACKPOT. 200 CR. and the whole floor heard.', C.money); }
  }]] }; }
  // THE ORACLE (batch M4): ask it one thing (then it's done): where the payload is, everything for a moment, or the eyes
  if (kind === 'Z') return { title: 'THE ORACLE', line: 'ASK ME ONE THING. ONE.', opts: [
    ['WHERE IS IT?', 'the payload', () => { if (S.have) return say('ORACLE: "YOU HAVE IT. WHY ARE YOU STILL HERE."', C.rep); if (!f.payload) return say('ORACLE: "NOT ON THIS FLOOR. DEEPER. ALWAYS DEEPER."', C.rep);
      const p = f.payload; for (let y = p.y - 2; y <= p.y + 2; y++) for (let x = p.x - 3; x <= p.x + 3; x++) if (inb(x, y)) f.seen[y][x] = true;
      say('ORACLE: "IT WAITS ' + (Math.abs(p.x - S.x) > Math.abs(p.y - S.y) * 2 ? (p.x > S.x ? 'EAST' : 'WEST') : (p.y > S.y ? 'SOUTH' : 'NORTH')) + '. I HAVE MARKED IT."', C.rep); }],
    ['SHOW ME.', 'everything, for a moment', () => { if (!(S.flare > 2)) S.flareFade = false; S.flare = Math.max(S.flare || 0, 2); say('ORACLE: "BEHOLD."', C.rep); }],
    ['WHO WATCHES?', 'the eyes on this floor', () => { const n = f.cams.filter(c => !c.dead).length + (f.arm ? 1 : 0) + (f.wscans || []).length; for (const c of f.cams) if (!c.dead) f.seen[c.y][c.x] = true; say('ORACLE: "' + n + ' EYE' + (n === 1 ? '' : 'S') + '. ' + (n ? 'I HAVE SHOWN YOU WHERE THEY HANG.' : 'NONE. HOW RESTFUL.') + '"', C.rep); }],
  ] };
  // (batch K) a JUNCTION BOX: the power, once; a TELEPORTER: to its other pad (not spent)
  if (kind === 'J') return { title: 'JUNCTION BOX', line: 'a fat red switch.', opts: [['POWER OFF', 'every room dark for 25 turns, the belts stopped.', () => { f.powerOff = 25; say('the JUNCTION BOX clunks. the power\'s out, 25 turns.', C.accent); }]] };
  if (kind === 'O') { const st = f.stations.get(key); return { title: 'TELEPORTER', line: 'it hums.', keep: true, opts: [['GO', 'to the other pad.', () => { const [x, y] = st.to.split(',').map(Number); S.x = x; S.y = y; S.slide = null; say('zap. the other pad.', C.rare); }]] }; }
  // a set floor's RE-UP (EPISODE 1: Greg, 2026-12-01, in place of its SUPPLY DROPs): its one tool, new to you or not
  if (kind === 'R' && (f.stations.get(key) || {}).gear) { const st = f.stations.get(key), it = SNK_ITEMS[st.gear], have = gear(st.gear), room = have || S.gear.length < GEAR_SLOTS;
    return { title: 'RE-UP', line: room ? 'one tool in it. tap it to take it.' : 'no room: ' + GEAR_SLOTS + ' kinds of tool at most.', opts: room ? [['+' + st.n + ' ' + itemName(it), itemDesc(it), () => { if (have) have.n += st.n; else S.gear.push({ key: st.gear, n: st.n }); say('RE-UP: +' + st.n + ' ' + itemName(it) + '. it\'s in the tray.', C.green); }]] : [] }; }
  if (kind === 'R') return { title: 'RE-UP', line: 'one of these.', opts: [
    ['+1 INT', 'INT ' + S.int + '/' + S.intMax, () => { S.int = Math.min(S.intMax, S.int + 1); say('RE-UP: +1 INT.', C.green); }],
    ...S.gear.map(({ key: k }) => ['+1 ' + SNK_ITEMS[k].name, 'you have ' + gear(k).n, () => { gear(k).n++; say('RE-UP: +1 ' + SNK_ITEMS[k].name + '.', C.green); }])] };
  if (kind === 'B') return { title: 'BAG SWAP', line: 'your loadout for another (all new).', opts: loadoutOpts(S.kit) };
  // A CHIP RACK: 2 passives you don't have (its own draw, from the seed); take one and it's yours for the run
  // a CHIP RACK (Greg, 2026-11-25): 2 skills you don't have and 1 augment, any (the tree's); pick one, yours for the
  // rest of the run, on top of your loadout (its 2 augments too). A set floor's rack: its own chips.
  if (kind === 'Q') { const st = f.stations.get(key), rr = rngFrom(hashStr(S.seed + ':chip:' + key + ':' + S.fi)), not = k => !S.passives.includes(k);
    const skills = Object.keys(NODES).filter(k => !k.startsWith('pk:') && !NODES[k].aug), augs = Object.keys(NODES).filter(k => NODES[k].aug);
    const pick = st.chips || (st.chips = [...shuffled(skills, rr).filter(not).slice(0, 2), ...shuffled(augs, rr).filter(not).slice(0, 1)]);
    return { title: 'SKILL BOOK', line: 'pick one: yours for the rest of the run, on top of your loadout.', opts: pick.filter(not).map(k => [SNK_CHIPS[k][0] + (NODES[k] && NODES[k].aug ? ' (augment)' : ' (skill)'), SNK_CHIPS[k][4], () => { S.passives.push(k); setPassives(); say('LEARNED: ' + SNK_CHIPS[k][0] + '. ' + SNK_CHIPS[k][6], C.rare); }]) }; }
}
// the station next to you (not spent), if any
function stationBeside(f) { return stationsBeside(f)[0] || null; }
// every one beside you (ACTIONS lists each: a VENDING machine and a COFFEE machine side by side, say)
function stationsBeside(f) {
  const out = [];
  for (const [i, j] of [[0, 0], ...D4]) { const k = (S.x + i) + ',' + (S.y + j), st = f.stations && f.stations.get(k); if (st && !st.used) out.push({ key: k, st }); }   // ([0, 0]: the one you stand on)
  return out;
}
// A LOOT CACHE (Greg, 2026-11-25): no choosing; you find what's in it. Its value counts only if you get out (the end
// screen; in the game, turned into real rewards when you cash out).
function takeLoot(f, key, st) {
  const [n, v] = (st.finds || shuffled(st.rich ? CEO_FINDS : st.trash ? TRASH_FINDS : LOOT_FINDS, f.beltR))[0];
  (S.loot = S.loot || []).push([n, v]); say('you find ' + n.toLowerCase() + ' (' + v + ' CR). it counts if you get out.', C.money);
  const [x, y] = key.split(',').map(Number); set(f, x, y, '.'); f.stations.delete(key); tutCheck && tutCheck(); tick(); look(); draw();
}
function openStation(f, key, st) { if (S.cloak > 0) { S.cloak = 0; say('the CLOAK drops as you reach for it.', C.money); } if (st.mimic) return wakeMimic(f, key); if (st.kind === 'L') return takeLoot(f, key, st); S.popup = Object.assign(stationMenu(st.kind, f, key), { key, kind: st.kind }); draw(); }
function chooseStation(i) {
  const p = S.popup, f = F(); if (!p || !p.opts[i] || p.info) return;
  if (p.mine) { p.sel = i; K.POP.focus = i; return draw(); }   // (YOUR KIT: that one's text, over the list)
  if (p.plain) { S.popup = null; return p.opts[i][2](); }   // (the ACTIONS menu: each does its own turn)
  p.opts[i][2]();
  // ROOT: a terminal gives more picks (the same turn's worth: one tick for all of them)
  p.n = (p.n || 0) + 1;
  if (p.kind === 'T' && pass('NP2') && p.n < pass('NP2').picks) { f.stations.get(p.key).used = true; p.opts.splice(i, 1); p.line = 'ROOT: one more.'; look(); return draw(); }
  if (p.keep) { S.popup = null; tick(); look(); return draw(); }   // (VENDING: not spent; each go a turn)
  f.stations.get(p.key).used = true; S.popup = null;
  // (a LOOT CACHE you've taken from is gone: Greg, 2026-11-24)
  if (p.kind === 'L') { const [x, y] = p.key.split(',').map(Number); set(f, x, y, '.'); f.stations.delete(p.key); }
  tick(); look(); draw();
}
return { TERM_CMDS, TERM_PACKS, ownedPacks, termOffer, ringRoom, stationMenu, stationBeside, stationsBeside, takeLoot, openStation, chooseStation,
  setRun: s => { S = s; } };
};
