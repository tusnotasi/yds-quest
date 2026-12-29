// Word parts: a word cut into its prefix, root and ending, each with its meaning. Used by the word lessons, after a word card and in the dictionary.
import { GUIDE } from './data.js';
import { esc } from './ui.js';
import { N } from './store.js';

const data = () => (GUIDE && GUIDE.parca) || { p: {}, g: [] };
export const partGroups = () => data().g;
export const piece = k => k.split('~')[0]; // "in~" and "in" are spelt alike but mean different things
export const partInfo = k => data().p[k] || ['kok', ''];
let MAP = null;
export function cut(word) {
  if (!MAP || !MAP.size) { MAP = new Map(); for (const g of data().g) for (const [w, keys, gloss] of g.w) MAP.set(w, { k: keys.split(' '), gloss }); }
  return MAP.get(word) || null;
}
// The blocks in a row. Closed blocks keep their meaning hidden but not their room; with an action each one opens when touched.
export const blocks = (keys, open = true, act = '') => `<div class="pk">${keys.map((k, j) => { const [role, m] = partInfo(k), tag = act ? 'button' : 'span'; return `<${tag}${act ? ` data-a="${act}|${j}" aria-label="${esc(piece(k))}: anlamını göster"` : ''} class="pk-${role}${open ? ' on' : ''}" style="--i:${j}"><b lang="en">${esc(piece(k))}</b><small>${esc(m)}</small></${tag}>`; }).join('')}</div>`;
// the hook one wrote for a word in the clinic, shown wherever the word is answered
export const mineHTML = id => { const t = (N.mn[id] || [''])[0]; return t ? `<p class="knk-mine"><span>Senin ipucun</span> ${esc(t)}</p>` : ''; };
export const partsHTML = w => { const c = cut(w); return c ? blocks(c.k) : ''; };
