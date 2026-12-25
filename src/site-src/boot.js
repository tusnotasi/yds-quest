// Entry of the phone app: unlock the content, then hand over to the shared code.
import { setReader, KEYS, begin, welcome } from '../app/js/main.js';
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
let key = null;
const open = async (buf, k = key) => { const u = new Uint8Array(buf), p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, k, u.subarray(12)); return new Response(new Blob([p]).stream().pipeThrough(new DecompressionStream('gzip'))).json(); };
const file = p => 'c/' + p.replace(/^data\//, '').replace(/\//g, '-').replace(/\.json$/, '.bin');
setReader(async p => { const r = await fetch(file(p)); if (!r.ok) throw new Error(p + ' ' + r.status); return open(await r.arrayBuffer()); });
KEYS.unlock = async raw => {
  try {
    const k = await crypto.subtle.importKey('raw', un64(raw), 'AES-GCM', false, ['decrypt']);
    const r = await fetch('c/exams.bin'); await open(await r.arrayBuffer(), k); key = k; KEYS.raw = raw;
    try { localStorage.setItem('yds2:key', raw); } catch (e) {} try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {} return true;
  } catch (e) { return false; }
};
(async () => { let k = null; try { k = localStorage.getItem('yds2:key'); } catch (e) {} if (k && await KEYS.unlock(k)) begin(); else welcome(); })();
if ('serviceWorker' in navigator) addEventListener('load', async () => {
  try { const had = !!navigator.serviceWorker.controller; const reg = await navigator.serviceWorker.register('sw.js'); let done = false;
    // a new version takes over quietly the next time the home screen is showing
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had || done) return; const go = () => { if (document.body.classList.contains('home') && !done) { done = true; location.reload(); } }; document.hidden ? go() : addEventListener('visibilitychange', go); });
    addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  } catch (e) {} });
