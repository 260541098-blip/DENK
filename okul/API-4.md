# API-4 — Sözleşme 4 uçları (backend kesin şekiller)

CONTRACT 1–3 kuralları geçerli: tüm POST/PUT/DELETE aynı köken (Origin/Referer) ister, gövde JSON, hata gövdesi her zaman
`{error:"<kod>", message:"<Türkçe>"}` (+ ek alanlar). Ortak hata kodları: 401 `unauthorized` (oturum yok), 403 `forbidden`
(yanlış rol), 404 `not_found`, 400 `bad_request` (doğrulama; message kullanıcıya gösterilebilir), 409 çakışma kodları,
413 `too_large`, 415 `not_json`, 423 `system_closed` (öğrenci uçları, sistem KAPALI iken — istisnalar belirtilmiştir),
429 `too_many` {retryAfter:sn}.

Tarihler ISO-8601 (UTC). `name` alanları "Ad Soyad". Öğrenci kimliği her yerde `studentNo` (metin, ör. "1042").

Neden kodları (reason): `confused` Kavramları karıştırdım · `misread` Soruyu anlamadım · `slip` Yanlışlıkla bastım ·
`unsure` Emin değildim / tahmin ettim · `tech` Ses ya da görüntü sorunu vardı · `reading` Okumakta zorlandım ·
`time` Vaktim yetmedi.

---------------------------------------------------------------------------------------------------------------

## 1. Yanlışın nedeni

### POST /api/student/contents/:id/reasons  (öğrenci)
Gövde: `{"reasons": {"q1": "confused", "q3": null}}` — verilen anahtarlar güncellenir, `null` kaldırır, verilmeyenler aynen kalır.
Yalnız teslim edilmiş ödevde ve sonucu `wrong` | `partial` | `blank` olan sorular için.
- 200 `{"ok":true, "reasons":{"q1":"confused"}}` (güncel tüm nedenler)
- 404 `not_found` (içerik görünmüyor) · 409 `not_submitted` (önce teslim et) · 400 `bad_request` (bilinmeyen kod / soru id /
  sonucu doğru ya da değerlendirme bekleyen soru)

### Mevcut uçlara eklenenler
- Öğrenci GET /api/student/contents/:id (teslim sonrası): `result.reasons: {qid: code}` ve her
  `result.perQuestion[i].reason: code|null`, `result.perQuestion[i].reasonAllowed: bool`.
- Öğretmen GET /api/teacher/students/:no → `items[i].perQuestion[j].reason: code|null`; `items[i].source: "app"|"paper"`.
- Öğretmen GET /api/teacher/contents/:id/results → `questions[i].reasonCounts: {confused:1, tech:1}` (yalnız >0 olanlar),
  `students[i].source`.

## 2. Destek önerileri

Öneri nesnesi:
```json
{
  "id": "sg-1a2b3c4d", "contentId": "c-atp1", "contentTitle": "ATP: Hücrenin enerji parası",
  "qid": "q1", "questionText": "…",
  "group": ["1042"], "groupNames": ["Baran Demir"],
  "cause": "concept", "causeLabel": "Kavram karışıklığı",
  "confidence": "yüksek",
  "evidence": ["Baran Demir nedeni: Kavramları karıştırdım", "2 öğrenci aynı yanlış seçeneği seçti: \"Glikoz\""],
  "uncertainty": "Bu bir olasılıktır, teşhis değildir. …",
  "action": { "kind": "control_question", "text": "…destek notu…",
              "question": {"type":"mc","text":"…","options":["…","…","…","…"],"answer":1},
              "contentId": null },
  "status": "open", "createdAt": "…", "decidedAt": null
}
```
- cause ∈ `concept` | `comprehension` | `access` | `slip` | `unknown`; confidence ∈ `düşük` | `orta` | `yüksek`.
- action.kind ∈ `support_note` | `resend_simplified` | `video` | `control_question`. `action.question` yalnız
  `control_question`'da var (mc / tf / match; open yok). `action.contentId` yalnız `video`'da (o konudaki gönderilmiş video).
- status ∈ `open` | `approved` | `rejected` | `self` ("ben hallederim": öğrenciye hiçbir şey gitmez).

### Öneri kuralları (sunucu, kural tabanlı; lib/support.js başındaki yorumla aynı)
Gönderilmiş/geri çekilmiş her ödevde, teslim etmiş her öğrencinin `wrong` | `partial` | `blank` her sorusu için neden belirlenir:
1. Öğrenci neden seçtiyse: `confused`→concept, `unsure`→concept, `misread`/`reading`→comprehension, `tech`/`time`→access,
   `slip`→slip.
2. Neden yoksa ve soru test (mc) ise ve aynı yanlış seçeneği ≥2 öğrenci seçtiyse → concept.
3. Aksi halde → unknown.
Aynı (ödev, soru, neden) öğrencileri tek öneride gruplanır.
Güven: concept → yüksek (confused + aynı yanlış seçenek ≥2 kanıtı birlikte) / orta (yalnız biri) / düşük (yalnız `unsure`);
comprehension → yüksek (grupta okuma ayarı açık öğrenci varsa ya da ≥2 öğrenci) yoksa orta; access → ≥2 öğrenci yüksek, yoksa
orta; slip → orta; unknown → düşük.
Eylem: concept → control_question (kısa açıklama + eşdeğer soru; soru taslağı orijinalin kopyası, öğretmen düzenler);
comprehension → resend_simplified (sadeleştirilmiş anlatım + sesli okuma önerisi); access → support_note (cihaz/ses kontrolü,
`time` için ek süre); slip → control_question (yalnız kontrol sorusu, kısa not); unknown → konuda gönderilmiş video varsa
`video` (contentId), yoksa support_note.
Açık öneriler her GET'te yeniden hesaplanır (grup değişebilir, neden değişince kaybolabilir). Kararlı öneriler donar; kararlı
öneride olmayan yeni öğrenciler için aynı neden yeni açık öneri doğar.
Erişilebilirlik ayarı yalnız kanıt/güven için kullanılır ("okuma ayarı açık"), teşhis olarak değil.

### GET /api/teacher/suggestions?status=open|approved|rejected|self   (status verilmezse hepsi)
- 200 `[Suggestion…]` — sıralama: güven (yüksek→düşük), sonra grup büyüklüğü.
- 400 `bad_request` (geçersiz status)

### POST /api/teacher/suggestions/:id
Gövde: `{"decision":"approve"|"reject"|"self", "text"?: "≤1000", "question"?: {…soru, mc/tf/match…}}`
- approve: `text` verilirse action.text yerine o gider. `question` verilirse (yalnız control_question öneride) doğrulanıp kullanılır.
  Grubun her öğrencisine Destek kutusunda bir `note` (text) ve control_question ise bir `control` maddesi oluşur.
- 200 `{"ok":true, "suggestion":{…status:"approved"…}, "created": 2}` (oluşan destek maddesi sayısı)
- 404 `not_found` · 409 `already_decided` (open değil) · 400 `bad_request` (decision geçersiz, metin boş/uzun, soru geçersiz,
  question verildi ama öneri control_question değil)

### POST /api/teacher/suggestions/:id/adapt   — "Yapay zekâ ile uyarla"
Gövde: `{"text"?: "uyarlanacak metin (yoksa action.text)"}` (≤1000). Prompt'a yalnız soru metni + neden etiketi + metin girer;
öğrenci adı/no ASLA girmez. Yerel Ollama `127.0.0.1:11434`, model `OLLAMA_MODEL` (vars. `qwen2.5:3b`), 20 sn zaman aşımı.
Hız sınırı: öğretmen başına 5 sn'de 1.
- 200 `{"ok":true, "text":"sadeleştirilmiş taslak", "model":"qwen2.5:3b"}` — yalnız öğretmene taslak; hiçbir yere kaydedilmez.
  Arayüz bunu metin kutusuna koyar, öğretmen onaylarsa `text` ile approve eder.
- 503 `ai_unavailable` (Ollama kapalı/zaman aşımı/boş yanıt) → arayüz "Yerel yapay zekâ kapalı" der.
- 404 · 429 `too_many`

## 3. Kontrol sorusu, Destek kutusu

### GET /api/student/support   (öğrenci)
```json
[ {"kind":"note", "id":"sp-…", "text":"…", "done":false, "createdAt":"…"},
  {"kind":"control", "id":"sp-…", "text":"Kontrol sorusu (ipucusuz)", "createdAt":"…",
   "question": {"id":"cq", "type":"mc", "text":"…", "options":["…","…","…","…"]},
   "done":false} ]
```
Cevaplanmış control: `done:true, result:"correct"|"partial"|"wrong"|"blank", myAnswer, answer` (doğru cevap ancak cevaptan sonra).
Soru gövdesi CONTRACT-3 güvenli biçiminde (match: left/right id'li, öğrenciye özel).

### POST /api/student/support/:id/answer
- note: gövde `{}` → "Okudum" (done:true). 200 `{"ok":true,"done":true}`
- control: `{"answer": <türe göre cevap, null=boş>}` → 200 `{"ok":true,"done":true,"result":"correct","answer":1}`
- 404 (başkasının ya da yok) · 409 `already_answered` (control bir kez) · 400 (tür dışı cevap)

### İlk → kontrol kaydı
Her control maddesi: `firstResult` (ödevdeki ilk sonuç) ve `controlResult` (null = henüz yok).
- Öğretmen GET /api/teacher/students/:no → yeni `controls: [{id, contentId, contentTitle, qid, questionText, firstResult,
  controlResult, answeredAt}]` ve `support: [{id, kind, text, done, createdAt}]`.
- Rapor (§9) `controlComparison`.

## 4. Yardım mesajları ve duyuru

Hazır düğme kodları (preset): `repeat` Tekrar anlatır mısınız? · `slower` Daha yavaş · `didnt_understand` Soruyu anlamadım ·
`break` Mola istiyorum · `understood` Anladım.

### POST /api/student/messages   (öğrenci)
Gövde: `{"preset"?: code, "text"?: "≤300"}` — en az biri. Hız sınırı: öğrenci başına 30 sn'de 1 (sunucu saati, db'de kalıcı).
- 201 `{"ok":true, "message":{"id":"m-…","preset":"slower","text":null,"createdAt":"…","seenAt":null}}`
- 429 `too_many` {retryAfter} · 400 `bad_request`

### GET /api/student/feed   (öğrenci; SİSTEM KAPALIYKEN DE çalışır, 423 vermez)
```json
{ "systemOpen": true,
  "announcements": [{"id":"an-…","text":"…","createdAt":"…"}],
  "supportCount": 2,
  "seenMessages": [{"id":"m-…","preset":"repeat","text":null,"createdAt":"…","seenAt":"…"}],
  "live": {"active":true,"id":"lv-…"} }
```
- announcements: aktif duyurular, yeniden eskiye, en çok 3. Kapatma istemcide (id ile hatırla).
- supportCount: done=false destek maddesi sayısı (sistem kapalıyken 0).
- seenMessages: öğrencinin "görüldü" olan son 5 mesajı (son 24 saat). Arayüz bilmediği id için "Öğretmenin mesajını gördü" der.
- live: canlı soru var mı (ayrıntı GET /api/student/live).

### GET /api/teacher/inbox
```json
{ "unread": 1,
  "items": [ {"id":"m-…","from":"student","studentNo":"1042","name":"Baran Demir",
              "preset":"didnt_understand","presetLabel":"Soruyu anlamadım","text":null,
              "createdAt":"…","seenAt":null},
             {"id":"m-…","from":"parent","studentNo":"1041","name":"Ayşe Kaya","childName":"Elif Kaya",
              "preset":null,"text":"…","noteId":"n1","createdAt":"…","seenAt":"…"} ] }
```
Yeniden eskiye, en çok 100. `?unseen=1` yalnız görülmemişler.
### POST /api/teacher/inbox/:id/seen → 200 `{"ok":true,"seenAt":"…"}` · 404
### POST /api/teacher/inbox/seen-all → 200 `{"ok":true,"count":N}`

### Duyurular (öğretmen)
- POST /api/teacher/announcements `{"text":"≤500"}` → 201 `{"id","text","createdAt","active":true}` · 400
- GET  /api/teacher/announcements → `[{id,text,createdAt,active}]` (yeniden eskiye, son 20)
- DELETE /api/teacher/announcements/:id → 200 `{"ok":true}` (pasif olur, öğrencide kaybolur) · 404

## 5. Veli: mesaj, aile görevi, özet

### POST /api/parent/messages   (veli)
Gövde: `{"text":"≤500", "noteId"?: "n1", "studentNo"?: "1041"}` — noteId verilirse o notun altına yanıt (not kendi çocuğuna
ait olmalı). studentNo yalnız birden çok çocuklu velide gerekir (vars. ilk çocuk). Hız sınırı: veli başına 30 sn'de 1.
- 201 `{"ok":true,"message":{"id","text","noteId","createdAt","seenAt":null}}`
- 400 · 404 (not başkasının) · 429

### Aile görevi
Nesne: `{id, topicId, topic, title, steps:[≤5], talkQuestion, note, targets:"all"|[studentNo], createdAt, active}`.
- POST /api/teacher/family-tasks `{"topicId"?, "title":"≤120", "steps":["≤200", …1–5], "talkQuestion":"≤300",
  "note"?: "≤300 (vars. 'Konuyu bilmeniz gerekmez.')", "targets":"all"|["1041",…]}` → 201 nesne (+ `doneCount`, `targetCount`).
  Oluşturmak = velilere göndermek (öğretmen eylemi).
- GET /api/teacher/family-tasks → `[{…, targetCount, doneCount, done:[{studentNo,name,done,note,at}]}]`
- DELETE /api/teacher/family-tasks/:id → 200 (geri çekilir, velide kaybolur)
- POST /api/parent/family-tasks/:id `{"done":true|false, "note"?: "≤300", "studentNo"?}` → 200 `{"ok":true,"done":true,"note":…,"at":…}`
  · 404 (çocuğuna hedeflenmemiş/geri çekilmiş)

### GET /api/parent/overview — her çocuk nesnesine eklenenler
```json
{ "student":{…}, "done":[…], "notDone":[…], "videos":[…],
  "notes":[{"id","text","fromTeacher","createdAt","readAt",
            "replies":[{"id","text","createdAt","seenAt"}]}],
  "familyTasks":[{"id","title","topic","steps":[…],"talkQuestion","note","createdAt",
                  "done":false,"doneNote":null,"doneAt":null}],
  "summary":{"good":["…"],"attention":["…"],"disclaimer":"Bu kesin bir yargı değildir; öğretmenin gözlemleriyle birlikte düşünün."},
  "messages":[{"id","text","noteId","createdAt","seenAt"}] }
```
Özet kuralları (soru bazında detay YOK): good — tüm gönderilmiş ödevler teslim; son teslimlerin ortalaması ≥70 (yalnız
scoreFinal olanlar); izlenen video; kontrol sorusunda doğru ("destek sonrası kendi başına çözdü"); aile görevi yapıldı.
attention — süresi geçmiş ve teslim edilmemiş ödev; yarım bırakılan ödev; ortalama <50; izlenmemiş video. Boşsa
nötr bir cümle döner.

## 6. Okuma ve ses ayarları

### GET /api/me/prefs   (her rol; sistem kapalıyken de)  → 200 `{"prefs":{…}, "updatedAt":"…"|null}`
### PUT /api/me/prefs  gövde `{"prefs":{…}}` → 200 aynı şekil. Bilinmeyen anahtar → 400. Tam değiştirme (verilmeyen = vars.).
Anahtarlar (mevcut `es_a11y` localStorage ile aynı + yeniler):
| anahtar | tür | vars. |
|---|---|---|
| text | 1\|2\|3 (Normal/Büyük/Çok büyük) | 1 |
| hc | bool yüksek karşıtlık | false |
| spacing | bool geniş aralık (disleksi) | false |
| calm | bool hareketi azalt | false |
| dark | bool koyu ekran | false |
| lineFocus | bool okunan satırı vurgula | false |
| bigButtons | bool büyük düğmeler | false |
| patterns | bool renk yanında desen | false |
| tts | bool sesli okuma | false |
| ttsRate | sayı 0.5–2 | 1 |
| simple | bool kısa ve sade anlatım | false |
Hesaba bağlıdır (paylaşımlı tablette başka cihazdan girişte aynı ayarlar gelir).
### Öğretmen görünümü: GET /api/teacher/class her öğrenciye `activePrefs: ["text","tts"]` (vars. dışı olan anahtarlar; ttsRate
hariç), `helpPending: N` (görülmemiş mesaj), `lastAssignment: {contentId,title,status}|null`. GET /api/devices'te bağlı öğrenci
için `bound.activePrefs` YOK (Sınıfım'dan alın).

## 7. Terim sözlüğü
Nesne: `{id, topicId, topic, term, tr, en, ar}` (en/ar null olabilir). Sınırlar: term ≤60, tr/en/ar ≤300.
- GET /api/teacher/glossary?topicId= → `[…]` (terime göre sıralı)
- POST /api/teacher/glossary `{"topicId","term","tr","en"?,"ar"?}` → 201 · 400 · 409 `duplicate` (aynı konuda aynı terim)
- DELETE /api/teacher/glossary/:id → 200 · 404
- GET /api/student/glossary?topicId= → `[…]`. topicId verilmezse öğrenciye gönderilmiş içeriklerin konularındaki tüm terimler.
  Arayüz: `ar` metnini `dir="rtl" lang="ar"` ile göster.

## 8. Öğrenciye özel ilerleme
### GET /api/student/progress
```json
{ "topics":[ {"topicId":"t-atp","title":"ATP ve enerji dönüşümü","stage":2,
              "stageKey":"practicing","stageLabel":"Alıştırıyor",
              "stages":["Başladı","Alıştırıyor","Kendi başına yapıyor"],
              "assignmentsDone":2,"assignmentsTotal":3,"controlsPassed":1,"controlsTotal":1,
              "message":"Alıştırmaya devam ediyorsun."} ] }
```
stage: 0 notStarted "Henüz başlamadı" · 1 started (konuda bir içerik açıldı) · 2 practicing (≥1 ödev teslim) ·
3 independent (konudaki tüm gönderilmiş ödevler teslim VE kontrol sorusu varsa hepsi doğru, yoksa ortalama ≥70 (puan
gösterilmez)). Sıralama/karşılaştırma/puan yok.

## 9. Rapor
### GET /api/teacher/contents/:id/report  (gönderilmiş/geri çekilmiş ödev; video/taslak → 404)
```json
{ "content":{…meta}, "summary":{"targeted","done","avgScorePct","avgDurationSec","pendingCount","paperCount"},
  "hardest":[{"qid","type","text","correct","partial","wrong","blank","missRate":0.5}],          // en çok 3, missRate>0
  "reasonGroups":[{"suggestionId","qid","questionText","cause","causeLabel","confidence","status",
                   "students":[{"studentNo","name"}]}],
  "controlComparison":[{"studentNo","name","qid","questionText","firstResult","controlResult"}],
  "reviewPlan":[{"dayOffset":1,"date":"YYYY-MM-DD","qid","questionText","students":[{"studentNo","name"}],"why":"…"}],
  "parentNoteDrafts":[{"studentNo","name","text"}],
  "generatedAt":"…" }
```
Tekrar planı kuralları: zor her soru için 1. gün → ilk sonucu yanlış/boş olup kontrolü doğru OLMAYANLAR; 3. gün → ilk
sonucu doğru olmayan herkes (kontrolü geçen dahil, pekiştirme); 7. gün → en zor soru için tüm hedef sınıf. Boş grup çıkmaz.
Veli notu taslakları teslim etmiş/etmemiş her öğrenci için; soru bazında detay içermez. "Veliye gönder" = mevcut
POST /api/teacher/notes {studentNo, text} (öğretmen onayı = o tıklama).

## 10. Kâğıt ödev
### GET /api/teacher/contents/:id/print  (öğretmen; yazdir.html bunu kullanır; taslak da yazdırılabilir; video → 404)
```json
{ "content":{"id","title","topic","topicId","dueAt"},
  "questions":[ {"id":"q1","type":"mc","n":1,"text","options":["…"×4]},
                {"id":"q3","type":"tf","n":3,"text"},
                {"id":"q5","type":"match","n":5,"text","left":[{"num":1,"text"}],"right":[{"letter":"A","text"}]},
                {"id":"q6","type":"open","n":6,"text","maxLen":600,"lines":6} ],
  "glossary":[{term,tr,en,ar}] }
```
Doğru cevap YOK. Eşleştirmede sağ sütun içeriğe özgü sabit karışık sırada (her yazdırmada aynı).
### POST /api/teacher/contents/:id/paper
Gövde: `{"studentNo":"1044", "answers":{ "q1":1, "q3":false, "q5":{"1":"C","2":"A"}, "q6":"metin"|null }, "overwrite"?: bool}`
- mc: 0–3|null · tf: bool|null · match: {solNumarası(1..n): harf|null} (print'teki harf/numara) · open: metin|null (≤maxLen).
- Kayıt: `source:"paper"`, `startedAt:null`, süre null ("kâğıt"). Uygulamada yarım (teslim edilmemiş) kayıt varsa üzerine yazılır.
- 200 `{"ok":true, "source":"paper", "durationSec":null, …puan özeti (CONTRACT-3 scoreSummary)}`
- 404 (içerik taslak/video/yok; öğrenci yok ya da hedefte değil) · 409 `already_submitted` (teslim var, `overwrite:true` yoksa;
  uygulamadan teslim edilmiş kayıt overwrite ile de değiştirilemez → 409 `app_submission`) · 400 (geçersiz cevap)

## 11. Sıra görünümü + bağlantı
- GET /api/teacher/class: yukarıdaki ek alanlar (activePrefs, helpPending, lastAssignment).
- GET /api/teacher/seating → `{"cols":4, "order":["1041","1042",null,"1043","1044"]}` (vars. cols 4, öğrenci no sırası)
- PUT /api/teacher/seating `{"cols":2–8, "order":[studentNo|null …≤64]}` → 200 aynı şekil. Bilinmeyen/tekrarlı no → 400.
  Listede olmayan öğrenciler sona eklenir.
- GET /api/teacher/connect → `{"port":8080, "urls":["http://192.168.1.20:8080"], "localUrl":"http://localhost:8080"}`
  (IPv4, iç olmayan arayüzler; boşsa urls []). QR'ı istemci vendor kütüphanesiyle üretir.

## 12. Canlı soru
- POST /api/teacher/live `{"contentId","qid"}` → herhangi bir ödev (taslak dahil, öğretmenin kendi eylemi) → 201 durum (aşağıda).
  Aktif soru varsa onu bitirip yenisini başlatır. 404 içerik/soru yok.
- DELETE /api/teacher/live → 200 `{"ok":true, …son durum, active:false}` · 409 `no_live`
- GET /api/teacher/live (2 sn yoklama) →
```json
{ "active":true, "id":"lv-…", "contentId","qid", "startedAt","endedAt":null,
  "question":{…tam soru, doğru cevap dahil},
  "answered":3, "total":4,
  "distribution": { "mc":[1,2,0,0] | "tf":{"true":2,"false":1} | "match":{"correct":1,"partial":1,"wrong":1} |
                    "open":["metin", …isimsiz], "blank":0, "correct":2 },
  "students":[{"studentNo","name","answered":true}] }
```
  Hiç canlı soru olmadıysa `{"active":false}`; bitmişse son soru `active:false` + sonuçlarla.
- GET /api/student/live → `{"active":false}` | `{"active":true,"id","question":{güvenli gövde},"myAnswer":…|null,"answered":bool}`
- POST /api/student/live `{"id"?, "answer":…}` → 200 `{"ok":true}` (bitene kadar değiştirilebilir) · 409 `no_live` · 400.
  Puana katılmaz, öğrenciye doğru cevap gösterilmez.

## 13. Demo sıfırlama
POST /api/teacher/reset `{"keepDevices":true|false}` → seed.js ile aynı veriye döner.
- keepDevices:true → cihaz bağları, bekleyen istekler ve oturumlar korunur.
- keepDevices:false → cihazlar, istekler ve TÜM oturumlar silinir (sıfırlayan öğretmen dahil; arayüz giriş sayfasına gitmeli).
- 200 `{"ok":true, "keepDevices":bool, "loggedOut":bool}` · 400 (keepDevices boolean değil)
Yüklenmiş video dosyaları diskte kalır (seed içeriği onlara bağlı değil).

---------------------------------------------------------------------------------------------------------------

## Seed id'leri (arayüz güvenebilir)
- Hesaplar: öğretmen `ogretmen`/`sinif2026`; öğrenci 1041 Elif / 1111, 1042 Baran / 2222, 1043 Zeynep / 3333, 1044 Mert / 4444;
  veli `veli1041`/`veli2026` (Ayşe Kaya → 1041), `veli1042`/`veli2026` (Hakan Demir → 1042).
- Konular: `t-atp`, `t-foto`. İçerikler: `c-atp1`, `c-foto1`, `c-foto2`, `c-vid1`, `c-atp2` (taslak), `c-mix1`.
- c-atp1 q1 (doğru: ATP): Baran ve Mert "Glikoz" seçti; Baran reason `confused`, Mert reason `tech`.
  Mert c-atp1'i teslim etmiş (diğer ödevlerde hiçbir şey yok).
- Öneriler: `sg-seed-atp1-q1-concept` (approved, Baran, control_question) ; Mert'in access önerisi açık (id hesaplanır;
  `GET /api/teacher/suggestions?status=open` içinde cause=access, qid=q1, group=["1044"]).
  Ayrıca nedenli: Elif c-atp1 q3 `slip`, Elif c-foto1 q5 `time`, Zeynep c-mix1 q5 `reading`.
- Destek: `sp-seed-note-1042` (note, Baran), `sp-seed-ctrl-1042` (control, Baran, firstResult wrong → controlResult correct).
- Mesajlar: `m-seed-1` (Baran, preset didnt_understand, görüldü), `m-seed-2` (Zeynep, preset slower, görülmedi),
  `m-seed-3` (veli Ayşe, n1 notuna yanıt, görülmedi).
- Duyuru: `an-seed-1`. Aile görevi: `ft-seed-1` (t-foto, tüm sınıf; Elif için Ayşe "Yaptık" işaretledi).
- Sözlük: 6 terim `g-atp`, `g-glikoz`, `g-mitokondri`, `g-fotosentez`, `g-klorofil`, `g-solunum` (TR/EN/AR).
- Tercihler: Elif `{text:2, tts:true}`, Zeynep `{spacing:true}`, Mert `{hc:true}`.
- Canlı soru: yok. Oturma düzeni: vars.
