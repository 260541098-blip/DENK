// Shared by lessons, the guide and the assistant. The bundled reader runs locally.
const folder='/vendor/voice/'
const clips=["Merhaba. Sesli okuma hazır.","Sesli rehber açık. Sekme tuşuyla ilerle, Enter tuşuyla seç. Ekrana dokunduğunda da okurum.","Sesli rehber kapalı. Açmak için Enter tuşuna bas.","Güneş ışığı yağmur damlalarına girince yön değiştirir. İçeride yansıyıp çıkarken renkler ayrılır. Böylece gökkuşağını görürüz.","Bir elmayı dört eş parçaya ayır. Bir parça elmanın 1/4’ü, iki parça 2/4’ü yani yarısıdır.","18 × 4 = 72","Güneş ışığındaki mavi ışık havada kırmızı ışıktan daha çok saçılır. Bu yüzden gökyüzünü mavi görürüz.","Bitkiler ışık enerjisiyle su ve karbondioksitten şeker üretir. Bu sırada oksijen açığa çıkar."]
const notes={
 "Ay’ı sürükle veya kesikli yörüngeye dokun. Güneş’e dokununca ışınları gör.": "notes/2354fc55db4032e0.mp3",
 "Ay'ın Evreleri. İlk görev: Ay'ı yörüngede yarım tur sürükleyip görünüşünü izle": "notes/78d40fa02ef9a670.mp3",
 "Harika! Sıradaki görev: Ay'ı yörüngede yarım tur sürükleyip görünüşünü izle": "notes/a23c1552ae446fcb.mp3",
 "Harika! Sıradaki görev: Ay'ı dolunay konumuna getir": "notes/f06ee1d226e13f67.mp3",
 "Harika! Sıradaki görev: Ay'ı yeni ay konumuna getir": "notes/8c1a7472508f5aa7.mp3",
 "Harika! Sıradaki görev: İlk dördün ve son dördün konumlarını bul": "notes/8ea1f7bdc74cbd2e.mp3",
 "Harika! Sıradaki görev: Evre tahmin oyununda 3 doğru tahmin yap": "notes/1d36e909f0a2ff22.mp3",
 "Harika! Sıradaki görev: Ay'ın Dünya'ya hep aynı yüzünü göstermesinin nedenini seç": "notes/63b548c831bb9023.mp3",
 "Ağırlığı bloğa sürükle veya ağırlığa dokun. Bloğu sağa sola çekerek alanı değiştir.": "notes/89977975da75d744.mp3",
 "Katı basıncı. İlk görev: Bir ağırlığı bloğun üzerine koy.": "notes/3a191c30c9918d52.mp3",
 "Harika! Sıradaki görev: Bir ağırlığı bloğun üzerine koy.": "notes/76a017fa8de4af8b.mp3",
 "Harika! Sıradaki görev: En az 60 N ile 1 m² tabanı dene.": "notes/5f2a97aa9dfbb63f.mp3",
 "Harika! Sıradaki görev: En az 60 N ile alanı 4 m² veya üzerine çıkar.": "notes/9e09f1382074dc60.mp3",
 "Harika! Sıradaki görev: 40 N ile 10 Pa basınç oluştur.": "notes/4f554cfbac0f73b5.mp3",
 "Sepetten tabağa sürükle veya boş tabağa dokun. Elmayı geri almak için sepete taşı.": "notes/e80fb332b5ae4cae.mp3",
 "Çarpma Tabakları. İlk görev: 3 tabağa 4'er elma koy": "notes/1ec8877e320bfc7a.mp3",
 "Harika! Sıradaki görev: 3 tabağa 4'er elma koy": "notes/5380d7b825d4f528.mp3",
 "Harika! Sıradaki görev: 2 tabağa 5'er elma koy": "notes/e48b6a77bd034a34.mp3",
 "Harika! Sıradaki görev: 4 tabağa 2'şer elma koy": "notes/dc3e9453256aedb6.mp3",
 "Harika! Sıradaki görev: 5 × 3 işlemini tabaklarla göster": "notes/6de2a1a48441d9b2.mp3",
 "Harika! Sıradaki görev: 4 + 4 + 4 toplamını çarpma ile yaz": "notes/728683ccfd8173e5.mp3",
 "Harika! Sıradaki görev: 6 tabakta 2’şer elma olsaydı kaç elma olurdu, tahmin et": "notes/a8f7cf011a534ae6.mp3",
 "Kutudan kefeye taşı. Çıkarmak için kefeden dışarı sürükle.": "notes/4c2b45e291d27e6c.mp3",
 "Denklem Terazisi. İlk görev: Yalnız bir kefeden bir şey çıkarıp dengenin bozulduğunu gör": "notes/10dc0fc4d559fc15.mp3",
 "Harika! Sıradaki görev: Yalnız bir kefeden bir şey çıkarıp dengenin bozulduğunu gör": "notes/a6715680df4a21c1.mp3",
 "Harika! Sıradaki görev: 2x + 3 = 11 denklemini çöz": "notes/aa45618ec23fd75a.mp3",
 "Harika! Sıradaki görev: 3x + 4 = 13 denklemini çöz": "notes/3a59c6ca8697d97f.mp3",
 "Harika! Sıradaki görev: 2x + 5 = x + 9 denklemini çöz": "notes/93ecd9cea27c1f56.mp3",
 "Harika! Sıradaki görev: Defter problemini terazide çöz": "notes/bdca88ee1e4f46b2.mp3",
 "Harika! Sıradaki görev: İki tarafa aynı işlem yapmanın nedenini seç": "notes/8e3ba360195e011e.mp3",
 "Pil, ampul, anahtar ve iki kabloya dokun. Anahtarı kapat.": "notes/ba1bda3bc75b1316.mp3",
 "Elektrik Devresi Kurma. İlk görev: Ampulü yakan bir devre kur": "notes/fcdb31a2f083c40d.mp3",
 "Harika! Sıradaki görev: Ampulü yakan bir devre kur": "notes/5d701a1a5d129d72.mp3",
 "Harika! Sıradaki görev: Anahtarla devreyi aç ve kapat": "notes/8684b60e19c2916e.mp3",
 "Harika! Sıradaki görev: En az 4 farklı maddeyi devrede dene": "notes/05783b7fb3888d7a.mp3",
 "Harika! Sıradaki görev: Ampulü daha parlak yak": "notes/ef962f82ebae3ab5.mp3",
 "Harika! Sıradaki görev: İki ampulü aynı devreye bağlayıp parlaklığı karşılaştır": "notes/986f25f03cdc50e6.mp3",
 "Harika! Sıradaki görev: Ayarlanabilir dirençle parlaklığı değiştir": "notes/ea00940c0f2b3a66.mp3",
 "Harika! Sıradaki görev: Ampul parlaklığının nelere bağlı olduğunu seç": "notes/4ea01a1533320544.mp3",
 "Lambayı sağa sola, termometreyi yukarı aşağı sürükle. Düğmeyle ışığı aç veya kapat.": "notes/ec53e3939acdbf3f.mp3",
 "Fotosentez hızı. İlk görev: Lambayı bitkiye 15 cm yaklaştır.": "notes/838960bd00b1f7c5.mp3",
 "Harika! Sıradaki görev: Lambayı bitkiye 15 cm yaklaştır.": "notes/db66ea9682966eac.mp3",
 "Harika! Sıradaki görev: Lambayı en az 45 cm uzağa taşı.": "notes/95ee224bd6ced65a.mp3",
 "Harika! Sıradaki görev: Işığı kapat ve kabarcıkları gözle.": "notes/0405ea957a678e85.mp3",
 "Harika! Sıradaki görev: Işığı aç ve suyu 40 °C’ye kadar ısıt.": "notes/96b645659b403d4d.mp3",
 "Isıtıcıya dokun. Isıyı kesmek için kabı sağdaki altlığa sürükle.": "notes/ff86d2ed9b2f13ff.mp3",
 "Hâl Değişimi ve Isınma Grafiği. İlk görev: Isıtıcıyı aç ve buzu ısıtmaya başla": "notes/8296f8b2ae31006c.mp3",
 "Harika! Sıradaki görev: Isıtıcıyı aç ve buzu ısıtmaya başla": "notes/5b683398a461d2a9.mp3",
 "Harika! Sıradaki görev: Buz erirken termometrenin ne gösterdiğini seç": "notes/8e13313446d83c68.mp3",
 "Harika! Sıradaki görev: Suyun kaynama sıcaklığını seç": "notes/38b57bce239f207f.mp3",
 "Harika! Sıradaki görev: Grafikteki yatay bölümlerin anlamını seç": "notes/2b7240eddc53c3e2.mp3",
 "Harika! Sıradaki görev: Aynı ısıtıcıyla iki farklı kütlenin erime süresini karşılaştır": "notes/3e049d5363f96333.mp3",
 "Harika! Sıradaki görev: Aynı kütleyle iki farklı ısıtıcı gücünü karşılaştır": "notes/01bcfdf2bca78938.mp3",
 "Yıldızı, lambayı ve perdeyi sürükle. Yıldıza dokunarak malzemeyi değiştir.": "notes/929430d3dc629a82.mp3",
 "Işık, Madde ve Gölge. İlk görev: Işınları göster ve ışığın yolunu incele": "notes/4b2cb5aa090d1483.mp3",
 "Harika! Sıradaki görev: Işınları göster ve ışığın yolunu incele": "notes/e7f3327eea165c95.mp3",
 "Harika! Sıradaki görev: En az 4 farklı maddeyi dene": "notes/9f60dc446b20efe7.mp3",
 "Harika! Sıradaki görev: Yedi maddenin hepsini doğru sınıflandır": "notes/f9fa0fab6c265ad7.mp3",
 "Harika! Sıradaki görev: Opak cismin gölgesini en az 2 kat büyüt": "notes/bad554adf2e78a0c.mp3",
 "Harika! Sıradaki görev: Opak cismin gölgesini küçült": "notes/6853b0d0dff540b4.mp3",
 "Harika! Sıradaki görev: Tam gölgenin neden oluştuğunu seç": "notes/68f0dee1b2a961bc.mp3",
 "Ağırlığı çubuğa bırak. Desteği kaydırarak taşı dengele.": "notes/6f7802bf8c15418c.mp3",
 "Kaldıraç ile Kuvvet Kazancı. İlk görev: Taşı ağırlıklarla dengele": "notes/83408167665248be.mp3",
 "Harika! Sıradaki görev: Taşı ağırlıklarla dengele": "notes/581de86b2ba8e6c4.mp3",
 "Harika! Sıradaki görev: 100 N’den az kuvvetle dengele": "notes/1c454c3eaac89ce9.mp3",
 "Harika! Sıradaki görev: Destek tam ortadayken dengele": "notes/9680272ff07c0ce0.mp3",
 "Harika! Sıradaki görev: Destek ile gereken kuvvet arasındaki ilişkiyi seç": "notes/7686017c6d96e18e.mp3",
 "Harika! Sıradaki görev: Basit makinelerin işten kazanç sağlayıp sağlamadığını seç": "notes/cbcd0948853de4a1.mp3",
 "Harika! Sıradaki görev: Kaldıraç ilkesiyle çalışan aracı seç": "notes/87b4113795f6559d.mp3",
 "Bir yüze dokunarak katla veya aç. Yavaşça denemek için sürükle.": "notes/22c5dda810a9d7c0.mp3",
 "Küp Açınımı. İlk görev: Bir açınımı katlayıp küp oluştur": "notes/9d196384121cd4e1.mp3",
 "Harika! Sıradaki görev: Bir açınımı katlayıp küp oluştur": "notes/4f9e341fc88d0a17.mp3",
 "Harika! Sıradaki görev: 1 noktalı yüzün karşısındaki yüzü bul": "notes/ac085bbfcb05c3de.mp3",
 "Harika! Sıradaki görev: 3 açınım için doğru tahmin yap": "notes/1f1268f24ed9401f.mp3",
 "Harika! Sıradaki görev: Küp oluşturmayan bir açınım bul": "notes/5624e02cb6ea6278.mp3",
 "Harika! Sıradaki görev: Sekiz açınımın hepsini katla": "notes/3ba57bbf03470312.mp3",
 "Harika! Sıradaki görev: Küpün yüz, ayrıt ve köşe sayısını seç": "notes/0a63ae7f0e0ee376.mp3",
 "Dünya’yı sürükle veya bir tarihe dokun. Dünya’ya dokunarak eksen eğikliğini değiştir.": "notes/4b883b89367bd7bd.mp3",
 "Mevsimlerin Oluşumu. İlk görev: Dünya'yı yörüngede dolandırıp ölçümlerin değişimini izle": "notes/626d1cac07c0b4ee.mp3",
 "Harika! Sıradaki görev: Dünya'yı yörüngede dolandırıp ölçümlerin değişimini izle": "notes/dbfe90ae6c4978a4.mp3",
 "Harika! Sıradaki görev: 21 Haziran'ı bul ve Ankara'daki ölçümleri incele": "notes/d377e8c96a066219.mp3",
 "Harika! Sıradaki görev: 21 Aralık'ı bul ve ölçümleri karşılaştır": "notes/ec855c2301a6b777.mp3",
 "Harika! Sıradaki görev: Gece ile gündüzün eşit olduğu bir günü bul": "notes/051090d91dafd44b.mp3",
 "Harika! Sıradaki görev: Eksen eğikliğini kaldırıp sonucu gözle": "notes/f46577222549d642.mp3",
 "Harika! Sıradaki görev: Dünya Güneş'e en yakınken Türkiye'de hangi mevsim olduğunu seç": "notes/687c38ace550b3b5.mp3",
 "Harika! Sıradaki görev: Mevsimlerin asıl nedenini seç": "notes/8b0a358b838553af.mp3",
 "Harika! Sıradaki görev: Dönme ve dolanma hareketini ayırt et": "notes/3b24b5c1d76fe2bc.mp3",
 "Mıknatısı cisimlere yaklaştır. Topladıklarını kaba sürükle.": "notes/c38073e30d4b589a.mp3",
 "Mıknatıs Laboratuvarı. İlk görev: Her cisim için “çeker / çekmez” tahminini yap": "notes/16f965e5bb4226d9.mp3",
 "Harika! Sıradaki görev: Her cisim için “çeker / çekmez” tahminini yap": "notes/3b87b59c9806c0c3.mp3",
 "Harika! Sıradaki görev: Mıknatısı 12 cismin hepsine yaklaştır": "notes/62ff2e195c6632a7.mp3",
 "Harika! Sıradaki görev: Mıknatısın çektiği 6 cismi kaba topla": "notes/947e7c05c5f377db.mp3",
 "Harika! Sıradaki görev: Kum ve demir tozu karışımını mıknatısla ayır": "notes/81b429d8cd87e0e7.mp3",
 "Harika! Sıradaki görev: Kutupların birbirini hem itmesini hem çekmesini gözle": "notes/2d507b4213bf46f3.mp3",
 "Harika! Sıradaki görev: Mıknatısın hangi maddeleri çektiğini seç": "notes/158287ee28038409.mp3",
 "Harika! Tüm görevleri tamamladın.": "notes/4fe6f5686b422fd0.mp3",
 "Harika!": "notes/b0f87661b3c2ecd4.mp3",
 "Bugün dersimiz fen.": "notes/76685cc63dab0f12.mp3",
 "Öğrenci": "notes/6de0864fdd86f20c.mp3",
 "Öğretmen": "notes/9cde64dd38dcebb9.mp3",
 "Veli": "notes/a0911089dd546ca0.mp3",
 "Deney masaları": "notes/904b608f27db6aa2.mp3",
 "Sanal Deney Odası": "notes/e3014d7fed74383d.mp3",
 "Sanal Laboratuvar": "notes/aefb81da1be62d5f.mp3",
 "Denk’e hoş geldin!": "notes/2efce64c72b4b9b3.mp3",
 "Okuma ayarları": "notes/4be39847e1dcb44d.mp3",
 "Türkçe": "notes/0f8b5cb2e84b210d.mp3",
 "Ayarlar": "notes/80ad54ad05fab693.mp3",
 "Sesli yönerge": "notes/857f7184f8550f8a.mp3",
 "Ölçümü kaydet": "notes/b5a62b16cf46633a.mp3",
 "Dinle": "notes/4383a458511afbb0.mp3",
 "Ders yardımcısı": "notes/53e5d5c343c52d04.mp3",
 "Kısa tur": "notes/9123dbf950cd643c.mp3",
 "Derse katıl, ödevlerini yap": "notes/1f36a400a29960a2.mp3",
 "Başlamak için rolünü seç.": "notes/baaf32eb1e43f6a9.mp3",
 "Merhaba!": "notes/b1726b923349fd63.mp3",
 "Masada bir buz küpü, bir bardak su ve çaydanlıktan yükselen buhar var.": "notes/fd8b836bae4789b4.mp3",
 "Üçü de aslında sudan oluşuyor.": "notes/c5a2205bc3930f6c.mp3",
 "Ama neden birbirlerinden bu kadar farklı görünüyorlar?": "notes/0b2f95bce108daf9.mp3",
 "Masada buz küpü, su dolu bardak ve buhar çıkaran bir çaydanlık var.": "notes/956ec131ee64f241.mp3",
 "Taş, kalem ve buz katıdır.": "notes/ca5014abb99c1b84.mp3",
 "Katıların belirli bir şekli vardır.": "notes/2e2f4f9ae900dbc8.mp3",
 "Onları başka bir kaba koysak da şekilleri değişmez.": "notes/1c121640eb737543.mp3",
 "Taş, kalem ve buz farklı kaplara konuyor ama şekilleri hiç değişmiyor.": "notes/25cf970877303256.mp3",
 "Süt, su ve meyve suyu sıvıdır.": "notes/c0dcff026e2572b6.mp3",
 "Sıvılar akar ve konuldukları kabın şeklini alır.": "notes/7ca322dc472caf6a.mp3",
 "Bardakta uzun, kâsede yayvan görünür.": "notes/c6a89315d2ce0c07.mp3",
 "Süt önce uzun bir bardağa, sonra yayvan bir kâseye dökülüyor ve her seferinde kabın şeklini alıyor.": "notes/fd474ab3c37d72c5.mp3",
 "Balonun içindeki hava ve çaydanlıktan çıkan buhar gazdır.": "notes/c16ccc98280575c8.mp3",
 "Gazlar bulundukları yerin her yanına yayılır.": "notes/b220e792817082d6.mp3",
 "Çoğunu göremeyiz ama balonu şişirdiklerini görürüz.": "notes/97a7906820401cee.mp3",
 "Bir balon havayla şişiyor. Çaydanlıktan çıkan buhar noktalar hâlinde odaya yayılıyor.": "notes/8a5074eb9dcb4d48.mp3",
 "Şimdi sınıflandıralım!": "notes/cae79a4001c8565d.mp3",
 "Kalem katı.": "notes/74ee7dfe075e29f6.mp3",
 "Meyve suyu sıvı.": "notes/cfd27465cac37126.mp3",
 "Balondaki hava gaz.": "notes/0f8d99d73c2f9883.mp3",
 "Taş katı.": "notes/05a455f3fa7a3c9c.mp3",
 "Süt sıvı.": "notes/a04cec49bcc16f35.mp3",
 "Nesneler üç kutuya ayrılıyor: kalem ve taş katı kutusuna, meyve suyu ve süt sıvı kutusuna, balondaki hava gaz kutusuna.": "notes/354424fc24423c29.mp3",
 "Maddeleri tanımak, karışımları ayırmamıza da yardım eder.": "notes/34e435ac253f6885.mp3",
 "Kum ile demir tozunu mıknatısla ayırabiliriz çünkü mıknatıs demiri çeker, kumu": "notes/b0de34298755bee3.mp3",
 "çekmez.": "notes/e79ae9cd32e71938.mp3",
 "Pırıl mıknatısı kum ve demir tozu karışımına yaklaştırıyor; demir tozları mıknatısa yapışıyor, kum tepside kalıyor.": "notes/4f47e2e09eeb37f0.mp3",
 "Unutma: Katıların şekli belirlidir, sıvılar kabın şeklini alır, gazlar her yere": "notes/1e4c3e4fb7b5d3a2.mp3",
 "yayılır.": "notes/ef3aa02772373224.mp3",
 "Kare, damla ve bulut simgeleri yan yana; altlarında katı, sıvı ve gaz yazıyor.": "notes/91c9384abde92ad1.mp3",
 "Ben Pırıl.": "notes/b7d9b55f6f777fcc.mp3",
 "Pazarda üç tabak gördüm, her tabakta dört elma var.": "notes/69c882d8047430f0.mp3",
 "Acaba toplam kaç elma var?": "notes/6ace1adbad2562bc.mp3",
 "Hepsini tek tek saymadan bulabilir miyiz?": "notes/f308ed369fa7f38e.mp3",
 "Bir pazar tezgâhında yan yana üç tabak var. Her tabakta dört kırmızı elma duruyor.": "notes/bca04dc0e9e7c6f1.mp3",
 "Birinci tabakta dört, ikinci tabakta dört, üçüncü tabakta da dört elma var.": "notes/3981fc9c5b05c0a6.mp3",
 "Dört artı dört artı dört.": "notes/bbb49d6f510899d9.mp3",
 "Önce sekiz, sonra on iki.": "notes/6d21be6cb75f2eb7.mp3",
 "Toplam on iki elma!": "notes/4712ea238d9d0214.mp3",
 "Her tabağın altına 4 yazılıyor. Ekranda dört artı dört artı dört eşittir on iki işlemi oluşuyor.": "notes/b5242fc2910ecd4f.mp3",
 "Aynı sayıyı tekrar tekrar topluyorsak bunu daha kısa yazabiliriz.": "notes/785557a20827c0c1.mp3",
 "Üç tane dört, üç çarpı dört demektir.": "notes/3bb9fbd5d3d8608d.mp3",
 "Üç çarpı dört eşittir on iki.": "notes/e954f91b7cd128ab.mp3",
 "Birinci sayı kaç grup olduğunu, ikinci sayı her grupta kaç tane olduğunu söyler.": "notes/4bede4b20f5412b3.mp3",
 "Dört artı dört artı dört ifadesi birleşip üç çarpı dört eşittir on iki ifadesine dönüşüyor. Üç sayısının yanında 'kaç grup', dört sayısının yanında 'grupta kaç tane' etiketi var.": "notes/4bfffb5b0f9a2d7a.mp3",
 "Bir de şuna bakalım.": "notes/11ac78830d9c80d5.mp3",
 "Beş kalemlikte ikişer kalem var.": "notes/0a436c84b5d2ac26.mp3",
 "İki artı iki artı iki artı iki artı iki.": "notes/13639ec49807a77a.mp3",
 "Yani beş tane iki: beş çarpı iki eşittir on.": "notes/109820f59d88060a.mp3",
 "Masada beş kalemlik var, her birinde iki kalem. Ekranda beş çarpı iki eşittir on yazıyor.": "notes/0aae64d2af337cb5.mp3",
 "Şimdi sıra sende!": "notes/fa063b8bd4f3a706.mp3",
 "Dört sepet var, her sepette üç portakal.": "notes/18c0ba7d961510e7.mp3",
 "Önce tahmin et, sonra zihninden hesapla.": "notes/9039438a033cc8d0.mp3",
 "Hazır mısın?": "notes/87cc7486d06c5b0c.mp3",
 "Dört çarpı üç eşittir on iki!": "notes/1eddf3072c83241c.mp3",
 "Dört sepette üçer portakal var. Kısa bir bekleme çubuğundan sonra dört çarpı üç eşittir on iki cevabı görünüyor.": "notes/5e65dc15e8b1d273.mp3",
 "Hatırla: Aynı sayıyı tekrar tekrar topluyorsan çarpmayı kullanabilirsin.": "notes/c8d563ee8b4cc812.mp3",
 "Birinci sayı grup sayısı, ikinci sayı her gruptaki nesne sayısıdır.": "notes/3ce8063d7111eaf6.mp3",
 "Pırıl el sallıyor. Özet kartında 'Tekrarlı toplama eşittir çarpma' yazıyor.": "notes/1ba0abe7f8395f14.mp3",
 "Bazı geceler Ay ince bir hilal, bazı geceler kocaman bir daire gibi görünür.": "notes/cfba574c295966a5.mp3",
 "Peki Ay gerçekten şekil mi değiştiriyor?": "notes/3359482398ac3901.mp3",
 "Şehir üzerinde farklı gecelerde Ay'ın hilal, yarım ve dolunay hâlleri görünüyor.": "notes/95896a887ae92956.mp3",
 "Ay kendi ışığını üretmez.": "notes/624261afe072bbe1.mp3",
 "Güneş'ten aldığı ışığı yansıtır.": "notes/6784b8b12c092ba6.mp3",
 "Bu yüzden Ay'ın her zaman Güneş'e bakan yarısı aydınlık, diğer yarısı karanlıktır.": "notes/6e7aba09d9051c9e.mp3",
 "Güneş'ten çıkan ışık okları Ay'a ulaşıyor ve Ay'ın Güneş'e bakan yarısını aydınlatıyor.": "notes/4e13dc1e096bde2c.mp3",
 "Ay, Dünya'nın çevresinde yaklaşık bir ayda bir tur atar.": "notes/5ea849291dfbca90.mp3",
 "Ay dolandıkça, aydınlık yarısının Dünya'dan görünen kısmı değişir.": "notes/a7aeeb6e8907870b.mp3",
 "İşte Ay'ın evreleri bu yüzden oluşur.": "notes/ff597018f6084058.mp3",
 "Üstten bakıldığında Ay, Dünya'nın çevresinde dönüyor. Yan pencerede Ay'ın Dünya'dan görünüşü her konumda değişiyor.": "notes/5dd62d3bdbd1d88b.mp3",
 "Ay, Dünya ile Güneş'in arasındayken yeni ay olur; Ay neredeyse hiç görünmez.": "notes/155ba8941f25d72f.mp3",
 "Bir hafta sonra yarısı aydınlık görünür, buna ilk dördün denir.": "notes/980b943a6369867a.mp3",
 "Dünya, Güneş ile Ay'ın arasındayken dolunay olur.": "notes/b0fc585dd985d44d.mp3",
 "Bir hafta sonra yine yarım görünür; buna son dördün denir.": "notes/23c43294a89fb7a4.mp3",
 "Dört kartta sırayla karanlık yeni ay, sağ yarısı aydınlık ilk dördün, tamamı aydınlık dolunay ve sol yarısı aydınlık son dördün görünüyor.": "notes/47e266127c6b07c4.mp3",
 "Bunu sınıfta kendin de deneyebilirsin.": "notes/396b22135ec723ad.mp3",
 "Lamba Güneş, elindeki top Ay, başın da Dünya olsun.": "notes/08d193c2e8a8fd0d.mp3",
 "Topu elinde tutarak yavaşça kendi çevrende dön ve topun aydınlık kısmını izle.": "notes/9bdc7e2f8acb3256.mp3",
 "Karanlık odada bir öğrenci elindeki topu lambaya göre farklı konumlara getiriyor; topun aydınlık kısmı değişiyor.": "notes/1b6d6cbd4e02f3e3.mp3",
 "Ay şekil değiştirmez.": "notes/885fe06365154eb4.mp3",
 "Ay, Dünya'nın çevresinde dolandıkça aydınlık yüzünün ne kadarını gördüğümüz değişir.": "notes/81a7181b4f32a127.mp3",
 "Ay'ın sekiz evresi bir halka biçiminde yan yana duruyor.": "notes/bf7743352b1d9c71.mp3",
 "Elif iki aynı defter ve beş liralık bir silgi aldı; toplam on yedi lira ödedi.": "notes/2a3e6a577c74e308.mp3",
 "Bir defter kaç lira?": "notes/86981e1d54b6c633.mp3",
 "Bunu bir denklemle bulabiliriz.": "notes/fcc3b5ea37056081.mp3",
 "Kasada iki defter ve bir silgi var. Fişte toplam on yedi lira yazıyor; defterin fiyatı soru işaretiyle gösteriliyor.": "notes/a606b7638eb0b523.mp3",
 "Bir defterin fiyatına x diyelim.": "notes/d90a05dc5893b6b6.mp3",
 "İki defter iki x eder.": "notes/8399316c67d2afea.mp3",
 "Silgiyle birlikte iki x artı beş, on yediye eşittir.": "notes/16a0791059316b2a.mp3",
 "Defterler x yazılı kutulara dönüşüyor; ekranda iki x artı beş eşittir on yedi denklemi yazıyor.": "notes/fac1774af994698f.mp3",
 "Denklemi bir terazi gibi düşünelim.": "notes/71f3a02e0f08427e.mp3",
 "Eşittir işareti, terazinin dengede olduğunu söyler.": "notes/f85baea34a9f8734.mp3",
 "Dengeyi bozmamak için iki kefeye de her zaman aynı işlemi yapmalıyız.": "notes/f29fc0bdef877270.mp3",
 "Dengede bir terazinin sol kefesinde iki x kutusu ve beş birim ağırlık, sağ kefesinde on yedi birim ağırlık var.": "notes/4e62d7c02702a739.mp3",
 "Sol kefedeki beşten kurtulmak için iki kefeden de beş birim alalım.": "notes/e1e24aada9a914b6.mp3",
 "Terazi hâlâ dengede.": "notes/7d7ea7651bb24c8a.mp3",
 "Artık iki x, on ikiye eşit.": "notes/6f95cdfd982ddd44.mp3",
 "İki kefeden de beşer ağırlık kaldırılıyor; terazi dengede kalıyor. Ekranda iki x eşittir on iki yazıyor.": "notes/ba9e5b30a475d15a.mp3",
 "İki x on ikiye eşitse, bir x on ikinin yarısına eşittir.": "notes/2ca674bf9a5c30bf.mp3",
 "İki tarafı da ikiye bölelim: x eşittir altı.": "notes/9b769b8af39903ef.mp3",
 "Bir defter altı liraymış.": "notes/53145d616ae0eace.mp3",
 "Kefelerdeki miktarlar ikiye bölünüyor; bir x kutusu altı birim ağırlıkla dengede kalıyor.": "notes/a3de3ca82eeb8bdf.mp3",
 "Cevabımızı kontrol edelim.": "notes/0f8050003d0d24dd.mp3",
 "İki çarpı altı on iki, artı beş on yedi.": "notes/13bc72a74c6d4435.mp3",
 "Doğru!": "notes/2a84954f9ebcdb3e.mp3",
 "x yerine altı yazılıyor; işlem on yediyi veriyor ve yanında doğru yazısı beliriyor.": "notes/993407f41639a34b.mp3",
 "Denklem çözerken teraziyi hatırla: iki tarafa da aynı işlemi yap, sonra bulduğun": "notes/124533d42b3d9183.mp3",
 "değeri yerine koyarak kontrol et.": "notes/b57236f49c5bfdf8.mp3",
 "Ekranda üç adım yazıyor: Kur, dengele, kontrol et.": "notes/60f7e4854db8e610.mp3"
}
const languages=['tr','en','ar','de','fr','ku']
const base=l=>String(l||'tr').toLowerCase().split(/[-_]/)[0]
const browserVoice=l=>{
  const choices=(window.speechSynthesis?.getVoices?.()||[]).filter(v=>v.localService&&base(v.lang)===l)
  return choices.find(v=>/neural|enhanced|natural|premium/i.test(v.name))||choices.find(v=>!/espeak|festival|mbrola/i.test(v.name))||choices[0]
}
const contextClass=window.AudioContext||window.webkitAudioContext
let ctx,worker,serial=0,current,releaseTimer
const pending=new Map()
function terminate(){
  clearTimeout(releaseTimer)
  worker?.terminate()
  worker=null
  for(const job of pending.values())job.reject()
  pending.clear()
}
function synth(text,lang,rate,neural=false){
  clearTimeout(releaseTimer)
  if(!worker){
    worker=new Worker(folder+'worker.js',{type:'module'})
    worker.onerror=terminate
    worker.onmessage=({data})=>{
      const job=pending.get(data.id)
      if(!job)return
      pending.delete(data.id)
      if(data.error)return job.reject()
      job.resolve(data)
    }
  }
  const id=++serial
  return new Promise((resolve,reject)=>{
    pending.set(id,{resolve,reject})
    worker.postMessage({id,text,lang,rate,neural})
  }).finally(()=>{
    pending.delete(id)
    if(!pending.size&&worker)releaseTimer=setTimeout(terminate,90000)
  })
}
function unlock(){
  if(!contextClass)return
  try{
    if(!ctx||ctx.state==='closed')ctx=new contextClass()
    if(ctx.state!=='running')ctx.resume().catch(()=>{})
  }catch{}
}
function timeout(task,ms){
  let timer
  return Promise.race([task,new Promise((_,reject)=>{timer=setTimeout(reject,ms)})]).finally(()=>clearTimeout(timer))
}
function stop(){
  const old=current
  if(!old)return
  current=null
  old.controller.abort()
  old.cancel?.()
  old.oncancel?.()
}
async function play(job,buffer,speed){
  if(current!==job)return
  if(ctx.state!=='running')await timeout(ctx.resume(),2000)
  if(current!==job)return
  const source=ctx.createBufferSource()
  source.buffer=paced(ctx,buffer,speed)
  source.connect(ctx.destination)
  return new Promise(resolve=>{
    source.onended=()=>{source.disconnect();resolve()}
    job.cancel=()=>{source.onended=null;source.stop();source.disconnect();resolve()}
    source.start()
    job.begin()
  })
}
function native(job,voice,text,rate){
  return new Promise((resolve,reject)=>{
    const speech=window.speechSynthesis
    const msg=new SpeechSynthesisUtterance(text)
    msg.voice=voice;msg.lang=voice.lang;msg.rate=rate
    let timer
    const clear=()=>{clearTimeout(timer);msg.onstart=msg.onend=msg.onerror=null}
    const fail=()=>{clear();speech.cancel();reject()}
    job.cancel=()=>{clear();speech.cancel();resolve()}
    msg.onstart=()=>{clearTimeout(timer);job.begin();timer=setTimeout(fail,12000+text.length*230/rate)}
    msg.onend=()=>{clear();resolve()}
    msg.onerror=fail
    timer=setTimeout(fail,3200)
    speech.speak(msg)
  })
}
// Overlap matching frames to change the reading speed without shifting pitch.
export function paced(ctx,buffer,rate){
  if(rate===1||!buffer.length||!Number.isFinite(rate))return buffer
  const hz=buffer.sampleRate,hop=Math.round(.022*hz),radius=Math.round(.009*hz)
  if(buffer.length<4*hop)return buffer
  const out=ctx.createBuffer(buffer.numberOfChannels,Math.round(buffer.length/rate),hz)
  for(let c=0;c<buffer.numberOfChannels;c++){
    const src=buffer.getChannelData(c),dst=out.getChannelData(c)
    dst.set(src.subarray(0,hop*2))
    for(let pos=hop;pos<dst.length;pos+=hop){
      const center=Math.min(src.length-hop,Math.round(pos*rate))
      let best=center,score=-Infinity
      // Coarse pitch search, followed by a single-sample alignment.
      for(const step of [4,1]){
        const mid=step===4?center:best,r=step===4?radius:4
        for(let k=Math.max(0,mid-r);k<=Math.min(src.length-hop,mid+r);k+=step){
          let energy=.00001,match=0
          for(let j=0;j<hop&&pos+j<dst.length;j+=5){
            const a=src[k+j],b=dst[pos+j]
            match+=a*b
            energy+=a*a
          }
          const v=match/Math.sqrt(energy)-.00001*Math.abs(k-center)
          if(v>score){score=v;best=k}
        }
      }
      for(let j=0;j<hop&&pos+j<dst.length;j++){
        dst[pos+j]+=(src[best+j]-dst[pos+j])*(j/hop)
      }
      if(pos+hop<dst.length)dst.set(src.subarray(best+hop,best+hop+Math.min(hop,dst.length-pos-hop)),pos+hop)
    }
  }
  return out
}

// Speech pacing. Keep numbers and paired punctuation together.
function phrases(text){
  const groups=text.match(/.+?(?:[.!?؟…]+(?=\s|$)|$)/gu)||[text]
  const result=[]
  for(let group of groups){
    group=group.trim()
    while(group.length>135){
      let pos=group.slice(0,135).search(/[,;:] [^,;:]*$/u)
      if(pos<48)pos=group.lastIndexOf(' ',135)
      if(pos<1)pos=134
      result.push(group.slice(0,pos+1).trim())
      group=group.slice(pos+1).trim()
    }
    if(group)result.push(group)
  }
  return result
}
function conserveData(){
  return document.documentElement.dataset.saver==='on'||navigator.connection?.saveData
}
let unavailableUntil=0
async function naturalAvailable(){
  if(!ctx||!window.Worker||!window.WebAssembly||!window.DecompressionStream||Date.now()<unavailableUntil)return false
  if(!conserveData()&&navigator.onLine!==false)return true
  try{
    return !!(await window.caches?.match(folder+'neural/tr-q8.bin'))
  }catch{return false}
}
function render(pcm){
  const buffer=ctx.createBuffer(1,pcm.samples.length,pcm.hz)
  buffer.copyToChannel(pcm.samples,0)
  return buffer
}
async function recorded(job,path,server){
  const signal=job.controller.signal
  const res=await (server?server(signal):fetch(folder+path,{signal}))
  if(!res.ok)throw Error()
  return ctx.decodeAudioData(await res.arrayBuffer())
}
async function run(job,text,lang,rate,server){
  const signal=job.controller.signal
  const index=lang==='tr'?clips.indexOf(text):-1
  const path=lang==='tr'?(index>=0?'tr'+index+'.wav':Object.hasOwn(notes,text)?notes[text]:null):null
  if(ctx&&(server||path)){
    try{
      const buffer=await timeout(recorded(job,path,server),server?10000:5500)
      return await play(job,buffer,server?1:rate)
    }catch{if(signal.aborted)return}
  }
  let voice=browserVoice(lang)
  const parts=phrases(text)
  let neural=lang==='tr'&&await naturalAvailable()
  let waiting
  // Prepare just one utterance ahead. Cancelled jobs must never resume a lesson.
  const prepare=part=>timeout(synth(part,lang,rate,true),25000).catch(()=>null)
  for(let i=0;i<parts.length;i++){
    if(current!==job)return
    const piece=parts[i]
    if(neural){
      const pcm=await (waiting||prepare(piece))
      if(current!==job)return
      if(pcm){
        waiting=parts[i+1]?prepare(parts[i+1]):null
        await play(job,render(pcm),1)
        continue
      }
      neural=false
      unavailableUntil=Date.now()+30000
      terminate()
    }
    if(voice){
      try{await native(job,voice,piece,rate);continue}catch{voice=null}
    }
    if(current!==job)return
    if(!ctx||!languages.includes(lang))throw Error()
    let pcm
    try{pcm=await timeout(synth(piece,lang,rate),20000)}
    catch{if(current===job)terminate();throw Error()}
    if(current!==job)return
    await play(job,render(pcm),1)
  }
}

export const reader={
  unlock,stop,
  get supported(){return !!(contextClass||window.speechSynthesis)},
  get busy(){return !!current},
  localVoice:browserVoice,
  ready(l){return !!(browserVoice(base(l))||(contextClass&&languages.includes(base(l))&&window.Worker&&window.WebAssembly))},
  speak(text,{lang=document.documentElement.lang,rate=1,server,onstart,onend,onerror,oncancel}={}){
    text=String(text||'').replace(/\s+/g,' ').trim()
    if(!text){onend?.();return false}
    stop()
    unlock()
    let started=false
    const job=current={controller:new AbortController(),oncancel,begin(){if(!started&&current===job){started=true;onstart?.()}}}
    run(job,text,base(lang),Math.min(2,Math.max(.5,Number(rate)||1)),server).then(()=>{
      if(current===job){current=null;onend?.()}
    },()=>{
      if(current!==job)return
      current=null
      if(onerror)onerror()
      else onend?.()
    })
    return true
  }
}
window.addEventListener('online',()=>{unavailableUntil=0})
window.addEventListener('pagehide',()=>{stop();terminate()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
// A guide enabled on a previous page may still be waiting for the first gesture.
for(const type of ['pointerdown','keydown','click'])document.addEventListener(type,()=>{
  if(ctx&&ctx.state!=='running')unlock()
},{capture:true})
