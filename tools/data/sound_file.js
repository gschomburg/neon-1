// NeoN+1 tools/data/sound_file.js: writes and reads dist/data/sounds.js (which sound each of the cult fight's events
// plays: CULT_SOUNDS), and says what every named sound is (BOOK: groups, labels and what to play it with, for the neon
// editor's SOUND tab; the sounds themselves are engine/sound.js).
//   node tools/data/sound_file.js        rewrites the file in its own format (a check that it round-trips)
// Needs tools/data/data_file_core.js loaded first in a page (node requires it).
//
// A sound spec (a CULT_SOUNDS value): sound names split by spaces, each with an optional number after a colon, played
// together: 'lineOk whoosh', 'charge:0.9'. engine/cultfight_view.js cfSound reads it the same way: change both together.
// tools/checks/tests/sounds.js checks that BOOK lists every sound in engine/sound.js and nothing it doesn't have.
(function (root) {
  const mod = typeof module !== 'undefined' ? module : null;
  const C = mod && mod.exports ? require('./data_file_core.js') : root.NEON_DATA_FILE;

  // ---------- every named sound, in groups: [key, label, args (what the tab plays it with), ms (how long it runs)] ----------
  const s = (k, label, args, ms) => ({ k, label, args: args || [], ms: ms || 500 });
  const BOOK = [
    { group: 'Menus and buttons', sounds: [
      s('ui', 'a button'), s('tick', 'a small tick (a step, the cursor)'), s('clock', 'a clock tick'), s('deny', 'no: a wrong move'),
      s('buy', 'buying something'), s('beep', 'a beep'), s('beeps', 'three beeps', [3], 1000), s('ping', 'a ping', [880]),
      s('jingle', 'a short jingle'), s('yourTurn', 'your turn'), s('whoosh', 'a page sliding by'), s('sweep', 'a success sweep', [1], 700),
      s('sweep', 'a success sweep, bigger', [2], 800), s('lines', 'the line wipe (a machine redrawing)', [], 700),
      s('climb', 'a line coming in on a success screen (a blip; they climb)', [0]), s('trash', 'gear dragged to the TRASH'),
    ] },
    { group: 'Talking and text', sounds: [
      s('talk', 'a callout talking (POPS\'s blip; every speaker uses it now)'), s('typeTick', 'a cutscene line typing'),
      s('typeTick', 'a cutscene line typing, low (someone talking)', [true]), s('key', 'the intro: a key'), s('blip', 'the intro: a line flickering'),
      s('lineOk', 'the intro: a line settling'), s('modem', 'a modem', [], 700),
      s('g0dVoice', 'G0D\'s voice: a syllable, whole', [0]), s('g0dVoice', 'G0D\'s voice: breaking down', [0.6]), s('g0dVoice', 'G0D\'s voice: almost gone', [1]),
    ] },
    { group: 'A corp: hacking it', sounds: [
      s('layer', 'a layer cleared', [5]), s('probe', 'a probe'), s('nodeOn', 'a node powering on'), s('safe', 'the real node', [], 700),
      s('trap', 'a trap node'), s('shield', 'a shield'), s('loot', 'loot'), s('barPop', 'a bar popping'), s('burst', 'a burst'),
      s('dtmf', 'a phone key (DTMF)', ['5']), s('simon', 'a SIMON tone', [440]), s('horn', 'a horn', [1], 900),
      s('pulse', 'a pulse (a thump)', [0.3]),
    ] },
    { group: 'A corp: the boss', sounds: [
      s('alarm', 'boss entrance: the alarm'), s('bossBuild', 'boss entrance: the build', [], 700), s('bossDrop', 'boss entrance: the drop', [], 1200),
      s('boss', 'boss incoming', [], 1500), s('bossWin', 'boss beaten (powers the music up)', [], 3800),
    ] },
    { group: 'Rewards', sounds: [
      s('pop', 'an offer: common', [0]), s('pop', 'an offer: uncommon', [1]), s('pop', 'an offer: rare', [2], 600),
      s('bigPop', 'an offer: exotic', [3, 0], 1000), s('bigPop', 'an offer: boss', [4, 0], 1200),
      s('win', 'a win'), s('victory', 'a run won', [], 1800), s('fanfare', 'a little fanfare (a build into the LOCKER)', [], 800),
    ] },
    { group: 'Losing', sounds: [
      s('death', 'game over (the dings; keeps the music)', [true], 2500), s('collapse', 'the losing collapse', [2.9], 3200),
      s('powerDown', 'power going'), s('rivalWah', 'traced by a rival: the wah-wah', [], 1800),
    ] },
    { group: 'Hackers', sounds: [
      s('hkBoom', 'a hacker blown up', [], 800), s('hkFall', 'a hacker falling', [], 800), s('hkRise', 'a hacker rising', [], 800),
      s('hkStamp', 'a hacker stamped'), s('rattle', 'BONEYARD: a skeleton\'s clack'),
    ] },
    { group: 'G0D and the mold', sounds: [
      s('moldBreak', 'the mold breaking', [1.5]), s('plop', 'the mold dropping in'), s('static', 'static', [0.45], 600),
    ] },
    { group: 'The WORKBENCH', sounds: [
      s('benchKey', 'a key'), s('keyclick', 'a key (the older click)'), s('slotIn', 'a letter into a slot'), s('slotOut', 'a letter out of a slot'),
      s('benchTab', 'a tab'), s('drawerOpen', 'the LOCKER opening'), s('drawerShut', 'the LOCKER shutting'),
      s('grind', 'the shredder', [0.9], 1100), s('charge', 'a build charging up', [0.9], 1100), s('form', 'a build coming together'),
      s('comp', 'a letter into the locker'), s('fizzle', 'a build that didn\'t take', [], 800), s('lamp', 'a letter blinking on'),
      s('neonOn', 'a neon sign stuttering on', [], 700),
    ] },
    { group: 'THE DECK', sounds: [
      s('chipIn', 'a chip going in: common', [0], 1400), s('chipIn', 'a chip going in: rare', [2], 1700), s('chipIn', 'a chip going in: exotic', [4], 2000),
      s('deckUp', 'the deck up a mk', [], 1400), s('chipDead', 'not enough power', [], 1100), s('fanUp', 'a cell going in (a fan)', [], 1300),
    ] },
    { group: 'Fishing', sounds: [
      s('fishCast', 'the cast', [], 700), s('fishPlop', 'the hook landing'), s('fishClick', 'the hook moving a lane', [true]),
      s('fishBite', 'a bite'), s('fishReel', 'the reel, one tick (held, in the window)', [true, true, 0.5]), s('fishSnap', 'the line snapping'),
      s('fishReelIn', 'reeled in'), s('fishShoe', 'a shoe: a sad wah-wah', [], 1000),
    ] },
    { group: 'Cutscenes', sounds: [
      s('vcrIn', 'the VCR pulling the DISC in', [1.3], 1500), s('vcrClunk', 'the VCR\'s clunk'), s('vcrSpin', 'the VCR spinning up', [1.8], 2000),
    ] },
    { group: 'DIVINE and HELLO WORLD (new: not played in the game yet)', sounds: [
      s('divinePop', 'a DIVINE offer on the rewards screen', [0], 1500), s('divinePop', 'a DIVINE offer, the next in a row (climbs)', [1], 1500),
      s('divineGain', 'a DIVINE letter gained (LIMBO, THE ROADMAP)', [], 800), s('divineKey', 'a DIVINE key at the WORKBENCH'),
      s('eyeOpen', 'G0D\'S EYE opening (THE ROADMAP showing)', [], 1800), s('npuSlot', 'the NPU into the G0D socket', [], 1500),
      s('npuClick', 'a click of the NPU spent'), s('npuDry', 'the NPU running dry', [], 1300),
    ] },
    { group: 'THE KILN (new: not played in the game yet)', sounds: [
      s('kilnIn', 'a letter going in (the 1st of 9)', [0]), s('kilnIn', 'a letter going in (the 9th: higher)', [8]),
      s('kilnFull', 'a letter full (9 of 9): a hiss', [], 700), s('kilnFill', 'FILL: a run of thuds', [9], 900),
      s('kilnFire', 'FIRE IT: the furnace', [2.5], 2700), s('kilnMade', 'the NPU made', [], 2100),
      s('kilnCharge', 'a charge (firing again with the NPU bound)', [], 2000),
    ] },
    { group: 'Voices (new: not played in the game yet)', sounds: [
      s('talkB0y', 'b0y talking'), s('talkPops', 'POPS talking (the new one; `talk` is the old)'), s('talkDialup', 'DIALUP talking'),
      s('talkHiram', 'HIRAM talking'),
    ] },
    { group: 'The cult fight, stages 0 and 1 (new: not in its table yet)', sounds: [
      s('cultG0dKey', 'G0D.exe types a key (all stages)'), s('cultSeal', 'stage 0: a password solved (candles out)', [], 1700),
      s('cultOpen', 'stage 0: the lock opens', [], 2400), s('cultFill', 'stage 1: the cult fills a piece of G0D', [], 600),
      s('cultTrap', 'stage 1: you trap a tag (fast in a row: they climb)'), s('cultTrap', '...again (play quickly to hear the climb)'),
      s('cultTrap', '...and again'), s('cultSwarm', 'stage 1: a swarm gathers', [0.9], 1000),
      s('cultBind', 'stage 1: the binding starts (resets the hymn)', [], 1700), s('cultBindWord', 'stage 1: binding word 1', [], 1100),
      s('cultBindWord', 'stage 1: binding word 2', [], 1100), s('cultBindWord', 'stage 1: binding word 3', [], 1100),
      s('cultBindWord', 'stage 1: binding word 4', [], 1100), s('cultWon', 'stages 1 and 2: won (the hymn resolves)', [], 2400),
      s('cultSlip', 'stage 1: a binding word slips', [], 700), s('cultLost', 'stages 1 and 2: lost', [], 1800),
    ] },
    { group: 'The cult fight, stage 2 (new: not in its table yet)', sounds: [
      s('cultBrick', 'yours: a defend word into the wall'), s('cultFire', 'yours: an attack word swirls into its ring', [0.5], 600),
      s('cultZip', 'yours: the ring zips at him'), s('cultHit', 'HIRAM hit'), s('cultCancel', 'one of his attacks cancelled'),
      s('cultForm', 'his: a letter of his word forms (a chant)'), s('cultEye', 'his: the third eye opens', [], 1500),
      s('cultDrop', 'his: the eye\'s letter drops', [], 600), s('cultCell', 'his: a wall cell blown out'),
      s('cultRound', 'his: a round blown out', [], 900), s('cultKnock', 'his: a key knocked loose'),
      s('cultNudge', 'a loose key nudged'), s('cultKeyBack', 'a loose key put back'), s('cultPreach', 'his sermon: a letter drops'),
    ] },
    { group: 'The cult fight, stage 2: attack, take 2 (a charge, then its release)', sounds: [
      s('cultCharge1', '1. a capacitor charging (the swirl)', [1.28], 1350), s('cultRelease1', '1. ...the zap (the zip)', [], 700),
      s('cultCharge2', '2. the ring spinning up', [1.28], 1350), s('cultRelease2', '2. ...flung (the zip)', [], 700),
      s('cultCharge3', '3. a choir crescendo', [1.28], 1350), s('cultRelease3', '3. ...the chord breaks (the zip)', [], 800),
    ] },
    { group: 'The cult fight, stage 2: defend, a letter at a time', sounds: [
      s('cultBrickTap', 'the brick, smaller: variant 1', [0], 300), s('cultBrickTap', 'variant 2', [1], 300),
      s('cultBrickTap', 'variant 3', [2], 300), s('cultBrickTap', 'variant 4', [3], 300),
      s('cultStoneUp', 'a stone sliding up: variant 1', [0], 400), s('cultStoneUp', 'variant 2', [1], 400), s('cultStoneUp', 'variant 3', [2], 450),
      s('cultWallSet', 'the whole word in: the wall settling', [], 700),
    ] },
    { group: 'Odds and ends', sounds: [
      s('whiff', 'SHOE: the throw'), s('thunk', 'SHOE: the hit'), s('buzz', 'BEES: a swarm', [1.5], 1700),
      s('crunch', 'ICE EATER\'s bite'), s('shatter', 'something shattering'),
    ] },
  ];
  // the keys BOOK lists (one sound can be in it more than once, with different args)
  const bookKeys = () => [...new Set(BOOK.flatMap(g => g.sounds.map(x => x.k)))];

  // ---------- the cult fight's events (engine/cultfight.js S.on; engine/cultfight_view.js cfOn plays them) ----------
  // [event, stage(s), what happens]. trapG0d is 'trap' when G0D.exe traps it. 'won' plays for stages 1 and 2 (stage 0's
  // win is its story card).
  const EVENTS = [
    ['key', '0 1 2', 'you type a letter'], ['g0dkey', '0 1 2', 'G0D.exe types a letter'], ['step', '0 1 2', 'ENTER or DEL: the cursor moves'],
    ['wrong', '0 1 2', 'a wrong key'], ['lock', '0', 'a word locks its letter into the password'], ['miss', '0', 'a word runs out of time'],
    ['seal', '0', 'a password solved: a pair of candles goes out'], ['open', '0', 'the third password: the lock opens'],
    ['trap', '1', 'you trap a corp'], ['trapG0d', '1', 'G0D.exe traps a corp'], ['shred', '1', 'the shredder takes a corp'],
    ['fill', '1', 'the cult fills a piece of their G0D'], ['blow', '1', 'a trapped corp blows a piece out'], ['swarm', '1', 'a swarm gathers'],
    ['burst', '1', 'the swarm bursts'], ['bind', '1', 'the binding starts'], ['bindword', '1', 'a binding word typed'],
    ['slip', '1', 'one gets through while you bind (a word lost)'], ['lost', '1 2', 'the stage lost'], ['won', '1 2', 'the stage won'],
    ['brick', '2', 'a defend word goes into the wall'], ['fire', '2', 'an attack word swirls into its ring'], ['zip', '2', 'the ring zips at its target'],
    ['hit', '2', 'HIRAM hit'], ['cancel', '2', 'one of his attacks cancelled'], ['cell', '2', 'his letter blows out a wall cell'],
    ['round', '2', 'his forehead letter blows out a round'], ['knock', '2', 'a key knocked loose'], ['keyback', '2', 'a loose key put back'],
    ['nudge', '2', 'a loose key nudged (a real key, the first press)'], ['eye', '2', 'his third eye opens'], ['drop', '2', 'the eye\'s letter drops'],
    ['form', '2', 'a letter of his word forms'], ['preach', '2', 'the sermon: a letter drops'],
  ];
  // a spec's parts: [{ k, arg }]
  const parts = spec => String(spec || '').trim().split(/\s+/).filter(Boolean).map(p => { const [k, a] = p.split(':'); return { k, arg: a == null ? undefined : +a }; });
  const spec = ps => ps.map(p => p.k + (p.arg == null || isNaN(p.arg) ? '' : ':' + p.arg)).join(' ');

  // ---------- the file ----------
  const HEAD = [
    '// NeoN+1 data/sounds.js: which sound plays where, for the places that look it up here.',
    "// The neon editor's SOUND tab edits this file (tools/data/sound_file.js writes it). A sound: a name from engine/sound.js;",
    "// several, split by spaces, play together; a number after a colon is what it's played with ('charge:0.9').",
    "'use strict';",
  ];
  function text(d, build) {
    const out = [...HEAD, C.stamp('data/sounds.js', build), '',
      "// HELLO WORLD's cult fight: each event (engine/cultfight.js S.on) and its sound (engine/cultfight_view.js cfOn).",
      'const CULT_SOUNDS = {'];
    for (const [ev, stage, what] of EVENTS) out.push(`  ${ev}: ${C.quote(d.cult[ev] || '')},   // stage ${stage}: ${what}`);
    out.push('};', '');
    return out.join('\n');
  }
  const parse = src => ({ cult: C.run(src, 'CULT_SOUNDS') });
  const T = { BOOK, bookKeys, EVENTS, parts, spec, text, parse };
  C.expose(root, mod, 'NEON_SOUND_FILE', T);
  C.main(mod, 'usage: node tools/data/sound_file.js   (rewrites dist/data/sounds.js in its own format: a round-trip check)', ({ fs, path, dist }) => {
    const f = path.join(dist, 'data', 'sounds.js'), src = fs.readFileSync(f, 'utf8');
    const d = parse(src), out = text(d, C.buildOf(src, 'data/sounds.js'));
    const extra = Object.keys(d.cult).filter(k => !EVENTS.some(e => e[0] === k));
    if (extra.length) { console.log('data/sounds.js: events this writer doesn\'t know (it would drop them): ' + extra.join(', ')); process.exit(1); }
    fs.writeFileSync(f, out);
    console.log(`data/sounds.js: ${EVENTS.length} cult fight events, ${src === out ? 'unchanged' : 'rewritten'}`);
  });
})(this);
