// Today's plan as a climb: a camp for every part of the plan, the summit when all are done. It moves from where it was last seen, so that a finished part is felt.
import { dayKey } from './store.js';
import { calm, pref, painted } from './ui.js';
import { PEAKS, standing, strip } from './zirve.js';
const P = [[52, 154], [128, 146], [178, 124], [232, 118], [222, 96], [262, 82], [256, 62], [286, 36]];
const LEN = P.slice(1).map((b, i) => Math.hypot(b[0] - P[i][0], b[1] - P[i][1])), ALL = LEN.reduce((a, b) => a + b, 0);
export const at = f => { let d = Math.max(0, Math.min(1, f)) * ALL, i = 0; while (i < LEN.length - 1 && d > LEN[i]) d -= LEN[i++]; const t = LEN[i] ? d / LEN[i] : 0; return [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t]; };
const path = 'M' + P.map(p => p.join(' ')).join('L');
export function climbHTML(done, total) {
  if (!total) return ''; const [, , , sky, mt, far] = PEAKS[standing().k], f = done / total, left = total - done, [x, y] = at(f), top = !left;
  const camps = Array.from({ length: total }, (_, i) => { const [a, b] = at((i + 1) / total); return i === total - 1 ? '' : `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="6.5" class="${i < done ? 'on' : ''}"/>`; }).join('');
  return `<div class="clm${top ? ' top' : ''}"><svg viewBox="0 0 408 168" role="img" aria-label="Bugünün planında ${total} parçanın ${done} tanesi bitti"><defs><linearGradient id="csk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".55" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient><linearGradient id="cmt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${far}"/><stop offset="1" stop-color="${mt}"/></linearGradient></defs>
<rect width="408" height="168" fill="url(#csk)"/><circle class="sun" cx="372" cy="${118 - 74 * f}" r="24" fill="#ffd47a"/><path d="M-10 168 84 96l86 72zM262 168 366 90l60 78z" fill="${far}" opacity=".7"/>
<path d="M30 168 276 34c6-6 14-6 20 0l118 134z" fill="url(#cmt)"/><path d="M286 30c4 0 7 2 10 4l24 27-12 4-10-8-10 11-12-10-12 6 16-30c2-3 3-4 6-4z" fill="#fff" opacity=".92"/>
<path class="way" d="${path}"/><path class="gone" d="${path}" pathLength="100" style="stroke-dasharray:${(f * 100).toFixed(1)} 100"/><g class="camps">${camps}</g>
${top ? '<g class="flag"><path d="M286 36V6" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path class="cloth" d="M288 7h30l-7 9 7 9h-30z" fill="#ffd166"/></g>' : ''}<g class="me" style="transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px)" data-f="${f}"><circle r="11" fill="#fff"/><circle r="5.5" fill="#d1326f"/></g></svg>
<p><small>Bugünün tırmanışı</small><b>${top ? 'Zirvedesin' : !done ? `Zirveye ${left} durak` : left === 1 ? 'Son durak' : `${left} durak kaldı`}</b></p>${strip()}</div>`;
}
// On a result page it goes to the top, where the finishing is looked at.
painted.push(() => { const c = document.querySelector('.end .endc'), page = document.querySelector('.end > .page'); if (c && page) page.prepend(c); climbMove(); });
// From the place last shown today to the place now.
export function climbMove() {
  const me = document.querySelector('.clm .me'); if (!me) return; const to = +me.dataset.f, [d, v] = String(pref('climb') || '').split(':'), from = d === dayKey() ? +v : 0; pref('climb', dayKey() + ':' + to);
  if (from >= to || calm() || !me.animate) return;
  const k = Array.from({ length: 24 }, (_, i) => { const [x, y] = at(from + (to - from) * i / 23); return { transform: `translate(${x}px,${y - (i % 2 ? 2.5 : 0)}px)` }; });
  me.animate(k, { duration: 1400, delay: 250, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'backwards' });
}
