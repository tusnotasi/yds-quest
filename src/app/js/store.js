// State, saving, cloud sync and the import from the first version of the app.
const KEY = 'yds2:state';
export const dayNo = (t = Date.now()) => { const d = new Date(t); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
// Before the first count is made (the day the app learnt to keep it), what the day's record already holds is taken over.
export const todays = () => N.tdy && N.tdy.d === dayKey() ? N.tdy : { d: dayKey(), r: N.tdy ? 0 : (N.days[dayKey()] || [])[3] || 0, f: 0, p: 0 };
export const tick = k => { const t = todays(); t[k] = (t[k] || 0) + 1; N.tdy = t; };
export const dayKey = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

const blank = () => ({
  v: 1, at: 0,
  exam: '', target: 90, last: null, min: 45, newPerDay: 8,
  ev: [],        // answers: [time, section, 1|0, question id, seconds]
  box: {}, due: {}, kn: {}, star: {},   // vocabulary, keyed "v<index>"
  own: {},       // words the person added that are not in the list: word -> {m, box, due, at}
  er: {},        // wrong answers: question id -> {b: step, due, r: reason, at}
  ex: {},        // mock exams: exam id -> attempt
  notes: [], gone: {}, flags: {}, rec: {}, minis: [], dk: {}, tz: {},
  tn: null,      // the forty questions of the first meeting, in four steps
  kv: {},        // evidence hunt: question id -> [answered right, found the sentence, at]
  cn: {},        // connectors: id -> [step, due day, at, missed the relation, missed the structure, times seen]
  days: {},      // "YYYY-MM-DD" -> [answers, correct, seconds, words]
  look: '',      // colour and pattern
  rs: [],        // reading speed: [time, words a minute, words]
  lrn: {},       // word id -> the day it was learnt, for sixty days
  plan: null, prior: {}, lx: {}, ai0: {}, old: null, tdy: null, dr: {}, drh: null, hk: {}, bv: {}, mn: {}, lp: {}, cp: {}, ad: {},
  yl: {}, tq: {},  // reading walked step by step: passage -> [at, right at the first try, of]; question -> when first walked
  wh: {},        // word id -> [days answered, the last of them, 1 right | 0 missed | 2 first met, days missed running]
  up: {},        // "YYYY-MM-DD" -> steps words climbed that day
  wl: 'ileri',   // the words drawn from: past the middle level, or 'hepsi' for all
  wt: {}         // word id -> the minute its standing (box, due, known) last changed, for putting two records together
});

export let N = blank();
// Which words have changed is read off the record itself, so no place that changes one can forget to say so.
let was = null, wasOf = null;
const standings = () => { const s = new Map(); for (const o of [N.box, N.kn, N.due]) for (const k in o) if (!s.has(k)) s.set(k, `${N.box[k]} ${N.due[k]} ${N.kn[k]}`); return s; };
const note = () => { was = standings(); wasOf = N; };
function stamp() { if (wasOf !== N) return note(); const now = standings(), t = Math.floor(Date.now() / 6e4); for (const [k, v] of now) if (was.get(k) !== v) N.wt[k] = t; for (const k of was.keys()) if (!now.has(k)) N.wt[k] = t; was = now; }
let db = null, uid = null, pushT = 0, changed = false;
const listeners = new Set();
export const onRemote = f => listeners.add(f);
export const sync = { state: 'local' };

function read() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.v) return Object.assign(blank(), d); } catch (e) {} return null; }
function writeLocal() { const s = JSON.stringify(N); try { localStorage.setItem(KEY, s); } catch (e) {} spareT || (spareT = setTimeout(() => { spareT = 0; spare(JSON.stringify(N)); }, 4000)); }
// A second copy in IndexedDB, in case the browser drops the first one.
let spareT = 0; const idb = () => new Promise((ok, no) => { const r = indexedDB.open('yds2', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function spare(s) { try { const d = await idb(); d.transaction('s', 'readwrite').objectStore('s').put(s, 'n'); } catch (e) {} }
export async function rescue() { try { const d = await idb(); return await new Promise(ok => { const r = d.transaction('s').objectStore('s').get('n'); r.onsuccess = () => { try { const v = JSON.parse(r.result); if (v && v.v) { N = Object.assign(blank(), v); note(); writeLocal(); return ok(true); } } catch (e) {} ok(false); }; r.onerror = () => ok(false); }); } catch (e) { return false; } }
// Starting over: everything that was worked on goes, the choices stay. A copy of what was there is kept on the phone, so that it can be brought back.
const OLD = 'yds2:once', KEEP = ['exam', 'target', 'last', 'min', 'newPerDay', 'look'];
export const worked = s => !!s && (Object.keys(s.box || {}).length + Object.keys(s.er || {}).length + Object.keys(s.ex || {}).length + (s.ev || []).length + (s.notes || []).length) > 0;
export const hasOld = () => { try { return !!localStorage.getItem(OLD); } catch (e) { return false; } };
export function startOver(from = N) {
  if (worked(from)) localStorage.setItem(OLD, JSON.stringify(from)); // first of all: if the phone has no room for the copy, nothing is erased
  const o = blank(); for (const k of KEEP) if (from[k] != null) o[k] = from[k]; adopt(o); spare(JSON.stringify(N));
  for (const k of ['run', 'foc', 'half']) try { localStorage.removeItem('yds2:' + k); } catch (e) {}
}
export function bringBack() { const s = JSON.parse(localStorage.getItem(OLD)); if (!s) return; adopt(merge(s, N)); localStorage.removeItem(OLD); } // what was done since is kept too
export function adopt(x) { N = Object.assign(blank(), x); note(); N.at = Date.now(); changed = true; writeLocal(); clearTimeout(pushT); pushT = setTimeout(push, 1500); listeners.forEach(f => f('data')); }

// The clock of a running exam only needs this browser; it reaches the account with the next answer.
export function saveLocal() { stamp(); N.at = Date.now(); changed = true; writeLocal(); }
// One stored document may hold 256 KiB.
function trim() { if (N.ev.length > 2200) N.ev = N.ev.slice(-2200); if (N.ev.length % 50 === 0 && new Blob([JSON.stringify({ s: JSON.stringify(N) })]).size > 235000) { N.ai0 = {}; N.ev = N.ev.slice(-1200); N.notes = N.notes.slice(0, 120); } }
export function save() {
  saveLocal(); trim();
  clearTimeout(pushT); pushT = setTimeout(push, 1500);
}
let pushing = false;
async function push() {
  if (!db || !changed) return;
  if (pushing) { clearTimeout(pushT); pushT = setTimeout(push, 1500); return; }
  pushing = true; changed = false;
  try { await db.doc('data/users/' + uid + '/yds2').set({ s: JSON.stringify(N), at: N.at }); sync.state = 'cloud'; }
  catch (e) { changed = true; sync.state = 'error'; }
  pushing = false;
  listeners.forEach(f => f('sync'));
}
addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(pushT); push(); if (N.at) spare(JSON.stringify(N)); } });

// The app open twice (two tabs on a computer): what the other one has just written is taken over, so that this one does
// not write its older copy on top of it at the next answer.
addEventListener('storage', e => {
  if (e.key !== KEY || !e.newValue) return;
  try { const d = JSON.parse(e.newValue); if (d && d.v && (d.at || 0) > (N.at || 0)) { N = Object.assign(blank(), d); note(); listeners.forEach(f => f('data')); } } catch (x) {}
});

// Two devices may both have worked since they last met: keep the work of both.
export function merge(a, b) {
  const [old, neu] = (a.at || 0) <= (b.at || 0) ? [a, b] : [b, a];
  const o = Object.assign(blank(), old, neu);
  const seen = new Set(); o.ev = [];
  for (const e of [...(old.ev || []), ...(neu.ev || [])].sort((x, y) => x[0] - y[0])) { const k = e[0] + e[3]; if (!seen.has(k)) { seen.add(k); o.ev.push(e); } }
  o.due = { ...old.due, ...neu.due }; o.box = { ...old.box, ...neu.box };
  for (const k in old.due) if ((old.due[k] || 0) > (neu.due[k] || 0)) { o.due[k] = old.due[k]; o.box[k] = old.box[k]; }
  o.kn = { ...old.kn, ...neu.kn };
  // where one record changed a word later than the other, its standing is taken whole, a removal included
  o.wt = { ...old.wt }; for (const k in neu.wt || {}) o.wt[k] = Math.max(o.wt[k] || 0, neu.wt[k]);
  for (const k in o.wt) { const x = (old.wt || {})[k] || 0, y = (neu.wt || {})[k] || 0; if (x === y) continue; const from = x > y ? old : neu; for (const f of ['box', 'due', 'kn']) if (from[f] && from[f][k] != null) o[f][k] = from[f][k]; else delete o[f][k]; }
  o.star = { ...old.star, ...neu.star }; o.lx = { ...old.lx, ...neu.lx }; o.lrn = { ...old.lrn, ...neu.lrn }; { const m = {}; for (const x of [...(old.rs || []), ...(neu.rs || [])]) m[x[0]] = x; o.rs = Object.values(m).sort((x, y) => x[0] - y[0]).slice(-60); } o.gone = { ...old.gone, ...neu.gone }; o.flags = { ...old.flags, ...neu.flags };
  o.tz = { ...old.tz, ...neu.tz }; o.tn = neu.tn || old.tn || null; o.kv = { ...old.kv }; for (const k in neu.kv || {}) if (!o.kv[k] || o.kv[k][2] <= neu.kv[k][2]) o.kv[k] = neu.kv[k]; o.cn = { ...old.cn }; for (const k in neu.cn || {}) if (!o.cn[k] || o.cn[k][2] <= neu.cn[k][2]) o.cn[k] = neu.cn[k]; o.dk = { ...old.dk }; for (const k in neu.dk || {}) if (!o.dk[k] || o.dk[k][2] <= neu.dk[k][2]) o.dk[k] = neu.dk[k];
  { const m = {}; for (const x of [...(old.minis || []), ...(neu.minis || [])]) m[x.at] = x; o.minis = Object.values(m).sort((x, y) => x.at - y.at).slice(-60); }
  o.rec = {}; for (const g of ['m', 'c']) { const x = (old.rec || {})[g], y = (neu.rec || {})[g]; if (x || y) o.rec[g] = !x ? y : !y ? x : [Math.max(x[0], y[0]), Math.max(x[1], y[1]), x[0] > y[0] ? x[2] : y[2]]; }
  for (const f of ['er', 'ex', 'own']) { o[f] = { ...old[f], ...neu[f] }; for (const k in old[f]) if (neu[f] && neu[f][k] && (old[f][k].at || 0) > (neu[f][k].at || 0)) o[f][k] = old[f][k]; }
  const nb = {}; for (const n of [...(old.notes || []), ...(neu.notes || [])]) if (!o.gone[n.d]) nb[n.d] = n;
  o.notes = Object.values(nb).sort((x, y) => y.d - x.d);
  // what was done today of the day's words (r reviews, f new) and cards (p): a round left half way counts
  // lessons: the later run of each stands; of one left half way, that of the newer record
  o.bv = { ...old.bv }; for (const k in neu.bv || {}) if (!o.bv[k] || o.bv[k][1] <= neu.bv[k][1]) o.bv[k] = neu.bv[k];
  o.mn = { ...old.mn }; for (const k in neu.mn || {}) if (!o.mn[k] || o.mn[k][1] <= neu.mn[k][1]) o.mn[k] = neu.mn[k];
  o.lp = { ...old.lp }; for (const k in neu.lp || {}) o.lp[k] = Math.max(o.lp[k] || 0, neu.lp[k]);
  o.up = { ...old.up }; for (const k in neu.up || {}) o.up[k] = Math.max(o.up[k] || 0, neu.up[k]);
  // a second place that has barely been used has these empty: what was set or brought over before stays
  o.exam = neu.exam || old.exam || ''; o.last = neu.last ?? old.last ?? null; o.look = neu.look || old.look || ''; o.old = neu.old || old.old || null; if (!(neu.oldWords || []).length && old.oldWords) o.oldWords = old.oldWords;
  // a place only opened, never worked on, has nothing to say about how the person likes it
  { const idle = x => !(x.ev || []).length, worked = idle(neu) && !idle(old) ? old : idle(old) && !idle(neu) ? neu : null; if (worked) for (const f of ['target', 'min', 'newPerDay', 'wl']) if (worked[f] != null) o[f] = worked[f]; }
  o.prior = { ...old.prior, ...neu.prior }; o.ai0 = { ...old.ai0, ...neu.ai0 };
  // of one day's plan, what was ticked off on either stays ticked
  { const p = old.plan, q = neu.plan; o.plan = p && q && p.d === q.d ? { ...q, done: { ...p.done, ...q.done } } : q || p || null; }
  o.wh = { ...old.wh }; for (const k in neu.wh || {}) if (!o.wh[k] || o.wh[k][1] <= neu.wh[k][1]) o.wh[k] = neu.wh[k];
  o.yl = { ...old.yl }; for (const k in neu.yl || {}) if (!o.yl[k] || o.yl[k][0] <= neu.yl[k][0]) o.yl[k] = neu.yl[k];
  o.tq = { ...old.tq }; for (const k in neu.tq || {}) o.tq[k] = Math.min(o.tq[k] || Infinity, neu.tq[k]);
  o.ad = { ...old.ad }; for (const k in neu.ad || {}) if (!o.ad[k] || o.ad[k][0] <= neu.ad[k][0]) o.ad[k] = neu.ad[k];
  o.cp = { ...old.cp }; for (const k in neu.cp || {}) if (!o.cp[k] || o.cp[k][1] <= neu.cp[k][1]) o.cp[k] = neu.cp[k];
  o.hk = { ...old.hk }; for (const k in neu.hk || {}) if (!o.hk[k] || o.hk[k][0] <= neu.hk[k][0]) o.hk[k] = neu.hk[k];
  o.dr = { ...old.dr }; for (const k in neu.dr || {}) if (!o.dr[k] || o.dr[k][0] <= neu.dr[k][0]) o.dr[k] = neu.dr[k]; o.drh = neu.drh || null;
  { const a = old.tdy, b = neu.tdy; o.tdy = !a ? b || null : !b ? a : a.d === b.d ? { d: a.d, r: Math.max(a.r, b.r), f: Math.max(a.f, b.f), p: Math.max(a.p, b.p) } : a.d > b.d ? a : b; }
  o.days = { ...old.days }; for (const k in neu.days) o.days[k] = neu.days[k].map((v, i) => Math.max(v, (old.days && old.days[k] || [])[i] || 0));
  return o;
}

const LSEC = { c: 'voc', p: 'voc', k: 'voc', g: 'gra', z: 'clo', s: 'com', t: 'tra', e: 'tra', l: 'dia', q: 'res', r: 'rea', a: 'rea' };
export function importOld(S) {
  const o = blank(), t = dayNo();
  o.last = S.ls || null; o.exam = S.ex || ''; o.min = S.dm || 45; o.target = S.tg || 90;
  for (const id in S.box || {}) { const v = id[0] === 'u' ? 'v' + id.slice(1) : id; if (v[0] !== 'v') continue; if (o.box[v] == null || S.box[id] > o.box[v]) { o.box[v] = S.box[id]; o.due[v] = (S.due || {})[id] || t; } }
  o.kn = { ...(S.kn || {}) };
  let i = 0; for (const id of S.wrong || []) if (id[0] !== 'v' && id[0] !== 'u') { o.er[id] = { b: 0, due: t + Math.floor(i++ / 8), at: 1 }; }
  for (const k in S.ac || {}) { const s = LSEC[k]; if (!s) continue; const p = o.prior[s] = o.prior[s] || [0, 0]; p[0] += S.ac[k][0]; p[1] += S.ac[k][1]; }
  for (const d in S.hist || {}) o.days[d] = [S.hist[d][1], S.hist[d][0], Math.round(((S.tmap || {})[d] || 0) / 1000), 0];
  o.notes = (S.nb || []).map((n, j) => ({ d: (n.d || 1) + j / 1000, t: String(n.t || '').replace(/^🚩\s*/, ''), x: String(n.x || '') }));
  o.oldWords = (S.sw || []).map(x => [x.w, x.m]);
  o.lx = { ...(S.lx || {}) }; o.ai0 = { ...(S.dx || {}) };
  o.old = { xp: S.xp || 0, answers: Object.values(S.hist || {}).reduce((a, h) => a + h[1], 0) };
  o.at = Date.now();
  return o;
}

export function boot() { const d = read(); if (d) N = d; note(); return !!d; }

const val = x => (x && x.exists !== false && typeof x.data === 'function' && x.data()) || null;
// A cached answer can be older than what another device saved, so only a confirmed one counts.
const confirmed = ref => new Promise((ok, no) => { let off = null, t = setTimeout(() => { off && off(); no(new Error('timeout')); }, 15000); off = ref.onSnapshot(s => { if (s.metadata && s.metadata.fromCache) return; clearTimeout(t); ok(s); setTimeout(() => off && off(), 0); }, e => { clearTimeout(t); no(e); }); });

export async function connect() {
  const tell = k => listeners.forEach(f => f(k));
  try {
    if (!window.claude || !claude.use) return;
    const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!d || !u) return;
    uid = await u.id(); if (!uid) return;
    const base = 'data/users/' + uid;
    await new Promise((done, fail) => {
      let first = true, starting = false;
      d.doc(base + '/yds2').onSnapshot(async s => {
        if (s.metadata && (s.metadata.fromCache || s.metadata.hasPendingWrites)) return;
        const v = val(s);
        try {
          if (!first) { if (!v || !v.s || v.at === N.at) return; const before = N.at; N = merge(N, JSON.parse(v.s)); note(); writeLocal(); if (v.at > before) tell('data'); return; }
          if (starting) return; starting = true; let news = false;
          if (v && v.s) { const c = JSON.parse(v.s); if (c.at !== N.at) { N = N.at ? merge(N, c) : Object.assign(blank(), c); news = true; } }
          else if (!N.old) {
            let best = null; const all = await confirmed(d.collection(base));
            all.docs.forEach(x => { const o = val(x); if (o && o.s && o.n) try { const S = JSON.parse(o.s); if (!best || (S.xp || 0) > (best.xp || 0)) best = S; } catch (e) {} });
            if (best) { const o = importOld(best), mine = N; N = mine.at ? merge(o, mine) : o; if (N.last == null) N.last = o.last; if (!N.exam) N.exam = o.exam; N.prior = o.prior; N.old = o.old; N.oldWords = o.oldWords; N.plan = null; news = true; }
          }
          first = false; db = d; sync.state = 'cloud'; note(); writeLocal(); if (N.at) { changed = true; push(); }
          tell(news ? 'data' : 'sync'); done();
        } catch (e) { starting = false; fail(e); }
      }, fail);
    });
  } catch (e) { console.warn('sync', e); sync.state = 'error'; tell('sync'); }
}

// Explanations written by Claude are long, so each one is its own document.
export async function aiGet(id) {
  if (N.ai0[id]) return N.ai0[id];
  try { const l = localStorage.getItem('yds2:ai:' + id); if (l) return l; } catch (e) {}
  if (db) try { const s = await db.doc('data/users/' + uid + '/ai-' + id.replace(':', '-')).get(), v = typeof s.data === 'function' ? s.data() : s && s.data; if (v && v.t) return v.t; } catch (e) {}
  return null;
}
export async function aiPut(id, t) {
  try { localStorage.setItem('yds2:ai:' + id, t); } catch (e) {}
  if (db) try { await db.doc('data/users/' + uid + '/ai-' + id.replace(':', '-')).set({ t }); } catch (e) {}
}

// What a twin's answer says about the question it stood in for: right moves it on as its own right answer would; wrong
// hands its place to the twin, which is now in the list itself, so the pile does not grow.
export function settleTwin(id, ok) {
  const e = N.er[id]; if (!e || e.b >= 4) return;
  e.at = Date.now();
  if (!ok) { e.b = 4; e.moved = 1; return; }
  e.b++; e.due = dayNo() + [1, 3, 7, 21, 999][e.b]; if (e.b >= (crowded() ? 2 : 3)) e.b = 4;
}
export function logAnswer(sec, ok, id, secs, opts, hard) {
  const now = Date.now(); let t0 = now; while (N.ev.length && N.ev[N.ev.length - 1][0] >= t0) t0 = N.ev[N.ev.length - 1][0] + 1;
  N.ev.push(opts === 5 && !id.includes(':') ? [t0, sec, ok ? 1 : 0, id, Math.round(secs), 5] : [t0, sec, ok ? 1 : 0, id, Math.round(secs)]); if (hard && !id.includes(':')) { const e = N.ev[N.ev.length - 1]; if (e.length < 6) e.push(0); e.push(hard); }
  const k = dayKey(), d = N.days[k] = N.days[k] || [0, 0, 0, 0]; d[0]++; if (ok) d[1]++; d[2] += Math.min(400, Math.round(secs));
  const t = dayNo(), e = N.er[id], last = crowded() ? 2 : 3;
  if (!ok) N.er[id] = { b: 0, due: t + 1, r: e && e.r, at: now };
  else if (e && e.b < 4) { e.b++; e.due = t + [1, 3, 7, 21, 999][e.b]; e.at = now; if (e.b >= last) e.b = 4; }
}
// Fresh misses first, then the second round, then the third: an old pile must not keep yesterday's mistake waiting.
const turn = (a, b) => N.er[a].b - N.er[b].b || N.er[b].due - N.er[a].due;
export const errorsOpen = () => Object.keys(N.er).filter(k => N.er[k].b < 4).sort(turn);
export const errorsDue = () => { const t = dayNo(); return errorsOpen().filter(k => N.er[k].due <= t); };
// With many waiting, two right answers settle a question instead of three, and a day takes more of them.
export const crowded = () => errorsDue().length > 16;
// Minutes for today: the usual number, unless another one was chosen for this day only.
export const mins = () => N.tm && N.tm[0] === dayKey() ? N.tm[1] : N.min;
export const errorsDay = () => { const m = mins(); return Math.min(errorsDue().length, m < 20 ? 3 : m < 30 ? 5 : m < 45 ? 6 : crowded() && m >= 45 ? 12 : 8); };
export function streak() { let n = 0, t = Date.now(); const has = x => { const d = N.days[dayKey(x)]; return d && d[0] + d[3] > 0; }; if (!has(t)) t -= 864e5; while (has(t)) { n++; t -= 864e5; } return n; }
