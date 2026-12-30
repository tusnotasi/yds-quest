// A reading text walked question by question: touch the sentence that holds the answer, strike out two wrong choices
// (each says which trap it sets), then choose. Nothing told here is worked out by the app: the quoted sentence, the trap
// or note of every wrong choice and the Turkish of every sentence are written by hand. N.yl[passage] = [at, clean, of];
// N.tq[question] = when it was first walked, so that a later right answer is not counted as known from the start.
import { N, save, dayKey, tick } from './store.js';
import { BANK, CEV, TRAP, bankQ, held, firsts, qType, loadBank, loadCev } from './data.js';
import { split, textOf, openText } from './cumle.js';
import { under, markTrap } from './quiz.js';
import { getHalf, saveHalf, dropHalf } from './half.js';
import { $, esc, md, ic, act, paint, bar, barMark, buzz, combo, ring, burst, awake, fin, toast, SITE, glide } from './ui.js';
import { chatHref } from './ask.js';

// the five traps in everyday words
const PLAIN = {
  Y: 'Metin bundan hiç söz etmiyor. Kulağa mantıklı gelse de seçme.',
  T: 'Metin bunun tersini söylüyor. Artış ya da azalış, olumsuzluk, neden ya da sonuç: hangisi ters dönmüş?',
  K: 'Metin bu kadar kesin konuşmuyor. “all, only, never, always” gibi sözlere dikkat.',
  S: 'Bu metinde geçiyor ama sorulan bu değil. Sorunun köküne geri dön.',
  A: 'Metindeki kelimeleri alıp başka bir şey söylüyor. Kelimeyi değil anlamı eşleştir.',
  M: 'Soru metinde geçmeyeni istiyor; bu ise metinde geçiyor.'
};
const norm = t => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').toLowerCase();
// the sentences an explanation quotes: one or two, else the question is not walked
export function proofOf(why, s) {
  const low = s.map(norm), hit = new Set();
  for (const m of String(why || '').matchAll(/"([^"]+)"/g)) for (const part of m[1].replace(/\*\*/g, '').split(/\s*\.\.\.\s*/)) { const t = norm(part.trim()), i = t.length > 7 ? low.findIndex(l => l.includes(t)) : -1; if (i >= 0) hit.add(i); }
  return hit.size === 1 || hit.size === 2 ? [...hit].sort((a, b) => a - b) : null;
}
const reasonOf = (q, j) => { const c = q.trap && q.trap[j], note = q.whyNot && q.whyNot[j]; return TRAP[c] ? `<b>${TRAP[c]}.</b> ${note ? esc(note) : PLAIN[c]}` : note ? esc(note) : ''; };

// under an ordinary reading question: what the chosen trap means, and the answering sentence in Turkish
export function readingHelp(q, i) {
  if (q.sec !== 'rea') return '';
  const p = textOf(q), c = i >= 0 && i !== q.a && q.trap && !(q.whyNot && q.whyNot[i]) ? q.trap[i] : '';
  const s = p == null ? null : split(q.passage), hit = s && proofOf(q.why, s);
  const out = (TRAP[c] ? `<p><i>Senin şıkkın</i><b>${TRAP[c]}.</b> ${PLAIN[c]}</p>` : '') + (hit ? `<p><i>Cevap cümlesinin Türkçesi</i>${hit.map(k => esc(CEV[p][k])).join(' … ')}</p>` : '');
  return out ? `<div class="yol-h">${out}</div>` : '';
}

// texts with at least three questions that can be walked; one that waits for a mock stays out
export function texts() {
  if (!BANK || !CEV) return [];
  const wait = held(), by = {};
  for (const b of BANK.items) if (b.c === 'rea' && !b.ret && b.p != null && !N.flags[b.id] && !(b.id[0] === 'd' && N.ex['m' + b.id[1]])) (by[b.p] = by[b.p] || []).push(b);
  return Object.entries(by).map(([p, g]) => {
    const s = split(BANK.passages[p]); if (g.some(wait) || !CEV[p] || CEV[p].length !== s.length) return null;
    return { p: +p, q: g.filter(b => b.o.length === 5 && [0, 1, 2, 3].every(k => b.n && b.n[k] || TRAP[(b.z || '')[k]]) && proofOf(b.y, s)) };
  }).filter(x => x && x.q.length >= 3);
}
// first the texts where something was missed, then ones read before, then new ones; walked ones come back last
function choose(want) {
  const l = texts(), asked = want != null && l.find(x => x.p === want); if (asked) return asked;
  const got = new Set(firsts().map(e => e[3])), rank = x => N.yl[x.p] ? 4e12 + N.yl[x.p][0] : x.q.some(b => N.er[b.id]) ? 0 : x.q.some(b => got.has(b.id)) ? 1e12 : 2e12;
  return l.map(x => [x, rank(x) + Math.random() * 1e9]).sort((a, b) => a[1] - b[1]).map(y => y[0])[0];
}
export const yolCount = () => Object.keys(N.yl).length;

let A = null, over = () => {};
const cur = () => A.qs[A.i];
const fresh = () => Object.assign(A, { phase: 'find', miss: 0, cuts: 0, bad: [], struck: [], clean: true, note: '', tr: false, mine: undefined });
const orderOf = c => c.q.o.map(o => c.b.o.indexOf(o));
function keep(at = A.i, state = A) {
  saveHalf('yl', 'Paragraf adım adım', at, A.qs.length, { p: A.p, ids: A.qs.map(c => c.b.id), ord: orderOf(A.qs[at]), res: A.res, traps: A.traps, key: A.key || null, phase: state.phase || 'find', miss: state.miss || 0, cuts: state.cuts || 0, bad: state.bad || [], struck: state.struck || [], clean: state.clean !== false });
}
export async function yolStart(onDone, key, want) {
  await Promise.all([loadBank(), loadCev()]);
  const h = getHalf('yl'), l = texts(), same = h && (want == null || h.s.p === want) && h.n < h.of && l.find(x => x.p === h.s.p && h.s.ids.every(id => x.q.some(b => b.id === id)));
  const t = same || choose(want); if (!t) return toast('Şu an uygun metin yok');
  const passage = BANK.passages[t.p], s = split(passage), lines = passage.split('\n').map(x => x.trim()).filter(Boolean).map(split);
  const ids = same ? h.s.ids : t.q.map(b => b.id), qs = ids.map((id, n) => { const b = BANK.by.get(id); return { b, q: bankQ(b, same && n === h.n ? h.s.ord : null), proof: proofOf(b.y, s) }; });
  over = onDone;
  A = { p: t.p, s, par: lines.reduce((a, x) => a + x.length, 0) === s.length ? lines : [s], qs, i: same ? h.n : 0, res: same ? h.s.res : [], traps: same ? h.s.traps : [], key: key || (same && h.s.key) || undefined, title: BANK.titles && BANK.titles[ids[0]] };
  fresh(); if (same) Object.assign(A, { phase: h.s.phase, miss: h.s.miss, cuts: h.s.cuts, bad: h.s.bad, struck: h.s.struck, clean: h.s.clean });
  awake(true); draw(); if (same) toast(`Kaldığın yerden: ${A.i + 1} / ${A.qs.length}`);
}
function draw() {
  const c = cur(); let k = 0;
  paint(`${bar('ylexit', A.qs.map((_, j) => A.res[j] == null ? {} : { r: A.res[j] }), A.i, 'rea')}<main class="quiz two kv yol"><section class="left"><div class="pass kt en" lang="en" id="kp">${A.par.map(l => `<p>${l.map(x => `<span class="ks" data-a="ylt|${k++}">${under(esc(x), c.q)}</span>`).join(' ')}</p>`).join('')}</div></section><section class="right"><p class="src"><b>Paragraf adım adım</b> ${A.title ? esc(A.title[1]) : ''}</p><p class="stem en" lang="en">${esc(c.q.s).replace(/____/g, '<mark class="gap">&nbsp;</mark>')}</p><div id="yol"></div></section></main>`, 'run', 'next');
  document.body.dataset.sec = 'rea'; step(true);
}
const optsHTML = (q, done) => `<div class="yol-os">${q.o.map((o, j) => { const cut = A.struck.includes(j), right = done && j === q.a, why = right ? 'İşaretli cümle bunu söylüyor.' : cut || done ? reasonOf(q, j) : ''; return `<button class="yol-o${cut ? ' cut' : ''}${right ? ' ok' : ''}" data-a="ylx|${j}" ${cut || done ? 'disabled' : ''}><i>${'ABCDE'[j]}</i><span lang="en">${esc(o)}</span>${why ? `<small lang="tr">${why}</small>` : ''}</button>`; }).join('')}</div>`;
function step(first) {
  const box = $('#yol'); if (!box) return;
  const c = cur(), q = c.q, done = A.phase === 'done', finding = A.phase === 'find', kp = $('#kp'), sp = [...kp.querySelectorAll('.ks')];
  kp.classList.toggle('hunt', finding);
  $('main.yol').classList.toggle('found', !finding); // the sentence is marked in the text: the window can be small, the choices come up
  sp.forEach((e, k) => { e.classList.toggle('ok', !finding && c.proof.includes(k)); e.classList.toggle('bad', finding && A.bad.includes(k)); e.classList.toggle('yl-lit', finding && A.miss > 1 && c.proof.includes(k)); });
  const note = A.note && !done ? `<p class="yol-w" role="status">${A.note}</p>` : '';
  if (finding) box.innerHTML = `<p class="yol-n"><i>1 / 3</i>${qType(c.b.s) === 'n' ? 'Şıklarda sayılanlar hangi cümlede? Metinde dokun.' : 'Cevabın saklandığı cümleyi bul: metinde dokun.'}</p>${note}<ul class="yol-peek">${q.o.map(o => `<li lang="en">${esc(o)}</li>`).join('')}</ul>`;
  else {
    const extra = String(q.why || '').replace(/"[^"]*"/g, '').replace(/[\s.…:;,-]+/g, ' ').trim().length > 12; // words of its own beside the quotation
    const card = `<div class="yol-c">${A.tr || done ? `<p class="yol-t"><b>Cevap cümlesi:</b> ${c.proof.map(k => esc(CEV[A.p][k])).join(' … ')}</p>` : '<button class="lnk" data-a="yltr">İşaretli cümlenin Türkçesi</button>'}</div>`;
    box.innerHTML = `${done ? `<h3 class="yol-v ${A.res[A.i] ? 'ok' : 'no'}">${ic('check')}${A.res[A.i] ? 'İlk denemede' : 'Doğrusu bu'}</h3>${card}` : `${card}<p class="yol-n"><i>${A.phase === 'cut' ? '2 / 3' : '3 / 3'}</i>${A.phase === 'cut' ? `Yanlış olduğundan emin olduğun bir şıkka dokun (${A.cuts + 1} / 2).` : 'Şimdi kalan üçten doğruyu seç.'}</p>`}${note}${optsHTML(q, done)}
${done ? `${extra ? `<p class="kwhy">${md(q.why)}</p>` : ''}${SITE ? `<a class="lnk csor" target="_blank" rel="noopener" href="${chatHref(q, A.mine)}">Hâlâ anlamadım: Claude’a sor</a>` : ''}<button class="b1 go" data-a="ylnext"><span>${A.i + 1 < A.qs.length ? 'Sonraki soru' : 'Sonuç'}</span></button>` : ''}`;
  }
  // the sentence in question is brought into view inside the text's own window
  const at = !finding ? sp[c.proof[0]] : A.miss > 1 ? sp[c.proof[0]] : null;
  if (at) kp.scrollTo({ top: at.offsetTop - kp.offsetTop - kp.clientHeight * .3, behavior: first || matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  // two struck with their reasons can push what is left to choose from off the screen: the page moves up, the question staying in view
  if (A.phase === 'pick') { const last = box.querySelector('.yol-os').lastElementChild, d = Math.min(last.getBoundingClientRect().bottom + 40 - innerHeight, $('.yol .stem').getBoundingClientRect().top - $('.bar').getBoundingClientRect().bottom - 8); if (d > 4) { glide(); scrollBy({ top: d, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } }
}
// a word of the question that the answering sentence also has
const STOP = /^(that|this|with|from|which|what|when|where|about|their|there|they|them|have|been|were|will|would|than|most|some|more|into|also|only|such|because|passage|according|author|following|could|does|other|these|those|best|mainly|stated)$/;
const keyWord = (stem, l) => (stem.toLowerCase().match(/[a-z]{4,}/g) || []).find(w => !STOP.test(w) && l.some(s => (s.toLowerCase().match(/[a-z]{4,}/g) || []).some(x => x.slice(0, 5) === w.slice(0, 5)))) || '';
act.ylt = k => {
  if (!A || A.phase !== 'find') return; const c = cur(); k = +k;
  if (c.proof.includes(k)) { A.phase = 'cut'; A.note = ''; buzz(1); }
  else {
    const w = keyWord(c.b.s, c.proof.map(i => A.s[i])); A.miss++; A.clean = false; A.bad.push(k); buzz(2);
    A.note = A.miss > 1 ? 'Cümleyi senin için işaretledim; ona dokun.' : w ? `Orada değil. Sorudaki <b lang="en">“${w}”</b> sözünü ya da aynı anlamlısını ara.` : 'Orada değil. Sorudaki şeyi metin başka kelimelerle söylüyor olabilir.';
  }
  keep(); step();
};
act.yltr = () => { if (A) { A.tr = true; step(); } };
act.ylx = j => {
  if (!A || A.phase !== 'cut' && A.phase !== 'pick') return; j = +j; const q = cur().q; if (A.struck.includes(j)) return;
  if (A.phase === 'cut') {
    if (j === q.a) { A.clean = false; A.note = 'Bunu eleme: işaretli cümleyle bir daha karşılaştır.'; buzz(2); }
    else { A.struck.push(j); A.cuts++; A.note = ''; buzz(1); if (A.cuts >= 2) A.phase = 'pick'; }
  } else if (j !== q.a) { if (A.mine == null) A.mine = j; A.struck.push(j); A.clean = false; markTrap(q, j); if (q.trap && TRAP[q.trap[j]]) A.traps.push(q.trap[j]); A.note = 'Bu değil. Nedeni şıkkın altında.'; buzz(2); }
  else return solved();
  keep(); step();
};
function solved() {
  const c = cur(); A.phase = 'done'; A.res[A.i] = A.clean ? 1 : 0; barMark(A.i, A.clean); combo(A.clean); buzz(1);
  if (!N.tq[c.b.id]) N.tq[c.b.id] = Date.now();
  tick('s'); const day = dayKey(), d = N.days[day] = N.days[day] || [0, 0, 0, 0]; d[3]++;
  if (A.i + 1 < A.qs.length) keep(A.i + 1, {}); else { N.yl[A.p] = [Date.now(), A.res.filter(Boolean).length, A.res.length]; if (A.key && N.plan) N.plan.done[A.key] = 1; dropHalf('yl'); }
  save(); step(); $('#yol .yol-v').scrollIntoView({ block: 'start' });
}
act.ylnext = () => { if (!A || A.phase !== 'done') return; A.i++; if (A.i < A.qs.length) { fresh(); draw(); scrollTo(0, 0); } else end(); };
act.ylexit = () => { awake(false); A = null; over(); };
let last = [];
function end() {
  awake(false); const { res, traps, qs, key, title } = A; A = null; last = qs.map(c => c.q);
  const n = res.length, ok = res.filter(Boolean).length, count = {}; traps.forEach(t => count[t] = (count[t] || 0) + 1); const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
  paint(`<main class="end"><header class="hd ar">${ok === n ? burst() : ''}<p class="kick">Paragraf adım adım${title ? ' · ' + esc(title[1]) : ''}</p>${ring(ok / n, `${ok} / ${n}`)}<h1>${ok === n ? 'Hepsi ilk denemede' : `${ok} soru ilk denemede`}</h1><p class="lead">Her soruda sıra aynı: önce cümleyi bul, sonra yanlışları ele.</p></header><div class="page">${top ? `<div class="yol-h"><p><i>Seni en çok çeken tuzak</i><b>${TRAP[top[0]]}.</b> ${PLAIN[top[0]]}</p></div>` : ''}<div class="box"><button class="rw" data-a="ylread"><span class="ti">${ic('text')}</span><span><b>Metni cümle cümle oku</b><small>Dokunduğun cümlenin Türkçesi açılır</small></span>${ic('next')}</button><button class="rw" data-a="ylmore"><span class="ti">${ic('again')}</span><span><b>Sıradaki metin</b><small>Bir tur daha yürü</small></span>${ic('next')}</button></div></div>${fin('yldone', key)}</main>`, 'plain');
  document.body.dataset.sec = 'rea';
}
act.ylread = () => openText(last);
act.ylmore = () => yolStart(over);
act.yldone = () => over();
