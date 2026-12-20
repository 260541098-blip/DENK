# Sözleşme 4 — Takım arkadaşının prototipindeki özellikler (Sıra Arkadaşı → Eşit Sınıf)
CONTRACT 1–3 geçerli. Kaynak davranış (takım arkadaşının kodu, mantık referansı; mimari farklı: onlar socket.io canlı ders, biz ödev tabanlı + 5 sn yoklama): /tmp/claude-1000/s/340645154470/scratchpad/ref/ (js_ogretmen.js, js_ogrenci.js, js_veli.js, js_ortak.js, calisma-kagidi, *.html). Metinleri ve mantığı uyarlayabilirsiniz; GÖRÜNÜMLERİNİ ALMAYIN.
TASARIM DİLİ DEĞİŞMEZ (kullanıcı kuralı): mevcut renk/Lexend/bileşen/boşluk; yeni ekranlar mevcut sınıfları kullanır; maskot, konfeti, çizim YOK (başarı = sakin mesaj + ikon). Sıfır npm bağımlılığı; tek istisna QR için küçük MIT lisanslı tek dosya kütüphane public/vendor/ altına (lisans dosyasıyla). WebSocket yok, yoklama (polling) var. Her şey çevrimdışı.
Yapay zekâ teşhis koymaz; öneriler "olası", kanıtlı, belirsizlik notlu; öğretmen onaylamadan öğrenciye/veliye hiçbir şey gitmez (mevcut ilke).

## 1. Yanlışın nedeni (öğrenci seçer)
Teslim sonrası sonuç ekranında, yanlış/kısmen/boş her soru için isteğe bağlı tek dokunuş: "Kavramları karıştırdım", "Soruyu anlamadım", "Yanlışlıkla bastım", "Emin değildim / tahmin ettim", "Ses ya da görüntü sorunu vardı", "Okumakta zorlandım", "Vaktim yetmedi". Kodlar: confused, misread, slip, unsure, tech, reading, time. Değiştirilebilir.
- POST /api/student/contents/:id/reasons {reasons:{qid:code|null}}
- Öğretmen: öğrenci detayında soru yanında neden; Sonuçlar'da soru başına neden dağılımı (reasonCounts).

## 2. Destek önerileri (kural tabanlı, öğretmen onaylı)
Sunucu, gönderilmiş her ödev için yanlış/boş + neden + erişilebilirlik ayarları + yanlış seçenek kanıtından ÖNERİ üretir; aynı nedendeki öğrencileri gruplar.
Öneri: {id, contentId, qid, group:[studentNo], cause:"concept"|"comprehension"|"access"|"slip"|"unknown", confidence:"düşük"|"orta"|"yüksek", evidence:[metin], uncertainty: metin, action:{kind:"support_note"|"resend_simplified"|"video"|"control_question", text, contentId?}, status:"open"|"approved"|"rejected"|"self"}
Kurallar (örnek, belgelenmeli): neden=confused veya aynı yanlış seçeneği seçen ≥2 öğrenci → concept, orta/yüksek; misread/reading → comprehension (sadeleştirilmiş anlatım + sesli okuma öner); tech → access (cihaz/ses kontrol et); slip → slip (yalnız kontrol sorusu); neden yok → unknown, düşük.
- GET /api/teacher/suggestions?status=open ; POST /api/teacher/suggestions/:id {decision:"approve"|"reject"|"self", text?} — approve: action.text öğrencilerin "Destek" kutusuna düşer (+ varsa control_question oluşur); öğretmen metni düzenleyebilir.
- İsteğe bağlı "Yapay zekâ ile uyarla": POST /api/teacher/suggestions/:id/adapt → yerel Ollama (http://127.0.0.1:11434, model env OLLAMA_MODEL, vars. qwen2.5:3b) varsa sadeleştirilmiş metin döner; YOKSA 503 {error:"ai_unavailable"} ve arayüz "Yerel yapay zekâ kapalı" der. Çıktı yalnız öğretmene taslak olarak gelir. Öğrenci verisi (ad vb.) prompt'a KONMAZ; yalnız soru metni + neden.
## 3. Kontrol sorusu ve ilk/son karşılaştırma
Onaylanan öneri control_question içeriyorsa: o sorunun eşdeğeri (öğretmen önerideki metni/seçenekleri düzenler) grup öğrencilerine "Kontrol sorusu (ipucusuz)" olarak gider. Kayıt: {firstResult, controlResult}. Öğretmen öğrenci detayında ve raporda "İlk: yanlış → Kontrol: doğru" görür (müdahale sonrası bağımsız başarı).
- Öğrenci: GET /api/student/support → [{kind:"note"|"control", id, text, question?, done}] ; POST /api/student/support/:id/answer {answer}

## 4. Konuşmadan öğretmene ulaşma + duyuru
- Öğrenci "Yardım" kutusu (her ekranda erişilebilir): hazır düğmeler "Tekrar anlatır mısınız?", "Daha yavaş", "Soruyu anlamadım", "Mola istiyorum", "Anladım" + serbest mesaj (≤300). POST /api/student/messages {preset?, text?}. Hız sınırı: 30 sn'de 1.
- Öğretmen: gelen kutusu (öğrenci + veli mesajları), "Gördüm" → öğrenciye "Öğretmenin mesajını gördü" bildirimi. GET /api/teacher/inbox, POST /api/teacher/inbox/:id/seen. Panel üstünde okunmamış sayısı.
- Duyuru: POST /api/teacher/announcements {text ≤500} → tüm öğrenci ekranlarında üstte kapatılabilir duyuru (aria-live polite). GET /api/student/feed → {announcements, supportCount, seenMessages} (5 sn yoklama, mevcut /api/state yoklamasıyla birleştirilebilir).

## 5. Veli: çift yönlü + aile görevi + özet
- Veli → öğretmen mesajı (≤500): POST /api/parent/messages. Öğretmen notu altında yanıt.
- Aile görevi: öğretmen konu için "Evde 10 dakika" görevi oluşturur {title, steps[≤5], talkQuestion, note:"Konuyu bilmeniz gerekmez"} ve veliler(e) gönderir. Veli "Yaptık" işaretler (geri alabilir) + isteğe bağlı not. POST /api/teacher/family-tasks, POST /api/parent/family-tasks/:id {done:bool, note?}.
- Veli özeti (kural tabanlı): "İyi gidenler" ve "Dikkat edilebilecekler" + "Bu kesin bir yargı değildir" notu. Soru bazında detay yine yok.
- Veli sayfasında "Sayfayı sesli oku".

## 6. Okuma ve ses ayarları (öğrenci profiline bağlı)
Ayarlar artık ÖĞRENCİ PROFİLİNDE de saklanır (paylaşımlı tablette ayarlar kişiye gider): GET/PUT /api/me/prefs. Girişte sunucudan yüklenir, localStorage yalnız önbellek. Yeni ayarlar: koyu ekran, okunan satırı vurgula, büyük düğmeler, renk yanında desen, sesli okuma (Web Speech API, tr-TR sesi yoksa "Bu cihazda Türkçe ses bulunamadı" der) + hız, kısa ve sade anlatım tercihi. Panelde "Bu ayarları kullanman puanını etkilemez." notu.
- Öğretmen: Cihazlar/Sınıfım'da öğrencinin açık ayarları ikonlarla (teşhis değil, tercih).
- Soru ve ödev ekranında her sorunun yanında "Dinle" düğmesi (sesli okuma açıksa).

## 7. Terim sözlüğü (TR / EN / AR)
Öğretmen konu başına terim ekler {term, tr, en?, ar?}. Öğrenci ödev/sonuç ekranında "Sözlük" açar; Arapça metin dir="rtl" lang="ar". GET/POST/DELETE /api/teacher/glossary, GET /api/student/glossary?topicId=.

## 8. Öğrenciye özel ilerleme
Öğrencinin Ödevlerim ekranında yalnız kendisinin gördüğü "Yolculuğun" göstergesi: konu başına aşamalar (Başladı → Alıştırıyor → Kendi başına yapıyor), kontrol sorusu başarısı ve teslimlerden kural tabanlı. Sıralama/karşılaştırma YOK, puan yok.

## 9. Rapor ve tekrar planı
Öğretmen: ödev başına "Rapor" → sınıf özeti, en zor sorular, nedene göre gruplar, ilk→kontrol karşılaştırması, aralıklı tekrar planı (1/3/7 gün sonra hangi soru/kimler), her öğrenci için kopyalanabilir kısa veli notu taslağı ("Veliye gönder" → mevcut not akışı, öğretmen onayıyla). Yazdırılabilir (print CSS). GET /api/teacher/contents/:id/report.

## 10. Kâğıt ödev (tableti olmayan öğrenci)
- yazdir.html?content=<id> (öğretmen oturumu): ödevin yazdırılabilir kâğıdı — başlık, konu, sorular (tüm türler; eşleştirmede harf-numara eşleme), "Kendi cümlenle anlat" açık uçlu alanı, sözlük terimleri. Print CSS, A4, siyah-beyaz okunur.
- Öğretmen kâğıt cevaplarını elle girer: öğrenci detayında "Kâğıttan gir" → aynı teslim formatı; submission.source="paper", süre null ("kâğıt").
- POST /api/teacher/contents/:id/paper {studentNo, answers}

## 11. Sınıf görünümü (oturma düzeni) + bağlantı ekranı
- Sınıfım'a "Sıra görünümü" seçeneği: öğrenciler ızgara/sıra kartlarında; kartta ad, son ödev durumu, yardım isteği rozeti, açık ayar ikonları. Tıklayınca öğrenci detayı. Liste görünümü varsayılan kalır.
- Sistem ve cihazlar'da "Tabletleri bağla" penceresi: LAN adres(ler)i + QR kodu (vendor kütüphane, SVG) + kısa talimat.

## 12. Canlı soru (hafif)
Öğretmen İçerikler'den tek bir soruyu "Şimdi sor" ile sınıfa yollar; öğrenci ekranında üstte açılır; öğretmen canlı cevap dağılımını görür (2 sn yoklama), "Bitir" der. POST /api/teacher/live {contentId,qid} | DELETE ; GET /api/teacher/live ; GET /api/student/live ; POST /api/student/live {answer}. Canlı soru puana katılmaz.

## 13. Demo sıfırlama
Sistem ve cihazlar'da "Demo verisini sıfırla" (onay penceresiyle) → seed'e döner, cihaz bağlarını ve oturumları korur ya da temizler (seçenek). POST /api/teacher/reset {keepDevices:bool}.

## Seed
Seed tüm yeni özellikleri gösterecek veri içerir: c-atp1'de Baran ve Mert "glikoz" yanlışı (biri reason=confused, biri reason=tech → iki farklı öneri), açık bir öneri, onaylanmış bir öneri + kontrol sorusu (ilk yanlış → kontrol doğru), 2 öğrenci mesajı (biri görüldü), 1 duyuru, veli mesajı, 1 aile görevi (Ayşe yaptı), sözlük 6 terim (ATP, glikoz, mitokondri, fotosentez, klorofil, solunum; TR/EN/AR), öğrenci tercihleri (Elif: büyük yazı + sesli okuma; Zeynep: disleksi aralığı; Mert: yüksek kontrast).
