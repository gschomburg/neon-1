// NeoN+1 data/sounds.js: which sound plays where, for the places that look it up here.
// The neon editor's SOUND tab edits this file (tools/data/sound_file.js writes it). A sound: a name from engine/sound.js;
// several, split by spaces, play together; a number after a colon is what it's played with ('charge:0.9').
'use strict';
NEON_FILES.push(['data/sounds.js', 'v16.85']);

// HELLO WORLD's cult fight: each event (engine/cultfight.js S.on) and its sound (engine/cultfight_view.js cfOn).
const CULT_SOUNDS = {
  key: 'benchKey',   // stage 0 1 2: you type a letter
  g0dkey: 'keyclick',   // stage 0 1 2: G0D.exe types a letter
  step: 'tick',   // stage 0 1 2: ENTER or DEL: the cursor moves
  wrong: 'deny',   // stage 0 1 2: a wrong key
  lock: 'slotIn',   // stage 0: a word locks its letter into the password
  miss: 'whiff',   // stage 0: a word runs out of time
  seal: 'lineOk whoosh',   // stage 0: a password solved: a pair of candles goes out
  open: 'fanfare',   // stage 0: the third password: the lock opens
  trap: 'lineOk',   // stage 1: you trap a corp
  trapG0d: 'comp',   // stage 1: G0D.exe traps a corp
  shred: 'grind:0.5',   // stage 1: the shredder takes a corp
  fill: 'crunch',   // stage 1: the cult fills a piece of their G0D
  blow: 'shatter',   // stage 1: a trapped corp blows a piece out
  swarm: 'charge:0.9',   // stage 1: a swarm gathers
  burst: 'burst',   // stage 1: the swarm bursts
  bind: 'deckUp',   // stage 1: the binding starts
  bindword: 'chipIn',   // stage 1: a binding word typed
  slip: 'chipDead',   // stage 1: one gets through while you bind (a word lost)
  lost: 'powerDown',   // stage 1 2: the stage lost
  won: 'bossWin',   // stage 1 2: the stage won
  brick: 'thunk',   // stage 2: a defend word goes into the wall
  fire: 'charge:0.5',   // stage 2: an attack word swirls into its ring
  zip: 'whoosh',   // stage 2: the ring zips at its target
  hit: 'burst',   // stage 2: HIRAM hit
  cancel: 'crunch',   // stage 2: one of his attacks cancelled
  cell: 'plop',   // stage 2: his letter blows out a wall cell
  round: 'shatter',   // stage 2: his forehead letter blows out a round
  knock: 'hkFall',   // stage 2: a key knocked loose
  keyback: 'slotIn',   // stage 2: a loose key put back
  nudge: 'slotOut',   // stage 2: a loose key nudged (a real key, the first press)
  eye: 'charge:0.8',   // stage 2: his third eye opens
  drop: 'form',   // stage 2: the eye's letter drops
  form: 'typeTick',   // stage 2: a letter of his word forms
  preach: 'blip',   // stage 2: the sermon: a letter drops
};
