# Denk v2 · Ekibin başlangıç rehberi

**BİLTAG | Eğitim eşitliğinde yapay zekâ | 36 saat**

Tek geliştirme ajanı olarak Codex 6.3 Astra hedefleniyor. Modeli kullandığınız arayüzde siz seçin. Dosyalar modeli otomatik değiştirmez. Bu paket geliştirme talimatları ve bir görsel referans içerir. Çalışan site veya kurulu model içermez.

## İlk kullanım

1. ZIP'i açın. Yeni projede AGENTS.md, docs, prompts ve referans aynı klasörde kalsın. Mevcut depoda dosyaların üzerine yazmadan paketi denk-kit altına açın ve Codex'e gerçek konumunu söyleyin.
2. Codex'te proje kökünü açın. Aşağıdaki metni ilk mesaj olarak gönderin. ZIP'in kendisini sohbet içinde açamıyorsa çıkardığınız klasörle çalışın.
3. Ayrı bir sohbet açarsanız prompts/DEVAM.md içindeki kısa komutu kullanın. Aynı çalışma dizininde iki yazıcı ajan çalıştırmayın.
4. Belirli bir aşamayı tek başına yürütmek için o aşamanın dosyasını belirtin. Ana komut otomatik olarak sırayla ilerler.

## İlk mesaj — buradan kopyalayın

> UYGULA. Denk projesinin tek geliştirme ajanısın. Bu klasörde veya denk-kit altında bulunan AGENTS.md dosyasını ve docs/01_URUN.md belgesini oku. Mevcut projeyi ve kullanıcı değişikliklerini kontrol et. prompts/01_TEMEL.md ile başla, 02–06 aşamalarını sırayla uygula. İlk dört saatte izinli gerçek modelle kaynaklı soru üretimini dene. docs/10_SENARYO.md içindeki kesir akışını önceliklendir. Her aşamada docs/09_TEST.md içindeki ilgili testleri kaydet. Sadece plan verip durma. Her aşamada belirtilen belgeleri ihtiyaç duydukça aç, çalışan parçayı dene, hataları düzelt ve PROGRESS.md kaydını güncelle. Üç rolü de ilk uçtan uca akışa dahil et. Veli paneli zorunlu. Çocukların verilerini koru. Tek repo ve ayrı özellik dalları kullan. Claude veya alt ajan çağırma. Uygulama içindeki eğitim yapay zekâsını ayrı bir sağlayıcı katmanı olarak kur. Çalıştırmadığın testi, kullanmadığın modeli veya tanıtım verisini gerçek sonuç gibi gösterme. Yetki gerektiren dış işlemler dışında ilerleyebildiğin sürece devam et. Sonunda çalıştırma yolunu, kurgusal rollerle kontrol adımlarını, test sonuçlarını ve açık eksikleri Türkçe ver.

## Kapsamı kim belirliyor?

- Kullanıcının güncel talimatları önceliklidir. Veli paneli eski 98 yanıtını geçersiz kılar. Claude–Codex ayrımı kaldırıldı. 106–115 C seçenekleri korunuyor.
- Veli ekranının ayrıntıları ekipçe henüz tek tek seçilmedi. docs/05_VELI.md içindeki sınırlı yetkiler ilk sürüm önerisidir.
- Görsel referans önceki Denge taslağından alınmıştır. Eski marka, lise ve ATP metinleri güncel içerik değildir.
- Uygulama geliştirme sürecinde yeni servis satın almak, gerçek öğrenci verisine bağlanmak veya dışarıya yayın yapmak bu paketle yetkilendirilmez.

## v2 ile ne değişti?

- İlk gerçek model denemesi 01'e taşındı. 04, öğretmen denetimi ve yeni gerekçelerle karşılaştırma aşamasıdır.
- Üç rol zorunlu. Kesirler ana ders, fen ve Türkçe aynı yapıdaki kısa etkinlikler. Sanal oda temel akıştan sonra gelir.
- 10_SENARYO.md örnek içerikleri ve jüri provasını, 09_TEST.md T01–T36 kontrollerini içerir. Testler yapılacak işlerdir.
- Eski sürümle birlikte kullanma. Mevcut proje için yalnız v2 paketini ayrı klasöre çıkar ve Codex'e o klasörü göster. DEVAM.md ile sürdürürken önce yeni testlere göre eksikleri bul.

Ekip paylaşımı önerisi: Bir kişi Codex ve entegrasyonu yönetir. Diğer üç kişi görsel materyalleri, eğitim içeriğiyle kaynak kontrolünü ve fiziksel cihaz testleriyle jüri provasını paylaşır.

