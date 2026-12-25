// Vocabulary: spaced repetition with recall first, meaning second.
import { N, save, dayKey } from './store.js';
import { WORDS, wordsDue, wordsNew, grade, learnt, loadExs, EXS, lookup, STEP } from './data.js';
import { $, esc, ic, act, paint, toast, speak, buzz } from './ui.js';
let W = null;
const exOf = w => w.own ? null : EXS && EXS[w.i];
export async function review(kind, onDone, key) {
  await loadExs().catch(() => {}); const due = wordsDue(), nw = wordsNew();
  const q = kind === 'new' ? nw.slice(0, N.newPerDay).map(w => ({ w, intro: 1 })) : kind === 'due' ? due.slice(0, 25).map(w => ({ w })) : [...due.slice(0, 20).map(w => ({ w })), ...nw.slice(0, N.newPerDay).map(w => ({ w, intro: 1 }))];
  if (!q.length) return toast('Bugün için kelime kalmadı'); W = { q, i: 0, ok: 0, seen: 0, bad: [], onDone, key, n: q.length }; draw();
}
const hl = (s, w) => { let h = esc(s); const b = w.toLowerCase().replace(/[^a-z ]/g, '').slice(0, Math.max(4, w.length - 2)); return h.replace(new RegExp('\\b(' + b + '[a-z]*)', 'i'), '<b>$1</b>'); };
function draw() {
  const c = W.q[W.i], w = c.w, x = exOf(w), show = c.intro || c.open;
  paint(`<header class="bar"><button class="rb" data-a="wexit" aria-label="Çık">${ic('x')}</button><div class="prog one"><i style="width:${W.i / W.q.length * 100}%"></i></div><span class="cnt">${W.i + 1} / ${W.q.length}</span></header>
<main class="card"><p class="src"><b>${c.intro ? 'Yeni kelime' : c.again ? 'Yeniden' : 'Tekrar'}</b>${w.p ? ` 19 YDS sınavının ${w.p} tanesinde geçti` : ''}</p><h1 lang="en">${esc(w.w)} <button class="rb" data-a="say|${esc(w.w)}" aria-label="Dinle">${ic('sound')}</button></h1>${x && x[0] ? `<p class="exs" lang="en">${hl(x[0], w.w)}</p>` : ''}${show ? `<div class="mean"><p>${esc(w.m)}</p></div>${x && x[1] ? `<p class="dim">${esc(x[1])}</p>` : ''}${x && x[2] ? `<div class="real"><p lang="en">${hl(x[2], w.w)}</p><small>${esc(x[3])}</small></div>` : ''}` : ''}</main>
<footer class="wnav">${c.intro ? '<button class="b2" data-a="wknow">Zaten biliyorum</button><button class="b1" data-a="wlearn">Öğrenmeye başla</button>' : show ? '<button class="b2 no" data-a="wg|0">Bilemedim</button><button class="b2" data-a="wg|1">Zorlandım</button><button class="b1" data-a="wg|2">Bildim</button>' : '<button class="b1" data-a="wopen">Anlamı göster</button>'}</footer>`, 'run', c.open ? 'flip' : 'next');
  drag(c, show);
  const f = $('.wnav .b1'); f && f.focus({ preventScroll: true });
}
// Tap the card to turn it; then throw it right (knew it) or left (did not).
function drag(c, show) {
  const el = $('.card'); let x0 = null, y0, dx = 0, on = false;
  el.onclick = e => { if (!show && !e.target.closest('button')) act.wopen(); };
  if (!show || c.intro) return;
  el.ontouchstart = e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; on = false; el.style.transition = 'none'; };
  el.ontouchmove = e => { if (x0 == null) return; dx = e.touches[0].clientX - x0; if (!on && Math.abs(dx) < 12) return; if (!on && Math.abs(e.touches[0].clientY - y0) > Math.abs(dx)) { x0 = null; return; } on = true; e.preventDefault(); el.style.transform = `translateX(${dx}px) rotate(${dx / 28}deg)`; el.dataset.go = dx > 80 ? 'yes' : dx < -80 ? 'no' : ''; };
  el.ontouchend = () => { if (x0 == null || !on) { x0 = null; return; } x0 = null; el.style.transition = 'transform .22s ease-out'; if (Math.abs(dx) > 80) { el.style.transform = `translateX(${Math.sign(dx) * innerWidth * 1.1}px) rotate(${Math.sign(dx) * 14}deg)`; setTimeout(() => act.wg(dx > 0 ? 2 : 0), 170); } else { el.style.transform = ''; el.dataset.go = ''; } };
}
const step = () => { W.i++; if (W.i < W.q.length) draw(); else end(); };
const count = () => { const k = dayKey(), d = N.days[k] = N.days[k] || [0, 0, 0, 0]; d[3]++; W.seen++; save(); };
act.wopen = () => { buzz(); W.q[W.i].open = 1; draw(); };
act.wg = g => { const c = W.q[W.i]; g = +g; buzz(g ? 1 : 2); if (!c.again || g === 0) grade(c.w.id, g); if (!c.again) { count(); if (g) W.ok++; else W.bad.push(c.w); } if (g === 0 && !(c.again > 2)) W.q.splice(Math.min(W.q.length, W.i + 5), 0, { w: c.w, again: (c.again || 0) + 1 }); save(); step(); };
act.wlearn = () => { const c = W.q[W.i]; grade(c.w.id, 0); W.q.splice(Math.min(W.q.length, W.i + 4), 0, { w: c.w, again: 1 }); count(); step(); };
act.wknow = () => { N.kn[W.q[W.i].w.id] = 1; count(); step(); };
act.wexit = () => { const d = W.onDone; W = null; d(); };
function end() { const w = W; W = null; if (w.key && N.plan) { N.plan.done[w.key] = 1; save(); } paint(`<main class="end"><p class="kick">Kelime</p><h1>${w.seen} kelime tamam</h1><p class="lead">${w.bad.length ? 'Zorlandıkların yarın yeniden gelecek.' : 'Bildiklerin aralıkları uzayarak geri gelecek.'}</p>${w.bad.length ? `<ul class="wl">${w.bad.map(b => `<li><b lang="en">${esc(b.w)}</b><span>${esc(b.m)}</span></li>`).join('')}</ul>` : ''}<div class="row"><button class="b1" data-a="wdone">Bitir</button></div></main>`, 'plain'); act.wdone = () => w.onDone(); }

export function wordStats() { const top = WORDS.filter(w => (w.p || 0) >= 3); return { due: wordsDue().length, fresh: wordsNew().length, top: top.length, topKnown: top.filter(w => learnt(w.id)).length, topSeen: top.filter(w => !learnt(w.id) && N.box[w.id] != null).length }; }
export function list(q, f) {
  let l = WORDS; if (q) { q = q.toLowerCase('tr'); l = l.filter(w => w.w.toLowerCase().includes(q) || w.m.toLocaleLowerCase('tr').includes(q)); }
  if (f === 'due') { const s = new Set(wordsDue().map(w => w.id)); l = l.filter(w => s.has(w.id)); } if (f === 'know') l = l.filter(w => learnt(w.id)); if (f === 'hard') l = l.filter(w => N.box[w.id] === 0 && !N.kn[w.id]);
  return l.slice().sort((a, b) => b.rank - a.rank);
}
export const stateOf = id => N.kn[id] ? 'biliniyor' : N.box[id] == null ? '' : N.box[id] === 0 ? 'zor' : N.box[id] >= 4 ? 'öğrenildi' : 'öğreniliyor';
