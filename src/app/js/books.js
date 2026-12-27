// The shelf: every long reading text with a title and a cover of its own, so that one can choose what to read.
import { N } from './store.js';
import { BANK, bankQ, held, firsts } from './data.js';
import { esc, ic } from './ui.js';
export const KIND = { d: 'Doğa', t: 'Tarih', i: 'İnsan', k: 'Keşif', g: 'Gündelik' };
let L = null; export let KEPT = 0; // texts that wait for a mock
export function books() {
  if (!BANK || !BANK.titles) return []; if (!L) { const by = {}; for (const b of BANK.items) if (b.c === 'rea' && !b.ret) (by[b.p] = by[b.p] || []).push(b); L = Object.values(by).filter(g => BANK.titles[g[0].id]).map(g => ({ id: g[0].id, k: BANK.titles[g[0].id][0], t: BANK.titles[g[0].id][1], q: g })); }
  const got = new Map(firsts().filter(e => e[1] === 'rea').map(e => [e[3], e[2]])), old = id => N.er[id] && !got.has(id); // on the list of mistakes since the old app: read, though never counted
  const wait = held(); KEPT = 0; return L.filter(b => !wait(b.q[0]) || !++KEPT).map(b => { const l = b.q.filter(x => !N.flags[x.id]), s = l.filter(x => got.has(x.id) || old(x.id)); return { ...b, n: l.length, seen: s.length, ok: s.filter(x => got.get(x.id)).length, read: l.length > 0 && s.length === l.length }; }).filter(b => b.n);
}
export const bookQs = b => b.q.filter(x => !N.flags[x.id]).map(bankQ);
// One text a day, the same all day long, never one that has been read.
export function today(day) { const l = books().filter(b => !b.seen); return l.length ? l[day * 7919 % l.length] : null; }
const rnd = id => { let h = 2166136261; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ h >>> 15, 2246822519) ^ h << 7) >>> 0) / 4294967296; };
// Covers are drawn from the round mark of the answer form, in another way for each kind.
export function art(b) {
  const r = rnd(b.id); let s = ''; const o = () => [.14, .24, .42, .85][r() * 4 | 0];
  if (b.k === 'd') for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { const a = r() * 4 | 0, X = x * 40, Y = y * 40, p = [`M${X} ${Y}h40a40 40 0 0 1-40 40z`, `M${X + 40} ${Y}v40a40 40 0 0 1-40-40z`, `M${X + 40} ${Y + 40}h-40a40 40 0 0 1 40-40z`, `M${X} ${Y + 40}v-40a40 40 0 0 1 40 40z`][a]; s += `<path d="${p}" opacity="${o()}"/>`; }
  if (b.k === 't') for (let x = 0; x < 8; x++) { const h = 30 + r() * 78; s += `<path d="M${x * 25 + 2} 120v-${h.toFixed(0)}a10.500 10.500 0 0 1 21 0v${h.toFixed(0)}z" opacity="${o()}"/>`; }
  if (b.k === 'i') { const y = 48 + r() * 24; for (let x = 0; x < 6; x++) { const R = 18 + r() * 26, X = 14 + x * 35, w = r() < .45; s += `<circle cx="${X}" cy="${(y + (r() - .5) * 34).toFixed(0)}" r="${R.toFixed(0)}" ${w ? 'fill="none" stroke="#fff" stroke-width="3" opacity=".6"' : `opacity="${o()}"`}/>`; } }
  if (b.k === 'k') { const cx = 30 + r() * 140, cy = 20 + r() * 80, z = 70 + r() * 60; for (let y = 0; y < 6; y++) for (let x = 0; x < 10; x++) { const X = x * 20 + 10, Y = y * 20 + 10, d = Math.hypot(X - cx, Y - cy) / z, R = Math.max(1.6, 9 * (1 - d)); s += `<circle cx="${X}" cy="${Y}" r="${R.toFixed(1)}" opacity="${(d < 1 ? .9 - d * .5 : .3).toFixed(2)}"/>`; } }
  if (b.k === 'g') for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { const u = r() < .5, X = x * 40, Y = y * 40; s += r() < .22 ? `<circle cx="${X + 20}" cy="${Y + 20}" r="14" opacity="${o()}"/>` : `<path d="M${X} ${Y + (u ? 40 : 0)}a20 20 0 0 ${u ? 1 : 0} 40 0z" opacity="${o()}"/>`; }
  return `<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" fill="#fff" aria-hidden="true">${s}</svg>`;
}
const mark = b => b.read ? `<em class="${b.ok === b.n ? 'full' : ''}">${ic('check')}${b.ok} / ${b.n}</em>` : b.seen ? `<em>${b.seen} / ${b.n} soru</em>` : '';
export const card = b => `<button class="bk ${b.k}${b.read ? ' rd' : ''}" data-a="book|${b.id}">${art(b)}<span><small>${KIND[b.k]}</small><b>${esc(b.t)}</b></span>${mark(b)}</button>`;
export const wide = (b, note) => `<button class="bk wd ${b.k}" data-a="book|${b.id}|bugun">${art(b)}<span><small>Günün metni</small><b>${esc(b.t)}</b><small>${note}</small></span></button>`;
