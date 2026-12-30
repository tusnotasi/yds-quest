// The map page: where the points leak, drawn to size, and the ways to stop them.
import { N } from './store.js';
import { S, SEC, GUIDE, loadBank, estimate, BANK } from './data.js';
import { SPOT, spots, ranked, choose, secsOf, drawFocus, mapReady, mapLeft, remember } from './spots.js';
import { $, esc, md, ic, act, sheet, closeSheet, pct, num, dur, buzz } from './ui.js';
import { secArt } from './art.js';
import { start, REASON } from './quiz.js';
import { possible as meetPossible } from './tanisma.js';
import { HINT } from './weekly.js';
import { missedIn } from './yanlis.js';
// One skill runs through several sections of the paper.
export const THEME = [['Bağlaç', ['gra:5', 'clo:b', 'com:z', 'com:n', 'com:k', 'com:t'], 'gra'], ['Kelime', ['voc:n', 'voc:a', 'voc:d', 'voc:v', 'voc:p', 'clo:k', 'rea:v'], 'voc'], ['Fiil biçimi', ['gra:3', 'gra:8', 'gra:6', 'gra:0', 'gra:2', 'clo:f'], 'rea'], ['Edat', ['gra:7', 'clo:e'], 'com']];
const pts = x => num(x * 1.25), know = x => x.n < 3 ? 'az veri' : pct(x.p);
// Squarified: tiles as close to squares as their sizes allow, the largest first.
export function tiles(l, W, H) {
  const tot = l.reduce((a, x) => a + x.v, 0), k = W * H / tot, q = l.map(x => x.v * k), out = []; let x = 0, y = 0, w = W, h = H, i = 0;
  const worst = (r, s) => { const t = r.reduce((a, b) => a + b, 0); return Math.max(...r.map(a => Math.max(s * s * a / (t * t), t * t / (s * s * a)))); };
  while (i < q.length) {
    const side = Math.min(w, h), r = [q[i]]; let j = i + 1; while (j < q.length && worst([...r, q[j]], side) <= worst(r, side)) r.push(q[j++]);
    const t = r.reduce((a, b) => a + b, 0), d = t / side; let o = 0; r.forEach((a, m) => { const e = a / d; out.push(w >= h ? [x, y + o, d, e, l[i + m]] : [x + o, y, e, d, l[i + m]]); o += e; }); if (w >= h) { x += d; w -= d; } else { y += d; h -= d; } i = j;
  } return out;
}
function treemap(l) {
  const W = 408, H = 336, all = l.reduce((a, x) => a + x.lose, 0), big = l.filter(x => x.lose > all * .028).slice(0, 13), rest = l.filter(x => !big.includes(x) && x.lose > 0), T = tiles(big.map(x => ({ v: x.lose, x })), W, H);
  // a word is never broken: the letters get smaller until the longest one fits
  const size = (n, w, h) => { const word = Math.max(...n.split(' ').map(s => s.length)); return Math.max(10.5, Math.min(w * h > 15000 ? 18 : w * h > 8000 ? 15.5 : 14, (w - (w < 74 ? 14 : 22)) / (word * .57), h < 58 && w > h * 1.5 ? 14 : (h - 40) / (n.includes(' ') && n.length * 8 > w ? 2.4 : 1.2))); };
  return `<div class="tm2" role="group" aria-label="Kaçan puanların haritası">${T.map(([x, y, w, h, t]) => `<button class="tmt ${w * h > 15000 ? 'l' : h < 58 && w > h * 1.5 ? 'r' : w < 74 ? 'n' : ''}" data-sec="${t.x.sec}" data-a="spot|${t.x.id}" style="left:${x / W * 100}%;top:${y / H * 100}%;width:${w / W * 100}%;height:${h / H * 100}%" aria-label="${SPOT[t.x.id][0]}, ${pts(t.x.lose)} puan"><span><b style="font-size:${size(SPOT[t.x.id][1], w, h).toFixed(1)}px">${SPOT[t.x.id][1]}</b><em>${pts(t.x.lose)}</em></span></button>`).join('')}</div><p class="dim tml">Sayılar kaçan puan. Kutuya dokun, ayrıntısını gör.${rest.length ? ` Kalan ${rest.length} yer toplam ${pts(rest.reduce((a, x) => a + x.lose, 0))} puan, aşağıda.` : ''}</p>`;
}
const row = (x, badge) => `<li><button data-a="spot|${x.id}">${badge(x.sec)}<span><b>${SPOT[x.id][0]}</b><small>${x.n < 3 ? 'Az veri, bölümün geneline göre' : `${x.n} cevapta ${x.ok} doğru`}</small></span><span class="pill" style="flex:none">+${pts(x.lose)} puan</span></button></li>`;
export function mapPage(ui, again) {
  const head = (d, x) => ui.hd('Zayıflık haritası', d, { back: 'gelisim', bt: 'Gelişim', art: 'gra', x });
  if (!BANK) { loadBank().then(again).catch(() => {}); return ui.shell(head('') + '<main class="page"></main>'); } remember();
  if (!mapReady()) return ui.shell(head('Puanlarının nereden kaçtığını gösterir.') + `<main class="page"><section class="clr"><i>${ic('aim')}</i><b>${mapLeft()} soru daha</b><p>Harita, ilk kez gördüğün en az 40 soruya verdiğin cevaplardan çizilir. Günlük planını yaptıkça burası kendiliğinden dolar.</p>${meetPossible() ? '<button class="b1 fw" data-a="tn">Tanışma turuyla hemen aç</button>' : ''}</section></main>`);
  const l = spots(), r = ranked(l), ids = choose(r, 10), e = estimate(), miss = 80 - e.net, why = {}; for (const x of Object.values(N.er)) if (x.r) why[x.r] = (why[x.r] || 0) + 1; const wm = Math.max(1, ...Object.values(why)), by = Object.fromEntries(l.map(x => [x.id, x]));
  const theme = THEME.map(([n, k, sec]) => { const g = k.map(i => by[i]), w = g.reduce((a, x) => a + x.w, 0), ans = g.reduce((a, x) => a + x.n, 0); return { n, sec, w, ans, p: g.reduce((a, x) => a + x.w * x.p, 0) / w, lose: g.reduce((a, x) => a + x.lose, 0) }; });
  ui.shell(head(`80 sorudan yaklaşık ${Math.round(miss)} tanesi kaçıyor. Kutu büyüdükçe kaçan puan artar.`) + `<main class="page">${treemap(l)}
<button class="gm sbx foc1" data-a="foc|gelisim-harita"><span class="ti">${ic('aim')}</span><span><b>Tam bana göre 10 soru</b><small>${ids.map(i => SPOT[i][1]).join(', ')}</small></span><span class="pl">${ic('play')}</span></button>
<h2>Sınavı saran beceriler</h2><p class="dim">Bir beceri birkaç bölümde birden sorulur. Dokun, ondan 10 soru çöz.</p><div class="thm">${theme.map((t, i) => `<button data-sec="${t.sec}" data-a="theme|${i}"><b>${t.n}</b><small>sınavda ${Math.round(t.w)} soru</small><i><u style="width:${t.p * 100}%"></u></i><em>${t.ans < 5 ? 'az veri' : pct(t.p)}</em></button>`).join('')}</div>
<h2>En çok kazandıracak yerler</h2><ul class="gain">${l.slice(0, 6).map(x => row(x, ui.badge)).join('')}</ul>
<h2>Bütün noktalar</h2><div class="acc">${SEC.map(s => { const g = l.filter(x => x.sec === s.k).sort((a, b) => b.w - a.w); return `<details data-sec="${s.k}"><summary>${ui.badge(s.k)}<b>${s.n}</b><span>${pct(e.secs[s.k].p)}</span></summary><ul class="spl">${g.map(x => `<li><button data-a="spot|${x.id}"><span>${SPOT[x.id][0].replace(/^[^:]+: (.)/, (m, c) => c.toLocaleUpperCase('tr'))}<small>${x.w >= .2 ? `sınavda ${num(x.w)} soru` : 'sınavda ender'}</small></span><i class="${x.n < 3 ? 'az' : ''}"><u style="width:${x.p * 100}%"></u></i><em>${know(x)}</em></button></li>`).join('')}</ul></details>`; }).join('')}</div>
<h2>Neden kaçıyor</h2>${Object.keys(why).length ? `<ul class="mk">${Object.entries(why).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<li><span>${REASON[k]}</span><span class="mb"><i style="width:${v / wm * 100}%"></i></span><b>${v}</b></li>`).join('')}</ul>` : '<p class="dim">Yanlış yaptığında “Neden kaçtı?”ya dokunursan nedenler burada toplanır.</p>'}
<p class="dim" style="margin-top:18px">Soru sayıları 2019 ve sonrasındaki sınavların ortalamasıdır. Yüzdeler yalnız ilk kez gördüğün sorulardan hesaplanır, son cevapların daha ağır sayılır.</p></main>`);
}
// ---- one spot
const LINK = id => [...LINK0(id), ...(/^(gra:5|com:|clo:b)/.test(id) ? [['nav|calis-baglac', 'Bağlaç tablosu']] : [])];
const LINK0 = id => id[0] === 'g' ? [['nav|calis-konu.' + parseInt(id[4], 36), 'Konuyu aç']] : { 'voc:p': [['drill|phr', 'Phrasal verb kartları']], 'clo:e': [['drill|edat', 'Edat kartları']], 'clo:b': [['drill|bag', 'Bağlaç kartları']], 'res:*': [['drill|anl', 'Başka sözle kartları']] }[id] || { com: [['drill|bag', 'Bağlaç kartları']], tra: [['drill|isk', 'Cümlenin iskeleti']], rea: [['khunt|', 'Kanıt avı'], ['drill|anl', 'Başka sözle kartları']] }[id.slice(0, 3)] || [];
act.spot = async id => {
  await loadBank(); const x = spots().find(y => y.id === id), t = /^(rea|clo)/.test(id);
  sheet(`<div class="sph" data-sec="${x.sec}">${secArt(x.sec)}<div><h2>${SPOT[id][0]}</h2><p>${x.w >= .2 ? `Gerçek sınavda ortalama ${num(x.w)} soru` : 'Gerçek sınavda ender sorulur'}</p></div></div><div class="spn"><div><b>${know(x)}</b><span>beklenen doğru</span></div><div><b>${pts(x.lose)}</b><span>kaçan puan</span></div><div><b>${x.open}</b><span>açık yanlış</span></div></div>${x.last.length ? `<p class="spd2"><span>Son cevapların</span>${x.last.map(v => `<i class="${v ? 'f' : ''}"></i>`).join('')}</p>` : '<p class="dim">Buradan henüz yeni bir soru çözmedin.</p>'}${x.why && HINT[x.why[0]] ? `<p class="spw"><b>En sık neden: ${HINT[x.why[0]][0].toLocaleLowerCase('tr')}.</b> ${HINT[x.why[0]][1]}</p>` : ''}<div class="row"><button class="b1" data-a="spgo|${id}">${t ? 'Bir metin çöz' : 'Buradan 5 soru'}</button>${[...LINK(id), ...(missedIn(id) ? [['ydgo|' + id, 'Yanlışlarının kuralları']] : [])].map(([a, n]) => `<button class="b2" data-a="splk|${a.replace('|', '~')}">${n}</button>`).join('')}</div>`, 'setb');
};
act.splk = a => { closeSheet(); const [k, v] = a.split('~'); act[k](v); };
const back = () => { const h = location.hash.slice(1) || 'bugun'; return () => act.nav(h); };
const run = async (ids, n, title, onDone, key) => { const p = Object.fromEntries(spots().map(x => [x.id, x.p])), qs = await drawFocus(ids, n); start(title, qs, onDone, key, 0, ids.map(i => [i, p[i]])); };
act.spgo = async id => { closeSheet(); buzz(); await run([id], 5, SPOT[id][0], back()); };
act.theme = async i => { buzz(); await loadBank(); const [n, k] = THEME[i], r = ranked().filter(x => k.includes(x.id) && x.sec !== 'rea' && x.sec !== 'clo'), ids = (r.length ? r : ranked().filter(x => k.includes(x.id))).slice(0, 3).map(x => x.id); await run(ids, 10, n, back()); };
// Made for this person: first why these, then the round.
let F = null;
export async function focus(ids, n, onDone, key) {
  await loadBank(); const by = Object.fromEntries(spots().map(x => [x.id, x])); if (!ids) { ids = choose(ranked(), n); }
  F = { ids, n, onDone, key }; const why = ids.map(i => by[i].why).filter(Boolean).sort((a, b) => b[1] - a[1])[0], tx = ids.find(i => /^(rea|clo)/.test(i));
  sheet(`<h2>Tam bana göre ${n} soru</h2><p class="sbl">Şu an en çok buralarda puan kaçırıyorsun:</p><ul class="fcs">${ids.map(i => `<li data-sec="${by[i].sec}"><i></i><span><b>${SPOT[i][0]}</b><small>${by[i].n < 3 ? 'henüz az veri var, yokluyoruz' : `beklenen doğru ${pct(by[i].p)}`}${i === tx ? ', bir metinle' : ''}</small></span><em>+${pts(by[i].lose)} puan</em></li>`).join('')}</ul>${why && HINT[why[0]] ? `<p class="spw"><b>Dikkat et: ${HINT[why[0]][0].toLocaleLowerCase('tr')}.</b> ${HINT[why[0]][1]}</p>` : ''}<div class="row"><button class="b1" data-a="focgo">Başla, yaklaşık ${dur(secsOf(ids, n))}</button><button class="b2" data-a="close">Vazgeç</button></div>`, 'setb');
}
act.foc = () => focus(null, 10, back());
act.focgo = async () => { const f = F; F = null; if (!f) return; closeSheet(); await run(f.ids, f.n, 'Tam bana göre', f.onDone, f.key); };
