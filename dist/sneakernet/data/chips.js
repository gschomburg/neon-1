// NeoN+1 sneakernet/data/chips.js: SNEAKERNET's the passives (group snkp: the skills and augments) and the kits (snkk), one line each: [name, group, rarity,
// power, desc, face, tip, numbers]. Where each passive works: pass(key) in sneakernet.js.
// Moved out of sneakernet.js (the merge, step 1b). Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/data/chips.js', 'v16.14']);
var SNK = window.SNK = window.SNK || {};
SNK.CHIPS = {
  NP1: ['LOOP', 'snkp', 'rare', 1, 'CAMs are slow to place you: a CAM needs 3 turns on you for a good look, not 2.', ['[~]', 'LOP'], 'CAMs need 3 turns.', { looks: 3 }],
  NP2: ['ROOT', 'snkp', 'rare', 1, 'root access: each TERMINAL gives you 2 picks, not 1. and the BREAK ROOM\'s machines work for you, free: VENDING and COFFEE, once each. and a belt by you runs backwards when you say.', ['[>]', 'ROT'], '2 picks a terminal.', { picks: 2 }],
  NP3: ['HANDS I', 'snkp', 'rare', 1, 'your takedowns last 60 turns, not 30.', ['[#]', 'HH1'], 'takedowns: 60 turns.', { ko: 60 }],
  NP4: ['SPRINTER', 'snkp', 'rare', 1, 'every second step in a row is free: nothing else moves. anything but a step costs a full turn, as ever.', ['[»]', 'SPR'], 'every 2nd step free.', { free: 2 }],
  // (the rest: Greg's ideas, 2026-11-24)
  NP5: ['HIDDEN', 'snkp', 'rare', 1, 'harder to spot: CAMs and patrols only see you at 60% of their range.', ['[_]', 'HID'], 'seen at 60% range.', { seen: 0.6 }],
  NP6: ['NIGHT EYES', 'snkp', 'rare', 1, 'you see far in the dark: 11, from the moment you step into it.', ['[o]', 'NGT'], 'see farther in the dark.', { range: 11 }],
  NP7: ['TURNCOAT', 'snkp', 'rare', 1, 'every patrol you take down by hand gives you its UNIFORM (+1).', ['[P]', 'TRN'], 'takedowns: +1 UNIFORM.', { uniform: 1 }],
  NP8: ['KNEE PADS', 'snkp', 'common', 1, 'a step in a duct costs 1 turn, not 2.', ['[=]', 'KNE'], 'ducts: 1 turn a step.', { duct: 1 }],
  NP9: ['PAGER', 'snkp', 'rare', 1, 'it beeps when someone shows up: a unit that comes onto your floor, or wakes up, shows in its colors for a turn, wherever it is. then it greys out where it was.', ['[)]', 'PGR'], 'see who comes in, or wakes.', { ghost: 30 }],
  NPA: ['DODGE', 'snkp', 'rare', 1, 'half the time a patrol\'s grab or the SCANNER\'s beam misses you (a missed grab: the patrol stumbles a turn).', ['[~]', 'DDG'], '50%: a catch misses.', { chance: 0.5 }],
  NPB: ['COOL HEAD', 'snkp', 'rare', 1, 'the ALERT meter holds 5, not 3, before the alarm trips.', ['[■]', 'COL'], 'ALERT meter 5.', { meter: 5 }],
  NPC: ['TAGGED', 'snkp', 'rare', 1, 'tap a patrol, guard or drone you can see, then TAG: you see where it is from then on, through walls, and the way it faces. no limit. every one you knock out is tagged by itself. CAMs you\'ve seen stay marked.', ['[¢]', 'TAG'], 'tag units: see them live.', {}],
  NPD: ['REMOTE', 'snkp', 'epic', 2, 'hack any TERMINAL you\'ve seen, from anywhere on the floor: tap it, then HACK.', ['[T]', 'RMT'], 'hack seen terminals.', {}],
  NPE: ['SABOTEUR', 'snkp', 'rare', 1, 'wreck a CAM or the SCANNER for good: step into it, or WRECK it from beside it (ACTIONS). a PRESSURE TILE you\'ve found too, from beside it.', ['[x]', 'SAB'], 'wreck CAMs, SCANNER, tiles.', {}],
  NPF: ['ROOTKIT', 'snkp', 'rare', 1, 'every TERMINAL offers every command you own, not one a pack, and its BONUS. (goes well with ROOT: 2 picks.)', ['[#]', 'RKT'], 'terminals: all yours.', {}],
  NPG: ['LONG ARM', 'snkp', 'epic', 2, 'take loot you can see from any distance (through a friendly CAM too): a LOOT CACHE, or the payload itself. tap it, then GRAB. tap a wall you can see: KNOCK on it. with SABOTEUR: tap a CAM, the SCANNER or a found tile, then WRECK.', ['[$]', 'LNG'], 'grab loot you can see.', {}],
  // (unseen: Greg, 2026-11-24. Where they work: spotted(); FADE's clock, tick; STILL's wait, act)
  NPH: ['FADE', 'snkp', 'epic', 2, 'the moment a CAM or a patrol would see you, you fade instead: nothing sees you for 10 turns. then it takes 75 turns to charge again.', ['[ ]', 'FAD'], 'seen: you fade, 10 turns.', { turns: 10, recharge: 75 }],
  NPI: ['STILL', 'snkp', 'rare', 1, 'wait 3 turns in a row, anywhere, and nothing sees you till you move.', ['[.]', 'STL'], 'wait 3: unseen.', { wait: 3 }],
  NPJ: ['SHADOW', 'snkp', 'rare', 1, 'in the dark, nothing sees you unless it\'s right next to you. and the lights die where you go: step into a lit room and it\'s dark for 6 turns.', ['[%]', 'SHD'], 'lit rooms go dark; seen up close.', { out: 6 }],
  NPK: ['GLITCH', 'snkp', 'rare', 1, 'CAMs never see you, and PRESSURE TILES don\'t feel you. patrols still do.', ['[/]', 'GLT'], 'CAMs and tiles miss you.', {}],
  // (Greg, meat notes 2026-11-25: batch B)
  NPL: ['MAGPIE', 'snkp', 'rare', 1, 'every LOOT CACHE on a floor shows the moment you get there, and stays lit out of sight. a HONEYPOT doesn\'t show: it\'s no cache.', ['[L]', 'MAG'], 'see every loot cache.', {}],
  NPM: ['ECHO', 'snkp', 'rare', 1, 'the whole floor, as an echo: its shape in scrambled characters, walls and floors, not what\'s in them. in a duct too. and patrols within 5 cells show through walls, dimmed.', ['[?]', 'ECH'], 'the floor\'s shape; near patrols.', { range: 5 }],
  // (batch E: the splits. HEAD START was SPRINTER's longer ALARM; HEAVY HANDS II was HEAVY HANDS's front)
  NPN: ['QUICK', 'snkp', 'rare', 1, 'the way-out ALARM runs 50% longer before SECURITY comes.', ['[+]', 'QIK'], 'ALARM +50%.', { alarm: 1.5 }],
  NPO: ['HANDS II', 'snkp', 'rare', 1, 'take one down from the front too, if it hasn\'t seen you: no scuffle, no INT.', ['[#]', 'HH2'], 'takedowns from the front.', {}],
  // (batch G: new things to do)
  NPP: ['LOUD KNOCK', 'snkp', 'rare', 1, 'your KNOCK carries: patrols within 14 come to look, not 8 (as far as a NOISE).', ['[!]', 'KNK'], 'KNOCK: carries far.', { range: 14 }],
  NPQ: ['BOX WALK', 'snkp', 'rare', 1, 'walk in a CARDBOARD BOX: it comes with you. standing still you\'re a box; seen moving, you\'re seen.', ['[□]', 'BOX'], 'carry the box.', {}],
  NPR: ['DEADBOLT', 'snkp', 'rare', 1, 'a door you close is bolted: anything after you takes 5 turns to get through it.', ['[‡]', 'DBT'], 'closed doors: 5 turns.', { turns: 5 }],
  NPS: ['KEYHOLE', 'snkp', 'rare', 1, 'PEEK at a closed door: you see the room behind it.', ['[o]', 'KEY'], 'PEEK through doors.', {}],
  NPT: ['LOCKPICK', 'snkp', 'rare', 1, 'open a locked door, or a CAPTCHA DOOR: 3 turns beside it (ACTIONS).', ['[/]', 'LCK'], 'pick locks: 3 turns.', { turns: 3 }],
  // (batch H: the new skills and augments)
  NPU: ['TOUGH', 'snkp', 'rare', 1, '+1 INT: you go in with 5, not 4.', ['[+]', 'TUF'], 'INT 5.', { int: 1 }],
  NPV: ['DUCT RAT', 'snkp', 'rare', 1, 'the ducts within 5 of you show, found or not, and you can drop into one from anywhere over it (ACTIONS). out only at a vent.', ['[▫]', 'RAT'], 'see ducts; drop in anywhere.', { range: 5 }],
  NPW: ['LOADING', 'snkp', 'epic', 2, 'as you come onto a floor, the whole of it wipes in for a moment, then it\'s gone. remember what you saw. and a stairs you\'ve seen is a live camera: its room stays in view.', ['[▒]', 'LDG'], 'a floor flashes in; stairs seen, on camera.', { ms: 1600 }],
  NPX: ['WIRETAP', 'snkp', 'epic', 2, 'every patrol within 9 cells shows through walls, live.', ['[)]', 'WIR'], 'patrols within 9, live.', { range: 9 }],
  NPY: ['BOUNCER', 'snkp', 'epic', 2, 'a patrol that walks into you goes down instead: no INT lost, and it\'s out as a takedown.', ['[#]', 'BNC'], 'walked into: it drops.', {}],
  NPZ: ['SPAM', 'snkp', 'epic', 2, 'ACTIONS: 6 fake you\'s pop up round the floor for 8 turns. anything that sees one goes after it. they don\'t raise the ALERT. then 40 turns to charge again.', ['[@]', 'SPM'], 'fake @s; 40 to charge.', { decoys: 6, turns: 8, recharge: 40 }],
  NP0: ['SOCK PUPPET', 'snkp', 'legendary', 3, 'swap places with the last patrol or guard you knocked out, on any floor, even once it\'s up again (ACTIONS). as often as you like: each swap costs a takedown. it lands where you were: out cold, or dazed 3 turns.', ['[&]', 'SOK'], 'swap with your last KO.', {}],
  // (batch J: DECOY LOOT, the one the tree needed)
  NQ1: ['DECOY LOOT', 'snkp', 'rare', 1, 'take the payload and the ALARM waits: 8 more turns before SECURITY.', ['[$]', 'DCY'], 'ALARM: +8 turns.', { wait: 8 }],
  // (batch J: a kit is a taste of one tree: 1 augment, skills it lends you, tools. passive: what the training's kit
  // gives, and the old one-passive kits; aug and lend are the tree's)
  NK1: ['GHOST', 'snkk', 'rare', 2, 'a KIT from HIDDEN: SHADOW, and it lends you HIDDEN and LOOP. 2 UNIFORMs, 2 SMOKEs.', ['[@]', 'GST'], 'SHADOW. UNIFORM x2, SMOKE x2.', { kit: 1, passive: 'NP1', aug: 'NPJ', lend: ['NP1', 'NP5'], gear: { uniform: 2, smoke: 2 } }],
  NK2: ['HACKER', 'snkk', 'rare', 2, 'a KIT from HACK: GLITCH, and it lends you ROOT and HACK. 3 JAMMERs, 2 FLAREs.', ['[@]', 'HKR'], 'GLITCH. JAMMER x3, FLARE x2.', { kit: 1, passive: 'NP2', aug: 'NPK', lend: ['NP2', 'pk:sec'], gear: { jammer: 3, flare: 2 } }],
  NK3: ['BRUTE', 'snkk', 'rare', 2, 'a KIT from TOUGH: TURNCOAT, and it lends you HANDS I and II. 3 DARTS, a MED KIT.', ['[@]', 'BRT'], 'TURNCOAT. DARTS x3, MED KIT.', { kit: 1, passive: 'NP3', aug: 'NP7', lend: ['NP3', 'NPO'], gear: { darts: 3, medkit: 1 } }],
  NK4: ['RUNNER', 'snkk', 'rare', 2, 'a KIT from QUICK: SPRINTER, and it lends you QUICK and KNEE PADS. 3 NOISEs, 2 FLAREs.', ['[@]', 'RNR'], 'SPRINTER. NOISE x3, FLARE x2.', { kit: 1, passive: 'NP4', aug: 'NP4', lend: ['NPN', 'NP8'], gear: { noise: 3, flare: 2 } }],
  NK5: ['SPOTTER', 'snkk', 'rare', 2, 'a KIT from ECHO: TAGGED, and it lends you ECHO and PAGER. 2 FLEAs, 2 FLAREs.', ['[@]', 'SPT'], 'TAGGED. FLEA x2, FLARE x2.', { kit: 1, passive: 'NPM', aug: 'NPC', lend: ['NPM', 'NP9'], gear: { flea: 2, flare: 2 } }],
};
