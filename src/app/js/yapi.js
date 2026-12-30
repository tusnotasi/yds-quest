// What a verb phrase is, told from its shape alone: the name of the form and when it is used. No imports, so that it
// can be checked on its own. Where the shape is not certain (a bare verb, a lone past participle), nothing is said.
const IRR = new Set('arisen awoken been beaten become begun bent bet bitten bled blown bought bound bred broken brought built burnt burst caught chosen clung come cost crept cut dealt done drawn dreamt driven drunk dug eaten fallen fed felt fled flown flung forbidden forecast forgiven forgotten fought found frozen given gone got gotten grown ground had heard held hidden hit hung hurt kept knelt knit known laid lain led learnt leapt left lent let lit lost made meant met mistaken overcome overtaken paid proven put quit read ridden risen rung run said sat seen sent set sewn shaken shed shone shot shown shrunk shut slain slept slid slit sold sought sown spent split spoken spread sprung spun stolen stood stuck stung striven struck strung sung sunk swept sworn swum swung taken taught thought thrown thrust told torn understood undertaken upset withdrawn woken won worn wound woven written'.split(' '));
const PAST = new Set('arose awoke beat became began bent bit bled blew bought bred broke brought built burnt caught chose clung came crept dealt did drew dreamt drove drank dug ate fell fed felt fled flew flung forbade forgave forgot fought found froze gave went got grew had heard held hid hung kept knelt knew laid lay led learnt leapt left lent lit lost made meant met overcame overtook paid rode rose rang ran said sat saw sent shook shone shot showed shrank slept slid sold sought sowed spent spoke sprang spun stole stood stuck stung strove struck sang sank swept swore swam swung took taught thought threw told tore understood undertook withdrew woke won wore wound wove wrote was were'.split(' '));
const p3 = w => !!w && (IRR.has(w) || /[a-z]{2}ed$/.test(w));
const ing = w => !!w && /[a-z]{2}ing$/.test(w) && !/^(bring|thing|spring|string|sing|ring|king|wing)$/.test(w);
const MODAL = {
  must: 'güçlü tahmin ya da zorunluluk', may: 'olasılık ya da izin', might: 'zayıf olasılık', could: 'yapabilme ya da olasılık', can: 'yapabilme, olabilirlik', should: 'öğüt ya da beklenti', shall: 'öneri, resmî gelecek', "ought to": 'öğüt'
};
const MODAL_HAVE = {
  must: 'geçmiş için güçlü çıkarım: “-mış olmalı”', may: 'geçmiş için olasılık: “-mış olabilir”', might: 'geçmiş için zayıf olasılık: “-mış olabilir”', could: '“-ebilirdi” (olmadı) ya da “-mış olabilir”', should: '“-meliydi” ama yapılmadı', cannot: '“-mış olamaz”', would: 'gerçekleşmemiş durum: “-erdi” (3. tip koşul)', will: 'gelecekte bir ana kadar bitmiş olacak (future perfect)'
};
// words that are not verbs, whatever stands before them
const NOVERB = /^(which|whom|whose|what|that|the|this|these|those|a|an|its|their|his|her|it|them|whether|how|where|when|as|such|each|every|some|any|no|be)$/;
const SKIP = /^(not|never|already|also|just|ever|still|yet|long|since|always|now|then|soon|even|only|both|all|[a-z]+ly)$/;
const NOT_VERB = /^(during|nothing|anything|everything|something|morning|evening|according|regarding|concerning|considering|including|following|notwithstanding|pending)$/;
export function form(text) {
  const said = String(text).toLowerCase().replace(/[’]/g, "'").replace(/won't/g, 'will not').replace(/\bcan't\b/g, 'cannot').replace(/(\w+)n't\b/g, '$1 not').trim().split(/\s+/), neg = said.includes('not') || said.includes('never'), w = said.filter(x => !SKIP.test(x));
  if (!w.length || w.length > 4) return null;
  const [a, b, c, d] = w, F = (label, use) => ({ label, use });
  if (a === 'to') {
    if (b === 'have' && c === 'been' && p3(d)) return F('to have been + V3', 'mastarın edilgeni, asıl fiilden önce olmuş');
    if (b === 'have' && c === 'been' && ing(d)) return F('to have been + V-ing', 'asıl fiilden önce sürmekte olan');
    if (b === 'have' && p3(c)) return F('to have + V3', 'asıl fiilden önce olmuş');
    if (b === 'be' && p3(c)) return F('to be + V3', 'mastarın edilgeni: “-ilmek”');
    if (b === 'be' && ing(c)) return F('to be + V-ing', 'o sırada sürmekte olan');
    return b && !ing(b) && !c && !NOVERB.test(b) ? F('to + yalın fiil', 'mastar: amaç bildirir ya da belli fiillerden sonra gelir') : null;
  }
  if (a === 'having') return b === 'been' && p3(c) ? F('having been + V3', 'önce yapılmış edilgen eylem') : p3(b) && !c ? F('having + V3', 'aynı öznenin daha önce yaptığı iş') : null;
  if (a === 'being') return p3(b) && !c ? F('being + V3', '-ing’in edilgeni: “-ilmek / -ilerek”') : null;
  const modal = a === 'ought' && b === 'to' ? 'ought to' : a;
  if (modal === 'will' || modal === 'would' || modal === 'cannot' || modal === 'need' || MODAL[modal]) {
    const r = modal === 'ought to' ? w.slice(2) : w.slice(1), [x, y, z] = r;
    if (x === 'have') {
      // saying no changes what some of them mean
      const use = neg && modal === 'should' ? '“-memeliydi” ama yapıldı' : neg && modal === 'could' ? '“-mış olamaz” ya da “-emezdi”' : modal === 'need' ? (neg ? 'yapıldı ama gerek yoktu' : null) : MODAL_HAVE[modal]; if (!use) return null;
      if (y === 'been' && ing(z)) return F(`${modal} have been + V-ing`, use + ', süren eylem');
      if (y === 'been' && p3(z)) return F(`${modal} have been + V3`, use + ', edilgen');
      return p3(y) ? F(`${modal} have + V3`, use) : null;
    }
    const say = neg && modal === 'must' ? 'yasak: “-memeli”' : modal === 'will' ? 'gelecek: tahmin, karar' : modal === 'would' ? 'hayal edilen durum ya da geçmişten bakınca gelecek' : modal === 'cannot' ? 'imkânsızlık, olamaz' : MODAL[modal];
    if (!say) return null;
    if (x === 'be' && ing(y)) return F(`${modal} be + V-ing`, say + ', o sırada sürüyor olacak');
    if (x === 'be' && p3(y)) return F(`${modal} be + V3`, say + ', edilgen');
    return x && !y && !ing(x) && !PAST.has(x) && !NOVERB.test(x) ? F(`${modal} + yalın fiil`, say) : x === 'be' && !y ? F(`${modal} be`, say) : null;
  }
  if (a === 'has' || a === 'have') {
    if (b === 'been' && ing(c)) return F('present perfect continuous (have been + V-ing)', 'geçmişte başlayıp hâlâ süren');
    if (b === 'been' && p3(c)) return F('present perfect edilgen (have been + V3)', 'şimdiyle bağlantılı, yapan değil yapılan önemli');
    return p3(b) && !c ? F('present perfect (have/has + V3)', 'geçmişte olmuş, etkisi ya da süresi şimdiye uzanıyor (since, for, so far)') : null;
  }
  if (a === 'had') {
    if (b === 'been' && ing(c)) return F('past perfect continuous (had been + V-ing)', 'geçmişteki bir ana kadar sürmüş');
    if (b === 'been' && p3(c)) return F('past perfect edilgen (had been + V3)', 'geçmişteki bir andan önce yapılmış');
    return p3(b) && !c ? F('past perfect (had + V3)', 'geçmişteki bir andan daha önce olmuş') : null;
  }
  if (a === 'is' || a === 'are' || a === 'am') {
    if (b === 'being' && p3(c)) return F('present continuous edilgen (is being + V3)', 'şu sıralar yapılmakta');
    if (ing(b) && !c) return F('present continuous (is + V-ing)', 'şu sıralar süren ya da kararlaştırılmış');
    return p3(b) && !c ? F('geniş zaman edilgen (is/are + V3)', 'genel doğru; yapan değil yapılan önemli') : null;
  }
  if (a === 'was' || a === 'were') {
    if (b === 'being' && p3(c)) return F('past continuous edilgen (was being + V3)', 'geçmişte o sırada yapılmaktaydı');
    if (ing(b) && !c) return F('past continuous (was + V-ing)', 'geçmişte o sırada sürmekteydi');
    return p3(b) && !c ? F('geçmiş zaman edilgen (was/were + V3)', 'geçmişte yapıldı; yapan değil yapılan önemli') : null;
  }
  if (!b) {
    if (ing(a) && !NOT_VERB.test(a)) return F('V-ing', 'isim gibi (edattan sonra da) ya da aynı anda süren iş');
    if (PAST.has(a) && !IRR.has(a)) return F('past simple', 'bitmiş geçmiş: zamanı belli (in 1990, ago, last year)');
  }
  return null;
}

// ---- the two questions that settle most verb choices: when is it, and does the subject do it or is it done to the subject
export const WHEN = { earlier: 'geçmişteki bir olaydan önce', past: 'geçmişte', untilnow: 'geçmişten şimdiye', now: 'şu an', general: 'her zaman geçerli', future: 'gelecekte', futuredone: 'gelecekte bir ana kadar bitmiş' };
// one word that may be a past tense or a participle (made, required): which of the two, only the sentence can say
export const lone = text => { const w = String(text).trim().toLowerCase(); return !/\s/.test(w) && (/^[a-z]{2,}ed$/.test(w) || (PAST.has(w) && IRR.has(w))); };
export function feats(text) {
  const f = form(text), l = f ? f.label : lone(text) ? 'past simple' : ''; if (!l) return null;
  const t = /^past perfect/.test(l) ? 'earlier' : /^present perfect/.test(l) ? 'untilnow' : /^present continuous/.test(l) ? 'now' : /^geniş zaman/.test(l) ? 'general' : /^(past|geçmiş)/.test(l) ? 'past' : /^will have/.test(l) ? 'futuredone' : /^will/.test(l) ? 'future' : '';
  return t ? { t, p: /edilgen/.test(l) || /^will (be|have been) \+ V3/.test(l), c: /continuous|V-ing/.test(l), label: l } : null;
}
// what is wrong with one form where another is wanted, in everyday words; none if both say the same
// Sentences whose tenses do not mean what they look like: unreal ones (if, wish, high time), a form held by the word
// before the blank (must ____, to ____), and a clause about the future told in a present tense. Nothing is claimed there.
const UNREAL = /\b(if|unless|wish(es|ed)?|as if|as though|(high|about) time|would rather|would sooner|suppose|supposing|imagine|otherwise|but for|(would|could|might) have)\b|(^|[.;,]\s*)(had|were) (i|you|he|she|it|we|they|the)\b/i;
const HELD = /(\b(to|must|may|might|could|should|would|will|shall|can|cannot|can't|needn't|need not|ought to)|n't)(\s+(not|also|never|[a-z]+ly))?\s+(\(\d+\)\s*)?(_{2,}|\[\[____\]\]|----)/i;
export function shaky(sentence, right) {
  const s = String(sentence || ''); if (UNREAL.test(s) || HELD.test(s)) return true; const b = feats(right);
  return !!b && /^(untilnow|general|now)$/.test(b.t) && /\b(will|shall)\b|'ll\b/i.test(s) && /\b(when|after|before|until|till|as soon as|once)\b/i.test(s);
}
export function why(chosen, right, sentence) {
  const a = feats(chosen), b = feats(right); if (!a || !b || lone(right) || shaky(sentence, right)) return [];
  const out = [];
  if (a.t !== b.t) out.push({ k: 'Zaman tutmuyor', t: `Bu şık “${WHEN[a.t]}” diyor; cümle “${WHEN[b.t]}” istiyor.` });
  if (a.p !== b.p) out.push({ k: 'Yapan ile yapılan karışıyor', t: b.p ? 'Bu şık “işi özne yapıyor” diyor; oysa cümlede iş özneye yapılıyor (be + fiilin 3. hâli gerekir).' : 'Bu şık “iş özneye yapılıyor” diyor; oysa cümlede işi özne kendisi yapıyor.' });
  if (!out.length && a.c !== b.c) out.push({ k: 'Süreklilik tutmuyor', t: b.c ? 'Cümle o sırada sürmekte olan bir işi anlatıyor; bu şık onu bitmiş bir iş gibi söylüyor.' : 'Cümle bitmiş bir işi anlatıyor; bu şık onu hâlâ sürüyormuş gibi söylüyor.' });
  return out;
}
// Does a note written against one choice name the right one? The second chance shows such a note only afterwards.
export function gives(note, chosen, right) {
  const low = t => String(t || '').toLocaleLowerCase('en').replace(/[’‘]/g, "'"), n = low(note), w = low(chosen), a = low(right), parts = a.split(' / ');
  const has = (t, x) => new RegExp('(?<![a-z])' + x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-z])').test(t);
  return a.length > 2 && !has(w, a) && has(n, a) || [...n.matchAll(/“([^”]+)”|'([^']+)'/g)].some(m => { const x = m[1] || m[2]; return x === a && x !== w || parts.length > 1 && parts.includes(x) && !w.split(' / ').includes(x); });
}
// a word in the sentence that shows the time, only when it agrees with the right answer
const CLUE = [
  ['untilnow', /\b(since|so far|recently|lately|over the (last|past) [a-z]+( years| months| decades)?|for the (last|past) [a-z]+ (years|months|decades)|up to now)\b/i],
  ['futuredone', /\bby (the year )?(20[3-9]\d|then|next [a-z]+|the end of next [a-z]+)\b/i], ['future', /\b(tomorrow|next (year|month|week|decade)|in the coming [a-z]+)\b/i],
  ['now', /\b(at the moment|currently|right now|at present)\b/i], ['earlier', /\bby the time\b/i],
  ['past', /\b(yesterday|last (night|year|month|week|century|decade|summer|winter)|[a-z]+ (years|months|weeks|days|centuries) ago|in (1[0-9]\d\d|200\d|201\d|202[0-5]))\b/i]
];
export function clue(sentence, right) {
  const b = feats(right); if (!b) return null; const s = String(sentence).replace(/_{2,}|\[\[____\]\]|----/g, ' ');
  for (const [t, re] of CLUE) { if (t !== b.t) continue; const m = s.match(re); if (m) return { word: m[0], t }; }
  if (b.t === 'past' || b.t === 'earlier') { const m = s.split(/[^A-Za-z]+/).find(w => PAST.has(w.toLowerCase()) && !/^(found|left|felt|saw|read|cut|put|set|let|run|come|become)$/i.test(w)); if (m) return { word: m, t: 'past' }; }
  return null;
}
