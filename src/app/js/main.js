// Pages, navigation, daily plan.
import { N, save, boot, rescue, connect, onRemote, sync, dayNo, dayKey, errorsDue, errorsOpen, errorsDay, streak, mins, worked, hasOld, startOver, bringBack, todays } from './store.js';
import { advanced, farAway, twinOf, SEC, S, PLAN, RESERVED, examDone, hasPast, hasFull, EXAMS, GUIDE, WORDS, setReader, loadCore, loadBank, draw, drawMini, drawTopic, topicStats, weakTopics, BANK, TRAP, QT, readStats, estimate, priorities, getQ, secAt, isExamId, wordsDue, wordsNew, trend, wordDay, drawOrder, planOrder, LEVEL, levels, mixOf , BAG, drawWords, examIn, stretch } from './data.js';
import { tablePage, round, bagToday, bagKnown, takeUp } from './baglac.js';
import { hunt, hunted, lastHunt, rate } from './kanit.js';
import { sentences, sentenceDue, sentenceAll } from './cumle.js';
import { mapHTML } from './vmap.js';
import { yolStart, yolCount } from './yol.js';
import { adimOpen, adimNext, adimRows, adimKnown, adimCount } from './adim.js';
import { openLesson, nextLesson, lessonList, lessons, lessonsKnown, knownOf, nextOf, report, reportLines } from './ders.js';
import { climbHTML } from './climb.js';
import { semaFor } from './sema.js';
import { journeyPage, standing, peakArt, PEAKS } from './zirve.js';
import { iceClimb, iceRecord } from './buz.js';
import { card as meetCard, wanted as meetWanted, meet, status as meetStatus, touchedToday, STEPS } from './tanisma.js';
import { $, esc, md, ic, act, app, paint, sheet, closeSheet, toast, pct, num, mmss, dur, dateTR, SITE, standalone, pref, applyPrefs, buzz, miniRing, flow, calm, left, burst, look } from './ui.js';
import { pack, unpack, take } from './carry.js';
import { start, resume, pending, pendings, dropPending, REASON } from './quiz.js';
import { getHalf, dropHalf, halves } from './half.js';
import { openStory, storyList, storyCard, nextStory, SERIES } from './hikaye.js';
import { loadStories, STORIES } from './data.js';
import { clinic, stubborn } from './klinik.js';
import { duel, pairs } from './fark.js';
import { remindHTML, calendarPage, examDays } from './takvim.js';
import { examDayHTML, afterHTML, onGoal } from './gun.js';
import { openExam, result, resultText, setHome, calibNote, openMocks, hideMock, satToday } from './exam.js';
import { mistakesPage, missedList } from './yanlis.js';
import { drill, knownPat, patDue, patTotal, dueOfDeck, DHUE } from './drill.js';
import { review, triage, backlog, wordStats, list, stateOf, scan, unsorted, brief } from './words.js';
import { match } from './game.js';
import { mapPage, focus } from './map.js';
import { SPOT, daySections, remember, recalled } from './spots.js';
import { weekly, weekCard, weekOf, weekName } from './weekly.js';
import { secArt, formArt, homeArt } from './art.js';
import { medalHTML, medalCheck } from './medal.js';
import { KEPT, books, bookQs, today as bookToday, card, wide, KIND } from './books.js';
import { openWord } from './ask.js';
import { notes, noteCards, filled } from './notes.js';

const TABS = [['bugun', 'Bugün', 'home'], ['calis', 'Çalış', 'pen'], ['kelime', 'Kelime', 'card'], ['denemeler', 'Denemeler', 'sheet'], ['gelisim', 'Gelişim', 'chart']];
const DATES = examDays();
let page = 'bugun';
// Every page: a rose header with the title, and a compact title bar that takes over once the header has scrolled away.
let NB = {}, eye = null;
const hd = (t, sub = '', o = {}) => { NB = { t, ...o }; return `<header class="hd${o.art ? ' ar' : ''}">${o.art ? secArt(o.art) : homeArt(look()[1])}${o.back ? `<button class="lnk" data-a="nav|${o.back}">${ic('back')} ${o.bt || 'Çalış'}</button>` : ''}<h1>${t}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}${o.x || ''}</header>`; };
const shell = (html, cls = '') => {
  const from = last, anim = from === page ? '' : page.includes('-') ? 'next' : from.startsWith(page + '-') ? 'prev' : 'in'; last = page;
  paint(`<nav class="tabs" aria-label="Bölümler"><b class="logo">YDS Quest</b>${TABS.map(([k, n, i]) => `<button data-a="nav|${k}" ${page.split('-')[0] === k ? 'aria-current="page"' : ''}>${ic(i)}<span>${n}</span></button>`).join('')}<button class="set" data-a="nav|ayarlar" ${page.startsWith('ayarlar') ? 'aria-current="page"' : ''}>${ic('gear')}<span>Ayarlar</span></button></nav><div class="nb">${NB.back ? `<button class="rb" data-a="nav|${NB.back}" aria-label="Geri">${ic('back')}</button>` : ''}<b>${NB.t || 'YDS Quest'}</b></div>${html}`, 'home ' + (from.split('-')[0] !== page.split('-')[0] ? 'go-in ' : '') + cls, anim);
  hue(); { const c = $('.sk .on'); if (c && c.offsetLeft + c.offsetWidth > innerWidth) c.parentNode.scrollLeft = c.offsetLeft - (innerWidth - c.offsetWidth) / 2; } // the chosen tab is never out of sight
  backTo = NB.back || ''; NB = {}; if (eye) eye.disconnect(); const h = $('#app h1'); if (h && window.IntersectionObserver) { const top = parseFloat(getComputedStyle($('.nb')).paddingTop) + 6; eye = new IntersectionObserver(l => { const e = l[l.length - 1]; document.body.classList.toggle('sc', !e.isIntersecting && e.boundingClientRect.bottom <= top + 1); }, { rootMargin: `-${top}px 0px 0px` }); eye.observe(h); }
};
// Swipe in from the left edge to go back, as elsewhere on the phone.
{ let x0 = null, y0; addEventListener('touchstart', e => { const t = e.touches[0]; x0 = t.clientX < 28 && document.body.classList.contains('home') && $('#sheet').hidden ? t.clientX : null; y0 = t.clientY; }, { passive: true }); addEventListener('touchend', e => { if (x0 == null) return; const t = e.changedTouches[0], b = $('.nb .rb'); if (t.clientX - x0 > 70 && Math.abs(t.clientY - y0) < 60 && b) b.click(); x0 = null; }, { passive: true }); }
let last = '';
// Going back, or coming out of a round, lands where one left; the first page always starts at the top.
const SY = {}; let backTo = '';
export function go(p) {
  const home = document.body.classList.contains('home'), up = home ? p === backTo && p !== page : true, y = home ? up ? SY[p] : 0 : p === page ? left.y : 0; if (home) SY[page] = scrollY;
  page = p; if (location.hash.slice(1) !== p) history.replaceState(null, '', '#' + p); route(); if (y && p !== 'bugun') { scrollTo(0, y); } if (!home) medalCheck();
}
// A tile grows into the header of its page, and the header shrinks back into its tile.
const seen = e => { const r = e && e.getBoundingClientRect(); return r && r.bottom > 60 && r.top < innerHeight - 60; };
function morph(p, b) {
  const from = b && b.querySelector('.sa') && !b.closest('.hd') ? b.querySelector('.sa') : p === backTo ? $('.hd.ar') : null; if (!from || !document.startViewTransition || calm() || document.hidden || !document.body.classList.contains('home')) return go(p);
  const old = page, was = $('#app').firstElementChild, name = (e, n) => { if (e) e.style.viewTransitionName = n; }; name(from, 'art'); let to = null;
  const vt = document.startViewTransition(() => { name(from, ''); if ($('#app').firstElementChild !== was) return; /* something else was opened while the page was being captured: that wins */ go(p); $('#app').dataset.anim = ''; const h = $('.hd.ar'), t = document.querySelector(`[data-a="nav|${old}"] .sa`); to = from.closest && from.classList.contains('hd') ? seen(t) ? t : null : h; name(to, 'art'); name($('.page'), 'sheet'); name($('.tabs'), 'tabs'); });
  const stop = () => vt.skipTransition(); addEventListener('pointerdown', stop, { once: true, capture: true }); // whoever is faster than the motion wins
  const end = () => { removeEventListener('pointerdown', stop, true); name(to, ''); name($('.page'), ''); name($('.tabs'), ''); }; vt.ready.catch(() => {}); vt.finished.then(end, end);
}
act.nav = (p, b) => { if (p !== page) buzz(); morph(p, b); }; setHome(go);
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && h !== page && document.body.classList.contains('home')) { page = h; route(); } });
const hue = () => { const h = page.startsWith('calis-') && HUE[page.slice(6).split('.')[0]]; if (h && document.body.classList.contains('home')) document.body.dataset.sec = h; };
const HUE = { konu: 'gra', okuma: 'rea', kitaplik: 'rea', yontem: 'clo', defter: 'com' };
function route() { if (N.look && N.look !== pref('look')) { pref('look', N.look); applyPrefs(); } /* the look travels with the progress */ const [a, b] = page.split('-'); (({ bugun: today, calis: () => b === 'ders' ? lessonPage() : b === 'adim' ? adimPage() : b === 'konu' ? topics() : b && b.startsWith('konu.') ? topicPage(+b.slice(5)) : b === 'defter' ? notebook() : b === 'yanlis' ? mistakesPage({ shell, hd, badge }, () => { if (page === 'calis-yanlis') route(); }) : b === 'baglac' ? tablePage({ shell, hd }, () => go('calis-baglac')) : b === 'yontem' ? methods() : b === 'okuma' ? reading() : b === 'kitaplik' ? shelf() : S[b] ? section(b) : practice(), kelime: () => a === 'kelime' && b === 'liste' ? wordList() : b === 'hikaye' ? storyPage() : vocab(), denemeler: exams, gelisim: () => b === 'zirve' ? journeyPage({ shell, hd }) : b === 'harita' ? mapPage({ shell, hd, badge }, () => { if (page === 'gelisim-harita') route(); }) : progress(), ayarlar: () => b === 'gorunum' ? looks() : b === 'takvim' ? calendarPage({ shell, hd }) : settings() })[a] || today)(); hue(); }
const daysLeft = examIn;

// ---- calendar: full mocks spread evenly over the weeks left, mini mocks in between; it rebuilds itself every week
const monday = (t = Date.now()) => { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; };
const inWeek = (day, m) => { const x = (new Date(day + 'T12:00') - m) / 864e5; return x > -.5 && x < 6.5; };
function calendar() {
  if (!N.exam) return null; const m0 = monday(), W = Math.round((monday(new Date(N.exam + 'T12:00')) - m0) / 6048e5); if (W < 1 || W > 60) return null;
  const fin = Object.entries(N.ex).filter(([, a]) => a.done && inWeek(a.day, m0))[0], left = EXAMS.filter(e => RESERVED.has(e.id) && !e.old && !examDone(e.id)), from = fin ? 1 : 0, n = W - from, k = Math.min(left.length, Math.ceil(n * .6) || 0), at = {};
  for (let i = 0; i < k; i++) at[from + (k > 1 ? Math.round(i * (n - 1) / (k - 1)) : 0)] = left[i];
  const rows = []; for (let i = 0; i < W; i++) { const a = new Date(m0); a.setDate(a.getDate() + i * 7); const b = new Date(a); b.setDate(b.getDate() + 6); rows.push({ a, b, e: at[i] || null, fin: i ? null : fin, mini: i ? null : N.minis.filter(x => inWeek(x.d, m0)).slice(-1)[0] }); } return rows;
}
const dm = d => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }), span = (a, b) => (a.getMonth() === b.getMonth() ? a.getDate() : dm(a)) + ' - ' + dm(b);
const examWeek = () => { const d = daysLeft(); return d != null && d >= 0 && d < 7; };
function calHTML() {
  if (examWeek()) return '<h2>Sınav haftası</h2><p class="dim">Tam deneme çözme, yeni konuya başlama. Kelimelerini ve eski yanlışlarını tekrar et, uykunu düzene koy.</p>' + (missedList().length ? '<button class="b2" data-a="ydgo|">Yanlışlarının kurallarını gözden geçir</button>' : '');
  const c = calendar(); if (!c) return '';
  const nm = r => r.fin ? (EXAMS.find(x => x.id === r.fin[0]) || {}).name || 'Deneme' : r.e ? r.e.name : 'Mini deneme', no = s => (s.match(/\d+$/) || [''])[0], sh = d => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
  const r = c[0], ok = r.fin || (!r.e && r.mini), big = r.e || r.fin, a = r.e && N.ex[r.e.id];
  const now = `<section class="nowx" data-sec="gra">${formArt(big ? (r.fin ? r.fin[0] : r.e.id) : 'mini', r.fin ? r.fin[1].ok / r.fin[1].n : null)}<div><small>${ok ? 'Bu haftaki tamam' : 'Bu hafta'}</small><b>${esc(nm(r))}</b><span>${ok ? r.fin ? num(r.fin[1].score) + ' puan' : `${r.mini.ok} / ${r.mini.n} doğru` : a ? `${a.a.filter(x => x >= 0).length} / 80 işaretli, ${mmss(a.left)} kaldı` : big ? '80 soru, 180 dakika' : '20 soru, 45 dakika'}</span></div>${ok ? `<i class="okx">${ic('check')}</i>` : `<button class="cta2" data-a="${r.e ? 'xstart|' + r.e.id : 'mini'}">${ic('play')}${a ? 'Devam et' : 'Başla'}</button>`}</section>`;
  return `${now}<h2>Sınava kadar yol <small>${c.length} hafta</small></h2><p class="dim">Büyük duraklar tam deneme, küçükler mini deneme. Bir hafta kaçırırsan yol kendini yeniden kurar.</p><ul class="cal way" data-sec="gra">${c.map((r, i) => `<li class="${i ? '' : 'on'} ${r.e || r.fin ? 'x' : ''}"><i>${!i && ok ? ic('check') : r.e || r.fin ? no(nm(r)) || ic('sheet') : ''}</i><b>${esc(nm(r))}</b><span>${i ? sh(r.a) : 'bu hafta'}</span></li>`).join('')}<li class="end"><i>${ic('flag')}</i><b>Sınav</b><span>${sh(new Date(N.exam + 'T12:00'))}</span></li></ul>`;
}

// ---- plan
const isWeekend = () => [0, 6].includes(new Date().getDay());
const lastExam = () => Object.values(N.ex).filter(a => a.done).sort((a, b) => a.day < b.day ? 1 : -1)[0];
flow.climb = key => { const p = plan(), must = p.items.filter(i => !i.opt); return must.some(i => i.k === key) ? `<div class="endc">${climbHTML(must.filter(i => p.done[i.k]).length, must.length)}</div>` : ''; }; // a finished part is seen at once, on the way up
flow.next = () => { const p = plan(), n = p.items.map(i => live(i, p)).find(i => !p.done[i.k] && !i.opt); return n ? { a: 'plan|' + n.k, t: n.t } : null; };
// Raised when the plan's parts or wording change: a plan made by an older version is made again (what is done stays done).
const PLANV = 10;
// Each part of the plan as it stands now: what was done of it today comes off, and one that is used up is ticked.
function live(i, p) {
  if (p.done[i.k]) return i;
  const x = partNow(i, p); return !p.done[i.k] && i.k !== 'word' && i.k !== 'exam' && satToday() ? { ...x, opt: 1 } : x;
}
function partNow(i, p) {
  if (i.k === 'word') { const w = wordDay(), n = w.rev + w.fresh; if (w.done && !n) { p.done.word = 1; save(); return i; } return w.done ? { ...i, s: `${w.done} tamam, ${n} kaldı`, sec: n * 14 } : { ...i, s: `${w.rev} tekrar, ${w.fresh} yeni`, sec: n * 14 }; }
  if (i.k === 'pat') { const x = todays().p; if (x >= 10) { p.done.pat = 1; save(); return i; } return x ? { ...i, s: `${x} kart tamam, ${10 - x} kaldı`, sec: (10 - x) * 18 } : i; }
  if (i.k === 'bg') { const g = getHalf('bg'); if (!g || !g.n) return i; const done = g.s.q.slice(0, g.n).filter(c => !c[2]).length, of = g.s.q.filter(c => !c[2]).length; return { ...i, s: `${done} / ${of} bağlaç, kaldığın yerden`, sec: (g.of - g.n) * 18 }; }
  if (i.k === 'adim') { const g = getHalf('ad:' + i.id); return g && g.n ? { ...i, s: `${g.n} / ${g.of} cümle, kaldığın yerden` } : i; }
  if (i.k === 'ders') { const g = getHalf('l:' + i.id), h = g ? [i.id, g.s.steps, g.n] : N.drh; return h && h[0] === i.id && h[2] ? { ...i, s: `${h[2]} / ${h[1].length} adım, kaldığın yerden` } : i; }
  if (i.k === 'cum') { const n = sentenceDue(); if (!n) { p.done.cum = 1; save(); return i; } return { ...i, s: `${Math.min(8, n)} cümle, Türkçesini hatırla` }; }
  const h = pending(i.k); return h && h.n ? { ...i, s: `${h.n} / ${h.ids.length} çözüldü, kaldığın yerden`, sec: Math.round(i.sec * (h.ids.length - h.n) / h.ids.length) } : i;
}
function plan() {
  const d = dayKey(), M = mins(), ph = stretch(); if (N.plan && N.plan.d === d && N.plan.min === M && N.plan.v === PLANV && (N.plan.ph || 0) === ph) return N.plan;
  const keepDone = N.plan && N.plan.d === d ? N.plan.done : {}, was = N.plan && N.plan.d === d ? N.plan.items.filter(i => keepDone[i.k] && (i.sec1 || i.foc || i.k === 'ders' || i.k === 'adim' || i.k === 'yl' || i.k === 'bg')) : []; let left = M * 60 - was.reduce((a, i) => a + i.sec, 0); const items = [], le = lastExam(), days = le ? dayNo(new Date(le.day + 'T12:00')) : 0;
  const wd = wordDay(), w = wd.rev + wd.fresh; if (w || wd.done) items.push({ k: 'word', t: 'Kelime', s: `${wd.rev} tekrar, ${wd.fresh} yeni`, sec: w * 14 }); left -= w * 14; // a day with no word to do does not ask for it
  // the last three days are light on purpose: the words and old mistakes, a few questions to keep the hand in
  if (ph === 3) {
    const n = errorsDay(); if (n) { items.push({ k: 'err', t: 'Eski yanlışların', s: `${n} soru, en yeni kaçanlar önce`, sec: n * 80, n }); left -= n * 80; }
    items.push(...was.filter(i => i.k !== 'err'), ...daySections(Math.min(left, 600), Math.min(M, 29), was));
    if (missedList().length) items.push({ k: 'yd', t: 'Yanlışlarının kuralları', s: 'puansız göz at, isteğe bağlı', sec: 600, opt: 1 });
    N.plan = { d, min: M, items, done: keepDone, v: PLANV, ph }; save(); return N.plan;
  }
  // one lesson a day: the one that comes back, or the next new one
  let ls = M >= 30 && !was.some(i => i.k === 'ders') ? nextLesson() : null; if (ls && ph === 2 && !ls.again) ls = null; /* nothing new in the exam week */ if (ls) { const sec = ls.again ? 120 : 300; items.push({ k: 'ders', t: ls.again ? 'Ders tekrarı' : 'Günün dersi', s: ls.l.t, sec, id: ls.l.id }); left -= sec; }
  // grammar walked step by step: a short part of every day of half an hour or more
  const ad = !was.some(i => i.k === 'adim') && adimNext(); if (ad) { items.push({ k: 'adim', t: 'Adım adım gramer', s: ad.t, sec: 240, id: ad.id, ...(M < 30 ? { opt: 1 } : {}) }); if (M >= 30) left -= 240; }
  // two pieces of grammar on one day: the new lesson is offered, not owed
  const dl = items.find(i => i.k === 'ders'); if (ad && M >= 30 && dl && ls && !ls.again && !ls.l.link && !ls.l.parts) { dl.opt = 1; left += dl.sec; }
  if (backlog().length >= 40) items.push({ k: 'tri', t: 'Birikmiş kelimeleri ayıkla', s: '40 kelime, 2 dakika', sec: 90, opt: 1 });
  if (!ph && !items.some(i => i.k === 'tri') && unsorted().length >= 40) items.push({ k: 'scan', t: 'Kelime taraması', s: `40 ${advanced() ? 'ileri' : 'sık'} kelime, bildiklerini ele`, sec: 120, opt: 1 });
  // one reading extra, offered and never owed: the evidence hunt comes back to somebody who has tried it; otherwise, while reading is weak, a text walked step by step
  if (hunted() && Date.now() - lastHunt() > 2 * 864e5) items.push({ k: 'kv', t: 'Kanıt avı', s: '1 metin, cevabın cümlesini bul', sec: 480, opt: 1 });
  else if (M >= 30 && !was.some(i => i.k === 'yl') && estimate().secs.rea.p < .8) items.push({ k: 'yl', t: 'Paragraf adım adım', s: '1 metin: cümleyi bul, tuzağı ele', sec: 480, opt: 1 });
  const n = errorsDay(); if (n) { items.push({ k: 'err', t: 'Eski yanlışların', s: `${n} soru, en yeni kaçanlar önce`, sec: n * 80, n }); left -= n * 80; }
  const sd = sentenceDue(); if (sd) items.push({ k: 'cum', t: 'Zor cümlelerin', s: `${Math.min(8, sd)} cümle, Türkçesini hatırla`, sec: Math.min(8, sd) * 20, opt: 1 });
  // The short round of the day. Connectors come into more questions than anything else (about 19 of 80), so while some are
  // new or due they take this place and the pattern cards are offered beside the plan; otherwise the cards have it.
  const bg = was.some(i => i.k === 'bg') ? null : bagToday(ph < 2), link = bg && bg.n >= 3;
  if (link) { const sec = bg.n * 18; items.push({ k: 'bg', t: 'Bağlaçlar', s: `${[bg.due && `${bg.due} tekrar`, bg.new && `${bg.new} yeni`].filter(Boolean).join(', ')} · en çok soru getiren konu`, sec, n: bg.n, ...(ph >= 2 ? { old: 1 } : {}) }); left -= sec; }
  const cards = patDue() || Object.keys(N.dk).filter(k => k[0] !== 'c' && k[0] !== 'n').length < patTotal(), aside = link || was.some(i => i.k === 'bg');
  if (cards) { items.push({ k: 'pat', t: 'Kalıp kartları', s: aside ? '10 kart, bugün isteğe bağlı' : '10 kart, sekiz türden karışık', sec: 180, ...(aside ? { opt: 1 } : {}) }); if (!aside) left -= 180; }
  items.push(...was, ...daySections(left, M, was));
  // the connectors' minutes are not added to the day: where it runs over, the last short section asks a little less (the
  // old mistakes keep their number: it is on the crowded days that the time runs out)
  const cut = items.filter(i => i.sec1 && i.sec1 !== 'rea' && !keepDone[i.k] && !getHalf('q:' + i.k)).pop(), over = items.filter(i => !i.opt).reduce((a, i) => a + i.sec, 0) - M * 60 - 150;
  if (link && cut && over > 0 && cut.n > 3) { const k = Math.max(3, cut.n - Math.ceil(over / S[cut.sec1].t)); Object.assign(cut, { n: k, sec: k * S[cut.sec1].t, s: cut.s.replace(/^\d+/, k) }); }
  const sk = M >= 30 ? stubborn().length : 0; if (sk >= 10) items.push({ k: 'knk', t: 'Kelime kliniği', s: `${sk} inatçı kelimeden 5’i, isteğe bağlı`, sec: 300, opt: 1 });
  // the story is for pleasure: offered, never owed
  const st = nextStory(); if (st && M >= 30 && ph < 2) items.push({ k: 'hk', t: 'Hikâye', s: `${STORIES.indexOf(st) + 1}. bölüm: ${st.tr}, isteğe bağlı`, sec: 360, opt: 1, id: st.id });
  // if the lesson has stretched the day past its time, the pattern cards give way: they can still be done
  const pt = items.find(i => i.k === 'pat' && !i.opt); if (ls && pt && items.filter(i => !i.opt).reduce((a, i) => a + i.sec, 0) > M * 60 + 150) { pt.opt = 1; pt.s = '10 kart, bugün isteğe bağlı'; }
  if (isWeekend() && !examWeek()) { const c = calendar(), r = c && c[0]; if (r && !r.fin && !r.e && !r.mini) items.push({ k: 'mini', t: 'Mini deneme', s: '20 soru, 45 dakika', sec: 2700, opt: 1 }); else if (r ? r.e : !le || dayNo() - days >= 6) items.push({ k: 'exam', t: r ? 'Haftalık deneme: ' + r.e.name : 'Haftalık deneme', s: '80 soru, 180 dakika', sec: 10800, opt: 1 }); }
  N.plan = { d, min: M, items, done: keepDone, v: PLANV, ph }; save(); return N.plan;
}
// the round of this part that was left half way goes on; anything else starts
act.plan = async k => {
  const it = plan().items.find(x => x.k === k), h = pending(k); if (h && h.n) return busy(() => resume(() => go('bugun'), h.slot));
  if (k === 'yd') return act.ydgo('');
  if (k === 'knk') return busy(() => clinic(() => go('bugun'), 'knk'));
  if (k === 'hk') return busy(() => openStory(it.id, () => go('bugun'), 'hk'));
  if (k === 'ders') return openLesson(it.id, () => go('bugun'), 'ders');
  if (k === 'adim') return adimOpen(it.id, () => go('bugun'), 'adim');
  if (k === 'yl') return busy(() => yolStart(() => go('bugun'), 'yl'));
  if (k === 'word') return review('mix', () => go('bugun'), 'word');
  if (k === 'cum') return busy(() => sentences(() => go('bugun'), 'cum')); if (k === 'pat') return busy(() => drill('mix', () => go('bugun'), 'pat')); if (k === 'tri') return busy(() => triage(() => go('bugun'), 'tri')); if (k === 'scan') return busy(() => scan(() => go('bugun'), 'scan')); if (k === 'kv') return busy(() => hunt(() => go('bugun'))); if (k === 'bg') return round(() => go('bugun'), null, 'bg', it.n, it.old); if (k === 'foc') return busy(() => focus(it.foc, it.n, () => go('bugun'), 'foc')); if (k === 'exam') return go('denemeler'); if (k === 'mini') return act.mini(); if (k === 'err') return errRun(it.n, 'err');
  busy(async () => start(it.t, await draw(it.sec1, it.n), () => go('bugun'), k));
};
async function busy(f) { try { document.body.classList.add('busy'); await f(); } catch (e) { console.error(e); toast('Yüklenemedi. Bağlantını kontrol edip yeniden dene.'); } document.body.classList.remove('busy'); }
// the mistakes as they are asked today: once one has been answered right, the next time brings its twin
async function mistakes(ids) {
  await loadBank(); const taken = new Set(), asked = ids.map(id => { const t = N.er[id] && N.er[id].b >= 1 ? twinOf(id, taken) : null; if (t) taken.add(t); return t || id; });
  const qs = await Promise.all(asked.map(getQ)); // a removed question resolves to null
  qs.forEach((q, i) => { if (q && asked[i] !== ids[i]) q.twinOf = ids[i]; if (!q && asked[i] === ids[i]) delete N.er[ids[i]]; });
  return qs.filter(Boolean);
}
const errRun = (n, key, back = 'bugun') => busy(async () => { const ids = (key === 'err' || errorsDue().length ? errorsDue() : errorsOpen()); start('Eski yanlışların', (await mistakes(ids.slice(0, n + 6))).slice(0, n) /* one that is gone is replaced by the next, so the round is as long as the plan said */, () => go(back), key); });
act.err = () => busy(async () => { await loadBank(); errSheet(); });
// Old mistakes by section: which ones, and how many.
let ES = 'all', EN = 10; const secOfId = id => isExamId(id) ? secAt(+id.split(':')[1]).k : (BANK.by.get(id) || {}).c;
function errSheet() {
  const due = new Set(errorsDue()), open = errorsOpen(), c = {}; open.forEach(id => { const k = secOfId(id); if (k) c[k] = (c[k] || 0) + 1; }); if (ES !== 'all' && !c[ES]) ES = 'all'; const l = open.filter(id => ES === 'all' ? secOfId(id) : secOfId(id) === ES), ns = [5, 10, 20, 30];
  sheet(`<h2>Eski yanlışların</h2><p class="sbl">Hangi bölümden?</p><div class="chips">${[['all', 'Hepsi', open.length], ...SEC.filter(s => c[s.k]).map(s => [s.k, s.n, c[s.k]])].map(([k, n, v]) => `<button class="chip ${ES === k ? 'on' : ''}" data-a="es|${k}" aria-pressed="${ES === k}">${n} <small>${v}</small></button>`).join('')}</div>${sel('en', 'Kaç soru?', nums(ns), EN)}<div class="row"><button class="b1" data-a="ego">Başla</button></div><p class="dim sbn">${l.filter(id => due.has(id)).length} tanesinin günü geldi, onlar önce gelir.</p>`, 'setb');
}
act.es = k => { ES = k; buzz(); errSheet(); }; act.en = n => { EN = +n; buzz(); errSheet(); };
act.ego = () => { closeSheet(); busy(async () => { const due = errorsDue(), h = new Set(due), l = [...due, ...errorsOpen().filter(id => !h.has(id))].filter(id => ES === 'all' ? secOfId(id) : secOfId(id) === ES).slice(0, EN); start('Eski yanlışların', await mistakes(l), () => go('calis')); }); };
// ---- how much time there is today
// marking an application redraws the page one is on, without jumping
onGoal(() => { const y = scrollY; route(); scrollTo(0, y); });
act.tms = () => sheet(`<h2>Bugün ne kadar vaktin var?</h2><p>Plan hemen ona göre kurulur. Bitirdiklerin yerinde kalır.</p><div class="tmg">${[[15, 'çok kısa'], [30, 'kısa'], [45, 'normal'], [60, 'dolu'], [90, 'uzun']].map(([m, n]) => `<button class="${mins() === m ? 'on' : ''}" data-a="tm|${m}" aria-pressed="${mins() === m}"><b>${m}</b><span>dakika</span><small>${n}</small></button>`).join('')}</div><p class="dim sbn">Yalnızca bugünü değiştirir. Her günkü süren ${N.min} dakika.</p>`, 'setb');
act.tm = m => { N.tm = [dayKey(), +m]; save(); closeSheet(); buzz(); const y = scrollY; today(); scrollTo(0, y); toast(`Bugünün planı ${m} dakikaya göre kuruldu`); };

// ---- today
// what each section should bring for the score aimed at (the section pages say the same); one spare answer is built in
const goalOf = s => s.k === 'rea' ? 18 : Math.ceil(s.c * .9 - .01);
// whole numbers in proportion to the wants, adding up to the total
const share = (want, total) => { const out = want.map(Math.floor); let left = total - out.reduce((a, b) => a + b, 0); want.map((w, i) => [w - out[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } }); return out; };
// The marks of each section add up to the same numbers as the home page: so many expected, so many still needed. The
// needed ones are shared out to the sections by how far each is from its goal, never past it.
function marks(e) {
  const net = Math.round(e.net), full = share(SEC.map(s => e.secs[s.k].exp), net), room = SEC.map((s, i) => Math.max(0, goalOf(s) - full[i])), all = room.reduce((a, b) => a + b, 0), gap = Math.max(0, e.need - net);
  return { full, gap, more: gap < all ? share(room.map(r => r * gap / all), gap) : room };
}
const formHTML = (e, med, { full, more } = marks(e)) => `<div class="oform">${SEC.map((s, n) => { const x = e.secs[s.k], f = full[n], g = more[n], m = med(s.k); return `<button class="ol" data-sec="${s.k}" data-a="nav|calis-${s.k}"><span>${s.n}${g ? `<u aria-label="${g} doğru daha">+${g}</u>` : ''}</span><em aria-hidden="true">${Array.from({ length: s.c }, (_, i) => `<i class="${i < f ? 'f' : i < f + g ? 'g' : ''}"></i>`).join('')}</em><b>${f} / ${s.c}<small class="${m > s.t * 1.2 ? 'warn' : ''}">${m ? mmss(m) : x.n < 10 ? 'az veri' : ''}</small></b></button>`; }).join('')}</div>`;
// The whole test at a glance: 80 marks, filled for the answers expected to be right, ringed for the ones still missing.
let played = false;
const gained = () => { const f = N.ev[0], t = Date.now() - 6048e5; return f && f[0] < t ? Math.round(estimate().net) - Math.round(estimate(t).net) : 0; };
function dots(net, need) { const up = gained(), h = `<button class="d80 ${played ? '' : 'play'}" data-a="how" aria-label="80 sorudan ${net} doğru bekleniyor, hedef için ${need} gerekiyor. Nasıl hesaplandığını gör."><span aria-hidden="true">${Array.from({ length: 80 }, (_, i) => `<i style="--i:${i}" class="${i < net ? 'f' : i < need ? 'g' : ''}"></i>`).join('')}</span><span class="lg"><span><i class="f"></i><b>${net}</b> beklenen doğru</span>${need > net ? `<span><i></i><b>${need - net}</b> gerekli</span>` : ''}${up > 0 ? `<span class="up"><b>+${up}</b> son 7 günde</span>` : ''}</span></button>`; played = true; return h; }
const DAY = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
function week() { const t = new Date(), off = (t.getDay() + 6) % 7, st = streak(); return `<section class="wk"><div>${DAY.map((n, i) => { const k = dayKey(Date.now() + (i - off) * 864e5), d = N.days[k], on = d && d[0] + d[3] > 0; return `<span class="${on ? 'f' : ''} ${i === off ? 'td' : ''} ${i > off ? 'nx' : ''}"><i>${on ? ic('check') : ''}</i>${n}</span>`; }).join('')}</div><p>${st ? ic('flame') : ''}<span>${st > 1 ? `<b>${st} gün</b> üst üste` : st === 1 ? 'Seri başladı' : 'Bugün başla'}</span></p></section>`; }
// The phone keeps the only copy, so a stale backup is worth a line.
function bkNudge() { if (!SITE) return ''; if (!pref('first')) pref('first', dayKey()); const d = pref('bk') || pref('first'), n = dayNo() - dayNo(new Date(d + 'T12:00')), since = N.ev.length - (+pref('bkn') || 0); return n < 7 && since < (pref('bk') ? 200 : 40) ? '' : `<div class="cont"><p>${pref('bk') ? (n ? `Son yedeğin ${n} gün önce.` : `Yedekten beri ${since} soru çözdün.`) : since >= 40 ? `${since} cevabın yalnız bu telefonda. Simge silinirse gider.` : 'Henüz yedek almadın.'}</p><button class="b1 sm" data-a="bkup">Yedek al</button></div>`; }
const badge = k => `<i class="pb" data-sec="${k}">${secArt(k)}</i>`, PB = { knk: ['voc', 'aim'], hk: ['voc', 'text'], ders: ['gra', 'bolt'], adim: ['gra', 'layers'], yl: ['rea', 'text'], cum: ['rea', 'text'], scan: ['voc', 'layers'], kv: ['tra', 'aim'], bg: ['com', 'link'], foc: ['tra', 'aim'], tri: ['voc', 'layers'], err: ['tra', 'again'], pat: ['com', 'link'], mini: ['gra', 'clock'], exam: ['gra', 'sheet'], yd: ['gra', 'bulb'] };
const planBadge = k => k === 'word' ? badge('voc') : PB[k] ? `<i class="pb" data-sec="${PB[k][0]}">${ic(PB[k][1])}</i>` : badge(k.slice(4));
// Everything left half way, wherever it was begun: one touch goes on from there. Timed games start afresh, they last a minute or so.
// A word round is counted in words, as its own bar counts it: a card asked again is not one word more.
function halfSay(k, h) {
  const q = k.startsWith('w:') && h.s && h.s.q; if (!q) return `${h.n} / ${h.of} tamam, kaldığın yerden`;
  const words = l => l.filter(c => !c[2]).length, back = q.slice(h.n).filter(c => c[2]).length;
  return `${words(q.slice(0, h.n))} / ${words(q)} kelime tamam${back ? `, ${back} tekrar bekliyor` : ''}`;
}
function halfHTML(keys, skip, max = 12) {
  const papers = keys ? [] : openMocks().map(x => ['x:' + x.id, { t: x.name, sub: `${x.n} / 80 işaretli, ${mmss(x.left)} kaldı`, go: 'xstart|' + x.id }]); // a mock is kept with the progress, not with the rounds
  const all = [...papers, ...halves().filter(([k, h]) => h.n > 0 && (!keys || keys(k, h)) && (!k.startsWith('q:') || h.s.res.length < h.s.ids.length))].filter(([k]) => k !== skip), l = all.slice(0, max), more = all.length - l.length;
  return l.length ? `<section class="yrm"><h2>Yarım kalanlar</h2><div class="box">${l.map(([k, h]) => `<div class="yr"><button class="rw" data-a="${h.go || 'half|' + esc(k)}"><span class="ti">${ic(h.go ? 'sheet' : 'again')}</span><span><b>${esc(h.t)}</b><small>${h.sub || halfSay(k, h)}</small></span></button><button class="yrx" data-a="${h.go ? 'xhide|' + k.slice(2) : 'halfx|' + esc(k)}" aria-label="${esc(h.t)}: ${h.go ? 'ana sayfadan kaldır' : 'yarım turu sil'}">${ic('x')}</button></div>`).join('')}${more ? `<button class="yrm-more" data-a="nav|calis">${more} tane daha, hepsi Çalış’ta</button>` : ''}</div></section>` : '';
}
act.xhide = id => { hideMock(id); toast('Listeden kalktı; Denemeler’de duruyor'); route(); };
// why the day shrank, and the best thing to do with what is left of it
const satHTML = a => a ? `<div class="box xsat"><button class="rw" data-a="xres|${a.id}"><span class="ti">${ic('sheet')}</span><span><b>Bugün tam deneme çözdün: ${num(a.score)} puan</b><small>Gerisi bugün isteğe bağlı. Kaçan sorulara bak.</small></span>${ic('next')}</button></div>` : '';
act.half = k => {
  const from = page, back = () => go(from), h = getHalf(k); if (!h) return go(from);
  const at = k.indexOf(':'), kind = at < 0 ? k : k.slice(0, at), id = k.slice(at + 1), s = h.s, key = s.key || undefined;
  if (kind === 'q') return busy(() => resume(back, k));
  if (kind === 'd') return busy(() => drill(id, back, key));
  if (kind === 'w') return review(id, back, key, s.num, s.lvl);
  if (kind === 't') return busy(() => (id === 'scan' ? scan : triage)(back, key));
  if (kind === 'l') return openLesson(id, back, (plan().items.find(i => i.k === 'ders' && i.id === id) || {}).k);
  if (kind === 'kv') return busy(() => hunt(back));
  if (kind === 'cp') return busy(() => duel(back));
  if (kind === 'yl') return busy(() => yolStart(back, key));
  if (kind === 'ad') return adimOpen(id, back, (plan().items.find(i => i.k === 'adim' && i.id === id) || {}).k);
  if (kind === 'knk') return busy(() => clinic(back, 'knk'));
  if (kind === 'h') return busy(() => openStory(id, back, (plan().items.find(i => i.k === 'hk' && i.id === id) || {}).k));
  if (kind === 'c') return busy(() => sentences(back, key));
  if (kind === 'bg' || kind === 'bg1') return busy(async () => { await loadBank(); if (!takeUp(kind, back, key)) go(from); });
};
act.halfx = k => { if (k.startsWith('q:')) dropPending(k); else dropHalf(k); if (k.startsWith('l:') && N.drh && 'l:' + N.drh[0] === k) { N.drh = null; save(); } buzz(); const y = scrollY; route(); scrollTo(0, y); };

// The plan is done: what the day brought, and what tomorrow already holds.
function doneHTML(h) { const st = streak(); return `<div class="hs dn"><div><b data-up="${h[0]}">${h[0]}</b><span>soru</span></div><div><b>${h[0] ? pct(h[1] / h[0]) : '-'}</b><span>doğru</span></div><div><b data-up="${h[3]}">${h[3]}</b><span>kelime</span></div><div><b>${dur(h[2])}</b><span>çalışma</span></div></div>`; }
function tomorrowHTML() { const t = dayNo() + 1, w = Math.min(Math.max(20, Math.round(N.min * .75)), WORDS.filter(x => N.box[x.id] != null && !N.kn[x.id] && (N.due[x.id] || 0) <= t).length), r = Math.min(12, errorsOpen().filter(k => N.er[k].due <= t).length); return `<section class="tmr"><i>${ic('check')}</i><p><b>Bugünlük bu kadar yeter</b><small>Yarın seni ${[w ? w + ' kelime' : '', r ? r + ' eski yanlış' : '', 'yeni bir metin'].filter(Boolean).join(', ')} bekliyor.</small></p></section>`; }
// what the day does not ask for stands apart, small: the list above is the whole of what is owed
const extraHTML = (l, done) => l.length ? `<h2 class="pex">İstersen <small>zorunlu değil</small></h2><ol class="plan popt">${l.map(i => `<li class="${done[i.k] ? 'done' : ''}"><button data-a="plan|${i.k}"><span class="pt">${done[i.k] ? `<i class="pb ok">${ic('check')}</i>` : planBadge(i.k)}<em>${done[i.k] ? 'tamam' : dur(i.sec)}</em></span><b>${i.t}</b><small>${i.s.replace(/,? ?(bugün )?isteğe bağlı/g, '')}</small></button></li>`).join('')}</ol>` : '';
// what is different in the last stretch, and why, said where the day starts
const STRETCH = [null,
  ['Son iki hafta', ['Yeni kelime yarıya indi: şimdi görülenin oturmaya vakti az.', 'Haftada en az bir tam denemeyi sabah, ara vermeden çöz.']],
  ['Sınav haftası', ['Yeni kelime, yeni ders ve yeni tam deneme yok.', 'Kelimelerini ve eski yanlışlarını tekrar et, uykunu düzene koy.']],
  ['Son üç gün', ['Plan bilerek hafif: bildiklerini taze tut.', 'Erken yat; uykusuz bir sabah çalışılmayan bir konudan pahalıdır.']]];
function stretchHTML(dl) {
  const x = STRETCH[stretch()]; if (!x || !dl) return '';
  return `<section class="sdz"><h2>${x[0]} <small>sınava ${dl} gün</small></h2><ul>${x[1].map(t => `<li>${t}</li>`).join('')}${dl === 1 ? '<li>Giriş belgeni ve kimliğini bu akşam hazırla.</li>' : ''}</ul>${stretch() >= 2 ? '<button class="lnk sgn-l" data-a="sgplan">Sınav günü planı: hangi dakikada nerede</button>' : ''}</section>`;
}
// no plan, no dots, no reminders: what to take, what to do, which minute. A few words to warm up with, for those who want it
function examDay(warm) {
  shell(`<header class="hero">${homeArt(look()[1])}<div class="ht"><div class="when"><button class="lnk" data-a="nav|ayarlar-takvim">Takvim</button><button class="rb gear" data-a="nav|ayarlar" aria-label="Ayarlar">${ic('gear')}</button></div><h1>Bugün sınav. Başarılar.</h1>${warm ? `<button class="cta" data-a="plan|word"><i>${ic('play')}</i><span><b>Kısa ısınma: kelime</b><small>İstersen; bugün zorunlu bir şey yok</small></span></button>` : ''}</div></header>
<main class="page nar">${examDayHTML(dayPlan())}</main>`);
}
function today() {
  const e = estimate(), dl = daysLeft(), p = plan(), items = p.items.map(i => live(i, p)), pend = pending(), net = Math.round(e.net), gap = e.need - net, must = items.filter(i => !i.opt), done = must.filter(i => p.done[i.k]).length, all = done === must.length, nx = items.find(i => !p.done[i.k] && !i.opt);
  const h = N.days[dayKey()] || [0, 0, 0, 0];
  if (dl === 0) return examDay(items.find(i => i.k === 'word' && !p.done[i.k]));
  const tn = meetWanted() && !touchedToday() ? meetStatus().i : -1; // the first days: getting to know the person comes first
  const mk = openMocks().find(x => x.today), sat = satToday();
  const cta = pend ? ['res', 'Kaldığın yerden devam et', `${pend.title}, ${pend.n} / ${pend.ids.length}`] : mk ? ['xstart|' + mk.id, 'Denemeye devam et', `${mk.name}, ${mk.n} / 80 işaretli, ${mmss(mk.left)} kaldı`] : tn >= 0 ? ['tn', `Başla: Tanışma ${tn + 1} / 4`, `${STEPS[tn][0]}, ${STEPS[tn][1]} dk`] : nx ? ['plan|' + nx.k, `${done ? 'Sıradaki' : 'Başla'}: ${nx.t}`, `${nx.s}, ${dur(nx.sec)}`] : ['quick', 'Hızlı 5 soru daha', 'Zayıf bölümlerinden, 6 dk'];
  shell(`<header class="hero${all ? ' fin1' : ''}">${homeArt(look()[1])}${all && pref('cel') !== dayKey() ? (pref('cel', dayKey()), burst()) : ''}<div class="ht"><div class="when">${dl == null ? '<button class="lnk" data-a="nav|ayarlar">Sınav tarihini seç</button>' : dl > 0 ? `<button class="lnk" data-a="nav|ayarlar-takvim">Sınava ${dl} gün · Takvim</button>` : dl === 0 ? '<span>Sınav bugün. Başarılar.</span>' : '<button class="lnk" data-a="nav|ayarlar">Yeni sınav tarihi seç</button>'}<button class="rb gear" data-a="nav|ayarlar" aria-label="Ayarlar">${ic('gear')}</button></div><h1>${all ? 'Bugün tamam' : gap > 0 ? `${N.target} için ${gap} doğru daha` : `${N.target} hedefinin üzerindesin`}</h1><button class="cta" data-a="${cta[0]}"><i>${ic('play')}</i><span><b>${esc(cta[1])}</b><small>${esc(cta[2])}</small></span></button></div>${all ? doneHTML(h) : dots(net, e.need)}</header>
<main class="page">${stretchHTML(dl)}${afterHTML()}${remindHTML(false)}${bkNudge() || logoNudge()}${satHTML(sat)}${halfHTML(null, pend ? pend.slot : mk && 'x:' + mk.id, 3)}${meetCard()}${all ? tomorrowHTML() : ''}
<section class="cols"><div><div class="ph"><h2>Bugünün planı <small>${done} / ${must.length}</small></h2><button data-a="tms" aria-label="Bugünün süresini değiştir">${ic('clock')}${dur(must.reduce((a, i) => a + i.sec, 0))}</button></div>${all ? climbHTML(done, must.length) : ''}<ol class="plan">${must.map(i => `<li class="${p.done[i.k] ? 'done' : i === nx ? 'nx' : ''}"><button data-a="plan|${i.k}">${p.done[i.k] ? `<i class="pb ok">${ic('check')}</i>` : planBadge(i.k)}<span><b>${i.t}</b><small>${i.s}</small></span>${p.done[i.k] ? '' : `<em>${dur(i.sec)}</em>`}</button></li>`).join('')}</ol>${pend ? '<p class="dim" style="margin:12px 4px">Yarım kalan seans var. <button class="lnk inl" data-a="resx">Sil</button></p>' : ''}${all ? '' : climbHTML(done, must.length)}${week()}${weekCard(all)}${remindHTML(true)}${extraHTML(items.filter(i => i.opt), p.done)}<div id="bkt">${bookHTML()}</div></div>
<div>${winsHTML()}<h2>En çok puan buradan gelir</h2><ul class="gain">${recalled().length ? recalled().slice().sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, v]) => `<li><button data-a="spot|${id}">${badge(id.slice(0, 3))}<span><b>${SPOT[id][0]}</b><small>${num(v)} soru kaçıyor</small></span><span class="pill" style="flex:none">+${num(v * 1.25)} puan</span></button></li>`).join('') + `<li><button data-a="nav|gelisim-harita"><i class="pb" data-sec="tra">${ic('aim')}</i><span><b>Haritanın tamamı</b><small>Puanların nereden kaçıyor</small></span>${ic('next')}</button></li>` : priorities().slice(0, 3).map(x => `<li><button data-a="nav|calis-${x.k}">${badge(x.k)}<span><b>${S[x.k].n}</b><small>${num(x.lose)} soru kaçıyor</small></span><span class="pill" style="flex:none">+${num(x.lose * 1.25)} puan</span></button></li>`).join('')}</ul><div class="quk"><button data-a="quick"><i>${ic('bolt')}</i><b>Hızlı 5</b><small>6 dk</small></button><button data-a="setb"><i>${ic('tune')}</i><b>Kendi setin</b><small>sen seç</small></button><button data-a="ice|bugun"><i>${ic('up')}</i><b>Buz oyunu</b><small>${iceRecord() ? `${iceRecord()} m` : '45 sn'}</small></button><button data-a="game|bugun"><i>${ic('swap')}</i><b>Eşleştir</b><small>${(N.rec.m || [0])[0] ? `rekor ${N.rec.m[0]}` : '90 sn'}</small></button></div></div></section></main>`);
}
act.how = () => { const e = estimate(); sheet(`<h2>Tahmin nasıl hesaplanıyor?</h2><p>${N.target} puan ${e.need} doğru demek, yani en fazla ${80 - e.need} yanlış. Her bölüm için buradaki son 50 cevabına${N.last ? ` ve son sınavına (${N.last})` : ''} bakılır, şu an yaklaşık ${Math.round(e.score)} puan ediyor. Deneme soruları daha ağır sayılır, 4 şıklı alıştırmalarda şans payı düşülür. Sınavdan kolay soruda doğru daha az, yanlış daha çok sayılır.</p><p class="dim">Hata payı ±${Math.round(e.sd)} puan. Tam deneme çözdükçe daralır.</p><p class="dim">${calibNote()}</p><div class="row"><button class="b1" data-a="close">Tamam</button></div>`); };
act.mini = () => sheet(`<h2>Mini deneme</h2><p>20 soru, 45 dakika. Bölüm dağılımı gerçek sınavla aynı oranda. Cevaplar sonda açıklanır.</p><div class="row"><button class="b1" data-a="minigo">Süreyi başlat</button><button class="b2" data-a="close">Vazgeç</button></div>`);
act.minigo = () => { closeSheet(); busy(async () => start('Mini deneme', await drawMini(), () => go('denemeler'), 'mini', 2700)); };
act.quick = () => busy(async () => { const top = priorities().map(x => x.k).filter(k => k !== 'rea' && k !== 'clo'), l = await Promise.all([[top[0], 2], [top[1], 2], [top[2], 1]].map(([k, n]) => draw(k, n))); start('Hızlı 5 soru', l.flat(), () => go('bugun')); });
act.wkgo = p => weekly(() => go(p));
act.res = () => busy(() => resume(() => go('bugun'))); act.resx = () => { dropPending(); go('bugun'); };

// ---- the story
function storyPage() {
  if (!STORIES) return loadStories().then(() => { if (page === 'kelime-hikaye') storyPage(); });
  shell(`${hd(SERIES, 'Bölüm bölüm bir hikâye; sınavda çıkan kelimeler olayın içinde.', { back: 'kelime', bt: 'Kelime', art: 'voc' })}<main class="page">${storyList()}</main>`); document.body.dataset.sec = 'voc';
}
act.hkopen = id => { const from = page, it = plan().items.find(i => i.k === 'hk' && i.id === id); busy(() => openStory(id, () => go(from === 'kelime-hikaye' ? from : from === 'bugun' ? 'bugun' : 'kelime'), it && it.k)); };

// ---- the lessons
function adimPage() {
  shell(`${hd('Adım adım gramer', 'Cevabı okuma, cevaba giden yolu kendin yürü. Konu başına 4 dakika.', { back: 'calis', art: 'gra' })}<main class="page"><ul class="lsls">${adimRows()}</ul></main>`);
}
function lessonPage() {
  shell(`${hd('Kısa dersler', 'Her biri 5 dakika. Biten ders birkaç gün sonra kısaca yeniden sorulur.', { back: 'calis', art: 'gra' })}<main class="page"><h2>Gramer</h2><ul class="lsls">${lessonList('gram')}</ul><h2>Paragraf bağları <small>cümleler nasıl tutunur</small></h2><ul class="lsls">${lessonList('link')}</ul><h2>Kelime parçaları <small>bilmediğin kelimeyi çöz</small></h2><ul class="lsls">${lessonList('parts')}</ul></main>`);
}
const lessonNow = (kind, back) => { const l = nextOf(kind); if (!l) return go('calis-ders'); openLesson(l.id, () => go(back), (plan().items.find(i => i.k === 'ders' && i.id === l.id) || {}).k); };
act.yol = p => { const from = page; busy(() => yolStart(() => go(from === 'calis' ? 'calis' : 'calis-rea'), (plan().items.find(i => i.k === 'yl') || {}).k, p ? +p : undefined)); };
act.adopen = id => adimOpen(id, () => go('calis-adim'), (plan().items.find(i => i.k === 'adim' && i.id === id) || {}).k);
act.duel = () => busy(() => duel(() => go('calis')));
act.knk = () => busy(() => clinic(() => go('kelime'), (plan().items.find(i => i.k === 'knk') || {}).k));
act.lsparts = () => lessonNow('parts', 'kelime'); act.lslink = k => lessonNow('link', 'calis-' + k);
act.lsopen = id => openLesson(id, () => go('calis-ders'), (plan().items.find(i => i.k === 'ders' && i.id === id) || {}).k);

// ---- practice
function practice() {
  const e = estimate(), due = errorsDue().length, open = errorsOpen().length;
  shell(hd('Çalış', 'Öğren, soru çöz, bölüm seç', { art: 'rea' }) + `<main class="page">${halfHTML()}
<h2>Öğren</h2><div class="box">${rw('nav|calis-adim', 'layers', 'Adım adım gramer', `Neden bu, neden öteki değil · ${adimKnown()} / ${adimCount()} konu`)}${rw('nav|calis-ders', 'bolt', 'Kısa dersler', `Gramer, paragraf, kelime · ${lessonsKnown()} / ${lessons().length}`)}${rw('yol', 'text', 'Paragraf adım adım', yolCount() ? `${yolCount()} metin yürüdün · cümleyi bul, tuzağı ele` : 'Cümleyi bul, tuzağı ele, sonra seç')}${rw('nav|calis-baglac', 'link', 'Bağlaç tablosu', `${bagKnown()} / ${BAG.length} oturdu · sınavda yaklaşık 19 soru`, miniRing(bagKnown() / BAG.length))}</div>
<h2>Soru çöz</h2><div class="box">${rw('setb', 'tune', 'Kendi setini kur', 'Bölümü, sayıyı ve zorluğu sen seç')}${rw('err', 'again', 'Eski yanlışların', open ? `${due} soru bugün hazır, toplam ${open}` : 'Yanlış yaptıkça burada birikir', due ? `<span class="pill">${due}</span>` : '', !open)}${(n => n ? rw('ydgo|', 'bulb', 'Yanlışlarının kuralları', `${n} soru, konu konu · puansız`) : '')(missedList().length)}${pairs().length >= 3 ? rw('duel', 'swap', 'İkisi arasında', `${pairs().length} karıştırdığın çift · iki şıktan birini seç`) : ''}${sentenceRow()}</div>
<h2>Bölümler</h2><p class="dim">Çubuk beklenen doğruluğunu, çizgi 90 puan için gereken yeri gösterir.</p><div class="sts">${SEC.map(s => { const x = e.secs[s.k], az = x.n < 10; return `<button class="sct" data-sec="${s.k}" data-a="nav|calis-${s.k}">${secArt(s.k)}<span><b>${s.n}</b><small>${s.from}-${s.to}. sorular</small></span><span class="stp1"><i class="tr ${az ? 'az' : ''}"><i style="width:${x.p * 100}%"></i><u></u></i><em class="${az ? 'az' : ''}">${az ? 'az veri' : pct(x.p)}</em></span></button>`; }).join('')}</div>
<h2>Kısa kart turları <small>10 kart, 3 dakika</small></h2>${shelfOf(['isk', 'anl', 'edat', 'bag', 'phr', 'kol', 'tw', 'syn'])}
<h2>Başvuru</h2><div class="box">${rw('nav|calis-konu', 'book', 'Gramer konuları', `${GUIDE.topics.length} konu: ipucu, kalıp, tuzak, örnek çözüm`)}${rw('nav|calis-okuma', 'text', 'Paragraf rehberi', '6 soru tipi, 5 tuzak')}${rw('nav|calis-yontem', 'bulb', 'Yöntem ve notlar', 'Sınav günü planı, özetler, eş anlam kümeleri')}${rw('nav|calis-defter', 'note', 'Defterin', `${N.notes.length} not`)}</div></main>`);
}
const DECK = { edat: 'Edat kartları', bag: 'Bağlaç kartları', phr: 'Phrasal verb kartları', kol: 'Kolokasyon kartları', tw: 'Benzer kelimeler', syn: 'Eş anlam kartları', isk: 'Cümlenin iskeleti', anl: 'Başka sözle' };
const DI = { edat: 'pin', bag: 'link', phr: 'up', kol: 'rings', syn: 'swap', isk: 'layers', anl: 'rings', tw: 'swap' };
// one line of a list: icon, title, detail and something on the right
const rw = (a, i, t, d, x = '', off = false) => `<button class="rw" data-a="${a}" ${off ? 'disabled' : ''}><span class="ti">${ic(i)}</span><span><b>${t}</b><small>${d}</small></span>${x || ic('next')}</button>`;
// The shelf: every kind of card with a glimpse of what it asks.
const GLIMPSE = { isk: '<u>The bridge</u> … <b>collapsed</b>', anl: 'anything but safe <i>=</i> ?', edat: 'depend <s></s>', bag: '<s></s> it rained', phr: 'call <s></s>', kol: '<s></s> a role', tw: 'affect <i>/</i> effect', syn: 'huge <i>=</i> ?' };
const SHORT = { isk: 'Cümle iskeleti', anl: 'Başka sözle', edat: 'Edat', bag: 'Bağlaç', phr: 'Phrasal verb', kol: 'Kolokasyon', tw: 'Karıştırılan', syn: 'Eş anlam' };
function shelfOf(l) { return `<div class="bkr dkr">${l.map(d => { const k = knownPat(d), n = GUIDE.pn[d], u = dueOfDeck(d), h = getHalf('d:' + d); return `<button class="dk" data-sec="${DHUE[d]}" data-a="drill|${d}"><em lang="en" aria-hidden="true">${GLIMPSE[d]}</em><b>${SHORT[d]}</b><small>${h && h.n ? `${h.n} / ${h.of} yarıda` : u ? `${u} tekrar hazır` : `${n} kart`}</small><span class="dkp" role="img" aria-label="${n} karttan ${k} tanesi oturdu"><i style="width:${k / n * 100}%"></i></span></button>`; }).join('')}</div>`; }
function decks(l) { return l.map(d => { const k = knownPat(d), n = GUIDE.pn[d]; return rw('drill|' + d, DI[d], DECK[d], `${n} karttan ${k} tanesi oturdu`, miniRing(k / n)); }).join(''); }
let SRC = 'mix', CNT = +pref('cnt') || 10, LVL = +pref('lvl') || 0;
const sel = (id, name, l, cur) => `<div><p id="l${id}">${name}</p><div class="seg" role="group" aria-labelledby="l${id}">${l.map(([v, n]) => `<button data-a="${id}|${v}" aria-pressed="${cur === v}">${n}</button>`).join('')}</div></div>`, LV = LEVEL.map((n, i) => [i, n]), LQ = LEVEL.map((n, i) => [i, i ? n : 'Bana göre']), nums = l => l.map(v => [v, v]);
// What the chosen level means: for the fitted one, what the next round will hold and why; for the others, how they compare with the exam.
function lvlLine(k, n, l) {
  if (l) return l === 3 ? (k === 'rea' ? 'Gerçek sınavdaki metinlerin çoğu bu düzeyde.' : 'Gerçek sınavın düzeyi: oradaki soruların neredeyse hepsi böyle.') : 'Gerçek sınavdan kolay. Isınmak ya da konuyu oturtmak için.';
  const { raw } = levels(k), m = mixOf(k, k === 'rea' || k === 'clo' ? 10 : n), w = ['kolay', 'orta', 'zor'], why = raw[1] >= 5 ? ` Son ${raw[1]} zor soruda ${raw[0]} doğrun var.` : ' Cevapladıkça sana göre ayarlanır.';
  return (k === 'rea' || k === 'clo' ? `Sıradaki metin <b>${m[2] >= 6 ? 'zor' : 'orta'}</b> düzeyde.` : `Bu tur: <b>${m.map((x, i) => x ? x + ' ' + w[i] : '').filter(Boolean).join(', ')}</b> soru.`) + why;
}
const named = (k, l) => S[k].n + (l ? ', ' + LEVEL[l].toLocaleLowerCase('tr') : '');
act.lvl = v => { LVL = +v; pref('lvl', v); buzz(); const y = scrollY; page === 'kelime' ? vocab() : section(page.split('-')[1]); scrollTo(0, y); };
// ---- a set of one's own: what, how many, how hard, all in one place
let SB = { k: 'gra', n: 10, l: 0 }; try { SB = { ...SB, ...JSON.parse(pref('set')) }; } catch (e) {}
const setLine = () => `${SB.n} ${SB.k === 'kart' ? 'kelime kartı' : 'soru'}, ${SB.k === 'kart' ? '' : S[SB.k].n + ', '}${(SB.k === 'kart' ? LV : LQ)[SB.l][1].toLocaleLowerCase('tr')}`;
function setSheet() { sheet(`<h2>Kendi setini kur</h2><p class="sbl">Ne çalışacaksın?</p><div class="chips">${[['kart', 'Kelime kartları'], ...SEC.map(s => [s.k, s.k === 'voc' ? 'Kelime soruları' : s.n])].map(([k, n]) => `<button class="chip ${SB.k === k ? 'on' : ''}" data-a="sb|k|${k}" aria-pressed="${SB.k === k}">${n}</button>`).join('')}</div>${sel('sb|n', 'Kaç tane?', nums([5, 10, 15, 20, 30]), SB.n)}${sel('sb|l', 'Zorluk', SB.k === 'kart' ? LV : LQ, SB.l)}<div class="row"><button class="b1" data-a="sbgo">Başla</button></div><p class="dim sbn">${SB.k === 'kart' ? '' : lvlLine(SB.k, SB.n, SB.l)}${SB.k === 'rea' ? ' Metin bölünmesin diye nadiren bir soru fazla gelebilir.' : ''}</p>`, 'setb'); }
act.setb = () => setSheet();
act.sb = v => { const [f, x] = v.split('|'); SB[f] = f === 'k' ? x : +x; pref('set', JSON.stringify(SB)); buzz(); const s = $('#sheet .in').scrollTop; setSheet(); $('#sheet .in').scrollTop = s; };
act.sbgo = () => { const back = page; closeSheet(); busy(async () => SB.k === 'kart' ? review('pick', () => go(back), '', SB.n, SB.l) : start(named(SB.k, SB.l), await draw(SB.k, SB.n, 'mix', SB.l), () => go(back))); };
// Where reading questions are lost: by kind of question and by kind of trap.
// Reading speed: the middle of the last five texts against the pace the exam asks for (11 minutes for a text of 250 words and its four questions).
const PACE = 110, midRs = () => { const l = (N.rs || []).slice(-5).map(x => x[1]).sort((a, b) => a - b); return l.length ? l[l.length >> 1] : 0; };
function speedHTML() {
  const l = (N.rs || []).slice(-12), m = midRs(); if (!m) return ''; const mx = Math.max(PACE * 1.3, ...l.map(x => x[1]));
  const say = l.length < 3 ? 'Birkaç metin daha okuyunca bu sayı güvenilir olur.' : m < 85 ? 'Bilmediğin kelimede durma, cümleyi sonuna kadar oku. Hız anlamadan sonra gelir.' : m < PACE ? 'Hedefe yakınsın. Her metinde biraz daha az geri dön.' : m > 200 ? 'Çok hızlı. Yanlışın çıkıyorsa yavaşla.' : 'Sınav için yeterli. Bundan sonra hız değil, doğruluk kazandırır.';
  return `<h2>Okuma hızın</h2><section class="chart rsp"><div class="rsn"><p><b>${m}</b><span>kelime / dakika</span></p><div class="rsb" role="img" aria-label="Son ${l.length} metin: ${l.map(x => x[1]).join(', ')}. Hedef ${PACE}.">${l.map(x => `<i class="${x[1] >= PACE ? 'f' : ''}" style="height:${x[1] / mx * 100}%"></i>`).join('')}<u style="bottom:${PACE / mx * 100}%"><span>${PACE}</span></u></div></div><p class="rst">${say}</p><p class="dim">Dakikada ${PACE} kelimeyle 250 kelimelik metin 2 dk 15 sn sürer, her soruya 2 dakikadan fazla kalır.</p></section>`;
}
function readHTML() {
  if (!BANK) loadBank().then(() => { if (page === 'calis-rea' && N.ev.some(e => e[1] === 'rea')) section('rea'); }).catch(() => {});
  const r = readStats(), ty = Object.entries(r.ty).filter(x => x[1][1] > 1).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]), tz = Object.entries(r.tz).sort((a, b) => b[1] - a[1]);
  return `${speedHTML()}<div class="box" style="margin-top:12px">${rw('nav|calis-okuma', 'text', 'Soru tipleri ve tuzaklar', '6 soru tipi, 5 tuzak')}</div>${ty.length ? `<h2>Hangi soru tipinde kaçıyor</h2><div class="box"><table class="tb"><tbody>${ty.map(([k, v]) => `<tr><td>${QT[k]}</td><td><span class="mb"><i style="width:${v[0] / v[1] * 100}%"></i></span><b>${v[0]} / ${v[1]}</b></td></tr>`).join('')}</tbody></table></div>` : ''}${r.m >= 3 ? `<h2>En çok düştüğün tuzak</h2><ul class="tz">${tz.map(([k, n]) => `<li><b>${TRAP[k]}</b><span class="mb"><i style="width:${n / tz[0][1] * 100}%"></i></span><em>${n}</em></li>`).join('')}</ul>` : ''}`;
}
function reading() {
  const share = { d: 'sınavda yarısından çoğu', i: 'sınavda dörtte biri', m: 'sınavda yedide biri', v: 'sınavda 25 soruda 1', n: 'seyrek', e: 'seyrek' };
  const T = [['d', 'According to the passage ... / Why did ...?', 'Sorudaki anahtar kelimeyi metinde bul, o cümleyi ve bir sonrakini oku. Doğru şık aynı bilgiyi başka kelimelerle söyler. Metindeki kelimeleri aynen tekrarlayan şıktan şüphelen.'], ['i', 'It can be inferred / The author suggests / With the last sentence ...', 'Cevap metinde açıkça yazmaz ama yalnızca bir adım ötesindedir. İki adım öteye giden, yani senin de bir şey eklemen gereken şık yanlıştır.'], ['m', 'The main idea / best title', 'En sona bırak. Metnin yalnız bir bölümünü anlatan şık dar, metinde olmayanı katan şık geniştir. Aradaki şık doğrudur.'], ['v', 'closest in meaning to', 'Kelimeyi bilsen de şıkları cümlede yerine koy. Sözlük anlamı değil, o cümledeki anlam sorulur.'], ['n', 'not mentioned / false / not among', 'Olumsuz sözü yakala, çoğu zaman küçük harfle yazılır. Metinde geçen dört şıkkı bulup ele, kalan cevaptır.'], ['e', '... is mentioned in order to show', 'Örneğin kendisine değil, hemen öncesindeki ya da sonrasındaki yargıya bak. Örnek o yargıyı desteklemek için verilmiştir.']];
  const Z = [['Y', 'Kulağa mantıklı gelir ama metin bundan söz etmez. Kendi bilgine değil metne dayan.'], ['T', 'Metindeki yargıyı ters çevirir: artmış yerine azalmış, neden yerine sonuç. Fiili ve olumsuzluğu kontrol et.'], ['K', 'all, only, never, completely, always gibi sözler ekler. Metin "çoğu" diyorsa "hepsi" yanlıştır.'], ['S', 'Söylediği doğrudur, metinde de vardır, ama bu soruyu yanıtlamaz. Sorunun köküne geri dön.'], ['A', 'Metindeki kelimeleri alıp başka bir cümle kurar. Kelimeyi değil anlamı eşleştir.']];
  const r = readStats();
  shell(`${hd('Soru tipleri ve tuzaklar', '20 soru, 5 metin. Metin başına yaklaşık 11 dakika: önce soru köklerini oku, sonra metni, en son şıkları.', { back: 'calis-rea', bt: 'Paragraf', art: 'rea' })}<main class="page"><h2>Altı soru tipi</h2><p class="dim">Oranlar geçmiş sınavlardaki 380 sorudan.</p><div class="acc">${T.map(([k, e, t]) => `<details><summary><b>${QT[k]}</b><span>${r.ty[k] ? `${r.ty[k][0]} / ${r.ty[k][1]} doğru` : share[k]}</span></summary><div class="ab"><p class="rd en" lang="en">${esc(e)}</p><p>${t}</p></div></details>`).join('')}</div><h2>Beş tuzak</h2><p class="dim">Paragraf sorusunu cevapladığında her yanlış şıkkın altında kurduğu tuzak yazar.</p><ul class="trp">${Z.map(([k, t]) => `<li><b>${TRAP[k]}</b><p>${t}</p></li>`).join('')}</ul></main>`);
}
// ---- the shelf of reading texts
let SK = 'all';
const needBank = then => { if (!BANK) loadBank().then(() => { remember(); then(); }).catch(() => {}); return !BANK; };
function bookHTML() { const p = page; if (needBank(() => { const b = $('#bkt'); if (b && page === p) b.innerHTML = bookHTML(); })) return ''; const b = bookToday(dayNo()), i = plan().items.find(x => x.k === 'sec-rea'); return b ? wide(b, `${b.n} soru, ${dur(b.n * S.rea.t)}${i && !plan().done['sec-rea'] ? '. Planındaki paragrafın yerine geçer' : ''}`) : ''; }
act.book = v => { const [id, from] = v.split('|'), b = books().find(x => x.id === id), back = from || page, own = plan().items.some(x => x.k === 'sec-rea') && !plan().done['sec-rea']; if (b) start(b.t, bookQs(b), () => go(back), own ? 'sec-rea' : ''); };
act.sk = k => { SK = k; const y = scrollY; shelf(); scrollTo(0, y); };
function shelf() {
  const h = (d, x) => hd('Kitaplık', d, { back: 'calis-rea', bt: 'Paragraf', art: 'rea', x }); if (needBank(() => { if (page === 'calis-kitaplik') shelf(); })) return shell(h('') + '<main class="page"></main>');
  const all = books(), rd = all.filter(b => b.read).length, l = all.filter(b => SK === 'all' || b.k === SK).sort((a, b) => a.read - b.read || !!b.seen - !!a.seen);
  shell(h(`${all.length} metin. İlgini çekeni seç, oku, sorularını çöz.`, `<div class="cover" role="img" aria-label="${rd} metin okundu"><i style="width:${rd / all.length * 100}%"></i></div><p class="lg"><span><i class="f"></i><b>${rd}</b> okundu</span><span><i class="z"></i><b>${all.length - rd}</b> bekliyor</span></p>`) + `<main class="page"><div class="chips sk">${[['all', 'Hepsi'], ...Object.entries(KIND)].map(([k, t]) => `<button class="chip ${SK === k ? 'on' : ''}" data-a="sk|${k}" aria-pressed="${SK === k}">${t}</button>`).join('')}</div><div class="bks">${l.map(card).join('')}</div>${KEPT ? `<p class="dim tml">${KEPT} metin daha var. Yeni denemelere ayrıldı, denemeyi çözünce buraya gelir.</p>` : ''}</main>`);
}
function rowHTML() { if (needBank(() => { const b = $('#bkr'); if (b) b.innerHTML = rowHTML(); })) return ''; const l = books().filter(b => !b.read); return l.length ? `<h2>Kitaplık <small>${l.length} yeni metin</small></h2><div class="bkr">${[...l.filter(b => b.seen), ...l.filter(b => !b.seen).map((b, i, a) => a[(i + dayNo() * 5) % a.length])].slice(0, 8).map(card).join('')}</div>` : ''; }
const sentenceRow = () => sentenceAll() ? rw('cum', 'text', 'Zor cümlelerin', sentenceDue() ? `${sentenceDue()} bugün hazır, toplam ${sentenceAll()}` : `${sentenceAll()} cümle sırasını bekliyor`, '', !sentenceDue()) : '';
act.cum = () => busy(() => sentences(() => go(page)));
const zirveRow = () => { const s = standing(); return `<button class="zrow" data-a="nav|gelisim-zirve">${peakArt(s.k, s.done, 'low')}<span><b>Zirve yolculuğu</b><small>${s.got} dağ alındı · şimdi ${PEAKS[s.k][0]}</small></span></button>`; };
function section(k) {
  const s = S[k], x = estimate().secs[k], ev = N.ev.filter(e => e[1] === k), t = ev.slice(-40).filter(e => e[4] > 0).map(e => e[4]).sort((a, b) => a - b), med = t[t.length >> 1], rs = {}; Object.entries(N.er).forEach(([id, r]) => { if (r.r && (isExamId(id) ? secAt(+id.split(':')[1]).k : '') === k) rs[r.r] = (rs[r.r] || 0) + 1; });
  const cs = k === 'rea' ? hasPast() ? [4, 8, 12, 20] : [5, 10, 15, 20] : [5, 10, 15, 20, 30]; if (!cs.includes(CNT)) CNT = cs[1];
  const goal = goalOf(s);
  shell(hd(s.n, `Sınavda ${s.from}-${s.to} arası, ${s.c} soru`, { back: 'calis', art: k, x: `<div class="hs"><div><b>${x.n ? num(x.exp) : '-'}</b><span>beklenen doğru</span></div><div><b>${goal}</b><span>90 için hedef</span></div><div><b>${mmss(med || s.t)}</b><span>${med ? `hedef ${mmss(s.t)}` : 'soru başına hedef'}</span></div></div>` }) + `<main class="page">
${halfHTML((x, h) => x.startsWith('q:') && h.s.sec === k)}
<section class="set">${hasPast() ? `<div><p id="lsrc">Kaynak</p><div class="seg" role="group" aria-labelledby="lsrc">${[['mix', 'Karışık'], ['real', 'Yalnız çıkmış'], ['bank', 'Alıştırma']].map(([v, n]) => `<button data-a="src|${v}" aria-pressed="${SRC === v}">${n}</button>`).join('')}</div></div>` : ''}${sel('cnt', 'Kaç soru', nums(cs), CNT)}${sel('lvl', 'Zorluk', LQ, LVL)}<p class="dim lvn">${lvlLine(k, CNT, LVL)}</p><div class="row"><button class="b1" data-a="sgo|${k}">Başla</button><button class="b2" data-a="stime|${k}">Süreli çöz</button></div></section>${['rea', 'par', 'irr'].includes(k) ? `<div class="box lsrow">${rw('lslink|' + k, 'link', 'Cümle bağları dersi', `this, such, however · ${knownOf('link').join(' / ')} ders`)}</div>` : ''}${k === 'rea' ? `<div class="box erb">${rw('yol', 'layers', 'Paragraf adım adım', 'Cümleyi bul, iki yanlışı ele, sonra seç')}${rw('khunt', 'aim', 'Kanıt avı', rate() == null ? 'Cevapla, sonra cevabı veren cümleye dokun' : `Kanıtı bulma oranın %${rate()}`)}</div><div id="bkr">${rowHTML()}</div><div class="box">${rw('nav|calis-kitaplik', 'book', 'Bütün metinler', 'Doğa, tarih, insan, keşif, gündelik hayat')}</div>${readHTML()}` : ''}${k === 'voc' ? `<h2>Hangi soruda ne çıkar</h2><p class="dim">Sayılan 19 sınavdan 2019 ve sonrasına ait 13 tanesinde sıra hep aynı.</p>${ordHTML('voc', 1, ['isim', 'isim', 'sıfat', 'zarf', 'fiil', 'phrasal verb'], 5)}<h2>Kartlarla</h2><div class="box">${decks(['phr', 'kol', 'syn'])}</div>` : ''}${k === 'gra' ? `<h2>Hangi soruda ne çıkar</h2><p class="dim">2019 ve sonrasına ait 13 sınavın hepsinde 10-11 edat, 12-14 bağlaçtı. 15 ve 16 yalnız birer kez değişti. 7-9 arası çift boşluklu.</p>${ordHTML('gra', 7, ['zaman', 'modal', '-ing, to, V3', 'edat', 'edat', 'bağlaç', 'bağlaç', 'bağlaç', 'ikili bağlaç', 'due to, despite'])}<h2>Kartlar ve konular</h2><div class="box">${rw('nav|calis-baglac', 'link', 'Bağlaç tablosu', `${bagKnown()} / ${BAG.length} oturdu`)}${rw('nav|calis-konu', 'book', 'Gramer konuları', `${GUIDE.topics.length} konu, örnek çözümlü`)}${decks(['edat', 'bag'])}</div>` : ''}${['rea', 'com', 'tra', 'res'].includes(k) ? `<h2>Cümle kartları</h2><div class="box">${decks(k === 'com' || k === 'tra' ? ['isk'] : ['isk', 'anl'])}${k === 'com' ? rw('nav|calis-baglac', 'link', 'Bağlaç tablosu', `${bagKnown()} / ${BAG.length} oturdu`) : ''}</div>` : ''}
${k === 'rea' && sentenceAll() ? `<div class="box" style="margin-top:12px">${sentenceRow()}</div>` : ''}<h2>Nasıl çözülür</h2><ul class="tips">${PLAN[k].map(t => `<li>${md(t)}</li>`).join('')}</ul></main>`); document.body.dataset.sec = k;
}
const ordHTML = (k, from, l, last) => `<div class="box"><ol class="ord ${l.length > 6 ? 'ten' : ''}">${l.map((t, i) => `<li class="${i === last ? 'k' : ''}"><i>${from + i}</i>${t}</li>`).join('')}</ol>${rw('sord|' + k, 'sheet', `Bu sırayla ${l.length} soru çöz`, 'Tam sınavdaki gibi, uzun sorularla')}</div>`;
act.sord = k => busy(async () => start(k === 'voc' ? 'Kelime 1-6' : 'Dilbilgisi 7-16', await drawOrder(k), () => go('calis-' + k)));
act.src = v => { SRC = v; section(page.split('-')[1]); }; act.cnt = v => { CNT = +v; pref('cnt', v); buzz(); const y = scrollY; page === 'kelime' ? vocab() : section(page.split('-')[1]); scrollTo(0, y); };
act.khunt = () => busy(() => hunt(() => go('calis-rea')));
act.tn = () => busy(() => meet(done => { if (done) { go('gelisim-harita'); toast('Haritan hazır'); } else go('bugun'); }));
act.xcopy = async id => { const t = resultText(id); await copyLate(async () => t) ? toast('Sonuç kopyalandı') : showCode(t); };
act.stime = k => busy(async () => { const l = await draw(k, CNT, SRC, LVL); start(named(k, LVL) + ', süreli', l, () => go('calis-' + k), '', l.length * S[k].t); });
act.sgo = k => busy(async () => start(named(k, LVL), await draw(k, CNT, SRC, LVL), () => go('calis-' + k)));
const gaps = t => esc(t).replace(/____/g, '<mark class="gap">&nbsp;</mark>');
async function topics() {
  if (!topicStats().length) { shell(hd('Gramer konuları', '', { back: 'calis', art: 'gra' }) + '<main class="page"><p class="dim">Yükleniyor…</p></main>'); try { await loadBank(); } catch (e) { return shell(hd('Gramer konuları', '', { back: 'calis', art: 'gra' }) + '<main class="page"><p>Konular yüklenemedi.</p><button class="b2" data-a="nav|calis-konu">Yeniden dene</button></main>'); } if (page !== 'calis-konu') return; }
  const st = topicStats(), wk = weakTopics(3), ord = GUIDE.topics.map((t, i) => i).sort((a, b) => (wk.includes(b) ? 9 - wk.indexOf(b) : 0) - (wk.includes(a) ? 9 - wk.indexOf(a) : 0) || a - b);
  shell(`${hd('Gramer konuları', 'Önce ipuçlarını oku, örneği kendin çöz, sonra o konudan soru çöz. Zayıf konuların başta.', { back: 'calis', art: 'gra' })}<main class="page"><div class="box tpl">${ord.map(i => { const s = st[i], m = s[1] - s[3], q = m ? s[0] / m : 0; return `<button class="rw" data-a="nav|calis-konu.${i}"><span class="tring">${miniRing(q)}<b>${m ? pct(q) : ''}</b></span><span><b>${esc(GUIDE.topics[i].t)}${wk.includes(i) ? ' <mark class="wkm">zayıf</mark>' : ''}</b><small>${m ? `${s[0]} / ${m} doğru, ` : ''}${s[3] ? `${s[3]} eski yanlış, ` : ''}${s[2]} soru</small></span>${ic('next')}</button>`; }).join('')}</div></main>`);
}
// One topic, one page. The clues are cards: say the answer first, then turn it over.
function topicPage(i) {
  const T = GUIDE.topics[i]; if (!T) return go('calis-konu'); if (needBank(() => { if (page === 'calis-konu.' + i) topicPage(i); })) return shell(hd(esc(T.t), '', { back: 'calis-konu', bt: 'Gramer konuları', art: 'gra' }) + '<main class="page"></main>');
  const s = topicStats()[i], n = (i + 1) % GUIDE.topics.length, card = i === 5 ? ['bag', 'Bağlaç kartları'] : i === 7 ? ['edat', 'Edat kartları'] : null;
  shell(hd(esc(T.t), esc(T.q), { back: 'calis-konu', bt: 'Gramer konuları', art: 'gra' }) + `<main class="page tpc">
${semaFor(T.t)}
<h2>Bunu görürsen ne gelir? <small>tahmin et, sonra dokun</small></h2><div class="cues">${T.c.map(([a, b]) => `<button class="cu" data-a="cue" aria-expanded="false"><span>${esc(a)}</span><b>${esc(b)}</b></button>`).join('')}</div>
<h2>Kalıplar</h2><div class="box pats">${T.f.map(([a, b, c]) => `<div><b lang="en">${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ''}<p class="en" lang="en">${esc(c)}</p></div>`).join('')}</div>
<h2>Tuzaklar</h2><ul class="box traps">${T.x.map(x => `<li>${ic('flag')}<span>${esc(x)}</span></li>`).join('')}</ul>
<h2>Kendin dene</h2><div class="box try"><p class="rd en" lang="en">${gaps(T.s.s)}</p><details><summary>Cevabı ve çözümü göster</summary><p><b class="en" lang="en">${esc(T.s.a)}</b></p><ol>${T.s.w.map(x => `<li>${esc(x)}</li>`).join('')}</ol></details></div>
<div class="row big2"><button class="b1" data-a="topic|${i}">Bu konudan ${Math.min(10, s[2])} soru çöz</button></div><div class="box">${card ? rw('drill|' + card[0], DI[card[0]], card[1], 'Kısa kartlarla pekiştir') : ''}${rw('nav|calis-konu.' + n, 'book', 'Sıradaki konu', esc(GUIDE.topics[n].t))}</div></main>`);
}
act.cue = (x, b) => { const on = b.classList.toggle('op'); b.setAttribute('aria-expanded', on); buzz(); };
act.drill = d => { const p = page; busy(() => drill(d, () => go(p))); };
act.topic = i => busy(async () => start(GUIDE.topics[i].t, await drawTopic(+i, 10), () => go('calis-konu.' + i)));
const clean = t => String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u23E9-\u23FA\uFE0F]/gu, '').trim();
// The method page: five tabs. The first is the exam day, minute by minute, from the target time of every section and from one's own pace.
let MT = 'gun', syq = '';
const ownPace = () => { const o = {}; let n = 0; for (const s of SEC) { const l = N.ev.filter(e => e[1] === s.k && e[4] > 3).slice(-40).map(e => e[4]).sort((a, b) => a - b); if (l.length >= 5) { o[s.k] = l[l.length >> 1]; n++; } } return n >= 6 ? SEC.reduce((a, s) => a + (o[s.k] || s.t) * s.c, 0) / 60 : 0; };
function dayPlan() {
  let m = 0; const tot = SEC.reduce((a, s) => a + s.t * s.c, 0) / 60, mx = Math.max(...SEC.map(s => s.t * s.c)), me = ownPace();
  return `<section class="tpl"><ol>${SEC.map(s => { m += s.t * s.c / 60; return `<li data-sec="${s.k}"><span><b>${s.n}</b><small>${s.from}-${s.to}. soru, ${mmss(s.t)}</small></span><i><u style="width:${s.t * s.c / mx * 100}%"></u></i><em>${Math.round(m)}. dk</em></li>`; }).join('')}<li class="z"><span><b>Kontrol</b><small>boşlar, işaretler, cevap kâğıdı</small></span><i><u style="width:${(180 - tot) * 60 / mx * 100}%"></u></i><em>180. dk</em></li></ol><p>Sağdaki sayı, o bölümü en geç hangi dakikada bitirmiş olman gerektiğini söyler.${me ? ` <b>Kendi hızınla 80 soru yaklaşık ${Math.round(me)} dakika sürüyor</b>, ${me <= tot + 4 ? 'plana uyuyorsun.' : `plandan ${Math.round(me) - Math.round(tot)} dakika uzun.`}` : ''}</p></section>`;
}
const accN = (l, x = () => '') => `<div class="acc">${l.map(n => `<details><summary><b>${esc(n.t)}</b></summary><div class="ab"><ul>${n.r.map(r => `<li>${md(r)}</li>`).join('')}</ul>${x(n)}</div></details>`).join('')}</div>`;
function synList() { const f = s => s.toLocaleLowerCase('tr'), l = GUIDE.syn.filter(([t, w]) => !syq || f(t + ' ' + w.join(' ')).includes(f(syq))); $('#syl').innerHTML = l.length ? `<dl class="syn">${l.map(([t, w]) => `<dt>${esc(t)}</dt><dd class="en" lang="en">${w.map(esc).join(', ')}</dd>`).join('')}</dl>` : '<p class="dim">Böyle bir küme yok.</p>'; }
function methods() {
  const g = k => GUIDE.notes.filter(n => n.g === k), T = [['gun', 'Sınav günü'], ['bol', 'Bölümler'], ['gra', 'Gramer'], ['kel', 'Kelime'], ['syn', 'Eş anlam']];
  shell(`${hd('Yöntem ve notlar', 'Sınav günü planı, bölüm yöntemleri, özetler', { back: 'calis', art: 'clo' })}<main class="page"><div class="chips sk ytb">${T.map(([k, t]) => `<button class="chip ${MT === k ? 'on' : ''}" data-a="mtab|${k}" aria-pressed="${MT === k}">${t}</button>`).join('')}</div>${MT === 'gun' ? `<h2>180 dakika nasıl bölünür</h2>${dayPlan()}<h2>O gün işine yarayacaklar</h2>${accN(g('gun'))}` : MT === 'bol' ? `<div class="acc">${SEC.map(s => `<details data-sec="${s.k}"><summary>${badge(s.k)}<b>${s.n}</b><span>${s.c} soru</span></summary><div class="ab"><ul>${PLAN[s.k].map(r => `<li>${md(r)}</li>`).join('')}</ul><button class="b2 sm" data-a="nav|calis-${s.k}">Bu bölümü çalış</button></div></details>`).join('')}</div>` : MT === 'syn' ? `<div class="box" style="margin-bottom:14px">${rw('drill|syn', 'swap', 'Eş anlam kartlarıyla çalış', `${GUIDE.syn.length} küme, 10’ar kart`)}</div><div class="find"><input id="syq" type="search" placeholder="Türkçe ya da İngilizce ara" aria-label="Eş anlam ara" value="${esc(syq)}" autocapitalize="off" autocorrect="off"></div><div id="syl"></div>` : accN(g(MT), n => n.k != null ? `<button class="b2 sm" data-a="nav|calis-konu.${n.k}">Konuyu aç</button>` : '')}</main>`);
  if (MT === 'syn') { synList(); $('#syq').oninput = e => { syq = e.target.value.trim(); synList(); }; }
}
act.mtab = k => { MT = k; buzz(); methods(); };
act.sgplan = () => { MT = 'gun'; go('calis-yontem'); };
function flagHTML() { const l = Object.entries(N.flags); return l.length ? `<h2>Hatalı dediğin sorular</h2><p class="dim">Bunlar artık sorulmuyor. Listeyi Claude’a gönderirsen kontrol edilip düzeltilebilir.</p><ul class="wl">${l.map(([id, f]) => `<li><button data-a="unflag|${id}"><b lang="en">${esc(f.s.slice(0, 70))}</b><span>${esc(f.o[f.a])}</span><em>geri al</em></button></li>`).join('')}</ul><div class="row"><button class="b1 sm" data-a="flagcopy">Listeyi kopyala</button></div><h2>Notlar</h2>` : ''; }
act.unflag = id => { delete N.flags[id]; save(); notebook(); toast('Soru geri alındı'); };
act.flagcopy = async () => { const t = 'YDS Quest’te hatalı olduğunu düşündüğüm sorular:\n\n' + Object.entries(N.flags).map(([id, f]) => `[${id}] ${f.s}\n${f.o.map((o, i) => 'ABCDE'[i] + ') ' + o).join('\n')}\nAnahtar: ${'ABCDE'[f.a]}`).join('\n\n'); await copyLate(async () => t) ? toast('Liste kopyalandı') : showCode(t); };
let nq = '', nf = 'all';
function noteList() {
  const fold = s => s.toLocaleLowerCase('tr'), l = notes().filter(n => (nf === 'all' || (nf === 'own' ? n.free : nf === 'sus' ? n.sus : !n.free)) && (!nq || fold([n.s, n.a, n.why, n.t, n.x, n.ctx, ...(n.w || []).map(w => w.o + ' ' + w.r)].filter(Boolean).join(' ')).includes(fold(nq))));
  $('#nl').innerHTML = l.map(n => `<details class="nt"><summary>${n.free ? `<b>${esc(n.t)}</b>` : `<span lang="en">${n.ctx ? `<small>${esc(n.s)}</small> <mark>${esc(n.a)}</mark>` : filled(n, esc, a => `<mark>${a}</mark>`)}</span>${n.sus ? `<small class="sus ${n.seen ? 'k' : ''}">${n.seen ? 'Şüpheli demiştin. Kontrol edildi, anahtar doğru.' : 'Şüpheli demiştin'}</small>` : ''}`}</summary><div class="nb2">${n.free ? `<p>${esc(n.x)}</p>` : `${n.ctx ? `<p class="en ctx" lang="en">${esc(n.ctx).replace(/【_+】/, `<mark>${esc(n.a)}</mark>`)}</p>` : ''}${n.why ? `<p>${md(n.why)}</p>` : ''}${n.w.length ? `<ul>${n.w.map(w => `<li><b lang="en">${esc(w.o)}</b>${w.r ? ` ${esc(w.r)}` : ''}</li>`).join('')}</ul>` : ''}`}<button class="lnk" data-a="ndel|${n.d}">${ic('trash')} Notu sil</button></div></details>`).join('') || `<p class="dim">${N.notes.length ? 'Böyle bir not yok.' : 'Henüz not yok. Soru çözerken “Deftere ekle” ile buraya düşer.'}</p>`;
}
function notebook() {
  const all = notes(), q = all.filter(n => !n.free).length, own = all.length - q, sus = all.filter(n => n.sus).length, c = noteCards(), u = c.filter(x => N.dk[x.id] && N.dk[x.id][1] <= dayNo()).length, kn = c.filter(x => N.dk[x.id] && N.dk[x.id][0] >= 3).length; if (nf === 'sus' && !sus || nf === 'own' && !own) nf = 'all';
  shell(`${hd('Defterin', [q ? `${q} soru` : '', own ? `${own} kendi notun` : ''].filter(Boolean).join(', ') || 'Henüz boş', { back: 'calis', art: 'com' })}<main class="page">${c.length > 2 ? `<button class="gm sbx" data-a="drill|not"><span class="ti">${ic('again')}</span><span><b>Defterinden test çöz</b><small>${u ? `${u} soru tekrar için hazır` : `${c.length} sorudan ${kn} tanesi oturdu, 10’ar kart`}</small></span><span class="pl">${ic('play')}</span></button>` : ''}
${flagHTML()}<div class="find"><input id="nq" type="search" placeholder="Defterinde ara" aria-label="Defterinde ara" value="${esc(nq)}" autocapitalize="off" autocorrect="off"></div><div class="chips sk">${[['all', 'Hepsi', all.length], ['q', 'Sorular', q], ['own', 'Kendi notların', own], ['sus', 'Şüpheli', sus]].filter(x => x[2] && (x[0] === 'all' || x[2] < all.length)).map(([k, t, v]) => `<button class="chip ${nf === k ? 'on' : ''}" data-a="nfl|${k}" aria-pressed="${nf === k}">${t} <small>${v}</small></button>`).join('')}</div>
<details class="nnew"><summary>${ic('plus')} Kendi notunu yaz</summary><form id="nf"><textarea id="nt" rows="3" aria-label="Yeni not" placeholder="İlk satır başlık olur"></textarea><button class="b1 sm">Ekle</button></form></details><div class="notes" id="nl"></div></main>`);
  noteList(); $('#nq').oninput = e => { nq = e.target.value.trim(); noteList(); }; const nt = $('#nt'); try { nt.value = sessionStorage.getItem('yds2:draft') || ''; if (nt.value) $('.nnew').open = true; nt.oninput = () => sessionStorage.setItem('yds2:draft', nt.value); } catch (e) {}
  $('#nf').onsubmit = e => { e.preventDefault(); const v = nt.value.trim(); if (!v) return; try { sessionStorage.removeItem('yds2:draft'); } catch (x) {} N.notes.unshift({ d: Date.now(), t: v.split('\n')[0].slice(0, 90), x: v.includes('\n') ? v.slice(v.indexOf('\n') + 1) : '' }); save(); notebook(); toast('Not eklendi'); };
}
act.nfl = k => { nf = k; buzz(); const y = scrollY; notebook(); scrollTo(0, y); };
let undo = null; act.ndel = d => { const i = N.notes.findIndex(n => String(n.d) === d); if (i < 0) return; N.notes.splice(i, 1); N.gone[d] = 1; delete N.dk['n:' + d]; save(); { const y = scrollY; notebook(); scrollTo(0, y); } toast('Not silindi'); };

// ---- vocabulary
let vq = '', vf = 'all';
function paceHTML(x) { const done = N.plan && N.plan.d === dayKey() && N.plan.done.word; return done || x.done && !(x.rev + x.fresh) ? '<p class="dim wp">Bugünün kelimeleri tamam. Dilersen biraz daha çalış.</p>' : x.done ? `<p class="dim wp">Bugün ${x.done} kelime tamam, kalan: ${x.rev} tekrar, ${x.fresh} yeni.</p>` : x.rev + x.fresh ? `<p class="dim wp">Bugün ${x.rev} tekrar, ${x.fresh} yeni. ${x.fresh < N.newPerDay ? 'Tekrar birikince yeni kelime azalır.' : 'Önce başladıkların, sonra yeniler.'}</p>` : ''; }
const recText = () => { const r = N.rec.m; return r && r[0] ? `Rekorun ${r[0]} eşleşme` : 'Öğrendiğin kelimelerle, 90 saniye'; };
// the little picture on the game's card
const iceThumb = '<svg class="gth" viewBox="0 0 190 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="190" height="96" fill="#245a92"/><path d="M-4 96 46 40l26 30 36-52 40 54 22-20 28 30v14z" fill="#16375f"/><path d="M118 0h72v96h-60l-6-20 8-18-12-20 6-18z" fill="#cfe9fb"/><path d="M132 14l14 18-6 22 16 20m14-70-6 26 16 16" stroke="#8fc3e8" stroke-width="2.5" fill="none"/><g transform="translate(112 26) scale(.52)"><path d="M26 96l8-28h14l8 26-8 2-7-20-7 22z" fill="#22263f"/><path d="M26 66q-4-30 14-32t16 30l-4 8H30z" fill="#ff6b5e"/><path d="M30 46 12 22l6-4 18 20zM52 44l14-28 7 3-12 32z" fill="#ff6b5e"/><circle cx="41" cy="27" r="10" fill="#f2c6a0"/><path d="M29 25q2-17 14-16t11 15q-12-5-25 1z" fill="#ffd166"/></g></svg>';
act.ice = to => busy(async () => iceClimb(() => go(to || 'kelime')));
act.game = to => busy(async () => match(() => go(to || 'kelime')));
// The old pile, with how much of it has melted since it was at its highest.
function pileCard(bl, wd) {
  if (bl < 10) { pref('pile', 0); return ''; }
  const peak = Math.max(+pref('pile') || 0, bl), gone = peak - bl; pref('pile', peak);
  return `<section class="pile"><header><span>Birikmiş kelime</span><b>${bl}</b></header>${gone ? `<div class="pbar" aria-hidden="true"><i style="width:${gone / peak * 100}%"></i></div>` : ''}<p>${gone ? `${gone} tanesi eridi. ` : ''}${wd.fresh < N.newPerDay ? 'Bunlar beklediği için yeni kelime az geliyor.' : 'Bildiklerini ayır, tekrarların hafiflesin.'}</p><button class="b1" data-a="tri">40 tanesini ayıkla <small>2 dakika, ${Math.ceil(bl / 40)} turda biter</small></button>${midDue().length >= 10 ? `<button class="lnk kwl" data-a="wlfar">Orta seviyedeki ${midDue().length} kelimeyi uzağa al</button>` : ''}</section>`;
}
// the middle-level words that wait: a reader past that level need not be asked them one by one
const midDue = () => advanced() ? wordsDue().filter(w => !w.own && w.d < 3 && (N.box[w.id] || 0) < 4) : [];
act.wlfar = () => sheet(`<h2>Orta seviyeleri uzağa al</h2><p><b>${midDue().length}</b> orta seviye kelime 2-8 hafta sonraya alınır; o güne dek karşına çıkmaz. Bilmediğin olursa günü gelince yanlış cevapla yeniden sıraya girer. Ayarlar’dan geri alabilirsin.</p><div class="row"><button class="b1" data-a="wlfarok">Uzağa al</button><button class="b2" data-a="close">Vazgeç</button></div>`);
act.wlfarok = () => { const l = midDue(), t = dayNo(); pref('wlundo', JSON.stringify(l.map(w => [w.id, N.box[w.id], N.due[w.id]]))); l.forEach((w, i) => { farAway(w.id); N.due[w.id] = t + 14 + i % 42; }); if (N.plan) N.plan.v = 0; save(); closeSheet(); toast(`${l.length} kelime uzağa alındı`); route(); };
// put back as they were, except those answered since
act.wlback = () => { let l = []; try { l = JSON.parse(pref('wlundo') || '[]'); } catch (e) {} for (const [id, box, due] of l) if (N.box[id] === 4) { N.box[id] = box; N.due[id] = due; } pref('wlundo', ''); if (N.plan) N.plan.v = 0; save(); toast('Geri alındı'); route(); };
act.wl = v => { N.wl = v; if (N.plan) N.plan.v = 0; save(); buzz(); const y = scrollY; route(); scrollTo(0, y); };
// what the last seven days have left behind: learning shows long before the estimated score moves
function wins() {
  const t = dayNo(), since = Date.now() - 7 * 864e5, keys = new Set(Array.from({ length: 7 }, (_, i) => dayKey(Date.now() - i * 864e5)));
  return [
    [Object.entries(N.up).reduce((a, [k, v]) => a + (keys.has(k) ? v : 0), 0), 'kelime basamağı tırmandın'],
    [Object.values(N.lrn).filter(d => d > t - 7).length, 'kelime öğrendin'],
    [Object.values(N.er).filter(e => e.b >= 4 && !e.moved && e.at > since).length, 'eski yanlışı kapattın'],
    [Object.values(N.ad).filter(r => r[1] >= 1 && r[0] > since).length, 'gramer konusu oturdu'],
    [Object.values(N.yl).filter(r => r[0] > since).length, 'metni adım adım yürüdün']
  ].filter(x => x[0]);
}
const winsHTML = () => { const l = wins(); return l.length ? `<h2>Son 7 günde kazandıkların</h2><button class="kz" data-a="kzopen">${l.map(([n, t]) => `<span><b>${n}</b>${t}</span>`).join('')}<em>Hangi kelimeler? ${ic('next')}</em></button>` : ''; };
act.kzopen = () => {
  const t = dayNo(), l = WORDS.filter(w => { const h = N.wh[w.id]; return h && h[1] > t - 7 && h[2] === 1 && (N.box[w.id] || 0) >= 1 && !N.kn[w.id]; }).sort((a, b) => N.box[b.id] - N.box[a.id] || b.rank - a.rank).slice(0, 40);
  sheet(`<h2>Son 7 günde ilerleyen kelimeler</h2><p class="dim">Dolu her nokta bir basamak. Dördü dolunca öğrenilmiş sayılır.</p>${l.length ? `<ul class="kzl">${l.map(w => `<li><b lang="en">${esc(w.w)}</b><span>${esc(brief(w.m))}</span><span class="lv wl4" role="img" aria-label="4 basamağın ${Math.min(4, N.box[w.id])} tanesi">${[1, 2, 3, 4].map(i => `<i class="${i <= N.box[w.id] ? 'f' : ''}"></i>`).join('')}</span></li>`).join('')}</ul>` : '<p class="dim">Kelimelerin geçmişi 30 Aralık’tan beri tutuluyor; birkaç tur sonra burası dolar.</p>'}<div class="row"><button class="b1" data-a="close">Tamam</button></div>`, 'big');
};
// that yesterday's work was kept, in numbers; it stands where the page introduces itself, so the page grows no longer
function recordSay() {
  const t = dayNo(), all = Object.values(N.wh), day = d => all.filter(h => h[1] === d), now = day(t).length, y = day(t - 1), miss = y.filter(h => !h[2]).length;
  if (!now && !y.length) return '';
  return `<span class="kyt">${y.length ? `Dün <b>${y.length}</b> kelime kaydedildi${miss ? `; bilemediğin <b>${miss}</b> tanesi bugün yine sırada` : ''}.` : ''}${now ? ` Bugün <b>${now}</b> kelime kaydedildi.` : ''}</span>`;
}
function vocab() {
  const s = wordStats();
  const wd = wordDay(), bl = backlog().length, un = unsorted().length;
  shell(hd('Kelime', recordSay() || `En sık geçen ${s.top} kelime, önemliler üstte. Noktaya dokun.`, { x: mapHTML().replace('</svg>', '</svg><button class="vcap" hidden></button>') + (un ? `<div class="scn"><button data-a="scan">${ic('layers')}<span><b>Kelime taraması</b><small>${un} ${advanced() ? 'ileri' : 'sık'} kelimeye henüz bakmadın</small></span>${ic('next')}</button></div>` : '') }) + `<main class="page">
${halfHTML(k => k === 'knk' || k.startsWith('w:') || k.startsWith('t:') || k.startsWith('d:') || k.startsWith('h:'))}<div class="tiles two"><button class="pri" data-a="wrev|due" ${s.due ? '' : 'disabled'}><em>${wd.rev || Math.min(10, s.due)}</em><b>Tekrar et</b><span>${!wd.rev && s.due ? 'bugünkü tamam, fazladan' : s.due > wd.rev ? 'başladıkların önce' : s.due ? 'bugün sırası gelenler' : 'bugün tekrar yok'}</span></button><button data-a="wrev|new"><em>${wd.fresh || Math.min(5, N.newPerDay)}</em><b>Yeni kelime</b><span>${!wd.fresh ? 'plan dışı, istersen' : advanced() ? 'ileri seviyeden' : 'en sık çıkanlardan'}</span></button></div>${paceHTML(wd)}
<h2>Pekiştir</h2>${storyCard()}<div class="quk kqk vqb">${(l => l.map(([a, i, t, d]) => `<button data-a="${a}"><i>${ic(i)}</i><b>${t}</b><small>${d}</small></button>`).join(''))([...(stubborn().length ? [['knk', 'aim', 'Klinik', `${stubborn().length} inatçı`]] : []), ['lsparts', 'layers', 'Parçalar', `${knownOf('parts').join(' / ')} ders`], ['vq', 'sheet', '6 soru', 'sınav gibi']])}</div>
${pileCard(bl, wd)}
<h2>Oyunlar</h2><div class="games"><button class="gbz" data-a="ice">${iceThumb}<span><b>Buz tırmanışı</b><small>${iceRecord() ? `Rekorun ${iceRecord()} m` : 'Anlamı seç, tırman'}</small></span></button><button class="gm" data-a="game"><span class="gi" aria-hidden="true"><i></i><i class="f"></i><i class="f"></i><i></i><i></i><i></i></span><span><b>Eşleştirme</b><small>${recText()}</small></span></button></div>
<h2>Kısa kart turları <small>10 kart, 3 dakika</small></h2>${shelfOf(['tw', 'phr', 'syn', 'kol', 'edat', 'anl'])}
<details class="own"><summary><span class="ti">${ic('tune')}</span><span><b>Kendi turunu kur</b><small>Kaç kelime ve hangi zorluk, sen seç</small></span>${ic('next')}</summary><section class="set">${sel('cnt', 'Kaç kelime', nums([5, 10, 15, 20, 30]), CNT)}${sel('lvl', 'Zorluk', LV, LVL)}<div class="row"><button class="b1" data-a="wpk">Başla</button></div></section></details><div class="box" style="margin-top:10px">${rw('nav|kelime-liste', 'book', 'Kelime listesi', `${WORDS.length.toLocaleString('tr-TR')} kelime: ara, süz, durumunu gör`)}</div></main>`);
  document.body.dataset.sec = 'voc';
}
// ---- the list on a page of its own
let VL = 0, VN = 60;
function wordList() {
  const s = wordStats(); shell(hd('Kelime listesi', `${WORDS.length.toLocaleString('tr-TR')} kelime, sınavda en sık çıkanlar başta`, { back: 'kelime', bt: 'Kelime', art: 'voc' }) + `<main class="page"><div class="find"><input id="vq" type="search" placeholder="İngilizce ya da Türkçe ara" aria-label="Kelime ara" value="${esc(vq)}" autocapitalize="off" autocorrect="off"></div><div class="chips sk">${[['all', 'Hepsi'], ['due', 'Tekrarı gelen'], ['hard', 'Takıldığın'], ['know', 'Öğrendiğin'], ...(Object.keys(N.own).length ? [['own', 'Eklediğin']] : [])].map(([v, n]) => `<button class="chip ${vf === v ? 'on' : ''}" data-a="vf|${v}" aria-pressed="${vf === v}">${n}</button>`).join('')}</div>${sel('vl', 'Zorluk', LV, VL)}<div id="vl"></div></main>`);
  document.body.dataset.sec = 'voc'; $('#vq').oninput = e => { vq = e.target.value.trim(); VN = 60; vlist(); }; vlist();
}
const wdots = w => { const b = N.kn[w.id] ? 4 : N.box[w.id]; return b == null ? '' : `<span class="lv wl4" role="img" aria-label="${stateOf(w.id)}">${[1, 2, 3, 4].map(i => `<i class="${i <= b ? 'f' : ''}"></i>`).join('')}</span>`; };
function vlist() {
  const l = vf === 'own' ? [] : list(vq, vf).filter(w => !VL || w.d === VL), own = Object.keys(N.own).filter(w => vq ? vf === 'all' && w.includes(vq.toLowerCase()) : vf === 'own'), n = l.length + own.length;
  $('#vl').innerHTML = `<p class="dim vn">${n ? `${n.toLocaleString('tr-TR')} kelime` : 'Eşleşen kelime yok.'}</p><ul class="wls" ${n ? '' : 'hidden'}>${own.slice(0, 200).map(w => `<li><div><b lang="en">${esc(w)}</b><span>${esc(N.own[w].m)}</span></div><em>senin eklediğin</em></li>`).join('')}${l.slice(0, VN).map(w => `<li><button data-a="vw|${esc(w.w)}"><div><b lang="en">${esc(w.w)}</b><span>${esc(w.m)}</span></div><em>${wdots(w)}${w.p ? `<small>${w.p} sınav</small>` : ''}</em></button></li>`).join('')}</ul>${l.length > VN ? `<button class="b2 hva" data-a="vmore">Daha fazla göster</button>` : ''}`;
}
act.vmore = () => { VN += 100; vlist(); }; act.vl = v => { VL = +v; VN = 60; buzz(); const y = scrollY; wordList(); scrollTo(0, y); };
act.scan = () => busy(() => scan(() => go('kelime')));
act.vq = () => busy(async () => start('Kelimelerinle 6 soru', await drawWords(6), () => go('kelime')));
act.tri = () => busy(() => triage(() => go('kelime')));
act.vf = v => { vf = v; VN = 60; buzz(); document.querySelectorAll('.sk .chip').forEach(b => { const on = b.dataset.a === 'vf|' + v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); vlist(); }; act.vw = w => openWord(w); act.wpk = () => busy(() => review('pick', () => go('kelime'), '', CNT, LVL)); act.wrev = k => busy(() => review(k, () => go('kelime')));
document.addEventListener('word', () => { if (page === 'kelime-liste' && document.body.classList.contains('home')) vlist(); });

// ---- exams
function exams() {
  const row = e => { const a = N.ex[e.id], st = a && a.done ? `${num(a.score)} puan` : a ? `${a.a.filter(x => x >= 0).length} / 80, ${mmss(a.left)} kaldı` : `${e.n - e.skip.filter(n => !(e.id === 'y2024_1' && (n === 8 || n === 9))).length} soru`; return `<li><span class="sq ${a && a.done ? 'd' : a ? 'w' : ''}" aria-hidden="true">${a && a.done ? Math.round(a.score) : (e.name.match(/^Deneme (\d+)/) || [])[1] || ic('sheet')}</span><div><b>${esc(e.name)}</b><span>${st}${e.why > 40 && !(a && a.done) ? ', açıklamalı' : ''}</span></div>${a && a.done ? `<button class="b2 sm" data-a="xres|${e.id}">Sonuç</button><button class="b2 sm" data-a="xstart|${e.id}">Yeniden</button>` : `<button class="${a ? 'b1' : 'b2'} sm" data-a="xstart|${e.id}">${a ? 'Devam et' : 'Başla'}</button>`}</li>`; };
  // one small square for each of the app's own mocks: its number, or the score once sat
  const tile = e => { const a = N.ex[e.id], d = a && a.done, k = (e.name.match(/(\d+)$/) || [])[1] || '', n = a && !d ? a.a.filter(x => x >= 0).length : 0, st = d ? `${num(a.score)} puan` : a ? `${n} / 80 işaretli, devam et` : 'henüz çözülmedi';
    return `<li><button class="${d ? 'd' : a ? 'w' : ''}" data-a="${d ? 'xres' : 'xstart'}|${e.id}" aria-label="${esc(e.name)}: ${st}"><b>${d ? Math.round(a.score) : k}</b><small>${d ? `deneme ${k}` : a ? `${n}/80` : 'yeni'}</small>${a && !d ? `<i style="width:${n / 80 * 100}%"></i>` : ''}</button></li>`; };
  const g = [['Özgün denemeler', 'Gerçek sınav uzunluğunda, hepsi açıklamalı; ÖSYM sorusu değildir. Karedeki sayı deneme numarası, çözünce puanın.', EXAMS.filter(e => e.own && !e.old)], ['Eski kısa denemelerin', 'Soruları sınavdakinden kısa; sonuçların duruyor.', EXAMS.filter(e => e.old && N.ex[e.id])], ['Çıkmış sınavlardan ayrılanlar', 'Resmî anahtarlı. Soruları çalışma setlerine karışmaz, ilk kez denemede görürsün.', EXAMS.filter(e => !e.own && RESERVED.has(e.id))], ['Diğer resmî anahtarlı sınavlar', 'Soruları çalışma setlerinde de çıkar.', EXAMS.filter(e => e.official && !RESERVED.has(e.id))], ['Anahtarı resmî olmayan sınavlar', 'Cevaplar Claude çözümü ve doğrulanmadı. Puanı yaklaşık kabul et.', EXAMS.filter(e => !e.official)]].filter(x => x[2].length);
  const lm = N.minis[N.minis.length - 1];
  shell(hd('Denemeler', 'Tam deneme 80 soru, 180 dakika. Tek oturuşta çöz.', { art: 'irr' }) + `<main class="page">${calHTML()}<h2>Kısa ölçüm</h2><div class="box">${rw('mini', 'clock', 'Mini deneme', `20 soru, 45 dakika. ${lm ? `Son: ${lm.ok} / ${lm.n}` : 'Her seferinde yeni sorular.'}`)}</div>${g.map(([t, d, l]) => `<h2>${t}</h2><p class="dim">${d}</p>${l[0].own && !l[0].old ? `<ul class="xg tl">${l.map(tile).join('')}</ul>` : `<ul class="exl">${l.map(row).join('')}</ul>`}`).join('')}</main>`); document.body.dataset.sec = 'gra';
}
act.xstart = id => { const a = N.ex[id]; if (a && !a.done) return busy(() => openExam(id)); const e = EXAMS.find(x => x.id === id); sheet(`<h2>${esc(e.name)}</h2><p>Süre 180 dakika. Yanlış doğruyu götürmez, boş bırakma. Şıkkın yanındaki çizgiyle eleyebilir, soruyu sonra bakmak üzere işaretleyebilirsin.</p>${e.ids && !a ? '<p class="dim">Bu denemenin soruları çalışma setlerinden ayrıldı. Önceden gördüğün bir soru kaldıysa, başlarken yerine yenisi konur.</p>' : ''}<div class="row"><button class="b1" data-a="xbegin|${id}">Süreyi başlat</button><button class="b2" data-a="close">Vazgeç</button></div>`); };
act.xbegin = id => { closeSheet(); busy(() => openExam(id)); };

// ---- progress
function weekCmp() {
  const sum = (a, b) => { const o = [0, 0, 0, 0]; for (let i = a; i < b; i++) { const d = N.days[dayKey(Date.now() - i * 864e5)]; if (d) d.forEach((v, j) => { o[j] += v; }); } return o; }, t = sum(0, 7), p = sum(7, 14); if (!t[0] && !p[0]) return '';
  const ac = x => x[0] ? pct(x[1] / x[0]) : '-', tile = (n, a, b) => `<div><span>${n}</span><b>${a}</b>${p[0] || p[3] ? `<small>önceki hafta ${b}</small>` : ''}</div>`;
  const w = weekOf(); return `<section class="kp">${tile('Soru, son 7 gün', t[0], p[0])}${tile('Doğruluk', ac(t), ac(p))}${tile('Kelime', t[3], p[3])}${tile('Çalışma', dur(t[2]), dur(p[2]))}</section>${w.ok ? `<div class="box wkr">${rw('wkgo|gelisim', 'chart', 'Haftanın özeti', weekName(w))}</div>` : ''}`;
}
// How the estimate has moved: one line, the target as a dashed line, tap for the value of a day.
function trendHTML() {
  const T = trend(); if (T.length < 3) return N.ev.length ? '<h2>Puanın nasıl değişti</h2><p class="dim">Birkaç gün daha çalışınca tahmini puanının çizgisi burada oluşur.</p>' : '';
  const W = 360, H = 156, v = T.map(p => p[1].score), lo = Math.floor((Math.min(...v) - 3) / 5) * 5, hi = Math.min(100, Math.ceil((Math.max(N.target, ...v) + 2) / 5) * 5), x = i => 8 + i * (W - 52) / (T.length - 1), y = s => 12 + (hi - s) / (hi - lo) * (H - 24), n = T.length - 1, a = T[0][1], b = T[n][1], days = Math.round((T[n][0] - T[0][0]) / 864e5), dl = Math.round(b.score) - Math.round(a.score), day = t => dateTR(dayKey(t)).replace(/ \d{4}$/, '');
  const mv = SEC.map(s => [s.n, b.secs[s.k].exp - a.secs[s.k].exp]).sort((p, q) => q[1] - p[1]), up = mv[0], dn = mv[mv.length - 1], say = i => `${i === n ? 'Bugün' : day(T[i][0])}: ${Math.round(v[i])} puan`;
  return `<h2>Puanın nasıl değişti</h2><section class="chart trn"><p class="rd" id="tr" aria-live="polite">${dl ? `Son ${days} günde ${dl > 0 ? '+' : '−'}${Math.abs(dl)} puan` : `Son ${days} günde aynı düzeyde`}</p><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Tahmini puan: ${T.map((p, i) => say(i)).join(', ')}. Hedef ${N.target}.">${[lo, ...(hi - lo > 12 ? [lo + Math.round((hi - lo) / 10) * 5] : [])].map(g => `<path class="gr" d="M8 ${y(g)}H${W - 34}"/><text x="${W - 28}" y="${y(g) + 4}">${g}</text>`).join('')}<path class="tg" d="M8 ${y(N.target)}H${W - 34}"/><text class="tt" x="${W - 28}" y="${y(N.target) + 4}">${N.target}</text><path class="cr" d="M0 8V${H - 8}" style="display:none"/><polyline points="${v.map((s, i) => `${x(i).toFixed(1)},${y(s).toFixed(1)}`).join(' ')}"/>${v.map((s, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(s).toFixed(1)}" r="${i === n ? 5.5 : 3.5}"/>`).join('')}<text class="nw" x="${x(n)}" y="${y(v[n]) - 12 < 16 || Math.abs(y(v[n]) - 14 - y(N.target)) < 9 ? y(v[n]) + 22 : y(v[n]) - 12}">${Math.round(v[n])}</text></svg><p class="dcx"><span>${day(T[0][0])}</span><span>bugün</span></p>${up[1] >= .3 || dn[1] <= -.3 ? `<p class="mvs">${up[1] >= .3 ? `<span>En çok yükselen <b>${up[0]}</b> +${num(up[1])} doğru</span>` : ''}${dn[1] <= -.3 ? `<span>Gerileyen <b>${dn[0]}</b> ${num(dn[1]).replace('-', '−')} doğru</span>` : ''}</p>` : ''}</section>`;
}
function trendTap() {
  const g = $('.trn svg'); if (!g) return; const T = trend(), n = T.length - 1, c = [...g.querySelectorAll('circle')], cr = g.querySelector('.cr'); let on = -1;
  const pick = ev => { const r = g.getBoundingClientRect(), X = (ev.clientX - r.left) / r.width * 360, i = c.reduce((m, e, j) => Math.abs(e.cx.baseVal.value - X) < Math.abs(c[m].cx.baseVal.value - X) ? j : m, 0); if (i === on) return; on = i; c.forEach((e, j) => e.classList.toggle('on', j === i)); cr.style.display = ''; cr.setAttribute('transform', `translate(${c[i].cx.baseVal.value} 0)`); $('#tr').textContent = `${i === n ? 'Bugün' : dateTR(dayKey(T[i][0])).replace(/ \d{4}$/, '')}: ${Math.round(T[i][1].score)} puan`; buzz(); };
  g.onpointerdown = pick; g.onpointermove = pick;
}
// Everything a tutor needs to know, as plain text and without any name.
// what the lessons have led to, as a card on the progress page
function reportHTML() {
  const r = report(); if (!r) return '';
  return `<h2>Derslerin karnesi <small>${r.done} / ${r.total} ders</small></h2><div class="box krn"><ul>${reportLines(r).map(([t, s]) => `<li><b>${t}</b><span>${s}</span></li>`).join('')}</ul><p>Yalnız ilk kez gördüğün sorular sayılır, ders günü çözülenler girmez. Birkaç soruluk fark bir şey söylemez.</p>${rw('nav|calis-ders', 'bolt', 'Derslere git', r.due ? `${r.due} ders tekrar bekliyor` : 'Sıradaki ders hazır')}</div>`;
}
function statusText() {
  const lessonStatus = () => { const r = report(); return r ? [`Kısa dersler: ${r.done} / ${r.total} bitti`, ...reportLines(r).map(([t, s]) => `${t}: ${s}`), r.weak.length ? `Tam oturmayan dersler: ${r.weak.join(', ')}` : ''].filter(Boolean).join('\n') : ''; };
  const e = estimate(), w = wordStats(), T = trend(), rs = readStats(), g = topicStats().map((s, i) => [GUIDE.topics[i].t, s[0], s[1]]).filter(x => x[2] >= 2).sort((a, b) => a[1] / a[2] - b[1] / b[2]).slice(0, 6), D = [0, 0, 0, 0], why = {};
  for (let i = 0; i < 14; i++) (N.days[dayKey(Date.now() - i * 864e5)] || []).forEach((v, j) => { D[j] += v; }); Object.values(N.er).forEach(x => { if (x.r) why[x.r] = (why[x.r] || 0) + 1; });
  const med = k => { const t = N.ev.filter(v => v[1] === k && v[4] > 0).slice(-40).map(v => v[4]).sort((a, b) => a - b); return t.length ? mmss(t[t.length >> 1]) : '-'; }, done = Object.entries(N.ex).filter(x => x[1].done), row = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
  return ['YDS Quest durumum, ' + dateTR(dayKey()), `Tahmini puan ${Math.round(e.score)} (±${Math.round(e.sd)}), hedef ${N.target}${N.last ? `, son sınav ${num(N.last)}` : ''}, sınava ${daysLeft() ?? '-'} gün`, T.length > 2 ? `Puan çizgisi: ${T.map(p => Math.round(p[1].score)).join(', ')}` : '', `Son 14 gün: ${D[0]} soru, ${D[0] ? pct(D[1] / D[0]) : '-'} doğru, ${D[3]} kelime, ${dur(D[2])}`, '', 'Bölümler (beklenen doğru, cevap sayısı, soru başına süre)',
    ...SEC.map(s => `${s.n}: ${num(e.secs[s.k].exp)} / ${s.c}, ${e.secs[s.k].n} cevap, ${med(s.k)}`), '', `Kelime: ${w.topKnown} biliniyor, ${w.topSeen} öğreniliyor, ${w.top - w.topKnown - w.topSeen} yeni, günde ${N.newPerDay}`,
    recalled().length ? 'Haritada en çok puan kaçan yerler: ' + recalled().slice().sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, v]) => `${SPOT[id][0]} ${num(v * 1.25)} puan`).join(', ') : '', g.length ? 'Zorlandığım gramer: ' + g.map(x => `${x[0]} ${x[1]}/${x[2]}`).join(', ') : '', Object.keys(rs.ty).length ? 'Paragraf soru türü: ' + Object.entries(rs.ty).map(([k, v]) => `${QT[k]} ${v[0]}/${v[1]}`).join(', ') : '', Object.keys(rs.tz).length ? 'Kandığım çeldirici: ' + row(rs.tz).map(([k, v]) => `${TRAP[k]} ${v}`).join(', ') : '', Object.keys(why).length ? 'Neden kaçtı: ' + row(why).map(([k, v]) => `${REASON[k]} ${v}`).join(', ') : '',
    lessonStatus(), midRs() ? `Okuma hızım: dakikada ${midRs()} kelime (son ${Math.min(5, N.rs.length)} metin)` : '', ...done.map(([id]) => '\n' + resultText(id)), N.minis.length ? '\nMini denemeler: ' + N.minis.slice(-6).map(m => `${m.ok}/${m.n}`).join(', ') : ''].filter((x, i, a) => x || (a[i - 1] && i < a.length - 1)).join('\n');
}
act.status = async () => { if (await copyLate(async () => { await loadBank(); return statusText(); })) { buzz(); toast('Durumun kopyalandı'); } else { await loadBank(); showCode(statusText()); } };
function progress() {
  const e = estimate(), done = Object.entries(N.ex).filter(x => x[1].done).sort((a, b) => a[1].day < b[1].day ? -1 : 1), D = Array.from({ length: 28 }, (_, i) => { const k = dayKey(Date.now() - (27 - i) * 864e5); return [k, N.days[k] || [0, 0, 0, 0]]; }), mx = Math.max(20, ...D.map(d => d[1][0] + d[1][3])), sum = D.reduce((a, d) => a.map((v, i) => v + (d[1][i] || 0)), [0, 0, 0, 0]);
  const at = v => Math.max(0, Math.min(100, (v - 50) * 2)), lo = at(e.score - e.sd), hi = at(e.score + e.sd), med = k => { const t = N.ev.filter(v => v[1] === k && v[4] > 0).slice(-40).map(v => v[4]).sort((a, b) => a - b); return t[t.length >> 1]; }, tot = d => d[1][0] + d[1][3], top = D.reduce((a, d) => tot(d) > tot(a) ? d : a), say = ([k, d]) => `${dateTR(k).replace(/ \d{4}$/, '')}: ${d[0]} soru, ${d[3]} kelime`;
  shell(hd('Gelişim', '', { x: `<div class="scr"><b data-up="${Math.round(e.score)}">${Math.round(e.score)}</b><span>tahmini puan<br>hata payı ±${Math.round(e.sd)}</span></div><div class="sl" role="img" aria-label="Tahmini puan ${Math.round(e.score)}, hedef ${N.target}"><s style="left:${lo}%;width:${hi - lo}%"></s><i style="width:${at(e.score)}%"></i><u style="left:${at(N.target)}%"><span>${N.target} hedef</span></u>${N.last ? `<u class="b" style="left:${at(N.last)}%"><span>${num(N.last)} son sınavın</span></u>` : ''}</div>` }) + `<main class="page">${e.cal.move ? `<p class="dim kln">${calibNote()}</p>` : ''}${weekCmp()}${trendHTML()}<h2>Bölüm bölüm</h2><p class="dim">Dolu daire beklenen doğru.${marks(e).gap ? ` Renkli halka: ${N.target} için gereken ${marks(e).gap} doğru daha, bölümlere paylaştırdım.` : ''} Yalnız ilk kez gördüğün sorular sayılır. Süre soru başına ortalaman; hedefi aşan turuncu.</p>${formHTML(e, med)}
${zirveRow()}<div class="box mpr">${rw('nav|gelisim-harita', 'aim', 'Zayıflık haritası', recalled().length ? `En çok: ${recalled().slice(0, 3).map(x => SPOT[x[0]][1]).join(', ')}` : 'Puanların tam nereden kaçtığını gösterir')}</div>
<h2>Son 28 gün <small>${sum[0]} soru${sum[0] ? ', ' + pct(sum[1] / sum[0]) + ' doğru' : ''}</small></h2><section class="chart"><p class="rd" id="dr" aria-live="polite">${tot(top) ? 'En yoğun gün ' + say(top) : 'Henüz kayıt yok'}</p><p class="key"><span><i></i>Soru</span><span><i class="w"></i>Kelime</span></p><div class="dc" data-m="${mx}" role="img" aria-label="Günlük soru ve kelime sayısı">${D.map(d => `<div data-t="${say(d)}">${d[1][3] ? `<i class="w" style="height:${d[1][3] / mx * 100}%"></i>` : ''}${d[1][0] ? `<i style="height:${d[1][0] / mx * 100}%"></i>` : ''}</div>`).join('')}</div><p class="dcx"><span>${dateTR(D[0][0]).replace(/ \d{4}$/, '')}</span><span>bugün</span></p></section>
${reportHTML()}${medalHTML()}<h2>Denemeler</h2>${done.length ? `<ul class="mk">${done.map(([id, a]) => `<li><span>${esc((EXAMS.find(x => x.id === id) || {}).name || 'Eski deneme')}<small>${dateTR(a.day)}</small></span><span class="mb ln"><i style="width:${a.score}%"></i></span><b>${num(a.score)}</b></li>`).join('')}</ul>` : `<div class="box">${rw('nav|denemeler', 'sheet', 'Bir deneme seç', 'Tahmini en çok tam deneme netleştirir')}</div>`}
${N.minis.length ? `<h2>Mini denemeler</h2><ul class="mk">${N.minis.slice(-6).map(m => `<li><span>${dateTR(m.d)}</span><span class="mb ln"><i style="width:${m.ok / m.n * 100}%"></i></span><b>${m.ok} / ${m.n}</b></li>`).join('')}</ul>` : ''}<div class="cont"><p>Durumunu Claude’a gönder<small>Kopyala, sohbete yapıştır. Eksiklerine göre soru ve plan iste.</small></p><button class="b1 sm" data-a="status">Kopyala</button></div></main>`);
  if (needBank(() => { if (page === 'gelisim') { const y = scrollY; progress(); scrollTo(0, y); } })) { /* the count of texts read follows with the bank */ } trendTap(); const dc = $('.dc'), pick = ev => { const r = dc.getBoundingClientRect(), n = dc.children[Math.max(0, Math.min(27, Math.floor((ev.clientX - r.left) / r.width * 28)))]; if (n.classList.contains('on')) return; [...dc.children].forEach(c => c.classList.toggle('on', c === n)); $('#dr').textContent = n.dataset.t; buzz(); }; dc.onpointerdown = pick; dc.onpointermove = pick;
}

// ---- settings
const seg = (name, cur, l) => `<div class="seg" role="group">${l.map(([v, n]) => `<button type="button" data-a="pref|${name}|${v}" aria-pressed="${cur === v}">${n}</button>`).join('')}</div>`;
function settings() {
  const other = N.exam && !DATES.some(d => d[0] === N.exam);
  const nm = (id, t, d, v, a) => `<label for="${id}"><span>${t}${d ? `<small>${d}</small>` : ''}</span><input id="${id}" type="number" value="${v}" ${a}></label>`, sg = (t, h) => `<div class="sg"><p>${t}</p>${h}</div>`;
  shell(hd('Ayarlar') + `<main class="page nar">${phoneHTML()}<div class="box">${rw('nav|ayarlar-gorunum', 'palette', 'Görünüm', `${LOOKS.find(x => x[0] === look()[0])[1]}, ${DESEN.find(x => x[0] === look()[1])[1].toLocaleLowerCase('tr')}. Renk, desen, yazı boyutu`)}</div><form id="sf"><h2>Sınav tarihi</h2><div class="box fg">${DATES.map(([d, n]) => `<label class="rad"><span>${n}<small>${dateTR(d)}</small></span><input type="radio" name="ex" value="${d}" ${N.exam === d ? 'checked' : ''}></label>`).join('')}<label class="rad"><span>Başka tarih</span><input type="date" id="exd" value="${other ? N.exam : ''}" aria-label="Sınav tarihi"><input type="radio" name="ex" value="x" ${other ? 'checked' : ''}></label></div><div class="box" style="margin-top:12px">${rw('nav|ayarlar-takvim', 'clock', 'Sınav ve başvuru takvimi', 'e-YDS ve YDS tarihleri, telefon takvimine ekleme')}</div>
<h2>Hedefin</h2><div class="box fg">${nm('tg', 'Hedef puan', '', N.target, 'inputmode="numeric" min="50" max="100"')}${nm('ls', 'Son sınav puanın', '', N.last ?? '', 'inputmode="decimal" min="0" max="100" step="1.25"')}${nm('mn', 'Günde kaç dakika', 'Günlük plan buna göre kurulur', N.min, 'inputmode="numeric" min="15" max="240"')}${nm('nw', 'Günde en çok yeni kelime', 'Tekrar birikince azalır', N.newPerDay, 'inputmode="numeric" min="0" max="40"')}</div></form>
<h2>Kelime seviyesi</h2><div class="box fg">${sg('Yeni kelimeler ve tarama', `<div class="seg" role="group">${[['ileri', 'İleri (orta üstü)'], ['hepsi', 'Hepsi']].map(([v, n]) => `<button type="button" data-a="wl|${v}" aria-pressed="${(N.wl || 'ileri') === v}">${n}</button>`).join('')}</div>`)}${pref('wlundo') ? '<button class="lnk" data-a="wlback">Uzağa alınan orta kelimeleri geri al</button>' : ''}</div><h2>Kullanım</h2><div class="box fg">${sg('Paragrafta', seg('oku', pref('oku') || '1', [['1', 'Önce metni oku'], ['0', 'Doğrudan sorular']]))}${sg('Yanlış cevapta', seg('ikinci', pref('ikinci') || '1', [['1', 'Bir şans daha'], ['0', 'Hemen göster']]))}${sg('Kelime tekrarı', seg('wmode', pref('wmode') || 'test', [['test', 'Şıklı test'], ['kart', 'Çevirmeli kart']]))}${sg('Kartta doğru cevaptan sonra', seg('gec', pref('gec') || '1', [['1', 'Hemen geç'], ['2', 'Yavaş geç'], ['0', 'Ben geçeyim']]))}${sg('Kelimeyi seslendir', seg('oto', pref('oto') || '0', [['1', 'Kendiliğinden'], ['0', 'Dokununca']]))}${sg('Ses', seg('ses', pref('ses') || '0', [['1', 'Açık'], ['0', 'Kapalı']]))}${sg('Dokunma titreşimi', seg('buzz', pref('buzz') || '1', [['1', 'Açık'], ['0', 'Kapalı']]))}</div>
${SITE ? `<h2>Logo</h2><div class="box">${rw('logo', 'star', 'Yeni logoya geç', 'Ana ekrandaki simgeyi yenile, adım adım')}</div>` : ''}<h2>${SITE ? 'Yedek' : 'Verilerin'}</h2>${SITE ? `<p class="dim">${onPC() ? 'İlerlemen bu bilgisayarda duruyor, telefonunla kendiliğinden eşitlenmez. Taşımak için burada yedek al, öteki cihazda “Yedekten yükle” de.' : 'İlerlemen yalnızca bu telefonda duruyor. Haftada bir yedek al, Dosyalar’a ya da kendine gönder.'}${pref('bk') ? ` Son yedek: ${dateTR(pref('bk'))}.` : ''}</p><div class="row"><button class="b1" data-a="bkup">Yedek al</button><button class="b2" data-a="bkin">Yedekten yükle</button></div><div class="row"><button class="b2" data-a="sifirla">Sıfırdan başla</button>${hasOld() ? '<button class="b2" data-a="gerial">Eski ilerlememi geri getir</button>' : ''}</div>` : `<p>${sync.state === 'cloud' ? 'İlerlemen Claude hesabına kaydediliyor. Başka cihazda da aynı yerden devam edersin.' : 'İlerlemen şu an yalnızca bu tarayıcıda. Sayfayı Claude hesabınla açınca hesabına kaydedilir.'}${N.old ? ` Eski uygulamadan ${N.old.answers} cevabın, kelimelerin ve notların aktarıldı.` : ''}</p>`}</main>`);
  // Every change is kept at once; there is no save button to forget.
  $('#sf').onsubmit = ev => { ev.preventDefault(); document.activeElement.blur(); };
  $('#sf').onchange = ev => { if (ev.target.id === 'exd') $('input[value=x]').checked = true; const c = $('input[name=ex]:checked'), n = (i, a, b, d) => { const v = parseFloat($(i).value); return isNaN(v) ? d : Math.max(a, Math.min(b, v)); }; N.exam = c ? c.value === 'x' ? $('#exd').value || N.exam : c.value : N.exam; N.target = n('#tg', 50, 100, 90); N.last = n('#ls', 0, 100, null); N.min = n('#mn', 15, 240, 45); N.newPerDay = Math.round(n('#nw', 0, 40, 8)); N.plan = N.plan && { ...N.plan, min: -1 }; $('#tg').value = N.target; $('#ls').value = N.last ?? ''; $('#mn').value = N.min; $('#nw').value = N.newPerDay; save(); buzz(); toast('Kaydedildi'); };
}
act.pref = a => { const [k, v] = a.split('|'); pref(k, v); applyPrefs(); buzz(); const y = scrollY; route(); scrollTo(0, y); };
// ---- the look: a colour and a pattern of one's own, tried on at once
const LOOKS = [['gul', 'Gül', '#a81e53'], ['mor', 'Mor', '#6b3f8f'], ['gece', 'Gece mavisi', '#34437f'], ['deniz', 'Deniz', '#17627f'], ['zumrut', 'Zümrüt', '#1f6a4c'], ['kehribar', 'Kehribar', '#8f5208']];
const DESEN = [['halka', 'Halka'], ['isin', 'Işın'], ['dalga', 'Dalga'], ['yaprak', 'Yaprak'], ['nokta', 'Nokta'], ['gece', 'Gece']];
function looks() {
  const [c, d] = look();
  shell(hd('Görünüm', 'Dokun, hemen dene. İlerlemen değişmez.', { back: 'ayarlar', bt: 'Ayarlar' }) + `<main class="page nar"><h2>Renk</h2><div class="lks" role="group" aria-label="Renk">${LOOKS.map(([k, n, h]) => `<button data-a="look|0|${k}" aria-pressed="${k === c}" style="--k:${h}"><i>${k === c ? ic('check') : ''}</i>${n}</button>`).join('')}</div>
<h2>Desen</h2><div class="dsn" role="group" aria-label="Desen">${DESEN.map(([k, n]) => `<button data-a="look|1|${k}" aria-pressed="${k === d}"><i>${homeArt(k, 'hx') || '<u></u>'}</i>${n}</button>`).join('')}</div>
${SITE ? `<h2>Tema</h2>${seg('theme', pref('theme') || 'auto', [['auto', 'Telefonla aynı'], ['light', 'Açık'], ['dark', 'Koyu']])}` : ''}
<h2>Metin boyutu</h2>${seg('size', pref('size') || '1', [['.92', 'Küçük'], ['1', 'Normal'], ['1.12', 'Büyük'], ['1.24', 'Çok büyük']])}<p class="smp" lang="en">Reading a little every day matters more than reading a lot once a week.</p></main>`);
}
act.look = (a, b) => {
  const [i, v] = a.split('|'), l = look(); if (l[i] === v) return; l[i] = v; buzz(); const r = document.documentElement, e = b.querySelector('i').getBoundingClientRect(), y = scrollY;
  const put = () => { N.look = l.join('|'); pref('look', N.look); applyPrefs(); save(); looks(); scrollTo(0, y); const n = $(`[data-a="look|${a}"]`); if (n) n.focus({ preventScroll: true }); };
  if (!document.startViewTransition || calm() || document.hidden) return put();
  // the new look spreads from the finger over the whole screen
  r.style.setProperty('--fx', e.x + e.width / 2 + 'px'); r.style.setProperty('--fy', e.y + e.height / 2 + 'px'); r.classList.add('flood');
  const vt = document.startViewTransition(put), stop = () => vt.skipTransition(), end = () => { removeEventListener('pointerdown', stop, true); if (!--floods) r.classList.remove('flood'); }; floods++; addEventListener('pointerdown', stop, { once: true, capture: true }); vt.ready.catch(() => {}); vt.finished.then(end, end);
}; let floods = 0;

// ---- phone app: hand over, back up, restore
const phoneHTML = () => window.YDS_PHONE ? `<h2>Telefon uygulaması</h2><p>Ana ekrana eklenen, tam ekran açılan ve internetsiz çalışan sürüm: <a href="${YDS_PHONE.url}" target="_blank" rel="noopener">${YDS_PHONE.url.replace('https://', '')}</a></p><p><b>Ana ekrana Claude’daki bu sayfayı değil, yukarıdaki adresi ekle.</b> Bu sayfa eklenirse Claude’un kep simgesi çıkar.</p><ol class="steps"><li>Aşağıdaki düğmeyle aktarım kodunu kopyala.</li><li>Safari’yi aç, yukarıdaki adresi yaz, Paylaş’tan Ana Ekrana Ekle.</li><li>Uygulamayı ana ekrandan aç, “Kodu yapıştır”a dokun.</li></ol><div class="row"><button class="b1" data-a="handover">Aktarım kodunu kopyala</button></div><p class="dim">Kodda ilerlemen ve soruları açan anahtar var. Kimseyle paylaşma.</p>` : '';
async function copyLate(make) { // Safari only allows a copy that starts inside the tap itself
  try { if (navigator.clipboard && window.ClipboardItem) { await navigator.clipboard.write([new ClipboardItem({ 'text/plain': make().then(t => new Blob([t], { type: 'text/plain' })) })]); return true; } } catch (e) {}
  try { await navigator.clipboard.writeText(await make()); return true; } catch (e) { return false; }
}
const showCode = async t => { sheet(`<h2>Elle kopyala</h2><p>Metnin tamamını seçip kopyala.</p><textarea id="cd" rows="5" readonly></textarea><div class="row"><button class="b2" data-a="close">Kapat</button></div>`); $('#cd').value = t; $('#cd').select(); };
act.handover = async () => { const mk = () => pack(YDS_PHONE.key); if (await copyLate(mk)) { buzz(); toast('Kod kopyalandı'); } else showCode(await mk()); };
// a computer: its share window has no "save", so the backup is simply downloaded
const onPC = () => !/iPhone|iPad|iPod|Android/.test(navigator.userAgent) && !(/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
act.bkup = async () => { const t = await pack(KEYS.raw), f = new File([t], `yds-yedek-${dayKey()}.txt`, { type: 'text/plain' }); try { if (onPC()) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Yedek dosyası indirildi: İndirilenler klasöründe'); } else if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f] }); else if (!await copyLate(async () => t)) return showCode(t); else toast('Yedek kodu kopyalandı'); pref('bk', dayKey()), pref('bkn', N.ev.length); settings(); } catch (e) { if (e.name !== 'AbortError') showCode(t); } };
act.bkin = () => { sheet(`<h2>Yedekten yükle</h2><p>Yedekteki ilerleme buradakiyle birleştirilir, hiçbir şey silinmez.</p><label class="b1 file">Yedek dosyasını seç<input type="file" id="bf" accept=".txt,text/plain"></label><div class="row"><button class="b2" data-a="paste">Kodu yapıştır</button><button class="b2" data-a="close">Vazgeç</button></div>`); $('#bf').onchange = async e => { const f = e.target.files[0]; if (f) useCode(await f.text()); }; };
export const KEYS = { raw: null, unlock: null };
async function useCode(t) { let o; try { o = await unpack(t); } catch (e) { return toast('Bu geçerli bir kod değil'); } if (SITE && !KEYS.raw) { let ok; try { ok = await KEYS.unlock(o.k); } catch (e) { return toast('Bağlantı kurulamadı, yeniden dene'); } if (!ok) return toast('Kodun anahtarı uymuyor'); } closeSheet(); if (SITE && !WORDS.length && worked(o.s)) return askStart(o); take(o); buzz(2); if (SITE && !WORDS.length) { pref('logo', '3'); return begin(); } toast('İlerlemen yüklendi'); go('bugun'); }
// A new install may carry the old progress on or leave it behind: the code is needed either way, it is what opens the questions.
let HELD = null;
function askStart(o) { HELD = o; const s = o.s, n = x => Object.keys(x || {}).length; sheet(`<h2>Nasıl başlamak istersin?</h2><p>Kodda eski ilerlemen var: ${n(s.box)} kelime, ${n(s.er)} yanlış, ${(s.notes || []).length} not.</p><div class="row st2"><button class="b1" data-a="keep">İlerlememi getir</button><button class="b2" data-a="fresh">Sıfırdan başla</button></div><p class="dim">Sıfırdan başlarsan sınav tarihin, hedefin ve görünümün kalır. Eski ilerleme telefonda saklanır; Ayarlar’dan geri getirebilirsin.</p>`); }
const opened = () => { HELD = null; closeSheet(); buzz(2); pref('logo', '3'); return begin(); };
act.keep = () => { if (!HELD) return; take(HELD); return opened(); };
act.fresh = () => { if (!HELD) return; startOver(HELD.s); return opened(); };
act.sifirla = () => sheet(`<h2>Sıfırdan başla</h2><p>Çözdüğün sorular, kelime ilerlemen, yanlışların, notların ve denemelerin <b>silinir</b>. Sınav tarihin, hedefin ve görünümün kalır.</p><p class="dim">Bir kopyası telefonda saklanır, buradan geri getirebilirsin. Daha önce sıfırladıysan eski kopyanın yerine bu yazılır.</p><div class="row"><button class="b1" data-a="sifirlaEvet">Evet, sıfırla</button><button class="b2" data-a="close">Vazgeç</button></div>`);
act.sifirlaEvet = () => { closeSheet(); try { startOver(); } catch (e) { return toast('Kopya saklanamadı, hiçbir şey silinmedi'); } toast('Sıfırdan başladın'); go('bugun'); };
act.gerial = () => { try { bringBack(); } catch (e) { return toast('Geri getirilemedi'); } toast('Eski ilerlemen geri geldi'); go('bugun'); };
act.paste = async () => { let t = ''; try { t = await navigator.clipboard.readText(); } catch (e) {} if (t.includes('YDS2.')) return useCode(t); sheet(`<h2>Kodu yapıştır</h2><p>${t ? 'Panodaki metin aktarım kodu değil. ' : ''}Kutuya basılı tut ve Yapıştır’a dokun.</p><textarea id="cd" rows="4" aria-label="Aktarım kodu"></textarea><div class="row"><button class="b1" data-a="codeok">Devam et</button><button class="b2" data-a="close">Vazgeç</button></div>`); $('#cd').focus(); };
act.codeok = () => useCode($('#cd').value);
const brand = '<svg class="mark" viewBox="20 90 930 880" aria-hidden="true"><path d="M34 884L300 512c17-24 49-24 66 0L640 884z" fill="#d26a93"/><path d="M94 884L474 338c19-28 57-28 76 0L930 884c21 30 0 70-37 70H131c-37 0-58-40-37-70z" fill="#ffd6e4"/><path d="M512 320c15 0 29 7 38 20l138 198-78 46-62-56-62 70-68-62-60 34 116-230c9-13 23-20 38-20z" fill="#fff"/><path d="M512 352V128" stroke="#fff" stroke-width="34" stroke-linecap="round"/><path d="M528 122h186c17 0 26 20 15 33l-42 50 42 50c11 13 2 33-15 33H528z" fill="#ffd166"/></svg>';
// The phone never changes the picture of an app that is already on its screen, and deleting that app deletes the progress.
// So the new picture is added beside the old one, the progress is carried over, and only then the old one goes.
const HOME = 'https://tusnotasi.github.io/yds-quest/';
function logoNudge() { return SITE && standalone() && pref('logo') !== '3' ? `<button class="lgn" data-a="logo"><img src="i/zirve-192.png" width="54" height="54" alt=""><span><b>Yeni logo hazır</b><small>Ana ekranına 2 dakikada ekle</small></span>${ic('next')}</button>` : ''; }
act.logo = () => sheet(`<div class="lgh"><img src="i/zirve-192.png" width="84" height="84" alt="Yeni logo"><div><h2>Yeni logoya geç</h2><p class="dim">iPhone eski simgeyi kendisi değiştirmez. İlerlemeni kaybetmeden böyle geçersin:</p></div></div><ol class="lgs"><li><b>Adresi kopyala</b>, Safari’yi aç, yapıştır ve git.<button class="b2 sm" data-a="lgadr">Adresi kopyala</button></li><li>Safari’de sayfayı bir kez <b>yenile</b>. <b>Paylaş</b>, sonra <b>Ana Ekrana Ekle</b>. Resimde dağı görünce ekle.</li><li>Buraya dön ve <b>ilerleme kodunu kopyala</b>.<button class="b1 sm" data-a="lgcode">Kodu kopyala</button></li><li>Yeni simgeyi aç, <b>Kodu yapıştır</b>’a dokun.</li><li>İlerlemeni orada <b>gör</b>, Ayarlar’dan bir <b>yedek al</b>, sonra eski simgeyi sil.</li></ol><p class="lgw">Eski simgeyi en son sil. Önce silersen ilerlemen de silinir.</p><div class="row"><button class="b2" data-a="close">Kapat</button><button class="b2" data-a="lgno">Eskisi kalsın</button></div>`, 'big');
act.lgadr = async () => { await copyLate(async () => HOME) ? toast('Adres kopyalandı') : showCode(HOME); }; act.lgcode = async () => { const mk = () => pack(KEYS.raw); if (await copyLate(mk)) { buzz(); toast('Kod kopyalandı. Şimdi yeni simgeyi aç.'); } else showCode(await mk()); };
act.lgno = () => { pref('logo', '3'); closeSheet(); go(page); };
const SHARE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>', PLUS = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM12 8v8M8 12h8"/></svg>';
export function welcome() {
  const ios = /iPhone|iPad/.test(navigator.userAgent);
  if (!standalone() && ios && !act.stayed) { act.stay = () => { act.stayed = 1; welcome(); }; return paint(`<main class="gatebox">${brand}<h1>Ana ekranına ekle</h1><p>Uygulama tam ekran açılır, internetsiz de çalışır.</p><ol class="steps"><li>Safari’de Paylaş ${SHARE} simgesine dokun. Görünmüyorsa adresin yanındaki menüdedir.</li><li>Listeden “Ana Ekrana Ekle” ${PLUS} seçeneğini seç.</li><li><b>“Web Uygulaması Olarak Aç” yeşil olsun</b>, sonra sağ üstte Ekle’ye dokun.</li><li>Uygulamayı ana ekrandan aç.</li></ol><p class="gn">Simgeye dokununca yine bu sayfa çıkıyorsa o anahtar kapalı eklenmiş: simgeyi silip yeniden ekle.</p><p><button class="lnk" data-a="stay">Tarayıcıda devam et</button></p></main>`, 'gate'); }
  paint(`<main class="gatebox">${brand}<h1>Tek adım kaldı</h1><p>Kodu Claude’daki <b>YDS Quest 2</b> sayfasından al: ayar simgesi, sonra <b>Aktarım kodunu kopyala</b>. Eski uygulaman duruyorsa oradaki “Yeni logo hazır” da aynı kodu verir.</p><button class="cta" data-a="paste"><span><b>Kodu yapıştır</b><small>Kelimelerin, notların ve yanlışların gelir</small></span>${ic('next')}</button><p><button class="lnk" data-a="bkin">Yedek dosyam var</button></p><p class="cav">Bunu yalnızca bir kez yapacaksın.</p></main>`, 'gate');
}

// ---- start
onRemote(k => { if (document.body.classList.contains('home') && (k === 'data' || page === 'ayarlar') && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { if (k === 'data') N.plan = N.plan && N.plan.d === dayKey() ? N.plan : null; route(); } });
export function failed() { act.again = () => location.reload(); paint(`<main class="gatebox">${brand}<h1>Sorular açılamadı</h1><p>İlerlemen duruyor, silinen bir şey yok. İnternetini kontrol edip yeniden dene.</p><button class="cta" data-a="again"><span><b>Yeniden dene</b></span>${ic('next')}</button></main>`, 'gate'); }
export async function begin() {
  let had = boot(); if (!had && SITE) had = await rescue();
  const ready = loadCore().then(() => loadStories().catch(() => {})) /* the plan offers the story, the word page shows it */, cloud = SITE ? Promise.resolve() : connect();
  try { await ready; } catch (e) { console.error(e); return failed(); }
  if (!had) await Promise.race([cloud, new Promise(r => setTimeout(r, 6000))]);
  own(); if (pref('med') == null) setTimeout(() => loadBank().then(medalCheck).catch(() => {}), 2500); const h = location.hash.slice(1); if (/^(bugun|calis|kelime|denemeler|gelisim|ayarlar)/.test(h)) page = h; route();
}
// Words saved in the first version join the review list.
function own() { if (!N.oldWords || !WORDS.length) return; let c = 0; for (const [w, m] of N.oldWords) { const x = WORDS.find(y => y.w.toLowerCase() === String(w).toLowerCase()); if (x) { N.star[x.id] = 1; if (N.box[x.id] == null) { N.box[x.id] = 0; N.due[x.id] = dayNo(); } } else if (w && m && !N.own[w]) N.own[String(w).toLowerCase()] = { m, box: 0, due: dayNo() + (c++ / 10 | 0), at: 1 }; } delete N.oldWords; save(); }
onRemote(k => k === 'data' && own());
// A day can turn over while the app sits in the background.
let seenDay = dayKey(); addEventListener('visibilitychange', () => { if (!document.hidden && dayKey() !== seenDay) { seenDay = dayKey(); if (document.body.classList.contains('home') && page === 'bugun') route(); } });
if (!SITE) begin();
export { setReader };
