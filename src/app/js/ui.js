import { secArt } from './art.js';
// Small helpers shared by every screen.
export const $ = (s, r = document) => r.querySelector(s);
export const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const md = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export const app = $('#app');
const P = {
  home: 'M4 11.5 12 5l8 6.5V20h-5v-5H9v5H4z', pen: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4', card: 'M4 7h13v13H4zM8 4h12v12', sheet: 'M6 3h12v18H6zM9.5 8h5M9.5 12h5M9.5 16h3', chart: 'M4 20h16M7 16v-4M12 16V7M17 16v-6', x: 'M6 6l12 12M18 6 6 18', aim: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM12 2v3.500M12 18.500V22M2 12h3.500M18.500 12H22', palette: 'M12 3a9 9 0 1 0 0 18c1.500 0 2.100-1.100 1.700-2.300-.500-1.500.400-2.700 2-2.700H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10zM7.500 11.500h.01M10 7.500h.01M15 7.500h.01', gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1', flag: 'M6 21V4h11l-2 4 2 4H6', back: 'M14 6l-6 6 6 6', next: 'M10 6l6 6-6 6', grid: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z', sound: 'M5 10v4h3l4 4V6L8 10zM16 9a4 4 0 0 1 0 6', cut: 'M5 12h14', star: 'M12 4l2.4 5 5.6.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.6-.8z', book: 'M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-5a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h5z', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', check: 'M5 12.5l4.5 4.5L19 7.5',
  tune: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5', plus: 'M12 5v14M5 12h14', mute: 'M5 9.500v5h3l4.500 4v-13l-4.500 4zM16 10l4 4M20 10l-4 4', play: 'M8 5.5v13l10.5-6.5z', flame: 'M12 21c3.6 0 6-2.4 6-5.8 0-3.6-2.6-5-3.4-8.2-1.6.9-2.3 2.2-2.4 3.8C11 9.6 10.6 7 11 3.5 7.6 5.6 6 9.6 6 14.9 6 18.600 8.400 21 12 21z', again: 'M4 12a8 8 0 0 1 13.7-5.6L20 8.500M20 4v4.500h-4.500M20 12a8 8 0 0 1-13.700 5.600L4 15.500M4 20v-4.500h4.500', link: 'M9.500 14.500l5-5M8 11l-2.500 2.500a3.500 3.500 0 0 0 5 5L13 16M11 8l2.500-2.500a3.500 3.500 0 0 1 5 5L16 13', pin: 'M12 21s6.500-5.600 6.500-11a6.500 6.500 0 1 0-13 0c0 5.400 6.500 11 6.500 11zM12 12.300a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600z', text: 'M5 6h14M5 10h14M5 14h14M5 18h8', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.600 10.800c.7.6 1.100 1.300 1.100 2.200h5c0-.9.4-1.600 1.100-2.200A6 6 0 0 0 12 3z', note: 'M6 3h12v18H6zM6 8H4M6 12H4M6 16H4M10 8h5M10 12h5', bolt: 'M13 3 5 13.500h6L10 21l8-10.500h-6z', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.500V12l3 2', layers: 'M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4', swap: 'M5 9h13l-3.500-3.500M19 15H6l3.500 3.500', rings: 'M9.500 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10zM14.500 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10z', up: 'M6 18 18 6M9 6h9v9', undo: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3'
};
export const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
export const pct = v => '%' + Math.round(v * 100);
export const num = v => String(Math.round(v * 10) / 10).replace('.', ',');
export const mmss = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
export const dur = s => { const m = Math.round(s / 60); return m >= 60 ? Math.floor(m / 60) + ' sa ' + (m % 60 ? m % 60 + ' dk' : '') : m + ' dk'; };
export const dateTR = k => new Date(k + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
let tT; export function toast(t) { let d = $('#toast'); d.textContent = t; d.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => d.classList.remove('on'), 2600); }
let lastFocus = null;
export const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
let upAt = 0; // the second tap of a double tap must not close what the first one opened
export function sheet(html, cls = '') { lastFocus = document.activeElement; const d = $('#sheet'); d.dataset.re = d.hidden ? '' : '1'; d.className = cls; d.innerHTML = `<div class="in" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`; if (d.hidden) upAt = performance.now(); d.hidden = false; const n = $('.in', d); n.focus({ preventScroll: true }); pullDown(n); }
// A copy slides away while the sheet itself is already gone, so nothing waits for the motion.
function ghostSheet(d) { if (calm()) return; const g = d.cloneNode(true); g.id = 'sheetx'; g.inert = true; g.querySelectorAll('[id],[data-a]').forEach(x => { x.removeAttribute('id'); x.removeAttribute('data-a'); }); const o = $('#sheetx'); if (o) o.remove(); document.body.append(g); $('.in', g).scrollTop = $('.in', d).scrollTop; setTimeout(() => g.remove(), 210); }
// Drag a sheet down by its top to close it.
function pullDown(n) {
  let y0 = null, x0, dy = 0, on = false;
  n.addEventListener('touchstart', e => { const p = e.target.closest('.pass,textarea'); y0 = n.scrollTop > 0 || (p && (p.scrollTop > 0 || p.tagName === 'TEXTAREA')) ? null : e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0; on = false; }, { passive: true });
  n.addEventListener('touchmove', e => { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (!on) { if (dy < -4 || Math.abs(e.touches[0].clientX - x0) > 12) { y0 = null; return; } if (dy < 8) return; on = true; n.style.transition = 'none'; n.style.animation = 'none'; } e.preventDefault(); n.style.transform = `translateY(${Math.max(0, dy)}px)`; }, { passive: false });
  n.addEventListener('touchend', () => { if (!on) return; on = false; if (dy > 90) return closeSheet(); n.style.transition = 'transform .24s cubic-bezier(.2,.8,.25,1)'; n.style.transform = ''; });
}
export function closeSheet() { const d = $('#sheet'); if (d.hidden) return false; ghostSheet(d); d.hidden = true; d.innerHTML = ''; try { lastFocus && lastFocus.focus({ preventScroll: true }); } catch (e) {} return true; }
export const act = {}; // name -> handler(arg, element)
document.addEventListener('click', e => { if (e.target.id === 'sheet') return performance.now() - upAt > 400 ? closeSheet() : undefined; const low = $('#sheet'); if (!low.hidden && low.className === 'low' && !e.target.closest('#sheet') && !e.target.closest('.en')) closeSheet(); const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [n, ...r] = b.dataset.a.split('|'); if (act[n]) { e.preventDefault(); act[n](r.join('|'), b, e); } });
act.close = closeSheet;
// On the phone app there is no Claude runtime: content is unlocked with a code and progress stays on the device.
export const SITE = !!window.YDS_SITE;
export const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
export const pref = (k, v) => { try { if (v !== undefined) localStorage.setItem('yds2:' + k, v); return localStorage.getItem('yds2:' + k); } catch (e) { return null; } };
// The person's own colour and pattern, kept as "gul|halka".
export const look = () => { const [c, d] = (pref('look') || '').split('|'); return [c || 'gul', d || 'halka']; };
export function applyPrefs() { const r = document.documentElement, t = pref('theme'), z = pref('size'); if (SITE) { if (t && t !== 'auto') r.dataset.theme = t; else delete r.dataset.theme; } const [c, d] = look(); if (c === 'gul') delete r.dataset.renk; else r.dataset.renk = c; if (d === 'halka') delete r.dataset.desen; else r.dataset.desen = d; r.style.setProperty('--read', z || '1'); }
applyPrefs();
// iPhone gives a light tap when a switch control toggles; other phones use vibration.
let sw; export function buzz(n = 1) { if (pref('buzz') === '0') return; try { if (navigator.vibrate) return void navigator.vibrate(n > 1 ? [12, 60, 12] : 10); if (!sw) { sw = document.createElement('label'); sw.style.cssText = 'position:fixed;left:-99px;opacity:0'; sw.setAttribute('aria-hidden', 'true'); sw.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.append(sw); } sw.click(); if (n > 1) setTimeout(() => sw.click(), 110); } catch (e) {} }
let lock; export async function awake(on) { try { if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } else if (!on && lock) { await lock.release(); lock = null; } } catch (e) { lock = null; } }
// Horizontal swipe that leaves vertical scrolling and text selection alone.
export function swipe(el, f) { let x, y, t; el.addEventListener('touchstart', e => { const p = e.touches[0]; x = e.touches.length === 1 && p.clientX > 24 && p.clientX < innerWidth - 12 ? p.clientX : null; y = p.clientY; t = Date.now(); }, { passive: true }); el.addEventListener('touchend', e => { if (x == null || String(getSelection())) return; const p = e.changedTouches[0], dx = p.clientX - x, dy = p.clientY - y; if (Math.abs(dx) > 64 && Math.abs(dx) > 2.2 * Math.abs(dy) && Date.now() - t < 600) f(dx < 0 ? 1 : -1); }, { passive: true }); }
// The strip above a round: the way out, one mark for every card (white: right, orange: missed) and the count.
export function bar(exit, q, i, k, cnt) {
  const many = q.length > 80; return `<header class="bar">${secArt(k, 'ba')}<button class="rb" data-a="${exit}" aria-label="Çık">${ic('x')}</button><div class="prog${many ? ' one' : q.length > 44 ? ' p3' : q.length > 16 ? ' p2' : ''}" role="progressbar" aria-valuemin="0" aria-valuemax="${q.length}" aria-valuenow="${i}">${many ? `<i style="width:${i / q.length * 100}%"></i>` : q.map((c, j) => `<i class="${c.r === 1 ? 'ok' : c.r === 0 ? 'no' : j === i ? 'now' : ''}"></i>`).join('')}</div><span class="cnt">${cnt || `${i + 1} / ${q.length}`}</span></header>`;
}
// The mark of the card on the screen takes its colour as soon as it is answered.
export const barMark = (i, ok) => { const b = document.querySelectorAll('.prog:not(.one) i')[i]; if (b) b.className = (ok ? 'ok' : 'no') + ' pop'; };
// The button that goes on by itself after a right answer shows how long it waits.
export const goBtn = (a, ok, ms) => `<button class="b1 go${ok && ms ? ' wtgo' : ''}" ${ok && ms ? `style="--t:${ms}ms"` : ''} data-a="${a}"><span>${ok ? 'Sonraki' : 'Anladım'}</span></button>`;
// How long a right answer stays: as it comes, twice as long, or until it is tapped (0).
export const linger = ms => pref('gec') === '0' ? 0 : pref('gec') === '2' ? ms * 2 : ms;
// A tap on the answered card goes on; a tap on an English word opens its meaning, and the card waits.
export const cardTap = (next, stop) => { $('.dtop').onclick = e => { if (e.target.closest('button') || !$('#sheet').hidden) return; if (!e.target.closest('.en')) return next(); stop(); const b = $('.wtgo'); if (b) b.classList.remove('wtgo'); }; };
export const left = { y: 0 }; // where a page of the app was scrolled to when a round took over the screen
// A smooth scroll that is still on its way when the next page is painted goes on moving that page: who starts one says so,
// and the new page is put at its top once more, two frames later, which is what stops it (p64 found it on the result page).
let glided = 0; export const glide = () => { glided = Date.now(); };
export function paint(html, cls = '', anim = 'in') { if (document.body.classList.contains('home') && !/^home/.test(cls)) left.y = scrollY; const was = $('.prog.one i'), w0 = was && was.style.width; document.body.className = cls; delete document.body.dataset.sec; app.innerHTML = html; const bar = $('.prog.one i'); if (bar && w0 && bar.animate && !calm()) bar.animate([{ width: w0 }, { width: bar.style.width }], { duration: 420, easing: 'cubic-bezier(.2,.8,.25,1)' }); app.querySelectorAll('[data-up]').forEach(countUp); painted.forEach(f => f()); if (cls === 'plain') { hits = 0; const o = $('.cmb'); if (o) o.remove(); } app.dataset.anim = ''; void app.offsetWidth; app.dataset.anim = anim; scrollTo(0, 0); if (Date.now() - glided < 900) { glided = 0; requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, 0))); } }
// White status bar text needs the rose strip as soon as the page moves under it.
addEventListener('scroll', () => document.body.classList.toggle('st', scrollY > 24), { passive: true });
// How far ahead of the target pace: done and used in seconds.
export const paceText = (done, used) => { const d = Math.round((done - used) / 60); return Math.abs(d) < 1 ? 'tam tempoda' : `${Math.abs(d)} dk ${d > 0 ? 'önde' : 'geride'}`; };
// ---- small pleasures
function countUp(el) { const to = +el.dataset.up, f = el.firstChild; if (!to || calm() || !f) return; const t0 = performance.now() + 100, d = 850, dec = String(to).includes('.'), pre = el.dataset.pre || ''; const go = t => { if (!el.isConnected) return; const k = Math.max(0, Math.min(1, (t - t0) / d)), v = to * (1 - (1 - k) ** 3); f.data = pre + (dec ? v.toFixed(1).replace('.', ',') : Math.round(v)); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }
export const ring = (p, html, up = '') => { const c = 2 * Math.PI * 66; return `<div class="ring" aria-hidden="true"><svg viewBox="0 0 148 148"><circle cx="74" cy="74" r="66"/>${p > 0 ? `<circle class="v" cx="74" cy="74" r="66" style="--c:${c.toFixed(1)}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - Math.min(1, p))).toFixed(1)}"/>` : ''}</svg><b ${up}>${html}</b></div>`; };
export const miniRing = p => { const c = 2 * Math.PI * 14; return `<svg class="rg" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="14"/>${p > 0 ? `<circle class="v" cx="17" cy="17" r="14" stroke-dasharray="${Math.max(1, c * p).toFixed(1)} ${c.toFixed(1)}"/>` : ''}</svg>`; };
export const burst = () => `<span class="bst" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => { const a = i / 26 * Math.PI * 2, r = 110 + i * 37 % 90; return `<i style="--s:${8 + i * 5 % 9}px;--x:${Math.round(Math.cos(a) * r * 1.15)}px;--y:${Math.round(Math.sin(a) * r + 90)}px;--w:${250 + i * 23 % 260}ms"></i>`; }).join('')}</span>`;
// Several right answers in a row earn a short note under the bar.
// Short, quiet notes; off until switched on. Right answers in a row climb a scale.
export const soundOn = () => pref('ses') === '1'; let ac = null;
export function tone(n, step = 0) { if (!soundOn()) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); const t = ac.currentTime, S = [0, 2, 4, 7, 9, 12], l = n === 0 ? [[196, 0], [165, .09]] : n === 3 ? [[523, 0], [659, .1], [784, .2], [1047, .3]] : [[523 * 2 ** (S[Math.min(5, step)] / 12), 0], [784 * 2 ** (S[Math.min(5, step)] / 12), .07]]; for (const [f, d] of l) { const o = ac.createOscillator(), g = ac.createGain(); o.type = n ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.11, t + d + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d + .26); o.connect(g).connect(ac.destination); o.start(t + d); o.stop(t + d + .28); } } catch (e) {} }
let hits = 0; export function combo(ok) { tone(ok ? 1 : 0, hits); hits = ok ? hits + 1 : 0; if (hits < 3 || (hits > 3 && hits % 5)) return; const o = $('.cmb'); if (o) o.remove(); const c = document.createElement('div'); c.className = 'cmb'; c.innerHTML = `${ic('bolt')}${hits} üst üste`; document.body.append(c); setTimeout(() => c.remove(), 1260); }
// The card leaves the screen as a copy, taken before the next one is drawn: const go = liftCard(el); draw(); go(1).
export function liftCard(el) {
  if (!el || calm() || !el.animate) return () => {};
  const from = el.style.transform || 'none', w = el.offsetWidth, h = el.offsetHeight; el.style.transform = 'none'; const b = el.getBoundingClientRect(); el.style.transform = from === 'none' ? '' : from;
  const g = el.cloneNode(true); g.querySelectorAll('[id],[data-a]').forEach(x => { x.removeAttribute('id'); x.removeAttribute('data-a'); }); const o = document.createElement('div'); o.className = 'gw wt'; o.inert = true; o.style.cssText = `left:${b.left}px;top:${b.top}px;width:${w}px;height:${h}px`; g.style.cssText = `margin:0;width:100%;height:100%;min-height:0;max-width:none;transform:${from}`; o.append(g);
  return dir => { const s = $(dir > 0 ? '.stp.y' : '.stp.n', g); if (s) s.style.opacity = 1; document.body.append(o); g.animate([{ transform: from }, { transform: `translateX(${dir * innerWidth * 1.15}px) rotate(${dir * 16}deg)` }], { duration: 300, easing: 'cubic-bezier(.35,.1,.7,.7)', fill: 'forwards' }).onfinish = () => o.remove(); };
}
// The page module says what comes next in today's plan; every result screen offers it.
export const flow = { next: () => null, climb: () => '' };
export const painted = []; // what wants a look at every new page
export const fin = (done, key) => { const n = key ? flow.next() : null; return `${key ? flow.climb(key) : ''}<footer class="fin">${n ? `<button class="b2" data-a="${done}">Bitir</button><button class="b1" data-a="${n.a}">Sıradaki: ${esc(n.t)}</button>` : `<button class="b1" data-a="${done}">Bitir</button>`}</footer>`; };
export const planDone = key => !!key && !flow.next();
export const speak = t => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = .92; speechSynthesis.speak(u); } catch (e) {} };
act.say = speak;
