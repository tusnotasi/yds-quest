// A serial story that carries the words to learn. Reading: the marked words open with a touch, every paragraph has its
// Turkish, and it can be read aloud with the sentence lit. After it: what each word meant there, and three questions on
// what happened. N.hk[id] = [when, right, of]; a check left half way is kept in half.js.
import { N, save, dayNo, dayKey, tick } from './store.js';
import { WORDS, STORIES, loadStories, grade, loadExs } from './data.js';
import { $, esc, ic, act, paint, bar, barMark, buzz, combo, ring, burst, awake, fin, toast, pref } from './ui.js';
import { getHalf, saveHalf, dropHalf } from './half.js';
import { openWord } from './ask.js';
import { wrongs, brief } from './words.js';
import { partsHTML } from './parca.js';

export const SERIES = 'Martı Adası Feneri';
let BY = null;
const wordOf = w => { if (!BY) BY = new Map(WORDS.map(x => [x.w, x])); return BY.get(w); };
const MARK = /\{([^}:]+):([^}]+)\}/g;
export const plain = s => s.replace(MARK, '$1');
export const targets = s => [...new Set([...s.p.flat().map(x => x[0]).join(' ').matchAll(MARK)].map(m => m[2]))];
const state = w => { const x = wordOf(w); return !x ? '' : N.kn[x.id] || (N.box[x.id] || 0) >= 4 ? 'known' : N.box[x.id] != null ? 'learn' : 'new'; };
export const newIn = s => targets(s).filter(w => state(w) === 'new').length;
export const nextStory = () => STORIES && (STORIES.find(s => !N.hk[s.id]) || null);

// the lighthouse at night; every chapter has its own sky
export const beacon = (n, cls = 'bcn') => {
  const sky = [['#1b1f4a', '#4a3a78'], ['#14304f', '#2f6c7a'], ['#2a1a40', '#7a3b63'], ['#101c3c', '#35507d'], ['#0f2f33', '#2d6a5b'], ['#1a1c22', '#4b5566'], ['#2b1c2e', '#96534a'], ['#13294b', '#c67a4e']][(n - 1) % 8];
  return `<svg class="${cls}" viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="bs${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="360" height="150" fill="url(#bs${n})"/>${[[30, 22], [74, 44], [118, 18], [160, 36], [214, 16], [332, 30], [306, 62], [50, 70]].map(([x, y], i) => `<circle class="st" style="--i:${i}" cx="${x}" cy="${y}" r="1.4" fill="#fff"/>`).join('')}<g class="beam"><path d="M266 46 L40 18 L40 76 Z" fill="#ffe9a8" opacity=".22"/></g><path d="M208 150 L232 112 L256 104 L292 108 L330 128 L360 132 V150 Z" fill="#0b0d1c"/><path d="M254 106 L259 54 H273 L278 106 Z" fill="#e9e3d6"/><path d="M256 86 H276 L277 96 H255 Z M258 66 H274 L275 74 H257 Z" fill="#b4464e"/><rect x="257" y="40" width="18" height="12" rx="2" fill="#ffd96b"/><path d="M255 40 L266 30 L277 40 Z" fill="#0b0d1c"/><circle class="glow" cx="266" cy="46" r="13" fill="#ffd96b" opacity=".35"/><path d="M0 128 Q40 120 80 128 T160 128 T240 128 T320 128 T400 128 V150 H0 Z" fill="#0d1230" opacity=".85"/><path d="M0 138 Q45 131 90 138 T180 138 T270 138 T360 138 V150 H0 Z" fill="#080b20"/></svg>`;
};

// ---- the list
export function storyList() {
  const nx = nextStory();
  return `<ul class="hkl">${STORIES.map((s, i) => { const r = N.hk[s.id], h = getHalf('h:' + s.id), n = i + 1;
    return `<li><button data-a="hkopen|${s.id}">${beacon(n, 'bcn sm')}<span><em>${n}. bölüm</em><b>${esc(s.tr)}</b><small>${h ? `Yoklama yarıda: ${h.n} / ${h.of}` : r ? `Okundu · yoklamada ${r[1]} / ${r[2]}` : `${targets(s).length} kelime${newIn(s) ? `, ${newIn(s)} tanesi yeni` : ''}`}</small></span>${nx === s ? '<i class="hot">Sıradaki</i>' : r ? ic('check') : ''}</button></li>`; }).join('')}</ul>`;
}
export const storyCard = () => { if (!STORIES) return ''; const s = nextStory() || STORIES[0], n = STORIES.indexOf(s) + 1, done = STORIES.filter(x => N.hk[x.id]).length;
  return `<div class="hkrow"><button class="hkgo" data-a="hkopen|${s.id}">${beacon(n, 'bcn sm')}<span><em>Hikâye · ${n}. bölüm</em><b>${esc(s.tr)}</b><small>${done === STORIES.length ? 'Hepsini okudun' : `Okuyarak ${targets(s).length} kelime`}</small></span></button><button class="hkall" data-a="nav|kelime-hikaye" aria-label="Bütün bölümler, ${done} / ${STORIES.length} okundu">${ic('book')}</button></div>`; };

// ---- reading
let H = null, home = () => {}, speaking = false;
const sentence = ([en, tr], i) => `<span class="hksn" data-i="${i}">${esc(en).replace(MARK, (_, form, w) => `<span class="hkv ${state(w)}" data-a="hkword|${w}|${i}" role="button" tabindex="0">${form}</span>`)}</span>`;
export async function openStory(id, onDone, key) {
  await Promise.all([loadStories(), loadExs().catch(() => {})]); const s = STORIES.find(x => x.id === id); if (!s) return onDone(); home = onDone;
  H = { s, n: STORIES.indexOf(s) + 1, key }; if (getHalf('h:' + id)) return check(); read();
}
function read() {
  const { s, n } = H; let i = 0; stop();
  paint(`<main class="hkr"><header class="hkh">${beacon(n)}<button class="rb" data-a="hkexit" aria-label="Çık">${ic('x')}</button><div><em>${SERIES} · ${n}. bölüm</em><h1 lang="en">${esc(s.t)}</h1><p>${esc(s.tr)}</p></div></header>
<div class="hkt"><div class="hktools"><button class="b2" data-a="hkplay">${ic('play')}<span>Dinle</span></button><p>İşaretli kelimeye dokun: anlamı açılır.</p></div>
${s.p.map((p, k) => `<section class="hkp"><p class="en" lang="en">${p.map(x => sentence(x, i++)).join(' ')}</p><button class="hktr" data-a="hktr|${k}" aria-expanded="false">Türkçesi</button><p class="hkx" hidden>${p.map(x => esc(x[1])).join(' ')}</p></section>`).join('')}
<button class="b1" data-a="hkcheck">Kelimeleri yokla</button></div></main>`, 'run', 'next'); document.body.dataset.sec = 'voc';
  const at = +pref('hky-' + s.id) || 0, el = at > 1 && $(`.hksn[data-i="${at}"]`); if (el) { scrollTo({ top: el.getBoundingClientRect().top + scrollY - 90, behavior: 'instant' }); toast('Kaldığın cümleden'); }
}
// which sentence one got to is kept while reading (not the pixel: opened translations change the height)
addEventListener('scroll', () => { if (!H || !$('.hkr')) return; const el = [...document.querySelectorAll('.hksn')].find(e => e.getBoundingClientRect().bottom > 110); pref('hky-' + H.s.id, el ? el.dataset.i : 0); }, { passive: true });
act.hktr = (k, b) => { const x = b.nextElementSibling; x.hidden = !x.hidden; b.setAttribute('aria-expanded', !x.hidden); buzz(); };
act.hkword = arg => { const [w, i] = arg.split('|'); buzz(); openWord(w, plain(H.s.p.flat()[+i][0])); };
act.hkexit = () => { stop(); awake(false); H = null; home(); };
// read aloud, a sentence at a time, the one being read lit
function stop() { if (!speaking) return; speaking = false; try { speechSynthesis.cancel(); } catch (e) {} document.querySelectorAll('.hksn.on').forEach(e => e.classList.remove('on')); const b = $('[data-a=hkplay] span'); if (b) b.textContent = 'Dinle'; }
function say(all, i) {
  if (!speaking || !H || !$('.hkr')) return stop(); document.querySelectorAll('.hksn.on').forEach(e => e.classList.remove('on')); if (i >= all.length) return stop();
  const el = document.querySelector(`.hksn[data-i="${i}"]`); el.classList.add('on'); el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  const u = new SpeechSynthesisUtterance(plain(all[i][0])); u.lang = 'en-GB'; u.rate = .9; u.onend = () => say(all, i + 1); u.onerror = () => stop(); speechSynthesis.speak(u);
}
act.hkplay = () => { if (speaking) return stop(); try { speechSynthesis.cancel(); speaking = true; $('[data-a=hkplay] span').textContent = 'Durdur'; say(H.s.p.flat(), 0); } catch (e) { speaking = false; toast('Bu cihaz sesli okuyamıyor'); } };

// ---- what did the words mean there, and what happened
const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
// up to twelve words, those least known first; then the three questions
function steps() {
  const rank = { new: 0, learn: 1, known: 2 }, words = shuffle(targets(H.s)).sort((a, b) => rank[state(a)] - rank[state(b)]).slice(0, 12);
  return [...words, ...H.s.q.map((_, i) => '?' + i)];
}
function check() {
  const h = getHalf('h:' + H.s.id); stop(); awake(true);
  if (h && h.s.list.every(x => x[0] === '?' ? H.s.q[+x.slice(1)] : wordOf(x)) && h.n < h.of) { H.list = h.s.list; H.i = h.n; H.res = h.s.res; H.added = h.s.added; ask(); toast(`Kaldığın yerden: ${H.i + 1} / ${H.list.length}`); }
  else { H.list = steps(); H.i = 0; H.res = []; H.added = 0; ask(); }
}
act.hkcheck = () => check();
// the sentence of the story a word stands in, with the word lit
const around = w => { for (const [en] of H.s.p.flat()) if (en.includes(':' + w + '}')) return esc(en).replace(MARK, (_, form, x) => x === w ? `<b class="hkw">${form}</b>` : form); return ''; };
function ask() {
  const x = H.list[H.i]; H.lock = false;
  let top, opts;
  if (x[0] === '?') { const q = H.s.q[+x.slice(1)]; H.right = q[1]; opts = shuffle(q.slice(1)); top = `<p class="src"><b>Ne oldu?</b></p><p class="hkq">${esc(q[0])}</p>`; }
  else { const w = wordOf(x); H.right = brief(w.m); opts = shuffle([H.right, ...wrongs(w).slice(0, 3).map(y => brief(y.m))]); top = `<p class="src"><b>Burada ne demek?</b></p><p class="hks en" lang="en">${around(x)}</p>`; }
  H.opts = opts;
  paint(`${bar('hkback', H.list.map((_, j) => H.res[j] == null ? {} : { r: H.res[j] }), H.i, 'voc')}<main class="drill ls"><div class="dtop lsd">${top}</div><div class="dopts bag lso lsturk" id="dopts">${opts.map((o, k) => `<button data-a="hkpick|${k}">${esc(o)}</button>`).join('')}</div><div id="lsfb"></div></main>`, 'run', 'next');
  document.body.dataset.sec = 'voc';
}
act.hkback = () => { awake(false); H.list = null; read(); };
act.hkpick = (k, b) => {
  if (!H || H.lock) return; H.lock = true; const x = H.list[H.i], ok = H.opts[+k] === H.right; buzz(ok ? 1 : 2); combo(ok);
  document.querySelectorAll('#dopts button').forEach((o, j) => { o.disabled = true; o.className = H.opts[j] === H.right ? 'ok' : o === b ? 'no' : ''; });
  H.res[H.i] = ok ? 1 : 0; barMark(H.i, ok);
  tick('s'); const day = dayKey(), d = N.days[day] = N.days[day] || [0, 0, 0, 0]; d[3]++;
  if (x[0] !== '?') keepWord(wordOf(x), ok);
  if (H.i + 1 < H.list.length) saveHalf('h:' + H.s.id, `Hikâye: ${H.n}. bölüm`, H.i + 1, H.list.length, { list: H.list, res: H.res, added: H.added }); else finish();
  save();
  const w = x[0] === '?' ? null : wordOf(x);
  $('#lsfb').innerHTML = `${w ? `<div class="fb ${ok ? 'ok' : 'no'}"><h3>${ic(ok ? 'check' : 'x')}<span lang="en">${esc(w.w)}</span></h3><p>${esc(w.m)}</p>${partsHTML(w.w)}</div>` : ''}<button class="b1 go" data-a="hknext"><span>${H.i + 1 < H.list.length ? 'Devam' : 'Sonuç'}</span></button>`;
  $('#lsfb .go').scrollIntoView({ block: 'nearest' });
};
// a word met here for the first time joins the word rounds; a known one that was missed comes back
function keepWord(w, ok) {
  if (N.box[w.id] != null) { if (!ok) grade(w.id, 0); return; }
  if (ok && (N.kn[w.id] || N.hk[H.s.id])) return; // said to be known and shown to be, or met in an earlier reading
  delete N.kn[w.id]; N.box[w.id] = ok ? 2 : 0; N.star[w.id] = 1; N.due[w.id] = dayNo() + (ok ? 4 : 1); H.added++;
}
function finish() {
  const words = H.list.map((x, i) => [x, H.res[i]]).filter(([x]) => x[0] !== '?'), asked = H.list.length - words.length;
  H.done = { ok: words.filter(x => x[1]).length, of: words.length, got: H.res.slice(words.length).filter(Boolean).length, asked, words };
  N.hk[H.s.id] = [Date.now(), H.done.ok, H.done.of]; if (H.key && N.plan) N.plan.done[H.key] = 1; dropHalf('h:' + H.s.id); pref('hky-' + H.s.id, 0);
}
act.hknext = () => { if (!H || !H.lock) return; H.i++; if (H.i < H.list.length) ask(); else end(); };
function end() {
  awake(false); const { done: d, n, added, key } = H, nx = STORIES[n] || null, p = d.of ? d.ok / d.of : 1;
  paint(`<main class="end"><header class="hd ar">${p >= .9 ? burst() : ''}<p class="kick">${n}. bölüm tamam</p>${ring(p, `${d.ok} / ${d.of}`)}<h1>${d.ok === d.of ? 'Kelimelerin hepsi cebinde' : `${d.ok} kelimeyi yerinde tanıdın`}</h1><p class="lead">Olayı anlama: ${d.got} / ${d.asked}.${added ? ` ${added} kelime kelime turuna eklendi.` : ''}</p></header><div class="page">${nx ? `<button class="hkc" data-a="hkopen|${nx.id}">${beacon(n + 1)}<span><em>Sıradaki · ${n + 1}. bölüm</em><b>${esc(nx.tr)}</b><small>Devamını oku</small></span></button>` : '<p class="dim">Hikâyenin sonuna geldin.</p>'}<h2>Bu bölümün kelimeleri</h2><ul class="wl st">${d.words.map(([x, ok]) => `<li${ok ? '' : ' class="wl-no"'}><b class="en" lang="en">${esc(x)}</b><span>${esc(wordOf(x).m)}</span></li>`).join('')}</ul></div>${fin('hkdone', key)}</main>`, 'plain');
  document.body.dataset.sec = 'voc';
}
act.hkdone = () => { H = null; home(); };
