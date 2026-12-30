// The ice climb: a word, three meanings; every right one is a step up the wall, the sky changes with the height. The words asked first are the ones waiting for review.
import { N, save, dayNo, dayKey } from './store.js';
import { WORDS, wordsDue, grade, advanced } from './data.js';
import { $, esc, ic, act, paint as plain, buzz, tone, soundOn, pref, burst, calm, awake, speak } from './ui.js';
import { brief, apart, twin } from './words.js';
const paint = (...a) => { plain(...a); document.body.dataset.sec = 'voc'; };
export const START = 45, STEP_M = 5, TURBO = 15;
const shuffle = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
let G = null;
export const iceRecord = () => (N.rec.c || [0])[0];
// Due reviews first, then words still being learnt, then frequent ones never met.
function pool() {
  const ok = w => !w.own && !twin(w), due = shuffle(wordsDue().filter(ok).slice(0, 40)), has = new Set(due.map(w => w.id));
  const young = shuffle(WORDS.filter(w => ok(w) && !has.has(w.id) && N.box[w.id] != null && N.box[w.id] < 4 && !N.kn[w.id]).sort((a, b) => b.rank - a.rank).slice(0, 80));
  const l = [...due, ...young]; if (l.length < 40) l.push(...shuffle(WORDS.filter(w => ok(w) && !has.has(w.id) && N.box[w.id] == null && !N.kn[w.id] && (!advanced() || w.d === 3)).sort((a, b) => b.rank - a.rank).slice(0, 80))); return l;
}
// Two meanings of the same kind of word that could not be taken for the right one.
function wrongs(w) {
  const near = shuffle(WORDS.filter(x => x.w !== w.w && x.k === w.k && x.m && Math.abs(x.rank - w.rank) < 14)), out = [];
  for (const x of near) { if (apart(x, [w, ...out]) && apart(w, [x])) out.push(x); if (out.length === 2) break; } return out;
}
// ---- the picture
const climber = '<svg viewBox="0 0 80 100" aria-hidden="true"><path d="M26 96l8-28h14l8 26-8 2-7-20-7 22z" fill="#22263f"/><path d="M26 66q-4-30 14-32t16 30l-4 8H30z" fill="#ff6b5e"/><path d="M30 46 12 22l6-4 18 20zM52 44l14-28 7 3-12 32z" fill="#ff6b5e"/><circle cx="15" cy="20" r="5" fill="#2b2f4a"/><circle cx="69" cy="18" r="5" fill="#2b2f4a"/><path d="M15 20 8 4m-7 4q9-10 18-4M69 18l6-16m-9-1q11-3 14 8" stroke="#e8eef8" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="41" cy="27" r="10" fill="#f2c6a0"/><path d="M29 25q2-17 14-16t11 15q-12-5-25 1z" fill="#ffd166"/><rect x="33" y="52" width="16" height="6" rx="3" fill="#ffd166"/></svg>';
const scene = () => `<div class="ice" id="ice" aria-hidden="true"><div class="sk1"></div><div class="sk2" id="sk2"></div><div class="sk3" id="sk3"></div>
<svg class="far" id="far" viewBox="0 0 400 180" preserveAspectRatio="xMidYMax slice"><path d="M-10 180 70 70l44 50 60-92 62 86 46-40 80 74 48-30v62z" fill="#3b5f8a" opacity=".55"/><path d="M-10 180 40 128l60 30 54-62 70 70 48-36 70 50 68-44v44z" fill="#24466b" opacity=".8"/></svg>
<div class="wall" id="wall"></div><span class="rope"></span><div class="man" id="man">${climber}</div><div class="snow">${Array.from({ length: 14 }, (_, i) => `<i style="left:${i * 37 % 100}%;--d:${i * 430 % 3000}ms;--t:${2600 + i * 310 % 2200}ms"></i>`).join('')}</div><div id="pops"></div></div>`;
export function iceClimb(onDone) { G = { q: pool(), i: 0, h: 0, lives: 3, run: 0, left: START, on: 0, ok: 0, miss: new Map(), onDone, lock: 0 }; draw(); ask(); awake(true); }
const ropes = () => [0, 1, 2].map(i => `<i class="${i < G.lives ? 'f' : ''}"></i>`).join('');
function draw() {
  const best = iceRecord();
  paint(`<main class="bz"><header class="bzh"><button class="rb" data-a="bzexit" aria-label="Çık">${ic('x')}</button><div class="bzt"><i id="bzt" style="width:100%"></i></div><b class="clk" id="bzc">${START}</b><button class="rb" data-a="bzsnd" aria-label="Ses" aria-pressed="${soundOn()}">${ic(soundOn() ? 'sound' : 'mute')}</button></header>
<div class="bzs">${scene()}<p class="alm"><b id="bzm">0</b> m</p><p class="bzr" id="bzr" role="img" aria-label="${G.lives} ip kaldı">${ropes()}</p><p class="bzn" id="bzn">${best ? `Rekorun ${best} m` : 'Anlamı seç, tırman'}</p></div>
<div class="bzq"><h1 lang="en" id="bzw"></h1><div id="bzo"></div></div></main>`, 'run', 'in');
}
function ask() {
  if (G.i >= G.q.length) { G.q = pool(); G.i = 0; } let w = G.q[G.i++], o = wrongs(w);
  for (let k = 0; o.length < 2 && k < 20; k++) { w = G.q[G.i++ % G.q.length]; o = wrongs(w); }
  G.w = w; G.o = shuffle([w, ...o]); G.lock = 0;
  $('#bzw').textContent = w.w; $('#bzo').innerHTML = G.o.map((x, i) => `<button data-a="bz|${i}">${esc(brief(x.m))}</button>`).join('');
}
function begin() { G.on = 1; G.t = Date.now(); const me = G; G.tk = setInterval(() => { if (G !== me || G.end) return clearInterval(me.tk); const now = Date.now(), d = Math.min(1, (now - G.t) / 1000); G.t = now; if (!document.hidden) { G.left -= d; clock(); if (G.left <= 0) over(); } }, 200); }
function clock() { const c = $('#bzc'); if (!c) return; const s = Math.max(0, Math.ceil(G.left)); c.textContent = s; c.classList.toggle('low', s <= 10); $('#bzt').style.width = Math.min(100, G.left / START * 100) + '%'; }
// the world moves past the climber
function world() {
  const h = G.h; $('#wall').style.backgroundPositionY = h * 14 + 'px'; $('#far').style.transform = `translateY(${Math.min(150, h * .7)}px)`; $('#sk2').style.opacity = Math.max(0, Math.min(1, (h - 40) / 60)); $('#sk3').style.opacity = Math.max(0, Math.min(1, (h - 130) / 70)); $('#bzm').textContent = h;
}
const move = c => { const m = $('#man'); m.className = 'man'; void m.offsetWidth; m.className = 'man ' + c; };
function pop(t, c = '') { const p = document.createElement('span'); p.className = 'bzp ' + c; p.textContent = t; $('#pops').append(p); setTimeout(() => p.remove(), 900); }
act.bz = (i, b) => {
  if (!G || G.end || G.lock) return; G.lock = 1; if (!G.on) begin(); const me = G, w = G.w, ok = G.o[+i] === w;
  [...$('#bzo').children].forEach((x, j) => { x.disabled = true; if (G.o[j] === w) x.className = 'ok'; }); if (!ok) b.className = 'no';
  if (ok) {
    G.ok++; G.run++; const turbo = G.run % 3 === 0, up = turbo ? TURBO : STEP_M; G.h += up; G.left = Math.min(START + 15, G.left + 1); buzz(turbo ? 2 : 1); tone(1, Math.min(5, G.run - 1)); move(turbo ? 'turbo' : 'up'); pop(`+${up} m`, turbo ? 'big' : ''); $('#ice').classList.toggle('fire', G.run >= 3); $('#bzn').textContent = G.run >= 3 ? `${G.run} üst üste! Her üçte bir büyük sıçrama` : '';
  } else {
    G.run = 0; G.lives--; G.h = Math.max(0, G.h - STEP_M * 2); G.miss.set(w.id, w); tone(0); buzz(2); move('slip'); pop('İp kaydı', 'bad'); $('#ice').classList.remove('fire'); $('#bzr').innerHTML = ropes(); $('#bzr').setAttribute('aria-label', `${G.lives} ip kaldı`); $('#bzn').textContent = `${w.w}: ${brief(w.m)}`;
  }
  world(); clock();
  setTimeout(() => { if (G !== me || G.end) return; if (!G.lives) over(); else ask(); }, ok ? (calm() ? 120 : 260) : 950);
};
act.bzsnd = (x, b) => { pref('ses', soundOn() ? '0' : '1'); b.innerHTML = ic(soundOn() ? 'sound' : 'mute'); b.setAttribute('aria-pressed', soundOn()); tone(1); };
const stop = () => { if (G) clearInterval(G.tk); awake(false); };
act.bzexit = () => { const d = G.onDone; if (G.ok || G.miss.size) keep(); stop(); G = null; d(); };
// What a game leaves behind: the missed words are due today, the found ones count as work done (and so as metres of the long climb).
function keep() {
  const t = dayNo(); G.miss.forEach((w, id) => { if (N.box[id] == null) N.box[id] = 0; N.due[id] = Math.min(N.due[id] ?? t, t); });
  if (G.ok) { const k = dayKey(), d = N.days[k] = N.days[k] || [0, 0, 0, 0]; d[3] += G.ok; }
  const [old = 0, plays = 0, day] = N.rec.c || []; N.rec = { ...N.rec, c: [Math.max(old, G.h), plays + 1, G.h > old ? dayKey() : day] }; save();
}
function over() {
  if (G.end) return; G.end = 1; const g = G, old = iceRecord(), rec = g.h > old; keep(); stop(); buzz(2); $('#bzo').querySelectorAll('button').forEach(b => { b.disabled = true; });
  setTimeout(() => {
    if (G !== g) return; const bad = [...g.miss.values()]; if (rec && g.h) tone(3);
    paint(`<main class="end"><header class="hd">${rec && g.h ? burst() : ''}<p class="kick">Buz tırmanışı</p><p class="bzbig"><b data-up="${g.h}">${g.h}</b> m</p><h1>${rec && g.h ? 'Yeni rekor!' : g.lives ? 'Süre doldu' : 'İpler bitti'}</h1><p class="lead">${g.ok} kelimeyi bildin${g.ok ? `, zirve yolculuğuna ${g.ok * 3} m eklendi` : ''}. ${!rec && old ? `Rekorun ${old} m.` : ''}</p></header><div class="page">${bad.length ? `<h2>Kaydığın kelimeler</h2><p class="dim">Bugünkü tekrarına eklendi.</p><ul class="wl">${bad.map(w => `<li><b lang="en">${esc(w.w)}</b><span>${esc(w.m)}</span></li>`).join('')}</ul>` : ''}</div><footer class="fin"><button class="b2" data-a="bzdone">Bitir</button><button class="b1" data-a="bzre">Yeniden tırman</button></footer></main>`, 'plain');
    act.bzdone = () => g.onDone(); act.bzre = () => iceClimb(g.onDone);
  }, 500);
}
