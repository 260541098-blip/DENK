# 02 · Denge tasarım sistemi

referans/Denge.png öğrenci ve öğretmen yoğunluğu için yön verir. Görseldeki küçük metinleri, geçici adı, karşılaştırma sekmelerini, eski lise içeriğini ve örnek istatistikleri ürüne taşıma. İki panel ayrı oturumlarda tam ekran çalışır. Öğrenci odası ve veli görünümü yeni kapsamdır.

## Kimlik ve düzen

- Denk logosu için açık kitapla eşittir işaretini birleştiren sade bir sembol ve okunur kelime işareti kullan. Tescil uygunluğu doğrulanmadı.
- Sayısal temel docs/tokens.json. Başlıklar Nunito, uzun metinler ve yönetim alanları Inter. Türkçe karakterleri, Arapça için uygun yerel yedeği ve çevrimdışı fontları kontrol et. Lisansı belirsiz varlık kullanma. Sağdan sola yön ve satır taşmalarını dene.
- Yatay tablet öncelikli. Geniş ekranda daraltılabilir sol menü, esnek ana alan ve gerektiğinde sağ panel. Dikey tablette ikincil panel aşağıya veya çekmeceye geçer. Telefonda alt menü ve Diğer üzerinden bütün işlevlere ulaş. Sabit menüler odak ve metni örtmesin.
- İlkokul için kısa fiiller, sıcak renkler ve daha büyük kontroller. Ortaokul için aynı yapı ve ölçülü illüstrasyon. Öğretmen için sık ama okunur düzen. Veli için tek sütunlu mobil özet.
- Açık, koyu ve yüksek kontrast teması tüm rollere uygulanır. Grafiklerde etiket, desen ve tablo karşılığı bulunur. Renkler başlangıç değerleridir, gerçek bileşenlerde test et.
- Yuvarlatılmış yüzeyler, yumuşak gölge, çizgisel Lucide ikonları ve özgün pastel eğitim nesneleri. Turuncu ve mint vurguların üzerinde koyu metin kullan. Gereksiz rozet, sürekli parıltı, uzun karşılama, dekoratif istatistik, emoji navigasyonu ve iç içe kartlardan kaçın.
- Lisansı uygun özgün görseller, AI üretimi eğitim nesneleri ve programatik etkileşimler kullanılabilir. Her görselin kaynağını ve kullanım iznini kaydet. Eğitim şemasının doğruluğunu kontrol et. Haricî kaynağın kaybolması temel işlevi bozmasın.
- Maskot adı/görünümü ekip üyesine ait. Görsel, sabit alternatif, ses ve hareket ayrı kontrol edilir. Dosya gelene kadar bağımsız ve etiketli Asistan düğmesi işlevi sürdürür. Maskot yokken yer açılır.

## Ortak bileşenler

Rol kabuğu, gezinme, erişim çekmecesi, dil seçimi, bağlantı durumu, bildirim, ders kartı, soru, seslendirme, altyazı, yardım, AI önerisi ve onay iletişim kutusunu tek kaynaktan yönet. Her bileşenin varsayılan, odaklı, seçili, bekleyen, boş, hata, yeniden deneme ve çevrimdışı durumlarını gerektiğinde göster. Karanlık temada sabit beyaz yüzey bırakma.

## v2 görsel öncelik

Öğrencide tek belirgin eylem “Derse katıl”, öğretmende “Sıradaki destek”, velide “Bu hafta” olsun. Derse giriş için oda animasyonunu bekletme. Sunum ve baskıda kişisel bildirimleri kaldır. Eski Denge görselini yalnız yerleşim için kullan.
