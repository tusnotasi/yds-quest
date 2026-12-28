// Evidence hunt: answer a reading question, then touch the sentence that settles it. Being right without the proof is told apart from knowing.
import { getHalf, saveHalf, dropHalf } from './half.js';
import { N, save, logAnswer } from './store.js';
import { BANK, bankQ, held, firsts, loadBank } from './data.js';
import { $, esc, md, ic, act, paint, bar, barMark, goBtn, awake, ring, burst, combo, buzz, toast } from './ui.js';
import { secArt } from './art.js';
import { under, markTrap } from './quiz.js';
// Sentences of a text, paragraph by paragraph.
export const sentences = p => p.split('\n').map(x => (x.match(/[^.!?]+(?:[.!?](?!\s|$)[^.!?]*)*[.!?]+["”’)]*|[^.!?]+$/g) || []).map(s => s.trim()).filter(Boolean));
const norm = t => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').toLowerCase();
// The sentences the explanation quotes. A question is huntable when the quotation points to one or two of them.
export function proof(b, passage) {
  const all = sentences(passage).flat(), q = [...(b.y || '').matchAll(/"([^"]+)"/g)].flatMap(m => m[1].replace(/\*\*/g, '').split(/\s*\.\.\.\s*/)).map(t => norm(t.trim())).filter(t => t.length > 7), hit = new Set();
  for (const g of q) all.forEach((s, i) => { if (norm(s).includes(g)) hit.add(i); });
  return hit.size === 1 || hit.size === 2 ? [...hit] : null;
}
// Every text with at least three huntable questions; one that waits for a mock stays out.
export function texts() {
  if (!BANK) return []; const wait = held(), by = {}; for (const b of BANK.items) if (b.c === 'rea' && !b.ret && !N.flags[b.id] && !(b.id[0] === 'd' && N.ex['m' + b.id[1]])) (by[b.p] = by[b.p] || []).push(b);
  return Object.values(by).filter(g => !g.some(wait)).map(g => ({ p: g[0].p, q: g.filter(b => proof(b, BANK.passages[b.p])) })).filter(x => x.q.length >= 3);
}
// First texts that have never been met, the longer ones before the short; after that the one hunted longest ago.
export function choose() {
  const got = new Set(firsts().map(e => e[3])), met = x => x.q.some(b => got.has(b.id) || N.er[b.id]), at = x => Math.max(0, ...x.q.map(b => (N.kv[b.id] || [0, 0, 0])[2]));
  return texts().map(x => [x, (met(x) ? 1 : 0) * 1e15 + at(x) * 10 - (x.q[0].lv === 3 ? 1e3 : 0) + Math.random()]).sort((a, b) => a[1] - b[1]).map(y => y[0])[0];
}
export const hunted = () => Object.keys(N.kv).length;
export const lastHunt = () => Math.max(0, ...Object.values(N.kv).map(v => v[2]));
// How often the sentence was found, over the last thirty questions.
export const rate = () => { const l = Object.values(N.kv).sort((a, b) => b[2] - a[2]).slice(0, 30); return l.length >= 5 ? Math.round(l.filter(v => v[1]).length / l.length * 100) : null; };
let D = null, home = () => {};
export async function hunt(onDone) {
  await loadBank(); const h = getHalf('kv'), was = h && texts().find(x => x.q[0].id === h.s.id && x.q.length > h.n), t = was || choose(); if (!t) return toast('Şu an avlanacak metin yok'); home = onDone;
  const passage = BANK.passages[t.p]; D = { t, passage, qs: t.q.map(b => ({ b, q: bankQ(b), proof: proof(b, passage) })), i: was ? h.n : 0, res: was ? h.s.res : [], title: BANK.titles && BANK.titles[t.q[0].id] }; awake(true); draw(); if (was) toast(`Kaldığın yerden: ${D.i + 1} / ${D.qs.length}`);
}
const textHTML = c => { let k = 0; return sentences(D.passage).map(l => `<p>${l.map(s => `<span class="ks" data-a="ks|${k++}">${under(esc(s), c.q)}</span>`).join(' ')}</p>`).join(''); };
function draw() {
  const c = D.qs[D.i]; D.sel = -1; D.done = false; D.t0 = Date.now();
  paint(`${bar('kexit', D.res.map(r => ({ r: r.a && r.p ? 1 : 0 })).concat(Array(D.qs.length - D.res.length).fill({})), D.i, 'rea')}<main class="quiz two kv"><section class="left"><div class="pass kt" id="kp">${textHTML(c)}</div></section><section class="right"><div class="kh" id="kh" aria-live="polite"></div><p class="src"><b>Kanıt avı</b> ${D.title ? esc(D.title[1]) : 'Paragraf'}</p><p class="stem en" lang="en">${esc(c.q.s).replace(/____/g, '<mark class="gap">&nbsp;</mark>')}</p><div class="opts lo" id="kopts">${c.q.o.map((o, j) => `<button class="opt" data-a="kpick|${j}" lang="en"><i>${'ABCDE'[j]}</i><span>${esc(o)}</span></button>`).join('')}</div><div id="kmore"></div></section></main>`, 'run', 'next');
  say(); document.body.dataset.sec = 'rea';
}
const say = () => { $('#kh').innerHTML = D.sel < 0 ? '<b>1.</b> Önce soruyu oku ve cevabını seç.' : '<b>2.</b> Şimdi metinde bu cevabı kanıtlayan cümleye dokun. <button class="lnk" data-a="kgive">Bulamadım</button>'; };
act.kpick = j => {
  if (!D || D.done) return; const first = D.sel < 0; D.sel = +j; document.querySelectorAll('#kopts .opt').forEach((b, k) => b.classList.toggle('sel', k === D.sel)); buzz();
  if (first) { say(); $('#kp').classList.add('hunt'); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
};
act.ks = k => { if (!D || D.done) return; if (D.sel < 0) return toast('Önce cevabını seç'); grade(+k); };
act.kgive = () => { if (D && !D.done && D.sel >= 0) grade(-1); };
function grade(k) {
  D.done = true; const c = D.qs[D.i], a = D.sel === c.q.a, p = c.proof.includes(k), secs = (Date.now() - D.t0) / 1000;
  D.res.push({ a, p }); if (D.i + 1 < D.qs.length) saveHalf('kv', 'Kanıt avı', D.i + 1, D.qs.length, { id: D.t.q[0].id, res: D.res }); else dropHalf('kv'); logAnswer('rea', a, c.q.id, secs, 5, c.b.d); markTrap(c.q, D.sel); N.kv[c.q.id] = [a ? 1 : 0, p ? 1 : 0, Date.now()]; save(); buzz(a && p ? 1 : 2); combo(a && p); barMark(D.i, a && p);
  const sp = [...document.querySelectorAll('#kp .ks')]; c.proof.forEach(i => sp[i] && sp[i].classList.add('ok')); if (k >= 0 && !p) sp[k].classList.add('bad');
  sp.forEach(e => e.removeAttribute('data-a')); const kp = $('#kp'); kp.classList.remove('hunt'); kp.classList.add('en'); kp.lang = 'en';
  document.querySelectorAll('#kopts .opt').forEach((b, j) => { b.disabled = true; b.classList.remove('sel'); b.classList.add('done'); if (j === c.q.a) b.classList.add('ok'); else if (j === D.sel) b.classList.add('no'); });
  const v = a && p ? ['ok', 'check', 'Sağlam', 'Cevabı metinden buldun.'] : a ? ['mid', 'aim', 'Doğru, ama kanıtı başka yerde', 'Yeşil cümleye bak: cevabı bu veriyor. Kanıtsız doğru, sınavda şansa kalır.'] : p ? ['mid', 'aim', 'Doğru cümleyi buldun', 'Ama cevap başka. Yeşil cümleyi bir kez daha oku, şıklarla karşılaştır.'] : ['no', 'x', 'İkisi de başka yerde', 'Aranan yer yeşil cümle. Sorudaki anahtar kelimeyi metinde ara.'];
  $('#kh').innerHTML = `<div class="kv1 ${v[0]}"><h3>${ic(v[1])}${v[2]}</h3><p>${v[3]}</p></div>`;
  $('#kmore').innerHTML = `${c.q.why ? `<p class="kwhy">${md(c.q.why)}</p>` : ''}${goBtn('knext', false, 0).replace('Anladım', D.i + 1 < D.qs.length ? 'Sonraki soru' : 'Sonuç')}`;
  const first = sp[c.proof[0]]; if (first) kp.scrollTo({ top: first.offsetTop - kp.offsetTop - kp.clientHeight * .3, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); scrollTo(0, 0);
}
act.knext = () => { if (!D || !D.done) return; D.i++; if (D.i < D.qs.length) draw(); else end(); };
act.kexit = () => { awake(false); D = null; home(); };
function end() {
  awake(false); const d = D; D = null; dropHalf('kv'); if (N.plan && N.plan.items.some(x => x.k === 'kv')) { N.plan.done.kv = 1; save(); }
  const n = d.res.length, A = d.res.filter(r => r.a).length, P = d.res.filter(r => r.p).length, lucky = d.res.filter(r => r.a && !r.p).length, misread = d.res.filter(r => !r.a && r.p).length, r = rate();
  paint(`<main class="end"><header class="hd ar">${secArt('rea')}${A === n && P === n ? burst() : ''}<p class="kick">Kanıt avı${d.title ? ', ' + esc(d.title[1]) : ''}</p>${ring(P / n, '%' + Math.round(P / n * 100), `data-up="${Math.round(P / n * 100)}" data-pre="%"`)}<h1>${P} / ${n} kanıt</h1><p class="lead">${A} / ${n} soruyu doğru cevapladın.</p></header><div class="page"><div class="box kres">${lucky ? `<p><b>${lucky}</b> soruyu doğru bildin ama kanıtı bulamadın: şansa bağlı kalmış olabilir.</p>` : ''}${misread ? `<p><b>${misread}</b> soruda doğru cümleyi buldun ama yanlış okudun: kelime ya da cümle yapısı engel olmuş olabilir.</p>` : ''}${!lucky && !misread && A === n ? '<p>Her doğrunun metinde bir dayanağı vardı. Sınavda aradığın tam olarak bu.</p>' : ''}${r != null ? `<p class="dim">Son sorularında kanıtı bulma oranın: <b>%${r}</b>.</p>` : ''}</div><div class="row"><button class="b1" data-a="kmorego">Yeni metin</button><button class="b2" data-a="kback">Paragrafa dön</button></div></div></main>`, 'plain'); document.body.dataset.sec = 'rea';
  act.kmorego = () => hunt(home); act.kback = () => home();
}
