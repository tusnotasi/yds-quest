// Content: exam papers, practice bank, words. Everything about "what can be asked" lives here.
import { N, dayNo, dayKey, mins, todays } from './store.js';

export const SEC = [
  { k: 'voc', n: 'Kelime', from: 1, to: 6, t: 60 },
  { k: 'gra', n: 'Dilbilgisi', from: 7, to: 16, t: 75 },
  { k: 'clo', n: 'Cloze test', from: 17, to: 26, t: 75 },
  { k: 'com', n: 'Cümle tamamlama', from: 27, to: 36, t: 110 },
  { k: 'tra', n: 'Çeviri', from: 37, to: 42, t: 120 },
  { k: 'rea', n: 'Paragraf', from: 43, to: 62, t: 165 },
  { k: 'dia', n: 'Diyalog', from: 63, to: 67, t: 120 },
  { k: 'res', n: 'Yakın anlamlı cümle', from: 68, to: 71, t: 130 },
  { k: 'par', n: 'Paragraf tamamlama', from: 72, to: 75, t: 165 },
  { k: 'irr', n: 'Akışı bozan cümle', from: 76, to: 80, t: 150 }
].map(s => ({ ...s, c: s.to - s.from + 1 }));
export const S = Object.fromEntries(SEC.map(s => [s.k, s]));
export const secAt = n => SEC.find(s => n >= s.from && n <= s.to);

export const PLAN = {
  voc: ['Boşluğun önüne ve arkasına bak: edat (align **with**), nesne ve zarf çoğu zaman cevabı daraltır.', 'Şıklara geçmeden boşluğa kendi kelimeni koy; olumlu mu olumsuz mu olduğunu belirle.', 'Bilmediğin şıkta takılma. Bildiklerini ele, kalanı ek ve kökten tahmin et.', 'Phrasal verb sorusunda fiili değil, edatın kattığı anlamı düşün.'],
  gra: ['Önce şıklara bak: zaman mı, bağlaç mı, edat mı, fiilimsi mi soruluyor?', 'İki boşluklu soruda kolay olan boşluktan başla. Bir boşluk uymuyorsa şık tamamen elenir.', 'Zaman sorusunda ipucunu altını çizer gibi bul: since, by the time, over the past decade.', 'Bağlaçta iki tarafın yapısını kontrol et (cümle mi, isim öbeği mi), sonra anlam yönünü.'],
  clo: ['Metnin ilk iki cümlesini boşluklara takılmadan oku, konuyu yakala.', 'Boşluğun yalnızca cümlesine değil, bir önceki cümleye de bak. Bağlaç soruları orada çözülür.', 'Sırayla: edat ve kalıp, zaman, bağlaç, en son kelime.', 'İki metin de 5 soru. Kolay metinden başla.'],
  com: ['Verilen yarıdaki bağlacı bul. Although zıtlık, because neden, unless koşul ister.', 'Zamanları eşleştir: ana cümle ile yan cümlenin zamanı uyuşmuyorsa ele.', 'Zamirleri kontrol et. "they" ya da "it" verilen yarıdaki bir isme bağlanmalı.', 'Konuya uyan ama mantığı bozan şık en sık çeldiricidir.'],
  tra: ['Önce ana cümlenin öznesini ve yüklemini bul, bunları doğru taşımayan şıkları ele.', 'Sonra zaman ve kip: "may have been" ile "was" aynı değil.', 'Sayı, derece ve sıklık sözcükleri (most, hardly, at least) en hızlı eleme noktasıdır.', 'Şıkların tamamını okuma. Farklılaştıkları yere odaklan.'],
  rea: ['Önce 4 sorunun kökünü oku, şıkları okuma. Sonra metne geç.', 'Ayrıntı sorusunda cevap metindeki bir cümlenin başka kelimelerle söylenmiş hâlidir. O cümleyi bul.', 'only, all, never gibi kesin ifadeler metinde açıkça yoksa şık yanlıştır.', 'Ana fikir sorusunu en sona bırak. Yalnızca bir paragrafı anlatan şık ana fikir değildir.', '20 soru, sınavın dörtte biri. 90 için buradan en fazla 2 yanlış.'],
  dia: ['Boşluktan sonraki cümle cevabı verir. Önce onu oku.', 'Boşluktan sonra "Exactly" ya da "I disagree" varsa beklenen tutumu belirle.', 'Boşluktan önce soru varsa cevap o soruya yanıt vermeli, konu değiştirmemeli.', 'Boşluktan sonraki zamir ve "that" neye gönderme yapıyor, kontrol et.', 'Boşluğun yeri değişir: gerçek sınavlarda en sık 2. ya da 3. konuşmada. Önce konuşmanın tamamını oku.'],
  res: ['Cümledeki mantık ilişkisini tek kelimeyle adlandır: neden, zıtlık, koşul, karşılaştırma.', 'Kesinlik derecesi değişmemeli: may, must olamaz.', 'Aynı kelimeleri kullanan şık genelde çeldiricidir, anlamı taşıyanı ara.', 'Fazladan bilgi ekleyen şıkkı ele.'],
  par: ['Boşluktan sonraki cümlenin ilk kelimelerine bak: this, these, however neye bağlanıyor?', 'Boşluktan önceki cümlede geçen kavram seçilen cümlede devam etmeli.', 'Şıkkı yerine koyup üç cümleyi birlikte oku.', 'Genelden özele akış bozulmamalı.', 'Son 13 sınavda boşlukların yaklaşık yarısı paragrafın sonuna yakındı. O zaman cevap çoğu kez bir sonuçtur ya da son cümlenin öznesini tanıtır.'],
  irr: ['Konuyu üç kelimeyle yaz. Bunu genellikle ilk cümle kurar, ama I de cevap olabilir: II ile yeni bir konu başlıyorsa I fazladır.', 'Aynı konudan söz edip başka yönünü anlatan cümleyi ara. Çeldirici konu dışı değil, odak dışıdır.', 'this, such, they gibi bağlayıcılar hangi cümleye bağlanıyor, izle.', 'Şüphelendiğin cümleyi çıkar ve kalanı oku. Akıyorsa cevap odur.', '2019 ve sonrasındaki 13 sınavda cevap en çok IV (%34) ve III (%29) oldu, sonra II (%18). I ve V %9. Bunu yalnız iki şık arasında kalınca kullan.']
};

// These papers are kept for full mock exams and never leak into practice before they are taken.
const KEEP = new Set(['y2025_1', 'y2024_kasim', 'y2023_2', 'y2023_1', 'y2022_ekim']);
export const RESERVED = { has: id => id[0] === 'm' || KEEP.has(id) };
// The phone app carries only original questions, so some wording depends on what is there.
export const hasPast = () => EXAMS.some(e => e.id[0] === 'y');
export const hasFull = () => EXAMS.some(e => !e.ids && (!RESERVED.has(e.id) || examDone(e.id)));

// The page beside Claude reads plain files; the phone app replaces this with one that unlocks them.
let J = async p => { const r = await fetch(p); if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); };
export const setReader = f => { J = f; };
const memo = {}; const once = (k, f) => memo[k] || (memo[k] = f().catch(e => { delete memo[k]; throw e; }));
export let EXAMS = [], WORDS = [], WBY = new Map(), GUIDE = null, BANK = null, DICT = {}, EXS = null, BAG = null, STORIES = null;
export const loadCore = () => once('core', async () => {
  const [e, w, g, d, c] = await Promise.all([J('data/exams.json'), J('data/words.json'), J('data/guide.json'), J('data/dict.json'), J('data/baglac.json')]);
  EXAMS = e; GUIDE = g; DICT = d; BAG = c; setWords(w);
});
function setWords(w) { WORDS = w; WBY = new Map(w.map(x => [x.w.toLowerCase(), x])); w.forEach(x => { x.id = 'v' + x.i; x.rank = (x.p || 0) * 2 + (x.o || 0) * 3 + Math.min(10, (x.c || 0) / 4); }); }
export const loadBank = () => once('bank', async () => { const b = await J('data/bank.json'); b.by = new Map(b.items.map(x => [x.id, x])); BANK = b; });
export let PAT = null; export const loadPat = () => once('pat', async () => { PAT = await J('data/patterns.json'); });
export let CEV = null; export const loadCev = () => once('cev', async () => { CEV = await J('data/ceviri.json'); });
export const loadExs = () => once('exs', async () => { EXS = await J('data/examples.json'); });
export const loadStories = () => once('hk', async () => { STORIES = await J('data/hikaye.json'); });
const papers = {};
export const loadExam = async id => { const m = EXAMS.find(e => e.id === id && e.ids); if (m) { await loadBank(); return compose(m, N.ex[id] && N.ex[id].b || choose(m)); } return once('ex' + id, async () => { const e = await J('data/exams/' + id + '.json'); papers[id] = e; return e; }); };
export const examDone = id => { const a = N.ex[id]; return !!(a && a.done); };

// ---- questions in one shape: {id, sec, s, o:[5], a, passage, why, whyNot, src, official}
export const isExamId = id => id.includes(':');
export const examQ = (e, n) => {
  if (e.b) { // made from the bank: the question keeps its own name, so mistakes, the map and what was seen all know it
    const b = BANK.by.get(e.b[n - 1]); if (!b) return null; const q = bankQ(b, e.ord[n - 1]), d = b.c === 'clo' ? n - b.no : 0, up = s => d ? s.replace(/\((\d\d)\)(?=\s*____)|^\d\d(?= numaralı)/g, m => m.replace(/\d+/, x => +x + d)) : s;
    return { ...q, n, own: true, official: true, src: e.name, s: up(q.s), passage: up(q.passage) };
  }
  const a = e.was && N.ex[e.id], w = a && e.was.find(x => (a.v || 1) < x[0] && x[1][n]), old = w && w[1][n] /* taken before this question was changed */, q = old || e.q[n - 1]; if (!q || e.skip.includes(n)) return null; const sec = secAt(n).k;
  return { id: e.id + ':' + n, sec, n, s: q.s, o: q.o, own: e.own, a: 'ABCDE'.indexOf(old && old.k || e.key[n - 1]), passage: q.p ? q.t || e.passages[q.p] : '', pk: q.p ? e.id + 'P' + q.p : '', why: (old ? old.y : e.why[n]) || '', src: e.name, official: e.official, trap: old ? old.z : e.z && e.z[n] };
};
const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const bankQ = (b, set) => {
  const fixed = b.o.every(x => /^\(?[\dIV]+\)?$/.test(x)), ix = b.o.map((_, i) => i), ord = fixed ? ix.sort((x, y) => b.o[x].localeCompare(b.o[y])) : Array.isArray(set) ? set : shuffle(ix); // set: a fixed order, for papers; map() passes a number here
  return { id: b.id, sec: b.c, s: b.s, o: ord.map(i => b.o[i]), a: ord.indexOf(0), passage: b.p != null ? BANK.passages[b.p] : '', pk: b.p != null ? 'B' + b.p : '', tr: b.tr != null ? BANK.tr[b.tr] : '', n: b.no, lv: b.lv || 1, why: b.y || '', plain: b.h || '', whyNot: b.n ? ord.map(i => i ? b.n[i - 1] : '') : null, src: b.d ? LEVEL[b.d] : 'Alıştırma', d: b.d, g: b.g, trap: b.z ? ord.map(i => i ? b.z[i - 1] : '-').join('') : '' };
};
// ---- papers made from the bank. Their questions wait for the paper (b.m): practice leaves them alone until it is done.
const unit = b => b.p != null ? 'p' + b.p : b.id; // a text is met as a whole
const met = () => { const s = new Set(), add = id => { const b = BANK.by.get(id); if (b) s.add(unit(b)); }; N.ev.forEach(e => add(e[3])); Object.keys(N.er).forEach(add); return s; };
// Says which questions practice must not touch now: those that wait, and those of a paper that has been started.
export function held() {
  const seen = met(), open = new Set(); EXAMS.forEach(e => { const a = e.ids && N.ex[e.id]; if (a && !a.done && a.b) a.b.forEach(id => { const b = BANK.by.get(id); if (b) open.add(unit(b)); }); });
  return b => open.has(unit(b)) || !!b.m && !examDone('m' + b.m) && !seen.has(unit(b));
}
// A question that was met before the paper is opened gives its place to a fresh one of the same kind.
function choose(e) {
  const seen = met(), wait = held(), l = e.ids.map(id => BANK.by.get(id)), used = new Set(l.map(unit)), bad = b => b.ret || N.flags[b.id] || seen.has(unit(b)), g = {}, out = l.slice();
  const spare = shuffle(BANK.items.filter(b => b.lv === 3 && b.o.length === 5 && !b.m && !bad(b) && !wait(b))); spare.forEach(b => { if (b.p != null) (g[b.p] = g[b.p] || []).push(b); });
  l.forEach((b, i) => {
    if (b.p == null) { if (!bad(b)) return; const fit = [x => x.k === b.k && (x.u || '')[0] === (b.u || '')[0], x => x.u === b.u, x => x.k === b.k, () => true].map(f => spare.find(x => x.c === b.c && !used.has(x.id) && f(x))).find(Boolean); if (fit) { out[i] = fit; used.add(fit.id); } return; }
    if (i && l[i - 1].p === b.p) return; const n = l.filter(x => x.p === b.p).length; if (!l.some(x => x.p === b.p && bad(x))) return;
    const t = Object.values(g).find(x => x[0].c === b.c && x.length >= n && !used.has(unit(x[0]))); if (t) { used.add(unit(t[0])); t.sort((x, y) => BANK.items.indexOf(x) - BANK.items.indexOf(y)).slice(0, n).forEach((x, j) => { out[i + j] = x; }); }
  }); return out.map(b => b.id);
}
// The order of the options comes from the name of the paper, so it is the same every time: each letter is right sixteen times, never four times in a row.
function compose(e, b) {
  let s = 7919 * +e.id.slice(1) | 0, bag; const r = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  do bag = shuffle(Array.from({ length: 80 }, (_, i) => i % 5), r); while (/(.)\1\1/.test(bag.join('')));
  return { ...e, b, ord: b.map((id, i) => { const x = shuffle([1, 2, 3, 4], r); x.splice(bag[i], 0, 0); return x; }) };
}
// ---- reading: what kind of question it is, and which trap a wrong option sets
export const TRAP = { Y: 'Metinde yok', T: 'Tersini söylüyor', K: 'Fazla kesin', S: 'Metinde var, cevap değil', A: 'Tanıdık kelime, başka anlam', M: 'Metinde geçiyor, aranan geçmeyen' };
export const QT = { d: 'Ayrıntı', i: 'Çıkarım ve yazarın görüşü', e: 'Örnek neden verilmiş', m: 'Ana fikir ve başlık', v: 'Kelime anlamı', n: 'Olumsuz soru (not, false)' };
export const qType = s => /closest in meaning|can replace|underlined (word|phrase|verb)|(word|phrase|pronoun) .{0,30}refers? to/i.test(s) ? 'v' : /\bNOT\b|\bEXCEPT\b|\bnot (mentioned|among|one of|true|stated|correct|given|a |an )|\bfalse\b|\bincorrect\b/.test(s) ? 'n' : /main (idea|point|argument|conclusion|aim|purpose|theme|subject|topic)|mainly (about|discuss|concerned)|(primary|main) purpose|passage (is|mainly) (mainly|primarily|about)|best title|title (for|of)/i.test(s) ? 'm' : /why .*mention|mentioned (because|to|as|in order|since)|given (to|in order to) show|used to show|in order to (show|explain|illustrate)|example of|illustrat|why does the (author|writer) use/i.test(s) ? 'e' : /infer|impl(y|ies|ied)|suggest|underst(oo|an)d|conclu|attitude|tone|agree|last (sentence|part|two)|opinion|view of|author.{0,14}(think|believe|regard|find|mean|consider|recommend)|means? that|by saying/i.test(s) ? 'i' : 'd';
export function readStats() {
  const ty = {}, tz = {}; let n = 0;
  for (const e of firsts()) { if (e[1] !== 'rea') continue; let k; if (isExamId(e[3])) { const [x, q] = e[3].split(':'), m = EXAMS.find(z => z.id === x); k = m && m.rt && m.rt[q - 43]; } else { const b = BANK && BANK.by.get(e[3]); k = b && qType(b.s); } if (!k || k === '-') continue; n++; const t = ty[k] = ty[k] || [0, 0]; t[0] += e[2]; t[1]++; }
  let m = 0; for (const id in N.tz) { tz[N.tz[id]] = (tz[N.tz[id]] || 0) + 1; m++; } return { ty, tz, n, m };
}
export async function getQ(id) {
  if (isExamId(id)) { const [e, n] = id.split(':'); if (!EXAMS.some(x => x.id === e)) return null; return examQ(await loadExam(e), +n); }
  await loadBank(); const b = BANK.by.get(id); return b ? bankQ(b) : null;
}

// A twin of a missed question: another one that tests the same thing and has never been met, so that the next right
// answer shows the thing was learnt and not the sentence remembered. Grammar and sentence completion have them; a
// connector or preposition blank of a cloze text is matched by a grammar sentence. Nothing else: a reading question
// belongs to its text, a word to itself.
export function twinOf(id, taken) {
  if (!BANK) return null;
  let c, u, d;
  if (isExamId(id)) { const [e, n] = id.split(':'), x = EXAMS.find(z => z.id === e); if (!x || !x.kt) return null; c = secAt(+n).k; u = x.kt[n - 1]; }
  else { const b = BANK.by.get(id); if (!b) return null; c = b.c; u = b.u; d = b.d; }
  if (c === 'clo') { u = u === 'b' ? '5' : u === 'e' ? '7' : ''; c = 'gra'; } else if (c !== 'gra' && c !== 'com') return null;
  if (!u) return null;
  const wait = held(), seen = lastSeen(), l = BANK.items.filter(x => x.c === c && x.u === u && x.p == null && !x.ret && x.id !== id && !N.flags[x.id] && !N.er[x.id] && !seen[x.id] && !taken.has(x.id) && !wait(x) && !(x.id[0] === 'd' && N.ex['m' + x.id[1]]));
  if (!l.length) return null;
  const near = x => Math.abs((x.d || 2) - (d || 2)), best = Math.min(...l.map(near)), top = l.filter(x => near(x) === best);
  return top[Math.random() * top.length | 0].id;
}
export const lastSeen = () => { const m = {}; for (const e of N.ev) m[e[3]] = e[0]; for (const id in N.tq) if (!(m[id] > N.tq[id])) m[id] = N.tq[id]; return m; };
export const LEVEL = ['Karışık', 'Kolay', 'Orta', 'Zor'];
// ---- how hard the next round should be for this person. Rated on the same scale, the questions of real papers are almost all hard (reading: two in three), so hard is where everybody has to arrive; easier ones are the way there.
// How often each level goes right: first meetings only, the latest count most. Every answer says something about all levels (nine easy ones right promise something for the hard ones too), and the answers at a level say a little more about that level.
const GAP = [.8, .4, 0], odds = p => Math.log(p / (1 - p)); export const chance = x => 1 / (1 + Math.exp(-x));
export function levels(sec, until) {
  const e = firsts(until ? N.ev.filter(x => x[0] <= until) : N.ev).filter(x => x[1] === sec), obs = [[estimate(until).secs[sec].p, 3, 0]], r = [0, 0, 0], w = [0, 0, 0], raw = [0, 0]; let i = 0;
  for (let j = e.length - 1; j >= 0 && i < 40; j--) { const x = e[j], d = isExamId(x[3]) ? 3 : x[6] || (BANK && BANK.by.get(x[3]) || {}).d; if (!d) continue; const k = .5 ** (i++ / 10); obs.push([x[2], k, GAP[d - 1]]); r[d - 1] += x[2] * k; w[d - 1] += k; if (d === 3 && raw[1] < 20) { raw[0] += x[2]; raw[1]++; } }
  const t = fitOdds(obs, .78), p = GAP.map((g, d) => (r[d] + 10 * chance(t + g)) / (w[d] + 10)); p[1] = Math.max(p[1], p[2]); p[0] = Math.max(p[0], p[1]); return { p, raw };
}
// The one number that explains the answers best; each comes as [right or share right, weight, how much easier than a question of the exam].
export function fitOdds(obs, start) { let x = odds(start); for (let i = 0; i < 6; i++) { let g = 0, q = 0; for (const [y, k, z] of obs) { const m = chance(x + z); g += k * (y - m); q += k * m * (1 - m); } x += Math.max(-1, Math.min(1, g / q)); } return x; }
// The hardest mixture that still goes about seven in ten right: [easy, medium, hard] out of n.
const MIX = [[0, 0, 1], [0, .2, .8], [0, .4, .6], [.1, .4, .5], [.2, .4, .4], [.3, .4, .3], [.5, .3, .2]];
export function mixOf(sec, n, until) {
  const { p } = levels(sec, until), m = MIX.find(x => x[0] * p[0] + x[1] * p[1] + x[2] * p[2] >= .69) || MIX[MIX.length - 1], h = Math.max(1, Math.round(n * m[2])), e = Math.min(n - h, Math.round(n * m[0])); return [e, n - h - e, h];
}
// Questions as long as those of the exam are few: they are shared out so that unseen ones are left until the day of the exam. At least one in five is long.
function longShare(sec, left) {
  const days = N.exam ? Math.max(7, (new Date(N.exam + 'T12:00') - Date.now()) / 864e5) : 60, two = Date.now() - 14 * 864e5, per = Math.min(6, Math.max(1.2, N.ev.filter(e => e[1] === sec && e[0] > two).length / 14)); return Math.min(1, Math.max(.2, left / (days * per)));
}
// plain: as near to the real paper as possible, for measuring; otherwise a round without a chosen level is fitted to the person
export async function draw(sec, n, src = 'mix', lvl = 0, plain) {
  if (lvl) src = 'bank'; // only the practice questions are rated
  const seen = lastSeen(), score = id => (seen[id] || 0) / 1e13 + Math.random() * 1e-6 + (seen[id] ? 1 : 0), s = S[sec], out = [];
  let real = [];
  if (!hasFull()) src = 'bank';
  if (src !== 'bank') {
    const ids = EXAMS.filter(e => !e.ids && (!RESERVED.has(e.id) || examDone(e.id)));
    // unseen papers first, official keys first, a few papers per draw
    const rated = ids.map(e => { let c = 0; for (let q = s.from; q <= s.to; q++) if (seen[e.id + ':' + q]) c++; return [e.id, c / s.c + (e.official ? 0 : .15) + Math.random() * .5]; }).sort((a, b) => a[1] - b[1]);
    const es = await Promise.all(rated.slice(0, Math.max(3, Math.ceil(n / s.c) + 2)).map(r => loadExam(r[0])));
    es.forEach((e, k) => { for (let q = s.from; q <= s.to; q++) { const x = examQ(e, q); if (x && !N.flags[x.id]) { x._ = score(x.id) + k * .1; real.push(x); } } });
  }
  const grouped = sec === 'rea' || sec === 'clo';
  // A paper that was just taken must not come straight back as practice; its mistakes return on their own schedule.
  if (src === 'mix') { const hot = new Set(real.filter(x => Date.now() - (seen[x.id] || 0) < 30 * 864e5).map(x => x.pk || x.id)); real = real.filter(x => !hot.has(x.pk || x.id)); }
  if (grouped && src !== 'bank') {
    const g = {}; real.forEach(x => (g[x.pk] = g[x.pk] || []).push(x));
    for (const k of Object.values(g).sort((a, b) => a.reduce((t, x) => t + x._, 0) / a.length - b.reduce((t, x) => t + x._, 0) / b.length)) { if (out.length && out.length + k.length > n + 1) break; out.push(...k); if (out.length >= n) break; }
    if (src === 'real' || out.length >= n) return out;
  } else if (src !== 'bank') { real.sort((a, b) => a._ - b._); out.push(...real.slice(0, src === 'real' ? n : Math.ceil(n * .7))); if (src === 'real') return shuffle(out); }
  await loadBank();
  const weak = sec === 'gra' ? weakTopics(2) : [];
  const val0 = b => score(b.id) - (seen[b.id] ? 0 : (b.lv === 3 ? .9 : b.lv === 2 ? .5 : b.o.length < 5 ? -.2 : 0) + ((b.g || []).some(g => weak.includes(g)) ? .3 : 0)), vals = new Map(), val = b => vals.get(b.id);
  const taken = id => id[0] === 'd' && N.ex['m' + id[1]], /* questions of an early mock that was really taken */ wait = held();
  const all = BANK.items.filter(b => b.c === sec && !b.ret && !N.flags[b.id] && !taken(b.id) && !wait(b) && (!lvl || b.d === lvl)), ord = new Map(all.map((b, i) => [b.id, i])); all.forEach(b => vals.set(b.id, val0(b)));
  const bs = all.slice().sort((a, b) => val(a) - val(b));
  const rest = n - out.length, fit = !lvl && !plain, done = l => { l.fit = fit; return l; };
  if (fit && !grouped) {
    const [e, m, h] = mixOf(sec, rest), l = [], used = new Set(), fresh = b => !seen[b.id], full = b => b.lv === 3, rested = b => seen[b.id] && Date.now() - seen[b.id] > 28 * 864e5; let long = Math.max(1, Math.round(rest * longShare(sec, bs.filter(b => full(b) && fresh(b)).length)));
    const take = (k, f) => { for (const b of bs) { if (k < 1) break; if (!used.has(b.id) && f(b) && (!full(b) || !fresh(b) || long-- > 0)) { used.add(b.id); l.push(b); k--; } } return k; };
    // hard: a new long one, a new short one, one from a month ago that was as long as the exam's (two in five at most), a new one of medium level
    let k = take(h, b => b.d === 3 && fresh(b) && full(b)); k = take(k, b => b.d === 3 && fresh(b)); const again = Math.min(k, Math.floor(rest * .4)); k += take(again, b => b.d === 3 && full(b) && rested(b)) - again;
    k = take(k + m, b => b.d === 2 && fresh(b)); k = take(k + e, b => b.d === 1 && fresh(b)); long = 99; k = take(k, b => fresh(b)); take(k, () => true);
    return done([...out, ...l.sort((a, b) => a.d - b.d).map(b => bankQ(b))]); // it climbs
  }
  if (grouped) { const by = {}; bs.forEach(b => (by[b.p] = by[b.p] || []).push(b)); const avg = g => g.reduce((t, b) => t + val(b), 0) / g.length;
    const cost = fit ? textCost(sec, rest, Object.values(by), seen) : () => 0, l = Object.values(by).map(g => [g, avg(g) + cost(g) + (rest % 5 === 0 && g.length !== 5 ? .12 : 0)]).sort((a, b) => a[1] - b[1]).map(x => x[0]); let c = 0;
    while (l.length && c < rest) {
      const r = rest - c; let at = 0; // for the last one or two questions a text that has just so many, or a short one; never a long text for a single question
      if (c && r < 3) { at = l.findIndex(g => g.length === r); if (at < 0) at = l.findIndex(g => BANK.passages[g[0].p].length < 800); if (at < 0) break; }
      const g = l.splice(at, 1)[0]; g.sort((a, b) => ord.get(a.id) - ord.get(b.id)); const take = !lvl && g.length - r <= 2 || g.length <= r || BANK.passages[g[0].p].length >= 800 && g.length - r <= 1 ? g : g.slice(0, r); out.push(...take.map(bankQ)); c += take.length;
    } return done(out); }
  out.push(...bs.slice(0, rest).map(bankQ));
  return shuffle(out);
}
// Texts come whole, so the level of a round is the level of its texts; one text asked for: hard if hard ones are most of what this person should get. Long and short ones take turns when the long ones would run out before the exam.
function textCost(sec, n, groups, seen) {
  const m = mixOf(sec, 10), want = m[2] >= 6 ? 3 : 2, free = groups.filter(g => g[0].lv === 3 && !g.some(b => seen[b.id])).length, long = Math.random() < longShare(sec, free * 5);
  return g => .3 * Math.abs(g[0].d - want) + (long || g[0].lv !== 3 ? 0 : .95) + (!long || g[0].lv === 3 ? 0 : .1);
}
// A set in the order of the real paper: vocabulary 1-6 and grammar 7-16, long questions first.
export const ORDER = { voc: ['n', 'n', 'a', 'd', 'v', 'p'], gra: ['t', 'm', 'f', 'e', 'e', 'b', 'b', 'b', 'i', 'o'] };
export async function drawOrder(sec) {
  await loadBank(); const seen = lastSeen(), wait = held(), used = new Set(), val = b => (seen[b.id] ? 1 + seen[b.id] / 1e13 : 0) - (seen[b.id] ? 0 : b.lv === 3 ? .9 : b.lv === 2 ? .5 : 0) + Math.random() * .3, all = BANK.items.filter(b => b.c === sec && b.k && !b.ret && !N.flags[b.id] && b.o.length === 5 && !wait(b) && !(b.id[0] === 'd' && N.ex['m' + b.id[1]])).map(b => [b, val(b)]).sort((x, y) => x[1] - y[1]);
  return ORDER[sec].map(k => { const x = all.find(([b]) => b.k === k && !used.has(b.id)); if (!x) return null; used.add(x[0].id); return bankQ(x[0]); }).filter(Boolean);
}
// Six questions as the paper asks them, about the words this person is working on: first those whose answer is such a word, then those that hold one among the options.
export async function drawWords(n = 6) {
  await loadBank(); const seen = lastSeen(), wait = held(), used = new Set(), mine = id => !!id && !N.kn[id] && (N.box[id] != null ? N.box[id] < 4 : !!N.star[id]);
  const rate = b => { const id = b.o.map(o => { const h = lookup(o); return h && h.x && h.x.id; }); return (mine(id[0]) ? 4 : 0) + id.slice(1).filter(mine).length - (seen[b.id] ? 10 : 0) + (b.lv === 3 ? 1.5 : 0) + Math.random() * 2; };
  return BANK.items.filter(b => b.c === 'voc' && !b.ret && !N.flags[b.id] && !wait(b)).map(b => [rate(b), b]).sort((a, b) => b[0] - a[0]).filter(([, b]) => !used.has(b.o[0]) && used.add(b.o[0])).slice(0, n).map(([, b]) => bankQ(b));
}
// One grammar topic: what has not been seen comes first, the questions of exam length before the short ones; the round then climbs from easy to hard.
export async function drawTopic(i, n) {
  await loadBank(); const seen = lastSeen(), wait = held();
  return BANK.items.filter(b => !wait(b) && b.g && b.g.includes(i)).map(b => [b, (seen[b.id] || 0) + Math.random() - (b.lv === 3 ? 4 : b.lv === 2 ? 1 : 0)]).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]).sort((a, b) => (a.d || 2) - (b.d || 2)).map(bankQ);
}
export function topicStats() {
  if (!BANK) return []; const st = GUIDE.topics.map(() => [0, 0, 0, 0]); /* right, met, questions there are, old mistakes whose right answers were never recorded */ BANK.items.forEach(b => (b.g || []).forEach(g => st[g][2]++));
  const met = new Set(); for (const e of firsts()) { const b = BANK.by.get(e[3]); if (b && b.g) { met.add(b.id); b.g.forEach(g => { st[g][1]++; st[g][0] += e[2]; }); } }
  for (const id in N.er) { const b = BANK.by.get(id); if (b && b.g && !met.has(id)) b.g.forEach(g => { st[g][1]++; st[g][3]++; }); } return st;
}
// The grammar topics that cost most, once there is enough to go on.
export function weakTopics(n) { return topicStats().map((s, i) => [i, (s[0] + 2) / (s[1] + 3), s[1]]).filter(x => x[2] >= 3 && x[1] < .8).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]); }
// A short paper with the same balance as the real one: 20 questions.
export async function drawMini() { const l = []; for (const [k, n] of [['voc', 2], ['gra', 3], ['clo', 2], ['com', 3], ['tra', 2], ['rea', 4], ['dia', 1], ['res', 1], ['par', 1], ['irr', 1]]) { const q = await draw(k, n, 'mix', 0, true); if (k === 'rea' && q.length > n) q.splice(Math.random() * n | 0, 1); l.push(...q.slice(0, n)); } return l; }

// Only the first meeting with a question says something about the exam: later ones may be remembered.
// A question that was already on the list of mistakes when it came up first (from the old app) counts as seen.
export function firsts(ev = N.ev) {
  const seen = new Set(), wrong = new Set(); for (const e of N.ev) if (!e[2]) wrong.add(e[3]);
  return ev.filter(e => { if (seen.has(e[3])) return false; seen.add(e[3]); if (N.tq[e[3]] && e[0] > N.tq[e[3]]) return false; /* walked through with its answer before it was ever asked */ return !(N.er[e[3]] && !wrong.has(e[3])); });
}
// ---- estimate: expected correct answers out of 80
// Practice items have 4 options, the exam has 5, so a lucky guess is worth less there.
const full = e => isExamId(e[3]) && !/^m\d:/.test(e[3]) || (e[1] === 'rea' ? /^n/ : /^n[jklnopqrstuvwxyz]/).test(e[3]); // as long as the real thing; shorter practice counts half
// How much easier than a question of the exam (on the scale of log odds): what is short is easier than what is long, and a question rated easy or medium is easier than a hard one. A right answer there says less, a wrong one more, so choosing easy rounds cannot raise the score. The sizes were chosen with tools/zorluk.mjs and tools/estsim.mjs.
export const ease = e => { const l = full(e), d = e[6] || (isExamId(e[3]) ? 3 : 2); return isExamId(e[3]) ? l ? 0 : .2 : l ? [.45, .25, 0][d - 1] : [.55, .4, .2][d - 1]; };
const four = p => { const k = Math.max(0, (p - .25) / .75); return k + (1 - k) * .2; };
// How the person's own full mocks have come out against what was said before them. A first sitting with at least seven
// answers in eight, sat for at least three quarters of an hour, counts (a retake is remembered, a paper left blank or
// clicked through measures nothing, the first six short mocks are easier than the exam). From three on, the estimate moves by part of the middle difference: the middle one, so that one
// bad day does not move it, and only part, because three papers are few.
export const CALIB = { need: 3, last: 5, hold: 3, cap: 8, still: 1.5 };
export function calibration(ex = N.ex) {
  const d = Object.entries(ex).filter(([id, a]) => a && a.done && a.g && !(a.prev && a.prev.length) && !/^m[1-6]$/.test(id) && a.n && a.used >= 2700 && a.a.filter(x => x >= 0).length >= a.n * .875).map(([, a]) => [a.at, a.score - (a.g0 != null ? a.g0 : a.g[0])]).sort((x, y) => y[0] - x[0]).slice(0, CALIB.last).map(x => x[1]).sort((x, y) => x - y);
  const n = d.length; if (n < CALIB.need) return { n, diff: 0, move: 0 };
  const diff = n % 2 ? d[n >> 1] : (d[n / 2 - 1] + d[n / 2]) / 2, move = Math.abs(diff) < CALIB.still ? 0 : Math.max(-CALIB.cap, Math.min(CALIB.cap, diff * n / (n + CALIB.hold)));
  return { n, diff: Math.round(diff * 10) / 10, move: Math.round(move * 10) / 10 };
}
export function estimate(until) {
  const base = (N.last || 65) / 100, secs = {}, all = firsts(until ? N.ev.filter(e => e[0] <= until) : N.ev); let tot = 0, v = 0;
  for (const s of SEC) {
    const ev = all.filter(e => e[1] === s.k).slice(-50); let w = 0, n = ev.length;
    const obs = [[base, 5, 0]], add = (l, k) => l.forEach(e => { obs.push([e[2], k, ease(e)]); w += k; }), r = ev.filter(e => full(e)), h = ev.filter(e => !full(e) && (e[5] === 5 || isExamId(e[3]))), b = ev.filter(e => !full(e) && !isExamId(e[3]) && e[5] !== 5); add(r, 1); add(h, .5);
    if (b.length) { const bw = b.length * .5; obs.push([four(b.reduce((t, e) => t + e[2], 0) / b.length), bw, .3]); w += bw; }
    const o = N.prior[s.k]; if (o && o[1]) { const ow = Math.min(o[1], 40) * .25; obs.push([four(o[0] / o[1]), ow, .3]); w += ow; n += o[1]; }
    const p = chance(fitOdds(obs, base)); secs[s.k] = { p, n, real: r.length, exp: p * s.c }; tot += p * s.c; v += s.c * p * (1 - p) + s.c * s.c * p * (1 - p) / (w + 6);
  }
  // the same move at every moment asked about, so that a change over the weeks is learning and not the correction itself;
  // it falls on the sections by how uncertain each is, so that their sum stays the whole
  const raw = tot * 1.25, cal = calibration();
  if (cal.move) { const open = SEC.reduce((a, s) => a + s.c * secs[s.k].p * (1 - secs[s.k].p), 0); tot = 0; for (const s of SEC) { const x = secs[s.k]; x.p = Math.max(.02, Math.min(.995, x.p + cal.move / 1.25 * x.p * (1 - x.p) / open)); x.exp = x.p * s.c; tot += x.exp; } }
  const need = Math.ceil(N.target * .8); return { raw, cal, secs, net: tot, score: tot * 1.25, sd: Math.sqrt(v) * 1.25, need, known: N.last != null || Object.keys(N.prior).length > 0 || N.ev.length > 19 };
}
// The same estimate at earlier moments, oldest first, at most twelve points. Nothing before the third day of answers.
export function trend() {
  if (!N.ev.length) return []; const now = Date.now(), a = N.ev[0][0], days = (now - a) / 864e5, step = Math.max(1, Math.ceil(days / 11)) * 864e5, o = []; if (days < 3) return o;
  for (let x = now; x > a + 432e5; x -= step) o.unshift([x, estimate(x)]); return o;
}
// Where practice pays most: questions still being lost, a little more for sections with thin data.
export function priorities() { const e = estimate(); return SEC.map(s => { const x = e.secs[s.k]; return { k: s.k, lose: s.c - x.exp, v: (s.c - x.exp) * (x.real < 10 ? 1.25 : 1) }; }).sort((a, b) => b.v - a.v); }

// Sections for one day: the one that costs most, then the one left alone longest (six days or more), then the rest by cost.
export function planOrder(now = Date.now()) {
  const pr = priorities(), last = {}; for (const e of N.ev) last[e[1]] = Math.max(last[e[1]] || 0, e[0]);
  const age = x => last[x.k] ? (now - last[x.k]) / 864e5 : 999, old = pr.slice(1).filter(x => age(x) >= 5.5).sort((a, b) => age(b) - age(a) || b.v - a.v)[0];
  // what was practised yesterday waits a little, so that the same costly section does not take every day
  const rest = pr.slice(1).filter(x => x !== old).sort((a, b) => b.v * Math.min(1, .3 + age(b) / 6) - a.v * Math.min(1, .3 + age(a) / 6));
  return old ? [pr[0], { ...old, turn: 1 }, ...rest] : [pr[0], ...rest];
}

// ---- words
export const learnt = id => N.kn[id] || (N.box[id] || 0) >= 4;
// past the middle level unless everything is asked for: the middle words are known already
export const advanced = () => N.wl !== 'hepsi';
export const worth = w => w.rank + (advanced() && w.a ? 8 : 0);
const ahead = w => advanced() && (w.own || w.d === 3) ? 200 : 0;
export const farAway = id => { N.box[id] = 4; N.due[id] = dayNo() + 21; };
export const wordsDue = () => { const t = dayNo(), l = WORDS.filter(w => N.box[w.id] != null && !N.kn[w.id] && (N.due[w.id] || 0) <= t).map(w => ({ ...w })); for (const k in N.own) if (N.own[k].due <= t && N.own[k].box < 6) l.push({ id: 'own:' + k, w: k, m: N.own[k].m, rank: 40, own: 1 }); const on = w => t - (w.own ? N.own[w.w].due : N.due[w.id] || 0) <= 7 ? 1000 : 0; /* started and running: never left alone for the sake of an old pile */ return l.sort((a, b) => on(b) + ahead(b) + (N.star[b.id] ? 50 : 0) + b.rank - on(a) - ahead(a) - (N.star[a.id] ? 50 : 0) - a.rank); };
// Days to the exam, and the last stretch before it: 1 the last two weeks, 2 the exam week, 3 the last three days.
export const examIn = () => N.exam ? Math.round((new Date(N.exam + 'T12:00') - new Date(dayKey() + 'T12:00')) / 864e5) : null;
export const stretch = () => { const d = examIn(); return d == null || d < 0 || d > 14 ? 0 : d <= 3 ? 3 : d < 7 ? 2 : 1; };
// a word met this close to the exam has little time to stay: half as many in the last two weeks, none in the last one
const newToday = () => [N.newPerDay, Math.ceil(N.newPerDay / 2), 0, 0][stretch()];
// One day of words: a fixed number of cards, reviews of running words first, new ones only where room is left.
export function wordDay() { const t = dayNo(), per = newToday(), m = mins(), max = m < 30 ? Math.round(m * .6) : Math.max(20, Math.round(m * .75)), due = wordsDue(), run = due.filter(w => t - (w.own ? N.own[w.w].due : N.due[w.id] || 0) <= 7).length, quota = Math.max(0, Math.min(per, max - run, wordsNew().length), Math.min(3, per, asked())), was = todays(), fresh = Math.max(0, Math.min(quota - was.f, wordsNew().length)); /* what was done today comes off the day, so that a round left half way goes on from there */ return { rev: Math.max(0, Math.min(due.length, max - was.r - was.f - fresh)), fresh, done: was.r + was.f }; }
// Words said to be unknown (in the scan or the dictionary) get a few places every day, however many reviews wait.
const asked = () => WORDS.reduce((n, w) => n + (N.star[w.id] && N.box[w.id] == null && !N.kn[w.id] ? 1 : 0), 0);
export const wordsNew = () => WORDS.filter(w => N.box[w.id] == null && !N.kn[w.id] && (!advanced() || w.d === 3 || N.star[w.id])).sort((a, b) => (N.star[b.id] ? 100 : 0) + worth(b) - (N.star[a.id] ? 100 : 0) - worth(a));
const IRR = Object.fromEntries(`was be,were be,been be,is be,are be,am be,has have,had have,did do,done do,does do,goes go,went go,gone go,came come,became become,rose rise,risen rise,arose arise,arisen arise,led lead,sought seek,withdrew withdraw,withdrawn withdraw,withstood withstand,underwent undergo,undergone undergo,undertook undertake,undertaken undertake,overcame overcome,bore bear,borne bear,gave give,given give,made make,took take,taken take,found find,lost lose,meant mean,kept keep,held hold,brought bring,thought think,bred breed,fed feed,shrank shrink,began begin,begun begin,saw see,seen see,shown show,wrote write,written write,knew know,known know,grew grow,grown grow,drew draw,drawn draw,broke break,spoke speak,sold sell,told tell,said say,met meet,taught teach,caught catch,bought buy,fought fight,felt feel,left leave,built build,sent send,spent spend,lent lend,slept sleep,ate eat,eaten eat,drank drink,drove drive,driven drive,chose choose,chosen choose,froze freeze,stole steal,stolen steal,wore wear,worn wear,tore tear,flew fly,flown fly,threw throw,thrown throw,blew blow,shook shake,stood stand,understood understand,won win,ran run,sang sing,swam swim,sank sink,hid hide,forgot forget,forgotten forget,laid lay,paid pay,heard hear,sat sit,struck strike,stuck stick,dug dig,fell fall,fallen fall,became become,burnt burn,learnt learn,proven prove,woke wake,children child,men man,women woman,people people,feet foot,teeth tooth,mice mouse,lives life,leaves leaf,wolves wolf,criteria criterion,phenomena phenomenon,bacteria bacterium,data data,stimuli stimulus,fungi fungi,analyses analysis,hypotheses hypothesis,crises crisis,theses thesis,worse worse,better better,larger large,bigger big,biggest big,earlier early,earliest early,easier easy,easiest easy,happier happy,healthier healthy,heavier heavy,busier busy`.split(',').map(x => x.split(' ')));
export function stems(w) {
  w = w.toLowerCase().replace(/[’']s?$/, ''); const o = [w]; if (IRR[w]) o.push(IRR[w]); const add = x => x.length > 2 && o.push(x);
  if (/ies$/.test(w)) add(w.slice(0, -3) + 'y'); if (/ied$/.test(w)) add(w.slice(0, -3) + 'y'); if (/es$/.test(w)) add(w.slice(0, -2)); if (/s$/.test(w)) add(w.slice(0, -1));
  for (const x of ['ed', 'ing']) if (w.endsWith(x)) { const b = w.slice(0, -x.length); add(b); add(b + 'e'); if (/(.)\1$/.test(b)) add(b.slice(0, -1)); }
  { const m = w.match(/^(.+?)(i|(.)\3)?(?:er|est)$/); if (m && m[2]) add(m[2] === 'i' ? m[1] + 'y' : m[1] + m[3]); }
  if (/er$/.test(w)) { add(w.slice(0, -2)); add(w.slice(0, -1)); } if (/est$/.test(w)) { add(w.slice(0, -3)); add(w.slice(0, -2)); }
  if (/ily$/.test(w)) add(w.slice(0, -3) + 'y'); if (/ly$/.test(w)) { add(w.slice(0, -2)); add(w.slice(0, -1) + 'e'); } if (/isation|isation$/.test(w)) add(w.replace(/isation$/, 'ization'));
  for (const x of o.slice()) { if (/is(e|ed|ing)$/.test(x)) o.push(x.replace(/is(e|ed|ing)$/, 'iz$1')); if (/iz(e|ed|ing)$/.test(x)) o.push(x.replace(/iz(e|ed|ing)$/, 'is$1')); } return [...new Set(o)];
}
export function lookup(w) { for (const s of stems(w)) { const x = WBY.get(s); if (x) return { w: s, m: x.m, x }; if (N.own[s]) return { w: s, m: N.own[s].m, own: 1 }; if (DICT[s]) return { w: s, m: DICT[s] }; if (N.lx[s]) return { w: s, m: N.lx[s] }; } return null; }
export const STEP = [1, 2, 4, 9, 21, 45, 90];
export function grade(id, g) { // 0 again, 1 hard, 2 good
  const t = dayNo(), own = id.startsWith('own:') ? N.own[id.slice(4)] : null; let b = own ? own.box : N.box[id] || 0; const was = b;
  if (g === 0 && was >= 1 && !own) N.lp[id] = (N.lp[id] || 0) + 1; // a slip: it had moved up and fell back
  b = g === 0 ? 0 : g === 1 ? Math.max(1, b) : Math.min(6, b + 1); const due = t + (g === 0 ? 1 : g === 1 ? Math.max(1, Math.round(STEP[b] / 2)) : STEP[b]);
  if (was < 4 && b >= 4) { N.lrn[id] = t; for (const k in N.lrn) if (N.lrn[k] < t - 60) delete N.lrn[k]; } // the day it was learnt, for the look back at the week
  if (b > was) { const k = dayKey(); N.up[k] = (N.up[k] || 0) + 1; const old = dayKey(Date.now() - 60 * 864e5); for (const x in N.up) if (x < old) delete N.up[x]; } // steps climbed that day: progress long before anything counts as learnt
  if (own) { own.box = b; own.due = due; own.at = Date.now(); } else { N.box[id] = b; N.due[id] = due; seenWord(id, g ? 1 : 0, t); }
}
// what a word's card can say of its past: on how many days it was answered, the last of them, how that went (a miss
// that day stands), and on how many days running it was missed
function seenWord(id, ok, t) {
  const h = N.wh[id];
  if (h && h[1] === t) { if (!ok && h[2]) { h[2] = 0; h[3]++; } return; }
  N.wh[id] = [(h ? h[0] : 0) + 1, t, ok, ok ? 0 : (h ? h[3] : 0) + 1];
}
