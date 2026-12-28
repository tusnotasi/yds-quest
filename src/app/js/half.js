// Work left half way, one record for each kind of it, written the moment an answer is given, so that going back into
// the same thing goes on from there: { t: title, n: done, of: all, s: what is needed to go on, at }.
const K = 'yds2:half', KEEP = 7 * 864e5;
const read = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } };
const write = a => { try { localStorage.setItem(K, JSON.stringify(a)); } catch (e) {} };
const alive = h => !!h && Date.now() - h.at < KEEP;
export const getHalf = k => { const h = read()[k]; return alive(h) ? h : null; };
export const dropHalf = k => { const a = read(); if (a[k]) { delete a[k]; write(a); } };
export function saveHalf(k, t, n, of, s) { const a = read(); for (const x in a) if (!alive(a[x])) delete a[x]; a[k] = { t, n, of, s, at: Date.now() }; write(a); }
export const halves = () => Object.entries(read()).filter(([, h]) => alive(h)).sort((a, b) => b[1].at - a[1].at);
