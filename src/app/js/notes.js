// The notebook: every kept question is read apart into sentence, answer, reason and wrong options, so that it can be shown short and asked again.
import { N } from './store.js';
const clean = t => String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u23E9-\u23FA\uFE0F]/gu, '').trim();
const GAP = /【_{2,}】|\[\[_{2,}\]\]|\(\d+\) ?_{2,}|_{2,}|…(?=[^…]*$)/;
// "lifting: lift: kaldırmak" says the option twice
const reason = (o, w) => { const p = w.split(':').map(x => x.trim()); if (p.length > 1 && (p[0].toLowerCase() === o.toLowerCase() || /^[A-Za-z' ]+$/.test(p[0]))) p.shift(); return p.join(': '); };
// Doubted questions whose key has been looked at again and is right.
const CHECKED = new Set(['g201', 'g47', 'r90', 's3', 'c78']);
// Old notes of a gap in a text kept the text and only the number of the gap. The sentence is taken from the text again,
// for showing; the note itself is left as it was. Nothing is done unless it is certain which gap was asked about.
function gapSentence(text, label) {
  const at = /【_{2,}】/.exec(text) || [...text.matchAll(/_{3,}/g)][parseInt(label, 10) - 1]; if (!at) return '';
  const from = Math.max(0, ...[...text.slice(0, at.index).matchAll(/[.!?]["”’]?\s+/g)].map(x => x.index + x[0].length)), end = /[.!?]["”’]?(?=\s|$)/.exec(text.slice(at.index + at[0].length));
  const out = text.slice(from, end ? at.index + at[0].length + end.index + end[0].length : text.length), i = at.index - from;
  return (out.slice(0, i) + '\u0000' + out.slice(i + at[0].length)).replace(/【?_{2,}】?/g, '…').replace('\u0000', '____').replace(/\s+…$/, ' …').trim();
}
export function parseNote(n) {
  const x = String(n.x || ''), sus = /^Şüpheli/.test(n.t);
  if (sus) { const p = x.split(' | '), a = (p.find(t => /^Doğru: /.test(t)) || '').slice(7), w = (p.find(t => /^Şıklar: /.test(t)) || '').slice(8).split(' / ').filter(Boolean); if (p[1] && a) { const [, q, c] = p[1].match(/^(.*?)\s*\[Metin: ([\s\S]+?)\]?$/) || [0, p[1], '']; return { d: n.d, sus, seen: CHECKED.has(p[0].trim()), ctx: c, s: q.replace(/-{3,}/, '___'), a, why: '', w: w.map(o => ({ o, r: '' })) }; } }
  const m = x.match(/^([\s\S]*?)\n(?:✅ ?|Cevap: )([^\n]+)(?:\n+([\s\S]*))?$/); if (!m) return { d: n.d, free: 1, t: clean(n.t), x: clean(x.startsWith(n.t) ? x.slice(n.t.length) : x) };
  let s = m[1].trim(), ctx = ''; const rest = (m[3] || '').split('\n'), w = [], why = [];
  for (const l of rest) { const t = l.match(/^✗ ([^:]+): ?(.*)$/); if (t) w.push({ o: t[1].trim(), r: reason(t[1].trim(), t[2]) }); else if (l.trim()) why.push(l.trim()); }
  const b = s.match(/^([\s\S]+)\n+(Blank \d+|\d+ numaralı boşluk)$/); if (b) { ctx = b[1].trim(); s = b[2].replace(/^Blank (\d+)$/, '$1. boşluk').replace(/^(\d+) numaralı boşluk$/, '$1. boşluk'); if (!/[.!?…"”]$/.test(ctx)) ctx += ' …';
    const one = gapSentence(ctx, s); if (one) { s = one; ctx = ''; } }
  const a = m[2].trim(); if (n.o) for (const o of n.o) if (o !== a && !w.some(y => y.o === o)) w.push({ o, r: '' });
  return { d: n.d, s: n.s || s, ctx, a, why: why.join(' '), w };
}
export const notes = () => N.notes.map(parseNote);
// Which of them can be asked on a card: one sentence with one gap, options short enough for one line or two.
export const noteCards = () => notes().filter((n, i, l) => l.findIndex(m => m.s === n.s) === i).filter(n => !n.free && !n.ctx && n.w.length >= 3 && n.s.length <= 230 && (n.s.match(/_{2,}/g) || []).length === 1 && [n.a, ...n.w.map(w => w.o)].every(o => o.length <= 58)).map(n => ({ id: 'n:' + n.d, k: 'not', s: n.s.replace(/【_{2,}】|\[\[_{2,}\]\]|\(\d+\) ?_{2,}|_{2,}/, '~').replace(/\s*\n\s*/g, ' '), a: n.a, d: n.w.slice(0, 4).map(w => w.o), m: '', y: n.why, r: Object.fromEntries(n.w.map(w => [w.o, w.r])) }));
// The sentence with its answer in place.
export const filled = (n, esc, tag) => { const h = esc(n.s), g = h.match(/_{2,}/g) || [], p = n.a.split(/ ?(?:\/|\.\.\.|…) ?/); if (g.length > 1 && g.length === p.length) { let i = 0; return h.replace(/_{2,}/g, () => tag(esc(p[i++]))); } return GAP.test(h) ? h.replace(GAP, tag(esc(n.a))) : `${h} ${tag(esc(n.a))}`; };
// What is kept of a new question: for a gap in a text the sentence around it, for every question its options.
export function sentenceOf(q) {
  if (!q.passage || q.sec !== 'clo') return '';
  // the gap asked about is marked [[____]] in the texts of the bank and by its number in those of the exams
  const t = q.passage, m = /\[\[____\]\]/.exec(t) || new RegExp(`\\(${q.n}\\) ?_{2,}`).exec(t); if (!m) return '';
  const a = Math.max(0, ...[...t.slice(0, m.index).matchAll(/[.!?]["”’]?\s+(?=[A-Z“"_(])/g)].map(x => x.index + x[0].length)), e = /[.!?]["”’]?(?=\s|$)/.exec(t.slice(m.index + m[0].length));
  return t.slice(a, e ? m.index + m[0].length + e.index + e[0].length : t.length).replace(m[0], '\u0000').replace(/(\(\d+\) ?)?_{2,}/g, '…').replace('\u0000', '____').trim();
}
