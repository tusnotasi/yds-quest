# YDS Quest: proje kuralları

YDS'ye hazırlanan **tek bir kişinin** kullandığı, iPhone ana ekranından açılan, internetsiz çalışan çalışma uygulaması. Amaç sınavda **90 ve üstü** (80 soruda en az 72 doğru). Başarı ölçüsü eklenen özellik sayısı değil, kişinin doğru sayısının artması ve uygulamayı her gün severek açmasıdır.

- Telefon uygulaması: https://tusnotasi.github.io/yds-quest/ (herkese açık depo, içerik şifreli)
- Plan ve yapılanlar: [ROADMAP.md](ROADMAP.md). Kişiye özel notlar: `CLAUDE.local.md` (yalnız çalışma deposunda, yayınlanmaz)

## Kullanıcıyla konuşma

Kullanıcı yazılımcı değil. **Her zaman Türkçe, sade ve kısa** yaz; teknik terim kullanma, gerekiyorsa açıkla. Önce ne değiştiğini, sonra nerede bulunduğunu, sonra bilmesi gerekenleri söyle. Denenmemiş bir şeyi denenmiş gibi anlatma: testler bilgisayarda yapılır, gerçek iPhone'da yapılmaz.

## “İyileştirip geliştirmeye devam et” dendiğinde

Kullanıcının kalıcı talimatı (kısa bir “devam et” de bunu anlatır):

1. Yalnızca mevcut hataları düzeltmekle yetinme. Yaratıcı düşün, yeni özellikler geliştir ve uygulamanın potansiyelini artır.
2. Kendini küçük değişikliklerle sınırlandırma. Gerçekten faydalı olacaksa kapsamlı mimari, işlevsel ve görsel değişiklikler gerçekleştir.
3. Kullanıcının henüz düşünmediği ancak faydalanabileceği yenilikleri keşfet ve uygula.
4. Uygulamayı sıradan bir yazılım değil, kendi alanında profesyonel ve üstün nitelikli bir ürün haline getirmeyi hedefle.
5. Kullanıcı deneyimini, otomasyonu, performansı, güvenliği, doğruluğu ve tasarım kalitesini birlikte geliştir.
6. Önceki geliştirmeleri dikkate al; aynı işleri tekrar ederek kullanım hakkını tüketme.
7. Anlamlı fayda sağlamayan kod değişikliklerinden ve gereksiz karmaşıklıktan kaçın.
8. Kapsamlı değişikliklerden çekinme ancak çalışan özellikleri ve mevcut kullanıcı verilerini koru. Gerektiğinde geri dönüş noktası oluştur.
9. Veri kaybı, ek ücret, önemli güvenlik riski veya geri döndürülemez işlem söz konusu olmadıkça sürekli onay istemeden inisiyatif al.
10. Yaptığın geliştirmeleri test et, sonuçlarını doğrula ve mümkün olduğunda tespit ettiğin hataları kendiliğinden gider.
11. Projeye uygun bir gelişim yol haritası oluştur ve ROADMAP.md dosyasında güncel tut.
12. Token tüketiminde verimli ol ancak tasarruf etmek uğruna önemli analizlerden, yeniliklerden ve kalite kontrollerinden vazgeçme.
13. Her geliştirme turunun sonunda gerçekleştirilen iyileştirmeleri, test sonuçlarını ve sonraki geliştirme fırsatlarını kısaca bildir.

Amaç yalnızca verilen komutları yerine getirmek değil, uygulamayı proaktif olarak geliştirmek ve ulaşabileceği en yüksek kalite seviyesine taşımaktır.

### Bu projede bir tur

1. **Oku:** ROADMAP.md, son 10 commit, kullanıcının son geri bildirimi. Orada yapılmış ya da vazgeçilmiş görünen işi yeniden yapma.
2. **Seç:** Tek, büyük ve faydası açık bir iş. Ölçüt sırası: kaç doğru kazandırır, her gün kaç kez kullanılır, neyi riske atar. Üç tur üst üste aynı türden iş (yalnız içerik, yalnız görünüm) yapma. Kullanıcı durumunu ya da takıldığı yeri yazdıysa o önceliklidir.
3. **Ölç:** “İyi görünüyor” yetmez. Değişiklikten önce ve sonra say, fotoğrafla, dene.
4. **Yap:** Temiz bir commit'ten başla. Büyük değişiklikte `git tag once-<konu>` koy.
5. **Dene:** Yeni davranış için `tools/pNN.js` yaz, sonra bütün testleri çalıştır. Ekranı fotoğrafta gözünle gör.
6. **Yayınla:** `tools/deploy.sh`, ardından varsa özel artifact kopyasını güncelle.
7. **Yaz:** ROADMAP.md'yi güncelle (yapılan, vazgeçilen, sıradaki). Kısa Türkçe rapor ver.

**Önce sor:** ilerleme verisini silebilecek ya da biçimini bozacak değişiklik, içerik anahtarını değiştirmek, ücretli hizmet, yeni hesap ya da depo, bir şeyi başkalarına görünür yapmak, silinince geri gelmeyen her şey.

## Değişmez kurallar

- **İlerleme kutsaldır.** Tek kopyası telefondadır. `yds2:state` alanlarını silme, yeniden adlandırma. Yeni alan `store.js` içindeki `blank()`e eklenir, `merge()` onu bilmelidir (liste ve tablo alanları `tools/birlestir.mjs` içine de yazılır), eski kayıt yeni kodla açılmalıdır. Kullanıcıya yedek almadan ana ekran simgesini silmesini asla söyleme: simge silinince ilerleme de silinir.
- **Yapılan çalışma görünür olmalı.** Kayıt tutulsa bile kullanıcı göremiyorsa “kaydetmemiş” sanır: aynı iş geri geldiğinde geçmişini söyle, neden geldiğini yaz.
- **Yarıda bırakılan çalışma görünür.** Uygulama her an kapatılabilir: her cevap hemen kaydedilir, plan ve sayfalar yapılanı düşerek gösterir, aynı işe dönünce kaldığı yerden sürer. Plan yazıları veya parçaları değişirse `PLANV` yükseltilir. **Yeni bir tur türü eklersen** her cevapta yerini `half.js` ile sakla (yalnız plan sayacı yetmez), aynı girişten dönünce kaldığı yerden aç ve `tools/p79.js` içine ekle. Süreli oyunlar (45-90 sn) bunun dışındadır.
- **İçerik anahtarı değişmez.** Telefondaki uygulama aynı anahtarla açılır; değişirse kullanıcı kendi içeriğine giremez. `build-site.js` bu yüzden anahtar yoksa durur.
- **Yayına yalnız özgün içerik girer.** Başkasına ait sınav metni ne uygulamaya ne depoya konur. `tools/overlap.js` altı kelimelik ortaklığı yakalar, `tools/scan.js` yayındaki bütün metinleri tarar (beklenen: “marked as past paper 0”).
- **Kişisel bilgi yayınlanmaz:** ad, e-posta, puanlar, ilerleme, anahtar. Kodda, commit mesajında, bu dosyada ve dış isteklerde de geçmez. `deploy.sh` denetler ve bulursa durur.
- **Başlanmış deneme değişmez.** Denemelerin soruları değişirse eski hâli saklanır (`was`, `v` alanları), çünkü eski sonuçlar eski sorularla gösterilir.
- **Eski yanlış bir kez doğrulanınca kardeşiyle sorulur** (`twinOf`, `settleTwin`): aynı bölüm ve konu (`u`), hiç görülmemiş, denemeye ayrılmamış. Kardeşi olmayan bölümlerde sorunun kendisi döner.
- **İkinci şans yalnız öğretir.** Alıştırmada ilk yanlışta cevap saklanır (`yds2:ikinci`, Ayarlar’dan kapanır); tahmin, yanlış listesi ve istatistik **ilk cevaba** göre tutulur. Tanışma turunda, süreli turda ve denemede yoktur. Testler bunu kapalı açar (`phone.js`); denemek için `{ikinci:1}`.
- **Sayılar dürüst olmalı.** Tahmini puan hata payıyla birlikte gösterilir; küçük fark başarı ya da düşüş diye sunulmaz; kaydedilmemiş veri uydurulmaz.
- Commit mesajları İngilizce, tek satır, ne değiştiğini söyler. Kullanıcı istemedikçe pull request açma. Commit, kod ve depoya model adı yazma.

## İki depo

| | Çalışma deposu (`yds/`) | Herkese açık depo (`yds-quest/`) |
|---|---|---|
| İçinde | bütün kaynak: soru metinleri, testler, araçlar | derlenmiş uygulama + `src/` altında uygulama kodu |
| Uzak kopya | özel GitHub deposu (`yds-quest-kaynak`), `sakla.sh` gönderir | GitHub, GitHub Pages |
| Görünürlük | **hep özel kalır** | herkese açık |
| Elle değiştirilir mi | evet | **hayır**, `deploy.sh` yazar (README.md hariç) |

**Yeni bir oturumda** iki depoyu yan yana indir (`yds/` ve `yds-quest/`), sonra `cd work && npm ci`. Gizli anahtar hiçbir depoda durmaz: kullanıcıdan proje yedeğindeki `saved-data/` klasörünü ya da uygulamadaki aktarım kodunu iste (`node tools/kur.mjs <dosya>`). Testlerin beklediği örnek ilerleme kaydı yalnız yedektedir.

**Yalnız herkese açık depo varsa:** kod `src/app` içinde değiştirilebilir ve anahtarsız derlenir. İçerik değiştirilemez, testler yoktur.
```
cd src && npm i --no-save esbuild@0.28.2 @fontsource-variable/hanken-grotesk@6.0.0 @fontsource-variable/source-serif-4@6.0.0
node tools/build-site.js --kod        # çıktı src/site/, içerik (c/) yayındakiyle aynı kalır
```
Çıktıyı köke kopyala; `src/site` ve `src/node_modules` commit edilmez.

## Komutlar (çalışma deposu)

```
node tools/build-bank.js                 # tools/ içindeki metinlerden app/data
node tools/build-site.js                 # app + app/data -> site/ (şifreli içerik, çevrimdışı)
tools/test.sh 1 ; tools/test.sh 2 ; tools/test.sh 3   # üç parça, yan yana çalıştırılabilir
tools/test.sh ad p46,p53                 # yalnız adı verilenler
node tools/gez.js <tohum> [light|dark] [new|later]   # rastgele gezinti: hata, takılan ekran, taşma; büyük eklemelerden sonra birkaç tohumla
node tools/sigar.js [dilim] [kaç] - [2]   # gerekçeli her soruyu yanlış cevaplar, neden tek ekrana sığıyor mu; 2 = ikinci şans açık; uzun açıklama yazınca 6 dilim yan yana
node tools/scan.js | head -1             # yayındaki bütün metinlerin taraması
tools/deploy.sh "What changed"           # derle, gizlilik denetimi, yayınla, bittiğini bekle
tools/sakla.sh                           # özel depoya gönder (deploy.sh sonunda kendisi çağırır)
tools/yedek.sh                           # tam proje yedeği (özel); büyük turlardan sonra kullanıcıya gönder
```
Testler `site/` çıktısını dener: **önce derle.** Safari motoru denetimleri (`wk`, `wk2`) için önce `apt-get install -y webkit2gtk-driver xvfb`; yoksa düşerler. Tek test 58 saniyede biter, bitmiyorsa böl. Süreyi aşan test tek başına bir kez yinelenir; gerçek hata yinelenmez. Geri dönüş: herkese açık depoda `git revert <commit>` ve push; telefon sonraki açılışta eski sürümü alır.

## Mimari

Çerçevesiz ES modülleri, tek CSS dosyası. Derleme her şeyi tek `index.html` içine koyar; içerik gzip + AES-GCM ile `c/*.bin` olur; anahtar aktarım koduyla gelir. Çevrimdışı parça (`site-src/sw.js`) önce önbellekten açar; her dosyanın özeti listededir, güncellemede yalnız değişen iner ve özeti tutmayan yayın kurulmaz. Yeni sürüm dokunulmamış uygulamada hemen, kullanılan uygulamada “Yenile” çubuğuyla gelir (`boot.js`).

| Modül | Görevi |
|---|---|
| `store.js` | durum, kayıt, IndexedDB yedeği, iki cihazı birleştirme (`merge`), cevap kaydı |
| `data.js` | bölümler (`SEC`, hedef süreler), soru seçimi (`draw`, `drawTopic`), kişiye göre zorluk (`levels`, `mixOf`), tahmin (`estimate`, `ease`; en az 3 tam denemeden sonra `calibration` ile kişinin kendi sonuçlarına kaydırılır, deneme başında ham tahmin `g0` olarak saklanır; değiştirirsen `kalib.mjs`), kelime aralıkları (`grade`, `STEP`) |
| `spots.js` / `map.js` | sınavın 42 noktası, ağırlıkları, kişiye göre soru seçimi, günün bölümleri (`daySections`) / harita sayfası |
| `main.js` | sayfalar ve yönlendirme (`route`, `shell`, `hd`), günlük plan (`plan`), ayarlar. Son düzlük (`data.js` `stretch`): 14 gün kala yeni kelime yarıya, sınav haftasında sıfır ve yeni ders yok, son 3 gün hafif plan; Bugün’de ne değiştiği yazar (`STRETCH`, `p99`) |
| `quiz.js` / `exam.js` | alıştırma turu, okuma sayfası, açıklamalar / 80 soruluk deneme. Yarıda kalan deneme Bugün’de görünür (`openMocks`); tam deneme bitirilen gün yalnız kelime zorunlu kalır (`satToday`, `p104`) |
| `koc.js` | deneme koçu: süre uyarısı, tempo şeridi, sonuçta zaman haritası |
| `cumle.js` | okuma metnini cümle cümle Türkçesiyle açan sayfa (çeviriler `tools/ceviri/`) ve zor cümlelerin yeniden sorulması (`dk` içinde `c:` kimlikleri) |
| `kanit.js` | Kanıt avı: paragrafta cevabı veren cümleyi bulma (kanıt, açıklamadaki tırnaklı alıntıdan) |
| `vmap.js` | kelime haritası: sık kelimelerin nokta haritası (Kelime sayfası, tarama ve ayıklama sonu) |
| `climb.js` | bugünün planı dağa tırmanış olarak (Bugün sayfası ve tur sonu) |
| `ders.js` | kısa dersler, sırayla üç tür: gramer (tahmin, kural, cümle kurma), paragraf bağları (neyi gösteriyor, hangisi devam eder, sıralama) ve kelime parçaları; aralıklı tekrar (`dr`, `drh`; içerik `tools/dersler.json`, `tools/akis.json`, `tools/parcalar.json`) |
| `sinavlar.js` / `takvim.js` | sınav ve başvuru tarihleri (tek yer; derleme `yds-takvimi.ics` yazar) / Bugün uyarısı ve takvim sayfası (`bv`). Tarih uydurma: kaynağı ve bakıldığı günü yaz |
| `hikaye.js` | bölüm bölüm hikâye: işaretli kelimeler, paragraf Türkçesi, sesli okuma, bölüm sonu yoklaması (`hk`; içerik `tools/hikaye.txt`) |
| `yapi.js` / `fark.js` / `terim.js` | fiil yapısını biçiminden tanıma ve “ne zaman? kim yapıyor?” gerekçesi / yanlışta “Fark ne?” ve “İkisi arasında” turu (`cp`) / dokunulan gramer terimleri. Yapı tanınmıyorsa ya da cümle gerçek dışıysa (if, wish, high time), boşluktan önce modal/to varsa, tek kelime hem V2 hem V3 olabiliyorsa **hiçbir şey söyleme** (`shaky`, `lone`) |
| `adim.js` | adım adım gramer: ipucu sözüne dokun, “ne zaman / kim yapıyor” de, boşluğu doldur; her yanlış şıkkın nedeni elle yazılı (`ad`; içerik `tools/adim.json`, konu başına 12 cümle, turda 6). Kaçan sınav sorusundan konuya kestirme (`adimFor`) |
| `sema.js` | gramer şemaları (zaman çizgisi, kim yapıyor, if, bağlaç tablosu…): adım adım derslerin girişinde, “Kuralı hatırlat”ta ve gramer konusu sayfalarında. Yeni derse şema da çizilir (`p109`). Yanlış cevapta “Resmi gör” sorunun yerini işaretler (`spot`): emin değilse düğme hiç çıkmaz (`p110`). Cümle tamamlamada `link` yazılı bağlacı okur: ikinci şans ipucu ve iki yarı resmi (`p111`); tek anlamlı olmayan söz (since, as, while) okunmaz |
| `yol.js` | paragraf adım adım: cevabın cümlesine dokun, iki yanlışı ele (her biri tuzağını söyler), sonra seç (`yl`, `tq`). Yalnız bankada elle yazılı olanı söyler: tırnaklı alıntı, tuzak (`z`) ya da not (`n`), cümle çevirisi. Normal paragraf sorusunda da tuzağın sade anlamı ve cevap cümlesinin Türkçesi buradan gelir (`readingHelp`) |
| `klinik.js` | kelime kliniği: en alt basamakta kalan kelimelerden 5’i; tanı, kendi ipucunu yaz, anlamından seç, harflerden kur (`mn` ipucu, `lp` geri düşme sayısı) |
| `yanlis.js` | yanlışların kuralları: bir kez kaçırılan dilbilgisi, cloze, cümle tamamlama ve kelime soruları konu konu, boşluk açık; dokununca doğru yerine oturur, sade neden ve bir kez seçilen şık görünür. Puan ve kayıt yok, hepsi `N.ev` ile `N.cp`’den okunur. Çalış sayfasından, haritadaki nokta penceresinden ve sınav haftasında açılır |
| `gun.js` | sınav sabahı ana sayfa (plan yok: yanına alacakların, salondaki kurallar, dakika planı; e-YDS’de cevap kâğıdı maddesi yok) ve sınavdan sonrası (sonuç günü, sıradaki hedef) |
| `half.js` | yarım kalan turlar (`yds2:half`): her tür için bir kayıt; “Yarım kalanlar” kutusu buradan okur |
| `parca.js` | kelimeyi ön ek, kök, son ek olarak gösteren bloklar (ders, kelime kartı, sözlük penceresi) |
| `buz.js` | buz tırmanışı oyunu (kelime, 3 anlam, ipler, rekor `rec.c`) |
| `zirve.js` | uzun tırmanış: cevaplar metre, dokuz gerçek dağ, uçan metreler, zirve kutlaması (hepsi `N.days`’ten okunur) |
| `tanisma.js` | geçmişi olmayan kişiye 4 adımlık tanışma turu |
| `baglac.js` | bağlaç tablosu, iki adımlı tur, kart penceresi (içerik `tools/baglac.txt`). Yeni ya da günü gelen bağlaç varken günün 3 dakikalık zorunlu turu budur, kalıp kartları “İstersen”e geçer (`p103`); sınav haftasında yalnız görülmüşler |
| `words.js` / `drill.js` / `game.js` | kelime tekrarı (her kart geçmişini söyler: `wh`; üst üste bilinemeyen kelime sorulmadan önce yeniden gösterilir; sıra karışır; tur sonunda basamak çıkanlar, Bugün’de son 7 günün kazancı `up`) / sekiz kart türü ve defter testi / eşleştirme |
| `notes.js`, `weekly.js`, `medal.js`, `books.js`, `ask.js` | defter, haftalık özet, rozetler, kitaplık, sözlük penceresi |
| `ui.js`, `art.js`, `carry.js` | ortak parçalar ve hareketler / çizimler / aktarım kodu |

Düğmeler `data-a="ad|değer"` ile çalışır, karşılığı `act.ad`. Bölüm rengi `body.dataset.sec` ve `[data-sec]` ile gelir, kullanıcının rengi `data-renk`.

## İçerik ölçütleri

- **Kelime seviyesi:** kullanıcı orta kelimelerin neredeyse hepsini biliyor; yeni kelime, tarama ve oyunlar varsayılan olarak yalnız ileri (3) kelimelerden gelir (`N.wl`). `tools/words-ileri.txt` akademik çekirdek (öne alınır), `tools/words-orta.txt` sınavda seyrek olduğu için zor görünen kolaylar. Yeni kelime `tools/words-new.txt` sonuna eklenir (satır numarası kimliktir), sınıfı `words-pos.txt`’ye.
- Kaynak: `tools/pool/<harf>-*.txt`. İlk şık doğrudur, 5 şık, `=` satırı Türkçe açıklama: cevabı **cümledeki hangi ipucunun** verdiğini söyler. Yeni harf `build-bank.js` ve `data.js` içindeki kalıplara eklenir.
- Uzunluk gerçek sınavdaki gibi. Doğru şık en uzun şık olmamalı (şans oranı beşte bir).
- Yazdıktan sonra `node work/blindpool.js <harf> <bölüm>` ile **anahtarsız çöz**, anahtarla karşılaştır. İkinci bir şık savunulabiliyorsa değiştir.
- `tools/cover2.mjs`: dokunulan her kelimenin sözlükte karşılığı olmalı (`tools/dict-extra.txt`).
- Her sorunun ne sorduğu `u` alanındadır; `tools/units.mjs` derlemede kendiliğinden yazar. Yeni konu seçerken önce `node tools/units.mjs weights` ile sınavdaki ağırlığa bak.
- Bankadan kurulan denemeler `tools/papers.json` içindedir ve **değişmez**; oradaki soruyu silme ya da emekli etme. Ayrılan soruda `m` (deneme numarası) vardır; soru seçen her yeni kod `held()` süzgecini kullanmalı, yoksa deneme sorusu çalışmada görünür.
- “Zor”, gerçek sınavın düzeyidir. Tahmine ya da zorluk seçimine dokunursan `zorluk.mjs`, `estsim.mjs` ve `plan.mjs` benzetimlerini önce ve sonra karşılaştır.
- `tools/baglac.txt` içine cümle eklerken her cümleyi sunulabilecek **bütün** yanlışlarla oku; uyabileceği bağlacı `!` satırına, güvenli tuzağı `+` satırına yaz.
- Paragraf açıklamasında metinden tırnak içinde birebir alıntı ver (bir ya da iki cümleyi gösterecek kadar): Kanıt avı ve “Metinde göster” bunu kullanır.
- Paragraf sorusu “adım adım” yürünebilsin diye: açıklamada metinden tırnaklı alıntı ve **dört yanlışın her biri** için tuzak kodu ya da not olmalı.
- Cevabı gösterilerek çözdürülen soru sonradan “ilk kez bildi” sayılmaz (`tq`): yeni bir öğretme ekranı soru tüketiyorsa bunu yaz.
- Uzun okuma metni eklersen `tools/ceviri/` altına her cümleye bir Türkçe satır yaz; bölme kuralı `tools/split.js` (uygulamadaki kopyası `cumle.js`), sayı tutmazsa derleme durur.
- `tools/dersler.json` (kısa dersler): `vs` cümlelerinden yalnız biri doğru olmalı; `kur` içindeki fazla parçayla ikinci bir doğru cümle kurulamamalı, aynı parçalarla kurulabilen her doğru sıralama listeye yazılmalı.
- `tools/akis.json` (paragraf bağları): her soruda ilk şık doğrudur ve tek savunulabilir olmalı; `sira` cümlelerinin yalnız bir mantıklı sırası olmalı (her cümle öncekine bir sözle tutunsun). Bağlayıcı sözler `**` içinde.
- `tools/adim.json` (adım adım gramer): ilk şık doğrudur, dört şık, yalnız biri savunulabilir; her yanlışın kendi nedeni yazılır; ipucu sözleri cümlede aynen geçer. Açıklama günlük sözle. **Yanlışların neden yanlış olduğu yetmez: doğrunun neden doğru olduğu da yazar; yalnız Türkçe çeviri gerekçe değildir** (kullanıcı “neden is spoken” diye sordu).
- `tools/hikaye.txt`: her satır `İngilizce cümle|Türkçesi`; öğretilecek kelime `{metindeki biçim:kelime}` (kelime `words.json` içinde olmalı, derleme denetler). Metin özgündür; her bölümde en az 10 kelime, sorular metinden cevaplanır. Yeni kelime sözlükte yoksa `dict-extra.txt`.
- `tools/parcalar.json`: `[kelime, parçalar, harfi harfine anlam]`; parçalar birleşince kelimeyi aynen vermeli (test denetler), kelime `words.json` içinde olmalı. Kök bilgisi gerçek olmalı: emin değilsen kelimeyi koyma. Aynı yazılıp farklı anlama gelen parça `~` ile ayrılır (`in~` değil, `in` içine).
- `tools/karisan.txt` (benzer kelimeler): yanlış seçenek cümleye dil bilgisiyle ya da anlamca açıkça uymamalı; iki kullanımı örtüşen çiftleri (historic/historical gibi) koyma.
- Claude’a giden hazır mesaj (`ask.js`) kişi hakkında puan, ad, hedef taşımaz; yalnız öğrenme biçimini (terimsiz anlat) ve seçtiği şıkkı söyler.
- Zor dilbilgisi, cloze ve cümle tamamlama sorularının sade gerekçesi `tools/neden/*.txt` içindedir: `@kimlik`, `+ doğrunun sade nedeni`, sonra her yanlış için `şık | neden olmaz`. Şık sözüyle (uzunsa ilk sözleri ve `…` ile) eşleşir; şık değişirse ya da biri eksikse derleme durur. Bu üç bölümde yeni zor soru eklerken bunu da yaz (`p96` denetler). **Not doğru şıkkı anmaz** (ikinci şansta cevaptan önce görünür; `yapi.js` `gives`). Denemeye ayrılmış (`m`) sorunun şıkkı değişmez; tartışmalıysa notta dürüstçe söyle. Sıradaki boşluk: orta ve kolay sorular, çeviri, yakın anlam (yalnız kullanıcı isterse). Not yazarken yanlış şık cümleyi gerçekten bozmuyorsa (not “zayıf kalır” diyorsa) şıkkı değiştir.
- Açıklamada “ikinci şık, son şık” yazma: şıklar karışır. Şıkkı sözüyle an (`build-bank.js` durdurur).
- Zorluk sınırları `tools/cuts.json`, sözcük sıklığı `tools/freq.json` içinde sabittir; yeni soru eskilerin ve kelimelerin düzeyini kaydırmaz. İkisini de silme.

## Tasarım ölçütleri

- Ana cihaz iPhone 16 Pro Max (440×956), tek elle kullanım. Cevaptan sonra önemli her şey **tek ekranda** kalır.
- Yazı karşıtlığı en az 4,5; dokunma alanı en az 36 piksel; açık ve koyu temada, altı renkte. `p49.js` ölçer.
- Bugün sayfasında plan listesi **ilk ekranda** görünür: dağ, hafta ve henüz açılmamış başvuru uyarısı listeden sonra gelir (`p105`).
- Bugünün planında liste yalnız zorunlu işlerdir; isteğe bağlılar “İstersen” kutularına gider. Her yeni özellik plana bir satır eklemesin.
- Hareket kısa olur, dokunmayı bekletmez, “hareketi azalt” ayarına uyar.
- **Açıklama terimle başlamaz:** önce günlük sözle (ne zaman, kim yapıyor), terim küçük yazıyla ardından. Kullanıcı gramerde zorlandığını ve çözüm metinlerini anlamadığını söyledi.
- Metinler Türkçe, sade, suçlamayan. Rakam varsa neyin rakamı olduğu yazar.

## Öğrenilmiş dersler

- Sınıf adı eklemeden önce `app.css` içinde ara; kısa adlar birkaç kez çakıştı (`tr`, `hw`, `hs`). Yeni özellikte her sınıfa o özelliğin ön ekini ver (`hk…`, `ls…`).
- Fotoğrafa bakmadan “tamam” deme: taşan düğme, kaybolan renk gibi hatalar yalnız fotoğrafta göründü.
- Testi yeşile çevirmek için gevşetme. Önce hatanın uygulamada mı testte mi olduğunu bul.
- WebKit (`webkit.js`, ders ekranları `webkit2.js`) Chromium'dan farklı taşar; ikisi de geçmeli.
- Çalışamayan bir denetim “geçti” sayılmamalı: WebKit testleri sürücü yokken sessizce geçmişti. Yeni test hata yakaladığında `FAIL` yazsın.
- Sayfaya satır içi `onclick=`, `eval`, dış adresli görsel ya da istek ekleme: güvenlik kuralı engeller (`p100`).
- Ders içeriğini değiştirirken telefonda yarıda kalmış ders olabilir: kaydedilen adım yeni içerikte yoksa ders baştan başlar (`holds`).
- Kelime seçimini değiştirmeden önce `tools/kelimesim.mjs` ile ölç. Akla yatan “aynı anda az kelime” fikri benzetimde şimdiki sıralamadan kötü çıktı: son 7 günde çalışılanlar zaten önde.
- Sayfa sekmeleri yeniden çizilirken rengi `hue()` korur; sayfa işlevini doğrudan çağırmak yetmeyebilir.
- `git checkout <dosya>` kaydedilmemiş işi siler. Denemeden önce commit et.
- Ana ekrana ekleme: Claude sayfası değil uygulamanın adresi eklenir ve “Web Uygulaması Olarak Aç” açık olur. Simge dosyalarının eski adlarını kaldırma (`build-site.js`), telefon eski sayfayı hatırlayabilir.
