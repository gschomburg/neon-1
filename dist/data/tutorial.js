// NeoN+1 data/tutorial.js: everything POPS says in the training run, in the order he says it.
// The neon editor's TRAINING tab edits this file (tools/data/tutorial_file.js writes it). Each line:
//   id:    what engine/tutorial.js asks for (don't rename)
//   part:  a heading for the lines from here on (the editor groups by it)
//   text:  what he says. \n\n is a blank line. {name} is your hacker name.
//   act:   the "do this" line: POPS shrinks to it while you play (after the text, if there is any). Keep it short.
//   arrow: false: no arrow, on a popup that points at something (it still sits by it).
//   timer: banter: ms before it moves on by itself (a tap skips it).
//   of:    said in place of that popup's do-this line (a wrong tap, the boss beaten; "any": any of them, on a wrong tap): one way to say it per line,
//          picked at random.
'use strict';
NEON_FILES.push(['data/tutorial.js', 'v16.99']);

const TUT_COPY = [
  // the public net
  { id: "hello", part: "the public net", text: "hey, {name}. welcome to the training sim.\n\nthe name's POPS. i ran these nets for thirty years. now i keep newbs like you from getting flatlined." },
  { id: "runner", text: "you're a runner. you break into corps one layer at a time, and get out with the goods." },
  { id: "nodes", text: "every layer is a set of NODES. find the real one and you're through to the next layer.", arrow: false },
  { id: "public", text: "this is the public net, the way in. one node, and it's real.", act: "tap the node" },
  // the reward
  { id: "reward", part: "the reward", text: "after a corp you get a reward. mods stay with you the whole run and bend the rules a little." },
  { id: "tracer", text: "this one's TRACER: when you hit ICE, it points toward the real node." },
  { id: "take", text: "", act: "tap TAKE" },
  // the map
  { id: "tray", part: "the map", text: "TRACER's in your tray now. your mods live down here." },
  { id: "net", text: "this is the NET. you start at the bottom and climb, one step at a time." },
  { id: "corps", text: "each code is a corp. BC1 is BASIC CORP, level 1. the higher the level, the harder the corp." },
  { id: "stops", text: "and the stops: [$] market, [?] data cache, [+] safehouse. a place to catch your breath." },
  { id: "jackin", text: "tap BC1 to look it over, then tap it again (or BREACH) to jack in.", act: "breach BC1" },
  // BASIC CORP, layer 1
  { id: "corp", part: "BASIC CORP, layer 1", text: "you're in BASIC CORP. a corp is a few layers, then a BOSS." },
  { id: "integrity", text: "this is your INTEGRITY: your health. ICE costs 1. hit zero and you're traced. run over." },
  { id: "credits", text: "CREDITS: every layer you pass pays. spend them at markets." },
  { id: "ice", text: "see all those nodes? one is real. the rest are ICE: corp security. touch ICE and it bites." },
  { id: "hitice", text: "now let's hit some ICE on purpose. trust me.", act: "tap the ICE" },
  { id: "hurt", text: "-1 INTEGRITY. you're down to {int}. hit zero and the run's over.", arrow: false },
  { id: "traced", text: "but TRACER went off: that ICE now has arrows pointing toward the real node.", arrow: false },
  { id: "terminal", text: "and keep an eye on this line up top: the terminal. it tells you what just happened, and sometimes it drops a clue." },
  { id: "ouch", text: "stings, don't it? ICE always does. let's patch you up." },
  { id: "items", text: "GEAR is one use each. you find it at markets, data caches and loot nodes.\n\nPATCH heals 1 INTEGRITY: tap it to see it, tap again to use it.", act: "patch up" },
  { id: "items2", of: "items", text: "tap again to use it" },
  { id: "real", text: "now follow the arrows on that ICE. they point at the real node.", act: "tap the real node" },
  // layer 2: the tell
  { id: "layerdone", part: "layer 2: the tell", text: "one layer down. not bad, {name}." },
  { id: "tell", text: "every corp hides its real node its own way. that's its TELL." },
  { id: "basictell", text: "BASIC CORP's tell: the real node is the plain one, [ ].\n\nlearn a corp's tell and you can read it every time." },
  { id: "loot", text: "see that one? a LOOT node. it's ICE, so it still bites, but it pays out: loot, gear or credits.\n\ngo on. hit it.", act: "hit the LOOT node" },
  { id: "lootbag", text: "there. that went in your LOOT bag, down here. wallets, duds, the stuff you can't use piles up in it.\n\nsell it at any market. bosses drop loot too." },
  { id: "findit", text: "", act: "find the [ ]" },
  { id: "oops", of: "findit", text: "ouch. not that one.\ntry again.\nnope. that's ICE.\nshake it off." },
  { id: "nope", of: "any", text: "not that. this.\nnope. one thing at a time.\nnot yet, kid.\neasy. do what i said." },
  // the boss
  { id: "perfect", part: "the boss", text: "PERFECT: the real node on the first try. that pays more, and heals 1 INTEGRITY." },
  { id: "boss", text: "last layer's the BOSS: more nodes, and in some corps the ICE hits harder. same tell.\n\nbeat it and the corp is breached." },
  { id: "breachit", text: "", act: "breach it" },
  { id: "bosswin", of: "breachit", text: "nailed it.\nthat's how it's done.\nboom. breached." },
  // the breach
  { id: "breached", part: "the breach", text: "ha! look at that. corp breached, {name}." },
  { id: "bossmods", text: "a beaten boss gives you a pick of mods. one of them is the corp's own." },
  { id: "pick", text: "", act: "pick one, or skip" },
  // out
  { id: "loop", part: "out", text: "that's the loop: pick a path, breach corps, grab rewards, shop at markets." },
  { id: "sector", text: "a SECTOR BOSS waits at the top of every sector. and the CODEX keeps every tell you learn." },
  { id: "menu", text: "one more thing. tap NeoN+1 up top any time: it pauses the run. sound, colors, and the way out if you need it." },
  { id: "bye", text: "that's all i got, {name}. keep your integrity up and your head down.\n\ngood luck out there." },
  { id: "out", text: "jacking you out." },
  // the WORKBENCH: hello
  { id: "b_hello", part: "the WORKBENCH: hello", text: "a workbench. there's a lot to it, so we'll do it in the sim.\n\nyour own stuff is set aside. here's a kit you can wreck." },
  // the WORKBENCH: SHRED
  { id: "b_shredtab", part: "the WORKBENCH: SHRED", text: "first, SHRED. it takes things apart.", act: "tap SHRED" },
  { id: "b_shred", text: "everything you carry is here: GEAR, MODS, LOOT. each comes apart into components: the letters of its code. PING is PNG." },
  { id: "b_shredit", text: "we're making a PURGE. its code is PRG.\n\nshred your gear till you have a P, an R and a G.", act: "shred PING and ROUTE" },
  { id: "b_comps", text: "those letters are components. they stay in your locker when the run's over.\n\nmods and loot shred too. a mod you shred is gone for good. corrupted software comes apart into anything." },
  // the WORKBENCH: the BOOK
  { id: "b_booktab", part: "the WORKBENCH: the BOOK", text: "the BOOK has every code you can build, and what you're missing.", act: "tap BOOK" },
  { id: "b_pin", text: "there's PURGE. you have its letters: ready. pin it and it shows up over the keyboard.", act: "tap PIN" },
  // the WORKBENCH: BUILD
  { id: "b_buildtab", part: "the WORKBENCH: BUILD", text: "", act: "tap BUILD" },
  { id: "b_pinned", text: "your pin. the letters you have are lit up. the ones you're missing would be pink." },
  { id: "b_wild", text: "see that * on the SPECIAL row, over the keys? it fits any letter. save it for one you're short of." },
  { id: "b_type", text: "spell it on the keyboard. DEL takes one back.", act: "type P R G" },
  { id: "b_build", text: "", act: "hit ENTER" },
  // the WORKBENCH: the LOCKER
  { id: "b_locker", part: "the WORKBENCH: the LOCKER", text: "built. it went up to the LOCKER." },
  { id: "b_lockertab", text: "", act: "tap LOCKER" },
  { id: "b_take", text: "the LOCKER keeps 5 things between runs. take one out when you want it on your belt.", act: "TAKE the PURGE", arrow: false },
  { id: "b_store", text: "STORE puts things in it for later. COMPS is every component you've banked." },
  { id: "b_bye", text: "that's the bench. shred what you don't need, build what you do.\n\nhere's a few components for your trouble. your own stuff's back." },
  // the deck: power
  { id: "d_hello", part: "the deck: power", text: "your deck, kid. it's like the ICE you breach, only this one's yours, and it lasts: run after run, like what you buy with REP.\n\nthis is a practice one. yours stays as it is." },
  { id: "d_nopower", text: "FIRST AID is slotted, but it's dead. see that red bar? no power." },
  { id: "d_bar", text: "", act: "tap the red bar" },
  { id: "d_psu", text: "the PSU socket. a cell goes here, and the cell powers everything else.", act: "slot a cell in the PSU" },
  { id: "d_power", text: "great. now we've got power. FIRST AID's lit up." },
  { id: "d_pwr", text: "up here: the power your chips use, out of what your cell gives. some chips need more than others. better cells give more." },
  // the deck: chips
  { id: "d_find", part: "the deck: chips", text: "you find chips on runs: caches, markets, the pier, anywhere you get rewards. you can build them at a WORKBENCH too, or rip them off rivals.\n\nyou carry them on your belt. cash out to keep them. die and they're gone." },
  { id: "d_slot", text: "your turn. a chip only fits its own kind of socket: TRUST FUND is a BOOT chip, so it goes in a BOOT socket. BT2.", act: "slot TRUST FUND" },
  { id: "d_red", text: "chips go on in the order you slot them. run out of power and the last ones in go red: they don't run." },
  // the deck: the rest
  { id: "d_slots", part: "the deck: the rest", text: "SLOTS shows your deck: its sockets, and what's in them." },
  { id: "d_chips", text: "CHIPS lists every chip you own. slot one from there too." },
  { id: "d_mk", text: "the deck grows. buy its upgrades for REP on THE BOARD, or right here on the deck: mk III at ELITE, mk IV at SYSOP. each one opens more sockets." },
  { id: "d_bye", text: "that's your deck. you can only change it between runs, so what you slot is what you've got the whole run.\n\nthere are rarer, stronger chips out there. go find them." },
  // the deck: SNEAKERNET (DIALUP)
  { id: "s_hello", part: "the deck: SNEAKERNET (DIALUP)", text: "your deck's got my backdoor in it now. SNEAKERNET. let me show you around." },
  { id: "s_slot", text: "", act: "tap SNEAKERNET" },
  { id: "s_tree", text: "SKILL TREE opens THE DRUM: five trees of skills, bought with REP. let's go in.", act: "tap SKILL TREE" },
  { id: "s_drum", text: "this is THE DRUM. a tree on every face. the names up top are the other four." },
  { id: "s_turn", text: "", act: "drag sideways: turn it" },
  { id: "s_themes", text: "every tree has a theme. its card, down here, says what it's for. pick the ones that fit how you sneak." },
  { id: "s_skills", text: "skills are passive. every one you own is on in every sneak, whatever kit you take in." },
  { id: "s_augs", text: "augments are the big ones. a kit comes with one. build your own, CUSTOM, and you pick two." },
  { id: "s_term", text: "some skills teach you new commands at a TERMINAL. read the card before you buy." },
  { id: "s_totools", text: "", act: "tap TOOLS" },
  { id: "s_tools", text: "the tools. you don't buy these: buy skills in a tree and its tools unlock." },
  { id: "s_back", text: "", act: "tap BACK" },
  { id: "s_bye", text: "that's my backdoor. go spend some REP. i'll be on the line." },
];
