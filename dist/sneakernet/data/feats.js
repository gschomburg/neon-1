// NeoN+1 sneakernet/data/feats.js: SNEAKERNET's SNEAKERNET's feats, in the game's shape (data/feats.js: id, name, text, stat, n, title, say).
// Moved out of sneakernet.js (the merge, step 1b). Loads before sneakernet.js.
'use strict';
NEON_FILES.push(['sneakernet/data/feats.js', 'v16.02']);
var SNK = window.SNK = window.SNK || {};
SNK.FEATS = [
  { id: 'cardboard', name: 'CARDBOARD', text: 'hide in a box for 10 turns in a row.', stat: 'bestBox', n: 10, say: 'a box. nobody looks twice at a box.' },   // (batch G2)
  { id: 'ilivehere', name: 'I LIVE HERE', text: 'hide in a plant for 20 turns in a row.', stat: 'bestPlant', n: 20, say: 'you\'re part of the decor now.' },
  { id: 'snake', name: 'SNAKE', text: 'take down 30 patrols, all told.', stat: 'takedowns', n: 30, title: 'SNAKE', say: 'kept you waiting, huh?' },
  { id: 'peoplemover', name: 'PEOPLE MOVER', text: 'ride the belts 50 cells, all told.', stat: 'beltCells', n: 50, say: 'mind the gap.' },
  // the escape feats (Greg, 2026-11-27: the matrix lines; docs/SNEAKERNET.md). Names fit 16 (the game's feat rule), so the long lines are in say. Their stats: sneakernet.js fellNow, roofOut, leaveBy, the chute
  { id: 'firstjump', name: 'FIRST JUMP', text: 'fall off THE ROOF.', stat: 'fell', n: 1, say: 'nobody makes the first jump. everybody falls the first time.' },
  { id: 'freemind', name: 'FREE YOUR MIND', text: 'jump off THE EDGE, and get out.', stat: 'edgeOut', n: 1, title: 'THE ONE', say: "you don't have to fall. not any more." },
  { id: 'believe', name: 'BEGIN TO BELIEVE', text: 'fall off THE ROOF once, then jump off it and get out.', stat: 'believe', n: 1, say: "beginning to believe." },
  { id: 'showdoor', name: 'ONLY THE DOOR', text: 'out your own door with the payload. nobody saw you.', stat: 'ghostDoor', n: 1, say: "i can only show you the door. you walked through it." },
  { id: 'whiterabbit', name: 'WHITE RABBIT', text: 'go down THE CHUTE into THE TRASH.', stat: 'chute', n: 1, title: 'WHITE RABBIT', say: 'follow the white rabbit. down the hole.' },
  { id: 'readrules', name: 'READ THE RULES', text: 'finish the training: EPISODE 1.', stat: 'infTrained', n: 1, title: 'NEW_USER', say: 'SYSOP would be proud. he won\'t say so.' },
];
