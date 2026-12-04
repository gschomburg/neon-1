// NeoN+1 engine/help.js: HOW TO PLAY.
'use strict';
NEON_FILES.push(['engine/help.js', 'v16.63']);

// ---------------- How to play ----------------
// Two main tabs, each with a strip of sub-tabs under it (drawSubTabs, like THE CODEX's). Greg, 2026-11-23: BASICS
// (INTRO, NET, TRAY, TRAINING) and ADVANCED. ADVANCED's five sub-tabs fill the 36 columns exactly: a sixth won't fit.
const HELP_TABS = [
  { tab: 'BASICS', pages: [
    { id: 'intro', title: 'THE BASICS', tab: 'INTRO',
      paragraph: "it's your job to breach the corps. each corp's data center is a stack of layers, each one a grid of nodes.\n" +
        'one node per layer is real; the rest are ICE. guess the real node and tap it. ' +
        'guess right and you move on to the next layer. guess wrong and the ICE hit costs you integrity\u00a0(INT). then keep guessing. ' +
        'at 0 INT you crash. find the real node on the first try for bonus credits and +1 INT.',
      nodeTile: true, lootTile: true },
    { id: 'net', title: 'THE NET', tab: 'NET', build: buildNetPage },
    { id: 'tray', title: 'THE TRAY', tab: 'TRAY', build: buildTrayPage },
    { id: 'training', title: 'TRAINING', tab: 'TRAINING', build: buildTrainingPage },
  ] },
  { tab: 'ADVANCED', pages: [
    { id: 'runs', title: 'RUNS', tab: 'RUNS', build: buildRunsPage },
    { id: 'board', title: 'THE BOARD', tab: 'BOARD', build: buildBoardPage },
    { id: 'deck', title: 'YOUR DECK', tab: 'DECK', build: buildDeckPage },
    { id: 'bench', title: 'THE WORKBENCH', tab: 'BENCH', build: buildBenchPage },
    { id: 'pier', title: 'THE PIER', tab: 'PIER', build: buildPierPage },
  ] },
];
const HELP_PAGES = HELP_TABS.flatMap(t => t.pages);
const helpTabOf = i => HELP_TABS.findIndex(t => t.pages.includes(HELP_PAGES[i]));
const HELP_LAST = { page: 0 };   // where you were (this session): HOW TO PLAY opens there again

// ---- How to play page builders. One style everywhere: section headers in the
// accent color, plain text under them, game things drawn the way they look in game.
const HELP_W = 32;
// Keywords in HOW TO PLAY text, in their game colors (the user, 2026-10-28; THE BASICS first): ICE in the danger color,
// INT like the HUD's INT bars (not the word integrity), credits in money. kwCols(text) gives a colorAt for the line.
const HELP_KW = [[/\bICE\b/g, 'danger'], [/\bINT\b/g, 'accent'], [/\bcredits?\b|\b\d+cr\b/g, 'money']];
// Mod, gear and chip names in their rarity's color (Greg, the UI pass 2026-11-30; HOW TO PLAY and the codex's text).
// Built once, on first use: names in capitals, whole words only. Skipped: names under 4 letters (SIM, EGG), names
// that change (corrupted software), crew names (POPS is a person more often than his CALL gear), and a name two
// things share in different rarities (PHISH), KW_SKIP. Mods win over gear, gear over chips (PURGE).
let KW_NAMES = null;
const KW_SKIP = ['CODEX', 'GEAR'];   // chips named after a screen or a word the pages use plainly
function kwNames() {
  if (KW_NAMES) return KW_NAMES;
  const by = {}, clash = new Set(), crew = new Set(Object.values(typeof HACKERS === 'object' ? HACKERS : {}).map(h => String(h.name || '').toUpperCase()));
  const add = (name, rarity) => {
    if (typeof name !== 'string' || name.length < 4 || name !== name.toUpperCase() || crew.has(name) || KW_SKIP.includes(name) || !RARITY[rarity] || RARITY[rarity].hidden) return;
    if (by[name] === undefined) by[name] = rarity;
  };
  const fixed = o => { const d = Object.getOwnPropertyDescriptor(o, 'name'); return d && !d.get; };
  for (const k in MODS) if (!MODS[k].hidden && fixed(MODS[k])) add(MODS[k].name, MODS[k].rarity);
  const gear = {}; for (const k in ITEMS) if (!ITEMS[k].quest && !ITEMS[k].chip && fixed(ITEMS[k])) { const n = ITEMS[k].name; if (gear[n] && gear[n] !== ITEMS[k].rarity) clash.add(n); gear[n] = ITEMS[k].rarity; }
  for (const n in gear) if (by[n] === undefined) add(n, gear[n]);
  if (typeof DECK_CHIPS === 'object') for (const c of Object.values(DECK_CHIPS)) if (by[c[0]] === undefined) add(c[0], c[2]);
  for (const n of clash) delete by[n];
  const list = Object.keys(by).sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, m => '\\' + m));
  return (KW_NAMES = { by, re: list.length ? new RegExp('(?<![A-Za-z0-9_])(' + list.join('|') + ')(?![A-Za-z0-9_])', 'g') : null });
}
function kwCols(text, base = C.text) {
  const at = [], s = String(text), nm = kwNames();
  if (nm.re) for (const m of s.matchAll(nm.re)) for (let i = 0; i < m[0].length; i++) at[m.index + i] = rarityCol(nm.by[m[0]]);
  for (const [re, col] of HELP_KW) for (const m of s.matchAll(re)) for (let i = 0; i < m[0].length; i++) at[m.index + i] = C[col];
  return i => at[i] || base;
}
function helpKit(T, X) {
  const H = text => X({ text: text.padEnd(HELP_W), col: C.accent, bold: true });
  const P = (str, indent = 0) => wrapText(str, HELP_W - indent).forEach(l => { const t = (' '.repeat(indent) + l).padEnd(HELP_W); X({ text: t, colorAt: kwCols(t) }); });   // (keywords in color)
  return { H, P };
}

// A small overworld sample, drawn like the real map.
function netSample() {
  // 4 node rows (start, two layers, the final), 4 rows apart so the links read.
  const W = HELP_W, H = 13, rows = Array.from({ length: H }, () => Array(W).fill(' '));
  const cols = Array.from({ length: H }, () => Array(W).fill(null));
  const lanes = [5, 16, 27], R = [12, 8, 4, 0];
  const node = (lane, r, ch, col) => { const x = lanes[lane] - 1; [...`[${ch}]`].forEach((c, i) => { rows[R[r]][x + i] = c; cols[R[r]][x + i] = col; }); };
  // dotted link, like the real map; links you can take right now are brighter
  const link = (la, ra, lb, rb, col = C.dim) => {
    const dy = R[ra] - R[rb];
    for (let k = 1; k < dy; k++) {
      const f = k / dy, y = R[ra] - k;
      const x = Math.round(lanes[la] + (lanes[lb] - lanes[la]) * f);
      rows[y][x] = '·'; cols[y][x] = col;
    }
  };
  [0, 1, 2].forEach(l => link(1, 0, l, 1, C.mid));            // start -> layer 1 (all open)
  link(0, 1, 0, 2); link(0, 1, 1, 2); link(1, 1, 1, 2);        // layer 1 -> layer 2 (branching)
  link(2, 1, 1, 2); link(2, 1, 2, 2);
  [0, 1, 2].forEach(l => link(l, 2, 1, 3));                    // layer 2 -> final
  node(1, 0, '>', C.accent);
  rows[R[0]][lanes[1] - 3] = '@'; cols[R[0]][lanes[1] - 3] = C.bright;
  node(0, 1, 'P', C.bright); node(1, 1, '$', C.bright); node(2, 1, 'S', C.bright);
  node(0, 2, '+', C.bright); node(1, 2, 'C', C.bright); node(2, 2, '?', C.bright);
  node(1, 3, '!', C.danger);
  return rows.map((r, y) => ({ text: r.join(''), colorAt: i => cols[y][i] || C.dim }));
}

function buildNetPage(T, X) {
  const { H, P } = helpKit(T, X);
  T('THE NET'.padEnd(HELP_W), C.bright);
  T('');
  P('the net is a map you climb from the bottom to OMNI//CORE at the top. ' +
    'each step, pick a node linked to the one you are on (some link sideways too). every stop pays out a mod or loot.');
  T('');
  for (const ln of netSample()) X(ln);
  T('');
  X({ text: '@ you are here   [!] the final'.padEnd(HELP_W), colorAt: i => i === 0 ? C.bright : i >= 17 && i <= 19 ? C.danger : C.mid });
  T('');
  H('STOPS');
  const stop = (ch, name, desc) => {
    X({ text: `[${ch}]  ${name}`.padEnd(HELP_W), colorAt: i => i < 3 ? C.bright : C.money, bold: true });
    P(desc, 5);
  };
  stop('$', 'BLACK MARKET', 'buy gear, mods and repairs. REROLL for new offers, SELL your loot and gear.');
  stop('?', 'DATA CACHE', 'free loot, then pick a mod.');
  stop('+', 'SAFEHOUSE', 'heal 2 integrity, then pick a mod.');
  stop('~', 'THE PIER', 'phish the data stream: tap to cast, drag the hook up and down, tap when something bites (red), then hold to reel it in. what you land is stolen data: black markets buy it. sometimes it\'s gear. sometimes a shoe.');
  T('');
  H('CORPS');
  P('4 layers and a boss. each corp hides the real node its own way: its tell. the quote on the map is a hint.');
  for (const d of [CORPS.perimeter, CORPS.sigil, CORPS.chronos, CORPS.mirror, FINAL]) {
    X({ text: `${corpCode(d)}  ${d.name}`.padEnd(HELP_W), colorAt: i => i < 3 ? (d === FINAL ? C.danger : C.bright) : C.text });
  }
  P('beat a corp to log its tell in the CODEX.');
  T('');
  H('SECTORS');
  P('beating OMNI//CORE clears the sector. CASH OUT to end the run and bank REP, or PUSH ON: the net goes on from there, a little harder each sector. die and you bank nothing.');
  P('spend REP on THE BOARD, from the title screen.');
}

// TRAINING: POPS's trainings, to play (again), and DIALUP's (SNEAKERNET's EPISODE 1: once he's called with it, from
// NEW USER's EPISODE 1 step on; engine/forty.js fortyPractice. Greg, 2026-12-02). Four boxes: the page scrolls. The WORKBENCH one waits for the WORKBENCH, the deck one for your deck
// (Greg, 2026-11-23: the page shows, a training is locked till you have the thing). The boxes are all one width, a
// column wider than the text under them each side (HELP_W + 2: meat notes 2026-11-23).
function buildTrainingPage(T, X) {
  const { P } = helpKit(T, X), w = HELP_W + 2;
  T('TRAINING'.padEnd(HELP_W), C.bright);
  T('');
  P('POPS walks you through it, one thing at a time. play one again any time.');
  T('');
  X({ box: true, text: 'C O R P   T R A I N I N G', sub: '- a practice run -', id: 'tutorial', onTap: startTutorial, w });
  P('nodes, ICE, gear, the map, a corp and its boss. firsthand.');
  T('');
  const bench = benchOpen();
  X({ box: true, text: 'W O R K B E N C H', sub: bench ? '- shred it, build it -' : '- needs the WORKBENCH -', id: 'benchtut', onTap: () => { if (benchOpen()) startBenchTraining(); }, w, disabled: !bench });
  P(bench ? 'shred things into components, spell a code, build it. your own stuff is set aside: you get a kit.'
    : 'buy the WORKBENCH on THE BOARD (REP) and this one opens.');
  T('');
  const deck = !!save.deck;
  X({ box: true, text: 'Y O U R   D E C K', sub: deck ? '- slots, chips, power -' : '- needs your deck (USER) -', id: 'decktut', onTap: () => { if (save.deck) startDeckTraining('help'); }, w, disabled: !deck });
  P(deck ? 'a deck of its own to practice on. yours stays as it is.' : 'reach USER on THE BOARD and you get a deck.');
  T('');
  const snk = fortyPracticeOpen();
  X({ box: true, text: 'S N E A K E R N E T', sub: snk ? '- EPISODE 1 -' : "- needs DIALUP's call -", id: 'snktut', onTap: () => { if (fortyPracticeOpen()) fortyPractice(); }, w, disabled: !snk });
  P(snk ? "DIALUP's demo, EPISODE 1: sneaking, a floor at a time. play it again any time." : 'keep DIALUP on your crew. he calls with it.');
  // the fifth: DIALUP's tour of the SNEAKERNET slot on your deck (engine/tutorial.js startSnkDeckTraining; Greg 2026-12-04)
  T('');
  const jack = snkDeckTutOpen();
  X({ box: true, text: 'T H E   J A C K', sub: jack ? '- SNEAKERNET on your deck -' : '- needs SYSOP\'s board -', id: 'snkdecktut', onTap: () => { if (snkDeckTutOpen()) startSnkDeckTraining('help'); }, w, disabled: !jack });
  P(jack ? 'DIALUP shows you his slot on your deck: THE DRUM, skills, augments, tools.' : 'finish the BBS job for SYSOP and SNEAKERNET opens on your deck.');
}

// ADVANCED (the user, 2026-10-26: the things the other pages and the training don't cover), in five sub-tabs
// (Greg, 2026-11-23).
function buildRunsPage(T, X) {
  const { H, P } = helpKit(T, X);
  T('RUNS'.padEnd(HELP_W), C.bright);
  T('');
  H('INT');
  P("INT is your integrity: your health. ICE takes 1 (a boss can take more), a perfect pick heals 1. at 0 you're traced and the run is over.");
  T('');
  H('THE SEED');
  P('every run grows from a seed: the same seed makes the same map, the same corps and the same layers. the title shows yours: tap it to roll a new one. after a run, RETRY SEED plays the same one again. a seed you pick (typed, or RETRY SEED) is ranked on its own board: LEADERBOARD > SEEDS, not TODAY or ALL TIME.');
  T('');
  H('RIVALS');
  P('RIVALS come into corps with the RIVAL anomaly (V): each one has its own trick (stealing the pay, denying nodes, covering glyphs...). breach the corp and you beat them; beat one 5 times for its logo.');
  T('');
  H('SECTOR EVENTS');
  P('from sector 2 on, every sector rolls an event: a card tells you what it is when the sector starts (tap the sector name on the map to see it again). most events put an anomaly on some of its corps, and on its boss; others change the whole sector: one corp everywhere, cheap markets, more loot, clocks that cost money.');
  T('');
  H('ANOMALIES');
  P('a corp with an anomaly carries a tag next to its code. each one changes how that corp plays:');
  for (const m of Object.values(ANOMALIES)) X({ text: `${m.tag} ${m.name.padEnd(8)} ${m.desc}`.slice(0, HELP_W).padEnd(HELP_W), colorAt: i => i === 0 ? C.money : i < 10 ? C.accent : C.text });
  T('');
  H('THE UPLINK');
  P('beat a sector boss and you can push on to the next sector, but carrying your mods costs bandwidth: every mod has a fee by its rarity. keep what you can pay for, sell the rest, or cash out.');
  // (the touch-up, Greg's batch 2026-11-29: exotics, ads, leaving a run, the controls)
  T('');
  H('EXOTICS');
  P('the rarest mods: they bend the rules. now and then a black market sells one or a data cache offers one (CACHE KEY: more often). shred one at a WORKBENCH and you can build it.');
  T('');
  H('ADS');
  P('now and then an ad pops up between layers. close it with its [x]; some of their buttons do things. SETTINGS turns ads off.');
  T('');
  H('LEAVING A RUN');
  P('close the game mid-run and the run waits: the title says CONTINUE, and you pick up after the last layer you passed.');
  T('');
  H('CONTROLS');
  P('tap a node to pick it. tap gear to see it, tap again to use it (or set gear to TAP ONCE in the menu). drag gear up to the TRASH to throw it away.');
  P('on a keyboard: arrows and ENTER pick nodes, 1-9 use gear, ESC is the menu, M the music, N the sound.');
}

function buildBoardPage(T, X) {
  const { H, P } = helpKit(T, X);
  T('THE BOARD'.padEnd(HELP_W), C.bright);
  T('');
  H('REPUTATION (REP)');
  P('cash out and you bank REP: for how deep you got, the corps you breached, your perfects, the credits you earned and the sectors you cleared. die and you bank nothing. spend REP at THE BOARD on upgrades for every run after.');
  T('');
  H('THE BOARD');
  P('THE BOARD (on the title, or tap your name) keeps what lasts between runs: YOU (your card: logo, title, color, and your deck), REP (upgrades to buy: buy enough on one level and the next opens, and some feats open private posts), FEATS (your stats are under the list), CREW and QUESTS. a * means something new.');
  T('');
  H('FEATS');
  P('things to do: breach 10 corps, 10 perfects in a row... some give a title for your card.');
  T('');
  H('CREW');
  P('CREW come in when you use CALL gear and help for the rest of the corp. call one 5 times and they can join your crew on THE BOARD; then their own call gear turns up.');
}

function buildDeckPage(T, X) {
  const { H, P } = helpKit(T, X);
  T('YOUR DECK'.padEnd(HELP_W), C.bright);
  T('');
  P('you get a deck at USER (a REP level). it lasts between runs, like your REP buys. THE BOARD > YOU > YOUR DECK.');
  T('');
  H('CHIPS');
  P('slot chips into its sockets and they run, every run. each group of sockets does one kind of thing: what a run starts with, the run\'s rules, what happens when you die, what bosses give...');
  T('');
  H('POWER');
  P('chips need power. the cell in the PSU socket is your budget. too little and a chip goes red and doesn\'t run. a better cell gives more.');
  T('');
  H('FINDING CHIPS');
  P('caches, the pier, markets, corp bosses and rivals. a chip you find rides on your belt: cash out and it\'s yours. die and it\'s gone. you can build chips at a WORKBENCH too.');
  T('');
  H('MORE SOCKETS');
  P('your deck levels up with REP posts on THE BOARD: each mk opens more sockets.');
}

function buildBenchPage(T, X) {
  const { H, P } = helpKit(T, X);
  T('THE WORKBENCH'.padEnd(HELP_W), C.bright);
  T('');
  P('a REP post on THE BOARD. it puts a workbench in every safehouse. what\'s on it stays between runs.');
  T('');
  H('SHRED');
  P('take apart gear, mods or loot. each comes apart into components: the letters of its code (PURGE is PRG), sometimes a bonus letter, a * or a digit. corrupted software gives weirder stuff.');
  T('');
  H('BUILD');
  P('spell a code on the keyboard and hit ENTER. a * fits any letter. a digit after the letters is a chance to build that many. a BLANK and a chip\'s code build that chip. three of one component (AAA) trade for one of the component you have the fewest of.');
  T('');
  H('THE BOOK');
  P('every code you can build, and what you\'re missing. pin 2 and they show over the keyboard.');
  T('');
  H('THE LOCKER');
  P('what you build waits here, run after run (5 slots). take it onto your belt, or store things in it. your components are here too. with LOST LOOT (a REP post), so are the chips that came with your belt full, run after run: take one onto your belt and cash out with it to keep it.');
  T('');
  H('EXOTICS');
  P('shred one and you learn its blueprint. then you can build it.');
}

function buildPierPage(T, X) {
  const { H, P } = helpKit(T, X);
  T('THE PIER'.padEnd(HELP_W), C.bright);
  T('');
  P('a stop on the map [~]. you phish the data stream. every cast costs credits.');
  T('');
  H('CAST');
  P('tap to cast. hold and the hook sinks toward your finger; drag it up and down. things swim by and nose the hook.');
  T('');
  H('THE BITE');
  P('when one turns red it bit. tap, then reel: hold to pull, let go to slack. keep it in the window till the bar fills.');
  T('');
  H('THE CATCH');
  P("a mystery till it's in. PHISH (stolen data: black markets buy it), gear, sometimes a chip, corrupted software. sometimes a shoe. big ones lean rare, but not always.");
}

function buildTrayPage(T, X) {
  const { H, P } = helpKit(T, X);
  T('THE TRAY'.padEnd(HELP_W), C.bright);
  T('');
  P('the bar at the bottom of the screen. it looks like this:');
  T('');
  X({ trayDemo: 'rule' }); X({ trayDemo: 'mods' }); X({ trayDemo: 'modinfo' }); X({ trayDemo: 'items' }); X({ trayDemo: 'iteminfo' });
  T('');
  H('MODS');
  P('upgrades that last the whole run. you get them at every stop. you can hold 6; find one you have and it upgrades instead. tap-to-use ones show as [buttons].');
  T('');
  H('TRIGGER ORDER');
  P('every mod fires at one stage of a pick. the stages go in this order:');
  for (const k of Object.keys(STAGES).filter(k => STAGES[k].order)) {
    const s = STAGES[k], head = `${s.order}.${s.label}`;
    X({ text: `${head.padEnd(14)}${s.desc}`.slice(0, HELP_W).padEnd(HELP_W), colorAt: i => i < 14 ? C.accent : C.text });
  }
  P('inside a stage, mods fire left to right on the bar. a corp\'s own tricks go after your mods. BLOCK is the one exception: free blocks first, then FWALL, and FAILSAFE last.');
  P('the codex shows each mod\'s stage.');
  T('');
  H('GEAR');
  P('single use, in the slots below the mods. you start with one PURGE. the same gear stacks in one slot (PURGEx3). some corp bosses give a stack of their own legendary gear (FLAREx3); a boss reward can be a stack of market gear too. to throw gear away, drag it up: a TRASH comes up over the mods; drop it there and one goes (no money back).');
  T('');
  H('LOOT');
  P("what's only worth money (SIM, SHARD, CHROME, WALLET, the PHISH you land...) is LOOT: it takes no gear slot. it all goes in your LOOT bag, as much as you find. tap [£] at the right end of the line over the mods to see it (the clock stops while it's open). sell it at a black market. quest items ride in there too.");
  T('');
  H('USING THEM');
  P('tap a mod or gear to see what it does, tap again to use it. on desktop, hover for info; number keys use gear.');
  T('');
  H('MOD RARITY');
  const ex = { scrap: 'the basics', common: 'small perks', rare: 'solid upgrades', epic: 'build-defining', legendary: 'boss mods, top upgrades', exotic: 'they bend the rules' };
  for (const r of Object.keys(RARITY).filter(r => !RARITY[r].hidden)) X({ text: `${RARITY[r].label.padEnd(7)} ${ex[r]}`.padEnd(HELP_W), col: C.text, chips: true });
}

// want: a page's id to open on (the WORKBENCH training comes back to 'training'); else where you were last.
function openHelp(want) {
  const wi = HELP_PAGES.findIndex(p => p.id === want);
  let page = wi >= 0 ? wi : clamp(HELP_LAST.page, 0, HELP_PAGES.length - 1), top = 0;   // top: first content line shown (pages scroll when they're too tall)
  // (the page slides sideways: under the sub-tabs for one in the same main tab, under the main tabs for another; d: which
  // way, for the arrow keys' wrap from the last page to the first)
  const show = (i, d) => {
    const to = (i + HELP_PAGES.length) % HELP_PAGES.length;
    tabSlide(to === page ? 0 : d || Math.sign(to - page), helpTabOf(to) === helpTabOf(page) ? 'hsub_' + HELP_PAGES[page].id : 'htab0');
    page = HELP_LAST.page = to; top = 0; st.boardStart = performance.now(); Sound.tick();
  };
  const CONTENT_ROWS = 29;   // the content window; every tab uses the same height (screen is full height; the sub-tab strip took a row)
  const rowsOf = ln => ln.box ? (ln.sub ? 4 : 3) : ln.tileInfo ? TILE_H : 1;

  // A page's content as lines (built fresh each frame).
  function pageContent(p) {
    const out = [];
    const T = (text, col = C.text) => out.push({ text, col });
    const X = ln => out.push(ln);
    if (p.build) { p.build(T, X); return out; }
    // (the trainings moved to their own sub-tab, TRAINING: Greg, 2026-11-23)
    // Sectioned pages skip the title (the tab names the page) and space their own sections.
    if (!p.sections) { T(p.title.padEnd(HELP_W), C.bright); T(''); }
    if (p.lines) for (const [text, col] of p.lines) T(text, col ? C[col] : C.text);
    // A paragraph, wrapped into a left-aligned block.
    // (
    // (\n starts a new line; a no-break space keeps two words together: integrity (INT))
    if (p.paragraph) for (const part of p.paragraph.split('\n')) for (const w of wrapText(part, 32)) { const l = w.replace(/\u00a0/g, ' '); X({ text: l.padEnd(32), colorAt: kwCols(l) }); }
    // A node, cycling through the glyph designs nodes can have.
    if (p.nodeTile) {
      T('');
      const glyph = MOTIFS[Math.floor(performance.now() / 1100) % MOTIFS.length];
      X({ tileInfo: glyph, lines: [
        { text: 'NODE', col: C.accent }, { text: 'one per layer is real,', col: C.text },
        { text: 'the rest are ICE.', col: C.text, kw: true }, { text: 'the glyph can be a clue:', col: C.text },
        { text: "a corp's tell.", col: C.mid },
      ] });
    }
    // Labeled sections: label column in the accent color, plain text beside it.
    if (p.sections) for (const [label, ...body] of p.sections) {
      T('');   // a gap before each section
      body.forEach((b, i) => X({ text: ((i === 0 ? label : '').padEnd(9) + b).padEnd(34), colorAt: c => c < 9 ? C.accent : C.text }));
    }
    // The loot node, drawn the way it looks on the board.
    if (p.lootTile) {
      T('');
      X({ tileInfo: LOOT_GLYPH, frameCol: C.dangerDim, glyphCol: C.money, lines: [
        { text: 'LOOT NODE', col: C.accent }, { text: 'always ICE: costs 1', col: C.text, kw: true },
        { text: 'INT, but drops', col: C.text, kw: true }, { text: 'credits or gear.', col: C.text, kw: true },
        { text: 'a trade, not a trap.', col: C.mid },
      ] });
    }
    if (p.rarity) {
      T('mods and gear come in six tiers:');
      T('');
      const ex = { scrap: 'the basics.', common: 'small perks.', rare: 'solid upgrades.', epic: 'build-defining.', legendary: 'boss mods, top upgrades.', exotic: 'they bend the rules.' };
      for (const r of Object.keys(RARITY).filter(r => !RARITY[r].hidden)) X({ text: `${RARITY[r].label.padEnd(7)} ${ex[r]}`.padEnd(30), col: C.text, chips: true });
    }
    return out;
  }

  // Content as single rows: tiles are split into their 5 rows, so scrolling moves
  // one row at a time.
  const flatRows = p => pageContent(p).flatMap(ln => ln.tileInfo ? Array.from({ length: TILE_H }, (_, k) => ({ tileRow: k, tile: ln }))
    : ln.box ? [ln, ...Array.from({ length: (ln.sub ? 4 : 3) - 1 }, () => ({ pad: ln }))] : [ln]);
  const maxTopOf = rowsArr => maxTop(rowsArr.length, CONTENT_ROWS);
  const scrollBy = d => {
    const rowsArr = flatRows(HELP_PAGES[page]);
    const nt = nextTop(top, d, maxTopOf(rowsArr));
    if (nt !== top) { top = nt; Sound.tick(); }
  };

  openPanel('HOW TO PLAY', (T, B, X, lines) => {
    const p = HELP_PAGES[page];
    T('HOW TO PLAY', C.accent);
    const ti = helpTabOf(page);
    X({ gap: 2, row: HELP_TABS.map((t, i) => ({ text: `[${t.tab}]`, id: 'htab' + i, sel: i === ti, onTap: () => { if (i !== ti) show(HELP_PAGES.indexOf(t.pages[0])); } })) });
    X({ h: 1, draw: (ctx, y) => drawSubTabs(ctx, y, HELP_TABS[ti].pages.map(sp => { const i = HELP_PAGES.indexOf(sp); return { id: 'hsub_' + sp.id, text: sp.tab, on: i === page, onTap: () => { if (i !== page) show(i); } }; })) });
    T(SEP, C.dim);
    const rowsArr = flatRows(p);
    top = clamp(top, 0, maxTopOf(rowsArr));
    const w = listWindow(top, rowsArr.length, CONTENT_ROWS);
    // The up row is always the window's first row, the down row always its last.
    let used = 0;
    if (w.hasUp) { X({ text: w.canUp ? '[ ^ ^ ^  more  ^ ^ ^ ]' : '', invert: true, id: 'hup', onTap: () => scrollBy(-1) }); used++; }
    else if (rowsArr.length < CONTENT_ROWS) { T(''); used++; }   // (a page that doesn't scroll starts a row down too, where the up row would be: every page's title on the same row. Meat notes 2026-11-23)
    const drawn = new Set();
    for (let i = top; i < top + w.shown; i++) {
      const r = rowsArr[i];
      if (r.pad) { if (!drawn.has(r.pad)) T(''); }   // a box's lower rows: drawn by the box (blank when the box isn't)
      else if (r.box && i + (r.sub ? 4 : 3) > top + w.shown) T('');   // (a box cut off at the bottom: wait for it)
      else { X(r); if (r.box) drawn.add(r); }
      used++;
    }
    for (; used < CONTENT_ROWS - (w.hasDown ? 1 : 0); used++) T('');
    if (w.hasDown) X({ text: w.canDown ? '[ v v v  more  v v v ]' : '', invert: true, id: 'hdn', onTap: () => scrollBy(1) });
    T(SEP, C.dim);
    T('');   // (the way out is top left: [< TITLE]; the training is a button at the top of THE BASICS)
  }, '> manual loaded.', { full: true, top: TO_TITLE });
  st.scroll = scrollBy;   // mouse wheel and swipe
  // Keys (the UI pass, Greg 2026-11-30): the arrows are a cursor over the tabs and the page (engine/textboard.js
  // tabKeys). In the page: up / down scroll (TRAINING: they go through its buttons); past the bottom the cursor goes to
  // the way out, and up from there comes back. 1-2 = the main tabs, esc = back.
  st.keyHandler = k => {
    if (/^[1-9]$/.test(k) && Number(k) <= HELP_TABS.length) { show(HELP_PAGES.indexOf(HELP_TABS[Number(k) - 1].pages[0])); st.kbFocus = st.hoverBtn = 'htab' + (Number(k) - 1); return true; }
    if (k === 'escape') { swapTo(showTitle); return true; }
    const ti = helpTabOf(page), group = HELP_TABS[ti].pages;
    const focus = id => { st.kbFocus = st.hoverBtn = id; Sound.tick(); };
    const move = d => {
      if (st.kbFocus === 'back') { if (d < 0) focus(null); return true; }
      const rowsArr = flatRows(HELP_PAGES[page]), max = maxTopOf(rowsArr);
      // a page that scrolls with buttons (TRAINING, four boxes): through them, scrolling each one into view
      const boxes = rowsArr.map((r, i) => r.box && r.id && !r.disabled ? { id: r.id, i, h: r.sub ? 4 : 3 } : null).filter(Boolean);
      if (max > 0 && boxes.length) {
        const j = boxes.findIndex(b => b.id === st.kbFocus), nj = j < 0 ? (d > 0 ? 0 : -1) : j + d;
        if (nj < 0) { while (top > 0) scrollBy(-1); return false; }
        if (nj >= boxes.length) { while (top < max) scrollBy(1); focus('back'); return true; }
        const b = boxes[nj];   // (the rows shown: top .. top + CONTENT_ROWS - 2, under the up row and over the down row)
        while (b.i < top && top > 0) scrollBy(-1);
        while (b.i + b.h > top + CONTENT_ROWS - 2 && top < max) scrollBy(1);
        focus(b.id); return true;
      }
      if (max > 0) {
        if (d > 0) { if (top < max) scrollBy(1); else focus('back'); return true; }
        if (top > 0) { scrollBy(-1); return true; }
        return false;
      }
      // a page that doesn't scroll: through its buttons (TRAINING's boxes), top to bottom
      const btns = (st.focusables || []).map(f => f.id).filter(id => id && !/^(htab|hsub_|back$|hup$|hdn$)/.test(id)), i = btns.indexOf(st.kbFocus);
      if (d > 0) { if (i < btns.length - 1) focus(btns[i + 1]); else focus('back'); return true; }
      if (i > 0) { focus(btns[i - 1]); return true; }
      return false;
    };
    return tabKeys(k, {
      main: { ids: HELP_TABS.map((_, i) => 'htab' + i), on: ti, go: (i, d) => show(HELP_PAGES.indexOf(HELP_TABS[i].pages[0]), d) },
      sub: { ids: group.map(p => 'hsub_' + p.id), on: group.indexOf(HELP_PAGES[page]), go: (i, d) => show(HELP_PAGES.indexOf(group[i]), d) },
      move,
    });
  };
}
