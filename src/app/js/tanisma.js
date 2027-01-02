// Getting to know somebody who starts from nothing: forty questions with the balance of the paper, in four steps that can be taken on different days.
// Which questions were chosen is kept (N.tn); a step is done when each of its questions has an answer, however it was answered.
import { N, save, dayNo } from './store.js';
import { draw, drawOrder, loadBank, getQ } from './data.js';
import { ic, act, toast } from './ui.js';
import { start } from './quiz.js';
import { mapReady } from './spots.js';
export const STEPS = [['Kelime ve dilbilgisi', 10], ['Cloze ve cümle tamamlama', 15], ['İki paragraf', 22], ['Çeviri, anlam ve akış', 18]];
export function status() {
  if (!N.tn) return { i: 0, done: 0, left: null };
  const got = new Set(N.ev.map(e => e[3])), left = N.tn.map(s => s.filter(id => !got.has(id) && !N.flags[id])), i = left.findIndex(l => l.length);
  return { i, left, done: left.filter(l => !l.length).length };
}
// Offered to somebody who has no past to go by, until the map can be drawn; once begun it stays until it is finished.
export const wanted = () => { const s = status(); return s.i >= 0 && !mapReady() && (!!N.tn || !N.old && !Object.keys(N.prior).length); };
// On the closed map it is offered to anybody: old results say little about the exam of today.
export const possible = () => status().i >= 0 && !mapReady();
export const touchedToday = () => { if (!N.tn) return false; const s = new Set(N.tn.flat()), t = dayNo(); return N.ev.some(e => s.has(e[3]) && dayNo(e[0]) === t); };
async function make() {
  await loadBank(); const ids = l => l.map(q => q.id), pick = (l, at) => at.map(i => l[i]).filter(Boolean), d = (k, n) => draw(k, n, 'mix', 0, true);
  // the tour is at the level of the exam, where nearly every question is a hard one: of the single questions twice as many are drawn and the hard ones taken first (texts stay whole)
  const hard = async (k, n) => { const l = await d(k, n * 2); return [...l.filter(q => q.d === 3), ...l.filter(q => q.d !== 3)].slice(0, n); };
  // of reading texts four times as many are drawn (with two to choose from, an easy text got in now and then), and whole texts are taken, those with the most hard questions first
  const texts = async (k, n) => { const g = {}; (await d(k, n * 4)).forEach(q => (g[q.pk] = g[q.pk] || []).push(q)); const share = l => l.filter(q => q.d === 3).length / l.length, out = []; for (const l of Object.values(g).sort((a, b) => share(b) - share(a))) if (out.length < n) out.push(...l); return out; };
  const voc = pick(await drawOrder('voc'), [0, 2, 4]), gra = pick(await drawOrder('gra'), [0, 3, 5, 6, 9]);
  const steps = [ids([...voc, ...gra, ...await hard('dia', 2)]), ids([...await texts('clo', 5), ...await hard('com', 5)]), ids(await texts('rea', 10)), ids([...await hard('tra', 3), ...await hard('res', 2), ...await hard('par', 2), ...await hard('irr', 3)])];
  const all = new Set(steps.flat()); // the map needs forty
  if (all.size < 40) for (const q of await d('com', 12)) if (all.size < 40 && !all.has(q.id)) { all.add(q.id); steps[3].push(q.id); }
  N.tn = steps; save();
}
export async function meet(onDone) {
  if (!N.tn) await make(); else await loadBank();
  const s = status(); if (s.i < 0) return onDone(true);
  const qs = await Promise.all(s.left[s.i].map(getQ)), gone = s.left[s.i].filter((id, k) => !qs[k]); if (gone.length) { N.tn[s.i] = N.tn[s.i].filter(id => !gone.includes(id)); save(); return meet(onDone); } // a question that was taken out since
  start(`Tanışma ${s.i + 1} / 4`, qs, () => onDone(status().i < 0), 'tn');
}
export function card() {
  if (!wanted()) return ''; const s = status(), [name, min] = STEPS[s.i], part = s.left && s.left[s.i].length < N.tn[s.i].length;
  return `<section class="tn"><h2>Seni tanıyayım</h2><p>4 kısa adım, 40 soru. Bitince nerede puan kaçırdığın haritada görünür, günlük planın da sana göre kurulur.</p><ol class="tnd" aria-label="4 adımın ${s.done} tanesi bitti">${STEPS.map((x, i) => `<li class="${s.left && !s.left[i].length ? 'f' : i === s.i ? 'now' : ''}">${s.left && !s.left[i].length ? ic('check') : i + 1}</li>`).join('')}</ol><button class="b1 fw" data-a="tn">${part ? 'Devam et' : `${s.i + 1}. adımı başlat`}: ${name}</button><p class="dim">Yaklaşık ${min} dakika${part ? `, ${s.left[s.i].length} soru kaldı` : ''}. Her adımı başka bir gün de yapabilirsin.</p></section>`;
}
