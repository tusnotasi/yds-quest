// A short game with the words already met: match five and five, against the clock.
import { N, save, dayNo, dayKey } from './store.js';
import { WORDS } from './data.js';
import { $, esc, ic, act, paint, buzz, tone, soundOn, pref, ring, burst } from './ui.js';
import { brief, apart } from './words.js';
export const ROUND = 90;
let G = null;
const shuffle = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
// Mostly words still being learnt, some that are settled, and frequent new ones only when there is too little to play with.
// aristocracy = aristokrasi: a pair that can be matched by its looks teaches nothing
const bare = t => t.toLocaleLowerCase('tr').replace(/ph/g, 'f').replace(/[cçq]/g, 'k').replace(/[ıy]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/(.)\1/g, '$1');
export const twin = w => { const a = bare(w.w).slice(0, 4); return brief(w.m).split(/[^\p{L}]+/u).some(x => x.length > 3 && bare(x).slice(0, 4) === a); };
function pool() {
  const all = WORDS.filter(w => !twin(w)), met = all.filter(w => N.box[w.id] != null && !N.kn[w.id]), young = met.filter(w => N.box[w.id] < 4).sort((a, b) => b.rank - a.rank).slice(0, 160), old = met.filter(w => N.box[w.id] >= 4);
  let l = [...shuffle(young).slice(0, 70), ...shuffle(old).slice(0, 25)]; if (l.length < 40) { const s = new Set(l); l = l.concat(all.filter(w => !s.has(w) && !N.kn[w.id]).sort((a, b) => b.rank - a.rank).slice(0, 60 - l.length)); } return shuffle(l);
}
const board = () => G.l.filter(Boolean);
function pull() { for (let turn = 0; turn < 2; turn++) { const i = G.q.findIndex(w => !board().includes(w) && apart(w, board())); if (i >= 0) return G.q.splice(i, 1)[0]; G.q = pool(); } return null; }
export function match(onDone) { G = { q: pool(), l: Array(5).fill(null), r: Array(5).fill(null), n: 0, run: 0, left: ROUND, on: 0, miss: new Map(), sel: null, onDone, id: 0 }; fill(); draw(); }
function fill() { const a = [0, 1, 2, 3, 4].filter(i => !G.l[i]), b = shuffle([0, 1, 2, 3, 4].filter(i => !G.r[i])); a.forEach((i, j) => { const w = pull(); G.l[i] = w; G.r[b[j]] = w; }); return [a, b]; }
const text = (s, i) => { const w = G[s][i]; return w ? esc(s === 'l' ? w.w : brief(w.m)) : ''; };
const cell = (s, i) => `<button class="mt ${s}" data-a="mt|${s}|${i}" lang="${s === 'l' ? 'en' : 'tr'}">${text(s, i)}</button>`;
function draw() {
  const best = (N.rec.m || [0])[0];
  paint(`<header class="bar"><button class="rb" data-a="mexit" aria-label="Çık">${ic('x')}</button><div class="prog one tm"><i id="mtm" style="width:100%"></i></div><b class="clk" id="mck">${ROUND}</b><button class="rb" data-a="msnd" aria-label="Ses" aria-pressed="${soundOn()}">${ic(soundOn() ? 'sound' : 'mute')}</button></header>
<main class="mg"><p class="mh"><b id="mn">0</b><span id="ms">${best ? `Rekorun ${best}. ` : ''}İlk dokunuşta süre başlar</span></p><div class="mb2">${[0, 1, 2, 3, 4].map(i => cell('l', i) + cell('r', i)).join('')}</div></main>`, 'run', 'in');
}
const at = (s, i) => $(`.mt.${s}[data-a="mt|${s}|${i}"]`);
function begin() { G.on = 1; G.t = Date.now(); const me = G; $('#ms').textContent = '5 üst üste: +3 saniye'; G.tk = setInterval(() => { if (G !== me) return clearInterval(me.tk); const now = Date.now(), d = Math.min(1, (now - G.t) / 1000); G.t = now; if (!document.hidden) { G.left -= d; clock(); if (G.left <= 0) over(); } }, 200); }
function clock() { const c = $('#mck'); if (!c) return; const s = Math.max(0, Math.ceil(G.left)); c.textContent = s; c.classList.toggle('low', s <= 10); $('#mtm').style.width = Math.min(100, G.left / ROUND * 100) + '%'; }
const flash = t => { const m = $('#ms'); m.textContent = t; m.classList.remove('zp'); void m.offsetWidth; m.classList.add('zp'); };
act.mt = v => {
  if (!G || G.end) return; const [s, k] = v.split('|'), i = +k, w = G[s][i], el = at(s, i); if (!w || el.classList.contains('ok')) return; if (!G.on) begin();
  if (!G.sel || G.sel.s === s) { if (G.sel) at(G.sel.s, G.sel.i).classList.remove('sel'); const same = G.sel && G.sel.i === i; G.sel = same ? null : { s, i, w }; if (!same) { el.classList.add('sel'); buzz(); } return; }
  const a = G.sel, ea = at(a.s, a.i); G.sel = null; ea.classList.remove('sel');
  if (a.w !== w) { G.run = 0; G.left -= 2; tone(0); buzz(2); clock(); flash('−2 saniye'); const en = s === 'l' ? w : a.w; G.miss.set(en.id, en); [ea, el].forEach(x => { x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 380); }); if (G.left <= 0) over(); return; }
  G.n++; G.run++; buzz(); tone(1, Math.min(5, (G.run - 1) % 6)); if (G.run % 5 === 0) { G.left = Math.min(ROUND, G.left + 3); clock(); flash(`${G.run} üst üste, +3 saniye`); }
  const n = $('#mn'); n.textContent = G.n; n.classList.remove('zp'); void n.offsetWidth; n.classList.add('zp'); [ea, el].forEach(x => x.classList.add('ok')); G[a.s][a.i] = null; G[s][i] = null;
  if (board().length <= 3) { const me = G; clearTimeout(G.ft); G.ft = setTimeout(() => { if (G !== me || G.end) return; const [l, r] = fill(); l.forEach(i => put('l', i)); r.forEach(i => put('r', i)); }, 330); }
};
function put(s, i) { const e = at(s, i); if (!e) return; e.innerHTML = text(s, i); e.className = 'mt new ' + s; }
act.msnd = (x, b) => { pref('ses', soundOn() ? '0' : '1'); b.innerHTML = ic(soundOn() ? 'sound' : 'mute'); b.setAttribute('aria-pressed', soundOn()); tone(1); };
act.mexit = () => { const d = G.onDone; stop(); G = null; d(); };
const stop = () => { clearInterval(G.tk); clearTimeout(G.ft); };
function over() {
  if (G.end) return; G.end = 1; stop(); const g = G, [old, plays] = N.rec.m || [0, 0], rec = g.n > old, t = dayNo(); N.rec = { ...N.rec, m: [Math.max(old, g.n), plays + 1, rec ? dayKey() : (N.rec.m || [])[2]] };
  g.miss.forEach((w, id) => { if (N.box[id] == null) N.box[id] = 0; N.due[id] = Math.min(N.due[id] ?? t, t); }); save(); buzz(2); document.querySelectorAll('.mt').forEach(b => { b.disabled = true; });
  setTimeout(() => {
    if (G !== g) return; const bad = [...g.miss.values()]; if (rec && g.n) tone(3);
    paint(`<main class="end"><header class="hd">${rec && g.n ? burst() : ''}<p class="kick">Eşleştirme</p>${ring(rec ? 1 : g.n / Math.max(1, old), String(g.n), g.n ? `data-up="${g.n}"` : '')}<h1>${rec && g.n ? 'Yeni rekor' : `${g.n} eşleşme`}</h1><p class="lead">${rec && old ? `Önceki rekorun ${old}. ` : !rec ? g.n === old ? 'Rekorunla aynı. ' : `Rekoruna ${old - g.n} kaldı. ` : ''}${bad.length ? 'Karıştırdıkların bugünkü tekrara eklendi.' : g.n ? 'Hiç karıştırmadın.' : 'Bir İngilizce, bir Türkçe karta dokun.'}</p></header><div class="page">${bad.length ? `<h2>Karıştırdıkların</h2><ul class="wl">${bad.map(w => `<li><b lang="en">${esc(w.w)}</b><span>${esc(w.m)}</span></li>`).join('')}</ul>` : ''}</div><footer class="fin"><button class="b2" data-a="mexit">Bitir</button><button class="b1" data-a="mre">Yeniden oyna</button></footer></main>`, 'plain');
  }, 650);
}
act.mre = () => match(G.onDone);
