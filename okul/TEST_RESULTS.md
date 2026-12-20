# Denk v2 kabul durumu • 19 Aralık 2026

Node 22.22.1, Linux, SQLite, kurgusal hesaplar. Temiz npm ci çevrimdışı önbellekle geçti. npm run build dosya ve içerik kontrolleri geçti. npm test ile beş grup geçti. npm run dom üç ders akışında geçti. Gerçek ağ gerektiren npm start EPERM ile durdu. İki npm run probe denemesinde Ollama yanıtı alınamadı. npm run visual Chromium başlangıcında işletim sistemi engeline takıldı. Gerçek tablet, ekran okuyucu, ses donanımı ve yazıcı kullanılmadı.

A kanıtı tests/core.test.js içindeki sunucu ve SQLite kontrolleridir. B kanıtı tests/browser.js ile jsdom, gerçek HTTP işleyicisi, sahte ağ kesintisi ve kurgusal başarısız sağlayıcı kullanılarak yapılan denemedir. C yalnız kaynak incelemesidir. Kısmen incelenmiş maddeler tam kabul testi yapılmadığında denenmedi olarak bırakıldı.

| ID | Beklenen | Durum | Gözlem ve kanıt |
|---|---|---|---|
| T01 | Temiz veri ve yeniden başlatma | Geçti | A ve B, veritabanı yeniden açılınca üç yanıt korundu, üç rol açıldı. |
| T02 | Dört ayrı öğrenci | Geçti | A, dört ayrı oturum aynı dersi aldı, kayıtlar ayrıldı. |
| T03 | Odak ve taslak korunur | Geçti | B, kesir seçimi ve Türkçe metin odağı öğretmen ilerleyince korundu. |
| T04 | Aynı yanlışa farklı destek | Geçti | B, iki farklı gerekçeye erişim ve karşılaştırma önerileri gösterildi. Kural tabanlı. |
| T05 | Altyazı ipucu sayılmaz | Denenmedi | A, yalnız açılan öğretici kart ipucu sayıldı. Gerçek altyazı yok. |
| T06 | Sınavda ipucu kapalı | Denenmedi | A, sınavda destek gönderimi reddedildi. Erişim araçlarının tamamı sınanmadı. |
| T07 | Veli sınırları | Geçti | A, bağlantısız hesap ve farklı çocuklara bağlı veliler ayrıldı. |
| T08 | Taslak, yayın, geri çekme | Geçti | A ve B, yeni onaya kadar önceki sürüm kaldı. Geri çekilen yayın kaldırıldı. |
| T09 | Ortak cihaz temizliği | Denenmedi | A ve B, tercihler ve bekleyen kayıt ayrıldı. Fiziksel tablet sınanmadı. |
| T10 | Ekran okuyucu | Denenmedi | Gerçek okuyucu oturumu yok. |
| T11 | Sessiz, gri ve yüzde 200 | Denenmedi | B, yüzde 200 seçildi. Görsel taşma doğrulanmadı. |
| T12 | Oda olmadan klavye | Denenmedi | C, sade menü var. Gerçek klavye provası bekliyor. |
| T13 | Kaynaklı gerçek AI | Kaldı | Ollama 11434 portunu açamadı. K1 için doğrulanmış model çıktısı yok. |
| T14 | Model yokken devam | Geçti | A ve B, geçersiz alıntı ve bağlantı hatası reddedildi. Hazır destek gönderildi. |
| T15 | İnternet kesilir, LAN sürer | Denenmedi | İkinci cihaz ve ağ yok. |
| T16 | Wi-Fi kesintisi | Denenmedi | B, bağlantı hatasında bekletme ve tekrar gönderim geçti. Fiziksel Wi-Fi bekliyor. |
| T17 | Dört ekran genişliği | Denenmedi | Playwright başlatılamadı. tests/visual.js hazır. |
| T18 | Temalar, odak, hareket | Denenmedi | C, kontroller mevcut. Görsel denetim yok. |
| T19 | Dil ve RTL | Geçti | B, Arapça yön ve Türkçe metin taslağı korundu. Arayüzde Türkçe yedek etiketi var. |
| T20 | Sunumda gizlilik | Denenmedi | B, sunum içeriğinde ad ve özel mesaj yok. Gerçek projeksiyon doğrulanmadı. |
| T21 | Evde cihaz gerekmemesi | Denenmedi | C, ev etkinliği isteğe bağlı. Uzun dönem denemesi yok. |
| T22 | Yetki ve bağ iptali | Geçti | A, sınıf dışı işlem ve veli yayını engellendi. İptal sonraki okumada etkili. |
| T23 | Öğretmen ve veli klavye | Denenmedi | Fiziksel doğrulama bekliyor. |
| T24 | Canlı sayımlar | Denenmedi | A, dört oturum ve yanıt kayıtları sınandı. Tüm sayaçlar birlikte sınanmadı. |
| T25 | Kesinti sırasında devir | Geçti | B, ortak depoda ikinci hesap engellendi, ilk öğrenci yeniden girişle eşitledi. Kesinti benzetimi. |
| T26 | Geç yanıt, teyit kaybı | Denenmedi | A, tek inceleme kaydı ve yeniden deneme geçti. Ekran okuyucu doğrulaması eksik. |
| T27 | Özel yardım gizliliği | Geçti | A ve B, diğer öğrenci mesajı almadı ve özel sayacı değişmedi. Düzenli yoklama sürüyor. |
| T28 | İki veli arasından tek alıcı | Geçti | A, aynı çocuk için yalnız seçili bağ yayını okudu. |
| T29 | Desen ve sesli eşdeğer | Denenmedi | B, desen eksikliği gönderimi durdurdu. Sesli kontrol eksik. |
| T30 | Yeni AI gerekçesi | Denenmedi | Gerçek sağlayıcı gerekli. |
| T31 | Yazılı yönerge | Geçti | B, ilk denemede eksik sıra alanı düzeltildi. Yeni yönerge öğrencide görüldü. |
| T32 | Üç okul düzeni | Denenmedi | A, üç düzen seçildi ve boş yanıt oluşturulmadı. Baskı ve cihaz denemesi bekliyor. |
| T33 | Uzak erişim ve baskı | Denenmedi | C, uzak veli servisi yok. Baskı çıktısı doğrulanmadı. |
| T34 | Sunucunun kapanması | Denenmedi | A ve B, veritabanı yeniden açma ve bağlantı hatası ayrı ayrı denendi. Gerçek süreç kesintisi yok. |
| T35 | Yanlış kaynak ve alıntı | Geçti | A, eski onay ve uydurma alıntı reddedildi. Sağlayıcı kurgusal. |
| T36 | Fen ve Türkçe | Geçti | B, iki etkinlik ve takip soruları gönderildi. Türkçe insan değerlendirmesine bırakıldı. |

Bu kayıtlar WCAG veya KVKK uyum belgesi değildir. Kurgusal denemelerden öğrenme etkisi çıkarılmadı.

## Giriş düzeltmesi • 19 Aralık 2026

Tarayıcının aynı adlı form alanını form.id yerine döndürme davranışı DOM testinde benzetildi. Eski sürümde f.id.indexOf hatası yeniden üretildi. Düzeltmeden sonra npm run dom ile üç rolde oturum çerezi ve görünüm doğrulandı. Yanlış parola denemesinden sonra aynı tarayıcıda tekrar giriş geçti. SQLite dosyasının geçici kopyasında öğretmen, iki öğrenci ve veli için giriş, durum okuma, çıkış ve eski oturumun reddi geçti. npm test ve npm run build başarılı. TCP portu ve Chromium bu çalışma ortamında açılamadığından gerçek tarayıcı testi bekliyor.

## Sade arayüz • 19 Aralık 2026

`npm run build`, `npm test` (5 grup) ve `npm run dom` geçti. jsdom ile üç rolün yeni giriş adımları, örnek hesap doldurma, şifre gösterme, öğrenci yardım seçenekleri ve öğretmen desteği denendi. Geciken öneri isteği benzetildi. Çift tıklama tek istek gönderdi. Beklemeyi bırakma ve hatalı yanıt sonrasında öğretmenin metniyle alıcı seçimi korundu.

`npm run visual` Chromium başlatılırken “Operation not permitted” ile durdu. Ekran boyutları, gerçek cihazda kullanım ve canlı model yanıtı doğrulanmadı. T13 açık.

Temiz kurulum denemesinde sabit 25 ms bekleme, yeniden giriş işlemi sürerken kontrolü başlattı. tests/browser.js artık tıklamadan sonra işlemin tamamlanmasını en fazla beş saniye bekliyor. İki ardışık DOM denemesi geçti.

## Birleşik okul paneli • 19 Aralık 2026

Önceki tablolar ayrı canlı ders modülünün tarihsel sonuçlarıdır. Bu aşamada gerçek sunucu istek işleyicisi, geçici JSON ve SQLite kayıtları, jsdom ve yerel JavaScript modülleri kullanıldı.

- npm run build ile okul sayfaları, JavaScript, ders materyalleri ve SVG kontrolleri geçti.
- npm test ile beş çekirdek grup ve npm run school geçti. Yedi öğretmen bölümü, beş öğrenci bölümü, üç rolün girişi, sınıf sınırları, ders ve yardım, tek oturumdan çıkış, veli görünürlüğü ve geri çekme denendi. Yeni ödev düzenleyicisini durduran eşleştirme satırı hatası düzeltildi. Ödev oluşturma, gönderim, teslim, rapor ve yazdırma verileri sınandı. Çalışma klasöründeki Piper ile yerel WAV üretildi.
- npm run dom ayrı canlı ders senaryolarında geçti. npm start ve npm run visual izin engeline takıldı. npm run probe doğrulanmış model yanıtı alamadı. Gerçek tarayıcı, fiziksel cihaz, ses çalma, video yükleyip oynatma ve yerel ağ kullanımı açık kontrollerdir.

## Son panel kontrolü • 19 Aralık 2026

npm run build, npm test ve npm run dom geçti. tests/school.js üzerinden menü açma ve kapatma, sınıf erişimi, canlı derse ara verme ve devam etme, rol bazlı yanıt sayısı, kapatmayı iptal etme ve başka öğrencinin kimlik bilgisini içeren isteğin reddi kontrol edildi. Çevrimdışı kuyruğun tüm hata senaryoları, gerçek tarayıcı ve cihaz kontrolleri ile T13 açık.

## 19 Aralık 2026 • Görünüm ve erişim katmanı

- npm run build, npm test (5 grup), npm run dom: geçti.
- npm run visual: ilk çalıştırmada öğretmen 768 px yatay taşma (dev-table, değişiklikten önce de vardı). css/yuz.css ile giderildi, tekrar geçti.
- Tarayıcı denetimi (axe, 375/768/1280/1440): ikincil yazı kontrastı düzeltildi. Kalan tek bulgu kapalı details içindeki "#cerez" bağlantısı (adı var, ölçüm aracı gizli metni okuyamıyor).
- Sesli rehber: Tab, rol, form alanları, hatalı PIN uyarısı doğru metinle /api/tts'e gitti. Işıklı uyarı hatalı girişte tetiklendi. Gerçek cihazda ses ve ekran okuyucuyla (TalkBack/VoiceOver) birlikte kullanım denenmedi.

## 19 Aralık 2026 • Hazır anlatımlar ve 3B deney odası

- npm run build, npm test (5 grup), npm run dom, npm run visual: geçti.
- Tarayıcı (SwiftShader WebGL, dış ağ kapalı): 4 anlatımın 2B ve 3B sürümü yerelden açıldı. Dört deneyde düğmeler, görev tamamlama, yazılı betimleme doğru. Ay deneyinde Dünya'dan görünüş fiziksel ışıkla doğru (1. konum Yeni Ay, 3. İlk Dördün sağ yarı aydınlık, 5. Dolunay).
- Öğretmen API: geçerli anlatım 201, geçersiz ad 400. Gönderilen anlatım öğrencide oynatıcıyla açıldı, "Video dosyası yok" uyarısı çıkmadı.
- Bulunan ve düzeltilen: değişen 3B etiketlerde WebGL doku boyutu hatası; terazinin ters yöne eğilmesi; Ay penceresinin Dolunay'daki Ay'ı örtmesi.
- Denenmedi: gerçek tablette performans, iPad Safari'de WebGL, ekran okuyucuyla deney kullanımı.
- 19 Aralık 2026 (çocuk teması): build, test (fail 0), dom, visual geçti; 1280/390 px, koyu, yüksek karşıtlık ekran görüntüleriyle bakıldı. Konsol hatası yok.
- 19 Aralık 2026 (öğrenci 2. sürüm): build, test (fail 0), dom, visual geçti; 1280/390 px, koyu tema, yatay taşma yok, konsol hatası yok.
- 19 Aralık 2026 (Kareli defter dili): build, test (fail 0), dom, visual geçti; 1440/390 px giriş+öğrenci, öğretmen, veli, koyu, yüksek karşıtlık bakıldı; yatay taşma yok, konsol hatası yok.
- 19 Aralık 2026 (Ahşap oyuncak): build, test (fail 0), dom, visual geçti; 1440/390 px; hareket kare kare normal ve azaltılmış modda yakalandı.
- 19 Aralık 2026 (Canlı katman): build, test (fail 0), dom, visual geçti; 1440/1280/390 px, koyu tema ve yüksek karşıtlık ekran görüntüsü, doğru cevap kutlaması yakalandı; sayfa hatası yok.
- 19 Aralık 2026 (sesle cevap / test / yapay zekâ): build, test (fail 0), dom, visual geçti. Uçtan uca: öğretmen isteğe bağlı test oluşturup gönderdi, öğrencide ayrı bölümde göründü; sesli cevap sahte tanıyıcıyla denendi (harf, şık metni, 'kontrol et'); yapay zekâ paneli ekrandan çalıştırıldı.
- 19 Aralık 2026: qwen2.5:7b kuruldu; soru üretimi onu kullanıyor. Türkçe dışı harf süzgeci eklendi. Ölçüm: istenen 3 sorudan genellikle 1'i tüm kontrollerden geçiyor; geçenlerde de zayıf şık olabiliyor, öğretmen kontrolü şart. gpt-oss:20b JSON biçiminde boş döndü, kullanılmadı.

- 19 Aralık 2026 (tablet, veli teması, Sanal Lab, Bronz Muhafız, tam QA): `npm run build`, `npm test` (5 çekirdek + okul), `npm run dom`, `npm run visual` tamamı geçti (`fail 0`). 264 rota×tema×genişlik taraması + son Playwright doğrulaması (1280/390 px, açık/koyu/yüksek karşıtlık, `/`, `/ogrenci.html`, `/ogretmen.html`, `/veli.html`, `/ders/`, `/yazdir.html`, `/lab/` + 10 deney, `/oyun/`): 0 sayfa hatası, 0 konsol hatası, 0 başarısız istek, 0 dış ağ isteği, 0 yatay taşma. QR ile tablet bağlantısı, gömülü anlatım iframe'i ve veli/ders tema senkronu görsel olarak doğrulandı.
- 19 Aralık 2026 (hızlı giriş & çoklu sekme): `npm run build`, `npm test`, `npm run dom`, `npm run visual` geçti. Tek tarayıcı bağlamında 4 eşzamanlı sekme (Selin öğretmen, Elif 1041, Ayşe veli, Baran 1042) + `/ders/` eşzamanlı rol kontrolü + tek sekme çıkış yalıtımı + 390 px mobil taşma testi geçti.
