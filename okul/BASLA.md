# Denk • Okul sürümü

Node.js 22.22.1 ve Bash bulunan bilgisayarda proje dizininden `bash Baslat.sh` çalıştırın. [Denk’i açın](http://127.0.0.1:8189/).

## Sınıfta deneme

Yalnızca kurgusal hesapları ve güvenilir yerel ağı kullanın. Başlatıcı tüm ağ arayüzlerinde HTTP kullanır. İnternete yönlendirme yapmayın. Sadece bu bilgisayarda denemek için `HOST=127.0.0.1 bash Baslat.sh` kullanın.

Öğretmen panelinde **Tabletleri bağla** düğmesine basın. Aynı Wi-Fi ağına bağlı tablette QR kodunu okutun. Öğrenci numarası ve PIN ile giriş yapın. Yeni cihaz için gerekiyorsa öğretmen panelinde **Sistem ve cihazlar** bölümünden onay verin. Örnek girişleri yalnızca öğretmen bilgisayarında 127.0.0.1 üzerinden tek tıkla deneyebilirsiniz. Ağ değişince QR kodunu yeniden açın.

## Kriz anında derse devam

1. Öğrenci ekranından **Kriz modu** bağlantısını açın. Sınıfı ve kaç gün ara verdiğinizi seçin. Defteri bu tarayıcıda tekrar açmak için altı rakam seçin. Bu numara yerel defterleri ayırır. Gerçek hesap parolanızı kullanmayın.
2. **Geri yükleme kodumu al** bölümündeki kişisel kodu cihazdan ayrı bir yerde saklayın. **Öğretmenime ulaş** bölümündeki farklı kodu yalnızca öğretmenle paylaşın. Kodlar deftere erişim sağlar. Kişisel kodu başkalarına vermeyin. İki kodu da sınıf ekranına yansıtmayın.
3. **İnternetsiz çalış** ile hazırlığı kontrol edin. Çevrimdışı açılış için aynı tarayıcıda /kriz.html adresini yer imlerine ekleyin. Tarayıcı verilerini silmek veya gizli pencereyi kapatmak, gönderilmemiş kayıtları silebilir. Ağdaki HTTP adreslerinde servis çalışanı desteklenmeyebilir. Bu durumda öğretmen bilgisayarı ve okul ağı açık kalmalıdır.
4. Öğrenci bir ders seçip yanıtını teslim eder. Gönderilemeyen kayıtlar tarayıcıda kalır. Defter açıkken bağlantı geri geldiğinde yeniden gönderilir. Öğretmen **Sınıfım → Kriz sınıfı** üzerinden öğretmen koduyla defteri açar. Yanıtlar, istekler ve görevler burada görünür.
5. Başka cihazda aynı sunucuya bağlanıp **Eğitim geçmişimi geri yükle** alanına kişisel kodu girin. Sadece eşitlenmiş kriz defteri kayıtları geri gelir. Okul sürümü verilerini kendi veri klasöründeki continuity.sqlite dosyasında tutar. Canlı demo ve okul sunucusu birbirinden ayrıdır.

İlkokul ve ortaokul için toplam 48 kısa ders vardır. Cihazdaki uyarlanabilir planlayıcı, son denemelere daha yüksek ağırlık verir. Önce eksik kalan konuları ve öğretmenin atadığı görevleri gösterir. Destek istekleri ders içindir. Bu prototipi örnek verilerle ve güvenilir cihazlarla kullanın.

## Okul erişim noktası

Öğretmen panelinde **Tabletleri bağla → Okul erişim noktası** ile sınıfı seçin. Aynı yerel ağa bağlı öğrenci QR kodu okutup **Dosyayı indir** düğmesine basabilir. Ortak dosyada öğrenci bilgisi bulunmaz. Cihazı olmayan öğrenci için **İçeriğe bak → Yazdır** ile kâğıt kopya hazırlayabilirsiniz.

Kişisel plan için öğrenci kendi hesabında **Bugün keşfet → Eğitim çantam** yolunu izler. Seçtiği sınıftaki yanlış, boş ve kısmen doğru yanıtlarla eşleşen sorular önce gelir. Kayıt yoksa sınıf düzeyinde tekrar sunulur.

İndirme bitince HTML dosyasını bir tarayıcıda açıp bağlantı kapalıyken deneyin. Dosyayı bir tarayıcı yerine mesajlaşma uygulamasında önizlerseniz düğmeler çalışmayabilir. Ses kaydını seçerseniz kısa matematik anlatımı dosyada bulunur. Diğer metinlerin sesli okunması cihazdaki Türkçe sese bağlıdır. Dosya içindeki yanıtlar sunucuya gitmez. Paylaşılan tablette kişisel dosyayı işiniz bitince silin.

## Yardımcı

Sağ alttaki Bronz Muhafız ders sorularını yerel Ollama modeline iletir. Model ayrıca kurulmalıdır. Varsayılan model `qwen3.5:9b-q4_K_M`. Başka bir yerel model için GUARDIAN_MODEL ortam değişkenini ayarlayın. Model dosyaları bu arşive dahil değildir. Model erişilemezse sınırlı çevrimdışı kitaplık ve hesap makinesi kullanılabilir. Yanıtın altında kaynağı görünür. Yapay zekâ yanılabilir. Kişisel veri paylaşmayın.

## Paneller ve kişisel çalışma planı

- **Öğrenci** panelinde Diğer → Etkinliklerim üzerinden ders paketleri, deneyler, mini sınavlar ve destek araçlarına ulaşın. Ana ekrandaki Yapay zekâ mentörü düğmesi veya Bronz Muhafız → Mentör ile kişisel planı açın.
- **Öğretmen** panelinde Ders araçları üzerinden yapay zekâ ile ders taslağı hazırlayın, çalışma kâğıdı oluşturun ve sınıf destek etkinliklerini seçin.
- **Veli** panelinde Aile atölyesi üzerinden birlikte ölçüm, örüntü ve haber doğrulama etkinliklerini deneyin.

Öğrencinin her sorudaki son değerlendirilmiş yanıtı dikkate alınır. Konular yanlış başına 3, boş başına 2, kısmen doğru yanıt başına 1 öncelik puanı alır. Bunlar öğrenci notunu değiştirmez. İlk üç konu için yerel model hata dağılımı, belirtilen hata nedeni ve ipucu sayısına göre çalışma yöntemi seçer. Model kapalıysa hazır yöntemler gösterilir.

Öğrenci önce ilgili ödevi inceleyebilir, sonra aynı üniteye ait soruları çözebilir. Aynı banka sorusunu doğru yanıtladığında bu soru tekrar listesinden düşer. Öğretmenin eklediği bağımsız sorular için aynı üniteden başka bir soru çözmek ilk yanıtı değiştirmez. “Çalıştım” konuyu tamamlananlara taşır. Yeni hatalar konuyu tekrar plana alabilir.

Yedi günlük hedef işaretleri aynı tarayıcı sekmesinde tutulur.  Türkçe ve İngilizce kartları okuyun, zamanınıza ve kesir sorusundaki yanıtınıza göre çalışma planı oluşturun ya da bir iddiayı ailenizle sınayın. Etkinlikler geçicidir ve öğrenci notlarına eklenmez. Çevrimdışı yeniden açma için ilk yüklemede öğrenci paneline localhost üzerinden bağlıyken girin. Tabletlerde düz HTTP ile çevrimdışı önbellek kullanılamayabilir.

## Sesli Bronz Muhafız

Bu bilgisayarda ses motorları kuruldu. ZIP başka bir klasöre veya bilgisayara çıkarılırsa Linux üzerinde Python 3 ve venv ile bir defa `bash SesKur.sh` çalıştırın. Bu kurulum internet gerektirir. Ardından `bash Baslat.sh` ile açın. Türkçe Piper ve Vosk model dosyaları pakettedir. Python ortamı ve Ollama modeli ayrı kurulur.

1. Sağ alttaki karaktere dokunun. Mikrofona basıp tarayıcı iznini verin.
2. En fazla 20 saniye konuşun. Sessizlikte soru otomatik gönderilir. Erken bitirmek için mikrofona yeniden dokunun. Göndermeden iptal için Durdur düğmesini kullanın.
3. Cevap otomatik okunur. Ses açık düğmesi ile otomatik okumayı kapatabilirsiniz. Dinle düğmesi yanıtı tekrar oynatır.

Canlı mikrofon için 127.0.0.1, localhost veya güvenilir HTTPS gerekir. Düz HTTP ile açılan tabletlerde mikrofon düğmesi cihazın desteklediği bir ses kaydını seçtirir. Kısa WAV veya MP3 kayıtları kullanın. Giriş sesi sunucuda dosyaya yazılmaz. Üretilen sesli cevaplar uygulamanın mevcut ses önbelleğinde kalabilir. Gerçek kişisel bilgi kullanmayın.

Konuşma tanıma modeli [Vosk Türkçe küçük model 0.3](https://alphacephei.com/vosk/models/vosk-model-small-tr-0.3.zip). Tarayıcı WebGL kullanamıyorsa karakterin durağan görseli görünür.

## Yapay zekâ ile eşit erişim

1–8. sınıflarda soru bankasındaki 46 ders adı ve 646 sınıf, ders ve konu birleşimi desteklenir. Öğrencinin ana ekranında **Bugün keşfet** veya **Yapay zekâ mentörü → Eşit erişim**, öğretmende **Sınıfım**, velide çocuk menüsü üzerinden açın.

Öğrencinin kendi kaydı yoksa ortak sınıf profili kullanılır. Öğrenci farklı bir sınıf seçip **Sınıfım olarak kaydet** düğmesine basarak bu araç için sınıfını değiştirebilir. Yalnızca sınıf seçimine dokunmak geçici bir önizleme açar. Bu ayar ödevleri veya okulun sınıf listesini değiştirmez.

Son değerlendirilen yanıtlarda yanlış 3, boş 2, kısmen doğru 1 puanla önceliklendirilir. Doğruya dönüşen aynı soru hesaptan çıkar. Soru bankası kimliği veya tek bir konuyla eşleşen müfredat bilgisi gerekir. Öğrenci ve veli için kayıtlı sınıfta en yüksek öncelikli konu açılır. Öğretmen için seçilen sınıfta en çok öğrencinin tekrar etmesi gereken konu öne çıkar. Eşleşme yoksa serbest çalışma açılır.

**Dil ve ses** menüsü ders metnini, sesli okumayı ve kaydedilen kartı Türkçe, İngilizce, Arapça, Almanca veya Fransızca olarak sunar. Arayüz dilini giriş sayfasından veya okuma ayarlarından seçebilirsiniz. Arapça görünüm sağdan sola açılır. Dil Köprüsü’nde yalnızca seçtiğiniz dil için birinci okuma modunu kullanın. Ders odasında ayrıca sınırlı Kurmancî desteği vardır. Serbest metinler ve bazı videolar kaynak dilinde kalabilir. Bazı örnekler hazırdır. Diğer dillerde yeni kartlar ve konuya özel açıklamalar için yerel Ollama modeli gerekir. Model çalışmıyorsa Türkçe hazır etkinlikler ve daha önce indirilen metin dosyaları kullanılabilir. Yapay zekâ metinleri hatalı olabilir. Öğretmen taslağı düzenleyebilir. Kartlar otomatik gönderilmez.

Türkçe için mevcut ses motoru, diğer dillerde yerel Python 3 ve libespeak-ng.so.1 kullanılır. Ubuntu'da libespeak-ng1 ve espeak-ng-data paketleri gerekir. Alternatif olarak tarayıcıda ilgili dilin yerel sesi varsa kullanılır. Dosyaya kaydetme yalnızca metni indirir.

Tasarımda [CAST'ın kavramları açıklama önerileri](https://udlguidelines.cast.org/representation/language-symbols/vocabulary-symbols-structure/), [EEF'in aile iletişimi rehberi](https://educationendowmentfoundation.org.uk/education-evidence/leadership-and-planning/supporting-attendance/communicate-effectively-with-families/) ve [UNESCO'nun eğitimde yapay zekâ ilkeleri](https://www.unesco.org/en/articles/unesco-governments-must-quickly-regulate-generative-ai-schools) dikkate alındı. Bu prototipin öğrenme sonuçlarına etkisi ölçülmedi.

## Şimşek’e sor

Öğrenci ana ekranındaki **Şimşek’e sor** kartından veya **Diğer → Soru arkadaşını seç** bölümünden açılır. Mentörün **Soru sor** sekmesinde de bir kısayol bulunur. Bronz Muhafız ayrı olarak kullanılabilir.

Şimşek hazır soruları ve dört işlemi yerelde yanıtlar. Diğer sorularda varsa tarayıcı modeli veya Denk’in yerel yapay zekâ hizmeti kullanılır. Sesli giriş için mikrofon izni ile HTTPS veya localhost gerekir. Sesli yanıtlar ses motoruna bağlıdır.

**Özelleştir** bölümünde doğru matematik yanıtlarıyla renkler, sahneler ve hareketler açılır. Seçtiğin görünümü **Kaydet** düğmesiyle saklayabilirsin. Kilitler ve görünüm aynı tarayıcıda öğrenciye göre tutulur. Mini oyunun puanı ders notunu etkilemez. WebGL 2 olmayan cihazlarda hareketli önizleme ve sohbet kullanılabilir.

## Açık Kütüphane

Öğretmen panelinde Sınıfım → Açık Kütüphane → Materyal hazırla yolunu izleyin veya hazır bir derste Uyarla seçeneğini kullanın. Paylaşım hakkınızı doğrulayın. Çalışma sorusunu, çeviriyi, şema açıklamasını ve kaynak bilgisini gözden geçirin. Onayladığınız materyaller bu okul sunucusunu kullanan öğrenci ve velilere açılır. Öğrencilere ait kişisel bilgi eklemeyin. Listeden kaldırmak, daha önce indirilmiş dosyaları silmez.

Metni çözümle aracı tarayıcıda çalışır. Otomatik Arapça çeviri ve sadeleştirme için okul sunucusundaki Ollama hizmeti 127.0.0.1 üzerinde 11434 numaralı bağlantı noktasında çalışmalı. Varsayılan model `qwen3.5:9b-q4_K_M`. Başka bir kurulu modeli `GUARDIAN_MODEL` ile seçebilirsiniz. Model yoksa taslağı cihazda hazırlayıp Arapça metni elle ekleyebilirsiniz.

Öğrenciler bir materyalde Cihaza kaydet seçeneğiyle metni bu tarayıcıya kaydedebilir. Kayıtlar Göster → Kaydettiklerim altında bulunur. Hazır dersin sesini önce bağlantı varken dinleyin. Tarayıcınız çevrimdışı uygulama önbelleğini desteklemiyorsa Metni indir ile dosyayı saklayın. Çalışma kâğıdında yanıtınızı saklamak için dersten çıkmadan kâğıdı indirin.

## Sanal Laboratuvar

Öğrenci panelinde Deney yap → 12 deneyi keşfet yolunu izleyin. Bir tahminde bulunduktan sonra 2B hafif, 3B veya Sesli metin ile aynı görevi sürdürebilirsiniz. 3B görünümde ok tuşları modeli döndürür, Home başlangıç açısına döndürür. Desteklenmeyen cihazlar 2B görünümüne geçer. Serbest deneyi aç bağlantısıyla eski çalışmalara ulaşabilirsiniz.

İpucu al düğmesi düzeneğe göre bir soru sorar. Aynı ayarda tekrar yardım isterseniz bir sonraki adımı gösterir. Rehber deneyle ilgili soruları cihazdaki örneklerle eşleştirir. Yazılan soruları sunucuya göndermez. Dinle düğmesi ilk kullanımda yalnızca seçilen deneyin Türkçe ses paketini indirir. Bağlantı kesilmeden önce istediğiniz dersin sesini bir kez açın. Çevrimdışı kullanım için tarayıcıda uygulama önbelleği desteği gerekir.

Önceki ve sonraki sorunun sonucu, deneme ve ipucu sayıları öğrencinin ölçüm kayıtlarına eklenir. Tek bir soru öğrenmenin tamamını ölçmez. Deney notlarım bu tarayıcıdaki son 12 tamamlanmış deneyi her konu için ayrı tutar. Misafirler sonuçlarını yazdırabilir.

## Minik Denk (4–6 yaş)

Giriş ekranından Minik Denk’i açın. Çocuğunuz renk, sayı, hayvan, şekil, ses veya duygu oyunlarından birini seçebilir. Her oyun üç tur sürer. Hoparlör ile seçtiğiniz dildeki yönergeyi durdurabilir veya tekrar dinleyebilirsiniz. Büyükler bölümünden otomatik sesi kapatabilir, görsel ipuçlarını baştan açabilir ve evde yapabileceğiniz etkinlikleri görebilirsiniz.

Seçenek sayısı ilk denemelere göre değişir. Sayfayı yenileyince bu uyarlama sıfırlanır. Oyun çocuğun sesini kaydetmez. İnternetsiz kullanım için önce güvenli bağlantıda veya localhost üzerinde açın. Düşük veri modunda bir kez ses dinleyin. Büyükler bölümünde seslerin ve oyunların hazır olduğunu kontrol edin. Tarayıcı verilerini temizlerseniz tekrar indirmek gerekir.

Öğretmen ve veli ekranlarının kendi renk düzenleri vardır. Öğrencinin kendi görünümü için aynı sekmedeki öğrenci panelinden Minik Denk’e veya laboratuvara geçin.
