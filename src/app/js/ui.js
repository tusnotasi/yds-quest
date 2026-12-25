// Small helpers shared by every screen.
export const $ = (s, r = document) => r.querySelector(s);
export const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const md = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export const app = $('#app');
const P = {
  home: 'M4 11.5 12 5l8 6.5V20h-5v-5H9v5H4z', pen: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4', card: 'M4 7h13v13H4zM8 4h12v12', sheet: 'M6 3h12v18H6zM9.5 8h5M9.5 12h5M9.5 16h3', chart: 'M4 20h16M7 16v-4M12 16V7M17 16v-6', x: 'M6 6l12 12M18 6 6 18', gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1', flag: 'M6 21V4h11l-2 4 2 4H6', back: 'M14 6l-6 6 6 6', next: 'M10 6l6 6-6 6', grid: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z', sound: 'M5 10v4h3l4 4V6L8 10zM16 9a4 4 0 0 1 0 6', cut: 'M5 12h14', star: 'M12 4l2.4 5 5.6.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.6-.8z', book: 'M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-5a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h5z', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', check: 'M5 12.5l4.5 4.5L19 7.5'
};
export const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
export const pct = v => '%' + Math.round(v * 100);
export const num = v => String(Math.round(v * 10) / 10).replace('.', ',');
export const mmss = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
export const dur = s => { const m = Math.round(s / 60); return m >= 60 ? Math.floor(m / 60) + ' sa ' + (m % 60 ? m % 60 + ' dk' : '') : m + ' dk'; };
export const dateTR = k => new Date(k + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
let tT; export function toast(t) { let d = $('#toast'); d.textContent = t; d.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => d.classList.remove('on'), 2600); }
let lastFocus = null;
export function sheet(html, cls = '') { lastFocus = document.activeElement; const d = $('#sheet'); d.className = cls; d.innerHTML = `<div class="in" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`; d.hidden = false; $('.in', d).focus({ preventScroll: true }); }
export function closeSheet() { const d = $('#sheet'); if (d.hidden) return false; d.hidden = true; d.innerHTML = ''; try { lastFocus && lastFocus.focus({ preventScroll: true }); } catch (e) {} return true; }
export const act = {}; // name -> handler(arg, element)
document.addEventListener('click', e => { if (e.target.id === 'sheet') return closeSheet(); const low = $('#sheet'); if (!low.hidden && low.className === 'low' && !e.target.closest('#sheet') && !e.target.closest('.en')) closeSheet(); const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [n, ...r] = b.dataset.a.split('|'); if (act[n]) { e.preventDefault(); act[n](r.join('|'), b, e); } });
act.close = closeSheet;
// On the phone app there is no Claude runtime: content is unlocked with a code and progress stays on the device.
export const SITE = !!window.YDS_SITE;
export const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
export const pref = (k, v) => { try { if (v !== undefined) localStorage.setItem('yds2:' + k, v); return localStorage.getItem('yds2:' + k); } catch (e) { return null; } };
export function applyPrefs() { const r = document.documentElement, t = pref('theme'), z = pref('size'); if (SITE) { if (t && t !== 'auto') r.dataset.theme = t; else delete r.dataset.theme; } r.style.setProperty('--read', z || '1'); }
applyPrefs();
// iPhone gives a light tap when a switch control toggles; other phones use vibration.
let sw; export function buzz(n = 1) { if (pref('buzz') === '0') return; try { if (navigator.vibrate) return void navigator.vibrate(n > 1 ? [12, 60, 12] : 10); if (!sw) { sw = document.createElement('label'); sw.style.cssText = 'position:fixed;left:-99px;opacity:0'; sw.setAttribute('aria-hidden', 'true'); sw.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.append(sw); } sw.click(); if (n > 1) setTimeout(() => sw.click(), 110); } catch (e) {} }
let lock; export async function awake(on) { try { if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } else if (!on && lock) { await lock.release(); lock = null; } } catch (e) { lock = null; } }
// Horizontal swipe that leaves vertical scrolling and text selection alone.
export function swipe(el, f) { let x, y, t; el.addEventListener('touchstart', e => { const p = e.touches[0]; x = e.touches.length === 1 && p.clientX > 24 && p.clientX < innerWidth - 12 ? p.clientX : null; y = p.clientY; t = Date.now(); }, { passive: true }); el.addEventListener('touchend', e => { if (x == null || String(getSelection())) return; const p = e.changedTouches[0], dx = p.clientX - x, dy = p.clientY - y; if (Math.abs(dx) > 64 && Math.abs(dx) > 2.2 * Math.abs(dy) && Date.now() - t < 600) f(dx < 0 ? 1 : -1); }, { passive: true }); }
export function paint(html, cls = '', anim = 'in') { document.body.className = cls; app.innerHTML = html; app.dataset.anim = ''; void app.offsetWidth; app.dataset.anim = anim; scrollTo(0, 0); }
export const speak = t => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = .92; speechSynthesis.speak(u); } catch (e) {} };
act.say = speak;
