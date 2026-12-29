// The clinic for stubborn words: five that keep slipping are looked at from every side (parts, neighbours, sentences, a hook
// of one's own), then recalled by meaning and put together letter by letter. N.mn[id] = [hook, at]; N.lp[id] counts slips.
import { N, save, dayNo, dayKey, tick } from './store.js';
import { WORDS, GUIDE, EXS, STORIES, loadExs, loadStories, grade } from './data.js';
import { $, esc, ic, act, paint, bar, barMark, buzz, combo, ring, burst, awake, fin, toast, pref } from './ui.js';
import { getHalf, saveHalf, dropHalf } from './half.js';
import { partsHTML, mineHTML } from './parca.js';
import { wrongs, brief, formRe } from './words.js';

const ROUND = 5;
// on the lowest step and not newly taken up today: it has been met and has not stayed
const stuck = w => !N.kn[w.id] && N.box[w.id] === 0 && ((N.due[w.id] || 0) <= dayNo() || (N.lp[w.id] || 0) > 0) && /^[a-z]{3,}$/i.test(w.w);
const served = () => { const [d, ...ids] = String(pref('knk-done') || '').split(' '); return d === dayKey() ? ids : []; };
export const stubborn = () => { const had = new Set(served()); return WORDS.filter(w => stuck(w) && !had.has(w.id)).sort((a, b) => (N.lp[b.id] || 0) - (N.lp[a.id] || 0) || b.rank - a.rank); };
const byId = id => WORDS.find(w => w.id === id);
const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

// ---- looking at one word from every side
const example = w => (EXS && EXS[w.i]) || ['', ''];
const neighbours = w => { const g = GUIDE.syn.find(([, l]) => l.includes(w.w)); return g ? g[1].filter(x => x !== w.w).slice(0, 4) : []; };
function inStory(w) {
  for (const [i, s] of (STORIES || []).entries()) for (const [en] of s.p.flat()) if (en.includes(':' + w.w + '}')) return { n: i + 1, t: en.replace(/\{([^}:]+):([^}]+)\}/g, (_, f, x) => x === w.w ? `\u0001${f}\u0002` : f) };
  return null;
}
const lit = (s, w) => esc(s).replace(formRe(w.w), '<b>$1</b>');
function study(w) {
  const x = example(w), syn = neighbours(w), st = inStory(w), mine = (N.mn[w.id] || [''])[0];
  return `<div class="knk-card"><p class="knk-w en" lang="en">${esc(w.w)} <button class="rb" data-a="say|${esc(w.w)}" aria-label="Dinle">${ic('sound')}</button></p><p class="knk-m">${esc(w.m)}</p>${partsHTML(w.w)}
${syn.length ? `<p class="knk-l"><span>Yakın anlamlılar</span><b class="en" lang="en">${syn.map(esc).join(', ')}</b></p>` : ''}
${x[0] ? `<p class="knk-s en" lang="en">${lit(x[0], w)}</p>${x[1] ? `<p class="knk-t">${esc(x[1])}</p>` : ''}` : ''}
${st ? `<p class="knk-l"><span>Hikâyede (${st.n}. bölüm)</span></p><p class="knk-s en" lang="en">${esc(st.t).replace('\u0001', '<b>').replace('\u0002', '</b>')}</p>` : ''}</div>
<label class="knk-h"><span>Kendi ipucun <small>istersen</small></span><input id="knk-in" type="text" maxlength="90" autocomplete="off" autocapitalize="sentences" placeholder="Neye benzettin? Aklında ne canlandı?" value="${esc(mine)}"></label>`;
}
const keepHook = () => { const i = $('#knk-in'); if (!i || !K) return; const id = K.ids[K.i], t = i.value.trim(), old = (N.mn[id] || [''])[0]; if (t !== old) { N.mn[id] = [t, Date.now()]; save(); } };

// ---- the round: five to study, then each recalled twice (by meaning, then built), in another order
let K = null, home = () => {};
function steps(ids) { const n = ids.length, order = shuffle(ids.map((_, i) => i)), again = shuffle(order); return [...ids.map((_, i) => 't' + i), ...order.map(i => 'm' + i), ...again.map(i => 'k' + i)]; }
const keep = () => saveHalf('knk', 'Kelime kliniği', K.at, K.steps.length, { ids: K.ids, steps: K.steps, res: K.res });
export async function clinic(onDone, key) {
  await Promise.all([loadExs().catch(() => {}), loadStories().catch(() => {})]); home = onDone;
  const h = getHalf('knk'), ok = h && h.s.ids.every(byId) && h.n < h.s.steps.length;
  const ids = ok ? h.s.ids : stubborn().slice(0, ROUND).map(w => w.id); if (!ids.length) return toast('Takılan kelimen yok');
  K = ok ? { ids, steps: h.s.steps, res: h.s.res, at: h.n, key } : { ids, steps: steps(ids), res: [], at: 0, key };
  awake(true); draw(); if (ok) toast(`Kaldığın yerden: ${K.at + 1} / ${K.steps.length}`);
}
const head = () => bar('knexit', K.steps.map((_, j) => K.res[j] == null ? {} : { r: K.res[j] }), K.at, 'voc');
function draw() {
  const code = K.steps[K.at], w = byId(K.ids[+code.slice(1)]); K.i = +code.slice(1); K.lock = false;
  if (code[0] === 't') paint(`${head()}<main class="drill ls knk">${study(w)}<button class="b1" data-a="knnext">${K.steps[K.at + 1][0] === 't' ? 'Sıradaki kelime' : 'Şimdi hatırla'}</button></main>`, 'run', 'next');
  else if (code[0] === 'm') {
    const right = brief(w.m), opts = shuffle([right, ...wrongs(w).slice(0, 3).map(x => brief(x.m))]); K.right = right; K.opts = opts;
    paint(`${head()}<main class="drill ls knk"><div class="dtop lsd"><p class="src"><b>Anlamı hangisi?</b></p><p class="knk-w en" lang="en">${esc(w.w)}</p></div><div class="dopts bag lso lsturk" id="dopts">${opts.map((o, k) => `<button data-a="knpick|${k}">${esc(o)}</button>`).join('')}</div><div id="lsfb"></div></main>`, 'run', 'next');
  } else {
    const x = example(w), can = x[0] && formRe(w.w).test(x[0]), letters = [...w.w.toLowerCase()]; let tiles = shuffle(letters); if (new Set(letters).size > 1) while (tiles.join('') === w.w.toLowerCase()) tiles = shuffle(letters);
    K.tiles = tiles; K.pick = []; K.word = w.w.toLowerCase(); K.helped = false;
    paint(`${head()}<main class="drill ls knk"><div class="dtop lsd"><p class="src"><b>Harflerden kur</b><span>${letters.length} harf</span></p><p class="lstq">${esc(brief(w.m))}</p>${can ? `<p class="knk-s en" lang="en">${esc(x[0]).replace(formRe(w.w), '<span class="knk-gap">…</span>')}</p>` : ''}<div class="dans word" aria-live="polite"></div></div><div class="dpool knk-pool">${tiles.map((t, k) => `<button lang="en" data-a="knadd|${k}">${t}</button>`).join('')}</div><div id="lsfb"><button class="b1" data-a="kncheck" disabled>Kontrol et</button><div class="lsl"><button class="lsx" data-a="knhint">Bir harf ver</button><button class="lsx" data-a="kngive">Bilmiyorum</button></div></div></main>`, 'run', 'next');
    letterRow();
  }
  document.body.dataset.sec = 'voc';
}
const next = () => `<button class="b1 go" data-a="knnext"><span>${K.at + 1 < K.steps.length ? 'Devam' : 'Sonuç'}</span></button>`;
act.knnext = () => { if (!K) return; keepHook(); const code = K.steps[K.at]; if (code[0] !== 't' && !K.lock) return; K.at++; if (K.at >= K.steps.length) return end(); keep(); draw(); };
act.knexit = () => { keepHook(); awake(false); K = null; home(); };
const count = () => { tick('s'); const d = dayKey(), x = N.days[d] = N.days[d] || [0, 0, 0, 0]; x[3]++; };
function answered(ok) {
  K.res[K.at] = ok ? 1 : 0; barMark(K.at, ok); buzz(ok ? 1 : 2); combo(ok); count();
  if (K.at + 1 < K.steps.length) { K.at++; keep(); K.at--; } else complete();
  save();
}
act.knpick = (k, b) => {
  if (!K || K.lock) return; K.lock = true; const ok = K.opts[+k] === K.right;
  document.querySelectorAll('#dopts button').forEach((o, j) => { o.disabled = true; o.className = K.opts[j] === K.right ? 'ok' : o === b ? 'no' : ''; });
  answered(ok); const id = K.ids[K.i]; $('#lsfb').innerHTML = `${ok ? '' : mineHTML(id)}${next()}`; $('#lsfb .go').scrollIntoView({ block: 'nearest' });
};
function letterRow() {
  $('.dans').innerHTML = K.pick.length ? K.pick.map((t, j) => `<button lang="en" data-a="kndel|${j}">${K.tiles[t]}</button>`).join('') : '<span>Harflere sırayla dokun.</span>';
  document.querySelectorAll('.knk-pool button').forEach((b, i) => { b.disabled = K.pick.includes(i); });
  const c = $('[data-a=kncheck]'); if (c) c.disabled = K.pick.length < K.tiles.length;
}
act.knadd = i => { if (!K || K.lock || K.pick.includes(+i)) return; K.pick.push(+i); buzz(); letterRow(); if (K.pick.length === K.tiles.length) judge(false); };
act.kndel = j => { if (!K || K.lock) return; K.pick.splice(+j, 1); letterRow(); };
// one letter more, in its place: what was wrong after the last right one is taken back
act.knhint = () => {
  if (!K || K.lock) return; K.helped = true; let good = 0; while (good < K.pick.length && K.tiles[K.pick[good]] === K.word[good]) good++; K.pick.length = good;
  const i = K.tiles.findIndex((t, k) => t === K.word[good] && !K.pick.includes(k)); if (i >= 0) K.pick.push(i); buzz(); letterRow(); if (K.pick.length === K.tiles.length) judge(false);
};
function judge(gave) {
  if (!K || K.lock) return; K.lock = true; const made = K.pick.map(i => K.tiles[i]).join(''), ok = !gave && made === K.word, w = byId(K.ids[K.i]);
  $('.dans').classList.add(ok ? 'ok' : 'no'); document.querySelectorAll('.dans button,.knk-pool button').forEach(b => { b.disabled = true; });
  answered(ok && !K.helped);
  $('#lsfb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><h3>${ic(ok ? 'check' : 'x')}<span lang="en">${esc(w.w)}</span></h3><p>${ok ? (K.helped ? 'Harf alarak kurdun.' : 'Kendin kurdun.') : esc(w.m)}</p>${mineHTML(w.id)}</div>${next()}`; $('#lsfb .go').scrollIntoView({ block: 'nearest' });
}
act.kncheck = () => judge(false); act.kngive = () => judge(true);
// a word that was both recognised and built moves on; the others come back tomorrow, and the slip is counted
function complete() {
  const passed = K.ids.map((_, i) => K.steps.every((c, j) => c[0] === 't' || +c.slice(1) !== i || K.res[j] === 1));
  K.ids.forEach((id, i) => { if (passed[i]) grade(id, 2); else { N.lp[id] = (N.lp[id] || 0) + 1; grade(id, 0); } });
  pref('knk-done', [dayKey(), ...new Set([...served(), ...K.ids])].join(' '));
  K.done = { passed, ids: K.ids, left: stubborn().length }; if (K.key && N.plan) N.plan.done[K.key] = 1; dropHalf('knk');
}
function end() {
  awake(false); const { done: d, key } = K; K = null; const ok = d.passed.filter(Boolean).length, n = d.ids.length;
  paint(`<main class="end"><header class="hd ar">${ok === n ? burst() : ''}<p class="kick">Kelime kliniği</p>${ring(ok / n, `${ok} / ${n}`)}<h1>${ok === n ? 'Hepsi oturdu' : ok ? `${ok} kelime oturdu` : 'Bugün tanıştınız'}</h1><p class="lead">${ok < n ? `${n - ok} tanesi yarın yeniden karşına çıkacak. ` : ''}Sırada bekleyen inatçı kelime: ${d.left}.</p></header><div class="page"><ul class="wl st">${d.ids.map((id, i) => { const w = byId(id); return `<li${d.passed[i] ? '' : ' class="wl-no"'}><b class="en" lang="en">${esc(w.w)}</b><span>${esc(w.m)}</span></li>`; }).join('')}</ul>${d.left ? '<div class="box" style="margin-top:12px"><button class="rw" data-a="knmore"><span class="ti">' + ic('again') + '</span><span><b>5 kelime daha</b><small>Yaklaşık 5 dakika</small></span>' + ic('next') + '</button></div>' : ''}</div>${fin('kndone', key)}</main>`, 'plain');
  document.body.dataset.sec = 'voc';
}
act.knmore = () => clinic(home); act.kndone = () => home();
