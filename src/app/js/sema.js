// A picture for each piece of grammar: where on the line of time, who acts on whom, which word wants a sentence after it.
// Plain HTML (it follows the theme and the text size), drawn by hand here; used by the step-by-step lessons and the topic pages.
const en = t => `<span lang="en">${t}</span>`;
// a line of time with "now" marked; marks are [kind, from %, to %]
const NOW = 62;
const line = marks => `<div class="gs-tr" aria-hidden="true"><i class="gs-nw" style="left:${NOW}%"></i>${marks.map(([k, a, b]) => `<i class="gs-${k}" style="left:${a}%${b != null ? `;width:${b - a}%` : ''}"></i>`).join('')}</div>`;
const time = (rows, label) => `<figure class="gs gs-tl" aria-label="${label}"><p class="gs-hd" aria-hidden="true"><span>geçmiş</span><span style="left:${NOW}%">şimdi</span><span>gelecek</span></p>${rows.map(([cue, form, say, marks]) => `<div class="gs-row"><p><b lang="en">${cue}</b>${form ? `<em lang="en">${form}</em>` : ''}</p>${line(marks)}<small>${say}</small></div>`).join('')}</figure>`;
const table = (cls, head, rows) => `<figure class="gs ${cls}"><table>${head ? `<thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c => `<td lang="en">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></figure>`;

const FIG = {
  zaman: () => time([
    ['yesterday, ago', 'did', 'Bitmiş bir an', [['dot', 24]]],
    ['since, for, so far', 'have done', 'Geçmişte başladı, hâlâ sürüyor', [['bar', 24, NOW], ['dot', 24]]],
    ['by the time …', 'had done', 'İki geçmiş olaydan önce olanı', [['dot', 14], ['dot2', 38]]],
    ['now, at the moment', 'is doing', 'Tam şu an', [['pulse', NOW]]],
    ['usually, every', 'does', 'Hep yinelenen', [['dot', 12], ['dot', 37], ['dot', NOW], ['dot', 87]]],
    ['tomorrow, next', 'will do', 'Henüz olmadı', [['dot', 84]]]
  ], 'Zaman sözleri ve fiil biçimleri, zaman çizgisinde'),
  edat: () => time([
    ['for ten years', '', 'for: ne kadar sürdüğü (süre uzunluğu)', [['bar', 16, NOW]]],
    ['since 2019', '', 'since: ne zaman başladığı; hâlâ sürüyor', [['bar', 30, NOW], ['dot', 30]]],
    ['until Friday', '', 'until: o ana kadar sürer, orada biter', [['bar', NOW, 86], ['end', 86]]],
    ['by Friday', '', 'by: en geç o an; bir kez, öncesinde herhangi bir gün', [['dot', 76], ['wall', 86]]]
  ], 'for, since, until ve by zaman çizgisinde') + `<figure class="gs gs-box" aria-label="in ay ve yıl için, on gün için, at saat için"><div><b lang="en">in</b> ay, yıl, mevsim<div><b lang="en">on</b> gün, tarih<div><b lang="en">at</b> saat, an</div></div></div></figure>`,
  kim: () => `<figure class="gs gs-kim"><div class="gs-r"><span class="a" lang="en">The boy<small>yapan</small></span><span class="gs-ar"><b lang="en">broke</b>→</span><span lang="en">the window<small>olan</small></span></div>
<div class="gs-r"><span lang="en">The window<small>olan</small></span><span class="gs-ar"><b lang="en">was broken</b>←</span><span class="a" lang="en">by the boy<small>yapan</small></span></div></figure>`,
  iki: () => table('gs-tb', ['', 'geçmiş', 'şimdi', 'gelecek'], [['kendisi yapıyor', 'broke', 'breaks', 'will break'], ['ona yapılıyor', 'was broken', 'is broken', 'will be broken']]),
  kosul: () => `<figure class="gs gs-if">${[['Gerçekten olabilir', 'If it <b>rains</b>,', 'we <b>will stay</b> in.'], ['Şu an öyle değil, hayal', 'If I <b>were</b> rich,', 'I <b>would travel</b>.'], ['Geçmişte olmadı, artık değişmez', 'If she <b>had left</b> early,', 'she <b>would have caught</b> it.']].map(([t, a, b], i) => `<div class="gs-c${i + 1}"><p>${t}</p><p class="en" lang="en"><span>${a}</span><i aria-hidden="true">→</i><span>${b}</span></p></div>`).join('')}</figure>`,
  modal: () => `<figure class="gs gs-md"><p class="gs-cap">Geçmiş için ne kadar eminsin?</p><div class="gs-sc"><span><b lang="en">can’t have</b>olamaz</span><span><b lang="en">might have</b>belki olmuştur</span><span><b lang="en">must have</b>kesin olmuştur</span></div><div class="gs-2"><span><b lang="en">should have</b>yapmalıydın, yapmadın</span><span><b lang="en">needn’t have</b>gerek yoktu, ama yaptın</span></div></figure>`,
  baglac: () => table('gs-tb gs-bg', ['ilişki', 'arkasında cümle', 'arkasında isim'], [['⇄ zıtlık', 'although, even though, whereas', 'despite, in spite of'], ['← neden', 'because, since, as', 'because of, owing to, due to'], ['◎ amaç', 'so that', 'in order to + fiil'], ['? koşul', 'if, unless, as long as', 'in case of']]) + `<p class="gs-note">Noktadan sonra, virgülle: ${en('<b>however</b>')} (ama), ${en('<b>therefore</b>')} (bu yüzden), ${en('<b>moreover</b>')} (üstelik).</p>`,
  ilgi: () => `<figure class="gs gs-4">${[['who', 'kişi', 'the man <b>who</b> called'], ['which', 'şey', 'the book <b>which</b> I read'], ['whose', 'kiminki', 'the girl <b>whose</b> bag …'], ['where', 'yer', 'the town <b>where</b> she lives']].map(([w, t, x]) => `<div><p><b lang="en">${w}</b><small>${t}</small></p><p lang="en">${x}</p></div>`).join('')}</figure>`,
  ing: () => `<figure class="gs gs-2c"><div><p><b lang="en">+ -ing</b></p><p lang="en">enjoy, avoid, finish, suggest, mind</p><p class="dim">ve her edattan sonra: ${en('good at <b>swimming</b>')}</p></div><div><p><b lang="en">+ to</b></p><p lang="en">want, decide, hope, plan, agree, refuse</p><p class="dim">amaç için: ${en('I came <b>to help</b>')}</p></div></figure>`
};
export const sema = id => FIG[id] ? FIG[id]() : '';
// which topic page shows which picture (by the words of its title)
export const semaFor = title => sema([[/Koşul/, 'kosul'], [/Edilgen/, 'kim'], [/Zamanlar/, 'zaman'], [/İlgi/, 'ilgi'], [/Bağlaç/, 'baglac'], [/-ing mi/, 'ing'], [/Edatlar/, 'edat'], [/Modal/, 'modal']].filter(([re]) => re.test(title)).map(x => x[1])[0]);
