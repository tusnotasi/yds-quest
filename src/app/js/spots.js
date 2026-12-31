// The map of weak spots. The paper is cut into 42 spots (a grammar topic, a kind of gap, a kind of reading question ...).
// Each has the number of questions it brings in a real paper, so what matters is not how weak a spot feels but how many points leak there.
import { N, dayNo } from './store.js';
import { S, SEC, BANK, EXAMS, loadBank, firsts, estimate, isExamId, secAt, bankQ, held, ease, fitOdds, chance, lastSeen, planOrder, hasPast } from './data.js';
// id: [name, short name, questions in a paper: the average of the papers since 2019, counted by tools/units.mjs weights]
export const SPOT = {
  'voc:n': ['Kelime: isim', 'İsim', 2], 'voc:a': ['Kelime: sıfat', 'Sıfat', 1], 'voc:d': ['Kelime: zarf', 'Zarf', 1], 'voc:v': ['Kelime: fiil', 'Fiil', 1], 'voc:p': ['Phrasal verb', 'Phrasal verb', 1],
  'gra:5': ['Bağlaçlar', 'Bağlaçlar', 4.9], 'gra:7': ['Edatlar', 'Edatlar', 2], 'gra:8': ['Modal ve çıkarım', 'Modal', 1.25], 'gra:3': ['Zamanlar', 'Zamanlar', .65], 'gra:6': ['-ing mi, to V mi?', '-ing / to V', .45], 'gra:0': ['Koşul cümleleri', 'Koşul', .25], 'gra:2': ['Edilgen yapı', 'Edilgen', .25],
  'gra:d': ['Kısaltmalar', 'Kısaltmalar', .05], 'gra:b': ['Wish ve yalın fiil', 'Wish', .05], 'gra:1': ['Devrik yapı', 'Devrik yapı', .03], 'gra:4': ['İlgi cümleleri', 'İlgi cümleleri', .03], 'gra:9': ['Özne-fiil uyumu', 'Özne-fiil', .03], 'gra:a': ['Karşılaştırma', 'Karşılaştırma', .03], 'gra:c': ['İsim cümlecikleri', 'İsim cümlecikleri', .03], 'gra:e': ['Miktar sözcükleri', 'Miktar', .03],
  'clo:b': ['Cloze: bağlaç', 'Cloze bağlaç', 3.9], 'clo:k': ['Cloze: kelime', 'Cloze kelime', 2.1], 'clo:e': ['Cloze: edat', 'Cloze edat', 2], 'clo:f': ['Cloze: fiil biçimi', 'Cloze fiil', 1.9], 'clo:g': ['Cloze: zamir, miktar', 'Cloze zamir', .1],
  'com:z': ['Cümle tamamlama: zıtlık', 'Zıtlık', 5.3], 'com:n': ['Cümle tamamlama: neden, sonuç, amaç', 'Neden ve sonuç', 2.85], 'com:k': ['Cümle tamamlama: koşul', 'Koşullu cümle', 1.05], 'com:t': ['Cümle tamamlama: zaman', 'Zaman cümlesi', .5], 'com:i': ['Cümle tamamlama: devam ve cümlecik', 'Devam cümlesi', .3],
  'tra:e': ['Çeviri: İngilizceden Türkçeye', 'İng. → Türkçe', 3], 'tra:t': ['Çeviri: Türkçeden İngilizceye', 'Türkçe → İng.', 3],
  'rea:d': ['Paragraf: ayrıntı', 'Ayrıntı sorusu', 10.5], 'rea:i': ['Paragraf: çıkarım', 'Çıkarım sorusu', 5], 'rea:m': ['Paragraf: ana fikir', 'Ana fikir', 3], 'rea:v': ['Paragraf: kelime anlamı', 'Metinde kelime', .8], 'rea:n': ['Paragraf: olumsuz soru', 'Olumsuz soru', .5], 'rea:e': ['Paragraf: örnek neden verilmiş', 'Örnek sorusu', .2],
  'dia:*': ['Diyalog', 'Diyalog', 5], 'res:*': ['Yakın anlamlı cümle', 'Yakın anlam', 4], 'par:*': ['Paragraf tamamlama', 'Paragraf tamamlama', 4], 'irr:*': ['Akışı bozan cümle', 'Akışı bozan', 5]
};
const IDS = Object.keys(SPOT), HALF = 25, HOLD = 5, text = id => /^(rea|clo):/.test(id);
export const marksOf = id => { if (isExamId(id)) { const [e, n] = id.split(':'), x = EXAMS.find(z => z.id === e); return x && x.kt ? x.kt[n - 1] : ''; } const b = BANK && BANK.by.get(id); return b && b.u || ''; };
const secOf = id => isExamId(id) ? secAt(+id.split(':')[1]).k : (BANK && BANK.by.get(id) || {}).c;
// How sure one can be: what was answered there first, the last answers weighing more, held by the level of the whole section while there is little.
export function spots(until) {
  const e = estimate(until), l = {}; for (const id of IDS) l[id] = [];
  for (const v of firsts(until ? N.ev.filter(x => x[0] <= until) : N.ev)) for (const c of marksOf(v[3])) { const id = v[1] + ':' + c; if (l[id]) l[id].push(v); }
  const why = {}, open = {}; for (const id in N.er) { const s = secOf(id), x = N.er[id]; if (s) for (const c of marksOf(id)) { const k = s + ':' + c; if (x.b < 4) open[k] = (open[k] || 0) + 1; if (x.r) { why[k] = why[k] || {}; why[k][x.r] = (why[k][x.r] || 0) + 1; } } }
  const out = IDS.map(id => {
    const sec = id.slice(0, 3), v = l[id], n = v.length, ps = e.secs[sec].p, p = chance(fitOdds([[ps, HOLD, 0], ...v.map((x, i) => [x[2], .5 ** ((n - 1 - i) / HALF), ease(x)])], ps)); // as in the estimate: easier questions count for what they are
    const r = Object.entries(why[id] || {}).sort((x, y) => y[1] - x[1])[0];
    return { id, sec, w: SPOT[id][2], p, n, ok: v.reduce((t, x) => t + x[2], 0), last: v.slice(-10).map(x => x[2]), days: [...new Set(v.slice(-30).map(x => dayNo(x[0])))].slice(-4), open: open[id] || 0, why: r || null };
  });
  // the spots of a section together leak exactly what the estimate says the section leaks
  for (const s of SEC) { const g = out.filter(x => x.sec === s.k), t = g.reduce((a, x) => a + x.w * (1 - x.p), 0), f = t > 0 ? s.c * (1 - e.secs[s.k].p) / t : 0; g.forEach(x => { x.lose = x.w * (1 - x.p) * f; }); }
  return out.sort((a, b) => b.lose - a.lose);
}
export const mapReady = () => firsts().length >= 40;
export const mapLeft = () => Math.max(0, 40 - firsts().length);
// What is worth practising now: much leaks there, it rested since it was last done, there are unseen questions left; a spot about which little is known is looked into first.
export function ranked(l = spots(), now = Date.now()) {
  const seen = lastSeen(), left = {}, sec = {}; for (const v of N.ev) (sec[v[1]] = sec[v[1]] || []).push(v[0]);
  const day = dayNo(now), rest = x => { const d = (text(x.id) ? [...new Set((sec[x.sec] || []).slice(-30).map(t => dayNo(t)))] : x.days).map(t => day - t), y = d.some(t => t <= 1); return y && d.some(t => t === 2) ? .1 : y ? .35 : d.some(t => t <= 3) ? .75 : 1; }; // a text tires as a whole, whatever kind its questions are
  const usable = free(); for (const b of BANK.items) if (usable(b) && !seen[b.id]) for (const c of b.u || '') left[b.c + ':' + c] = (left[b.c + ':' + c] || 0) + 1;
  return l.map(x => ({ ...x, v: x.lose * (x.n < 4 && x.w >= 1 ? 1.25 : 1) * rest(x) * ((left[x.id] || 0) >= 4 ? 1 : .25), left: left[x.id] || 0 })).sort((a, b) => b.v - a.v);
}
const free = () => { const wait = held(); return b => !b.ret && !N.flags[b.id] && !wait(b) && !(b.id[0] === 'd' && N.ex['m' + b.id[1]]); };
// The spots of one round: at most one that needs a text, at most two of one section.
export function choose(l, n, noText) {
  const o = [], c = {}; for (const x of l) { const id = x.id || x, s = id.slice(0, 3); if (text(id) && (noText || o.some(y => text(y)))) continue; if ((c[s] || 0) > 1) continue; o.push(id); c[s] = (c[s] || 0) + 1; if (o.length === (n >= 8 ? 3 : 2) || n < 8 && text(id) && o.length === 1) break; } return o;
}
export const secsOf = (ids, n) => { const t = ids.find(text), r = ids.filter(x => x !== t), m = n - (t ? 5 : 0); return (t ? 5 * S[t.slice(0, 3)].t : 0) + (r.length ? m * r.reduce((a, x) => a + S[x.slice(0, 3)].t, 0) / r.length : 0); };
export async function drawFocus(ids, n) {
  await loadBank(); const usable = free(), seen = lastSeen(), P = Object.fromEntries(spots().map(x => [x.id, x.p])), out = [], used = new Set(), t = ids.find(text), rest = ids.filter(x => x !== t);
  const val = (b, id) => { const p = P[id], aim = p < .55 ? 1.8 : p < .78 ? 2.3 : 3; return (seen[b.id] ? 2 + seen[b.id] / 1e13 : 0) - (b.lv === 3 ? .9 : b.lv === 2 ? .5 : b.o.length < 5 ? -.4 : 0) + .35 * Math.abs((b.d || 2) - aim) + ((b.u || '')[0] === id[4] ? 0 : .3) + Math.random() * .3; };
  const pool = id => BANK.items.filter(b => b.c === id.slice(0, 3) && usable(b) && (b.u || '').includes(id[4]));
  let tx = []; if (t) { // the text that asks most about this spot and has not been read; some have four questions, some five
    const s = t.slice(0, 3), g = {}; BANK.items.forEach(b => { if (b.c === s && usable(b) && b.p != null) (g[b.p] = g[b.p] || []).push(b); });
    const best = Object.values(g).filter(l => l.length > 3).map(l => [l, l.reduce((a, b) => a + (seen[b.id] ? 4 : 0) - ((b.u || '').includes(t[4]) ? 1 : 0) - (b.lv === 3 ? .6 : 0), 0) / l.length + Math.random() * .25]).sort((a, b) => a[1] - b[1])[0]; if (best) tx = best[0].slice(0, 5);
  }
  let need = rest.length ? n - tx.length : 0; rest.forEach((id, i) => { const m = Math.ceil(need / (rest.length - i)); pool(id).map(b => [b, val(b, id)]).sort((a, b) => a[1] - b[1]).filter(x => !used.has(x[0].id)).slice(0, m).forEach(([b]) => { used.add(b.id); out.push(b); need--; }); });
  out.sort((a, b) => (a.d || 2) - (b.d || 2)); out.push(...tx); // it climbs, and the text comes last
  return out.map(bankQ);
}
// The daily plan is made before the bank is there, so the ranking of the last look is kept on the phone.
export function remember() { if (!BANK) return; try { localStorage.setItem('yds2:foc', mapReady() ? JSON.stringify(ranked().slice(0, 12).map(x => [x.id, +x.lose.toFixed(2)])) : '[]'); } catch (e) {} }
export const recalled = () => { try { return (JSON.parse(localStorage.getItem('yds2:foc')) || []).filter(x => SPOT[x[0]]); } catch (e) { return []; } };

// ---- the sections of one day. Made for this person first (foc), then the sections whose turn it is.
export function daySections(left, M, was, now = Date.now(), foc = recalled().map(x => x[0])) {
  const items = [], day = dayNo(now), had = was.some(i => i.foc); let pr = planOrder(now).filter(x => !was.some(i => i.sec1 === x.k)), i = 0;
  const own = (n, noText) => { const ids = choose(foc, n, noText); return ids.length ? { k: 'foc', foc: ids, n, t: 'Tam bana göre', s: `${n} soru: ${ids.map(x => SPOT[x][1]).join(', ')}`, sec: Math.round(secsOf(ids, n)) } : null; };
  if (M < 30) { // a very short day: a few questions, a text would not fit
    const l = pr.filter(x => x.k !== 'rea'), fit = l.find(x => x.turn) || l[0]; if (!fit || was.length) return items; const few = Math.max(3, Math.min(5, (left + 60) / S[fit.k].t | 0));
    if (foc.length && !had && (!fit.turn || day % 2)) { const f = own(few, true); if (f && f.sec <= left + 90) return [f]; /* a set of long questions would stretch a short day */ } pr = [{ ...fit, few }];
  } else if (foc.length && !had && !(M < 45 && day % 2 && pr.some(x => x.turn))) { // on short days it alternates with the section whose turn it is. Ten questions if they leave room for the section whose turn it is, otherwise five; a text only on days when a text is what helps most
    const turn = pr.find(x => x.turn), allow = Math.max(left - (turn ? 5 * S[turn.k].t : 0), left * .7), f = (text(foc[0]) ? [[10], [5], [10, 1], [5, 1]] : [[10], [10, 1], [5, 1]]).map(a => own(...a)).find(x => x && x.sec <= allow) || own(5, 1);
    if (f) { items.push(f); left -= f.sec; const in5 = new Set(f.foc.map(x => x.slice(0, 3))), next = turn && !in5.has(turn.k) ? [turn] : []; pr = M < 45 ? next.filter(x => left >= 4 * S[x.k].t) : [...next, ...pr.filter(x => x !== turn && !in5.has(x.k))]; }
  } else if (M < 45 && foc.length) pr = pr.filter(x => x.turn).slice(0, 1);
  else if (M < 45 && pr[1] && pr[1].turn && left < 5 * (S[pr[0].k].t + S[pr[1].k].t)) pr = day % 2 ? pr.slice(1) : pr.slice(0, 1); // no room for both: one day the costly section, the next day the one whose turn it is
  const first = items.length;
  while (pr[i] && (left > 300 || i + first < 1 || (i + first === 1 && pr[i].turn && M >= 45)) && i + first < 5) {
    const k = pr[i].k, unit = k === 'rea' && hasPast() ? 4 : 5; let n = pr[i].few || unit; while (!pr[i].few && n < unit * 2 && (n + unit) * S[k].t < left * .45) n += unit; // a double helping only when more than half of the time stays for other sections
    items.push({ k: 'sec-' + k, sec1: k, t: S[k].n, s: `${n} soru${hasPast() ? ', çoğu çıkmış sınavlardan' : ''}${pr[i].turn ? ', sırası geldi' : ''}`, sec: n * S[k].t, n }); left -= n * S[k].t; i++;
  }
  return items;
}
