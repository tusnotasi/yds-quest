// The connector table: what relation, followed by what. Every connector has its own step, and a round asks both questions one after the other.
import { getHalf, saveHalf, dropHalf } from './half.js';
import { N, save, dayKey, dayNo } from './store.js';
import { BAG } from './data.js';
import { $, esc, md, ic, act, paint, sheet, closeSheet, bar, barMark, goBtn, linger, cardTap, awake, ring, burst, combo, buzz, pref, toast } from './ui.js';
import { secArt } from './art.js';
export const REL = {
  zit: ['Zıtlık', 'İki taraf birbirine ters: beklenmeyen bir sonuç ya da karşıtlık.'], neden: ['Neden', 'Bir taraf öbürünün sebebi.'], kosul: ['Koşul', 'Biri olmazsa öbürü de olmaz.'], zaman: ['Zaman', 'Olayların sırası.'],
  sonuc: ['Sonuç', 'Ardından gelen, öncekinin sonucu.'], amac: ['Amaç ve önlem', 'İleride istenen ya da istenmeyen bir şey için.'], fark: ['Yerine ve fark', 'İki şeyi karşı karşıya koyar ya da birini öbürünün yerine.'], ikili: ['İkili yapı', 'Boşluk, cümlenin öbür yarısındaki eşine bakar.'],
  ekle: ['Ekleme', 'Aynı yönde bir bilgi daha.'], ornek: ['Örnek ve açıklama', 'Örnekle ya da başka sözle anlatır.'], gibi: ['Benzetme', 'Nasıl, neye benzer.']
};
export const STR = { c: '+ cümle', i: '+ isim ya da -ing', y: 'yeni cümle, virgülle', f: '+ yalın fiil', k: 'eşiyle birlikte' };
const WHY = { c: 'Boşluktan sonra özne ve çekimli fiil var: cümle alan bir bağlaç gerekir.', i: 'Boşluktan sonra cümle değil, isim ya da -ing var.', y: 'Önce nokta ya da noktalı virgül, sonra virgül: iki ayrı cümleyi bağlayan bir sözcük.', f: 'Boşluktan sonra fiilin yalın hâli geliyor.', k: 'Cümlenin öbür yarısındaki eşi hangisini istediğini söylüyor.' };
const NEEDS = { c: 'arkasına cümle ister', i: 'arkasına isim ya da -ing ister', y: 'iki ayrı cümleyi bağlar', f: 'arkasına yalın fiil ister', k: 'eşiyle kullanılır' };
// Relations that a sentence of one kind could also be read as: they are never offered next to it.
const CLASH = { zit: ['zaman', 'fark', 'kosul', 'amac', 'gibi'], neden: ['zaman', 'kosul', 'gibi', 'amac', 'ekle', 'fark'], sonuc: ['amac', 'ekle', 'ornek'], amac: ['sonuc', 'kosul', 'neden', 'zaman'], kosul: ['zaman', 'neden', 'zit', 'amac'], zaman: ['zit', 'neden', 'kosul', 'gibi', 'amac'], ekle: ['sonuc', 'ornek', 'neden', 'zit', 'fark'], ornek: ['ekle', 'sonuc', 'fark', 'neden', 'zit'], fark: ['zit', 'ekle', 'neden', 'zaman', 'kosul'], gibi: ['zaman', 'neden', 'zit', 'kosul'], ikili: [] };
const clash = x => [...CLASH[x.rel], ...(x.rel === 'zit' && x.s === 'i' ? ['ekle'] : []), ...((x.rel === 'neden' || x.rel === 'amac') && x.s === 'c' ? ['zit'] : []), ...(x.rel === 'ikili' ? [] : ['ikili'])]; // "Given that they had three weeks" reads with "although" too
const ORDER = ['zit', 'neden', 'kosul', 'zaman', 'sonuc', 'amac', 'fark', 'ikili', 'ekle', 'ornek', 'gibi'], GAPS = [1, 1, 4, 10, 25, 45];
const mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
export const byId = id => BAG.find(e => e.id === id);
export const byWord = w => { const k = String(w).toLowerCase().trim(); return BAG && BAG.find(e => e.id === k || e.s !== 'k' && e.w === k); };
export const level = id => (N.cn[id] || [0])[0];
export const bagKnown = () => BAG.filter(e => level(e.id) >= 3).length;
export const bagDue = () => BAG ? BAG.filter(e => N.cn[e.id] && N.cn[e.id][1] <= dayNo()).length : 0;
// What today's round of the plan holds: the ones whose day has come, then as many never met as there is room for (none
// in the exam week, fresh false).
export function bagToday(fresh) { const due = Math.min(10, bagDue()), nw = fresh && BAG ? Math.min(10 - due, BAG.filter(e => !N.cn[e.id]).length) : 0; return { due, new: nw, n: due + nw }; }
export const bagMiss = () => Object.values(N.cn).reduce((a, v) => [a[0] + (v[3] || 0), a[1] + (v[4] || 0)], [0, 0]);
// The wrong options: first the same meaning with another structure, then the same structure with another meaning; only what cannot fit.
export function options(x) {
  if (x.s === 'k') return mix([x, ...mix(BAG.filter(e => e.s === 'k' && e.id !== x.id)).slice(0, 4)]); // x may be a copy: compare names
  const ing = /^\s*\S+ing\b/.test(x.cur || ''), ok = e => e.s !== 'k' && e.id !== x.id && !(e.rel === x.rel && e.s === x.s) && !clash(x).includes(e.rel) && !(x.no || []).includes(e.id) && !(ing && ['although', 'even though', 'while', 'unless', 'once', 'until'].includes(e.id));
  const trap = mix(BAG.filter(e => (x.yes || []).includes(e.id))).slice(0, 2), pool = mix(BAG.filter(e => ok(e) && !(x.yes || []).includes(e.id))), near = [...trap, ...pool.filter(e => e.rel === x.rel)].slice(0, 2), same = pool.filter(e => e.rel !== x.rel && e.s === x.s && !near.includes(e)).slice(0, 2), got = [...near, ...same];
  return mix([x, ...got, ...pool.filter(e => !got.includes(e))].slice(0, 5));
}
// Four choices always: where too few relations are left, "Yerine ve fark" is added, a name nobody would give these sentences.
const relOptions = x => { const l = mix(ORDER.filter(r => r !== x.rel && r !== 'ikili' && !clash(x).includes(r))).slice(0, 3); for (const r of ['fark', 'gibi']) if (l.length < 3 && r !== x.rel && !l.includes(r)) l.push(r); return mix([x.rel, ...l]); };
// Due ones first; then new ones, one relation after another so that the answer to the first question is not the same ten times; then the weakest.
export function pick(n, first, old) {
  const t = dayNo(), due = BAG.filter(e => N.cn[e.id] && N.cn[e.id][1] <= t).sort((a, b) => N.cn[a.id][1] - N.cn[b.id][1]), out = (first || []).map(byId);
  const add = e => { if (out.length < n && !out.includes(e)) out.push(e); };
  due.forEach(add); const fresh = old ? [] : ORDER.map(r => BAG.filter(e => e.rel === r && !N.cn[e.id])); for (let i = 0; i < 12 && out.length < n; i++) fresh.forEach(l => l[i] && add(l[i]));
  mix(old ? BAG.filter(e => N.cn[e.id]) : BAG).sort((a, b) => level(a.id) - level(b.id)).forEach(add); return out;
}
let D = null, tm = 0, home = () => {};
export const fill = (s, w) => s.replace('~', s.trim()[0] === '~' ? w[0].toUpperCase() + w.slice(1) : w);
const card = e => { const seen = (N.cn[e.id] || [])[5] || 0, cur = e.x[seen % e.x.length]; return { e: { ...e, cur: cur.split('~')[1] }, k: e, s: cur }; };
// a connector round saves where it stands; one opened from a single connector keeps its own record
function keep() {
  const next = D.i + 1; if (next >= D.q.length) { if (D.key && N.plan) { N.plan.done[D.key] = 1; save(); } return dropHalf(D.slot); }
  saveHalf(D.slot, D.slot === 'bg' ? 'Bağlaç turu' : 'Bağlaç: benzerleri', next, D.q.length, { q: D.q.map(c => [c.k.id, c.s, c.again || 0, c.r ?? null]), ok: D.ok, n: D.n, miss: D.miss.map(e => e.id), mm: D.mm, ms: D.ms, key: D.key || null });
}
export function takeUp(slot, onDone, key) {
  const h = getHalf(slot); if (!h || !BAG) return false; const q = h.s.q.map(([id, s, again, r]) => { const e = byId(id); return e && { e: { ...e, cur: s.split('~')[1] }, k: e, s, ...(again ? { again } : {}), ...(r != null ? { r } : {}) }; });
  if (!q.every(Boolean) || h.n >= q.length) { dropHalf(slot); return false; }
  D = { slot, q, i: h.n, ok: h.s.ok, n: h.s.n, miss: h.s.miss.map(byId).filter(Boolean), mm: h.s.mm, ms: h.s.ms, onDone, key: key || h.s.key || undefined }; awake(true); draw(); toast(`Kaldığın yerden: ${D.i + 1} / ${q.length}`); return true;
}
export function round(onDone, first, key, n = 10, old) { if (!first && takeUp('bg', onDone, key)) return; const l = pick(n, first, old); D = { slot: first ? 'bg1' : 'bg', q: l.map(card), i: 0, ok: 0, n: l.length, miss: [], mm: 0, ms: 0, onDone, key }; awake(true); draw(); }
const stem = (s, g) => esc(s).replace('~', g);
// the count says the connectors of the round, as the plan did; one asked again within it is said apart, not added on
function count_of() {
  const first = D.q.filter(c => !c.again).length, at = D.q.slice(0, D.i + 1).filter(c => !c.again).length, back = D.q.slice(D.i).filter(c => c.again).length;
  return `${at} / ${first}${back ? `<small>+${back} tekrar</small>` : ''}`;
}
const top = c => `<p class="src"><b>Bağlaç</b>${c.again ? '<span>yeniden</span>' : ''}</p><p class="dq en ${c.s.length > 74 ? 'lg' : ''}" lang="en" id="bq">${stem(c.s, '<mark class="gap now">&nbsp;</mark>')}</p>`;
function draw() {
  const c = D.q[D.i]; clearTimeout(tm); D.lock = false; D.step = c.e.s === 'k' ? 2 : 1; c.rel = c.rel || (D.step === 1 ? relOptions(c.e) : null); c.op = c.op || options(c.e);
  paint(`${bar('bexit', D.q, D.i, 'com', count_of())}<main class="drill bgd"><div class="dtop">${top(c)}<p class="dm" id="dm"></p><div id="px"></div></div><div class="dopts bag" id="dopts"></div><div id="dgo"></div></main>`, 'run', 'next'); document.body.dataset.sec = 'com'; ask();
}
function ask() {
  const c = D.q[D.i];
  if (D.step === 1) { $('#dm').innerHTML = '<b>1.</b> İki taraf arasında nasıl bir ilişki var?'; $('#dopts').innerHTML = c.rel.map((r, i) => `<button data-a="brel|${i}">${REL[r][0]}</button>`).join(''); }
  else { $('#dm').innerHTML = c.e.s === 'k' ? 'Cümlenin öbür yarısına bak: hangisi gelir?' : `<b>2.</b> ${c.got ? '' : '<span class="no">İlişki: ' + REL[c.e.rel][0] + '.</span> '}Hangisi gelir?`; $('#dopts').innerHTML = c.op.map((e, i) => `<button data-a="bpick|${i}" lang="en">${esc(e.w)}</button>`).join(''); }
}
act.brel = i => {
  if (!D || D.lock || D.step !== 1) return; const c = D.q[D.i], ok = c.rel[+i] === c.e.rel; c.got = ok; buzz(ok ? 1 : 2); D.lock = true;
  document.querySelectorAll('#dopts button').forEach((b, j) => { b.disabled = true; b.className = c.rel[j] === c.e.rel ? 'ok' : j === +i ? 'no' : ''; });
  const me = D, at = D.i; tm = setTimeout(() => { if (D !== me || D.i !== at || !$('#dm')) return; /* not on the screen any more */ D.step = 2; D.lock = false; ask(); }, ok ? 450 : 1200);
};
act.bpick = i => {
  if (!D || D.lock || D.step !== 2) return; D.lock = true; const c = D.q[D.i], e = c.e, sel = c.op[+i], right = sel.id === e.id, rel = e.s === 'k' || c.got, ok = right && rel;
  buzz(ok ? 1 : 2); combo(ok); c.r = ok ? 1 : 0; barMark(D.i, ok);
  document.querySelectorAll('#dopts button').forEach((b, j) => { b.disabled = true; b.className = c.op[j].id === e.id ? 'ok' : j === +i ? 'no' : ''; });
  $('#bq').innerHTML = stem(c.s, `<b class="fill">${esc(c.s.trim()[0] === '~' ? e.w[0].toUpperCase() + e.w.slice(1) : e.w)}</b>`);
  // a miss is one of structure only when the meaning was right and what follows was not
  const m = !rel ? 'm' : right ? '' : sel.rel === e.rel && sel.s !== e.s ? 's' : 'm';
  $('#dm').innerHTML = `<b lang="en">${esc(e.id)}</b> ${esc(e.tr)} <span class="bgt">${REL[e.rel][0]}, ${STR[e.s]}</span>`;
  $('#px').innerHTML = `<p class="dim">${WHY[e.s]}</p>${right ? '' : `<p class="dim pr"><b lang="en">${esc(sel.w)}</b> ${esc(sel.tr)}; ${sel.s !== e.s ? NEEDS[sel.s] : e.s === 'k' ? 'eşi bu cümlede yok' : sel.rel === e.rel ? 'bu cümlede anlamı tersine çevirir' : REL[sel.rel][0].toLocaleLowerCase('tr') + ' bildirir'}.</p>`}`;
  record(e, ok, m); const ms = linger(2600); if (ok && ms) tm = setTimeout(() => { if ($('#dm')) next(); }, ms); $('#dgo').innerHTML = goBtn('bnext', ok, ms); cardTap(act.bnext, () => clearTimeout(tm));
};
function record(e, ok, m) {
  const c = D.q[D.i]; if (!c.again) {
    const o = N.cn[e.id] || [0, 0, 0, 0, 0, 0], l = ok ? Math.min(5, o[0] + 1) : 0; N.cn[e.id] = [l, dayNo() + GAPS[l], Date.now(), o[3] + (m === 'm' ? 1 : 0), o[4] + (m === 's' ? 1 : 0), o[5] + 1];
    const k = dayKey(), d = N.days[k] = N.days[k] || [0, 0, 0, 0]; d[3]++; if (ok) D.ok++; else { D.miss.push(e); if (m === 'm') D.mm++; else D.ms++; } save();
  }
  if (!ok && !c.again) D.q.splice(Math.min(D.q.length, D.i + 4), 0, { ...card(c.k), s: c.s, again: 1 });
  keep();
}
const next = () => { clearTimeout(tm); if (!D) return; D.i++; if (D.i < D.q.length) draw(); else end(); };
act.bnext = () => { if (D && D.lock && D.step === 2) next(); };
act.bexit = () => { clearTimeout(tm); awake(false); const d = D.onDone; D = null; d(); };
function end() {
  awake(false); const d = D; D = null; dropHalf(d.slot); if (d.key && N.plan) { N.plan.done[d.key] = 1; save(); }
  const p = d.ok / d.n;
  paint(`<main class="end"><header class="hd ar">${secArt('com')}${p >= .9 ? burst() : ''}<p class="kick">Bağlaç turu</p>${ring(p, '%' + Math.round(p * 100), `data-up="${Math.round(p * 100)}" data-pre="%"`)}<h1>${d.ok} / ${d.n} doğru</h1><p class="lead">${d.miss.length ? `${d.mm ? `${d.mm} tanesinde ilişki karıştı. ` : ''}${d.ms ? `${d.ms} tanesinde arkasındaki yapı karıştı.` : ''}` : 'Hem ilişkiyi hem yapıyı bildin.'}</p></header><div class="page">${d.miss.length ? `<h2>Kaçanlar</h2><div class="box">${d.miss.map(e => `<button class="rw" data-a="bg|${e.id}"><i class="pb" data-sec="com">${secArt('com')}</i><span><b lang="en">${esc(e.id)}</b><small>${esc(e.tr)}, ${STR[e.s]}</small></span>${ic('next')}</button>`).join('')}</div>` : ''}<div class="row"><button class="b1" data-a="bmore">Yeni tur</button><button class="b2" data-a="bdone">Tabloya dön</button></div></div></main>`, 'plain'); document.body.dataset.sec = 'com';
  act.bmore = () => round(d.onDone); act.bdone = () => d.onDone();
}
// One connector on its own card: what it means, what follows it, three sentences, and the ones it gets mixed up with.
act.bg = id => {
  const e = byId(id); if (!e) return; const v = N.cn[id], twin = BAG.filter(y => y.rel === e.rel && y.s !== e.s);
  sheet(`<h2 lang="en">${esc(e.id)}</h2><p>${esc(e.tr)}</p><p class="bgt">${REL[e.rel][0]}, ${STR[e.s]}</p><div class="pats">${e.x.map(s => `<div><p class="en" lang="en">${esc(s).replace('~', `<strong>${esc(s.trim()[0] === '~' ? e.w[0].toUpperCase() + e.w.slice(1) : e.w)}</strong>`)}</p></div>`).join('')}</div>${twin.length ? `<p class="dim"><b>Karıştırma.</b> Aynı anlam, başka yapı: ${twin.map(y => `<b lang="en">${esc(y.id)}</b> (${STR[y.s]})`).join(', ')}.</p>` : ''}${v ? `<p class="dim">${v[0] >= 3 ? 'Oturdu.' : 'Henüz oturmadı.'}${v[3] ? ` İlişkide ${v[3]} kez yanıldın.` : ''}${v[4] ? ` Yapıda ${v[4]} kez yanıldın.` : ''}</p>` : ''}<div class="row"><button class="b1" data-a="close">Kapat</button>${document.body.classList.contains('home') ? `<button class="b2" data-a="bgo|${esc(id)}">Bunu çalıştır</button>` : ''}</div>`, 'big');
};
act.bgo = id => { closeSheet(); const e = byId(id); round(home, [id, ...BAG.filter(y => y.rel === e.rel && y.id !== id).map(y => y.id)].slice(0, 5)); };
act.bstart = () => round(home, null, 'bg');
export function tablePage({ shell, hd }, again) {
  home = again; const n = BAG.length, k = bagKnown(), due = bagDue(), [mm, ms] = bagMiss();
  const chip = e => { const l = level(e.id), v = N.cn[e.id]; return `<button class="bgc l${Math.min(3, l)}${v && !l ? ' x' : ''}" data-a="bg|${e.id}" lang="en" aria-label="${esc(e.id)}: ${l >= 3 ? 'oturdu' : v ? 'öğreniliyor' : 'henüz çalışılmadı'}">${esc(e.id)}</button>`; };
  shell(hd('Bağlaç tablosu', 'Sınavda yaklaşık 19 soru bağlaç bilgisine dayanıyor. İki soru sor: ilişki ne, arkasında ne var?', { back: 'calis', art: 'com', x: `<div class="cover" role="img" aria-label="${n} bağlaçtan ${k} tanesi oturdu"><i style="width:${k / n * 100}%"></i></div><p class="lg"><span><i class="f"></i><b>${k}</b> oturdu</span><span><i class="z"></i><b>${n - k}</b> bekliyor</span></p>` }) + `<main class="page"><button class="gm sbx" data-a="bstart"><span class="ti">${ic('link')}</span><span><b>10 bağlaçlık tur</b><small>${due ? `${due} tanesinin tekrar günü geldi` : 'İlişkiyi bul, sonra bağlacı seç'}</small></span><span class="pl">${ic('play')}</span></button>${mm + ms >= 5 ? `<p class="dim bgw">Şimdiye kadar <b>${mm}</b> kez ilişkide, <b>${ms}</b> kez arkasındaki yapıda yanıldın. ${mm > ms ? 'Cümlenin iki yarısını önce Türkçe düşün.' : 'Boşluktan sonrasına bak: cümle mi, isim mi?'}</p>` : ''}${ORDER.map(r => { const l = BAG.filter(e => e.rel === r); return l.length ? `<section class="bgr"><h2>${REL[r][0]} <small>${l.filter(e => level(e.id) >= 3).length} / ${l.length}</small></h2><p class="dim">${REL[r][1]}</p>${'ciyfk'.split('').map(s => { const m = l.filter(e => e.s === s); return m.length ? `<div class="bgs"><span>${STR[s]}</span><p>${m.map(chip).join('')}</p></div>` : ''; }).join('')}</section>` : ''; }).join('')}</main>`); document.body.dataset.sec = 'com';
}
