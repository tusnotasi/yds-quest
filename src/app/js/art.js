// A poster for each of the ten sections: what its questions ask, drawn with the round and long marks of the answer form.
// The middle 120 x 120 also works alone, as a small badge.
const c = (x, y, r, o) => `<circle cx="${x}" cy="${y}" r="${r}" opacity="${o}"/>`, b = (x, y, w, h, o, r = h / 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" opacity="${o}"/>`;
const ln = (x, y, w, h, r = h / 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="#fff" stroke-width="4"/>`;
const L = .3, M = .55;
const P = {
  voc: () => [20, 60, 100, 140, 180].flatMap(x => [20, 60, 100].map(y => x === 100 && y === 60 ? c(x, y, 18, 1) : c(x, y, 13, L))).join(''), // one of many
  gra: () => b(-20, 8, 62, 28, L, 7) + b(48, 8, 48, 28, M, 7) + b(102, 8, 74, 28, L, 7) + b(182, 8, 40, 28, L, 7) + b(-20, 46, 84, 28, L, 7) + b(70, 46, 60, 28, 1, 7) + b(136, 46, 90, 28, L, 7) + b(-20, 84, 44, 28, L, 7) + b(30, 84, 74, 28, L, 7) + b(110, 84, 46, 28, M, 7) + b(162, 84, 60, 28, L, 7), // parts that fit
  clo: () => b(-10, 16, 90, 12, L) + b(90, 16, 130, 12, L) + b(-10, 40, 160, 12, L) + b(160, 40, 60, 12, L) + b(-10, 64, 62, 12, L) + ln(64, 57, 72, 26, 9) + b(148, 64, 70, 12, L) + b(-10, 90, 110, 12, L) + b(110, 90, 110, 12, L), // a gap in a text
  com: () => '<path d="M94 16a44 44 0 0 0 0 88z"/><path d="M108 16a44 44 0 0 1 0 88z" opacity=".5"/>' + c(20, 60, 12, L) + c(182, 60, 12, L), // two halves
  tra: () => c(76, 60, 40, .42) + c(124, 60, 40, .42) + '<path d="M100 28a40 40 0 0 1 0 64a40 40 0 0 1 0-64z"/>' + c(8, 60, 10, L) + c(192, 60, 10, L), // the same thing in two languages
  rea: () => [14, 30, 46, 62, 78, 94].map((y, i) => b(-22, y, 48, 8, L) + (i === 2 ? '' : b(44, y, 50, 8, M)) + b(106, y, i === 5 ? 34 : 50, 8, M) + b(174, y, 50, 8, L)).join('') + b(40, 40, 58, 20, 1, 7), // the sentence that settles it
  dia: () => b(44, 14, 84, 40, 1, 20) + '<path d="M58 44l-6 22 24-13z"/>' + b(74, 68, 84, 38, .45, 19) + b(-30, 68, 60, 38, L, 19) + b(172, 14, 60, 40, L, 20), // a talk
  res: () => b(56, 30, 88, 22, 1) + b(56, 68, 88, 22, 1) + b(-30, 30, 62, 22, L) + b(-30, 68, 62, 22, L) + b(168, 30, 62, 22, L) + b(168, 68, 62, 22, L), // equals
  par: () => b(44, 10, 112, 12, M) + b(44, 30, 80, 12, M) + ln(44, 51, 112, 20, 8) + b(44, 80, 112, 12, M) + b(44, 100, 64, 12, M) + [10, 30, 55, 80, 100].map(y => b(-30, y, 56, 12, L) + b(174, y, 60, 12, L)).join(''), // a sentence missing
  irr: () => [-4, 28, 60].map(x => c(x, 72, 13, M)).join('') + c(100, 34, 17, 1) + [140, 172, 204].map(x => c(x, 72, 13, M)).join('') + '<circle cx="100" cy="72" r="13" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>', // one out of line
};
export const secArt = (k, cls = '') => P[k] ? `<svg class="sa ${cls}" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" fill="#fff" aria-hidden="true">${P[k]()}</svg>` : '';
// The pattern behind the header of the first page, chosen by the person. It grows out of the upper right corner.
const at = (x, y) => Math.hypot(300 - x, y), grid = (n, f) => Array.from({ length: n * n }, (_, i) => f(i % n, i / n | 0)).join('');
const H = {
  isin: () => Array.from({ length: 6 }, (_, i) => { const p = a => `${(300 - 460 * Math.cos(a)).toFixed(1)} ${(460 * Math.sin(a)).toFixed(1)}`, a = (i * 16 + 3) * Math.PI / 180; return `<path d="M300 0L${p(a)}L${p(a + .14)}z" opacity="${.75 - i * .07}"/>`; }).join('') + c(300, 0, 62, .9),
  dalga: () => Array.from({ length: 8 }, (_, i) => `<path d="M-20 ${i * 34 + 6}${'q20 -26 40 0t40 0'.concat(' 40 0'.repeat(6))}" fill="none" stroke="#fff" stroke-width="${9 - i * .8}" stroke-linecap="round" opacity="${.85 - i * .08}"/>`).join(''),
  yaprak: () => grid(5, (x, y) => { const X = x * 60, Y = y * 60, k = (x * 7 + y * 5 + x * y) % 4; return `<path d="${[`M${X} ${Y}h60a60 60 0 0 1-60 60z`, `M${X + 60} ${Y}v60a60 60 0 0 1-60-60z`, `M${X + 60} ${Y + 60}h-60a60 60 0 0 1 60-60z`, `M${X} ${Y + 60}v-60a60 60 0 0 1 60 60z`][k]}" opacity="${[.9, .5, .7, .35][(x + 2 * y) % 4]}"/>`; }),
  nokta: () => grid(12, (x, y) => { const X = x * 25 + 12, Y = y * 25 + 12, r = 11.5 - at(X, Y) / 27; return r > 1 ? c(X, Y, r.toFixed(1), .85) : ''; }),
  gece: () => '<path d="M236 58a56 56 0 1 0 30 98a46 46 0 0 1-30-98z"/>' + [[40, 40, 3], [92, 84, 5], [130, 28, 4], [60, 142, 4], [128, 178, 3], [276, 40, 4], [180, 22, 3], [22, 96, 3], [206, 214, 5], [266, 232, 3], [152, 236, 3], [96, 226, 4]].map(([x, y, r]) => c(x, y, r, .9)).join(''),
};
export const homeArt = (k, cls = 'ha') => H[k] ? `<svg class="${cls}" viewBox="0 0 300 300" preserveAspectRatio="xMaxYMin slice" fill="#fff" aria-hidden="true">${H[k]()}</svg>` : '';
// A filled-in answer form for a mock: its own pattern before, the share of right answers after.
export function formArt(id, share = null) {
  let h = 7; for (const x of id) h = h * 31 + x.charCodeAt(0) | 0; const r = () => { h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }, rows = Array.from({ length: 12 }, () => r() * 5 | 0);
  let s = ''; for (let i = 0; i < 60; i++) { const x = i % 10, y = i / 10 | 0, on = share == null ? rows[y + (x > 4 ? 6 : 0)] === x % 5 : i < share * 60; s += c(x * 20 + (x > 4 ? 14 : 6), y * 20 + 10, 7, on ? .95 : L); }
  return `<svg class="sa" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" fill="#fff" aria-hidden="true">${s}</svg>`;
}
