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
  { id: 'readrules', name: 'READ THE RULES', text: 'finish the training: EPISODE 1.', stat: 'infTrained', n: 1, title: 'NEW_USER', say: 'SYSOP would be proud. he won\'t say so.' },
];
