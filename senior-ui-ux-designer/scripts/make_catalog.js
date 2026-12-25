#!/usr/bin/env node
/* Rewrites references/library.md from assets/studio/catalog.js and the code.
 *   node scripts/make_catalog.js      run it after adding or renaming an item */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), lib = f => fs.readFileSync(path.join(root, 'assets/studio', f), 'utf8');
global.window = global; require(path.join(root, 'assets/studio/catalog.js'));
const opts = {};
for (const f of ['text', 'motion', 'components', 'micro', 'scene3d.src']) for (const part of lib(f + '.js').split(/\n(?=\s*(?:S\.reg|mk|rail|gallery)\()/)) {
  const head = part.match(/^\s*(?:S\.reg|mk|rail|gallery)\((\[[^\]]+\]|'[^']+')/); if (!head) continue;
  const names = [...head[1].matchAll(/'([^']+)'/g)].map(m => m[1]), o = [...new Set([...part.split(/\n(?:\s*(?:function|var|S\.items|S\.scenes|const) |\}\);\n)/)[0].matchAll(/\bo\.(\w+)/g)].map(m => m[1]))];
  names.forEach(n => { opts[n] = [...new Set([...(opts[n] || []), ...o])]; });
}
Object.assign(opts, { 'crystallized-ball': opts['crystal-ball'] });
for (const n of ['liquid-drag', 'circular-carousel', 'depth-carousel', 'flex-carousel']) opts[n] = ['auto'];
for (const n of ['split-flap', 'rotating-text']) opts[n] = ['phrases', ...(opts[n] || [])];
for (const n of ['dither-veil', 'halftone-reveal']) opts[n] = ['ink', 'paper', 'fade', 'idle'];
for (const n of ['neon-logo', 'electric-logo', 'elastic-mesh']) opts[n] = ['color', 'core'];
for (const n of ['pixel-swap', 'pixel-transition']) opts[n] = ['color', 'cells', 'duration', 'auto'];
for (const n of ['text-pressure', 'variable-proximity']) opts[n] = ['radius'];
for (const n of ['tilted-card', 'holo-card', 'profile-card', 'reflective-card']) opts[n] = ['max'];
for (const n of ['circular-gallery', 'infinite-spiral', 'dome-gallery', 'infinite-menu']) opts[n] = [];
opts['flying-posters'] = ['scroll'];
Object.assign(opts, { 'hero-object': ['shape', 'material', 'color', 'spin', 'scroll', 'tilt', 'distance', 'rim'], 'text-3d': ['color', 'depth', 'layers'], 'model-viewer': ['src', 'color', 'spin', 'angle', 'label'], 'fluid-glass': ['word', 'color', 'ink', 'paper'], 'crystallized-ball': ['color', 'count'], lanyard: ['name', 'role', 'color', 'ink', 'strap'] });
const title = { text: ['Text', 'text.js'], animation: ['Animations', 'motion.js'], component: ['Components', 'components.js'], '3d': ['3D scenes', 'scene3d.js, built on Three.js'], micro: ['Micro-interactions', 'components.js and micro.js'], background: ['Backgrounds', 'backgrounds.js'] };
const total = Object.values(CATALOG).reduce((a, l) => a + l.length, 0);
let out = `# The studio library\n\n${total} items, each called by name. This file is written by \`scripts/make_catalog.js\`. Don't read it all: search it for the name, the trade or the look (\`grep -i "food" references/library.md\`).\n\nEvery item needs \`core.js\` and \`studio.css\`, plus the file named under its heading. "Ask" marks a look that \`avoid.md\` bans by default: use it only when the client picked it, and pass its name to \`check.py --allow\`.\n\n\`\`\`html\n<h1 data-studio="split-flap" data-opts='{"phrases":["Pune","Goa"]}'>Pune</h1>\n<div class="hero" data-studio="topography" data-opts='{"colors":["#ffffff","#1746d1","#e4572e","#101418"]}'>...</div>\n\`\`\`\n\n\`Studio.apply(element, name, options)\` does the same from a script and returns a control with \`stop()\`. Controls send a \`change\` event with the new value in \`event.detail\`.\n`;
for (const g in CATALOG) {
  out += `\n## ${title[g][0]} (${CATALOG[g].length})\n\nFile: ${title[g][1]}.` + (g === 'background' ? ' All take `colors` (ground first, then three more), `speed` and `quality` (0.3 to 1). On a light ground, light effects turn into ink by themselves. `grid-distortion` is under Animations.' : g === 'text' ? ' Put them on the element that holds the words; the words stay in the HTML.' : g === '3d' ? ' Read `building.md` first.' : '') + `\n\n| Name | What it does | Suits | ${g === 'background' ? '' : 'Options | '}Ask |\n|---|---|---|${g === 'background' ? '' : '---|'}---|\n`;
  for (const [n, what, where, , , flag] of CATALOG[g]) out += `| \`${n}\` | ${what} | ${where} | ${g === 'background' ? '' : ((opts[n] || []).map(x => '`' + x + '`').join(', ') || '') + ' | '}${/ask/.test(flag || '') ? 'Ask' : ''} |\n`;
}
fs.writeFileSync(path.join(root, 'references/library.md'), out); console.log(total + ' items written');
