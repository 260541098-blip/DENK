# Backend testleri (curl + çerez kavanozları)

Sunucu `PORT=18080 node server.js` ile arka planda başlatıldı, testten sonra PID ile kapatıldı.
Her "jar" ayrı bir cihazı temsil eder (A, B, C, D, E öğrenci cihazları; T öğretmen PC'si).
POST isteklerinde `Origin: http://localhost:18080` gönderildi. Tarih: 2026-12-19.

| # | Senaryo | Sonuç |
|---|---------|-------|
| 0 | /api Cache-Control no-store, es_device çerezi HttpOnly+SameSite=Strict, 400 gün | PASS |
| 0 | Dizin aşımı (`/..%2fserver.js`, `/..%2f..%2f..%2fetc%2fpasswd`) | PASS (403) |
| 0 | Origin yok / yabancı Origin → 403, JSON olmayan gövde → 415, 12 KB gövde → 413 | PASS |
| 1 | İlk girişte cihaz hesaba bağlanır | PASS |
| 2 | Aynı cihazda ikinci öğrenci → 403 device_locked + maskeli ad | PASS |
| 3 | Çıkış cihaz bağını korur, sonra tekrar giriş | PASS |
| 4 | Çerez silindi (yeni jar) → 409 account_on_other_device + bekleyen istek (tekrar denemede aynı istek) | PASS |
| 5 | Öğretmen onaylar → eski cihaz bağı ve oturumu düşer, yeni cihaz bağlanır | PASS |
| 5b | Öğrenci oturumu öğretmen ucuna → 403, oturumsuz → 401 | PASS |
| 6 | Paylaşımlı cihazda iki farklı öğrenci giriş yapar | PASS |
| 7 | Sistem kapalı: öğrenci girişi kabul, /api/lesson → 423; açılınca 200 | PASS |
| 8 | Öğretmen cihaz bağını kaldırır | PASS |
| 9 | 5 yanlış PIN → 429 (60 sn), doğru PIN de bu sürede 429 | PASS |

## Çıktı parçaları

```
== 1 ilk giris baglama (A: Elif)
{"systemOpen":true,"device":{"id_short":"DAC70480","shared":false,"bound":null,"pendingRequest":null},"me":null}  [HTTP 200]
{"ok":true,"role":"student","redirect":"/ogrenci.html"}  [HTTP 200]
{"systemOpen":true,"device":{"id_short":"DAC70480","shared":false,"bound":{"role":"student","name":"Elif","masked":"E*** K.","studentNo":"1041"},"pendingRequest":null},"me":{"role":"student","name":"Elif"}}  [HTTP 200]
== 2 ayni cihazda ikinci ogrenci -> device_locked
{"error":"device_locked","message":"Bu cihaz başka bir hesaba bağlı. Öğretmeninden yardım iste.","boundMasked":"E*** K."}  [HTTP 403]
== 3 logout baglamayi korur
{"ok":true}  [HTTP 200]
{"systemOpen":true,"device":{...,"bound":{"role":"student","name":"Elif","masked":"E*** K.","studentNo":"1041"},...},"me":null}  [HTTP 200]
{"ok":true,"role":"student","redirect":"/ogrenci.html"}  [HTTP 200]
== 4 cerez silindi (yeni jar B) -> account_on_other_device
{"error":"account_on_other_device","message":"Hesabın başka bir cihaza bağlı. Öğretmenine istek gönderildi.","requestId":"1318783d7583"}  [HTTP 409]
{"error":"account_on_other_device",...,"requestId":"1318783d7583"}  [HTTP 409]
{"systemOpen":true,"device":{"id_short":"BD046002","shared":false,"bound":null,"pendingRequest":{"id":"1318783d7583"}},"me":null}  [HTTP 200]
== 5 ogretmen onayi (T)
{"ok":true,"role":"teacher","redirect":"/ogretmen.html"}  [HTTP 200]
[{"id":"1318783d7583","account":{"role":"student","name":"Elif Kaya","studentNo":"1041"},"fromDevice":{"id_short":"DAC70480","label":"curl DAC7"},"toDevice":{"id_short":"BD046002","label":"curl BD04"},"createdAt":"..."}]  [HTTP 200]
{"ok":true,"status":"approved"}  [HTTP 200]
A: {"error":"unauthorized","message":"Önce giriş yapmalısın."}  [HTTP 401]
B: {"ok":true,"role":"student","redirect":"/ogrenci.html"}  [HTTP 200]
== 5b ogrenci ogretmen ucuna giremez
{"error":"forbidden","message":"Bu işlem sadece öğretmen içindir."}  [HTTP 403]
== 6 paylasimli cihaz (C) iki ogrenci
{"ok":true}  [HTTP 200]                       (POST /api/devices/2FA75977/shared {"shared":true})
{"ok":true,"role":"student","redirect":"/ogrenci.html"}  [HTTP 200]   (1044 Mert)
{"ok":true,"role":"student","redirect":"/ogrenci.html"}  [HTTP 200]   (1043 Zeynep)
== 7 sistem kapali -> 423
{"ok":true,"systemOpen":false}  [HTTP 200]
{"error":"system_closed","message":"Ders henüz başlamadı."}  [HTTP 423]
{"ok":true,"role":"student","redirect":"/ogrenci.html"}  [HTTP 200]   (kapalıyken yeni giriş)
{"ok":true,"systemOpen":true}  [HTTP 200]
{"title":"Kesirler: Eş parçalar",...}  [HTTP 200]
== 8 unbind
{"ok":true}  [HTTP 200]
{"systemOpen":true,"device":{"id_short":"DAC70480","shared":false,"bound":null,"pendingRequest":null},"me":null}  [HTTP 200]
== 9 rate limit (E)
{"error":"bad_credentials","message":"Öğrenci no ya da PIN yanlış."}  [HTTP 401]   x4
{"error":"too_many","message":"Çok fazla deneme. 60 sn sonra tekrar dene.","retryAfter":60}  [HTTP 429]   (5. yanlış)
{"error":"too_many",...,"retryAfter":60}  [HTTP 429]   (doğru PIN de bekler)
== 0
Set-Cookie: es_device=d605...; Max-Age=34560000; Path=/; HttpOnly; SameSite=Strict
Cache-Control: no-store
{"error":"bad_origin","message":"İstek reddedildi."}  [HTTP 403]
{"error":"not_json","message":"İstek JSON olmalı."}  [HTTP 415]
{"error":"too_large","message":"İstek çok büyük."}  [HTTP 413]
enc-slash traversal 403
```

Test bittikten sonra `node seed.js` ile db.json başlangıç haline döndürüldü.

---

# Sözleşme 2 testleri (Sınıfım, ödev/video, veli) — 2026-12-19

Sunucu `DATA_DIR=<geçici klasör> PORT=18091 node server.js` ile başlatıldı (geçici klasörde `node seed.js` ile taze db; gerçek `data/` dokunulmadı), test sonrası PID ile kapatıldı.
Jar'lar: T öğretmen, E Elif 1041, BA Baran 1042, Z Zeynep 1043, V1 veli1041, V2 veli1042.

| # | Senaryo | Sonuç |
|---|---------|-------|
| 10 | Veli girişi → redirect /veli.html, /api/state.me.role="parent", cihaz veliye bağlanır (maskeli "A*** K.") | PASS |
| 11 | Öğretmen taslak ödev oluşturur (3 soru) → öğrenci listesinde yok, GET → 404 | PASS |
| 12 | Taslak PUT (yalnız başlık) 200; gönderim sonrası PUT → 409 not_draft; gönderilmişi DELETE → 409; taslak DELETE 200 | PASS |
| 13 | Seçili öğrencilere gönder [1041,1043] → Elif görür, Baran (hedef dışı) listede görmez, GET → 404 | PASS |
| 14 | Açmadan teslim → 409 not_opened; açınca startedAt yazılır, yanıtta `answer` alanı YOK (0 eşleşme) | PASS |
| 15 | Teslim (1 doğru, 1 yanlış, 1 boş) → {correct:1,wrong:1,blank:1,durationSec:2} (sunucu saati, 2 sn bekleme); tekrar teslim → 409 | PASS |
| 16 | Teslim sonrası GET → doğru cevaplar + perQuestion | PASS |
| 17 | Öğretmen /students/1041 → durationSec, correct/wrong/blank, soru bazında given/answer/result | PASS |
| 18 | /contents/:id/results → q2: wrong 2, wrongOptionCounts [0,0,0,2], commonWrongOption 3; öğrenci listesi süre+puan | PASS |
| 19 | /teacher/class özetleri seed ile tutarlı (Mert 0 done/3 notStarted, Baran 1 inProgress) | PASS |
| 20 | Geri çek → öğrenci listesinde yok, GET → 404; sonuçlar öğretmen/veli tarafında korunur | PASS |
| 21 | Veli 1041 overview: yalnız Elif, done/notDone, video watched, notlar; n1 okundu 200; n2 (1042'nin notu) → 404 | PASS |
| 22 | Veli → /api/teacher/students/1042 403, /api/student/* 403; veli1042 overview yalnız Baran | PASS |
| 23 | Öğrenci → /api/teacher/*, /api/parent/* 403 | PASS |
| 24 | Öğretmen not bırakır (201), ?studentNo= filtre; konu ekle 201 | PASS |
| 25 | Sistem kapalı → /api/student/contents 423 | PASS |
| 26 | Video yükleme: image/png → 415; öğrenci → 403; 2 MB video/mp4 → 201, sunucu adı `<32hex>.mp4` | PASS |
| 27 | Gönderilmeden öğrenci /media → 404; öğretmen Range 100-1099 → 206 + doğru baytlar (cmp); tam GET cmp eşit; aralık dışı → 416 | PASS |
| 28 | Hedef öğrenci Range `-500` → 206; hedef dışı öğrenci 404; veli1041 206; veli1042 404; oturumsuz 401; `/media/..%2fdb.json` 404 | PASS |
| 29 | video-complete → watched; öğretmen detayında video_watched | PASS |
| 30 | Aşırı boyut: Content-Length 201 MB → hemen 413; chunked 210 MB akış → 413, `.part` silindi | PASS |
| 31 | 150 MB yükleme (2 kez, biri akışlı -T) → 201; tepe RSS 64 MB → 107 MB (gövde bellekte tutulmuyor) | PASS |
| 32 | Eski CONTRACT.md senaryoları 0–9 yeniden (ayrı taze db) | PASS (hepsi) |

## Çıktı parçaları (Sözleşme 2)

```
{"ok":true,"role":"parent","redirect":"/veli.html"}  [HTTP 200]
{"systemOpen":true,"device":{...,"bound":{"role":"parent","name":"Ayşe","masked":"A*** K."},...},"me":{"role":"parent","name":"Ayşe"}}
== taslak öğrenciye görünmez
0
{"error":"not_found","message":"Ödev bulunamadı."}  [HTTP 404]
== send [1041,1043]
{"ok":true,"status":"sent","targets":["1041","1043"],"targetCount":2}  [HTTP 200]
== Elif açar (cevap sızıntısı yok)
{"id":"c-840f2cda89",...,"status":"in_progress","questions":[{"id":"q1","text":"S1?","options":["a","b","c","d"]},...]}  [HTTP 200]
== teslim
{"correct":1,"wrong":1,"blank":1,"scorePct":33,"durationSec":2}  [HTTP 200]
{"error":"already_submitted","message":"Bu ödevi zaten teslim ettin."}  [HTTP 409]
== öğretmen detay 1041
"status":"done","durationSec":2,"correct":1,"wrong":1,"blank":1,"scorePct":33,"perQuestion":[{"qid":"q1",...,"given":2,"answer":2,"result":"correct"},{"qid":"q2",...,"given":3,"answer":0,"result":"wrong"},{"qid":"q3",...,"given":null,"answer":1,"result":"blank"}]
== results
{"qid":"q2",...,"correct":0,"wrong":2,"blank":0,"wrongOptionCounts":[0,0,0,2],"commonWrongOption":3}
== withdraw
{"ok":true,"status":"withdrawn"}  [HTTP 200]  → öğrenci GET {"error":"not_found",...} [HTTP 404]
== veli
"student":{"no":"1042","name":"Baran Demir"}          (veli1042 yalnız kendi çocuğu)
{"ok":true,"readAt":"2026-12-19T11:13:23.334Z"}  [HTTP 200]   (veli1041 → n1)
{"error":"not_found","message":"Not bulunamadı."}  [HTTP 404] (veli1041 → n2/1042)
== video
{"error":"bad_media_type","message":"Yalnız MP4 ya da WebM video yüklenebilir."}  [HTTP 415]
{"ok":true,"file":"media/0618ffa2ff81eadbc3d49734b5aaed18.mp4","src":"/media/0618...mp4","size":2000000,"type":"video/mp4"}  [HTTP 201]
HTTP/1.1 206 Partial Content / Content-Range: bytes 100-1099/2000000 / Content-Length: 1000 → range bytes match; full match
[HTTP 416] (bytes=5000000-)
{"error":"too_large","message":"Video en fazla 200 MB olabilir."}  [HTTP 413]   (Content-Length 201 MB ve chunked 210 MB)
rss before: 64056 KB ... peak rss during: 107524 KB   (2 × 150 MB yükleme)
== eski 0–9: hepsi beklenen kodlar (403/415/413, bind, device_locked, 409+istek, onay, paylaşımlı, 423, unbind, 429)
```

Test medyası silindi; `node seed.js` ile gerçek `data/db.json` başlangıç haline döndürüldü.

## Demo bilgisayarı (2026-12-19)
Sunucunun çalıştığı bilgisayardaki tarayıcı (localhost ya da bu makinenin LAN IP adresi) paylaşımlı cihaz sayılır; aynı bilgisayardan öğretmen, öğrenci ve veli sırayla girilebilir. Cihaz kilidini bu bilgisayardan denemek ya da TESTS.md senaryolarını curl ile yeniden çalıştırmak için: `DEMO_LOCAL=0 node server.js`.

## Sözleşme 3 — soru türleri (2026-12-19)
`DEMO_LOCAL=0 DATA_DIR=<geçici> PORT=18093 node server.js`, aynı DATA_DIR ile `node seed.js`. Jar'lar: T öğretmen, A Elif, B Baran, C Zeynep, M Mert, P veli1041, P2 veli1042.

| # | Senaryo | Sonuç |
|---|---------|-------|
| 40 | Taslak: mc (türsüz) + tf + match (3 çift) + open (sample, maxLen 100) → 201, öğretmen GET her soruda `type` | PASS |
| 41 | Geçersizler → 400: tf answer "true"/yok, match 1 çift / 7 çift / sağ tekrar ("b"/"B") / boş sağ, open boş metin / maxLen 49 / 2001, bilinmeyen tür, mc 3 seçenek, mc answer 4 | PASS (12/12) |
| 42 | Öğretmen GET gövdesiyle PUT (fazladan alanlar) → 200; gönder [1041,1042,1043] | PASS |
| 43 | Öğrenci GET: `answer`/`pairs`/`sample`/`answerMap` 0 eşleşme; match left/right id'leri öğrenciye özel HMAC (L…/R… 10 hex), sağ sıra öğrenciye göre farklı, tekrar GET aynı | PASS |
| 44 | Teslim geçersiz → 400: başka öğrencinin match id'leri, tf "true"/1, mc true, match dizi, bilinmeyen rightId, open sayı, open 101 > maxLen | PASS (8/8) |
| 45 | Elif: mc doğru, tf yanlış, match 1/3 (bir sol boş), open metin → {correct1,partial1,wrong1,pending1,scorePct44,scoreFinal:false}; Baran: match hepsi yanlış (aynı sağ iki kez), open sadece boşluk → blank | PASS |
| 46 | Teslim sonrası öğrenci GET: answer/pairs/answerMap/sample + perQuestion (match rows, open teacherFeedback) | PASS |
| 47 | Öğretmen /students/1041 perQuestion türe göre: mc given/answer index, tf bool, match [{left,givenRight,correctRight,ok}] + points 0.33, open given metin + answer=sample, result pending | PASS |
| 48 | GET /api/teacher/grading?contentId= → Elif ve Zeynep açık uçlu; tümü → seed c-mix1/1042 dahil 3 | PASS |
| 49 | POST grading geçersiz: result "meh" 400, mc sorusu 400, boş cevap 409 blank_answer, teslimsiz öğrenci 404, geri bildirim 501 kr 400, öğrenci → 403 | PASS |
| 50 | Elif partial → scorePct 46, scoreFinal true; sonra correct'a değiştir → 58, öğrenci teacherFeedback "Güzel." görür | PASS |
| 51 | Results türe göre: mc commonWrongOption, tf wrong, match confusions + mostConfused, open pending/correct/partial/wrong; öğrenci satırı scoreFinal/pendingCount; summary.pendingCount | PASS |
| 52 | Seed c-mix1: Elif 92 final (açık uçlu kısmi), Baran 50 pending 1, Zeynep match kısmi 54 final; mostConfused {Ateş böceğinin parlaması → Kimyasal enerji → ısı enerjisi, 2}; taslak c-atp2 türleri mc×5,tf,match,open | PASS |
| 53 | Sınıf özeti summary.pendingCount/scoreFinal; içerik listesinde pendingCount | PASS |
| 54 | Veli overview done[] scoreFinal/pendingCount (veli1042: karışık ödev scoreFinal false); açık uçlu metin / perQuestion / feedback 0 eşleşme | PASS |
| 55 | 6 açık uçlu × 2000 "ğ" (24 KB gövde) teslim → 200 (öğrenci submit gövde sınırı 128 KB); hepsi pending → scorePct null | PASS |
| 56 | Eski CONTRACT-2 hızlı tekrar: türsüz mc taslak gizli, hedef dışı 404, açmadan 409, teslim/tekrar 409, commonWrongOption 3, geri çek 404, rol 403'leri, sistem kapalı 423, video-complete, seed c-atp1 sonuçları; DEMO_LOCAL=0'da device_locked sürüyor | PASS |

Sonunda `node seed.js` ile `data/db.json` sıfırlandı.
