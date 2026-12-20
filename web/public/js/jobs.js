// A two-control model for each mission. The second language uses the same math.
export const missions=[
 [ ['Ay’a rota çiz','ارسم مسارًا إلى القمر'],['Hedef sağda, 6 birim uzakta. Motoru ayarla.','الهدف على اليمين على بعد 6 وحدات. اضبط المحرك.'],
 ['Yön','الاتجاه'],['Sol|Sağ','يسار|يمين'],['Hız × 2 saniye','السرعة × ثانيتين'],['1|2|3','1|2|3'],(a,b)=>[a===1&&b===2,(a?'→ ':'← ')+(b+1)*2],['Hızı ikiyle çarp. Yönün de hedefe bakmalı.','اضرب السرعة في اثنين وتأكد من الاتجاه.']],
 [ ['Gezgini programla','برمج العربة'],['Gezgin 2. karede. Tam 5. karede duracak bir döngü kur.','تبدأ العربة عند 2. أنشئ حلقة تنتهي عند 5.'],
 ['Komut','الأمر'],['+2|+1','+2|+1'],['Tekrar','التكرار'],['1|2|3','1|2|3'],(a,b)=>[a===1&&b===2,Array.from({length:b+2},(_,n)=>2+n*(2-a)).join(' → ')],['Başlangıca her tekrarda komutun değerini ekle.','أضف قيمة الأمر في كل تكرار.']],
 [ ['Robotun kolunu ayarla','اضبط ذراع الروبوت'],['Kutu 4 adım ileride. Yanına gelince tutucuyu kapat.','الصندوق على بعد 4 خطوات. أغلق الملقط عندما تصل إليه.'],
 ['İlerle','تقدّم'],['2|4|6','2|4|6'],['Tutucu','الملقط'],['Aç|Kapat','افتح|أغلق'],(a,b)=>[a===1&&b===1,(2*a+2)+' / 4   '+(b?'[▪]':'[  ]')],['Kutunun hizasında dur ve tutucuyu kapat.','قف عند الصندوق وأغلق الملقط.']],
 [ ['Araştırmayı düzenle','نظّم الدراسة'],['Uyku günlüğü için iki eşit grup kur. İki grubu da 7 gün izle.','أنشئ مجموعتين متساويتين وراقبهما 7 أيام في دراسة للنوم.'],
 ['A ve B grupları','المجموعتان'],['3 + 5|4 + 4','3 + 5|4 + 4'],['Gün','الأيام'],['3|7|10','3|7|10'],(a,b)=>[a===1&&b===1,(a?'4 = 4':'3 ≠ 5')+' · '+[3,7,10][b]+' / 7'],['İki gruptaki kişi sayıları ve gözlem süreleri eşit olsun.','اجعل عدد الأشخاص والمدة متساويين.']],
 [ ['Işığı yak','أضئ المصباح'],['Her hareket 2 birim enerji üretiyor. Lambaya tam 6 birim gönder.','كل حركة تنتج وحدتين من الطاقة. أرسل 6 وحدات إلى المصباح.'],
 ['Hareket','الحركات'],['2|3|4','2|3|4'],['Devre','الدائرة'],['Kopuk|Bağlı','مفتوحة|مغلقة'],(a,b)=>[a===1&&b===1,(b?(a+2)*2:0)+' / 6'],['Bağlantıyı kur. Her hareket için 2 birim ekle.','أغلق الدائرة وأضف وحدتين لكل حركة.']],
 [ ['Suyu paylaştır','وزّع الماء'],['İki fideye de 3 damla su ver. Toplam 6 damlan var.','لديك 6 قطرات. أعط كل شتلة 3 قطرات.'],
 ['Sol fide','الشتلة اليسرى'],['1|3|5','1|3|5'],['Sağ fide','الشتلة اليمنى'],['1|3|5','1|3|5'],(a,b)=>[a===1&&b===1,(1+a*2)+' + '+(1+b*2)+' = '+(2+2*a+2*b)],['Toplam 6 olsa da her iki fideye eşit pay düşmeli.','حتى إن كان المجموع 6 يجب تساوي الحصتين.']],
 [ ['Görselleri etiketle','صنّف الصور'],['Bir model şekilleri öğrenecek. Renge bakmadan iki görsele de doğru etiket ver.','سيتعلم النموذج الأشكال. صنّف الشكلين دون الاعتماد على اللون.'],
 ['1. resim ▲','الصورة ١ ▲'],['Daire|Üçgen','دائرة|مثلث'],['2. resim ●','الصورة ٢ ●'],['Daire|Üçgen','دائرة|مثلث'],(a,b)=>[a===1&&b===0,'▲ → '+(a?'▲':'●')+'     ● → '+(b?'▲':'●')],['Üçgenin üç köşesi var. Dairenin köşesi yok.','للمثلث ثلاث زوايا وللدائرة صفر.']],
 [ ['Okuma köşesi tasarla','صمّم ركنًا للقراءة'],['12 karelik dikdörtgen bir alan kur. Uzun kenar 4 kare olsun.','صمّم مستطيلاً مساحته 12 مربعًا وطول ضلعه الأكبر 4 مربعات.'],
 ['Kısa kenar','الضلع القصير'],['2|3','2|3'],['Uzun kenar','الضلع الطويل'],['3|4|6','3|4|6'],(a,b)=>[a===1&&b===1,(a+2)+' × '+[3,4,6][b]+' = '+(a+2)*[3,4,6][b]],['Alanı bulmak için iki kenarı çarp. Uzun kenarı da kontrol et.','اضرب الضلعين وتحقق من طول الضلع الأكبر.']]
]
const icons=[
 '<path fill="#fff" d="M26 45q-4-24 24-31 2 26-21 34Z"/><path fill="#fa7663" d="m25 33-11 3 3-10 13-2m10 17-1 11-10 3 2-10"/><circle cx="39" cy="26" r="5" fill="#46c8eb"/><path fill="#ffcc54" d="M23 42Q14 44 12 55q12-2 13-10Z"/>',
 '<rect x="9" y="14" width="46" height="34" rx="5" fill="#5a66b6"/><path stroke="#fff" d="m24 25-6 6 6 6m16-12 6 6-6 6m-6-15-5 18"/><path d="M32 48v6m-11 0h22"/>',
 '<path d="M32 10v9"/><circle cx="32" cy="10" r="4" fill="#fec052"/><rect x="12" y="19" width="40" height="32" rx="9" fill="#69d0cb"/><rect x="17" y="24" width="30" height="15" rx="7" fill="#263761"/><path stroke="white" d="M25 30v3m14-3v3"/><path d="M28 45h8M7 30v9m50-9v9"/>',
 '<path fill="#ff8985" d="M32 54 13 35C-1 16 21 6 32 21 44 6 65 16 51 35Z"/><path stroke="white" d="M14 32h11l4-6 5 14 5-8h10"/>',
 '<path fill="#ffd058" d="M25 44c-18-16-8-32 7-32s25 16 7 32Z"/><path d="M26 49h12m-10 5h8m-4-10v-9l-6-6m6 6 6-6M8 18l4 2m40 0 4-2M5 33l5-1m44 0 5 1"/>',
 '<path fill="#38b98a" d="M32 32Q30 9 55 11q2 22-23 21Z"/><path fill="#9bd269" d="M32 40Q8 42 9 19q21 0 23 21Z"/><path d="M32 52V32l12-10M32 40 20 29"/><path fill="#f79957" d="M13 54q16-12 38 0Z"/>',
 '<path d="m16 18 32 30M16 46l32-29M16 18v28m32 2V17"/><circle cx="16" cy="18" r="6" fill="#fabb54"/><circle cx="48" cy="17" r="6" fill="#9d98ef"/><circle cx="32" cy="32" r="7" fill="#fff"/><circle cx="16" cy="46" r="6" fill="#7acde8"/><circle cx="48" cy="48" r="6" fill="#fa8f83"/>',
 '<path fill="#ffc981" d="M11 51V23l22-12 20 12v28Z"/><path fill="#78cee9" d="M32 51V34h11v17Z"/><path d="M19 28h6m-6 8h6m-6 8h6m8-16h10M8 51h48"/>'
]
export const art=i=>`<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" stroke="#233558" fill="none" stroke-width="2.75" stroke-linejoin="round" stroke-linecap="round">${icons[i]}</svg>`


export const people=[
  {
    "name": "Katherine Johnson",
    "url": "https://www.nasa.gov/learning-resources/for-kids-and-students/who-was-katherine-johnson/",
    "tr": [
      "Uzay bilimleri",
      "Matematikçi",
      "Astronot Alan Shepard’ı uzaya taşıyan roketin yolunu hesapladı."
    ],
    "ar": [
      "علوم الفضاء",
      "عالمة رياضيات في مجال الفضاء",
      "حسبت مسار الصاروخ الذي حمل رائد الفضاء آلان شيبرد إلى الفضاء."
    ]
  },
  {
    "name": "Margaret Hamilton",
    "url": "https://science.nasa.gov/people/margaret-hamilton/",
    "tr": [
      "Yazılım mühendisliği",
      "Yazılım mühendisi",
      "Apollo araçlarının Ay’a uçuşu için yazılım geliştiren ekibi yönetti."
    ],
    "ar": [
      "هندسة البرمجيات",
      "مهندسة برمجيات",
      "قادت فريقًا طوّر برامج لرحلات مركبات أبولو إلى القمر."
    ]
  },
  {
    "name": "Daniela Rus",
    "url": "https://www.csail.mit.edu/news/origami-robot-folds-itself-walks-away",
    "tr": [
      "Robotik",
      "Robotik araştırmacısı",
      "Ekibiyle birlikte kâğıt gibi katlanıp yürüyen bir robot geliştirdi."
    ],
    "ar": [
      "الروبوتات",
      "باحثة في الروبوتات",
      "طوّرت مع فريقها روبوتًا يطوي نفسه كالورق ثم يمشي."
    ]
  },
  {
    "name": "Özlem Türeci",
    "url": "https://www.biontech.com/content/dam/biontech-corporate/global/pdf/home/about/our-board-members/assets/management-board/O%CC%88zlem-Tu%CC%88reci_CV_EN.pdf#page=1",
    "tr": [
      "Tıp",
      "Hekim",
      "COVID-19 aşısı geliştirilirken gönüllülerle yapılan araştırmaları yönetti."
    ],
    "ar": [
      "الطب",
      "طبيبة",
      "قادت التجارب على متطوّعين لتطوير لقاح ضد كوفيد-19."
    ]
  },
  {
    "name": "Canan Dağdeviren",
    "url": "https://pubmed.ncbi.nlm.nih.gov/24449853/",
    "tr": [
      "Enerji teknolojileri",
      "Malzeme mühendisi",
      "Ekibiyle birlikte kalbin hareketini elektriğe çeviren esnek bir cihaz geliştirdi."
    ],
    "ar": [
      "تقنيات الطاقة",
      "مهندسة مواد",
      "طوّرت مع فريقها جهازًا مرنًا يحوّل حركة القلب إلى كهرباء."
    ]
  },
  {
    "name": "Pamela Ronald",
    "url": "https://globalaffairs.ucdavis.edu/news/pam-ronald-wins-wolf-prize-agriculture",
    "tr": [
      "Tarım teknolojileri",
      "Bitki genetikçisi",
      "Pirinç bitkisinin selde iki hafta dayanmasını sağlayan geni bulmaya yardım etti."
    ],
    "ar": [
      "التقنيات الزراعية",
      "عالمة وراثة نباتية",
      "ساهمت في اكتشاف جين يساعد نبات الأرز على البقاء حيًّا أسبوعين تحت مياه الفيضان."
    ]
  },
  {
    "name": "Fei-Fei Li",
    "url": "https://hai.stanford.edu/people/fei-fei-li",
    "tr": [
      "Yapay zekâ",
      "Bilgisayar bilimci",
      "Bilgisayarların nesneleri tanımayı öğrenmesi için ImageNet adlı bir resim arşivi oluşturdu."
    ],
    "ar": [
      "الذكاء الاصطناعي",
      "عالمة حاسوب",
      "أنشأت مجموعة صور اسمها «إيمج نت» لتتعلم الحواسيب التعرّف على الأشياء."
    ]
  },
  {
    "name": "Zaha Hadid",
    "url": "https://londonaquaticscentre.org/about/architecture/",
    "tr": [
      "Mimarlık",
      "Mimar",
      "Londra’daki yüzme merkezini tasarlarken suyun hareketinden ilham aldı."
    ],
    "ar": [
      "الهندسة المعمارية",
      "مهندسة معمارية",
      "استلهمت تصميم مركز السباحة في لندن من حركة الماء."
    ]
  }
]

