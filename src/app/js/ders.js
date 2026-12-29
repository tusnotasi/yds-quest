// Short lessons of three kinds, taking turns. Paragraph links: which idea "this" picks up, which sentence can follow,
// and three sentences put in order. Grammar: guess first, read the rule beside its examples, tell two sentences
// apart, build sentences out of pieces, then meet it in exam questions. Word parts: meet the prefixes and roots, work out
// words one has not learnt from their pieces, then put words together. A finished lesson comes back after a few days
// without the introduction, at growing distances. N.dr[id] = [at, level, day it is due, right, of, first finished at];
// N.drh is one left half way.
import { N, save, dayNo, dayKey, tick } from './store.js';
import { GUIDE, BANK, WORDS, EXS, loadBank, bankQ, held, lastSeen, loadExs, firsts } from './data.js';
import { partGroups, cut, piece, blocks, partInfo } from './parca.js';
import { recalled } from './spots.js';
import { secArt } from './art.js';
import { $, esc, md, ic, act, paint, bar, barMark, buzz, combo, ring, burst, fin, planDone, awake, speak, sheet, closeSheet, toast } from './ui.js';
import { start } from './quiz.js';
import { getHalf, saveHalf, dropHalf } from './half.js';

const GAP = [1, 3, 7, 14, 30]; // days until it comes back, by level
let ALL = [];
export const lessons = () => { if (!ALL.length) ALL = [...(GUIDE.dersler || []), ...(GUIDE.akis || []).map(g => ({ ...g, link: 1 })), ...partGroups().map(g => ({ ...g, parts: 1 }))]; return ALL; };
const KINDS = ['gram', 'link', 'parts'], kind = l => l.parts ? 'parts' : l.link ? 'link' : 'gram', ofKind = k => lessons().filter(l => kind(l) === k);
const byId = id => lessons().find(l => l.id === id);
export const lessonDue = () => lessons().filter(l => N.dr[l.id] && N.dr[l.id][2] <= dayNo()).sort((a, b) => N.dr[a.id][2] - N.dr[b.id][2]);
export const lessonsKnown = () => lessons().filter(l => N.dr[l.id]).length;
export const knownOf = k => [ofKind(k).filter(l => N.dr[l.id]).length, ofKind(k).length];
// the lesson of one kind to open now: one left half way, one whose day has come, else the next new one
export const nextOf = k => { const p = ofKind(k); return p.find(l => getHalf('l:' + l.id) || (N.drh && N.drh[0] === l.id)) || lessonDue().find(l => kind(l) === k) || p.find(l => !N.dr[l.id]) || null; };
// A lesson whose day has come goes first; otherwise the new one where the most points are said to leak.
export function nextLesson() {
  const due = lessonDue(); if (due[0]) return { l: due[0], again: true };
  const fresh = lessons().filter(l => !N.dr[l.id]); if (!fresh.length) return null;
  const turn = KINDS.filter(k => fresh.some(l => kind(l) === k)).sort((a, b) => knownOf(a)[0] - knownOf(b)[0])[0]; // the kinds take turns
  const m = Object.fromEntries(recalled()), leak = l => (l.spots || []).reduce((a, s) => a + (m[s] || 0), 0);
  return { l: fresh.filter(l => kind(l) === turn).sort((a, b) => (b.first || 0) - (a.first || 0) || leak(b) - leak(a))[0], again: false }; // the two questions everything rests on come first
}
// ---- which questions belong to a lesson
const fits = (l, b) => !!l.from && l.from.some(([sec, key, v]) => b.c === sec && (key === 'g' ? (b.g || []).includes(v) || (b.u || '').includes(v.toString(36)) : (b.u || '').includes(v)));
// a missed paragraph completion or odd sentence points to the link its text turns on; the commonest pronouns are asked about last
const RANK = ['a-sonuc', 'a-karsit', 'a-ekle', 'a-ornek', 'a-sira', 'a-such', 'a-this', 'a-it'];
const linkFor = b => { const text = b.c === 'par' ? b.o[0] : b.s; return RANK.map(id => byId(id)).find(l => l && new RegExp(l.re, 'i').test(text)) || null; };
export const lessonFor = q => { const b = BANK && BANK.by.get(q.id); if (!b) return null; if (b.c === 'par' || b.c === 'irr') return linkFor(b); return b.c === 'gra' || b.c === 'com' || b.c === 'clo' ? lessons().filter(l => fits(l, b)).sort((x, y) => (x.first || 0) - (y.first || 0))[0] || null : null; }; // the lesson of the topic before the general one
// three single questions of the exam's level, unseen ones first; a question kept for a mock never shows
async function practice(l) {
  await loadBank(); const wait = held(), seen = lastSeen(), ok = b => !b.ret && !N.flags[b.id] && !wait(b) && !(b.id[0] === 'd' && N.ex['m' + b.id[1]]);
  const order = list => list.map(b => [b, (seen[b.id] || 0) + (b.lv === 3 ? 0 : 3e12) + Math.random()]).sort((a, b) => a[1] - b[1]).map(x => x[0]), pool = f => order(BANK.items.filter(b => b.p == null && f(b) && ok(b)));
  if (l.link) { const re = new RegExp(l.re, 'i'); return [...pool(b => b.c === 'par' && re.test(b.o[0])), ...pool(b => b.c === 'par' && !re.test(b.o[0]))].slice(0, 2).concat(pool(b => b.c === 'irr').slice(0, 1)).map(b => bankQ(b)); }
  return pool(b => (b.c === 'gra' || b.c === 'com') && fits(l, b)).slice(0, 3).map(b => bankQ(b));
}

// ---- the rule with its examples
const exHTML = l => l.ex.map(([en, tr], i) => `<div class="lsex"><p class="en" lang="en">${esc(en)}</p><button data-a="lstr|${i}" aria-expanded="false">Ne demek?</button><p class="lsm" hidden>${esc(tr)}</p></div>`).join('');
const ruleHTML = l => `<div class="lsr"><h2>${esc(l.t)}</h2><ul>${l.rule.map(r => `<li>${md(r)}</li>`).join('')}</ul></div><p class="dim">Önce ne dediğini kendin çıkar, sonra “Ne demek?”e dokun. Bilmediğin kelimeye dokunabilirsin.</p>${exHTML(l)}`;
// the rule of a paragraph link: the words to watch for, and one pair of sentences joined by them
const linkHTML = l => `<div class="lsr"><h2>${esc(l.t)}</h2><ul>${l.rule.map(r => `<li>${md(r)}</li>`).join('')}</ul></div><div class="lsex lktx"><p class="en" lang="en">${md(l.ex[0])}</p><button data-a="lstr|0" aria-expanded="false">Ne demek?</button><p class="lsm" hidden>${esc(l.ex[1])}</p></div>`;
const about = l => l.parts ? introHTML(l, []) : l.link ? linkHTML(l) : ruleHTML(l);
act.lstr = (i, b) => { b.nextElementSibling.hidden = false; b.setAttribute('aria-expanded', 'true'); b.hidden = true; buzz(); };
export const ruleSheet = id => { const l = byId(id); if (l) sheet(`${about(l)}<div class="row"><button class="b1" data-a="close">Tamam</button></div>`); };
act.lsrule = ruleSheet;

// ---- word parts
const wordOf = w => WORDS.find(x => x.w === w);
const short = m => m.split(/[;(]/)[0].trim();
// the parts of a lesson with their meanings, and one word taken apart as an example
const introHTML = (l, used) => {
  const ex = l.w.find((x, i) => !used.includes(i)) || l.w[0], w = wordOf(ex[0]);
  return `<div class="lsr"><h2>${esc(l.t)}</h2><p>${md(l.intro)}</p><div class="pkl">${l.k.map(k => `<span class="pk-${partInfo(k)[0]}"><b lang="en">${esc(piece(k))}</b> ${esc(partInfo(k)[1])}</span>`).join('')}</div></div><div class="lsex lsw"><p class="lswd en" lang="en">${esc(ex[0])}</p>${blocks(ex[1].split(' '))}<p class="lsm"><span>Parça parça:</span> ${esc(ex[2])}</p><p><b>${esc(w ? w.m : '')}</b></p></div>`;
};
// which words a run asks about: the ones not yet known first
function pickWords(l, again) {
  const known = i => { const w = wordOf(l.w[i][0]); return w && (N.kn[w.id] || (N.box[w.id] || 0) >= 3) ? 1 : 0; }, order = shuffle(l.w.map((x, i) => i)).sort((a, b) => known(a) - known(b)), d = order.slice(0, again ? 3 : 5), rest = [...order.slice(d.length), ...shuffle(d)];
  return [...d.map(i => 'd' + i), ...rest.slice(0, 2).map(i => 'k' + i)];
}

// ---- a lesson
let L = null, home = () => {};
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const low = s => /^I\b/.test(s) ? s : s[0].toLowerCase() + s.slice(1), up = s => s ? s[0].toUpperCase() + s.slice(1) : s;
export function openLesson(id, onDone, key) {
  const l = byId(id); if (!l) return onDone();
  const again = !!N.dr[id], was = getHalf('l:' + id), old = was ? [id, was.s.steps, was.n, was.s.res] : N.drh && N.drh[0] === id ? N.drh : null, h = old && old[1].every(s => holds(l, s)) ? old : null;
  const steps = h ? h[1].slice() : l.link ? (again ? [...shuffle([0, 1, 2]).slice(0, 2).map(i => 'q' + i), 'o0'] : ['r', 'q0', 'q1', 'q2', 'o0']) : l.parts ? [...(again ? [] : ['p']), ...pickWords(l, again)] : again ? ['t0', 't1', ...shuffle([0, 1, 2]).slice(0, 2).map(i => 'b' + i)] : ['g0', 'r', 't1', 'b0', 'b1', 'b2'];
  if (l.parts) loadExs().catch(() => {});
  L = { l, again, steps, i: h ? h[2] : 0, res: h ? h[3].slice() : [], key }; home = onDone; awake(true); draw();
}
// is there still something behind a saved step?
const holds = (l, s) => { const k = +s.replace(/\D/g, '') || 0; return s === 'r' ? !l.parts : s === 'p' ? !!l.parts : s[0] === 'd' || s[0] === 'k' ? !!(l.w && l.w[k]) : s[0] === 'q' ? !!(l.q && l.q[k]) : s[0] === 'o' ? !!l.sira : s[0] === 'b' ? !!(l.kur && l.kur[k]) : !!(l.vs && l.vs[k]); };
const keep = i => { N.drh = [L.l.id, L.steps, i, L.res]; saveHalf('l:' + L.l.id, L.l.t, i, L.steps.length, { steps: L.steps, res: L.res }); save(); };
const count = () => { tick('s'); const k = dayKey(), d = N.days[k] = N.days[k] || [0, 0, 0, 0]; d[3]++; d[2] += Math.min(90, Math.round((Date.now() - L.t0) / 1000)); };
const sec = () => L.l.parts ? 'voc' : L.l.link ? 'rea' : 'gra';
const head = () => bar('lsexit', L.steps.map((_, j) => L.res[j] == null ? {} : { r: L.res[j] }), L.i, sec());
const top = (what, body) => `<div class="dtop lsd"><p class="src"><b>${esc(L.l.t)}</b><span>${what}</span></p>${body}</div>`;
const peek = () => `<button class="lsx" data-a="lsrule|${L.l.id}">Kuralı göster</button>`;
function draw() {
  const s = L.steps[L.i], l = L.l; L.t0 = Date.now(); L.lock = false;
  if (s === 'r') paint(`${head()}<main class="drill ls">${about(l)}<button class="b1" data-a="lsnext">Alıştırmaya geç</button></main>`, 'run', 'next');
  else if (s[0] === 'q') drawLink(+s[1]);
  else if (s[0] === 'o') drawOrder(s.endsWith('+'));
  else if (s === 'p') paint(`${head()}<main class="drill ls">${introHTML(l, L.steps.filter(x => x[0] === 'd').map(x => +x.slice(1)))}<button class="b1" data-a="lsnext">Kelimelere geç</button></main>`, 'run', 'next');
  else if (s[0] === 'd') drawGuess(parseInt(s.slice(1), 10));
  else if (s[0] === 'k') drawMake(parseInt(s.slice(1), 10), s.endsWith('+'));
  else if (s[0] === 'b') {
    const [tr, ans, extra] = l.kur[+s[1]], words = low(ans[0]).split(' '); let tiles = shuffle([...words, ...(extra || [])]); while (tiles.filter(w => words.includes(w)).join(' ') === words.join(' ')) tiles = shuffle(tiles);
    L.tiles = tiles; L.pick = []; L.tr = tr; L.ans = ans;
    paint(`${head()}<main class="drill ls">${top(s.length > 2 ? 'yeniden' : 'cümleyi kur', `<p class="lstq">${esc(tr)}</p><div class="dans" aria-live="polite"></div>`)}<div class="dpool">${tiles.map((w, i) => `<button lang="en" data-a="lsadd|${i}">${esc(w)}</button>`).join('')}</div><div id="lsfb"><button class="b1" data-a="lscheck" disabled>Kontrol et</button><div class="lsl">${peek()}<button class="lsx" data-a="lsgive">Bilmiyorum</button></div></div></main>`, 'run', 'next');
    answer();
  } else {
    const v = l.vs[+s[1]], guess = s[0] === 'g'; L.v = v;
    paint(`${head()}<main class="drill ls">${top(guess ? 'önce tahmin et' : 'ayırt et', `<p class="lsq">Hangisi doğru?</p><p class="dim">${guess ? 'Daha anlatılmadı. Tahmin etmek bile aklında tutmana yarar.' : 'İkisi birbirine çok benziyor, fark tek bir yerde.'}</p>`)}<div class="dopts bag lso" id="dopts">${shuffle([0, 1]).map(k => `<button lang="en" data-a="lspick|${k}">${esc(v.a[k])}</button>`).join('')}</div><div id="lsfb">${s[0] === 't' && L.again ? `<div class="lsl">${peek()}</div>` : ''}</div></main>`, 'run', 'next');
  }
  document.body.dataset.sec = sec();
}
// a word seen whole, with its parts to open: what could it mean?
function drawGuess(i) {
  const l = L.l, [word, keys] = l.w[i], right = short(wordOf(word).m);
  const others = shuffle(l.w.filter((x, j) => j !== i).map(x => short(wordOf(x[0]).m))).filter(m => m !== right).slice(0, 3); L.wi = i; L.opts = shuffle([right, ...others]); L.right = right;
  paint(`${head()}<main class="drill ls">${top('anlamını çıkar', `<p class="lswd" lang="en">${esc(word)} <button class="rb" data-a="say|${esc(word)}" aria-label="Dinle">${ic('sound')}</button></p>${blocks(keys.split(' '), false, 'lspart')}<p class="dim">Takıldığın parçaya dokun.</p>`)}<div class="dopts bag" id="dopts">${L.opts.map((o, k) => `<button data-a="lsmean|${k}">${esc(o)}</button>`).join('')}</div><div id="lsfb"></div></main>`, 'run', 'next');
}
act.lspart = (j, b) => { b.classList.add('on'); buzz(); };
act.lsmean = (k, b) => {
  if (!L || L.lock) return; L.lock = true; const [word, , gloss] = L.l.w[L.wi], w = wordOf(word), ok = L.opts[+k] === L.right, x = EXS && EXS[w.i];
  document.querySelectorAll('#dopts button').forEach((o, j) => { o.disabled = true; o.className = L.opts[j] === L.right ? 'ok' : o === b ? 'no' : ''; });
  document.querySelectorAll('.lsd .pk>*').forEach(p => p.classList.add('on', 'pop'));
  answered(ok); $('#lsfb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><h3>${ic(ok ? 'check' : 'x')}${esc(w.m)}</h3><p><span class="dim">Parça parça:</span> ${esc(gloss)}</p>${x && x[0] ? `<p class="en lsb" lang="en">${esc(x[0])}</p>` : ''}</div>${next()}`; settle();
};
// which idea is picked up, or which words can follow
function drawLink(i) {
  const v = L.l.q[i], order = shuffle(v.a.map((x, k) => k)), tr = /[ğışİçöü]/i.test(v.a.join('')); L.v = { ...v, ok: 0 };
  paint(`${head()}<main class="drill ls">${top('bağı bul', `<p class="lktx en${v.x.length > 150 ? ' lg' : ''}" lang="en">${md(v.x)}</p><p class="lsq sm">${esc(v.ask)}</p>`)}<div class="dopts bag lso${tr ? ' lsturk' : ''}" id="dopts">${order.map(k => `<button lang="${tr ? 'tr' : 'en'}" data-a="lspick|${k}">${esc(v.a[k])}</button>`).join('')}</div><div id="lsfb">${L.again ? `<div class="lsl">${peek()}</div>` : ''}</div></main>`, 'run', 'next');
}
// three sentences, to be touched in the order they were written
function drawOrder(again) {
  const lines = L.l.sira.l; let tiles = shuffle(lines); while (tiles.join() === lines.join()) tiles = shuffle(lines);
  L.tiles = tiles; L.pick = []; L.ans = [lines.join(' ')];
  paint(`${head()}<main class="drill ls">${top(again ? 'yeniden' : 'sırala', `<p class="lsq sm">Cümlelere yazıldıkları sırayla dokun.</p><div class="dans sira" aria-live="polite"></div>`)}<div class="dpool sira">${tiles.map((w, k) => `<button lang="en" data-a="lsadd|${k}">${esc(w)}</button>`).join('')}</div><div id="lsfb"><button class="b1" data-a="lscheck" disabled>Kontrol et</button><div class="lsl">${peek()}<button class="lsx" data-a="lsgive">Bilmiyorum</button></div></div></main>`, 'run', 'next');
  answer();
}
// the meaning is given: put the word together
function drawMake(i, again) {
  const l = L.l, [word, keys] = l.w[i], parts = keys.split(' ').map(piece), w = wordOf(word);
  const extra = shuffle([...new Set(l.w.flatMap(x => x[1].split(' ').map(piece)))].filter(p => !parts.includes(p))).slice(0, 3); let tiles = shuffle([...parts, ...extra]); while (tiles.filter(t => parts.includes(t)).join('') === word) tiles = shuffle(tiles);
  L.tiles = tiles; L.pick = []; L.ans = [word]; L.glue = ''; L.wi = i;
  paint(`${head()}<main class="drill ls">${top(again ? 'yeniden' : 'kelimeyi kur', `<p class="lstq">${esc(w.m)}</p><div class="dans word" aria-live="polite"></div><p class="lsm lsh" hidden><span>Parça parça:</span> ${esc(l.w[i][2])}</p>`)}<div class="dpool">${tiles.map((t, k) => `<button lang="en" data-a="lsadd|${k}">${esc(t)}</button>`).join('')}</div><div id="lsfb"><button class="b1" data-a="lscheck" disabled>Kontrol et</button><div class="lsl"><button class="lsx" data-a="lshint">İpucu</button><button class="lsx" data-a="lsgive">Bilmiyorum</button></div></div></main>`, 'run', 'next');
  answer();
}
act.lshint = (a, b) => { $('.lsh').hidden = false; b.hidden = true; buzz(); };
const next = () => `<button class="b1 go" data-a="lsnext"><span>${L.i + 1 < L.steps.length ? 'Devam' : 'Sonuç'}</span></button>`;
// an answer is kept at once: closing the app here goes on with the next step
function answered(ok, retry) {
  const s = L.steps[L.i]; L.res[L.i] = ok ? 1 : 0; if (retry && !ok && !s.endsWith('+')) L.steps.push(s + '+');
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
  $('.dans').innerHTML = L.pick.length ? L.pick.map((t, j) => `<button lang="en" data-a="lsdel|${j}">${esc(j || $('.dans.word') ? L.tiles[t] : up(L.tiles[t]))}</button>`).join('') : `<span>${$('.dans.sira') ? 'İlk cümle hangisi?' : 'Parçalara sırayla dokun. Fazla parça olabilir.'}</span>`;
  document.querySelectorAll('.dpool button').forEach((b, i) => { const used = L.pick.includes(i); b.disabled = used; });
  const c = $('[data-a=lscheck]'); if (c) c.disabled = $('.dans.sira') ? L.pick.length < L.tiles.length : !L.pick.length;
}
act.lsadd = i => { if (!L || L.lock || L.pick.includes(+i)) return; L.pick.push(+i); buzz(); answer(); };
act.lsdel = j => { if (!L || L.lock) return; L.pick.splice(+j, 1); answer(); };
function judge(gave) {
  if (!L || L.lock) return; L.lock = true; const code = L.steps[L.i][0], made = code === 'k', said = L.pick.map(i => L.tiles[i]).join(made ? '' : ' ').toLowerCase(), hit = !gave && L.ans.find(a => a.toLowerCase() === said), best = made || code === 'o' ? L.ans[0] : up(hit || L.ans[0]) + '.';
  $('.dans').classList.add(hit ? 'ok' : 'no'); document.querySelectorAll('.dans button,.dpool button').forEach(b => { b.disabled = true; });
  answered(!!hit, true);
  $('#lsfb').innerHTML = `<div class="fb ${hit ? 'ok' : 'no'}"><h3>${ic(hit ? 'check' : 'x')}${hit ? 'Doğru kurdun' : 'Doğrusu'}</h3>${made ? blocks(L.l.w[L.wi][1].split(' ')) : ''}${code === 'o' ? `${hit ? '' : `<ol class="lkol en" lang="en">${L.l.sira.l.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`}<p>${esc(L.l.sira.why)}</p>` : `<p class="en lsb" lang="en">${esc(best)}</p>`}<button class="lsx" data-a="say|${esc(best)}">Dinle</button>${hit || L.steps[L.i].length > 2 ? '' : '<p class="dim">Sonda bir kez daha soracağım.</p>'}</div>${next()}`; settle();
}
act.lscheck = () => judge(false); act.lsgive = () => judge(true);
act.lsnext = () => { if (!L) return; L.i++; if (L.i >= L.steps.length) return end(); if (L.steps[L.i - 1] === 'r' || L.steps[L.i - 1] === 'p') keep(L.i); draw(); };
act.lsexit = () => { awake(false); L = null; home(); };
// the words worked out here come into the word rounds from tomorrow, unless they are there or known already
function learnLater() {
  let n = 0; for (const s of L.steps) { if (s[0] !== 'd' && s[0] !== 'k') continue; const w = wordOf(L.l.w[parseInt(s.slice(1), 10)][0]); if (!w || N.box[w.id] != null || N.kn[w.id]) continue; N.box[w.id] = 0; N.star[w.id] = 1; N.due[w.id] = dayNo() + 1; n++; }
  return n;
}
// the first guess and the second tries do not count towards how well it sat
function complete() {
  const g = L.res.filter((r, j) => r != null && L.steps[j][0] !== 'g' && !L.steps[j].endsWith('+')), ok = g.filter(Boolean).length, p = g.length ? ok / g.length : 0, old = N.dr[L.l.id];
  const level = p >= .75 ? Math.min(GAP.length - 1, old ? old[1] + 1 : 1) : 0; N.dr[L.l.id] = [Date.now(), level, dayNo() + GAP[level], ok, g.length, old ? old[5] || old[0] : Date.now()]; N.drh = null; dropHalf('l:' + L.l.id); L.done = { ok, n: g.length, p, days: GAP[level], added: L.l.parts ? learnLater() : 0, met: L.l.parts ? [...new Set(L.steps.filter(s => s[0] === 'd' || s[0] === 'k').map(s => parseInt(s.slice(1), 10)))].map(i => L.l.w[i]) : [] };
  if (L.key && N.plan) N.plan.done[L.key] = 1; save();
}
function end() {
  awake(false); const d = L.done, l = L.l, key = L.key, again = L.again, k = sec(); L = null;
  paint(`<main class="end"><header class="hd ar">${secArt(k)}${planDone(key) || d.p >= .9 ? burst() : ''}<p class="kick">${again ? 'Ders tekrarı' : 'Ders tamam'}</p>${ring(d.p, '%' + Math.round(d.p * 100), `data-up="${Math.round(d.p * 100)}" data-pre="%"`)}<h1>${esc(l.t)}</h1><p class="lead">${d.ok} / ${d.n} doğru. ${d.days === 1 ? 'Tam oturmadı: yarın kısa bir tekrarla dönecek.' : `${d.days} gün sonra kısa bir tekrarla dönecek.`}${d.added ? ` ${d.added} kelime yarınki kelime turuna eklendi.` : ''}</p></header><div class="page"><div class="box">${l.parts ? '' : `<button class="rw" data-a="lstry|${l.id}"><span class="ti">${ic('pen')}</span><span><b>Sınav sorusunda dene</b><small>${l.link ? 'Paragraf tamamlama ve akış, 3 soru' : 'Bu konudan 3 soru, açıklamalı'}</small></span>${ic('next')}</button>`}<button class="rw" data-a="lsrule|${l.id}"><span class="ti">${ic('book')}</span><span><b>${l.parts ? 'Parçalara bir daha bak' : 'Kurala bir daha bak'}</b><small>${esc(l.s)}</small></span>${ic('next')}</button></div>${d.met.length ? `<h2>Bu derste çözdüklerin</h2><ul class="wl st">${d.met.map(([w, keys]) => `<li><b class="en" lang="en">${esc(keys.split(' ').map(piece).join(' · '))}</b><span>${esc(w)}: ${esc((wordOf(w) || {}).m || '')}</span></li>`).join('')}</ul>` : ''}</div>${fin('lsdone', key)}</main>`, 'plain');
  document.body.dataset.sec = k;
}
act.lsdone = () => home();
act.lstry = async id => { const l = byId(id); if (!l) return; const qs = await practice(l); if (!qs.length) return toast('Bu konuda soru kalmadı'); closeSheet(); start(l.t, qs, home); };

// ---- what the lessons have led to. Only questions seen for the first time count; those answered on the day of the
// lesson itself are left out, since what was just read proves little. Needs the bank; before it is there, says nothing.
export function report() {
  const done = lessons().filter(l => N.dr[l.id]); if (!done.length) return null;
  const since = l => N.dr[l.id][5] || N.dr[l.id][0], tally = (list, match) => {
    const b = [0, 0], a = [0, 0]; if (BANK && list.length) for (const e of firsts()) { const q = BANK.by.get(e[3]); if (!q) continue; const hit = list.filter(l => match(l, q)); if (!hit.length) continue; const t = Math.min(...hit.map(since)), into = e[0] < t ? b : dayNo(e[0]) > dayNo(t) ? a : null; if (into) { into[1]++; if (e[2]) into[0]++; } }
    return { n: list.length, b, a };
  };
  const words = [...new Set(done.filter(l => l.parts).flatMap(l => l.w.map(x => x[0])))].map(wordOf).filter(Boolean);
  return { done: done.length, total: lessons().length, due: lessonDue().length,
    gram: tally(done.filter(l => kind(l) === 'gram'), (l, q) => fits(l, q)), link: tally(done.filter(l => l.link), (l, q) => q.c === 'par' || q.c === 'irr'),
    parts: { n: done.filter(l => l.parts).length, words: words.length, known: words.filter(w => N.kn[w.id] || (N.box[w.id] || 0) >= 4).length },
    weak: done.filter(l => N.dr[l.id][1] === 0 && N.dr[l.id][4]).map(l => `${l.t} (${N.dr[l.id][3]}/${N.dr[l.id][4]})`) };
}
const side = ([ok, n]) => n >= 8 ? `${ok} / ${n} doğru` : n ? `az soru (${ok} / ${n})` : 'henüz soru yok';
export const reportLines = r => [r.gram.n && ['Gramer konuları', `ders öncesi ${side(r.gram.b)} · sonrası ${side(r.gram.a)}`], r.link.n && ['Paragraf tamamlama ve akış', `ders öncesi ${side(r.link.b)} · sonrası ${side(r.link.a)}`], r.parts.n && ['Kelime parçaları', `derslerdeki ${r.parts.words} kelimenin ${r.parts.known} tanesi öğrenildi`]].filter(Boolean);

// ---- the list of lessons, by what each is worth
export function lessonList(k) {
  const t = dayNo(), nx = nextLesson(), of = ofKind(k);
  return of.map((l, at) => { const r = N.dr[l.id], h = getHalf('l:' + l.id) || (N.drh && N.drh[0] === l.id), state = h ? 'Yarıda, kaldığın yerden' : !r ? (nx && nx.l === l ? 'Sıradaki' : 'Yeni') : r[2] <= t ? 'Tekrar zamanı' : `${r[2] - t} gün sonra tekrar`;
    return `<li><button data-a="lsopen|${l.id}"><i class="lsn${r ? ' on' : ''}">${r ? ic('check') : at + 1}</i><span><b>${esc(l.t)}</b><small>${esc(l.s)}</small></span><em class="${h || (r && r[2] <= t) || (nx && nx.l === l) ? 'hot' : ''}">${state}</em></button></li>`; }).join('');
}
