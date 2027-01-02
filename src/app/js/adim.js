// Grammar step by step: the way to the answer is walked, not read. Touch the word that shows the time, say what it tells
// and who does the action, then fill the blank; every wrong choice has its own reason, written by hand (tools/adim.json),
// so nothing here is guessed from the shape of a word. Once a unit is mostly right the steps are hidden and only the
// blank is left, with the steps one touch away. N.ad[unit] = [at, level, day it is due, right at the first try, of].
import { N, save, dayNo, dayKey, tick } from './store.js';
import { GUIDE } from './data.js';
import { $, esc, md, ic, act, paint, bar, barMark, buzz, combo, ring, burst, awake, fin, planDone, sheet, toast, speak, SITE } from './ui.js';
import { chatHref } from './ask.js';
import { getHalf, saveHalf, dropHalf } from './half.js';
import { termsIn } from './terim.js';
import { feats } from './yapi.js';
import { byWord } from './baglac.js';
import { sema } from './sema.js';

const GAP = [2, 5, 12, 30]; // days until a unit comes back, by level
const ROUND = 6;
// a round's sentences: up to two that were missed last time, then ones not met yet, then the rest
function sentences(u) {
  const r = N.ad[u.id] || [], seen = new Set(r[5] || []), missed = shuffle((r[6] || []).filter(j => u.x[j])).slice(0, 2), rest = shuffle(u.x.map((_, j) => j).filter(j => !missed.includes(j)));
  return shuffle([...missed, ...[...rest.filter(j => !seen.has(j)), ...rest.filter(j => seen.has(j))].slice(0, ROUND - missed.length)]);
}
// which unit teaches what an exam question asks, where its choices make that plain
export function adimFor(q) {
  if (!['gra', 'clo', 'com'].includes(q.sec)) return null;
  const o = q.o.map(x => String(x).toLowerCase().trim()), n = re => o.filter(x => re.test(x)).length, v = o.map(x => feats(x)).filter(Boolean), iff = q.sec !== 'clo' && /\bif\b/i.test(q.s);
  const id = n(/^(who|whom|which|whose|where)$|^(in|of|to|by|at|on|for|with) (which|whom)$/) >= 3 ? 'ilgi'
    : n(/^(would|could|might|must|may|should|can't|cannot|needn't|will)( not)? have \w+/) >= 3 ? (iff ? 'kosul' : 'modal')
    : n(/^to \w+$/) && n(/^\w+ing$/) && n(/^(to )?\w+$/) >= 4 ? 'ing'
    : v.length >= 3 ? (iff ? 'kosul' : new Set(v.map(x => x.p)).size > 1 ? (new Set(v.map(x => x.t)).size > 1 ? 'iki' : 'kim') : 'zaman')
    : q.sec !== 'com' && o.filter(x => /^(at|on|in|by|for|since|from|to|of|with|until|during|about|into|over|under|between|among|through|within|upon|against|towards?)$/.test(x)).length >= 4 ? 'edat'
    : o.filter(x => byWord(x)).length >= 3 ? 'baglac' : '';
  return byId(id) || null;
}
const units = () => GUIDE.adim || [];
const byId = id => units().find(u => u.id === id);
export const adimKnown = () => units().filter(u => N.ad[u.id]).length;
export const adimCount = () => units().length;
// the unit to open now: one left half way, one whose day has come, the next new one, else the weakest
export function adimNext() {
  const l = units(); if (!l.length) return null;
  return l.find(u => getHalf('ad:' + u.id)) || l.filter(u => N.ad[u.id] && N.ad[u.id][2] <= dayNo()).sort((a, b) => N.ad[a.id][2] - N.ad[b.id][2])[0] || l.find(u => !N.ad[u.id]) || [...l].sort((a, b) => N.ad[a.id][1] - N.ad[b.id][1] || N.ad[a.id][0] - N.ad[b.id][0])[0];
}
export function adimRows() {
  const t = dayNo(), nx = adimNext();
  return units().map((u, n) => { const r = N.ad[u.id], h = getHalf('ad:' + u.id), hot = h || (r && r[2] <= t) || u === nx, state = h ? `Yarıda: ${h.n} / ${h.of}` : !r ? (u === nx ? 'Sıradaki' : 'Yeni') : r[2] <= t ? 'Tekrar zamanı' : `${r[3]} / ${r[4]} · ${r[2] - t} gün sonra`;
    return `<li><button data-a="adopen|${u.id}"><i class="lsn${r ? ' on' : ''}">${r ? ic('check') : n + 1}</i><span><b>${esc(u.t)}</b><small>${esc(u.s)}</small></span><em class="${hot ? 'hot' : ''}">${state}</em></button></li>`; }).join('');
}

let A = null;
const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const item = () => A.u.x[A.list[A.i]];
const keep = (at = A.i) => saveHalf('ad:' + A.u.id, 'Adım adım: ' + A.u.t, at, A.list.length, { list: A.list, res: A.res, k: A.k, bad: A.bad, solo: A.solo, open: A.open, key: A.key || null });
const rule = u => `<h2>${esc(u.t)}</h2><ul class="adm-i">${u.idea.map(x => `<li>${md(x)}</li>`).join('')}</ul>${sema(u.id)}`;

export function adimOpen(id, onDone, key) {
  const u = byId(id); if (!u) return onDone(); const h = getHalf('ad:' + id), solo = !!(N.ad[id] && N.ad[id][1] >= 1);
  const go = h && h.s.list.every(j => u.x[j]) && h.n < h.of;
  A = { u, onDone, key: key || (go && h.s.key) || undefined, list: go ? h.s.list : sentences(u), i: go ? h.n : 0, res: go ? h.s.res : [], solo: go ? h.s.solo : solo };
  awake(true);
  if (go) { fresh(h.s.k, h.s.bad, h.s.open); toast(`Kaldığın yerden: ${A.i + 1} / ${A.list.length}`); }
  else if (!N.ad[id]) intro(); else fresh();
}
function intro() {
  A.lock = true; const u = A.u;
  paint(`${bar('adexit', A.list.map(() => ({})), 0, 'gra')}<main class="drill ls adm"><div class="adm-card">${rule(u)}</div><p class="dim">${A.list.length} cümle. Her birinde sana küçük sorular soracağım; yanlış yaparsan nedenini söyleyeceğim.</p><button class="b1" data-a="adgo">Başla</button></main>`, 'run', 'next');
  document.body.dataset.sec = 'gra';
}
act.adgo = () => { if (A) fresh(); };
// a new sentence: its choices are drawn in a new order, and help starts from nothing
function fresh(k = 0, bad = false, open = false) {
  const it = item(); Object.assign(A, { k, bad, open: open || !A.solo, lock: false, done: false, miss: 0, picked: undefined, off: [], note: '', opts: shuffle(it[3].map((_, j) => j)) });
  paint(`${bar('adexit', A.list.map((_, j) => A.res[j] == null ? {} : { r: A.res[j] }), A.i, 'gra')}<main class="drill ls adm"><div id="adm"></div></main>`, 'run', 'next');
  document.body.dataset.sec = 'gra'; draw();
}
const bare = w => w.replace(/[.,;:!?“”"]/g, '').toLowerCase();
const clueWords = () => { const n = A.u.steps.findIndex(s => s.tap); return n < 0 ? [] : item()[2][n].split(' ').map(x => x.toLowerCase()); };
const right = k => { const v = item()[2][k]; return Array.isArray(v) ? v[0] : v; };
function sentence() {
  const it = item(), s = A.u.steps[A.k], tapping = A.open && !A.done && s && s.tap, found = A.u.steps.some((x, k) => x.tap && k < A.k) || A.done, words = clueWords();
  return it[0].split(' ').map((w, n) => {
    if (w.includes('____')) return w.replace('____', A.done ? `<b class="adm-f">${esc(it[3][0])}</b>` : '<span class="adm-gap" aria-label="boşluk">…</span>');
    const lit = words.includes(bare(w));
    if (tapping) return `<button class="adm-w${A.miss > 1 && lit ? ' lit' : ''}${A.off.includes('w' + n) ? ' no' : ''}" data-a="adtap|${n}">${esc(w)}</button>`;
    return found && lit ? `<mark class="adm-c">${esc(w)}</mark>` : esc(w);
  }).join(' ');
}
function stepsHTML() {
  const it = item(), u = A.u, total = u.steps.length + 1; if (A.done) return '';
  const past = A.open ? u.steps.slice(0, A.k).map((s, k) => `<li class="ok">${ic('check')}<span>${s.tap ? 'İpucu: <b lang="en">' + esc(it[2][k]) + '</b>' : esc(s.o[right(k)])}</span></li>`).join('') : '';
  const s = A.open ? u.steps[A.k] : null;
  const now = s ? `<li class="now"><p><i>${A.k + 1} / ${total}</i>${esc(s.q)}</p>${s.tap ? '' : `<div class="adm-o">${s.o.map((o, j) => `<button data-a="adpick|${j}" ${A.off.includes(j) ? 'disabled class="no"' : ''}>${esc(o)}</button>`).join('')}</div>`}</li>`
    : `<li class="now"><p>${A.open ? `<i>${total} / ${total}</i>` : ''}Şimdi boşluğu doldur.</p><div class="adm-o en">${A.opts.map(j => `<button lang="en" data-a="adfill|${j}" ${A.off.includes(j) ? 'disabled class="no"' : ''}>${esc(it[3][j])}</button>`).join('')}</div></li>`;
  return `<ol class="adm-p">${past}${now}</ol>`;
}
// a reason that only puts the wrong choice into Turkish does not say why it is wrong: the sentence's own clue is added
// (told in full while solving; once the whole reason stands above, one short line is enough)
function reason(j) {
  const it = item(), r = it[4][j - 1], k = A.u.steps.findIndex(s => s.tail), v = k < 0 ? null : it[2][k];
  if (!/^(Yine )?“[^”]+” (olur|demek)\.$/.test(r) || !Array.isArray(v)) return r;
  return `${r} ${!A.done ? `Oysa burada: ${v[1]}` : right(k) ? 'Yani işi özneye yaptırır.' : 'Yani işi özneye yapılmış gibi söyler.'}`;
}
// why the right choice is right, step by step, in the words of this sentence
const because = () => A.u.steps.map((s, k) => { const v = item()[2][k]; if (s.tap) return `<li>Baktığın söz: <b lang="en">${esc(v)}</b></li>`; const j = right(k); return `<li><b>${esc(s.o[j])}.</b> ${md(Array.isArray(v) ? v[1] : s.why[j])}${s.tail ? ' ' + esc(s.tail[j]) : ''}</li>`; }).join('');
function doneHTML() {
  const it = item();
  return `<div class="fb ${A.bad ? 'no' : 'ok'}"><h3>${ic('check')}${A.bad ? 'Doğrusu bu' : 'İlk denemede doğru'}</h3><p class="adm-tr">${esc(it[1])}</p><p class="adm-h2">Neden <span lang="en">“${esc(it[3][0])}”</span>?</p><ol class="adm-why">${because()}</ol><p class="adm-h2">Öteki şıklar neden olmaz?</p>${it[4].map((_, j) => `<p class="adm-n"><b lang="en">${esc(it[3][j + 1])}</b> ${md(reason(j + 1))}</p>`).join('')}${SITE ? `<a class="lnk csor" target="_blank" rel="noopener" href="${chatHref({ sec: 'gra', s: it[0], o: it[3], a: 0 }, A.picked)}">Hâlâ anlamadım: Claude’a sor</a>` : ''}</div><button class="b1 go" data-a="adnext"><span>${A.i + 1 < A.list.length ? 'Sıradaki cümle' : 'Sonuç'}</span></button>`;
}
function draw() {
  const box = $('#adm'); if (!box) return;
  box.innerHTML = `<div class="adm-card"><p class="src"><b>${esc(A.u.t)}</b><span>${A.open ? 'Adım adım' : 'Kendin çöz'}</span></p><p class="adm-s en" lang="en">${sentence()}</p>
<div class="adm-u"><button data-a="adrule">Kuralı hatırlat</button><button data-a="adsay" aria-label="Cümleyi dinle">${ic('sound')}</button>${A.done ? '' : A.showTr === A.i ? '' : '<button data-a="adtr">Türkçesi</button>'}${!A.open && !A.done ? '<button data-a="adsteps">Adımlarla çöz</button>' : ''}</div>${!A.done && A.showTr === A.i ? `<p class="adm-tr">${esc(item()[1])}</p>` : ''}</div>
${stepsHTML()}${A.note && !A.done ? `<p class="adm-h" role="status">${A.note}</p>` : ''}${A.done ? doneHTML() : ''}`;
  termsIn(box.querySelector('.adm-h')); termsIn(box.querySelector('.fb'));
  if (A.done) box.querySelector('.fb').scrollIntoView({ block: 'start' }); /* from its top: why it is right comes first */ else { const n = box.querySelector('.adm-h') || box.querySelector('.now'); if (n && n.getBoundingClientRect().bottom > innerHeight) n.scrollIntoView({ block: 'end' }); }
}
const miss = note => { A.bad = true; A.miss++; A.note = note; buzz(2); combo(false); };
const advance = () => { A.k++; A.miss = 0; A.off = []; A.note = ''; buzz(1); keep(); };
act.adtap = n => {
  if (!A || A.lock || A.done) return; const s = A.u.steps[A.k]; if (!s || !s.tap) return;
  const w = item()[0].split(' ')[+n]; if (clueWords().includes(bare(w))) advance(); else { A.off.push('w' + n); miss(esc(A.miss ? 'Zamanı gösteren sözü senin için işaretledim; ona dokun.' : s.miss)); keep(); }
  draw();
};
act.adpick = j => {
  if (!A || A.lock || A.done) return; const s = A.u.steps[A.k]; if (!s || s.tap) return;
  if (+j === right(A.k)) advance();
  else { const v = item()[2][A.k]; A.off.push(+j); miss(md(Array.isArray(v) ? v[1] : s.why[right(A.k)])); keep(); }
  draw();
};
act.adfill = j => {
  if (!A || A.lock || A.done) return; j = +j;
  if (j !== 0) { if (A.picked == null) A.picked = j; A.off.push(j); miss(`<b lang="en">${esc(item()[3][j])}</b> olmaz: ${md(reason(j))}`); keep(); return draw(); }
  A.done = true; A.res[A.i] = A.bad ? 0 : 1; barMark(A.i, !A.bad); buzz(1); combo(!A.bad);
  tick('s'); const day = dayKey(), d = N.days[day] = N.days[day] || [0, 0, 0, 0]; d[3]++;
  if (A.i + 1 < A.list.length) { const { k, bad, open } = A; A.k = 0; A.bad = false; A.open = !A.solo; keep(A.i + 1); Object.assign(A, { k, bad, open }); } else finish();
  save(); draw();
};
act.adnext = () => { if (!A || !A.done) return; A.i++; if (A.i < A.list.length) fresh(); else end(); };
act.adsteps = () => { if (!A || A.done) return; A.open = true; A.bad = true; /* solved with help */ A.k = 0; keep(); draw(); };
act.adtr = () => { if (!A) return; A.showTr = A.i; draw(); };
act.adsay = () => { if (A) speak(item()[0].replace('____', A.done ? item()[3][0] : '… ')); };
act.adrule = () => { if (A) sheet(`${rule(A.u)}<div class="row"><button class="b1" data-a="close">Tamam</button></div>`); };
act.adexit = () => { awake(false); const d = A.onDone; A = null; d(); };
// the unit is put away with the last answer, so that nothing is lost if the screen is left before the summary
function finish() {
  const of = A.list.length, ok = A.res.filter(Boolean).length, was = N.ad[A.u.id];
  const level = ok >= of - 1 ? Math.min((was ? was[1] : 0) + 1, 4) : ok >= of - 2 ? (was ? was[1] : 0) : 0;
  const met = new Set([...(was && was[5] || []), ...A.list]); // once all have been met, the count of them starts again
  N.ad[A.u.id] = [Date.now(), level, dayNo() + (level ? GAP[level - 1] : 1), ok, of, met.size < A.u.x.length ? [...met] : [...A.list], A.list.filter((_, n) => !A.res[n])];
  if (A.key && N.plan) N.plan.done[A.key] = 1; dropHalf('ad:' + A.u.id);
}
function end() {
  awake(false); const { u, key, res, list, onDone } = A, r = N.ad[u.id], of = list.length, ok = r[3]; A = null; ended = onDone;
  const missed = list.filter((_, n) => !res[n]).map(j => u.x[j]), nx = adimNext();
  paint(`<main class="end"><header class="hd ar">${ok >= of - 1 ? burst() : ''}<p class="kick">Adım adım · ${esc(u.t)}</p>${ring(ok / of, `${ok} / ${of}`)}<h1>${ok === of ? 'Hepsi ilk denemede' : `${ok} tanesi ilk denemede`}</h1><p class="lead">${r[1] ? `${GAP[r[1] - 1]} gün sonra yeniden gelecek; bu kez adımlar gizli, sen çözeceksin.` : 'Yarın adımlarıyla bir kez daha gelecek.'}</p></header><div class="page">${nx && nx !== u ? `<div class="box"><button class="rw" data-a="admore|${nx.id}"><span class="ti">${ic('layers')}</span><span><b>Sıradaki konu: ${esc(nx.t)}</b><small>${esc(nx.s)}</small></span>${ic('next')}</button></div>` : ''}${missed.length ? `<h2>Bir daha bak</h2>${missed.map(x => `<div class="adm-card adm-m"><p class="en" lang="en">${esc(x[0]).replace('____', `<b class="adm-f">${esc(x[3][0])}</b>`)}</p><p class="adm-tr">${esc(x[1])}</p></div>`).join('')}` : ''}</div>${fin('addone', key)}</main>`, 'plain');
  document.body.dataset.sec = 'gra';
}
let ended = () => {};
act.admore = id => adimOpen(id, ended);
act.addone = () => ended();
