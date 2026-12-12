// NeoN+1 engine/bench.js: THE WORKBENCH (the user, 2026-11-03; the mockups: docs/mockups/workshop_v3.html).
// A THE BOARD post (WORKBENCH) puts one in every safehouse: after the safehouse's pick you go straight to the bench
// (and going back in there brings you back to it). SHRED gear, mods and loot into components (the letters of their
// 3-letter short codes, sometimes a bonus letter, a * wildcard or a digit), then spell a code on the keyboard to BUILD
// it. What you build goes up to the safehouse LOCKER (5 slots, kept between runs); when that's full you equip it.
// Components are banked between runs too (no limit for now). save.bench = { letters, locker, pins, popsSeen }.
// The screen is a full panel on the grid (tabs BUILD / SHRED / BOOK / LOCKER). The keyboard is its own layer, drawn
// in pixels over the bottom of the screen (render.js calls benchKeys); it slides up on BUILD and drops away elsewhere.
// A digit after a code (the x slot) is a chance to build that many (gear).
// This file is the rules (recipes, letters, judge, build, shred, give, the locker, keys); the screen is engine/bench_view.js
// (code review F4).
'use strict';
NEON_FILES.push(['engine/bench.js', 'v17.00']);

const BENCH = {
  bonus: 0.25,   // a shred: the chance of one random bonus letter (weighted by how often recipes use it)
  wild: { scrap: 0, common: 0.02, rare: 0.05, epic: 0.08, legendary: 0.12, exotic: 0.2 },    // ...of a * (by its rarity)
  digit: { scrap: 0, common: 0, rare: 0.04, epic: 0.08, legendary: 0.15, exotic: 0.25 },   // ...of a digit 2-9
  digits: [[1, 45], [2, 40], [3, 25], [4, 12], [5, 8], [6, 6], [7, 4], [8, 3], [9, 2]],     // which digit (weights; 1: chip codes, never the x: Greg, 2026-11-21)
  multi: 0.5,    // a digit in the x slot: the chance you get that many
  blank: { chip: 0.4, corrupt: 0.1 },   // a shred's chance of a BLANK (an empty chip): a chip, corrupted software
  near: 0.5,     // RUN ANYWAY on a word one letter off a recipe
  unknown: 0.1,  // ...on a word that's nothing (a common / rare recipe, or loot)
  arrive: 3,     // components the safehouse leaves you when you get there
  locker: 5, pins: 2,
  slideMs: 420,
  build: { charge: 950, split: 260, form: 420, hold: 520, fly: 560 },   // the build, in steps (ms)
  shred: { jumble: 950, suck: 320, drop: 170, fly: 520 },                // the shred
};
const BENCH_MISS = { fg: '#ff4fd8', bg: '#4a1240' };   // a letter you're missing (magenta: red is for the DIVINE letters)
// SPECIAL WORDS: a quest's own letters, kept apart from the recipes', spelled in 4 slots (the x slot is the 4th): ROOT's
// today (PAPERWORK: lowercase r / o / t on the quest color, engine/quests.js), the cult's DIVINE letters later
// (docs/quests/hello_world.md). They sit in the SPECIAL row, no recipe uses them, and they never burn: a wrong word gives them back.
// A word: id; word (a * fills one letter); isCh(ch): its letters; col(): their color (and the frame's); label: under the
// 4th slot; mark: shown when it's right; lines: { hint, ok, bad(w), wild, sign, btn, built }; spend(): you build it
// (its letters are gone: the quest notes it); sign(): after the build's charge; fine: the fine print it fills the
// screen with.
const BENCH_WORDS = [
  { id: 'root', word: ROOT_WORD, isCh: ch => /^[a-z]$/.test(ch), col: () => C.rep, label: 'ROOT', mark: 'r??t',
    lines: { hint: "r o o t: ROOT's paperwork.", ok: 'the paperwork, filled in.', bad: w => `${w}: that's not it.`, wild: 'a * fills in for one letter.',
      sign: 'sign it', btn: '[ SIGN ]', built: '> build root: ...the paperwork went through.' },
    spend: () => { questOf('root').signing = true; },   // (if the game closes before the scene ends, rootStart finishes it: engine/quests.js)
    sign: () => rootSigned(), fine: '.,:;§#abcdefghijklmnopqrstuvwxyz' },
  // G0D (HELLO WORLD batch 8b, Greg 2026-12-09: "spelled G0D in the bench slots like ROOT's word"): the DIVINE G, 0 and D
  // (save.divine, engine/limbo.js), once the NPU is in your deck. Three letters, no *; it builds the G0D.exe gear like a
  // build (gear: engine/npu.js npuBuildGear), not a sign. In the slots they're tokens (DIVINE_TOK), so a plain G stays a
  // plain G; benchFace shows them as their letter.
  { id: 'g0d', divine: true, word: '', isCh: ch => !!DIVINE_FACE[ch], col: () => LIMBO.red, label: 'G0D', mark: 'G0D', noWild: true,
    lines: { hint: 'G 0 D: the DIVINE letters.', ok: 'G0D.exe, spelled.', bad: w => `${w}: spell G0D.`, wild: '', sign: 'G0D.exe', btn: '[ BUILD ]' },
    gear: () => npuBuildGear() },
];
// The DIVINE letters' slot tokens (private-use characters: nothing types them) and their faces. Bench-only: the save
// keeps plain G / 0 / D in save.divine.
const DIVINE_TOK = { G: '', '0': '', D: '' }, DIVINE_FACE = { '': 'G', '': '0', '': 'D' };
BENCH_WORDS.find(w => w.id === 'g0d').word = DIVINE_LETTERS.map(ch => DIVINE_TOK[ch]).join('');
const benchFace = ch => DIVINE_FACE[ch] || ch;
const benchWordOf = ch => (ch && BENCH_WORDS.find(w => w.isCh(ch))) || null;
const isWordCh = ch => !!benchWordOf(ch);
const letterChip = ch => DIVINE_FACE[ch] ? BENCH_DIVINE_LOOK : (w => w ? { fg: C.bg, bg: w.col() } : chipOf(letterTier(ch)))(benchWordOf(ch));
// A BLANK (Greg, 2026-11-21): an empty chip. It goes in the extra slot (the small 2x2 after the letters; inside, slot 4), and then
// the three slots spell a chip's code (digits too: CD2, LW1). One BLANK, one chip. From shredding chips, now and then.
const BENCH_BLANK = '#', isBlank = ch => ch === BENCH_BLANK, BENCH_BLANK_X = 23;   // (its x on the BUILD screen: benchBuildLines)
const BENCH_SPECIAL = ['*', BENCH_BLANK];   // the special row over the keyboard (the DIVINE letters after them: benchDivineKeys)
// The DIVINE letters you hold (LIMBO's: engine/limbo.js), on the SPECIAL row in a dark red: you keep them, but you can't
// craft with them till HELLO WORLD is done, or at THE KILN (docs/quests/hello_world.md "The holes, settled"). Once the NPU is in
// your deck (engine/npu.js; HELLO WORLD batch 8), a tap puts one in the slots: spell G0D and build the G0D.exe gear
// (the 'g0d' word, above; batch 8b).
const BENCH_DIVINE_LOOK = { bg: '#3a1015', fg: '#c0484f' };
const benchDivineKeys = () => DIVINE_LETTERS.map(ch => DIVINE_TOK[ch]).filter(t => benchHave(t) > 0).map(t => ({ ch: DIVINE_FACE[t], tok: t, n: benchHave(t), look: BENCH_DIVINE_LOOK, onTap: () => benchDivineTap(t) }));
function benchDivineTap(t) {
  if (!npuSlotted()) { Sound.deny(); return setMsg('> DIVINE letters. they only work at THE KILN.', LIMBO.red); }
  Sound.benchKey(); benchPlace(t);
}
const isMult = ch => /^[2-9]$/.test(ch);   // a multiplier digit (0 is a letter: 0DAY)
const isDigit = ch => /^[1-9]$/.test(ch);

// ---- recipes: every short code you can spell. Shop gear (no loot, quest gear or CALLs) and general / minor / exotic
// mods (no corp mods), and your deck's chips (their code: a BLANK makes them). Blueprints (save.bench.blueprints, by
// code; from shredding one: benchShred): every exotic. First come wins a shared code.
let BENCH_RECIPES = null, BENCH_USE = null;
function benchRecipes() {
  if (BENCH_RECIPES) return BENCH_RECIPES;
  const r = {};
  for (const [key, it] of Object.entries(ITEMS)) {
    if (it.value || it.quest || it.bag || it.fish || it.hunt || it.chip || it.only || it.noBench || it.snk) continue;   // (snk: CROWBAR, not on the bench for now: the list is made once, before SNEAKERNET may open)   // (only: G0D.exe, dev only)   // (chip: your deck's, engine/deck.js)   // (hunt: HAD3S gear, not built at the bench yet)
    const code = itemShort(key);
    if (code.length === 3 && !r[code]) r[code] = { kind: 'gear', key, code };
  }
  for (const [key, m] of Object.entries(MODS)) {
    if (!['gen', 'minor', 'exotic'].includes(m.kind) || m.hidden || m.quest || m.snk || !m.short || m.short.length !== 3) continue;
    if (!r[m.short]) r[m.short] = { kind: 'mod', key, code: m.short };
  }
  // chips (engine/deck.js DECK_CHIPS): a 3-character code with a digit. Not RIPPED ones (stolen only), not the ones the
  // deck or a quest gives (DECK_NO_DROP), not BOSS chips, not BETA.
  for (const [k, c] of Object.entries(DECK_CHIPS)) {
    if (!/^[A-Z0-9]{3}$/.test(k) || !/[0-9]/.test(k) || r[k] || deckIsRipped(k) || DECK_NO_DROP.includes(k) || c[1] === 'boss' || deckBeta(k)) continue;
    r[k] = { kind: 'chip', key: deckChipItem(k), code: k, chip: k };
  }
  return (BENCH_RECIPES = r);
}
// A chip recipe shows (in the BOOK, the matches) once you've seen that chip (Greg, 2026-11-21): on your belt, in your
// deck, for sale at a market, or offered by a corp boss (markSeen: engine/deck.js deckShopChip, deckBossChip).
// A crew member's own CALL (call_pops...) shows once they're on your crew; the plain CALL always (Greg, 2026-11-29: CALLs
// build now. They were left out of the book from the first WORKBENCH, v14.12, with no reason kept).
const recipeKnown = rc => rc.kind === 'chip' ? !!save.seen[rc.key] || deckHave(rc.chip) > 0 : rc.key.startsWith('call_') ? hkCrewOn(rc.key.slice(5)) : true;
// What needs a blueprint: exotics. (Chips above rare did too till Greg, 2026-11-21, v15.22: any chip you've seen builds
// if you have the parts. recipeKnown is their gate.)
const recipeNeedsBp = rc => recipeDef(rc).rarity === 'exotic';
// How many recipes use each letter: its rarity (and how often it drops as a bonus).
function benchUse() {
  if (BENCH_USE) return BENCH_USE;
  const u = {};
  for (const [code, rc] of Object.entries(benchRecipes())) if (rc.kind !== 'chip') for (const ch of code) u[ch] = (u[ch] || 0) + 1;   // (not the chips: a letter's rarity stays what it was)
  return (BENCH_USE = u);
}
// A component's rarity (its chip): used by 10+ recipes common, 5+ rare, 2+ epic, else legendary; digits legendary; * exotic.
function letterTier(ch) {
  if (ch === '*') return 'exotic';
  if (isBlank(ch)) return 'epic';
  if (ch === '1') return 'legendary';
  if (isMult(ch)) return 'legendary';
  const n = benchUse()[ch] || 0;
  return n >= 10 ? 'common' : n >= 5 ? 'rare' : n >= 2 ? 'epic' : 'legendary';
}
const benchBonusLetter = () => { const u = benchUse(), keys = Object.keys(u).filter(ch => /[A-Z0]/.test(ch)); return pickWeighted(keys, ch => u[ch], Math.random); };
const benchDigit = () => String(pickWeighted(BENCH.digits, d => d[1], Math.random)[0]);
const recipeDef = rc => rc.kind === 'mod' ? MODS[rc.key] : ITEMS[rc.key];
const recipeView = rc => rc.kind === 'mod' ? modView(rc.key, 0) : itemView(rc.key, 0);
const benchBp = code => !!(benchSave().blueprints || {})[code];
const recipeLocked = rc => recipeNeedsBp(rc) && !benchBp(rc.code);
// The BOOK's order: gear, then mods, each by rarity.
const BOOK_KIND = { gear: 0, mod: 1, chip: 2 };
// The BOOK's sub-tabs (Greg, 2026-11-21): GEAR, MODS, CHIPS, each its own list and its own found count.
const BOOK_TABS = [['gear', 'GEAR'], ['mod', 'MODS'], ['chip', 'CHIPS']];
const bookKind = () => (st.bench && st.bench.bkKind) || 'gear';
const bookList = () => bookCodes().filter(c => benchRecipes()[c].kind === bookKind());
function bookPickKind(k) {
  const b = st.bench; if (!b || b.bkKind === k) return;
  tabSlide(Math.sign(BOOK_TABS.findIndex(t => t[0] === k) - BOOK_TABS.findIndex(t => t[0] === b.bkKind)), 'bks_' + b.bkKind);   // (the page slides: engine/effects.js)
  b.bkKind = k; b.bkSel = 0; b.bkArea = { top: 0 }; b.bkT = performance.now(); Sound.benchTab();
  const codes = bookList(), R = benchRecipes(), i = codes.findIndex(c => save.seen[R[c].key] && recipeKnown(R[c]));
  if (i > 0) b.bkSel = i;
}
// (SNEAKERNET's chips, SAFE MODE and HARDLINE, aren't there till it's open: engine/deck.js deckHidden. Code review B7)
const benchHiddenRc = rc => rc.kind === 'chip' && deckHidden(rc.chip);
const bookCodes = () => Object.values(benchRecipes()).filter(rc => !benchHiddenRc(rc)).sort((a, b) => BOOK_KIND[a.kind] - BOOK_KIND[b.kind]
  || RARITY_ORDER.indexOf(recipeDef(a).rarity) - RARITY_ORDER.indexOf(recipeDef(b).rarity)).map(rc => rc.code);

function benchSave() {
  if (st.tut && st.tut.bench) return st.tut.bench;   // the WORKBENCH training: its own components, locker and pins (engine/tutorial.js)
  if (!save.bench) save.bench = { letters: {}, locker: [], pins: [] };
  const b = save.bench;
  b.letters = b.letters || {}; b.pins = b.pins || [];
  b.locker = b.locker || [];
  while (b.locker.length > benchLockerMax() && !b.locker[b.locker.length - 1]) b.locker.pop();   // (slots past the max go once they're empty)
  while (b.locker.length < benchLockerMax()) b.locker.push(null);
  return b;
}
// The LOCKER's slots: 5, 10 with THE BOARD's BIG LOCKER (engine/save.js LEGACY). Lose the post (a progression wipe) and
// the slots past 5 stay till you take out what's in them.
const benchLockerMax = () => BENCH.locker + (legacyLv('biglocker') > 0 ? 5 : 0);
const benchOpen = () => legacyLv('bench') > 0;
const benchAdd = list => { const l = benchSave().letters; for (const ch of list) l[ch] = (l[ch] || 0) + 1; };
// The safehouse leaves you a few components when you get there (the user, 2026-11-04).
function benchArrive() { const got = []; for (let i = 0; i < BENCH.arrive; i++) got.push(benchBonusLetter()); benchAdd(got); persist(); return got; }

// ---- the components: the bank (save) minus what's sitting in the slots (slots 0-2: letters, 3: the x digit)
const benchUsed = ch => st.bench ? st.bench.slots.filter(s => s === ch).length : 0;
const benchHave = ch => (DIVINE_FACE[ch] ? divineHave(DIVINE_FACE[ch]) : benchSave().letters[ch] || 0) - benchUsed(ch);   // (a DIVINE token: save.divine)
const benchCount = () => Object.values(benchSave().letters).reduce((a, n) => a + n, 0);
// The letters a code still needs (counting what's in the slots as yours).
function benchMissing(code) {
  const rc = benchRecipes()[code]; if (rc && rc.kind === 'chip') code += BENCH_BLANK;   // (a chip takes a BLANK too)
  const left = Object.assign({}, benchSave().letters);
  return code.split('').filter(ch => (left[ch] > 0 ? (left[ch]--, false) : true)).join('');
}
const missText = m => m.replace(BENCH_BLANK, '') + (m.includes(BENCH_BLANK) ? (m.length > 1 ? ' ' : '') + '+BLANK' : '');
const benchWord = () => st.bench.slots.slice(0, 3).map(s => s || '').join('');
// What the three slots spell: partial / ok (a recipe) / pick (a * fits several) / near (one letter off) / bad / lock.
// A special word's letters in the slots: the x slot is a 4th letter slot, and the word is that word's (a * fills in for
// one). wpartial / word (it's right) / wbad, with the word as j.w.
const benchWordMode = () => (st.bench && BENCH_WORDS.find(w => st.bench.slots.some(ch => ch && w.isCh(ch)))) || null;
// A BLANK in its slot: the three slots spell a chip (the chip recipes only; digits go in the letter slots).
const benchChipMode = () => !!st.bench && isBlank(st.bench.slots[4]);
// The recipes the slots can spell now: chips with a BLANK in, everything else without (and only chips you've had).
const benchPool = () => { const chip = benchChipMode(); return Object.values(benchRecipes()).filter(rc => (rc.kind === 'chip') === chip && recipeKnown(rc) && !benchHiddenRc(rc)); };
// a chip recipe for a chip already in your deck (the deck holds one of each: benchGive)
const benchOwned = rc => !!(rc && rc.kind === 'chip' && deckHave(rc.chip));
function benchJudge() {
  const wm = benchWordMode();
  if (wm) {
    const s4 = st.bench.slots.slice(0, wm.word.length);
    if (s4.some(x => !x)) return { kind: 'wpartial', w: wm };
    return s4.every((x, i) => x === wm.word[i] || x === '*') ? { kind: 'word', w: wm } : { kind: 'wbad', w: wm, typed: s4.map(benchFace).join('') };
  }
  const s = st.bench.slots.slice(0, 3);
  if (s.some(x => !x)) return { kind: 'partial' };
  const w = s.join(''), R = benchRecipes(), pool = benchPool();
  if (!benchChipMode() && s[0] === s[1] && s[1] === s[2] && /[A-Z0-9]/.test(s[0]) && !R[w]) return { kind: 'trade', w, ch: s[0] };   // three of a kind (benchTrade; ZZZ is SNOOZE's)
  if (w.includes('*')) {
    const fit = pool.filter(rc => !recipeLocked(rc) && !benchOwned(rc) && [0, 1, 2].every(i => w[i] === '*' || rc.code[i] === w[i])).map(rc => rc.code);
    return fit.length === 1 ? { kind: 'ok', code: fit[0], wild: true } : fit.length ? { kind: 'pick', fit, w } : { kind: 'bad', w };
  }
  if (R[w] && pool.includes(R[w]) && benchOwned(R[w])) return { kind: 'owned', w };   // (a chip you have: one's all a deck holds. Code review B1)
  if (R[w] && pool.includes(R[w])) return recipeLocked(R[w]) ? { kind: 'lock', w, chip: R[w].kind === 'chip' } : { kind: 'ok', code: w };
  if (R[w] && R[w].kind === 'chip' && recipeKnown(R[w])) return { kind: 'blank', w };   // a chip's code, no BLANK in
  if (benchChipMode() && R[w] && R[w].kind !== 'chip') return { kind: 'notchip', w };
  const near = pool.find(rc => !recipeLocked(rc) && !benchOwned(rc) && [0, 1, 2].filter(i => rc.code[i] === w[i]).length === 2);
  return near ? { kind: 'near', code: near.code, w } : { kind: 'bad', w };
}
// THREE OF A KIND (Greg, 2026-11-30: digits and some letters are hard to come by): three of one component in the slots
// (AAA, 777) trade for one of the component you have the fewest of. Only components some recipe uses (no I), not the
// one you put in. Not a recipe: the BOOK doesn't list it. ZZZ is SNOOZE's code, so three Zs build that instead.
const BENCH_TRADE_N = 3;
function benchTradeFewest(ch) {
  const used = new Set(Object.keys(benchRecipes()).join('').split('').filter(c => /[A-Z0-9]/.test(c) && c !== ch)), letters = benchSave().letters;
  const n = c => letters[c] || 0, low = Math.min(...[...used].map(n));
  return [...used].filter(c => n(c) === low).sort();
}
function benchTrade(ch) {
  const b = st.bench, letters = benchSave().letters, pick = benchTradeFewest(ch);
  if (!pick.length || (letters[ch] || 0) < BENCH_TRADE_N) return Sound.deny();
  letters[ch] -= BENCH_TRADE_N; if (letters[ch] <= 0) delete letters[ch];
  const got = pickR(pick, Math.random);
  benchAdd([got]); persist();
  b.slots = [null, null, null, null, null];
  benchConfetti(b.slotX[1] + 1, b.slotY + 1, 10); Sound.buy();
  benchSay(`> trade ${ch}${ch}${ch}: +1 ${got}.`);
}
// The codes that fit what's typed so far (a * fits anything).
function benchMatches() {
  const s = st.bench.slots;
  if (!s.slice(0, 3).some(Boolean) || benchWordMode()) return [];
  const pool = benchChipMode() ? benchPool() : benchPool().concat(Object.values(benchRecipes()).filter(rc => rc.kind === 'chip' && recipeKnown(rc)));   // (no BLANK in: chips you've had come after, and tap: fill puts a BLANK in)
  return pool.filter(rc => [0, 1, 2].every(i => !s[i] || s[i] === '*' || rc.code[i] === s[i]))
    .sort((a, b) => !benchMissing(b.code) - !benchMissing(a.code)).slice(0, 3).map(rc => rc.code);
}
const benchBusy = () => { const b = st.bench; return !b || !!b.anim || !!b.shredAnim || st.transitioning || !!st.wipe; };

// ---- open / leave
// back: where LEAVE goes (BENCH LINK's UPLINK: engine/runend.js); else the map.
function openBench(node, back = null) {
  benchSave();
  const sim = benchTutOn();   // (the WORKBENCH training: no quests, no first-time call)
  if (!sim) rootLettersGone();   // (ROOT moved in: its spare r / o / t leave the bench. engine/quests.js)
  node.bench = true;   // going back in here brings you back to the bench (engine/run.js canGoBack)
  st.bench = { node, tab: 'build', slots: [null, null, null, null, null], slotT: [0, 0, 0, 0, 0], slotX: [10, 14, 18], slotY: 15, fx: [], kb: { up: true, t0: performance.now() + 380 },
    log: ['> workbench online.'], shSel: 0, shArea: { top: 0 }, bkSel: 0, bkT: 0, bkArea: { top: 0 }, lkView: 'take', lkSel: 0, stSel: 0, press: null,
    anim: null, shredAnim: null, flash: null, back };
  benchPanel();
  const bs = benchSave();
  if (sim) return;
  rootStart();   // ROOT's quest starts here, or in your deck (engine/quests.js)
  if (!bs.popsSeen) {   // the first time: POPS offers the training (Greg, 2026-11-20), or just explains it
    bs.popsSeen = true; persist();
    const brief = () => queueCall('pops', (benchCount() ? ["shred what you carry: it comes apart into components.", "spell a code with them and it builds. what you build waits in the locker, run after run."]
      : ["you've got no components yet. shred something: gear, a mod, loot.", "then spell a code and it builds. it waits in the locker, run after run."]).concat(benchShellLines()));
    CALL_QUEUE.push({ who: 'pops', lines: ["kid. a workbench. nice.", "there's a lot to it. need me to hold your hand?", "(HOW TO PLAY > TRAINING has it too.)"],
      btns: [{ text: '[ SHOW ME ]', onTap: () => startBenchTraining(node, back) }, { text: '[ SKIP ]', onTap: brief }] });
  }
}
// POPS's last line on your first bench (Greg, 2026-11-20): shredding epic and up unlocks it for THE SHELL's give.mod /
// give.gear (engine/deck.js deckGiveTiers). Before ROOT, he keeps the shell a mystery.
function benchShellLines() {
  return typeof rootOn === 'function' && rootOn() ? ["shred epic and better and THE SHELL can give it back to you later: give.mod, give.gear."]
    : ["shredding epic and better gear and mods can get you other bonuses, like for shell commands.", "don't know what a shell is? just keep playing. you'll find out."];
}
function benchPanel() {
  openPanel('WORKBENCH', benchLines, null, { full: true });
  const h = k => benchKey(k);
  h.typing = true;   // letters go to the bench first (not M / N: music, sound effects)
  st.keyHandler = h;
}
function benchLeave() {
  const b = st.bench;
  if (!b || benchBusy()) return;
  b.kb = { up: false, t0: performance.now() };
  persist();
  const back = b.back;
  swapTo(() => { st.bench = null; if (back) back(); else toMap(); });
}
function benchTab(t) {
  const b = st.bench;
  if (!b || b.tab === t || benchBusy()) return;
  Sound.benchTab();   // (the bench's own sounds: engine/sound.js, Greg's batch 6)
  if (b.tab === 'build') b.kb = { up: false, t0: performance.now() };
  swapTo(() => {
    b.tab = t;
    benchPanel();
    if (t === 'build') b.kb = { up: true, t0: performance.now() + 120 };
    if (t === 'build' && b.pending) { benchFill(b.pending); b.pending = null; }   // the BOOK's [ BUILD ]: its letters go in
    if (t === 'book') {   // open on something you've found
      b.bkT = performance.now();
      const codes = bookCodes(), R = benchRecipes();
      if (!b.bkKind) b.bkKind = 'gear';
      const bc = bookList(); b.bkSel = clamp(b.bkSel, 0, bc.length - 1);
      if (!save.seen[R[bc[b.bkSel]].key]) b.bkSel = Math.max(0, bc.findIndex(c => save.seen[R[c].key] && recipeKnown(R[c])));
    }
  });
}
const benchSay = line => { const b = st.bench; if (b) { b.log.push(line); b.log = b.log.slice(-12); } };

// ---- the slots
function benchPlace(ch, i) {
  const b = st.bench;
  if (!b || b.tab !== 'build' || benchBusy()) return;
  if (benchHave(ch) <= 0) return Sound.deny();
  const wm = benchWordMode(), wc = benchWordOf(ch);
  if (wm && wc && wc !== wm) return Sound.deny();   // (two words' letters don't mix)
  if (wc || wm) {   // a special word's letters: as many letter slots as it has letters (ROOT's 4: the x slot too), no digits, no BLANK
    const W = wc || wm, n = W.word.length;
    if (isMult(ch) || ch === '1' || isBlank(ch) || b.slots[4] || (ch === '*' && W.noWild)) return Sound.deny();
    if (n > 3 && b.slots[3] && isMult(b.slots[3])) benchUnplace(3, true);
    if (n <= 3 && b.slots[3]) benchUnplace(3, true);   // (G0D: three letters, so no x digit beside them)
    if (i == null || i >= n || b.slots[i]) i = b.slots.slice(0, n).findIndex(s => !s);
    if (i < 0) return Sound.deny();
    b.slots[i] = ch; b.slotT[i] = performance.now();
    return Sound.slotIn();
  }
  if (isBlank(ch)) {   // the BLANK slot: a chip. A digit waiting in the x slot can't stay (chips don't stack)
    if (b.slots[4]) return Sound.deny();
    if (b.slots[3]) benchUnplace(3);
    b.slots[4] = ch; b.slotT[4] = performance.now();
    return Sound.slotIn();
  }
  if (benchChipMode()) {   // spelling a chip: digits are letters now (CD2, LW1); no x slot
    if (i == null || i > 2 || b.slots[i]) i = b.slots.slice(0, 3).findIndex(s => !s);
    if (i < 0) return Sound.deny();
    b.slots[i] = ch; b.slotT[i] = performance.now();
    return Sound.slotIn();
  }
  if (i === 4) i = 3;   // (the extra slot: a digit dropped on it)
  if (isMult(ch)) i = 3;   // digits 2-9 go in the x slot
  else if (ch === '1') return Sound.deny();
  if (i == null) i = b.slots.slice(0, 3).findIndex(s => !s);
  if (i < 0 || (i === 3 && !isMult(ch)) || (i < 3 && isMult(ch))) return Sound.deny();
  b.slots[i] = ch; b.slotT[i] = performance.now();
  Sound.slotIn();
}
function benchUnplace(i, quiet = false) {
  const b = st.bench, ch = b.slots[i];
  if (!ch) return;
  b.slots[i] = null;
  if (!quiet && (i < 3 || !isMult(ch))) { b.fx.push({ ch, x: i < 3 ? b.slotX[i] : BENCH_BLANK_X, y: b.slotY, t0: performance.now() }); Sound.slotOut(); }
  if (!benchWordMode() && b.slots[3] && !isMult(b.slots[3])) benchUnplace(3, quiet);   // the last of a word's letters out: the 4th slot is the x slot again
  if (i === 4) for (const j of [0, 1, 2]) if (isDigit(b.slots[j])) benchUnplace(j, quiet);   // the BLANK out: no more digits in the letter slots
}
function benchFill(code) {
  const b = st.bench, chip = benchRecipes()[code] && benchRecipes()[code].kind === 'chip';
  [0, 1, 2, 3, 4].forEach(i => benchUnplace(i, true));
  const miss = benchMissing(code);
  if (miss) { benchSay(`> ${code}: need ${miss.split('').map(ch => isBlank(ch) ? 'a BLANK' : ch).join(' ')}.`); return Sound.deny(); }
  if (chip) { b.slots[4] = BENCH_BLANK; b.slotT[4] = performance.now(); }
  code.split('').forEach((ch, i) => { b.slots[i] = ch; b.slotT[i] = performance.now() + i * 90; });
  Sound.lamp();
}
// Put what you built away: loot to the LOOT bag; the locker (gear stacks); else straight onto you. null: no room.
function benchGive(rc, n = 1) {
  if (rc.kind === 'loot') { for (let k = 0; k < n; k++) addLoot(rc.key, 0); return 'loot'; }
  if (rc.kind === 'chip') { const sd = save.deck || (save.deck = deckFreshSave()); sd.chips[rc.chip] = 1; return 'deck'; }   // (built at a safehouse: it's home)
  const lk = benchSave().locker;
  if (rc.kind === 'gear') {
    const s = lk.find(x => x && x.kind === 'gear' && x.key === rc.key && (x.tier || 0) === 0 && x.n + n <= STACK_MAX);
    if (s) { s.n += n; return 'locker'; }
  }
  const e = lk.findIndex(x => !x);
  if (e >= 0) { lk[e] = { kind: rc.kind, key: rc.key, tier: 0, n: rc.kind === 'gear' ? n : 1 }; return 'locker'; }
  if (!st.run) return null;   // (no run: no belt or tray to put it on. HELLO WORLD's gift from the title threw here)
  if (rc.kind === 'gear') { let k = 0; while (k < n && itemRoom(rc.key, 0) && addItem(rc.key, 0)) k++; return k ? 'belt' : null; }
  if (clashWith(rc.key) || !modRoom(rc.key)) return null;
  addMod(rc.key, 0);
  return 'tray';
}
// BUILD: the components are spent now; the show (b.anim) plays out over a couple of seconds.
function benchBuild(code = null, force = false) {
  const b = st.bench;
  if (!b || benchBusy()) return;
  const j = benchJudge();
  if (j.kind === 'word' && j.w.gear) {   // G0D: its gear() spends the DIVINE letters (engine/npu.js), then the build plays like any other
    const r = j.w.gear();
    if (r.why) { benchSay('> build G0D.exe: ' + r.why); return Sound.deny(); }
    const rc = Object.assign({}, NPU_GEAR);   // (engine/npu.js)
    b.anim = { t0: performance.now(), word: 'G0D', slots: b.slots.slice(0, 3), x: b.slotX.slice(), y: b.slotY, rc, view: itemView(rc.key, 0), n: 1, where: r.where };
    b.slots = [null, null, null, null, null];
    persist();
    return Sound.charge(BENCH.build.charge / 1000);
  }
  if (j.kind === 'word') {   // a special word: the letters (and a *) are spent, the build charges, then its sign() (ROOT: rootSigned)
    const letters = benchSave().letters;
    for (const ch of b.slots.filter(Boolean)) { letters[ch]--; if (letters[ch] <= 0) delete letters[ch]; }   // (slot 5 is empty in a word: it wrote letters.null = NaN)
    if (j.w.spend) j.w.spend();
    b.anim = { t0: performance.now(), word: j.w.id, slots: b.slots.slice(0, 4), x: b.slotX.concat(BENCH_BLANK_X), y: b.slotY };
    b.slots = [null, null, null, null, null];
    persist();
    return Sound.charge(BENCH.build.charge / 1000);
  }
  if (benchWordMode()) return Sound.deny();   // (a word's letters never go into anything else)
  if (j.kind === 'trade' && !code) return benchTrade(j.ch);   // (three of a kind: ENTER trades too)
  if (!code) {
    if (j.kind === 'ok') code = j.code;
    else if ((j.kind === 'near' || j.kind === 'bad') && force) code = '?';
    else return Sound.deny();
  }
  const word = benchWord(), letters = benchSave().letters, mult = b.slots[3];
  let rc = code === '?' ? null : benchRecipes()[code];
  if (benchOwned(rc)) { benchSay(`> ${code}: you have that chip.`); return Sound.deny(); }   // (code review B1)
  if (code === '?') {   // RUN ANYWAY: a near miss might come out as its recipe; nonsense, rarely, as something (or loot)
    const luck = Math.random() < (j.kind === 'near' ? BENCH.near : BENCH.unknown);
    if (luck && j.kind === 'near') rc = benchRecipes()[j.code];
    else if (luck) {
      const pool = Object.values(benchRecipes()).filter(x => x.kind !== 'chip' && !recipeLocked(x) && ['common', 'rare'].includes(recipeDef(x).rarity))
        .concat(Object.keys(ITEMS).filter(k => ITEMS[k].value && !ITEMS[k].fish && !ITEMS[k].bag).map(key => ({ kind: 'loot', key, code: itemShort(key) })));
      rc = pickR(pool, Math.random);
    }
  }
  let n = 1;
  if (rc && mult && rc.kind === 'gear' && Math.random() < BENCH.multi) n = +mult;
  let where = null;
  if (rc) {
    where = benchGive(rc, n);
    if (!where) { benchSay('> no room: the locker and your tray are full.'); return Sound.deny(); }
    markSeen(rc.key);
  }
  const view = rc ? (rc.kind === 'mod' ? modView(rc.key, 0) : itemView(rc.key, 0)) : null;
  const spent = b.slots.slice(0, 3).concat(rc && rc.kind === 'mod' ? [] : [mult], [b.slots[4]]).filter(Boolean);   // (slot 4: the BLANK, spent on a chip)
  const free = !!(rc && st.run && st.run.freeBuild) && !benchTutOn(); if (free) st.run.freeBuild = false;   // FREE PRESS (a chip: engine/deck.js): the first build uses no letters (one that makes something: a fizzle burns its letters, and FREE PRESS waits. Code review B5)
  // KLUDGE (a CREW JACK: engine/deck.js): a failed build gives its letters back, once a WORKBENCH. Kept on the run by
  // the bench's node id, so leaving and coming back doesn't give it again (code review B6); the run saves it whole.
  const kl = st.run ? (st.run.kludged = st.run.kludged || []) : [], kid = b.node && b.node.id;
  const kludge = !rc && !free && !benchTutOn() && jackLv('kludge') > 0 && !b.kludged && !kl.includes(kid);
  if (kludge) { b.kludged = true; if (kid != null) kl.push(kid); }
  if (!free && !kludge) for (const ch of spent) { letters[ch]--; if (letters[ch] <= 0) delete letters[ch]; }
  b.anim = { t0: performance.now(), word, slots: b.slots.slice(0, 3), x: b.slotX.slice(), y: b.slotY, rc, view, n, where, lucky: code === '?', mult, kludge };
  b.slots = [null, null, null, null, null];
  persist();
  Sound.charge(BENCH.build.charge / 1000);
}
// The build's end: the log line, the landing (a flash on the LOCKER tab or the [£]).
function benchBuildDone(a) {
  const b = st.bench;
  b.anim = null;
  if (!a.rc) { benchSay(a.kludge ? `> build ${a.word}: nothing. KLUDGE taped the components back.` : `> build ${a.word}: nothing. the components burned.`); return; }   // (the fizzle played as it crumbled)
  benchTally(a);
  const nm = a.view.name + (a.n > 1 ? ` x${a.n}` : '');
  benchSay(`> build ${a.word}${a.lucky ? ' --force' : ''}: ${nm} -> ${a.where === 'loot' ? 'the loot bag' : a.where === 'locker' ? 'the locker' : 'your ' + a.where}.`);
  if (a.mult && a.rc.kind === 'gear') benchSay(a.n > 1 ? `  x${a.mult}: it took. ${a.n} of them.` : `  x${a.mult}: it didn't take.`);
  b.flash = { to: a.where === 'loot' ? 'loot' : 'locker', t0: performance.now() };
}

// The feats a build counts toward (engine/feats.js tally: not in practice runs or the WORKBENCH training).
function benchTally(a) {
  const rc = a.rc;
  tally('built');
  tally(rc.kind === 'gear' ? 'builtGear' : rc.kind === 'mod' ? 'builtMods' : rc.kind === 'chip' ? 'builtChips' : 'builtLoot');
  if (rc.kind !== 'loot' && rc.kind !== 'chip' && recipeNeedsBp(rc)) tally('builtExotic');
  if (a.lucky) tally('luckyBuild');
}

// ---- shred: what you're carrying (mods, the belt, the LOOT bag) back into components
function benchShredList() {
  const run = st.run, out = [];
  run.mods.forEach(key => out.push({ kind: 'mod', key, tier: modTier(key), n: 1 }));
  run.items.forEach(s => out.push({ kind: 'gear', key: s.key, tier: s.tier || 0, n: s.n, stack: s, list: run.items }));
  (run.loot || []).forEach(s => { if (!ITEMS[s.key].quest) out.push({ kind: 'loot', key: s.key, tier: s.tier || 0, n: s.n, stack: s, list: run.loot }); });
  return out;
}
// SHRED's sub-tabs (Greg, 2026-11-21): GEAR MODS LOOT, like the BOOK's; each one's count on its tab. It opens on the
// first one with something in it (and moves on when yours runs out; not in the training, where POPS points at MODS
// with GEAR still up: meat notes 2026-11-23).
const SHRED_TABS = [['gear', 'GEAR'], ['mod', 'MODS'], ['loot', 'LOOT']];
function shredKind() {
  const b = st.bench, all = benchShredList();
  if (!b.shKind || !all.some(e => e.kind === b.shKind) && all.length && !benchTutOn()) b.shKind = (SHRED_TABS.find(([k]) => all.some(e => e.kind === k)) || SHRED_TABS[0])[0];
  return b.shKind;
}
const benchShredShown = () => { const k = shredKind(); return benchShredList().filter(e => e.kind === k); };
function shredPickKind(k) { const b = st.bench; if (!b || b.shKind === k || benchBusy()) return; tabSlide(Math.sign(SHRED_TABS.findIndex(t => t[0] === k) - SHRED_TABS.findIndex(t => t[0] === b.shKind)), 'shs_' + b.shKind); b.shKind = k; b.shSel = 0; b.shArea = { top: 0 }; Sound.benchTab(); }
// the letters a shred gives (its code's letters and digits): the bench's shred, THE DECK's salvage and its stack (engine/deck.js)
const shredLetters = e => shredCode(e).split('').filter(ch => /[A-Z0-9]/.test(ch));
const shredCode = e => e.kind === 'mod' ? MODS[e.key].short : ITEMS[e.key].corrupt ? '???' : ITEMS[e.key].chip ? (ITEMS[e.key].chip.replace(/[^A-Z0-9]/g, '') || 'CHP') : itemShort(e.key);   // (a chip: its code's letters, not its face)
// Corrupted software: random components (any letter, I likelier: no recipe uses it), always a digit or (c.wild of the
// time) a * instead (meat notes, Greg 2026-11-30: digits are hard to get), and c.digit a second digit.
const BENCH_RANDOM = 'ABCDEFGHIIIJKLMNOPQRSTUVWXYZ0';
function corruptShred(c) {
  const got = [], n = c.n[0] + Math.floor(Math.random() * (c.n[1] - c.n[0] + 1));
  for (let i = 0; i < n; i++) got.push(BENCH_RANDOM[Math.floor(Math.random() * BENCH_RANDOM.length)]);
  got.push(Math.random() < c.wild ? '*' : benchDigit());
  if (Math.random() < c.digit) got.push(benchDigit());
  return got;
}
const shredView = e => e.kind === 'mod' ? modView(e.key, e.tier) : itemView(e.key, e.tier);
// A blueprint (Greg, 2026-11-21): shredding an exotic teaches you to build it (by its code). A mod
// that binds to you (ZOMBIE, RAM DOUBLER: modLocked) can't come apart: the shred still counts (the blueprint, give's
// record), but you keep it and get no components. Returns the code learned, or null.
const benchShredBpCode = e => { const rc = benchRecipes()[shredRecipeCode(e)]; return rc && rc.key === e.key && recipeNeedsBp(rc) ? rc.code : null; };
const shredRecipeCode = e => e.kind === 'mod' ? MODS[e.key].short : ITEMS[e.key].chip || itemShort(e.key);
function benchLearn(code) {
  const bs = benchSave(); if (!code || (bs.blueprints || {})[code]) return null;
  (bs.blueprints = bs.blueprints || {})[code] = true;
  return code;
}
const benchBound = e => e.kind === 'mod' && modLocked(e.key);
// Cashing out with a chip you already have (Greg, 2026-11-21: once it's home it's unlocked, no extras): it shreds on
// its own, into its code (digit too) and maybe a BLANK. Returns what came out.
function benchAutoShred(key, n = 1) {
  const got = [];
  for (let i = 0; i < n; i++) {
    for (const ch of key) if (/[A-Z0-9]/.test(ch)) got.push(ch);
    if (Math.random() < BENCH.blank.chip) got.push(BENCH_BLANK);
  }
  benchAdd(got);
  const sh = save.shredded || (save.shredded = {}); sh[deckChipItem(key)] = 0;
  benchTeach(got);
  return got;
}
// POPS, the first time a BLANK comes out of a shred and the first time you learn a blueprint (save.bench.blankSeen,
// bpSeen). Rough: Greg will look at where they land (docs/REVIEW.md).
function benchTeach(got, learned) {
  const bs = benchSave();
  if (got && got.some(isBlank) && !bs.blankSeen) { bs.blankSeen = true; persist(); queueCall('pops', ["that's a BLANK. an empty chip.",
    "at a workbench it goes in the little slot after the letters. then spell a chip's code: two letters and a digit, like CD2.",
    "it builds that chip right into your deck. no cash out: it's built at home. any chip you've seen, you can make."]); }   // (Greg, 2026-11-29: he read "straight into your deck" as the BLANK; it's the chip you build)
  if (learned && !bs.bpSeen) { bs.bpSeen = true; persist(); queueCall('pops', ['you took it apart, so now you know how it goes together. a blueprint.',
    'exotics need one to build. shred one and you learn it. look it up in the BOOK.']); }
}
// What a shred gives (the bench's SHRED, and the POCKET SHREDDER: the same components). It learns the blueprint and
// records the shred (give.mod / give.gear) too; the caller banks the components (benchAdd).
function benchShredRoll(e) {
  const cor = e.kind !== 'mod' && ITEMS[e.key].corrupt, v = shredView(e);
  const letters = cor ? ['?', '?', '?'] : shredLetters(e), got = cor ? corruptShred(cor) : letters.slice();
  if (!cor && Math.random() < BENCH.bonus) got.push(benchBonusLetter());
  if (!cor && Math.random() < (BENCH.wild[v.rarity] || 0)) got.push('*');
  if (!cor && Math.random() < (BENCH.digit[v.rarity] || 0)) got.push(benchDigit());
  if (Math.random() < (cor ? BENCH.blank.corrupt : ITEMS[e.key] && ITEMS[e.key].chip ? BENCH.blank.chip : 0)) got.push(BENCH_BLANK);   // a BLANK: mostly from chips
  const learned = cor ? null : benchLearn(benchShredBpCode(e));   // a blueprint: exotics
  if (!cor && !benchTutOn()) { const sh = save.shredded || (save.shredded = {}); sh[e.key] = Math.max(sh[e.key] == null ? -1 : sh[e.key], e.tier || 0); }   // its top tier: give.mod / give.gear's epic+ (engine/deck.js deckGiveTiers)
  return { cor, v, letters, got, learned };
}
// THE POCKET SHREDDER (a SYSOP post, Greg 2026-11-30): gear you throw away (the TRASH; the PIER's THROW BACK) comes apart
// into the same components the bench's SHRED gives, banked at your WORKBENCH. Not in a practice run or a training.
// Returns the components (for the message line), or null when it's off (the item is just gone, as before).
const pocketOn = () => legacyLv('shredder') > 0 && benchOpen() && !!st.run && !st.run.practice && !st.run.tutorial && !benchTutOn();
function pocketShred(key, tier = 0) {
  if (!pocketOn() || !ITEMS[key] || ITEMS[key].quest) return null;
  const { got, learned } = benchShredRoll({ kind: 'gear', key, tier });
  benchAdd(got); persist();
  tally('shreds');   // SHREDDER (engine/feats.js)
  benchTeach(got, learned);
  return got;
}
const pocketText = got => got.map(ch => isBlank(ch) ? '#' : ch).join(' ');
function benchShred(e) {
  const b = st.bench;
  if (!e || !b || benchBusy()) return;
  if (benchBound(e)) {   // it binds to you: learn it, keep it
    const code = benchShredBpCode(e), learned = benchLearn(code), v = shredView(e);
    const sh = save.shredded || (save.shredded = {}); sh[e.key] = Math.max(sh[e.key] == null ? -1 : sh[e.key], e.tier || 0);
    persist();
    if (!learned) { benchSay(`> ${v.name.toLowerCase()} is bound to you. it won't come apart.`); return Sound.deny(); }
    benchSay(`> ${v.name.toLowerCase()} is bound to you: it stays.`); benchSay(`> blueprint: ${code} (${v.name}) is in the BOOK.`); benchTeach(null, learned);
    flash(rarityCol(v.rarity), 0.25, 0.5); return Sound.jingle();
  }
  const { cor, v, letters, got, learned } = benchShredRoll(e);
  if (e.kind === 'mod') removeMod(e.key);
  else if (--e.stack.n <= 0) e.list.splice(e.list.indexOf(e.stack), 1);
  benchAdd(got);
  const quest = benchTutOn() ? null : rootShredLetter(!!cor);   // ROOT's quest: one of its letters (engine/quests.js); banked now, gone if PH1SH eats it
  if (quest) benchAdd([quest]);
  persist();
  b.shredAnim = { t0: performance.now(), letters, got, name: v.name, rarity: v.rarity, quest };
  tally('shreds');   // SHREDDER (engine/feats.js)
  if (learned) benchSay(`> blueprint: ${learned} (${v.name}) is in the BOOK.`);
  benchTeach(got, learned);
  Sound.grind(BENCH.shred.jumble / 1000);
}

// ---- the locker
// Slotting something from the locker: a little fanfare, bigger the rarer it is (Greg, 2026-11-12). up: a mod upgraded.
function benchFanfare(rarity, up) {
  const lvl = (RARITY[rarity] || RARITY.common).lvl, col = rarityCol(rarity);
  if (lvl >= 4) { flash(col, 0.3, 0.7); shake(4, 0.3); Sound.bossWin(); fireworkShow(4, 220, 'panel'); }
  else if (lvl === 3) { flash(col, 0.25, 0.5); Sound.jingle(); fireworkShow(2, 200, 'panel'); }
  else if (lvl === 2 || up) { flash(col, 0.18, 0.4); Sound.loot(); }
  else Sound.drawerOpen();   // (a plain one: the drawer, engine/sound.js)
}
// A mod in the locker that you already have: taking it upgrades yours (addMod). 'maxed': yours can't go higher.
const benchUpNote = e => e.kind !== 'mod' || !has(e.key) ? null : modMaxed(e.key) ? 'maxed' : 'upgrade';
function benchTake(i) {
  const lk = benchSave().locker, e = lk[i];
  if (!e || benchBusy()) return;
  const name = (e.kind === 'mod' ? modView(e.key, e.tier) : itemView(e.key, e.tier)).name;
  if (e.kind === 'mod') {
    if (clashWith(e.key)) { benchSay(`> ${name}: it clashes with a mod you have.`); return Sound.deny(); }
    if (!modRoom(e.key)) { benchSay('> no free mod slot.'); return Sound.deny(); }
    if (benchUpNote(e) === 'maxed') { benchSay(`> your ${name} is maxed already.`); return Sound.deny(); }
    const up = has(e.key);
    addMod(e.key, e.tier || 0); lk[i] = null;
    const v = modView(e.key);
    persist();
    benchSay(up ? `> ${name} upgraded: ${v.name}, ${tierLabel(v)}.` : `> took ${name} out of the locker.`);
    return benchFanfare(v.rarity, up);
  } else {
    let n = 0;
    while (n < e.n && itemRoom(e.key, e.tier || 0) && addItem(e.key, e.tier || 0)) n++;
    if (!n) { benchSay('> your belt is full.'); return Sound.deny(); }
    e.n -= n; if (e.n <= 0) lk[i] = null;
  }
  persist();
  benchSay(`> took ${name} out of the locker.`);
  benchFanfare(itemView(e.key, e.tier).rarity, false);
}
function benchStoreList() {
  const run = st.run;
  return run.mods.map(key => ({ kind: 'mod', key, tier: modTier(key), n: 1 })).concat(run.items.map(s => ({ kind: 'gear', key: s.key, tier: s.tier || 0, n: s.n, stack: s })));
}
function benchStore(e) {
  if (!e || benchBusy()) return;
  const lk = benchSave().locker, name = shredView(e).name;
  if (benchBound(e)) { benchSay(`> ${name} is bound to you. it stays.`); return Sound.deny(); }   // (ZOMBIE, BLOOD MONEY: out of the run and into the next one, before. Code review B2)
  const same = e.kind === 'gear' && lk.find(x => x && x.kind === 'gear' && x.key === e.key && (x.tier || 0) === e.tier && x.n + e.n <= STACK_MAX);
  const free = lk.findIndex(x => !x);
  if (!same && free < 0) { benchSay('> the locker is full.'); return Sound.deny(); }
  if (same) same.n += e.n; else lk[free] = { kind: e.kind, key: e.key, tier: e.tier, n: e.n };
  if (e.kind === 'mod') removeMod(e.key); else st.run.items.splice(st.run.items.indexOf(e.stack), 1);
  persist();
  benchSay(`> ${name} -> the locker${e.kind === 'mod' ? ' (unequipped)' : ''}.`);
  Sound.drawerShut();
}

// DEL takes the last letter out of the slots; ENTER builds. The real keys (below) and the drawn ones (benchKeys) both.
function benchDel() { const b = st.bench; Sound.benchKey(); const i = [4, 3, 2, 1, 0].find(i => b.slots[i]); if (i != null) benchUnplace(i); }
function benchEnter() { Sound.benchKey(); benchBuild(); }
// ---- keys (a real keyboard): letters, digits, * type; backspace, enter; esc leaves
function benchKey(k) {
  const b = st.bench;
  if (!b || st.callBox || st.phish) return false;
  if (benchBusy()) return k.length === 1;   // (swallow typing during a build / shred)
  if (k === 'escape') { if (!tutAllows('btn', 'bkleave')) return true; benchLeave(); return true; }
  if (b.tab !== 'build') return benchListKey(k);
  // (the WORKBENCH training: only the keys it asks for. engine/tutorial.js)
  const tk = k.length === 1 ? k.toUpperCase() : k === 'backspace' ? 'DEL' : k === 'enter' ? 'ENTER' : null;
  if (tk && !tutAllows('key', tk)) { tutNo(); return true; }
  if (k.length === 1 && /[a-z0-9*#]/.test(k)) {   // a letter types uppercase; ROOT's lowercase ones when you're spelling it, or have no uppercase one
    const up = k.toUpperCase(), lo = /[a-z]/.test(k) && isWordCh(k) && benchHave(k) > 0 && (benchWordMode() || benchHave(up) <= 0);
    const wm = benchWordMode(), dv = wm && wm.divine && DIVINE_TOK[up];   // (spelling G0D: G 0 D type the DIVINE ones)
    Sound.benchKey(); benchPlace(dv || (lo ? k : up)); return true;
  }
  if (k === 'backspace') { benchDel(); return true; }
  if (k === 'enter') { benchEnter(); return true; }
  return false;
}

// Arrow keys on SHRED, the BOOK and the LOCKER (meat notes, Greg 2026-11-29): left / right switch the sub-tab, up / down
// move the list's pick, then on through the buttons under it; up past the list goes to the tabs. The rules are tabKeys's
// (engine/textboard.js), as THE BOARD's and the codex's. Not in the training: it says which keys.
const BENCH_ROW_ID = /^(sh|bk)\d+$|^lk(take|store|empty|lost|lostempty)\d+$|^(sha|bka)(up|dn)$/;
function benchListKey(k) {
  const b = st.bench;
  if (benchTutOn() || !/^arrow/.test(k)) return false;
  const now = performance.now();
  // the sub-tabs: [ids, pick(key), the one that's on]; the list: its length, and its pick to read and set
  let subs, n = 0, get = () => 0, set = () => {};
  if (b.tab === 'book') {
    subs = [BOOK_TABS.map(t => t[0]), bookPickKind, bookKind(), 'bks_'];
    n = bookList().length; get = () => b.bkSel; set = i => { b.bkSel = i; b.bkT = now; };
  } else if (b.tab === 'shred') {
    subs = [SHRED_TABS.map(t => t[0]), shredPickKind, shredKind(), 'shs_'];
    n = benchShredShown().length; get = () => b.shSel; set = i => { b.shSel = i; };
  } else {
    subs = [LOCKER_VIEWS.filter(v => v !== 'lost' || lostOn()), benchLockerView, b.lkView, 'lv'];
    if (b.lkView === 'take') { n = benchSave().locker.length; get = () => b.lkSel; set = i => { b.lkSel = i; b.lkT = now; }; }
    else if (b.lkView === 'store') { n = benchStoreList().length; get = () => b.stSel; set = i => { b.stSel = i; }; }
    else if (b.lkView === 'lost') { n = lostList().length; get = () => b.lsSel || 0; set = i => { b.lsSel = i; b.lsT = now; }; }
  }
  const [keys, pick, on, pre] = subs, tabIds = BENCH_TABS.map(t => 'bt_' + t), subIds = keys.map(x => pre + x);
  const btns = (st.focusables || []).map(f => f.id).filter(id => id && id !== 'bkleave' && !tabIds.includes(id) && !subIds.includes(id) && !BENCH_ROW_ID.test(id));
  const focus = id => { st.kbFocus = st.hoverBtn = id; Sound.tick(); };
  const move = d => {
    const i = btns.indexOf(st.kbFocus);
    if (i >= 0) {   // in the buttons under the list
      if (i + d >= 0 && i + d < btns.length) focus(btns[i + d]);
      else if (d < 0) { st.kbFocus = st.hoverBtn = null; Sound.tick(); }   // back up into the list
      return true;
    }
    const s = get() + d;
    if (s < 0) return false;   // over the top: the sub-tabs
    if (s >= n) { if (btns.length) focus(btns[0]); return true; }
    set(s); Sound.tick();
    return true;
  };
  return tabKeys(k, {
    main: { ids: tabIds, on: BENCH_TABS.indexOf(b.tab), go: i => benchTab(BENCH_TABS[i]) },
    sub: { ids: subIds, on: Math.max(0, keys.indexOf(on)), go: i => pick(keys[i]) },
    move,
  });
}
