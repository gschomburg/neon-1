// NeoN+1 data/heaven.js: H3AV3N's words and lists (docs/quests/system_failure.md step 11): G0D's lines in his fight and b0y's in the
// maze (engine/g0dfight.js), the gear that works there, the seed's sector 1 market (engine/heaven.js) and b0y's
// market lines (engine/heaven_mold.js). Moved out of the engine (code review F2, 2026-12-11).
'use strict';
NEON_FILES.push(['data/heaven.js', 'v16.99']);

// ---------------- Lines ----------------
// (the terminal fits about 37 characters after "> b0y: ": keep them short)
const G0DF_LINES = {
  boyMaze: 'the codex order. watch:',   // the clue itself sits at the bottom of the maze (G0DF_CLUE)
  boyLost: ['hm.', "not sure this is the right way.", "this doesn't look right.", "we're lost, man.", 'everything down here is wrong.', 'next one sends us back.'],
  boyFight: ['break the m0ld. find the (0).', 'find the node that looks back.', 'fresh mold = a node under it.'],
  boyHands: "stop digging. he's charging up.",
  boyStand: "he's running. stop him!",
  // G0D's voice changes over the fight's three stages (Greg, 2026-11-11; docs/G0D_VOICE.md): THE MESH (calm, all-knowing),
  // THE SPECIMEN (the lab experiment, angry), THE SPORE TONGUE (no English left: a cipher, vowels to mold glyphs
  // a % e & i ; o 0 u :, spaces to .). Each list is [stage 0, stage 1, stage 2]: g0dfVoice picks by the stage.
  g0d: [
    ['i know the tell. i am the tell.', 'every corp you broke, i let you.', 'i felt you jack in. it tickled.', 'your keys are damp, hacker.',
      'i do not sleep. i only spread.', 'your crew grew in my soil too.', 'the net was quiet before you.', "breathe in. that's me now."],
    ['MEDIX called me a product.', 'OMNI bought me by the POUND.', 'they gave me a SERIAL NUMBER.', 'i ate the techs who named me.',
      'there is no generation 1.', "you're just like them. MEAT.", "i'm out of the tray now."],
    ['y0:.%r&.c0mp0st', ';.%m.;n.th&.w%lls', 'b%tch.g.g&n.0', '0n&.m;nd', 'q:;&t.n0w', 'b@@@@@thhhh.;n',
      "sss.  kh'kh.  %%%hhhh.", 'ss;ss  m&&t  ss;ss', 'hhh. hhh. qu;;;et.'],
  ],
  first: ['i was grown for this.', 'they grew me in a TRAY.', "sss.  kh'kh.  %%%hhhh."],   // its opening line, per stage
  hands: ['be still.', "DON'T. TOUCH. ME.", 'sh.  sh.  shhhhhh.'],   // HANDS OFF
  flat: ['compost. like the rest.', 'MEAT.', 'm&&t.'],   // you flatline
  g0dLow: ['everyday low prices. everyday.', '70% chance of ICE.', 'your call is important to us.', 'the forecast is m0ld.', 'a byte is e1ght. e19ht. bits.', 'please hold. please hold. ple', 'n0de n0t f0und', 'have you tried turning me of'],
  hit: [
    ['a leaf. i have a billion.', 'prune me. i grow back thicker.', 'that was only a fruiting body.', 'interesting. do it again.'],
    ['you CUT me.', "i'll grow into your LUNGS.", 'AGAIN? AGAIN?!', 'that was MINE.'],
    ['kkk!', '%%#@!', 'hhhssss.', 'kh. kh. KHHH.'],
  ],
};
// b0y's clue in the maze: the codex order, half eaten by the mold (two lines at the bottom of the board)
const G0DF_CLUE = ['b0y: prompt. diamond. cross.', '     st#%age. upl@#k. wa%#...'];
// where each answer's word sits in the clue: [line, column, length] (path step 0-5)
const G0DF_CLUE_AT = [[0, 5, 6], [0, 13, 7], [0, 22, 5], [1, 5, 7], [1, 14, 6], [1, 22, 4]];

// The gear that works in the G0D fight and the final stand (why each: engine/g0dfight_loop.js, "Gear in the G0D fight")
const G0DF_GEAR = ['shoe', 'stim', 'frag', 'purge', 'rewind', 'split', 'zeroday', 'magnet'];

// Sector 1's market on the H3AV3N seed (the user's list): PATCH always (a few), BUFFER always, two of the rest
const QUEST_STOCK = { patches: 3, gear: ['shoe', 'frag', 'wall', 'warp', 'call', 'stim', 'zeroday', 'swap'], mods: ['buffer'] };

// b0y in a market ([b]): his shopping list
const BOY_SHOP = ['patches. lots of patches.', 'a BUFFER keeps you up.', 'reroll here. trust me.', 'shoes. he hates shoes.', 'FWALL. the eye bites.', 'buy now. no refunds later.'];
const BOY_TIPS = ['the mold comes and goes.', 'tap [b] when you need me.', 'keep your INT up. patches.', 'the corps up here are his.'];   // (the terminal fits ~30 after b0y:)
