# Sözleşme 3 — Soru türleri: test, doğru/yanlış, eşleştirme, açık uçlu
CONTRACT.md ve CONTRACT-2.md geçerli; bu dosya ödev sorularını genişletir. Sıfır npm bağımlılığı sürer.
TASARIM DİLİ DEĞİŞMEZ: mevcut renkler, Lexend, bileşenler, boşluklar aynen kullanılır; yeni ekranlar mevcut sınıfları/bileşenleri yeniden kullanır. Yeniden tasarım yok.

## Soru modeli (assignment.questions[i])
Ortak: {id, type, text}. `type` yoksa "mc" sayılır (eski veri uyumu).
- mc   : options:[4 metin], answer: 0–3                 — öğrenci cevabı: index | null
- tf   : answer: true|false                             — öğrenci cevabı: true | false | null   (ekranda "Doğru" / "Yanlış")
- match: pairs:[{left, right}] 2–6 çift                  — öğrenci cevabı: {leftId: rightId} (eksik = boş)
         Sunucu öğrenciye left:[{id,text}] ve right:[{id,text}] verir; right listesi öğrenciye özel karışık (studentNo+qid ile deterministik). id'ler sunucu üretir, sıradan doğru eşleşme anlaşılamaz.
- open : sample?: öğretmenin örnek cevabı (öğrenciye ASLA gitmez), maxLen ≤ 2000 (vars. 1000) — öğrenci cevabı: metin | null
Doğru cevaplar / pairs eşleşmesi / sample teslimden önce öğrenciye gönderilmez (mevcut kural).

## Puanlama (sunucu)
result: "correct" | "partial" | "wrong" | "blank" | "pending"
- mc, tf: correct / wrong / blank.
- match: her doğru çift 1/n puan. hepsi doğru → correct; bir kısmı → partial (points = doğru/n); hiçbiri → wrong; hiç eşleştirme yok → blank.
- open: boşsa blank; değilse öğretmen değerlendirene kadar pending. Öğretmen: correct (1) / partial (0.5) / wrong (0) + isteğe bağlı kısa geri bildirim (≤500).
- scorePct = round(100 × Σpoints / değerlendirilmiş soru sayısı); pending varsa `pendingCount>0` ve `scoreFinal:false` (arayüz "değerlendirme bekliyor" der). Hepsi değerlendirilince scoreFinal:true.
- Sayımlar: correct, partial, wrong, blank, pending (mevcut correct/wrong/blank alanları korunur, partial/pending eklenir).

## API değişiklikleri
- Öğretmen içerik oluştur/düzenle: questions her türü kabul eder. Doğrulama: mc 4 dolu seçenek + answer 0–3; tf answer boolean; match 2–6 çift, sol/sağ boş değil, sağ taraf tekrarsız; open text dolu, maxLen 50–2000.
- Öğrenci GET içerik: türüne göre güvenli soru gövdesi (yukarıda). Teslim sonrası: answer/pairs/sample + öğrencinin cevabı + result + (open ise) teacherFeedback.
- POST submit answers: {qid: <türe göre cevap>}; tür dışı değer → 400.
- Öğretmen öğrenci detayı perQuestion: {qid, type, text, given, answer, result, points, feedback?} — given/answer türüne göre okunabilir biçimde (match için [{left, givenRight, correctRight, ok}]).
- YENİ: GET  /api/teacher/grading?contentId= → değerlendirme bekleyen açık uçlu cevaplar [{contentId, contentTitle, qid, questionText, sample, studentNo, name, text, submittedAt}]
- YENİ: POST /api/teacher/grading {contentId, studentNo, qid, result:"correct"|"partial"|"wrong", feedback?} → güncel puan özeti. Not: değerlendirme sonradan değiştirilebilir.
- Sonuçlar (results) soru başına `type` ekler. mc: commonWrongOption (mevcut). tf: wrong sayısı. match: en çok karıştırılan çift {left, wrongRight, count}. open: pending, correct/partial/wrong dağılımı.
- Sınıf özeti / veli özeti: scoreFinal false ise puanın yanında "değerlendirme bekliyor". Veliye açık uçlu metin GÖSTERİLMEZ (mevcut ilke: soru bazında detay yok).
- Seed: 1 yeni gönderilmiş karışık ödev "Enerji dönüşümü: karışık" (2 mc, 2 tf, 1 match 4 çift, 1 open) — Elif teslim etmiş ve açık uçlusu değerlendirilmiş, Baran teslim etmiş açık uçlu pending, Zeynep match'te kısmi; ayrıca taslak ödevde her türden birer soru.

## Arayüz (mevcut bileşenlerle)
- Editör: her soruda "Soru türü" seçimi (Test / Doğru-Yanlış / Eşleştirme / Açık uçlu); türe göre alanlar. Eşleştirmede çift ekle/sil. Açık uçluda "Örnek cevap (öğrenci görmez)".
- Öğrenci: tf → iki büyük seçenek "Doğru" "Yanlış" + "Boş bırak" (mc ile aynı görünüm). match → SÜRÜKLE-BIRAK YOK (motor erişilebilirlik): her sol öğenin yanında sağ seçeneklerden seçim (native <select> ya da mevcut radio listesi), seçilen sağ öğe diğerlerinde "kullanıldı" olarak işaretlenir ama engellenmez; "Temizle". open → textarea + karakter sayacı. Teslim onayındaki boş sayısı tüm türleri sayar. Teslim sonrası sonuç ekranı türleri doğru gösterir; açık uçlu "Öğretmenin değerlendirmesi bekleniyor" ya da geri bildirim.
- Öğretmen: Sınıfım > öğrenci detayında tür bazlı gösterim, açık uçluda "Değerlendir" (Doğru / Kısmen / Yanlış + geri bildirim). Sonuçlar'da "Değerlendirme bekleyen N cevap" kutusu → sırayla değerlendirme listesi. Kısmi sonuç ikon + metin ("Kısmen"), renk tek başına anlam taşımaz.
- Veli: "değerlendirme bekliyor" etiketi.
