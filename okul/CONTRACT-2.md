# Sözleşme 2 — Sınıfım, ödev/video, veli paneli
CONTRACT.md geçerli; bu dosya onu genişletir. Tüm veriler kurgusal. Sıfır npm bağımlılığı sürer.

## Temel kural: öğretmen göndermeden hiçbir şey öğrenciye gitmez
İçerik durumu: `draft` (taslak, sadece öğretmen görür) → `sent` (gönderildi). Gönderim anında hedef seçilir: tüm sınıf veya seçili öğrenciler. Gönderilmiş içerik geri çekilebilir (`withdrawn`, öğrenci artık görmez; yapılmış sonuçlar silinmez). Öğrenci API'leri yalnız `sent` ve kendisine hedeflenmiş içeriği döner. Sistem KAPALI iken öğrenci içerik API'leri 423 döner (mevcut kural).

## Veri modeli (db.json)
- topics: [{id, title}]  — ör. "ATP ve enerji dönüşümü" (8. sınıf fen), "Fotosentez"
- contents: [{id, topicId, type:"assignment"|"video", title, status, createdAt, sentAt?, dueAt?, targets:"all"|[studentNo], 
   assignment: {questions:[{id, text, options:[4 metin], answer: index}]},
   video: {file:"media/<id>.mp4"|null, url?:string, durationSec?, note?}}]
- submissions: [{contentId, studentNo, startedAt, submittedAt?, answers:{qid: index|null}}]  (null = boş)
  - Süre = submittedAt − startedAt, sunucu saatiyle (istemciye güvenme). Başlat: ilk açılışta startedAt yazılır.
  - Doğru/yanlış/boş sunucuda hesaplanır. Doğru cevap öğrenciye teslimden ÖNCE asla gönderilmez.
- videoViews: [{contentId, studentNo, firstOpenedAt, completedAt?}]
- parents: [{id, user, secretHash, name, studentNos:[..]}]  — veli yalnız kendi çocuğunu görür
- notes: [{id, studentNo, fromTeacher, text, createdAt, readAt?}]  — öğretmen → veli, tek yönlü; veli "okudum" işaretler
- Seed: 2 konu; 3 gönderilmiş ödev (5'er soru) + 1 gönderilmiş video + 1 taslak ödev; 4 öğrencinin bir kısmı teslim etmiş (farklı süreler, bazı yanlış/boş), biri hiç yapmamış, biri yarım bırakmış (startedAt var submittedAt yok). Veliler: `veli1041`/`veli2026` (Elif'in velisi, ad: Ayşe Kaya), `veli1042`/`veli2026`. 1–2 örnek not. Video için küçük yerel örnek yok → `video.file=null`, öğretmen yükleyince dolar; seed'de bir video `url` yerine "dosya yok" gösterir.

## Video yükleme (çevrimdışı)
POST /api/teacher/media (öğretmen) — gövde ham mp4/webm (Content-Type video/mp4|video/webm), en fazla 200 MB, data/media/<rand>.mp4 olarak yazılır; JSON limiti bu uca uygulanmaz. GET /media/<ad> öğretmen/öğrenci/veli oturumu ister, Range desteği (video ileri sarma için). Dosya adı sunucu üretir; traversal yok.

## Roller ve giriş
- Giriş ekranına 3. kart: **Veli girişi** (kullanıcı adı + şifre). Veli cihazı da CONTRACT.md cihaz kurallarına tabi (bir cihaz bir hesap). Not: veliler evden bağlanacaksa gerçek kurulumda okul sunucusu/internet gerekir — prototipte aynı yerel sunucu.
- /api/state.me.role artık "student"|"teacher"|"parent". /api/login role:"parent" kabul eder; redirect veli.html.

## API (öğretmen: role=teacher şart)
- GET  /api/teacher/class → [{studentNo, name, summary:{assigned, done, inProgress, notStarted, avgScorePct, avgDurationSec}}]
- GET  /api/teacher/students/:no → {student, items:[{content(meta), status:"done"|"in_progress"|"not_started"|"video_watched"|"video_not_opened", durationSec?, correct, wrong, blank, perQuestion:[{qid, text, given, answer, result:"correct"|"wrong"|"blank"}]}], notes:[...]}
- GET  /api/teacher/contents/:id/results → soru bazında sınıf özeti: [{qid, text, correct, wrong, blank, commonWrongOption}] + öğrenci listesi (status, süre, puan)
- GET  /api/teacher/topics, POST /api/teacher/topics {title}
- GET  /api/teacher/contents?status=  ;  POST /api/teacher/contents {topicId,type,title,assignment|video,dueAt?} → draft
- PUT  /api/teacher/contents/:id (yalnız draft düzenlenir)
- POST /api/teacher/contents/:id/send {targets:"all"|[no]}  ;  POST /api/teacher/contents/:id/withdraw ; DELETE (yalnız draft)
- POST /api/teacher/notes {studentNo, text (≤1000)} ; GET /api/teacher/notes?studentNo=

## API (öğrenci)
- GET  /api/student/contents → gönderilmiş ve hedeflenmiş: [{id, type, title, topic, dueAt, status}]
- GET  /api/student/contents/:id → ödevse soruları (cevapsız) döner ve startedAt yoksa yazar; videoysa media yolu, videoView.firstOpenedAt yazar
- POST /api/student/contents/:id/submit {answers:{qid:index|null}} → {correct, wrong, blank, durationSec} (teslimden sonra tekrar teslim 409). Teslimden sonra GET doğru cevapları ve öğrencinin cevaplarını döner.
- POST /api/student/contents/:id/video-complete
(Eski /api/lesson kalabilir veya ödev listesine yönlendirilebilir.)

## API (veli: role=parent, yalnız kendi studentNos)
- GET  /api/parent/overview → [{student:{no,name}, done:[{title, topic, submittedAt, durationSec, scorePct}], notDone:[{title, topic, dueAt, status:"not_started"|"in_progress"}], videos:[{title, watched}], notes:[{id,text,createdAt,readAt}]}]
- POST /api/parent/notes/:id/read
Veliye soru bazında detay gösterilmez (yalnız puan/süre) — damgalamayı azaltmak ve sade tutmak için. Başka öğrencinin verisi asla yok.

## Sayfalar
- ogretmen.html: sekmeler/alanlar → **Sınıfım** (öğrenci listesi + özet; öğrenciye tıkla → ödev ödev süre, doğru/yanlış/boş, soru bazında; "Veliye not bırak" formu), **İçerikler** (konu seç, ödev oluştur: soru ekle/sil 4 seçenek + doğru cevap; video yükle; taslaklar ve gönderilenler ayrı; "Öğrencilere gönder" → hedef seçimi + onay penceresi "Bu içerik X öğrenciye gidecek"), **Sonuçlar** (içerik bazında soru analizi: en çok yanlış/boş soru üstte), mevcut **Sistem & Cihazlar**.
- ogrenci.html: Ödevlerim listesi (yapılacak/devam eden/bitti), ödev çözme ekranı (bir soru bir ekran ya da liste; "Boş bırak" açık seçenek; teslim onayı "3 soru boş, yine de teslim et?"), video izleme (<video controls> + "İzledim"), teslim sonrası sonuç. Süre sayacı öğrenciye GÖSTERİLMEZ (kaygı yaratmasın).
- veli.html: çocuk özeti — yapılan/yapılmayan ödevler, izlenen videolar, öğretmen notları (okundu işaretle). Sade, telefona öncelikli.
