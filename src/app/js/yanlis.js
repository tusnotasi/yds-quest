// The rules behind one's own misses: every sentence that was once answered wrongly, gathered by what it asks, with the
// gap still open. Think, touch, read why. Nothing is scored or stored: it is all read off the answers already kept.
import { N } from './store.js';
import { loadBank, getQ, BANK } from './data.js';
import { SPOT, marksOf } from './spots.js';
import { $, esc, md, ic, act, buzz } from './ui.js';
import { around } from './fark.js';
import { whyHTML, noteFor } from './quiz.js';
import { termsIn } from './terim.js';

const SECS = new Set(['gra', 'clo', 'com', 'voc']); // one sentence carries the question; a reading question needs its whole text
const STEP = 6, GAP = /\[\[____\]\]|_{2,}|-{3,}/g;

// {id, sec, at: the last miss, right: answered right since}
export function missedList() {
  const m = new Map();
  for (const [at, sec, ok, id] of [...N.ev].sort((a, b) => a[0] - b[0])) {
    if (!SECS.has(sec) || N.flags[id]) continue; const x = m.get(id);
    if (!ok) m.set(id, { id, sec, at, right: false }); else if (x) x.right = true;
  }
  return [...m.values()];
}
// by spot: the one with most still open first
function groups() {
  const g = {};
  for (const x of missedList()) { const c = marksOf(x.id)[0], k = `${x.sec}:${c}`; if (SPOT[k]) (g[k] = g[k] || []).push(x); }
  return Object.entries(g).map(([k, l]) => ({ k, l: l.sort((a, b) => a.right - b.right || b.at - a.at), open: l.filter(x => !x.right).length })).sort((a, b) => b.open - a.open || b.l.length - a.l.length || SPOT[b.k][2] - SPOT[a.k][2]);
}
export const missedIn = spot => missedList().filter(x => `${x.sec}:${marksOf(x.id)[0]}` === spot).length;

// the sentence with its own gap open, or filled with the right choice; the other gaps of a cloze text stay dots
function sentence(q, filled) {
  let t = around(q); const mine = q.sec === 'clo' && (String(q.s).match(/^(\d+) numaralı/) || [])[1];
  const parts = q.o[q.a].split(' / '), put = w => filled ? `<b>${esc(w)}</b>` : '<mark class="gap">&nbsp;</mark>';
  let h = esc(t);
  if (mine) return h.replace(/\((\d\d)\)\s*_{2,}/g, (m, k) => k === mine ? put(q.o[q.a]) : '…');
  const n = (h.match(GAP) || []).length; let i = 0;
  return h.replace(GAP, () => { const k = i++; return n === parts.length ? put(parts[k]) : k ? '…' : put(q.o[q.a]); });
}

let only = '', shown = {}, ui = null;
const Q = new Map();
const card = (x, q) => `<li class="yd-c" id="yd-${esc(x.id.replace(':', '_'))}"><p class="yd-s en" lang="en">${sentence(q, false)}</p>${x.right ? `<p class="yd-ok">${ic('check')}Sonra doğru yaptın</p>` : ''}<button class="b2 sm yd-b" data-a="ydsee|${esc(x.id)}">Cevabı gör</button></li>`;
async function fill(box, g) {
  const n = shown[g.k] || STEP, l = g.l.slice(0, n), qs = await Promise.all(l.map(x => getQ(x.id).catch(() => null))); qs.forEach((q, i) => q && Q.set(l[i].id, q));
  if (!box.isConnected) return;
  box.innerHTML = `<ul class="yd-l">${l.map((x, i) => qs[i] ? card(x, qs[i]) : '').join('')}</ul>${g.l.length > n ? `<button class="b2 yd-m" data-a="ydmore|${g.k}">${g.l.length - n} soru daha</button>` : ''}`;
}
export function mistakesPage(parts, again) {
  ui = parts; const top = () => ui.hd('Yanlışlarının kuralları', 'Kaçırdığın sorular konu konu. Önce aklından cevapla, sonra dokun. Puan yok, süre yok.', { back: 'calis', art: 'gra' });
  // what a question asks is read off the bank: nothing is said before it is there
  if (!BANK) { ui.shell(top() + '<main class="page"></main>'); return loadBank().then(again).catch(() => {}); }
  const g = groups(), all = g.reduce((a, x) => a + x.l.length, 0), open = g.reduce((a, x) => a + x.open, 0);
  if (only && !g.some(x => x.k === only)) only = '';
  const list = only ? g.filter(x => x.k === only) : g;
  ui.shell(top() + `<main class="page">${all ? `<p class="dim yd-n">${all} soru kaçırdın${all - open ? `; ${all - open} tanesini sonra doğru yaptın` : ''}. En çok açığı olan konu en üstte.</p>${only ? '<button class="lnk yd-all" data-a="ydall">Bütün konuları göster</button>' : ''}<div class="acc">${list.map((x, i) => `<details class="yd-g" data-sec="${x.k.slice(0, 3)}" data-k="${x.k}" ${i ? '' : 'open'}><summary>${ui.badge(x.k.slice(0, 3))}<b>${esc(SPOT[x.k][0])}</b><span>${x.open ? x.open + ' açık' : ic('check')}</span></summary><div class="yd-in"></div></details>`).join('')}</div>` : `<section class="clr"><i>${ic('check')}</i><b>Henüz kaçırdığın soru yok</b><p>Yanlış yaptığın dilbilgisi, cloze, cümle tamamlama ve kelime soruları burada toplanır.</p></section>`}</main>`);
  if (!all) return;
  document.querySelectorAll('.yd-g').forEach(d => {
    const x = list.find(y => y.k === d.dataset.k), box = d.querySelector('.yd-in'), load = () => { if (d.open && !box.childElementCount) fill(box, x); };
    d.addEventListener('toggle', load); load();
  });
}
act.ydsee = (id, b) => {
  const q = Q.get(id); if (!q) return; buzz(); const li = b.closest('.yd-c'), was = N.cp[id] && N.cp[id][0], j = was ? q.o.indexOf(was) : -1;
  li.querySelector('.yd-s').innerHTML = sentence(q, true);
  b.outerHTML = `<div class="yd-a">${whyHTML(q)}${j >= 0 && j !== q.a ? `<div class="yd-w"><p><i>Bir keresinde seçtiğin</i><b lang="en">${esc(was)}</b></p>${noteFor(q, j)}</div>` : ''}</div>`;
  termsIn(li.querySelector('.yd-a'));
};
act.ydmore = k => { const g = groups().find(x => x.k === k), box = document.querySelector(`.yd-g[data-k="${k}"] .yd-in`); if (g && box) { shown[k] = (shown[k] || STEP) + STEP; fill(box, g); } };
act.ydall = () => { only = ''; mistakesPage(ui, () => {}); };
// from the map: this one spot; from the list of pages: all of them
act.ydgo = k => { only = k || ''; shown = {}; act.nav('calis-yanlis'); };
