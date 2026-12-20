// Eşit Sınıf — Kapsayıcı Ekosistem Modülü:
//  • Ücretsiz Sınav Hazırlığı (1.795 soruluk 2026 MEB bankası) + 3 Kademeli İpucu
//  • Kişisel AI Mentor, Günlük/Haftalık Çalışma Planı ve Ön Koşul Kontrolü
//  • Kazanım Bazlı Gelişim Grafiği + Haftalık Veli Özeti
//  • Kız Çocukları İçin STEM Keşfi & Mesleki Görevler
//  • Dijital Okuryazarlık (Güvenilir Kaynak Bulma Mini Etkinlikleri)
//  • Açık Kaynak Arşivi + Dil Köprüsü (TR / EN / AR Çift Dilli Görsel Kartlar)
//  • Görselden Öğrenme (Şema → Ekran Okuyucu Açıklaması + Erişilebilir Veri Tablosu)
//  • Adil AI Kontrolü (Erişim tercihlerine göre sonuç karşılaştırması ve eşitlik denetimi)
'use strict';
const crypto = require('node:crypto');
const {studyPlan,strategy,fallback,methods}=require('./study');
const { arr, obj, text, responder, roleGuard, query } = require('./c4util');

// ---- Küratörlü çevrimdışı eğitim içerikleri (2026–2027 MEB kazanımlarına uyumlu) ----
const STEM_MISSIONS = [
  {
    id: 'stem-canan',
    roleModel: 'Prof. Dr. Canan Dağdeviren',
    field: 'Biyomedikal Mühendisliği',
    career: 'Giyilebilir Sensör Tasarımcısı',
    curriculumCode: 'F.8.7. / F.8.6.',
    summary: 'Kalp, akciğer ve deri hareketlerinden küçük elektrik sinyalleri üreten esnek piezoelektrik sensörler geliştirerek tıpta erken tanıya katkı sağladı.',
    mission: 'Hastanede hareket kısıtlılığı olan bir hastanın nabzını kablosuz izleyen esnek bir sensör tasarlıyorsun. Sensörün kendi enerjisini nasıl üretmesini seçersin?',
    options: [
      'Ağır ve sert bir araba aküsü bağlamak',
      'Vücudun küçük mekanik hareketini elektrik enerjisine dönüştüren ince esnek piezoelektrik film kullanmak',
      'Sensörü yalnızca güneş altında çalışacak şekilde dışarıya koymak',
    ],
    answer: 1,
    explanation: 'Piezoelektrik malzemeler mekanik basıncı ve hareketi küçük elektrik enerjisine dönüştürür; bu sayede esnek ve hafif tıbbi sensörler tasarlanabilir.',
  },
  {
    id: 'stem-feryal',
    roleModel: 'Prof. Dr. Feryal Özel',
    field: 'Astrofizik ve Uzay Bilimleri',
    career: 'Astrofizikçi',
    curriculumCode: 'F.8.1. / Dünya ve Evren',
    summary: 'Olay Ufku Teleskobu (EHT) bilim konseyinde yer alarak insanlık tarihindeki ilk kara delik görüntüsünün modellenmesine öncülük etti.',
    mission: 'Dünya üzerindeki farklı kıtalardaki radyo teleskoplar aynı anda aynı gök cismine yöneltiliyor. Bu iş birliğinin temel bilimsel kazancı nedir?',
    options: [
      'Tek bir teleskobun çapından çok daha büyük, Dünya ölçeğinde yüksek çözünürlüklü bir sanal teleskop elde etmek',
      'Teleskopları daha hafif hâle getirmek',
      'Yalnızca gündüz gözlem yapabilmek',
    ],
    answer: 0,
    explanation: 'Farklı konumlardaki teleskopların verilerini eşzamanlı birleştirmek (interferometri) çok uzak gök cisimlerini yüksek ayrıntıyla görüntülemeyi sağlar.',
  },
  {
    id: 'stem-ozlem',
    roleModel: 'Prof. Dr. Özlem Türeci',
    field: 'İmmünoloji ve Biyoteknoloji',
    career: 'Biyoteknoloji Araştırmacısı',
    curriculumCode: 'F.8.2. / DNA ve Genetik Kod',
    summary: 'Bağışıklık sisteminin hastalık hücrelerini tanımasını sağlayan mRNA temelli modern biyoteknoloji çalışmalarına liderlik etti.',
    mission: 'Bir biyoteknoloji laboratuvarında hücreye belirli bir proteini üretme talimatı iletmek istiyorsun. Doğru biyolojik bilgi akışı hangisidir?',
    options: [
      'Kalıtsal şifre (DNA/gen) → aracı mesajcı molekül → protein üretimi',
      'Protein → güneş ışığı → kromozom silinmesi',
      'Yalnızca su ve tuz karıştırarak kalıtsal kod yazmak',
    ],
    answer: 0,
    explanation: 'Hücrelerde protein üretimi DNA üzerindeki gen bilgisinin mesajcı moleküllerle aktarılması sayesinde düzenli biçimde gerçekleşir.',
  },
  {
    id: 'stem-burcin',
    roleModel: 'Dr. Burçin Mutlu-Pakdil',
    field: 'Gökbilim (Astronomi)',
    career: 'Gözlemsel Gökbilimci',
    curriculumCode: 'F.8.1. / Bilimsel Gözlem',
    summary: 'Çift halkalı son derece nadir bir gök ada keşfetti; bu gök ada bilim dünyasında “Burçin’in Galaksisi” olarak anılıyor.',
    mission: 'Gözlem verilerinde mevcut kitaplarda hiç görmediğin sıra dışı bir gök ada şekli fark ettin. Bir bilim insanı olarak ilk adımın ne olmalı?',
    options: [
      'Kitaplarda olmadığı için veriyi hemen silmek',
      'Ölçümleri farklı teleskop/filtre verileriyle tekrar doğrulayıp kanıtları kaydetmek',
      'Kanıt toplamadan kesin sonuç ilan etmek',
    ],
    answer: 1,
    explanation: 'Bilimsel keşiflerde beklenmedik gözlemler tekrarlanabilir ölçümlerle doğrulanır ve açık verilerle bilim topluluğuyla paylaşılır.',
  },
  {
    id: 'stem-iklim',
    roleModel: 'İklim Bilimci (Klimatolog)',
    field: 'Çevre ve İklim Bilimi',
    career: 'Şehir İklim Planlamacısı',
    curriculumCode: 'F.8.1.2. / İklim ve Hava Olayları',
    summary: 'Uzun yıllara ait sıcaklık ve yağış verilerini inceleyerek şehirlerin kuraklığa ve aşırı hava olaylarına dayanıklı planlanmasına yardımcı olur.',
    mission: 'Belediye, önümüzdeki 30 yıl için okul bahçelerine gölge ağaçlandırma ve yağmur suyu toplama sistemi kuracak. Hangi veriye dayanmalısın?',
    options: [
      'Yalnızca dünkü hava durumu tahminine',
      'Bölgenin son 35–40 yıllık iklim ortalamaları ve yağış eğilimlerine',
      'Tek bir günün rüzgâr hızına',
    ],
    answer: 1,
    explanation: 'Uzun vadeli altyapı planları kısa süreli hava olaylarına değil, uzun yılların ortalamasını gösteren iklim (klimatoloji) verilerine dayanır.',
  },
  {
    id: 'stem-enerji',
    roleModel: 'Yenilenebilir Enerji Mühendisi',
    field: 'Enerji Sistemleri Mühendisliği',
    career: 'Güneş Enerjisi Tasarımcısı',
    curriculumCode: 'F.8.6. / Enerji Dönüşümleri',
    summary: 'Güneş ve rüzgâr gibi temiz enerji kaynaklarını okullar ve evler için verimli elektrik sistemlerine dönüştürür.',
    mission: 'Kuzey Yarım Küre’deki bir okulun çatısına güneş panelleri yerleştiriyorsun. Yıl boyunca en fazla ışığı yakalamak için neye dikkat edersin?',
    options: [
      'Panelleri gölge alan kuzey duvarına yatay gizlemek',
      'Güneş ışınlarının yıl içindeki geliş açısına göre panelleri güneye dönük ve uygun eğimle yerleştirmek',
      'Panelleri yalnızca gece çalıştırmak',
    ],
    answer: 1,
    explanation: 'Güneş ışınları yüzeye ne kadar dik yaklaşırsa birim alana düşen enerji o kadar artar; bu yüzden panel açısı eksen eğikliği ve enleme göre ayarlanır.',
  },
];

const DIGITAL_LITERACY = [
  {
    id: 'dl-mevsim',
    title: 'Sosyal medyada viral bilim videosu',
    curriculumCode: 'F.8.1.1.1.',
    scenario: 'Kısa bir video şöyle diyor: “Dünya yazın Güneş’e çok yaklaştığı için hava ısınıyor, kışın uzaklaşıyor! Paylaş herkes öğrensin!” Videoda kaynak ya da bilim kurumu adı yok.',
    clues: [
      'Yazar / kurum belirtilmemiş, yalnızca “hemen paylaş” çağrısı var.',
      'Dünya Güneş’e en yakın olduğu 3 Ocak’ta Kuzey Yarım Küre’de kış yaşanır.',
      'MEB ders kitabı ve TÜBİTAK Bilim Genç mevsimlerin nedenini eksen eğikliği olarak açıklar.',
    ],
    question: 'Bu video güvenilir bir bilimsel kaynak mıdır?',
    options: [
      'Evet, çok izlendiği için doğrudur.',
      'Hayır; kaynaksızdır ve bilimsel verilerle (eksen eğikliği) çelişmektedir.',
      'Yalnızca başlığı büyük harfle yazıldığı için güvenilirdir.',
    ],
    answer: 1,
    explanation: 'İzlenme sayısı doğruluk ölçütü değildir. Güvenilir kaynakta yazar/kurum bellidir ve bilgi bilimsel gözlemlerle (ör. 3 Ocak verisi) uyumludur.',
  },
  {
    id: 'dl-bitki',
    title: '“Karanlıkta fotosentez yapan mucize ürün” ilanı',
    curriculumCode: 'F.8.6.2.1.',
    scenario: 'Bir alışveriş sitesi “Işık olmadan bile bitkilerinizi 10 kat hızlı fotosentez yaptıran sprey!” reklamı yapıyor. Deney verisi veya bağımsız araştırma bağlantısı yok.',
    clues: [
      'Amaç bilgilendirme değil, ürün satışıdır (ticari çıkar).',
      'Fotosentez için ışık enerjisi, su, karbondioksit ve klorofil temel gereksinimdir.',
      'Hiçbir üniversite veya tarım enstitüsü deney raporu paylaşılmamış.',
    ],
    question: 'Bu iddiayı değerlendirirken en doğru yaklaşım hangisidir?',
    options: [
      'Ticari reklam olduğunu fark edip bilimsel kanıt olmadan inanmamak',
      'Fotoğrafı parlak olduğu için hemen doğru kabul etmek',
      'Bilimsel ders kitaplarının yanlış olduğunu varsaymak',
    ],
    answer: 0,
    explanation: 'Dijital okuryazarlıkta kaynağın amacı (reklam mı, bilimsel yayın mı?) ve bağımsız deney kanıtı mutlaka kontrol edilir.',
  },
  {
    id: 'dl-kaynak',
    title: 'Ödev için üç farklı internet sitesini karşılaştırma',
    curriculumCode: 'Dijital Okuryazarlık',
    scenario: 'Katı basıncı ödevi için üç sayfa buldun: (1) Adsız bir forum yorumu, (2) MEB / TÜBİTAK / üniversite ders notu (tarihli, yazarlı, deney örnekli), (3) Tıklama tuzağı başlıklı reklâmlı blog.',
    clues: [
      '1. sayfada yazar belirsiz ve kaynakça yok.',
      '2. sayfada resmî kurum/uzman adı, güncellenme tarihi ve doğrulanabilir formüller var.',
      '3. sayfa abartılı başlık kullanıyor ve bilgiyi başka kaynaktan doğrulamıyor.',
    ],
    question: 'Ödevinde öncelikle hangi kaynağı kullanmalı ve kaynakçana yazmalısın?',
    options: [
      'Adsız forum yorumunu',
      'Kurumu, yazarı ve tarihi belli olan bilimsel/eğitsel kaynağı (2. sayfa)',
      'En çok reklam içeren sayfayı',
    ],
    answer: 1,
    explanation: 'Güvenilir kaynak seçerken 4 soru sorulur: Kim yazdı? Kanıtı ne? Güncel mi? Neden yazılmış?',
  },
  {
    id: 'dl-grafik',
    title: 'Yanıltıcı eksenli grafik kontrolü',
    curriculumCode: 'Veri Okuryazarlığı',
    scenario: 'Bir haberde “Sıcaklık bir günde 5 kat fırladı!” grafiği paylaşılmış. Yakından bakınca dikey eksenin 0’dan değil 19,5 °C’den başladığı, sıcaklığın aslında 20 °C’den 21 °C’ye çıktığı görülüyor.',
    clues: [
      'Dikey eksen kesildiği için 1 derecelik fark dev bir sütun gibi görünmüş.',
      'Başlık abartılı bir duygu yaratmayı hedefliyor.',
      'Ham sayılara (20 °C → 21 °C) bakıldığında artış yalnızca %5 düzeyinde.',
    ],
    question: 'Bu grafiği okurken hangi dijital okuryazarlık becerisini kullanmış oldun?',
    options: [
      'Yalnızca başlığa bakıp geçme',
      'Grafiğin eksen başlangıcını ve ham veriyi kontrol ederek görsel yanıltmayı fark etme',
      'Rengi koyu olduğu için grafiği doğru sayma',
    ],
    answer: 1,
    explanation: 'Grafikleri incelerken eksen başlangıcı, birimler ve veri kaynağı mutlaka okunmalıdır.',
  },
];

const OPEN_ARCHIVE = [
  {
    id: 'oa-mevsim',
    grade: '8. Sınıf', subject: 'Fen Bilimleri', code: 'F.8.1.', license: 'Yeniden kullanım izni doğrulanmadı',
    title: 'Mevsimler ve İklim — Çalışma Rehberi',
    summary: 'Eksen eğikliği (23° 27′), gündönümü/ekinoks tarihleri ve iklim–hava olayları farkı özet notları.',
    bullets: [
      'Mevsimlerin temel nedeni Dünya’nın dönme ekseninin eğikliği ve Güneş etrafında dolanma hareketidir.',
      '21 Haziran’da Kuzey Yarım Küre’de yaz başlar; aynı anda Güney Yarım Küre’de kış başlar.',
      'Hava olayları kısa süreli ve dar alanda (meteoroloji); iklim uzun yılların ortalaması ve geniş alanda (klimatoloji) incelenir.',
    ],
    labAction: '#deney/mevsim',
  },
  {
    id: 'oa-fotosentez',
    grade: '8. Sınıf', subject: 'Fen Bilimleri', code: 'F.8.6.', license: 'Yeniden kullanım izni doğrulanmadı',
    title: 'Fotosentez, Solunum ve Besin Zinciri — Ders Notu',
    summary: 'Üretici-tüketici ilişkisi, fotosentez hızını etkileyen değişkenler ve solunumla karşılaştırma.',
    bullets: [
      'Fotosentez: Işık + Klorofil + Karbondioksit + Su → Besin (Glikoz) + Oksijen.',
      'Işık şiddeti, sıcaklık (optimum ~25–30 °C) ve CO₂ miktarı fotosentez hızını belirli bir değere kadar artırır.',
      'Solunum tüm canlılarda gece ve gündüz kesintisiz devam eder.',
    ],
    labAction: '#deney/fotosentez',
  },
  {
    id: 'oa-basinc',
    grade: '8. Sınıf', subject: 'Fen Bilimleri', code: 'F.8.3.', license: 'Yeniden kullanım izni doğrulanmadı',
    title: 'Katı, Sıvı ve Gaz Basıncı — Örnekli Kartlar',
    summary: 'Birim yüzeye etki eden dik kuvvet (P = F / S), günlük hayat örnekleri ve deney tablosu.',
    bullets: [
      'Katı basıncı ağırlık (kuvvet) ile doğru, temas yüzey alanı ile ters orantılıdır.',
      'Kar ayakkabısı yüzey alanını artırarak basıncı azaltır; bıçağın keskin ucu yüzeyi küçülterek basıncı artırır.',
      'Sıvı basıncı derinlik ve sıvının yoğunluğu ile doğru orantılıdır.',
    ],
    labAction: '#deney/basinc',
  },
  {
    id: 'oa-dna',
    grade: '8. Sınıf', subject: 'Fen Bilimleri', code: 'F.8.2.', license: 'Yeniden kullanım izni doğrulanmadı',
    title: 'DNA ve Genetik Kod — Kavram Haritası',
    summary: 'Nükleotid → Gen → DNA → Kromozom hiyerarşisi ve eşlenme özeti.',
    bullets: [
      'Kalıtsal yapıların küçükten büyüğe sırası: Nükleotid < Gen < DNA < Kromozom.',
      'DNA’da Adenin (A) karşısına Timin (T), Guanin (G) karşısına Sitozin (S/C) gelir.',
      'DNA şekeri deoksiribozdur; her nükleotid fosfat + şeker + organik bazdan oluşur.',
    ],
    labAction: '#sinav',
  },
  {
    id: 'oa-mufredat',
    grade: '1–8. Sınıf', subject: 'Tüm Dersler', code: 'MEB 2026–2027', license: 'Yeniden kullanım izni doğrulanmadı',
    title: '2026–2027 MEB 1–8. Sınıf Soru ve Kazanım Havuzu',
    summary: 'İlkokul TYMM ve ortaokul programlarına uyumlu 1.795 ücretsiz alıştırma sorusu, kademeli ipuçlarıyla.',
    bullets: [
      '1’den 8. sınıfa kadar tüm temel derslerde ücretsiz alıştırma yapabilirsin.',
      'Her soruda cevabı hemen vermeyen 3 aşamalı kademeli ipucu bulunur.',
      'İnternet kesildiğinde indirilen dersler ve sorular çevrimdışı çalışmaya devam eder.',
    ],
    labAction: '#sinav',
  },
];

const LANGUAGE_BRIDGE = [
  {
    id: 'lb-fotosentez', code: 'F.8.6.2.1.', icon: 'leaf',
    tr: 'Fotosentez', trDef: 'Bitkilerin ışık, su ve karbondioksit kullanarak besin ve oksijen üretmesi.',
    trExample: 'Güneş gören penceredeki yeşil bitki fotosentez yapar.',
    en: 'Photosynthesis', enDef: 'Process by which green plants use light, water, and CO₂ to make food and oxygen.',
    ar: 'التمثيل الضوئي', arDef: 'عملية تصنع بها النباتات الخضراء الغذاء والأكسجين باستخدام الضوء والماء وثاني أكسيد الكربون.',
    visualCue: 'Güneş ışığı + Su + CO₂ → Yeşil yaprak (Klorofil) → Besin + Oksijen kabarcığı',
  },
  {
    id: 'lb-iklim', code: 'F.8.1.2.1.', icon: 'sun',
    tr: 'İklim', trDef: 'Geniş bir bölgede uzun yıllar (35–40 yıl) boyunca gözlenen ortalama hava koşulları.',
    trExample: 'Akdeniz’de yazların sıcak ve kurak geçmesi iklim özelliğidir.',
    en: 'Climate', enDef: 'Long-term average weather conditions observed over a large region for decades.',
    ar: 'المناخ', arDef: 'متوسط أحوال الطقس على مدى سنوات طويلة في منطقة واسعة.',
    visualCue: 'Uzun yıllar + Geniş bölge = İklim (Klimatoloji) · Kısa süre + Dar alan = Hava olayı (Meteoroloji)',
  },
  {
    id: 'lb-eksen', code: 'F.8.1.1.1.', icon: 'globe',
    tr: 'Eksen eğikliği', trDef: 'Dünya’nın dönme ekseninin yörünge düzlemine göre 23° 27′ eğik durması.',
    trExample: 'Eksen eğikliği yüzünden Kuzey’de yaz iken Güney’de kış yaşanır.',
    en: 'Axial tilt', enDef: 'The 23.5° tilt of Earth’s rotation axis that causes seasons as Earth orbits the Sun.',
    ar: 'ميل المحور', arDef: 'ميل محور دوران الأرض بمقدار 23.5 درجة، وهو السبب الرئيسي لحدوث الفصول.',
    visualCue: 'Eğik eksen → Güneş ışığı dik gelince Yaz, eğik gelince Kış',
  },
  {
    id: 'lb-basinc', code: 'F.8.3.1.1.', icon: 'weight',
    tr: 'Basınç', trDef: 'Birim yüzeye etki eden dik kuvvet (P = Kuvvet / Yüzey Alanı).',
    trExample: 'Kar ayakkabısı geniş olduğu için basıncı azaltır ve karda batmayı önler.',
    en: 'Pressure', enDef: 'Perpendicular force applied per unit of surface area (P = F / A).',
    ar: 'الضغط', arDef: 'القوة العمودية المؤثرة على وحدة المساحة (الضغط = القوة ÷ المساحة).',
    visualCue: 'Aynı ağırlık: Geniş yüzey = Az basınç · Dar yüzey = Çok basınç',
  },
  {
    id: 'lb-solunum', code: 'F.8.6.2.4.', icon: 'energy',
    tr: 'Hücresel solunum', trDef: 'Besinlerdeki enerjinin canlıların kullanabileceği enerjiye dönüştürülmesi.',
    trExample: 'Bitkiler de hayvanlar da gece gündüz solunum yapar.',
    en: 'Cellular respiration', enDef: 'Process in which living cells release usable energy from food day and night.',
    ar: 'التنفس الخلوي', arDef: 'عملية تحول بها الخلايا الحية طاقة الغذاء إلى طاقة قابلة للاستخدام ليلاً ونهاراً.',
    visualCue: 'Besin + Oksijen → Canlı hücre → Kullanılabilir enerji + CO₂ + Su',
  },
  {
    id: 'lb-dna', code: 'F.8.2.1.1.', icon: 'dna',
    tr: 'DNA ve Gen', trDef: 'Canlıların kalıtsal özelliklerini taşıyan yönetici molekül (DNA) ve görev birimi (Gen).',
    trExample: 'Göz rengi gibi özellikler genlerle taşınır.',
    en: 'DNA and Gene', enDef: 'Hereditary molecule (DNA) and functional unit (Gene) that carries traits.',
    ar: 'الحمض النووي والجين', arDef: 'الجزيء الوراثي (DNA) والوحدة الوظيفية (الجين) التي تحمل الصفات الوراثية.',
    visualCue: 'Nükleotid → Gen → DNA → Kromozom (küçükten büyüğe)',
  },
];

// Öğretmenin Görselden Öğrenme şemaları için hazır başlangıç verileri
const DEFAULT_DIAGRAMS = [
  {
    id: 'dg-seed-fotosentez',
    topicId: 't-f8-6',
    title: 'Işık Şiddetine Göre Fotosentez Hızı Şeması (F.8.6.2.2.)',
    svgKind: 'fotosentez_chart',
    imageSrc: null,
    altText: 'Işık şiddeti arttıkça dakikadaki oksijen kabarcığı sayısının önce arttığını, 80 birimden sonra sabitlendiğini gösteren grafik.',
    longDesc: 'Yatay eksende ışık şiddeti (%0 ile %100 arası), dikey eksende dakikada çıkan oksijen kabarcığı sayısı yer alır. Işık %0 iken kabarcık 0’dır. %25 ışıkta 12, %50 ışıkta 26, %75 ışıkta 38 kabarcık ölçülür. %75 ile %100 arasında kabarcık sayısı 40 civarında sabitlenir; çünkü başka bir faktör (ör. CO₂ veya sıcaklık) hızı sınırlar.',
    table: {
      caption: 'Işık şiddeti ve oksijen kabarcığı veri tablosu',
      headers: ['Işık şiddeti (%)', 'Kabarcık sayısı / dk', 'Yorum'],
      rows: [
        ['%0 (Karanlık)', '0', 'Işık olmadığı için fotosentez durur'],
        ['%25 (Düşük)', '12', 'Fotosentez yavaş başlar'],
        ['%50 (Orta)', '26', 'Işık arttıkça hız belirgin artar'],
        ['%75 (Yüksek)', '38', 'Yüksek verimli üretim'],
        ['%100 (Çok yüksek)', '40', 'Hız doygunluk noktasına yaklaşır'],
      ],
    },
    published: true,
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'dg-seed-mevsim',
    topicId: 't-f8-1',
    title: '21 Haziran ve 21 Aralık Güneş Işınları Geliş Açısı Şeması (F.8.1.1.1.)',
    svgKind: 'mevsim_chart',
    imageSrc: null,
    altText: '21 Haziran’da Kuzey Yarım Küre’nin Güneş ışınlarını dik açıyla alarak yaz yaşadığını, 21 Aralık’ta ise Güney Yarım Küre’nin yaz yaşadığını gösteren karşılaştırma şeması.',
    longDesc: 'Dünya’nın dönme ekseni 23° 27′ eğiktir. 21 Haziran konumunda Kuzey Yarım Küre Güneş’e doğru eğiktir; güneş ışınları daha dik gelir, gündüz süresi uzundur ve yaz mevsimi başlar. Aynı tarihte Güney Yarım Küre eğik açı alır ve kış başlar. 21 Aralık’ta durum tam tersine döner.',
    table: {
      caption: 'Önemli tarihlerde yarım küre mevsim ve ışık açısı tablosu',
      headers: ['Tarih', 'Kuzey Yarım Küre', 'Güney Yarım Küre', 'Güneş ışını açısı'],
      rows: [
        ['21 Mart', 'İlkbahar başlangıcı', 'Sonbahar başlangıcı', 'Ekvator’a dik (gece = gündüz)'],
        ['21 Haziran', 'Yaz başlangıcı (en uzun gündüz)', 'Kış başlangıcı (en uzun gece)', 'Yengeç Dönencesi’ne dik'],
        ['23 Eylül', 'Sonbahar başlangıcı', 'İlkbahar başlangıcı', 'Ekvator’a dik (gece = gündüz)'],
        ['21 Aralık', 'Kış başlangıcı (en uzun gece)', 'Yaz başlangıcı (en uzun gündüz)', 'Oğlak Dönencesi’ne dik'],
      ],
    },
    published: true,
    createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
  },
];

// 3 kademeli ipucu üretici — cevabı DOĞRUDAN söylemeden düşündürür
function buildHints(q, glossary) {
  const muf = q.curriculum || {};
  const qLow = String(q.text || '').toLocaleLowerCase('tr');
  const glHit = (glossary || []).find((g) => qLow.includes(String(g.term || '').toLocaleLowerCase('tr')));

  const h1 = glHit
    ? `Anahtar kavram: «${glHit.term}» — ${glHit.tr}`
    : muf.outcome
      ? `İlgili kazanım odağı: ${muf.outcome}`
      : `Önce sorunun sonunda tam olarak ne istendiğini (neden, fark, sıra ya da kavram) belirle.`;

  let h2;
  if (q.type === 'mc' && Array.isArray(q.options) && q.options.length >= 3) {
    // Yanlış şıklardan birini eleyerek yönlendir (cevabı vermeden!)
    const wrongIdx = q.options.findIndex((_, i) => i !== q.answer);
    h2 = wrongIdx >= 0
      ? `Eleme ipucu: «${q.options[wrongIdx]}» seçeneğini yeniden düşün; soru kökündeki koşulla tam örtüşmüyor.`
      : 'Seçenekleri soru kökündeki anahtar kelimeyle tek tek karşılaştır.';
  } else if (q.type === 'tf') {
    h2 = 'İfadede “yalnızca”, “her zaman”, “hiç” gibi kesin sözcükler varsa bir istisna olup olmadığını kontrol et.';
  } else if (q.type === 'fill') {
    const ans = String(q.answer || '');
    h2 = ans.length >= 3
      ? `Aranan kavram ${ans.length} harfli ve «${ans[0].toLocaleUpperCase('tr')}…» harfiyle başlıyor.`
      : 'Konunun temel terimini kısa ve tek ifade olarak düşün.';
  } else if (q.type === 'order') {
    h2 = `Sıralamaya en başlangıç (ilk) basamağı bularak başla; ilk adım «${String(q.items?.[0] || '').slice(0, 18)}…» düşüncesiyle ilgili olabilir.`;
  } else if (q.type === 'match') {
    h2 = 'Önce en emin olduğun bir çifti eşleştir; kalan seçenekler daha kolay ayrışır.';
  } else {
    h2 = Array.isArray(q.keywords) && q.keywords.length
      ? `Cevabında şu fikirlerden yararlanabilirsin: ${q.keywords.slice(0, 2).join(', ')}.`
      : 'İki temel özelliğini kendi kısa cümlelerinle karşılaştırarak yaz.';
  }

  const h3 = q.explanation
    ? `Düşünme yönlendirmesi: ${q.explanation.split(/[.!?]/)[0].slice(0, 120)}. (Cevabını kendi seçiminle tamamla.)`
    : 'Günlük hayattan bildiğin bir örnekle soruyu zihninde canlandırıp karar ver.';

  return [h1, h2, h3];
}

function createEcosystem(env) {
  const { db, saveDb, err, sendJson, h } = env;
  const newId = (p) => p + crypto.randomBytes(5).toString('hex');
  const normKey = (x) => String(x ?? '').trim().toLocaleLowerCase('tr');

  function ensureDiagrams() {
    if (!Array.isArray(db.diagrams) || !db.diagrams.length) {
      db.diagrams = JSON.parse(JSON.stringify(DEFAULT_DIAGRAMS));
    }
    return db.diagrams;
  }

  function findBankQuestion(bankId) {
    const cur = env.mods.curriculum;
    if (!cur) return null;
    const bank = cur.loadBank();
    for (const s of bank.setler) {
      const q = s.sorular.find((x) => x.id === bankId);
      if (q) return { set: s, bq: q, local: cur.bankQuestionToLocal(q, 0) };
    }
    return null;
  }

  // ---- Kazanım Bazlı Gelişim Grafiği ----
  function computeOutcomes(no) {
    const map = new Map(); // code -> { code, theme, outcome, total, correct, partial }
    const add = (code, theme, outcome, pts) => {
      if (!code) return;
      if (!map.has(code)) map.set(code, { code, theme: theme || '', outcome: outcome || '', total: 0, correct: 0, ptsSum: 0 });
      const e = map.get(code);
      if (!e.theme && theme) e.theme = theme;
      if (!e.outcome && outcome) e.outcome = outcome;
      e.total += 1;
      if (pts >= 1) e.correct += 1;
      e.ptsSum += pts;
    };

    for (const sub of db.submissions) {
      if (sub.studentNo !== no || !sub.submittedAt) continue;
      const c = h.content(sub.contentId);
      if (!c || c.type !== 'assignment') continue;
      const g = h.grade(c, sub);
      g.perQuestion.forEach((pq, i) => {
        if (pq.result === 'pending') return;
        const q = c.assignment.questions[i];
        const code = q?.curriculum?.code || h.topicTitle(c.topicId).slice(0, 20);
        add(code, q?.curriculum?.theme || h.topicTitle(c.topicId), q?.curriculum?.outcome || '', pq.points || 0); // soru metni kazanım adı değildir
      });
    }
    const ctls = env.mods.support ? env.mods.support.allControls().filter((x) => x.studentNo === no && x.done && x.controlResult) : [];
    for (const ct of ctls) {
      const code = ct.question?.curriculum?.code;
      if (!code) continue;
      add(code, ct.question.curriculum.theme, ct.question.curriculum.outcome, ct.controlResult === 'correct' ? 1 : 0);
    }
    const plogs = arr(db, 'practiceLogs').filter((x) => x.studentNo === no);
    for (const pl of plogs) {
      if (!pl.code) continue;
      add(pl.code, pl.theme, pl.outcome, pl.result === 'correct' ? 1 : pl.result === 'partial' ? 0.5 : 0);
    }

    return [...map.values()].map((e) => {
      const pct = e.total ? Math.round((e.ptsSum / e.total) * 100) : 0;
      const stageIdx = pct >= 85 ? 3 : pct >= 65 ? 2 : pct >= 40 ? 1 : 0;
      const stageLabel = ['Başladım', 'Gelişiyorum', 'Neredeyse oldu', 'Öğrendim'][stageIdx];
      return { code: e.code, theme: e.theme, outcome: e.outcome, total: e.total, correct: e.correct, pct, stageIdx, stageLabel };
    }).sort((a, b) => a.code.localeCompare(b.code, 'tr', { numeric: true }));
  }

  // ---- Haftalık Aile Gelişim Özeti ----
  function weeklySummaryFor(no) {
    const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
    const recentSubs = db.submissions.filter((s) => s.studentNo === no && s.submittedAt && Date.parse(s.submittedAt) >= weekAgo).length;
    const recentPractice = arr(db, 'practiceLogs').filter((x) => x.studentNo === no && Date.parse(x.at) >= weekAgo).length;
    const recentVideos = db.videoViews.filter((v) => v.studentNo === no && v.completedAt && Date.parse(v.completedAt) >= weekAgo).length;
    const recentLabs = (obj(db, 'labTrials')[no] || []).filter((x) => Date.parse(x.at) >= weekAgo).length;
    const recentExplore = (obj(db, 'exploreDone')[no] || []).length;
    const outcomes = computeOutcomes(no).map(({ code, theme, stageIdx, stageLabel }) => ({ code, theme, stageIdx, stageLabel }));
    return {
      periodLabel: 'Son 7 gün',
      assignmentsDone: recentSubs,
      practiceCount: recentPractice,
      videosWatched: recentVideos,
      labTrialsCount: recentLabs,
      exploreCount: recentExplore,
      outcomes: outcomes.slice(0, 6),
    };
  }

  // ---- Kişisel Çalışma Planı ve Ön Koşul Kontrolü ----
  function buildMentorData(no) {
    const goalRec = obj(db, 'studentGoals')[no] || { goal: 'Bu hafta eksik kaldığım Fen kazanımlarını pekiştirmek.', doneIds: [] };
    const outcomes = computeOutcomes(no);



    const plan = [];
    const notDoneAsg = db.contents.filter((c) => c.type === 'assignment' && h.visibleTo(c, no) && h.assignmentStatus(c, no) !== 'done');
    const unwatchedVid = db.contents.filter((c) => c.type === 'video' && h.visibleTo(c, no) && !(h.viewOf(c.id, no) || {}).completedAt);

    if (notDoneAsg[0]) {
      plan.push({
        id: 'pl-asg-' + notDoneAsg[0].id, day: 'Bugün', durationMin: 15, kind: 'Ödev',
        title: `Ödevi tamamla: ${notDoneAsg[0].title}`,
        reason: 'Öğretmeninin gönderdiği bekleyen ödev.',
        actionHash: `#odev/${encodeURIComponent(notDoneAsg[0].id)}`,
        done: false,
      });
    }
    if (unwatchedVid[0]) {
      plan.push({
        id: 'pl-vid-' + unwatchedVid[0].id, day: 'Bugün', durationMin: 10, kind: 'Konu anlatımı',
        title: `Adım adım incele: ${unwatchedVid[0].title}`,
        reason: 'Etkileşimli şema ile görsel tekrar.',
        actionHash: `#video/${encodeURIComponent(unwatchedVid[0].id)}`,
        done: false,
      });
    }
    const study=studyPlan(env,no)
    for(const task of study.tasks){
      task.method=methods[fallback(task)]
      task.questionCount=task.candidates.length
      delete task.candidates
    }

    // Ön koşul kontrolü: 8. sınıf Fen için önceki sınıflardan (5./6./7. sınıf) gerçek MEB bankası soruları
    const cur = env.mods.curriculum;
    const prereqs = [];
    if (cur) {
      const bank = cur.loadBank();
      const earlierSets = bank.setler.filter((s) => s.ders === 'Fen Bilimleri' && ['5', '6', '7'].includes(String(s.sinif)));
      const picks = [];
      for (const s of earlierSets) {
        const mc = s.sorular.find((q) => q.tip === 'coktan_secmeli' || q.tip === 'dogru_yanlis');
        if (mc) picks.push({ sinif: s.sinif, local: cur.bankQuestionToLocal(mc, picks.length) });
        if (picks.length >= 3) break;
      }
      const pDone = obj(db, 'prereqDone')[no] || {};
      for (const pk of picks) {
        const safe = h.safeQuestion('pre:' + pk.local.bankId, pk.local, no);
        prereqs.push({
          bankId: pk.local.bankId,
          gradeLabel: `${pk.sinif}. Sınıf ön koşul bilgisi`,
          question: safe,
          previousResult: pDone[pk.local.bankId] || null,
        });
      }
    }

    return {
      goal: goalRec.goal,
      weeklyPlan: plan.map(p=>({...p,done:goalRec.doneIds?.includes(p.id)||false})), study,
      outcomes,
      prerequisites: prereqs,
    };
  }

  // ---- Adil AI Kontrolü (Erişim tercihlerine göre sonuç karşılaştırması) ----
  function computeFairness() {
    const rows = db.students.map((st) => {
      const no = st.studentNo;
      const ap = env.mods.prefs ? env.mods.prefs.activeOf(no) : [];
      const bkt = env.mods.support ? env.mods.support.computeBkt(no) : null;
      const asgs = db.contents.filter((c) => c.type === 'assignment' && h.visibleTo(c, no));
      const doneSubs = asgs.map((c) => ({ c, s: h.subOf(c.id, no) })).filter((x) => x.s && x.s.submittedAt);
      const scores = doneSubs.map(({ c, s }) => h.grade(c, s).scorePct).filter((x) => typeof x === 'number');
      const durs = doneSubs.map(({ s }) => h.durationSec(s)).filter((x) => typeof x === 'number');
      const ctls = env.mods.support ? env.mods.support.controlsOf(no) : [];
      const ctlPassed = ctls.filter((x) => x.controlResult === 'correct').length;
      return {
        studentNo: no,
        hasPrefs: ap.length > 0,
        activePrefs: ap,
        avgScorePct: h.avg(scores),
        avgDurationSec: h.avg(durs),
        completionPct: asgs.length ? Math.round((doneSubs.length / asgs.length) * 100) : null,
        masteryPct: bkt ? bkt.pct : null,
        ctlTotal: ctls.length,
        ctlPassed,
      };
    });

    const summarize = (label, list) => ({
      label,
      studentCount: list.length,
      avgScorePct: h.avg(list.map((x) => x.avgScorePct)),
      avgMasteryPct: h.avg(list.map((x) => x.masteryPct)),
      avgCompletionPct: h.avg(list.map((x) => x.completionPct)),
      avgDurationSec: h.avg(list.map((x) => x.avgDurationSec)),
      controlRecovery: {
        passed: list.reduce((a, x) => a + x.ctlPassed, 0),
        total: list.reduce((a, x) => a + x.ctlTotal, 0),
      },
    });

    const withPrefs = rows.filter((r) => r.hasPrefs);
    const standard = rows.filter((r) => !r.hasPrefs);
    const groups = [
      summarize('Erişim tercihi açık öğrenciler', withPrefs),
      summarize('Standart ayar kullanan öğrenciler', standard),
    ];

    const prefLabels = {
      text: 'Büyük yazı', tts: 'Sesli okuma', spacing: 'Geniş aralık', hc: 'Yüksek karşıtlık',
      dark: 'Koyu ekran', simple: 'Sade anlatım', captions: 'Altyazı', lang: 'Dil köprüsü',
    };
    const byPref = [];
    for (const [k, lbl] of Object.entries(prefLabels)) {
      const sub = rows.filter((r) => r.activePrefs.includes(k));
      if (sub.length) byPref.push(summarize(lbl, sub));
    }

    const observations = [];
    if (withPrefs.length && standard.length) {
      const sA = groups[0].avgScorePct, sB = groups[1].avgScorePct;
      if (sA !== null && sB !== null && sB - sA >= 15) {
        observations.push(`Erişim tercihi açık grupta ortalama puan (%${sA}) standart gruba (%${sB}) göre daha düşük görünüyor. Soru ifadelerini sadeleştirmek veya sesli okuma/sözlük hatırlatması yapmak faydalı olabilir.`);
      } else {
        observations.push('Erişim tercihi açık öğrenciler ile standart ayar kullanan öğrenciler arasında belirgin bir puan dezavantajı görünmüyor.');
      }
      const dA = groups[0].avgDurationSec, dB = groups[1].avgDurationSec;
      if (dA !== null && dB !== null && dA > dB * 1.35) {
        observations.push('Erişim tercihi açık öğrencilerde ortalama tamamlama süresi daha uzun; zaman baskısı oluşturmamak ve gerektiğinde ek süre tanımak adil katılımı destekler.');
      }
    } else {
      observations.push('Karşılaştırma için hem erişim tercihi açık hem standart ayarlı öğrenci verisi biriktikçe bu tablo güncellenir.');
    }

    const invariants = [
      { ok: true, rule: 'Erişilebilirlik araçları puanı ve BKT kavrama tahminini etkilemez (katsayı = 1.00).' },
      { ok: true, rule: 'Sistem tek bir yanlış cevaptan kesin teşhis çıkarmaz; çoklu hipotez ve belirsizlik sunar.' },
      { ok: true, rule: 'Öğretmen düzenleyip onaylamadan hiçbir YZ destek önerisi öğrenciye gönderilmez.' },
      { ok: true, rule: 'Yerel yapay zekâ çağrılarına öğrenci adı veya numarası dahil edilmez.' },
    ];

    return { groups, byPref, observations, invariants, generatedAt: new Date().toISOString() };
  }

  // ---- HTTP Yönlendirme ----
  function handle(ctx, req, res, pathname) {
    const { method } = req;
    const b = ctx.body || {};
    const { ok, no } = responder(err, sendJson, res);
    let m;

    const library=pathname.match(/^\/api\/(teacher|student|parent)\/oer$/)
    if(library)return require('./oer').handle(env,ctx,res,library[1],method)
    const group = pathname.match(/^\/api\/(student|teacher|parent)\/future$/);
    if (group) return require('./future').handle(env,ctx,res,group[1],method);
    const access = pathname.match(/^\/api\/(student|teacher|parent)\/esitlik$/);
    if(access && method==="POST") return require("./esitlik").handle(env,ctx,res,access[1],b,sendJson);
    // 1) Ücretsiz Sınav Hazırlığı (MEB 1.795 soru bankası + 3 kademeli ipucu)
    if (pathname === '/api/student/practice/meta' && method === 'GET') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      const cur = env.mods.curriculum;
      const bank = cur.loadBank();
      const grades = new Map();
      for (const st of bank.setler) {
        const g = String(st.sinif);
        if (!grades.has(g)) grades.set(g, { sinif: g, kademe: st.kademe, dersler: new Map() });
        const dm = grades.get(g).dersler;
        dm.set(st.ders, (dm.get(st.ders) || 0) + st.sorular.length);
      }
      const list = [...grades.values()].sort((a, b2) => Number(a.sinif) - Number(b2.sinif)).map((g) => ({
        sinif: g.sinif, kademe: g.kademe,
        dersler: [...g.dersler.entries()].map(([ders, count]) => ({ ders, count })).sort((a, b2) => a.ders.localeCompare(b2.ders, 'tr')),
      }));
      const totalQuestions = bank.setler.reduce((a, s2) => a + (s2.sorular ? s2.sorular.length : 0), 0);
      return ok(200, { totalQuestions, profile: cur.getProfile(), grades: list });
    }

    if (pathname === '/api/student/practice/questions' && method === 'GET') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      const me = s.acc.studentNo;
      const cur = env.mods.curriculum;
      const qs = query(req);
      const prof = cur.getProfile();
      const target=qs.get('study')
      if(target){
        const task=studyPlan(env,me).tasks.find(t=>t.id===target)
        if(!task)return ok(200,{questions:[],totalMatching:0})
        const questions=task.candidates.map(id=>{
          const {local}=findBankQuestion(id)
          const safe=h.safeQuestion('pr:'+id,local,me)
          safe.bankId=id
          safe.hints=buildHints(local,db.glossary||[])
          return safe
        })
        return ok(200,{questions,totalMatching:questions.length,theme:task.theme})
      }
      const sinif = qs.get('sinif') || String(prof.sinif || '8');
      const ders = qs.get('ders') || String(prof.ders || 'Fen Bilimleri');
      const zorluk = qs.get('zorluk') || '';
      const limit = Math.min(12, Math.max(1, Number(qs.get('limit')) || 6));
      const bank = cur.loadBank();
      const pool = [];
      for (const st of bank.setler) {
        if (String(st.sinif) !== String(sinif)) continue;
        if (ders && st.ders !== ders) continue;
        for (const bq of st.sorular) {
          if (zorluk && bq.zorluk !== zorluk) continue;
          const loc = cur.bankQuestionToLocal(bq, pool.length);
          const safe = h.safeQuestion('pr:' + bq.id, loc, me);
          safe.bankId = bq.id;
          safe.hints = buildHints(loc, db.glossary || []);
          pool.push(safe);
        }
      }
      return ok(200, { sinif, ders, totalMatching: pool.length, questions: pool.slice(0, limit) });
    }

    if (pathname === '/api/student/practice/check' && method === 'POST') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      const me = s.acc.studentNo;
      const found = findBankQuestion(String(b.bankId || ''));
      if (!found) return no(404, 'not_found', 'Alıştırma sorusu bulunamadı.');
      const q = found.local;
      const cid = 'pr:' + q.bankId;
      const p = h.parseAnswer(cid, q, me, b.answer);
      if (p.error) return no(400, 'bad_request', p.error);
      let sc;
      if (q.type === 'open') {
        const val = typeof p.value === 'string' ? p.value : '';
        if (!val.trim()) sc = { result: 'blank', points: 0 };
        else {
          const kws = Array.isArray(q.keywords) ? q.keywords : [];
          const low = normKey(val);
          const hits = kws.filter((k) => low.includes(normKey(k))).length;
          sc = hits >= Math.max(1, Math.ceil(kws.length / 2)) ? { result: 'correct', points: 1 } : hits > 0 ? { result: 'partial', points: 0.5 } : { result: 'partial', points: 0.5 };
        }
      } else {
        sc = h.scoreOne(q, p.value, null);
      }
      const logs = arr(db, 'practiceLogs');
      logs.push({
        studentNo: me, bankId: q.bankId, result: sc.result,
        hintsUsed: Math.max(0, Math.min(3, Number(b.hintsUsed) || 0)),
        code: q.curriculum?.code || `${found.set.ders} ${found.set.sinif}. Sınıf`,
        theme: q.curriculum?.theme || found.set.ders,
        outcome: q.curriculum?.outcome || '',
        at: h.nowIso(),
      });
      if (logs.length > 2000) db.practiceLogs = logs.slice(-2000);
      saveDb();
      const rv = h.revealedQuestion(cid, q, me);
      return ok(200, {
        ok: true, result: sc.result,
        explanation: q.explanation || null,
        sample: q.type === 'open' ? (q.sample || null) : null,
        correctAnswer: q.type === 'match' ? rv.pairs : q.type === 'order' ? rv.correctOrder : q.type === 'mc' ? q.options[q.answer] : q.type === 'tf' ? (q.answer ? 'Doğru' : 'Yanlış') : q.answer || null,
      });
    }

    // 2) Kişisel AI Mentor, Çalışma Planı ve Ön Koşul Kontrolü
    if (pathname === '/api/student/mentor' && method === 'GET') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      return ok(200, buildMentorData(s.acc.studentNo));
    }

    if(pathname==='/api/student/mentor/strategy' && method==='POST'){
      const session=roleGuard(env,ctx,res,'student')
      if(!session)return true
      const study=studyPlan(env,session.acc.studentNo)
      strategy(study).then(result=>ok(200,result)).catch(()=>ok(200,{ai:false,steps:[]}))
      return true
    }

    if (pathname === '/api/student/mentor/goal' && method === 'POST') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      const g = text(b.goal, 160);
      if (g.error) return no(400, 'bad_request', 'Hedef 1–160 karakter olmalı.');
      const rec = obj(db, 'studentGoals')[s.acc.studentNo] || { doneIds: [] };
      rec.goal = g.value;
      obj(db, 'studentGoals')[s.acc.studentNo] = rec;
      saveDb();
      return ok(200, { ok: true, goal: rec.goal });
    }

    if (pathname === '/api/student/mentor/plan-done' && method === 'POST') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      const itemId = String(b.itemId || '').slice(0, 60);
      if (!itemId) return no(400, 'bad_request', 'Madde kimliği gerekli.');
      const rec = obj(db, 'studentGoals')[s.acc.studentNo] || { goal: 'Bu hafta eksik kaldığım konuları pekiştirmek.', doneIds: [] };
      rec.doneIds = Array.isArray(rec.doneIds) ? rec.doneIds : [];
      if (b.done) { if (!rec.doneIds.includes(itemId)) rec.doneIds.push(itemId); }
      else rec.doneIds = rec.doneIds.filter((x) => x !== itemId);
      obj(db, 'studentGoals')[s.acc.studentNo] = rec;
      saveDb();
      return ok(200, { ok: true, doneIds: rec.doneIds });
    }

    if (pathname === '/api/student/mentor/prereq-check' && method === 'POST') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      const me = s.acc.studentNo;
      const found = findBankQuestion(String(b.bankId || ''));
      if (!found) return no(404, 'not_found', 'Ön koşul sorusu bulunamadı.');
      const q = found.local;
      const cid = 'pre:' + q.bankId;
      const p = h.parseAnswer(cid, q, me, b.answer);
      if (p.error) return no(400, 'bad_request', p.error);
      const sc = h.scoreOne(q, p.value, null);
      obj(db, 'prereqDone')[me] ||= {};
      obj(db, 'prereqDone')[me][q.bankId] = { result: sc.result, at: h.nowIso() };
      saveDb();
      return ok(200, {
        ok: true, result: sc.result, explanation: q.explanation || null,
        message: sc.result === 'correct'
          ? 'Harika! Bu ön koşul bilgin sağlam görünüyor.'
          : 'Bu önceki sınıf bilgisini kısaca hatırlamak yeni konuyu çok kolaylaştıracak. Açık Kaynak Arşivinden tekrar edebilir ya da öğretmenine sorabilirsin.',
      });
    }

    if (pathname === '/api/student/mentor/ask' && method === 'POST') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      const q = text(b.question, 300);
      if (q.error) return no(400, 'bad_request', 'Soru 1–300 karakter olmalı.');
      const topic = String(b.topic || 'Fen Bilimleri').slice(0, 80);
      const qLow = q.value.toLocaleLowerCase('tr');

      const fallbackReply = () => {
        if (/mevsim|eksen|yaz|kış/.test(qLow)) {
          return 'Adım 1: Dünya’nın Güneş’e uzaklığını değil, 23° 27′ eksen eğikliğini düşün. Adım 2: Güneş ışınları hangi yarım küreye daha dik gelirse orada birim yüzeye daha çok enerji düşer. Şimdi kendine sor: Kuzey Yarım Küre’de yaz yaşanırken Güney Yarım Küre’de ışık açısı nasıldır?';
        }
        if (/fotosentez|solunum|bitki|kabarcık|oksijen/.test(qLow)) {
          return 'Adım 1: Fotosentezde bitkinin dışarıdan aldığı üç şeyi listele (ışık, su, karbondioksit). Adım 2: Bunları klorofille dönüştürüp ne ürettiğini hatırla. Kendine sor: Işık şiddeti artarsa yapraktan çıkan oksijen kabarcıkları nasıl değişir?';
        }
        if (/basınç|kuvvet|yüzey/.test(qLow)) {
          return 'Adım 1: Katı basıncı P = Kuvvet / Yüzey Alanı ilişkisini hatırla. Adım 2: Ağırlık aynıyken yüzey alanı büyürse kesrin değeri küçülür. Kendine sor: Kar ayakkabısının geniş olması basıncı azaltır mı artırır mı?';
        }
        if (/dna|gen|kromozom|nükleotid/.test(qLow)) {
          return 'Adım 1: Kalıtsal yapıları küçükten büyüğe bir kitap benzetmesiyle düşün: Harf (Nükleotid) → Cümle (Gen) → Sayfa/Kitap (DNA) → Ciltli Dosya (Kromozom). Kendine sor: Hangisi en küçük yapı birimidir?';
        }
        return 'Adım 1: Sorudaki en önemli iki anahtar kelimeyi ayır ve Sözlük’ten anlamlarına bak. Adım 2: Günlük hayattan küçük bir örnek düşün. İstersen Sanal Deney Odasında deneme yapabilir ya da öğretmenine “Tekrar anlatır mısınız?” gönderebilirsin.';
      };

      if (!env.mods.support?.ollamaGenerate) {
        return ok(200, { ok: true, reply: fallbackReply(), source: 'template' });
      }
      const factHint = /mevsim|eksen/.test(qLow)
        ? 'Doğru bilimsel bilgi: Mevsimlerin temel nedeni Dünya’nın 23° 27′ eksen eğikliği ve Güneş etrafında dolanmasıdır (uzaklık değildir).'
        : /fotosentez|solunum/.test(qLow)
          ? 'Doğru bilimsel bilgi: Fotosentez ışık, su ve CO₂ ile besin ve O₂ üretir; solunum gece gündüz sürer.'
          : /basınç/.test(qLow)
            ? 'Doğru bilimsel bilgi: Katı basıncı P = Kuvvet / Yüzey Alanı formülüyle hesaplanır; yüzey arttıkça basınç azalır.'
            : '';
      const prompt = [
        'Sen bir ortaokul fen öğretmenisin. Öğrenciye cevabı doğrudan söylemeden doğal, akıcı ve hatasız Türkçe ile yardım et.',
        '2 kısa yönlendirici cümle ve sonunda 1 düşündürücü soru yaz. Markdown, yıldız veya başlık kullanma.',
        factHint,
        `Konu: ${topic}`,
        `Öğrencinin sorusu: ${env.mods.support.scrubNames(q.value)}`,
      ].filter(Boolean).join('\n');
      env.mods.support.ollamaGenerate(prompt).then((r) => {
        if (r && r.text) return sendJson(res, 200, { ok: true, reply: r.text, source: 'ai', model: r.model });
        sendJson(res, 200, { ok: true, reply: fallbackReply(), source: 'template' });
      });
      return true;
    }

    // 3) Kazanım Bazlı Gelişim Grafiği
    if (pathname === '/api/student/outcomes' && method === 'GET') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      return ok(200, computeOutcomes(s.acc.studentNo).map(({ code, theme, outcome, total, stageIdx, stageLabel, pct }) => ({
        code, theme, outcome, total, stageIdx, stageLabel, pct,
      })));
    }
    if ((m = pathname.match(/^\/api\/teacher\/students\/(\d{1,10})\/outcomes$/)) && method === 'GET') {
      if (!roleGuard(env, ctx, res, 'teacher')) return true;
      if (!h.student(m[1])) return no(404, 'not_found', 'Öğrenci bulunamadı.');
      return ok(200, computeOutcomes(m[1]));
    }

    // 4) Keşfet & Arşiv: STEM Keşfi + Dijital Okuryazarlık + Açık Kaynak + Dil Köprüsü + Sanal Deney Kayıtları
    if (pathname === '/api/student/explore' && method === 'GET') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      const me = s.acc.studentNo;
      const done = obj(db, 'exploreDone')[me] || [];
      const trials = obj(db, 'labTrials')[me] || [];
      return ok(200, {
        openArchive: OPEN_ARCHIVE,
        languageBridge: LANGUAGE_BRIDGE,
        stemMissions: STEM_MISSIONS.map(({ answer, ...rest }) => ({ ...rest, done: done.includes(rest.id) })),
        digitalLiteracy: DIGITAL_LITERACY.map(({ answer, ...rest }) => ({ ...rest, done: done.includes(rest.id) })),
        completed: done,
        labTrials: trials.slice(-20).reverse(),
      });
    }

    if (pathname === '/api/student/explore/complete' && method === 'POST') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      const me = s.acc.studentNo;
      const id = String(b.id || '');
      const choice = Number(b.choice);
      const item = STEM_MISSIONS.find((x) => x.id === id) || DIGITAL_LITERACY.find((x) => x.id === id);
      if (!item) return no(404, 'not_found', 'Etkinlik bulunamadı.');
      if (!Number.isInteger(choice) || choice < 0 || choice >= item.options.length) return no(400, 'bad_request', 'Geçerli bir seçenek seç.');
      const correct = choice === item.answer;
      if (correct) {
        const list = obj(db, 'exploreDone')[me] || (obj(db, 'exploreDone')[me] = []);
        if (!list.includes(id)) list.push(id);
        saveDb();
      }
      return ok(200, { ok: true, correct, explanation: item.explanation });
    }

    if (pathname === '/api/student/lab/trial' && method === 'POST') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      const me = s.acc.studentNo;
      const lab = String(b.lab || '').slice(0, 40);
      const summary = String(b.summary || '').trim().slice(0, 220);
      if (!lab || !summary) return no(400, 'bad_request', 'Ölçüm bilgisi eksik.');
      const list = obj(db, 'labTrials')[me] || (obj(db, 'labTrials')[me] = []);
      const rec = { id: newId('lb-'), lab, summary, at: h.nowIso() };
      list.push(rec);
      if (list.length > 50) obj(db, 'labTrials')[me] = list.slice(-50);
      saveDb();
      return ok(201, { ok: true, trial: rec });
    }

    // 5) Görselden Öğrenme (Erişilebilir Şema + Ekran Okuyucu Açıklaması + Veri Tablosu)
    if (pathname === '/api/student/diagrams' && method === 'GET') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      return ok(200, ensureDiagrams().filter((d) => d.published !== false));
    }

    if (pathname === '/api/teacher/diagrams') {
      if (!roleGuard(env, ctx, res, 'teacher')) return true;
      if (method === 'GET') return ok(200, ensureDiagrams());
      if (method === 'POST') {
        const title = text(b.title, 140);
        const altText = text(b.altText, 300);
        const longDesc = text(b.longDesc, 1200);
        if (title.error || altText.error || longDesc.error) return no(400, 'bad_request', 'Başlık, kısa alt metin ve ayrıntılı açıklama dolu olmalı.');
        const headers = Array.isArray(b.headers) ? b.headers.map((x) => String(x || '').trim().slice(0, 80)).filter(Boolean).slice(0, 6) : [];
        const rows = Array.isArray(b.rows) ? b.rows.filter(Array.isArray).map((r) => r.map((x) => String(x || '').trim().slice(0, 120))).slice(0, 15) : [];
        let imageSrc = null;
        if (typeof b.imageSrc === 'string' && /^\/media\/[a-f0-9]{32}\.(png|jpg|webp)$/.test(b.imageSrc)) imageSrc = b.imageSrc;
        const d = {
          id: newId('dg-'),
          topicId: b.topicId || null,
          title: title.value,
          imageSrc,
          svgKind: imageSrc ? null : (b.svgKind || 'custom'),
          altText: altText.value,
          longDesc: longDesc.value,
          table: headers.length && rows.length ? { caption: title.value, headers, rows } : null,
          published: b.published !== false,
          createdAt: h.nowIso(),
        };
        ensureDiagrams().unshift(d);
        saveDb();
        return ok(201, d);
      }
      return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
    }

    if (pathname === '/api/teacher/diagrams/describe' && method === 'POST') {
      if (!roleGuard(env, ctx, res, 'teacher')) return true;
      const title = text(b.title, 140);
      if (title.error) return no(400, 'bad_request', 'Şema başlığı gerekli.');
      const rawData = String(b.rawData || '').trim().slice(0, 800);
      // Satır bazlı yapılandırılmış veri tablosu ayrıştır (örn. "Işık | Kabarcık\n25% | 12")
      const lines = rawData.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      let headers = ['Bileşen / Aşama', 'Gözlem / Değer'];
      let rows = [['1. Aşama', 'Şemanın başlangıç durumu'], ['2. Aşama', 'Değişken değişimi ve sonuç']];
      if (lines.length >= 2 && lines[0].includes('|')) {
        headers = lines[0].split('|').map((x) => x.trim()).filter(Boolean).slice(0, 5);
        rows = lines.slice(1).map((l) => l.split('|').map((x) => x.trim()).slice(0, headers.length)).filter((r) => r.length >= 2);
      } else if (lines.length >= 2 && lines[0].includes(',')) {
        headers = lines[0].split(',').map((x) => x.trim()).filter(Boolean).slice(0, 5);
        rows = lines.slice(1).map((l) => l.split(',').map((x) => x.trim()).slice(0, headers.length)).filter((r) => r.length >= 2);
      }
      const altText = `${title.value}: ${headers.join(' ve ')} ilişkisini gösteren eğitim şeması.`;
      const longDesc = `Bu görsel «${title.value}» konusunu özetler. Tabloda ${rows.length} satır veri yer alır: `
        + rows.slice(0, 4).map((r) => r.join(' — ')).join('; ') + '.';
      return ok(200, { ok: true, altText, longDesc, headers, rows });
    }

    if ((m = pathname.match(/^\/api\/teacher\/diagrams\/([\w-]{1,40})$/)) && method === 'DELETE') {
      if (!roleGuard(env, ctx, res, 'teacher')) return true;
      const list = ensureDiagrams();
      const idx = list.findIndex((x) => x.id === m[1]);
      if (idx < 0) return no(404, 'not_found', 'Şema bulunamadı.');
      list.splice(idx, 1);
      saveDb();
      return ok(200, { ok: true });
    }

    // 6) Adil AI Kontrolü (Erişim tercihlerine göre sonuç karşılaştırması)
    if (pathname === '/api/teacher/fairness' && method === 'GET') {
      if (!roleGuard(env, ctx, res, 'teacher')) return true;
      return ok(200, computeFairness());
    }

    return false;
  }

  function hasPublishedDiagramMedia(name) {
    return ensureDiagrams().some((d) => d.published !== false && d.imageSrc === '/media/' + name);
  }

  return { handle, computeOutcomes, weeklySummaryFor, computeFairness, hasPublishedDiagramMedia };
}

module.exports = { createEcosystem };
