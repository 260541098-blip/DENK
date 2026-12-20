// Yerleşik ders kimlikleri teslimlerle birlikte saklanır. Mevcut sıralamayı koru.
const subjects = ['Matematik', 'Türkçe', 'Fen Bilimleri']
const units = [
  [ // 1. sınıf
    ['Birlikte sayalım',
      'İki kalemin var. Bir kalem daha al. Artık üç kalemin var.',
      'Üç elmaya iki elma ekledin. Kaç elman oldu?', ['4', '5', '6'], 1,
      'Üçten sonra iki adım say. Dört, beş. Beş elman var.'],
    ['İlk sesi bul',
      'Bal derken ilk duyduğun ses b sesidir. Balık da aynı sesle başlar.',
      'Hangi sözcük at ile aynı sesle başlar?', ['Arı', 'İp', 'Ot'], 0,
      'At ve arı sözcüklerinin ilk sesi a sesidir.'],
    ['Sıra bende',
      'Lale ve Mert bir topu sırayla atar. Lale atınca topu Mert’e verir.',
      'Bir kalemi sırayla kullanıyorsunuz. Sen işini bitirdin. Ne yaparsın?', ['Kalemi saklarım.', 'Kalemi kırarım.', 'Kalemi arkadaşıma veririm.'], 2,
      'Kalemi arkadaşına verince o da çizebilir. İkiniz de sıranızı kullanırsınız.'],
    ['Örüntüyü sürdür',
      'Bir el çırp, bir adım at. Aynısını yine yap. İki hareket sırayla tekrar eder.',
      'Kırmızı, mavi, kırmızı, mavi. Sırada hangi renk var?', ['Kırmızı', 'Mavi', 'Sarı'], 0,
      'Kırmızı ve mavi bir çift. Yeni çift kırmızı ile başlar.'],
    ['Hece sayalım',
      'Kedi derken ke ve di diye iki kez el çırp. Kedi iki hecedir.',
      'Araba kaç hecedir?', ['1', '2', '3'], 2,
      'A, ra, ba diye söyle. Her parça bir hece eder. Toplam üç hece var.'],
    ['Günün sırası',
      'Sabah kalkarım. Öğlen yemek yerim. Akşam masal dinlerim.',
      'Sabah ile akşam arasında hangi zaman var?', ['Gece', 'Öğle', 'Dün'], 1,
      'Önce sabah, sonra öğle, sonra akşam gelir.']
  ],
  [ // 2. sınıf
    ['Onluk ve birlik',
      'On çubuk bir onluk eder. İki onluk ve üç tek çubuk 23 eder.',
      '34 sayısında kaç onluk var?', ['4', '34', '3'], 2,
      '34 sayısını 30 ve 4 diye ayır. 30 içinde üç onluk var.'],
    ['Soru işareti',
      '“Nereye gidiyorsun?” bir sorudur. Soru cümlesinin sonuna soru işareti koyarız.',
      'Hangi cümlenin sonuna soru işareti gelir?', ['Okula geldim', 'Kitabın nerede', 'Bugün pazartesi'], 1,
      '“Kitabın nerede?” cümlesi kitabın yerini soruyor.'],
    ['Krokiyi oku',
      'Kroki bir yerin basit çizimidir. Çizimde yan yana duran iki oda aynı duvarı paylaşabilir.',
      'Krokide soldan sağa sırasıyla sınıf, bahçe ve kitaplık var. Ortada hangisi var?', ['Bahçe', 'Sınıf', 'Kitaplık'], 0,
      'Bahçenin solunda sınıf, sağında kitaplık var. Bu yüzden bahçe ortada.'],
    ['Eşit gruplar',
      'Üç tabakta ikişer armut varsa 2 + 2 + 2 = 6 armut vardır.',
      'Dört kutunun her birinde üç boncuk var. Toplam kaç boncuk var?', ['7', '12', '9'], 1,
      'Dört kutu için üçü dört kez topla. 3 + 3 + 3 + 3 = 12.'],
    ['Zıt anlamlar',
      'Sıcak ve soğuk karşıt durumları anlatır. Bu sözcükler zıt anlamlıdır.',
      'Uzun sözcüğünün zıt anlamlısı hangisi?', ['Kısa', 'İnce', 'Yüksek'], 0,
      'Bir ipin boyunu uzun ya da kısa diye anlatırız. İnce ise kalınlığını anlatır.'],
    ['Kaynakları koru',
      'Boşa yanan ışığı kapatmak elektrik tasarrufu sağlar. Suyu da gerektiği kadar kullanabiliriz.',
      'Hangisi su tasarrufu sağlar?', ['Musluğu açık bırakmak', 'Bardağı taşırmak', 'Ellerini sabunlarken musluğu kapatmak'], 2,
      'Sabunlanırken suya gerek yoktur. Durulama zamanı musluğu yeniden açabilirsin.']
  ],
  [ // 3. sınıf
    ['Parçaları karşılaştır',
      'Bir elmayı iki eş parçaya bölersen her parça yarım olur. Her yarımı ikiye bölersen dört çeyrek elde edersin.',
      'Bir bütün ekmek kaç çeyrek eder?', ['4', '2', '8'], 0,
      'Her yarımda iki çeyrek vardır. İki yarımda 2 + 2 = 4 çeyrek vardır.'],
    ['Olayların sırası',
      'Önce, sonra ve en son sözleri olayların sırasını anlatır. Önce toprağı kazdım, sonra tohumu ektim.',
      'Ece önce bir kâğıt aldı, sonra katladı, en son boyadı. İkinci işi neydi?', ['Kâğıdı almak', 'Kâğıdı boyamak', 'Kâğıdı katlamak'], 2,
      'Katlama işi kâğıdı almakla boyamak arasında gerçekleşti.'],
    ['Kuvvet ve hareket',
      'Bir çekmeceyi açarken kendine doğru çekersin. Kapatırken kendinden uzağa itersin.',
      'Duran topu ayağınla ileri gönderirken hangi kuvveti uygularsın?', ['Çekme', 'İtme', 'Kuvvet uygulanmaz'], 1,
      'Ayağın topu kendinden uzağa doğru iter. Top bu etkiyle hareket eder.'],
    ['Eşit paylaşım',
      'Sekiz cevizi iki kişiye eşit paylaştırırsan kişi başına dört ceviz düşer. Çünkü iki tane dört, sekiz eder.',
      'On beş çıkartma üç kişiye eşit dağıtılırsa her biri kaç tane alır?', ['3', '4', '5'], 2,
      '15 bölü 3 işleminin sonucu 5 olur. Kontrol edelim. 5 + 5 + 5 = 15.'],
    ['Eş anlamlı sözcükler',
      '“Yaşlı adam” ve “ihtiyar adam” aynı anlamı taşır. Bazı sözcükler aynı anlamı farklı seslerle anlatır.',
      '“Öğrenci bir öykü okudu.” cümlesinde öykü yerine hangi sözcük gelebilir?', ['Hikâye', 'Şiir', 'Şarkı'], 0,
      'Öykü ve hikâye aynı tür metni anlatır. Şiir başka bir metin türüdür.'],
    ['Maddenin hâlleri',
      'Bir taşı bardağa koyunca taş şeklini korur. Su ise bardağın şeklini alır.',
      'Hangisi döküldüğü kabın şeklini alan bir sıvıdır?', ['Buz küpü', 'Süt', 'Tahta kaşık'], 1,
      'Süt akar ve kabın şeklini alır. Buz küpü ve tahta kaşık katıdır.']
  ],
  [ // 4. sınıf
    ['Dikdörtgenin çevresi',
      'Çevre uzunluğu bütün kenarların toplamıdır. Kenarları 2 ve 5 cm olan dikdörtgende çevre 2 + 5 + 2 + 5 = 14 cm olur.',
      'Kısa kenarı 3 m, uzun kenarı 7 m olan bahçenin çevresi kaç metredir? Bahçe dikdörtgendir.', ['10', '20', '21'], 1,
      'İki kısa ve iki uzun kenar var. 3 + 7 + 3 + 7 = 20 metre.'],
    ['Gerçek ve hayal',
      '“Kuş uçtu.” gerçekleşebilir. “Kuş bulutları cebine koydu.” hayal ürünüdür.',
      'Hangi cümlede hayal ürünü bir olay var?', ['Çimenler uzadı.', 'Kedi ağaca çıktı.', 'Dağ, güneşe masal anlattı.'], 2,
      'Masal anlatmak insana özgü bir eylemdir. Bir dağın bunu yapması hayal ürünüdür.'],
    ['Mıknatısın etkisi',
      'Mıknatıs demir içeren bazı nesneleri çeker. Örneğin demir ataşı çekebilir, tahta kalemi çekmez.',
      'Mıknatıs hangisini çeker?', ['Demir çivi', 'Plastik kapak', 'Cam bilye'], 0,
      'Demir mıknatıstan etkilenir. Cam ve plastik bu deneyde mıknatısa yapışmaz.'],
    ['Bir çokluğun kesri',
      '12 fındığın dörtte birini bulmak için 12’yi dört eş gruba ayır. Her grupta 3 fındık olur.',
      '20 sayfalık kitabın beşte ikisini okudun. Kaç sayfa okudun?', ['4', '10', '8'], 2,
      '20’yi 5’e bölünce 4 bulursun. İki grup için 4 ile 2’yi çarp. Sonuç 8 sayfa.'],
    ['Ana düşünceyi bul',
      'Ana düşünce, yazarın asıl anlatmak istediğidir. Bir işi el ele bitiren çocukları anlatan bir metin bize iş birliğinin önemini gösterebilir.',
      '“Sude her gün birkaç sayfa okudu. Zamanla daha akıcı okuduğunu fark etti.” Bu metnin ana düşüncesi nedir?', ['Her kitap kısadır.', 'Düzenli okuma beceriyi geliştirir.', 'Okumak yalnız akşam yapılır.'], 1,
      'Sude’nin her gün okuması ile daha akıcı okuması arasındaki bağ ana düşünceyi verir.'],
    ['Dünya’nın hareketleri',
      'Dünya kendi ekseni etrafında yaklaşık 24 saatte bir döner. Güneş etrafında bir dolanımı ise yaklaşık bir yıl sürer.',
      'Gece ve gündüzün art arda yaşanmasını sağlayan hareket hangisidir?', ['Dünya’nın kendi ekseni etrafında dönmesi', 'Dünya’nın Güneş etrafında dolanması', 'Ay’ın Dünya etrafında dolanması'], 0,
      'Dünya döndükçe bulunduğumuz yer sırayla ışık alan ve karanlık tarafa geçer.']
  ],
  [ // 5. sınıf
    ['Ondalık gösterimleri sırala',
      'Ondalık sayıları soldan başlayıp aynı basamakları karşılaştırarak sırala. 2,4 ile 2,38 için 2,40 ve 2,38 yaz. 40 yüzdelik, 38 yüzdelikten büyüktür.',
      'Hangisi en büyük sayıdır?', ['3,15', '3,09', '3,2'], 2,
      '3,2 sayısı 3,20 olarak da yazılır. 20 yüzdelik, 15 ve 9 yüzdelikten büyüktür.'],
    ['Bağlamdan anlam çıkar',
      'Bir sözcüğün anlamını çevresindeki sözlerden bulabilirsin. “Yazın denize girdik.” cümlesinde yaz bir mevsimdir.',
      '“Yüz metre ileride sağa dön.” cümlesindeki yüz ne bildirir?', ['Sayı', 'Organ', 'Yüzme eylemi'], 0,
      'Metre sözcüğü mesafe ölçüldüğünü gösteriyor. Yüz burada mesafenin miktarını bildiriyor.'],
    ['Ay’ın evreleri',
      'Güneş, Ay’ın bir yarısını aydınlatır. Ay Dünya çevresinde dolanırken bu aydınlık bölümün gördüğümüz oranı değişir.',
      'Ay’ın Dünya’ya dönük yüzünü bütünüyle aydınlık gördüğümüz evre hangisidir?', ['Yeni ay', 'Dolunay', 'İlk dördün'], 1,
      'Dolunayda aydınlık yüz bize dönüktür. İlk dördünde ise diskin yarısını aydınlık görürüz.'],
    ['Dikdörtgenin alanı',
      'Birim kareler satır ve sütunlar oluşturur. Her sırada 4 kare varsa 3 sırada 3 × 4 = 12 kare bulunur.',
      'Kenarları 5 cm ve 8 cm olan bir dikdörtgenin alanı kaç santimetrekaredir?', ['40', '26', '13'], 0,
      'Beş sıra ve her sırada sekiz birim kare düşün. 5 × 8 = 40 santimetrekare.'],
    ['Neden ve sonuç',
      '“Yağmur yağdığı için çimler ıslandı.” cümlesinde çimlerin ıslanması sonuç, yağmurun yağması nedendir.',
      '“Yol uzadığı için eve geç vardım.” cümlesinde sonuç nedir?', ['Yolun uzaması', 'Eve geç varmak', 'Evden çıkmak'], 1,
      '“Ne oldu?” sorusuna “Eve geç vardım.” yanıtı verilir. Yolun uzaması ise bu sonucun nedenidir.'],
    ['Sürtünmeyi araştır',
      'Aynı oyuncak araba pürüzlü bir halıda düz tahtaya göre daha kısa yol alabilir. Yüzeyin etkisini görebilmek için başlangıç koşullarını aynı tut.',
      'Yalnızca yüzeyin etkisini araştırıyorsan hangisini değiştirmelisin?', ['Arabanın kütlesini', 'Arabanın ilk hızını', 'Yolun kaplamasını'], 2,
      'Yolun kaplaması deneyin değiştirilen özelliğidir. Diğer özellikler aynı kalırsa sonuçları karşılaştırabiliriz.']
  ],
  [ // 6. sınıf
    ['Ortak katlarla buluşma',
      'İki ritim 2 ve 3 saniyede bir tekrarlanıyorsa birlikte başladıktan 6 saniye sonra yeniden buluşur. 6 her iki sayının da katıdır.',
      '4 ve 6 dakikada bir çalan iki zil birlikte çaldı. En erken kaç dakika sonra yine birlikte çalarlar?', ['12', '10', '24'], 0,
      '4’ün katları 4, 8, 12 diye gider. 6’nın katları 6, 12 diye gider. İlk ortak değer 12’dir.'],
    ['Karşılaştırmayı tanı',
      '“Bu yol öbüründen daha dar.” cümlesinde iki yol genişlik bakımından karşılaştırılmıştır.',
      'Hangi cümlede karşılaştırma var?', ['Parkta üç bank var.', 'Önceki gün yağmur yağdı.', 'Bugün dünden daha sıcak.'], 2,
      'Bugün ve dün, sıcaklık açısından “daha” sözcüğüyle karşılaştırılıyor.'],
    ['Sürati hesapla',
      'Ortalama sürati bulmak için toplam yolu toplam süreye böl. 100 metreyi 20 saniyede koşan birinin ortalama sürati saniyede 5 metredir.',
      'Bir bisiklet 60 metreyi 10 saniyede alıyor. Ortalama sürati saniyede kaç metredir?', ['5', '6', '10'], 1,
      '60 metreyi 10 saniyeye böl. 60 ÷ 10 = 6 olduğundan saniyede ortalama 6 metre yol alır.'],
    ['Kesirleri eşitle',
      'Farklı paydalı kesirleri toplarken aynı büyüklükte parçalar kullan. Bir yarımı iki çeyrek olarak yazabilirsin.',
      '1/2 + 1/4 işleminin sonucu nedir?', ['2/6', '3/4', '2/4'], 1,
      '1/2 yerine 2/4 yaz. İki çeyrek ile bir çeyrek toplam üç çeyrektir.'],
    ['Nesnel yargı',
      'Nesnel bir yargı ölçülerek veya araştırılarak doğrulanabilir. “Film 90 dakika sürüyor.” cümlesini süreye bakarak kontrol edebilirsin.',
      'Hangi yargı nesneldir?', ['Kitabın kapağı harika.', 'Öykü çok heyecanlı.', 'Kitap 80 sayfadır.'], 2,
      'Sayfaları sayarak bu bilgiyi kontrol edebiliriz. Güzellik ve heyecan kişiden kişiye değişir.'],
    ['Bileşke kuvvet',
      'Bir cisme aynı doğrultuda zıt yönlerde uygulanan iki kuvvetin farkını al. Örneğin sağa 7, sola 4 newton uygulanırsa bileşke sağa 3 newton olur.',
      'Bir kutuya yalnızca sola 8 ve sağa 5 newton kuvvet uygulanıyor. Bileşke nedir?', ['Sola 3 newton', 'Sağa 3 newton', 'Sola 13 newton'], 0,
      'Kuvvetler zıt yönlüdür. 8 − 5 = 3 olur. Büyük kuvvet sola doğru olduğu için bileşke de sola doğrudur.']
  ],
  [ // 7. sınıf
    ['Denklemi dengele',
      'Eşitliğin iki tarafına aynı işlemi uygulayabilirsin. x + 3 = 10 ise iki taraftan 3 çıkar ve x = 7 bul.',
      '2x + 4 = 16 ise x kaçtır?', ['12', '6', '10'], 1,
      'İki taraftan 4 çıkarınca 2x = 12 kalır. Her iki tarafı 2’ye bölünce x = 6 bulunur.'],
    ['Fiillerde zaman',
      '“Yazıyorum” sözündeki -yor eki şimdiki zamanı, “yazacağım” sözündeki -acak eki gelecek zamanı bildirir.',
      'Hangi cümlenin fiili gelecek zaman eki almıştır?', ['Seni arayacağım.', 'Seni arıyorum.', 'Seni aradım.'], 0,
      '“Arayacağım” sözcüğünde -acak eki kişi ekiyle birleşirken k sesi ğ olur.'],
    ['Kütle ve ağırlık',
      'Kütle kilogramla ölçülür. Ağırlık, bir cisme etki eden yer çekimi kuvvetidir. Ay’da yer çekimi Dünya’dakinden daha zayıftır.',
      'Dünya’dan Ay’a götürülen aynı top için hangisi doğrudur?', ['Kütlesi azalır.', 'Ağırlığı artar.', 'Kütlesi aynı kalır, ağırlığı azalır.'], 2,
      'Topun madde miktarı değişmez. Ay’ın çekimi daha zayıf olduğu için topa uyguladığı kuvvet daha küçüktür.'],
    ['Yüzde hesabı',
      'Yüzde 10 bir miktarın onda biridir. Örneğin 80’in yüzde 10’u 8 eder. Yüzde 20 için bu değerin iki katını al.',
      '150 sayısının yüzde 20’si kaçtır?', ['15', '20', '30'], 2,
      '150’nin onda biri 15’tir. İki katı 30 olduğundan yüzde 20’si 30’dur.'],
    ['Metinde anlatıcı',
      '“Patikada yürüdüm.” cümlesinde anlatıcı olayı kendi gözünden aktarır. Fiildeki kişi eki anlatıcıyı bulmaya yardım eder.',
      'Hangi cümlede birinci kişi anlatımı vardır?', ['Güneş yavaşça battı.', 'Çantamı alıp dışarı çıktım.', 'Çocuklar yola koyuldu.'], 1,
      '“Çıktım” fiilindeki kişi eki, anlatıcının kendi yaptığı işi aktardığını gösterir.'],
    ['Işığın yansıması',
      'Yansıma açısı gelme açısına eşittir. İkisi de yüzeye dik çizilen ve normal adı verilen doğrultudan ölçülür.',
      'Düz aynaya gelen ışın normalle 35 derece açı yapıyor. Yansıma açısı kaç derecedir?', ['35', '55', '70'], 0,
      'Gelme açısı normalle ölçüldüğü için 35 derecedir. Yansıma açısı da 35 derece olur.']
  ],
  [ // 8. sınıf
    ['Kareköklü ifadeler',
      'Bir sayının pozitif karekökü, kendisiyle çarpıldığında o sayıyı veren pozitif değerdir. 9 × 9 = 81 olduğundan 81’in karekökü 9’dur.',
      'Alanı 144 metrekare olan kare bir bahçenin bir kenarı kaç metredir?', ['14', '72', '12'], 2,
      'Karenin alanı kenarın kendisiyle çarpımıdır. 12 × 12 = 144 olduğundan bir kenar 12 metredir.'],
    ['Fiilimsiyi bul',
      '“Gülen çocuk” sözünde gülen, gülmek fiilinden türemiş ve çocuğu nitelemiştir. Bu sözcük bir sıfat-fiildir.',
      'Hangi cümlede sıfat-fiil vardır?', ['Mektubu dün yazdım.', 'Açılan kapıdan ışık girdi.', 'Akşam erkenden uyudum.'], 1,
      '“Açılan” sözcüğü açılmak fiilinden gelir ve kapıyı niteler. Diğer iki cümledeki fiiller yüklem görevindedir.'],
    ['Mevsimler ve ışık',
      'Eksen eğikliği nedeniyle bir bölgeye gelen Güneş ışınlarının açısı yıl içinde değişir. Daha dik gelen ışınlar aynı enerjiyi daha küçük bir alana dağıtır.',
      'Aynı miktarda ışık enerjisi daha küçük bir alana düşerse birim alana gelen enerji nasıl değişir?', ['Artar.', 'Azalır.', 'Değişmez.'], 0,
      'Örneğin 12 birim enerji 4 kareye eşit dağılırsa kare başına 3, 2 kareye eşit dağılırsa 6 birim düşer.'],
    ['Doğrusal ilişki',
      'Başlangıçta 4 litre su bulunan bir kaba dakikada 2 litre su eklenirse t dakika sonunda su miktarı 4 + 2t litre olur.',
      'Başlangıçta 5 sayfa okumuştun. Her gün 8 sayfa daha okursan 3 gün sonunda toplam kaç sayfa okumuş olursun?', ['29', '24', '39'], 0,
      'Üç günde 3 × 8 = 24 yeni sayfa okursun. Önceden okuduğun 5 sayfa ile toplam 29 olur.'],
    ['Kanıta dayalı çıkarım',
      '“Salonun tüm koltukları doluydu.” sözünden boş koltuk kalmadığını anlarız. Gösterinin beğenilip beğenilmediğini ise bu bilgiyle bilemeyiz.',
      '“Ada’nın çantasında iki roman ve bir sözlük vardı.” cümlesinden kesin olarak ne çıkar?', ['Ada romanları bitirmiştir.', 'Ada’nın çantasında en az üç kitap vardır.', 'Ada sözlüğü yeni almıştır.'], 1,
      'İki roman ve bir sözlük üç kitap eder. Metin okuma ve satın alma zamanıyla ilgili bilgi vermez.'],
    ['Katı basıncı',
      'Katı basıncı yüzeye dik kuvvetin temas alanına bölünmesiyle bulunur. Aynı kutu geniş yüzeyi üzerine konduğunda zemine daha az basınç uygular.',
      'Yüzeye dik kuvvet sabitken temas alanı iki katına çıkarsa basınç ne olur?', ['İki katına çıkar.', 'Aynı kalır.', 'Yarıya iner.'], 2,
      'Örneğin 20 newton kuvvet 2 metrekarede 10 paskal, 4 metrekarede 5 paskal basınç oluşturur.']
  ]
]
export const lessons = units.flatMap((group, i) => group.map(([title, body, question, choices, correct, why], j) => ({
  id: 6 * i + j, grade: i + 1, subject: i < 2 && j % 3 === 2 ? 'Hayat Bilgisi' : subjects[j % 3],
  title, body, question, choices, correct, why
})))

// Beta(1,1) önseli, yeni denemelere daha fazla ağırlık verir. Eski kanıtın
// ağırlığı her iki denemede yarıya iner. Hesap cihazda ve ağsız çalışır.
export function plan(grade, absence = 0, answers = [], priorities = []) {
  const days = Math.min(365, Math.max(0, Number(absence) || 0))
  const pace = days >= 14 ? [1,1,2] : days >= 7 ? [1,2,2] : [2,2,2]
  const level = Number(grade)
  if (!Number.isInteger(level) || level < 1 || level > 8) return []
  const rows = lessons.filter(l => l.grade === level).map(l => {
    const attempts = answers.filter(a => a?.lesson === l.id && Number.isInteger(a.choice) &&
      a.choice >= 0 && a.choice < 3 && Number.isFinite(a.at)).sort((a,b) => b.at - a.at)
    let hits = 1, total = 2
    attempts.forEach((a,i) => {
      const weight = Math.pow(.5, i / 2)
      total += weight
      if (a.choice === l.correct) hits += weight
    })
    const last = attempts[0]
    const group = !last ? 1 : last.choice === l.correct ? 2 : 0
    const priority = priorities.includes(l.subject)
    return {id:l.id, title:l.title, group, priority, estimate:hits / total, at:last?.at ?? 0}
  })
  // Önce son hatalar, sonra yeni konular, ardından öğrenilenlerin tekrarı.
  // Aynı grupta ders önceliği ve ardından düşük başarı olasılığı öne alınır.
  rows.sort((a,b) => a.group - b.group || Number(b.priority) - Number(a.priority) ||
    a.estimate - b.estimate || a.at - b.at || a.id - b.id)
  return pace.map((count, i) => {
    const batch = rows.splice(0,count)
    const first = batch[0]
    const next = first.group === 0 ? 'Son denemende zorlandığın konuyu birlikte tekrarlayalım.'
      : first.group === 2 ? 'Daha önce doğru yanıtladığın bir konuyu hatırlayalım.'
      : first.priority ? 'Öncelikli dersinden yeni bir konu deneyelim.' : 'Yeni bir konuyu küçük bir örnekle keşfedelim.'
    const reason = i === 0 && days >= 7 ? 'Aradan sonra tek dersle başlayalım. ' + next : next
    return {ids:batch.map(l => l.id), reason, minutes:count * 5}
  })
}
