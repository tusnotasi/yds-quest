// The grammar words an explanation uses, each with its plain meaning and one example; touched where they appear.
import { esc, act, sheet, buzz } from './ui.js';

const T = [
  ['v3', /\bV3\b/, 'V3 (fiilin 3. hâli)', 'Fiilin “yapılmış” hâli: repaired, built, taken. **be** ile gelirse edilgen olur, **have** ile gelirse perfect olur.', 'The bridge was repaired. / They have repaired it.'],
  ['ving', /\bV-ing\b|\b-ing\b/, '-ing', 'Fiile **-ing** eklenmiş hâli. “am/is/was” ile süren işi anlatır; edattan sonra da hep bu gelir.', 'She is reading. / without asking'],
  ['pps', /past perfect continuous/i, 'past perfect continuous', 'Geçmişteki bir olaya **kadar sürmüş** iş: had been + -ing.', 'He had been working for hours when I arrived.'],
  ['pp', /past perfect/i, 'past perfect (had + V3)', 'Geçmişte **iki olay** varsa, önce olanı anlatır: “-mıştı”.', 'When we arrived, the film had started.'],
  ['prp', /present perfect( continuous)?/i, 'present perfect (have/has + V3)', 'Geçmişte olup **şimdiyle bağı** süren iş: since, for, so far ile gelir.', 'I have lived here since 2020.'],
  ['ps', /past simple/i, 'past simple', 'Geçmişte olup **bitmiş** iş; zamanı bellidir: -di.', 'She left yesterday.'],
  ['pc', /past continuous/i, 'past continuous', 'Geçmişte bir anda **sürmekte olan** iş: -yordu.', 'I was sleeping when you called.'],
  ['fp', /future perfect/i, 'future perfect (will have + V3)', 'Gelecekte bir ana kadar **bitmiş olacak** iş.', 'By 2030 they will have finished it.'],
  ['edilgen', /\bedilgen\w*/i, 'edilgen', 'İşi yapan değil, **işin yapıldığı şey** öznedir: “-il / -in”.', 'The road was closed. (Yol kapatıldı.)'],
  ['etken', /\betken\b/i, 'etken', 'Özne işi **kendisi yapar**.', 'They closed the road. (Yolu kapattılar.)'],
  ['devrik', /\bdevrik\w*/i, 'devrik cümle', 'Vurgu için yardımcı fiil **öznenin önüne** geçer. Soru gibi görünür ama soru değildir.', 'Had I known, I would have come.'],
  ['mastar', /\bmastar\w*|\bto V1?\b/i, 'mastar (to + fiil)', 'Fiilin “**-mek**” hâli. Amaç bildirir ya da bazı fiillerden sonra gelir.', 'He left to catch the train.'],
  ['yalin', /yalın fiil|\bV1\b/i, 'yalın fiil (V1)', 'Fiilin **ek almamış** hâli: go, make, be.', 'You should go.'],
  ['ozne', /\bözne\w*/i, 'özne', 'Cümlede işi yapan ya da o hâlde olan: **kim / ne?** sorusunun cevabı.', '**The bridge** was repaired.'],
  ['modal', /\bmodal\w*/i, 'modal', 'Fiile **olasılık, zorunluluk, yetenek** anlamı katan sözler: can, may, must, should.', 'You must see it.'],
  ['ilgi', /\bilgi (zamiri|cümlesi)\w*|\brelative\b/i, 'ilgi cümlesi', 'Bir ismi tanıtan ek cümle: **who, which, that, whose, where**.', 'The man who called is my uncle.']
];
// each term is marked once in a box of text
export function termsIn(root) {
  if (!root) return; const seen = new Set();
  const w = document.createTreeWalker(root, 4), l = []; while (w.nextNode()) if (!w.currentNode.parentNode.closest('h3,button,summary,.chips,.row,[data-a]')) l.push(w.currentNode);
  for (let node of l) {
    for (const [k, re] of T) {
      if (seen.has(k)) continue; const m = node.data.match(re); if (!m) continue; seen.add(k); if (k === 'pps') seen.add('pp');
      const mid = node.splitText(m.index), rest = mid.splitText(m[0].length), s = document.createElement('span'); s.className = 'trm'; s.dataset.a = 'trm|' + k; s.setAttribute('role', 'button'); s.tabIndex = 0; s.textContent = mid.data; mid.replaceWith(s);
      for (const [k2, re2] of T) { if (seen.has(k2)) continue; const n2 = rest.data.match(re2); if (!n2) continue; seen.add(k2); const m2 = rest.splitText(n2.index); m2.splitText(n2[0].length); const s2 = document.createElement('span'); s2.className = 'trm'; s2.dataset.a = 'trm|' + k2; s2.setAttribute('role', 'button'); s2.tabIndex = 0; s2.textContent = m2.data; m2.replaceWith(s2); }
      break;
    }
  }
}
act.trm = k => { const t = T.find(x => x[0] === k); if (!t) return; buzz(); sheet(`<h2>${esc(t[2])}</h2><p>${esc(t[3]).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</p><p class="en" lang="en">${esc(t[4]).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</p><div class="row"><button class="b1" data-a="close">Tamam</button></div>`, 'low'); };
