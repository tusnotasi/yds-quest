# YDS Quest yol haritası

Son güncelleme: 30.12.2026. Kurallar: [CLAUDE.md](CLAUDE.md). Her tur sonunda burası güncellenir: biten “Yapıldı”ya, vazgeçilen “Vazgeçildi”ye geçer.

## Hedef

Sınavda en az 72 doğru. Her iş şu soruyla tartılır: **bu, kaç doğru kazandırır ve her gün kullanılır mı?**

## Bugünkü durum (ölçüldü)

| | |
|---|---|
| Alıştırma sorusu | 3.090; 1.016'sı gerçek sınav uzunluğunda, 333'ü yeni denemelere ayrıldı |
| Tam deneme | 10 (80'er soru; 7-10 bankadan kurulu), ayrıca her seferinde değişen mini deneme |
| Kelime / kart | 3.485 kelime; 7 türde 605 kart |
| Okuma metni | 60 uzun metin |
| Açılış | 0,56 sn (işlemci 4 kat yavaşlatılmış bilgisayarda), cevap 25-50 ms |
| Test | 135 otomatik koşu, hepsi geçiyor |
| Kod | 18 modül, 280 KB; en büyüğü `main.js` 86 KB |

**Güçlü yanlar:** içerik geniş ve açıklamalı, günlük plan kendini kuruyor, internetsiz çalışıyor, hızlı, görünüm tutarlı.

**Zayıf yanlar:** beş küçük bölümde (Diyalog, Yakın anlam, Paragraf tamamlama, Akışı bozan, Çeviri) sınav düzeyinde soru 13 haftaya yetmiyor; harita ilk 40 cevaba kadar boş; bütün içeriği yazan ve denetleyen aynı.

## Riskler

1. **Gizli anahtar iki yerde:** kullanıcının telefonunda ve proje yedeğinde. İkisi birden kaybolursa yeni anahtarla yeniden kurulum gerekir. (Kaynakların uzak kopyası olmaması 27.12'de özel depoyla çözüldü.)
2. **İlerleme yalnız telefonda.** Haftalık yedek hatırlatması var, alınıp alınmadığı kullanıcıya bağlı.
3. **İçerik denetimi bağımsız değil.** Anahtarsız çözme yöntemi hataları azaltıyor ama yazanla çözen aynı.
4. **Gerçek iPhone'da deneme yok.** Ses, titreşim, ana ekran davranışı yalnız kullanıcının sözüyle doğrulanıyor.

## Bilinen sınır

Zayıflık haritası iki haftalık cevapla, yaklaşık beş durumdan birinde asıl zayıf noktaların çoğunu henüz gösteremiyor (benzetim, `plan.mjs`); nokta başına cevap azlığından. Deneme sonuçlarını haritaya daha ağır katmak denenebilir.

## Sıradaki (öncelik sırasıyla)

### 1. Tahmini kendi denemeleriyle düzeltme
Deneme başlarken tahmin saklanıyor (`g`), sonuçta “Tahmin tuttu mu” yazıyor (27.12). Düzeltme henüz yok: en az 3 deneme birikince ortalama sapmaya bak, tahmini ona göre kaydır.
*Bitti sayılır:* benzetimde ortalama sapma küçülür; tek denemeyle tahmin oynamaz.

### 2. Son iki hafta programı
Şu an yalnız son hafta için ayrı davranış var. 14 gün kala yeni kelimeyi azaltan, denemeleri sınav saatine alan, son üç günü hafifleten bir takvim.

## Sonraki içerik

Neye soru yazılacağını sınavdaki ağırlık belirler (`node tools/units.mjs weights`, 2019 ve sonrası 13 sınav): **bağlaç bilgisi yaklaşık 19 soruya dokunur** (cümle tamamlama 9,7; dilbilgisi 4,9; cloze 3,9). Edat 4, fiil biçimi 5. Devrik yapı, wish, isim cümleciği, özne-fiil uyumu, miktar tek başına neredeyse hiç sorulmuyor; bunlara yeni soru yazma.

- **Bağlaç tablosunda sırada:** bağlaç ağırlıklı cloze parçaları; tablodaki ilk 10 gerçek geri bildirime göre cümle zorluğu.
- **Önce Yakın anlam** (sınav uzunluğunda 22 kaldı, benzetimde en erken biten bölüm), sonra bağlaç ağırlıklı cloze, Diyalog ve Paragraf tamamlama.
- Gerçek sınav soruları bizim ölçekte %88-100 “zor” (Paragraf %68). Yeni soru yazarken hedef “zor”; kolay ve orta soru yeterince var.
- Yeni deneme kurmak için: `node tools/papers.mjs pick 21 22`. Bölüm başına en az 10 soru, 5 metin ve 2 cloze yazılmadan yapma; çalışma havuzu daralır.
- “Zor” düzeyde çalışmaya kalan en az: Diyalog 30, Paragraf tamamlama 32, Akışı bozan 33, Yakın anlam 34. **30'un altına inmesin**, yoksa “30 zor soru” isteği eksik gelir (`count.mjs` yakalar).
- Cloze: 16 uzun metin. 10 metin daha.
- “Başka sözle” ikinci seri: daha uzun cümleler. “Cümlenin iskeleti” ikinci seri: iç içe üç yan cümle.

## Teknik

- `main.js`: sayfaları ayrı modüllere böl (Bugün, Çalış, Gelişim, Ayarlar). Yalnız o sayfada iş yapılırken, davranışı değiştirmeden.
- İçerik güvenlik kuralı (CSP) ekle; dışarıya istek gitmediğini testle kanıtla.
- Testleri özel depoda her gönderimde çalıştır. Önce örnek ilerleme kaydını kişisel olmayan yapay bir kayıtla değiştirmek gerekir.

## Fikir havuzu

- iPhone Takvimi'ne günlük çalışma hatırlatması (sunucu gerektirmez).
- Sınav provası: gerçek sınav saatinde, uyarı ve mola olmadan, kâğıt üstünde kodlama alıştırmasıyla.
- Okunan metinden kendi kelime sınavı.
- Aynı yanlışı üçüncü kez yapınca o kalıptan mini ders.

## Yapıldı (özet; ayrıntı commit geçmişinde)

- **Açıklamaların denetimi (30.12):** 454 sorunun her biri telefonda yanlış cevaplanıp ölçüldü (`tools/sigar.js`, ikinci şans açık ve kapalı): nedenler her durumda ekranda. Bulunanlar: 26 yeni not ve 16 eski not doğru şıkkı ağzından kaçırıyordu (ikinci şansı boşa çıkarıyordu); yeniler yeniden yazıldı, böyle bir not artık cevap açılmadan gösterilmiyor. “Cevabı göster” düğmesi alt çizginin altında kalabiliyordu, yukarı alındı. **Açık:** `p64` yoğun makinede arada bir takılıyor (tur sonu sayfası 43 piksel aşağıdan açılıyor); tek başına 5/5 geçiyor.
- **Her yanlışın nedeni, zor cloze (30.12):** 205 zor boşluğun tamamına doğrunun sade gerekçesi ve dört yanlışın nedeni (kelime boşluklarında kelimenin anlamıyla). Yazarken ikinci şıkkın da savunulabildiği dört boşluk düzeltildi; denemeye ayrılmış ikisinde (`over`, `slowing down`) şık değiştirilmedi, not dürüstçe söylüyor. Ayrıca paragraf adım adımda elenen iki şık üstte kalınca seçilecek üç şık ekran dışına düşüyordu; sayfa artık kendiliğinden yukarı kayıyor. **Açık iş:** bağımsız denetim yok, etkisi ölçülmedi; kullanıcıdan “anlaşılıyor mu” geri bildirimi henüz gelmedi. İki içerik turu art arda yapıldı: sıradaki tur başka türden olsun.
- **Her yanlışın nedeni, zor dilbilgisi (30.12):** 249 zor dilbilgisi sorusunun 996 yanlış şıkkından 948’inde “bu neden olmaz” yoktu; kullanıcının “neden o değil de bu” şikâyetinin karşılığı buydu. Hepsine yazıldı (`tools/neden/`), ayrıca doğrunun günlük sözle gerekçesi; eski terimli açıklama altında küçük yazıyla. Yanlışta seçilenin nedeni şıkkın altında, ötekiler “Öteki şıklar neden olmaz?” ile. Bir çift savunulabilir şık düzeltildi (`g164`). Ayrıca: günü gelmemiş orta kelime doğru bilinince 3 hafta uzağa atlıyordu, düzeltildi. **Açık iş:** notları yazan ve denetleyen aynı, bağımsız denetimden geçmedi; etkisi ölçülmedi. **Sıradaki aynı tür:** zor cloze (205 soruda 771 yanlış) ve zor cümle tamamlama (155 soruda 578).
- **Temel:** ayrı dosyalara bölünmüş yeni uygulama, şifreli ve internetsiz telefon sürümü, aktarım kodu, yedek, iki cihazı birleştirme.
- **İçerik:** 10 tam deneme, 60 uzun metin, on bölümde sınav uzunluğunda sorular, zor sorular, 41 bağlaçlı cümle tamamlama, 34 zor akışı bozan, diyalog ve paragraf tamamlama, az sorulu gramer konuları, sözlük boşlukları.
- **Zayıflık haritası (27.12):** sınav 42 noktaya bölündü, her noktanın ağırlığı gerçek sınavlardan ölçüldü. Kutulu harita, dört ana beceri, nokta ayrıntısı, “Tam bana göre 10 soru”, tur sonunda önce/sonra, günlük plana bağlantı. Zayıf yeri önceden bilinen yapay öğrencide 30 gün, 24 ayrı şansla benzetildi: üç ölçütün her biri yalnız bir kez saptı; hiçbir bölüm unutulmadı.
- **Yakın anlam ve cloze (28.12):** 30 yakın anlamlı cümle, 8 cloze metni (40 soru).
- **Sıfırdan başlama (28.12):** kullanıcı uygulamayı sıfırdan kullanmak istedi. İlk kurulumda kod yapıştırınca “İlerlememi getir / Sıfırdan başla”; Ayarlar → Yedek altında “Sıfırdan başla”. Sınav tarihi, hedef, süre, görünüm kalır; eski ilerlemenin kopyası `yds2:once` ayarında, “Eski ilerlememi geri getir” ile döner.
- **Tanışma turu zor düzeyde (28.12):** yeni sorulardan sonra tur bazen 40 sorunun yalnız 25’ini zor seçiyordu (sınır 24; testte görüldü). Metinsiz bölümlerde ve metinlerde zor olanlar öne alınıyor: altı ölçümde 31-36.
- **Sağlamlık ve “Claude’a sor” (30.12):** 11 rastgele gezinti (~5.000 dokunuş; boş kayıtla ve 40 gün sonrasıyla da, `tools/gez.js`) hata ya da takılan ekran vermedi; açılış 0,56 sn, cevap 40-55 ms. Claude’a giden mesaj yenilendi: seçilen şıkkı söyler, günlük sözle anlatmasını, seçilenin neden olmadığını ve sonunda küçük bir soru sormasını ister; puan geçmez; adım adım ekranlarında da “Hâlâ anlamadım” bağlantısı.
- **Kardeş soru (30.12):** “Eski yanlışların” aynı soruyu geri getiriyordu; ikinci doğruda cevap hatırlanmış olabiliyordu. İlk tekrarda aynı soru, bir kez doğrulandıktan sonra aynı konudan hiç görülmemiş bir soru (dilbilgisi, cümle tamamlama; cloze’un bağlaç ve edat boşlukları). Doğruysa eski yanlış ilerler, yanlışsa yerini yenisi alır. Kelime, paragraf, çeviri yanlışları aynen döner. **Açık iş:** etkisi ölçülmedi.
- **Phrasal verb denetimi (30.12):** 19 sınavın kelime sorularında 77 farklı phrasal verb; kartlarda yalnız ~10’u yok, onlar da basit (look for, get off). Eklenmedi.
- **İleri kelimeler (30.12):** kullanıcı “orta seviyeleri neredeyse hepsini biliyorum, daha üst seviye olmalı” dedi. Sıradaki yeni kelimelerin 29/30’u kolay seviyeydi. Yeni kelime ve tarama artık ileri seviyeden (ayardan “Hepsi” seçilebilir); tekrarlarda ileri olanlar önde; orta kelime tek doğruda 3 hafta uzağa; bekleyen ortaları toplu uzağa alma (geri alınabilir); 581 akademik kelime öne; 64 yeni ileri kelime. 30 günlük benzetimde (orta kelimeler %90 bilinir varsayımıyla) çalışılan ileri kelime ~85’ten ~185’e. **Açık iş:** `words-orta.txt` elle seçildi ve eksik olabilir; kullanıcının “Zaten biliyorum” dediği ileri kelimeler gösterge.
- **Sade ana sayfa (30.12):** planda 5 zorunlu işin arasına 6 isteğe bağlı iş karışmıştı (sayaç 0 / 5, liste 11 satır). Zorunlular listede, ötekiler “İstersen” başlığında küçük kutular. Plana yeni bir şey eklemeden önce: zorunlu değilse kutu olur.
- **Kazanç görünür (30.12):** kullanıcı “öğrenebildiğimi hissetmiyorum” demişti. Bir kelime dört basamakta, yaklaşık iki haftada öğrenilmiş sayılıyor; tur sonu aradaki ilerlemeyi hiç söylemiyordu. Artık tur sonunda “Bir basamak çıkanlar”, Bugün sayfasında “Son 7 günde kazandıkların” (`up`).
- **Paragraf adım adım (30.12):** en çok puan kaçan bölüm için ilk öğretim ekranı. 40 uzun metinde 169 soru: önce cevabın cümlesi, sonra iki yanlış elenir (tuzağı günlük sözle yazar), sonra seçim; cümlenin Türkçesi bir dokunuşta. Normal paragraf sorusunun açıklamasına da tuzağın anlamı ve cevap cümlesinin Türkçesi eklendi (açıklamalar çoğunlukla yalnız İngilizce alıntıydı). Yürünen soru tahminde “ilk kez” sayılmaz. **Açık iş:** etkisi ölçülmedi; iki hafta sonra Gelişim’deki Paragraf oranına bak. Alıntısı olmayan 150 kadar soru (ana fikir, çıkarım) yürünemiyor.
- **“Neden is spoken?” (30.12):** adım adım gramerde yalnız yanlışların nedeni vardı. Artık her cümlenin sonunda doğrusunun nedeni adım adım yazıyor; “kim yapıyor” için Türkçedeki -il/-in eki köprü olarak veriliyor; yalnız çeviri veren gerekçelere asıl neden ekleniyor. **Açık iş:** sınav sorularının açıklamalarında da aynı eksik olabilir; kullanıcı anlamadığını gönderdikçe bak.
- **Kelime “kaydolmuyor” (30.12):** iki gün canlandırıldı; kayıt tutuluyordu, dün doğru bilinen hiçbir kelime geri gelmiyordu, ama dün yanlış bilinenler ertesi gün aynı sırayla ve geçmişsiz geliyordu (birikmiş ~600 tekrar, günde 34). Yapılan: kartta geçmiş (“3. gün · dün bilemedin”), üst üste kaçan kelime önce öğretiliyor, sıra karışıyor, Kelime sayfasında dünün kaydı, ikinci açık sekme eski kaydı üstüne yazmıyor. **Doğrulanmadı:** kullanıcının telefonundaki durum; dünü doğru bildiği kelime gördüğünü söylerse ayrı depolama (Safari / ana ekran / bilgisayar) araştırılacak. **Açık iş:** birikmiş tekrar çok büyük; ayıklamaya daha güçlü yönlendirmek.
- **Gramer, ikinci tur (30.12):** konu başına 12 cümle (turda 6, görülmeyen ve kaçan önce); sınav sorusu turu sonunda ilgili konuya kestirme.
- **Adım adım gramer (30.12):** “gramer öğretimi açısından geliştir”. Açıklama okutmak yerine yol yürütülüyor: 8 konu (kim yapıyor, ne zaman, ikisi birlikte, geçmiş tahmini, bağlaç, ilgi, -ing/to, if), 48 özgün cümle; yanlış adımda o cümleye özgü neden; öğrenilen konuda adımlar gizlenir (“Kendin çöz”); 2-5-12-30 gün sonra döner; günlük plana 4 dakika olarak girer, o gün yeni bir gramer dersi de varsa ders isteğe bağlı olur. **Açık iş:** etkisi ölçülmedi; iki hafta sonra Gelişim’deki Dilbilgisi oranına bak.
- **İkinci göz (29.12):** yardımcılarla salt okuma incelemesi 15 bulgu verdi (13 ayrı hata), hepsi düzeltildi ve `tools/p87.js`e bağlandı: emin olunmayan cümlede zaman iddiası yok; çok anlamlı bağlaçta (since, while…) tek anlam gösterilmiyor; yarım turda işaretlenen şık korunuyor; hikâye yoklaması “biliyorum”u silmiyor; yarım kelime turu aynı gün iki basamak attırmıyor; Sıfırdan başla yarım turları da siliyor; yedek birleştirme kelime başına değişim zamanına (`wt`) bakıyor; klinik aynı beşi yinelemiyor.
- **Fark ne, iki soru (29.12):** kullanıcı “gramerde çok zayıfım, neden şu kalıp gelemez anlamıyorum, açıklamayı da anlamıyorum” dedi. Yanlışta seçilen ile doğru yan yana; fiil sorularında gerekçe iki soruyla (ne zaman? özne mi yapıyor, özneye mi yapılıyor?), zaman çizgisi, cümledeki zaman ipucu, öteki şıkların her birinin nedeni; açıklamalardaki terimlere dokununca sade anlamı; gramerin ilk dersi “Gramerin iki sorusu”; karıştırılan çiftler “İkisi arasında” turunda. Fiil biçimi dışındaki (bağlaç, kelime) farklar kısa anlamla. **Açık iş:** dilbilgisi açıklama metinlerinin kendisi hâlâ terimli; kullanıcı hangisini anlamadığını gönderirse o kalıptakiler sadeleştirilecek. Etkisi ölçülmedi.
- **Kelime kliniği (29.12):** kullanıcı yine “keyif ve öğretim” istedi; kayıtta 180 kelime en alt basamakta bekliyordu. Her turda 5’i: parçaları, yakın anlamlıları, örnek ve hikâye cümlesi, istenirse kendi ipucu (sonraki tekrarlarda görünür); sonra anlamdan seçme ve harflerden kurma. İkisi de yardımsız doğruysa kelime iki gün sonraya, değilse yarına; geri düşmeler sayılır (`lp`). Kelime sayfasında giriş, 10’dan fazla inatçı varsa planda isteğe bağlı satır. **Ölçülmedi:** kliniğe giren kelimeler sonraki tekrarlarda daha çok tutuyor mu; birkaç hafta sonra `lp` ve basamaklara bakılacak.
- **Sınav takvimi (29.12):** kullanıcı e-YDS ve başvuru tarihlerini kaçırmamak istedi. `sinavlar.js`: 8 İngilizce e-YDS oturumu ve 2 YDS; Bugün’de başvuru açıkken, geç başvuru gününde ve açılışa 10 gün kala uyarı (“Başvurdum / Girmeyeceğim”), takvim sayfası, hedef sınav seçme. Uygulama kapalıyken haber veremediği için `yds-takvimi.ics` (abone olunur, alarmlı). On oturumun tarihleri ÖSYM’nin resmî 2027 takvimi PDF’iyle aynı gün karşılaştırıldı, hepsi tutuyor; takvim bağlantısı yayında doğrulandı (`text/calendar`, 34 kayıt). 2028 takvimi Ekim 2027’de eklenecek. Abonelik gerçek iPhone’da denenmedi.
- **Bilgisayar (29.12):** kullanıcı uygulamayı Windows’a kurmak istedi. Edge/Chrome’dan uygulama olarak kurulur, yedek dosyasıyla açılır; bilgisayarda “Yedek al” artık paylaşma penceresi yerine dosya indirir (`p82`). Telefonla bilgisayar kendiliğinden eşitlenmez; yedek alıp yüklemek gerekir (birleştirir). Gerçek Windows’ta denenmedi. **Olası iş:** kendiliğinden eşitleme (ücretsiz ve güvenli bir yol gerekir, önce sorulur).
- **Hikâye (29.12):** kullanıcı orta ve zor kelimeleri bir metin içinde öğrenmek istedi. “Martı Adası Feneri”: merakla ilerleyen 8 özgün bölüm, 107 farklı kelime (`tools/hikaye.txt`). Kelimeye dokununca anlamı, paragraf paragraf Türkçe, sesli okuma (okunan cümle parlar), kalınan cümle hatırlanır; sonunda 12 kelime “burada ne demek” + 3 olay sorusu; bilinmeyen yeni kelimeler ertesi gün, bilinenler 4 gün sonra kelime turuna girer. Kelime sayfasında kart, planda isteğe bağlı satır. Türkçeler öğretmen denetiminden geçmedi; sesli okuma gerçek telefonda denenmedi. **Sıradaki (beğenilirse):** yeni bölümler ya da ikinci bir hikâye; yoklama sonuçlarına göre zorluk.
- **İkinci şans (29.12):** kullanıcı “kullanım keyfi ve öğretim açısından geliştir” dedi; yeni ders türü yerine en çok zaman geçen yere öğretme eklendi. İlk yanlışta cevap saklanır: seçilen şıkkın neden olmadığı (varsa), bölüme göre nereye bakılacağı, cümledeki ipucu sözler (bağlaç, zaman sözü) işaretlenir; ikinci dokunuş ya da “Cevabı göster” her şeyi açar. Puan ilk cevaba göre. Ayarlar → Yanlış cevapta → Hemen göster. **Ölçülmedi.** Açık iş: 683 dilbilgisi sorusunun 428’inde şık başına “neden olmaz” notu yok.
- **Her çalışma kaldığı yerden (29.12):** kullanıcı “Cümlenin iskeleti’nde 5-6 cümle çözüp çıktım, sıfırlanmış” dedi. Sebep: kart, kelime, bağlaç, kanıt avı, zor cümle, ayıklama ve tarama turları yerini saklamıyordu; soru turlarında da tek kayıt vardı, ikinci tur birincisini siliyordu. Şimdi her türün kendi kaydı var (`half.js`), aynı girişten dönünce sürer; Bugün, Çalış, Kelime ve bölüm sayfalarında “Yarım kalanlar” görünür. Kayıtlar 7 gün durur (kelime turları ve planın kalıp kartları o gün). Süreli oyunlar baştan başlar. **Ders:** bir kural yazıldığında onu yalnız şikâyet edilen yerde değil her yerde denetle.
- **Derslerin karnesi (29.12):** Gelişim’de ve “Claude’a gönder” metninde: ders konusu sorularda ders öncesi / sonrası doğru sayısı (yalnız ilk kez görülenler, ders günü hariç; 8 sorudan azsa sonuç diye sunulmaz), kelime derslerindeki kelimelerin kaçı öğrenildi, oturmayan dersler. Yarıda kalmış ders, içeriği değiştiyse baştan başlar. Yeni ders ekranları Safari motorunda da oynatıldı (`tools/webkit2.js`), taşma ve sayfa hatası yok. **Sıradaki:** kullanıcının gönderdiği karneye göre karar; kayıt gelmeden yeni ders türü ekleme.
- **Paragraf bağları (28.12):** 8 kısa ders (`tools/akis.json`): kural ve örnek, “this/such/they neyi gösteriyor, hangi cümle devam eder” (24), üç cümleyi sıralama (8). Dersler sırayla gramer, paragraf, kelime gelir. Paragraf tamamlama ve akış sorusunda cevaptan sonra bağlayan sözler metinde işaretlenir; kaçınca ilgili bağ kuralı tek dokunuşta. Paragraf, tamamlama ve akış sayfalarında giriş. Metinler özgün; bir öğretmen denetiminden geçmedi ve doğru sayısına etkisi ölçülmedi.
- **Kelime parçaları (28.12):** 15 kısa ders, 121 kelime (`tools/parcalar.json`): ön ek, kök, son ek renkli bloklar; kapalı bloktan anlam tahmini (dokununca ipucu), sonra Türkçesinden kelimeyi bloklarla kurma. Gramer dersleriyle sırayla gelir; çözülen yeni kelimeler ertesi günün kelime turuna girer. Aynı bloklar kelime kartında cevaptan sonra ve sözlük penceresinde görünür; Kelime sayfasında tek dokunuş. Kök açıklamaları sadeleştirilmiştir ve bir sözlükbilimci denetiminden geçmedi.
- **Kısa dersler (28.12):** kullanıcı “daha hızlı öğrenmemi sağlayacak yöntemler” istedi. 12 konu (`tools/dersler.json`): önce tahmin, kural ve üç örnek (Türkçesi dokununca), ayırt etme, parçalardan cümle kurma (fazla parçalı), istenirse 3 sınav sorusu. Biten ders 1-3-7-14-30 günde bir kuralsız, kısa sorulur. Günün planında tek ders (30 dk ve üstü; süre taşarsa kalıp kartları isteğe bağlı olur), Çalış → Kısa dersler; kaçan gramer ya da cümle tamamlama sorusunda “Kuralı göster”. Sıra, haritada en çok puan kaçan konuya göre. **Ölçülmedi:** derslerin doğru sayısını artırıp artırmadığı; birkaç hafta sonra ders konusu olan noktaların oranına bakılacak.
- **Sadeleştirme (28.12):** kullanıcı “profesyonel hissettirsin” dedi; koyu temada ölçüldü. Bugün’de dört satır kısayol tek sıraya, Kelime’de “Kendi turun” katlanır satıra, Gelişim’de rozetler küçük kartlara ve “Claude’a gönder” en alta; açık sekmenin altında yumuşak işaret; uçan metre yalnız doğru cevapta, sağ kenarda. Sayfa boyları (440 piksel genişlikte): Bugün 2053→1885, Kelime 1885→1622, Gelişim 2558→2154. Kural: yeni bir şey eklerken ana sayfaya satır ekleme; yerini bul.
- **Yarım kalan çalışma sayılır (28.12):** kullanıcı kelimede 8-10 kart yapıp kapattı, plan yine “34 tekrar” dedi (kayıt vardı, görünmüyordu). Artık günün kelime ve kart sayacı `tdy` alanında; plan “10 tamam, 24 kaldı” der, yarım soru turu kaldığı sorudan sürer. Eski sürümden kalan plan `PLANV` ile yeniden kurulur. Ders: yeni bir çalışma türü eklerken “yarıda kapatılırsa ne görünür” sorusunu testle yanıtla.
- **Deneme koçu (28.12):** boş soruda süre sınırı (kısa bölümlerde 1,5 dk, ötekilerde 4 dk) dolunca bir kez “bayrak koy, geç” önerir, Optik form’dan kapatılır; üstte saat ile çözülen soruların karşılaştığı ince şerit; sonuçta 80 sorunun süre haritası (fazladan dakika, kaçı yine yanlış). İzlenecek: uyarı rahatsız ediyor mu, sınır sürelere uyuyor mu.
- **İçerik: paragraf tamamlama ve akışı bozan (28.12):** 41 ve 40 yeni, sınav uzunluğunda; görülmemiş stok 41’den 82’ye ve 81’e. Bütün bölümlerde artık en az 7 denemelik görülmemiş soru var; yeni soru yazmadan önce kullanım verisine bak.
- **İçerik: çeviri ve diyalog (28.12):** 40 çeviri (yarısı İngilizce→Türkçe) ve 38 diyalog, sınav uzunluğunda; görülmemiş stok çeviride 44’ten 84’e, diyalogda 36’dan 74’e. Kaynak `tools/pool/z-yeni.txt` (bütün harfler dolu: yeni sorular da bu dosyaya eklenir). 
- **İçerik: en ince iki bölüm (28.12):** 57 sınav uzunluğunda cümle tamamlama (görülmemiş stok 39’dan 96’ya, yaklaşık 9 deneme; karşıtlık ve neden-sonuç ağırlıklı) ve 8 cloze metni (40 soru, 11’i bağlaç). Yeni cloze metinlerine cümle çevirisi yok, gerekmiyor.
- **Buz tırmanışı (28.12):** 45 saniyelik kelime oyunu: üç anlamdan doğrusu tırmanıcıyı 5 m çıkarır, her üçüncüde 15 m; yanlışta ip kayar (3 ip). Önce tekrarı gelen kelimeler sorulur; kaçanlar bugünkü tekrara girer, bilinenler `days[3]`e (yolculuk metresi) yazılır, tekrar basamağını ilerletmez. Rekor `rec.c`. Kelime sayfasında eşleştirmenin yanında ve Bugün’de.
- **Zirve yolculuğu (28.12):** cevaplar metre olur (doğru 10, yanlış 3, kart/kelime 3), Uludağ’dan Everest’e dokuz dağ; her birinin kendi manzarası, kazanılan metre parmağın olduğu yerden uçar, tur sonunda eklenir, zirve bir kez kutlanır. `N.days`’ten okunur: yeni alan yok, eski emek sayılır. Toplam 49.000 m; günde yaklaşık 450 m ile sınava kadar Everest’e yetişir. Kullanıcıdan izlenecek: hoşuna gidiyor mu, uçan metreler dikkat dağıtıyor mu.
- **Zor cümleler geri geliyor (28.12):** uzun metinde yanlış yapılan sorunun cevap cümlesi (en çok 2) ve elle işaretlenen cümle 2 gün sonra sorulur: önce İngilizcesi, istenince Türkçesi, kişi anlayıp anlamadığını söyler, aralık buna göre açılır. Planda isteğe bağlı, Çalış ve Paragraf sayfasında. Kayıt kart kayıtlarıyla birlikte (`dk`, kimlik `c:<soru>.<cümle>`); metindeki cümle sırası değişirse kart başka cümleyi gösterir, uzun metinleri düzeltirken dikkat.
- **Cümle cümle Türkçe (28.12):** sınav uzunluğundaki 60 okuma metninin her cümlesinin çevirisi (`tools/ceviri/`). Metnin son sorusundan sonra ve tur sonunda açılır; cevap geçen cümleler işaretli, zor cümle deftere eklenir. Sorular çözülmeden görünmez. Sıradaki olasılık: deneme (m1-m16) metinlerine de çeviri.
- **Benzer kelimeler (28.12):** karıştırılan kelime aileleri (affect/effect, rise/raise/arise …) için 128 cümlelik yeni kart türü (`tools/karisan.txt`); Kelime ve Çalış rafında, günlük kalıp turunda 1 kart. Aynı ailenin kartları art arda gelmez.
- **Sınav gibi 6 kelime sorusu (28.12):** Kelime sayfasında; bankadaki denetlenmiş kelime soruları, cevabı ya da şıkkı çalışılan kelime olanlardan seçilir (deneme için ayrılanlar hariç). Her modda yanlış yapılan kelime sorusunun doğru kelimesi yarınki tekrara girer (öğrenilmiş olsa da), seçilen yanlış kelime tanınmıyorsa “sırada” olur. Tur sonunda kelimeler cümleleriyle. İzlenecek: çalışılan kelimelerden seçmek kelime bölümünün tahminini bir yöne kaydırıyor mu.
- **Kelime haritası (28.12):** 3+ sınavda geçen 1.065 kelimenin her biri bir nokta (biliyorsun, öğreniyorsun, sırada, bakmadın); en değerliler üstte, dokununca kelime adı ve kartı, değişen noktalar yanıp söner, tarama ve ayıklama sonunda da görünür. Birikmiş kelime kartı: kaç tane, kaç tur, ne kadarı eridi. “Bilmiyorum” denen kelimelere yığın ne olursa olsun günde en az 3 yer.
- **Bugünün tırmanışı (28.12):** plan bir dağa tırmanış olarak görünür; her parça bir durak, tur sonunda da üstte çıkar ve yukarı yürür, hepsi bitince bayrak. Listede duraklar çizgiyle bağlı. Logodaki manzaranın devamı.
- **Kelime taraması (28.12):** 3+ sınavda geçen, hiç karşılaşılmamış kelimeler 40’ar 40’ar elenir. Bilinen yeni listesine girmez (beşte biri 3-6 hafta sonra testle döner); bilinmeyen `star` ile yeni kelimelerin önüne geçer. Kelime sayfasında ve (birikmiş kelime ayıklaması yoksa) planda. Sonuç, günlük gerçek yeni kelime hızını söyler. 
- **Hafif ve görünür güncelleme (28.12):** yalnız değişen dosyalar iner (kod değişince sayfa; 1,7 MB yerine sıkıştırılmadan 0,35 MB); yarım kalan yayın eskiyi bozmaz; dokunulmamış uygulama yeni sürümü kendiliğinden alır, kullanılıyorsa “Yeni sürüm hazır · Yenile” çıkar.
- **Tanışma turu (28.12):** geçmişi olmayan kişiye 4 adımda 40 soru (sınavın yarısı, sınav düzeyi); bitince harita açılır. Yarıda bırakılabilir. Kayıtta `tn`.
- **Yedek hatırlatması (28.12):** 40 cevap olunca (sonra her 200 yeni cevapta ya da 7 günde) Bugün sayfasında.
- **Silinen uygulama (28.12):** kullanıcı yeni logo için eski simgeyi sildi, telefondaki ilerleme gitti; Claude sayfasındaki kayıttan geri alındı. İlk açılış sayfası artık kodun yerini söylüyor ve yedek dosyası kabul ediyor.
- **Kanıt avı (27.12):** paragraf sorusunu cevapla, cevabı veren cümleye dokun; dört sonuç (sağlam, kanıtsız doğru, yanlış okuma, ikisi de değil). Açıklamadaki alıntıdan kanıt bulunan 60 kadar metin; denemeye ayrılanlar girmez. Kayıtta `kv`; cevaplar tahmine sayılır. Sonraki adım: kanıtı olmayan 165 soruya (çoğu ana fikir dışı) alıntı eklemek.
- **Logo “Zirve” (27.12):** kullanıcı dört seçenekten seçti (zirvede bayrak). Simge adları `zirve-*`; logo yine değişirse ad da değişmeli, yoksa telefon eskisini gösterebilir. Geçiş adımları `logo` ayarıyla (`'3'`) yeniden önerilir.
- **Bağlaç tablosu (27.12):** 61 bağlaç, ilişkiye ve yapıya göre tablo, her birine 3 cümle. İki adımlı tur (ilişki, sonra bağlaç); yanlışın ilişkide mi yapıda mı olduğu sayılır. Kaçan bağlaç sorusundan karta geçiş, haritadan bağlantı, başlayan için planda tekrar. Kayıtta `cn`.
- **Kendini ayarlayan zorluk (27.12):** “Karışık” yerine “Bana göre”. Son cevaplara bakıp kolay, orta ve zoru yaklaşık 10'da 7 doğru gelecek gibi karıştırır, kolaydan zora sıralar; uzun soruları sınava kadar paylaştırır; bir ay önce görülmüş uzun zor sorular geri gelir. Tur sonunda düzey değiştiyse söyler. 13 haftalık benzetim (`zorluk.mjs`): güçlü öğrencide zor soru payı %50'den %68'e, son üç haftada yeni uzun soru %20'den %37'ye çıktı.
- **Tahmin düzeltildi (27.12):** kısa ve kolay soruda doğru artık daha az sayılır (`ease`). Sapma, sınavda %65-93 yapan öğrencilerde en çok 6 puan; eskiden zayıf öğrencide 8-13 puan şişiyordu.
- **Bankadan denemeler (27.12):** Deneme 7-10, gerçek sınavın dağılımıyla. Soruları çalışma setlerinden ayrıldı; başlarken önceden görülmüş soru varsa yerine görülmemişi konur ve o hâli kayda geçer (`b`). Sonuç sayfası bölüm yerine nokta söyler ve “Tam bana göre 10 soru”ya götürür.
- **Öğrenme:** aralıklı tekrar (kelime, kart, yanlış, defter), günlük plan ve süreye göre ayarı, zorluk ve sayı seçimi, yanlışın nedenine anında çözüm, okuma hızı, Cümlenin iskeleti, Başka sözle, defterden test, sınav günü dakika planı, haftalık özet.
- **Ölçme:** hata paylı puan tahmini (yalnız ilk karşılaşmalar), puan çizgisi, soru tipi ve tuzak istatistiği.
- **Görünüm:** bölüm renkleri ve çizimleri, altı renk ve altı desen, kart rafı, büyüyen kutular, rozetler, logo, açık ve koyu tema.
- **Sağlamlık:** 82 test koşusu, her ekranı ölçen karşıtlık taraması, anahtar koruması, gizlilik denetimli yayın betiği, yalnız herkese açık depodan derleme.

## Vazgeçildi ya da denendi

- **“Elde az kelime” penceresi (30.12, uygulanmadı):** birikmiş ~600 tekrar yüzünden aynı anda yalnız 16-48 kelime çalıştırmak düşünüldü. 30 günlük benzetimde (`tools/kelimesim.mjs`, varsayılan bir öğrenciyle) şimdiki sıralama daha çok kelimeyi 4. basamağa çıkardı (~90; pencere 24: ~70; 48: ~1), çünkü son 7 günde çalışılanlar zaten öne alınıyor. Sorun seçimde değil, ilerlemenin görünmemesindeydi.

- Uzun kelime listesinde görünmeyen satırları çizmemek: harfleri kesiyordu.
- Zorluk sınırlarını her seferinde yeniden hesaplamak: yeni zor sorular eskileri “orta”ya itiyordu, sınırlar sabitlendi.
- iPhone simgesini uygulamanın kendisinin değiştirmesi: mümkün değil, adım adım geçiş yazıldı.
- Bildirim sunucusu: hesap ve ek hizmet gerektirir, gizliliği zayıflatır.
