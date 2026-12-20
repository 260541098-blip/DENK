# 09 · Kabul ve teslim kontrolü

Her satırı geçti, kaldı veya denenmedi olarak kaydet. Ortam, gerçek sonuç ve kanıt ekle. Kurgusal veri ile gerçek çalışan işlemi ayrı belirt. Başarısızlığı giderip ilgili testleri tekrar çalıştır.

| ID | Deneme | Beklenen gözlem |
|---|---|---|
| T01 | Temiz kurulum, örnek veri yükleme ve yeniden başlatma | Üç rol açılır, kayıtlar korunur, çift örnek oluşmaz |
| T02 | Öğretmen bir etkinlik gönderir, dört ayrı öğrenci oturumu bağlanır | Her biri aynı sürümü alır, yanıtları karışmaz |
| T03 | Öğrenci yazarken öğretmen ilerler | Odak ve taslak korunur, yeni etkinlik bekler |
| T04 | İki öğrenci aynı yanlışı yapar | Ek kanıta göre farklı öneri veya belirsizlik, otomatik tanı yok |
| T05 | Bir öğrenci altyazı, diğeri öğretici ipucu kullanır | Yalnız ikincisi ipucuyla çalışmış sayılır |
| T06 | Öğretmen sınavda yardımı kapatır | Cevap desteği kapanır, erişim araçları açık kalır |
| T07 | İki veli ve bağlantısız bir hesapla rapor açılır | Her veli yalnız kendi çocuğunun yayımlanmış özetini alır |
| T08 | Öğretmen taslak, yayın, yeni taslak ve geri çekme yapar | Veli yalnız geçerli yayın sürümünü görür |
| T09 | Ortak tablette hesap değişir | Önceki çocuğun tercihleri, yanıtları ve notları görünmez |
| T10 | Ekran okuyucuyla girişten yanıt göndermeye ilerle | Etiketler, sıra, geri bildirim ve odak anlamlıdır |
| T11 | Ses kapalı, gri tonlama ve %200 büyütme | Görev tamamlanır, bildirim ve soru bilgisi kaybolmaz |
| T12 | Oda kapalı, klavye ile ders, yardım ve ödül seçimi | Aynı işlevler erişilir, sürükleme gerekmez |
| T13 | Kullanılabilir gerçek modelle taslak üret | Dayanak, öğretmen onayı ve takip sorusu çalışır |
| T14 | Model zaman aşımı veya geçersiz yanıt | Durum görünür, onaylı hazır içerik açılır, ders sürer |
| T15 | İnterneti kes, yerel ağ kalsın | İkinci cihazda önceden yüklenen ders ilerler |
| T16 | Wi-Fi kesikken cevap ver ve yeniden bağlan | Bekliyor → alındı, tek kayıt ve doğru soru |
| T17 | 390 px telefon, 768 px dikey, 1024 px yatay, 1360×768 masaüstü | Üç rolde taşma, örtüşme veya erişilemeyen ana işlem yok |
| T18 | Koyu, açık, yüksek kontrast ve azaltılmış hareket | Kontrast, görünür odak ve hareket tercihi korunur |
| T19 | Dil değiştir, Arapça yönü ve eksik çeviriyi dene | Yön doğru, eksik içerik etiketli, öğrenci ilerlemesi korunur |
| T20 | Öğretmen sunum görünümünü açar | Özel yardım, isim, puan ve analiz sınıf ekranında görünmez |
| T21 | Evde hiçbir etkinlik yapılmaz | Öğrenci okulda aynı kazanım ve ödüllere ulaşır |
| T22 | Eski rapor bağı kaldırılır, rol dışı işlem denenir | Sunucu yetkisiz veriyi veya işlemi reddeder |
| T23 | Öğretmen ve veli klavyeyle gezinir | Özet ve tablolar okunur, kontrol sırası tutarlıdır |
| T24 | Dört öğrenci oturumunda canlı sayımlar denetlenir | Yanlış, bekleyen, yardım, kopuk ve ipucuyla doğru ayrı hesaplanır |

Tarayıcı emülasyonunu fiziksel tablet testi sayma. Ekran okuyucu, işitme ve motor erişimi mümkünse ilgili kullanıcılarla ayrıca doğrula. Arayüz görüntüsü veya otomatik tarama tek başına yeterli kanıt değildir.

## v2 birleşik kontroller

| ID | Deneme | Geçme koşulu |
|---|---|---|
| T25 | Wi-Fi kesilir, A cevaplar, B tableti ister | A'nın verileri gizli kalır. B'ye aktarılmaz. A doğrulanınca tek kayıt oluşur |
| T26 | Öğretmen ilerler, eski cevap geç gelir, teyit kaybolur | Tek inceleme kaydı, sıfır otomatik puan, ekran okuyucuda doğru durum |
| T27 | Bir öğrenci özel yardım ister | Diğer istemciler olayı almaz ve gereksiz yenilemez |
| T28 | Aynı çocuğa iki veli bağlı, biri alıcı | Diğerine içerik gitmez. Seçilen bağ kaldırılınca erişim kesilir |
| T29 | Renge bağımlı kesir şekli | Uyarı, desenli alternatif ve öğretmen onayı çalışır. Ekran okuyucu toplamı açıklamaz |
| T30 | Aynı yanlış, yeni gerekçe ve ardından “Bilmiyorum” | Dayanak doğrulanır. Yeni gerekçeye uygun soru veya dürüst belirsizlik gelir. Tanı yok |
| T31 | Canlı altyazı kapalı, sınıfta sözlü yönerge değişti | Öğretmenin yazılı eşdeğeri öğrenciye ulaşır, yeniden okunur |
| T32 | Üç okul düzenini dene | Baskıda özel bilgi yok, paylaşımlı cihazda oturumlar ayrı, yanıtsız öğrenci yanlış sayılmaz |
| T33 | Okul dışı bağlantı ve veli baskısı | Uzak kanal yoksa sınır açık. Baskıda yalnız seçilen güncel özet bulunur |
| T34 | Yerel sunucuyu durdur ve yeniden aç | Sahte teyit yok. Açık görev korunur, bağlantı dönünce yalnız bir kayıt oluşur |
| T35 | Kaynak sürümünü değiştir veya uydurma alıntı döndür | Eski onayla yayın yapılamaz. Geçersiz öneri yerine hazır karta dönülür |
| T36 | Fen ve Türkçe görevlerini aynı akışta çöz | Her birinde erişim alternatifi ve bağımsız takip sorusu var. Ana fikir önceden açıklanmaz |

Her denemeye ortam, beklenen, gerçekleşen, kanıt ve geçti/kaldı/denenmedi ekle. Pilot öncesi cihaz devir süresi, bağımsız tamamlanan görevler, destek sonrası yeni yanıtlar ve öğretmenin düzeltme dahil harcadığı süreyi ölç. Kurgusal denemelerden öğrenme başarısı yüzdesi çıkarma.
