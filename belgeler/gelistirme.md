# Denk · Geliştirme kılavuzu

[Proje özeti, kurulum ve testler](../README.md)

## Çalışma ortamları

Okul kurulumunda yerel ağ kullanımı, ses motorları ve Ollama için [okul kılavuzunu](../okul/BASLA.md) inceleyin. Web demosunun üretim derlemesini bağımlılıklar kurulduktan sonra depo kökünden `(cd web && npm run build)` ile alın. D1 bağlantısı görünüm ve kriz kaydı hizmetleri için gereklidir. GitHub’a gönderilen değişiklikler canlı siteyi otomatik güncellemez.

## Proje dosyaları

| Klasör | İçerik |
| --- | --- |
| [web](../web) | Sunum sürümü, tarayıcı kaynakları, sunucu işlevleri, veritabanı şeması ve testler |
| [okul](../okul) | Okul sunucusu, ders içerikleri, erişim özellikleri ve ses bileşenleri |
| [ders-cantalari](../ders-cantalari) | 1–8. sınıflar için çevrimdışı açılan örnek HTML paketleri |
| [sunum](../sunum) | Afişler, altı temanın 4K çıktıları, sunum metni ve jüri notları |
| [tasarim](../tasarim) | Kitap logosu, maskotlar, taslaklar, ses örneği ve ekran görüntüleri |
| [belgeler](../belgeler) | Sürüm bazlı test raporları ve Graphify incelemesi |
| [araclar](../araclar) | Afiş ve tarayıcı demo paketi üretim araçları |

## Sunum dosyaları ve geliştirme

Sunum sitesini yeniden oluşturmak için Node.js ve FFmpeg (libx264) kurulu bir bilgisayarda depo kökünden `node sunum/yayin.mjs ../denk-sunum-web` çalıştırın. Boş bir hedef klasör kullanın. Bu komut 23 slaydı, iki afişi ve filmin web kopyasını hazırlar. Video ilk seçimde bir defa yüklenir. Sunum sitesi için yalnızca üretilen klasörü yayımlayın. Çevrimdışı videoları izlemek için depoyu indirdikten sonra `sunum/index.html` dosyasını tarayıcıda açın. Depodaki `sunum/` klasörü ayrıca öğretmen röportajını ve prova notlarını içerir.

[Gökyüzü problem afişi](../sunum/MEKA-Genclik-Denk-Temalar/01-Gokyuzu/01-Problemler-Gokyuzu-4K.png) · [Gökyüzü çözüm afişi](../sunum/MEKA-Genclik-Denk-Temalar/01-Gokyuzu/02-Cozumler-Gokyuzu-4K.png) · [Altı temayı karşılaştır](../sunum/MEKA-Genclik-Denk-Temalar/00-Onizleme.jpg)

Afiş metinleri `araclar/afis/metin.json` dosyasındadır. `araclar` ve `araclar/afis` klasörlerinde ayrı ayrı `npm ci` çalıştırın. Playwright için Chromium kurun veya `CHROMIUM_PATH` ile tarayıcının yolunu belirtin. `araclar/afis` içinde `node temalar.cjs out` ve ardından `node karsilastir.cjs` temalı görselleri yeniden üretir. Bu komutlar aynı adlı çıktıları günceller.

`araclar/web-demo` içindeki `node build.cjs` komutu okul kodundan bir tarayıcı paketi üretir. Çıktı `build/` altında kalır. Web sürümünün mevcut paketi ayrıca `web/public` içinde bulunur.

## Kapsam ve kaynaklar

Bu depo güncel proje dosyalarının bir anlık kopyasıdır. Yerel öğrenci kayıtları, çalışma veritabanları, kullanıcıların uygulamaya yüklediği medya, oturum bilgileri, bağımlılık klasörleri, çalışma önbellekleri ve tekrarlanan yedek arşivler kapsam dışıdır. Örnek senaryoları oluşturan kod korunmuştur.

[Materyal kaynakları](../web/public/oer-data.json) · [Bileşen lisansları](../web/public/licenses.txt) · [Türkçe ses model kartı](../web/public/vendor/voice/neural/MODEL_CARD.txt) · [Afiş simgelerinin lisansı](../sunum/MEKA-Genclik-Denk-Temalar/Phosphor-Icons-LICENSE.txt)
