# YDS Quest yol haritası

Son güncelleme: 27.12.2026. Kurallar: [CLAUDE.md](CLAUDE.md). Her tur sonunda burası güncellenir: biten “Yapıldı”ya, vazgeçilen “Vazgeçildi”ye geçer.

## Hedef

Sınavda en az 72 doğru. Her iş şu soruyla tartılır: **bu, kaç doğru kazandırır ve her gün kullanılır mı?**

## Bugünkü durum (ölçüldü)

| | |
|---|---|
| Alıştırma sorusu | 2.985; 911'i gerçek sınav uzunluğunda |
| Tam deneme | 6 (80'er soru), ayrıca her seferinde değişen mini deneme |
| Kelime / kart | 3.421 kelime; 7 türde 605 kart |
| Okuma metni | 60 uzun metin |
| Açılış | 0,65 sn (işlemci 4 kat yavaşlatılmış bilgisayarda), cevap 25-50 ms |
| Test | 71 otomatik koşu, hepsi geçiyor |
| Kod | 16 modül, 255 KB; en büyüğü `main.js` 86 KB |

**Güçlü yanlar:** içerik geniş ve açıklamalı, günlük plan kendini kuruyor, internetsiz çalışıyor, hızlı, görünüm tutarlı.

**Zayıf yanlar:** zorluk elle seçiliyor, uygulama kişiye göre ayarlanmıyor; yanlışların nedeni toplanıyor ama tek yerde kullanılmıyor; bütün içeriği yazan ve denetleyen aynı; projenin tam kaynağının uzak kopyası yok.

## Riskler

1. **Çalışma deposunun uzak kopyası yok.** Soru kaynakları ve testler yalnız çalışma ortamında. Çözüm: kullanıcının onayıyla **özel** bir depo. O zamana kadar her büyük turda kullanıcıya proje yedeği verilir. Herkese açık depodan uygulama kodu tek başına derlenebiliyor (27.12'de bayt bayt aynı çıktığı doğrulandı), içerik kaynakları derlenemiyor.
2. **İlerleme yalnız telefonda.** Haftalık yedek hatırlatması var, alınıp alınmadığı kullanıcıya bağlı.
3. **İçerik denetimi bağımsız değil.** Anahtarsız çözme yöntemi hataları azaltıyor ama yazanla çözen aynı.
4. **Gerçek iPhone'da deneme yok.** Ses, titreşim, ana ekran davranışı yalnız kullanıcının sözüyle doğrulanıyor.

## Sıradaki (öncelik sırasıyla)

### 1. Zayıflık haritası ve “tam bana göre 10 soru”
Konu, soru tipi, tuzak ve “Neden kaçtı?” bilgisi ayrı sayfalarda duruyor. Hepsini tek haritada birleştir; bir dokunuşla en çok puan kaybettiren yerden, o nedene uygun 10 soru kur. Tur sonunda o noktanın değişimini göster.
*Bitti sayılır:* bilinen bir hata geçmişinde seçilen 10 sorunun en az 7'si gerçekten o zayıf noktadan gelir; günlük plan da bunu kullanır.

### 2. Kendini ayarlayan zorluk
“Karışık” seçiliyken bölüm başına son sonuçlara bakıp soruları yaklaşık %70-85 doğru yapılacak düzeyde tut. Kullanıcının elle seçimi her zaman üstün gelir.
*Bitti sayılır:* benzetimde güçlü ve zayıf öğrencide doğruluk 30 soruda bu aralığa girer; tahmini puan kolay soruyla şişmez.

### 3. Bankadan yeni tam denemeler
Sınava kadar 13 hafta, elde 6 deneme var. Görülmemiş, sınav uzunluğundaki sorulardan gerçek dağılımla deneme kur. Bugünkü sınır Cümle tamamlama: 38 soru, 3 deneme. Önce oraya 40 soru.
*Bitti sayılır:* en az 4 ek deneme; hiçbir soru iki denemede geçmez; başlanmış deneme sonradan değişmez.

### 4. Tahminin doğruluğunu sınama
Her denemeden önceki tahmini sakla, sonuçla karşılaştır, sapmayı göster ve sonraki tahminleri buna göre düzelt.
*Bitti sayılır:* deneme sonucunda “tahmin / gerçek” yazar; benzetimde ortalama sapma küçülür.

### 5. Son iki hafta programı
Şu an yalnız son hafta için ayrı davranış var. 14 gün kala yeni kelimeyi azaltan, denemeleri sınav saatine alan, son üç günü hafifleten bir takvim.

### 6. Daha hafif güncelleme
Her yeni sürüm telefona 1,7 MB'ı baştan indiriyor. Değişmeyen dosyalar önceki önbellekten alınsın.
*Bitti sayılır:* yalnız kod değişince indirilen en çok 0,4 MB; yarıda kesilen güncelleme eskiyi bozmaz.

## Sonraki içerik

- Sınav uzunluğunda en az soru: Cümle tamamlama, Çeviri, Yakın anlam (38'er), Akışı bozan ve Diyalog (46'şar).
- “Zor” düzeyde en az: Akışı bozan 36, Diyalog 41, Paragraf tamamlama 43.
- Cloze: 16 uzun metin. 10 metin daha.
- “Başka sözle” ikinci seri: daha uzun cümleler. “Cümlenin iskeleti” ikinci seri: iç içe üç yan cümle.

## Teknik

- `main.js`: sayfaları ayrı modüllere böl (Bugün, Çalış, Gelişim, Ayarlar). Yalnız o sayfada iş yapılırken, davranışı değiştirmeden.
- İçerik güvenlik kuralı (CSP) ekle; dışarıya istek gitmediğini testle kanıtla.
- Özel depo açılırsa testleri her gönderimde orada çalıştır.

## Fikir havuzu

- iPhone Takvimi'ne günlük çalışma hatırlatması (sunucu gerektirmez).
- Sınav provası: gerçek sınav saatinde, uyarı ve mola olmadan, kâğıt üstünde kodlama alıştırmasıyla.
- Okunan metinden kendi kelime sınavı.
- Aynı yanlışı üçüncü kez yapınca o kalıptan mini ders.

## Yapıldı (özet; ayrıntı commit geçmişinde)

- **Temel:** ayrı dosyalara bölünmüş yeni uygulama, şifreli ve internetsiz telefon sürümü, aktarım kodu, yedek, iki cihazı birleştirme.
- **İçerik:** 6 tam deneme, 60 uzun metin, on bölümde sınav uzunluğunda sorular, zor sorular, az sorulu gramer konuları, sözlük boşlukları.
- **Öğrenme:** aralıklı tekrar (kelime, kart, yanlış, defter), günlük plan ve süreye göre ayarı, zorluk ve sayı seçimi, yanlışın nedenine anında çözüm, okuma hızı, Cümlenin iskeleti, Başka sözle, defterden test, sınav günü dakika planı, haftalık özet.
- **Ölçme:** hata paylı puan tahmini (yalnız ilk karşılaşmalar), puan çizgisi, soru tipi ve tuzak istatistiği.
- **Görünüm:** bölüm renkleri ve çizimleri, altı renk ve altı desen, kart rafı, büyüyen kutular, rozetler, logo, açık ve koyu tema.
- **Sağlamlık:** 71 test koşusu, her ekranı ölçen karşıtlık taraması, anahtar koruması, gizlilik denetimli yayın betiği, yalnız herkese açık depodan derleme.

## Vazgeçildi ya da denendi

- Uzun kelime listesinde görünmeyen satırları çizmemek: harfleri kesiyordu.
- Zorluk sınırlarını her seferinde yeniden hesaplamak: yeni zor sorular eskileri “orta”ya itiyordu, sınırlar sabitlendi.
- iPhone simgesini uygulamanın kendisinin değiştirmesi: mümkün değil, adım adım geçiş yazıldı.
- Bildirim sunucusu: hesap ve ek hizmet gerektirir, gizliliği zayıflatır.
