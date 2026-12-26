// Pages, navigation, daily plan.
import { N, save, boot, rescue, connect, onRemote, sync, dayNo, dayKey, errorsDue, errorsOpen, streak } from './store.js';
import { SEC, S, PLAN, RESERVED, examDone, hasPast, hasFull, EXAMS, GUIDE, WORDS, setReader, loadCore, loadBank, draw, drawMini, drawTopic, topicStats, weakTopics, BANK, TRAP, QT, readStats, estimate, priorities, getQ, secAt, isExamId, wordsDue, wordsNew } from './data.js';
import { $, esc, md, ic, act, app, paint, sheet, closeSheet, toast, pct, num, mmss, dur, dateTR, SITE, standalone, pref, applyPrefs, buzz } from './ui.js';
import { pack, unpack, take } from './carry.js';
import { start, resume, pending, dropPending, REASON } from './quiz.js';
import { openExam, result, resultText, setHome } from './exam.js';
import { drill, knownPat, patDue, patTotal } from './drill.js';
import { review, triage, backlog, wordStats, list, stateOf } from './words.js';
import { openWord } from './ask.js';

const TABS = [['bugun', 'Bugün', 'home'], ['calis', 'Çalış', 'pen'], ['kelime', 'Kelime', 'card'], ['denemeler', 'Denemeler', 'sheet'], ['gelisim', 'Gelişim', 'chart']];
const DATES = [['2027-03-28', '2027 YDS/1'], ['2027-11-21', '2027 YDS/2']];
let page = 'bugun';
const shell = (html, cls = '') => { paint(`<nav class="tabs" aria-label="Bölümler"><b class="logo">YDS Quest</b>${TABS.map(([k, n, i]) => `<button data-a="nav|${k}" ${page.split('-')[0] === k ? 'aria-current="page"' : ''}>${ic(i)}<span>${n}</span></button>`).join('')}<button class="set" data-a="nav|ayarlar" ${page === 'ayarlar' ? 'aria-current="page"' : ''}>${ic('gear')}<span>Ayarlar</span></button></nav>${html}`, 'home ' + cls, last === page ? '' : 'in'); last = page; };
let last = '';
export function go(p) { page = p; if (location.hash.slice(1) !== p) history.replaceState(null, '', '#' + p); route(); }
act.nav = p => { if (p !== page) buzz(); go(p); }; setHome(go);
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && h !== page && document.body.classList.contains('home')) { page = h; route(); } });
function route() { const [a, b] = page.split('-'); (({ bugun: today, calis: () => b === 'konu' ? topics() : b === 'defter' ? notebook() : b === 'yontem' ? methods() : b === 'okuma' ? reading() : S[b] ? section(b) : practice(), kelime: vocab, denemeler: exams, gelisim: progress, ayarlar: settings })[a] || today)(); }
const daysLeft = () => N.exam ? Math.round((new Date(N.exam + 'T12:00') - new Date(dayKey() + 'T12:00')) / 864e5) : null;

// ---- calendar: full mocks spread evenly over the weeks left, mini mocks in between; it rebuilds itself every week
const monday = (t = Date.now()) => { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; };
const inWeek = (day, m) => { const x = (new Date(day + 'T12:00') - m) / 864e5; return x > -.5 && x < 6.5; };
function calendar() {
  if (!N.exam) return null; const m0 = monday(), W = Math.round((monday(new Date(N.exam + 'T12:00')) - m0) / 6048e5); if (W < 1 || W > 60) return null;
  const fin = Object.entries(N.ex).filter(([, a]) => a.done && inWeek(a.day, m0))[0], left = EXAMS.filter(e => RESERVED.has(e.id) && !examDone(e.id)), from = fin ? 1 : 0, n = W - from, k = Math.min(left.length, Math.ceil(n * .6) || 0), at = {};
  for (let i = 0; i < k; i++) at[from + (k > 1 ? Math.round(i * (n - 1) / (k - 1)) : 0)] = left[i];
  const rows = []; for (let i = 0; i < W; i++) { const a = new Date(m0); a.setDate(a.getDate() + i * 7); const b = new Date(a); b.setDate(b.getDate() + 6); rows.push({ a, b, e: at[i] || null, fin: i ? null : fin, mini: i ? null : N.minis.filter(x => inWeek(x.d, m0)).slice(-1)[0] }); } return rows;
}
const dm = d => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }), span = (a, b) => (a.getMonth() === b.getMonth() ? a.getDate() : dm(a)) + ' - ' + dm(b);
const examWeek = () => { const d = daysLeft(); return d != null && d >= 0 && d < 7; };
function calHTML() {
  if (examWeek()) return '<h2>Sınav haftası</h2><p class="dim">Tam deneme çözme, yeni konuya başlama. Kelimelerini ve eski yanlışlarını tekrar et, uykunu düzene koy.</p>';
  const c = calendar(); if (!c) return '';
  const row = (r, i) => { const name = r.fin ? (EXAMS.find(x => x.id === r.fin[0]) || {}).name || 'Deneme' : r.e ? r.e.name : 'Mini deneme', ok = r.fin || (!r.e && r.mini); return `<li class="${i ? '' : 'now'}"><span>${i ? span(r.a, r.b) : 'Bu hafta'}</span><b>${esc(name)}</b>${ok ? `<em>${r.fin ? num(r.fin[1].score) + ' puan' : `${r.mini.ok} / ${r.mini.n}`}</em>` : i ? `<em>${r.e ? '80 soru' : '20 soru'}</em>` : `<button class="b1 sm" data-a="${r.e ? 'xstart|' + r.e.id : 'mini'}">${r.e && N.ex[r.e.id] ? 'Devam et' : 'Başla'}</button>`}</li>`; };
  return `<h2>Sınava kadar takvim</h2><p class="dim">${c.length} hafta var. Her hafta bir deneme var, tam denemelerin arasında mini denemeler. Bir hafta kaçırırsan takvim kendini yeniden kurar.</p><ul class="cal">${c.slice(0, 4).map(row).join('')}</ul>${c.length > 4 ? `<details class="more"><summary>Kalan ${c.length - 4} hafta</summary><ul class="cal">${c.slice(4).map((r, i) => row(r, i + 4)).join('')}<li><span>Sınav haftası</span><b>Hafif tekrar</b><em>yeni konu yok</em></li></ul></details>` : ''}`;
}

// ---- plan
const isWeekend = () => [0, 6].includes(new Date().getDay());
const lastExam = () => Object.values(N.ex).filter(a => a.done).sort((a, b) => a.day < b.day ? 1 : -1)[0];
function plan() {
  const d = dayKey(); if (N.plan && N.plan.d === d && N.plan.min === N.min) return N.plan;
  const keepDone = N.plan && N.plan.d === d ? N.plan.done : {}; let left = N.min * 60; const items = [], le = lastExam(), days = le ? dayNo(new Date(le.day + 'T12:00')) : 0;
  const w = Math.min(20, wordsDue().length) + N.newPerDay; items.push({ k: 'word', t: 'Kelime', s: `${Math.min(20, wordsDue().length)} tekrar, ${N.newPerDay} yeni`, sec: w * 14 }); left -= w * 14;
  if (backlog().length >= 40) items.push({ k: 'tri', t: 'Birikmiş kelimeleri ayıkla', s: '40 kelime, 2 dakika', sec: 90, opt: 1 });
  const er = errorsDue().length; if (er) { const n = Math.min(8, er); items.push({ k: 'err', t: 'Eski yanlışların', s: `${n} soru`, sec: n * 80, n }); left -= n * 80; }
  if (patDue() || Object.keys(N.dk).length < patTotal()) { items.push({ k: 'pat', t: 'Kalıp kartları', s: 'edat, bağlaç, phrasal, eş anlam: 10 kart', sec: 150 }); left -= 150; }
  const pr = priorities(); let i = 0; while ((left > 300 || i < 1) && i < 4) { const k = pr[i].k, unit = k === 'rea' && hasPast() ? 4 : 5; let n = unit; while (n < unit * 2 && (n + unit) * S[k].t < left * .8) n += unit; items.push({ k: 'sec-' + k, sec1: k, t: S[k].n, s: `${n} soru${hasPast() ? ', çoğu çıkmış sınavlardan' : ''}`, sec: n * S[k].t, n }); left -= n * S[k].t; i++; }
  if (isWeekend() && !examWeek()) { const c = calendar(), r = c && c[0]; if (r && !r.fin && !r.e && !r.mini) items.push({ k: 'mini', t: 'Mini deneme', s: '20 soru, 45 dakika', sec: 2700, opt: 1 }); else if (r ? r.e : !le || dayNo() - days >= 6) items.push({ k: 'exam', t: r ? 'Haftalık deneme: ' + r.e.name : 'Haftalık deneme', s: '80 soru, 180 dakika', sec: 10800, opt: 1 }); }
  N.plan = { d, min: N.min, items, done: keepDone }; save(); return N.plan;
}
act.plan = async k => {
  const it = plan().items.find(x => x.k === k); if (k === 'word') return review('mix', () => go('bugun'), 'word');
  if (k === 'pat') return busy(() => drill('mix', () => go('bugun'), 'pat')); if (k === 'tri') return busy(() => triage(() => go('bugun'), 'tri')); if (k === 'exam') return go('denemeler'); if (k === 'mini') return act.mini(); if (k === 'err') return errRun(it.n, 'err');
  busy(async () => start(it.t, await draw(it.sec1, it.n), () => go('bugun'), k));
};
async function busy(f) { try { document.body.classList.add('busy'); await f(); } catch (e) { console.error(e); toast('Yüklenemedi. Bağlantını kontrol edip yeniden dene.'); } document.body.classList.remove('busy'); }
const errRun = (n, key, back = 'bugun') => busy(async () => { const ids = (key === 'err' || errorsDue().length ? errorsDue() : errorsOpen()).slice(0, n), qs = (await Promise.all(ids.map(getQ)))/* a removed question resolves to null */; ids.forEach((id, i) => { if (!qs[i]) delete N.er[id]; }); start('Eski yanlışların', qs.filter(Boolean), () => go(back), key); });
act.err = () => errRun(10, '', 'calis');

// ---- today
const formHTML = e => `<div class="oform" role="img" aria-label="80 sorunun ${Math.round(e.net)} tanesi doğru bekleniyor">${SEC.map(s => { const x = e.secs[s.k], f = Math.round(x.exp); return `<button class="ol" data-a="nav|calis-${s.k}"><span>${s.n}</span><em>${Array.from({ length: s.c }, (_, i) => `<i class="${i < f ? 'f' : ''}"></i>`).join('')}</em><b>${f}/${s.c}</b></button>`; }).join('')}</div>`;
const DAY = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
function week() { const t = new Date(), off = (t.getDay() + 6) % 7, st = streak(); return `<section class="wk"><div>${DAY.map((n, i) => { const k = dayKey(Date.now() + (i - off) * 864e5), d = N.days[k], on = d && d[0] + d[3] > 0; return `<span class="${on ? 'f' : ''} ${i === off ? 'td' : ''} ${i > off ? 'nx' : ''}"><i></i>${n}</span>`; }).join('')}</div><p>${st > 1 ? `<b>${st} gün</b> üst üste` : st === 1 ? 'Seri başladı' : 'Bugün başla'}</p></section>`; }
// The phone keeps the only copy, so a stale backup is worth a line.
function bkNudge() { if (!SITE) return ''; if (!pref('first')) pref('first', dayKey()); const d = pref('bk') || pref('first'), n = dayNo() - dayNo(new Date(d + 'T12:00')); return n < 7 ? '' : `<div class="cont"><p>${pref('bk') ? `Son yedeğin ${n} gün önce.` : 'Henüz yedek almadın.'}</p><button class="b1 sm" data-a="bkup">Yedek al</button></div>`; }
function today() {
  const e = estimate(), dl = daysLeft(), p = plan(), pend = pending(), net = Math.round(e.net), gap = e.need - net, must = p.items.filter(i => !i.opt), done = must.filter(i => p.done[i.k]).length, all = done === must.length, nx = p.items.find(i => !p.done[i.k] && !i.opt);
  const h = N.days[dayKey()] || [0, 0, 0, 0];
  const cta = pend ? ['res', 'Kaldığın yerden devam et', `${pend.title}, ${pend.n} / ${pend.ids.length}`] : nx ? ['plan|' + nx.k, `${done ? 'Sıradaki' : 'Başla'}: ${nx.t}`, `${nx.s}, ${dur(nx.sec)}`] : ['quick', 'Hızlı 5 soru daha', 'Zayıf bölümlerinden, 6 dk'];
  shell(`<header class="hero"><div class="ht"><div class="when">${dl == null ? '<button class="lnk" data-a="nav|ayarlar">Sınav tarihini seç</button>' : dl > 0 ? `<span>Sınava ${dl} gün</span>` : dl === 0 ? '<span>Sınav bugün. Başarılar.</span>' : '<button class="lnk" data-a="nav|ayarlar">Yeni sınav tarihi seç</button>'}<button class="rb gear" data-a="nav|ayarlar" aria-label="Ayarlar">${ic('gear')}</button></div><h1>${all ? 'Bugünün planı tamam' : gap > 0 ? `${N.target} için ${gap} doğru daha` : `${N.target} hedefinin üzerindesin`}</h1><p class="sub">Bugün girsen beklenen ${net} doğru, yaklaşık ${Math.round(e.score)} puan. <button class="lnk in" data-a="how">Nasıl hesaplanıyor?</button></p><button class="cta" data-a="${cta[0]}"><span><b>${esc(cta[1])}</b><small>${esc(cta[2])}</small></span>${ic('next')}</button></div>${formHTML(e)}</header>
<main class="page">${bkNudge()}${week()}
<section class="cols"><div><h2>Bugünün planı <small>${done} / ${must.length}, ${dur(must.reduce((a, i) => a + i.sec, 0))}</small></h2><ol class="plan">${p.items.map(i => `<li class="${p.done[i.k] ? 'done' : i === nx ? 'nx' : ''}"><button data-a="plan|${i.k}"><i>${p.done[i.k] ? ic('check') : ''}</i><span><b>${i.t}</b><small>${i.s}${i.opt ? ', isteğe bağlı' : ''}</small></span>${ic('next')}</button></li>`).join('')}</ol>${pend ? '<p class="dim">Yarım kalan seans var. <button class="lnk in" data-a="resx">Sil</button></p>' : ''}</div>
<div><h2>En çok puan buradan gelir</h2><ul class="gain">${priorities().slice(0, 3).map(x => `<li><button data-a="nav|calis-${x.k}"><span><b>${S[x.k].n}</b><small>${num(x.lose)} soru kaçıyor, ${num(x.lose * 1.25)} puan</small></span>${ic('next')}</button></li>`).join('')}</ul><p class="dim">${h[0] || h[3] ? `Bugün ${h[0]} soru${h[0] ? ' (' + pct(h[1] / h[0]) + ' doğru)' : ''}, ${h[3]} kelime.` : 'Bugün henüz soru çözmedin.'}</p>${all ? '' : '<p><button class="b2 sm" data-a="quick">Vaktin az mı? Hızlı 5 soru</button></p>'}</div></section></main>`);
}
act.how = () => { const e = estimate(); sheet(`<h2>Tahmin nasıl hesaplanıyor?</h2><p>${N.target} puan ${e.need} doğru demek, yani en fazla ${80 - e.need} yanlış. Her bölüm için buradaki son 50 cevabına${N.last ? ` ve son sınavına (${N.last})` : ''} bakılır. Deneme soruları daha ağır sayılır, 4 şıklı alıştırmalarda şans payı düşülür.</p><p class="dim">Hata payı ±${Math.round(e.sd)} puan. Tam deneme çözdükçe daralır.</p><div class="row"><button class="b1" data-a="close">Tamam</button></div>`); };
act.mini = () => sheet(`<h2>Mini deneme</h2><p>20 soru, 45 dakika. Bölüm dağılımı gerçek sınavla aynı oranda. Cevaplar sonda açıklanır.</p><div class="row"><button class="b1" data-a="minigo">Süreyi başlat</button><button class="b2" data-a="close">Vazgeç</button></div>`);
act.minigo = () => { closeSheet(); busy(async () => start('Mini deneme', await drawMini(), () => go('denemeler'), 'mini', 2700)); };
act.quick = () => busy(async () => { const top = priorities().map(x => x.k).filter(k => k !== 'rea' && k !== 'clo'), l = await Promise.all([[top[0], 2], [top[1], 2], [top[2], 1]].map(([k, n]) => draw(k, n))); start('Hızlı 5 soru', l.flat(), () => go('bugun')); });
act.res = () => busy(() => resume(() => go('bugun'))); act.resx = () => { dropPending(); go('bugun'); };

// ---- practice
function practice() {
  const e = estimate(), due = errorsDue().length, open = errorsOpen().length;
  shell(`<main class="page"><h1>Çalış</h1><p class="lead">Bölümler sınavdaki sırasıyla. Çubuk beklenen doğruluğunu, çizgi 90 puan için gereken yeri gösterir.</p>
<div class="secs">${SEC.map(s => { const x = e.secs[s.k]; return `<button data-a="nav|calis-${s.k}"><b>${s.n}</b><span>Soru ${s.from}-${s.to}</span><i class="tr"><i style="width:${x.p * 100}%"></i><u></u></i><em>${x.n < 10 ? 'az veri' : pct(x.p)}</em></button>`; }).join('')}</div>
<h2>Tekrar ve başvuru</h2><div class="tiles"><button data-a="err" ${open ? '' : 'disabled'}><b>Eski yanlışların</b><span>${open ? `${due} soru bugün hazır, toplam ${open}` : 'Yanlış yaptıkça burada birikir'}</span></button><button data-a="nav|calis-konu"><b>Gramer konuları</b><span>${GUIDE.topics.length} konu: ipucu, kalıp, tuzak, örnek çözüm</span></button>${decks(['edat', 'bag'])}<button data-a="nav|calis-okuma"><b>Paragraf rehberi</b><span>6 soru tipi, 5 tuzak</span></button><button data-a="nav|calis-yontem"><b>Yöntem ve notlar</b><span>${GUIDE.notes.length} kısa not, eş anlam kümeleri</span></button><button data-a="nav|calis-defter"><b>Defterin</b><span>${N.notes.length} not</span></button></div></main>`);
}
const DECK = { edat: 'Edat kartları', bag: 'Bağlaç kartları', phr: 'Phrasal verb kartları', kol: 'Kolokasyon kartları', syn: 'Eş anlam kartları' };
function decks(l) { return l.map(d => `<button data-a="drill|${d}"><b>${DECK[d]}</b><span>${GUIDE.pn[d]} karttan ${knownPat(d)} tanesi oturdu</span></button>`).join(''); }
let SRC = 'mix', CNT = 10;
// Where reading questions are lost: by kind of question and by kind of trap.
function readHTML() {
  if (!BANK) loadBank().then(() => { if (page === 'calis-rea' && N.ev.some(e => e[1] === 'rea')) section('rea'); }).catch(() => {});
  const r = readStats(), ty = Object.entries(r.ty).filter(x => x[1][1] > 1).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]), tz = Object.entries(r.tz).sort((a, b) => b[1] - a[1]);
  return `<p class="row"><button class="b2" data-a="nav|calis-okuma">Soru tipleri ve tuzaklar</button></p>${ty.length ? `<h2>Hangi soru tipinde kaçıyor</h2><table class="tb"><tbody>${ty.map(([k, v]) => `<tr><td>${QT[k]}</td><td><span class="mb"><i style="width:${v[0] / v[1] * 100}%"></i></span><b>${v[0]} / ${v[1]}</b></td></tr>`).join('')}</tbody></table>` : ''}${r.m >= 3 ? `<h2>En çok düştüğün tuzak</h2><ul class="tz">${tz.map(([k, n]) => `<li><b>${TRAP[k]}</b><span class="mb"><i style="width:${n / tz[0][1] * 100}%"></i></span><em>${n}</em></li>`).join('')}</ul>` : ''}`;
}
function reading() {
  const share = { d: 'sınavda yarısından çoğu', i: 'sınavda dörtte biri', m: 'sınavda yedide biri', v: 'sınavda 25 soruda 1', n: 'seyrek', e: 'seyrek' };
  const T = [['d', 'According to the passage ... / Why did ...?', 'Sorudaki anahtar kelimeyi metinde bul, o cümleyi ve bir sonrakini oku. Doğru şık aynı bilgiyi başka kelimelerle söyler. Metindeki kelimeleri aynen tekrarlayan şıktan şüphelen.'], ['i', 'It can be inferred / The author suggests / With the last sentence ...', 'Cevap metinde açıkça yazmaz ama yalnızca bir adım ötesindedir. İki adım öteye giden, yani senin de bir şey eklemen gereken şık yanlıştır.'], ['m', 'The main idea / best title', 'En sona bırak. Metnin yalnız bir bölümünü anlatan şık dar, metinde olmayanı katan şık geniştir. Aradaki şık doğrudur.'], ['v', 'closest in meaning to', 'Kelimeyi bilsen de şıkları cümlede yerine koy. Sözlük anlamı değil, o cümledeki anlam sorulur.'], ['n', 'not mentioned / false / not among', 'Olumsuz sözü yakala, çoğu zaman küçük harfle yazılır. Metinde geçen dört şıkkı bulup ele, kalan cevaptır.'], ['e', '... is mentioned in order to show', 'Örneğin kendisine değil, hemen öncesindeki ya da sonrasındaki yargıya bak. Örnek o yargıyı desteklemek için verilmiştir.']];
  const Z = [['Y', 'Kulağa mantıklı gelir ama metin bundan söz etmez. Kendi bilgine değil metne dayan.'], ['T', 'Metindeki yargıyı ters çevirir: artmış yerine azalmış, neden yerine sonuç. Fiili ve olumsuzluğu kontrol et.'], ['K', 'all, only, never, completely, always gibi sözler ekler. Metin "çoğu" diyorsa "hepsi" yanlıştır.'], ['S', 'Söylediği doğrudur, metinde de vardır, ama bu soruyu yanıtlamaz. Sorunun köküne geri dön.'], ['A', 'Metindeki kelimeleri alıp başka bir cümle kurar. Kelimeyi değil anlamı eşleştir.']];
  const r = readStats();
  shell(`<main class="page"><button class="lnk" data-a="nav|calis-rea">${ic('back')} Paragraf</button><h1>Soru tipleri ve tuzaklar</h1><p class="lead">20 soru, 5 metin. Metin başına 8-9 dakika: önce soru köklerini oku, sonra metni, en son şıkları.</p><h2>Altı soru tipi</h2><p class="dim">Oranlar geçmiş sınavlardaki 380 sorudan.</p><div class="acc">${T.map(([k, e, t]) => `<details><summary><b>${QT[k]}</b><span>${r.ty[k] ? `${r.ty[k][0]} / ${r.ty[k][1]} doğru` : share[k]}</span></summary><div class="ab"><p class="rd en" lang="en">${esc(e)}</p><p>${t}</p></div></details>`).join('')}</div><h2>Beş tuzak</h2><p class="dim">Paragraf sorusunu cevapladığında her yanlış şıkkın altında kurduğu tuzak yazar.</p><ul class="trp">${Z.map(([k, t]) => `<li><b>${TRAP[k]}</b><p>${t}</p></li>`).join('')}</ul></main>`);
}
function section(k) {
  const s = S[k], x = estimate().secs[k], ev = N.ev.filter(e => e[1] === k), t = ev.slice(-40).filter(e => e[4] > 0).map(e => e[4]).sort((a, b) => a - b), med = t[t.length >> 1], rs = {}; Object.entries(N.er).forEach(([id, r]) => { if (r.r && (isExamId(id) ? secAt(+id.split(':')[1]).k : '') === k) rs[r.r] = (rs[r.r] || 0) + 1; });
  const cs = k === 'rea' ? hasPast() ? [4, 8, 12, 20] : [5, 10, 15, 20] : [5, 10, 20]; if (!cs.includes(CNT)) CNT = cs[1];
  shell(`<main class="page"><button class="lnk" data-a="nav|calis">${ic('back')} Çalış</button><h1>${s.n}</h1><p class="lead">Sınavda ${s.from}-${s.to} arası, ${s.c} soru. ${x.n ? `Beklenen: ${num(x.exp)} doğru.` : ''} 90 için hedef: ${k === 'rea' ? 18 : Math.ceil(s.c * .9 - .01)} doğru.${med ? ` Soru başına ${mmss(med)}, hedef ${mmss(s.t)}.` : ` Süre hedefi soru başına ${mmss(s.t)}.`}</p>
<section class="set">${hasPast() ? `<div><p id="lsrc">Kaynak</p><div class="seg" role="group" aria-labelledby="lsrc">${[['mix', 'Karışık'], ['real', 'Yalnız çıkmış'], ['bank', 'Açıklamalı alıştırma']].map(([v, n]) => `<button data-a="src|${v}" aria-pressed="${SRC === v}">${n}</button>`).join('')}</div></div>` : ''}<div><p id="lcnt">Soru sayısı</p><div class="seg" role="group" aria-labelledby="lcnt">${cs.map(v => `<button data-a="cnt|${v}" aria-pressed="${CNT === v}">${v}</button>`).join('')}</div></div><div class="row"><button class="b1" data-a="sgo|${k}">Başla</button><button class="b2" data-a="stime|${k}">Süreli çöz</button></div></section>${k === 'rea' ? readHTML() : ''}${k === 'voc' ? '<h2>Hangi soruda ne çıkar</h2><p class="dim">Sayılan 19 sınavdan 2019 ve sonrasına ait 13 tanesinde sıra hep aynı.</p><table class="tb"><tbody><tr><td>1. ve 2. soru</td><td><b>isim</b></td></tr><tr><td>3. soru</td><td><b>sıfat</b></td></tr><tr><td>4. soru</td><td><b>zarf</b></td></tr><tr><td>5. soru</td><td><b>fiil</b></td></tr><tr><td>6. soru</td><td><b>phrasal verb</b>, 19 sınavın hepsinde</td></tr></tbody></table><p class="row"><button class="b2" data-a="drill|phr">Phrasal verb kartları</button><button class="b2" data-a="drill|kol">Kolokasyon kartları</button></p>' : ''}
<h2>Nasıl çözülür</h2><ul class="tips">${PLAN[k].map(t => `<li>${md(t)}</li>`).join('')}</ul>${k === 'gra' ? '<p><button class="b2" data-a="nav|calis-konu">Gramer konularına git</button></p><p class="row"><button class="b2" data-a="drill|edat">Edat kartları</button><button class="b2" data-a="drill|bag">Bağlaç kartları</button></p>' : ''}</main>`);
}
act.src = v => { SRC = v; section(page.split('-')[1]); }; act.cnt = v => { CNT = +v; section(page.split('-')[1]); };
act.xprac = k => busy(async () => start(S[k].n, await draw(k, 10), () => go('calis-' + k)));
act.xcopy = async id => { const t = resultText(id); await copyLate(async () => t) ? toast('Sonuç kopyalandı') : showCode(t); };
act.stime = k => busy(async () => { const l = await draw(k, CNT, SRC); start(S[k].n + ', süreli', l, () => go('calis-' + k), '', l.length * S[k].t); });
act.sgo = k => busy(async () => start(S[k].n, await draw(k, CNT, SRC), () => go('calis-' + k)));
const gaps = t => esc(t).replace(/____/g, '<mark class="gap">&nbsp;</mark>');
async function topics() {
  if (!topicStats().length) { shell('<main class="page"><p class="dim">Yükleniyor…</p></main>'); try { await loadBank(); } catch (e) { return shell('<main class="page"><p>Konular yüklenemedi.</p><button class="b2" data-a="nav|calis-konu">Yeniden dene</button></main>'); } if (page !== 'calis-konu') return; }
  const st = topicStats(), wk = weakTopics(3), ord = GUIDE.topics.map((t, i) => i).sort((a, b) => (wk.includes(b) ? 9 - wk.indexOf(b) : 0) - (wk.includes(a) ? 9 - wk.indexOf(a) : 0) || a - b);
  shell(`<main class="page"><button class="lnk" data-a="nav|calis">${ic('back')} Çalış</button><h1>Gramer konuları</h1><p class="lead">Önce ipuçlarını oku, örneği kendin çöz, sonra o konudan soru çöz. Zayıf konuların başta.</p><div class="acc">${ord.map(i => [GUIDE.topics[i], i]).map(([t, i]) => `<details><summary><b>${esc(t.t)}${wk.includes(i) ? ' <mark class="wkm">zayıf</mark>' : ''}</b><span>${st[i][1] ? `${st[i][0]} / ${st[i][1]} doğru` : st[i][2] + ' soru'}</span></summary><div class="ab"><p>${esc(t.q)}</p><h3>Bunu görürsen</h3><dl class="cue">${t.c.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><h3>Kalıplar</h3><ul class="frm">${t.f.map(([a, b, c]) => `<li><b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ''}<p class="en" lang="en">${esc(c)}</p></li>`).join('')}</ul><h3>Tuzaklar</h3><ul>${t.x.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3>Örnek soru</h3><div class="slv"><p class="rd en" lang="en">${gaps(t.s.s)}</p><details><summary>Çözümü göster</summary><p><b class="en" lang="en">${esc(t.s.a)}</b></p><ol>${t.s.w.map(x => `<li>${esc(x)}</li>`).join('')}</ol></details></div><div class="row"><button class="b1 sm" data-a="topic|${i}">Bu konudan ${Math.min(10, st[i][2])} soru</button>${i === 5 || i === 7 ? `<button class="b2 sm" data-a="drill|${i === 5 ? 'bag' : 'edat'}">Kartlarla çalış</button>` : ''}</div></div></details>`).join('')}</div></main>`);
}
act.drill = d => { const p = page; busy(() => drill(d, () => go(p))); };
act.topic = i => busy(async () => start(GUIDE.topics[i].t, await drawTopic(+i, 10), () => go('calis-konu')));
const clean = t => String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u23E9-\u23FA\uFE0F]/gu, '').trim();
function methods() { shell(`<main class="page"><button class="lnk" data-a="nav|calis">${ic('back')} Çalış</button><h1>Yöntem ve notlar</h1><div class="acc">${GUIDE.notes.map(n => `<details><summary><b>${esc(clean(n.t))}</b></summary><div class="ab"><ul>${n.r.map(x => `<li>${esc(clean(x))}</li>`).join('')}</ul></div></details>`).join('')}</div><h2>Eş anlam kümeleri</h2><p class="dim">Paragrafta ve şıklarda aynı fikir farklı kelimeyle söylenir. Kelimeye dokun, anlamını gör.</p><dl class="syn">${GUIDE.syn.map(([t, w]) => `<dt>${esc(t)}</dt><dd class="en" lang="en">${w.map(esc).join(', ')}</dd>`).join('')}</dl></main>`); }
function flagHTML() { const l = Object.entries(N.flags); return l.length ? `<h2>Hatalı dediğin sorular</h2><p class="dim">Bunlar artık sorulmuyor. Listeyi Claude’a gönderirsen kontrol edilip düzeltilebilir.</p><ul class="wl">${l.map(([id, f]) => `<li><button data-a="unflag|${id}"><b lang="en">${esc(f.s.slice(0, 70))}</b><span>${esc(f.o[f.a])}</span><em>geri al</em></button></li>`).join('')}</ul><div class="row"><button class="b1 sm" data-a="flagcopy">Listeyi kopyala</button></div><h2>Notlar</h2>` : ''; }
act.unflag = id => { delete N.flags[id]; save(); notebook(); toast('Soru geri alındı'); };
act.flagcopy = async () => { const t = 'YDS Quest’te hatalı olduğunu düşündüğüm sorular:\n\n' + Object.entries(N.flags).map(([id, f]) => `[${id}] ${f.s}\n${f.o.map((o, i) => 'ABCDE'[i] + ') ' + o).join('\n')}\nAnahtar: ${'ABCDE'[f.a]}`).join('\n\n'); await copyLate(async () => t) ? toast('Liste kopyalandı') : showCode(t); };
function notebook() { shell(`<main class="page"><button class="lnk" data-a="nav|calis">${ic('back')} Çalış</button><h1>Defterin</h1><form id="nf"><label for="nt">Yeni not</label><textarea id="nt" rows="3"></textarea><button class="b1 sm">Ekle</button></form>${flagHTML()}<div class="notes">${N.notes.map(n => `<article><button class="rb" data-a="ndel|${n.d}" aria-label="Notu sil">${ic('trash')}</button><b>${esc(n.t)}</b><p>${esc(n.x)}</p></article>`).join('') || '<p class="dim">Henüz not yok. Soru çözerken “Deftere ekle” ile buraya düşer.</p>'}</div></main>`); const nt = $('#nt'); try { nt.value = sessionStorage.getItem('yds2:draft') || ''; nt.oninput = () => sessionStorage.setItem('yds2:draft', nt.value); } catch (e) {}
  $('#nf').onsubmit = e => { e.preventDefault(); const v = nt.value.trim(); if (!v) return; try { sessionStorage.removeItem('yds2:draft'); } catch (x) {} N.notes.unshift({ d: Date.now(), t: v.split('\n')[0].slice(0, 90), x: v.includes('\n') ? v : '' }); save(); notebook(); }; }
let undo = null; act.ndel = d => { const i = N.notes.findIndex(n => String(n.d) === d); if (i < 0) return; N.notes.splice(i, 1); N.gone[d] = 1; save(); notebook(); toast('Not silindi'); };

// ---- vocabulary
let vq = '', vf = 'all';
function vocab() {
  const s = wordStats(), k = s.topKnown / s.top * 100, m = s.topSeen / s.top * 100;
  shell(`<main class="page"><h1>Kelime</h1><p class="lead">Sıralama, 19 YDS sınavında kaç kez geçtiğine göre. En az 3 sınavda geçen ${s.top} kelimenin ${s.topKnown} tanesini biliyorsun.</p><div class="cover" role="img" aria-label="${s.topKnown} biliniyor, ${s.topSeen} öğreniliyor"><i style="width:${k}%"></i><i class="m" style="width:${m}%"></i></div><p class="dim">Dolu: bildiğin. Açık: üzerinde çalıştığın. Boş: hiç görmediğin.</p>
<div class="tiles two"><button data-a="wrev|due" ${s.due ? '' : 'disabled'}><b>Tekrar et</b><span>${s.due ? `${Math.min(25, s.due)} kelime şimdi${s.due > 25 ? ', sınavda en sık çıkanlar önce' : ''}` : 'Bugün tekrar yok'}</span></button><button data-a="wrev|new"><b>Yeni kelime</b><span>Sınavda en sık geçen ${N.newPerDay} yeni kelime</span></button></div>
${backlog().length >= 10 ? `<div class="cont tri"><p>${backlog().length} kelime birikmiş.<small>Bildiklerini ayıkla, gerisine odaklan.</small></p><button class="b1 sm" data-a="tri">Ayıkla</button></div>` : ''}<h2>Kartlarla</h2><div class="tiles">${decks(['phr', 'syn', 'kol'])}</div>
<h2>Kelime listesi</h2><div class="find"><input id="vq" type="search" placeholder="İngilizce ya da Türkçe ara" aria-label="Kelime ara" value="${esc(vq)}"><div class="seg">${[['all', 'Hepsi'], ['due', 'Tekrar'], ['hard', 'Zor'], ['know', 'Bilinen'], ...(Object.keys(N.own).length ? [['own', 'Eklediğin']] : [])].map(([v, n]) => `<button data-a="vf|${v}" aria-pressed="${vf === v}">${n}</button>`).join('')}</div></div><div id="vl"></div></main>`);
  $('#vq').oninput = e => { vq = e.target.value.trim(); vlist(); }; vlist();
}
function vlist() { const l = vf === 'own' ? [] : list(vq, vf), own = Object.keys(N.own).filter(w => vq ? vf === 'all' && w.includes(vq.toLowerCase()) : vf === 'own'); $('#vl').innerHTML = `<ul class="wl">${own.slice(0, 200).map(w => `<li><b lang="en">${esc(w)}</b><span>${esc(N.own[w].m)}</span><em>senin eklediğin</em></li>`).join('')}${l.slice(0, 80).map(w => `<li><button data-a="vw|${esc(w.w)}"><b lang="en">${esc(w.w)}</b><span>${esc(w.m)}</span><em>${[w.p ? w.p + ' sınav' : '', stateOf(w.id)].filter(Boolean).join(', ')}</em></button></li>`).join('')}</ul>${l.length > 80 ? `<p class="dim">İlk 80 gösteriliyor, toplam ${l.length}. Aramayla daralt.</p>` : l.length || own.length ? '' : '<p class="dim">Eşleşen kelime yok.</p>'}`; }
act.tri = () => busy(() => triage(() => go('kelime')));
act.vf = v => { vf = v; vocab(); }; act.vw = w => openWord(w); act.wrev = k => busy(() => review(k, () => go('kelime')));
document.addEventListener('word', () => { if (page === 'kelime' && document.body.classList.contains('home')) vlist(); });

// ---- exams
function exams() {
  const row = e => { const a = N.ex[e.id], st = a && a.done ? `<b class="sc">${num(a.score)}</b>` : a ? `${a.a.filter(x => x >= 0).length} / 80, ${mmss(a.left)} kaldı` : `${e.n - e.skip.filter(n => !(e.id === 'y2024_1' && (n === 8 || n === 9))).length} soru`; return `<li><div><b>${esc(e.name)}</b><span>${st}${e.why > 40 ? ', açıklamalı' : ''}</span></div>${a && a.done ? `<button class="b2 sm" data-a="xres|${e.id}">Sonuç</button><button class="b2 sm" data-a="xstart|${e.id}">Yeniden</button>` : `<button class="${a ? 'b1' : 'b2'} sm" data-a="xstart|${e.id}">${a ? 'Devam et' : 'Başla'}</button>`}</li>`; };
  const g = [['Özgün denemeler', 'YDS biçiminde hazırlanmış yeni sorular, hepsi açıklamalı. ÖSYM sorusu değildir.', EXAMS.filter(e => e.own)], ['Çıkmış sınavlardan ayrılanlar', 'Resmî anahtarlı. Soruları çalışma setlerine karışmaz, ilk kez denemede görürsün.', EXAMS.filter(e => !e.own && RESERVED.has(e.id))], ['Diğer resmî anahtarlı sınavlar', 'Soruları çalışma setlerinde de çıkar.', EXAMS.filter(e => e.official && !RESERVED.has(e.id))], ['Anahtarı resmî olmayan sınavlar', 'Cevaplar Claude çözümü ve doğrulanmadı. Puanı yaklaşık kabul et.', EXAMS.filter(e => !e.official)]].filter(x => x[2].length);
  shell(`<main class="page"><h1>Denemeler</h1><div class="tiles two"><button data-a="mini"><b>Mini deneme</b><span>20 soru, 45 dakika. Her seferinde yeni sorular.${N.minis.length ? ` Son: ${N.minis[N.minis.length - 1].ok} / ${N.minis[N.minis.length - 1].n}` : ''}</span></button></div><p class="lead">Tam deneme 80 soru, 180 dakika. Tek oturuşta çöz.</p>${calHTML()}${g.map(([t, d, l]) => `<h2>${t}</h2><p class="dim">${d}</p><ul class="exl">${l.map(row).join('')}</ul>`).join('')}</main>`);
}
act.xstart = id => { const a = N.ex[id]; if (a && !a.done) return busy(() => openExam(id)); const e = EXAMS.find(x => x.id === id); sheet(`<h2>${esc(e.name)}</h2><p>Süre 180 dakika. Yanlış doğruyu götürmez, boş bırakma. Şıkkın yanındaki çizgiyle eleyebilir, soruyu sonra bakmak üzere işaretleyebilirsin.</p><div class="row"><button class="b1" data-a="xbegin|${id}">Süreyi başlat</button><button class="b2" data-a="close">Vazgeç</button></div>`); };
act.xbegin = id => { closeSheet(); busy(() => openExam(id)); };

// ---- progress
function weekCmp() {
  const sum = (a, b) => { const o = [0, 0, 0, 0]; for (let i = a; i < b; i++) { const d = N.days[dayKey(Date.now() - i * 864e5)]; if (d) d.forEach((v, j) => { o[j] += v; }); } return o; }, t = sum(0, 7), p = sum(7, 14); if (!t[0] && !p[0]) return '';
  const row = (n, a, b) => `<tr><td>${n}</td><td>${a}</td><td>${b}</td></tr>`, ac = x => x[0] ? pct(x[1] / x[0]) : '-';
  return `<h2>Son 7 gün</h2><table class="tb cmp"><thead><tr><th></th><th>Son 7 gün</th><th>Önceki 7 gün</th></tr></thead><tbody>${row('Soru', t[0], p[0])}${row('Doğruluk', ac(t), ac(p))}${row('Kelime', t[3], p[3])}${row('Çalışma', dur(t[2]), dur(p[2]))}</tbody></table>`;
}
function progress() {
  const e = estimate(), done = Object.entries(N.ex).filter(x => x[1].done).sort((a, b) => a[1].day < b[1].day ? -1 : 1), D = Array.from({ length: 28 }, (_, i) => { const k = dayKey(Date.now() - (27 - i) * 864e5); return [k, N.days[k] || [0, 0, 0, 0]]; }), mx = Math.max(20, ...D.map(d => d[1][0] + d[1][3])), sum = D.reduce((a, d) => a.map((v, i) => v + (d[1][i] || 0)), [0, 0, 0, 0]), rs = {}; Object.values(N.er).forEach(r => { if (r.r) rs[r.r] = (rs[r.r] || 0) + 1; }); const rm = Math.max(1, ...Object.values(rs));
  shell(`<main class="page"><h1>Gelişim</h1><section class="kp"><div><b>${Math.round(e.score)}</b><span>tahmini puan, ±${Math.round(e.sd)}</span></div><div><b>${Math.round(e.net)}<small> / 80</small></b><span>beklenen doğru, hedef ${e.need}</span></div><div><b>${sum[0]}</b><span>soru, son 28 gün${sum[0] ? ', ' + pct(sum[1] / sum[0]) + ' doğru' : ''}</span></div></section>
${weekCmp()}<h2>Bölüm bölüm</h2><p class="dim">Çizgi 90 puan için gereken doğruluk.</p><table class="tb"><thead><tr><th>Bölüm</th><th>Beklenen doğruluk</th><th>Süre</th></tr></thead><tbody>${SEC.map(s => { const x = e.secs[s.k], t = N.ev.filter(v => v[1] === s.k && v[4] > 0).slice(-40).map(v => v[4]).sort((a, b) => a - b), m = t[t.length >> 1]; return `<tr><td>${s.n}</td><td><span class="mb ln"><i style="width:${x.p * 100}%"></i></span><b>${x.n < 10 ? 'az veri' : pct(x.p)}</b></td><td class="${m > s.t * 1.2 ? 'warn' : ''}">${m ? mmss(m) : '-'}</td></tr>`; }).join('')}</tbody></table>
<h2>Denemeler</h2>${done.length ? `<ul class="mk">${done.map(([id, a]) => `<li><span>${esc((EXAMS.find(x => x.id === id) || {}).name || 'Eski deneme')}<small>${dateTR(a.day)}</small></span><span class="mb ln"><i style="width:${a.score}%"></i></span><b>${num(a.score)}</b></li>`).join('')}</ul>` : '<p>Henüz bitirilmiş deneme yok. Tahmini en çok netleştirecek şey tam bir deneme çözmek.</p><p><button class="b2" data-a="nav|denemeler">Bir deneme seç</button></p>'}
${N.minis.length ? `<h2>Mini denemeler</h2><ul class="mk">${N.minis.slice(-6).map(m => `<li><span>${dateTR(m.d)}</span><span class="mb ln"><i style="width:${m.ok / m.n * 100}%"></i></span><b>${m.ok} / ${m.n}</b></li>`).join('')}</ul>` : ''}
<h2>Son 28 gün</h2><div class="dc" role="img" aria-label="Günlük soru ve kelime sayısı">${D.map(([k, d]) => `<div title="${dateTR(k)}: ${d[0]} soru, ${d[3]} kelime"><i class="w" style="height:${d[3] / mx * 100}%"></i><i style="height:${d[0] / mx * 100}%"></i></div>`).join('')}</div><p class="dcx"><span>${dateTR(D[0][0])}</span><span>bugün</span></p><p class="dim">Koyu: soru. Açık: kelime. En yüksek gün ${Math.max(...D.map(d => d[1][0] + d[1][3]))}.</p>
<h2>Neden kaçıyor</h2>${Object.keys(rs).length ? `<ul class="mk">${Object.entries(rs).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<li><span>${REASON[k]}</span><span class="mb"><i style="width:${v / rm * 100}%"></i></span><b>${v}</b></li>`).join('')}</ul>` : '<p class="dim">Yanlış yaptığında nedenini işaretlersen dağılım burada görünür.</p>'}</main>`);
}

// ---- settings
const seg = (name, cur, l) => `<div class="seg" role="group">${l.map(([v, n]) => `<button type="button" data-a="pref|${name}|${v}" aria-pressed="${cur === v}">${n}</button>`).join('')}</div>`;
function settings() {
  const other = N.exam && !DATES.some(d => d[0] === N.exam);
  shell(`<main class="page nar"><h1>Ayarlar</h1><form id="sf"><fieldset><legend>Sınav tarihi</legend>${DATES.map(([d, n]) => `<label class="rad"><input type="radio" name="ex" value="${d}" ${N.exam === d ? 'checked' : ''}><span>${n}<small>${dateTR(d)}, planlanan</small></span></label>`).join('')}<label class="rad"><input type="radio" name="ex" value="x" ${other ? 'checked' : ''}><span>Başka tarih <input type="date" id="exd" value="${other ? N.exam : ''}" aria-label="Sınav tarihi"></span></label></fieldset>
<div class="two2"><div><label for="tg">Hedef puan</label><input id="tg" type="number" inputmode="numeric" min="50" max="100" value="${N.target}"></div><div><label for="ls">Son sınav puanın</label><input id="ls" type="number" inputmode="decimal" min="0" max="100" step="1.25" value="${N.last ?? ''}"></div><div><label for="mn">Günde kaç dakika</label><input id="mn" type="number" inputmode="numeric" min="15" max="240" value="${N.min}"></div><div><label for="nw">Günde yeni kelime</label><input id="nw" type="number" inputmode="numeric" min="0" max="40" value="${N.newPerDay}"></div></div><button class="b1">Kaydet</button></form>
<p class="dim">Tarihler basındaki 2027 ÖSYM takviminden. Başvurudan önce osym.gov.tr üzerinden doğrula.</p>
<h2>Görünüm</h2><p class="lb">Metin boyutu</p>${seg('size', pref('size') || '1', [['.92', 'Küçük'], ['1', 'Normal'], ['1.12', 'Büyük'], ['1.24', 'Çok büyük']])}${SITE ? `<p class="lb">Tema</p>${seg('theme', pref('theme') || 'auto', [['auto', 'Telefonla aynı'], ['light', 'Açık'], ['dark', 'Koyu']])}` : ''}<p class="lb">Kelime tekrarı</p>${seg('wmode', pref('wmode') || 'test', [['test', 'Şıklı test'], ['kart', 'Çevirmeli kart']])}<p class="lb">Dokunma titreşimi</p>${seg('buzz', pref('buzz') || '1', [['1', 'Açık'], ['0', 'Kapalı']])}
<h2>${SITE ? 'Yedek' : 'Verilerin'}</h2>${SITE ? `<p>İlerlemen yalnızca bu telefonda duruyor. Haftada bir yedek al, Dosyalar’a ya da kendine gönder.${pref('bk') ? ` Son yedek: ${dateTR(pref('bk'))}.` : ''}</p><div class="row"><button class="b1" data-a="bkup">Yedek al</button><button class="b2" data-a="bkin">Yedekten yükle</button></div>` : `<p>${sync.state === 'cloud' ? 'İlerlemen Claude hesabına kaydediliyor. Başka cihazda da aynı yerden devam edersin.' : 'İlerlemen şu an yalnızca bu tarayıcıda. Sayfayı Claude hesabınla açınca hesabına kaydedilir.'}${N.old ? ` Eski uygulamadan ${N.old.answers} cevabın, kelimelerin ve notların aktarıldı.` : ''}</p>${phoneHTML()}`}</main>`);
  $('#sf').onsubmit = ev => { ev.preventDefault(); const c = $('input[name=ex]:checked'), n = (i, a, b, d) => { const v = parseFloat($(i).value); return isNaN(v) ? d : Math.max(a, Math.min(b, v)); }; N.exam = c ? c.value === 'x' ? $('#exd').value : c.value : N.exam; N.target = n('#tg', 50, 100, 90); N.last = n('#ls', 0, 100, null); N.min = n('#mn', 15, 240, 45); N.newPerDay = Math.round(n('#nw', 0, 40, 8)); N.plan = N.plan && { ...N.plan, min: -1 }; save(); buzz(); toast('Kaydedildi'); go('bugun'); };
  $('#exd').onfocus = () => { $('input[value=x]').checked = true; };
}
act.pref = a => { const [k, v] = a.split('|'); pref(k, v); applyPrefs(); buzz(); const y = scrollY; settings(); scrollTo(0, y); };

// ---- phone app: hand over, back up, restore
const phoneHTML = () => window.YDS_PHONE ? `<h2>Telefon uygulaması</h2><p>Ana ekrana eklenen, tam ekran açılan ve internetsiz çalışan sürüm: <a href="${YDS_PHONE.url}" target="_blank" rel="noopener">${YDS_PHONE.url.replace('https://', '')}</a></p><ol class="steps"><li>Aşağıdaki düğmeyle aktarım kodunu kopyala.</li><li>Uygulamayı ana ekrandan aç, “Kodu yapıştır”a dokun.</li></ol><div class="row"><button class="b1" data-a="handover">Aktarım kodunu kopyala</button></div><p class="dim">Kodda ilerlemen ve soruları açan anahtar var. Kimseyle paylaşma.</p>` : '';
async function copyLate(make) { // Safari only allows a copy that starts inside the tap itself
  try { if (navigator.clipboard && window.ClipboardItem) { await navigator.clipboard.write([new ClipboardItem({ 'text/plain': make().then(t => new Blob([t], { type: 'text/plain' })) })]); return true; } } catch (e) {}
  try { await navigator.clipboard.writeText(await make()); return true; } catch (e) { return false; }
}
const showCode = async t => { sheet(`<h2>Kodu elle kopyala</h2><p>Metnin tamamını seçip kopyala.</p><textarea id="cd" rows="5" readonly></textarea><div class="row"><button class="b2" data-a="close">Kapat</button></div>`); $('#cd').value = t; $('#cd').select(); };
act.handover = async () => { const mk = () => pack(YDS_PHONE.key); if (await copyLate(mk)) { buzz(); toast('Kod kopyalandı'); } else showCode(await mk()); };
act.bkup = async () => { const t = await pack(KEYS.raw), f = new File([t], `yds-yedek-${dayKey()}.txt`, { type: 'text/plain' }); try { if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f] }); else if (!await copyLate(async () => t)) return showCode(t); else toast('Yedek kodu kopyalandı'); pref('bk', dayKey()); settings(); } catch (e) { if (e.name !== 'AbortError') showCode(t); } };
act.bkin = () => { sheet(`<h2>Yedekten yükle</h2><p>Yedekteki ilerleme buradakiyle birleştirilir, hiçbir şey silinmez.</p><label class="b1 file">Yedek dosyasını seç<input type="file" id="bf" accept=".txt,text/plain"></label><div class="row"><button class="b2" data-a="paste">Kodu yapıştır</button><button class="b2" data-a="close">Vazgeç</button></div>`); $('#bf').onchange = async e => { const f = e.target.files[0]; if (f) useCode(await f.text()); }; };
export const KEYS = { raw: null, unlock: null };
async function useCode(t) { let o; try { o = await unpack(t); } catch (e) { return toast('Bu geçerli bir kod değil'); } if (SITE && !KEYS.raw && !await KEYS.unlock(o.k)) return toast('Kodun anahtarı uymuyor'); closeSheet(); take(o); buzz(2); if (SITE && !WORDS.length) return begin(); toast('İlerlemen yüklendi'); go('bugun'); }
act.paste = async () => { let t = ''; try { t = await navigator.clipboard.readText(); } catch (e) {} if (t.includes('YDS2.')) return useCode(t); sheet(`<h2>Kodu yapıştır</h2><p>${t ? 'Panodaki metin aktarım kodu değil. ' : ''}Kutuya basılı tut ve Yapıştır’a dokun.</p><textarea id="cd" rows="4" aria-label="Aktarım kodu"></textarea><div class="row"><button class="b1" data-a="codeok">Devam et</button><button class="b2" data-a="close">Vazgeç</button></div>`); $('#cd').focus(); };
act.codeok = () => useCode($('#cd').value);
const brand = `<div class="mark" aria-hidden="true">${[0, 0, 1, 0, 1, 0, 1, 0, 0].map(f => `<i class="${f ? 'f' : ''}"></i>`).join('')}</div>`;
const SHARE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>', PLUS = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM12 8v8M8 12h8"/></svg>';
export function welcome() {
  const ios = /iPhone|iPad/.test(navigator.userAgent);
  if (!standalone() && ios && !act.stayed) { act.stay = () => { act.stayed = 1; welcome(); }; return paint(`<main class="gatebox">${brand}<h1>Ana ekranına ekle</h1><p>Uygulama tam ekran açılır, internetsiz de çalışır.</p><ol class="steps"><li>Safari’nin altındaki Paylaş ${SHARE} simgesine dokun.</li><li>Listeden “Ana Ekrana Ekle” ${PLUS} seçeneğini seç.</li><li>Sağ üstte Ekle’ye dokun ve uygulamayı ana ekrandan aç.</li></ol><p><button class="lnk" data-a="stay">Tarayıcıda devam et</button></p></main>`, 'gate'); }
  paint(`<main class="gatebox">${brand}<h1>Tek adım kaldı</h1><p>Claude’daki YDS Quest 2 sayfasını aç, Ayarlar’dan “Aktarım kodunu kopyala”ya dokun, sonra buraya dön.</p><button class="cta" data-a="paste"><span><b>Kodu yapıştır</b><small>Kelimelerin, notların ve yanlışların gelir</small></span>${ic('next')}</button><p class="cav">Bunu yalnızca bir kez yapacaksın.</p></main>`, 'gate');
}

// ---- start
onRemote(k => { if (document.body.classList.contains('home') && (k === 'data' || page === 'ayarlar') && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { if (k === 'data') N.plan = N.plan && N.plan.d === dayKey() ? N.plan : null; route(); } });
export async function begin() {
  let had = boot(); if (!had && SITE) had = await rescue();
  const ready = loadCore(), cloud = SITE ? Promise.resolve() : connect();
  try { await ready; } catch (e) { console.error(e); app.innerHTML = '<main class="page"><h1>Sorular yüklenemedi</h1><p>Bağlantını kontrol edip yeniden aç.</p></main>'; return; }
  if (!had) await Promise.race([cloud, new Promise(r => setTimeout(r, 6000))]);
  own(); const h = location.hash.slice(1); if (/^(bugun|calis|kelime|denemeler|gelisim|ayarlar)/.test(h)) page = h; route();
}
// Words saved in the first version join the review list.
function own() { if (!N.oldWords || !WORDS.length) return; let c = 0; for (const [w, m] of N.oldWords) { const x = WORDS.find(y => y.w.toLowerCase() === String(w).toLowerCase()); if (x) { N.star[x.id] = 1; if (N.box[x.id] == null) { N.box[x.id] = 0; N.due[x.id] = dayNo(); } } else if (w && m && !N.own[w]) N.own[String(w).toLowerCase()] = { m, box: 0, due: dayNo() + (c++ / 10 | 0), at: 1 }; } delete N.oldWords; save(); }
onRemote(k => k === 'data' && own());
// A day can turn over while the app sits in the background.
let seenDay = dayKey(); addEventListener('visibilitychange', () => { if (!document.hidden && dayKey() !== seenDay) { seenDay = dayKey(); if (document.body.classList.contains('home') && page === 'bugun') route(); } });
if (!SITE) begin();
export { setReader };
