// Entry of the phone app: unlock the content, then hand over to the shared code.
import { setReader, KEYS, begin, welcome, failed } from '../app/js/main.js';
import { toast } from '../app/js/ui.js';
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
let key = null;
const open = async (buf, k = key) => { const u = new Uint8Array(buf), p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, k, u.subarray(12)); return new Response(new Blob([p]).stream().pipeThrough(new DecompressionStream('gzip'))).json(); };
const file = p => 'c/' + p.replace(/^data\//, '').replace(/\//g, '-').replace(/\.json$/, '.bin');
// A file that cannot be read for a moment is not a reason to give up: three tries, none longer than eight seconds.
const get = async f => { for (let i = 0; ; i++) { const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); try { const r = await fetch(f, { signal: c.signal }); if (!r.ok) throw new Error(f + ' ' + r.status); return await r.arrayBuffer(); } catch (e) { if (i > 1) throw e; await new Promise(r => setTimeout(r, 300 + i * 900)); } finally { clearTimeout(t); } } };
setReader(async p => open(await get(file(p))));
// false: the key does not fit. A file that cannot be read throws, so that nobody is asked for the code again without need.
KEYS.unlock = async raw => {
  const u = await get('c/exams.bin');
  try {
    const k = await crypto.subtle.importKey('raw', un64(raw), 'AES-GCM', false, ['decrypt']);
    await open(u, k); key = k; KEYS.raw = raw;
    try { localStorage.setItem('yds2:key', raw); } catch (e) {} try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {} return true;
  } catch (e) { return false; }
};
(async () => { let k = null; try { k = localStorage.getItem('yds2:key'); } catch (e) {} let ok = false; if (k) try { ok = await KEYS.unlock(k); } catch (e) { return failed(); } if (ok) begin(); else welcome(); })();
if ('serviceWorker' in navigator) addEventListener('load', async () => {
  try { const had = !!navigator.serviceWorker.controller, since = Date.now(); let done = false, used = false;
    try { if (sessionStorage.getItem('yds2:upd')) { sessionStorage.removeItem('yds2:upd'); toast('Uygulama güncellendi'); } } catch (e) {}
    addEventListener('pointerdown', () => { used = true; }, { capture: true, once: true });
    const home = () => document.body.classList.contains('home');
    const load = () => { if (done) return; done = true; try { sessionStorage.setItem('yds2:upd', '1'); } catch (e) {} location.reload(); };
    // A new version: at once if nothing has been touched yet, otherwise a bar offers it, and leaving the app and coming back takes it.
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!had || done) return; const go = () => { if (home()) load(); };
      if (!used && home() && Date.now() - since < 20000) return load();
      addEventListener('visibilitychange', go); if (document.hidden) return go();
      const b = document.createElement('button'); b.className = 'upd'; b.innerHTML = '<span>Yeni sürüm hazır</span><b>Yenile</b>'; b.onclick = load; document.body.append(b);
    });
    const reg = await navigator.serviceWorker.register('sw.js');
    addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  } catch (e) {} });
