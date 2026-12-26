// Pattern cards: which preposition, which connector. Five choices, one tap, spaced like the words.
import { N, save, dayKey, dayNo } from './store.js';
import { STEP, loadPat, PAT } from './data.js';
import { $, esc, ic, act, paint, toast, buzz, awake } from './ui.js';
const PREP = ['on', 'in', 'at', 'for', 'to', 'of', 'from', 'with', 'about', 'by', 'into', 'against'];
const NAME = { edat: 'Edat', bag: 'Bağlaç' };
let D = null, tm = 0;
const mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
export const knownPat = k => Object.entries(N.dk).filter(([id, v]) => id[0] === k[0] && v[0] >= 3).length;
export const patDue = () => Object.values(N.dk).filter(v => v[1] <= dayNo()).length;
function pick(deck, n) {
  const t = dayNo(), all = PAT[deck], due = all.filter(x => N.dk[x.id] && N.dk[x.id][1] <= t).sort((a, b) => N.dk[a.id][1] - N.dk[b.id][1]), fresh = all.filter(x => !N.dk[x.id]);
  const l = [...due.slice(0, n), ...fresh].slice(0, n); return l.length ? l : mix(all).sort((a, b) => N.dk[a.id][0] - N.dk[b.id][0]).slice(0, n);
}
const card = x => { const wrong = x.d || mix(PREP.filter(p => p !== x.a && !(x.x || []).includes(p))).slice(0, 4); return { x, o: mix([x.a, ...wrong.slice(0, 4)]) }; };
export async function drill(deck, onDone, key) {
  await loadPat(); const l = deck === 'mix' ? mix([...pick('edat', 6), ...pick('bag', 4)]) : pick(deck, 10);
  D = { deck, q: l.map(card), i: 0, ok: 0, n: l.length, bad: [], onDone, key }; awake(true); draw();
}
function draw() {
  const c = D.q[D.i], x = c.x; clearTimeout(tm); D.lock = false;
  paint(`<header class="bar"><button class="rb" data-a="dexit" aria-label="Çık">${ic('x')}</button><div class="prog one"><i style="width:${D.i / D.q.length * 100}%"></i></div><span class="cnt">${D.i + 1} / ${D.q.length}</span></header>
<main class="drill"><div class="dtop"><p class="src"><b>${NAME[x.k]}</b>${c.again ? ' Yeniden' : ''}</p><p class="dq en" lang="en">${gap(x, '<mark class="gap now">&nbsp;</mark>')}</p><p class="dm" id="dm">${x.k === 'edat' ? esc(x.m) : '&nbsp;'}</p></div><div class="dopts ${x.k}" id="dopts">${c.o.map((o, i) => `<button data-a="dpick|${i}" lang="en">${esc(o)}</button>`).join('')}</div><div id="dgo"></div></main>`, 'run', 'next');
}
const gap = (x, h) => esc(x.s).replace('~', h);
act.dpick = i => {
  if (!D) return; if (D.lock) return; D.lock = true; const c = D.q[D.i], x = c.x, ok = c.o[+i] === x.a; buzz(ok ? 1 : 2);
  document.querySelectorAll('#dopts button').forEach((b, j) => { b.disabled = true; b.className = c.o[j] === x.a ? 'ok' : j === +i ? 'no' : ''; });
  $('.dq').innerHTML = gap(x, `<b class="fill">${esc(x.a)}</b>`); $('#dm').textContent = x.m;
  if (!c.again) { const o = N.dk[x.id], b = ok ? Math.min(6, (o ? o[0] : 0) + 1) : 0; N.dk[x.id] = [b, dayNo() + STEP[b], Date.now()]; const k = dayKey(), d = N.days[k] = N.days[k] || [0, 0, 0, 0]; d[3]++; if (ok) D.ok++; else D.bad.push(x); save(); }
  if (!ok && !(c.again > 1)) D.q.splice(Math.min(D.q.length, D.i + 4), 0, { ...card(x), again: (c.again || 0) + 1 });
  if (ok) tm = setTimeout(next, x.k === 'edat' ? 900 : 1500); $('#dgo').innerHTML = `<button class="b1 go" data-a="dnext">${ok ? 'Sonraki' : 'Anladım'}</button>`;
};
const next = () => { clearTimeout(tm); if (!D) return; D.i++; if (D.i < D.q.length) draw(); else end(); };
act.dnext = () => { if (D && D.lock) next(); };
act.dexit = () => { clearTimeout(tm); awake(false); const d = D.onDone; D = null; d(); };
function end() {
  awake(false); const d = D; D = null; if (d.key && N.plan) { N.plan.done[d.key] = 1; save(); }
  paint(`<main class="end"><p class="kick">Kalıp kartları</p><h1>${d.ok} / ${d.n} doğru</h1><p class="lead">${d.bad.length ? 'Kaçanlar yarın yeniden gelecek, bildiklerin giderek seyrekleşecek.' : 'Hepsi doğru. Bu kartlar aralıkları uzayarak geri gelecek.'}</p>${d.bad.length ? `<ul class="wl">${d.bad.map(x => `<li><b class="en" lang="en">${gap(x, `<u>${esc(x.a)}</u>`)}</b><span>${esc(x.m)}</span></li>`).join('')}</ul>` : ''}<div class="row"><button class="b1" data-a="dmore">10 kart daha</button><button class="b2" data-a="ddone">Bitir</button></div></main>`, 'plain');
  act.dmore = () => drill(d.deck, d.onDone); act.ddone = () => d.onDone();
}
addEventListener('keydown', e => { if (!D) return; const i = '12345'.indexOf(e.key); if (i >= 0 && e.key.length === 1) { const b = $(`#dopts [data-a="dpick|${i}"]`); if (b && !b.disabled) b.click(); } });
