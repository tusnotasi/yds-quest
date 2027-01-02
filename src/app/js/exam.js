// Full mock exam: 80 questions, 180 minutes, no feedback until the end.
import { N, save, saveLocal, dayNo, dayKey } from './store.js';
import { SEC, S, secAt, loadExam, examQ, isExamId, EXAMS, estimate, calibration, CALIB } from './data.js';
import { $, esc, md, ic, act, paint as plain, sheet, closeSheet, mmss, dur, num, toast, buzz, swipe, awake, ring, burst, paceText, pref } from './ui.js';
import { secArt } from './art.js';
const paint = (...a) => { plain(...a); document.body.dataset.sec = 'gra'; }; // mocks keep one colour from the first page to the result
import { passageHTML, stemHTML, noteOf, flagIt, keepPlace, evidence, evBtn, noteFor, markTrap, dense, whyHTML, settle } from './quiz.js';
import { explain, aiBtn } from './ask.js';
import { SPOT, marksOf, remember } from './spots.js';
import { limit, coachOn, nudgeHTML, stripHTML, stripMove, timeMap } from './koc.js';
const LIMIT = 180 * 60; let X = null, tick = 0, home = () => {};
export const setHome = f => { home = f; };

const A = () => N.ex[X.e.id];
// A paper left half way (at least one answer) is work waiting: the home page says so. It can be put out of sight on this
// phone; its answers stay, and the mocks page still has it.
const hidden = () => String(pref('xhide') || '').split(',');
export const openMocks = () => Object.entries(N.ex).filter(([id, a]) => a && !a.done && a.a && a.a.some(v => v >= 0) && EXAMS.some(e => e.id === id) && !hidden().includes(id)).map(([id, a]) => ({ id, name: EXAMS.find(e => e.id === id).name, n: a.a.filter(v => v >= 0).length, left: a.left, today: a.at && dayKey(a.at) === dayKey() }));
export const hideMock = id => pref('xhide', [...hidden().filter(Boolean), id].join(','));
// a whole paper sat today: three hours of work, after which the day asks for nothing big
export const satToday = () => Object.entries(N.ex).map(([id, a]) => ({ id, ...a })).find(a => a.done && a.day === dayKey() && a.used >= 2700 && EXAMS.some(e => e.id === a.id));
export async function openExam(id) {
  const e = await loadExam(id); X = { e, i: 0 }; let a = N.ex[id];
  if (!a || a.done) { const g = estimate(); /* what was expected before the first question, to be held against the result */ a = N.ex[id] = { a: Array(80).fill(-1), f: [], c: {}, q: Array(80).fill(0), left: LIMIT, i: 0, v: 3, at: Date.now(), prev: a && a.done ? [...(a.prev || []), [a.day, a.score]] : [], ...(e.b ? { b: e.b } : {}), ...(g.known ? { g: [Math.round(g.score * 10) / 10, Math.round(g.sd * 10) / 10], g0: Math.round(g.raw * 10) / 10 /* before any correction: the correction is measured against this */ } : {}) }; save(); }
  X.i = a.i || 0; X.last = Date.now(); clearInterval(tick); tick = setInterval(clock, 1000); awake(true); draw();
}
// Target times per section add up to about 160 minutes, which leaves twenty to look back.
const paceNow = () => { const a = A(), n = a.a.filter(x => x >= 0).length; return n < 3 ? `${n} / 80` : `${n} / 80, ${paceText(a.a.reduce((t, x, i) => t + (x >= 0 ? secAt(i + 1).t : 0), 0), LIMIT - a.left)}`; };
const showPace = () => { const p = $('#pace'); if (p) { const t = paceNow(); if (p.textContent !== t) p.textContent = t; p.classList.toggle('low', /geride/.test(t)); } };
function clock() {
  if (!X || !document.body.classList.contains('exam')) return clearInterval(tick); const now = Date.now(), d = Math.min(5, (now - X.last) / 1000); X.last = now; if (document.hidden) return;
  const a = A(); a.left -= d; a.q[X.i] += d; const t = $('#clk'); if (t) { t.textContent = mmss(a.left); t.classList.toggle('low', a.left < 900); } showPace(); stripMove(a, LIMIT); coach(a); if (now - (X.kept || 0) > 10000) keepClock(); if (a.left <= 0) { toast('Süre doldu'); grade(); }
}
// once a question, only while it is still unanswered
function coach(a) { const i = X.i, q = examQ(X.e, i + 1); if (!q || !coachOn() || a.a[i] >= 0 || a.q[i] < limit(q.sec) || (X.told = X.told || {})[i]) return; const m = $('#app .xnav'); if (!m) return; X.told[i] = 1; m.insertAdjacentHTML('beforebegin', nudgeHTML(q.sec)); buzz(2); }
act.xskip = () => { const a = A(), n = X.i + 1; if (!a.f.includes(n)) { a.f.push(n); save(); } act.xgo(X.i + 1); };
function keepClock() { const a = A(); X.kept = Date.now(); a.at = X.kept; a.left = Math.round(a.left * 10) / 10; a.q = a.q.map(x => Math.round(x * 10) / 10); saveLocal(); }
addEventListener('visibilitychange', () => { if (document.hidden && X) keepClock(); });
const valid = n => !!examQ(X.e, n);
function draw(anim = 'in') {
  const a = A(), n = X.i + 1, q = examQ(X.e, n); a.i = X.i; const cut = a.c[n] || [];
  paint(`<header class="bar"><button class="rb" data-a="xpause" aria-label="Ara ver">${ic('x')}</button><div class="ck"><b id="clk" class="clk">${mmss(a.left)}</b><small id="pace"></small></div><button class="b2 sm" data-a="xgrid">${ic('grid')} Optik form</button></header>${stripHTML()}
<main class="quiz${q && q.passage ? ' two' : ''}">${q ? `${q.passage ? `<section class="left">${passageHTML(q)}</section>` : ''}<section class="right"><p class="src"><b>Soru ${n}</b> ${S[q.sec].n}</p>${stemHTML(q)}<div class="opts${dense(q)}" id="opts">${q.o.map((o, i) => `<div class="xo ${cut.includes(i) ? 'cut' : ''}"><button class="opt ${a.a[X.i] === i ? 'sel' : ''}" data-a="pick|${i}" aria-pressed="${a.a[X.i] === i}"><i>${'ABCDE'[i]}</i><span>${esc(o)}</span></button><button class="rb" data-a="xcut|${i}" aria-label="${'ABCDE'[i]} şıkkını ele">${ic('cut')}</button></div>`).join('')}</div></section>` : `<section class="right"><h2>Soru ${n}</h2><p>Bu sorunun metni kaynakta okunamıyor. Puanlamaya katılmaz.</p></section>`}</main>
<footer class="xnav"><button class="b2 pv" data-a="xgo|${X.i - 1}" aria-label="Önceki soru" ${X.i ? '' : 'disabled'}>${ic('back')}</button><button class="b2 fl2 ${a.f.includes(n) ? 'on' : ''}" data-a="xflag" aria-pressed="${a.f.includes(n)}">${ic('flag')} İşaretle</button>${X.i < 79 ? `<button class="b1" data-a="xgo|${X.i + 1}">Sonraki ${ic('next')}</button>` : '<button class="b1" data-a="xfin">Bitir</button>'}</footer>`, 'exam', anim);
  showPace(); stripMove(a, LIMIT); if (q) keepPlace(q);
}
window.__exPick = i => { act.xstay(); const a = A(); a.a[X.i] = a.a[X.i] === i ? -1 : i; a.at = Date.now(); save(); buzz(); showPace(); document.querySelectorAll('#opts .opt').forEach((b, j) => { b.classList.toggle('sel', a.a[X.i] === j); b.setAttribute('aria-pressed', a.a[X.i] === j); }); };
act.xcut = i => { const c = A().c, n = X.i + 1; i = +i; c[n] = c[n] || []; c[n].includes(i) ? c[n].splice(c[n].indexOf(i), 1) : c[n].push(i); document.querySelectorAll('#opts .xo').forEach((b, j) => b.classList.toggle('cut', c[n].includes(j))); save(); };
act.xgo = i => { closeSheet(); const o = X.i; X.i = Math.max(0, Math.min(79, +i)); if (o !== X.i || !document.querySelector('#opts')) draw(X.i > o ? 'next' : 'prev'); };
swipe(document.getElementById('app'), d => { if (X && document.body.classList.contains('exam') && $('#sheet').hidden) act.xgo(X.i + d); });
act.xflag = (x, b) => { const f = A().f, n = X.i + 1; f.includes(n) ? f.splice(f.indexOf(n), 1) : f.push(n); const on = f.includes(n); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); save(); };
act.xgrid = () => { const a = A(); sheet(`<h2>Optik form</h2><p class="dim">${a.a.filter(x => x >= 0).length} işaretli, ${a.f.length} sonra bakılacak · <button class="lnk inl" data-a="xkoc">Süre uyarıları: ${coachOn() ? 'açık' : 'kapalı'}</button></p><div class="form">${SEC.map(s => `<div data-sec="${s.k}"><span>${s.n}</span><p>${Array.from({ length: s.c }, (_, k) => s.from + k).map(n => `<button class="${a.a[n - 1] >= 0 ? 'f' : ''} ${a.f.includes(n) ? 'fl' : ''} ${n === X.i + 1 ? 'now' : ''}" data-a="xgo|${n - 1}">${n}</button>`).join('')}</p></div>`).join('')}</div><div class="row"><button class="b1" data-a="xfin">Sınavı bitir</button><button class="b2" data-a="close">Kapat</button></div>`, 'big'); };
act.xkoc = (x, b) => { pref('koc', coachOn() ? '0' : '1'); b.textContent = `Süre uyarıları: ${coachOn() ? 'açık' : 'kapalı'}`; if (!coachOn()) act.xstay(); };
act.xpause = () => { save(); sheet(`<h2>Ara ver</h2><p>Süre durur, cevapların saklanır. Gerçek sınava yakın bir ölçüm için tek oturuşta bitirmek daha iyi.</p><div class="row"><button class="b1" data-a="xleave">Çık</button><button class="b2" data-a="close">Devam et</button></div>`); };
act.xleave = () => { closeSheet(); awake(false); clearInterval(tick); X = null; save(); home('denemeler'); };
act.xfin = () => { const a = A(), e = a.a.filter((x, i) => x < 0 && valid(i + 1)).length; sheet(`<h2>Sınavı bitir</h2><p>${e ? e + ' soru boş. YDS’de yanlış doğruyu götürmez, boş bırakma.' : 'Bütün sorular işaretli.'} Kalan süre ${mmss(a.left)}.</p><div class="row"><button class="b1" data-a="xgrade">Bitir ve puanla</button><button class="b2" data-a="close">Sorulara dön</button></div>`); };
act.xgrade = () => grade();
function grade() {
  closeSheet(); awake(false); buzz(2); clearInterval(tick); const a = A(), id = X.e.id, now = Date.now(); let ok = 0, n = 0; const by = {};
  for (let k = 1; k <= 80; k++) { const q = examQ(X.e, k); if (!q) continue; n++; const r = a.a[k - 1] === q.a ? 1 : 0, b = by[q.sec] = by[q.sec] || [0, 0, 0]; ok += r; b[0] += r; b[1]++; b[2] += Math.round(a.q[k - 1]); if (a.a[k - 1] >= 0 || a.q[k - 1] > 3) { N.ev.push([now + k, q.sec, r, q.id, Math.round(a.q[k - 1]), ...(X.e.b ? [5, q.d] : [])]); if (!r) markTrap(q, a.a[k - 1]); if (!r) N.er[q.id] = { b: 0, due: dayNo() + 1 + Math.floor(Object.keys(N.er).length % 3), at: now }; } }
  const used = LIMIT - a.left, d = N.days[dayKey()] = N.days[dayKey()] || [0, 0, 0, 0]; d[0] += a.a.filter(x => x >= 0).length; d[1] += ok; d[2] += Math.round(used);
  Object.assign(a, { done: true, ok, n, score: Math.round(ok / n * 1000) / 10, by, day: dayKey(), used, at: now, c: {} }); if (N.plan && N.plan.items.some(i => i.k === 'exam')) N.plan.done.exam = 1; save(); X = null; remember(); result(id);
}
// What to do with the result: the places that cost most, one tap from practice, and a text version to send.
// Not just the section: what exactly was asked in the questions that went wrong.
function lostSpots(e, a) {
  const g = {}; for (let k = 1; k <= 80; k++) { const q = examQ(e, k); if (!q) continue; const id = q.sec + ':' + (marksOf(q.id)[0] || '*'); if (!SPOT[id]) continue; const x = g[id] = g[id] || { id, sec: q.sec, n: 0, lost: 0 }; x.n++; if (a.a[k - 1] !== q.a) x.lost++; }
  return Object.values(g).filter(x => x.lost).sort((x, y) => y.lost - x.lost || y.lost / y.n - x.lost / x.n);
}
function nextStep(e, a, id) {
  const all = lostSpots(e, a), l = all.slice(0, 4), blank = a.a.filter(x => x < 0).length, sum = l.reduce((t, x) => t + x.lost, 0); if (!l.length) return '';
  return `<h2>Puan nerede kaldı</h2><p class="dim">${blank ? `${blank} soruyu boş bıraktın. Yanlış doğruyu götürmez, hepsini işaretle. ` : ''}${all.length > l.length ? `Kaçan ${a.n - a.ok} sorunun ${sum} tanesi şu ${l.length} yerden:` : 'Kaçan sorular şuralardan:'}</p><div class="box xsp">${l.map(x => `<button class="rw" data-a="spot|${x.id}"><i class="pb" data-sec="${x.sec}">${secArt(x.sec)}</i><span><b>${SPOT[x.id][0]}</b><small>${x.n} soruda ${x.n - x.lost} doğru</small></span><span class="pill">${x.lost} kaçtı</span></button>`).join('')}</div><button class="b1 fw" data-a="foc|denemeler">${ic('aim')} Tam bana göre 10 soru</button><div class="row"><button class="b2" data-a="xcopy|${id}">Sonucu kopyala</button><button class="b2" data-a="xstart|${id}">Yeniden çöz</button></div>`;
}
// What the full mocks have done to the estimate, in words; used here, on the progress page and in "how is it worked out".
export function calibNote() {
  const c = calibration(), by = x => `${num(Math.abs(x))} puan ${x > 0 ? 'yüksek' : 'düşük'}`;
  if (c.n < CALIB.need) return `${CALIB.need} tam deneme bitince tahmin, senin sonuçlarına göre kendini ayarlar: ${c.n} / ${CALIB.need}.`;
  return c.move ? `Son ${c.n} tam denemende sonuçların tahminden ortada ${by(c.diff)} çıktı; tahmin ${num(Math.abs(c.move))} puan ${c.move > 0 ? 'yukarı' : 'aşağı'} çekildi. Denemeler oynayabildiği için farkın tamamı değil.` : `Son ${c.n} tam denemen tahminle uyuşuyor, ayar gerekmedi.`;
}
// whether this sitting is one of those the estimate learns from
const countsFor = (id, a) => calibration({ [id]: a }).n === 1;
// The estimate made before the paper against the paper itself. Inside the margin it is said to be right; one result outside it proves little, and that is said too.
function versus(a, id) {
  if (!a.g) return ''; const [s, d] = a.g, lo = Math.max(0, Math.min(s - d * 2, a.score) - 6), hi = Math.min(100, Math.max(s + d * 2, a.score) + 6), x = v => ((v - lo) / (hi - lo) * 100).toFixed(1) + '%', in1 = Math.abs(a.score - s) <= d, up = a.score > s;
  return `<h2>Tahmin tuttu mu</h2><div class="box vs"><div class="vsl" role="img" aria-label="Tahmin ${num(s)}, sonuç ${num(a.score)}"><i style="left:${x(Math.max(lo, s - d))};right:${(100 - parseFloat(x(Math.min(hi, s + d)))).toFixed(1)}%"></i><u style="left:${x(s)}"></u><b style="left:${x(a.score)}"></b></div><p class="lg"><span><i class="z"></i>Başlamadan önce <b>${num(s)}</b></span><span><i class="f"></i>Sonuç <b>${num(a.score)}</b></span></p><p class="dim">${in1 ? 'Sonuç, tahminin beklenen aralığında.' : up ? 'Tahminin üstünde bir sonuç. Tek deneme kesin konuşmaz, bir sonrakinde de böyleyse gerçekten ilerlemişsin demektir.' : 'Tahminin altında kaldı. Tek denemede yorgunluk ve konu şansı da pay alır; bir sonrakine bakarak karar ver.'}</p><p class="dim">${countsFor(id, a) ? calibNote() : 'Bu çözüm tahmin ayarına sayılmadı (tekrar çözülen, çok boş bırakılan, 45 dakikadan kısa süren ve kısa eski denemeler sayılmaz).'}</p></div>`;
}
// The section that took the most time beyond its target, if any.
function slow(a) { const l = SEC.filter(s => a.by[s.k]).map(s => [s, a.by[s.k][2] - s.t * a.by[s.k][1]]).filter(x => x[1] > 120).sort((x, y) => y[1] - x[1]); return l.length ? `<p class="dim" style="margin:12px 4px 0">En çok zamanı ${l[0][0].n} aldı, hedefin ${Math.round(l[0][1] / 60)} dakika üstünde.</p>` : ''; }
export const resultText = id => { const a = N.ex[id]; return `${(EXAMS.find(e => e.id === id) || {}).name || id}: ${num(a.score)} puan, ${a.ok}/${a.n} doğru, ${dur(a.used)}\n` + SEC.filter(s => a.by[s.k]).map(s => `${s.n}: ${a.by[s.k][0]}/${a.by[s.k][1]}, soru başına ${mmss(a.by[s.k][2] / a.by[s.k][1])}`).join('\n'); };
// the missed numbers by section, with the ones left blank told apart
const missGroups = (id, a, wrong) => SEC.map(s => { const l = wrong.filter(k => secAt(k).k === s.k), blank = l.filter(k => !(a.a[k - 1] >= 0)).length; return l.length ? `<section data-sec="${s.k}"><h3><i class="pb">${secArt(s.k)}</i><b>${s.n}</b><small>${l.length} kaçtı${blank ? `, ${blank} boş` : ''}</small></h3><div class="nums">${l.map(k => `<button data-a="xrev|${id}:${k}"${a.a[k - 1] >= 0 ? '' : ` class="bos" aria-label="${k}, boş"`}>${k}</button>`).join('')}</div></section>` : ''; }).join('');
export async function result(id) {
  const e = await loadExam(id), a = N.ex[id]; clearInterval(tick);
  const wrong = []; for (let k = 1; k <= 80; k++) { const q = examQ(e, k); if (q && a.a[k - 1] !== q.a) wrong.push(k); }
  paint(`<main class="end wide"><header class="hd">${a.score >= N.target ? burst() : ''}<button class="lnk" data-a="nav|denemeler">${ic('back')} Denemeler</button><p class="kick" style="clear:both">${esc(e.name)}, ${dur(a.used)}</p><h1 class="big">${num(a.score)} <small>puan</small></h1><div class="d80 play res" role="img" aria-label="${a.ok} doğru, ${a.n - a.ok} kaçan"><span aria-hidden="true">${Array.from({ length: 80 }, (_, i) => `<i style="--i:${i}" class="${wrong.includes(i + 1) ? '' : 'f'}"></i>`).join('')}</span></div><p class="kick">${a.ok} doğru, ${a.n - a.ok} kaçan</p><p class="lead">${a.score >= N.target ? `Hedefin olan ${N.target} puanı geçtin.` : `${N.target} için ${Math.ceil(a.n * N.target / 100) - a.ok} doğru daha gerekiyor.`}${e.official ? '' : ' Bu sınavın anahtarı resmî değil, puanı yaklaşık say.'}${a.n < 80 ? ` ${80 - a.n} soru kaynakta okunamadığı için puan ${a.n} soru üzerinden hesaplandı.` : ''}</p></header><div class="page">
<h2>Bölümler</h2><ul class="srs">${SEC.filter(s => a.by[s.k]).map(s => { const b = a.by[s.k]; return `<li data-sec="${s.k}"><i class="pb">${secArt(s.k)}</i><div><p><b>${s.n}</b><strong>${b[0]} / ${b[1]}</strong></p><span class="mb"><i style="width:${b[0] / b[1] * 100}%"></i></span><small class="${b[2] / b[1] > s.t * 1.2 ? 'warn' : ''}">${b[2] ? `soru başına ${mmss(b[2] / b[1])}` : 'bu bölüme bakmadın'}${b[2] / b[1] > s.t * 1.2 ? `, hedef ${mmss(s.t)}` : ''}</small></div></li>`; }).join('')}</ul>
${slow(a)}${timeMap(e, a, id)}${versus(a, id)}${nextStep(e, a, id)}<h2>Kaçan sorular</h2>${wrong.length ? `<p class="dim">Numaraya dokun, soruyu ve açıklamasını gör. Kesik halka: boş bıraktığın.</p><div class="kxg">${missGroups(id, a, wrong)}</div>` : '<p class="dim">Hepsi doğru.</p>'}</div></main>`, 'plain');
}
act.xres = id => result(id);
let RQ = null, RA = -1;
act.xrev = async ref => { const [id, k] = ref.split(':'), e = await loadExam(id), q = examQ(e, +k), a = N.ex[id].a[k - 1]; RQ = q; RA = a; const w = []; for (let i = 1; i <= 80; i++) { const y = examQ(e, i); if (y && N.ex[id].a[i - 1] !== y.a) w.push(i); } const at = w.indexOf(+k);
  paint(`<header class="bar"><button class="rb" data-a="xres|${id}" aria-label="Sonuca dön">${ic('back')}</button><span class="cnt">Kaçan ${at + 1} / ${w.length}</span></header><main class="quiz xrv${q.passage ? ' two' : ''}">${q.passage ? `<section class="left">${passageHTML(q)}</section>` : ''}<section class="right"><p class="src"><b>${S[q.sec].n}</b> ${esc(q.src)}, soru ${k}</p>${stemHTML(q)}<div id="opts" class="opts${dense(q)}${q.o.length > 3 ? ' fold' : ''}">${q.o.map((o, i) => `<div class="opt done ${i === q.a ? 'ok' : i === a ? 'no' : ''}"><i>${'ABCDE'[i]}</i><span>${esc(o)}</span>${noteFor(q, i)}</div>`).join('')}</div>${q.o.length > 3 ? '<button class="opm" data-a="opall">Diğer şıkları aç</button>' : ''}<div class="fb ${a < 0 ? '' : 'no'}"><h3>${ic(a < 0 ? 'cut' : 'x')}${a < 0 ? 'Boş bıraktın' : 'Senin cevabın ' + 'ABCDE'[a]}<small>doğru ${'ABCDE'[q.a]}</small></h3>${whyHTML(q)}<div class="row">${q.sec === 'rea' ? evBtn : ''}${aiBtn(q, 'xai', a)}<button class="b2" data-a="xnote">Deftere ekle</button><button class="b2" data-a="xflagq">Soru hatalı</button></div><div id="aibox" hidden></div></div>${at + 1 < w.length ? `<button class="b1 go" data-a="xrev|${id}:${w[at + 1]}">Sonraki yanlış</button>` : `<button class="b1 go" data-a="xres|${id}">Sonuca dön</button>`}</section></main>`, 'run', 'next'); keepPlace(q); if (!evidence(q, $('#app'))) { const b = $('#app [data-a=evid]'); if (b) b.remove(); } setTimeout(() => { if ($('#app .xrv')) settle(); }, 380); };
act.xai = () => explain(RQ, $('#aibox'), false, RA); act.xnote = (x, b) => { noteOf(RQ); b.disabled = true; }; act.xflagq = (x, b) => { flagIt(RQ); b.disabled = true; };
