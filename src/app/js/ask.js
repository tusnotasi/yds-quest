// Claude explanations and the tap-a-word dictionary.
import { partsHTML, mineHTML } from './parca.js';
import { N, save, aiGet, aiPut, dayNo } from './store.js';
import { lookup, stems, grade, S } from './data.js';
import { esc, sheet, act, toast, ic, $, SITE, buzz } from './ui.js';

const why = e => e && e.code === 'not_granted' ? 'Claude izni verilmediği için açıklama hazırlanamadı.' : e && e.code === 'rate_limited' ? 'Şu an çok istek var, birkaç dakika sonra yeniden dene.' : 'Açıklama hazırlanamadı. Yeniden dene.';
let cache; const sampler = async () => { try { return window.claude && claude.use ? await claude.use('sample') : null; } catch (e) { return null; } };

// What is sent when the person asks Claude: what they chose, that grammar terms lose them, and a small question to
// answer at the end. No score, name or anything else about the person goes into it.
const promptOf = (q, picked, chat) => {
  const wrong = picked >= 0 && picked !== q.a, mine = picked == null ? '' : picked < 0 ? ' Bu soruyu boş bıraktım.' : wrong ? ` Ben “${q.o[picked]}” şıkkını seçtim; doğrusu “${q.o[q.a]}” imiş.` : ` Doğru şıkkı işaretledim ama nedeninden emin değilim.`;
  return `YDS'ye hazırlanıyorum. İngilizce gramerim zayıf; açıklamada terim geçince anlamakta zorlanıyorum. Aşağıdaki ${S[q.sec].n} sorusunu bana Türkçe anlat.${mine}\n\nKısa paragraflarla, düz metin (markdown yok), günlük sözlerle anlat. Terim kullanman gerekirse hemen yanında ne demek olduğunu söyle. En fazla 220 kelime.\n1) Bu soruda neyi fark etmem gerekiyordu? Cevabı veren sözü İngilizce alıntıla.\n2) ${wrong ? 'Benim seçtiğim neden olmaz? Onu koysaydık cümle Türkçede ne demek olurdu?' : 'Öteki şıklar neden olmaz? Her biri birer cümle.'}\n3) Doğrusu neden olur?\n4) Aynı mantıkla çok basit bir örnek cümle ver.\n5) ${chat ? 'Sonra bana benzer küçük bir soru sor ve cevabımı bekle; cevabıma göre devam et.' : 'Sonunda kendimi deneyebileceğim küçük bir soru yaz; cevabını en alta ayrıca yaz.'}\n\n${q.official === false ? 'Not: verilen anahtar resmî değil. Sen farklı bir cevabın doğru olduğunu düşünüyorsan ilk satırda bunu açıkça söyle.\n\n' : ''}${q.passage ? 'METİN:\n' + q.passage + '\n\n' : ''}SORU:\n${q.s}\n\nŞIKLAR:\n${q.o.map((o, i) => 'ABCDE'[i] + ') ' + o).join('\n')}\n\nANAHTAR: ${'ABCDE'[q.a]}`;
};
// the phone app opens a chat with Claude, where the little question at the end can be answered
export const chatHref = (q, picked) => `https://claude.ai/new?q=${encodeURIComponent(promptOf(q, picked, true))}`;
export const aiBtn = (q, a, picked) => SITE && !N.ai0[q.id] ? `<a class="b2" target="_blank" rel="noopener" href="${chatHref(q, picked)}">${picked >= 0 && picked !== q.a ? 'Anlamadım: Claude’a sor' : 'Claude’a sor'}</a>` : `<button class="b2" data-a="${a}">Claude açıklasın</button>`;

export async function explain(q, box, force, picked) {
  box.hidden = false; box.innerHTML = '<p class="dim">Açıklama hazırlanıyor…</p>';
  const old = !force && await aiGet(q.id); if (old) { box.textContent = ''; const p = document.createElement('div'); p.className = 'ai'; p.textContent = old; box.append(p); return; }
  const smp = await sampler(); if (!smp) { box.innerHTML = '<p class="dim">Bu özellik, sayfa Claude hesabınla açıkken çalışır.</p>'; return; }
  const prompt = promptOf(q, picked);
  const p = document.createElement('div'); p.className = 'ai';
  try { const r = await smp(prompt, { onText: ({ text }) => { if (!p.isConnected) { box.textContent = ''; box.append(p); } p.textContent = text; } }); const t = (r.text || '').trim(); if (!t) throw 0; box.textContent = ''; p.textContent = t; box.append(p); aiPut(q.id, t); }
  catch (e) { box.innerHTML = `<p class="dim">${esc(why(e))}</p>`; }
}

// ---- dictionary
function wordAt(e) {
  let n, o; if (document.caretPositionFromPoint) { const c = document.caretPositionFromPoint(e.clientX, e.clientY); if (c) { n = c.offsetNode; o = c.offset; } } else if (document.caretRangeFromPoint) { const c = document.caretRangeFromPoint(e.clientX, e.clientY); if (c) { n = c.startContainer; o = c.startOffset; } }
  if (!n || n.nodeType !== 3) return null; const t = n.data; let a = o, b = o; const L = /[A-Za-zÀ-ÿ’']/; while (a > 0 && L.test(t[a - 1])) a--; while (b < t.length && L.test(t[b])) b++;
  const w = t.slice(a, b).replace(/^[’']+|[’']+$/g, ''); if (w.length < 2) return null;
  const r = document.createRange(); r.setStart(n, a); r.setEnd(n, b); const q = r.getBoundingClientRect(); if (e.clientX < q.left - 6 || e.clientX > q.right + 6 || e.clientY < q.top - 6 || e.clientY > q.bottom + 6) return null;
  const s = t.slice(0, a).split(/(?<=[.!?])\s/).pop() + w + t.slice(b).split(/(?<=[.!?])\s/)[0]; return { w, s: s.trim() };
}
document.addEventListener('click', e => { const z = e.target.closest('.en'); if (!z || e.target.closest('button,.hkv')) return; if (String(getSelection()).length > 1) return; const x = wordAt(e); if (x) openWord(x.w, x.s); });
let cur = null;
export async function openWord(w, ctx = '') {
  let hit = lookup(w); cur = { w: hit ? hit.w : stems(w)[0], m: hit && hit.m, x: hit && hit.x, ctx };
  draw(); if (hit) return;
  const smp = !SITE && await sampler(); if (!smp) { cur.m = ''; return draw(); }
  const me = cur; try { const v = await smp.json(`"${w}" sözcüğünün aşağıdaki cümledeki anlamını Türkçe ver. Yalnızca JSON: {"base":"sözcüğün yalın hâli, küçük harf","tr":"en çok 5 kelimelik Türkçe karşılık"}\nCümle: ${ctx.slice(0, 400)}`); if (cur !== me) return; if (v && v.tr) { me.w = String(v.base || me.w).toLowerCase().slice(0, 40); me.m = String(v.tr).slice(0, 80); N.lx[me.w] = me.m; if (Object.keys(N.lx).length > 600) delete N.lx[Object.keys(N.lx)[0]]; save(); } else me.m = ''; } catch (e) { me.m = ''; } if (cur === me && !$('#sheet').hidden) draw();
}
function draw() {
  const c = cur, on = c.x ? N.box[c.x.id] != null || N.star[c.x.id] : N.own[c.w];
  sheet(`<div class="wd"><div><h2 lang="en">${esc(c.w)}</h2><p class="m">${c.m ? esc(c.m) : c.m === '' ? 'Sözlükte bulunamadı.' : '<span class="dim">Bakılıyor…</span>'}</p>${c.x ? mineHTML(c.x.id) : ''}${partsHTML(c.w)}${SITE && c.m === '' ? `<p><a class="lnk" target="_blank" rel="noopener" href="https://tureng.com/tr/turkce-ingilizce/${encodeURIComponent(c.w)}">Tureng’de bak</a></p>` : ''}${c.x && c.x.p ? `<p class="dim">19 YDS sınavının ${c.x.p} tanesinde geçti.</p>` : ''}</div><button class="rb" data-a="say|${esc(c.w)}" aria-label="Dinle">${ic('sound')}</button></div><div class="row"><button class="b1" data-a="wadd" ${!c.m || on ? 'disabled' : ''}>${on ? 'Listende' : 'Kelimelerime ekle'}</button><button class="b2" data-a="close">Kapat</button></div>`, 'low');
}
act.wadd = () => { const c = cur; if (c.x) { N.star[c.x.id] = 1; delete N.kn[c.x.id]; N.box[c.x.id] = 0; N.due[c.x.id] = dayNo(); } else N.own[c.w] = { m: c.m, box: 0, due: dayNo(), at: Date.now() }; save(); buzz(); toast('Bugünkü tekrarına eklendi'); document.dispatchEvent(new Event('word')); act.close(); };
