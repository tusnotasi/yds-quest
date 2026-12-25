// Moving progress between places: a compact code that holds the unlock key and everything saved.
import { N, merge, adopt } from './store.js';
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const pipe = async (u, t) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(t)).arrayBuffer());
export async function pack(key) { return 'YDS2.' + b64(await pipe(new TextEncoder().encode(JSON.stringify({ v: 1, k: key, s: N })), new CompressionStream('gzip'))); }
export async function unpack(text) {
  const m = String(text).replace(/\s+/g, '').match(/YDS2\.([\w-]{40,})/); if (!m) throw new Error('kod');
  const o = JSON.parse(new TextDecoder().decode(await pipe(un64(m[1]), new DecompressionStream('gzip')))); if (!o || o.v !== 1) throw new Error('kod'); return o;
}
export function take(o) { if (o.s && o.s.v) adopt(N.at ? merge(N, o.s) : o.s); }
