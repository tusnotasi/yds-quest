// The exam calendar: a reminder on the home page when an application is near or open, the page with all dates, and the
// way into the phone's own calendar (the app cannot call out while it is closed). N.bv[id] = ['ok' applied | 'no', at].
import { N, save, dayKey } from './store.js';
import { SINAVLAR, CHECKED, LINK, ics, trDay } from './sinavlar.js';
import { esc, ic, act, buzz, toast, pref } from './ui.js';

const days = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
const said = s => (N.bv[s.id] || [])[0] || '';
const eyds = () => pref('eyds') !== '0';
// where an application stands today
export function stand(s, today = dayKey()) {
  if (today < s.from) return { k: 'soon', n: days(today, s.from) };
  if (today <= s.to) return { k: 'open', n: days(today, s.to), end: s.to };
  if (s.late && today <= s.late) return { k: 'late', n: days(today, s.late), end: s.late };
  return { k: today <= s.day ? 'closed' : 'past' };
}
const left = n => n === 0 ? 'bugün' : n === 1 ? 'yarın' : `${n} gün sonra`;
const line = (s, t) => t.k === 'soon' ? `Başvuru ${trDay(s.from)} günü açılıyor (${left(t.n)}), son gün ${trDay(s.to)}.`
  : t.k === 'open' ? (t.n === 0 ? 'Son gün BUGÜN.' : `Son gün ${trDay(s.to)} (${left(t.n)}).`)
  : `Normal başvuru kapandı. Geç başvuru yalnız ${trDay(s.late)} günü (${left(t.n)}), ücreti daha yüksek.`;
// what deserves a word today: open applications, late days, and those opening within ten days; the chosen exam first
export function reminders(today = dayKey()) {
  return SINAVLAR.filter(s => !said(s) && (s.kind === 'y' || eyds() || s.day === N.exam)).map(s => ({ s, t: stand(s, today) })).filter(x => x.t.k === 'open' || x.t.k === 'late' || (x.t.k === 'soon' && x.t.n <= 10))
    .sort((a, b) => (b.s.day === N.exam) - (a.s.day === N.exam) || (a.t.end || a.s.from).localeCompare(b.t.end || b.s.from)).slice(0, 2);
}
// later: only those whose application is not open yet (true), or only those to act on now (false); without it, all
export const remindHTML = later => reminders().filter(x => later == null || (x.t.k === 'soon') === later).map(({ s, t }) => `<section class="tkr${(t.k !== 'soon' && t.n <= 2) ? ' hot' : ''}"><button class="tkh" data-a="nav|ayarlar-takvim"><span class="ti">${ic('clock')}</span><span><b>${s.name} başvurusu ${t.k === 'soon' ? 'yaklaşıyor' : t.k === 'late' ? 'için son şans' : 'açık'}</b><small>${line(s, t)}${s.kind === 'e' ? ' Yer dolunca erken kapanır.' : ''}</small></span></button><div class="tkb"><button data-a="tkok|${s.id}">Başvurdum</button><button data-a="tkno|${s.id}">Girmeyeceğim</button></div></section>`).join('');

const card = s => {
  const t = stand(s), v = said(s), goal = N.exam === s.day, chip = v === 'ok' ? ['ok', 'Başvurdun'] : v === 'no' ? ['', 'Girmiyorsun'] : t.k === 'open' ? ['hot', 'Başvuru açık'] : t.k === 'late' ? ['hot', 'Geç başvuru'] : t.k === 'soon' ? ['', left(t.n)] : ['', t.k === 'past' ? 'Geçti' : 'Başvuru kapandı'];
  return `<li class="tkc${t.k === 'past' || v === 'no' ? ' off' : ''}"><div class="tkt"><b>${s.name}</b><em class="${chip[0]}">${chip[1]}</em></div>${s.note ? `<p class="tkn">${s.note}</p>` : ''}
<dl><div><dt>Sınav</dt><dd>${trDay(s.day)}</dd></div><div><dt>Başvuru</dt><dd>${trDay(s.from)} – ${trDay(s.to)}</dd></div>${s.late ? `<div><dt>Geç başvuru</dt><dd>${trDay(s.late)}</dd></div>` : ''}${s.result ? `<div><dt>Sonuç</dt><dd>${trDay(s.result)}</dd></div>` : ''}</dl>
${t.k === 'past' ? '' : `<div class="tkb">${v ? `<button data-a="tkundo|${s.id}">Geri al</button>` : `<button data-a="tkok|${s.id}">Başvurdum</button><button data-a="tkno|${s.id}">Girmeyeceğim</button>`}${goal ? '<span class="tkg">Hedef sınavın</span>' : `<button data-a="tkgoal|${s.id}">Hedefim yap</button>`}</div>`}</li>`;
};
export function calendarPage({ shell, hd }) {
  const today = dayKey(), l = SINAVLAR.filter(s => s.day >= today), old = SINAVLAR.filter(s => s.day < today);
  shell(`${hd('Sınav takvimi', 'YDS ve İngilizce e-YDS oturumları, 2027', { back: 'bugun', bt: 'Bugün' })}<main class="page nar">
<section class="tka"><h2>Telefonun hatırlatsın</h2><p>Uygulama kapalıyken sana haber veremez. Tarihleri telefonunun takvimine eklersen başvuru açılınca, son günden bir gün önce ve son gün sabah 9’da telefon uyarır.</p><a class="b1" href="webcal://${LINK}" data-tk="sub">Takvimime abone ol</a><button class="b2" data-a="tkfile">Takvim dosyasını al</button><p class="dim">Telefon sorarsa <b>Abone Ol</b> de; “Uyarıları kaldır” kapalı kalsın. Sonra takvim uygulamasında 4 Ocak’a bakıp eklendiğini kontrol et.</p></section>
<div class="box fg"><div class="sg"><p>e-YDS hatırlatmaları (bu sayfada ve Bugün’de)</p><div class="seg" role="group">${[['1', 'Açık'], ['0', 'Kapalı']].map(([v, n]) => `<button type="button" data-a="tkeyds|${v}" aria-pressed="${(eyds() ? '1' : '0') === v}">${n}</button>`).join('')}</div></div></div>
<ul class="tkl">${l.map(card).join('')}${old.map(card).join('')}</ul>
<p class="dim">ÖSYM’nin resmî 2027 sınav takvimiyle ${trDay(CHECKED)} ${CHECKED.slice(0, 4)}’da karşılaştırıldı. Geç başvurunun ücreti daha yüksektir. ÖSYM takvimi yenileyebilir: başvurmadan önce <a class="lnk" href="https://ais.osym.gov.tr" target="_blank" rel="noopener">ais.osym.gov.tr</a> adresinden kontrol et.</p></main>`);
}
let redraw = () => {};
export const onCalendar = f => { redraw = f; };
const mark = (id, v) => { if (v === null) delete N.bv[id]; else N.bv[id] = [v, Date.now()]; save(); buzz(); redraw(); };
act.tkok = id => { mark(id, 'ok'); toast('Not edildi: başvurdun'); };
act.tkno = id => mark(id, 'no');
// taken back: kept as an empty word so that another device does not bring the old one back
act.tkundo = id => mark(id, '');
act.tkeyds = v => { pref('eyds', v); buzz(); redraw(); };
act.tkgoal = id => { const s = SINAVLAR.find(x => x.id === id); if (!s) return; N.exam = s.day; save(); buzz(); redraw(); toast(`Hedef sınavın: ${s.name}`); };
// for those who would rather not subscribe: the same dates as a file
act.tkfile = async () => {
  const f = new File([ics()], 'yds-takvimi.ics', { type: 'text/calendar' });
  try { if (navigator.canShare && navigator.canShare({ files: [f] }) && /iPhone|iPad|Android/.test(navigator.userAgent)) return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Takvim dosyası indirildi');
};
export const examDays = () => SINAVLAR.filter(s => s.kind === 'y').map(s => [s.day, s.name]);
