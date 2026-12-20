# Denk · Aynı ders, herkes için

**MEKA Gençlik** · BİLTAG Hackathon · Engelsiz Erişim

[**Canlı demoyu aç**](https://denk-esit-sinif.naturalflora8.chatgpt.site/) · [Denk Dünya · Etkileşimli sunum](https://denk-dunya.denk-egitim.workers.dev/#1) · [Öğretmen röportajı](sunum/videolar/Ogretmen-Roportaji-Sinifta-Ogrenme-Engelleri.mp4) · [Tanıtım filmi](sunum/videolar/Denk-Tanitim-Filmi-Ayni-Ders-Herkes-Icin.mp4) · [Teknik inceleme](#teknik-inceleme) · [Kurulum ve testler](#kurulum-ve-testler)

İki öğrenci aynı soruyu yanlış yanıtlıyor. Biri sorudaki kelimeleri anlamıyor, diğeri küçük yazıyı okuyamıyor. **Denk, öğrencinin hangi desteğe ihtiyaç duyduğunu kendisinin belirtmesine imkân verir.** Öğrenci metni büyütebilir, soruyu iki dilde dinleyebilir veya okulda indirdiği alıştırmaları evde internetsiz çözebilir. Öğretmen de yanıt geçmişini inceleyip bir sonraki çalışmayı seçebilir.

[![Denk giriş ekranı. Öğrenci, öğretmen, veli ve Minik Denk seçenekleri, tema seçimi ve çevrimdışı ders indirme.](belgeler/ekranlar/giris.jpg)](https://denk-esit-sinif.naturalflora8.chatgpt.site/)

| Sınıf düzeyi | Soru bankası | Arayüz | Sanal laboratuvar | Açık kütüphane |
| :---: | :---: | :---: | :---: | :---: |
| 1–8 | [46 ders adı, 1.795 soru](okul/data/mufredat/soru-bankasi.json) | [5 dil](web/tests/languages.mjs) | [12 deney](web/public/lab/lessons.js) | [16 kaynak](web/public/oer-data.json) |

Bu sayılar prototipin içerik kapsamını gösterir. Depoda öğrenme kazanımlarını ölçen kontrollü bir saha çalışması bulunmuyor.

## Öğretmen röportajı ve tanıtım filmi

| [**Öğretmen röportajı · Sınıfta öğrenme engelleri**](sunum/videolar/Ogretmen-Roportaji-Sinifta-Ogrenme-Engelleri.mp4) | [**Denk tanıtım filmi · Aynı ders, herkes için**](sunum/videolar/Denk-Tanitim-Filmi-Ayni-Ders-Herkes-Icin.mp4) |
| :--- | :--- |
| [![Özel gereksinimli öğrenciler en çok nerede zorlanıyor? Öğretmen röportajını aç.](sunum/videolar/roportaj.jpg)](sunum/videolar/Ogretmen-Roportaji-Sinifta-Ogrenme-Engelleri.mp4) | [![Doğduğun yer, dersini belirlemesin. Denk tanıtım filmini aç.](sunum/slayt/01.webp)](sunum/videolar/Denk-Tanitim-Filmi-Ayni-Ders-Herkes-Icin.mp4) |
| **2 dk 05 sn** · Bir öğretmen, öğrencinin konuyu anlaması ile materyale erişebilmesi arasındaki farkı ve farklı materyaller hazırlamanın sınıftaki karşılığını anlatıyor. | **1 dk 11 sn** · Bir elektrik devresinden iki dilli sorulara, çevrimdışı çalışmadan öğretmen kararına kadar Denk’in kullanım örneklerini izleyin. |

GitHub önizleme göstermezse videonun dosya sayfasından **Download raw file** seçeneğini kullanın. [Video dizini](sunum/videolar) · [Problemler, 4K](sunum/MEKA-Genclik-Denk-Temalar/01-Gokyuzu/01-Problemler-Gokyuzu-4K.png) · [Çözümler, 4K](sunum/MEKA-Genclik-Denk-Temalar/01-Gokyuzu/02-Cozumler-Gokyuzu-4K.png)

## Uygulamada deneyin

**Öğrenci** rolünde **Elif** örnek hesabını açın. **Profilimi oluştur** bölümüne “Küçük yazıları okuyamıyorum” yazın. Önerilen ayarları inceleyin. Ardından **Yapay zekâ mentörü → Planım** bölümünde önerilen konunun hangi yanıttan geldiğine bakın.

| Öğrenci paneli | Kişisel çalışma planı |
| :--- | :--- |
| [![Elif'in ödev, soru, deney ve öğrenme profili seçenekleri](belgeler/ekranlar/ogrenci.jpg)](belgeler/ekranlar/ogrenci.jpg) | [![Mentörün Mevsimler ve İklim için önerdiği iki alıştırma ve önceki soruya dönüş bağlantısı](belgeler/ekranlar/mentor.jpg)](belgeler/ekranlar/mentor.jpg) |
| Öğrenci bir ihtiyacını bildirir, soru sorar veya bir deney seçer. | Örnek kayıtta öğrenci “Yanlışlıkla bastım” diyor. Mentör seçenekleri tekrar kontrol etmeyi öneriyor. |

| Öğretmen paneli | Veli paneli |
| :--- | :--- |
| [![Öğretmen panelinde sınıfın teslim ve yardım durumu, eşit katılım sekmesi](belgeler/ekranlar/ogretmen.jpg)](belgeler/ekranlar/ogretmen.jpg) | [![Velinin görebildiği haftalık gelişim özeti ve öğretmen notları](belgeler/ekranlar/veli.jpg)](belgeler/ekranlar/veli.jpg) |
| **Sınıfım → Eşit katılım** son 14 günde teknik görev almayan öğrencileri gösterir. Öğretmen görev dağılımını buna göre düzenleyebilir. | **Gelişim** ekranında haftalık teslimler ve çalışmalar özetlenir. Veli, öğretmen notunu ve ev etkinliğini aynı panelden açabilir. |

Görüntüler kurgusal hesaplarla çalışan web demosundan alınmıştır. Örnek profillerin renkleri ve maskotları son tercihe göre değişebilir.

### Bir değişkeni değiştirin, sonucu karşılaştırın

**Öğrenci → Deney yap → Ölç ve kaydet → Fotosentez Hızı** yolunu izleyin. Lamba mesafesini 20 cm, sıcaklığı 25 °C ve CO₂ düzeyini normal tutun. Yalnızca ışık şiddetini değiştirin.

| %20 ışık · Dakikada 13 kabarcık | %70 ışık · Dakikada 43 kabarcık |
| :---: | :---: |
| [![Düşük ışıkta fotosentez simülasyonu ve dört değişkenin ayarları](belgeler/ekranlar/isik-20.jpg)](belgeler/ekranlar/isik-20.jpg) | [![Aynı koşullarda ışık artırıldığında ekranda 43 kabarcık görülüyor](belgeler/ekranlar/isik-70.jpg)](belgeler/ekranlar/isik-70.jpg) |

**Ölçümü kaydet** ile iki sonucu deney tablosuna ekleyin. Bu değerleri [eğitsel simülasyon modeli](web/public/lab/physics.js) üretir. Model, değişkenler arasındaki ilişkiyi göstermek için basitleştirilmiştir. [Deney arayüzü](web/public/js/s-lab.js) sonucu sayısal ve sesli olarak sunar.

## Teknik inceleme

### Mentör kararını nasıl veriyor?

1. **Son yanıtı bulur.** Teslim edilmiş ödevler ve alıştırmalar soru kimliğine göre birleştirilir. Aynı sorunun son değerlendirilen yanıtı doğruysa önceki hata o sorunun önceliğini artırmaz.
2. **Konuları sıralar.** Müfredat kodu veya konu başlığı üzerinden gruplar. Öncelik puanı `3 × yanlış + 2 × boş + 1 × kısmen doğru` olarak hesaplanır. Örneğin bir yanlış ve bir boş yanıt 5 puan eder. Eşitlikte daha yeni hata öne gelir.
3. **Çalışma yöntemini seçer.** Web demosu hata nedenine göre hazır yöntemler sunar. Okul sürümünde yerel Ollama modeli, tamamlanmamış ilk üç konu için beş yöntem arasından seçim yapabilir. Bu seçim için modele hata sayıları, neden kodu, ipucu sayısı ve toplam soru sayısı iletilir. Model yanıt vermezse kural tabanlı seçim çalışır.
4. **Öğrenciye dayanağı gösterir.** Plan, mevcutsa ilgili ödev sorusuna ve tekrar alıştırmalarına bağlantı verir. Öğrenci yöntemi inceleyebilir ve çalışmasını tamamlandı olarak işaretleyebilir.

[Planlama ve yöntem seçimi](okul/lib/study.js) · [Öğrenciye gösterilen açıklama](web/public/js/s-hub.js) · [Öğretmen değerlendirmesi](okul/lib/mentor.js)

**Öğrenme profili** ayrı bir mekanizmadır. [Cihazdaki eşleştirici](web/public/js/learning.js) öğrencinin kendi ifadesini sekiz destek kategorisindeki örneklerle karşılaştırır. Klinik ifadelerden tanı çıkarmaz. [Profil testleri](web/tests/profile.mjs) olumsuz, belirsiz ve tanı isteyen ifadeleri de kapsar.

### Web demosu ve okul sürümü

| Bileşen | Web demosu | Okul sürümü |
| :--- | :--- | :--- |
| Çalışma ortamı | JavaScript arayüzü, Vinext ve Cloudflare Workers | Node.js HTTP sunucusu ve yerel ağdaki tarayıcılar |
| Sınıf verisi | [Tarayıcıdaki API katmanı](araclar/web-demo/entry.js), sql.js ve localStorage | [Okul sunucusunda](okul/server.js) sınıf kayıtları JSON, dersler ve kriz defteri ayrı SQLite dosyaları |
| Cihazlar arası paylaşım | [Worker](web/worker/index.ts) ile görünüm ve kriz defteri için [D1 tabloları](web/db/schema.ts) | Aynı okul sunucusuna bağlanan cihazlar, rol ve öğrenci ilişkilerine göre erişim |
| Mentör | Yerel sınıf kayıtları ve hazır yöntemler | Aynı sıralama mantığı ve isteğe bağlı yerel model |
| 3B etkileşim | [Three.js ve WebGL](web/public/js/lab3d.js), klavye ve dokunma kontrolleri | Okul sunucusundan dağıtılan yerel sahne ve ders dosyaları |

Web demosunda bir tarayıcıda oluşturulan ödev başka bir cihazda otomatik görünmez. [Görünüm hizmeti](web/worker/appearance.ts) dört ortak örnek profilin tercihlerini sürüm numarasıyla günceller. Eski sürüme dayalı yazma girişiminde güncel kaydı `409` ile döndürür.

### Çevrimdışı çalışma ve dil desteği

| Kullanım | Verinin davranışı |
| :--- | :--- |
| [Eğitim Çantam](web/public/js/bag.js) | Beş günlük HTML paketi bağlantı varken indirilir. Dosyanın içindeki alıştırmalar çevrimdışı yanıtlanır. Yanıtlar öğretmene gönderilmez. |
| [Kriz Modu](web/public/js/kriz-store.js) | Önceden hazırlanmış defterde yeni kayıtlar cihazda bekler. Bağlantı dönünce açık defter eşitlemeyi yeniden dener. Başka cihazda yalnızca eşitlenmiş kayıtlar geri gelir. |
| [Dil Köprüsü](web/public/js/bridge.js) | Türkçe, Arapça, İngilizce, Almanca ve Fransızca için destek bulunur. Sesli okuma, cihazdaki seslere ve hazır kayıtlara bağlıdır. Serbest metinler kaynak dilinde kalabilir. |

**Kullanım sınırı** · Prototip örnek hesaplar içindir. Gerçek öğrenci verisi girmeyin. Ortak demo profillerini özel öğrenci hesabı olarak kullanmayın. Tarayıcı verileri temizlenirse henüz eşitlenmemiş kayıtlar kaybolabilir.

## Kurulum ve testler

Node.js **22.22.1 veya üzeri** ve npm gerekir. Komutları depo kökünden çalıştırın.

| Sürüm | Kurulum ve başlatma | Yerel adres |
| :--- | :--- | :--- |
| Okul | `cd okul && npm ci && HOST=127.0.0.1 PORT=8189 npm start` | [127.0.0.1:8189](http://127.0.0.1:8189/) |
| Web | `cd web && npm ci && npm run dev` | [localhost:5173](http://localhost:5173/) |

Bağımlılıkları kurduktan sonra aşağıdaki kontrolleri çalıştırabilirsiniz.

```bash
node belgeler/dogrula.mjs
(cd web && node --test tests/profile.mjs tests/languages.mjs)
(cd okul && npm test && npm run build)
```

İlk komut içerik sayılarını, örnek plan sıralamasını ve iki fotosentez sonucunu denetler. Web testleri beş dilde örnek istekleri ve profil davranışını, okul testleri rol sınırlarını, ödev teslimini ve rapor akışlarını kontrol eder.

[Okul kurulumu ve yerel model](okul/BASLA.md) · [Geliştirme ve dosya dizini](belgeler/gelistirme.md) · [Çevrimdışı ders paketleri](ders-cantalari) · [İçerik kaynakları](web/public/oer-data.json) · [Bileşen lisansları](web/public/licenses.txt)
