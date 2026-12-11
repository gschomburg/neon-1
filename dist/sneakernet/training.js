// NeoN+1 sneakernet/training.js: THE TRAINING, SNEAKERNET's EPISODE 1 (docs/NEW_USER.md, "The training floors"):
// DIALUP's beats, his lines and questions, what he points at, the training's locks and checkpoints. Split out of
// sneakernet.js (code review F6). The floors themselves are gen.js's (EP1).
// SNK.makeTraining(env) gives the names sneakernet.js takes back (see the return). env (sneakernet.js): the game (GAME),
// the floor helpers (at, inb, inRect, camAt, route, D4, EP1, SW, MAP_Y), the run's verbs (F, say, deny, look, draw,
// setPassives, closeScreen, SND), the popups' (CO, isLine, rgba, C), and the main closure's mutable state, read through calls: scr(),
// screen(), helpOpen(), g(), L(); flash() starts the hit flash; showScreen(kind, scr) and screenEnv() open THE LOADOUT.
// The run (S): its own copy, set by setRun. sneakernet.js newRun calls it, the one place S is assigned: a new place that
// assigns S has to call it too.
// Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/training.js', 'v16.98']);
var SNK = window.SNK = window.SNK || {};

SNK.makeTraining = (env) => {
const { GAME, at, inb, inRect, camAt, route, D4, EP1, SW, MAP_Y, F, say, deny, look, draw, setPassives, closeScreen, SND, CO, isLine, rgba, C } = env;
let S = null;   // (the run: setRun)
// THE KIT PICK (Greg, 2026-12-02: "they should really be the same thing... maybe the one in the training only shows 2"):
// the real kit picker, THE LOADOUT (sneakernet/loadout.js), with two kits: SYSOP's LITE ones (named so they aren't taken
// for the real GHOST and BRUTE: no augment, no tools, a skill on loan). DIALUP's lines go over it (drawScreen), then his
// "> pick GHOST LITE" prompt; diving in with BRUTE LITE shakes, and he says why in the prompt (tutNo).
const TRAIN_LITE = {
  NK1: { name: 'GHOST LITE', about: "SYSOP's demo GHOST: LOOP on loan. no augment, no tools: you find those on the way in.", lend: ['NP1'] },
  NK3: { name: 'BRUTE LITE', about: "SYSOP's demo BRUTE: HANDS I on loan. no augment, no tools: you find those on the way in.", lend: ['NP3'] },
};
// (where things sit on THE LOADOUT, for his lines: sneakernet/loadout.js draw. The tabs side by side from x 0, 5 wide,
// 3 tall; the rows at 12-20; the dive-in button 29 wide at 3, rows 22-25; the card from row 29, a row lower than usual for his prompt)
const LO_TABS = { sx: 0, sy: 3, w: 11, h: 3 }, LO_GHOST = { sx: 0, sy: 3, w: 5, h: 3 }, LO_TOOLS = { sx: 0, sy: 16, w: 36, h: 3 }, LO_CARD = { sx: 0, sy: 29, w: 36, h: 1 }, LO_DIVE = { sx: 3, sy: 22, w: 29, h: 4 };
const SCREEN_CO_ROW = 27;   // (his prompt over THE LOADOUT: on the line between the button and the card, covering neither)
function trainLoadout() {
  env.showScreen('loadout', SNK.makeLoadout(Object.assign(env.screenEnv(), { KITS: Object.keys(TRAIN_LITE), lite: TRAIN_LITE, kit: 'NK1', back: () => {}, go: trainGo })));
}
function trainGo(k) {
  if (k !== 'NK1') return tutNo('not that kit.', 'not that one. BRUTE\'s for walking through people. we\'re not here to punch anybody... yet.');
  closeScreen(); S.kit = k; S.kitPicked = true; S.passives = [...TRAIN_LITE[k].lend]; setPassives();   // (the skill on loan only: no gear yet)
  say('GHOST LITE: LOOP. tools come later.', C.rep); look(); tutCheck(); draw();
}
// A wrong move in the training (Greg, 2026-12-02: "not that kit" shakes; his word on it goes in his prompt, as POPS's
// "ouch. not that one." does): the screen shakes, `short` on the message line, and DIALUP says `quip` in his prompt for a
// moment. No prompt up: it all goes on the message line.
function tutNo(short, quip) {
  const p = CO.pop, now = performance.now();
  if (quip && p && p.mini && taskOn()) { p.altFull = quip; p.altT = now; p.altUntil = now + Math.max(2200, quip.length * 55); if (GAME.sound) GAME.sound('talk'); return deny(short); }
  return deny([short, quip ? 'DIALUP: "' + quip + '"' : ''].filter(Boolean).join(' '));
}
// ONE THING IN FOCUS (Greg, 2026-11-25): a beat's box is on the one thing that's next, unless two things each lead on.
// Away from it: the thing. On it (or beside it, for a station): the ACTIONS button. Walk off and it moves back.
const onIt = p => S.x === p[0] && S.y === p[1] && !S.inDuct;
const byIt = p => onIt(p) || (!S.inDuct && D4.some(([i, j]) => S.x === p[0] + i && S.y === p[1] + j));
const useAt = (p, near = byIt) => near(p) ? [{ hit: 'use' }] : [p];
// WHAT A LINE POINTS AT (Greg, 2026-12-02: arrows on lines that didn't need them, or on the wrong thing): a beat's lines
// point at nothing, but its last, which points at its task (hl). at: { line index: f => [targets] } for one that should
// (null: nothing). on: { line index: f => ... } runs as that line comes up (a GLIMPSE: tutGlimpse).
// THE COPY PASS (Greg, 2026-12-02: "it still feels clunky"): one idea a popup, short enough to see the room round it;
// you try things as he tells you (walk, WAIT); the FLARE first in the dark room, then its cover one thing at a time.
// (The words are in docs/NEW_USER_COPY.md too: change both together.)
const HUD_INT = () => [{ sx: SW - 9, sy: 2, w: 4 + S.intMax }], HUD_ALERT = () => [{ sx: 8, sy: 3, w: 6 + S.heatMax }], MSG_ROW = () => [{ sx: 0, sy: 6, w: SW }];
const guardAt = f => { const g = f.pats.find(p => p.guard); return g ? [[g.x, g.y]] : []; };
const patrolAt = f => { const p = f.pats.find(p => !p.guard && S.vis[p.y][p.x]); return p ? [[p.x, p.y]] : []; };
// the trail's cell nearest you (the 'out' beat's arrow): the way you came in, as drawn (drawFrame's trail)
const trailNear = f => { const tr = f.trail.slice(0, f.trailIn == null ? f.trail.length : f.trailIn).filter(([x, y]) => at(f, x, y) === '.' && (S.vis[y][x] || f.seen[y][x]) && !(x === S.x && y === S.y));
  tr.sort((a, b) => Math.hypot(a[0] - S.x, (a[1] - S.y) * 2) - Math.hypot(b[0] - S.x, (b[1] - S.y) * 2)); return tr.slice(0, 1); };
const TUT = [
  // the intro, then the kit pick (as POPS does it: one idea a popup; NEXT between them)
  { id: 'intro', floor: 0, when: () => true, lines: [
    '...eeeee-kshhhh. there. connected.\n\nhold the line. it\'s 2400 baud. everything takes a second.',
    'this is OFFICEVERSE. not a place: a program. SYSOP wrote it in 1994. an office you walk around in, instead of a menu you scroll.',
    // (Greg, 2026-12-02: DIALING IN has him say "not a menu. it's a place": you call him on it)
    { ask: [['didn\'t you just say it was a place?', 'it\'s a program that\'s a place. keep up.']] },
    'the corps loved it. every one of them bought a copy and built their insides in it.',
    'then everybody stopped logging in, and nobody shut it off. those copies are still running. still wired to everything.',
    // (Greg, 2026-12-02: the back door joke's gone; the back door itself is the story: the patch)
    'that\'s SNEAKERNET. you dial into a corp\'s old OFFICEVERSE and walk right in. through my back door, once it works again.',
    'this one\'s SYSOP\'s own copy: the free demo, EPISODE 1. nothing in here is real, so mess up all you like.',
    // your question (Greg, 2026-12-01; docs/NEW_USER_COPY.md): a pick closes it, and his answer is the next line (tutLines)
    { ask: [['if i die in OFFICEVERSE, do i die in real life?', 'what do you think this is, a movie? you get booted out, and you breach the corp the old-fashioned way.\n\nand they ban the account. i have to make you a new one.'],
      ['are they going to charge me when the trial runs out?', 'don\'t worry about it. once my patch is in, that\'s taken care of.'],
      ['this looks worse than i remember. can we install graphics mods?', 'no. it\'s 1994 in there. those polygons are load-bearing.']] },
    'save your questions till we\'re done. where was i?',
    'right. it\'s turn based, like the old games. nothing moves till you do. take your time. i always did.',
  ] },
  // the kit pick, on THE LOADOUT (trainLoadout: it opens with the beat; his lines point at its parts)
  { id: 'kit', floor: 0, when: () => true, kit: true, act: 'pick GHOST LITE', done: () => S.kitPicked,
    hl: () => { const s = env.scr(); return s && s.kitFor && s.tab === s.kitFor.indexOf('NK1') ? [LO_DIVE] : [LO_GHOST]; }, lines: [
    'first, a kit. this is your LOADOUT. you\'ll see it at the start of every job.',
    'a tab up here for each kit.',
    'every kit is the same rows: an AUGMENT, TOOLS, SKILLS. touch one and the card down here says what it does.',
    'real pros build their own, from the skills and tools in their DECK. you get SYSOP\'s LITE kits: no augment, no tools. you find those on the way in.',
    'for the demo, take GHOST LITE. it\'s built for sneaking. then dive in.',
  ], at: { 0: () => [], 1: () => [LO_TABS], 2: () => [LO_CARD], 3: () => [LO_TOOLS] } },
  // (INT, Greg, 2026-12-01: what a real job costs you; the training never takes it. "a guard's grab" read wrong: they taser you)
  { id: 'start', floor: 0, when: () => true, lines: [
    'remember: in here you\'re NEW_USER. if they catch you, they ban the account. not you.',
    'on a real job you\'ve got INT, top right. a guard tasers you: that\'s one. a SCANNER\'s beam: one. run out and the job\'s over.',
    'in here nobody tasers anybody. get caught and you just go back a room.',
    'they added new controls in 1.4: a stick. press anywhere and it comes up under your finger. drag the way you want to go.',
    'WASD and the arrow keys still work. every step you take is a turn.\n\ngo on. walk around a bit.',
  ], at: { 1: HUD_INT }, act: 'take a few steps', hl: () => [], done: () => S.turn - S.tut.turn0 >= 3 },
  // (Greg, 2026-12-02: you try it as he tells you: a few steps, then a WAIT or two)
  { id: 'wait', floor: 0, when: () => true, lines: [
    'good. you can stand still, too. WAIT lets a turn go by: the WAIT button (·) in your tray, or space.',
  ], act: 'WAIT a couple of turns', hl: () => [{ hit: 'wait' }], done: () => (S.tut.waits || 0) >= 2 },
  { id: 'sign', floor: 0, when: () => true, lines: [
    'sometimes waiting\'s the best move there is.',
    'you can tap anything to see what it is: walls, doors, bots, signs.',
    'start with that sign on the wall (¶). SYSOP\'s rules. he loves it when people read the rules.',
  ], act: 'tap the sign (¶) to read it', hl: () => [EP1.signA], done: () => S.tut.read },
  { id: 'supply1', floor: 0, when: () => true, lines: [
    'SYSOP leaves supplies lying around. that R is a RE-UP.',
    'stand on it and hit ACTIONS. ACTIONS does whatever can be done right where you are.',
  ], at: { 0: () => [EP1.supply1] }, act: 'stand on the RE-UP (R), ACTIONS', hl: () => useAt(EP1.supply1, onIt), done: f => f.stations.get(EP1.supply1 + '').used },
  { id: 'toB', floor: 0, when: () => true, lines: [
    'a FLARE. a TOOL is one use each. it sits in your tray, down at the bottom.',
    'hang on to it. you\'ll want it in the next room.',
  ], at: { 0: () => [{ hit: 'gflare' }] }, act: 'through the door (+) to the next room', hl: () => [[9, 16]], done: () => inRect(EP1.B) },
  // (Greg, 2026-12-02: the FLARE at the start of the dark room, then the cover, one thing a popup, lit up)
  { id: 'dark', floor: 0, when: () => inRect(EP1.B), lines: [
    'dark in here. you can\'t see far in the dark. neither can they.\n\nthe dark is on your side.',
    'but you don\'t walk a room blind. a FLARE lights the whole floor for a few turns, right through the walls.',
  ], act: 'use your FLARE: tap it in the tray', hl: () => [{ hit: 'gflare' }], done: () => S.flare > 0 },
  { id: 'cover', floor: 0, when: () => true, lines: [
    'there. now: things to hide behind.',
    'a desk (▄) is HALF COVER. stand right next to it and it hides you from whoever\'s on the other side.',
    'a plant (Y) is FULL COVER. step into it, and only something right beside you can see you.',
    'a pillar (▪) blocks everything. nothing sees through it.',
    'step into cover and the line up top tells you which kind.',
  ], at: { 1: () => EP1.desks, 2: () => [EP1.plant], 3: () => [EP1.pillar], 4: MSG_ROW } },
  { id: 'cam', floor: 0, when: () => S.vis[EP1.cam1[1]][EP1.cam1[0]], lines: [
    'and that\'s why you light a room. see that? a CAM (¢). the red is where it\'s looking. it sweeps back and forth.',
    'two turns in its cone and it gets a good look. that\'s a box on your ALERT meter, up top.',
    // (Greg, 2026-12-02: what a tripped alarm does: trip(), and the job's pay: engine/snk_nodes.js SNK_NODE.rep)
    'fill all three and the ALARM trips. every bot on the floor comes for where you were, backup\'s on the clock, and the job pays less.',
    'in here, it just sends you back a room.',
    'your kit\'s passive, LOOP, buys you a turn: a CAM needs three looks, not two.',
    'keep to the desks. wait for it to swing away, then move.',
    // (Greg, 2026-12-02: PEEK here, where a door you can't see past first comes up; it's been on ACTIONS all along)
    'and once the FLARE\'s out: stand in a doorway, ACTIONS: PEEK. you lean out and look, without stepping out.',
  ], at: { 0: () => [EP1.cam1], 1: HUD_ALERT, 4: () => [{ hit: 'kit' }] }, act: 'get past the CAM: out the door at the top', hl: () => S.y >= 12 ? [EP1.doorCD] : [[27, 8]], done: () => S.fi === 0 && S.x >= 20 && S.y <= 11 },   // (past the CAM room: the hall up, or the guard post. Not "the GUARD's in sight": the FLARE shows him from the dark room)
  { id: 'guard', floor: 0, when: f => { const g = f.pats.find(p => p.guard); return g && S.vis[g.y][g.x]; }, lines: [
    'a GUARD (G). guards stand at a post and look around.',
    'this one hasn\'t looked around since \'99. on a real job they look around a lot more.',
    'get behind it, then ACTIONS: TAKE DOWN. or just step into it. it\'s out for a while, and your ALERT meter clears.',
    'from the front it\'s a fight: it still goes down, but it costs you INT. so, the back.',
  ], at: { 0: guardAt }, act: 'take the GUARD down from behind', hl: guardAt, done: f => f.pats.some(p => p.guard && p.ko > 0) },
  { id: 'toE', floor: 0, when: () => true, act: 'on down the hall to the next room', hl: () => S.x >= 19 ? [[19, 5]] : [[12, 5]], done: () => S.vis[EP1.chips[1]][EP1.chips[0]] },
  { id: 'chips', floor: 0, when: f => S.vis[EP1.chips[1]][EP1.chips[0]], lines: [
    'a SKILL BOOK (S). he leaves them lying around.',
    'read one and you learn a PASSIVE: always on, for the rest of the run. you\'ll find these in the corps too.',
    'this one\'s got two. ECHO: the floor\'s shape, and patrols near you, through the walls. TAGGED: mark a bot and see it anywhere.\n\neither one helps downstairs.',
    'tap your kit\'s name, top left, any time. it lists your passives and your tools.',
  ], at: { 0: () => [EP1.chips], 3: () => [{ hit: 'kit' }] }, act: 'read the SKILL BOOK (S): pick a passive', hl: () => useAt(EP1.chips), done: f => f.stations.get(EP1.chips + '').used },
  { id: 'stairs', floor: 0, when: () => true, lines: [
    'files are downstairs. they always are.',
    'stairs (▼): stand on them, then ACTIONS: DOWN. you come back up the same way.',
  ], act: 'go down the stairs (▼)', hl: () => useAt(EP1.stairs, onIt), done: () => S.fi === 1 },
  // (Greg, 2026-12-02: the TERMINAL's line was too long to see the room round it: two)
  { id: 'hack', floor: 1, when: () => true, lines: [
    'rule five\'s my favorite.\n\n...you\'ll notice there\'s no rule five on the wall.',
    'see that CAM? it\'s watching the way out. we could sneak past it.\n\nor we turn it off.',
    'a TERMINAL (T), over there. stand next to one, hit ACTIONS, and pick a command.',
    'each one\'s good for one command, then it locks you out. pick CAMS OFF.',
    'get to it behind the shelves and the desks, where the CAM can\'t see you.',
  ], at: { 1: () => [EP1.cam2], 2: () => [EP1.term], 3: () => [EP1.term] }, on: { 2: f => tutGlimpse(f, EP1.term) }, act: 'kill the CAM: the TERMINAL (T), CAMS OFF', hl: () => useAt(EP1.term), done: f => camAt(f, EP1.cam2).off > 0 },
  { id: 'toHall', floor: 1, when: () => true, act: 'out the door on (+)', hl: () => [EP1.doorL], done: () => S.vis[EP1.supply2[1]][EP1.supply2[0]] },
  { id: 'darts', floor: 1, when: f => S.vis[EP1.supply2[1]][EP1.supply2[0]], lines: [
    'another RE-UP. DARTS this time.',
    'a DART puts the nearest patrol you can see to sleep. quiet. it does wake up again.',
  ], at: { 0: () => [EP1.supply2] }, act: 'take the DARTS from the RE-UP (R)', hl: () => useAt(EP1.supply2), done: f => f.stations.get(EP1.supply2 + '').used },
  { id: 'toLoop', floor: 1, when: () => true, act: 'on through the next door (+)', hl: () => [[21, 3]], done: f => f.pats.some(p => !p.guard && S.vis[p.y][p.x]) },
  { id: 'patrol', floor: 1, when: f => f.pats.some(p => !p.guard && S.vis[p.y][p.x]), lines: [
    'a PATROL (P). bots. they\'ve been walking that loop since \'99.\n\nthey\'re tired. they\'re not blind.',
    'a patrol looks the way it walks: the orange. if it sees you, it chases. if it catches you, it costs you INT.',
    'ways past: wait for its back. take it down from behind, like the guard. or put it to sleep with a DART.',
    'or the vent (▫) in the corner: a duct under the floor. nothing sees you down there, but every step takes 2 turns.',
    // (Greg, 2026-12-02: KNOCK comes in here, as a way round a patrol; the training holds it back till now: actions())
    'and a new one: KNOCK. stand by a wall, or anything solid, and ACTIONS: KNOCK. the patrols near come to look. pull it off its loop, then go round.',
    // (Greg, 2026-12-02: the LOOT CACHE was never pointed out)
    'see the £ in the corner? a LOOT CACHE. whatever\'s in it counts if you get out. worth a detour.',
  ], at: { 0: patrolAt, 2: () => [{ hit: 'gdarts' }], 3: () => [EP1.vent], 5: () => [EP1.loot] }, act: 'get past the PATROL to the door at the bottom', hl: f => S.inDuct ? [] : [[28, 13], EP1.vent, ...(S.gear.some(g => g.key === 'darts' && g.n > 0) && f.pats.some(p => !p.guard && !(p.ko > 0) && S.vis[p.y][p.x]) ? [{ hit: 'gdarts' }] : [])], done: () => S.y >= 14 },
  { id: 'captcha', floor: 1, when: () => S.vis[EP1.captcha[1]][EP1.captcha[0]], lines: [
    'locked. a CAPTCHA DOOR (?). stand next to it, ACTIONS, and pick the right glyph. pick wrong and your ALERT goes up.',
    'he never could remember a password. somebody wrote it on a STICKY NOTE (n), back in the loop room. tap it to read it.',
  ], at: { 0: () => [EP1.captcha] }, act: 'open the CAPTCHA DOOR: the sticky note (n) has it', hl: () => S.tut.note ? useAt(EP1.captcha) : [EP1.note], done: f => !f.captcha.get(EP1.captcha + '').locked },   // (S.tut.note: you've read it, before this beat too: tutCheck)
  // (Greg, 2026-12-02: "the rule he banned me for" is gone from here: you don't upload in the demo)
  { id: 'payload', floor: 1, when: f => f.payload && S.vis[f.payload.y][f.payload.x], lines: [
    'there. the file ($). on a real job, that\'s the PAYLOAD: what you came in for.',
    'the second you take it, an ALARM starts counting down, top right.',
    'on a real job, when it hits zero, SECURITY comes in. more every few turns, and smarter than these old drones.\n\nso don\'t stick around.',
  ], at: { 0: () => [EP1.payload] }, act: 'take the file ($)', hl: () => [EP1.payload], done: () => S.have },
  // (Greg, 2026-12-02: the trail gets an arrow, and he says up front it's not the way out today)
  { id: 'out', floor: null, when: () => true, lines: [
    'go. ...don\'t run. well. run a little.',
    'see the dots (•)? your trail: the way you came in.',
    // (Greg, 2026-12-01: push the clean ways out; the bonuses are engine/snk_nodes.js SNK_NODE.rep)
    'on a real job, a good sneaker follows it back out their own door (⌂). that pays best. more if nobody saw you and nothing tripped.',
    'door too hot? go up. every corp has a ROOF. call the hover and hold out till it lands. it pays the same as the door.',
    'today, skip all that. take the FIRE EXIT (◘): out now, but loud. everybody hears it.',
  ], at: { 1: trailNear }, act: 'out the FIRE EXIT (◘)', hl: () => onIt(EP1.fire) || (S.fi === 0 && onIt([5, 21])) ? [{ hit: 'use' }] : S.fi === 1 ? [EP1.fire] : [[5, 21]], done: () => S.over },   // (Greg, 2026-12-01: the demo points at the fire exit; your door still ends it, if you went back up)
];
// the training's locks (Greg, 2026-11-25): a door shut till a beat's done ([door, floor, the beat])
const TUT_LOCKS = [[[9, 16], 0, 'supply1'], [[19, 17], 0, 'cover'], [[19, 5], 0, 'guard'], [EP1.doorL, 1, 'hack'], [[21, 3], 1, 'darts']];
const tutDone = id => S.tut && S.tut.done.has(id);
const tutLocked = (f, x, y) => !!S.tut && TUT_LOCKS.some(([[dx, dy], fl, id]) => dx === x && dy === y && S.floors[fl] === f && !tutDone(id));
const tutBeat = () => S.tut && TUT[S.tut.i];
// a beat's lines, one popup each (as POPS: one idea a popup), NEXT between them; after the last, its kit pick or its task
// A line can be your question (Greg, 2026-12-01): { ask: [[what you ask, his answer]...] }. It's a box titled with your
// handle, on your card's colors (host.you); pick one and it closes, and his answer is the next line. You have to pick
// (CLOSE is a wrong move: popClose).
function tutLines(b, i) {
  const last = i === b.lines.length - 1, l = b.lines[i];
  const next = () => { if (!last) { tutLines(b, i + 1); return draw(); } tutCheck(); draw(); };
  if (l && l.ask) {
    const you = GAME.you ? GAME.you() : { name: 'YOU' };
    S.popup = { title: you.name, titleFg: you.fg, titleBg: you.bg, line: '', plain: true, ask: true,
      opts: l.ask.map(([q, a], n) => [q, '', () => { if (l.ask.length > 1) S.tut.asked0 = n; S.popup = { title: 'DIALUP', kind: 'line', line: a, plain: true, opts: [[last ? 'OK' : 'NEXT', '', next]] }; draw(); }]) };   // (asked0: the end's questions ask it again)
    return;
  }
  const at = b.at && b.at[i] !== undefined ? b.at[i] : last ? b.hl : null;
  if (b.on && b.on[i]) b.on[i](F());
  // (beat: a GLIMPSE stays lit through the beat's lines)
  S.popup = { title: 'DIALUP', kind: 'line', line: l, plain: true, at, beat: b.id, opts: [[last ? 'OK' : 'NEXT', '', next]] };
  if (S.glimpse && !S.glimpse.pop) S.glimpse.pop = S.popup;   // (lit while this line's up: glimpseDraw)
}
// A GLIMPSE (Greg, 2026-12-02: F2 talks about a TERMINAL you can't see yet): the room round a thing, lit while
// DIALUP's line about it is up; click on and it fades back to dark (GLIMPSE_FADE). The thing stays seen, so its box
// goes on breathing. Nothing moves while he talks, so the lit map can stand in for S.vis till it goes.
const GLIMPSE_FADE = 350;
function tutGlimpse(f, [tx, ty]) {
  const ro = f.roomOf && f.roomOf.get(tx + ',' + ty), cells = ro ? ro.cells : [[tx, ty]], keep = S.vis, lit = keep.map(r => r.slice());
  for (const [x, y] of cells) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (inb(x + i, y + j)) lit[y + j][x + i] = true;   // (and its walls)
  f.seen[ty][tx] = true; S.vis = lit;
  S.glimpse = { keep, lit, pop: null, out: 0, cells: lit.flatMap((r, y) => r.map((v, x) => v && !keep[y][x] && !(x === tx && y === ty) ? [x, y] : null)).filter(Boolean) };
}
// each frame, after the map: the line's gone? the lit cells fade to the ground, then S.vis goes back. True: draw again.
function glimpseDraw(now) {
  const G0 = S.glimpse; if (!G0) return false;
  const g = env.g(), L = env.L();
  if (S.vis !== G0.lit) { S.glimpse = null; return false; }   // (a turn's look() took over)
  if (S.popup === G0.pop || (G0.pop && G0.pop.beat && isLine(S.popup) && S.popup.beat === G0.pop.beat)) return false;   // (the rest of its beat's lines too)
  if (!G0.out) G0.out = now;
  const k = Math.min(1, (now - G0.out) / GLIMPSE_FADE);
  if (k >= 1) { S.vis = G0.keep; S.glimpse = null; return true; }
  g.fillStyle = rgba(C.bg, k); for (const [x, y] of G0.cells) g.fillRect(L.ox + x * L.cw, L.oy + (MAP_Y + y) * L.ch, L.cw, L.ch);
  return true;
}
// DIALUP's lines, one popup each (NEXT, then OK), then `then`
function dialupSay(lines, then) {
  const go = i => { const last = i === lines.length - 1;
    S.popup = { title: 'DIALUP', kind: 'line', line: lines[i], plain: true, opts: [[last ? 'OK' : 'NEXT', '', () => { if (!last) go(i + 1); else then(); draw(); }]] }; };
  go(0);
}
// DIALUP's questions, at the end (Greg, 2026-12-01; docs/NEW_USER_COPY.md): a menu you come back to. Ask any; his
// answer, then the menu again, with what you've asked dimmed (boxRows p.dim). The last one ends it: the end screen
// (leave). It's your question box (tutLines' ask), so CLOSE is a wrong move here too (popClose).
const TUT_END_OPEN = ["that's the demo. got questions? ask. it's a local call."];
const TUT_END = [
  ['what are we doing all this for?', () => ["the patch. we get it onto SYSOP's board, and it goes out to every copy of OFFICEVERSE. my back door works again.",
    'then you dial into a real corp with the same login, and you sneak in instead of breaching it.']],
  // (asked at the start too, asked0 0: he's heard it)
  ['if i die in OFFICEVERSE, do i die in real life?', () => S.tut.asked0 === 0 ? ['...we did this one.', 'no. you get booted, and you breach it the old-fashioned way.\n\nand i make you a new account. again.']
    : [TUT[0].lines.find(l => l.ask && l.ask.length > 1).ask[0][1]]],
  ['i was having fun breaching corps the old way.', () => ['the old way. listen to you. click click tap. loot boxes. exotic skins out of a slot machine.',
    'you know what i did for DOOMSDAY II? stood in line at midnight. in the rain. went home and sat in the download queue till sunrise.\n\n2400 baud. the progress bar went backwards twice. i loved every minute of it.',
    'relax. you can still breach and tap all you want.\n\nbut a runner who knows a little history, who can actually sneak? that\'s worth something.']],
  // (Greg, 2026-12-02: the next job is only for the quest's run; played again from HOW TO PLAY, how to find a sneak)
  ['ok. let\'s get this show on the road.', () => GAME.onQuest && !GAME.onQuest() ? ['right. out on the NET, a ▼ next to a corp means it\'s got an OFFICEVERSE.', 'tap the corp and pick SNEAK. i\'ll call when you\'re in.']
    : ["right. the job: my patch, onto SYSOP's board.", "next run, his board's on your map: a ▼ next to a corp in sector 1. tap it and SNEAK. i'll call when you're in."], true],
];
function tutEnd(done) {
  const you = GAME.you ? GAME.you() : { name: 'YOU' }, asked = S.tut.endAsked = S.tut.endAsked || new Set();
  S.popup = { title: you.name, titleFg: you.fg, titleBg: you.bg, line: '', plain: true, ask: true, dim: asked,
    opts: TUT_END.map(([q, a, last], n) => [q, '', () => { asked.add(n); dialupSay(a(), last ? done : () => tutEnd(done)); }]) };
}
// after a look (and after an OK): the beat in hand. Not said yet and due: say it (or the kit pick). Said, and done (or
// nothing to do): on to the next, and check that one too.
function tutCheck() {
  if (!S.tut || S.over) return;
  const f = F();
  // the STICKY NOTE, read any time on F2 (a tap, READ NOTE: each checks after): the CAPTCHA beat points at the door
  if (S.info && S.fi === 1 && S.info.x === EP1.note[0] && S.info.y === EP1.note[1]) S.tut.note = true;
  for (let n = 0; n < TUT.length; n++) {
    const b = tutBeat(); if (!b) return;
    if (!S.tut.said) {
      if (S.popup || S.form || !(b.floor == null || b.floor === S.fi) || !b.when(f)) return;
      S.tut.said = true; S.cp = { fi: S.fi, x: S.x, y: S.y }; S.tut.turn0 = S.turn; S.tut.waits = 0;   // (turn0, waits: the walk and WAIT beats count from here)
      if (b.kit && !env.screen()) trainLoadout();   // (the kit pick: THE LOADOUT first, his lines over it)
      if (b.lines) { tutLines(b, 0); return; }
    }
    if (b.kit && !b.done(f) && !env.screen()) { trainLoadout(); return; }   // (gone without a pick: again)
    if (S.popup && (isLine(S.popup) || S.popup.ask)) return;   // (still on its popup, or your question)
    if (b.done && !b.done(f)) return;                   // (its task isn't done yet)
    S.tut.done.add(b.id); S.tut.i++; S.tut.said = false;
  }
}
// the task: DIALUP's small callout under the map, blocking nothing (coDraw). The kit pick's box doesn't stop it: it's
// what the task is about.
const taskOn = () => { const b = tutBeat(); return !!(S && S.tut && !S.over && S.tut.said && b && b.act && !S.popup && !S.form && b.done && !b.done(F())); };
// WHAT HE POINTS AT PULSES (Greg, 2026-12-02: as the game's trainings do it, engine/callouts.js buildTutorial: the
// thing itself grows and shrinks, in place of the old box round it). The beat in hand's targets: a map cell you've
// seen, a screen rect ({ sx, sy, w }: the HUD), or a button ({ hit }: found in the last frame's hits). drawFrame
// works them out first (PULSE), and put() draws whatever falls in one scaled round its middle.
// (The sizes: engine/callouts.js pulses a tile 0.045 and a pulse target 0.09; a map cell is small, so more.)
const PULSE_MS = 1100, PULSE_ONE = 0.12, PULSE_WIDE = 0.05;
function tutTargets(f) {
  const b = tutBeat(); if (!b || !S.tut.said || S.over || env.helpOpen() || (b.floor != null && b.floor !== S.fi)) return [];
  if (isLine(S.popup)) return S.popup.at ? S.popup.at(f) || [] : [];
  return !S.popup && b.hl && taskOn() ? b.hl(f) : [];
}
function tutPulseRects(f, lastHits, now) {
  if (!S || !S.tut) return [];
  const out = [];
  for (const t of tutTargets(f)) {
    if (Array.isArray(t)) { const [x, y] = t; if (S.vis[y][x] || f.seen[y][x]) out.push({ x, y: MAP_Y + y, w: 1, h: 1 }); }
    else if (t.hit) { const h = lastHits.find(h => h.id === t.hit); if (h) out.push({ x: h.x, y: h.y, w: h.w, h: h.h || 1 }); }
    else if (t.sx != null) out.push({ x: t.sx, y: t.sy, w: t.w, h: t.h || 1 });
  }
  const u = 1 - Math.cos(now / PULSE_MS * Math.PI * 2);
  for (const r of out) r.s = 1 + (r.w * r.h === 1 ? PULSE_ONE : PULSE_WIDE) * u;
  return out;
}
// caught in training (a patrol's grab, a full ALERT): back to where the last beat started. Nothing's lost.
function trainingCaught(why) {
  const cp = S.cp || { fi: 0, ...F().start };
  S.fi = cp.fi; S.x = cp.x; S.y = cp.y; S.inDuct = false; S.peek = null; S.heat = 0; S.slide = null;
  for (const f of S.floors) { f.trip = 0; for (const p of f.pats) { p.chase = 0; p.stun = 0; p.back = p.path && route(f, p.x, p.y, p.path[p.i][0], p.path[p.i][1]); } }
  say(why + ' back you go.', C.danger); env.flash(); SND.play('hurt'); S.caughtN = (S.caughtN || 0) + 1;   // (caughtN: sound.js skips the step back)
}

return { setRun: s => { S = s; }, TRAIN_LITE, SCREEN_CO_ROW, tutNo, tutDone, tutLocked, tutBeat, tutGlimpse, glimpseDraw, dialupSay,
  TUT_END_OPEN, tutEnd, tutCheck, taskOn, PULSE_MS, PULSE_WIDE, tutPulseRects, trainingCaught };
};
