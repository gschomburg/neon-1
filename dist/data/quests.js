// NeoN+1 data/quests.js: everything the quests say. Edit the words here; engine/quests.js runs the quest.
// The design: docs/QUESTS.md.
//
// QUEST_INFO: each quest's name, who it's from, and its steps in order. A step:
//   key:  what engine/quests.js calls it (don't rename)
//   name: the step's name (THE BOARD > QUESTS shows "STEP 2: SAFEHOUSE")
//   goal: the objective, plainly (THE BOARD > QUESTS)
//   lost: (optional) the objective after you die holding the quest item
//   held: (optional) { name, goal } while you hold the step's carry item (THE DISC: "get out with the disc")
// How a step ends (engine/quests.js reads these; the next step is the next one in the list):
//   carry: cash out holding this loot (its key) and the step is done. While you hold it, the UPLINK says so.
//   uplinkLine: what POPS says at the UPLINK while you carry it (a QUEST_LINES key)
//   doneLine: what POPS says when you cash out with it (a QUEST_LINES key); its button is the next step's goTo
//   scene: the cutscene that ends this step (a QUEST_SCENES id). Then a QUEST card shows the next step.
//   replay: a scene this step played some other way (its own code), for THE BOARD's [ REPLAY THE SCENE ] once the
//     step's done; unlike scene, it doesn't end the step (NEW USER: engine/forty.js fortyReplay)
//   goTo: the words on the button that plays the scene (THE BOARD > QUESTS, and the call before it)
//   crew: a hacker who joins your crew when this step ends
//   counter: { key, label } a count on the quest's save (q[key]) shown as "label: n / need" (need: counter.need or wins)
//     on THE BOARD, and on the end screen of the step's seed
// A quest's who: the hacker id that calls for it (default: the quest's own id, pops, root)
// What happens during a step (the DISC dropping, d0g's wins, the OMNI raid) is code in engine/quests.js.
// QUEST_LINES: what POPS says on his CALLS. Each is a list of lines; each line wraps in the box.
// QUEST_SCENES: the cutscenes, a frame per tap:
//   who:  a hacker id (pops, d0g...): their face and name show, and the line is them talking
//         (no who: the narrator, in plain grey)
//   text: the line (it wraps; keep it under ~4 lines)
//   art:  (optional) a few lines of ASCII over the text
//   title: (optional) a title card: big text, no face
'use strict';
NEON_FILES.push(['data/quests.js', 'v17.00']);

const QUEST_INFO = {
  pops: {
    // (the user, 2026-11-06: was WHAT IS ALL THIS FOR?; the quest runs on past b0y to G0D and the end of the game)
    name: 'SYSTEM FAILURE', from: 'POPS',
    steps: [
      // (the user, 2026-11-06) POPS joins your crew: this step opens. Clear a sector and the DISC step starts.
      { key: 'sector', name: 'PROVE IT', goal: "POPS is on your crew now. beat a sector boss and show him what you've got." },
      // MEDIX is a hint, not the only place: the DISC drops anywhere loot does (MEDIX's corp boss always has one)
      { key: 'find', name: 'THE DISC', carry: 'disc', uplinkLine: 'uplink', doneLine: 'deliver',
        goal: 'POPS wants an old DISC found. try MEDIX: its corp boss always has one. it can turn up anywhere loot drops, markets too.',
        // the QUEST card when the step opens: vaguer, like POPS's call (Greg, 2026-11-21); THE BOARD's page names the DISC
        card: { name: 'MEDIX TECH', goal: 'POPS wants MEDIX tech. break MEDIX if you see it, and keep an eye out for anything of theirs: loot, markets, the PIER.' },
        held: { name: 'GET OUT WITH THE DISC', goal: 'you have the DISC. beat the sector boss, then CASH OUT at the UPLINK with it.' },
        lost: 'you lost the DISC. another copy is out there. try MEDIX again, or any loot node, market or the PIER.' },
      { key: 'deliver', name: 'SAFEHOUSE', scene: 'disc', goTo: 'TAKE IT TO POPS', goal: 'you cashed out with the DISC. take it to POPS.' },
      { key: 'd0g', name: 'DOG DAYS', carry: 'dogtag', uplinkLine: 'tagUplink', doneLine: 'traced', goal: "start a run with the seed POPS gave you, HAD3S, and beat d0g ten times: finish a corp he's in before he takes its last node. he counts anywhere you find him.", seed: 'HAD3S', wins: 10, counter: { key: 'd0g', label: 'd0g' } },
      { key: 'trace', name: 'TRACE ROUTE', scene: 'prodigal', goTo: 'GO TO POPS', crew: 'b0y', goal: 'POPS got a hit on the serial on the DOGTAG. go see him.' },
      { key: 'raid', name: 'OMNI RAID', scene: 'gate', goal: "b0y rides with you ([b]) till the sector's done. call him in on the OMNI boss and break it with him there." },
      { key: 'g0d', name: 'G0D MODE', goal: 'start a run with the seed H3AV3N and beat G0D. b0y goes with you.', seed: 'H3AV3N' },
      { key: 'done', name: 'SYSTEM RESTORED', goal: 'you beat G0D. POPS has his boy back.' },
    ],
  },
  // ROOT's crew quest (docs/CREW_QUESTS.md, Greg 2026-11-20): ROOT lives in your deck. It starts at USER, the first time
  // you open your deck or a bench. Shreds give its lowercase letters (r o o t: engine/bench.js); PH1SH's spam ad tries
  // to take them; spell it at the bench and ROOT joins, and THE SHELL opens. letters: the step shows r o o t, filled in.
  root: {
    name: 'PAPERWORK', from: 'ROOT',
    steps: [
      { key: 'bench', name: 'A WORKBENCH', goal: "something lives in your deck's SHELL sockets. its paperwork is a mess. get a WORKBENCH: it's a post on THE BOARD's REP tab." },
      { key: 'letters', name: 'THE FINE PRINT', letters: true, goal: 'shred things at a safehouse WORKBENCH. some of what comes out is lowercase: r, o, o, t. corrupted software always gives one.' },
      { key: 'spell', name: 'SIGN HERE', letters: true, scene: 'paperwork', crew: 'root', goal: 'you have the letters. spell r o o t at a WORKBENCH. (a * fills in for one.)' },
      { key: 'done', name: 'MOVED IN', goal: 'ROOT is on your crew. THE SHELL is open: press ` (or tap [ SHELL ] in the pause menu).' },
    ],
  },
  // DIALUP's crew quest, NEW USER (docs/NEW_USER.md): the way into SNEAKERNET. It starts at the end of your 3rd
  // run with DIALUP on your crew (engine/forty.js). snk: a SNEAKERNET run this step plays ([ DIAL IN ] on THE BOARD).
  dialup: {
    name: 'NEW USER', from: 'DIALUP',
    steps: [
      { key: 'number', name: 'THE NUMBER', replay: 'dialtone', goal: "DIALUP needs SYSOP's old number. it's on an old ad for OFFICEVERSE. watch the ads on the map: when it comes up, tap the phone number." },
      { key: 'ep1', name: 'EPISODE 1', snk: 'TRAINING', goal: "you're NEW_USER now: a fake account, so SYSOP won't know it's DIALUP. play the free demo, EPISODE 1, and learn how sneaking works. THE BOARD > QUESTS: [ DIAL IN ], any time you're not in a corp." },
      { key: 'register', name: 'REGISTER', replay: 'registered', goal: "next run, THE BBS (▼) is next to a corp in sector 1. tap it and SNEAK. take the credstick (40cr, with DIALUP's patch on it) to the REGISTRATIONS tray on SYSOP's desk, F2. then get out. if SYSOP sees you, you're banned." },
      { key: 'done', name: 'REGISTERED', snk: 'TRAINING', goal: "SYSOP plugged in the credstick. DIALUP's back door is open again: SNEAKERNET (▼) shows up next to corps in your runs, and DIALUP is LVL 2. EPISODE 1 is here to play again." },
    ],
  },
  // b0y's quest, HELLO WORLD (docs/quests/hello_world.md "HELLO WORLD, the outline"; engine/hello.js helloStart...): how you get
  // G0D.exe. It starts once you've beaten G0D and THE BOARD's at SYSOP: b0y calls from the pier. divine: the step shows
  // your DIVINE letters (G n/9  0 n/9  D n/9). The counter's need is the quest's own (q.need: 10 G0D wins, or one more).
  hello: {
    name: 'HELLO WORLD', from: 'b0y',
    steps: [
      { key: 'call', name: 'THE PIER', scene: 'hello1', goTo: 'GO TO THE PIER', goal: "b0y called. he's out on the pier with POPS. something about G0D. go see." },
      { key: 'eye', name: "G0D'S EYE", seed: 'H3AV3N', counter: { key: 'wins', label: 'G0D wins', needKey: 'need' },
        goal: "beat G0D in the heaven sim, H3AV3N, till you've worked out his tech. then his eye is yours: a BOSS chip." },
      { key: 'eyecall', name: 'WHAT HE SAW WITH', scene: 'hello2', goTo: 'GO TO THE PIER', goal: "you have G0D'S EYE. b0y and POPS want a look at it. go to the pier." },
      { key: 'limbo', name: 'LIMBO', seed: 'LIMBO', divine: true,
        goal: "slot G0D'S EYE in your deck's BOSS socket and start a run with the seed LIMBO. follow THE ROADMAP: every step on it gives a DIVINE letter. 9 G, 9 0 and 9 D." },
      { key: 'kilncall', name: 'TWENTY-SEVEN', scene: 'hello3', goTo: 'TALK TO b0y', goal: "you have 27 DIVINE letters. b0y has a plan for them." },
      { key: 'wall', name: 'TH3 W4LL', seed: 'TH3W4LL', divine: true, goal: "start a run with the seed TH3W4LL. ASHLAR has a KILN on the wall. fire your 27 letters into a chip." },
      { key: 'npu', name: 'THE NPU', scene: 'hello4', goTo: 'HEAR b0y OUT', goal: "the NPU is out of THE KILN, but it won't bind. b0y has an idea why." },
      { key: 'hiram', name: 'ASHLAR', seed: 'TH3W4LL', goal: "start TH3W4LL again if you're out. ASHLAR's node is past THE KILN: break their door, stop the reaping, beat HIRAM. the fights don't spend your letters." },
      { key: 'end', name: 'BOUND', scene: 'hello5', goTo: 'GO TO THE PIER', goal: "HIRAM's down and the NPU is bound. b0y and POPS are at the pier." },
      { key: 'done', name: 'HELLO WORLD', seed: 'TH3K1LN',
        goal: "G0D.exe is yours: slot the NPU in your deck's G0D socket (tap it again to tune it). 500 clicks a charge. TH3K1LN charges it: 27 more letters. spell G 0 D at a WORKBENCH for G0D.exe gear." },
    ],
    onDone: () => helloDone(),   // (the rewards: engine/quests.js)
  },
};

const QUEST_LINES = {
  // the first time you CALL him in (a real run): he joins your crew, free (engine/quests.js questCalled)
  joined: ["you called. i came. that's how a crew works, kid.", "i'm on yours now. no charge.", "my own calls'll turn up in markets and loot.",
    "clear a sector and we'll talk. something's off in the net lately. i want to know you can handle it."],
  // PROVE IT: you clear a sector with him on your crew. The mold, before the quest gets there (the user, 2026-11-06).
  sector: ["that's a sector. not bad, kid.", "i've been watching the net. corps going quiet. something growing in the logs, like mold.",
    "MEDIX runs hottest. break MEDIX if you see it.", "and keep an eye out for any MEDIX tech. there might be some data we can scrape."],
  // the DISC for sale in a market (once a market)
  shop: ["kid. that DISC in the market. it's a MEDIX archive.", "buy it. i'm good for it. mostly."],
  // you pick up the DISC for the first time
  found: ["kid. that disc you just picked up.", "i recognize that hash. don't lose it.", "take it through the next checkpoint: beat the sector boss and CASH OUT at the UPLINK with it.", "then bring it to me."],
  // you pick it up again (you'd had it before)
  foundOld: ["the disc. you've got it again.", "beat the sector boss, CASH OUT at the UPLINK with it."],
  // you pick it up after dying with one
  foundAgain: ["you lost it last time. there was another copy out there.", "this time: sector boss, then CASH OUT with it."],
  // you picked it up, then died before his call came through (it shows on the end screen in place of the three above)
  foundDead: ["kid. that disc you found.", "i recognize that hash. next time... don't die with it.", "there's another copy out there."],
  // the UPLINK, holding it
  uplink: ["you made the checkpoint with the disc.", "CASH OUT here and bring it to me."],
  // the results after cashing out with it ([ TAKE IT TO POPS ] / [ LATER ])
  deliver: ["you made it out with the disc.", "come by the safehouse. let's see what's on it."],
  // DOG DAYS: the DOGTAG drops (ten wins), the UPLINK holding it, cashing out with it
  dogtag: ["that's ten.", "he dropped something. an old tag, with a serial scratched into it.", "CASH OUT with it. i'll run a trace."],
  // HAD3S, your first run of it: the LEASH you go in with (engine/quests.js questRunStart)
  leash: ["one more thing. you're going in with a LEASH.", "when d0g shows up in a corp, use it. he moves at half speed for the rest of that corp.", "there's more gear like it down there. pick it up."],
  tagUplink: ["you've got his tag.", "CASH OUT here and bring it to me."],
  traced: ["you got it out. good.", "i ran the serial. i got a hit.", "come by. now."],
  // OMNI RAID: b0y, once he's on your crew (each run while the step is on: you start with his CALL)
  raid: ["it's me. b0y.", "OMNI was the first corp it took. from there it was only a matter of time before it spread through the rest.",
    "i'm riding with you till we get there: tap [b] in a corp and i'm in."],
  // ...and right after that call, a popup like the training's, in his blue, its arrow on his [b] (engine/heaven_mold.js boyTrayHint)
  // H3AV3N: the first time you walk into G0D MAZE, b0y explains the pattern (engine/heaven.js HEAVEN.maze onEnter; Greg's
  // batch 7, 2026-11-29: make the pattern more of a thing)
  mazeIntro: ["G0D's maze. i've been in here before. in my head.", "every layer, one node is the way on. the rest go nowhere.",
    "the way is the codex order: prompt, diamond, the cross, storage unit, uplink, the watcher.", "six right and we're out. go wrong and it lets us wander, then throws us back to the start. lost? tap [b]."],
  raidHint: ["that's me, down there. in a corp, tap [b] and i'm in. once a corp."],
  // ---- ROOT: PAPERWORK (engine/quests.js rootStart...) ----
  // POPS's deck call at USER gets this line while ROOT isn't on your crew (engine/deck.js deckIntroCall)
  rootPops: "and something's squatting in your shell sockets. not mine.",
  // a SHELL socket's card, before ROOT's on your crew: its fine print (one at a time, a ticker)
  rootFine: ['§1.1: this socket is leased. the lessee is unclear.', '§4.2: the paperwork is pending. do not touch the paperwork.',
    '§7: tenant requests lowercase only.', '§9.9: by reading this you agree to all of it.'],
  // the first letter you shred: the QUEST card says it (engine/bench.js)
  rootFirst: ['a component came out lowercase. it hums.'],
  // PH1SH's spam ad: close it (the first time) / take the bait (the first time / after)
  rootClosed: ['good instincts, kid.', "that was PH1SH. he's a rival. never click links in ads."],
  rootBit: ["don't click links in ads, kid.", 'that was PH1SH. he took your letter and your credits. shred some more: it comes back.'],
  rootBitAgain: ['again? really?'],
  // all four letters: the step after
  rootAll: ['r o o t. all of it.', 'spell it at the bench and see who answers.'],
  // ROOT joins (after the scene): its first call
  rootJoined: ['root@deck:~# whoami', 'ROOT. i live here now. it was always going to go this way.',
    'here. a chip. slot it in a SHELL socket and THE SHELL learns man: what a corp is, mid-layer.'],
  // THE SHELL, opened for the first time after ROOT joins (engine/shell.js)
  rootShellHi: ['ROOT: oh. you found the door.', 'ROOT: help lists what you know. you know very little.'],
  // THE SHELL before ROOT: no shell yet (engine/shell.js)
  rootPending: 'paperwork pending.',
  // ---- DIALUP: NEW USER (engine/forty.js; docs/NEW_USER.md "Calls") ----
  // the end of your 3rd run with him on your crew: the quest starts. The whole plan up front (docs/NEW_USER_COPY.md)
  dialupOwe: ['...hold the line. you got a minute?', '1994. SYSOP wrote a program called OFFICEVERSE 94. i wrote the part that dials in.',
    'and a back door, for me. every corp bought a copy. every copy has my door.',
    "then Y2K. my door checks the year with two digits. '00 comes before '94. it's been locked since new year's, 2000.",
    "the fix goes on his board. it updates every copy. but he can't know it's from me.",
    "first, his number. it was on an old ad, and they still run. watch the ads on the map. i'll be watching too."],
  // the ad's up (engine/forty.js fortyAdPop): his one line over it, as THE BYTE's calls come in
  dialupAd: ["there. that's the one. tap the number."],
  // you tap the number in the ad (then the scene: dialtone, then the QUEST card. Its account lines are in the scene now:
  // the call after it, dialupSock, is gone. Greg, 2026-12-01)
  dialupNumber: ["that's it. that's his board.", "...it's still up. of course it's still up.", "let's call it."],
  // (EPISODE 1 played through: no call now. Its job is DIALUP's last answer in the training, and dialupBbs. Greg, 2026-12-01)
  // you walk into THE BBS (engine/forty.js fortySneak): the job, the back door, the stakes
  dialupBbs: ['his board only takes uploads from registered users. so we register: 40cr on a credstick, and my patch rides along on it.',
    "the REGISTRATIONS tray, his desk, F2. dropping it trips nothing. but if HE sees you, it's a ban. if anything else does, he'll know it was me."],
  // banned at THE BBS (by a bot, or SYSOP before the drop): the corp, the old way, and they know you're coming
  dialupBanned: ['...banned. yeah. he\'s quick with that.', "play the corp the old way. they're awake now: more ICE.", "i'll make you a new account. THE BBS will be back next run."],
  // banned by SYSOP after the drop
  dialupBannedSysop: ["he saw you. he'll pull that stick apart now.", "...it's fine. i'll write another. we go again next run."],
  // out by your door with the credstick still on you
  dialupKept: ["...you didn't drop it?", "the tray's on his desk. downstairs. play the corp the old way, and we go again next run."],
  // registered: then the scene (registered, or registeredSeen)
  dialupPaid: ['...you did it.', 'come see.'],
  // after the scene: the rewards
  dialupDone: ["it took. eighteen years, and my door's open again. every copy.", "you'll see a ▼ next to some corps now. that's my door. SNEAK in instead of breaching.",
    "your DECK has a SNEAKERNET jack now. go look. skills, bought with REP, and on in every sneak.",
    "own a few and you can build your own kit when you go in: CUSTOM. no more LITE. go earn some REP.", "and me? i'm faster. connects in 4s. don't tell anyone."],
  // ---- b0y: HELLO WORLD (engine/hello.js helloStart...; docs/quests/hello_world.md "HELLO WORLD, the outline") ----
  // the quest starts: G0D beaten, THE BOARD at SYSOP ([ GO TO THE PIER ]: CUTSCENE 1)
  helloCall: ["it's b0y. you busy?", "i'm out on the pier with POPS. he's teaching me to fish. it's going about how you'd think.", "something's come up. about G0D. come down when you can."],
  // the eye earned (at the end of that H3AV3N run: CUTSCENE 2)
  helloEye: ["that's enough of him. you've got his eye now: it's in your deck's chips.", "bring it down to the pier. we want a look."],
  // LIMBO, a run's start: the briefing (with the eye slotted / without)
  helloLimbo: ["you're in. this is LIMBO.", "THE ROADMAP shows when the sector opens. follow it: every step on it gives a letter. off it, nothing.", "nine of each. then get out. it goes down forever. you don't."],
  helloBlind: ["you're in LIMBO, but you're blind.", "slot G0D'S EYE in your deck's BOSS socket. without it there's no road, and no letters."],
  // 9 of each (on the rewards screen that gave the last one: CUTSCENE 3)
  helloLetters: ["that's nine of each. twenty-seven.", "get somewhere quiet. we need to talk."],
  // HIRAM beaten, the NPU bound (CUTSCENE 5)
  helloBound: ["you did it. HIRAM's down, and the NPU took.", "come down to the pier when you're out."],
};
// PH1SH's spam ads (ROOT's quest: engine/ads.js phishShow), in turn: the first one you see is the stowaway. Lines fit 30.
// from: the sender; head: the shouting line; lines: the pitch (the letter shows under it); bait: the button's words.
const PHISH_SPAM = [
  { from: 'DECK SECURITY', head: 'WARNING: STOWAWAY', lines: ['your deck has an', 'unregistered tenant.'], bait: 'REMOVE NOW' },
  { from: 'PRIZE CENTER', head: 'YOU WON!!!', lines: ['a FREE exotic mod.', 'just verify this letter:'], bait: 'CLAIM' },
  { from: 'ACCOUNT TEAM', head: 'VERIFY YOUR ACCOUNT', lines: ['odd activity on your', 'bench. confirm this one:'], bait: 'LOG IN' },
  { from: 'h0t_s1ngl3s', head: 'HOT SINGLES', lines: ['in your sector want', 'to meet this letter.'], bait: 'CHAT' },
];

// A scene's music (the user, 2026-11-04): its song, and a new pick of level and stage every step ms from the frame's mood
// (engine/cutscene.js sceneMusic). Another one to try for a lighter scene: EVENT HORIZON (eventhorizon).
const SCENE_MUSIC = {
  disc: { song: 'pantheon', step: 6000, mood: { levels: [0, 1], stages: 'A' } },
  prodigal: { song: 'eventhorizon', step: 7000, mood: { levels: [0], stages: 'A' } },   // (the user: EVENT HORIZON, a lighter cutscene track)
  gate: { song: 'pantheon', step: 6000, mood: { levels: [2], stages: 'B' } },
  paperwork: { song: 'eventhorizon', step: 7000, mood: { levels: [0], stages: 'A' } },
  h3av3n: { song: 'eventhorizon', step: 7000, mood: { levels: [0], stages: 'A' } },
  // NEW USER's (they had none, so the screen's music played under them: Greg, 2026-12-02)
  dialtone: { song: 'eventhorizon', step: 7000, mood: { levels: [0], stages: 'A' } },
  registered: { song: 'eventhorizon', step: 7000, mood: { levels: [0], stages: 'A' } },
  registeredSeen: { song: 'eventhorizon', step: 7000, mood: { levels: [0], stages: 'A' } },
  // HELLO WORLD's (the pier: the lighter track; the NPU: the heavier one)
  hello1: { song: 'eventhorizon', step: 7000, mood: { levels: [0], stages: 'A' } },
  hello2: { song: 'eventhorizon', step: 7000, mood: { levels: [0], stages: 'A' } },
  hello3: { song: 'eventhorizon', step: 7000, mood: { levels: [0], stages: 'A' } },
  hello4: { song: 'pantheon', step: 6000, mood: { levels: [1], stages: 'A' } },
  hello5: { song: 'eventhorizon', step: 7000, mood: { levels: [0], stages: 'A' } },
};
const QUEST_SCENES = {
  // THE ENDING (docs/ENDGAME.md, the user 2026-11-05): G0D is gone for good (its code broken up across the net: the
  // seed of a G0D.exe quest later). Dawn over the city, POPS and b0y on the roof, the two rewards handed over (b0y: the
  // 1UP, out of MEDIX; POPS: the seeds hold still now, and his log of your runs, REPLAYS), G0D's mark (its logo, yours
  // to wear), your logo, the credits. More to do: every seed has a board (the seed leaderboard, docs/ENDGAME.md).
  // Placeholder art (Claude's): asxii_art/n_cutscene_04_ending, to redraw.
  h3av3n: [
    { title: ['G0D IS DOWN', 'H3AV3N'], mood: { levels: [0], stages: 'A' } },
    { pic: { art: 'ending', rows: [0, 11], hold: 1200, layers: [
      { n: 'sun', col: 'money', at: 700, dur: 900, from: 'bottom', slide: { from: [0, 3], at: 0, ms: 3600 } },
      { n: 'skyline', col: 'mid', solid: true, at: 0, dur: 1100, from: 'bottom', flicker: true,
        lights: { ch: 'o', col: 'money', rate: 900, off: 0.55, level: 0.7 } },
      { n: 'street', col: 'dim', at: 300, dur: 700 }] },
      text: 'G0D comes apart the way a corp does when you breach it: all at once, then nothing. its code breaks into a million pieces and scatters across the net, too small to think.' },
    { text: 'the mold goes with it. sector by sector the corps come back on, in their own colors, like nothing ever happened.', mood: { levels: [0, 1], stages: 'A' } },
    { pic: { art: 'ending', rows: [16, 25], hold: 600, layers: [
      { n: 'roof sky', col: 'dim', lights: { ch: '.', col: 'bright', rate: 1500, off: 0.5 } },
      { n: 'roof', col: 'dim', at: 0, dur: 600 },
      { n: 'people', col: 'text', at: 300, from: 'bottom', flicker: true, blink: { match: 'o o', to: '- -' } },
      { n: 'mugs', col: 'mid', at: 900, smoke: { x: 15, y: 19, dx: -1, dy: -3, every: 900, life: 2400 } }] },
      text: "the next morning, on POPS's roof. two mugs of burnt coffee. the sun coming up over a net with nobody watching it." },
    { who: 'b0y', text: 'doc.' },
    { who: 'pops', text: 'kid.' },
    { text: "neither of them says much. they don't need to." },
    // you say something (Greg, 2026-12-10: batch 12e; flavor only)
    { ask: 'roof', opts: [
      { say: 'so what now?', then: [{ who: 'b0y', text: 'now i sleep for a week.' }, { who: 'pops', text: 'and eat something.' }] },
      { say: 'was it worth it?', then: [{ who: 'pops', text: "look who's sitting next to me." }] },
      { say: '...', then: [{ text: "POPS slides his mug over. it's terrible. it's perfect." }] },
    ] },
    { pic: { art: 'ending', rows: [30, 39], layers: [
      { n: 'cable', col: 'dim' },
      { n: 'unit', col: 'text', glitch: true, dur: 900, lights: { ch: '*', col: 'danger', rate: 600, off: 0.4, pulse: 1, period: 900 },
        cue: { match: '[ 1UP ]', word: 'back', col: 'money' } }] },
      who: 'b0y', text: 'here. i pulled this out of MEDIX on my way out of sub-basement three. the autotechs brought me back with it more times than i can count.', mood: { levels: [1], stages: 'A' } },
    { who: 'b0y', text: "a 1UP. it's a chip now: slot it in your deck, in CRASH. go down with it and it brings you back to the start of the corp, the way you went in. it charges up again every sector." },
    { pic: { art: 'ending', rows: [44, 53], layers: [
      { n: 'terminal', col: 'text', flicker: true, dur: 800, cue: { match: ': ________', word: 'seeds', col: 'accent' } }] },
      who: 'pops', text: "and now that the mold's gone, the seeds hold still. type one in and the net comes up the same, every time. send one to a friend. see who gets deeper." },
    { who: 'pops', text: "i've kept a log of every run you've made. your best ones are in there. run them again. see how deep you get." },
    { who: 'b0y', text: "come on, doc. let's go crack a corp.", mood: { levels: [1, 2], stages: 'AB' } },
    { who: 'pops', text: 'one. then breakfast.' },
    { pic: { logo: 'g0d', name: 'the net', style: { fg: '#4aa8ff', bg: '#0a1626' } },
      text: "G0D's mark is still burned into a few old terminals, an eye that doesn't see anything anymore. it's yours now. wear it." },
    { pic: { logo: '@you' }, text: "and you? you've got a seed to type in." },
    { title: ['THERE IS MORE TO EXPLORE', 'the net is still out there.', '', 'every seed has a board.', 'race your friends on one.'] },
    { title: ['THANKS FOR PLAYING', 'NeoN+1'] },
    { title: ['CREDITS', 'made by', 'greg schomburg', 'and claude', '', 'playtesting', 'justin bakse', 'and friends'] },
    { title: ['THANKS TO', 'zer0_c00l    ac1d_burn', 'ph4nt0m      l0rd_n1k0n', 'cr4sh_0verride   r00tk1d', 'n3on_ghost    s1lk_r0ad', 'b1t_r0t      c0ffee_h4x', 'and everyone still out there'] },
  ],
  // SAFEHOUSE: you bring POPS the DISC
  // A strip scene (the user, 2026-11-04): one tall page that scrolls up (engine/cutscene.js buildStrip).
  // pic: { art: a data/scene_art.js canvas (drawn in asXii, copied by tools/data/scene_art.js), rows: the canvas rows it
  //   takes, hold: ms the page waits on it once it's in, before the text and the scroll, layers }; or { logo: a
  //   hacker's id } for their logo (data/art/logos.js), glitching in.
  // A layer, back to front: n = its name in the save; col = a palette color (C.*, or 'ink:pops' for a hacker's);
  //   at / dur = ms it starts / takes to draw in (default: one after another); from: 'bottom' or 'top' (default);
  //   flicker = marks flicker as they come; par = parallax (0.5 = scrolls half as fast: it sinks behind what's in
  //   front, never past its own bottom row); solid = hides the layers behind it (between its first and last mark
  //   on each row); lights = { ch: the marks that are lights, col, rate: ms, off: share off at a time, offCh };
  //   cue = { match: the marks that stay dark, word: the word in the text that turns them on (they glitch on),
  //   col }; slide = { from: [dx, dy], at, ms, sound }: it slides in from there once drawn; spin = { ch, after }:
  //   those marks spin (cycle) once it's in; fog = { rows, density, drift } in place of n: a band of dots;
//   fly = [{ art, y, speed: columns a second, every: ms, delay }] in place of n: things crossing right to left, off
//   the grid; hide = strings of the layer not to draw; glow = { x, y, rows, spread, col, alpha }: a lamp's cone down;
//   blink = { match, to, every, ms }: those marks swap now and then (eyes); smoke = { x, y, dx, dy, every, life }:
//   puffs drifting off a point; lights also take pulse (share that breathe instead), period, level (how bright);
//   ember = { x, y, col, every, ms }: one mark glows up now and then (a cigarette's tip); slide.to = where it ends
//   (default: where it's drawn); cut = { a, b, c, rows }: hides what's behind where a*x + b*y >= c on those rows (the
//   slot's far side); progress = { after, ch, at, ms, col }: the mark after `after` on each row (if it's one of ch)
//   lights up top to bottom, then they spin; off = [dx, dy]: drawn that far from where it sits in the save.
//   Sounds: slide.startSound / slide.sound (as it starts / lands), progress.sound (as it starts): Sound.* names.
//   tics = { swap: [[from, to]], col, tear, burst }: a glitchy logo (rows tear, marks swap, clusters flash to noise);
//   pic.look = layer options for a logo (a hacker's tics come from data/hackers.js).
//   The effects' defaults (the global look) are data/fx.js FX_LOOKS: a layer only gives what's its own (where, which
//   marks) and what it wants different. flicker / glitch take true or their own settings ({ glitch: { col: 'danger' } }).
//   A mask (data/fx.js mask): glitch / flicker / tint with `where` show all along, in drifting patches of noise:
//   { glitch: { where: true } } (the default mask), or where: { rect: [x, y, w, h] in the canvas's cells, density: 0.6,
//   strength: 0.8, scale: 4, fade: 2000, ... }. tint = { col, amount, where }: the color pulls toward col there.
//   mood (on any frame) = { levels, stages }: what the scene's music wanders between from that frame on (SCENE_MUSIC).
//   (PRODIGAL's, 2026-11-29: docs/EFFECTS.md "Floors, pulses and pinned pics") floor = { pops, you, delay, down,
//   shown, cam }: drawn as a SNEAKERNET floor, walked, with fog of war (engine/scene_floor.js); clip = [[x, y, w, h]]:
//   only the marks in those rects; pulse = { to, dir, and the look's settings it wants different } (or a list; or
//   { upload: true, to, in, out }): lights along its wires (data/fx.js pulse); sub = [[from, to, share]]; meter =
//   '000': the upload's percent; fade = 0-1 of it gone, thinning down like weak mold (data/fx.js decay; at 0 it
//   churns). pic.pin: the pic stays put, the frames after it with no art take its text's place, and their look =
//   { layer name: settings } changes its layers (a fade eases in). upload.at: the bar inside the pic.
  disc: [
    { title: ['SYSTEM FAILURE', 'step 3: SAFEHOUSE'], mood: { levels: [0], stages: 'A' } },
    // the laundromat first, then the city behind it, all flickering on in place; a beat; then the page pans down
    { pic: { art: 'disc', rows: [6, 39], hold: 900, layers: [
      { n: 'a skyline 2 way back', col: 'dim', par: 0.6, at: 1500, dur: 1000, from: 'bottom', flicker: true },
      { fly: [{ art: '-=', y: 15, speed: 2.2, every: 17000, delay: 5000 }, { art: '=-', y: 21, speed: 1.5, every: 23000, delay: 14000 }],
        col: 'dim', par: 0.6, at: 1500 },
      { fog: { rows: [18, 27], density: 0.14, drift: 0.3 }, col: 'dim', par: 0.45, at: 1800, dur: 1000, from: 'bottom' },
      { fly: [{ art: '<=>', y: 17, speed: 4.5, every: 12000, delay: 9500 }, { art: '<o>', y: 11, speed: 6.5, every: 15000, delay: 3000 },
        { art: '<=>', y: 20, speed: 3.5, every: 19000, delay: 16000 }], col: 'mid', par: 0.3, at: 1000 },
      { n: 'a_skyline', col: 'mid', par: 0.3, at: 1000, dur: 1000, from: 'bottom', flicker: true, hide: ['<=>', '` \''],
        lights: { ch: 'o$*OM', col: 'money', rate: 2600, off: 0.45, pulse: 0.45, period: 2400, level: 0.55 } },
      { n: 'a_laundromat', col: 'text', solid: true, at: 0, dur: 1000, from: 'bottom', flicker: true,
        glow: { x: 21, y: 29, rows: 9, spread: 0.85, col: 'money', alpha: 0.12 },
        cue: { match: '~open', word: 'OPEN', col: 'accent' } }] },
      text: "POPS's safehouse is a back room behind a laundromat that closed years ago. the sign still flickers OPEN.", mood: { levels: [0, 1], stages: 'A' } },
    { text: 'inside it smells like solder and burnt coffee. three monitors, two of them dead. a faded futon. cables everywhere, taped down where people trip.' },
    { pic: { art: 'disc', rows: [49, 64], layers: [
      { n: 'a pops bg', col: 'mid', lights: { ch: '01x+', col: 'accent', rate: 700, off: 0.35 } },
      { n: 'a_pops sit', col: 'bright', blink: { match: '60', to: '--' }, hide: ['~'],   // (his cigarette: - ; the ~ off it is the smoke, animated)
        smoke: { x: 12, y: 56, dx: -2, dy: -5, every: 750 }, ember: { x: 13, y: 56, col: 'danger', every: 4800, ms: 1300 } }] },
      who: 'pops', text: "you brought it. let's see it.", mood: { levels: [1], stages: 'AB' } },
    { text: "you hand him the DISC. his hands shake, just a little. you've never seen them do that.", mood: { levels: [1, 2], stages: 'AB' } },
    // the DISC slides into the slot, the drive spins up
    // (it slides down and to the right, half into the slot; the o's and 0's on its edge light up like a progress bar)
    { pic: { art: 'disc', rows: [76, 88], layers: [
      { n: 'hand disc', col: 'text', dur: 500, slide: { from: [-3, -3], at: 200, ms: 1300, startSound: 'vcrIn', sound: 'vcrClunk' },
        progress: { after: '//', ch: 'o0', at: 2200, ms: 1800, col: 'accent', sound: 'vcrSpin' } },
      { n: 'slot', col: 'mid', at: 0, dur: 400, off: [-3, -3], cut: { a: 1, b: 1, c: 101, rows: [80, 88] } }] },
      text: 'the DISC goes in. an old drive coughs, then spins up.', mood: { levels: [2], stages: 'B' } },
    // POPS, close (Claude's headshot: asxii_art/n_cutscene_01_pops_head), his gear blinking behind him
    { pic: { art: 'popshead', rows: [0, 14], layers: [
      { n: 'head lights', col: 'mid', lights: { ch: 'o', col: 'accent', rate: 520, off: 0.45, offCh: '.' } },
      { n: 'head', col: 'bright', at: 300, dur: 900, blink: { match: '[_@_]-[_@_]', to: '[_-_]-[_-_]' }, smoke: { x: 9, y: 8, dx: -4, dy: -6 } }] },
      who: 'pops', text: "...this was my boy's. he carried it everywhere.", mood: { levels: [0, 1], stages: 'A' } },
    { who: 'pops', text: 'he went into the net years back. never came out.' },
    { text: "he doesn't look at you while he says it. he's looking at the label." },
    // you say something (Greg's meat note, 2026-12-09: choices in a couple of SYSTEM FAILURE's scenes; flavor only)
    { ask: 'son', opts: [
      { say: 'what was he like?', then: [{ who: 'pops', text: 'fast. never listened. smarter than me, and he knew it.' }, { who: 'pops', text: 'he called me doc. nobody else ever did.' }] },
      { say: "i'm sorry.", then: [{ who: 'pops', text: "don't be sorry. be useful." }] },
      { say: "why didn't you go in after him?", then: [{ who: 'pops', text: "i did. till i couldn't. the net doesn't give back what it takes." }, { who: 'pops', text: '...till now, maybe.' }] },
    ] },
    { who: 'pops', text: "it's encrypted. but there's a trail on it: an old terminal, somewhere deep.", mood: { levels: [1, 2], stages: 'B' } },
    // d0g's logo glitches: his d flips to a b now and then, flashes in b0y's blue (he's POPS's boy: docs/quests/system_failure.md)
    { pic: { logo: 'd0g' }, who: 'pops', text: 'and one name all over the logs. d0g.', mood: { levels: [2, 3], stages: 'B' } },
    { text: 'his jaw sets. the shake is gone.', mood: { levels: [2, 3], stages: 'BC' } },
    { who: 'pops', text: 'if d0g did something to my boy, i want him to feel it.', mood: { levels: [3], stages: 'C' } },
    // POPS gives you the seed (the user, 2026-11-04: here, at the end of this scene; the quest card after says the rest)
    { who: 'pops', text: 'his trail runs down deep. somewhere the logs call HAD3S.' },
    { who: 'pops', text: "here. that's a seed: HAD3S. start a run with it and go hunting." },
    { who: 'pops', text: 'go find him. make him pay for it.' },
    { if: { son: 1 }, who: 'pops', text: "that's useful." },
  ],
  // PRODIGAL (docs/quests/system_failure.md steps 6-7; rewritten with the user, 2026-11-06): beating d0g is how POPS finds him. MEDIX's
  // basement: b0y, empty, wired into the wall. The DISC is his backup: you upload it (the upload frame: a tap starts it,
  // the mold pushes back). d0g for a flash, in G0D's voice, then "doc". What got him (G0D, not by name), and he's b0y.
  // Art: n_cutscene_02_prodig_v2al (Greg, 2026-11-29). The trace runs down three floors, drawn the SNEAKERNET way and
  // walked (floor: engine/scene_floor.js; one save layer, split by clip), then d0g on his slab, then his face, pinned:
  // the lines after it play under it, and their look changes it (the wires, his eyes, the mold going).
  // upload = { from, to, at }: a bar the mold has grown over; a tap fills it (engine/cutscene.js UPLOAD); at: the canvas
  // row it sits on inside the pic. Tap again to go on.
  prodigal: [
    { title: ['SYSTEM FAILURE', 'step 5: TRACE ROUTE'], mood: { levels: [0], stages: 'A' } },
    { pic: { art: 'prodigal', rows: [7, 11], layers: [{ n: 'trace v2', col: 'accent', from: 'top', dur: 1600, clip: [[0, 7, 36, 5]] }] },
      text: 'POPS runs the serial off the DOGTAG. the trace bounces through three relays, then dives.' },
    { who: 'pops', text: 'every time you beat d0g, i was able to inject some sniffer packets. now i can see where it comes from.' },
    { who: 'pops', text: "it doesn't end in a corp. it ends under one. MEDIX. sub-basement three." },
    // the first floor: in off the trace, POPS first; the CAM on the stairs dies as he gets near (he looped it). With down,
    // they wait on the stairs till the next floor comes up, then go down into it.
    { pic: { art: 'prodigal', rows: [12, 16], layers: [{ n: 'trace v2', col: 'accent', clip: [[0, 12, 36, 3], [7, 15, 29, 2]],
      floor: { pops: [[5, 13], [13, 13], [14, 14], [26, 14]], down: true, shown: [[2, 12, 3, 2]], cam: { x: 32, y: 14, dir: [-1, 0], dies: [21, 14] } } }] },
      text: 'MEDIX, after hours. the lights are out. POPS goes first.', mood: { levels: [0, 1], stages: 'A' } },
    { who: 'pops', text: 'i worked here, a long time ago. i patched people up.' },
    { pic: { art: 'prodigal', rows: [15, 21], layers: [{ n: 'trace v2', col: 'accent', clip: [[0, 15, 13, 2], [0, 17, 36, 5]],
      floor: { pops: [[8, 20], [9, 19], [28, 19]], down: true } }] },
      text: 'one floor down. mold on the walls. the air is warm.' },
    { pic: { art: 'prodigal', rows: [22, 34], layers: [{ n: 'trace v2', col: 'accent',
      floor: { pops: [[25, 24], [26, 25], [27, 26], [27, 27], [17, 27], [17, 31], [16, 32]], you: [[25, 24], [26, 25], [27, 26], [27, 27], [17, 27], [17, 31], [18, 32]] } }] },
      text: 'sub-basement three. the racks are still running down here, in the dark.', mood: { levels: [1], stages: 'A' } },
    // d0g on his slab: G0D's red running in and out of him along the wires
    { pic: { art: 'prodigal', rows: [43, 56], hold: 600, layers: [
      { n: 'basement mold', col: '#9fc13a', from: 'bottom', flicker: true, at: 600, fade: 0 },
      { n: 'basement wires', col: 'dim', from: 'bottom', at: 300, pulse: [{ to: [18, 49], col: 'danger', dir: 'in', speed: 5, gap: 10 }, { to: [18, 49], col: 'danger', dir: 'out', speed: 3, gap: 13, len: 2 }] },
      { n: 'basement screens', col: 'text', flicker: true, at: 0, lights: { ch: '>:/_', col: 'accent', rate: 900, off: 0.3 } },
      { n: 'dog', col: 'bright', at: 200, lights: { ch: '0', col: 'danger', rate: 700, off: 0.2, pulse: 1, period: 1600 } }] },
      text: 'd0g is there, on a slab between the racks. cables run out of his arms and into the wall. thin. barely breathing.', mood: { levels: [0, 1], stages: 'A' } },
    { who: 'pops', text: "kid. kid, it's me." },
    { text: "nothing. POPS checks his pulse, his eyes, the cables. his hands remember what to do, even if he doesn't." },
    { who: 'pops', text: "he's breathing. but there's nobody home. it took all of him." },
    // you say something (Greg, 2026-12-10: batch 12e; flavor only)
    { ask: 'slab', opts: [
      { say: 'what do we do?', then: [{ who: 'pops', text: "we don't leave him here. that's the first thing. the rest we figure out." }] },
      { say: 'is it still in him?', then: [{ who: 'pops', text: "something is. feel the cables. they're warm." }] },
      { say: '...', then: [{ text: "you put a hand on POPS's shoulder. he lets it stay there." }] },
    ] },
    { who: 'pops', text: "...not all of him. the DISC. it was never a trail. it's him. a backup. he got it out before it took the rest.", mood: { levels: [1], stages: 'AB' } },
    { who: 'pops', text: "i'll keep him breathing. i need you to run the restore protocols." },
    // his face, pinned: the upload on his chest (blue in as it fills, red out as the mold pushes back; the 000 counts it)
    { pic: { art: 'prodigal', rows: [64, 77], pin: true, layers: [
      { n: 'mmold', col: '#9fc13a', off: [-1, 0], from: 'bottom', flicker: true, fade: 0 },
      { n: 'wires', col: 'dim', off: [-1, 0], pulse: { upload: true, to: [19, 69], in: { col: '#4aa8ff', dir: 'in', speed: 7 }, out: { col: 'danger', dir: 'out', speed: 9 } } },
      { n: 'hood+face2', col: 'mid', off: [-1, 0], sub: [['b', 'd']], meter: '000' },
      { n: 'eyes 2', col: 'dim', off: [-1, 0] }] },
      upload: { from: 'DISC', to: 'b0y', at: 75 }, text: 'you insert the DISC and begin the restore routines. the limp body seizes. something pushes back.', mood: { levels: [2], stages: 'B' } },
    { look: { 'eyes 2': { col: 'danger', glitch: { where: true } }, wires: { pulse: { to: [19, 69], col: 'danger', dir: 'out', speed: 8 } } },
      who: 'd0g', text: "no. this one is mine. you can't have hi-", mood: { levels: [2, 3], stages: 'BC' } },
    { who: 'pops', text: 'kid. look at me.' },
    { look: { 'eyes 2': { col: 'danger', glitch: false, tics: { swap: [['o', '@']], col: '#4aa8ff' } }, 'hood+face2': { sub: [['b', 'd', 0.7]] },
      wires: { pulse: [{ to: [19, 69], col: 'danger', dir: 'out', speed: 8 }, { to: [19, 69], col: '#4aa8ff', dir: 'in', speed: 5, gap: 13 }] } },
      text: 'the eyes in the hood flicker. something in there is fighting something else.' },
    { look: { 'eyes 2': { col: '#4aa8ff', tics: { swap: [['o', '@']], col: 'danger' } }, 'hood+face2': { sub: [['b', 'd', 0.3]] },
      wires: { pulse: { to: [19, 69], col: '#4aa8ff', dir: 'in', speed: 4, gap: 14, len: 2, alpha: 0.2 } }, mmold: { fade: 0.12 } },
      who: 'd0g', text: '...doc?', mood: { levels: [1, 2], stages: 'B' } },
    { look: { mmold: { fade: 0.22 } }, text: 'nobody has called POPS that in years. only one person ever did.', mood: { levels: [0, 1], stages: 'A' } },
    // G0D, set up (the user, 2026-11-06): not by name, what it is and what it wants
    { look: { mmold: { fade: 0.32 } }, who: 'd0g', text: 'i found something under the corps. it was... waking up. at first i thought it was a rogue ai, some program that slipped its sandbox. by the time i saw how big it was, it was too late.' },
    { look: { mmold: { fade: 0.42 }, 'hood+face2': { sub: [['b', 'd', 0.15]] } }, who: 'd0g', text: "it isn't an ai or a corp. i'm not even sure it's digital. it's under all of them. every corp you've ever cracked, it was in there, watching you do it." },
    // (what G0D is: docs/quests/system_failure.md "What G0D is". Hinted, not spelled out)
    { look: { mmold: { fade: 0.5 } }, who: 'd0g', text: 'MEDIX grew it. right here. living racks for the server rooms. it was never supposed to think.' },
    { look: { mmold: { fade: 0.58 } }, who: 'd0g', text: "and it isn't staying in the net. look at the walls. this mold is what it leaves behind.", mood: { levels: [1, 2], stages: 'B' } },
    { look: { mmold: { fade: 0.65 } }, who: 'd0g', text: "it doesn't want money. it wants the whole net quiet." },
    { look: { mmold: { fade: 0.72 } }, who: 'd0g', text: "one mind. nothing moving that it didn't move." },
    { look: { mmold: { fade: 0.8 }, 'hood+face2': { sub: [['b', 'd', 0.06]] } }, who: 'd0g', text: "it walked through my ICE like it wasn't there. it made me its dog. i built it a gate down here. CERBERUS. so nothing gets in. so nothing gets out." },
    { look: { mmold: { fade: 0.87 } }, who: 'd0g', text: 'while it paved me over, i dumped its garbage buffers onto that DISC. a copy of me, hidden where somebody would find it.' },
    { look: { mmold: { fade: 0.93 }, wires: { pulse: null } }, text: "POPS doesn't say anything. he just holds on to him.", mood: { levels: [0], stages: 'A' } },
    // what you call him (Greg, 2026-12-10: batch 12e; "it's b0y" came out of nowhere, so you lead him to it). Each
    // way, his first line is where the mold's gone and he's b0y (the look).
    { ask: 'name', opts: [
      { say: 'd0g?', then: [{ look: { mmold: { fade: 1 }, 'hood+face2': { sub: null }, 'eyes 2': { tics: null } }, who: 'b0y', text: "don't call me that. that was its name for me." }, { who: 'b0y', text: "it's b0y." }] },
      { say: 'who are you?', then: [{ look: { mmold: { fade: 1 }, 'hood+face2': { sub: null }, 'eyes 2': { tics: null } }, who: 'b0y', text: 'not d0g. that was its name for me.' }, { who: 'b0y', text: "it's b0y. doc's boy." }] },
      { say: 'welcome back.', then: [{ look: { mmold: { fade: 1 }, 'hood+face2': { sub: null }, 'eyes 2': { tics: null } }, who: 'b0y', text: "...yeah. it's loud out here." }, { who: 'b0y', text: "and it's b0y. not d0g. that was its name for me." }] },
    ] },
    { who: 'b0y', text: "it's still out there, and it knows your face now. here's my number. when you're ready, we go get it.", mood: { levels: [1], stages: 'AB' } },
  ],
  // HEAVEN'S GATE (steps 9-10): breaking OMNI with b0y there; he finds where it went. Placeholder art: n_cutscene_03_gate.
  gate: [
    { title: ['SYSTEM FAILURE', "HEAVEN'S GATE"], mood: { levels: [1], stages: 'A' } },
    { pic: { art: 'gate', rows: [0, 6], layers: [{ n: 'omni core', col: 'danger', glitch: true, dur: 1200 }] },
      text: "OMNI's core comes apart. b0y is already in it, faster than you've ever seen anybody move.", mood: { levels: [2], stages: 'B' } },
    { who: 'b0y', text: 'it was here. for years. the corps were just its body.' },
    { who: 'b0y', text: "it moved. somewhere the corps can't touch. it calls it heaven." },
    // you ask him things, as many as you like (a menu: engine/cutscene.js scenePick; Greg's meat note, 2026-12-09)
    { ask: 'gate', menu: true, opts: [
      { say: 'what is it, really?', then: [{ who: 'b0y', text: "i was inside it for years and i still don't know." }, { who: 'b0y', text: 'it never talked to me. it just wanted things, and i did them.' }] },
      { say: 'is any of it still in you?', then: [{ who: 'b0y', text: '...some. when it gets quiet i can hear it, like a fridge in another room.' }, { who: 'b0y', text: "that's how i'll find it." }] },
      { say: "how's POPS?", then: [{ who: 'b0y', text: "he made me eat soup. he watches me sleep. he thinks i don't notice." }, { who: 'b0y', text: "he's good. we're good." }] },
      { say: 'so where is heaven?', end: true },
    ] },
    { pic: { art: 'gate', rows: [10, 17], hold: 500, layers: [
      { n: 'clouds', col: 'mid', par: 0.3, from: 'bottom', flicker: true },
      { n: 'gate', col: 'bright', at: 700 },
      { n: 'gate mold', col: '#9fc13a', at: 1400, flicker: true }] },
      text: 'on the screen: a gate, up past the clouds. mold all over it.', mood: { levels: [2, 3], stages: 'BC' } },
    { who: 'b0y', text: 'the way in is a seed. H3AV3N.' },
    { who: 'b0y', text: "i'll be with you the whole way. i know its tricks. i built some of them.", mood: { levels: [3], stages: 'C' } },
    { if: { gate: 1 }, who: 'b0y', text: "and if it calls me up there, don't let me answer." },
  ],
  // PAPERWORK (docs/CREW_QUESTS.md): you spell r o o t at the bench and the build gets hijacked. Placeholder: ROOT's logo
  // for the picture (no art yet; redraw in asXii later).
  paperwork: [
    { title: ['PAPERWORK', 'step 3: SIGN HERE'], mood: { levels: [0], stages: 'A' } },
    { text: 'the bench takes the letters. then it stops. the screen fills with fine print, faster than you can read it.' },
    { pic: { logo: 'root' }, who: 'root', text: 'finally. i have been living in your cache for six runs.', mood: { levels: [1], stages: 'A' } },
    { who: 'root', text: "section 4.2: the tenant gets the shell. the shell was always the tenant's. you signed. technically." },
    { who: 'root', text: "that PH1SH has been trying to evict me for weeks. he's not a pest control company. he's a pest." },
    { text: 'something on the bench clicks into place. a prompt blinks: root@neon:~$', mood: { levels: [1, 2], stages: 'AB' } },
    { who: 'root', text: "i'm on your crew now. you're welcome. press ` and we'll talk." },
  ],
  // ---- NEW USER (docs/NEW_USER.md "Cutscenes"). Art: asxii_art/n_cutscene_05_forty (Claude's placeholders,
  // to redraw in asXii; tools/data/scene_art.js). NEW_USER in a line: the account's name (engine/forty.js fortyScene) ----
  // THE NUMBER: the dial-up, then SYSOP's title page
  dialtone: [
    { title: ['NEW USER', 'DIALING IN'], mood: { levels: [0], stages: 'A' } },
    { who: 'dialup', text: "SYSOP's board is not a menu. it's a place. OFFICEVERSE. we're going in." },
    { pic: { art: 'forty', rows: [0, 8], layers: [{ n: 'phone', col: 'text' }, { n: 'handset', col: 'mid', at: 500, from: 'bottom' }] },
      text: 'a phone off the hook. a dial tone. ten beeps. a ring. two. three.' },
    { pic: { art: 'forty', rows: [10, 17], layers: [{ n: 'modem', col: 'text' }, { n: 'screech', col: 'danger', at: 400, glitch: true }, { n: 'baud', col: 'accent', at: 900 }] },
      mood: { levels: [1], stages: 'A' }, text: 'then the screech: eeeeee-kshhhhh. a bar crawls across the screen. 300... 1200... 2400.' },
    { pic: { art: 'forty', rows: [19, 25], layers: [{ n: 'title', col: 'accent', from: 'top' }] }, mood: { levels: [0, 1], stages: 'A' }, text: 'the screen paints in, a line at a time. OFFICEVERSE 94. UNREGISTERED. day 8,812 of 30.' },
    { who: 'dialup', text: 'day eight thousand. he never put a hard stop in it. soft touch.' },
    { who: 'dialup', text: "...don't tell him i said that." },
    // you ask, he explains, you answer (a choice: engine/cutscene.js scenePick; it only colors his line after the sign-up)
    { you: 'what are we doing here?', mood: { levels: [0], stages: 'A' } },
    { who: 'dialup', text: 'OFFICEVERSE. the suits thought their people would love it. walk around the office from your couch. never clock out.' },
    { who: 'dialup', text: 'nobody wanted to. it flopped everywhere. except SQUALOR. the stream lords moved in and never left.' },
    { ask: 'reply', opts: [
      { say: 'oh yeah. my dad told me about this.', then: [{ who: 'dialup', text: '...your dad.' }, { who: 'dialup', text: "great. i'm a dad story now." }] },
      { say: 'my old account still sends me birthday messages.', then: [{ who: 'dialup', text: 'you had an account? huh. look at you.' }, { who: 'dialup', text: "don't use it. it's got your real name on it." }] },
      { say: 'ok.', then: [{ who: 'dialup', text: "...that's what i like about you." }] },
    ] },
    // why it matters: the corps still run it, his door in it (Greg, 2026-12-02)
    { who: 'dialup', mood: { levels: [0, 1], stages: 'A' }, text: "and most of the corps never took it off their nets. it's still in there, my back door with it." },
    { who: 'dialup', text: 'get my door working again, and we sneak into their nets instead of breaching.' },
    // the sign-up: the account the quest runs on (art to come: the NEW USER screen)
    { text: 'a prompt blinks: LOGIN, or NEW USER?' },
    { who: 'dialup', text: "i can't log in as me. he banned me in '96. leeching. i'd be out before the screen's done drawing." },
    { who: 'dialup', text: "so you sign up. a new user, on a trial account. a sock puppet's enough to get us in." },
    { pic: { art: 'forty', rows: [61, 66], layers: [{ n: 'signup', col: 'text' }, { n: 'signfill', col: 'accent', at: 700 }, { n: 'created', col: 'money', at: 1500, glitch: true }] }, mood: { levels: [1], stages: 'A' }, text: 'NEW USER. the form fills in, a key at a time.\nHANDLE: NEW_USER\nPASSWORD: ********\nACCOUNT CREATED.' },   // (a row each: Greg, 2026-12-02; engine/cutscene.js sceneWrap)
    { who: 'dialup', text: "there. NEW_USER. that's you in there." },
    { who: 'dialup', text: 'if they catch you, they ban the account. not you. never you.' },
    { who: 'dialup', mood: { levels: [0, 1], stages: 'A' }, text: "ok. we're in. new users start in the free demo: EPISODE 1." },
    { if: { reply: 0 }, who: 'dialup', text: "it'll teach you how to get around in there. your dad never made it past the lobby." },
    { if: { reply: 1 }, who: 'dialup', text: "you remember how to get around in there? doesn't matter. new account, new user: you play the demo anyway." },
    { if: { reply: 2 }, who: 'dialup', text: "it'll teach you how to get around in there." },
    { who: 'dialup', text: "finish your run first. then dial in from THE BOARD, under QUESTS. i'll be there. holding the line." },
  ],
  // REGISTERED, nobody saw you. DIALUP watches it with you, on SYSOP's own CAM (Greg, 2026-12-02: it was art, then a
  // line under it saying what the art was; his calls, a choice, and SYSOP's mom, as the other scenes do it)
  registered: [
    { title: ['NEW USER', 'REGISTERED'], mood: { levels: [0], stages: 'A' } },
    { who: 'dialup', text: "you're out. nobody saw a thing. now we wait for him to find it." },
    { who: 'dialup', text: "his office CAM's still on the board's feed. thirty years, he never locked it. pull up a chair." },
    { pic: { art: 'forty', rows: [52, 59], layers: [{ n: 'crt', col: 'dim' }, { n: 'rec', col: 'danger', flicker: true }] },
      text: "DIALUP's screen: CAM 03. SYSOP's office, two frames a second." },
    { pic: { art: 'forty', rows: [27, 37], layers: [{ n: 'office', col: 'dim' }, { n: 'desk', col: 'mid', at: 300 }, { n: 'chair', col: 'text', at: 700 }, { n: 'envelope', col: 'money', at: 1000 }] },
      text: 'the desk. the REGISTRATIONS tray, the credstick in it. a chair turns.' },
    { who: 'sysop', text: '...' },
    { you: "that's him? that's SYSOP?", mood: { levels: [0], stages: 'A' } },
    { who: 'dialup', text: 'that\'s him. same chair since \'94. ask me anything. we\'ve got time.' },
    { ask: 'spy', opts: [
      { say: 'does he ever leave that room?', then: [{ who: 'dialup', text: "not since '97. his mom brings his dinner down at six." }, { who: 'dialup', text: "the stairs creak. that's why the CAM points at the door." }] },
      { say: 'he looks lonely.', then: [{ who: 'dialup', text: 'he runs a board nobody posts on. for thirty years. yeah.' }, { who: 'dialup', text: "don't feel bad for him. he banned me over four files." }] },
      { say: 'can he see us?', then: [{ who: 'dialup', text: "it's a one-way feed." }, { who: 'dialup', text: "...probably. don't wave." }] },
    ] },
    { pic: { art: 'forty', rows: [39, 44], layers: [{ n: 'credstick', col: 'money' }, { n: 'note', col: 'text', at: 600 }] }, mood: { levels: [0, 1], stages: 'A' },
      text: 'he picks it up. a 40cr credstick, a note taped to it: "interest."' },
    { who: 'sysop', text: 'who left this.' },
    { who: 'dialup', text: 'go on. plug it in. you know you want to.' },
    { pic: { art: 'forty', rows: [68, 72], layers: [{ n: 'update', col: 'text' }, { n: 'sending', col: 'accent', at: 900 }] }, mood: { levels: [1], stages: 'AB' },
      text: 'he plugs it in. 40CR RECEIVED. then, under it: SENDING UPDATE TO 2,048 HOSTS.' },
    { who: 'sysop', text: '...huh. big stick.' },
    { who: 'dialup', text: "that's my patch. every copy of OFFICEVERSE still plugged into a corp. two thousand and forty-eight doors." },
    { who: 'sysop', text: "MOM. somebody registered." },
    { text: "from upstairs, faint: \"that's nice, honey. dinner's at six.\"" },
    { if: { spy: 0 }, who: 'dialup', text: 'told you.' },
    { pic: { art: 'forty', rows: [47, 51], layers: [{ n: 'registered', col: 'accent', glitch: true }, { n: 'dooropen', col: 'money', at: 1400, glitch: true }] }, mood: { levels: [1, 2], stages: 'AB' },
      text: "DIALUP's own screen now. the nag line flickers, and changes. REGISTERED TO: NEW_USER. under it, a line he hasn't seen since 1999: DOOR OPEN." },
    { who: 'dialup', mood: { levels: [1], stages: 'A' }, text: '...good.' },
  ],
  // REGISTERED, but a CAM or a bot saw you on the way out (SYSOP didn't)
  registeredSeen: [
    { title: ['NEW USER', 'PAID IN FULL'], mood: { levels: [0], stages: 'A' } },
    { pic: { art: 'forty', rows: [52, 59], layers: [{ n: 'crt', col: 'dim' }, { n: 'rec', col: 'danger', flicker: true }, { n: 'puppet', col: 'text', at: 600 }] },
      mood: { levels: [0, 1], stages: 'A' }, text: 'the same office, the same credstick. SYSOP pulls up the cam log, and watches a sock puppet leave by the front door.' },
    { who: 'sysop', text: 'NEW_USER. joined today. no posts.' },
    { who: 'sysop', mood: { levels: [1], stages: 'AB' }, text: '...DIALUP.' },
    { text: 'THE BOARD, a new post, from SYSOP:' },
    { who: 'sysop', mood: { levels: [1], stages: 'A' }, text: 'paid in full. still banned.' },
    { pic: { art: 'forty', rows: [74, 76], layers: [{ n: 'port', col: 'dim' }, { n: 'stickin', col: 'money' }, { n: 'light', col: 'danger', flicker: true }] }, mood: { levels: [0], stages: 'A' }, text: "behind him, the credstick's still plugged in. its light blinks." },
    { who: 'dialup', text: '...fair.' },
  ],
  // ---- HELLO WORLD (b0y's quest; docs/quests/hello_world.md "HELLO WORLD, the outline"). First words and placeholder art
  // (Claude's, 2026-12-09: plain frames, art: a few lines over the text); Greg draws the real art in asXii when he
  // likes. Who's in them: 1, 2 and 5 b0y and POPS on the pier; 3 b0y on the phone; 4 b0y on the call. ----
  // CUTSCENE 1: the setup. The cult is picking up G0D's pieces with heaven's tech; you go back into heaven for the eye.
  hello1: [
    { title: ['HELLO WORLD', 'THE PIER'], mood: { levels: [0], stages: 'A' } },
    { art: [
      '     o            o     ',
      '    /|\\__,       /|\\    ',
      ' ~~~/ \\~~~~\\~~~~~/ \\~~~ ',
      ' =|=====|=====|=====|=  ',
      '  ~   ~    ~    ~   ~   '],
      text: "the pier, out at the edge of the net where nothing runs. POPS has a line in the water. b0y is sitting on a cooler." },
    { who: 'pops', text: "kid. pull up a bucket. they're not biting." },
    { who: 'b0y', text: 'remember G0D coming apart? a million pieces, all over the net. too small to think.' },
    { who: 'b0y', text: "somebody's picking them up." },
    { ask: 'who', menu: true, opts: [
      { say: "who'd want pieces of G0D?", then: [{ who: 'b0y', text: 'a cult. ASHLAR. they think he was a god. the real kind.' }, { who: 'pops', text: "they're masons, kid. they wear aprons. to a server farm." }] },
      { say: 'what pieces?', then: [{ who: 'b0y', text: "letters. G, 0, D. DIVINE ones: they're red, if you can see them." }, { who: 'b0y', text: "you can't. not yet." }] },
      { say: 'how do you know all this?', then: [{ who: 'b0y', text: "some of him is still in me. when it's quiet i can hear the pieces calling to each other." }, { who: 'pops', text: 'he reads their forums.' }] },
      { say: 'so what do we do?', end: true },
    ] },
    { who: 'b0y', text: "they're using tech they pulled out of heaven. a vacuum, and an eye. G0D's own eye.", mood: { levels: [0, 1], stages: 'A' } },
    { who: 'b0y', text: "the heaven seed is still a sim of him. go back up. beat him till you've got the hang of his tech, then take the eye off him." },
    { who: 'pops', text: "a few more times ought to do it. he never was one for learning." },
    { text: "a bobber goes under. POPS doesn't notice." },
  ],
  // CUTSCENE 2: the eye. What it sees (the DIVINE pieces, THE ROADMAP), LIMBO and its chimeras; then they send you in.
  hello2: [
    { title: ['HELLO WORLD', "G0D'S EYE"], mood: { levels: [0], stages: 'A' } },
    { art: [
      '    .-""""""""-.    ',
      '   /  .----.    \\   ',
      '  | ( (@@) ) EYE |  ',
      '   \\  \'----\'    /   ',
      "    '-........-'    "],
      text: 'the eye sits on the cooler lid between them. a BOSS chip, still warm. it looks at whoever is closest.' },
    { who: 'b0y', text: "it doesn't see corps. it sees what they leave behind. code they shed and never deleted." },
    { who: 'b0y', text: "slot it in your deck, BOSS socket. then you'll see the letters too." },
    { who: 'pops', text: "and it's tracing something. a path." },
    { ask: 'eye', menu: true, opts: [
      { say: 'where are the letters?', then: [{ who: 'b0y', text: "LIMBO. where orphaned code goes. not deleted, just left. a soup of old corps." }, { who: 'b0y', text: "the seed's LIMBO. the eye gets you a road through it." }] },
      { say: "what's in LIMBO?", then: [{ who: 'b0y', text: 'chimeras. corps stitched together out of old corps. every layer plays like a different one.' }, { who: 'pops', text: "don't trust anything in there to stay what it is." }] },
      { say: "what's the path?", then: [{ who: 'b0y', text: 'the cult\'s. THE ROADMAP. they walked LIMBO picking up letters, the same way every time.' }, { who: 'b0y', text: 'step where they stepped and the letters come up. stray and you get nothing.' }] },
      { say: 'how many do i need?', end: true },
    ] },
    { who: 'b0y', text: "nine of each. G, 0, D. twenty-seven. that's what a chip takes.", mood: { levels: [0, 1], stages: 'A' } },
    { who: 'pops', text: "you can't use them yet. they'll sit on your WORKBENCH looking pretty." },
    { who: 'b0y', text: "LIMBO goes down forever. you don't. get the letters, then get out." },
  ],
  // CUTSCENE 3: the next step, over the phone. Fire them at a KILN: ASHLAR has one, on the wall (TH3 W4LL), and a
  // hardline into LIMBO he can't make out. You can hear the pier.
  hello3: [
    { title: ['HELLO WORLD', 'TWENTY-SEVEN'], mood: { levels: [0], stages: 'A' } },
    { text: 'your line rings. surf in the background, and a reel clicking.' },
    { who: 'b0y', text: "twenty-seven. that's a chip's worth." },
    { who: 'b0y', text: "you can't just stack them up. they have to be fired, in a KILN." },
    { who: 'b0y', text: "ASHLAR has one. they set up a node right on the wall between LIMBO and the rest of the net. the seed's TH3 W4LL." },
    { ask: 'wall', opts: [
      { say: 'a wall?', then: [{ who: 'b0y', text: "nobody built it on purpose. it's where the dead code piles up against the live." }] },
      { say: 'can i just walk in?', then: [{ who: 'b0y', text: "the KILN isn't locked. they don't think anybody else can use it." }] },
      { say: 'is POPS there?', then: [{ who: 'b0y', text: "he's... busy." }, { text: 'a reel screams somewhere behind him. POPS swears.' }] },
    ] },
    { who: 'b0y', text: "they're doing something else in there. they've got a hardline straight into LIMBO, and i can't make out what's on it.", mood: { levels: [0, 1], stages: 'A' } },
    { who: 'b0y', text: 'fire the chip first. then go and look.' },
    { text: 'behind him, someone says "net." the line goes dead.' },
  ],
  // CUTSCENE 4: the NPU goes in (b0y's call, at THE KILN). It won't bind: something is interfering; the cult's vacuum is
  // pulling the chimeras out of LIMBO. Stop them.
  hello4: [
    { title: ['HELLO WORLD', 'THE NPU'], mood: { levels: [0], stages: 'A' } },
    { art: [
      '   .-------------.   ',
      '  =|   N  P  U   |=  ',
      '  =|  .:::::::.  |=  ',
      '  =|  :::::::::  |=  ',
      "   '-------------'   "],
      text: "THE KILN cools. what's left in the clay is a chip. a neural processing unit: the thing an AI runs on." },
    { who: 'b0y', text: "that's it. an NPU. G0D's letters, fired." },
    { who: 'b0y', text: "it won't bind, though. it works, a little. it watches what you type, and it learns.", mood: { levels: [1], stages: 'A' } },
    { who: 'b0y', text: "something in there is binding one already. it's crowding yours out." },
    { you: 'the cult?' },
    { who: 'b0y', text: "that hardline into LIMBO. there's a vacuum on it. they're sucking the chimeras straight out.", mood: { levels: [1, 2], stages: 'AB' } },
    { who: 'b0y', text: "harvesting corps, and feeding them to their own G0D. that can't be good." },
    { who: 'b0y', text: "their node's past THE KILN. stop them and yours binds. the fights won't cost your letters." },
  ],
  // CUTSCENE 5: the end, on the pier. G0D.exe explained (the clicks, the tuning, the gear, TH3 K1LN). POPS catches a
  // DIVINE fish: the hint at DIVINE rarity, nothing more.
  hello5: [
    { title: ['HELLO WORLD', 'BOUND'], mood: { levels: [0], stages: 'A' } },
    { art: [
      '     o            o     ',
      '    /|\\__,       /|\\    ',
      ' ~~~/ \\~~~~\\~~~~~/ \\~~~ ',
      ' =|=====|=====|=====|=  ',
      '  ~   ~    ~    ~   ~   '],
      text: 'the pier again. evening now. POPS has three fish in the bucket. b0y has none.' },
    { who: 'b0y', text: "HIRAM's quiet. their vacuum's off. and your NPU took." },
    { who: 'b0y', text: "it's G0D.exe now. it plays for you: it watches what you do, and it does it faster." },
    { who: 'pops', text: "on a short leash. five hundred clicks, then it's a paperweight." },
    { who: 'b0y', text: "THE KILN charges it. twenty-seven more letters. here, the seed: TH3 K1LN. just the kiln, no cult.", mood: { levels: [0, 1], stages: 'A' } },
    { ask: 'end', menu: true, opts: [
      { say: 'can i tune it?', then: [{ who: 'b0y', text: "tap the G0D socket on your deck. how fast it goes, whether it fishes, whether it takes on corps it doesn't know." }] },
      { say: 'can i make more?', then: [{ who: 'b0y', text: "a G, a 0 and a D at a WORKBENCH. spell it. one G0D.exe each." }, { who: 'b0y', text: "there's one in your LOCKER already. on the house." }] },
      { say: 'what about ASHLAR?', then: [{ who: 'pops', text: "they'll be back. cults always are." }, { who: 'b0y', text: "their node's still on the wall, if you want another go at HIRAM." }] },
      { say: "that's it?", end: true },
    ] },
    { text: "POPS's line goes tight. he reels in something that glows a deep, wrong red.", mood: { levels: [1], stages: 'A' } },
    { who: 'pops', text: '...huh.' },
    { who: 'b0y', text: "doc. that's not a fish." },
  ],
};
