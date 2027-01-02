// Pattern cards: which preposition, which connector. Five choices, one tap, spaced like the words.
import { N, save, dayKey, dayNo, tick, todays } from './store.js';
import { STEP, loadPat, PAT, GUIDE, stems } from './data.js';
import { $, esc, ic, md, act, paint as plain, toast, buzz, bar, barMark, goBtn, linger, cardTap, awake, ring, burst, combo, fin, planDone, tone } from './ui.js';
const paint = (...a) => { plain(...a); document.body.dataset.sec = hueOf(); }, hueOf = () => DHUE[D ? D.q[D.i] && D.q[D.i].x.k : HK] || 'com'; let HK = ''; // the colour of these pages
const PREP = ['on', 'in', 'at', 'for', 'to', 'of', 'from', 'with', 'about', 'by', 'into', 'against'];
const NAME = { edat: 'Edat', bag: 'Bağlaç', phr: 'Phrasal verb', kol: 'Kolokasyon', syn: 'Eş anlam', isk: 'Cümlenin iskeleti', anl: 'Başka sözle', tw: 'Benzer kelimeler', not: 'Defterin' };
// Wrong options for a synonym card come from groups of the same word class, never from a group with a neighbouring meaning.
const cls = i => i < 46 || i === 101 || i === 102 || i === 104 ? 'v' : i < 54 || i === 103 ? 'n' : i < 101 ? 'a' : 'd';
const CLASH = [[0, 27, 43, 20, 4], [1, 4, 101, 44], [2, 3, 20, 40, 42, 43, 101, 21], [5, 6, 25, 9, 13, 104], [25, 26, 5, 6, 29], [7, 6, 22, 1], [8, 23, 44, 10], [10, 11, 42], [11, 12, 40], [13, 14, 38], [17, 18, 13], [24, 23, 2, 10], [28, 29], [30, 31], [32, 33], [34, 35, 36, 102], [36, 37, 38, 35], [39, 41, 45], [45, 9], [21, 7], [102, 39], [46, 47, 52, 48], [49, 48], [50, 51], [54, 65, 56], [55, 66, 93, 62], [57, 58, 69], [59, 63], [60, 61, 94, 96, 71], [64, 76, 87], [67, 69], [68, 99], [70, 98, 96], [71, 77, 80], [72, 90], [73, 75], [74, 88, 79], [75, 81, 87], [78, 82, 77], [79, 80, 83], [81, 95, 78], [84, 88, 89, 91], [85, 91], [86, 87], [92, 65, 90], [97, 58], [98, 96], [105, 106], [107, 111], [108, 105], [109, 112], [110, 114], [111, 113], [113, 114]];
const near = i => new Set(CLASH.filter(c => c.includes(i)).flat());
const slug = t => t.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9]+/g, '-').slice(0, 40);
const synDeck = () => PAT.syn || (PAT.syn = GUIDE.syn.map(([t, g], i) => ({ id: 's:' + slug(t), k: 'syn', i, t, g, m: t + ': ' + g.join(', ') })));
const any = a => a[Math.random() * a.length | 0];
import { secArt } from './art.js';
import { getHalf, saveHalf, dropHalf } from './half.js';
import { noteCards } from './notes.js';
let D = null, tm = 0;
const mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
export const knownPat = k => Object.entries(N.dk).filter(([id, v]) => id[0] === k[0] && v[0] >= 3).length;
export const patTotal = () => Object.values(GUIDE.pn).reduce((a, b) => a + b, 0);
// Each kind keeps one colour, on its card in the shelf and in its round.
export const DHUE = { isk: 'rea', anl: 'res', edat: 'com', bag: 'gra', phr: 'voc', kol: 'clo', syn: 'tra', tw: 'res' };
export const dueOfDeck = k => Object.entries(N.dk).filter(([id, v]) => id[0] === k[0] && v[1] <= dayNo()).length;
export const patDue = () => Object.entries(N.dk).filter(([id, v]) => id[0] !== 'n' && id[0] !== 'c' && v[1] <= dayNo()).length;
function pick(deck, n) {
  const t = dayNo(), all = PAT[deck], due = all.filter(x => N.dk[x.id] && N.dk[x.id][1] <= t).sort((a, b) => N.dk[a.id][1] - N.dk[b.id][1]), fresh = all.filter(x => !N.dk[x.id]);
  const l = [...due.slice(0, n), ...fresh].slice(0, n); return l.length ? l : mix(all).sort((a, b) => N.dk[a.id][0] - N.dk[b.id][0]).slice(0, n);
}
const synCard = x => {
  const n = 4 + (N.dk[x.id] ? N.dk[x.id][0] : 0), g = x.g.slice(0, n), p = any(g), a = any(g.filter(w => w !== p)), no = near(x.i), h = { [a]: x.t };
  const other = mix(PAT.syn.filter(y => y !== x && cls(y.i) === cls(x.i) && !no.has(y.i) && !y.g.includes(p) && !y.g.includes(a))), o = []; for (const y of other) { const w = any(y.g.slice(0, 5).filter(w => !x.g.includes(w) && !o.includes(w))); if (w) { o.push(w); h[w] = y.t; } if (o.length === 4) break; }
  return { x, p, a, h, o: mix([a, ...o]) };
};
// what a phrasal verb in the options means, found through the card that teaches it
let PH = null; const phMean = o => { const keys = s => { const [v, ...r] = s.toLowerCase().split(' '); return stems(v).map(x => [x, ...r].join(' ')); }; if (!PH) { PH = {}; PAT.phr.forEach(x => keys(x.a).forEach(k => PH[k] = PH[k] || x.m)); } return keys(o).map(k => PH[k]).find(Boolean) || ''; };
const card = x => { if (x.k === 'isk') return { x }; if (x.k === 'syn') return synCard(x); const wrong = x.d || mix(PREP.filter(p => p !== x.a && !(x.x || []).includes(p))).slice(0, 4); return { x, a: x.a, o: mix([x.a, ...wrong.slice(0, 4)]) }; };
// where this round stands, so that leaving it loses nothing; the plan is ticked with its last card even if "next" is never touched
const titleOf = d => d === 'mix' ? 'Kalıp kartları' : NAME[d];
function keep() {
  const k = 'd:' + D.deck, next = D.i + 1; if (next >= D.q.length) { if (D.key && N.plan) { N.plan.done[D.key] = 1; save(); } return dropHalf(k); }
  saveHalf(k, titleOf(D.deck), next, D.q.length, { q: D.q.map(c => [c.x.id, c.again || 0, c.r ?? null]), ok: D.ok, got: D.got, n: D.n, bad: D.bad.map(x => x.id), key: D.key || null, day: dayKey() });
}
// the round left half way, if every card of it is still there; the plan's cards only on their own day
function takeUp(deck, onDone, key) {
  const h = getHalf('d:' + deck); if (!h || (h.s.key === 'pat' && h.s.day !== dayKey())) return false;
  const all = new Map(Object.values(PAT).flat().map(x => [x.id, x])), q = h.s.q.map(([id, again, r]) => { const x = all.get(id); return x && { ...card(x), ...(again ? { again } : {}), ...(r != null ? { r } : {}) }; });
  if (!q.every(Boolean) || h.n >= q.length) { dropHalf('d:' + deck); return false; }
  D = { deck, q, i: h.n, ok: h.s.ok, got: h.s.got, n: h.s.n, bad: h.s.bad.map(id => all.get(id)).filter(Boolean), onDone, key: key || h.s.key || undefined }; awake(true); draw(); toast(`Kaldığın yerden: ${D.i + 1} / ${q.length}`); return true;
}
export async function drill(deck, onDone, key) {
  await loadPat(); synDeck(); if (deck === 'not') PAT.not = noteCards(); if (takeUp(deck, onDone, key)) return; const l = deck === 'mix' ? mix([...pick('edat', 2), ...pick('bag', 1), ...pick('tw', 1), ...pick('phr', 1), ...pick('syn', 1), ...pick('kol', 1), ...pick('isk', 2), ...pick('anl', 1)]) : pick(deck, 10);
  if (key === 'pat') l.splice(Math.max(1, 10 - todays().p)); // the plan's ten cards: only what is left of them
  D = { deck, q: l.map(card), i: 0, ok: 0, got: 0, n: l.length, bad: [], onDone, key }; awake(true); draw();
}
const stepsD = (x, was) => { const b = (N.dk[x.id] || [0])[0]; return `<span class="lv wl4" role="img" aria-label="3 basamağın ${Math.min(3, b)} tanesi">${[1, 2, 3].map(i => `<i class="${i <= b ? 'f' : ''} ${was != null && i === b && b > was ? 'up' : ''}"></i>`).join('')}</span>`; };
function draw() {
  const c = D.q[D.i], x = c.x; clearTimeout(tm); D.lock = false; if (x.k === 'isk') return drawIsk();
  paint(`${bar('dexit', D.q, D.i, hueOf())}
<main class="drill"><div class="dtop" data-n="${Math.min(2, D.q.length - D.i - 1)}"><p class="src"><b>${NAME[x.k]}</b>${c.again ? '<span>yeniden</span>' : ''}</p><p class="dq en ${x.s && x.s.length > 74 ? 'lg' : ''} ${x.s && x.s.length > 170 ? 'dxl' : ''}" lang="en">${x.k === 'syn' ? esc(c.p) : gap(x, '<mark class="gap now">&nbsp;</mark>')}</p><p class="dm" id="dm">${x.k === 'edat' || x.k === 'kol' ? esc(x.m) : x.k === 'syn' ? 'Eş anlamlısı hangisi?' : x.k === 'anl' ? 'Aynı şeyi söyleyen hangisi?' : x.k === 'tw' ? 'Cümleye hangisi uyar?' : '&nbsp;'}</p><div id="px"></div><div id="wl4">${stepsD(x)}<span></span></div></div><div class="dopts bag ${x.k === 'anl' ? 'anl' : ''}" id="dopts">${c.o.map((o, i) => `<button data-a="dpick|${i}" lang="en">${esc(o)}</button>`).join('')}</div><div id="dgo"></div></main>`, 'run', 'next');
}
// The skeleton of a long sentence: first its main verb, then the subject that belongs to it. A wrong tap may be mended, but the card counts as missed.
const isk = (s, on) => esc(s).replace(/\[(\*?)([^\]]+)\]/g, (_, m, w) => on === 'v' ? `<button class="ib" data-a="ik|${m ? 1 : 0}">${w}</button>` : m ? `<b class="iv">${w}</b>` : w).replace(/\{(\*?)([^}]+)\}/g, (_, m, w) => on === 'n' ? `<button class="ib" data-a="ik|${m ? 1 : 0}">${w}</button>` : m && on === 'e' ? `<b class="is1">${w}</b>` : w);
const STEPS = { v: ['Ana fiile dokun', 'Cümleyi ayakta tutan, çekimli fiil'], n: ['Şimdi öznesine dokun', 'Bu işi yapan ya da bundan etkilenen kim, ne?'] };
function drawIsk() {
  const x = D.q[D.i].x; D.at = 'v'; D.miss = 0;
  paint(`${bar('dexit', D.q, D.i, 'rea')}<main class="drill isk"><div class="dtop" data-n="${Math.min(2, D.q.length - D.i - 1)}"><p class="src"><b>${NAME.isk}</b>${D.q[D.i].again ? '<span>yeniden</span>' : ''}</p><p class="iq" id="iq" aria-live="polite"></p><p class="ist" id="ist" lang="en"></p><div id="px"></div><div id="wl4">${stepsD(x)}<span></span></div></div><div id="dgo"><button class="b2 go" data-a="ishow">Göster</button></div></main>`, 'run', 'next'); iskAsk();
}
function iskAsk() { const x = D.q[D.i].x, s = STEPS[D.at]; $('#iq').innerHTML = `<b>${s[0]}</b><small>${s[1]}</small>`; $('#ist').innerHTML = isk(x.s, D.at); }
act.ik = (ok, b) => {
  if (!D || D.lock) return; if (ok !== '1') { D.miss = 1; b.disabled = true; b.classList.add('no'); return buzz(2); }
  buzz(); b.classList.add('ok'); document.querySelectorAll('.ib').forEach(e => { e.disabled = true; }); const me = D, i = D.i; if (D.at === 'v') { setTimeout(() => { if (D === me && D.i === i && D.at === 'v') { D.at = 'n'; iskAsk(); } }, 380); } else iskEnd();
};
act.ishow = () => { if (D && !D.lock) { D.miss = 1; buzz(2); iskEnd(); } };
function iskEnd() {
  D.lock = true; const c = D.q[D.i], x = c.x, ok = !D.miss; combo(ok); c.r = ok ? 1 : 0; barMark(D.i, ok);
  $('#iq').innerHTML = ''; $('#ist').className = 'ist en fin2'; $('#ist').innerHTML = isk(x.s, 'e');
  $('#px').innerHTML = `<dl class="sk3">${['Özne', 'Fiil', 'Devamı'].map((t, i) => x.w[i] ? `<div class="k${i}"><dt>${t}</dt><dd lang="en">${esc(x.w[i])}</dd></div>` : '').join('')}</dl><p class="itr">${esc(x.m)}</p><p class="dim">${md(x.y)}</p>`;
  record(x, c, ok); $('#dgo').innerHTML = `<button class="b1 go" data-a="dnext">Sonraki</button>`;
}
// What every kind of card leaves behind: its step, its day, the counters, and its return in this round after a miss.
function record(x, c, ok) {
  const was = (N.dk[x.id] || [0])[0]; if (!c.again) { if (D.key === 'pat') tick('p'); const o = N.dk[x.id], b = ok ? Math.min(6, (o ? o[0] : 0) + 1) : 0; N.dk[x.id] = [b, dayNo() + STEP[b], Date.now()]; const k = dayKey(), d = N.days[k] = N.days[k] || [0, 0, 0, 0]; d[3]++; if (ok) D.ok++; else D.bad.push(x); save(); }
  const v = N.dk[x.id], n = v[1] - dayNo(), got = was < 3 && v[0] >= 3; if (got) { D.got++; tone(3); } $('#wl4').innerHTML = `${stepsD(x, was)}<span class="${got ? 'got' : ''}">${got ? 'Oturdu! ' : ''}${n <= 1 ? 'yarın yeniden' : n + ' gün sonra yeniden'}</span>`; cardTap(act.dnext, () => clearTimeout(tm));
  if (!ok && !(c.again > 1)) D.q.splice(Math.min(D.q.length, D.i + 4), 0, { ...card(x), again: (c.again || 0) + 1 });
  keep();
}
const gap = (x, h) => esc(x.s).replace('~', h);
act.dpick = i => {
  if (!D) return; if (D.lock) return; D.lock = true; const c = D.q[D.i], x = c.x, ok = c.o[+i] === c.a; buzz(ok ? 1 : 2); combo(ok); c.r = ok ? 1 : 0; barMark(D.i, ok);
  document.querySelectorAll('#dopts button').forEach((b, j) => { b.disabled = true; b.className = c.o[j] === c.a ? 'ok' : j === +i ? 'no' : ''; const m = ok ? '' : x.k === 'syn' ? c.h[c.o[j]] : x.k === 'phr' ? phMean(c.o[j]) : ''; if (m) b.insertAdjacentHTML('beforeend', ` <small lang="tr">${esc(m)}</small>`); });
  $('.dq').innerHTML = x.k === 'syn' ? `${esc(c.p)} = <b class="fill">${esc(c.a)}</b>` : gap(x, `<b class="fill">${esc(x.a)}</b>`); $('#dm').textContent = x.m; if (x.e) $('#px').innerHTML = `<p class="en" lang="en">${esc(x.e[0]).replace(/\*([^*]+)\*/g, '<b>$1</b>')}</p><p class="dim">${esc(x.e[1])}</p>`; else if (x.y || x.r) $('#px').innerHTML = `${x.y ? `<p class="dim">${md(x.y)}</p>` : ''}${!ok && x.r && x.r[c.o[+i]] ? `<p class="dim pr"><b lang="en">${esc(c.o[+i])}</b> ${esc(x.r[c.o[+i]])}</p>` : ''}`; else if (x.t) $('#px').innerHTML = `<p class="dim">${esc(x.t)}</p>`; // the pattern at work
  record(x, c, ok);
  const ms = linger(x.e || x.t || x.y ? 2600 : 1500); if (ok && ms) tm = setTimeout(() => { if ($('#dgo')) next(); }, ms); $('#dgo').innerHTML = goBtn('dnext', ok, ms);
};
const next = () => { clearTimeout(tm); if (!D) return; D.i++; if (D.i < D.q.length) draw(); else end(); };
act.dnext = () => { if (D && D.lock) next(); };
act.dexit = () => { clearTimeout(tm); awake(false); const d = D.onDone; D = null; d(); };
function end() {
  awake(false); const d = D; D = null; HK = d.deck; dropHalf('d:' + d.deck); if (d.key && N.plan) { N.plan.done[d.key] = 1; save(); }
  const p = d.ok / d.n, all = planDone(d.key);
  paint(`<main class="end"><header class="hd ar">${secArt(hueOf())}${all || p >= .9 ? burst() : ''}<p class="kick">${d.deck === 'isk' || d.deck === 'anl' || d.deck === 'tw' || d.deck === 'not' ? NAME[d.deck] : 'Kalıp kartları'}</p>${ring(p, '%' + Math.round(p * 100), `data-up="${Math.round(p * 100)}" data-pre="%"`)}<h1>${d.ok} / ${d.n} doğru</h1><p class="lead">${all ? 'Bugünün planı da bitti. ' : ''}${d.got ? `${d.got} kart oturdu. ` : ''}${d.bad.length ? 'Kaçanlar yarın yeniden gelecek, bildiklerin giderek seyrekleşecek.' : 'Bu kartlar aralıkları uzayarak geri gelecek.'}</p></header><div class="page">${d.bad.length ? `<h2>Kaçanlar</h2><ul class="wl st">${d.bad.map(x => `<li><b class="en" lang="en">${x.k === 'isk' ? `<u>${esc(x.w[0])}</u> <u>${esc(x.w[1])}</u> ${esc(x.w[2])}` : x.k === 'syn' ? esc(x.g.slice(0, 5).join(', ')) : x.k === 'anl' ? `${esc(x.s)} = <u>${esc(x.a)}</u>` : gap(x, `<u>${esc(x.a)}</u>`)}</b><span>${esc(x.k === 'syn' ? x.t : x.k === 'not' ? x.y.replace(/\*\*/g, '') : x.m)}</span></li>`).join('')}</ul>` : ''}<div class="box" ${d.bad.length ? 'style="margin-top:12px"' : ''}><button class="rw" data-a="dmore"><span class="ti">${ic('again')}</span><span><b>10 kart daha</b><small>${d.deck === 'mix' ? 'Karışık' : NAME[d.deck]}</small></span>${ic('next')}</button></div></div>${fin('ddone', d.key)}</main>`, 'plain');
  act.dmore = () => drill(d.deck, d.onDone); act.ddone = () => d.onDone();
}
addEventListener('keydown', e => { if (!D) return; const i = '12345'.indexOf(e.key); if (i >= 0 && e.key.length === 1) { const b = $(`#dopts [data-a="dpick|${i}"]`); if (b && !b.disabled) b.click(); } });
