# 08 · Ortak teknik sözleşme

## Tek depo, tek ajan, ayrı dallar

Yeni depoda main kararlı sürüm, develop entegrasyon dalı. Sırayla feature/core, feature/live, feature/panels, feature/ai, feature/offline ve feature/qa dallarını güncel develop üzerinden çıkar. Her dalı kontrol sonrası develop ile birleştir. Son doğrulamadan sonra main için teslim adayı hazırla. Mevcut dal/koruma kurallarını bozma. Git kimliği veya yazma yetkisi eksikse sahte kimlik oluşturma, yerel değişikliklerle devam edip durumu bildir. Uzak depoya göndermek ayrıca yetkilendirilmelidir.

## Önerilen yapı

Yeni projede tek paket yöneticisi ve kilit dosyası. React, TypeScript, Vite, Tailwind, ihtiyaç varsa shadcn/ui, Lucide, Motion, SVG. Ağır 3D yalnız zorunluysa. Node.js, Express, Socket.IO, SQLite, IndexedDB ve i18next. Grafik için Recharts, karmaşık ortak durum oluşursa Zustand, tarayıcı kontrolleri için Playwright düşünülebilir. Mevcut eşdeğerleri koru. Sürümleri kullanılabilir ortam ve bağımlılıklarla doğrula.

İstemci ortak bileşenler ve üç rol alanından oluşur. Sunucu oturum, yetki, ders akışı, kalıcı kayıt ve AI adaptörlerini yönetir. Ortak tipleri ve mesaj doğrulamasını tek yerde tut. Anahtarları istemci paketine, Git'e veya günlük kayıtlarına koyma. Gerçek kişi verisi kullanma.

## Kayıtlar

- Kullanıcı: id, rol, görünen ad, dil, arayüz tercihleri. Veli–çocuk ilişkisi ayrı kayıt ve geçerlilik durumu taşır. Öğretmenin sınıf üyeliği ayrıca doğrulanır.
- Sınıf, üyelik, ders, kazanım, kaynak, materyal sürümü ve etkinlik. Onay kaydı sürüme bağlıdır. Taslak ile yayımlanmış materyali ayır.
- Canlı oturum: id, sınıf, ders, aşama, sıra numarası, durum. Öğrencinin bireysel aşaması genel sınıf aşamasından bağımsızdır.
- Yanıt: benzersiz gönderim kimliği, oturum, etkinlik sürümü, öğrenci, deneme, yanıt, öğretici ipucu durumu, sunucu zamanı. Kimlik doğrulanmış oturumdan türetilir.
- Destek talebi: etkinlik, kategori, bekliyor/görüldü/çözüldü. İstekler özeldir.
- Veli özeti: öğrenci, dönem, sade kazanım, ev etkinliği, öğretmen notu, sürüm, taslak/yayımlandı/geri çekildi. İstemciye yalnız izinli alanlar gider.

## Önerilen API sınırları

| İşlem | Yetki ve sonuç |
|---|---|
| POST /api/session, GET /api/me, DELETE /api/session | Doğrulanmış oturum, rol, çıkış |
| GET /api/classes/:id | Atanmış öğretmen için sınıf, öğrenci için yalnız kendi ders bilgisi |
| POST /api/lessons/:id/drafts | Yetkili öğretmen, kaynaklı AI taslağı |
| POST /api/materials/:id/approve | Öğretmen ve doğru sürüm |
| POST /api/classes/:id/sessions | Atanmış öğretmen, yeni oturum |
| GET /api/sessions/:id/state | Rol bazlı son durum |
| POST /api/sessions/:id/answers | Kayıtlı öğrenci, tekrarlı isteklerde tek kayıt |
| POST /api/sessions/:id/help | Öğrencinin özel destek talebi |
| POST /api/reports/:id/publish veya /withdraw | Yetkili öğretmen |
| GET /api/parent/children | Yalnız aktif bağlar |
| GET /api/parent/children/:id/reports | Bağ yeniden doğrulanır, yalnız yayımlanmış güvenli alanlar |

Oturum yoksa 401, yetki yoksa 403 veya varlığı gizleyen 404, eski sürümde 409, geçersiz girdide 422. Hata mesajı kişisel veri içermesin. Roller hem HTTP hem canlı kanalda denetlenir.

## Canlı olaylar ve kesinti

Öğretmen session.started, activity.available, session.paused ve session.ended değişikliklerini başlatır. Sunucu olaylara oturum kimliği ve artan sıra ekler. Öğrencinin yanıtı bir defa kaydedilir ve answer.accepted ile doğrulanır. Öğretmene yalnız yetkili sınıfta progress.updated ve help.requested iletilir. Veli canlı sınıf kanalına katılmaz. Yeni rapor durumu gerektiğinde veli uç noktasından yeniden alınır.

Çift yazmayı önlemek için yanıtın tek kayıt yolu vardır. Aynı gönderim kimliğiyle yeniden deneme yeni puan üretmesin. Yeni bilinçli deneme ayrı kimlik alsın. Sıra boşluğu veya yeniden bağlanmada son durumu sunucudan al. Eski etkinliğin yanıtını sonraki soruya bağlama. Geç kalan cevabı kaybetmeden öğretmen incelemesine ayır.

İnternet yok, yerel Wi-Fi yok ve sunucu kapalı durumlarını ayır. Yerel ağ çalışırken ders ve önceden yüklenmiş materyaller devam etsin. Wi-Fi kesilince öğrenci taslağını hesabıyla sınırlı sakla ve “Gönderim bekliyor” göster. Yeniden bağlanınca tek kez eşitle. Çevrimdışı paketler kişisel bilgi içermesin. Yerel ağda güvenli bağlam isteyen tarayıcı özelliklerini HTTPS ve gerçek ikinci cihazla doğrula. Yerel depolamanın çalışmasını çoklu cihaz bağlantısı sanma.

## v2 işlem kuralları

- Ortak sınıf olayları ve kişiye özel olaylar ayrı sıra numarası taşır. Yalnız görünür akıştaki boşlukta son durumu yenile. Sunucu her yeniden bağlantıda yetkiyi denetler. Yardım isteğini gören ve çözen öğretmen durumu günceller.
- Yanıt geldiğinde önce kullanıcı ve sınıf yetkisini denetle. Aynı öğrenci ve gönderim kimliği daha önce aynı içerikle işlendiyse eski teyidi döndür. Farklı içerikle tekrar kullanımı reddet. Tekil kayıt ve puanı aynı işlemde koru.
- Bilinen eski etkinliğe ait ilk geç yanıtı özgün sürümüne bağlı, puansız ve incelemede sakla. Öğrenciye teyit ver. 409 yalnız çelişkili sürüm veya kayıt için kullanılır. Hata durumunda taslağı silme. Tanınmayan etkinliği yeni soruya bağlama.
- İnternet kesilince okul sunucusu ve yerel materyalle sürdür. Wi-Fi veya sunucu yoksa açık görevde yerel taslak sakla. Canlı gönderildi deme. Hesap değişiminde bekleyen kayıt varsa ekranı kilitle. Aynı öğrenci yeniden doğrulandıktan sonra eşitle veya açık vazgeçme onayı al. Temizlik bitmeden devretme. Bekleyen öğrenciye eşdeğer basılı ya da başka cihazdaki görevi sun.
- POST /api/reports ile öğretmen taslak açar. PATCH /api/reports/:id yalnız yetkili öğretmenin taslağını sürüm kontrolüyle değiştirir. Yayın alıcı bağlarını sürüme kaydeder. Veli okumasında hem etkin bağ hem alıcı listesi hem güncel yayın doğrulanır. Geri çekme eski yayını kendiliğinden açmaz. Rapor ve kişisel yanıtlar ortak çevrimdışı pakete girmez.
- POST /api/materials/:id/check erişim bulgularını, POST /api/sessions/:id/support öğretmenin onaylı sürüm ve hedef grup seçimini işler. Grup üyelerini ve materyal yetkisini sunucuda doğrula. Erişim tercihlerini öğretici ipucu alanından ayrı tut.
