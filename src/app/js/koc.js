// The mock coach: a word when one question has taken too long, a strip that shows the clock against the work done, and afterwards a map of where the three hours went.
import { SEC, S, secAt, examQ } from './data.js';
import { $, esc, ic, act, pref, mmss, buzz } from './ui.js';
// The rule of the exam-day page: a minute and a half for the short questions, four for those with much to read.
export const limit = k => k === 'voc' || k === 'gra' || k === 'clo' ? 90 : 240;
export const coachOn = () => pref('koc') !== '0';
export const nudgeHTML = k => `<div class="nudge" id="nudge" role="status"><p><b>Bu soruda ${mmss(limit(k))} oldu.</b> En olası şıkkı işaretle, bayrak koy, geç; sonra dönersin.</p><div><button class="b1 sm" data-a="xskip">Bayrak koy, geç</button><button class="lnk" data-a="xstay">Biraz daha</button></div></div>`;
act.xstay = () => { const n = $('#nudge'); if (n) n.remove(); };
// Where the clock is (the line) against where the answered questions should have brought one (the fill).
const BUDGET = Array.from({ length: 80 }, (_, i) => secAt(i + 1).t), ALL = BUDGET.reduce((a, b) => a + b, 0);
export const stripHTML = () => `<div class="tempo" aria-hidden="true">${SEC.map(s => `<span data-sec="${s.k}" style="flex:${s.t * s.c}"></span>`).join('')}<i id="tdone"></i><u id="tclk"></u></div>`;
export function stripMove(a, total) { const d = $('#tdone'), c = $('#tclk'); if (!d) return; d.style.width = Math.min(100, a.a.reduce((t, x, i) => t + (x >= 0 ? BUDGET[i] : 0), 0) / ALL * 100) + '%'; c.style.left = Math.min(100, (total - a.left) / total * 100) + '%'; }
// ---- after the paper
let M = null;
export function timeMap(e, a, id) {
  if (!a.q || !a.q.some(x => x > 0)) return '';
  const qs = Array.from({ length: 80 }, (_, i) => { const q = examQ(e, i + 1); return q ? { n: i + 1, k: q.sec, t: a.q[i] || 0, r: a.a[i] < 0 ? 'b' : a.a[i] === q.a ? 'd' : 'y' } : null; }).filter(Boolean); M = { id, qs };
  const top = 360, H = 96, W = 80 * 5 + (SEC.length - 1) * 3; let x = 0, prev = null, bars = '', goals = '', from = 0;
  const goal = () => { if (prev) goals += `<path d="M${from} ${H - S[prev].t / top * H}H${x - 1}" class="gl"/>`; };
  for (const q of qs) { if (q.k !== prev) { goal(); if (prev) x += 3; prev = q.k; from = x; } const h = Math.max(2, Math.min(top, q.t) / top * H); bars += `<rect x="${x}" y="${(H - h).toFixed(1)}" width="4" height="${h.toFixed(1)}" rx="1" class="${q.r}"/>${q.r === 'y' ? `<circle cx="${x + 2}" cy="${H + 5}" r="1.8" class="y"/>` : ''}`; x += 5; } goal();
  const long = qs.filter(q => q.t > limit(q.k)), mins = Math.round(long.reduce((t, q) => t + q.t - limit(q.k), 0) / 60), bad = long.filter(q => q.r !== 'd').length;
  return `<h2>Zaman nereye gitti</h2><div class="box zmap"><p>${long.length ? `<b>${long.length} soruda</b> süre sınırını aştın${mins ? `; fazladan <b>${mins} dakika</b> gitti` : ''}. Bunların ${bad} tanesini yine de kaçırdın.` : 'Hiçbir soruda takılıp kalmadın.'}</p><svg viewBox="0 0 ${W} ${H + 9}" role="img" aria-label="80 sorunun her birine harcanan süre">${bars}${goals}</svg>
<p class="lg"><span><i class="d"></i>doğru</span><span><i class="y"></i>yanlış (altında nokta)</span><span><i class="b"></i>boş</span><span><i class="g"></i>bölümün hedef süresi</span></p><button class="zcap" id="zcap" data-a="nil"><span>Bir çubuğa dokun: hangi soru, ne kadar sürdü.</span></button></div>`;
}
document.addEventListener('pointerdown', ev => {
  const s = ev.target.closest && ev.target.closest('.zmap>svg'); if (!s || !M) return; const r = s.getBoundingClientRect(), px = (ev.clientX - r.left) / r.width * s.viewBox.baseVal.width;
  const rects = [...s.querySelectorAll('rect')]; let best = 0; rects.forEach((b, i) => { if (Math.abs(+b.getAttribute('x') + 2 - px) < Math.abs(+rects[best].getAttribute('x') + 2 - px)) best = i; });
  rects.forEach((b, i) => b.classList.toggle('at', i === best)); const q = M.qs[best], c = $('#zcap'); buzz();
  c.innerHTML = `<b>Soru ${q.n}</b><span>${esc(S[q.k].n)}</span><em>${mmss(q.t)}, ${q.r === 'd' ? 'doğru' : q.r === 'b' ? 'boş' : 'yanlış'}</em>${q.r !== 'd' ? ic('next') : ''}`; c.dataset.a = q.r !== 'd' ? `xrev|${M.id}:${q.n}` : 'nil';
});
act.nil = () => {};
