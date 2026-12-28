// The word map: one point for every word the exams keep asking, the most frequent at the top. What is learnt lights up.
import { N } from './store.js';
import { WORDS, learnt } from './data.js';
import { esc, pref, calm, painted, act, buzz } from './ui.js';
const COLS = 44, STATE = { k: 'biliyorsun', l: 'öğreniyorsun', s: 'sırada', n: 'bakmadın' };
let TOP = null;
export const top = () => TOP || (TOP = WORDS.filter(w => (w.p || 0) >= 3).sort((a, b) => b.rank - a.rank || a.i - b.i));
export const mapState = w => learnt(w.id) ? 'k' : N.box[w.id] != null ? 'l' : N.star[w.id] ? 's' : 'n';
export function mapHTML() {
  const l = top(), s = l.map(mapState).join(''), n = { k: 0, l: 0, s: 0, n: 0 }; for (const c of s) n[c]++;
  return `<div class="vmap"><svg viewBox="0 0 ${COLS * 10} ${Math.ceil(l.length / COLS) * 10}" data-s="${s}" role="img" aria-label="Sık çıkan ${l.length} kelime: ${Object.keys(n).map(k => `${n[k]} ${STATE[k]}`).join(', ')}">${[...s].map((c, i) => `<circle cx="${i % COLS * 10 + 5}" cy="${(i / COLS | 0) * 10 + 5}" r="3.7" class="${c}"/>`).join('')}<circle class="at" r="7.5" visibility="hidden"/></svg>
<p class="lg">${Object.keys(n).filter(k => n[k]).map(k => `<span><i class="${k}"></i><b>${n[k]}</b> ${STATE[k]}</span>`).join('')}</p></div>`;
}
// A finger on a point names the word.
function wire(svg) {
  const cap = svg.parentNode.querySelector('.vcap'), ring = svg.querySelector('.at'), l = top(); if (!cap) return;
  const show = e => { const r = svg.getBoundingClientRect(), k = r.width / (COLS * 10), col = Math.floor((e.clientX - r.left) / k / 10), i = Math.floor((e.clientY - r.top) / k / 10) * COLS + col, w = col >= 0 && col < COLS && l[i]; if (!w || cap.dataset.i === String(i)) return; cap.dataset.i = i; ring.removeAttribute('visibility'); ring.setAttribute('cx', col * 10 + 5); ring.setAttribute('cy', (i / COLS | 0) * 10 + 5); cap.innerHTML = `<b lang="en">${esc(w.w)}</b><span>${esc(w.m.split(';')[0])}</span><em>${STATE[mapState(w)]}</em>`; cap.hidden = false; cap.style.top = (i < l.length / 2 ? r.height - cap.offsetHeight : 0) + 'px'; cap.dataset.a = 'vw|' + w.w; };
  svg.onpointerdown = e => { buzz(); show(e); }; svg.onpointermove = e => { if (e.pressure || e.buttons) show(e); };
}
// Points that changed since the map was last looked at light up one after another; the very first time the whole map sweeps in.
painted.push(() => {
  const svg = document.querySelector('.vmap svg'); if (!svg) return; wire(svg);
  const s = svg.dataset.s, was = pref('map') || ''; pref('map', s); if (calm()) return;
  const dots = svg.querySelectorAll('circle'); if (was.length !== s.length) return svg.classList.add('sweep');
  let k = 0; for (let i = 0; i < s.length; i++) if (s[i] !== was[i]) { dots[i].classList.add('pop'); dots[i].style.animationDelay = (300 + Math.min(k++, 60) * 28) + 'ms'; }
});
