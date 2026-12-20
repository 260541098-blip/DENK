# 05 · Veli paneli

**Kesin karar:** Veli paneli ilk sürümde çalışacak. Aşağıdaki ayrıntılar ekipten yeni karar gelene kadar kullanılacak güvenli başlangıç önerileridir.

## Mobil öncelikli ana sayfa

1. Kişisel veli girişi. Bağlantı sunucuda doğrulanmışsa çocuk seçici göster. Bir çocuk varsa doğrudan özetine geç. İlişki yoksa “Bu hesaba bağlı öğrenci bulunamadı” ve okuldan destek alma bilgisi sun.
2. Üstte çocuk adı, seçili dönem ve son yayımlama tarihi. Ortada “Bu hafta ne öğrendi?”, “Neyi tekrar edebiliriz?” ve “Öğretmeninden not” alanları. İki veya üç kısa cümle yeterli.
3. Birlikte çalış bölümünde ücret, ayrı cihaz veya internet gerektirmeyen isteğe bağlı kısa etkinlik sun. Örnek: Bir kâğıdı dört eş parçaya katlayın ve üç parçayı gösterin. Tamamlama zorunluluğu ve puan kaybı yok.
4. Gelişim görünümü yalnız yayımlanmış dönemleri karşılaştırır. Veri yetersizse sayı üretme. Sade dil, okuma desteği, büyük yazı, kontrast ve dil tercihi sun.

## Öğretmen ile paylaşım akışı

Öğretmen ders veya hafta özetini inceler → öğrenciye özel veli taslağı oluşturur → düzenler → alıcıyı doğrular → yayımlar. AI metni doğrudan veliye gidemez. Yayımlanmış metni düzenlerken yeni taslak oluştur. Eski yayımlanmış sürüm yeni onaya kadar görünür kalır. Geri çekildiğinde görünürlüğü kaldır.

Örnek yayımlanabilir metin: “Ece eş parçaları ayırt etti. Kesirleri günlük nesnelerle tekrar edebilir. Bir kâğıdı birlikte dört eş parçaya katlayabilirsiniz.” İsim ve gözlemler kurgusaldır.

## Yetki ve hata durumları

- Rol seçimi erişim vermez. Bağı sunucuda kayıtlı veli–öğrenci ilişkisi belirler. Kullanıcının girdiği öğrenci numarası veya URL tek başına yetki sağlayamaz. İlk geliştirmede yalnız önceden bağlanmış kurgusal hesaplar kullan.
- Ham yanıtlar, diğer çocuklar, sınıf sıralaması, tanı, erişim tercihleri, özel yardım talepleri, AI sohbetleri ve öğretmenin iç notlarını veli API yanıtına ekleme.
- Veli rapor yayımlayamaz, ders yönetemez, öğretmen kararını değiştiremez. İlk sürüm tek yönlü özet paylaşımıdır. Mesajlaşma ve dış bildirim ekleme.
- Yayımlanmış rapor yok, bağlantı yok, erişim kaldırıldı ve oturum sona erdi durumlarını ayır. Veli özetini paylaşımlı cihazlarda çevrimdışı saklama.
- İki veli ve en az iki öğrenciyle sınır testi yap. Birinci veli diğer çocuğun özetini hiçbir görünümde alamamalı. Eşleşme kaldırılınca sonraki istekte erişim kesilmeli.

## Teslim kanalları

Öğretmen yayımdan önce etkin veli bağlarından alıcıları tek tek seçer. Aynı çocuğa bağlı başka veli otomatik alıcı olmaz. Bağı sonlanan kişi yeniden erişemez. Yeni bağ eski raporları devralmaz.

İlk sürümde aynı okul ağından ayrı veli oturumu ve öğretmenin yazdırabileceği sade, tek çocukluk yayımlanmış özet sun. Çıktı önizlemesinde alıcıyı doğrula. Ortak cihazda rapor önbelleği bırakma. Geri çekme dijital erişimi sonlandırır, dağıtılmış kâğıdı geri alamaz. Güvenli uzak hizmet kurulup dış ağdan sınanana kadar evden erişim vaadi verme. İleride yalnız onaylı sürüm ve iptalleri yetkili hizmetle eşitle.
