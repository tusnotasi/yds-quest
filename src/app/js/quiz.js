// Practice runner: one question at a time, feedback straight away.
import { saveHalf, dropHalf, halves } from './half.js';
import { compareHTML, gistHTML, chosenHTML, confused, around } from './fark.js';
import { termsIn } from './terim.js';
import { feats, shaky, gives } from './yapi.js';
import { readingHelp, texts as yolTexts } from './yol.js';
import { adimFor } from './adim.js';
import { N, save, logAnswer, settleTwin, dayKey, dayNo } from './store.js';
import { S, getQ, isExamId, TRAP, BANK, GUIDE, PLAN, mixOf, loadCev } from './data.js';
import { art } from './books.js';
import { secArt } from './art.js';
import { $, esc, md, ic, act, paint, sheet, closeSheet, mmss, pct, toast, buzz, swipe, awake, ring, burst, combo, fin, planDone, paceText, pref, applyPrefs, calm, glide } from './ui.js';
import { explain, aiBtn } from './ask.js';
import { byWord } from './baglac.js';
import { fromText, brief, ofQuestion, missed } from './words.js';
import { sentenceOf } from './notes.js';
import { sema, spot, link, halvesFig } from './sema.js';
import { textOf, openText, missedText } from './cumle.js';
import { SPOT, spots, marksOf, remember } from './spots.js';
import { lessonFor } from './ders.js';

const SHORT = { kel: 'Kelime', gra: 'Kural', oku: 'Anlama', cel: 'Çeldirici', hiz: 'Acele' };
export const REASON = { kel: 'Kelimeyi bilmiyordum', gra: 'Kuralı bilmiyordum', oku: 'Metni yanlış anladım', cel: 'Çeldiriciye kandım', hiz: 'Acele ettim' };
const RK = 'yds2:run'; let R = null; // the last round, as before; every kind of round also has its own record (half.js)
const slot = r => 'q:' + (r.done || r.title);
const answered = r => r.t ? r.t.a.filter(x => x != null).length : r.res.length;
const keep = () => {
  if (!R) return; const o = { title: R.title, ids: R.qs.map(q => q.id), i: R.i, res: R.res, done: R.doneKey, w: R.res.map((x, i) => R.qs[i].o[x[2]] ?? null), tw: R.qs.map(q => q.twinOf || ''), foc: R.foc, fit: R.fit, at: Date.now(), sec: R.qs.every(q => q.sec === R.qs[0].sec) ? R.qs[0].sec : '', t: R.timed && { left: R.timed.left, all: R.timed.all, tm: R.timed.tm, a: R.timed.a.map((x, i) => x < 0 ? null : R.qs[i].o[x]) } };
  try { localStorage.setItem(RK, JSON.stringify(o)); } catch (e) {} saveHalf(slot(o), o.title, answered(o), o.ids.length, o);
};
const last = () => { try { const r = JSON.parse(localStorage.getItem(RK)); return r && r.ids ? r : null; } catch (e) { return null; } };
// the rounds that wait, newest first
export const pendings = () => {
  // the last round is also kept on its own (as it always was); of two records of one round the newer counts
  let l = halves().filter(([k]) => k.startsWith('q:')).map(([, h]) => h.s); const o = last(); if (o && Date.now() - o.at < 864e5 * 2 && !l.some(r => slot(r) === slot(o) && r.at >= o.at)) l = [...l.filter(r => slot(r) !== slot(o)), o];
  return l.filter(r => r.res.length < r.ids.length).sort((a, b) => b.at - a.at).map(r => ({ ...r, slot: slot(r), n: answered(r) }));
};
// the newest one, or the one of the plan's part that is asked for
export const pending = k => (k ? pendings().find(r => r.slot === 'q:' + k) : pendings()[0]) || null;
export const dropPending = k => { const s = k || (pending() || {}).slot; if (!s) return; dropHalf(s); const o = last(); if (o && slot(o) === s) try { localStorage.removeItem(RK); } catch (e) {} };
export function start(title, qs, onDone, doneKey, secs, foc) { if (!qs.length) return toast('Bu seçimde soru kalmadı'); R = { title, qs, i: 0, res: [], onDone, doneKey, foc, fit: qs.fit }; if (qs.some(q => q.sec === 'rea')) loadCev().catch(() => {}); if (secs) R.timed = { left: secs, all: secs, a: qs.map(() => -1), tm: qs.map(() => 0) }; keep(); secs ? drawTimed() : draw(); }
export async function resume(onDone, k) { loadCev().catch(() => {}); const p = k ? pendings().find(r => r.slot === k) : pending(); if (!p) return onDone && onDone(); const qs = (await Promise.all(p.ids.map(getQ))); if (qs.some(q => !q)) return dropPending(p.slot); if (p.tw) qs.forEach((q, k) => { if (p.tw[k]) q.twinOf = p.tw[k]; }); p.res.forEach((x, k) => { if (!x[0].includes(':')) x[2] = p.w ? qs[k].o.indexOf(p.w[k]) : x[1] ? qs[k].a : -1; }); R = { title: p.title, qs, i: p.res.length, res: p.res, onDone, doneKey: p.done, foc: p.foc, fit: p.fit }; if (p.t) { R.i = p.i; R.timed = { left: p.t.left, all: p.t.all || qs.reduce((t, q) => t + S[q.sec].t, 0), tm: p.t.tm, a: p.t.a.map((x, i) => x == null ? -1 : qs[i].o.indexOf(x)) }; return drawTimed(); } draw(); }
export const running = () => !!R;

const markBlank = (t, n) => { let h = esc(t); h = h.replace(/\[\[____\]\]/g, '<mark class="gap now">&nbsp;</mark>'); h = h.replace(/\((\d\d)\)\s*____/g, (m, k) => `<mark class="gap${+k === n ? ' now' : ''}">${k}</mark>`); return h.replace(/____/g, '<mark class="gap">&nbsp;</mark>'); };
// "The underlined word ‘x’": the scan lost the underline, so find the word again.
export const under = (h, q) => { const m = q.sec === 'rea' && q.s.match(/(?:underlined|word|phrase|expression)[^‘'“"]{0,24}[‘'“"]([A-Za-z -]{3,40})[’'”"]/i); return m ? h.replace(new RegExp('\\b' + m[1].trim() + '\\b', 'i'), '<u>$&</u>') : h; };
// Under a wrong option: the written reason if there is one, otherwise the trap it sets.
export const noteFor = (q, j) => { const t = j === q.a ? '' : (q.whyNot && q.whyNot[j]) || (q.trap && TRAP[q.trap[j]]) || ''; return t ? `<em lang="tr">${md(t)}</em>` : ''; };
// The reason for the right answer: in everyday words first (where written), the school grammar small under it.
export const whyHTML = q => q.plain ? `<p>${md(q.plain)}</p>${q.why ? `<p class="wyt"><b>${q.sec === 'gra' ? 'Dilbilgisi adıyla' : 'Kısa not' /* many cloze blanks ask for a word, not a rule */}:</b> ${md(q.why)}</p>` : ''}` : q.why ? `<p>${md(q.why)}</p>` : '';
export const markTrap = (q, i) => { if (i >= 0 && i !== q.a && q.trap && TRAP[q.trap[i]]) N.tz[q.id] = q.trap[i]; };
// On a phone the passage gets a grip: drag it to give the text more or less room.
export const passageHTML = q => q.passage ? `<div class="pass en" lang="en">${under(markBlank(q.passage, q.n), q).split('\n').map(p => `<p>${p}</p>`).join('')}</div><button class="grip" data-a="grip" aria-label="Metin alanını büyüt ya da küçült"></button>` : '';
// Explanations quote the sentence that settles the answer. Once the answer is known, mark it in the text.
export function evidence(q, root) {
  const box = root && root.querySelector('.pass'); if (!box || q.sec !== 'rea' || !q.why) return 0;
  const norm = t => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').toLowerCase();
  const segs = [...q.why.matchAll(/"([^"]+)"/g)].flatMap(m => m[1].replace(/\*\*/g, '').split(/\s*\.\.\.\s*/)).map(t => norm(t.trim())).filter(t => t.length > 7); let n = 0;
  for (const g of segs) {
    const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), l = []; let all = ''; while (w.nextNode()) { l.push([w.currentNode, all.length]); all += w.currentNode.data; }
    const a = norm(all).indexOf(g); if (a < 0) continue; const z = a + g.length; n++;
    for (const [t, at] of l) { const x = Math.max(0, a - at), y = Math.min(t.data.length, z - at); if (x >= y || t.parentNode.closest('.ev')) continue; const mid = t.splitText(x); mid.splitText(y - x); const m = document.createElement('mark'); m.className = 'ev'; mid.replaceWith(m); m.append(mid); }
  }
  const f = box.querySelector('.ev'); if (f) box.scrollTop += f.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight * .3;
  return n;
}
export const evBtn = '<button class="b2" data-a="evid">Metinde göster</button>';
act.evid = () => { const r = $('#sheet').hidden ? $('#app') : $('#sheet'), f = r.querySelector('.ev'); if (f) f.closest('.pass').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
export function stemHTML(q) {
  if (q.sec === 'clo') { const m = q.s.match(/^(\d\d) numaralı/); return `<p class="ask">${m ? m[1] + ' numaralı boşluğa hangisi gelmeli?' : 'Vurgulanan boşluğa hangisi gelmeli?' + (q.s ? ` <span class="dim">${esc(q.s)}</span>` : '')}</p>`; }
  if (q.sec === 'dia') { return `<div class="stem en dlg" lang="en">${q.s.split('\n').map(l => { const m = l.match(/^([^:]{1,28}):\s*(.*)$/); return m ? `<p><b>${esc(m[1])}</b><span>${markBlank(m[2])}</span></p>` : `<p><span>${markBlank(l)}</span></p>`; }).join('')}</div>`; }
  if (q.sec === 'irr') return `<p class="ask">Anlam bütünlüğünü bozan cümle hangisi?</p>${/\([IV]+\)/.test(q.s) ? `<div class="stem en long" lang="en">${esc(q.s).replace(/\((I{1,3}|IV|V)\)/g, '<b class="rn">$1</b>')}</div>` : ''}`;
  const ask = { tra: 'Doğru çeviriyi seç', res: 'Anlamca en yakın cümle hangisi?', par: 'Boşluğa hangi cümle gelmeli?', com: 'Cümleyi uygun şekilde tamamla' }[q.sec];
  const tr = /[ğışİ]/.test(q.s); return `${ask ? `<p class="ask">${ask}</p>` : ''}<div class="stem ${tr ? '' : 'en'} ${q.s.length > 330 ? 'long' : ''}" lang="${tr ? 'tr' : 'en'}">${markBlank(q.s)}</div>`;
}
export const optHTML = (q, o, i, cls, extra = '') => { const tr = /[ğışİçöü]/.test(o) && q.sec === 'tra'; return `<button class="opt ${cls}" data-a="pick|${i}" lang="${tr ? 'tr' : 'en'}"><i>${'ABCDE'[i]}</i><span>${esc(o)}</span>${extra}</button>`; };

// five long options have to fit with as little scrolling as possible
export const dense = q => q.o.every(o => /^[IV]+$/.test(o)) ? ' ro' : q.o.reduce((a, o) => a + o.length, 0) > (q.passage ? 240 : 380) ? ' lo' : '';
let same = ''; // keeps the reading position while the passage stays the same
// A text is read first, on a page of its own; the questions follow. Its time is shared out among them.
const wantsRead = q => q.sec === 'rea' && q.passage && pref('oku') !== '0' && !(R.rd && R.rd[q.pk] != null) && !(R.i && R.qs[R.i - 1].pk === q.pk);
const SZ = ['.92', '1', '1.12', '1.24'];
function drawRead(q) {
  const l = R.qs.filter(x => x.pk === q.pk), tt = BANK && BANK.titles && BANK.titles[l[0].id], w = q.passage.split(/\s+/).length; R.t0 = Date.now(); R.lock = true; AWAY = 0; END = 0;
  paint(`<main class="rdr"><header class="hd ${tt ? 'cv ' + tt[0] : 'ar'}">${tt ? art({ id: l[0].id, k: tt[0] }) : secArt('rea')}<div class="rt"><button class="rb" data-a="qexit" aria-label="Çık">${ic('x')}</button><button class="rb aa" data-a="raa" aria-label="Yazı boyutu">Aa</button></div><h1>${tt ? esc(tt[1]) : 'Paragraf'}</h1><p class="sub">${w} kelime, ${l.length} soru. Bilmediğin kelimeye dokun.</p></header><div class="page"><details class="qs"><summary>Önce soruları gör</summary><ol lang="en">${l.map(x => `<li>${esc(x.s.replace(/\s*____\.?/g, ' …'))}</li>`).join('')}</ol></details><div class="rtx en" lang="en">${under(esc(q.passage), q).split('\n').map(p => `<p>${p}</p>`).join('')}</div><i class="rte"></i></div></main><footer class="fin"><span class="rpb" aria-hidden="true"><i></i></span><button class="b1" data-a="rgo">Sorulara geç</button></footer>`, 'read', R.i ? 'next' : 'in');
  document.body.dataset.sec = tt ? 'bk' + tt[0] : 'rea'; awake(true); const bar = $('.rpb i'), on = () => { if (!bar.isConnected) return removeEventListener('scroll', on); const h = document.documentElement.scrollHeight - innerHeight; bar.parentNode.style.opacity = scrollY > 8 ? 1 : 0; bar.style.width = (h > 4 ? Math.min(1, scrollY / h) : 1) * 100 + '%'; }; addEventListener('scroll', on, { passive: true }); on();
  const eye = new IntersectionObserver(l => { if (l.some(e => e.isIntersecting)) END = 1; }, { rootMargin: '0px 0px -70px' }); eye.observe($('.rte'));
}
// Speed is kept only when it means something: a text read for the first time, to its end, without leaving the app, neither skimmed nor left lying.
let AWAY = 0, END = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) AWAY = 1; });
function speed(q, secs) {
  const l = R.qs.filter(x => x.pk === q.pk), w = q.passage.split(/\s+/).length, v = Math.round(w / secs * 60); if (AWAY || !END || v < 40 || v > 350 || l.some(x => N.ev.some(e => e[3] === x.id))) return;
  N.rs = [...(N.rs || []), [Date.now(), v, w]].slice(-60); save(); R.spd = v;
}
act.rgo = () => { const q = R.qs[R.i]; speed(q, (Date.now() - R.t0) / 1000); (R.rd = R.rd || {})[q.pk] = Math.min(600, (Date.now() - R.t0) / 1000) / R.qs.filter(x => x.pk === q.pk).length; buzz(); draw(); };
act.raa = () => { const i = (SZ.indexOf(pref('size') || '1') + 1) % SZ.length; pref('size', SZ[i]); applyPrefs(); buzz(); toast(['Küçük', 'Normal', 'Büyük', 'Çok büyük'][i] + ' yazı'); };
function draw() { R.second = null;
  if (R.qs[R.i].sec === 'rea') loadCev().catch(() => {});
  if (wantsRead(R.qs[R.i])) return drawRead(R.qs[R.i]);
  const q = R.qs[R.i], wide = q.passage ? ' two' : ''; R.t0 = Date.now(); R.lock = false;
  paint(`<header class="bar">${secArt(q.sec, 'ba')}<button class="rb" data-a="qexit" aria-label="Çık">${ic('x')}</button><div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${R.qs.length}" aria-valuenow="${R.i}">${R.qs.map((_, i) => `<i class="${R.res[i] ? (R.res[i][1] ? 'ok' : 'no') : i === R.i ? 'now' : ''}"></i>`).join('')}</div><span class="cnt">${R.i + 1} / ${R.qs.length}</span></header>
<main class="quiz${wide}">${q.passage ? `<section class="left">${passageHTML(q)}</section>` : ''}<section class="right"><p class="src"><b>${S[q.sec].n}</b> ${esc(q.src)}${isExamId(q.id) ? ', soru ' + q.n : ''}${R.spd ? `<span class="spd">Dakikada ${R.spd} kelime okudun</span>` : ''}</p>${twinHTML(q)}${stemHTML(q)}<div class="opts${dense(q)}" id="opts">${q.o.map((o, i) => optHTML(q, o, i, '')).join('')}</div><div id="fb" aria-live="polite"></div></section></main>`, 'run', R.i ? 'next' : 'in'); R.spd = 0;
  document.body.dataset.sec = q.sec; if (q.sec === 'clo') R.res.forEach((x, i) => { const b = R.qs[i]; if (b.pk === q.pk && b.n !== q.n) document.querySelectorAll('#app .pass .gap').forEach(g => { if (g.textContent.trim() === String(b.n)) into(g, b.o[b.a], 'old'); }); });
  keepPlace(q); awake(true);
}
// The answer goes into the sentence, so that it is read once as a whole. Clauses and whole sentences stay out: they would push the options away.
const into = (g, t, c = '') => { g.className = 'gap fil ' + c; g.textContent = t; };
function fillGap(q) { const g = q.sec === 'clo' ? $('#app .pass .gap.now') : null; if (g) return into(g, q.o[q.a]); if (q.sec !== 'voc' && q.sec !== 'gra') return; const l = [...document.querySelectorAll('#app .stem .gap')], p = l.length > 1 ? q.o[q.a].split(/\s*\/\s*/) : [q.o[q.a]]; if (l.length && l.length === p.length) l.forEach((x, i) => into(x, p[i])); }
export function keepPlace(q) { const p = $('#app .pass'); /* not a closing sheet's copy */ if (!p) { same = ''; tight(); return; } if (same && same.k === q.pk) { p.scrollTop = same.y < 40 ? 0 : same.y; if (same.h) p.style.maxHeight = same.h; } else same = { k: q.pk, y: 0 }; fit(p, q); seeGap(p); p.addEventListener('scroll', () => { same.y = p.scrollTop; }, { passive: true }); grip(p); }
// In a cloze text the blank being asked about is brought into view.
// On a phone, give the passage just as much room as leaves all five options on the screen. A height chosen with the grip wins.
function fit(p, q) {
  const o = $('#app .opts'); if (same.h || !o || innerWidth >= 900) return;
  if (!same.fit || same.fit[0] !== q.id) { if (o.querySelector('.opt.done')) return; const f = $('.xnav'), H = document.documentElement.clientHeight /* innerHeight grows while a page slides in */, end = H - (f ? f.offsetHeight : 14); same.fit = [q.id, Math.max(H * .26, p.offsetHeight - Math.max(0, o.getBoundingClientRect().bottom + scrollY + 10 - end))]; }
  if (same.fit[1] < p.offsetHeight) p.style.maxHeight = same.fit[1] + 'px';
  const f = $('.xnav'); if (!o.querySelector('.opt.done') && o.getBoundingClientRect().bottom + scrollY + 6 > document.documentElement.clientHeight - (f ? f.offsetHeight : 14)) $('#app main.quiz').classList.add('xs'); // the passage is at its smallest: tighter options
}
// A long question without a passage: slightly smaller type when the five options would not fit otherwise.
function tight() {
  const o = $('#app .opts'), m = $('#app main.quiz'), f = $('.xnav'); if (!o || !m || innerWidth >= 900 || o.querySelector('.opt.done')) return;
  const over = () => o.getBoundingClientRect().bottom + scrollY + 6 > document.documentElement.clientHeight - (f ? f.offsetHeight : 14);
  if (over()) m.classList.add('cmp'); // first a smaller card, then no card, then the small type
  if (over()) { m.classList.remove('cmp'); m.classList.add('flt'); } if (over()) { m.classList.remove('flt'); m.classList.add('tgt'); } if (over()) m.classList.add('xs');
}
function seeGap(p) { const g = p.querySelector('.gap.now'); if (!g) return; const y = g.getBoundingClientRect().top - p.getBoundingClientRect().top, h = p.clientHeight; if (y < 24 || y > h - 64) p.scrollTop += y - h * .45; }
function grip(p) { const g = $('#app .grip'); if (!g) return; let y0 = null, h0, moved; g.onpointerdown = e => { y0 = e.clientY; h0 = p.offsetHeight; moved = false; g.setPointerCapture(e.pointerId); }; g.onpointermove = e => { if (y0 == null) return; const d = e.clientY - y0; if (Math.abs(d) > 4) moved = true; if (moved) { same.h = Math.max(110, Math.min(innerHeight * .74, h0 + d)) + 'px'; p.style.maxHeight = same.h; } }; g.onpointerup = g.onpointercancel = () => { y0 = null; setTimeout(() => { moved = false; }, 0); }; g.onclick = e => { e.stopPropagation(); if (moved) return; same.h = p.offsetHeight > innerHeight * .5 ? '34vh' : '68vh'; p.style.maxHeight = same.h; buzz(); }; }
// The words that tie sentences together, marked once the question is answered; a pronoun counts where it opens a sentence.
const LINKS = /\b(?:[Hh]owever|[Nn]evertheless|[Nn]onetheless|[Ii]nstead|[Ii]n contrast|[Oo]n the other hand|[Mm]oreover|[Ff]urthermore|[Ii]n addition|[Ss]imilarly|[Ll]ikewise|[Ff]or example|[Ff]or instance|[Ii]n fact|[Ii]ndeed|[Tt]herefore|[Tt]hus|[Cc]onsequently|[Aa]s a result|[Tt]his|[Tt]hese|[Ss]uch|[Tt]he former|[Tt]he latter|[Aa]nother|It|Its|They|Their)\b/g;
function markLinks(els, re = LINKS) {
  let n = 0; for (const el of els) { if (!el) continue; const w = document.createTreeWalker(el, 4), texts = []; while (w.nextNode()) texts.push(w.currentNode);
    for (const t of texts) { const parts = t.data.split(new RegExp(`(${re.source})`)); if (parts.length < 2) continue; t.replaceWith(...parts.map((p, i) => { if (!(i % 2)) return document.createTextNode(p); n++; const m = document.createElement('mark'); m.className = 'lk'; m.textContent = p; return m; })); } }
  return n;
}
// A second chance: the first miss does not give the answer away. It says why that choice cannot be, where to look, and
// marks the words that give the clue; the second touch (or "show me") opens everything. The first answer is what counts.
const CLUES = /\b(?:[Aa]lthough|[Tt]hough|[Ee]ven though|[Dd]espite|[Ii]n spite of|[Bb]ecause|[Ss]ince|[Ss]o that|[Ii]n order to|[Uu]nless|[Ii]f|[Pp]rovided that|[Aa]s long as|[Ww]hereas|[Ww]hile|[Hh]owever|[Nn]evertheless|[Tt]herefore|[Tt]hus|[Mm]oreover|[Oo]therwise|[Uu]ntil|[Bb]y the time|[Bb]efore|[Aa]fter|[Ww]hen|[Oo]nce|[Aa]lready|[Yy]et|[Rr]ecently|[Ss]o far|[Ll]ately|ago|[Yy]esterday|[Ll]ast (?:year|month|week|century|decade)|[Nn]ext (?:year|month|week)|(?:[Ss]ince|[Bb]y|[Ii]n) \d{4}|[Nn]ot only|[Bb]ut also|[Nn]either|[Nn]or|[Rr]ather than|[Ii]nstead of|[Dd]ue to|[Oo]wing to|[Tt]hanks to|[Ff]or (?:two|three|four|five|six|ten|many|several|a few) (?:years|months|weeks|decades|centuries))\b/g;
const TIP = {
  voc: 'Cümlenin gidişine bak: boşluk olumlu mu, olumsuz bir şey mi istiyor? Bunu hangi söz belli ediyor?',
  gra: 'Boşluğun iki yanına bak: zaman sözü, özne ile fiil, ardından cümle mi isim mi geliyor?',
  com: 'İki yarı arasındaki ilişkiyi adlandır: zıtlık mı, neden mi, koşul mu, zaman mı?',
  clo: 'Yalnız boşluğun cümlesine değil, bir öncekine de bak.',
  tra: 'Önce ana fiil ile özneyi eşleştir, sonra bağlacın anlamını.',
  res: 'Anlam aynen kalmalı: zamanı, olumsuzluğu ve kesinlik derecesini karşılaştır.',
  par: 'Boşluktan sonraki cümlenin ilk sözlerine bak: neyi gösteriyor?',
  irr: 'Her cümlenin bir öncekine neyle tutunduğuna bak. Tutunamayan hangisi?',
  dia: 'Sonraki konuşmaya bak: neye cevap veriyor?',
  rea: 'Seçtiğin şıktaki sözü metinde ara: aynen öyle mi söyleniyor?'
};
const secondChance = q => pref('ikinci') !== '0' && R.doneKey !== 'tn' /* the first tour measures */ && !R.timed && q.o.length > 3;
function hintView({ q, i }) {
  const b = $(`#opts [data-a="pick|${i}"]`); b.classList.add('no'); b.disabled = true; const note = gives(q.whyNot && q.whyNot[i], q.o[i], q.o[q.a]) ? '' : noteFor(q, i); if (note) b.insertAdjacentHTML('beforeend', note);
  const what = chosenHTML(q, i), tie = q.sec === 'com' && link(q.s);
  const n = q.sec === 'tra' || q.sec === 'rea' || q.sec === 'dia' ? 0 : markLinks([$('#app .quiz .stem')], q.sec === 'par' || q.sec === 'irr' ? LINKS : CLUES);
  $('#fb').innerHTML = `<div class="fb try" role="status"><h3>${ic('again')}Bu değil. Bir şansın daha var</h3>${what}<p>${(q.sec === 'gra' || q.sec === 'clo') && q.o.filter(o => feats(o)).length > 2 && !shaky(around(q), q.o[q.a]) ? 'İki soru sor. Bir: ne zaman? İki: işi özne mi yapıyor, özneye mi yapılıyor?' : tie ? `Cümlede <b lang="en">${esc(tie.word)}</b> var: <b>${tie.name}</b>. ${tie.say}` : TIP[q.sec] || ''}${n ? ' İşaretlediğim sözler yol gösterebilir.' : ''}</p></div><button class="b2 shw" data-a="qshow">Cevabı göster</button>`;
  glide(); $('#fb').scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
}
// the second touch, or giving up on it
function reveal(j) {
  const v = R.second; if (!v || j === v.i) return; R.second = null; R.lock = true;
  if (j != null) { const saved = j === v.q.a; buzz(saved ? 1 : 2); if (saved) { R.res[R.i][4] = 1; if (R.res.length < R.qs.length) keep(); combo(true); } }
  show(v, j);
}
act.qshow = () => reveal(null);
function answer(i) {
  if (!R || R.lock) return; if (R.second) return reveal(i); R.lock = true; const q = R.qs[R.i], ok = i === q.a, secs = (Date.now() - R.t0) / 1000 + (R.rd && R.rd[q.pk] || 0);
  R.res.push([q.id, ok ? 1 : 0, i, Math.round(secs)]); logAnswer(q.sec, ok, q.id, secs, q.o.length, q.d); if (q.twinOf) settleTwin(q.twinOf, ok); markTrap(q, i); if (!ok && !q.passage) confused(q, i); if (R.res.length === R.qs.length) { if (R.doneKey && N.plan) N.plan.done[R.doneKey] = 1; dropHalf(slot({ done: R.doneKey, title: R.title })); } /* the plan is ticked with the last answer, finished or not */ const back = q.sec === 'voc' && !ok ? missed(q, i) : '', les = ok ? null : lessonFor(q), later = !ok && q.sec === 'rea' ? missedText(q) : 0; save(); if (R.res.length < R.qs.length) keep(); else try { localStorage.setItem(RK, JSON.stringify({ title: R.title, ids: R.qs.map(q => q.id), i: R.i, res: R.res, done: R.doneKey, at: Date.now() })); } catch (e) {} buzz(ok ? 1 : 2); combo(ok);
  const v = { q, i, ok, secs, back, les, later };
  if (!ok && secondChance(q)) { R.lock = false; R.second = v; return hintView(v); }
  show(v, null);
}
// everything about the answered question; j is what was touched the second time, if it was
function show({ q, i, ok, secs, back, les, later }, j) {
  const saved = j != null && j === q.a;
  $('#opts').innerHTML = q.o.map((o, x) => optHTML(q, o, x, 'done ' + (x === q.a ? ok || saved ? 'ok hit' : 'ok' : x === i || x === j ? 'no' : ''), noteFor(q, x))).join('');
  $('#opts').querySelectorAll('button').forEach(b => { b.disabled = true; });
  const linked = (q.sec === 'par' || q.sec === 'irr') && markLinks([$('#app .quiz .stem'), $('#opts .opt.ok span')]);
  if (!$('#opts').classList.contains('ro') && q.o.length > 3) { $('#opts').classList.add('fold'); if ([...$('#opts').querySelectorAll('.opt:not(.ok,.no)')].some(b => b.querySelector('em') || b.querySelector('span').scrollWidth > b.querySelector('span').clientWidth)) $('#opts').insertAdjacentHTML('afterend', `<button class="opm" data-a="opall">${q.plain ? 'Öteki şıklar neden olmaz?' : 'Diğer şıkları aç'}</button>`); }
  document.querySelectorAll('.prog i')[R.i].className = ok ? 'ok' : 'no';
  fillGap(q); const slow = secs > S[q.sec].t * 1.4, ev = evidence(q, $('#app'));
  $('#fb').innerHTML = `<div class="fb ${ok || saved ? 'ok' : 'no'}"><h3>${ic(ok || saved ? 'check' : 'x')}${ok ? 'Doğru' : saved ? 'İkinci denemede buldun' : 'Doğru cevap ' + 'ABCDE'[q.a]}${!ok && !saved && picOf(q) ? '<button class="gsb" data-a="qpic">Resmi gör</button>' : ''}<small>${mmss(secs)}${slow ? ' (hedef ' + mmss(S[q.sec].t) + ')' : ''}</small></h3>${whyHTML(q)}${ok || q.plain ? '' : gistHTML(q, i)}${linked ? '<p class="dim lkn">Metinde işaretli sözler cümleleri birbirine bağlıyor.</p>' : ''}${back ? `<p class="vback">${ic('again')}<span><b lang="en">${esc(back)}</b> yarınki kelime tekrarında.</span></p>` : ''}${later ? `<p class="vback">${ic('again')}<span>Cevabın geçtiği ${later > 1 ? 'cümleler' : 'cümle'} 2 gün sonra yeniden sorulacak.</span></p>` : ''}${q.official === false ? '<p class="dim">Bu sınavın anahtarı resmî değil, Claude çözümü. Şüphelenirsen açıklama iste.</p>' : ''}${ok ? '' : `<div class="why"><p>Neden kaçtı?</p><div class="chips">${Object.entries(REASON).map(([k, t]) => `<button class="chip" data-a="qwhy|${k}" aria-label="${t}">${SHORT[k]}</button>`).join('')}</div><div id="fix" class="fix" aria-live="polite" hidden></div></div>${readingHelp(q, ok ? -1 : i)}${compareHTML(q, i)}`}<div class="row">${les ? `<button class="b2" data-a="lsrule|${les.id}">${les.link ? 'Bağ kuralını göster' : 'Kuralı göster'}</button>` : ''}${connectorBtn(q, ok)}${ev ? evBtn : ''}${aiBtn(q, 'qai', i)}${q.tr ? '<button class="b2" data-a="qtr">Metnin Türkçesi</button>' : textOf(q) != null && !(R.qs[R.i + 1] && R.qs[R.i + 1].pk === q.pk) ? '<button class="b2" data-a="qsent">Cümle cümle Türkçe</button>' : ''}<button class="b2" data-a="qnote">Deftere ekle</button><button class="b2" data-a="qflag">Soru hatalı</button></div><div id="aibox" hidden></div></div><button class="b1 go" data-a="qnext">${R.i + 1 < R.qs.length ? 'Sonraki soru' : 'Sonucu gör'}</button>`;
  termsIn($('#fb .fb'));
  settle();
  $('.go').focus({ preventScroll: true });
}
// Once answered, the options that play no part fold to one line, and the page moves no further than needed: the chosen
// option, the right one, the explanation and the reasons stand together on one screen.
export function settle() {
  const go = $('.go'), fx = $('#fix'), last = fx && !fx.hidden ? fx : $('.why') || $('.fb p') || $('.fb'), first = $('#opts .opt.ok, #opts .opt.no'), bar = $('.bar').getBoundingClientRect().bottom; if (!last || !first) return;
  const h = document.documentElement.clientHeight - go.offsetHeight - 26 - (parseFloat(getComputedStyle(go).bottom) || 10), most = first.getBoundingClientRect().top - bar - 10, act1 = $('.quiz .fb .row button'); let need = last.getBoundingClientRect().bottom - h;
  /* the buttons just under the reasons come wholly into view when there is room for them: half a button looks broken */
  if (act1) { const more = act1.getBoundingClientRect().bottom - h; if (more > need && more - need < 90 && more <= most) need = more; }
  const d = Math.min(Math.max(0, need), Math.max(0, most));
  if (d > 4) { glide(); scrollBy({ top: d, behavior: calm() ? 'auto' : 'smooth' }); }
}
act.opall = () => { $('#opts').classList.remove('fold'); const b = $('.opm'); if (b) b.remove(); };
act.pick = i => R && R.timed ? pickTimed(+i) : (window.__exPick && document.body.classList.contains('exam')) ? window.__exPick(+i) : answer(+i);
act.qwhy = (k, b) => { const id = R.qs[R.i].id; if (N.er[id]) { N.er[id].r = k; save(); } remedy(k); b.parentNode.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b)); };
// The reason is answered on the spot: words with their meanings, the rule, the place in the text, the trap, the time.
function remedy(k) {
  const q = R.qs[R.i], last = R.res[R.res.length - 1], box = $('#fix'); if (!box || !last) return; let h = '';
  if (k === 'kel') { const l = ofQuestion(q); HV = l; h = l.length ? `<ul class="fxw">${l.map((v, i) => { const on = v.x && (N.box[v.x.id] != null || N.kn[v.x.id]); return `<li class="${v.a ? 'ok' : ''}"><p><b lang="en">${esc(v.w)}</b> ${esc(brief(v.m))}</p>${v.x ? `<button class="rb ${on ? 'on' : ''}" data-a="hv|${i}" ${on ? 'disabled aria-label="Zaten listende"' : `aria-label="${esc(v.w)} kelimesini tekrarına ekle"`}>${ic(on ? 'check' : 'plus')}</button>` : ''}</li>`; }).join('')}</ul>` : '<p>Bu sorudaki sınav kelimelerini zaten öğrenmişsin. Belki anlamı değil, cümledeki kullanımı şaşırttı.</p>'; }
  if (k === 'gra') { const g = (q.g || []).filter(i => GUIDE.topics[i]); h = g.length ? `<p>Kuralı hemen gör:</p><div class="chips">${g.map(i => `<button class="chip" data-a="rule|${i}">${esc(GUIDE.topics[i].t)}</button>`).join('')}</div>` : `<p>${md(PLAN[q.sec][0])}</p>`; }
  if (k === 'oku') h = $('.fb [data-a=evid]') ? '<p>Cevabın dayandığı cümle metinde işaretli.</p><button class="b2 sm" data-a="evid">Metinde göster</button>' : `<p>${md(PLAN[q.sec][Math.min(1, PLAN[q.sec].length - 1)])}</p>`;
  if (k === 'cel') { const z = q.trap && last[2] >= 0 && TRAP[q.trap[last[2]]]; h = `<p>${z ? `Bu şıkkın tuzağı: <b>${z}</b>. ` : ''}Bir dahakine iki şık arasında kalınca “hangisi daha doğru” diye değil, “hangisinde yanlış bir kelime var” diye bak.</p>`; }
  if (k === 'hiz') { const s = last[3], t = S[q.sec].t; h = `<p>${s < t * .6 ? `Bu soruya ${mmss(s)} ayırdın, hedefin ${mmss(t)}. Daha ${mmss(t - s)} vaktin vardı.` : `Bu soruya ${mmss(s)} ayırdın, hedefin ${mmss(t)}. Süren kötü değil, son şıkkı işaretlemeden bir kez daha oku.`}</p>`; }
  box.innerHTML = h; box.hidden = false; settle();
}
// A missed question that asked for a connector leads to that connector's card.
function connectorBtn(q, ok) { if (ok || !/gra|clo|com/.test(q.sec)) return ''; const e = byWord(q.o[q.a]); return e ? `<button class="b2" data-a="bg|${e.id}" lang="en">${esc(e.id)}?</button>` : ''; }
act.rule = i => { const T = GUIDE.topics[+i]; sheet(`<h2>${esc(T.t)}</h2><p class="dim">${esc(T.q)}</p><div class="cues rl">${T.c.map(([a, b]) => `<div class="cu op"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div><div class="pats">${T.f.map(([a, b, c]) => `<div><b lang="en">${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ''}<p lang="en">${esc(c)}</p></div>`).join('')}</div><div class="row"><button class="b1" data-a="close">Soruya dön</button></div>`, 'big'); };
act.qai = () => explain(R.qs[R.i], $('#aibox'), false, (R.res[R.i] || [])[2]);
act.qsent = () => openText(R.qs.slice(0, R.i + 1).filter(x => x.pk === R.qs[R.i].pk));
let TXT = [];
act.qtext = i => openText(TXT[+i]);
// after a reading round, its texts can be gone through once more
function texts(qs) {
  TXT = [...new Set(qs.filter(q => textOf(q) != null).map(q => q.pk))].map(k => qs.filter(q => q.pk === k)); if (!TXT.length) return '';
  return `<div class="box txb">${TXT.map((l, i) => `<button class="rw" data-a="qtext|${i}"><span class="ti">${ic('text')}</span><span><b>Metni cümle cümle incele</b><small>${esc(l[0].passage.split(/\s+/).slice(0, 6).join(' '))} …</small></span>${ic('next')}</button>`).join('')}</div>`;
}
act.qtr = () => { const b = $('#aibox'); b.hidden = false; b.innerHTML = ''; const d = document.createElement('div'); d.className = 'ai'; d.textContent = R.qs[R.i].tr; b.append(d); };
export function noteOf(q) { const s = sentenceOf(q); N.notes.unshift({ d: Date.now(), ...(q.o[0] === 'I' ? {} : { o: q.o }), ...(s ? { s } : {}), t: q.s.replace(/\[\[____\]\]|____/g, '…').slice(0, 90), x: `${q.s}\nCevap: ${q.o[q.a]}${q.plain ? '\n\n' + q.plain : ''}${q.why ? '\n\n' + q.why.replace(/\*\*/g, '') : ''}` }); save(); toast('Deftere eklendi'); }
// A question the person thinks is wrong is set aside at once and listed under the notebook.
export function flagIt(q) { N.flags[q.id] = { s: q.s.replace(/\[\[____\]\]/g, '____').slice(0, 400), o: q.o, a: q.a, d: dayKey() }; delete N.er[q.id]; save(); toast('Ayrıldı, bir daha sorulmayacak'); }
act.qflag = (x, b) => { flagIt(R.qs[R.i]); b.disabled = true; };
act.qnote = (x, b) => { noteOf(R.qs[R.i]); b.disabled = true; };
act.qnext = () => { if (R.i + 1 < R.qs.length) { R.i++; keep(); draw(); } else finish(); };
act.qexit = () => { if (!R.res.length && !R.timed) return leave(); sheet(`<h2>Seansı bırak</h2><p>${R.timed ? 'Süre durur, cevapların saklanır.' : R.res.length + ' soru çözdün.'} Ana sayfadan kaldığın yerden devam edebilirsin.</p><div class="row"><button class="b1" data-a="qleave">Bırak</button><button class="b2" data-a="close">Devam et</button></div>`); };
act.qleave = () => { closeSheet(); leave(); };
function leave() { awake(false); clearInterval(tk); const d = R.onDone; if (R.timed) keep(); else if (!R.res.length) dropPending(slot({ done: R.doneKey, title: R.title })); R = null; d(null); }
// ---- timed set: no feedback until the end, answers can be changed
let tk = 0;
function drawTimed(anim = 'in') {
  const T = R.timed, q = R.qs[R.i], n = R.qs.length; T.at = Date.now(); clearInterval(tk); tk = setInterval(beat, 1000); awake(true);
  paint(`<header class="bar"><button class="rb" data-a="qexit" aria-label="Çık">${ic('x')}</button><div class="ck"><b id="clk" class="clk">${mmss(T.left)}</b><small id="pace"></small></div><span class="cnt" style="margin-left:auto">${R.i + 1} / ${n}</span></header>
<main class="quiz${q.passage ? ' two' : ''}">${q.passage ? `<section class="left">${passageHTML(q)}</section>` : ''}<section class="right"><p class="src"><b>${S[q.sec].n}</b></p>${stemHTML(q)}<div class="opts${dense(q)}" id="opts">${q.o.map((o, i) => optHTML(q, o, i, T.a[R.i] === i ? 'sel' : '')).join('')}</div></section></main>
<footer class="xnav"><button class="b2 pv" data-a="tgo|${R.i - 1}" aria-label="Önceki soru" ${R.i ? '' : 'disabled'}>${ic('back')}</button>${R.i + 1 < n ? `<button class="b1" data-a="tgo|${R.i + 1}">Sonraki ${ic('next')}</button>` : '<button class="b1" data-a="tend">Bitir</button>'}</footer>`, 'timed', anim); document.body.dataset.sec = q.sec; keepPlace(q); showPace();
}
const showPace = () => { const T = R.timed, p = $('#pace'); if (!p) return; const w = R.qs.map(q => S[q.sec].t), all = w.reduce((a, b) => a + b, 0), n = T.a.filter(x => x >= 0).length; p.textContent = n < 2 ? '' : paceText(T.a.reduce((t, x, i) => t + (x >= 0 ? w[i] : 0), 0) / all * T.all, T.all - T.left); p.classList.toggle('low', /geride/.test(p.textContent)); };
function beat() { if (!R || !R.timed || !document.body.classList.contains('timed')) return clearInterval(tk); const T = R.timed, now = Date.now(), d = Math.min(5, (now - T.at) / 1000); T.at = now; if (document.hidden) return; T.left -= d; T.tm[R.i] += d; const c = $('#clk'); c.textContent = mmss(T.left); c.classList.toggle('low', T.left < 300); showPace(); if (T.left <= 0) { toast('Süre doldu'); gradeTimed(); } }
function pickTimed(i) { const T = R.timed; T.a[R.i] = T.a[R.i] === i ? -1 : i; buzz(); keep(); showPace(); document.querySelectorAll('#opts .opt').forEach((b, j) => b.classList.toggle('sel', T.a[R.i] === j)); }
act.tgo = i => { const o = R.i; R.i = Math.max(0, Math.min(R.qs.length - 1, +i)); keep(); if (o !== R.i) drawTimed(R.i > o ? 'next' : 'prev'); };
act.tend = () => { const e = R.timed.a.filter(x => x < 0).length; sheet(`<h2>${esc(R.title)}</h2><p>${e ? e + ' soru boş. Yanlış doğruyu götürmez, boş bırakma.' : 'Bütün sorular işaretli.'}</p><div class="row"><button class="b1" data-a="tgrade">Bitir ve puanla</button><button class="b2" data-a="close">Sorulara dön</button></div>`); };
act.tgrade = () => { closeSheet(); gradeTimed(); };
function gradeTimed() { const T = R.timed; clearInterval(tk); R.res = R.qs.map((q, i) => { const ok = T.a[i] === q.a, s = Math.round(T.tm[i]); logAnswer(q.sec, ok, q.id, s, q.o.length, q.d); markTrap(q, T.a[i]); if (!ok && !q.passage) confused(q, T.a[i]); return [q.id, ok ? 1 : 0, T.a[i], s]; }); const ok = R.res.filter(x => x[1]).length; if (R.doneKey === 'mini') N.minis.push({ at: Date.now(), d: dayKey(), ok, n: R.qs.length }); save(); finish(); }
// one finished question, with everything there is to say about it
const reviewHTML = (q, a) => `<p class="src"><b>${S[q.sec].n}</b> ${esc(q.src)}</p>${passageHTML(q).replace(/<button class="grip".*$/, '')}${stemHTML(q)}<div class="opts${dense(q)}">${q.o.map((o, i) => `<div class="opt done ${i === q.a ? 'ok' : i === a ? 'no' : ''}"><i>${'ABCDE'[i]}</i><span>${esc(o)}</span>${noteFor(q, i)}</div>`).join('')}</div>${q.why ? `<div class="fb">${whyHTML(q)}</div>` : ''}${a !== q.a && picOf(q) ? picHTML(picOf(q)) : ''}${readingHelp(q, a)}`;
let LAST = null;
act.qrev = i => { const [x, q] = LAST[+i]; setTimeout(() => evidence(q, $('#sheet')), 0); sheet(`${reviewHTML(q, x[2])}<div class="row"><button class="b1" data-a="close">Kapat</button><button class="b2" data-a="qrnote|${i}">Deftere ekle</button><button class="b2" data-a="qrflag|${i}">Soru hatalı</button></div>`, 'big'); };
act.qrnote = (i, b) => { noteOf(LAST[+i][1]); b.disabled = true; }; act.qrflag = (i, b) => { flagIt(LAST[+i][1]); b.disabled = true; };
// Words are learnt best in the sentence they were just read in.
// The right word of a vocabulary question, set back into its sentence and cut to the part around it.
function inSentence(q) {
  const v = ofQuestion(q).find(o => o.a), [a, z] = q.s.split(/_{3,}/); if (!v || !v.x || z == null) return null;
  return { x: v.x, w: v.w, l: (a.length > 60 ? '… ' + a.slice(a.indexOf(' ', a.length - 58) + 1) : a).replace(/^… …,? ?/, '… '), r: z.length > 56 ? z.slice(0, z.lastIndexOf(' ', 54)) + ' …' : z };
}
let HV = [];
function harvest(qs) {
  // the gaps of a text are filled with the answers of this round; what stays open (another blank of the same text) is dots, never the mark itself
  const whole = q => qs.filter(x => x.pk === q.pk).reduce((s, x) => s.replace(new RegExp(`\\(${x.n}\\)\\s*____`), x.o[x.a]).replace(x === q ? '[[____]]' : '', x === q ? x.o[x.a] : ''), q.passage).replace(/(\(\d\d\)\s*)?(\[\[____\]\]|_{2,})/g, '…');
  const t = [...new Set(qs.filter(q => q.sec === 'rea' || q.sec === 'clo').map(whole))]; if (t.length) HV = fromText(t.join(' ')); else HV = qs.every(q => q.sec === 'voc') ? qs.map(inSentence).filter(Boolean) : []; if (!HV.length) return '';
  const fresh = HV.filter(h => N.box[h.x.id] == null).length;
  return `<h2>${t.length ? 'Metinden kelimeler' : 'Bu turun kelimeleri'}</h2><p class="dim">${t.length ? 'Az önce okuduğun cümlelerde geçtiler, sınavlarda da çıkıyorlar.' : 'Her soruda doğru olan kelime, cümlesiyle.'}</p><ul class="hv">${HV.map((h, i) => { const on = N.box[h.x.id] != null; return `<li><div><p class="en" lang="en">${esc(h.l)}<b>${esc(h.w)}</b>${esc(h.r)}</p><p><b lang="en">${esc(h.x.w)}</b> ${esc(brief(h.x.m))}</p></div><button class="rb ${on ? 'on' : ''}" data-a="hv|${i}" ${on ? 'disabled aria-label="Tekrarında"' : `aria-label="${esc(h.x.w)} kelimesini tekrarına ekle"`}>${ic(on ? 'check' : 'plus')}</button></li>`; }).join('')}</ul>${fresh > 1 ? `<button class="b2 hva" data-a="hvall">${fresh} kelimeyi tekrarıma ekle</button>` : ''}`;
}
const keepWord = i => { const id = HV[i].x.id; if (N.box[id] != null) return 0; N.star[id] = 1; N.box[id] = 0; N.due[id] = dayNo() + 1; const b = $(`[data-a="hv|${i}"]`); b.innerHTML = ic('check'); b.className = 'rb on'; b.disabled = true; return 1; };
const after = n => { save(); buzz(); const a = $('.hva'); if (a && HV.every(h => N.box[h.x.id] != null)) a.remove(); toast(n > 1 ? `${n} kelime yarınki tekrarında` : 'Yarınki tekrarında'); };
act.hv = i => { if (keepWord(+i)) after(1); }; act.hvall = () => after(HV.reduce((n, h, i) => n + keepWord(i), 0));
// A round made for certain spots tells what it did to them: the share expected before and after.
function focHTML(r) {
  if (!r.foc || !BANK) return ''; const now = Object.fromEntries(spots().map(x => [x.id, x])); return `<h2>Bu noktalarda ne değişti</h2><ul class="fcs chg">${r.foc.map(([id, p]) => { const x = now[id], m = r.res.map((v, i) => [v, r.qs[i]]).filter(([v, q]) => q.sec === x.sec && marksOf(q.id).includes(id[4])), a = Math.round(p * 100), b = Math.round(x.p * 100); return `<li data-sec="${x.sec}"><i></i><span><b>${SPOT[id][0]}</b><small>${m.length ? `bu turda ${m.length} soruda ${m.filter(([v]) => v[1]).length} doğru` : 'bu metinde bu tür soru çıkmadı'}</small></span><em class="${b > a ? 'up' : ''}">${a === b ? `%${b}` : `%${a} ${ic('next')} %${b}`}</em></li>`; }).join('')}</ul><p class="dim">Yüzdeler az soruyla değişir. Birkaç turun yönüne bak.</p>`;
}
// After a round that was fitted to the person: what the answers changed in the next one. And no praise for an easy set: the share of right answers is compared with the exam only when the questions were like those of the exam.
function nextLevel(r, k, t0) {
  if (!r.fit || !k) return ''; const a = mixOf(k, 10, t0)[2], b = mixOf(k, 10)[2]; if (a === b) return ''; if (k === 'rea' || k === 'clo') return (a >= 6) === (b >= 6) ? '' : `<p class="lvu ${b > a ? 'up' : ''}">${ic(b > a ? 'up' : 'aim')}<span>${b > a ? `<b>Düzeyin yükseldi.</b> Sıradaki ${S[k].n} metnin zor düzeyde.` : `Sıradaki ${S[k].n} metnin orta düzeyde. Oturunca yeniden zorlaşacak.`}</span></p>`;
  return `<p class="lvu ${b > a ? 'up' : ''}">${ic(b > a ? 'up' : 'aim')}<span>${b > a ? `<b>Düzeyin yükseldi.</b> ${S[k].n}: sıradaki 10 sorunun ${b} tanesi zor olacak, önce ${a} taneydi.` : `${S[k].n}: sıradaki 10 sorunun ${b} tanesi zor olacak, önce ${a} taneydi. Oturunca yeniden zorlaşacak.`}</span></p>`;
}
// said above a twin: this is not the sentence that was missed, it is the same thing in a new one
const twinHTML = q => { if (!q.twinOf) return ''; const s = SPOT[`${q.sec}:${(marksOf(q.id) || '')[0]}`]; return `<p class="kr">${ic('again')}<span><b>Aynı konudan yeni cümle${s ? ': ' + esc(s[1]) : ''}.</b> Takıldığın yeri burada da biliyor musun?</span></p>`; };
// the grammar unit that teaches what was missed most in this round
function unitHTML(bad) {
  const read = bad.map(([, q]) => q.sec === 'rea' && /^B\d+$/.test(q.pk) && +q.pk.slice(1)).find(p => p !== false && yolTexts().some(t => t.p === p));
  if (read != null) return `<div class="box"><button class="rw" data-a="yol|${read}"><span class="ti">${ic('text')}</span><span><b>Bu metni adım adım yeniden çöz</b><small>Cümleyi bul, tuzağı ele</small></span>${ic('next')}</button></div>`;
  const n = new Map(); for (const [, q] of bad) { const u = adimFor(q); if (u) n.set(u, (n.get(u) || 0) + 1); }
  const top = [...n].sort((a, b) => b[1] - a[1])[0]; if (!top) return '';
  return `<div class="box"><button class="rw" data-a="adopen|${top[0].id}"><span class="ti">${ic('layers')}</span><span><b>Bunu adım adım çalış: ${esc(top[0].t)}</b><small>Kaçan ${top[1]} sorunun konusu · 4 dakika</small></span>${ic('next')}</button></div>`;
}
// under each miss on the result page: why the right one is right and, where written, why the chosen one is not
// the lesson picture for a missed question, only when it can point at this question's place on it
const picOf = q => { if (q.sec === 'com') { const l = link(q.s); return l && { t: 'Cümlenin iki yarısı', right: q.o[q.a], l }; } if (q.sec !== 'gra' && q.sec !== 'clo') return null; const u = adimFor(q), p = u && spot(u.id, q, q.sec === 'clo' ? sentenceOf(q) : q.s); return p && { ...p, t: u.t }; };
const picHTML = p => p.l ? halvesFig(p.l, p.right) : `<p class="gs-you">İşaretli yer bu sorunun doğrusu: <b lang="en">${esc(p.right)}</b></p>${sema(p.id, p.on)}`;
act.qpic = () => { const p = picOf(R.qs[R.i]); if (p) sheet(`<h2>${esc(p.t)}</h2>${picHTML(p)}<div class="row"><button class="b1" data-a="close">Soruya dön</button></div>`, 'big'); };
// The line a missed question is known by in the list: enough of it to see what was asked. A text with a gap is cut
// round the gap, not off before it; for the sentence that breaks the flow it is that sentence itself.
const clip = (t, n) => t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + ' …' : t;
const tail = (t, n) => t.length > n ? '… ' + t.slice(t.indexOf(' ', t.length - n) + 1) : t;
function missLine(q) {
  const text = q.passage || '';
  if (q.sec === 'irr') { const label = String(q.o[q.a]).replace(/[()]/g, ''), all = /\([IVX\d]+\)/.test(q.s) ? q.s : text, m = all.split(`(${label})`)[1]; if (m) return `${label} · ${clip(m.split(/\s*\([IVX\d]+\)/)[0].trim(), 150)}`; }
  if (q.sec === 'clo') { const s = sentenceOf(q); if (!s) return 'Cloze: ' + q.o[q.a]; const at = s.indexOf('____'); return clip(at > 110 ? tail(s.slice(0, at), 100) + s.slice(at) : s, 170); }
  const gap = /\[\[____\]\]|_{4,}/, own = gap.test(q.s) ? q.s : q.sec === 'par' || q.sec === 'dia' ? (gap.test(text) ? text : '') : '';
  if ((q.sec === 'par' || q.sec === 'dia') && own) {
    const [before, after] = own.split(gap);
    // of a dialogue the turn before and the gap's own turn; of a paragraph what leads up to the gap and what follows it
    if (q.sec === 'dia') { const lines = before.split('\n'), head = lines.pop(), prev = lines.pop() || ''; return `${tail(prev, 110)}\n${head}____${clip((after || '').split('\n')[0], 60)}`.trim(); }
    return `${tail(before.trim(), 120)} ____ ${clip((after || '').trim(), 60)}`.trim();
  }
  return clip((gap.test(text) && !gap.test(q.s) && q.sec === 'par' ? text : q.s).replace(/\[\[____\]\]|____/g, '…').replace(/…\./g, '…'), 150);
}
// under each miss: why the right one is right and why the chosen one is not, as far as it is written down
const missWhy = (q, i) => { const why = q.plain || q.why, mine = i >= 0 && i !== q.a ? (q.whyNot && q.whyNot[i]) || (q.trap && TRAP[q.trap[i]]) || '' : ''; return (why ? `<p class="mw">${md(why)}</p>` : '') + (mine ? `<p class="mw">Seninki: ${md(mine.replace(/^([\w’'-]+): /, '$1 = '))}</p>` : ''); };
function finish() {
  awake(false);
  const r = R, ok = r.res.filter(x => x[1]).length, n = r.res.length, bad = r.res.map((x, i) => [x, r.qs[i]]).filter(x => !x[0][1]), avg = r.res.reduce((a, x) => a + x[3], 0) / n; LAST = bad; dropPending(slot({ done: R.doneKey, title: R.title })); R = null; const moved = focHTML(r); remember(); if (r.doneKey && N.plan) { N.plan.done[r.doneKey] = 1; save(); }
  const by = {}; r.res.forEach((x, i) => { const k = r.qs[i].sec; by[k] = by[k] || [0, 0]; by[k][0] += x[1]; by[k][1]++; });
  const p = ok / n, all = planDone(r.doneKey), shut = r.res.filter((x, i) => { const e = N.er[r.qs[i].twinOf || x[0]]; return x[1] && r.title === 'Eski yanlışların' && e && e.b === 4; }).length;
  const tt = BANK && BANK.titles && BANK.titles[r.qs[0].id], cov = tt && tt[1] === r.title, one = !cov && Object.keys(by).length === 1 ? Object.keys(by)[0] : '', sole = Object.keys(by).length === 1 ? Object.keys(by)[0] : '', mine = new Set(r.res.map(x => x[0])), t0 = (N.ev.filter(e => mine.has(e[3])).slice(-n)[0] || [Date.now()])[0] - 1, soft = r.qs.slice(0, n).filter(q => q.d && q.d < (q.sec === 'rea' ? 2 : 3)).length;
  paint(`<main class="end"><header class="hd${cov ? ' cv ' + tt[0] : one ? ' ar' : ''}">${cov ? art({ id: r.qs[0].id, k: tt[0] }) : one ? secArt(one) : ''}${all || p >= .9 ? burst() : ''}<p class="kick">${esc(r.title)}</p>${ring(p, '%' + Math.round(p * 100), `data-up="${Math.round(p * 100)}" data-pre="%"`)}<h1>${ok} / ${n} doğru</h1><div class="obs" aria-hidden="true">${r.res.map((x, i) => `<i class="${x[1] ? 'f' : 'x'}" style="--d:${i * 70}ms"></i>`).join('')}</div>${shut ? `<p class="shut">${ic('check')}${shut} eski yanlış tamamen kapandı</p>` : ''}<p class="lead">${all ? 'Bugünün planı da bitti. ' : ''}${r.res.some(x => x[4]) ? `${r.res.filter(x => x[4]).length} soruyu ikinci denemede buldun. ` : ''}${soft > n * .3 ? `Bu turun ${soft} sorusu sınavdan kolaydı.` : p >= .9 ? 'Bu oran 90 puana yeter.' : `90 puan için bu setten ${Math.ceil(n * .9)} doğru gerekirdi.`} Soru başına ortalama ${mmss(avg)}.</p></header><div class="page">${unitHTML(bad)}${nextLevel(r, sole, t0)}${Object.keys(by).length > 1 ? `<ul class="mini">${Object.entries(by).map(([k, v]) => `<li><span>${S[k].n}</span><b>${v[0]} / ${v[1]}</b></li>`).join('')}</ul>` : ''}${moved}${texts(r.qs.slice(0, n))}${bad.length ? `<h2>Kaçan sorular</h2><p class="dim">Dokun, çözümünü gör. Yarın yeniden gelecekler, bildikçe araları açılacak.</p><ol class="miss">${bad.map(([x, q], i) => `<li><button data-a="qrev|${i}"><p class="rd" lang="en">${esc(missLine(q)).replace(/\n/g, '<br>')}</p><p>${x[2] >= 0 ? `<s>${esc(q.o[x[2]])}</s> ` : '<span class="dim">boş</span> '}<b>${esc(q.o[q.a])}</b></p>${missWhy(q, x[2])}</button></li>`).join('')}</ol>` : ''}${bad.length ? '' : `<div class="clr"><i>${ic('check')}</i><b>Kaçan soru yok</b><p>Hepsini doğru yaptın. Aynı bölüm birkaç gün sonra yeni sorularla geri gelir.</p></div>`}${harvest(r.qs)}</div>${fin('qhome', r.doneKey)}</main>`, 'plain'); if (one) document.body.dataset.sec = one;
  r.res.forEach((x, i) => x[1] && i < 20 && setTimeout(buzz, 150 + i * 70)); act.qhome = () => r.onDone({ ok, n });
}
swipe(document.getElementById('app'), d => { if (R && R.timed && document.body.classList.contains('timed') && $('#sheet').hidden) return act.tgo(R.i + d); if (d > 0 && R && R.lock && document.body.classList.contains('run') && $('#sheet').hidden) act.qnext(); });
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === 'Escape' && closeSheet()) return; if (!$('#sheet').hidden) return;
  if (!document.querySelector('#opts')) return; const k = e.key.toLowerCase(), i = 'abcde'.indexOf(k) >= 0 ? 'abcde'.indexOf(k) : '12345'.indexOf(k);
  if (i >= 0 && k.length === 1) { const b = $(`#opts [data-a="pick|${i}"]`); if (b && !b.disabled) b.click(); } else if (e.key === 'Enter' && R && R.lock && e.target.tagName !== 'BUTTON') act.qnext();
});
