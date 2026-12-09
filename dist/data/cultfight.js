// NeoN+1 data/cultfight.js: the cult fight's numbers and words (HELLO WORLD's fight at ASHLAR's node; docs/QUESTS.md
// "The fight's stages"). Its rules are engine/cultfight.js, its screen engine/cultfight_view.js. The numbers are the lab
// page's knob defaults (dist/lab/cultfight.html, where they were tuned; Greg, 2026-12-09: "defaults are fine").
'use strict';
NEON_FILES.push(['data/cultfight.js', 'v16.82']);

const CULT = {
  // The fight's palette, fixed (Greg, 2026-12-09: "lock in a palette for the fight for now like basic"): its colors
  // mean things (quest purple locks, cyan typed, red G0D.exe's), so it looks the same whatever yours is.
  pal: 'c_basic',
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
};
