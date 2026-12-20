# Denk · MEKA Gençlik

Denk, öğrencilerin dil, bağlantı ve erişilebilirlik ihtiyaçlarına göre ders çalışabildiği bir eğitim prototipidir. Öğretmenler sınıfın katılımını ve tekrar gerektiren konuları, veliler ise çocuklarının çalışmalarını izleyebilir.

[Canlı demoyu aç](https://denk-esit-sinif.naturalflora8.chatgpt.site/) · [Okul sürümü kılavuzu](okul/BASLA.md) · [Jüri provası](sunum/MEKA-Genclik-Gokyuzu-Juri-Provasi.md)

[![Gökyüzü temasında Denk'in sekiz çözümü](sunum/MEKA-Genclik-Denk-Temalar/01-Gokyuzu/02-Cozumler-Gokyuzu-4K.png)](sunum/MEKA-Genclik-Denk-Temalar/01-Gokyuzu)

## İki çalışma biçimi

- **Web demosu** örnek hesaplarla sunum yapmak içindir. Öğrenme profili, iki dilli ders kartları, kişisel tekrar planı, sanal laboratuvar ve Minik Denk burada denenebilir. Tekrar konuları öğrencinin son yanıtlarına göre sıralanır. Web demosu hazır çalışma yöntemlerini kullanır.
- **Okul sürümü** yerel Node.js sunucusuyla çalışır. Ayrı kurulmuş bir Ollama modeli varsa mentör, öğrencinin hata türlerine göre çalışma yöntemi seçebilir. Ses hizmetleri ve yerel model ayrıntıları [başlangıç kılavuzunda](okul/BASLA.md) yer alır.

## Hızlı başlangıç

Node.js 22.22.1 veya üzeri ve npm kullanın. Depo kökünden başlayarak aşağıdaki seçeneklerden birini çalıştırın.

### Okul sürümü

```bash
cd okul
npm ci
HOST=127.0.0.1 PORT=8189 npm start
```

[Yerel uygulamayı açın](http://127.0.0.1:8189). İlk başlatmada örnek veriler oluşturulur. Örnek hesaplar ve hızlı giriş sunum içindir. Gerçek öğrenci verilerini bu demoya girmeyin.

### Web demosu

```bash
cd web
npm ci
npm run dev
```

[Geliştirme sunucusunu açın](http://localhost:5173). Üretim derlemesi için aynı klasörde `npm run build` çalıştırın. Barındırma yapılandırması, cihaz tercihleri ve kriz defteri için kullanılan D1 bağlantısı web projesindedir. GitHub'a gönderilen değişiklikler canlı siteyi otomatik güncellemez.

## Testler

Depo kökünden, ilgili klasörlerin bağımlılıklarını kurduktan sonra çalıştırın.

```bash
(cd okul && npm test && npm run build)
(cd web && node --test tests/profile.mjs tests/languages.mjs)
```

## Proje dosyaları

| Klasör | İçerik |
| --- | --- |
| [web](web) | Sunum sürümü, tarayıcı kaynakları, sunucu işlevleri, veritabanı şeması ve testler |
| [okul](okul) | Okul sunucusu, ders içerikleri, erişim özellikleri ve ses bileşenleri |
| [ders-cantalari](ders-cantalari) | 1–8. sınıflar için çevrimdışı açılan örnek HTML paketleri |
| [sunum](sunum) | Afişler, altı temanın 4K çıktıları, sunum metni ve jüri notları |
| [tasarim](tasarim) | Kitap logosu, maskotlar, taslaklar, ses örneği ve ekran görüntüleri |
| [belgeler](belgeler) | Sürüm bazlı test raporları ve Graphify incelemesi |
| [araclar](araclar) | Afiş ve tarayıcı demo paketi üretim araçları |

## Sunum ve geliştirme

[Gökyüzü problem afişi](sunum/MEKA-Genclik-Denk-Temalar/01-Gokyuzu/01-Problemler-Gokyuzu-4K.png) · [Gökyüzü çözüm afişi](sunum/MEKA-Genclik-Denk-Temalar/01-Gokyuzu/02-Cozumler-Gokyuzu-4K.png) · [Altı temayı karşılaştır](sunum/MEKA-Genclik-Denk-Temalar/00-Onizleme.jpg)

Afiş metinleri `araclar/afis/metin.json` dosyasındadır. `araclar` ve `araclar/afis` klasörlerinde ayrı ayrı `npm ci` çalıştırın. Playwright için Chromium kurun veya `CHROMIUM_PATH` ile tarayıcının yolunu belirtin. `araclar/afis` içinde `node temalar.cjs out` ve ardından `node karsilastir.cjs` temalı görselleri yeniden üretir. Bu komutlar aynı adlı çıktıları günceller.

`araclar/web-demo` içindeki `node build.cjs` komutu okul kodundan bir tarayıcı paketi üretir. Çıktı `build/` altında kalır. Web sürümünün mevcut paketi ayrıca `web/public` içinde bulunur.

## Kapsam ve kaynaklar

Bu depo güncel proje dosyalarının bir anlık kopyasıdır. Yerel öğrenci kayıtları, çalışma veritabanları, yüklenen medya, oturum bilgileri, bağımlılık klasörleri, çalışma önbellekleri ve tekrarlanan yedek arşivler kapsam dışıdır. Örnek senaryoları oluşturan kod korunmuştur.

[Materyal kaynakları](web/public/oer-data.json) · [Bileşen lisansları](web/public/licenses.txt) · [Türkçe ses model kartı](web/public/vendor/voice/neural/MODEL_CARD.txt) · [Afiş simgelerinin lisansı](sunum/MEKA-Genclik-Denk-Temalar/Phosphor-Icons-LICENSE.txt)
