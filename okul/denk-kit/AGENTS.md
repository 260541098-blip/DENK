# Denk | Codex 6.3 Astra çalışma talimatı

Tek geliştirici ajan olarak öğrenci, öğretmen, veli, ortak bileşenler, sunucu, veri, eğitim yapay zekâsı ve testlerden sorumlusun. Claude'a aktarma, alt ajan çalıştırma. Model adını doğrulayamıyorsan seçilmiş olduğunu iddia etme. Maskotu başka ekip üyesi hazırlıyor. Teslim edilene kadar nötr bir yer tutucu kullan.

## Çalışma düzeni

- Talimat yolları bu dosyanın bulunduğu paket köküne göredir. Uygulama hedefi kullanıcının açtığı proje köküdür. Önce varsa üst ve alt klasör yönergelerini, README, paket ve kilit dosyalarını, Git durumunu ve ilgili değişiklikleri incele.
- Güncel kullanıcı kararı > bu paket içindeki kesin kararlar > önerilen varsayımlar > eski görsel referans. Birbiriyle çelişen maddeleri işaretle. Mevcut kullanıcı çalışmalarını koru.
- İlk turda docs/01_URUN.md, docs/08_ENTEGRASYON.md ve etkin aşamayı oku. Görsel işte docs/02_TASARIM.md, docs/tokens.json ve ilgili rol belgesini aç. Tüm belgeleri her mesajda yeniden yükleme.
- Bir seferde bir özellik dalında çalış. Ortak tanımları tek kaynaktan paylaş. UI ile API değişikliğini aynı aşamada bağla. Testleri geçen değişiklikleri develop üzerinde birleştir. Daha önceki hataları ayır. Mevcut dal veya kirli çalışma ağacı riskliyse ayrı güvenli çalışma alanı kullan. Başkasının düzenlemesini silme, otomatik stash, force push, uzaktan yayın veya geçmişi yeniden yazma yapma.
- Her aşamada önce küçük çalışan akışı kur, sonra görsel ayrıntıları tamamla. Kırık kontrol bırakma. Bağlanmamış işlevi gizle veya gerekçesiyle devre dışı göster. Sahte başarı mesajı verme.
- Aşama sonunda PROGRESS.md dosyasında tarih, dal, biten akış, değişen dosyalar, test komutu ve sonucu, açık sorunlar, sıradaki aşama ve sonraki tek işi kaydet. Sırlar, öğrenci içeriği veya kişisel veri yazma. Bağlam daraldığında bu kaydı güncelle.
- Teknik kararlar için geri alınabilir ve basit seçimlerle ilerle. Bir sorun diğer işlerden bağımsızsa kalan işleri tamamla. Yanıtları kısa ve Türkçe tut.

## Doğruluk

Kanıtları çalışan özellik, kurgusal örnek, öneri ve denenmedi olarak ayır. Belge, araştırma, başarı yüzdesi, resmî kazanım kodu veya bağlantı uydurma. Sürüm, fiyat ve lisans iddialarını doğrula. WCAG veya KVKK uyumunu test ya da uzman incelemesi olmadan ilan etme.

## Harita

01 ürün ve öncelik, 02 tasarım, 03 öğrenci, 04 öğretmen, 05 veli, 06 erişilebilirlik, 07 eğitim yapay zekâsı, 08 ortak sözleşme, 09 kalite kontrolü. Belgeler docs altında. Sıra prompts/01_TEMEL.md → 02_CANLI.md → 03_PANELLER.md → 04_YAPAY_ZEKA.md → 05_DAYANIKLILIK.md → 06_TESLIM.md. DEVAM.md yalnız yeniden başlatma içindir.

## v2 önceliği

İlk aşamada 07_AI.md, 09_TEST.md ve 10_SENARYO.md belgelerini de docs içinden oku. Ürün belgesindeki P0 ve aşama talimatları, panel belgelerindeki geniş özellik listelerinden önce gelir. Bir engel varsa PROGRESS.md içine etkisini ve yeniden deneme adımını yaz. Hazır kartla çalışmayı sürdür, T13 başarılı olana kadar gerçek model entegrasyonunu açık iş olarak tut. Zaman aralıkları ekip planıdır. Bekleme yapma.

