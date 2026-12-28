// A reading text taken apart after its questions: each sentence opens its Turkish on a tap, the one that held an answer is marked, a hard one goes to the notebook.
import { N, save } from './store.js';
import { BANK, CEV } from './data.js';
import { $, esc, act, sheet, buzz } from './ui.js';
// The same cut as tools/split.js, which the translations were written against.
export const split = t => String(t).replace(/\n+/g, ' ').split(/(?<=[.!?]|[.!?]["”’'])\s+(?=[\p{Lu}0-9"“‘'])/u).map(s => s.trim()).filter(Boolean);
export const textOf = q => { const p = q && q.sec === 'rea' && /^B\d+$/.test(q.pk) && +q.pk.slice(1); return p !== false && CEV && CEV[p] && CEV[p].length === split(q.passage).length ? p : null; };
const norm = t => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').toLowerCase();
let V = null;
// qs: the questions of this text that were just answered
export function openText(qs) {
  const q = qs[0], p = textOf(q); if (p == null) return; const s = split(q.passage), low = s.map(norm);
  const quoted = qs.flatMap(x => [...String(x.why || '').matchAll(/"([^"]+)"/g)].flatMap(m => m[1].replace(/\*\*/g, '').split(/\s*\.\.\.\s*/))).map(t => norm(t.trim())).filter(t => t.length > 7);
  const hit = new Set(); quoted.forEach(t => { const i = low.findIndex(l => l.includes(t)); if (i >= 0) hit.add(i); }); V = { s, tr: CEV[p] };
  sheet(`<h2>Cümle cümle</h2><p class="dim">Önce cümleyi kendin çözmeye çalış, sonra dokunup Türkçesine bak.${hit.size ? ' İşaretli cümlelerde cevap vardı.' : ''}</p><ol class="cvl">${s.map((x, i) => `<li${hit.has(i) ? ' class="cva"' : ''}><button data-a="cvt|${i}" aria-expanded="false"><span lang="en">${esc(x)}</span></button><div hidden><p>${esc(V.tr[i])}</p><button class="lnk" data-a="cvk|${i}">Zorlandım, deftere ekle</button></div></li>`).join('')}</ol><div class="row"><button class="b1" data-a="close">Kapat</button></div>`, 'big');
}
act.cvt = (i, b) => { const box = b.nextElementSibling; box.hidden = !box.hidden; b.setAttribute('aria-expanded', !box.hidden); buzz(); };
act.cvk = (i, b) => { N.notes.unshift({ d: Date.now(), t: 'Paragraf cümlesi', x: `${V.s[+i]}\n\n${V.tr[+i]}` }); save(); b.disabled = true; b.textContent = 'Defterde'; buzz(); };
