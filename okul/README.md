# Denk • BİLTAG için yerel prototip

Aynı sınıf, farklı ihtiyaçlar, eşit fırsatlar.

Yalnız kurgusal deneme hesaplarını kullanın. “Örnek hesap kullan” seçeneği giriş bilgilerini otomatik doldurur. Gerçek öğrenci verisi yüklemeyin, internete açmayın. Bu sürüm okulda üretim kullanımı için doğrulanmadı.

## Başlatma

Node.js 22.22.1 ile sınandı. Node'un yerleşik SQLite modülünü kullanır. Bu sürümde deneysel modül uyarısı görülebilir. Uygulamayı başlatmak için npm bağımlılığı gerekmez. Proje kökünde çalıştırın.

```sh
npm start
```

Aynı bilgisayarda [Denk’i açın](http://127.0.0.1:8088). Doğrudan çalıştırma komutu `node server.js`. Önceki sunucuyu durdurup yalnız bir örnek çalıştırın. Ortamın yerel TCP bağlantılarına izin vermesi gerekir. Portu değiştirmek için `PORT=8090 npm start` kullanılabilir.

## Tek panelden kullanım

Eşit Sınıf ve Denk aynı sunucuyu, giriş ekranını ve cihaz onayını kullanır. Önceki Denk başlatma komutu da bu sunucuya yönlenir.

| Yapılacak iş | Paneldeki yeri |
| --- | --- |
| Sınıf listesi, oturma düzeni, öğrenci ayrıntıları, kâğıt yanıtları | Öğretmen → Sınıfım |
| Kazanımlar, soru bankası ve içe aktarma | Öğretmen → Soru bankası |
| Yeni ödev, video, adım adım anlatım, canlı soru, sözlük | Öğretmen → Ödev ve video |
| İki sorulu Denk etkinliği, bireysel destek ve sınıfa yansıtma | Öğretmen → Ders hazırla |
| Ödev analizi, açık uçlu değerlendirme, canlı ders yanıtları | Öğretmen → Sonuçlar ve raporlar |
| Destek önerileri, duyurular, öğrenci ve veli mesajları | Öğretmen → Destek veya Gelen kutusu |
| Yayın onayı ve geri çekme | Öğretmen → Veliye not yaz |
| QR kod, tablet onayı ve cihaz bağları | Öğretmen → Sistem ve cihazlar |
| Etkinliğe katılma, ödev, video, çalışma planı, sınav hazırlığı, deney ve arşiv | Öğrenci → Ödevlerim ve bölüm menüsü |
| Ders notları, ödevler, mesajlar ve ev etkinlikleri | Veli sayfası |

Öğretmen panelinin üstünde sınıfı açıp kapatabilir, canlı derse ara verebilir ve yanıt sayısını görebilirsiniz. Telefonda diğer sayfalara **Bölümler** ile ulaşılır. Canlı derste **Panele dön** veya **Tüm bölümler** kullanılabilir. Öğrencide dönüş düğmesi **Ödevlerim** adını taşır. Canlı ders başlatmak kapalı sınıfı açar. Canlı dersi bitirmek ödev erişimini açık bırakır. Sınıfı kapatmak devam eden canlı dersi de bitirir. Canlı ders gözlemleri ödev puanına eklenmez.

## Prova hesapları

İlk girişte **Öğretmen → Örnek hesap kullan → ogretmen → Giriş yap** yolunu izleyin. Eski ekran açıksa Ctrl + Shift + R ile yenileyin.

Her rol ve her öğrenci için ayrı tarayıcı profili veya ayrı cihaz kullanın. Aynı profildeki sekmeler oturum çerezini paylaşır.

| Rol | Kullanıcı | Şifre veya PIN |
| --- | --- | --- |
| A öğretmeni | ogretmen | sinif2026 |
| A öğrencileri | 1041, 1042, 1043, 1044 | Sırasıyla 1111, 2222, 3333, 4444 |
| 1041 velisi | veli1041 | veli2026 |
| 1042 velisi | veli1042 | veli2026 |

## Üç dakikalık jüri provası

1. Öğretmen olarak **Ders hazırla → Matematik** yolunu izleyin. İki soruyu inceleyin. “Desensiz dene” ile farkı gösterip deseni geri getirin. “Herkes kendi cihazından” seçili kalsın. Kontrol kutusunu işaretleyip dersi başlatın.
2. 1041 ve 1042 ile derse katılıp ilk soruya 1/4 yanıtını verin. “Yardım iste” ile ilk öğrenci “Taramayı göremedim”, ikincisi “Diğer seçenekler” içinden “Boş olanları saydım” mesajını göndersin. Öğretmen ekranını özel tutun. Sınıf için “Sınıfa yansıt” görünümünü kullanın.
3. Canlı derste yazılı açıklama gönderin. **Yardım istekleri** bölümünde iki gözlemi karşılaştırın. İkinci öğrenciyi seçin, hazır metni düzenleyip kontrol edin ve gönderin. İsterseniz göndermeden önce “Yapay zekâdan başka bir öneri al” bölümünü açıp kurgusal açıklamayla öneri isteyin. Kaynak alıntısını inceleyin. “Beklemeyi bırak” tarayıcıda beklemeyi sonlandırır. Sunucudaki model işlemi sürebilir.
4. İkinci öğrenci ipucunu açsın. Öğretmen **Canlı ders → İkinci soruya geç** yolunu izlesin. Öğrenci kendi hızında ikinci soruya geçip 2/5 yanıtını versin. İki gözlemi karşılaştırın. Tek denemeden kalıcı öğrenme sonucu çıkarmayın.
5. Denenmiş cihaz varsa interneti kesip okul Wi-Fi ağını açık tutun. Dersin ikinci cihazda sürdüğünü doğrulayın. Test edilmemiş işlemi jüriye başarılı deneme olarak sunmayın.
6. Dersi bitirin. **Veli notları** bölümünde 1041 için not yazın. “Kaydet ve veli seç” ile yalnız Ayşe'yi seçip gönderin. veli1041 hesabında okunabildiğini, veli1042 hesabında görünmediğini kontrol edin. Yazdırma önizlemesini ve geri çekmeyi deneyin.

Fen ve Türkçe için “Ders hazırla” ile yeni ders başlatın. Türkçede öğretmen anlamca denk cevapları inceleyip karar verir. Ev etkinliği isteğe bağlıdır.

## Yerel model

Ayrı terminalde izinli Ollama hizmetini `ollama serve` komutuyla çalıştırın. Hizmet zaten açıksa tekrar başlatmayın. Varsayılan model `qwen2.5:3b`. `npm run probe` yalnız kurgusal K1 kaynağını ve gerekçeyi yerel modele yollar. Farklı bir yerel model için hem denemede hem sunucuda aynı değişkeni ayarlayın.

```sh
OLLAMA_MODEL=gpt-oss:20b npm run probe
OLLAMA_MODEL=gpt-oss:20b npm start
```

Sunucu 127.0.0.1 üzerindeki 11434 portunu kullanır. Model indirmez. İsim veya serbest metin yerine yerelde seçilmiş gerekçe kategorisi kullanılır. Süre sınırı 30 saniyedir. Model hatasında hazır kart korunur. Kaynak alıntısının eşleşmesi pedagojik doğruluk kanıtı değildir. Öğretmen modelin doğrulama sorusunu ve alternatifini destek olarak düzenleyebilir. Modelin takip sorusu öğretmen önizlemesinde kalır. Bağımsız kontrolde stüdyoda onaylanmış sabit ikinci soru kullanılır. Gerçek model denemesi bu ortamda başarılı olmadı.

## Ağ, veri ve sıfırlama

- Yerel okul ağı için öğretmen bilgisayarının IP adresini ve cihazların güvendiği, o adresi kapsayan TLS sertifikasını kullanın. Örneğin `HOST=192.168.1.20 DENK_KEY=/guvenli/anahtar.pem DENK_CERT=/guvenli/sertifika.pem npm start`. Örnekteki adresi ve dosyaları kendi ortamınıza göre değiştirin. Anahtarı depoya koymayın.
- Varsayılan sunucu sadece aynı bilgisayardan erişilir. Uzak veli hizmeti yoktur. Okul ağı ve HTTPS fiziksel cihazda denenmedi.
- Canlı derste 2,5 saniyede bir, ana sınıf panelinde 5 saniyede bir durum güncellenir. Öğretmen sınıfa, öğrenci kendi yanıtlarına, veli yalnız etkin bağ ve seçilen yayın sürümüne erişir. Aynı öğrenciye ait ikinci bir hesap aynı cihaza eşzamanlı bağlanmamalıdır.
- Service Worker sadece statik arayüzü saklar. Açık soru sayfa açıkken korunur. Yenileme sonrasında dersin geri yüklenmesi için sunucu gerekir. Güvenli bağlamda bir bekleyen çalışma tarayıcıda şifreli saklanır. Devirde aynı öğrenci ile giriş veya açık vazgeçme gerekir. Güvenli depolama yoksa sayfayı kapatmayın. Uygulama cihazdaki diğer tarayıcı profillerini kilitleyemez.
- Veli özeti için dijital geri çekme kâğıt kopyayı geri alamaz. Oturumu kapatmadan cihazı devretmeyin.
- Hesaplar, cihazlar, sınıf, ödevler ve mesajlar `data/db.json` dosyasındadır. Canlı dersler, yanıtlar ve onaylı ders notları `data/denk.sqlite` içinde tutulur. Dosyaları birlikte yedekleyin. Mevcut çalışma klasöründe `node seed.js` çalıştırmak sınıf verisini değiştirir. Temiz prova için boş bir klasörü `DATA_DIR` olarak seçin ve `DENK_DB` değişkenini boş bırakın. Sunucu yalnız eksik dosyaları oluşturur. ZIP paketine kişisel kayıt veya veritabanı dahil edilmez.
- Yerel demo hesaplarını otomatik doldurmayı kapatmak için `DEMO_LOCAL=0 npm start` kullanılabilir. Ayrı Denk denemesinde bulunan ikinci sınıf ve ek veli hesapları ana okul dizinine eklenmedi.
- Eski tarayıcıdaki kime ait olduğu bilinmeyen çevrimdışı kayıtlar otomatik gönderilmez. Geçişten önce varsa bekleyen ödevleri önceki sürümde eşitleyin. Yeni ödev önbelleği öğrenci numarasına göre ayrılır. Paylaşımlı cihazda çıkış yapın. Gerçek öğrenci verisi kullanmayın.

## Sesli okuma

Yerel çalışma klasöründe mevcut Piper kurulumu kullanılır. Otomatik seçim yerel Türkçe sesi kullanır. Emel ve Ahmet çevrimiçi ses seçenekleri metni harici servise gönderir. Bunları yalnız izinli kurgusal içerikle kullanın. Taşınabilir pakette model ve Python işçisi bulunur. Sanal ortam pakete dahil değildir. Yeni bilgisayarda Piper kullanmak için proje kökünde Python 3.12 ile şu komutları çalıştırın.

```sh
python3.12 -m venv tts/.venv
tts/.venv/bin/python -m pip install -r tts/requirements.txt
```

## Kontroller ve sınırlar

```sh
npm ci --ignore-scripts
npm run build
npm test
npm run dom
npm run visual
```

İlk komut test bağımlılıklarını kurar. Uygulama doğrudan JavaScript ve statik dosyalardan çalışır. Build komutu sözdizimi ve içerik kontrolüdür. Ayrı TypeScript derleme hattı yoktur. DOM testinde jsdom kullanılır, ağ ve konuşma aygıtları sınanmaz. Görsel test yerel port açabilen bir bilgisayarda Playwright Chromium gerektirir. Görüntüleri .audit altında üretir. Sonuçlar TEST_RESULTS.md dosyasındadır.

`npm test` içinde beş çekirdek test grubu ve `npm run school` birleşik panel denemesi vardır. `npm run dom` canlı ders modülünü ayrıca sınar. Bu testlerde geçici örnek veriler kullanılır.

Denk simgesi, giriş portreleri, oda ve ders şekilleri bu proje için SVG ile oluşturuldu. Öğrenci oda görselini gizleyebilir, nesne etkileşimleri ve maskot henüz yoktur. Lucide ikonları için denk/LUCIDE-LICENSE, mevcut Lexend yerel yedeği için denk/web/OFL.txt geçerlidir. Nunito ve Inter yalnız cihazda mevcutsa kullanılır. Kaynak paketi denk-kit altında korunur.
