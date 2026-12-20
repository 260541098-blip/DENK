# Denk v2 • 19 Aralık 2026

Git kimliği tanımlı olmadığı için commit ve birleştirme yapılmadı. Dal adları çalışma sırasını gösterir.

- feature/core • denk/core.js, materials.js, ai.js ve server.js ile ayrı SQLite uygulaması ve roller kuruldu. npm run probe başarısız, Ollama yerel soket açamadı. T13 için izinli makinede tekrar dene. Hazır içerikle devam.
- feature/live • tests/core.test.js ile oturum, sınıf, özel yardım ve veli yayını sınandı. Sıradaki iş paneller.

- feature/panels • denk/web altında roller, önizlemeler ve özel yardım eklendi. node --check denk/web/app.js geçti. Sırada model denemesi.
- feature/ai • destek ve öğretmen onayı bağlandı. npm run probe tekrar başarısız. Gerçek model açık iş. Sonraki adım kesinti testleri.

- feature/offline • Şifreli taslak, kilit ve tekrar gönderim eklendi. npm run dom ile DOM testinde yazılı yönergenin sıra alanının eksikliği bulundu, düzeltildi ve tekrar geçti. Fiziksel cihaz testi bekliyor. Sırada teslim kontrolleri.

- feature/qa • denk/web/room.svg, style.css, tests/browser.js, tests/visual.js, scripts/check-denk.js, README.md ve TEST_RESULTS.md tamamlandı. npm ci --offline --ignore-scripts ve npm run build geçti. npm test beş grup geçti. npm run dom üç dersin akışında geçti. npm run visual ve npm start bu çalışma ortamında EPERM nedeniyle başlayamadı. 15 kabul maddesi belirtilen kapsamda geçti, T13 kaldı, 20 madde tam denenmedi.
- Sonraki iş • Yerel soket açabilen demo bilgisayarında Ollama ile npm run probe çalıştır. Ardından gerçek öğretmen onayını, görsel kontrolleri ve ikinci cihaz provasını doğrula. Kontrol sonuçları gelene kadar T13 açık. Yayın yapılmadı.

## 19 Aralık 2026 • feature/qa • Giriş düzeltmesi

- denk/web/app.js kullanıcı adı alanını username olarak gönderim öncesinde okuyor. Sunucuya id alanıyla gönderiyor. Form türü getAttribute ile okunuyor. İlk oturum kontrolü sürerken yapılan giriş işlemleri ve hata geri bildirimi düzeltildi. denk/web/sw.js statik önbellek sürümünü yeniledi.
- tests/browser.js eski form davranışı benzetildiğinde f.id.indexOf hatasını yeniden üretti. Değişiklik sonrası npm run dom üç rol ve yanlış parola sonrası tekrar girişle geçti. tests/visual.js oturum isteğini de kontrol ediyor. npm test beş grup geçti, npm run build geçti. Mevcut SQLite dosyasının geçici kopyasında giriş, rol, çıkış ve oturum iptali doğrulandı.
- Gerçek Chromium başlatma ve TCP dinleme ortamda engellendi. Sıradaki adım tarayıcıda npm run visual kontrolü. T13 model denemesi açık.

## 19 Aralık 2026 • feature/qa • Sade arayüz

- denk/web/app.js, style.css, people.svg ve sw.js güncellendi. Resimli rol seçimi ve giriş, tek seferde bir öğrenci sorusu, üç adımda ders hazırlama, doğrudan yardım mesajları ve sade veli notları tamamlandı. Öneri isteği kullanıcıya bağlı. Öğretmen öneriyi beklerken hazır metni düzenleyebilir ve gönderebilir.
- scripts/check-denk.js, tests/browser.js, tests/visual.js, README.md ve TEST_RESULTS.md güncellendi. npm run build, npm test (5 grup) ve npm run dom geçti. Bekleme ve iptal testleri benzetimle yapıldı.
- npm run visual Chromium başlatma izni nedeniyle durdu. T13 ve fiziksel cihaz denemeleri açık. Sıradaki aşama cihaz provası. İlk iş, izinli demo bilgisayarında npm run visual çalıştırıp giriş ekranını üç genişlikte kontrol etmek.
- Paket kontrolünde tests/browser.js içindeki erken oturum kontrolü düzeltildi. npm run dom iki kez art arda geçti. Gerçek cihaz kontrolü sırada.

## 19 Aralık 2026 • feature/qa • Eşit Sınıf ve Denk birleşimi

- Kullanıcı kararıyla proje kökündeki server.js tek giriş oldu. package.json, seed.js kaynağını kullanan ilk açılış, lib/lesson-school.js, denk/core.js ve denk/server.js aynı okul oturumuna bağlandı. public ve lib altındaki mevcut modüller korundu. Öğrenci, veli ve öğretmen eşleşmeleri mevcut dosyalardan salt okunur kontrol edildi. Yerel kayıtlar sıfırlanmadı.
- public HTML, CSS, rol betikleri, çevrimdışı önbellek, ses ve denk/web güncellendi. Öğretmen sonuçlarına ve öğrenci ayrıntılarına canlı ders yanıtları eklendi. Veliye yalnız izin verilen yayın gösteriliyor. public/js/t-icerik.js içinde eşleştirme ve sıralama satırları ayrıldı.
- scripts/check-denk.js, tests/school.js, tests/visual.js ve README.md güncellendi. npm run build, npm test ve npm run dom geçti. Yerel Piper dosyası üretildi. npm start yerel TCP izni, npm run visual Chromium izni, npm run probe Ollama yanıtı olmadığı için doğrulanamadı.
- Sonraki aşama gerçek cihaz provası. İlk iş port açabilen demo bilgisayarında npm run visual çalıştırıp birleştirilmiş arayüzü kontrol etmek. T13, fiziksel tablet, video oynatma, QR ve çevrimdışı cihaz geçişi açık. Git dalı ilk commit öncesinde, yayın yapılmadı.

## 19 Aralık 2026 • feature/qa • Sınıf kontrolleri ve devir

- Öğretmen paneli üstüne sınıf erişimi, yanıt sayıları ve ara verme eklendi. public altında üç rolün sayfaları, ortak menü ve çevrimdışı kayıtlar, server.js, denk/core.js ve denk/web/app.js güncellendi. tests/school.js genişletildi. Üç Terra ajanı öğrenci, veli ve çevrimdışı işlerini üstlendi.
- npm run build, npm test ve npm run dom geçti. Kullanıcı yüzde 5 bildiriminde devri istedi. CLAUDE_DEVAM.md eklendi. İlk sonraki iş gerçek tarayıcıda npm run visual. Çevrimdışı kuyruk bağımsız test dosyası tamamlanmadı.

## 19 Aralık 2026 • feature/qa • Görünüm ve erişim katmanı

- Giriş ekranı yenilendi: solda resimli rol satırları (portre + kısa "nasıl girilir" satırı), sağda kapsayıcı sınıf çizimi (public/img/sinif-*.webp, Higgsfield Nano Banana 2 ile üretildi, 2 kredi, ekranda "yapay zekâ ile üretildi" yazıyor). Altında "Ekranı kendine göre ayarla" şeridi: Sesli rehber, Yazılı ses ve ışıklı uyarı, Büyük yazı. Form açıkken şerit küçülüp formun altına iner.
- public/js/erisim.js (yeni, tüm rol sayfalarında): Sesli rehber, ekran okuyucusu olmayan görme engelli kullanıcıya odaklanılan öğeyi, durumunu (açık/kapalı, hatalı), açıklamasını ve uyarı/durum bölgelerindeki değişiklikleri mevcut tts ile söyler. Cihaz ayarıdır (localStorage es_guide). Her sayfada ilk Tab "Sesli rehberi aç" düğmesine gelir. Işıklı uyarı (visualAlerts) açıkken uyarı ve bildirimlerde ekran kenarı yanar, bildirimler üstte büyük gösterilir.
- public/css/yuz.css (yeni, son yüklenir): "eşittir" motifi (seçili sekmenin altında iki çubuk, bölüm başlığı işareti), rol sayfalarında karşılamada portre, öğrencide "Yardıma ihtiyacım var" turuncu. Yüksek karşıtlık bu dosyadan renk almaz. Dar ekranda geniş tablolar kendi kutusunda kayar (768 px öğretmen taşması giderildi, önceden de vardı).
- common.js: setPrefs dışa açıldı, eye/ear ikonları eklendi. sw.js önbellek v5, yeni dosyalar listede.
- npm run build, npm test, npm run dom ve npm run visual (gerçek Chromium) geçti. Konuşma metinleri /api/tts isteklerinden doğrulandı; gerçek hoparlörde dinlenmedi. /ders/ (denk/web) görünümüne dokunulmadı.

## 19 Aralık 2026 • feature/qa • Hazır anlatımlar ve 3B deney odası

- Kaynak: ~/İndirilenler/videolar.zip. İçinde video dosyası yok; 4 tam senaryonun oynatılabilir HTML anlatımı (2B ve three.js ile 3B), 400 konunun senaryo JSON'u ve kılavuz var. Senaryolar yapay zekâ ile hazırlanmış, öğretmen kontrolü gerekiyor. JSON'lar (iskelet senaryolar "ÜRETİLECEK" alanları içerdiği için) öğrenciye gösterilmedi, uygulamaya eklenmedi.
- public/anlatim/ (2B) ve public/anlatim/3b/ (3B). three.js 0.169.0 ve 4 eklentisi public/vendor/three altında (MIT, LICENSE dosyası yanında); 3B dosyalar CDN yerine buradan yüklenir, internet gerekmez.
- Konu anlatımına bağlama: video içeriğine isteğe bağlı `video.anim` alanı (lib/classroom.js ANIM_IDS izinli listesi, geçersiz ad 400). Öğretmen "Ödev ve video" düzenleyicisinde "Hazır animasyonlu anlatım" seçer; öğrencinin video ekranında Düz çizim / 3B görünüm geçişi ve "Deneyi kendin yap" bağlantısı çıkar (public/js/anlatim-katalog.js, anlatim-oynat.js).
- 3B deney odası (public/js/lab3d.js, Sanal deney sekmesinin başında): Ay'ın evreleri (Ay'ı dolandır, Dünya'dan görünüş penceresi), Maddenin hâlleri (buz/su/buhar × bardak/kâse/kapalı kutu + 6 maddelik sınıflandırma), Denklem terazisi (iki kefeye aynı işlem, tek kefe dengeyi bozar, 4 denklem), Çarpma (tabak × elma). Her deneyde görevler, yazılı sahne betimlemesi (aria-label ve canlı bölge), Dinle, Gözlemimi kaydet (/api/student/lab/trial, lab: 3b-<ad>). WebGL yoksa deney yazılı çalışır. "Hareketi azalt" açıkken animasyon durur.
- sw.js önbellek v6, yeni dosyalar listede. npm run build, npm test, npm run dom, npm run visual geçti. Headless Chromium (SwiftShader) ile dört deney, öğretmen seçimi → gönderme → öğrenci oynatma akışı denendi. Gerçek tablette 3B performans ve dokunmayla döndürme denenmedi.

## 19 Aralık 2026 · Öğrenci ekranı çocuklar için sadeleştirildi
- Kaynak: NN/g çocuk kullanılabilirliği (6–8 / 9–12 yaş) + EBA, Morpa Kampüs, Okulistik açık sayfaları (öğrenci içi ekranlar girişli, görülemedi).
- `css/cocuk.css` (yalnız ogrenci.html): 5 renkli büyük bölüm kartı (telefonda da açık, "Bölümler" menüsü yok), büyük şık ve düğmeler, kazanım kodları öğrenciden gizli, hc/koyu uyumlu.
- Üst çubuk: Sözlük + "İnternetsiz kullan" → "Daha fazla" menüsü (id'ler aynı).
- Sekme adları: Planım, Soru çöz, Deney yap, Keşfet. Başlıklar jargonsuz (Neler öğrendim?, Eski konuları hatırla, Takıldın mı?).
- Soru çöz: sorular tek tek (`pageQuestions` s-hub.js), Önceki/Sonraki + nokta ilerleme.
- Hatalar: gelişim listesinde kazanım yerine soru metni (lib/ecosystem.js), plan başlığında kod, yapay zekânın talimatı geri yazması öğrenciye gidiyordu (lib/support.js süzgeç + ogrenci.js eski kayıtları gizler).
- sw.js v7 (cocuk.css eklendi).

## 19 Aralık 2026 · Öğrenci ekranı 2. sürüm (sadeleştirme)
- Ana ekran tek soruya cevap verir: büyük mor "Sıradaki işin" kartı + Başla. Sonra "Öğretmeninden sana özel", "Sonra yapacakların", "Bitirdiklerim".
- Bölümler 4: Ödevlerim, Soru çöz, Deney yap, Diğer (Planım + Keşfet). Renkli 5 kart kaldırıldı; tek vurgu rengi.
- Kutu içinde kutu kaldırıldı (stage, destek, liste düz). Üst çubuk: Daha fazla (Sözlük, Nasıl kullanılır, İnternetsiz kullan) · Ayarlar · Çıkış. "Bağlı" yalnızca sorun varsa görünür.
- Uzun duyuru iki satır + "Devamını oku". "Yolculuk" basamakları ana ekrandan çıktı (Planım'da "Neler öğrendim?" var).
- Soru çöz: filtreler kapalı satırda ("8. sınıf · Fen Bilimleri (değiştir)").
- tests/school.js: sekme döngüsü yeni 4 bölüme göre güncellendi. sw.js v8.

## 19 Aralık 2026 · Tasarım dili baştan: "Kareli defter" (3. sürüm)
- Yeni `public/css/dil.css` (giriş, öğrenci, öğretmen, veli): kâğıt zemin + ince kareler, mürekkep siyahı düğmeler, fosforlu sarı vurgu, mercan yardım, 2 px çerçeve + sert gölge. Mor ve gradyan yok. Koyu tema / yüksek karşıtlık dokunulmadı.
- Yeni logo `public/img/logo.svg` (sarı zemin, mürekkep kitap). Eski book.svg duruyor (/ders/ uygulaması için).
- Öğrenci ana ekranı iki sütun: solda sarı "Sıradaki işin" + öğretmen desteği + sonraki işler; sağda bekleyen/bitti sayısı, "Soru çöz" ve "Deney yap (Ay'ın evreleri)" kısa yolları, Bitirdiklerim.
- Kontrast: siyah/sarı 12.5:1, siyah/mercan 6.9:1, ikincil yazı/kâğıt 6.9:1.
- sw.js v9. build, test, dom, visual geçti.

## 19 Aralık 2026 · "Ahşap oyuncak" dünyası (impeccable ile, 4. sürüm)
- PRODUCT.md ve DESIGN.md yazıldı. Yön, impeccable karar sayfasında kullanıcı tarafından seçildi ("daha animasyonlu, basit ve sade").
- dil.css baştan: kayın zemin, boyalı bloklar, yumuşak gölge, yeni logo (üç blok). cocuk.css baştan: renkli bölüm blokları (seçili olan kalkar), yeşil "Sıradaki işin" + düşen oyuncak bloklar, "Rafın" (bitirilen ödev = blok), soru kayarak gelir.
- Azaltılmış hareket / Sakin: tek durgun kare. impeccable detect: yalnızca bilinçli kayın zemin ve eski a11y CSS bulguları kaldı.
- sw.js v10. build, test, dom, visual geçti.

## 19 Aralık 2026 · Canlı katman (5. sürüm)
- Yedek: /home/user/esit-sinif-app-yedek-ahsap-2026-12-19 (data ve node_modules hariç).
- Higgsfield: maskot (3 poz) + 4 ahşap nesne, arka planı silindi (~6 kredi). Bölüm bloklarında nesneler, ana kartta el sallayan maskot, Soru çöz'de düşünen maskot, doğru cevapta zıplayan maskot + saçılan bloklar, girişte el sallayan maskot.
- sw.js v11 (yeni görseller önbellekte). build, test, dom, visual geçti.

## 19 Aralık 2026 · Sesle cevap, sabit sınıf, isteğe bağlı test, yapay zekâ ile soru
- Sesle cevap (public/js/sesli-cevap.js): Soru çöz'de "Sesle cevap ver". "B", "be şıkkı", "ikinci", şıkkın kendisi; "doğru/yanlış"; boşluk/kısa cevap yazdırma; "kontrol et", "ipucu", "tekrar oku". Sesle cevap veren öğrenciye sonuç sesli okunur. "Soruyu dinle" artık şıkları da okur. Tarayıcı konuşma tanıması (Chrome/Edge), güvenli bağlam (localhost/https) gerekir; desteklenmezse düğme çıkmaz.
- Sınıf: öğrenci Soru çöz'de sınıf seçemez; öğretmenin sınıf ayarındaki sınıf kullanılır.
- İsteğe bağlı test: içerikte `optional: true`. Öğretmen "Yeni test (isteğe bağlı)" / "Test oluştur" ile ya da düzenleyicideki "Bu ne?" seçimiyle yapar. Öğrencide sıradaki işe girmez, "İsteğe bağlı testler" bölümünde durur.
- Yapay zekâ ile soru: POST /api/teacher/ai/questions (lib/reports.js). Bilgi müfredat soru bankasından alınır, yerel Ollama soruyu yeniden yazar; şablon/yer tutucu, yinelenen, anahtarı bankayla çelişen ve modelin kendi çözümüyle uyuşmayan sorular atılır. Öneriler düzenleyiciye "Yapay zekâ önerisi · kontrol edin" etiketiyle eklenir, öğretmen kaydetmeden önce kontrol eder. Varsa qwen2.5:7b (ya da OLLAMA_QGEN_MODEL) kullanılır.


## 19 Aralık 2026 · Test sihirbazı, yapay zekâ mentör, tablet bağlantısı, veli teması, Sanal Laboratuvar, Bronz Muhafız ve tam QA
- **Yapay zekâ test sihirbazı & mentör:** `lib/mentor.js`, `lib/reports.js`, `public/js/t-test.js`, `public/js/t-mentor.js` tamamlandı ve doğrulandı. Mentör notu yenileme durumu, yüksek başarıda uydurma kavram yanılgısı engeli, `tema_kodu` kaynak eşleşmesi, ünite seçim kutusu senkronizasyonu ve `sesli-cevap.js`'in ödev ekranlarına (`#odev/<id>`) genişletilmesi eklendi.
- **Tablet bağlantısı açıldı:** `server.js` varsayılan `HOST` değeri `'0.0.0.0'` yapıldı (`process.env.HOST` hâlâ öncelikli). `isProxied` korumasıyla yerel demo şifreleri dış ağa / tünele sızdırılmaz. `public/js/t-baglan.js` ve `public/js/login.js` hem okul Wi-Fi adreslerini hem de (varsa) açık web adresini QR ile gösterir; "Tablet bağlantısı kapalı" uyarısı kalktı.
- **Veli tarafındaki mor tema temizlendi:** `/ders/` (`denk/web/style.css`, `index.html`, `app.js`, `sw.js` v4, `room.svg`, `people.svg`, `logo.svg`) tamamen *Ahşap oyuncak* diline taşındı ve ana uygulamanın `es_a11y` koyu/yüksek karşıtlık/sakin tercihleriyle çift yönlü eşitlendi. `public/css/veli.css` ile veli sayfası blokları, yüksek karşıtlık logosu, adım listeleri ve tercih rozetleri düzeltildi.
- **Sanal Laboratuvar (10 deney) ve Bronz Muhafız · Soru Sor:** `sanal-lab.zip` → `public/lab/` (10 3B deney + katalog + `tema.css`), `Bronz-Muhafiz-Soru-Sor.zip` → `public/oyun/` (`index.html`, `oyun.css`, `oyun.js`, temizlenmiş 13 PNG). Tüm harici CDN bağlantıları (`cdn.jsdelivr.net`), kullanılmayan `Mp4Muxer` ve eski Three.js gömülü betiği kaldırıldı; yerel `/vendor/three/` ile %100 çevrimdışı çalışır. Öğrenci `Deney yap` (`public/js/s-lab.js`) ve `Diğer` (`public/js/ogrenci.js`) sekmelerine bağlandı.
- **Tam sayfa QA ve düzeltmeler:** `X-Frame-Options` `/anlatim/`, `/lab/`, `/oyun/` için `SAMEORIGIN` yapıldı (gömülü anlatım çerçeveleri artık engellenmiyor); `/graphify-out/` statik sunumu kapatıldı; açık/koyu/yüksek karşıtlık kontrast hataları (`dil.css`, `cocuk.css`, `yuz.css`, `denk.css`, `book.svg`, `teacher-4.css`, `a11y-4.css`), 390 px yatay taşmalar, `lab3d.js` mor renk/kopya ve yarım kalan WebGL temizliği, 2B anlatım başlangıç düğmesi ve katmanı düzeltildi. `public/sw.js` `esit-sinif-shell-v14` olarak güncellendi.

- **Hızlı giriş ve aynı tarayıcıda çoklu rol oturumu:** Öğretmen kartı tek tıkla doğrudan panele girer; öğrenci ve veli kartları ad/öğrenci eşleşmeli tek tık hesap seçici açar (manuel PIN/şifre formu altta açılır panelde korunur). `server.js` (`POST /api/quick-login`, `X-Denk-Session` sekme başlığı + rol bazlı çerez yedeği), `common.js`, `offline.js`, `t-icerik.js`, `yazdir.js` ve `denk/web/app.js` sekme bazlı `sessionStorage` oturumlarıyla güncellendi; aynı tarayıcıda öğretmen, veli ve birden fazla öğrenci penceresi birbirini etkilemeden aynı anda açık kalır. `sw.js` v15, `denk/web/sw.js` v5.
