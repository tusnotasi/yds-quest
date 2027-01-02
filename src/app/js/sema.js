// A picture for each piece of grammar: where on the line of time, who acts on whom, which word wants a sentence after it.
// Plain HTML (it follows the theme and the text size), drawn by hand here; used by the step-by-step lessons and the topic pages.
import { feats, shaky, lone } from './yapi.js';
const en = t => `<span lang="en">${t}</span>`;
// a place on a picture that a question can point at
const k = key => ` data-k="${key}"`;
// a line of time with "now" marked; marks are [kind, from %, to %]
const NOW = 62;
const line = marks => `<div class="gs-tr" aria-hidden="true"><i class="gs-nw" style="left:${NOW}%"></i>${marks.map(([k, a, b]) => `<i class="gs-${k}" style="left:${a}%${b != null ? `;width:${b - a}%` : ''}"></i>`).join('')}</div>`;
const time = (rows, label) => `<figure class="gs gs-tl" aria-label="${label}"><p class="gs-hd" aria-hidden="true"><span>geçmiş</span><span style="left:${NOW}%">şimdi</span><span>gelecek</span></p>${rows.map(([cue, form, say, marks, key]) => `<div class="gs-row"${key ? k(key) : ''}><p><b lang="en">${cue}</b>${form ? `<em lang="en">${form}</em>` : ''}</p>${line(marks)}<small>${say}</small></div>`).join('')}</figure>`;
const table = (cls, head, rows) => `<figure class="gs ${cls}"><table>${head ? `<thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c => { const [text, key] = [].concat(c); return `<td lang="en"${key ? k(key) : ''}>${text}</td>`; }).join('')}</tr>`).join('')}</tbody></table></figure>`;

// the verbs the -ing / to picture lists; only after one of these (or after a preposition, for -ing) is a place pointed at
const ING = ['enjoy', 'avoid', 'finish', 'suggest', 'mind', 'deny', 'consider', 'keep', 'risk', 'admit'], TO = ['want', 'decide', 'hope', 'plan', 'agree', 'refuse', 'expect', 'manage', 'afford', 'fail'];
const forms = v => `${v}(s|es|d|ed)?|${v.replace(/e$/, '')}(ing|ed)|${v}${v.slice(-1)}(ing|ed)|${v.replace(/y$/, 'i')}(es|ed)`, after = list => RegExp(`\\b(${list.map(forms).join('|')}|kept) $`);
const words = list => list.split(', ').map(w => `<span${k(w)}>${w}</span>`).join(', ');
const FIG = {
  zaman: () => time([
    ['yesterday, ago', 'did', 'Bitmiş bir an', [['dot', 24]], 'did'],
    ['since, for, so far', 'have done', 'Geçmişte başladı, hâlâ sürüyor', [['bar', 24, NOW], ['dot', 24]], 'untilnow'],
    ['by the time …', 'had done', 'İki geçmiş olaydan önce olanı', [['dot', 14], ['dot2', 38]], 'earlier'],
    ['now, at the moment', 'is doing', 'Tam şu an', [['pulse', NOW]], 'now'],
    ['usually, every', 'does', 'Hep yinelenen', [['dot', 12], ['dot', 37], ['dot', NOW], ['dot', 87]], 'general'],
    ['tomorrow, next', 'will do', 'Henüz olmadı', [['dot', 84]], 'future']
  ], 'Zaman sözleri ve fiil biçimleri, zaman çizgisinde'),
  edat: () => time([
    ['for ten years', '', 'for: ne kadar sürdüğü (süre uzunluğu)', [['bar', 16, NOW]], 'for'],
    ['since 2019', '', 'since: ne zaman başladığı; hâlâ sürüyor', [['bar', 30, NOW], ['dot', 30]], 'since'],
    ['until Friday', '', 'until: o ana kadar sürer, orada biter', [['bar', NOW, 86], ['end', 86]], 'until'],
    ['by Friday', '', 'by: en geç o an; bir kez, öncesinde herhangi bir gün', [['dot', 76], ['wall', 86]], 'by']
  ], 'for, since, until ve by zaman çizgisinde') + `<figure class="gs gs-box" aria-label="in ay ve yıl için, on gün için, at saat için"><div${k('in')}><b lang="en">in</b> ay, yıl, mevsim<div${k('on')}><b lang="en">on</b> gün, tarih<div${k('at')}><b lang="en">at</b> saat, an</div></div></div></figure>`,
  kim: () => `<figure class="gs gs-kim"><div class="gs-r"${k('act')}><span class="a" lang="en">The boy<small>yapan</small></span><span class="gs-ar"><b lang="en">broke</b>→</span><span lang="en">the window<small>olan</small></span></div>
<div class="gs-r"${k('pas')}><span lang="en">The window<small>olan</small></span><span class="gs-ar"><b lang="en">was broken</b>←</span><span class="a" lang="en">by the boy<small>yapan</small></span></div></figure>`,
  iki: () => table('gs-tb', ['', 'geçmiş', 'şimdi', 'gelecek'], [['kendisi yapıyor', ['broke', 'act-past'], ['breaks', 'act-now'], ['will break', 'act-next']], ['ona yapılıyor', ['was broken', 'pas-past'], ['is broken', 'pas-now'], ['will be broken', 'pas-next']]]),
  kosul: () => `<figure class="gs gs-if">${[['Gerçekten olabilir', 'If it <b>rains</b>,', 'we <b>will stay</b> in.'], ['Şu an öyle değil, hayal', 'If I <b>were</b> rich,', 'I <b>would travel</b>.'], ['Geçmişte olmadı, artık değişmez', 'If she <b>had left</b> early,', 'she <b>would have caught</b> it.']].map(([t, a, b], i) => `<div class="gs-c${i + 1}"${k('c' + (i + 1))}><p>${t}</p><p class="en" lang="en"><span>${a}</span><i aria-hidden="true">→</i><span>${b}</span></p></div>`).join('')}</figure>`,
  modal: () => `<figure class="gs gs-md"><p class="gs-cap">Geçmiş için ne kadar eminsin?</p><div class="gs-sc"><span${k('cant')}><b lang="en">can’t have</b>olamaz</span><span${k('might')}><b lang="en">might have</b>belki olmuştur</span><span${k('must')}><b lang="en">must have</b>kesin olmuştur</span></div><div class="gs-2"><span${k('should')}><b lang="en">should have</b>yapmalıydın, yapmadın</span><span${k('neednt')}><b lang="en">needn’t have</b>gerek yoktu, ama yaptın</span></div></figure>`,
  baglac: () => table('gs-tb gs-bg', ['ilişki', 'arkasında cümle', 'arkasında isim'], [['⇄ zıtlık', words('although, even though, whereas, while'), words('despite, in spite of')], ['← neden', words('because, since, as'), words('because of, owing to, due to')], ['◎ amaç', words('so that'), words('in order to') + ' + fiil'], ['? koşul', words('if, unless, as long as'), words('in case of')]]) + `<p class="gs-note">Noktadan sonra, virgülle: ${[['however', 'ama'], ['therefore', 'bu yüzden'], ['moreover', 'üstelik']].map(([w, t]) => `${en(`<b${k(w)}>${w}</b>`)} (${t})`).join(', ')}.</p>`,
  ilgi: () => `<figure class="gs gs-4">${[['who', 'kişi', 'the man <b>who</b> called'], ['which', 'şey', 'the book <b>which</b> I read'], ['whose', 'kiminki', 'the girl <b>whose</b> bag …'], ['where', 'yer', 'the town <b>where</b> she lives']].map(([w, t, x]) => `<div${k(w)}><p><b lang="en">${w}</b><small>${t}</small></p><p lang="en">${x}</p></div>`).join('')}</figure>`,
  ing: () => `<figure class="gs gs-2c"><div${k('ing')}><p><b lang="en">+ -ing</b></p><p lang="en">${ING.join(', ')}</p><p class="dim">ve her edattan sonra: ${en('good at <b>swimming</b>')}</p></div><div${k('to')}><p><b lang="en">+ to</b></p><p lang="en">${TO.join(', ')}</p><p class="dim">amaç için: ${en('I came <b>to help</b>')}</p></div></figure>`,
  devrik: () => `<figure class="gs gs-dv"><p lang="en">I <b>have</b> never seen it.</p><i aria-hidden="true">↓</i><p lang="en"><mark>Never</mark> <b>have I</b> seen it.</p><figcaption>Bu sözler başa geçince yardımcı fiil öznenin önüne atlar:</figcaption><ul lang="en">${['Never', 'Rarely', 'Seldom', 'Little', 'Not only', 'Only when', 'Not until', 'Under no circumstances'].map(x => `<li>${x}</li>`).join('')}</ul>${table('gs-tb gs-pair', ['başta', 'sonra gelen'], [['Hardly had …', 'when'], ['No sooner had …', 'than'], ['So loud …', 'that']])}</figure>`,
  uyum: () => `<figure class="gs gs-uy"><p lang="en"><mark>The quality</mark> <s>of the photos</s> <b>was</b> poor.</p><figcaption>Fiil, yanındaki isme değil asıl özneye uyar; aradaki sözü sil, öyle bak.</figcaption><div><p><b>tekil fiil</b><span lang="en">the number of, each, every, one of</span></p><p><b>çoğul fiil</b><span lang="en">a number of, people, both</span></p></div><p class="gs-note" lang="en">neither A nor <mark>B</mark> → <span lang="tr">fiil B’ye uyar</span></p></figure>`,
  kiyas: () => `<figure class="gs gs-4">${[['=', 'aynı', 'as tall <b>as</b>'], ['&gt;', 'daha', '<b>more</b> useful <b>than</b>'], ['1.', 'en', '<b>the most</b> useful'], ['↗↗', 'ne kadar … o kadar', '<b>The more</b> you read, <b>the more</b> you learn.']].map(([w, t, x]) => `<div><p><b>${w}</b><small>${t}</small></p><p lang="en">${x}</p></div>`).join('')}</figure>`,
  wish: () => `<figure class="gs gs-ws"><p class="gs-cap">Gerçekte ne ise, bir adım geriye kaydır</p>${[['şimdi: bilmiyorum', 'I don’t know.', 'I wish I <b>knew</b>.'], ['geçmişte: gitmedim', 'I didn’t go.', 'I wish I <b>had gone</b>.']].map(([t, a, b]) => `<div><small>${t}</small><p lang="en"><span>${a}</span><i aria-hidden="true">→</i><span>${b}</span></p></div>`).join('')}<p class="gs-note">Öneri ve zorunluluktan sonra fiil <b>yalın</b> kalır: ${en('I suggest that he <b>go</b>.')}</p></figure>`,
  isim: () => `<figure class="gs gs-is"><p class="gs-q">Boşluktan sonraki cümlede <b>bir şey eksik mi?</b></p><div><section><h4>Evet, eksik</h4><p><b lang="en">what</b> -en şey</p><p><b lang="en">who</b> -en kişi</p></section><section><h4>Hayır, tam</h4><p><b lang="en">that</b> -diği</p><p><b lang="en">whether</b> -ip -mediği</p><p><b lang="en">how, why, where</b> nasıl, neden, nerede</p></section></div></figure>`,
  kisalt: () => `<figure class="gs gs-ks"><p class="gs-cap">Virgülden sonraki özne bu işi…</p>${[['kendisi yapıyor', '-ing', '<b>Looking</b> at the map, he saw the road.'], ['ona yapılıyor', '3. hâl', '<b>Built</b> in 1900, the hall is still used.'], ['daha önce yaptı', 'having', '<b>Having finished</b>, they left.']].map(([t, f, x]) => `<div><p><span>${t}</span><em>${f}</em></p><p lang="en">${x}</p></div>`).join('')}</figure>`,
  miktar: () => table('gs-tb gs-mk', ['', 'sayılır (books)', 'sayılmaz (water)'], [['çok', 'many', 'much'], ['biraz var (iyi)', 'a few', 'a little'], ['pek yok (az)', 'few', 'little'], ['daha az', 'fewer', 'less']])
};
// the picture, with the places a question points at marked
export const sema = (id, on = []) => FIG[id] ? on.reduce((html, key) => html.split(k(key)).join(k(key) + ' data-on'), FIG[id]()) : '';
// which topic page shows which picture (by the words of its title)
export const semaFor = title => sema([[/Koşul/, 'kosul'], [/Edilgen/, 'kim'], [/Zamanlar/, 'zaman'], [/İlgi/, 'ilgi'], [/Bağlaç/, 'baglac'], [/-ing mi/, 'ing'], [/Edatlar/, 'edat'], [/Modal/, 'modal'], [/Devrik/, 'devrik'], [/uyumu/, 'uyum'], [/Karşılaştırma/, 'kiyas'], [/Wish/, 'wish'], [/İsim cüm/, 'isim'], [/Kısalt/, 'kisalt'], [/Miktar/, 'miktar']].filter(([re]) => re.test(title)).map(x => x[1])[0]);

// ---- which place on its picture answers this question. Nothing is pointed at unless the words say so for certain.
const MONTH = 'january|february|march|april|may|june|july|august|september|october|november|december', DAY = '(next |last )?(mon|tues|wednes|thurs|fri|satur|sun)day';
const AFTER = {
  for: /^(about |almost |nearly |over |more than )?(a|an|\d+|one|two|three|four|five|six|ten|twenty|several|many|some|a few|the past|the last)\b( \w+)? (second|minute|hour|day|week|month|year|decade|centur)/,
  by: RegExp(`^(\\d{4}\\b|${DAY}\\b|(${MONTH})\\b|the (end|time|middle) |next |tomorrow\\b)`),
  in: RegExp(`^(\\d{4}\\b|(${MONTH})\\b(?! \\d)|(spring|summer|autumn|winter)\\b|the (\\d{4}s|\\w+ century|morning|evening|afternoon)\\b)`),
  on: RegExp(`^(${DAY}\\b|\\d{1,2} (${MONTH})\\b|(${MONTH}) \\d)`),
  at: /^(\d{1,2}(:\d\d)? ?(a\.m|p\.m|o.clock)|noon\b|midnight\b|night\b|the moment\b)/
};
const TIMECOL = { past: 'past', now: 'now', general: 'now', future: 'next' };
export function spot(id, q, sentence) {
  const right = String(q.o[q.a]).trim(), parts = right.split(/\s*\/\s*/), low = parts.map(x => x.toLowerCase().replace(/’/g, "'")), f = parts.map(x => lone(x) ? null : feats(x)), all = f.every(Boolean), one = parts.length === 1 ? low[0] : '';
  const s = String(sentence || ''), gaps = s.match(/\[\[____\]\]|_{2,}/g) || []; let i = 0;
  const full = gaps.length === parts.length ? s.replace(/\[\[____\]\]|_{2,}/g, () => parts[i++]) : '';
  let on = [];
  if (id === 'zaman' && all && full && !shaky(s, right)) on = f.map(x => x.t).filter(t => t !== 'futuredone');
  if (id === 'kim' && all) on = f.map(x => x.p ? 'pas' : 'act');
  if (id === 'iki' && all && full && !shaky(s, right)) on = f.filter(x => TIMECOL[x.t]).map(x => `${x.p ? 'pas' : 'act'}-${TIMECOL[x.t]}`);
  if (id === 'kosul' && full) { const t = full.toLowerCase(), had = /(\bif\b[^,.;]* had\b|(^|[.;,] *)had )/.test(t), perf = /\b(would|could|might)( not|n't)? have\b/.test(t), would = /\b(would|could|might)\b|wouldn't|couldn't/.test(t);
    on = had && perf ? ['c3'] : !had && !perf && would && /\bif\b|(^|[.;,] *)were /.test(t) ? ['c2'] : !had && !would && /\b(will|can)\b|won't|'ll\b/.test(t) && /\bif\b/.test(t) ? ['c1'] : []; }
  if (id === 'modal') on = /^(can't|cannot|couldn't) have /.test(one) ? ['cant'] : /^(may|might)( not)? have /.test(one) ? ['might'] : /^must have /.test(one) ? ['must'] : /^(should|ought to) have /.test(one) ? ['should'] : /^(needn't|need not) have /.test(one) ? ['neednt'] : [];
  if (id === 'baglac') on = low;
  if (id === 'ilgi' && /^(who|which|whose|where)$/.test(one)) on = [one];
  if (id === 'ing') { const before = (s.split(/\[\[____\]\]|_{2,}/)[0] || '').toLowerCase().replace(/\b(not|never) $/, '');
    on = /^to (?!be |have )\w+$/.test(one) && after(TO).test(before) ? ['to'] : /^\w{2,}ing$/.test(one) && (after(ING).test(before) || /\b(at|in|on|of|for|about|after|before|without|by|from) $/.test(before)) ? ['ing'] : []; }
  if (id === 'edat' && one) { const after = (s.split(/\[\[____\]\]|_{2,}/)[1] || '').trim().toLowerCase(); if (one === 'since' || one === 'until' || (AFTER[one] && AFTER[one].test(after))) on = [one]; }
  const html = sema(id); on = [...new Set(on)].filter(key => html.includes(k(key)));
  return on.length ? { id, on, right } : null;
}

// ---- sentence completion: the linking word that is written, and what it asks of the other half. Only words with one
// meaning are read (a bare "since", "as" or "while" could be two things), so that nothing is claimed by guess.
const AT_START = [
  [/^(even if)\b/, 'olsa bile', 'Boşluk, bu olsa bile değişmeyen şeyi söyler.'],
  [/^(although|even though|whereas|while(?= (some|many|it is true)\b))\b/, '⇄ zıtlık', 'Boşluk beklenen sonucu değil, tersini ya da karşı tarafı söyler.'],
  [/^(despite|in spite of|contrary to|in contrast to|unlike)\b/, '⇄ zıtlık', 'Boşluk, buna ters düşen şeyi söyler.'],
  [/^(because|given that|owing to|due to)\b/, 'sebep → sonuç', 'Bu yarı sebep; boşluk bundan ne çıktığını söyler.'],
  [/^(unless)\b/, '-medikçe', 'Boşluk, bu olmazsa olacak şeyi söyler.'],
  [/^(had|if(?=[^,]* had (not )?(been|\w+ed|\w+wn|\w+ken)\b))\b/, 'olmamış geçmiş', 'Boşlukta “would …” ile kurulan bir sonuç aranır (çoğu kez “would have”).'],
  [/^(if|as long as|provided that)\b/, 'koşul', 'Boşluk, bu şart olunca ne olacağını söyler.'],
  [/^(by the time)\b/, 'zaman', 'Boşluk, o andan önce olup bitmiş olanı söyler.'],
  [/^(whenever)\b/, 'her seferinde', 'Boşluk, her defasında olan şeyi söyler (geniş zaman).'],
  [/^(once)(?= (the|a|an|you|he|she|it|they|we)\b)/, 'bir kez olunca', 'Boşluk, ondan sonra olacak şeyi söyler.'],
  [/^(not until)\b/, 'ancak o zaman', 'Boşluk devrik gelir: “did they realise” gibi.'],
  [/^(not only)\b/, 'hem … hem de', 'Boşlukta ikinci yarar ya da özellik aranır: çoğu kez “but … also”.'],
  [/^(rather than)\b/, 'onun yerine', 'Boşluk yapılması gerekeni söyler; öznesi o işi yapacak kişi olur.'],
  [/^(the (more|less|better|worse|higher|lower|older|longer|greater|deeper|closer|warmer|colder|stronger|larger|smaller|further|sooner|harder|faster))\b/, 'ne kadar … o kadar', 'Boşluk da “the more / the less / the …-er” ile başlar.'],
  [/^(so(?= (many|much|few|little|great|strong|loud|popular|successful|rapid)\b))\b/, 'o kadar … ki', 'Boşluk “that” ile başlayıp sonucu söyler.'],
  [/^(however)(?= (carefully|hard|much|many|difficult|well|small|great|strong)\b)/, 'ne kadar … olsa da', 'Boşluk, buna rağmen değişmeyen şeyi söyler.'],
  [/^(no sooner)\b/, 'hemen ardından', 'Boşluk “than …” ile gelir: hemen sonra ne olduğunu söyler.'],
  [/^(such(?= (was|were|is|are)\b))\b/, 'o kadar … ki', 'Boşluk “that” ile başlayıp sonucu söyler.'],
  [/^(it was (only|not until))\b/, 'ancak o zaman', 'Boşluk “that …” ile gelir: o zaman ne olduğunu söyler.'],
  [/^(since(?= (the )?(early |late )?(\d{4}|last )))\b/, '-den beri', 'Ana yarıda “have / has done” aranır.']
];
const AT_END = [
  [/\b(whereas)$/, '⇄ zıtlık', 'Boşluk, karşı tarafı söyler.'],
  [/\b(only if)$/, 'yalnız bu şartla', 'Boşluk o şartı söyler.'],
  [/\b(because)$/, 'sonuç ← sebep', 'Boşluk sebebi söyler.'],
  [/\b(so that|in order to)$/, 'amaç', 'Boşluk, ne olsun diye yapıldığını söyler.'],
  [/\b(although|even though)$/, '⇄ zıtlık', 'Boşluk, baştaki bilgiyle çelişen tarafı verir.'],
  [/\b(unless)$/, '-medikçe', 'Boşluk, bunu değiştirecek tek şeyi söyler.'],
  [/\b(not because)\b.*$/, 'o değil, bu', 'Boşlukta asıl sebep aranır: “but because …”.']
];
const halvesOf = stem => { const h = String(stem || '').split(/\[\[____\]\]|_{4,}/); if (h.length !== 2) return null; const first = !h[0].replace(/[“"‘(]/g, '').trim(); return { first, given: (first ? h[1] : h[0]).replace(/^\s*[,;:]\s*/, '').trim() }; };
export function link(stem) {
  const h = halvesOf(stem); if (!h) return null; const g = h.given.toLowerCase().replace(/^[“"‘(]/, '').replace(/^.*?\bthat (?=(unless|if|although)\b)/, '');
  for (const [re, name, say] of AT_START) { const m = g.match(re); if (m) return { ...h, word: m[1], name, say }; }
  if (!h.first) for (const [re, name, say] of AT_END) { const m = g.replace(/[\s,]+$/, '').match(re); if (m) return { ...h, word: m[1], name, say }; }
  return null;
}
const plain = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// the two halves of the sentence with the relation between them
export function halvesFig(l, right) {
  const given = `<div class="gs-h"><small>Cümlede verilen</small><p lang="en">${plain(l.given).replace(RegExp(`\\b${l.word}\\b`, 'i'), '<mark>$&</mark>')}</p></div>`, fill = `<div class="gs-h gs-fill"><small>Boşluk</small><p lang="en">${plain(right)}</p></div>`, rel = `<p class="gs-rel"><b>${l.name}</b><span>${l.say}</span></p>`;
  return `<figure class="gs gs-hv">${l.first ? fill + rel + given : given + rel + fill}</figure>`;
}
