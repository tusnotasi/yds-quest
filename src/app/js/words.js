// Vocabulary: spaced repetition with recall first, meaning second.
import { partsHTML, mineHTML } from './parca.js';
import { N, save, dayKey, dayNo, tick } from './store.js';
import { WORDS, GUIDE, wordsDue, wordsNew, wordDay, grade, learnt, loadExs, EXS, lookup, STEP, LEVEL, advanced, worth, farAway } from './data.js';
import { $, esc, ic, act, paint as plain, toast, speak, buzz, bar, barMark, goBtn, linger, cardTap, pref, ring, burst, combo, liftCard, fin, planDone , tone} from './ui.js';
const paint = (...a) => { plain(...a); document.body.dataset.sec = 'voc'; }; // the colour of these pages
import { secArt } from './art.js';
import { mapHTML, top as mapped } from './vmap.js';
import { getHalf, saveHalf, dropHalf } from './half.js';
let W = null;
const mixed = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
// what the card says of this word's past, so that a word studied yesterday does not look new
function past(w) {
  if (w.own) return '';
  const h = N.wh[w.id], t = dayNo();
  if (!h) return N.box[w.id] == null ? 'İlk kez' : 'Daha önce çalıştın';
  if (h[1] === t) return 'Bugün gördün';
  return `${h[0] + 1}. gün · ${t - h[1] === 1 ? 'dün' : `${t - h[1]} gün önce`} ${h[2] === 2 ? 'tanıştın' : h[2] ? 'bildin' : 'bilemedin'}`;
}
const pastHTML = w => { const s = past(w); return s ? `<p class="wgec">${s}</p>` : ''; };
// on a test card it stands in the top line, where it costs no room: the whole answer has to fit one screen
const topNote = w => { const s = past(w); return s && s !== 'İlk kez' ? `<span class="wgec">${s}</span>` : w.p ? `<span>${w.p} sınavda geçti${w.d ? ', ' + LEVEL[w.d].toLocaleLowerCase('tr') : ''}</span>` : s ? `<span class="wgec">${s}</span>` : ''; };
// missed on two days running: shown again before it is asked
const slipping = c => !c.intro && !c.again && !c.taught && !c.w.own && N.box[c.w.id] === 0 && (N.wh[c.w.id] ? N.wh[c.w.id][3] >= 2 && N.wh[c.w.id][1] < dayNo() : (N.lp[c.w.id] || 0) >= 2);
const exOf = w => w.own ? null : EXS && EXS[w.i];
// A round of one's own: words of the chosen difficulty; those that are due first, then those being learnt, then new ones.
function pick(n, lvl) {
  const ok = w => !lvl || w.d === lvl, due = wordsDue().filter(w => !w.own ? ok(w) : !lvl), has = new Set(due.map(w => w.id)), mix = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const on = mix(WORDS.filter(w => ok(w) && N.box[w.id] != null && N.box[w.id] < 4 && !N.kn[w.id] && !has.has(w.id))), fresh = wordsNew().filter(w => ok(w) && w.p), rest = wordsNew().filter(w => ok(w) && !w.p);
  return [...due.map(w => ({ w })), ...on.map(w => ({ w, free: 1 })), ...fresh.map(w => ({ w, intro: 1 })), ...rest.map(w => ({ w, intro: 1 }))].slice(0, n);
}
// where a word round stands, saved with every answer; it goes on the same day, the day's plan being made anew each morning
const TITLE = { mix: 'Günün kelimeleri', due: 'Kelime tekrarı', new: 'Yeni kelimeler', pick: 'Kendi kelime turun' };
const wid = w => w.own ? 'own:' + w.w : w.id;
// The count says the words of the round, as the plan did; a word that comes back within it is said apart, not added on.
function count_of() {
  const first = W.q.filter(c => !c.again).length, at = W.q.slice(0, W.i + 1).filter(c => !c.again).length, back = W.q.slice(W.i).filter(c => c.again).length;
  return `${at} / ${first}${back ? `<small>+${back} tekrar</small>` : ''}`;
}
function keepW(next) {
  if (!W) return; const k = 'w:' + W.kind; if (next >= W.q.length) { if (W.key && N.plan) { N.plan.done[W.key] = 1; save(); } return dropHalf(k); }
  saveHalf(k, TITLE[W.kind], next, W.q.length, { q: W.q.map(c => [wid(c.w), c.intro || 0, c.again || 0, c.free || 0, c.r ?? null, c.taught || 0]), ok: W.ok, rev: W.rev, seen: W.seen, n0: W.n, bad: W.bad.map(wid), got: W.got.map(wid), up: (W.up || []).map(x => [wid(x.w), x.from]), key: W.key || null, num: W.num, lvl: W.lvl, day: dayKey() });
}
function takeUp(kind, onDone, key, n, lvl) {
  const h = getHalf('w:' + kind); if (!h) return false; const s = h.s;
  if (s.day !== dayKey() || (kind === 'pick' && (s.num !== n || s.lvl !== lvl))) return false;
  const by = new Map(WORDS.map(w => [w.id, w])), word = id => id.startsWith('own:') ? (N.own[id.slice(4)] ? { id, w: id.slice(4), m: N.own[id.slice(4)].m, rank: 40, own: 1 } : null) : by.get(id);
  const q = s.q.map(([id, intro, again, free, r, taught]) => { const w = word(id); return w && { w, ...(intro ? { intro } : {}), ...(again ? { again } : {}), ...(free ? { free } : {}), ...(r != null ? { r } : {}), ...(taught ? { taught } : {}) }; });
  if (!q.every(Boolean) || h.n >= q.length) { dropHalf('w:' + kind); return false; }
  // answered in another round since: a right answer changes nothing now, and it is not introduced a second time
  const rest = q.slice(h.n).filter(c => !(c.intro && (N.box[c.w.id] != null || N.kn[c.w.id])));
  for (const c of rest) if (!c.intro && !c.again && dueOf(c.w) > 0) c.free = 1;
  q.length = h.n; q.push(...rest); if (h.n >= q.length) { dropHalf('w:' + kind); return false; }
  W = { kind, q, i: h.n, ok: s.ok, rev: s.rev, seen: s.seen, n: s.n0, bad: s.bad.map(word).filter(Boolean), got: s.got.map(word).filter(Boolean), up: (s.up || []).map(([id, from]) => ({ w: word(id), from })).filter(x => x.w), onDone, key: key || s.key || undefined, num: s.num, lvl: s.lvl }; draw(); toast(`Kaldığın yerden: ${W.i + 1} / ${q.length}`); return true;
}
export async function review(kind, onDone, key, n, lvl) {
  await loadExs().catch(() => {}); if (takeUp(kind, onDone, key, n, lvl)) return; const due = wordsDue(), nw = wordsNew(), wd = wordDay();
  const q = kind === 'pick' ? pick(n, lvl) : kind === 'new' ? nw.slice(0, wd.fresh || Math.min(5, N.newPerDay)).map(w => ({ w, intro: 1 })) : kind === 'due' ? mixed(due.slice(0, wd.rev || 10)).map(w => ({ w })) /* the day is done: ten more if asked for */ : [...mixed(due.slice(0, wd.rev)).map(w => ({ w })), ...nw.slice(0, wd.fresh).map(w => ({ w, intro: 1 }))];
  if (!q.length) return toast('Bugün için kelime kalmadı'); W = { kind, q, i: 0, ok: 0, rev: 0, seen: 0, bad: [], got: [], onDone, key, n: q.length, num: n, lvl }; draw();
}
const hl = (s, w) => { let h = esc(s); const b = w.toLowerCase().replace(/[^a-z ]/g, '').slice(0, Math.max(4, w.length - 2)); return h.replace(new RegExp('\\b(' + b + '[a-z]*)', 'i'), '<b>$1</b>'); };
// ---- testing: five choices instead of "I knew it". New words are recognised first, later recalled inside their sentence.
const GEN = /^(etmek|olmak|almak|vermek|yapmak|getirmek|olan|olarak|için|gibi|daha|çok|bir|büyük|şey)$/;
const toks = m => m.toLocaleLowerCase('tr').replace(/\([^)]*\)/g, ' ').split(/[^a-zçğıöşüâîû]+/).filter(t => t.length > 3 && !GEN.test(t)).map(t => t.slice(0, 5));
const kindOf = w => w.k || (/m[ae]k(?![a-zçğıöşü])/.test(w.m) ? 'v' : 'n'); // own words have no class
export const brief = m => { const p = m.split(';').map(x => x.trim()); let s = p[0]; if (p[1] && (s + '; ' + p[1]).length < 44) s += '; ' + p[1]; return s; };
// Two meanings that share a word, or belong to the same Turkish synonym group, never stand side by side.
const hit = (a, b) => a.some(x => b.some(y => x.length > 3 && y.length > 3 && (x.startsWith(y) || y.startsWith(x))));
// Turkish neighbours that would make a second option look right as well.
const NEAR = ['iyileştirmek geliştirmek güçlendirmek onarmak artırmak', 'göstermek kanıtlamak ortaya açığa belirtmek vurgulamak', 'azaltmak hafifletmek zayıflatmak kısıtlamak sınırlamak', 'engellemek önlemek durdurmak aksatmak zorlaştırmak', 'neden açmak başlatmak harekete tetiklemek', 'bozmak zarar yıkmak yok kötüleştirmek', 'önemli temel başlıca vazgeçilmez hayati yaşamsal gerekli', 'açık belirgin belli kesin apaçık', 'geniş yaygın kapsamlı büyük devasa', 'sürekli kalıcı düzenli değişmez kronik', 'elde kazanmak ulaşmak edinmek', 'artmak büyümek çoğalmak yayılmak genişlemek', 'değişmek dönüştürmek uyarlamak', 'sorun zorluk sıkıntı engel', 'sonuç etki', 'özellik nitelik', 'olağan sıradan alışılmış tipik', 'garip tuhaf sıra dışı alışılmadık', 'zeki kurnaz akıllı', 'eski modası eskimiş', 'karışık karmaşık dağınık', 'yanlış hatalı yanılgı', 'üzgün kederli hüzünlü', 'sert acımasız katı', 'incelemek araştırmak değerlendirmek', 'düşünmek saymak görmek kabul', 'ileri iddia savunmak'];
let TG = null; const groups = t => { if (!TG) TG = [...GUIDE.syn.map(([n]) => n.replace(/\//g, ',')), ...NEAR].map(toks); return TG.map((g, i) => hit(g, t) ? i : -1).filter(i => i >= 0); };
let SYNS = null; const synOf = w => { if (!SYNS) { SYNS = new Map(); GUIDE.syn.forEach(([, g]) => g.forEach(x => { if (!SYNS.has(x)) SYNS.set(x, new Set()); g.forEach(y => SYNS.get(x).add(y)); })); } return SYNS.get(w) || new Set(); };
// Can this word stand beside the others without a second right answer?
export function apart(w, l) { const t = toks(w.m), g = groups(t), syn = synOf(w.w.toLowerCase()); return t.length > 0 && l.every(x => { const u = toks(x.m); return !hit(t, u) && !syn.has(x.w) && !groups(u).some(k => g.includes(k)); }); }
export function wrongs(w) {
  const k = kindOf(w), used = toks(w.m), tg = new Set(groups(used)), syn = synOf(w.w.toLowerCase()), r = w.rank == null ? 30 : w.rank, out = [];
  const near = WORDS.filter(x => x.w !== w.w && !syn.has(x.w) && kindOf(x) === k).map(x => [Math.abs((x.rank || 0) - r) + Math.random() * 14, x]).sort((a, b) => a[0] - b[0]);
  for (const [, x] of near) { const t = toks(x.m); if (!t.length || hit(t, used) || x.w.slice(0, 5) === w.w.slice(0, 5) || groups(t).some(g => tg.has(g))) continue; used.push(...t); out.push(x); if (out.length === 4) break; } return out;
}
export const formRe = w => { w = w.toLowerCase(); const e = /e$/.test(w), y = /[^aeiou]y$/.test(w), b = w.slice(0, -1), last = w.slice(-1), f = [w, w + 's', w + 'es', w + 'ed', w + 'ing', w + 'ly', ...(e ? [w + 'd', b + 'ing'] : []), ...(y ? [b + 'ies', b + 'ied', b + 'ily'] : []), ...(/[aeiou][bdglmnprt]$/.test(w) ? [w + last + 'ed', w + last + 'ing'] : [])]; return new RegExp('(?<![\\w-])(' + f.sort((a, c) => c.length - a.length).join('|') + ')(?![\\w-])', 'gi'); };
function setTest(c) {
  const w = c.w, x = exOf(w), can = x && x[0] && !/ /.test(w.w) && formRe(w.w).test(x[0]), l = [w, ...wrongs(w)].map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  c.t = can && !c.again && (N.box[w.id] || 0) >= 2 ? 'en' : 'tr'; c.o = l; return l.length === 5;
}
// How far a word has come: four steps, and it counts as learnt on the last one.
const boxOf = w => w.own ? (N.own[w.w] || {}).box || 0 : N.box[w.id] || 0, dueOf = w => (w.own ? (N.own[w.w] || {}).due : N.due[w.id]) - dayNo();
const steps = (b, was) => `<span class="lv wl4" role="img" aria-label="4 basamağın ${Math.min(4, b)} tanesi">${[1, 2, 3, 4].map(i => `<i class="${i <= b ? 'f' : ''} ${was != null && i === b && b > was ? 'up' : ''}"></i>`).join('')}</span>`;
const inDays = n => n <= 1 ? 'yarın yeniden' : `${n} gün sonra yeniden`;
const hear = w => { if (pref('oto') === '1') speak(w); };
function drawTest(c) {
  const w = c.w, x = exOf(w), en = c.t === 'en', gap = '<mark class="gap now">&nbsp;</mark>'; W.lock = false; clearTimeout(W.tm);
  paint(`${bar('wexit', W.q, W.i, 'voc', count_of())}
<main class="drill wt"><div class="dtop" data-n="${Math.min(2, W.q.length - W.i - 1)}"><p class="src"><b>${c.again ? 'Yeniden' : en ? 'Cümleyi tamamla' : 'Anlamı hangisi?'}</b>${topNote(w)}</p>${en ? `<p class="dq en${x[0].length > 90 ? ' lg' : ''}" id="wq" lang="en">${esc(x[0]).replace(formRe(w.w), gap)}</p><p class="dm">${esc(brief(w.m))}</p>` : `<h1 lang="en">${esc(w.w)}</h1><button class="say" data-a="say|${esc(w.w)}" aria-label="Dinle">${ic('sound')}</button>${x && x[0] ? `<p class="exs en" lang="en">${hl(x[0], w.w)}</p>` : ''}`}<div id="wm"></div><div id="wl4">${steps(boxOf(w))}<span></span></div></div><div class="dopts bag" id="dopts">${c.o.map((o, i) => `<button data-a="wpick|${i}" lang="${en ? 'en' : 'tr'}">${esc(en ? o.w : brief(o.m))}</button>`).join('')}</div><div id="dgo"><button class="b2 go" data-a="wpick|-1">Bilmiyorum</button></div></main>`, 'run', 'next'); if (!en) hear(w.w);
}
act.wpick = i => {
  if (!W || W.lock) return; W.lock = true; const c = W.q[W.i], w = c.w, x = exOf(w), en = c.t === 'en', ok = +i >= 0 && c.o[+i] === w; buzz(ok ? 1 : 2); combo(ok); c.r = ok ? 1 : 0; barMark(W.i, ok);
  document.querySelectorAll('#dopts button').forEach((b, j) => { b.disabled = true; b.className = c.o[j] === w ? 'ok' : j === +i ? 'no' : ''; if (!ok) b.insertAdjacentHTML('beforeend', ` <small lang="${en ? 'tr' : 'en'}">${esc(en ? brief(c.o[j].m) : c.o[j].w)}</small>`); });
  if (en) $('.dm').remove(); if (en) $('#wq').innerHTML = esc(x[0]).replace(formRe(w.w), '<b class="fill">$1</b>');
  $('#wm').innerHTML = `<p class="wm">${en ? `<b lang="en">${esc(w.w)}</b> ` : ''}${esc(w.m)}</p>${mineHTML(w.id)}${partsHTML(w.w)}${x && x[1] ? `<p class="dim">${esc(x[1])}</p>` : ''}`;
  $('.wt .dtop').classList.add('wans');
  const was = boxOf(w); mark(ok ? 2 : 0); const b = boxOf(w), got = was < 4 && b >= 4 && !c.far; if (got) W.got.push(w);
  $('#wl4').innerHTML = `${steps(b, was)}<span class="${got ? 'got' : ''}">${c.far ? 'Orta seviye, biliyorsun: 3 hafta sonra' : `${got ? 'Öğrenildi! ' : ''}${inDays(dueOf(w))}`}</span>`; if (en) hear(w.w); if (got) tone(3);
  const ms = linger(got ? 1900 : 1300); if (ok && ms) W.tm = setTimeout(() => { if ($('#dgo')) act.wnext(); }, ms); cardTap(act.wnext, () => clearTimeout(W.tm)); $('#dgo').innerHTML = goBtn('wnext', ok, ms); oneScreen();
};
// a long word with its parts can push the choices off the screen: then the least needed gives way, only on that card
function oneScreen() { const d = $('.wt .dtop'); for (const c of ['wf1', 'wf2']) if (d && document.documentElement.scrollHeight > innerHeight + 1) d.classList.add(c); }
act.wnext = () => { if (!W || !W.lock) return; clearTimeout(W.tm); W.lock = false; step(); };
function draw() {
  const c = W.q[W.i], w = c.w; if (slipping(c)) return remind(c);
  if (!c.intro && pref('wmode') !== 'kart' && setTest(c)) return drawTest(c);
  const x = exOf(w), show = c.intro || c.open;
  paint(`${bar('wexit', W.q, W.i, 'voc', count_of())}
<main class="card"><p class="src"><b>${c.intro ? 'Yeni kelime' : c.again ? 'Yeniden' : 'Tekrar'}</b>${w.p ? ` 19 YDS sınavının ${w.p} tanesinde geçti` : ''}</p><h1 lang="en">${esc(w.w)} <button class="rb" data-a="say|${esc(w.w)}" aria-label="Dinle">${ic('sound')}</button></h1>${pastHTML(w)}${x && x[0] ? `<p class="exs" lang="en">${hl(x[0], w.w)}</p>` : ''}${show ? `<div class="mean"><p>${esc(w.m)}</p></div>${mineHTML(w.id)}${partsHTML(w.w)}${x && x[1] ? `<p class="dim">${esc(x[1])}</p>` : ''}${x && x[2] ? `<div class="real"><p lang="en">${hl(x[2], w.w)}</p><small>${esc(x[3])}</small></div>` : ''}` : ''}</main>
<footer class="wnav">${c.intro ? '<button class="b2" data-a="wknow">Zaten biliyorum</button><button class="b1" data-a="wlearn">Öğrenmeye başla</button>' : show ? '<button class="b2 no" data-a="wg|0">Bilemedim</button><button class="b2" data-a="wg|1">Zorlandım</button><button class="b1" data-a="wg|2">Bildim</button>' : '<button class="b1" data-a="wopen">Anlamı göster</button>'}</footer>`, 'run', c.open ? 'flip' : 'next');
  drag(c, show);
  const f = $('.wnav .b1'); f && f.focus({ preventScroll: true });
}
// A word that keeps slipping is taught again first and asked a few cards later.
function remind(c) {
  const w = c.w, x = exOf(w);
  paint(`${bar('wexit', W.q, W.i, 'voc', count_of())}
<main class="card"><p class="src"><b>Bir daha tanış</b> Bunu üst üste bilemedin; sormadan önce göstereyim</p><h1 lang="en">${esc(w.w)} <button class="rb" data-a="say|${esc(w.w)}" aria-label="Dinle">${ic('sound')}</button></h1>${pastHTML(w)}<div class="mean"><p>${esc(w.m)}</p></div>${mineHTML(w.id)}${partsHTML(w.w)}${x && x[0] ? `<p class="exs" lang="en">${hl(x[0], w.w)}</p>` : ''}${x && x[1] ? `<p class="dim">${esc(x[1])}</p>` : ''}
<footer class="wnav"><button class="b1" data-a="wremind">Tamam, birazdan sor</button></footer></main>`, 'run', 'next');
  hear(w);
}
act.wremind = () => { if (!W) return; const c = W.q[W.i]; if (!c || c.taught) return; c.taught = 1; W.q.splice(W.i, 1); W.q.splice(Math.min(W.q.length, W.i + 3), 0, c); keepW(W.i); draw(); };
// Tap the card to turn it; then throw it right (knew it) or left (did not).
function drag(c, show) {
  const el = $('.card'); let x0 = null, y0, dx = 0, on = false;
  el.onclick = e => { if (!show && !e.target.closest('button')) act.wopen(); };
  if (c.intro) return;
  if (!show) { // a closed card answers to a swipe as well: it opens
    el.ontouchstart = e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; on = false; };
    el.ontouchmove = e => { if (x0 == null) return; const x = Math.abs(e.touches[0].clientX - x0), y = Math.abs(e.touches[0].clientY - y0); if (!on && x < 12 && y < 12) return; if (!on && y > x) { x0 = null; return; } on = true; e.preventDefault(); dx = x; };
    el.ontouchend = e => { const go = x0 != null && on && dx > 50; x0 = null; if (go) { e.preventDefault(); act.wopen(); } }; return;
  }
  el.ontouchstart = e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; on = false; el.style.transition = 'none'; };
  el.ontouchmove = e => { if (x0 == null) return; dx = e.touches[0].clientX - x0; if (!on && Math.abs(dx) < 12) return; if (!on && Math.abs(e.touches[0].clientY - y0) > Math.abs(dx)) { x0 = null; return; } on = true; e.preventDefault(); el.style.transform = `translateX(${dx}px) rotate(${dx / 28}deg)`; el.dataset.go = dx > 80 ? 'yes' : dx < -80 ? 'no' : ''; };
  el.ontouchend = () => { if (x0 == null || !on) { x0 = null; return; } x0 = null; el.style.transition = 'transform .22s ease-out'; if (Math.abs(dx) > 80) { el.style.transition = 'none'; act.wg(dx > 0 ? 2 : 0); } else { el.style.transform = ''; el.dataset.go = ''; } };
}
const step = () => { W.i++; if (W.i < W.q.length) draw(); else end(); };
const count = (as = 'r') => { tick(as); /* before the day's total: the first count takes that over */ const k = dayKey(), d = N.days[k] = N.days[k] || [0, 0, 0, 0]; d[3]++; W.seen++; save(); };
act.wopen = () => { buzz(); W.q[W.i].open = 1; draw(); };
const mark = g => { const c = W.q[W.i], from = boxOf(c.w); if ((!c.again && !(c.free && g)) || g === 0) grade(c.w.id, g); c.far = 0; if (g === 2 && advanced() && !c.w.own && c.w.d < 3 && !c.again && !c.free && boxOf(c.w) < 4) { farAway(c.w.id); c.far = 1; } /* a middle-level word known at once is not worth coming back to soon */ if (boxOf(c.w) > from && boxOf(c.w) < 4) (W.up = W.up || []).push({ w: c.w, from }); /* before its day, a right answer changes nothing */ if (!c.again) { count(); W.rev++; if (g) W.ok++; else W.bad.push(c.w); } if (g === 0 && !(c.again > 2)) W.q.splice(Math.min(W.q.length, W.i + 5), 0, { w: c.w, again: (c.again || 0) + 1 }); save(); keepW(W.i + 1); };
act.wg = g => { g = +g; W.q[W.i].r = g ? 1 : 0; buzz(g ? 1 : 2); const c = W.q[W.i], w = c.w, was = boxOf(w); mark(g); if (was < 4 && boxOf(w) >= 4 && !c.far) { W.got.push(w); tone(3); } const go = liftCard($('.card')); step(); go(g ? 1 : -1); };
act.wlearn = () => { const c = W.q[W.i]; c.r = 1; grade(c.w.id, 0); const h = N.wh[c.w.id]; if (h && h[0] === 1) { h[2] = 2; h[3] = 0; } /* met, not missed */ W.q.splice(Math.min(W.q.length, W.i + 4), 0, { w: c.w, again: 1 }); count('f'); keepW(W.i + 1); step(); };
act.wknow = () => { W.q[W.i].r = 1; N.kn[W.q[W.i].w.id] = 1; count(); keepW(W.i + 1); step(); };
act.wexit = () => { clearTimeout(W.tm); const d = W.onDone; W = null; d(); };
// words that climbed a step today: not learnt yet, and this is what learning them looks like
const upRow = x => `<li><b lang="en">${esc(x.w.w)}</b><span>${esc(brief(x.w.m))}</span>${steps(boxOf(x.w), x.from)}<small>${inDays(dueOf(x.w))}</small></li>`;
const upHTML = l => l.length ? `<h2>Bir basamak çıkanlar <small>${l.length}</small></h2><p class="dim">Dört basamakta bir kelime öğrenilmiş sayılır; her basamakta daha seyrek gelir.</p><ul class="kzl">${l.slice(0, 12).map(upRow).join('')}</ul>${l.length > 12 ? `<details class="kzm"><summary>${l.length - 12} kelime daha</summary><ul class="kzl">${l.slice(12).map(upRow).join('')}</ul></details>` : ''}` : '';
function end() {
  const w = W; W = null; dropHalf('w:' + w.kind); if (w.key && N.plan) { N.plan.done[w.key] = 1; save(); } const all = planDone(w.key), p = w.rev ? w.ok / w.rev : 1;
  paint(`<main class="end"><header class="hd ar">${secArt('voc')}${all || p >= .9 ? burst() : ''}<p class="kick">Kelime</p>${w.rev ? ring(p, '%' + Math.round(p * 100), `data-up="${Math.round(p * 100)}" data-pre="%"`) : ring(1, ic('check'))}<h1>${w.seen} kelime tamam</h1><p class="lead">${all ? 'Bugünün planı da bitti. ' : ''}${w.bad.length ? `${w.bad.length} tanesi yarın yeniden gelecek.` : 'Bildiklerin aralıkları uzayarak geri gelecek.'}</p></header><div class="page">${w.got.length ? `<h2>Bugün öğrendiklerin <small>${w.got.length}</small></h2><ul class="wl gt">${w.got.map(b => `<li><b lang="en">${esc(b.w)}</b><span>${esc(brief(b.m))}</span></li>`).join('')}</ul>` : ''}${upHTML(w.up || [])}${w.bad.length ? `<h2>Yarın tekrar</h2><ul class="wl">${w.bad.map(b => `<li><b lang="en">${esc(b.w)}</b><span>${esc(b.m)}</span></li>`).join('')}</ul>` : '<p class="dim" style="text-align:center;padding:24px">Kaçan kelime yok.</p>'}</div>${fin('wdone', w.key)}</main>`, 'plain'); act.wdone = () => w.onDone();
}

// ---- quick sort of a long backlog: what is really known goes away for weeks, the rest stays for study
let T = null;
export const backlog = () => wordsDue().filter(w => !w.own && (N.due[w.id] || 0) < dayNo() - 6);
// Frequent words that have never come up: sorted in seconds, so that the new words of each day are spent on ones that are really unknown.
const unmet = w => (advanced() ? w.d === 3 && (w.p || w.a) : (w.p || 0) >= 3) && N.box[w.id] == null && !N.kn[w.id] && !N.star[w.id];
export const unsorted = () => WORDS.filter(unmet).sort((a, b) => worth(b) - worth(a));
export const waiting = () => WORDS.filter(w => N.star[w.id] && N.box[w.id] == null && !N.kn[w.id]).length;
// a sorting half done goes on with the same forty
function takeSort(k, onDone, key, scan) {
  const h = getHalf(k); if (!h) return false; const by = new Map(WORDS.map(w => [w.id, w])), q = h.s.ids.map(id => by.get(id)); if (!q.every(Boolean) || h.n >= q.length) { dropHalf(k); return false; }
  T = { q, i: h.n, k: h.s.k, onDone, key: key || h.s.key || undefined, ...(scan ? { scan: 1 } : {}) }; drawT(); toast(`Kaldığın yerden: ${T.i + 1} / ${q.length}`); return true;
}
export async function scan(onDone, key) { if (takeSort('t:scan', onDone, key, 1)) return; const q = unsorted().slice(0, 40); if (!q.length) return toast(advanced() ? 'İleri kelimelerin hepsine baktın' : 'Sık kelimelerin hepsine baktın'); T = { q, i: 0, k: 0, onDone, key, scan: 1 }; drawT(); }
export async function triage(onDone, key) { if (takeSort('t:tri', onDone, key)) return; const q = backlog().slice(0, 40); if (!q.length) return toast('Birikmiş kelime yok'); T = { q, i: 0, k: 0, onDone, key }; drawT(); }
function drawT(anim = 'stk') {
  const w = T.q[T.i], l = T.last;
  paint(`<header class="bar"><button class="rb" data-a="texit" aria-label="Çık">${ic('x')}</button><div class="prog one"><i style="width:${T.i / T.q.length * 100}%"></i></div><span class="cnt">${T.i + 1} / ${T.q.length}</span></header>
<main class="drill wt"><div class="stk"><div class="dtop"><p class="src"><b>${T.scan ? 'Kelime taraması' : 'Hızlı ayıklama'}</b><span>kaydır ya da dokun</span></p><h1 lang="en">${esc(w.w)}</h1><p class="dm">Anlamını hemen söyleyebiliyor musun?</p><span class="stp y" aria-hidden="true">Biliyorum</span><span class="stp n" aria-hidden="true">Bilmiyorum</span></div></div><div class="tl">${l ? `<p><b lang="en">${esc(l.w.w)}</b> ${esc(brief(l.w.m))}</p>${l.k ? `<button class="rb" data-a="tundo" aria-label="Geri al, bilmiyormuşum">${ic('undo')}</button>` : ''}` : ''}</div><div class="tb2"><button class="b2 n" data-a="tk|0">Bilmiyorum</button><button class="b1 y" data-a="tk|1">Biliyorum</button></div></main>`, 'run', T.i ? anim : 'in');
  toss($('.stk .dtop'));
}
// Throw the card: right for known, left for unknown.
function toss(el) {
  let x0 = null, y0, dx = 0, on = false; const y = $('.stp.y', el), n = $('.stp.n', el);
  el.ontouchstart = e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; on = false; el.style.transition = 'none'; };
  el.ontouchmove = e => { if (x0 == null) return; dx = e.touches[0].clientX - x0; if (!on && Math.abs(dx) < 10) return; if (!on && Math.abs(e.touches[0].clientY - y0) > Math.abs(dx)) { x0 = null; return; } on = true; e.preventDefault(); el.style.transform = `translateX(${dx}px) rotate(${dx / 26}deg)`; y.style.opacity = Math.max(0, Math.min(1, dx / 80)); n.style.opacity = Math.max(0, Math.min(1, -dx / 80)); };
  el.ontouchend = () => { if (x0 == null || !on) { x0 = null; return; } x0 = null; if (Math.abs(dx) > 84) return act.tk(dx > 0 ? 1 : 0); el.style.transition = 'transform .28s cubic-bezier(.2,.8,.25,1)'; el.style.transform = ''; y.style.opacity = n.style.opacity = 0; };
}
// Known: left out of the new words; one in five comes back as a test some weeks later. Unknown: first in line among the new words.
const sortOut = (id, k) => { delete N.box[id]; delete N.due[id]; delete N.kn[id]; delete N.star[id]; if (!k) N.star[id] = 1; else if (Math.random() < .2) { away(id); N.due[id] += 7; } else N.kn[id] = 1; };
// The map is shown after a sorting only when some of its points are among the words sorted: a map on which nothing
// changes reads as work that was not kept.
const mapCard = done => { const ids = new Set(mapped().map(x => x.id)); return done.some(x => ids.has(x.id)) ? `<section class="mapc"><p>Kelime haritan</p>${mapHTML()}</section>` : ''; };
function scanEnd(d) {
  const left = unsorted().length, wait = waiting(), pace = wordDay().fresh, old = backlog().length, days = Math.ceil(wait / Math.max(1, pace)), exam = N.exam ? Math.round((new Date(N.exam + 'T12:00') - Date.now()) / 864e5) : null;
  paint(`<main class="end"><header class="hd"><p class="kick">Kelime taraması</p>${ring(d.k / d.q.length, `${d.k}`, `data-up="${d.k}"`)}<h1>${d.k} / ${d.q.length} tanıdık</h1><p class="lead">${d.q.length - d.k ? `Bilmediğin ${d.q.length - d.k} kelime yeni kelimelerin en önüne geçti.` : 'Hepsini biliyorsun.'}</p></header><div class="page">${mapCard(d.q)}<div class="box kres"><p>Sırada bekleyen bilmediğin kelime: <b>${wait}</b>. ${!wait ? '' : pace ? `Bugünkü hızla, günde ${pace} yeni kelimeyle, yaklaşık <b>${days} günde</b> biter${exam > 0 ? days <= exam ? `; sınava ${exam} gün var.` : `; sınava ${exam} gün var, çalışma süreni artırmayı düşün.` : '.'}` : 'Tekrarlar yığıldığı için şu an yeni kelime gelmiyor. Yığın eridikçe önce bunlar gelecek.'}</p>${left ? `<p class="dim">Henüz bakmadığın sık kelime: ${left}.</p>` : '<p class="dim">Sınavlarda sık geçen kelimelerin hepsine baktın.</p>'}</div>${!pace && old >= 10 ? `<div class="box"><button class="rw" data-a="ttri"><span class="ti">${ic('layers')}</span><span><b>Birikenleri ayıkla</b><small>${old} kelime birikmiş</small></span>${ic('next')}</button></div>` : ''}${left ? `<div class="box"><button class="rw" data-a="tmore"><span class="ti">${ic('layers')}</span><span><b>${Math.min(40, left)} kelime daha tara</b><small>Yaklaşık 2 dakika</small></span>${ic('next')}</button></div>` : ''}</div>${fin('tdone', d.key)}</main>`, 'plain'); act.tmore = () => scan(d.onDone); act.ttri = () => triage(d.onDone); act.tdone = () => d.onDone();
}
const away = id => { N.box[id] = Math.max(4, N.box[id] || 0); N.due[id] = dayNo() + 14 + (Math.random() * 22 | 0); }, stay = id => { N.box[id] = Math.min(1, N.box[id] || 0); N.due[id] = dayNo(); };
act.tk = k => { const w = T.q[T.i]; k = +k; buzz(); if (k) T.k++; if (T.scan) sortOut(w.id, k); else if (k) away(w.id); else stay(w.id); T.last = { w, k }; save(); T.i++; { const id = T.scan ? 't:scan' : 't:tri'; if (T.i < T.q.length) saveHalf(id, T.scan ? 'Kelime taraması' : 'Hızlı ayıklama', T.i, T.q.length, { ids: T.q.map(x => x.id), k: T.k, key: T.key || null }); else dropHalf(id); } if (T.i < T.q.length) { const go = liftCard($('.stk .dtop')); drawT(); return go(k ? 1 : -1); } const d = T; T = null; if (d.key && N.plan) { N.plan.done[d.key] = 1; save(); } if (d.scan) return scanEnd(d); const left = backlog().length; paint(`<main class="end"><header class="hd"><p class="kick">Hızlı ayıklama</p>${ring(d.k / d.q.length, `${d.k}`, `data-up="${d.k}"`)}<h1>${d.k} kelime ayıklandı</h1><p class="lead">Bunlar 2-5 hafta sonra bir testle geri gelecek. ${d.q.length - d.k} tanesi çalışma listende kaldı.</p></header><div class="page">${mapCard(d.q)}${left ? `<div class="box"><button class="rw" data-a="tmore"><span class="ti">${ic('layers')}</span><span><b>${Math.min(40, left)} kelime daha ayıkla</b><small>Birikmiş ${left} kelime var</small></span>${ic('next')}</button></div>` : '<p class="dim" style="text-align:center;padding:24px">Birikmiş kelime kalmadı.</p>'}</div>${fin('tdone', d.key)}</main>`, 'plain'); act.tmore = () => triage(d.onDone); act.tdone = () => d.onDone(); };
act.tundo = () => { if (!T || !T.last || !T.last.k) return; if (T.scan) sortOut(T.last.w.id, 0); else stay(T.last.w.id); T.last.k = 0; T.k--; save(); drawT(''); toast(T.scan ? 'Öncelikli listeye alındı' : 'Çalışma listesine alındı'); };
act.texit = () => { const d = T.onDone; T = null; d(); };
export function wordStats() { const top = WORDS.filter(w => (w.p || 0) >= 3); return { due: wordsDue().length, fresh: wordsNew().length, top: top.length, topKnown: top.filter(w => learnt(w.id)).length, topSeen: top.filter(w => !learnt(w.id) && N.box[w.id] != null).length }; }
export function list(q, f) {
  let l = WORDS; if (q) { q = q.toLowerCase('tr'); l = l.filter(w => w.w.toLowerCase().includes(q) || w.m.toLocaleLowerCase('tr').includes(q)); }
  if (f === 'due') { const s = new Set(wordsDue().map(w => w.id)); l = l.filter(w => s.has(w.id)); } if (f === 'know') l = l.filter(w => learnt(w.id)); if (f === 'hard') l = l.filter(w => N.box[w.id] === 0 && !N.kn[w.id]);
  return l.slice().sort((a, b) => b.rank - a.rank);
}
// aristocracy = aristokrasi: a pair that can be matched by its looks teaches nothing
const bare = t => t.toLocaleLowerCase('tr').replace(/ph/g, 'f').replace(/[cçq]/g, 'k').replace(/[ıy]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/(.)\1/g, '$1');
export const twin = w => { const a = bare(w.w).slice(0, 4); return brief(w.m).split(/[^\p{L}]+/u).some(x => x.length > 3 && bare(x).slice(0, 4) === a); };
// The exam words of a text just read, each with the piece of the sentence it stood in. Known ones stay out, new ones come first.
const ODD = /^(minutes?|sounds?|preferred|bears?|superiors?|suffering|bridges?|incoming)$/i; // usually mean something else in a text than on the card
export function fromText(text, n = 6) {
  const got = new Map();
  for (const s of text.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+(?=[A-Z“"'‘])/)) for (const m of s.matchAll(/[A-Za-z]+(?:-[A-Za-z]+)*/g)) {
    if (m[0].length < 5 || (m.index && /^[A-Z]/.test(m[0]))) continue; const h = lookup(m[0]), x = h && h.x; if (!x || !x.p || learnt(x.id) || got.has(x.id) || ODD.test(m[0]) || twin(x) || m[0].replace(formRe(x.w), '')) continue;
    let a = Math.max(0, m.index - 52), z = Math.min(s.length, m.index + m[0].length + 48); if (a) a = s.indexOf(' ', a) + 1; if (z < s.length) z = s.lastIndexOf(' ', z); got.set(x.id, { x, w: m[0], l: (a ? '… ' : '') + s.slice(a, m.index), r: s.slice(m.index + m[0].length, z) + (z < s.length ? ' …' : '') });
  }
  return [...got.values()].sort((a, b) => (N.box[a.x.id] != null) - (N.box[b.x.id] != null) || b.x.rank - a.x.rank).slice(0, n);
}
// A vocabulary question answered wrong: the word that was right comes back tomorrow, and the one taken for it is noted as not known.
export function missed(q, i) {
  const l = ofQuestion(q), r = l.find(v => v.a), c = l.find(v => v.w === q.o[i]), y = c && c.x && c.x.id;
  if (y && N.box[y] == null && !N.kn[y]) N.star[y] = 1;
  if (!r || !r.x) return ''; const id = r.x.id;
  if (learnt(id)) { delete N.kn[id]; N.box[id] = 1; } else if (N.box[id] == null) { N.box[id] = 0; N.star[id] = 1; }
  N.due[id] = dayNo() + 1; return r.x.w;
}
// The words that decide a question: for a vocabulary question its five options, otherwise the exam words in it that are not learnt yet.
export function ofQuestion(q) {
  const en = t => !/[ğışİçöü]/.test(t);
  if (q.sec === 'voc') return q.o.map((o, i) => { const h = lookup(o.trim()); return { w: o, x: h && h.x, m: h ? h.m : '', a: i === q.a }; }).filter(v => v.m);
  return fromText([q.s, ...q.o].filter(en).map(t => t.replace(/_{3,}/g, ' ').replace(/\s*\/\s*/g, ' ')).join('. '), 5).map(h => ({ w: h.x.w, x: h.x, m: h.x.m }));
}
export const stateOf = id => N.kn[id] ? 'biliniyor' : N.box[id] == null ? '' : N.box[id] === 0 ? 'takıldığın' : N.box[id] >= 4 ? 'öğrenildi' : 'öğreniliyor';
