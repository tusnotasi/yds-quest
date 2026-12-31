// The exam day and the days after it. On the morning itself the home page is not a study day: what to take, what to do in
// the hall and where to be at which minute. Afterwards: a word, the result day, and the next goal if there is one.
import { N, save, dayKey } from './store.js';
import { SINAVLAR, trDay } from './sinavlar.js';
import { stand, onCalendar } from './takvim.js';
import { act, buzz } from './ui.js';

const goal = () => SINAVLAR.find(s => s.day === N.exam);
const list = l => `<ul>${l.map(t => `<li>${t}</li>`).join('')}</ul>`;
// an e-YDS is taken at a computer: no answer sheet to fill
export function examDayHTML(pace) {
  const s = goal(), paper = !s || s.kind === 'y';
  return `<section class="sgn"><h2>Çıkmadan</h2>${list(['Sınava giriş belgen', 'Kimliğin (kimlik kartı ya da pasaport)', 'Telefon ve saat salona alınmaz; giriş belgendeki uyarılara bak'])}</section>
<section class="sgn"><h2>Salonda</h2>${list(['<b>Boş bırakma.</b> Yanlış doğruyu götürmez.', 'Kelime, dilbilgisi, cloze sorusunda 1,5; uzun sorularda 4 dakikayı geçtiysen işaretle ve geç.',
    ...(paper ? ['Her bölüm bitince cevap kâğıdına aktar, soru numarasını kontrol et.'] : []), 'Son 20 dakika: önce boşlar, sonra işaretlediklerin. Somut bir nedenin yoksa ilk cevabını değiştirme.'])}</section>
<h2>Hangi dakikada nerede olmalısın</h2>${pace}`;
}
// the next two sessions one can still apply for
const next = () => SINAVLAR.filter(s => s.day > dayKey() && ['soon', 'open', 'late'].includes(stand(s).k)).slice(0, 2);
export function afterHTML() {
  if (!N.exam || N.exam >= dayKey()) return '';
  const s = goal(), l = next();
  return `<section class="sgn"><h2>Sınavın geride kaldı. Eline sağlık.</h2>${s && s.result && s.result > dayKey() ? `<p>Sonuç ${trDay(s.result)} günü açıklanacak.</p>` : ''}<p>Yeniden girecek olursan hedefini seç, plan ona göre kurulsun.</p>
<div class="sgn-b">${l.map(x => `<button class="b2" data-a="tkgoal|${x.id}">${x.name}, ${trDay(x.day)}</button>`).join('')}<button class="lnk" data-a="sgnone">Şimdilik hedef yok</button></div></section>`;
}
let redraw = () => {};
export const onGoal = f => { redraw = f; onCalendar(f); };
act.sgnone = () => { N.exam = ''; save(); buzz(); redraw(); };
