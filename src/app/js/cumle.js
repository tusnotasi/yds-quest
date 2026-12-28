// A reading text taken apart after its questions: each sentence opens its Turkish on a tap, the one that held an answer is marked. Hard ones come back:
// those the person marks, and by themselves those that answered a question which went wrong. Their days are kept with the other cards (N.dk, ids "c:<question>.<sentence>").
import { getHalf, saveHalf, dropHalf } from './half.js';
import { N, save, dayKey, dayNo } from './store.js';
import { BANK, CEV, STEP, loadBank, loadCev } from './data.js';
import { $, esc, ic, act, sheet, buzz, paint, bar, barMark, toast, awake, ring, burst, combo, fin, planDone } from './ui.js';
// The same cut as tools/split.js, which the translations were written against.
export const split = t => String(t).replace(/\n+/g, ' ').split(/(?<=[.!?]|[.!?]["”’'])\s+(?=[\p{Lu}0-9"“‘'])/u).map(s => s.trim()).filter(Boolean);
export const textOf = q => { const p = q && q.sec === 'rea' && /^B\d+$/.test(q.pk) && +q.pk.slice(1); return p !== false && CEV && CEV[p] && CEV[p].length === split(q.passage).length ? p : null; };
const norm = t => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').toLowerCase();
// Which sentences the explanations of these questions quote.
function hits(s, qs) {
  const low = s.map(norm), hit = new Set();
  for (const x of qs) for (const m of String(x.why || '').matchAll(/"([^"]+)"/g)) for (const part of m[1].replace(/\*\*/g, '').split(/\s*\.\.\.\s*/)) { const t = norm(part.trim()), i = t.length > 7 ? low.findIndex(l => l.includes(t)) : -1; if (i >= 0) hit.add(i); }
  return hit;
}
// One card a sentence, whichever question of the text it came from.
const idOf = (p, i) => `c:${BANK.items.find(b => b.c === 'rea' && b.p === p).id}.${i}`;
function keep(id) { if (!N.dk[id] || N.dk[id][0] > 0) N.dk[id] = [0, dayNo() + 2, Date.now()]; }
// After a wrong answer: the sentences that held the answer, asked again in two days. Says how many.
export function missedText(q) {
  const p = textOf(q); if (p == null) return 0; const l = [...hits(split(q.passage), [q])].slice(0, 2); l.forEach(i => keep(idOf(p, i))); return l.length;
}
const mine = () => Object.entries(N.dk).filter(([id]) => id[0] === 'c');
export const sentenceAll = () => mine().length;
export const sentenceDue = () => mine().filter(([, v]) => v[1] <= dayNo()).length;
let V = null;
// qs: the questions of this text that were just answered
export function openText(qs) {
  const q = qs[0], p = textOf(q); if (p == null) return; const s = split(q.passage), hit = hits(s, qs); V = { s, tr: CEV[p], p };
  sheet(`<h2>Cümle cümle</h2><p class="dim">Önce cümleyi kendin çözmeye çalış, sonra dokunup Türkçesine bak.${hit.size ? ' İşaretli cümlelerde cevap vardı.' : ''}</p><ol class="cvl">${s.map((x, i) => `<li${hit.has(i) ? ' class="cva"' : ''}><button data-a="cvt|${i}" aria-expanded="false"><span lang="en">${esc(x)}</span></button><div hidden><p>${esc(V.tr[i])}</p><button class="lnk" data-a="cvk|${i}" ${N.dk[idOf(p, i)] ? 'disabled' : ''}>${N.dk[idOf(p, i)] ? 'Yeniden sorulacak' : 'Zorlandım, sonra yine sor'}</button></div></li>`).join('')}</ol><div class="row"><button class="b1" data-a="close">Kapat</button></div>`, 'big');
}
act.cvt = (i, b) => { const box = b.nextElementSibling; box.hidden = !box.hidden; b.setAttribute('aria-expanded', !box.hidden); buzz(); };
act.cvk = (i, b) => { N.notes.unshift({ d: Date.now(), t: 'Paragraf cümlesi', x: `${V.s[+i]}\n\n${V.tr[+i]}` }); keep(idOf(V.p, +i)); save(); b.disabled = true; b.textContent = 'Yeniden sorulacak'; buzz(); };
// ---- asking them again: the English first, the Turkish on demand, the person says whether it was understood
let G = null;
export async function sentences(onDone, key) {
  await Promise.all([loadBank(), loadCev()]);
  const card = (id) => { const [q, i] = id.slice(2).split('.'), b = BANK.by.get(q), s = b && b.p != null && split(BANK.passages[b.p])[+i], tr = s && CEV[b.p] && CEV[b.p][+i]; return tr ? { id, s, tr, t: (BANK.titles && BANK.titles[q] || [])[1] } : null; };
  const h = getHalf('c');
  if (h) { const q = h.s.q.map(([id, again]) => { const c = card(id); return c && { ...c, ...(again ? { again } : {}) }; }); if (q.every(Boolean) && h.n < q.length) { G = { q, i: h.n, ok: h.s.ok, n: h.s.n, bad: h.s.bad.map(card).filter(Boolean), onDone, key: key || h.s.key || undefined }; awake(true); ask(); return toast(`Kaldığın yerden: ${G.i + 1} / ${q.length}`); } dropHalf('c'); }
  const q = mine().filter(([, v]) => v[1] <= dayNo()).sort((a, b) => a[1][1] - b[1][1]).map(([id]) => card(id)).filter(Boolean).slice(0, 8);
  if (!q.length) return toast('Bugün bekleyen cümle yok'); G = { q, i: 0, ok: 0, n: q.length, bad: [], onDone, key }; awake(true); ask();
}
function ask(open) {
  const c = G.q[G.i];
  paint(`${bar('cxit', G.q, G.i, 'rea')}<main class="drill zc"><div class="dtop" data-n="${Math.min(2, G.q.length - G.i - 1)}"><p class="src"><b>Zor cümle</b>${c.t ? `<span>${esc(c.t)}</span>` : ''}</p><p class="dq en${c.s.length > 90 ? ' lg' : ''}${c.s.length > 190 ? ' dxl' : ''}" lang="en">${esc(c.s)}</p>${open ? `<p class="ztr">${esc(c.tr)}</p>` : '<p class="dm">Anlamını kafanda kur, sonra bak.</p>'}</div></main><footer class="wnav">${open ? '<button class="b2 no" data-a="cg|0">Anlamamıştım</button><button class="b1" data-a="cg|1">Anlamıştım</button>' : '<button class="b1" data-a="copen">Türkçesini göster</button>'}</footer>`, 'run', open ? 'flip' : 'next');
  document.body.dataset.sec = 'rea';
}
act.copen = () => { buzz(); ask(1); };
act.cg = g => {
  if (!G) return; const ok = g === '1', c = G.q[G.i]; buzz(ok ? 1 : 2); combo(ok); barMark(G.i, ok);
  if (!c.again) { const b = ok ? Math.min(6, (N.dk[c.id] || [0])[0] + 1) : 0; N.dk[c.id] = [b, dayNo() + (ok ? STEP[b] : 1), Date.now()]; const k = dayKey(), d = N.days[k] = N.days[k] || [0, 0, 0, 0]; d[3]++; if (ok) G.ok++; else { G.bad.push(c); G.q.push({ ...c, again: 1 }); } save(); }
  G.i++; if (G.i < G.q.length) { saveHalf('c', 'Zor cümleler', G.i, G.q.length, { q: G.q.map(x => [x.id, x.again || 0]), ok: G.ok, n: G.n, bad: G.bad.map(x => x.id), key: G.key || null }); ask(); } else end();
};
act.cxit = () => { awake(false); const d = G.onDone; G = null; d(); };
function end() {
  awake(false); const d = G; G = null; dropHalf('c'); if (d.key && N.plan) { N.plan.done[d.key] = 1; save(); } const p = d.ok / d.n, all = planDone(d.key);
  paint(`<main class="end"><header class="hd ar">${all || p >= .9 ? burst() : ''}<p class="kick">Zor cümleler</p>${ring(p, '%' + Math.round(p * 100), `data-up="${Math.round(p * 100)}" data-pre="%"`)}<h1>${d.ok} / ${d.n} anladın</h1><p class="lead">${all ? 'Bugünün planı da bitti. ' : ''}${d.bad.length ? 'Anlamadıkların yarın yeniden gelecek.' : 'Anladıkların giderek seyrekleşecek.'}</p></header><div class="page">${d.bad.length ? `<h2>Yarın tekrar</h2><ul class="zl">${d.bad.map(c => `<li><p lang="en">${esc(c.s)}</p><p>${esc(c.tr)}</p></li>`).join('')}</ul>` : ''}</div>${fin('cdone', d.key)}</main>`, 'plain'); document.body.dataset.sec = 'rea'; act.cdone = () => d.onDone();
}
