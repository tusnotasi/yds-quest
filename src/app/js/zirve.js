// The long climb: every answer is metres, the metres add up to real mountains, one after another. Read off the record itself (N.days), so nothing new is stored and the work done before counts.
import { N, dayKey } from './store.js';
import { $, esc, ic, act, pref, calm, painted, burst, tone, buzz, toast } from './ui.js';
// name, height, where, sky (top, middle, bottom), mountain, far mountain
export const PEAKS = [
  ['Uludağ', 2543, 'Bursa', ['#2c5f9e', '#7fb2d9', '#ffd9b0'], '#1f4a55', '#4f8490'],
  ['Erciyes', 3917, 'Kayseri', ['#47195c', '#d0487a', '#ffb36b'], '#3a1150', '#7b2164'],
  ['Süphan', 4058, 'Bitlis, Van Gölü kıyısı', ['#0e3b5c', '#1f8a94', '#f3d9a4'], '#123a4a', '#2c6a72'],
  ['Ağrı', 5137, 'Ağrı, Türkiye’nin çatısı', ['#141b4d', '#3f4f9c', '#f0a6b4'], '#1c2350', '#3d4a86'],
  ['Elbrus', 5642, 'Kafkasya', ['#16456e', '#4f95c4', '#dceefa'], '#274c6e', '#7ca6c8'],
  ['Kilimanjaro', 5895, 'Tanzanya', ['#5a1220', '#d2502e', '#ffc65c'], '#3b1418', '#8a2f22'],
  ['Denali', 6190, 'Alaska', ['#050b24', '#0f2c4f', '#1d5560'], '#10203a', '#27466a'],
  ['Aconcagua', 6961, 'And Dağları', ['#6e3b12', '#c98a3c', '#f7e1ae'], '#4a2a16', '#8f5f30'],
  ['Everest', 8849, 'Himalayalar, dünyanın zirvesi', ['#080620', '#2a1a5e', '#8a4f9e'], '#1a1238', '#43306e'],
];
export const PER = { right: 10, wrong: 3, card: 3 };
export const metres = (days = Object.values(N.days)) => days.reduce((a, d) => a + (d[1] || 0) * PER.right + Math.max(0, (d[0] || 0) - (d[1] || 0)) * PER.wrong + (d[3] || 0) * PER.card, 0);
export function standing(m = metres()) {
  let i = 0, left = m; while (i < PEAKS.length && left >= PEAKS[i][1]) left -= PEAKS[i++][1];
  const k = Math.min(i, PEAKS.length - 1); return { m, got: i, k, in: i < PEAKS.length ? left : PEAKS[k][1], h: PEAKS[k][1], done: i === PEAKS.length };
}
const nf = n => Math.round(n).toLocaleString('tr-TR');
// ---- the pictures
const SHAPE = [
  'M-10 200 60 128q20-18 40-12l34-34q18-16 36-2l30 30q22-12 42 6l60 50 70 34z',
  'M-10 200 96 112 150 56q8-9 17 0l14 17 12-25q7-9 14 0l64 82 99 70z',
  'M20 200 168 48q12-11 24 0l148 152z',
  'M-30 200 92 92q52-66 102-52 30 8 58 52l26 34 22-30q10-10 20 0l66 104z',
  'M-20 200 78 104q34-52 58-52t36 30q14-38 40-36t58 58l110 96z',
  'M-20 200 76 96q14-18 34-18l26-9 30 6 28-8 24 11q20 2 34 18l122 104z',
  'M-20 200 56 118l26 8 40-62 16 12 34-46q8-8 16 2l26 40 22-12 34 60 24-8 76 88z',
  'M-20 200 88 108l24 6 62-76q8-8 14 2l14 26 18-8 30 46 28 6 92 90z',
  'M-10 200 112 100l18 4 56-80q6-7 12 0l48 72 20-8 34 52 80 60z',
];
const SNOW = [
  'M134 82q18-16 36-2l16 16-14-4-10 9-12-9-14 6-12-6z',
  'M150 56q8-9 17 0l14 17 12-25q7-9 14 0l20 26-14-4-8 10-12-10-10 8-10-14-8 12-12-8-12 6z',
  'M168 48q12-11 24 0l30 31-16-3-10 12-14-13-12 10-10-11-18 6z',
  'M139 55q26-22 55-15 30 8 52 44l-18-6-12 14-16-14-16 16-18-14-16 12-14-12-22 8z',
  'M114 68q24-24 40-6 8 8 14 20 14-38 40-36 14 2 30 24l-18-2-10 12-16-12-14 12-14-16-12 12-14-10-10 8z',
  'M106 80l30-11 30 6 28-8 24 11 10 6-14 2-8 12-10-12-14 8-10-9-16 11-14-10-14 9-8-10-18 4z',
  'M122 64l16 12 34-46q8-8 16 2l26 40-18-4-10 14-14-14-14 12-8-12-14 10-8-10z',
  'M174 38q8-8 14 2l14 26-12-2-8 10-10-12-14 8z',
  'M186 24q6-7 12 0l30 45-14-3-8 12-12-14-12 10-8-10-10 6z',
];
const star = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".85"/>`;
const stars = () => [[22, 24, 1.4], [58, 52, 1], [96, 18, 1.2], [140, 34, .8], [236, 22, 1.3], [268, 58, .9], [306, 30, 1.5], [338, 66, 1], [44, 84, .8], [318, 96, .7]].map(s => star(...s)).join('');
const pine = (x, h) => `<path d="M${x} 200v-${h * .25}l-${h * .28} 0 ${h * .2}-${h * .3}-${h * .14} 0 ${h * .22}-${h * .4} ${h * .22} ${h * .4}-${h * .14} 0 ${h * .2} ${h * .3}-${h * .28} 0v${h * .25}z" fill="#0f2e33"/>`;
const EXTRA = [
  () => `<circle cx="292" cy="54" r="22" fill="#fff3c4"/>${[26, 48, 70, 300, 322, 340].map((x, i) => pine(x, 30 + i * 7 % 18)).join('')}`,
  () => '<circle cx="78" cy="96" r="30" fill="#ffd47a" opacity=".95"/><g fill="#fff" opacity=".22"><rect x="232" y="44" width="86" height="12" rx="6"/><rect x="262" y="62" width="64" height="12" rx="6"/></g>',
  () => '<circle cx="66" cy="52" r="18" fill="#ffe9b5"/><rect y="170" width="360" height="30" fill="#1f8a94"/><g stroke="#cdeff0" stroke-width="2.5" stroke-linecap="round" opacity=".7"><path d="M40 180h50M150 188h80M262 178h46M86 194h30"/></g>',
  () => `${stars()}<path d="M296 34a19 19 0 1 0 18 29 16 16 0 0 1-18-29z" fill="#ffe7ee"/>`,
  () => '<g fill="#fff" opacity=".8"><path d="M24 74a14 14 0 0 1 26-6 18 18 0 0 1 32 8 11 11 0 0 1-4 22H28a12 12 0 0 1-4-24z" opacity=".55"/><path d="M262 52a10 10 0 0 1 19-4 13 13 0 0 1 23 5 8 8 0 0 1-3 16h-36a9 9 0 0 1-3-17z" opacity=".5"/></g>',
  () => '<circle cx="284" cy="92" r="34" fill="#ffdf7e"/><g fill="#230a0c"><path d="M40 200v-34l-14-14h4l12 10 2-16h4l1 18 12-12h4l-15 16v32z"/><ellipse cx="42" cy="142" rx="34" ry="8"/><ellipse cx="54" cy="134" rx="22" ry="6"/><rect y="192" width="360" height="8"/></g>',
  () => `${stars()}<g fill="none" stroke-linecap="round"><path d="M-10 70q70-54 140-20t130-22 120 6" stroke="#5cf0b0" stroke-width="16" opacity=".35"/><path d="M-10 92q80-44 150-12t120-18 110 0" stroke="#7ad7ff" stroke-width="9" opacity=".3"/></g>`,
  () => '<circle cx="66" cy="58" r="24" fill="#fff6d5"/><path d="M250 56q8-9 16 0 8-9 16 0" fill="none" stroke="#4a2a16" stroke-width="2.5" stroke-linecap="round"/>',
  () => `${stars()}<path d="M40 132q70 34 150 4" fill="none" stroke="#fff" stroke-width="1" opacity=".6"/>${['#4f8ef7', '#fff', '#e5484d', '#3ebd6f', '#ffd166', '#4f8ef7', '#fff', '#e5484d', '#3ebd6f'].map((c, i) => `<path d="M${50 + i * 15} ${[137, 142, 146, 148, 149, 148, 146, 142, 138][i]}h9v11h-9z" fill="${c}"/>`).join('')}`,
];
const FAR = ['M-10 200 40 140l44 34 70-58 60 50 66-46 100 80z', 'M-10 200 52 132l46 40M262 200l66-84 42 46v38z', 'M-10 200 66 126l66 54 30-18M214 200l80-72 76 52v20z', 'M-10 200 30 150l50 30M250 200l74-60 46 32v28z', 'M-10 200 44 136l64 48M236 200l72-70 62 48v22z', 'M-10 200 30 170l60 14M270 200l60-30 40 14v16z', 'M-10 200 40 134l34 24 30-26 40 40M230 200l60-66 34 32 46-20v54z', 'M-10 200 56 138l52 38M244 200l64-66 62 40v26z', 'M-10 200 46 124l46 46 24-18M236 200l62-74 26 22 46-20v68z'];
// flag: planted on a summit that has been reached
const SUMMIT = [[152, 68], [199, 41], [180, 40], [165, 38], [131, 53], [136, 69], [180, 24], [181, 34], [192, 17]];
// view: a card shows the whole picture; a low strip its middle; the celebration adds sky above
const VIEW = { card: ['0 0 360 200', 'xMidYMax', 0], low: ['0 0 360 200', 'xMidYMin', 0], tall: ['0 -340 360 540', 'xMidYMax', -340] };
export function peakArt(k, flag = false, view = 'card') {
  const [, , , sky, mt, far] = PEAKS[k], id = 'pk' + view + k, [fx, fy] = SUMMIT[k];
  const [box, par, y0] = VIEW[view]; return `<svg class="pka" viewBox="${box}" preserveAspectRatio="${par} slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".6" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient></defs><rect y="${y0}" width="360" height="${200 - y0}" fill="url(#${id})"/>${k === 2 ? '' : EXTRA[k]()}<path d="${FAR[k]}" fill="${far}" opacity=".75"/><path d="${SHAPE[k]}" fill="${mt}"/><path d="${SNOW[k]}" fill="#fff" opacity=".93"/>${k === 2 ? EXTRA[2]() : ''}${flag ? `<g class="flag"><path d="M${fx} ${fy + 1}v-30" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M${fx + 1.5} ${fy - 28}h24l-6 7 6 7h-24z" fill="#ffd166"/></g>` : ''}</svg>`;
}
// ---- the strip under today's climb: which mountain, how far up, what the last round added
export function strip() {
  const s = standing(); return `<button class="zbar" data-a="nav|gelisim-zirve" data-m="${s.m}"><span class="zt"><b>${esc(PEAKS[s.k][0])}</b><small>${s.done ? 'Bütün zirveler senin' : `${nf(s.in)} / ${nf(s.h)} m`}</small></span><span class="zpr"><i style="width:${s.in / s.h * 100}%"></i></span><em></em>${ic('next')}</button>`;
}
// ---- the page
function pace() {
  const t = Date.now(), last = [...Array(7)].map((_, i) => N.days[dayKey(t - i * 864e5)]).filter(Boolean); const per = metres(last) / 7; if (per < 20) return '';
  const rest = PEAKS.reduce((a, p) => a + p[1], 0) - metres(); if (rest <= 0) return '';
  const days = Math.ceil(rest / per), exam = N.exam ? Math.round((new Date(N.exam + 'T12:00') - t) / 864e5) : null;
  return `<p>Son 7 günde günde ortalama <b>${nf(per)} m</b>. Bu hızla Everest’in zirvesine ${days} günde varırsın${exam > 0 ? days <= exam ? `, sınavdan ${exam - days} gün önce.` : `; sınava ${exam} gün var.` : '.'}</p>`;
}
export function journeyPage({ shell, hd }) {
  const s = standing(), total = metres(), cur = s.k;
  const card = (p, k) => { const got = k < s.got, here = k === cur && !s.done; return `<li class="${got ? 'got' : here ? 'here' : 'far'}">${peakArt(k, got, got || here ? 'card' : 'low')}<div class="pkt"><span><b>${p[0]}</b><small>${p[2]}</small></span><em>${got ? `${ic('check')}${nf(p[1])} m` : here ? `${nf(s.in)} / ${nf(p[1])} m` : `${nf(p[1])} m`}</em></div>${here ? `<span class="zpr"><i style="width:${s.in / s.h * 100}%"></i></span>` : ''}</li>`; };
  shell(`${hd('Zirve yolculuğu', s.done ? 'Dokuz dağın dokuzu da senin' : `${PEAKS.length} dağdan ${s.got} tanesinin zirvesindesin`, { back: 'gelisim', bt: 'Gelişim', x: `<p class="alt"><b>${nf(total)}</b><span>metre tırmandın</span></p>` })}<main class="page"><div class="box how"><p>Doğru cevap <b>${PER.right} m</b>, yanlış cevap <b>${PER.wrong} m</b>, her kart ve kelime <b>${PER.card} m</b>. Bu emeğinin ölçüsü, puan tahmini değil.</p>${pace()}<button class="b2" data-a="zses" aria-pressed="${pref('ses') === '1'}">${ic('sound')}Ses efektleri: ${pref('ses') === '1' ? 'açık' : 'kapalı'}</button></div><ol class="pks">${PEAKS.map(card).join('')}</ol></main>`);
}
act.zses = (x, b) => { pref('ses', pref('ses') === '1' ? '0' : '1'); const on = pref('ses') === '1'; b.setAttribute('aria-pressed', on); b.lastChild.textContent = `Ses efektleri: ${on ? 'açık' : 'kapalı'}`; if (on) tone(3); buzz(); };
// ---- metres fly up from the finger that earned them: what the record really gained, whatever kind of round it was
let seen = null;
document.addEventListener('click', e => {
  const before = metres(), at = e.clientX || e.clientY ? [e.clientX, e.clientY] : (r => r && r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null)(e.target.getBoundingClientRect && e.target.getBoundingClientRect());
  setTimeout(() => { const d = metres() - before; if (d <= 0 || d > 60 || !at || calm() || document.body.classList.contains('exam') || document.querySelector('#opts .opt.no, #dopts button.no, .dans.no')) return; /* nothing to celebrate on a miss */ const o = document.createElement('span'); o.className = 'mtr' + (d >= PER.right ? ' big' : ''); o.setAttribute('aria-hidden', 'true'); o.textContent = `+${d} m`; o.style.left = innerWidth - 58 + 'px'; /* at the right edge, clear of the words */ o.style.top = Math.max(90, at[1] - 20) + 'px'; document.body.append(o); setTimeout(() => o.remove(), 1000); }, 40);
}, true);
// ---- a summit reached is celebrated once; it waits for the end of the round
export function summitCheck() {
  // More than a long day's work at once is progress brought in from elsewhere (a restore, another phone): noted quietly, not celebrated.
  const s = standing(), [got, m] = String(pref('peak') || '').split(':'); pref('peak', s.got + ':' + s.m);
  if (!got || s.got <= +got || s.m - +m > 1500) return; const k = s.got - 1, p = PEAKS[k], nx = PEAKS[s.got];
  const o = document.createElement('div'); o.className = 'smt'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', `${p[0]} zirvesi`);
  o.innerHTML = `${peakArt(k, true, 'tall')}${burst()}<div class="smb"><p>Zirvedesin</p><h2>${p[0]}</h2><b>${nf(p[1])} m</b><small>${nx ? `Sıradaki dağ: ${nx[0]}, ${nf(nx[1])} m` : 'Dünyanın tepesindesin. Dokuz dağın hepsi senin.'}</small><button class="b1" data-a="zok">Devam</button></div>`;
  document.body.append(o); tone(3); buzz(2); o.querySelector('button').focus({ preventScroll: true });
}
act.zok = () => { const o = $('.smt'); if (o) o.remove(); };
painted.push(() => {
  const home = document.querySelector('.hero, .end'); if (!home) return; const b = document.querySelector('.zbar');
  if (b) { const m = +b.dataset.m, was = +(pref('zm') || 0), d = m - was; pref('zm', m); if (was && d > 0 && d < 3000) { const e = b.querySelector('em'); e.textContent = `+${nf(d)} m`; e.className = 'on'; const bar = b.querySelector('.zpr i'), s = standing(m); if (!calm() && bar.animate && s.in >= d) bar.animate([{ width: (s.in - d) / s.h * 100 + '%' }, { width: bar.style.width }], { duration: 1100, delay: 300, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' }); } }
  setTimeout(summitCheck, 900);
});
