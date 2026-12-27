// Long-term rewards, read off the record itself: nothing to collect by hand, nothing that can be lost again.
import { N, dayKey } from './store.js';
import { WORDS, BANK, learnt } from './data.js';
import { books } from './books.js';
import { secArt } from './art.js';
import { esc, ic, pref, buzz, tone } from './ui.js';
const run = () => { let best = 0, n = 0, prev = 0; for (const k of Object.keys(N.days).filter(k => N.days[k][0] + N.days[k][3] > 0).sort()) { const t = Math.round(new Date(k + 'T12:00') / 864e5); n = t - prev === 1 ? n + 1 : 1; prev = t; best = Math.max(best, n); } return best; };
const sum = i => Object.values(N.days).reduce((a, d) => a + (d[i] || 0), 0);
// key, section whose colour and poster it wears, title, unit, steps, value
const M = [
  ['seri', 'tra', 'Seri', 'gün üst üste', [3, 7, 14, 30, 60], run],
  ['soru', 'gra', 'Soru', 'soru çözüldü', [100, 500, 1000, 2500, 5000], () => sum(0)],
  ['kel', 'voc', 'Kelime', 'kelime öğrenildi', [50, 150, 300, 600, 1000], () => WORDS.filter(w => learnt(w.id)).length],
  ['met', 'rea', 'Okur', 'metin okundu', [1, 10, 25, 45, 60], () => BANK ? books().filter(b => b.read).length : null],
  ['den', 'clo', 'Deneme', 'deneme bitirildi', [1, 2, 3, 5, 6], () => Object.values(N.ex).filter(a => a.done).length],
  ['yan', 'com', 'Telafi', 'eski yanlış kapandı', [5, 25, 75, 150, 300], () => Object.values(N.er).filter(e => e.b === 4).length],
  ['oyn', 'res', 'Hız', 'eşleşme, bir turda', [10, 20, 30, 40, 55], () => (N.rec.m || [0])[0]],
  ['sur', 'irr', 'Emek', 'saat çalışma', [5, 15, 40, 80, 150], () => Math.floor(sum(2) / 3600)],
];
export const medals = () => M.map(([k, sec, t, u, st, f]) => { const v = f(); return { k, sec, t, u, st, v, lv: v == null ? null : st.filter(s => v >= s).length }; });
const dots = m => `<span class="lv" aria-label="5 basamağın ${m.lv || 0} tanesi">${m.st.map((_, i) => `<i class="${i < m.lv ? 'f' : ''}"></i>`).join('')}</span>`;
export function medalHTML() {
  const l = medals(), n = l.reduce((a, m) => a + (m.lv || 0), 0);
  return `<h2>Rozetlerin <small>${n} / ${l.length * 5}</small></h2><div class="mds">${l.map(m => { const nx = m.st[m.lv || 0], pv = m.lv ? m.st[m.lv - 1] : 0, v = m.v || 0; return `<div class="md ${m.lv ? '' : 'z'}" data-sec="${m.sec}">${secArt(m.sec)}<div><b>${m.t}</b>${dots(m)}<p>${v.toLocaleString('tr-TR')} ${m.u}</p><span class="mb"><i style="width:${nx ? v > pv ? Math.max(4, (v - pv) / (nx - pv) * 100) : 0 : 100}%"></i></span><small>${nx ? `sonraki: ${nx.toLocaleString('tr-TR')}` : 'hepsi tamam'}</small></div></div>`; }).join('')}</div>`;
}
// A step reached since the last look is told once, by a banner that asks for nothing.
export function medalCheck() {
  let old = null; try { old = JSON.parse(pref('med')); } catch (e) {} const l = medals().filter(m => m.lv != null), now = { ...(old || {}) }; let got = null;
  for (const m of l) { if (old && old[m.k] != null && m.lv > old[m.k]) got = m; now[m.k] = Math.max(m.lv, now[m.k] || 0); } if (JSON.stringify(now) !== JSON.stringify(old)) pref('med', JSON.stringify(now)); if (!got) return;
  const o = document.querySelector('.bdg'); if (o) o.remove(); const d = document.createElement('button'); d.className = 'bdg'; d.dataset.sec = got.sec; d.dataset.a = 'nav|gelisim'; d.setAttribute('role', 'status'); d.innerHTML = `<i>${secArt(got.sec)}</i><span><small>Yeni rozet</small><b>${got.st[got.lv - 1].toLocaleString('tr-TR')} ${esc(got.u)}</b></span>${dots(got)}`; document.body.append(d); buzz(2); tone(3); d.addEventListener('click', () => d.remove()); setTimeout(() => d.remove(), 4600);
}
