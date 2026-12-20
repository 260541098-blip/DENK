# Eşit Sınıf — giriş prototipi: ortak sözleşme

Web sitesi. Öğretmen bilgisayarında çalışan yerel Node sunucusu (Node 22, SIFIR npm bağımlılığı, sadece node:http/crypto/fs). İnternetsiz çalışır. Tüm veriler kurgusal.

## Klasörler
- server.js — sunucu (backend ajanı)
- data/db.json — kurgusal veri (backend ajanı üretir; .gitignore'da değil, demo verisi)
- public/ — HTML/CSS/JS, framework yok (UI ajanı)
  - index.html — giriş ekranı: iki giriş kartı (Öğrenci girişi, Öğretmen girişi), altında Yardım bölümü (SSS + "öğretmenine haber ver" bilgisi)
  - ogrenci.html — öğrenci ana ekranı (basit: "Merhaba Ad", sistem kapalıysa "Ders henüz başlamadı" durumu, çıkış)
  - ogretmen.html — öğretmen paneli: sistem AÇ/KAPA anahtarı, cihaz listesi (bağlı hesap, son görülme, paylaşımlı anahtarı, bağı kaldır), bekleyen cihaz-değişikliği istekleri (onayla/reddet)
- Fontlar/ikonlar yerel dosya (CDN yok, çevrimdışı).

## Kimlik
- Öğrenci: öğrenci no (ör. 1042) + 4 haneli PIN. Öğretmen: kullanıcı adı + şifre. Parolalar scrypt ile hashli.
- Demo hesaplar: öğretmen `ogretmen` / `sinif2026`; öğrenciler 1041–1044, PIN 1111/2222/3333/4444 (kurgusal adlar: Elif, Baran, Zeynep, Mert).

## Çerezler (hepsi HttpOnly, SameSite=Strict, Path=/)
- `es_device`: ilk ziyarette sunucu rastgele 128-bit id verir, 400 gün. Cihazı tanımlar.
- `es_session`: oturum, 12 saat.
Takip/reklam çerezi yok → büyük çerez bannerı yok; giriş kartının altında tek satır bilgi.

## Kurallar
1. Cihaz → en fazla 1 hesap (cihaz "paylaşımlı" değilse). İlk başarılı girişte cihaz o hesaba bağlanır.
2. Bağlı cihazda başka hesapla giriş → 403 `device_locked`. Ekran: "Bu cihaz başka bir hesaba bağlı. Öğretmeninden yardım iste." Bağlı hesabın adı maskeli gösterilir (ör. "E*** K.").
3. Hesap zaten başka cihaza bağlıysa (öğrenci) → 409 `account_on_other_device`, sunucu bekleyen istek oluşturur; öğretmen onaylarsa eski bağ kalkar, yeni cihaz bağlanır. Öğretmen hesabı da cihaza bağlanır ama öğretmen kendi panelinden yeni cihazını onaylayabilir — basitlik için: öğretmen hesabı bu kuraldan muaf DEĞİL, ilk demo için db'de cihaz bağı boş başlar.
4. Bağlı cihazda giriş ekranı açılınca: bağlı hesap tanınır, kart "Tekrar hoş geldin, Elif" + sadece PIN ister (öğrenci no hazır). Diğer kart pasif + "Bu cihaz Elif'e bağlı" açıklaması.
5. Sistem KAPALI iken: öğrenci girişi reddedilmez ama öğrenci ekranı "Ders henüz başlamadı" gösterir; ders içeriği API'leri 423 `system_closed` döner. Öğretmen her zaman girebilir. Öğrenci ekranı her 5 sn /api/state yoklar (WebSocket gerekmez).
6. Rate limit: aynı cihazdan 5 yanlış denemede 60 sn bekleme (429).
7. Çerez silinirse cihaz yeni sayılır → kural 3 devreye girer (hesap eski cihaza bağlı). Böylece kilit çerez silmekle aşılamaz.

## API (JSON)
- GET  /api/state → {systemOpen, device:{id_short, shared, bound:{role,name,masked,studentNo?}|null}, me:{role,name}|null}
- POST /api/login {role:"student"|"teacher", user, secret} → 200 {ok, role, redirect} | 401 bad_credentials | 403 device_locked {boundMasked} | 409 account_on_other_device {requestId} | 429 too_many {retryAfter}
- POST /api/logout → 200 (cihaz bağı kalır)
- Öğretmen (oturum role=teacher şart, yoksa 401/403):
  - POST /api/system {open:bool}
  - GET  /api/devices → [{id_short, label, bound:{name,role}|null, shared, lastSeen}]
  - POST /api/devices/:id/unbind
  - POST /api/devices/:id/shared {shared:bool}
  - GET  /api/requests → bekleyen istekler
  - POST /api/requests/:id {approve:bool}
- Hatalar: {error:"<kod>", message:"<Türkçe kısa mesaj>"}

## Çalıştırma
`node server.js` → http://0.0.0.0:8080 (yerel ağdaki tabletler öğretmen PC'nin IP'si ile girer). Başlangıçta konsola LAN adresini yazar.
