// ---------------- SNEAKERNET tree: the five skill trees, to read (the merge's step 7, Greg 2026-11-28) ----------------
// Each tree as it is in the game's data (dist/sneakernet/data/trees.js, chips.js, items.js): its root, its two branches
// of three, its capstone, each node with its cost; under it, the tools its first and second buys unlock, and the tools
// everyone has. Click a node or a tool for what it does: a node's text, kind, row, cost and needs (a row 3 buy: LVL 2
// for the tree's tools); a tool's LVL 1 and LVL 2. Read-only, in the skill tree's own colors (SNK.TREE_PAL, drum.js).
(() => {
  'use strict';
  const { $, esc } = NEON_ED;
  if (typeof SNK === 'undefined' || !SNK.TREES || !SNK.CHIPS || !SNK.ITEMS) { $('#tDetail').textContent = "Couldn't load ../dist/sneakernet/data/."; return; }
  const TREES = SNK.TREES, CH = SNK.CHIPS, IT = SNK.ITEMS, PK = SNK.PACK_INFO || {}, COST = SNK.TIER_COST || [], PAL = SNK.TREE_PAL || {};
  const col = k => PAL[(SNK.TREE_COLS || [])[k]] || '#a9bdb7';
  const ROW = ['ROOT', 'ROW 1', 'ROW 2', 'ROW 3', 'CAPSTONE'];
  // a node: its tree, row, needs, kind (skill, augment, TERMINAL commands), cost, name and text
  const NODE = {};
  TREES.forEach((t, k) => {
    NODE[t.root] = { k, tier: 0, needs: [] };
    for (const B of [t.L, t.R]) B.forEach((id, i) => { NODE[id] = { k, tier: i + 1, needs: [i ? B[i - 1] : t.root] }; });
    NODE[t.cap] = { k, tier: 4, needs: [t.L[2], t.R[2]] };
  });
  for (const [id, n] of Object.entries(NODE)) {
    n.id = id; n.pack = !!PK[id]; n.kind = n.pack ? 'term' : n.tier === 2 || n.tier === 4 ? 'aug' : 'skill';   // (as sneakernet.js NODES: rows 2 and the capstone are augments)
    n.cost = COST[n.tier]; n.name = n.pack ? PK[id][0] : CH[id][0]; n.text = n.pack ? PK[id][1] : CH[id][4]; n.short = n.pack ? '' : CH[id][6];
  }
  const KIND = { skill: ['SKILL', 'always on, in every run.', '[]'], aug: ['AUGMENT', 'goes in a loadout: a kit lends one, CUSTOM takes two.', '{}'], term: ['COMMANDS', 'unlocks TERMINAL commands: they show at a TERMINAL.', '()'] };
  const treeOfTool = key => TREES.findIndex(t => t.tools.includes(key) || t.tools2.includes(key));
  const nm = key => IT[key] ? IT[key].name : key;
  let pick = null;
  // ---------- the trees ----------
  const chip = id => { const n = NODE[id], br = KIND[n.kind][2], c = col(n.k);
    return `<button class="tn ${n.kind}${pick === id ? ' on' : ''}" data-node="${esc(id)}" style="--c:${c}"><b>${br[0]}${esc(n.name)}${br[1]}</b><i>${n.cost} REP</i></button>`; };
  const tool = key => `<button class="tt${pick === 'tool:' + key ? ' on' : ''}" data-tool="${esc(key)}">${esc(nm(key))}${IT[key] && IT[key].loud ? ' <em>LOUD</em>' : ''}</button>`;
  function render() {
    $('#tTrees').innerHTML = TREES.map((t, k) => {
      const ids = [t.root, ...t.L, ...t.R, t.cap], total = ids.reduce((a, id) => a + NODE[id].cost, 0);
      return `<div class="tcard" style="--c:${col(k)}">
        <div class="thead"><pre>${esc((t.icon || []).join('\n'))}</pre><div><b>${esc(t.name)}</b><span>${esc(t.about || '')}</span><span class="dim">8 nodes · ${total} REP for all</span></div></div>
        <div class="tgrid">${chip(t.root)}${[0, 1, 2].map(i => chip(t.L[i]) + chip(t.R[i])).join('')}${chip(t.cap)}</div>
        <div class="ttools"><span class="dim">a first buy:</span> ${t.tools.map(tool).join(' ')}<br><span class="dim">a second buy:</span> ${t.tools2.map(tool).join(' ')}<br><span class="dim">a row 3 buy:</span> LVL 2 for all of them</div>
      </div>`;
    }).join('') + `<div class="tcard every"><div class="thead"><div><b>EVERYONE</b><span>every run, from the start, whatever you own.</span></div></div>
      <div class="ttools">${(SNK.EVERYONE_TOOLS || []).map(tool).join(' ')}<br><span class="dim">LVL 2: your first row 3 buy, in any tree</span></div></div>`;
    detail();
  }
  // ---------- what you clicked ----------
  function detail() {
    const D = $('#tDetail');
    if (!pick) { D.innerHTML = '<p class="dim">click a node or a tool to see what it does.</p>'; return; }
    if (pick.startsWith('tool:')) {
      const key = pick.slice(5), it = IT[key], k = treeOfTool(key), t = TREES[k], every = (SNK.EVERYONE_TOOLS || []).includes(key);
      const from = every ? 'everyone has it, from the start' : t.tools.includes(key) ? 'your first buy in ' + t.name : 'your second buy in ' + t.name;
      const lv2From = every ? 'your first row 3 buy, in any tree' : 'a row 3 buy in ' + t.name + ' (' + NODE[t.L[2]].name + ' or ' + NODE[t.R[2]].name + ')';
      D.innerHTML = `<h3 style="color:${every ? 'inherit' : col(k)}">${esc(it.name)} <small>TOOL · ${esc(it.rarity || '')} · x${it.stack || 1} a slot${it.loud ? ' · LOUD' : ''}</small></h3>
        <p class="dim">unlocked by ${esc(from)}.</p>
        <div class="lv"><b>LVL 1</b><p>${esc(it.desc)}</p></div>
        <div class="lv"><b>LVL 2</b><p>${it.lv2 && it.lv2.more ? esc(it.lv2.more) : '<span class="dim">no LVL 2.</span>'}</p><p class="dim">from ${esc(lv2From)}.</p></div>`;
      return;
    }
    const n = NODE[pick], t = TREES[n.k], K = KIND[n.kind];
    const ups = n.tier === 3 ? `<div class="lv"><b>LVL 2</b><p>a row 3 buy: every ${esc(t.name)} tool goes up to LVL 2 (${[...t.tools, ...t.tools2].map(nm).join(', ')}). your first one in any tree also levels FLARE, NOISE and MED KIT.</p></div>` : '';
    const opens = n.tier === 0 ? `<p class="dim">your first buy in ${esc(t.name)}: it unlocks ${t.tools.map(nm).join(', ')}.</p>` : n.tier === 1 ? `<p class="dim">your second buy in ${esc(t.name)} unlocks ${t.tools2.map(nm).join(', ')}.</p>` : '';
    D.innerHTML = `<h3 style="color:${col(n.k)}">${esc(n.name)} <small>${K[0]} · ${ROW[n.tier]} of ${esc(t.name)} · ${n.cost} REP</small></h3>
      <p>${esc(n.text)}</p>${n.short ? `<p class="dim">in short: ${esc(n.short)}</p>` : ''}
      <p class="dim">${esc(K[1])}</p>
      <p class="dim">${n.needs.length ? 'needs ' + n.needs.map(x => esc(NODE[x].name)).join(' + ') : 'the root: needs nothing'}.</p>${opens}${ups}`;
  }
  $('#tTrees').addEventListener('click', e => { const b = e.target.closest('button[data-node], button[data-tool]'); if (!b) return; pick = b.dataset.node || 'tool:' + b.dataset.tool; render(); });
  render();
  window.NEON_ED.snkTree = { NODE, pick: v => { pick = v; render(); } };   // (for a check)
})();
