// What set the chosen answer apart from the right one, told for the two of them side by side: what a connector needs,
// what a verb form says, what a word means. And the confusions kept (N.cp[id] = [what was chosen, when, times told
// apart since]) come back with those two choices alone.
import { N, save, dayKey, tick } from './store.js';
import { BAG, getQ, lookup } from './data.js';
import { $, esc, md, ic, act, paint, bar, barMark, buzz, combo, ring, burst, awake, fin, toast } from './ui.js';
import { getHalf, saveHalf, dropHalf } from './half.js';
import { byWord, STR } from './baglac.js';
import { stemHTML, whyHTML, noteFor } from './quiz.js';
import { form, feats, why, clue, lone, shaky, WHEN } from './yapi.js';
import { termsIn } from './terim.js';

const CON = new Set(['gra', 'clo', 'com']);
// words with more than one job (since: -den beri, or -diği için): one sense from the table would often be the wrong one
const MANY = /^(since|as|while|until|till|for|so|yet|after|before|once)$/i;
// the sentence the blank stands in; a cloze blank stands in the passage
export function around(q) {
  if (q.sec !== 'clo' || !q.passage) return q.s || '';
  const t = String(q.passage), n = (String(q.s).match(/^(\d+) numaralı/) || [])[1], at = n ? t.indexOf(`(${n})`) : t.indexOf('____'); if (at < 0) return t;
  const a = Math.max(t.lastIndexOf('. ', at), t.lastIndexOf('? ', at), t.lastIndexOf('! ', at), -2) + 2, e = t.slice(at).search(/[.?!](\s|$)/);
  return t.slice(a, e < 0 ? t.length : at + e + 1);
}
// may anything be said about the verb form of choice i here?
const unsure = (q, i) => (q.sec === 'gra' || q.sec === 'clo') && !!feats(q.o[i]) && (shaky(around(q), q.o[q.a]) || (lone(q.o[i]) && (!feats(q.o[q.a]) || lone(q.o[q.a]))));
function part(sec, p) {
  if (MANY.test(p)) return '';
  if (sec !== 'voc' && CON.has(sec)) {
    const c = BAG && byWord(p); if (c) return `${c.tr} · ${STR[c.s]}`;
    if (sec !== 'com') { const f = form(p); if (f) return `${f.label}: ${f.use}`; }
  }
  if ((sec === 'voc' || sec === 'clo' || (sec === 'gra' && p.length > 3)) && !/\s\S+\s\S+\s/.test(p)) { const h = lookup(p); if (h && h.m) return h.m; }
  return '';
}
// every blank of a two-blank choice is told; nothing is said unless all of it can be
export function explain(sec, text) {
  const parts = String(text).split(' / ').map(x => x.trim()), told = parts.map(p => part(sec, p)); if (!told.every(Boolean)) return '';
  return parts.length > 1 ? told.map((t, i) => `${esc(parts[i])}: ${esc(t)}`).join('<br>') : esc(told[0]);
}
// where each of the two sits in time: a mark for a moment, a stroke for a stretch
const AT = { earlier: [8, 0], past: [30, 0], untilnow: [30, 32], now: [62, 0], general: [4, 92], future: [86, 0], futuredone: [62, 24] };
const line = (cls, f) => `<i class="sdg-l ${cls}" style="left:${AT[f.t][0]}%;width:${AT[f.t][1] || 0}%"></i>`;
const plainOf = f => `${WHEN[f.t]} · ${f.p ? 'özneye yapılıyor' : 'özne yapıyor'}${f.c ? ' · sürüyor' : ''}`;
// for two verb forms: the two questions, the time line, and why each of the other choices falls
function tenseHTML(q, i) {
  const a = feats(q.o[i]), b = feats(q.o[q.a]); if (!a || !b) return ''; const s = around(q), reasons = why(q.o[i], q.o[q.a], s); if (!reasons.length) return '';
  const c = clue(s, q.o[q.a]), row = (cls, head, o, f) => `<div class="frk-r ${cls}"><em>${head}</em><b lang="en">${esc(o)}</b><span>${plainOf(f)} <small>${esc(f.label.split(' (')[0])}</small></span></div>`;
  const others = q.o.map((o, j) => [o, j, why(o, q.o[q.a], s)]).filter(([, j, w]) => j !== q.a && j !== i && w.length);
  return `<div class="frk sdg"><p class="frk-h">Zaman çizgisinde fark</p>${c ? `<p class="sdg-c">Cümledeki ipucu: <b lang="en">${esc(c.word)}</b> → ${WHEN[c.t]}.</p>` : ''}
<div class="sdg-line" role="img" aria-label="Seçtiğin: ${WHEN[a.t]}. Doğrusu: ${WHEN[b.t]}."><div>${line('no', a)}</div><div>${line('ok', b)}</div><p><span>önce</span><span>geçmiş</span><span>şimdi</span><span>gelecek</span></p></div>
${row('no', 'Seçtiğin', q.o[i], a)}${row('ok', 'Doğrusu', q.o[q.a], b)}${others.length && !q.plain /* each has its own written reason */ ? `<details class="sdg-all"><summary>Öteki şıklar neden olmaz?</summary>${others.map(([o, , w]) => `<p><b lang="en">${esc(o)}</b> ${w.map(x => x.k.toLocaleLowerCase('tr')).join(' ve ')}: ${w.map(x => x.t).join(' ')}</p>`).join('')}</details>` : ''}</div>`;
}
// one line that goes right under the explanation; the whole comparison stands further down
export function gistHTML(q, i) {
  if (i < 0 || i === q.a || (q.sec !== 'gra' && q.sec !== 'clo')) return ''; const a = feats(q.o[i]), b = feats(q.o[q.a]); if (!a || !b) return '';
  return why(q.o[i], q.o[q.a], around(q)).map(r => `<p class="sdg-g"><b>${r.k}:</b> ${r.k === 'Zaman tutmuyor' ? `seçtiğin “${WHEN[a.t]}” diyor, cümle “${WHEN[b.t]}” istiyor.` : r.k === 'Süreklilik tutmuyor' ? (b.c ? 'cümledeki iş o sırada sürüyor.' : 'cümledeki iş bitmiş.') : b.p ? 'cümlede iş özneye yapılıyor.' : 'cümlede işi özne yapıyor.'}</p>`).join('');
}
export function compareHTML(q, i) {
  if (i < 0 || i === q.a || unsure(q, i) || (feats(q.o[i]) && unsure(q, q.a))) return '';
  if (q.sec === 'gra' || q.sec === 'clo') { const t = tenseHTML(q, i); if (t) return t; }
  const a = explain(q.sec, q.o[i]), b = explain(q.sec, q.o[q.a]); if (!a || !b || a === b) return '';
  const row = (cls, head, o, t) => `<div class="frk-r ${cls}"><em>${head}</em><b lang="en">${esc(o)}</b><span>${t}</span></div>`;
  return `<div class="frk"><p class="frk-h">Fark ne?</p>${row('no', 'Seçtiğin', q.o[i], a)}${row('ok', 'Doğrusu', q.o[q.a], b)}</div>`;
}
// for a second chance: only what the chosen one is, which gives nothing away
export const chosenHTML = (q, i) => { if (unsure(q, i)) return ''; const f = (q.sec === 'gra' || q.sec === 'clo') && feats(q.o[i]); const t = f ? `“${plainOf(f)}” anlatır.` : explain(q.sec, q.o[i]); return t ? `<p class="frk-one"><b lang="en">${esc(q.o[i])}</b> ${t}</p>` : ''; };

// ---- the confusions, kept and asked again
const fit = q => q && !q.passage && q.sec !== 'irr';
export function confused(q, i) { if (fit(q) && i >= 0 && i !== q.a) N.cp[q.id] = [q.o[i], Date.now(), 0]; }
export const pairs = () => Object.entries(N.cp).filter(([, v]) => v[2] < 2).sort((a, b) => b[1][1] - a[1][1]);
let D = null, home = () => {};
const keep = () => saveHalf('cp', 'İkisi arasında', D.i, D.ids.length, { ids: D.ids, res: D.res });
export async function duel(onDone) {
  home = onDone; const h = getHalf('cp'), ids = h ? h.s.ids : pairs().slice(0, 8).map(x => x[0]);
  const qs = await Promise.all(ids.map(getQ)), ok = ids.map((id, k) => fit(qs[k]) && N.cp[id] && qs[k].o.includes(N.cp[id][0]) && qs[k].o[qs[k].a] !== N.cp[id][0]);
  // what can no longer be asked (a question taken out, or changed) is let go
  ids.forEach((id, k) => { if (!ok[k] && N.cp[id]) N.cp[id][2] = 2; });
  const good = ids.filter((_, k) => ok[k]); if (!good.length) { dropHalf('cp'); save(); return toast('Ayıracak çift kalmadı'); }
  const resumed = h && good.length === ids.length && h.n < ids.length;
  D = { ids: good, qs: qs.filter((_, k) => ok[k]), i: resumed ? h.n : 0, res: resumed ? h.s.res : [] };
  awake(true); draw(); if (resumed) toast(`Kaldığın yerden: ${D.i + 1} / ${D.ids.length}`);
}
function draw() {
  const q = D.qs[D.i], wrong = q.o.indexOf(N.cp[D.ids[D.i]][0]), two = Math.random() < .5 ? [q.a, wrong] : [wrong, q.a]; D.two = two; D.wrong = wrong; D.lock = false;
  paint(`${bar('frexit', D.ids.map((_, j) => D.res[j] == null ? {} : { r: D.res[j] }), D.i, q.sec)}<main class="quiz frk-q"><p class="src"><b>İkisi arasında</b></p>${stemHTML(q)}<div class="frk-two">${two.map(k => `<button data-a="frpick|${k}" lang="${/[ğışİçöü]/.test(q.o[k]) ? 'tr' : 'en'}">${esc(q.o[k])}</button>`).join('')}</div><div id="lsfb"></div></main>`, 'run', 'next');
  document.body.dataset.sec = q.sec;
}
act.frpick = (k, b) => {
  if (!D || D.lock) return; D.lock = true; const q = D.qs[D.i], ok = +k === q.a, id = D.ids[D.i];
  document.querySelectorAll('.frk-two button').forEach((o, j) => { o.disabled = true; o.className = D.two[j] === q.a ? 'ok' : o === b ? 'no' : ''; });
  D.res[D.i] = ok ? 1 : 0; barMark(D.i, ok); buzz(ok ? 1 : 2); combo(ok);
  N.cp[id] = [N.cp[id][0], Date.now(), ok ? N.cp[id][2] + 1 : 0];
  tick('s'); const day = dayKey(), d = N.days[day] = N.days[day] || [0, 0, 0, 0]; d[3]++;
  if (D.i + 1 < D.ids.length) { D.i++; keep(); D.i--; } else { dropHalf('cp'); } save();
  $('#lsfb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><h3>${ic(ok ? 'check' : 'x')}${ok ? 'Ayırdın' : 'Öteki doğruydu'}</h3>${whyHTML(q)}${noteFor(q, D.wrong) ? `<div class="yd-w"><p><i>Öteki şık neden olmaz</i><b lang="en">${esc(q.o[D.wrong])}</b></p>${noteFor(q, D.wrong)}</div>` : ''}${q.plain ? '' : gistHTML(q, D.wrong)}${compareHTML(q, D.wrong)}</div><button class="b1 go" data-a="frnext"><span>${D.i + 1 < D.ids.length ? 'Devam' : 'Sonuç'}</span></button>`;
  termsIn($('#lsfb .fb')); $('#lsfb .go').scrollIntoView({ block: 'nearest' });
};
act.frnext = () => { if (!D || !D.lock) return; D.i++; if (D.i < D.ids.length) draw(); else end(); };
act.frexit = () => { awake(false); D = null; home(); };
function end() {
  awake(false); const d = D; D = null; const ok = d.res.filter(Boolean).length, n = d.ids.length, left = pairs().length;
  paint(`<main class="end"><header class="hd ar">${ok === n ? burst() : ''}<p class="kick">İkisi arasında</p>${ring(ok / n, `${ok} / ${n}`)}<h1>${ok === n ? 'Hepsini ayırdın' : `${ok} tanesini ayırdın`}</h1><p class="lead">İki kez doğru ayırdığın çift listeden çıkar. Kalan çift: ${left}.</p></header><div class="page">${left ? `<div class="box"><button class="rw" data-a="frmore"><span class="ti">${ic('again')}</span><span><b>Bir tur daha</b><small>En çok 8 soru</small></span>${ic('next')}</button></div>` : ''}</div>${fin('frdone')}</main>`, 'plain');
}
act.frmore = () => duel(home); act.frdone = () => home();
