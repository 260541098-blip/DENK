# Denk | Graphify incelemesi

20 Aralık 2026 · Sürüm 21 · Kaynak revizyonu `7a18754` · Graphify 0.9.131

## Karar özeti

Önceliği sesli okumaya ve öğrencinin kendi dilinde yardım isteyebilmesine verin. Veli temasının kopması da aynı ailedeki bir sorundu. Ekranlar, ortak tercihleri farklı yerlerden okuyor. Veli renkleri bu sürümde düzeltildi. Aşağıdaki ses ve öğrenme bulguları açık.

| İncelenen kaynak | Dosya | Düğüm | Bağlantı | Koddan çıkarılan | Tahmin edilen | Küme |
|---|---:|---:|---:|---:|---:|---:|
| [Canlı site haritası](site/graphify-out/graph.html) | 101 | 1.326 | 4.075 | 3.966 | 109 | 47 |
| [Okul paketi haritası](okul/graphify-out/graph.html) | 127 | 1.754 | 4.991 | 4.767 | 224 | 68 |

Her iki dosya kümesinde de ucu eksik bağlantı bulunmadı. Düğümler dosyaları, işlevleri ve diğer kod simgelerini temsil eder. Bağlantı sayısı yürütme sıklığını göstermez.

## 1. Sesli okuma cihaz diline göre yanlış karar verebiliyor

Graphify, `public/js/common.js` içindeki `tts` nesnesine dokuz ayrı dosyadan içe aktarma bağı buldu. Harita, bir düzeltmenin hangi modülleri etkileyebileceğini gösteriyor. Her ekranın aynı ses yolunu kullandığı anlamına gelmiyor.

Sunucu sesi kapalıyken tarayıcıdaki ses listesini kontrollü biçimde taklit ettim. Her dilde o dile çevrilmiş karşılama metnini ortak ses motoruna verdim. İlk sütunda cihazda sadece seçilen dilin sesi, ikinci sütunda ayrıca Türkçe ses var. Ölçülen değer ses motoruna verilen dil kodudur. Fiziksel hoparlör ve telaffuz testi yapılmadı.

| Dil | Yalnız o dil varken hazır mı? | Türkçe de varken seçilen ses |
|---|---|---|
| Türkçe | Evet | tr-TR |
| Arapça | Hayır | ar-SA |
| İngilizce | Hayır | tr-TR |
| Almanca | Hayır | tr-TR |
| Fransızca | Hayır | tr-TR |

`public/js/common.js:293–329` içinde hazırlık kontrolü yerel Türkçe ses arıyor. Başka dillerde seslendirme yolu çeviri metni değişince veya Arapça harf algılanınca seçiliyor. Bu yüzden önceden çevrilmiş Almanca bir cümle Türkçe ses yoluna girebiliyor. `public/js/voice.js:66–69` ve `public/ders/app.js:867–906` ayrıca Türkçe ses seçebiliyor.

**Öneri** Her okuma çağrısına içerik dilini verin. Hazırlık kontrolü ve oynatma aynı ses seçiciyi kullansın. Seçilen ses bulunmadığında bunu o dilde söyleyin ve metni erişilebilir bırakın. Beş dilde, sunucu sesi kapalıyken, tek ses ve çift ses senaryolarını otomatik teste ekleyin. İki dilli kartta her paragrafı kendi diliyle doğrulayın.

## 2. Öğrenme profili dört örnek ihtiyacı kaçırdı

`graphify explain matchNeeds` ile `public/js/profile.js:133` ve `public/js/guardian.js:100` bağlantılarını izledim. `public/js/learning.js:28–30` metni ASCII harf ve rakamlara indirgerken Arapça harfleri siliyor. Örnek havuzu ağırlıkla Türkçe. Aynı niyeti beş örnekle doğrudan `matchNeeds` işlevine verdim.

| Girdi | Önerilen destek |
|---|---|
| Küçük yazıları okuyamıyorum | Yazı büyütme |
| لا أستطيع قراءة الخط الصغير | Yok |
| I can’t read small text | Yok |
| Ich kann kleine Schrift nicht lesen | Yok |
| Je n’arrive pas à lire les petits caractères | Yok |

Bu dar örneklem genel başarı oranını ölçmez. Depodaki iki profil testi geçti. Bu dört dilde aynı niyetin karşılığını sınamıyorlar.

**Öneri** Unicode harfleri koruyun. Sekiz ihtiyaç türü için her dilde olumlu, olumsuz ve belirsiz örnekler hazırlayın. İlk kontrol seti 5 × 8 × 3 = 120 örnek olabilir. Öneri kullanıcı onayına bağlı kalsın. Tanı sorularına sağlık değerlendirmesi üretmeyen davranışı diller arasında ayrıca sınayın.

## 3. Sunumdaki ders yardımcısının sınırları

`public/js/answers.js:122–138` önce hesaplama ve hazırlanmış cevapları deniyor. `public/js/workshop.js:302` ve `public/js/guardian.js` bu yolu kullanıyor. Yayınlanan `public/denk-demo.js` dosyası `/api/guardian`, `/api/listen` ve `/api/tts` isteklerine çevrimdışı sunum yanıtı veriyor. Kaynakta karşılığı `work/webbundle/entry.js:9`. Yerel tarayıcı testinde 18 × 4 için hesap makinesi 72 döndürdü. Gökkuşağı sorusunu ders kütüphanesi yanıtladı. Arapça ve İngilizce gökyüzü soruları ile yeni bir Türkçe soru çevrimdışı yanıta düştü. Bu gözlem, uygulamada tüm kişiselleştirmenin kapalı olduğu anlamına gelmez.

Okul paketinde `lib/mentor.js:22` öğrenci çalışmalarını değerlendiriyor. `lib/mentor.js:185–191` ayrıca uygun ortamda yerel modelden yorum isteyebiliyor. Bu çalışmada okul modelinin gerçek yanıt kalitesi ölçülmedi.

**Öneri** Sunumda her yanıtın kaynağını görünür tutun. Hazır yanıt, hesaplama ve model yorumunu ayrı gösterin. Serbest sorular için canlı ortamda uçtan uca model yanıtı doğrulanana kadar bu özelliği sınırsız bir sohbet hizmeti olarak anlatmayın.

## 4. Düzeltilen veli teması

Önceki sürümde renk modülünü giriş ve öğrenci ekranları içe aktarıyordu. Veli sayfasında seçili Yıldızlar paleti kayıtlıyken gövde sabit krem renge dönüyordu. `watchParentLook` artık `public/js/study-look.js` üzerinden yalnızca giriş paletini okuyor. `public/js/veli.js` ve `public/js/learning-look.js` panele ve ders notlarına uyguluyor. Öğrenciye ait tema ve maskot anahtarlarına yazmıyor. Açık bir renk seçimi olmayan cihazda yetişkin görünümü korunuyor. Yüksek karşıtlık öncelikli.

Yayın önizlemesinde altı palet için giriş, yenileme, ödevler, mesajlar, ev etkinlikleri, gelişim, ders notları, Minik Denk, geri dönüş ve çıkış denendi. Her senaryoda seçili giriş rengi korundu. 21. sürümün canlı adresinde Yıldızlar ve Leylak için yenileme, ders notları, Minik Denk ve çıkış testleri de geçti. Leylak Arapça arayüzde denendi. Otomatik erişilebilirlik kontrolleri fiziksel cihazla ve ekran okuyucuyla yapılan testlerin yerini tutmaz.

## 5. Bakım ve test öncelikleri

`common.js` için Graphify 32 farklı doğrudan içe aktaran dosya gösterdi. En çok bağlanan yardımcılar `esc`, `icon`, `toast` ve `api`. Bağlantı sayısı tek başına kusur işareti sayılmaz. Ses, dil ve okuma tercihlerinin ortak sözleşmesini testlerle güvenceye alın. Önce ses seçimini küçük, bağımsız bir işleve ayırmak iyi bir başlangıç olur.

İki ağacın aynı göreli yoldaki 84 kaynak dosyasından 77’si aynı, 7’si farklı. Ayrılanlar `public/js/t-baglan.js`, `voice.js`, `ogrenci.js`, `bag.js`, `common.js`, `a11y-boot.js` ve `public/sw.js`. Bazı farklar okul sunucusuna özgü. Yayın öncesi bu farkları otomatik karşılaştırıp beklenenleri açıkça kaydedin. Görünüm eşitleme `worker/appearance.ts:5–12` içinde tema ve maskotu kapsıyor. Bu mekanizmanın öğrencinin dilini de cihazlar arasında taşıdığını varsaymayın.

## Yöntem ve kapsam

Site için `work/denk-web`, okul için `outputs/esit-sinif-app` altındaki uygulama kaynaklarının ayrı kopyaları incelendi. Grafikleri toplamayın, ortak dosyalar iki tarafta da bulunuyor. Derleme araçları, üçüncü taraf kodu, kişisel veriler, ses ve görseller kapsam dışında. CSS ve HTML, ayrıca paketlenmiş demo davranışı elle ve tarayıcıyla incelendi. Kod grafiği çalışma anındaki tüm olayları ve ağ çağrılarını temsil etmez.

Graphify `extract --code-only` yerel çalıştı. Harici model jetonu maliyeti 0 girdi ve 0 çıktı. İlk küme adlandırması oturum açılmamış Claude komut satırını otomatik denedi ve başarısız oldu. Son haritalar bu seçenek kapatılarak üretildi, başlıklar içeriklerine göre Türkçe verildi. Otomatik çıkarılan bağlantılar ile tahmin edilenler ayrı gösteriliyor. Örneğin Mini oyunlardan laboratuvara önerilen bazı dolaylı bağlantılar isim benzerliğinden gelebilir. Bunları doğrulanmış çağrı olarak saymadım.

İki haritada da `public/js/a11y-boot.js` ve `tests/profile.mjs`, okulda ek olarak `lib/guardian.js` için çıkarıcı simge bulamadı. Bu dosyalar boş sayılmamalı. Teknik rapordaki derece, küme ve bağ yoğunluğu metrikleri yapısal gözlemlerdir.

Haritayı tarayıcıda açıp `matchNeeds`, `setLanguage`, `watchParentLook` veya `tts` arayın. Bir sonucu seçerek bağlantılarını inceleyin. Her paketin dizininden `graphify explain matchNeeds` ile aynı ağı sorgulayabilirsiniz. Her haritanın yanında ham JSON, teknik rapor ve taranan dosyaların listesi var.
