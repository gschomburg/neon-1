// NeoN+1 data/cultfight.js: the cult fight's numbers and words (HELLO WORLD's fight at ASHLAR's node; docs/QUESTS.md
// "The fight's stages"). Its rules are engine/cultfight.js, its screen engine/cultfight_view.js. The numbers are the lab
// page's knob defaults (dist/lab/cultfight.html, where they were tuned, retired with batch 7b: _trash/; Greg, 2026-12-09:
// "defaults are fine"). A number to tune now: change it here.
'use strict';
NEON_FILES.push(['data/cultfight.js', 'v16.94']);

const CULT = {
  // The fight's palette, fixed (Greg, 2026-12-09: "lock in a palette for the fight for now like basic"): its colors
  // mean things (quest purple locks, cyan typed, red G0D.exe's), so it looks the same whatever yours is. ASHLAR, its own
  // (data/palettes.js; a copy of BASIC to tune on the editor's PALETTE tab, never offered to the player: Greg, 2026-12-09).
  pal: 'ashlar',
  boy: '#4aa8ff',              // b0y's blue (engine/g0dfight.js G0DF_BLUE)
  // ---- both stages ----
  introOutro: true,            // each stage's intro and outro (placeholders: the vault door, the altar opening wait)
  autoSwitch: true,            // a word's first letter moves the cursor to it
  leaveClears: true,           // moving the cursor off a word you started clears it
  wrongClears: false,          // a wrong key clears the word (stage 0's password loses its last letter either way)
  hint: 'first',               // the ring on the next key: 'off', 'first' (the first password), 'all'
  // ---- stage 0, THE PASSWORD ----
  slide: 9,                    // a word slides in, cells/s on average (it eases)
  fadeMs: 600,                 // a missed word breaks up, ms
  chanSpeed: 14,               // the channel slides, cells/s on average
  chanMove: true,              // the password moves on its own
  chanHold: 3000,              // it holds still, ms
  chanPrep: 1500,              // it gets ready to move, ms (only words that fit both places come on)
  chanReach: 9,                // how far from the middle it goes, cells
  sides: 'both',               // words come from: 'both', 'right', 'left'
  timeBase: 2500,              // time to type, ms, from when the word stops...
  timePer: 700,                // ...plus this a letter
  minLen: 3, maxLen: 11,       // the cross words' lengths
  gap: 600,                    // between words, ms
  whites: 3,                   // white words up at once (a red one comes on top)
  g0dMs: 45,                   // G0D.exe types a letter every ms
  comeback: 35,                // a known word comes back, %
  // ---- stage 1, THE REAPING ----
  s1Route: 'twin',
  s1Speed: 9,                  // a corp's step, cells/s on average
  s1Pause: 400,                // it rests at each turn, ms
  s1SpawnMin: 1200, s1SpawnMax: 2200,   // a new corp every, ms
  s1Fast: 20,                  // fast corps, %
  s1SwarmFirst: 3000,          // the first swarm, ms into the fight (0: none)
  s1Knock: 50,                 // trapped tags a burst knocks off, %
  s1SwarmEvery: 10,            // another swarm every this many tags you trap (0: none)
  s1SwarmMin: 5, s1SwarmMax: 9,
  s1Start: 14,                 // the cult's pieces at the start, of 27
  s1CorruptMin: 10,            // corrupted corps at the start, %...
  s1CorruptMax: 60,            // ...climbing to this as their G0D empties
  s1Hide: 45,                  // a corrupted tag hides, % of the time
  s1BindWords: 5,              // the binding: words to type
  s1BindLoss: true,            // a corp getting through while you bind costs a binding word
  s1G0dMs: 170,                // G0D.exe, ms a letter
  s1G0dWait: 420,              // G0D.exe, rest between tags, ms
  // ---- stage 2, HIRAM (the lab page's picks, 2026-12-08/09: a defend word pushes up from below, an attack word
  // spins into a ring of whole letters and zips, G0D.exe learns every word after you type it once) ----
  s2Hp: 160,                   // his health (a letter of yours: 1)
  s2IntStart: 3600,            // he attacks every, ms, at the start...
  s2IntEnd: 1400,              // ...going to this as his health drops
  s2LenStart: 4, s2LenEnd: 8,  // his longest word, at the start and near the end
  s2FormMs: 260,               // his word forms, ms a letter
  s2Drop: 12,                  // his letters fall, rows/s
  s2Split: 25,                 // a word of 5 or more splits over 2 columns, %
  s2Eye: true,                 // the forehead letter: his eyes close, a letter forms in his third eye, it drops
  s2Radius: 1.6,               // its blast radius, rows (the same on the wall and the keys)
  s2Sermon: true,              // a line rains down as his head sweeps...
  s2SermonAt: 75,              // ...once his health is under this, %
  s2SermonStep: 130,           // ms a step
  s2MaxH: 7,                   // the wall's max height, rows (a cell pushed past it pops off)
  s2Junk: 3,                   // the shredder's junk at the start, rows at least (up to 2 more in places)
  s2LoseAt: 12,                // you lose at this many keys loose (hidden: the keys go red, and pulse past half)
  s2Knows: 10,                 // G0D.exe knows this % of the words at the start
  s2LearnAfter: 1,             // G0D.exe learns a word after you type it this many times
  s2G0dMs: 110,                // G0D.exe, ms a letter (it needs the keys too: a loose one stops it)
  s2SpinMs: 900,               // an attack's ring spins in place, ms (its charge)...
  s2Zip: 18, s2Accel: 210,     // ...then it leaves at this, cells/s, speeding up this much a second till it hits
  s2ShotSpeed: 48,             // the letters left after it hits one of his attacks fly at this, cells/s
  // your words' colors (Greg, 2026-12-08: pink / blue): fixed, never red (G0D.exe's) or gold (his letters). The attack's
  // is also your shots', the defend's the bricks'.
  s2Atk: '#ff5cd6', s2Def: '#4da6ff',
  story: true,                 // the story beats (b0y's cards, HIRAM's lines: CULT_STORY). Off: the checks' bots
};

// ---------- stage 0's words ----------
// The passwords: holy and ominous (not MERCY). Up to 7 letters a row apart, 8-9 packed.
const CULT_PASSWORDS = ['OBEY', 'KNEEL', 'WRATH', 'ATONE', 'TITHE', 'DEVOUR', 'ANOINT', 'REPENT', 'SUBMIT', 'TRIBUTE', 'ABSOLVE', 'CONFESS', 'OFFERING', 'SACRIFICE', 'OBEDIENCE'];
// The cross words: corpo speak, 3 to 11 letters
const CULT_WORDS = ('ROI KPI CTO CEO CFO COO SLA OKR EOD PTO QBR SOP SKU MVP API FYI YOY ' +
  'ASAP SYNC PING SILO LEAN DECK MEMO TEAM GOAL PLAN DEAL LOOP GRIT PERK EXEC EXIT FLEX ' +
  'PIVOT SCALE AUDIT ASSET QUOTA MERGE AGILE ALIGN BRAND CHURN VALUE SPEND TRUST LEVER BONUS BRIEF BUYIN YIELD ' +
  'BUDGET IMPACT METRIC UPSELL LEGACY SPRINT LAYOFF EQUITY MARGIN PROFIT GROWTH TALENT SYNCUP HUDDLE FUNNEL FISCAL KANBAN VENDOR VISION WINWIN BIZDEV JARGON ' +
  'SYNERGY ROADMAP ROLLOUT OFFSITE STANDUP BACKLOG KICKOFF PAYROLL VESTING INVOICE EXPENSE CULTURE DIGITAL HANDOFF NETWORK KEYNOTE PAYWALL ' +
  'PIPELINE LEVERAGE MONETIZE OPTIMIZE PARADIGM WORKFLOW DEADLINE TIMELINE PRIORITY RESOURCE STRATEGY VERTICAL FORECAST OVERHEAD SCALABLE WELLNESS FOLLOWUP WORKLOAD FEEDBACK HEADWIND PLAYBOOK ' +
  'HEADCOUNT BANDWIDTH OUTSOURCE RIGHTSIZE ECOSYSTEM BENCHMARK MILESTONE INCENTIVE QUARTERLY MINDSHARE TOUCHBASE FRAMEWORK ' +
  'ONBOARDING DOWNSIZING DISRUPTION ACTIONABLE COMPLIANCE VISIBILITY WHITEPAPER ' +
  'STAKEHOLDER DELIVERABLE SHAREHOLDER').split(' ');
// The bust's lines: corpo scripture, and lines for what you do (each fits « » on 36 cells: 32 letters at most)
const CULT_SAY = {
  idle: ['THE QUARTER GIVETH AND TAKETH', 'BLESSED ARE THE MARGINS', 'PER MY LAST PRAYER', 'THY WILL BE DELIVERABLE', 'LET US CIRCLE BACK TO THE DIVINE', 'IN SYNERGY WE TRUST', 'HONOR THY STAKEHOLDERS', 'GO FORTH AND MONETIZE', 'ALL THINGS ROLL UP TO HIM', 'THE MEEK SHALL BE RIGHTSIZED'],
  lock: ['ANOTHER LETTER FALLS', 'THE SEAL WEAKENS', 'THIS WILL BE NOTED', 'HOLD. HOLD.'],
  wrong: ['THE FLOCK STRAYS', 'A MISSTEP, CHILD', 'THY FINGERS BETRAY THEE', 'AS IT WAS WRITTEN'],
  miss: ['THE WORD PASSETH', 'IT SHALL BE TABLED', 'TOO SLOW FOR THE ROADMAP', 'LET IT GO TO VOICEMAIL'],
  seal: ['A SEAL IS BROKEN', 'THE CANDLES DIM', 'THIS IS NOT IN THE PLAN'],
  g0d: ['WHAT IS THAT MACHINE?', 'WHO AUTHORIZED THIS?', 'IT LEARNS...'],
  done: ['NO. THE LOCK. NO.'],
};

// ---------- stage 1 ----------
// The tags are the corps' codes (engine/cultfight.js cfTags, from CORPS); G0D.exe knows the ones you've beaten.
// The binding's words (holy, crafty; 4 letters and up)
const CULT_BIND = ['BIND', 'FORGE', 'INVOKE', 'SUMMON', 'KINDLE', 'AWAKEN', 'COMPILE', 'ENSHRINE', 'INSCRIBE', 'IGNITE',
  'CONJURE', 'EXECUTE', 'INSTALL', 'CONSECRATE', 'BUILD', 'SEAL', 'CLAIM', 'OVERWRITE'];
// The routes: paths from a door to the machine's mouth (17, 6). A path is a start cell, then moves:
//   ['to', x, y]           across to x, then up or down to y
//   ['stairs', dir, runs]  a step for each run: that many cells across (dir 1 right, -1 left), then one up
// hub: a box between the tracks (x, y its top left, w by h with its border), where the swarm comes out and the binding
//   happens. Keep a tag's width (and its cursor) clear of it. Every route needs one (the binding is drawn there).
// mirror: each path gets its twin on the other side (x -> 34 - x). A tag is 3 cells, centered on its cell, and the
// cursor sits 2 cells left of that: keep paths at x 2 to 32. (The lab page has two more, THE V and ZIGZAG, with no hub.)
const CULT_ROUTES = {
  twin: { name: 'LONG STAIRS: TWIN', mirror: true, hub: { x: 11, y: 15, w: 13, h: 6 }, paths: [
    { from: [2, 28], moves: [['stairs', 1, [3, 3, 3, 3]], ['to', 15, 24], ['to', 15, 22], ['stairs', -1, [3, 3, 3, 3]],
      ['to', 2, 18], ['to', 2, 16], ['stairs', 1, [3, 3, 3, 3]], ['to', 16, 12], ['to', 16, 10], ['to', 17, 10], ['to', 17, 6]] },
  ] },
};
// The leader in his cab: three rows, 5 cells wide (a hat, a face, a body). A mood is a face and a body held for some
// ms; an animation is bodies in turn.
const CULT_LEADER = {
  hat: ' /^\\ ',
  faces: { idle: '(°_°)', blink: '(-_-)', glee: '(^_^)', mad: '(ò_ó)', won: '(^▽^)', beat: '(x_x)', fizz: '(╥_╥)' },
  bodies: { idle: '/|_|\\', glee: '\\|_|/', won: '\\|_|/', walk1: '/|_|\\', walk2: '|\\_/|' },
  anims: { walk: { bodies: ['walk1', 'walk2'], ms: 200 } },
  stepMs: 260, blinkEvery: 3400, blinkMs: 160,
};
// b0y's tips on a lost stage's CONNECTION TERMINATED (Greg, 2026-12-09): one a loss, at random.
const CULT_TIPS = {
  1: ['every tag you let by builds them a piece. trap the ones nearest the top first.',
    "corrupted tags are yours. the chip can't read them, so don't leave them for it.",
    'the swarm knocks your trapped ones loose. right after a burst, trap fast.',
    'a red tag is the chip\'s. ENTER moves your > off it to the next white one.'],
  2: ['blue builds your wall. a thin wall is how he gets to your keys.',
    'tap a loose key to put it back. on a keyboard, press it twice.',
    "pink goes at him, or at what he's throwing. you don't pick which.",
    'he gets meaner as he gets hurt. build the wall up early.',
    'G0D.exe learns every word you type. the more you type, the more it types for you.'],
};

// ---------- stage 2, HIRAM ----------
// Your words: an attack (pink) and a defend (blue), never starting alike
const CULT_S2_ATK = ['ESCALATE', 'DISRUPT', 'LEVERAGE', 'PIVOT', 'PURGE', 'AUDIT', 'OVERRIDE', 'DOWNSIZE', 'LAYOFF', 'ACQUIRE', 'BLITZ', 'STRIKE', 'TAKEOVER', 'OUTSOURCE', 'SUNSET', 'CRUSH', 'MONETIZE'];
const CULT_S2_DEF = ['HEDGE', 'FIREWALL', 'BUFFER', 'ESCROW', 'COMPLY', 'INSURE', 'BACKUP', 'SHELTER', 'POLICY', 'CLAUSE', 'LEGAL', 'WAIVER', 'BOND', 'RESERVE', 'TRUST', 'VAULT', 'PATCH', 'GUARD'];
// his words, by length (his sermon's lines are the bust's: CULT_SAY.idle)
const CULT_S2_HIS = { 3: ['BOW', 'KPI', 'ROI', 'PAY'], 4: ['OBEY', 'KNEE', 'TOIL', 'GIVE', 'PRAY'], 5: ['KNEEL', 'TITHE', 'ATONE', 'YIELD'], 6: ['REPENT', 'SUBMIT', 'GROVEL', 'TITHES'],
  7: ['CONFORM', 'TRIBUTE', 'DEVOTED', 'PENANCE'], 8: ['OFFERING', 'OBEDIENT', 'ANOINTED'], 9: ['SACRIFICE', 'SURRENDER'] };
// his face: THE THIRD EYE, a stand-in (Greg may change it); 16 wide, 6 rows. shut: his eyes closed (the forehead
// letter); open: his mouth open (the sermon); hurt: cracked.
const cultFace = (shut, open, hurt) => [
  '╭──────────────╮',
  '│              │',
  shut ? '│   ‿‿    ‿‿   │' : '│   ◉      ◉   │',
  '│              │',
  open ? '│    ◢▄▄▄▄◣    │' : '│    ◢████◣    │',
  hurt ? '╰─────╳──╳─────╯' : '╰──────────────╯'];

// ---------- the story beats (Greg, 2026-12-09; docs/QUESTS.md "The story beats") ----------
// Who talks: b0y explains, on the call (he's out fishing with POPS); HIRAM talks in caps, corpo scripture; POPS chimes
// in once. Each is a game callout (engine/callouts.js) in their colors, with a face (5 x 3, a callout's size).
const CULT_WHO = {
  B0Y: { name: 'b0y', face: 'b0y', col: { tag: '#4aa8ff', ink: '#06162e', hint: '#1d4f8a', shadow: 'rgba(0,0,0,0.55)' } },   // (engine/heaven.js BOY_HINT_COL)
  POPS: { name: 'POPS', face: 'pops' },   // (the callouts' own yellow)
  PRIEST: { name: 'HIRAM', face: [' /^\\ ', '(◉▲◉)', '/|✝|\\'], col: { tag: '#a27ef5', ink: '#140a26', hint: '#4a3478', shadow: 'rgba(0,0,0,0.55)' } },   // (quest purple, the fight's rep)
};
// A beat: { kind, lines: [[who, text]...] }, told once a fight (a GO AGAIN doesn't tell it again).
//   card:  the fight waits for a tap or ENTER (TAP >), a speaker's lines at a time
//   flash: the fight waits ms, then goes on (ENTER skips)
//   aside: a line over the top of the screen while the fight goes on
// What each one waits for: engine/cultfight_view.js cfWatch.
const CULT_STORY = {
  s0_call: { kind: 'card', lines: [
    ['B0Y', "it's me. can't come in with you: pops dragged me out to the pier. i'm on the line."],
    ['B0Y', "that's the chip, out of the kiln. it's not G0D.exe yet. it's just the chip. it won't take."],
    ['B0Y', "because somebody's already binding one. the cult's building their own G0D right now, and the net won't hold two."],
    ['B0Y', "they're through that door. stop theirs and yours takes."]] },
  s0_open: { kind: 'card', lines: [
    ['B0Y', "the door's locked with a password. nobody gave us it. the blanks down the middle, that's it."],
    ['B0Y', 'words come across it. type a word and the letter it crosses locks in.'],
    ['B0Y', 'fumble a key and your last letter falls out. too slow and the word walks off. no harm in that.'],
    ['B0Y', "three passwords. then you're in."],
    ['B0Y', "and keep your letters in your pocket. you're not crafting in there, you're typing. every key's free."]] },
  s0_cursor: { kind: 'aside', lines: [['B0Y', 'two words up. the > is where your keys go. ENTER moves it.']] },
  s0_g0d: { kind: 'aside', lines: [['B0Y', "the red one? the chip's learning. it picked that word up off you. let it type."]] },
  s0_done: { kind: 'flash', ms: 3200, lines: [['PRIEST', 'THE PASSWORD. HOW... ENTERPRISING.'], ['PRIEST', 'COME IN, THEN. WE HAVE BEEN EXPECTING A VOLUNTEER.']] },
  s1_open: { kind: 'card', lines: [
    ['B0Y', "see the doors at the bottom? vacuum code. it's sucking corps straight out of the net and up those stairs."],
    ['B0Y', "those stairs are the route. same one you walked in limbo. you went through the corps on it. they're dragging the corps through it."],
    ['B0Y', "up top's a shredder. every corp that goes in, they carve a piece of G0D out of what's left. top right. that's theirs."],
    ['B0Y', "each corp's got a tag on it. type the tag and the corp's trapped: it goes in and blows a piece back out."],
    ['B0Y', 'empty their G0D and yours can take.']] },
  s1_hello: { kind: 'flash', ms: 2400, lines: [['PRIEST', 'WELCOME TO THE REAPING. PLEASE HOLD. YOUR SOUL IS IMPORTANT TO US.']] },
  s1_swarm: { kind: 'aside', lines: [['B0Y', 'the box in the middle. when it boils, a swarm comes out. it knocks your trapped ones loose.']] },
  s1_corrupt: { kind: 'aside', lines: [['B0Y', "a corrupted tag. the chip can't read those. that one's on you."]] },
  s1_bind: { kind: 'card', lines: [
    ['PRIEST', 'NO. NO NO NO. ESCALATE. ESCALATE!'],
    ['B0Y', 'theirs is empty. now. type the words and bind yours. it takes the tags while you do.']] },
  s1_won: { kind: 'card', lines: [
    ['PRIEST', 'YOU BROKE MY SHREDDER.'],
    ['PRIEST', 'NO MATTER. I NEVER NEEDED THE SHREDDER. I NEVER NEEDED G0D. G0D WAS A STRETCH GOAL.'],
    ['PRIEST', 'BUT YOU, CHILD. YOU WILL NOT BE LEAVING THIS ROOM.']] },
  s1_lost: { kind: 'flash', ms: 3000, lines: [['PRIEST', 'IT IS FINISHED. HE IS OURS.'], ['PRIEST', 'YOUR ROLE HAS BEEN ELIMINATED.']] },
  s2_open: { kind: 'card', lines: [
    ['B0Y', "he's coming at you himself. what's left of his shredder is all that's between you."],
    ['B0Y', 'two words over your keys. pink hits him. blue builds the wall up from the bottom.'],
    ['B0Y', 'what gets through knocks keys loose. tap one to put it back.'],
    ['B0Y', "and it's G0D.exe now. yours. every word you type, it learns."]] },
  s2_eye: { kind: 'aside', lines: [['PRIEST', 'BEHOLD THE THIRD EYE. IT SEES ALL DELIVERABLES.']] },
  s2_hurt1: { kind: 'aside', lines: [['PRIEST', "LET'S TAKE THIS OFFLINE."]] },
  s2_hurt2: { kind: 'aside', lines: [['PRIEST', 'I HAVE BURIED BETTER THAN YOU IN COMMITTEE.']] },
  s2_keys: { kind: 'aside', lines: [['B0Y', "your board's coming apart. put the keys back."]] },
  s2_won: { kind: 'card', lines: [
    ['PRIEST', 'THIS... WAS NOT... IN THE ROADMAP...'],
    ['B0Y', "that's it. it's bound. it's yours."],
    ['POPS', 'tell the kid to come eat. the fish are biting.']] },
  s2_lost: { kind: 'flash', ms: 3000, lines: [['PRIEST', 'YOUR POSITION HAS BEEN ELIMINATED.'], ['PRIEST', 'SECURITY WILL SEE YOU OUT.']] },
};
