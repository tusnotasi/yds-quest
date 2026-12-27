// A look back at the week: five full-screen pages, tapped through like a story. Only numbers that were really recorded.
import { N, dayKey, dayNo } from './store.js';
import { SEC, S, WORDS, estimate, priorities, learnt } from './data.js';
import { $, esc, ic, act, paint, buzz, pct, num, dur, pref, swipe } from './ui.js';
import { secArt, homeArt } from './art.js';
import { look } from './ui.js';
import { brief } from './words.js';
const DAY = 864e5, noon = t => { const d = new Date(t); d.setHours(12, 0, 0, 0); return d.getTime(); };
const mon = (t = Date.now()) => noon(noon(t) - (new Date(t).getDay() + 6) % 7 * DAY);
const back = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
const dm = t => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
export const HINT = { kel: ['Kelime bilmemek', 'Yanlıştan sonra Kelime’ye dokun, bilmediğini + ile ekle.'], gra: ['Kuralı bilmemek', 'Yanlıştan sonra Kural’a dokun, konuyu o an gör.'], oku: ['Metni yanlış anlamak', 'Cevabın dayandığı cümleyi metinde bulmadan işaretleme.'], cel: ['Çeldiriciye kanmak', 'İki şık arasında kalınca yanlış kelimeyi ara.'], hiz: ['Acele etmek', 'İşaretlemeden önce şıkkı bir kez daha oku.'] };
const days = m => Array.from({ length: 7 }, (_, i) => N.days[dayKey(back(m, i))] || [0, 0, 0, 0]), sum = l => l.reduce((a, d) => a.map((v, j) => v + (d[j] || 0)), [0, 0, 0, 0]);
// On a Sunday the week that is ending, on every other day the one before.
export function weekOf(now = Date.now()) { const m = mon(now), a = new Date(now).getDay() === 0 ? m : back(m, -7), D = days(a), T = sum(D); return { a, b: back(a, 6), key: dayKey(a), D, T, on: D.filter(d => d[0] + d[3] > 0).length, ok: T[0] + T[3] >= 10 }; }
export const weekName = w => { const [x, y] = [new Date(w.a), new Date(w.b)]; return `${x.getMonth() === y.getMonth() ? x.getDate() : dm(w.a)} - ${dm(w.b)}`; };
// Offered from Sunday evening (or as soon as the plan of the Sunday is done) to Wednesday, until it has been looked at.
export function weekCard(all) {
  const t = new Date(), d = t.getDay(), w = weekOf(); if (!w.ok || pref('wks') === w.key || d > 3 || d === 0 && !all && t.getHours() < 17) return ''; const mx = Math.max(...w.D.map(d => d[0] + d[3]));
  return `<button class="wkc" data-a="wkgo|bugun"><span class="wkb" aria-hidden="true">${w.D.map(d => `<i style="height:${Math.max(8, (d[0] + d[3]) / mx * 100)}%"></i>`).join('')}</span><span><b>Haftanın özeti hazır</b><small>${weekName(w)}, 1 dakika</small></span>${ic('next')}</button>`;
}
let K = null;
const big = (v, u) => `<p class="wkn"><b data-up="${v}">${v}</b><span>${u}</span></p>`;
function pages(w) {
  const p = sum(days(back(w.a, -7))), t0 = new Date(w.a).setHours(0, 0, 0, 0), t1 = back(t0, 7), ev = N.ev.filter(e => e[0] >= t0 && e[0] < t1), o = [], mx = Math.max(1, ...w.D.map(d => d[0] + d[3])), nm = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'], df = w.T[0] - p[0];
  o.push({ k: weekName(w), h: w.on === 7 ? 'Bir gün bile kaçırmadın' : w.on > 4 ? 'Güçlü bir hafta' : w.on > 2 ? 'İyi bir temel attın' : 'Başladın, gerisi gelir', x: `<div class="wkd" role="img" aria-label="${w.on} gün çalıştın">${w.D.map((d, i) => `<span class="${d[0] + d[3] ? 'f' : ''}"><u><i style="height:${(d[0] + d[3]) / mx * 100}%;--i:${i}"></i></u>${nm[i]}</span>`).join('')}</div><div class="wkg"><div><b data-up="${w.T[0]}">${w.T[0]}</b><span>soru</span></div><div><b data-up="${w.T[3]}">${w.T[3]}</b><span>kart</span></div><div><b>${dur(w.T[2])}</b><span>çalışma</span></div></div>${p[0] && w.T[0] ? `<p class="wkl">${df === 0 ? 'Önceki haftayla aynı sayıda soru.' : `Önceki haftadan ${Math.abs(df)} soru ${df > 0 ? 'fazla' : 'az'}.`}</p>` : ''}` });
  const by = SEC.map(s => { const l = ev.filter(e => e[1] === s.k); return { s, n: l.length, ok: l.reduce((a, e) => a + e[2], 0) }; }).filter(x => x.n), en = by.filter(x => x.n >= 5).sort((a, b) => b.ok / b.n - a.ok / a.n);
  if (by.length) o.push({ sec: 'gra', k: 'Sorular', h: `${pct(w.T[0] ? w.T[1] / w.T[0] : 0)} doğru`, x: `<ul class="wks">${by.map(x => `<li><span>${x.s.n}</span><i><u style="width:${x.ok / x.n * 100}%"></u></i><b>${x.ok} / ${x.n}</b></li>`).join('')}</ul><p class="wkl">${en.length > 1 && en[0].ok / en[0].n > en[en.length - 1].ok / en[en.length - 1].n ? `En iyi bölümün <b>${en[0].s.n}</b>, en çok zorlandığın <b>${en[en.length - 1].s.n}</b>.` : 'Bir bölümü değerlendirmek için en az 5 cevap gerekiyor.'}</p>` });
  const d0 = dayNo(w.a), ids = Object.entries(N.lrn || {}).filter(([, d]) => d >= d0 && d < d0 + 7).map(([i]) => i), L = ids.map(i => i.startsWith('own:') ? N.own[i.slice(4)] && { w: i.slice(4), m: N.own[i.slice(4)].m } : WORDS.find(x => x.id === i)).filter(Boolean), kn = WORDS.filter(x => learnt(x.id)).length;
  if (w.T[3]) o.push({ sec: 'voc', k: 'Kelimeler ve kalıplar', h: `${w.T[3]} kart çalıştın`, x: L.length ? `${big(L.length, 'kelime bu hafta öğrenildi')}<ul class="wkw">${L.slice(0, 6).map(x => `<li><b lang="en">${esc(x.w)}</b><span>${esc(brief(x.m))}</span></li>`).join('')}</ul>` : `${big(kn, 'kelimeyi artık biliyorsun')}<p class="wkl">Bir kelime dört kez doğru bilinince öğrenilmiş sayılır. Aralıklar uzadığı için bu birkaç hafta sürer.</p>` });
  const e1 = estimate(t1), e0 = estimate(t0), a = Math.round(e1.score), z = Math.round(e0.score), g = a - z, sd = Math.round(e1.sd), old = N.ev.some(e => e[0] < t0), sc = v => Math.max(0, Math.min(100, (v - 50) * 2));
  if (ev.length) o.push({ k: 'Tahmini puan', h: !old ? 'İlk haftanın tahmini' : g && Math.abs(g) < sd ? g > 0 ? 'Yukarı doğru' : 'Küçük bir dalgalanma' : g > 0 ? `${g} puan yukarıda` : g < 0 ? `${-g} puan aşağıda` : 'Yerini korudun', x: `<div class="wke">${old ? `<div><b>${z}</b><span>hafta başı</span></div>${ic('next')}` : ''}<div class="m"><b data-up="${a}">${a}</b><span>${old ? 'hafta sonu' : 'şimdi'}</span></div><div><b>${N.target}</b><span>hedef</span></div></div><div class="wkt" aria-hidden="true"><i style="width:${sc(a)}%"></i>${old && g > 0 ? `<s style="left:${sc(z)}%;width:${sc(a) - sc(z)}%"></s>` : ''}<u style="left:${sc(N.target)}%"></u></div><p class="wkl">${!old ? `Hata payı ±${sd}. Çözdükçe daralır.` : !g ? `Hata payı ±${sd}. Puan bir haftada az oynar, aylık çizgiye bak.` : Math.abs(g) < sd ? `Hata payı ±${sd}. Bu fark tek başına kesin bir ${g > 0 ? 'artış' : 'düşüş'} demek değil, aylık çizgiye bak.` : `Hata payı ±${sd}. Bu hafta belirgin bir ${g > 0 ? 'yükseliş' : 'düşüş'} var.`}</p>` });
  const R = {}; for (const x of Object.values(N.er)) if (x.r && x.at >= t0 && x.at < t1) R[x.r] = (R[x.r] || 0) + 1; const r = Object.entries(R).sort((a, b) => b[1] - a[1])[0], pr = priorities().slice(0, 2);
  o.push({ sec: 'clo', k: 'Gelecek hafta', h: 'Üç şeye odaklan', x: `<ol class="wkf">${pr.map(x => `<li><b>${S[x.k].n}</b><span>Burada ${num(x.lose * 1.25)} puan var. Planın buna göre kurulacak.</span></li>`).join('')}<li>${r && HINT[r[0]] ? `<b>${HINT[r[0]][0]}</b><span>Bu hafta en çok bundan kaçtı (${r[1]}). ${HINT[r[0]][1]}</span>` : '<b>Yanlışın nedeni</b><span>Yanlışlarda “Neden kaçtı?”ya dokun. Haftaya burada en sık nedenini görürsün.</span>'}</li></ol>` });
  return o;
}
function draw(d) {
  const p = K.p[K.i], end = K.i === K.p.length - 1;
  paint(`<main class="stry">${p.sec ? secArt(p.sec, 'sto') : homeArt(look()[1], 'sto h') || '<i class="sto r"></i>'}<div class="stb" role="progressbar" aria-valuemin="1" aria-valuemax="${K.p.length}" aria-valuenow="${K.i + 1}">${K.p.map((_, i) => `<i class="${i < K.i ? 'f' : i === K.i ? 'f n' : ''}"></i>`).join('')}</div><button class="rb stx" data-a="wkx" aria-label="Kapat">${ic('x')}</button><section class="sts2"><p class="kick">${p.k}</p><h1>${p.h}</h1>${p.x}</section><button class="stn" data-a="wkn|1">${end ? 'Yeni haftaya başla' : 'Devam'}</button></main>`, 'run wkly', d < 0 ? 'prev' : K.i ? 'next' : 'in');
  if (p.sec) document.body.dataset.sec = p.sec; $('.stry').onclick = e => { if (!e.target.closest('button')) act.wkn(e.clientX < innerWidth * .3 ? -1 : 1); };
}
export function weekly(done) { const w = weekOf(); if (!w.ok) return; K = { p: pages(w), i: 0, done }; pref('wks', w.key); buzz(); draw(0); }
act.wkn = d => { if (!K) return; const i = K.i + +d; if (i < 0) return; if (i >= K.p.length) return act.wkx(); K.i = i; buzz(); draw(+d); };
act.wkx = () => { const d = K && K.done; K = null; d && d(); };
swipe(document.getElementById('app'), d => { if (K && document.body.classList.contains('wkly')) act.wkn(d); });
addEventListener('keydown', e => { if (!K) return; if (e.key === 'ArrowRight') act.wkn(1); if (e.key === 'ArrowLeft') act.wkn(-1); if (e.key === 'Escape') act.wkx(); });
