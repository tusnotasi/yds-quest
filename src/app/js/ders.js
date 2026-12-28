// Short lessons for the grammar that brings the most points: guess first, read the rule beside its examples, tell two
// sentences apart, build sentences out of pieces, then meet it in exam questions. A finished lesson comes back after a
// few days without the rule, at growing distances. N.dr[id] = [at, level, day it is due]; N.drh is one left half way.
import { N, save, dayNo, dayKey, tick } from './store.js';
import { GUIDE, BANK, loadBank, bankQ, held, lastSeen } from './data.js';
import { recalled } from './spots.js';
import { secArt } from './art.js';
import { $, esc, md, ic, act, paint, bar, barMark, buzz, combo, ring, burst, fin, planDone, awake, speak, sheet, closeSheet, toast } from './ui.js';
import { start } from './quiz.js';

const GAP = [1, 3, 7, 14, 30]; // days until it comes back, by level
export const lessons = () => GUIDE.dersler || [];
const byId = id => lessons().find(l => l.id === id);
export const lessonDue = () => lessons().filter(l => N.dr[l.id] && N.dr[l.id][2] <= dayNo()).sort((a, b) => N.dr[a.id][2] - N.dr[b.id][2]);
export const lessonsKnown = () => lessons().filter(l => N.dr[l.id]).length;
// A lesson whose day has come goes first; otherwise the new one where the most points are said to leak.
export function nextLesson() {
  const due = lessonDue(); if (due[0]) return { l: due[0], again: true };
  const m = Object.fromEntries(recalled()), leak = l => l.spots.reduce((a, s) => a + (m[s] || 0), 0), fresh = lessons().filter(l => !N.dr[l.id]).sort((a, b) => leak(b) - leak(a));
  return fresh[0] ? { l: fresh[0], again: false } : null;
}
// ---- which questions belong to a lesson
const fits = (l, b) => l.from.some(([sec, key, v]) => b.c === sec && (key === 'g' ? (b.g || []).includes(v) || (b.u || '').includes(v.toString(36)) : (b.u || '').includes(v)));
export const lessonFor = q => { const b = BANK && BANK.by.get(q.id); return b && (b.c === 'gra' || b.c === 'com' || b.c === 'clo') ? lessons().find(l => fits(l, b)) || null : null; };
// three single questions of the exam's level, unseen ones first; a question kept for a mock never shows
async function practice(l) {
  await loadBank(); const wait = held(), seen = lastSeen(), ok = b => !b.ret && !N.flags[b.id] && !wait(b) && !(b.id[0] === 'd' && N.ex['m' + b.id[1]]);
  const pool = BANK.items.filter(b => b.p == null && (b.c === 'gra' || b.c === 'com') && fits(l, b) && ok(b));
  return pool.map(b => [b, (seen[b.id] || 0) + (b.lv === 3 ? 0 : 3e12) + Math.random()]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(x => bankQ(x[0]));
}

// ---- the rule with its examples
const exHTML = l => l.ex.map(([en, tr], i) => `<div class="lsex"><p class="en" lang="en">${esc(en)}</p><button data-a="lstr|${i}" aria-expanded="false">Ne demek?</button><p class="lsm" hidden>${esc(tr)}</p></div>`).join('');
const ruleHTML = l => `<div class="lsr"><h2>${esc(l.t)}</h2><ul>${l.rule.map(r => `<li>${md(r)}</li>`).join('')}</ul></div><p class="dim">Önce ne dediğini kendin çıkar, sonra “Ne demek?”e dokun. Bilmediğin kelimeye dokunabilirsin.</p>${exHTML(l)}`;
act.lstr = (i, b) => { b.nextElementSibling.hidden = false; b.setAttribute('aria-expanded', 'true'); b.hidden = true; buzz(); };
export const ruleSheet = id => { const l = byId(id); if (l) sheet(`${ruleHTML(l)}<div class="row"><button class="b1" data-a="close">Tamam</button></div>`); };
act.lsrule = ruleSheet;

// ---- a lesson
let L = null, home = () => {};
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const low = s => /^I\b/.test(s) ? s : s[0].toLowerCase() + s.slice(1), up = s => s ? s[0].toUpperCase() + s.slice(1) : s;
export function openLesson(id, onDone, key) {
  const l = byId(id); if (!l) return onDone();
  const again = !!N.dr[id], h = N.drh && N.drh[0] === id ? N.drh : null;
  const steps = h ? h[1].slice() : again ? ['t0', 't1', ...shuffle([0, 1, 2]).slice(0, 2).map(i => 'b' + i)] : ['g0', 'r', 't1', 'b0', 'b1', 'b2'];
  L = { l, again, steps, i: h ? h[2] : 0, res: h ? h[3].slice() : [], key }; home = onDone; awake(true); draw();
}
const keep = i => { N.drh = [L.l.id, L.steps, i, L.res]; save(); };
const count = () => { tick('s'); const k = dayKey(), d = N.days[k] = N.days[k] || [0, 0, 0, 0]; d[3]++; d[2] += Math.min(90, Math.round((Date.now() - L.t0) / 1000)); };
const head = () => bar('lsexit', L.steps.map((_, j) => L.res[j] == null ? {} : { r: L.res[j] }), L.i, 'gra');
const top = (what, body) => `<div class="dtop lsd"><p class="src"><b>${esc(L.l.t)}</b><span>${what}</span></p>${body}</div>`;
const peek = () => `<button class="lsx" data-a="lsrule|${L.l.id}">Kuralı göster</button>`;
function draw() {
  const s = L.steps[L.i], l = L.l; L.t0 = Date.now(); L.lock = false;
  if (s === 'r') paint(`${head()}<main class="drill ls">${ruleHTML(l)}<button class="b1" data-a="lsnext">Alıştırmaya geç</button></main>`, 'run', 'next');
  else if (s[0] === 'b') {
    const [tr, ans, extra] = l.kur[+s[1]], words = low(ans[0]).split(' '); let tiles = shuffle([...words, ...(extra || [])]); while (tiles.filter(w => words.includes(w)).join(' ') === words.join(' ')) tiles = shuffle(tiles);
    L.tiles = tiles; L.pick = []; L.tr = tr; L.ans = ans;
    paint(`${head()}<main class="drill ls">${top(s.length > 2 ? 'yeniden' : 'cümleyi kur', `<p class="lstq">${esc(tr)}</p><div class="dans" aria-live="polite"></div>`)}<div class="dpool">${tiles.map((w, i) => `<button lang="en" data-a="lsadd|${i}">${esc(w)}</button>`).join('')}</div><div id="lsfb"><button class="b1" data-a="lscheck" disabled>Kontrol et</button><div class="lsl">${peek()}<button class="lsx" data-a="lsgive">Bilmiyorum</button></div></div></main>`, 'run', 'next');
    answer();
  } else {
    const v = l.vs[+s[1]], guess = s[0] === 'g'; L.v = v;
    paint(`${head()}<main class="drill ls">${top(guess ? 'önce tahmin et' : 'ayırt et', `<p class="lsq">Hangisi doğru?</p><p class="dim">${guess ? 'Daha anlatılmadı. Tahmin etmek bile aklında tutmana yarar.' : 'İkisi birbirine çok benziyor, fark tek bir yerde.'}</p>`)}<div class="dopts bag lso" id="dopts">${shuffle([0, 1]).map(k => `<button lang="en" data-a="lspick|${k}">${esc(v.a[k])}</button>`).join('')}</div><div id="lsfb">${s[0] === 't' && L.again ? `<div class="lsl">${peek()}</div>` : ''}</div></main>`, 'run', 'next');
  }
  document.body.dataset.sec = 'gra';
}
const next = () => `<button class="b1 go" data-a="lsnext"><span>${L.i + 1 < L.steps.length ? 'Devam' : 'Sonuç'}</span></button>`;
// an answer is kept at once: closing the app here goes on with the next step
function answered(ok, retry) {
  const s = L.steps[L.i]; L.res[L.i] = ok ? 1 : 0; if (retry && !ok && s.length === 2) L.steps.push(s + '+');
  count(); barMark(L.i, ok); buzz(ok ? 1 : 2); combo(ok);
  if (L.i + 1 < L.steps.length) keep(L.i + 1); else complete();
}
act.lspick = (k, b) => {
  if (!L || L.lock) return; L.lock = true; const ok = +k === L.v.ok;
  document.querySelectorAll('#dopts button').forEach(x => { x.disabled = true; x.className = +x.dataset.a.split('|')[1] === L.v.ok ? 'ok' : x === b ? 'no' : ''; });
  answered(ok); $('#lsfb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><h3>${ic(ok ? 'check' : 'x')}${ok ? 'Doğru' : L.steps[L.i][0] === 'g' ? 'Olsun, şimdi öğreniyorsun' : 'Öteki doğruydu'}</h3><p>${md(L.v.why)}</p></div>${next()}`; settle();
};
const settle = () => { const g = $('#lsfb .go'); if (g) { g.focus({ preventScroll: true }); g.scrollIntoView({ block: 'nearest' }); } };
function answer() {
  $('.dans').innerHTML = L.pick.length ? L.pick.map((t, j) => `<button lang="en" data-a="lsdel|${j}">${esc(j ? L.tiles[t] : up(L.tiles[t]))}</button>`).join('') : '<span>Parçalara sırayla dokun. Fazla parça olabilir.</span>';
  document.querySelectorAll('.dpool button').forEach((b, i) => { const used = L.pick.includes(i); b.disabled = used; });
  const c = $('[data-a=lscheck]'); if (c) c.disabled = !L.pick.length;
}
act.lsadd = i => { if (!L || L.lock || L.pick.includes(+i)) return; L.pick.push(+i); buzz(); answer(); };
act.lsdel = j => { if (!L || L.lock) return; L.pick.splice(+j, 1); answer(); };
function judge(gave) {
  if (!L || L.lock) return; L.lock = true; const said = L.pick.map(i => L.tiles[i]).join(' ').toLowerCase(), hit = !gave && L.ans.find(a => a.toLowerCase() === said), best = up(hit || L.ans[0]) + '.';
  $('.dans').classList.add(hit ? 'ok' : 'no'); document.querySelectorAll('.dans button,.dpool button').forEach(b => { b.disabled = true; });
  answered(!!hit, true);
  $('#lsfb').innerHTML = `<div class="fb ${hit ? 'ok' : 'no'}"><h3>${ic(hit ? 'check' : 'x')}${hit ? 'Doğru kurdun' : 'Doğrusu'}</h3><p class="en lsb" lang="en">${esc(best)}</p><button class="lsx" data-a="say|${esc(best)}">Dinle</button>${hit || L.steps[L.i].length > 2 ? '' : '<p class="dim">Sonda bir kez daha soracağım.</p>'}</div>${next()}`; settle();
}
act.lscheck = () => judge(false); act.lsgive = () => judge(true);
act.lsnext = () => { if (!L) return; L.i++; if (L.i >= L.steps.length) return end(); if (L.steps[L.i - 1] === 'r') keep(L.i); draw(); };
act.lsexit = () => { awake(false); L = null; home(); };
// the first guess and the second tries do not count towards how well it sat
function complete() {
  const g = L.res.filter((r, j) => r != null && L.steps[j][0] !== 'g' && L.steps[j].length < 3), ok = g.filter(Boolean).length, p = g.length ? ok / g.length : 0, old = N.dr[L.l.id];
  const level = p >= .75 ? Math.min(GAP.length - 1, old ? old[1] + 1 : 1) : 0; N.dr[L.l.id] = [Date.now(), level, dayNo() + GAP[level]]; N.drh = null; L.done = { ok, n: g.length, p, days: GAP[level] };
  if (L.key && N.plan) N.plan.done[L.key] = 1; save();
}
function end() {
  awake(false); const d = L.done, l = L.l, key = L.key, again = L.again; L = null;
  paint(`<main class="end"><header class="hd ar">${secArt('gra')}${planDone(key) || d.p >= .9 ? burst() : ''}<p class="kick">${again ? 'Ders tekrarı' : 'Ders tamam'}</p>${ring(d.p, '%' + Math.round(d.p * 100), `data-up="${Math.round(d.p * 100)}" data-pre="%"`)}<h1>${esc(l.t)}</h1><p class="lead">${d.ok} / ${d.n} doğru. ${d.days === 1 ? 'Tam oturmadı: yarın kısa bir tekrarla dönecek.' : `${d.days} gün sonra kısa bir tekrarla dönecek.`}</p></header><div class="page"><div class="box"><button class="rw" data-a="lstry|${l.id}"><span class="ti">${ic('pen')}</span><span><b>Sınav sorusunda dene</b><small>Bu konudan 3 soru, açıklamalı</small></span>${ic('next')}</button><button class="rw" data-a="lsrule|${l.id}"><span class="ti">${ic('book')}</span><span><b>Kurala bir daha bak</b><small>${esc(l.s)}</small></span>${ic('next')}</button></div></div>${fin('lsdone', key)}</main>`, 'plain');
  document.body.dataset.sec = 'gra';
}
act.lsdone = () => home();
act.lstry = async id => { const l = byId(id); if (!l) return; const qs = await practice(l); if (!qs.length) return toast('Bu konuda soru kalmadı'); closeSheet(); start(l.t, qs, home); };

// ---- the list of lessons, by what each is worth
export function lessonList() {
  const t = dayNo(), nx = nextLesson();
  return lessons().map(l => { const r = N.dr[l.id], h = N.drh && N.drh[0] === l.id, state = h ? 'Yarıda, kaldığın yerden' : !r ? (nx && nx.l === l ? 'Sıradaki' : 'Yeni') : r[2] <= t ? 'Tekrar zamanı' : `${r[2] - t} gün sonra tekrar`;
    return `<li><button data-a="lsopen|${l.id}"><i class="lsn${r ? ' on' : ''}">${r ? ic('check') : lessons().indexOf(l) + 1}</i><span><b>${esc(l.t)}</b><small>${esc(l.s)}</small></span><em class="${h || (r && r[2] <= t) || (nx && nx.l === l) ? 'hot' : ''}">${state}</em></button></li>`; }).join('');
}
