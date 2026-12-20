// Immediate bilingual examples for the default class and a common numeracy topic.
const examples={
 'Eksen eğikliği':{
 en:['Axial tilt','Earth’s axis is tilted. As Earth orbits the Sun, the angle of sunlight changes during the year. This gives us seasons.','Light arriving at a slant spreads over a larger area.','Why is it winter in the south when it is summer in the north?'],
 ar:['ميل محور الأرض','محور الأرض مائل. أثناء دوران الأرض حول الشمس تتغير زاوية سقوط أشعة الشمس خلال السنة، فتتعاقب الفصول.','تنتشر الأشعة المائلة على مساحة أكبر.','لماذا يكون الفصل شتاءً في نصف الكرة الجنوبي عندما يكون صيفًا في النصف الشمالي؟'],
 fr:['Inclinaison de la Terre','L’axe de la Terre est incliné. Pendant son trajet autour du Soleil, l’angle des rayons change au cours de l’année. Cela explique les saisons.','Des rayons obliques se répartissent sur une surface plus grande.','Pourquoi fait-il hiver au sud quand il fait été au nord ?'],
 de:['Neigung der Erdachse','Die Erdachse ist geneigt. Auf dem Weg der Erde um die Sonne ändert sich der Einfallswinkel des Sonnenlichts. So entstehen die Jahreszeiten.','Schräges Licht verteilt sich auf eine größere Fläche.','Warum ist auf der Südhalbkugel Winter, wenn im Norden Sommer ist?']
 },
 'Basınç':{
 en:['Pressure','When the force stays the same, a larger area means less pressure.','Standing on two feet spreads your weight over a larger area.','Why do wide shoes help on snow?'],
 ar:['الضغط','عندما تبقى القوة ثابتة، يقل الضغط كلما كبرت مساحة التلامس.','عندما تقف على قدميك يتوزع وزنك على مساحة أكبر.','لماذا يفيد الحذاء العريض عند المشي على الثلج؟'],
 de:['Druck','Bei gleicher Kraft sinkt der Druck, wenn die Fläche größer wird.','Auf zwei Füßen verteilt sich dein Gewicht auf eine größere Fläche.','Warum helfen breite Schuhe im Schnee?'],
 fr:['Pression','À force égale, la pression diminue quand la surface augmente.','Sur deux pieds, le poids se répartit sur une surface plus grande.','Pourquoi des chaussures larges aident-elles sur la neige ?']
 },
 math:{
 en:['Equal groups','Multiplication counts equal groups.','Three boxes with four balls each contain twelve balls in total.','How many balls are in four boxes with five balls each?'],
 ar:['مجموعات متساوية','يساعدنا الضرب على حساب عدد الأشياء في مجموعات متساوية.','في كل صندوق أربع كرات. في ثلاثة صناديق اثنتا عشرة كرة.','كم كرة في أربعة صناديق إذا كان في كل منها خمس كرات؟'],
 de:['Gleich große Gruppen','Mit der Multiplikation zählst du gleich große Gruppen.','Drei Kisten mit je vier Bällen enthalten zusammen zwölf Bälle.','Wie viele Bälle sind in vier Kisten mit je fünf Bällen?'],
 fr:['Groupes égaux','On utilise la multiplication pour compter des groupes égaux.','Trois boîtes de quatre balles contiennent douze balles en tout.','Combien de balles y a-t-il dans quatre boîtes de cinq balles ?']
 }
}
import {arabicCard} from './arabic-cards.js'
import {translate} from './i18n.js'
const courseNames={
 "Türkçe": "اللغة التركية|Turkish|Türkisch|Turc",
 "Matematik": "الرياضيات|Maths|Mathematik|Mathématiques",
 "Hayat Bilgisi": "مهارات الحياة|Life studies|Sachunterricht|Découverte du monde",
 "Fen Bilimleri": "العلوم|Science|Naturwissenschaften|Sciences",
 "Sosyal Bilgiler": "الدراسات الاجتماعية|Social studies|Sozialkunde|Études sociales",
 "İnsan Hakları, Vatandaşlık ve Demokrasi": "حقوق الإنسان والمواطنة والديمقراطية|Human Rights, Citizenship and Democracy|Menschenrechte, Staatsbürgerschaft und Demokratie|Droits de l'homme, citoyenneté et démocratie",
 "Din Kültürü ve Ahlak Bilgisi": "الثقافة الدينية والأخلاق|Religious culture and ethics|Religionskunde und Ethik|Culture religieuse et éthique",
 "Yabancı Dil (İngilizce)": "الإنجليزية|English|Englisch|Anglais",
 "Görsel Sanatlar": "الفنون البصرية|Visual Arts|Bildende Kunst|Arts visuels",
 "Müzik": "الموسيقى|Music|Musik|Musique",
 "Beden Eğitimi ve Oyun": "التربية البدنية والألعاب|Physical Education and Game|Körpererziehung und Spiel|Éducation physique et jeu",
 "Trafik Güvenliği": "السلامة المرورية|Traffic Safety|Verkehrssicherheit|Sécurité routière",
 "T.C. İnkılap Tarihi ve Atatürkçülük": "تاريخ الثورة التركية ومبادئ أتاتورك|History of the Turkish Revolution and Atatürk’s principles|Türkische Revolution und Atatürks Prinzipien|Révolution turque et principes d’Atatürk",
 "Beden Eğitimi ve Spor": "التربية البدنية والرياضة|Physical education and sport|Sport und Bewegung|Éducation physique et sportive",
 "Teknoloji ve Tasarım": "التكنولوجيا والتصميم|Technology & Design|Technologie & Design|Technologie et conception",
 "Bilişim Teknolojileri ve Yazılım": "تقنيات المعلومات والبرمجيات|Information Technologies and Software|Informationstechnologien und Software|Technologies de l'information et logiciels",
 "Matematik ve Bilim Uygulamaları": "تطبيقات الرياضيات والعلوم|Applied maths and science|Angewandte Mathematik und Naturwissenschaften|Mathématiques et sciences appliquées",
 "Okuma Becerileri": "مهارات القراءة|Reading Skills|Lesefähigkeiten|Compétences de lecture",
 "Yazarlık ve Yazma Becerileri": "مهارات التأليف والكتابة|Creative writing|Kreatives Schreiben|Écriture créative",
 "Çevre Eğitimi ve İklim Değişikliği": "التربية البيئية وتغيّر المناخ|Environmental Education and Climate Change|Umweltbildung und Klimawandel|Éducation environnementale et changements climatiques",
 "Şehrimiz…": "مدينتنا…|Our City...|Unsere Stadt...|Notre ville...",
 "Hukuk ve Adalet": "القانون والعدالة|Law and Justice|Recht und Gerechtigkeit|Droit et justice",
 "Düşünme Eğitimi": "تنمية مهارات التفكير|Critical thinking|Kritisches Denken|Esprit critique",
 "Robotik Kodlama": "برمجة الروبوتات|Robotic Coding|Robotercodierung|Codage robotique",
 "Yapay Zekâ Uygulamaları": "تطبيقات الذكاء الاصطناعي|Artificial Intelligence Applications|Künstliche Intelligenz-Anwendungen|Applications de l'intelligence artificielle",
 "Proje Tasarımı ve Uygulamaları": "تصميم المشاريع وتنفيذها|Project Design and Applications|Projektdesign und Anwendungen|Conception et applications du projet",
 "Okul Temelli Sosyal Sorumluluk Çalışmaları": "المسؤولية الاجتماعية في المدرسة|Community projects at school|Soziales Engagement in der Schule|Engagement citoyen à l’école",
 "Medya Okuryazarlığı": "التربية الإعلامية|Media literacy|Medienkompetenz|Éducation aux médias",
 "Afet Bilinci": "التوعية بالكوارث|Disaster awareness|Katastrophenschutz|Prévention des catastrophes",
 "Temel Yaşam Becerileri": "المهارات الحياتية الأساسية|Life skills|Alltagskompetenzen|Compétences de vie",
 "Türk Sosyal Hayatında Aile": "الأسرة في الحياة الاجتماعية التركية|Family in Turkish Social Life|Familie im türkischen Sozialleben|La famille dans la vie sociale turque",
 "Kur’an-ı Kerim": "القرآن الكريم|The Noble Qur'an|Der edle Qur'an|Le Coran noble",
 "Peygamberimizin Hayatı": "السيرة النبوية|Our Prophet's Life|Das Leben unseres Propheten|La vie de notre Prophète",
 "Temel Dinî Bilgiler (İslam 1-2)": "المعارف الدينية الأساسية (الإسلام 1–2)|Basics of Islam 1–2|Grundlagen des Islam 1–2|Bases de l’islam 1–2",
 "Kültür ve Medeniyetimize Yön Verenler": "روّاد ثقافتنا وحضارتنا|People who shaped our culture|Prägende Persönlichkeiten unserer Kultur|Figures de notre culture",
 "Ahlak ve Vatandaşlık Eğitimi": "التربية الأخلاقية والمواطنة|Ethics and citizenship|Ethik und politische Bildung|Éthique et éducation civique",
 "Görgü Kuralları ve Nezaket": "قواعد السلوك واللباقة|Etiquette and courtesy|Umgangsformen und Höflichkeit|Savoir-vivre et politesse",
 "Spor ve Fiziki Etkinlikler": "الرياضة والأنشطة البدنية|Sports and physical activities|Sport und Bewegung|Sports et activités physiques",
 "Dijital Sanatlar": "الفنون الرقمية|Digital Arts|Digitale Kunst|Arts numériques",
 "Masal ve Destanlarımız": "حكاياتنا وملاحمنا|Tales and legends|Märchen und Sagen|Contes et légendes",
 "Geleneksel Sanatlar": "الفنون التقليدية|Traditional Arts|Traditionelle Künste|Arts traditionnels",
 "Halk Oyunları": "الرقصات الشعبية|Folk dance|Volkstanz|Danse folklorique",
 "Oyun ve Oyun Etkinlikleri": "الألعاب والأنشطة|Games and activities|Spiele und Aktivitäten|Jeux et activités",
 "Yaşayan Diller ve Lehçeler": "اللغات واللهجات الحية|Living languages and dialects|Lebende Sprachen und Dialekte|Langues vivantes et dialectes",
 "Yabancı Dil": "لغة أجنبية|Foreign Language|Fremdsprachen|Langue étrangère",
 "Rehberlik ve Yönlendirme": "الإرشاد والتوجيه|Guidance and counselling|Beratung und Orientierung|Conseil et orientation",
 "Okuduklarını çözümleyebilme": "تحليل المقروء|Reading analysis|Textanalyse|Analyse de texte",
 "Yazma kurallarını uygulayabilme": "قواعد الكتابة|Writing rules|Schreibregeln|Règles d’écriture",
 "Okudukları ile ilgili anlam oluşturabilme": "فهم المقروء|Reading comprehension|Leseverständnis|Compréhension écrite",
 "Dinlemeyi/izlemeyi yönetebilme": "متابعة ما نسمعه ونشاهده|Listening and watching|Zuhören und Zuschauen|Écouter et regarder",
 "Yazılarında içerik oluşturabilme": "بناء النص|Developing a text|Texte verfassen|Rédiger un texte",
 "Konuşma kurallarını uygulayabilme": "آداب الحديث|Speaking rules|Gesprächsregeln|Règles de prise de parole",
 "Dinledikleri/izledikleri ile ilgili anlam oluşturabilme": "فهم المسموع والمرئي|Listening and viewing comprehension|Hör- und Sehverstehen|Compréhension orale et visuelle",
 "Okuma sürecini yönetebilme": "تنظيم القراءة|Planning your reading|Lesen planen|Organiser sa lecture",
 "Beceri alanı 3: OKUMA": "٣ · القراءة|3 · Reading|3 · Lesen|3 · Lecture",
 "Beceri alanı 1: DİNLEME/İZLEME": "١ · الاستماع والمشاهدة|1 · Listening and viewing|1 · Hören und Sehen|1 · Écoute et visionnage",
 "Beceri alanı 4: YAZMA": "٤ · الكتابة|4 · Writing|4 · Schreiben|4 · Écriture",
 "Toplama": "الجمع|Addition|Addition|Addition",
 "Çıkarma": "الطرح|Subtraction|Subtraktion|Soustraction",
 "Eşitlik": "المساواة|Equality|Gleichheit|Égalité",
 "Sayıları karşılaştırma": "مقارنة الأعداد|Comparing numbers|Zahlen vergleichen|Comparer des nombres",
 "Sayı örüntüleri": "الأنماط العددية|Number patterns|Zahlenmuster|Suites numériques",
 "Sıra sayıları": "الأعداد الترتيبية|Ordinal numbers|Ordnungszahlen|Nombres ordinaux",
 "Üçgenler": "المثلثات|Triangles|Dreiecke|Triangles",
 "Paraları toplama": "جمع النقود|Adding money|Geldbeträge addieren|Additionner des sommes",
 "Onluk ve birlik": "العشرات والآحاد|Tens and ones|Zehner und Einer|Dizaines et unités",
 "Ritmik sayma": "العد بالقفز|Skip counting|Zählen in Schritten|Compter par bonds",
 "Eldeli toplama": "الجمع مع الحمل|Addition with carrying|Addition mit Übertrag|Addition avec retenue",
 "Çarpma": "الضرب|Multiplication|Multiplikation|Multiplication",
 "Çeyrekler": "الأرباع|Quarters|Viertel|Quarts",
 "Saat ve dakika": "الساعات والدقائق|Hours and minutes|Stunden und Minuten|Heures et minutes",
 "Uzunluk birimleri": "وحدات الطول|Units of length|Längeneinheiten|Unités de longueur",
 "Simetri": "التماثل|Symmetry|Symmetrie|Symétrie",
 "Üç basamaklı sayılar": "الأعداد من ثلاثة أرقام|Three-digit numbers|Dreistellige Zahlen|Nombres à trois chiffres",
 "Çift sayılar": "الأعداد الزوجية|Even numbers|Gerade Zahlen|Nombres pairs",
 "Tek ve çift sayılar": "الأعداد الفردية والزوجية|Odd and even numbers|Ungerade und gerade Zahlen|Nombres impairs et pairs",
 "Bölme": "القسمة|Division|Division|Division",
 "Pay ve payda": "البسط والمقام|Numerator and denominator|Zähler und Nenner|Numérateur et dénominateur",
 "Gün ve saat": "الأيام والساعات|Days and hours|Tage und Stunden|Jours et heures",
 "Üçgenin çevresi": "محيط المثلث|Triangle perimeter|Umfang eines Dreiecks|Périmètre du triangle",
 "Yuvarlama": "التقريب|Rounding|Runden|Arrondis",
 "Bileşik kesirler": "الكسور غير الفعلية|Improper fractions|Unechte Brüche|Fractions impropres",
 "Birim kesirler": "الكسور ذات البسط واحد|Unit fractions|Stammbrüche|Fractions unitaires",
 "Eşit paylaşım": "التقسيم بالتساوي|Equal sharing|Gleichmäßig teilen|Partage équitable",
 "Dik açı": "الزاوية القائمة|Right angle|Rechter Winkel|Angle droit",
 "Kilometre ve metre": "الكيلومترات والأمتار|Kilometres and metres|Kilometer und Meter|Kilomètres et mètres",
 "Yıl ve ay": "السنوات والأشهر|Years and months|Jahre und Monate|Années et mois",
 "Ben ve okulum": "أنا ومدرستي|My school and me|Meine Schule und ich|Mon école et moi",
 "Sağlığım ve güvenliğim": "صحتي وسلامتي|My health and safety|Meine Gesundheit und Sicherheit|Ma santé et ma sécurité",
 "Yaşadığım yer ve ülkem": "منطقتي وبلدي|My neighbourhood and country|Mein Wohnort und mein Land|Mon quartier et mon pays",
 "Doğa ve çevre": "الطبيعة والبيئة|Nature and environment|Natur und Umwelt|Nature et environnement",
 "Ailem ve toplum": "أسرتي والمجتمع|My family and society|Meine Familie und die Gesellschaft|Ma famille et la société",
 "Canlılar dünyasına yolculuk": "عالم الكائنات الحية|Living things|Die Welt der Lebewesen|Le monde vivant",
 "Maddeyi tanıyalım, karıştırıp ayıralım": "المواد وخلطها وفصلها|Mixing and separating materials|Stoffe mischen und trennen|Mélanger et séparer les matières",
 "Yaşamımızı kolaylaştıran elektrik": "الكهرباء في حياتنا|Electricity in daily life|Strom im Alltag|L’électricité au quotidien",
 "Hareketi keşfediyorum": "استكشاف الحركة|Exploring movement|Bewegung entdecken|Découvrir le mouvement",
 "Yer bilimciler iş başında": "علماء الأرض في العمل|Earth scientists at work|Geoforschung in der Praxis|Les géologues au travail",
 "Toprağı tanıyorum, tarımı keşfediyorum": "التربة والزراعة|Soil and farming|Boden und Landwirtschaft|Sol et agriculture",
 "Yer Kabuğu ve Dünya’mızın Hareketleri": "القشرة الأرضية وحركات الأرض|Earth’s crust and movements|Erdkruste und Erdbewegungen|Croûte et mouvements de la Terre",
 "Besinlerimiz": "غذاؤنا|Our food|Unsere Nahrung|Notre alimentation",
 "Kuvvetin Etkileri": "آثار القوة|Effects of force|Wirkung von Kräften|Effets des forces",
 "Maddenin Özellikleri": "خصائص المادة|Properties of matter|Stoffeigenschaften|Propriétés de la matière",
 "Basit Elektrik Devreleri": "الدوائر الكهربائية البسيطة|Simple circuits|Einfache Stromkreise|Circuits électriques simples",
 "Aydınlatma ve Ses Teknolojileri": "تقنيات الضوء والصوت|Light and sound technology|Licht- und Tontechnik|Technologies du son et de la lumière",
 "Birey ve toplum": "الفرد والمجتمع|Individuals and society|Mensch und Gesellschaft|Individu et société",
 "İnsanlar, yerler ve çevreler": "الناس والأماكن والبيئة|People, places and environments|Menschen, Orte und Umwelt|Personnes, lieux et milieux",
 "Üretim, dağıtım ve tüketim": "الإنتاج والتوزيع والاستهلاك|Production, distribution and consumption|Produktion, Verteilung und Verbrauch|Production, distribution et consommation",
 "Küresel bağlantılar": "الروابط العالمية|Global links|Globale Verbindungen|Liens mondiaux",
 "Bilim, teknoloji ve toplum": "العلم والتقنية والمجتمع|Science, technology and society|Wissenschaft, Technik und Gesellschaft|Sciences, technologie et société",
 "İnsan Olmak": "معنى الإنسانية|Being human|Mensch sein|Être humain",
 "Hak, Özgürlük ve Sorumluluk": "الحقوق والحرية والمسؤولية|Rights, freedom and responsibility|Rechte, Freiheit und Verantwortung|Droits, liberté et responsabilité",
 "Adalet ve Eşitlik": "العدل والمساواة|Justice and equality|Gerechtigkeit und Gleichheit|Justice et égalité",
 "Uzlaşı": "التوافق|Agreement|Einigung|Accord",
 "Kurallar": "القواعد|Rules|Regeln|Règles",
 "Birlikte Yaşama": "العيش معًا|Living together|Zusammenleben|Vivre ensemble",
 "Günlük hayat ve din": "الدين والحياة اليومية|Religion in daily life|Religion im Alltag|Religion et quotidien",
 "Allah sevgisi": "محبة الله|Love of God|Liebe zu Gott|Amour de Dieu",
 "Peygamberlerin sevgisi": "محبة الأنبياء|Love of the prophets|Liebe zu den Propheten|Amour des prophètes",
 "Ahlaki değerlerimiz": "قيمنا الأخلاقية|Our moral values|Unsere Werte|Nos valeurs morales",
 "Haklar ve sorumluluklar": "الحقوق والمسؤوليات|Rights and responsibilities|Rechte und Pflichten|Droits et responsabilités",
 "School lıfe": "الحياة المدرسية|School life|Schulleben|Vie scolaire",
 "Classroom lıfe": "الحياة في الصف|Classroom life|Klassenleben|Vie de classe",
 "Personal lıfe": "حياتي الشخصية|Personal life|Privatleben|Vie personnelle",
 "Famıly lıfe": "الحياة الأسرية|Family life|Familienleben|Vie de famille",
 "Homes & houses & neıghbourhoods": "المنازل والأحياء|Homes and neighbourhoods|Häuser und Wohnviertel|Maisons et quartiers",
 "Lıfe ın the cıty & the world": "الحياة في المدينة والعالم|City life and the world|Stadtleben und Welt|Vie en ville et dans le monde",
 "Homes & houses & the neıghbourhood": "المنزل والحي|Home and neighbourhood|Haus und Nachbarschaft|Maison et quartier",
 "Ünite (Unit) 1: Classroom Rules": "١ · قواعد الصف|1 · Classroom rules|1 · Klassenregeln|1 · Règles de classe",
 "Ünite (Unit) 2: Nationality": "٢ · الجنسية|2 · Nationality|2 · Staatsangehörigkeit|2 · Nationalité",
 "Ünite (Unit) 3: Cartoon Characters": "٣ · شخصيات الرسوم المتحركة|3 · Cartoon characters|3 · Comicfiguren|3 · Personnages animés",
 "Ünite (Unit) 5: My Day": "٥ · يومي|5 · My day|5 · Mein Tag|5 · Ma journée",
 "Ünite (Unit) 7: Jobs": "٧ · المهن|7 · Jobs|7 · Berufe|7 · Métiers",
 "Ünite (Unit) 8: My Clothes": "٨ · ملابسي|8 · My clothes|8 · Meine Kleidung|8 · Mes vêtements",
 "Ünite (Unit) 10: Food and Drinks": "١٠ · الطعام والشراب|10 · Food and drinks|10 · Essen und Trinken|10 · Aliments et boissons",
 "Ünite (Unit) 4: Free Time": "٤ · وقت الفراغ|4 · Free time|4 · Freizeit|4 · Loisirs",
 "Hayat ve sanat": "الحياة والفن|Life and art|Leben und Kunst|Vie et art",
 "Sanatın görsel dili": "اللغة البصرية للفن|Visual language of art|Bildsprache der Kunst|Langage visuel de l’art",
 "Sanatçılar ve eserleri": "الفنانون وأعمالهم|Artists and their work|Kunstschaffende und Werke|Artistes et œuvres",
 "Çizim ve görsel ifade": "الرسم والتعبير البصري|Drawing and visual expression|Zeichnen und Bildgestaltung|Dessin et expression visuelle",
 "Renk ve estetik": "اللون والجمال|Colour and beauty|Farbe und Ästhetik|Couleur et esthétique",
 "Millî değerler ve sanat": "القيم الوطنية والفن|National values and art|Nationale Werte und Kunst|Valeurs nationales et art",
 "Müze ve kültür": "المتاحف والثقافة|Museums and culture|Museen und Kultur|Musées et culture",
 "Görsel İletişim ve Biçimlendirme": "التواصل والتشكيل البصري|Visual communication and design|Visuelle Kommunikation und Gestaltung|Communication et création visuelles",
 "Kültürel Miras": "التراث الثقافي|Cultural heritage|Kulturerbe|Patrimoine culturel",
 "Sanat Eleştirisi ve Estetik": "النقد الفني والجماليات|Art criticism and aesthetics|Kunstkritik und Ästhetik|Critique d’art et esthétique",
 "Müzik dili": "لغة الموسيقى|Language of music|Sprache der Musik|Langage musical",
 "Müzik kültürü": "الثقافة الموسيقية|Music culture|Musikkultur|Culture musicale",
 "Öğrenme alanı A: DİNLEME - SÖYLEME": "أ · الاستماع والغناء|A · Listening and singing|A · Hören und Singen|A · Écoute et chant",
 "Öğrenme alanı B: MÜZİKSEL ALGI VE BİLGİLENME": "ب · الإدراك الموسيقي|B · Musical awareness|B · Musikalische Wahrnehmung|B · Perception musicale",
 "Öğrenme alanı C: MÜZİKSEL YARATICILIK": "ج · الإبداع الموسيقي|C · Musical creativity|C · Musikalische Kreativität|C · Création musicale",
 "Öğrenme alanı D: MÜZİK KÜLTÜRÜ": "د · الثقافة الموسيقية|D · Music culture|D · Musikkultur|D · Culture musicale",
 "Hareket edıyorum": "أتحرك|I move|Ich bewege mich|Je bouge",
 "Oyunu kuralına göre oynuyorum": "ألعب وفق القواعد|Playing by the rules|Nach Regeln spielen|Jouer selon les règles",
 "Rıtımle hareket edıyorum": "أتحرك بإيقاع|Moving to a rhythm|Bewegung im Takt|Bouger en rythme",
 "Fızıksel aktıvıteye katılıyorum sağlıklı büyüyorum": "أنمو بصحة ونشاط|Growing up active|Gesund und aktiv aufwachsen|Grandir en bougeant",
 "Hareketimi geliştiriyorum": "أطور حركاتي|Improving movement|Bewegungen verbessern|Améliorer mes mouvements",
 "Sağlığım için fiziksel aktiviteye katılıyorum": "أتحرك من أجل صحتي|Staying active for health|Bewegung für die Gesundheit|Bouger pour ma santé",
 "Oyunun kurallarını uyguluyorum": "أطبق قواعد اللعب|Following game rules|Spielregeln anwenden|Suivre les règles du jeu",
 "Ritimle hareket ediyorum": "أتحرك بإيقاع|Moving to a rhythm|Bewegung im Takt|Bouger en rythme",
 "İş bırlıklı oyunlarla hareket edıyorum": "ألعاب تعاونية|Team games|Kooperative Spiele|Jeux collectifs",
 "Sağlığım içın fızıksel aktıvıteye katılıyorum": "أتحرك من أجل صحتي|Staying active for health|Bewegung für die Gesundheit|Bouger pour ma santé",
 "Oyunun kurallarını yenıden oluşturuyorum": "أبتكر قواعد جديدة|Changing game rules|Neue Spielregeln|Changer les règles",
 "Kültürel bırıkımlerımız ve geleneksel oyunlar": "تراثنا والألعاب التقليدية|Heritage and traditional games|Kulturerbe und traditionelle Spiele|Patrimoine et jeux traditionnels",
 "Hareket ederek çevremı keşfedıyorum": "أستكشف محيطي بالحركة|Exploring through movement|Umgebung in Bewegung erkunden|Explorer en bougeant",
 "Farklı rıtımlerle hareket edıyorum": "أتحرك بإيقاعات مختلفة|Moving to different beats|Verschiedene Rhythmen|Bouger sur différents rythmes",
 "Hareket ediyorum ve koordinasyonumu geliştiriyorum": "أنسق حركاتي|Movement and coordination|Bewegung und Koordination|Mouvement et coordination",
 "Dünya çocuk oyunlarını oynuyorum": "ألعاب أطفال العالم|Games around the world|Kinderspiele der Welt|Jeux du monde",
 "Fiziksel aktiviteye katılıyorum ve sağlıklı besleniyorum": "النشاط والغذاء الصحي|Activity and healthy eating|Bewegung und gesunde Ernährung|Activité et alimentation saine",
 "Hareket engel tanımaz": "حركة بلا حواجز|Movement for everyone|Bewegung für alle|Bouger sans obstacles",
 "Hareket ederek doğayı keşfediyorum": "أستكشف الطبيعة بالحركة|Exploring nature through movement|Natur in Bewegung entdecken|Explorer la nature en bougeant",
 "Yaratıcı ritmik adımlar sergiliyorum": "خطوات إيقاعية مبتكرة|Creative rhythmic steps|Kreative Tanzschritte|Pas rythmiques créatifs",
 "Trafik işaret levhalarını sınıflandırabilme": "تصنيف إشارات المرور|Sorting traffic signs|Verkehrszeichen ordnen|Classer les panneaux routiers",
 "Trafik ile ilgili temel kavramlar hakkında bilgi toplayabilme": "مفاهيم المرور الأساسية|Traffic basics|Grundlagen des Verkehrs|Bases de la circulation",
 "Ulaşım araçları ve güvenli yolculuk": "وسائل النقل والسفر الآمن|Transport and safe travel|Verkehrsmittel und sicheres Reisen|Transports et sécurité des trajets",
 "Temel trafik kurallarına uyabilme": "قواعد المرور الأساسية|Traffic rules|Verkehrsregeln|Code de la route",
 "Trafikte ilk yardım ve acil durumlar": "الإسعاف والطوارئ المرورية|First aid and road emergencies|Erste Hilfe im Straßenverkehr|Secours et urgences routières",
 "Trafikte haklar, sorumluluklar ve iletişim": "حقوق الطريق والتواصل|Road users’ rights and duties|Rechte und Pflichten im Verkehr|Droits et devoirs sur la route",
 "Metinde geçen anlamını bilmediği söz varlığı unsurlarının anlamını tahmin edebilme": "تخمين معاني الكلمات|Guessing word meanings|Wortbedeutungen erschließen|Deviner le sens des mots",
 "Basit çıkarımlar yoluyla metnin derin anlamını belirleyebilme": "فهم المعنى الضمني|Reading between the lines|Zwischen den Zeilen lesen|Lire entre les lignes",
 "Öyküleyici metinde hikâye unsurlarını belirlemeye yönelik çözümleme yapabilme": "عناصر القصة|Story elements|Erzählelemente|Éléments du récit",
 "Metindeki söz sanatlarını belirlemeye yönelik çözümleme yapabilme": "الصور البلاغية|Figures of speech|Stilmittel|Figures de style",
 "Yazım ve noktalama işaretleriyle ilgili kuralları uygulayabilme": "الإملاء والترقيم|Spelling and punctuation|Rechtschreibung und Satzzeichen|Orthographe et ponctuation",
 "Metinden hareketle söz varlığını geliştirmeye yönelik çözümleme yapabilme Konuşma": "المفردات والتحدث|Vocabulary and speaking|Wortschatz und Sprechen|Vocabulaire et expression orale",
 "Yazma sürecini yönetebilme": "مراحل الكتابة|Planning your writing|Schreiben planen|Planifier un écrit",
 "Okuduğunu özetleyebilme": "تلخيص المقروء|Summarising a text|Texte zusammenfassen|Résumer un texte",
 "Bilgilendirici metinde düşünceyi geliştirme yollarını belirlemeye yönelik çözümleme yapabilme": "تطوير الأفكار|Developing ideas|Gedanken entwickeln|Développer des idées",
 "Metni eleştirebilme": "نقد النص|Evaluating a text|Textkritik|Critiquer un texte",
 "Metni yorumlayabilme": "تفسير النص|Interpreting a text|Textinterpretation|Interpréter un texte",
 "Sözlü sunum yapabilme": "العرض الشفهي|Oral presentation|Mündlicher Vortrag|Exposé oral",
 "Metinde kullanılan ikna tekniklerini belirlemeye yönelik çözümleme yapabilme": "أساليب الإقناع|Persuasion techniques|Überzeugungstechniken|Techniques de persuasion",
 "Basılı ve dijital medya metnini sorgulayabilme": "تحليل وسائل الإعلام|Examining media texts|Medientexte prüfen|Analyser les médias",
 "Problem çözümüne yönelik yazabilme": "الكتابة لحل مشكلة|Writing to solve a problem|Lösungsorientiert schreiben|Écrire pour résoudre un problème",
 "Basamak değeri": "القيمة المكانية|Place value|Stellenwert|Valeur de position",
 "Denk kesirler": "الكسور المتكافئة|Equivalent fractions|Gleichwertige Brüche|Fractions équivalentes",
 "Ondalık sayılar ve yüzdeler": "العشريات والنسب المئوية|Decimals and percentages|Dezimalzahlen und Prozente|Décimaux et pourcentages",
 "Üçgenin iç açıları": "زوايا المثلث|Interior angles of a triangle|Innenwinkel im Dreieck|Angles du triangle",
 "Dikdörtgenin alanı": "مساحة المستطيل|Area of a rectangle|Rechtecksfläche|Aire du rectangle",
 "Aritmetik ortalama": "المتوسط الحسابي|Arithmetic mean|Mittelwert|Moyenne",
 "Olası sonuçlar": "النتائج الممكنة|Possible outcomes|Mögliche Ergebnisse|Résultats possibles",
 "Üslü ifadeler": "القوى والأسس|Powers and exponents|Potenzen|Puissances",
 "Asal sayılar": "الأعداد الأولية|Prime numbers|Primzahlen|Nombres premiers",
 "En büyük ortak bölen": "القاسم المشترك الأكبر|Greatest common divisor|Größter gemeinsamer Teiler|Plus grand diviseur commun",
 "Mutlak değer": "القيمة المطلقة|Absolute value|Betrag|Valeur absolue",
 "Cebirsel ifadeler": "التعابير الجبرية|Algebraic expressions|Algebraische Terme|Expressions algébriques",
 "Üçgenin alanı": "مساحة المثلث|Area of a triangle|Dreiecksfläche|Aire du triangle",
 "Dik doğrular": "مستقيمات متعامدة|Perpendicular lines|Senkrechte Geraden|Droites perpendiculaires",
 "Olasılık": "الاحتمال|Probability|Wahrscheinlichkeit|Probabilité",
 "Tam sayılarla toplama": "جمع الأعداد الصحيحة|Adding integers|Ganze Zahlen addieren|Addition d’entiers",
 "Tam sayılarla çarpma": "ضرب الأعداد الصحيحة|Multiplying integers|Ganze Zahlen multiplizieren|Multiplication d’entiers",
 "Yüzde ve indirim": "النسب المئوية والخصم|Percentages and discounts|Prozent und Rabatt|Pourcentages et remises",
 "Denklem çözme": "حل المعادلات|Solving equations|Gleichungen lösen|Résoudre des équations",
 "Yansıma": "الانعكاس|Reflection|Spiegelung|Symétrie axiale",
 "Dairenin alanı": "مساحة الدائرة|Area of a circle|Kreisfläche|Aire du disque",
 "Düzgün çokgenler": "المضلعات المنتظمة|Regular polygons|Regelmäßige Vielecke|Polygones réguliers",
 "Ortanca": "الوسيط|Median|Median|Médiane",
 "Pozitif tam sayı bölenleri": "القواسم الموجبة|Positive divisors|Positive Teiler|Diviseurs positifs",
 "Negatif üsler": "الأسس السالبة|Negative exponents|Negative Exponenten|Exposants négatifs",
 "Kareköklü ifadeler": "الجذور التربيعية|Square roots|Quadratwurzeln|Racines carrées",
 "Özdeşlikler": "المتطابقات|Identities|Identitäten|Identités",
 "Doğrunun eğimi": "ميل المستقيم|Slope of a line|Steigung einer Geraden|Pente d’une droite",
 "Pisagor bağıntısı": "نظرية فيثاغورس|Pythagorean theorem|Satz des Pythagoras|Théorème de Pythagore",
 "Sütun grafiği": "مخطط الأعمدة|Column chart|Säulendiagramm|Diagramme en colonnes",
 "Gökyüzündeki komşularımız ve biz": "جيراننا في السماء|Our neighbours in the sky|Nachbarn am Himmel|Nos voisins célestes",
 "Kuvveti tanıyalım": "مفهوم القوة|Understanding force|Kräfte verstehen|Comprendre les forces",
 "Canlıların yapısına yolculuk": "بنية الكائنات الحية|Structure of living things|Aufbau der Lebewesen|Structure du vivant",
 "Işığın dünyası": "عالم الضوء|Light|Licht|La lumière",
 "Maddenin doğası": "طبيعة المادة|Nature of matter|Aufbau der Materie|Nature de la matière",
 "Yaşamımızdaki elektrik": "الكهرباء في حياتنا|Everyday electricity|Strom im Alltag|Électricité quotidienne",
 "Sürdürülebilir yaşam ve geri dönüşüm": "الاستدامة والتدوير|Sustainability and recycling|Nachhaltigkeit und Recycling|Durabilité et recyclage",
 "Güneş sistemi ve tutulmalar": "النظام الشمسي والكسوف والخسوف|Solar system and eclipses|Sonnensystem und Finsternisse|Système solaire et éclipses",
 "Kuvvetin etkisinde hareket": "القوة والحركة|Force and motion|Kraft und Bewegung|Force et mouvement",
 "Canlılarda sistemler": "أجهزة الكائنات الحية|Organ systems|Organsysteme|Systèmes des êtres vivants",
 "Işığın yansıması ve renkler": "انعكاس الضوء والألوان|Reflection and colour|Reflexion und Farben|Réflexion et couleurs",
 "Maddenin ayırt edici özellikleri": "خصائص المواد المميزة|Identifying properties of matter|Stoffe unterscheiden|Caractéristiques des matières",
 "Elektriğin iletimi ve direnç": "التوصيل والمقاومة الكهربائية|Conduction and resistance|Leitung und Widerstand|Conduction et résistance",
 "Uzay çağı": "عصر الفضاء|Space age|Raumfahrtzeitalter|Ère spatiale",
 "Kuvvet ve enerjiyi keşfedelim": "القوة والطاقة|Force and energy|Kraft und Energie|Force et énergie",
 "Işığın kırılması ve mercekler": "انكسار الضوء والعدسات|Refraction and lenses|Lichtbrechung und Linsen|Réfraction et lentilles",
 "Maddenin doğasına yolculuk": "استكشاف المادة|Exploring matter|Materie erkunden|Explorer la matière",
 "Elektriklenme": "الشحن الكهربائي|Static electricity|Elektrostatische Aufladung|Électrisation",
 "Sürdürülebilir yaşam ve enerji": "الاستدامة والطاقة|Sustainability and energy|Nachhaltigkeit und Energie|Durabilité et énergie",
 "Mevsimler ve İklim": "الفصول والمناخ|Seasons and climate|Jahreszeiten und Klima|Saisons et climat",
 "DNA ve Genetik Kod": "الحمض النووي والشفرة الوراثية|DNA and genetic code|DNA und genetischer Code|ADN et code génétique",
 "Basınç": "الضغط|Pressure|Druck|Pression",
 "Madde ve Endüstri": "المادة والصناعة|Matter and industry|Stoffe und Industrie|Matière et industrie",
 "Basit Makineler": "الآلات البسيطة|Simple machines|Einfache Maschinen|Machines simples",
 "Enerji Dönüşümleri ve Çevre Bilimi": "تحولات الطاقة والبيئة|Energy transfers and environment|Energieumwandlung und Umwelt|Transformations de l’énergie et environnement",
 "Elektrik Yükleri ve Elektrik Enerjisi": "الشحنات والطاقة الكهربائية|Charge and electrical energy|Ladung und elektrische Energie|Charges et énergie électriques",
 "Birlikte yaşamak": "العيش معًا|Living together|Zusammenleben|Vivre ensemble",
 "Evimiz dünya": "الأرض بيتنا|Earth, our home|Unser Zuhause Erde|La Terre, notre foyer",
 "Ortak mirasımız": "تراثنا المشترك|Shared heritage|Gemeinsames Erbe|Patrimoine commun",
 "Yaşayan demokrasimiz": "الديمقراطية في حياتنا|Democracy in action|Demokratie im Alltag|Démocratie au quotidien",
 "Hayatımızdaki ekonomi": "الاقتصاد في حياتنا|Economics in daily life|Wirtschaft im Alltag|Économie au quotidien",
 "Teknoloji ve sosyal bilimler": "التكنولوجيا والعلوم الاجتماعية|Technology and social sciences|Technik und Sozialwissenschaften|Technologie et sciences sociales",
 "Bir kahraman doğuyor": "ولادة بطل|A hero is born|Ein Held wird geboren|Naissance d’un héros",
 "Millî uyanış: bağımsızlık yolunda atılan adımlar": "الطريق إلى الاستقلال|Road to independence|Weg zur Unabhängigkeit|Vers l’indépendance",
 "Millî bir destan: ya istiklal ya ölüm!": "الاستقلال أو الموت|Independence or death|Unabhängigkeit oder Tod|L’indépendance ou la mort",
 "Atatürkçülük ve çağdaşlaşan türkiye": "مبادئ أتاتورك وتحديث تركيا|Atatürk and modern Türkiye|Atatürk und die moderne Türkei|Atatürk et la Turquie moderne",
 "Demokratikleşme çabaları": "التحول الديمقراطي|Democratisation|Demokratisierung|Démocratisation",
 "Atatürk dönemi türk dış politikası": "سياسة تركيا الخارجية في عهد أتاتورك|Foreign policy under Atatürk|Außenpolitik unter Atatürk|Politique étrangère sous Atatürk",
 "Atatürk’ün ölümü ve sonrası": "وفاة أتاتورك وما بعدها|After Atatürk’s death|Nach Atatürks Tod|Après la mort d’Atatürk",
 "Lıfe ın the neıghbourhood & cıty": "الحي والمدينة|Neighbourhood and city life|Wohnviertel und Stadt|Quartier et ville",
 "Lıfe ın the world": "الحياة في العالم|Life around the world|Leben auf der Welt|Vie dans le monde",
 "Lıfe ın nature": "الحياة في الطبيعة|Life in nature|Leben in der Natur|Vie dans la nature",
 "Lıfe ın the unıverse & future": "الكون والمستقبل|Universe and future|Weltall und Zukunft|Univers et avenir",
 "Lıfe ın the world & culture": "العالم والثقافة|World and culture|Welt und Kultur|Monde et culture",
 "Lıfe ın nature & global problems": "الطبيعة ومشكلات العالم|Nature and global issues|Natur und globale Probleme|Nature et enjeux mondiaux",
 "Ünite (Unit) 1: Appearance And Personality": "١ · المظهر والشخصية|1 · Appearance and personality|1 · Aussehen und Persönlichkeit|1 · Apparence et personnalité",
 "Ünite (Unit) 2: Sports": "٢ · الرياضة|2 · Sports|2 · Sport|2 · Sports",
 "Ünite (Unit) 3: Biographies": "٣ · السير الذاتية|3 · Biographies|3 · Biografien|3 · Biographies",
 "Ünite (Unit) 4: Wild Animals": "٤ · الحيوانات البرية|4 · Wild animals|4 · Wildtiere|4 · Animaux sauvages",
 "Ünite (Unit) 5: Television": "٥ · التلفاز|5 · Television|5 · Fernsehen|5 · Télévision",
 "Ünite (Unit) 6: Celebrations": "٦ · الاحتفالات|6 · Celebrations|6 · Feste|6 · Fêtes",
 "Ünite (Unit) 7: Dreams": "٧ · الأحلام|7 · Dreams|7 · Träume|7 · Rêves",
 "Ünite (Unit) 9: Environment": "٩ · البيئة|9 · Environment|9 · Umwelt|9 · Environnement",
 "Ünite (Unit) 1: Friendship": "١ · الصداقة|1 · Friendship|1 · Freundschaft|1 · Amitié",
 "Ünite (Unit) 2: Teen Life": "٢ · حياة المراهقين|2 · Teen life|2 · Jugend|2 · Adolescence",
 "Ünite (Unit) 3: In The Kitchen": "٣ · في المطبخ|3 · In the kitchen|3 · In der Küche|3 · En cuisine",
 "Ünite (Unit) 4: On The Phone": "٤ · على الهاتف|4 · On the phone|4 · Am Telefon|4 · Au téléphone",
 "Ünite (Unit) 5: The Internet": "٥ · الإنترنت|5 · Internet|5 · Internet|5 · Internet",
 "Ünite (Unit) 6: Adventures": "٦ · المغامرات|6 · Adventures|6 · Abenteuer|6 · Aventures",
 "Ünite (Unit) 8: Chores": "٨ · أعمال المنزل|8 · Chores|8 · Hausarbeit|8 · Tâches ménagères",
 "Ünite (Unit) 10: Natural Forces": "١٠ · قوى الطبيعة|10 · Natural forces|10 · Naturkräfte|10 · Forces de la nature",
 "Allah inancı": "الإيمان بالله|Belief in God|Glaube an Gott|Foi en Dieu",
 "NAMAZ": "الصلاة|Prayer|Gebet|Prière",
 "Kur’an-ı kerim": "القرآن الكريم|The Quran|Koran|Coran",
 "Peygamber kıssaları": "قصص الأنبياء|Stories of the prophets|Prophetengeschichten|Récits des prophètes",
 "Mimarimizde dinî motifler": "الزخارف الدينية في العمارة|Religion in architecture|Religion in der Architektur|Religion et architecture",
 "Peygamber ve ilahi kitap inancı": "الإيمان بالأنبياء والكتب|Prophets and holy books|Propheten und heilige Bücher|Prophètes et livres saints",
 "Ramazan ve oruç": "رمضان والصيام|Ramadan and fasting|Ramadan und Fasten|Ramadan et jeûne",
 "Ahlaki davranışlar": "السلوك الأخلاقي|Ethical behaviour|Ethisches Handeln|Conduite morale",
 "Peygamberliğinden önce hz. muhammed": "محمد قبل النبوة|Muhammad before prophethood|Mohammed vor seiner Berufung|Muhammad avant sa mission",
 "Kültürümüzdeki dinî motifler": "الرموز الدينية في ثقافتنا|Religion in our culture|Religion in unserer Kultur|Religion dans notre culture",
 "Melek ve ahiret inancı": "الإيمان بالملائكة والآخرة|Angels and afterlife|Engel und Jenseits|Anges et au-delà",
 "Hac, umre ve kurban": "الحج والعمرة والأضحية|Hajj, Umrah and sacrifice|Hadsch, Umra und Opferfest|Hajj, Omra et sacrifice",
 "İslam düşüncesinde yorumlar": "تفسيرات الفكر الإسلامي|Interpretations in Islam|Auslegungen im Islam|Interprétations de l’islam",
 "Peygamber olarak hz. muhammed": "النبي محمد|Prophet Muhammad|Prophet Mohammed|Le prophète Muhammad",
 "Yaşayan dünya dinleri": "أديان العالم|World religions|Weltreligionen|Religions du monde",
 "Kader inancı": "الإيمان بالقدر|Belief in destiny|Schicksalsglaube|Foi au destin",
 "Zekât ve sadaka": "الزكاة والصدقة|Zakat and charity|Zakat und Spenden|Zakat et aumône",
 "Din ve sosyal hayat": "الدين والمجتمع|Religion and society|Religion und Gesellschaft|Religion et société",
 "Kur’an ve insan": "القرآن والإنسان|Quran and humanity|Koran und Mensch|Coran et humanité",
 "Müslümanların bilim ve kültüre katkısı": "مساهمات المسلمين في العلم والثقافة|Muslim contributions to science and culture|Muslimische Beiträge zu Wissenschaft und Kultur|Contributions musulmanes aux sciences et à la culture",
 "Hareket ve zindelik": "الحركة واللياقة|Movement and fitness|Bewegung und Fitness|Mouvement et forme",
 "İş birlikli oyunlar": "الألعاب التعاونية|Cooperative games|Kooperationsspiele|Jeux coopératifs",
 "Hayalimdeki oyun": "لعبة أحلامي|My dream game|Mein Traumspiel|Mon jeu de rêve",
 "Hareketin estetiği ve ritmi": "جمال الحركة وإيقاعها|Beauty and rhythm of movement|Ästhetik und Rhythmus|Esthétique et rythme",
 "Daha hızlı, daha yükseğe, daha güçlü ve birlikte": "أسرع وأعلى وأقوى معًا|Faster, higher, stronger together|Schneller, höher, stärker zusammen|Plus vite, plus haut, plus fort ensemble",
 "Sağlıkla ilgili fiziksel uygunluk": "اللياقة والصحة|Fitness and health|Fitness und Gesundheit|Forme et santé",
 "Hedef oyunları": "ألعاب التصويب|Target games|Zielspiele|Jeux de précision",
 "Spor engel tanımaz": "الرياضة للجميع|Sport for all|Sport für alle|Sport pour tous",
 "Kültürel birikimlerimiz ve oyun": "تراثنا والألعاب|Heritage and games|Kulturerbe und Spiele|Patrimoine et jeux",
 "Hücum oyunları": "ألعاب الهجوم|Attacking games|Angriffsspiele|Jeux d’attaque",
 "Performansla ilgılı fızıksel uygunluk": "اللياقة والأداء|Fitness and performance|Fitness und Leistung|Forme et performance",
 "Fıle ve duvar oyunları": "ألعاب الشبكة والحائط|Net and wall games|Netz- und Wandspiele|Jeux de filet et de mur",
 "Açık alan ve macera etkınlıklerı": "الأنشطة والمغامرات الخارجية|Outdoor adventures|Abenteuer im Freien|Aventures en plein air",
 "Kültürel bırıkımlerımız ve oyun": "تراثنا والألعاب|Heritage and games|Kulturerbe und Spiele|Patrimoine et jeux",
 "Egzersıze katılım": "المشاركة في التمرين|Taking part in exercise|Bewegungstraining|Exercice physique",
 "Spor eğıtımı": "التدريب الرياضي|Sports training|Sporttraining|Entraînement sportif",
 "Turnuvaya katılım": "المشاركة في بطولة|Playing in a tournament|Turnierteilnahme|Participer à un tournoi",
 "Spor şenlığı": "مهرجان الرياضة|Sports festival|Sportfest|Fête du sport",
 "Teknoloji ve tasarım öğreniyorum": "التكنولوجيا والتصميم|Technology and design|Technik und Design|Technologie et conception",
 "Temel tasarım": "أسس التصميم|Basic design|Gestaltungsgrundlagen|Bases de la conception",
 "Tasarım odaklı süreç": "عملية التصميم|Design process|Entwurfsprozess|Processus de conception",
 "Bilgisayar destekli tasarım": "التصميم بالحاسوب|Computer-aided design|Computergestütztes Design|Conception assistée par ordinateur",
 "Mimari tasarım": "التصميم المعماري|Architectural design|Architekturplanung|Conception architecturale",
 "Doğadan tasarıma": "من الطبيعة إلى التصميم|Nature-inspired design|Natur als Vorbild|Design inspiré de la nature",
 "Bütünleşik öğrenme: steam": "التعلم المتكامل|STEAM learning|STEAM-Lernen|Apprentissage STEAM",
 "Enerjinin dönüşümü ve tasarım": "تحويل الطاقة والتصميم|Energy conversion and design|Energieumwandlung und Design|Conversion d’énergie et conception",
 "Öğrenme alanı A: TEKNOLOJİ VE TASARIMIN TEMELLERİ": "أ · أسس التقنية والتصميم|A · Technology and design basics|A · Technik und Gestaltung|A · Bases du design et de la technologie",
 "Öğrenme alanı B: TASARIM SÜRECİ VE TANITIM": "ب · التصميم والعرض|B · Design and presentation|B · Entwurf und Präsentation|B · Conception et présentation",
 "Öğrenme alanı C: YAPILI ÇEVRE VE ÜRÜN": "ج · البناء والمنتجات|C · Buildings and products|C · Bauwerke und Produkte|C · Constructions et produits",
 "Öğrenme alanı D: TASARIM VE TEKNOLOJİK ÇÖZÜM": "د · الحلول التقنية|D · Technical solutions|D · Technische Lösungen|D · Solutions techniques",
 "Bılışım teknolojılerının hayatımızdakı yerı": "تكنولوجيا المعلومات في حياتنا|IT in our lives|Informatik im Alltag|Informatique au quotidien",
 "Dijital ürün tasarımı ve geliştirme": "تصميم المنتجات الرقمية|Digital product design|Digitale Produktgestaltung|Conception de produits numériques",
 "Bilgisayar ağları ve iletişim": "شبكات الحاسوب والاتصالات|Networks and communication|Netzwerke und Kommunikation|Réseaux et communication",
 "Bilişim etiği ve siber güvenlik": "الأخلاقيات والأمن الرقمي|Digital ethics and security|Digitale Ethik und Sicherheit|Éthique et sécurité numériques",
 "Yapay zekâ": "الذكاء الاصطناعي|Artificial intelligence|Künstliche Intelligenz|Intelligence artificielle",
 "Yazılım tasarımı ve programlama": "تصميم البرامج والبرمجة|Software design and programming|Softwaredesign und Programmierung|Conception de logiciels et programmation",
 "Genel Müzik Eğitimi": "التربية الموسيقية|Music education|Musikunterricht|Éducation musicale",
 "Bağlama": "الباغلاما|Bağlama|Bağlama|Baglama",
 "Gitar": "الغيتار|Guitar|Gitarre|Guitare",
 "Keman": "الكمان|Violin|Geige|Violon",
 "Piyano": "البيانو|Piano|Klavier|Piano",
 "Ud": "العود|Oud|Oud|Oud",
 "Türk Halk Müziği Koro": "جوقة الموسيقى التركية الشعبية|Turkish folk choir|Türkischer Volksmusikchor|Chœur de musique populaire turque",
 "Drama": "المسرح|Drama|Theater|Théâtre",
 "Geleneksel Oyunlar": "الألعاب التقليدية|Traditional games|Traditionelle Spiele|Jeux traditionnels",
 "Satranç": "الشطرنج|Chess|Schach|Échecs",
 "Zekâ Oyunları": "ألعاب التفكير|Logic games|Denkspiele|Jeux de logique",
 "ABAZACA · Tanışalım": "الأباظية · لنتعارف|Abaza · Introductions|Abasinisch · Kennenlernen|Abaza · Présentations",
 "ABAZACA · Sayalım": "الأباظية · لنعدّ|Abaza · Counting|Abasinisch · Zählen|Abaza · Compter",
 "ABAZACA · Renkler": "الأباظية · الألوان|Abaza · Colours|Abasinisch · Farben|Abaza · Couleurs",
 "ABAZACA · Çiftlik hayvanları": "الأباظية · حيوانات المزرعة|Abaza · Farm animals|Abasinisch · Bauernhoftiere|Abaza · Animaux de la ferme",
 "ABAZACA · AİLEM": "الأباظية · أسرتي|Abaza · My family|Abasinisch · Meine Familie|Abaza · Ma famille",
 "ABAZACA · Mevsimler": "الأباظية · الفصول|Abaza · Seasons|Abasinisch · Jahreszeiten|Abaza · Saisons",
 "ABAZACA · Yabani hayvanlar": "الأباظية · الحيوانات البرية|Abaza · Wild animals|Abasinisch · Wildtiere|Abaza · Animaux sauvages",
 "ABAZACA · Şehrim": "الأباظية · مدينتي|Abaza · My city|Abasinisch · Meine Stadt|Abaza · Ma ville",
 "ABAZACA · Bir günüm": "الأباظية · يومي|Abaza · My day|Abasinisch · Mein Tag|Abaza · Ma journée",
 "ABAZACA · Kıyafetlerim": "الأباظية · ملابسي|Abaza · My clothes|Abasinisch · Meine Kleidung|Abaza · Mes vêtements",
 "ABAZACA · Yiyecekler": "الأباظية · الطعام|Abaza · Food|Abasinisch · Essen|Abaza · Alimentation",
 "ABAZACA · ÜLKEM": "الأباظية · بلدي|Abaza · My country|Abasinisch · Mein Land|Abaza · Mon pays",
 "ABAZACA · Görünüş ve kişilik": "الأباظية · المظهر والشخصية|Abaza · Appearance and personality|Abasinisch · Aussehen und Persönlichkeit|Abaza · Apparence et personnalité",
 "ABAZACA · Biyografiler": "الأباظية · السير الذاتية|Abaza · Biographies|Abasinisch · Biografien|Abaza · Biographies",
 "ABAZACA · Sağlığım": "الأباظية · صحتي|Abaza · My health|Abasinisch · Meine Gesundheit|Abaza · Ma santé",
 "ADİGECE · EVİM": "الأديغية · منزلي|Adyghe · My home|Adygeisch · Mein Zuhause|Adygué · Ma maison",
 "ADİGECE · Okulum": "الأديغية · مدرستي|Adyghe · My school|Adygeisch · Meine Schule|Adygué · Mon école",
 "ADİGECE · Şehrim": "الأديغية · مدينتي|Adyghe · My city|Adygeisch · Meine Stadt|Adygué · Ma ville",
 "ADİGECE · ÜLKEM": "الأديغية · بلدي|Adyghe · My country|Adygeisch · Mein Land|Adygué · Mon pays",
 "ARNAVUTÇA · Ben ve sen (unë dhe tı)": "الألبانية · أنا وأنت|Albanian · You and me|Albanisch · Du und ich|Albanais · Toi et moi",
 "ARNAVUTÇA · Ben ve sen": "الألبانية · أنا وأنت|Albanian · You and me|Albanisch · Du und ich|Albanais · Toi et moi",
 "ARNAVUTÇA · Ben buyum": "الألبانية · هذا أنا|Albanian · This is me|Albanisch · Das bin ich|Albanais · C’est moi",
 "ARNAVUTÇA · Okulum": "الألبانية · مدرستي|Albanian · My school|Albanisch · Meine Schule|Albanais · Mon école",
 "ARNAVUTÇA · Hobılerım": "الألبانية · هواياتي|Albanian · My hobbies|Albanisch · Meine Hobbys|Albanais · Mes loisirs",
 "ARNAVUTÇA · EVIM": "الألبانية · منزلي|Albanian · My home|Albanisch · Mein Zuhause|Albanais · Ma maison",
 "ARNAVUTÇA · Mevsımler ve hava durumu": "الألبانية · الفصول والطقس|Albanian · Seasons and weather|Albanisch · Jahreszeiten und Wetter|Albanais · Saisons et météo",
 "ARNAVUTÇA · GÜNÜM": "الألبانية · يومي|Albanian · My day|Albanisch · Mein Tag|Albanais · Ma journée",
 "ARNAVUTÇA · Arkadaşlarım": "الألبانية · أصدقائي|Albanian · My friends|Albanisch · Meine Freunde|Albanais · Mes amis",
 "ARNAVUTÇA · Sorumluluklarım": "الألبانية · مسؤولياتي|Albanian · My responsibilities|Albanisch · Meine Aufgaben|Albanais · Mes responsabilités",
 "ARNAVUTÇA · Hafta sonum": "الألبانية · عطلة نهاية الأسبوع|Albanian · My weekend|Albanisch · Mein Wochenende|Albanais · Mon week-end",
 "ARNAVUTÇA · Okulumdakı kurallar": "الألبانية · قواعد المدرسة|Albanian · School rules|Albanisch · Schulregeln|Albanais · Règles de l’école",
 "ARNAVUTÇA · Alışverışe gıdıyorum": "الألبانية · التسوق|Albanian · Shopping|Albanisch · Einkaufen|Albanais · Courses",
 "ARNAVUTÇA · Medya ve iletışım": "الألبانية · الإعلام والاتصال|Albanian · Media and communication|Albanisch · Medien und Kommunikation|Albanais · Médias et communication",
 "ARNAVUTÇA · Gelecek planlarım": "الألبانية · خططي المستقبلية|Albanian · My future plans|Albanisch · Zukunftspläne|Albanais · Mes projets",
 "BOŞNAKÇA · Ben ve ailem": "البوسنية · أنا وأسرتي|Bosnian · My family and me|Bosnisch · Meine Familie und ich|Bosnien · Ma famille et moi",
 "BOŞNAKÇA · Ben buyum": "البوسنية · هذا أنا|Bosnian · This is me|Bosnisch · Das bin ich|Bosnien · C’est moi",
 "BOŞNAKÇA · Okulum": "البوسنية · مدرستي|Bosnian · My school|Bosnisch · Meine Schule|Bosnien · Mon école",
 "BOŞNAKÇA · Benim şehrim": "البوسنية · مدينتي|Bosnian · My city|Bosnisch · Meine Stadt|Bosnien · Ma ville",
 "BOŞNAKÇA · Hobilerim": "البوسنية · هواياتي|Bosnian · My hobbies|Bosnisch · Meine Hobbys|Bosnien · Mes loisirs",
 "BOŞNAKÇA · EVİM": "البوسنية · منزلي|Bosnian · My home|Bosnisch · Mein Zuhause|Bosnien · Ma maison",
 "BOŞNAKÇA · Mevsimlere göre yaşam": "البوسنية · الحياة عبر الفصول|Bosnian · Life in each season|Bosnisch · Leben mit den Jahreszeiten|Bosnien · Vie au fil des saisons",
 "BOŞNAKÇA · Günlük yaşamım": "البوسنية · حياتي اليومية|Bosnian · My daily life|Bosnisch · Mein Alltag|Bosnien · Mon quotidien",
 "BOŞNAKÇA · Arkadaşlarım": "البوسنية · أصدقائي|Bosnian · My friends|Bosnisch · Meine Freunde|Bosnien · Mes amis",
 "BOŞNAKÇA · Evimdeki kurallar": "البوسنية · قواعد المنزل|Bosnian · House rules|Bosnisch · Hausregeln|Bosnien · Règles de la maison",
 "BOŞNAKÇA · Seyahat": "البوسنية · السفر|Bosnian · Travel|Bosnisch · Reisen|Bosnien · Voyages",
 "BOŞNAKÇA · Hafta sonum": "البوسنية · عطلة نهاية الأسبوع|Bosnian · My weekend|Bosnisch · Mein Wochenende|Bosnien · Mon week-end",
 "BOŞNAKÇA · Okuldaki kurallar": "البوسنية · قواعد المدرسة|Bosnian · School rules|Bosnisch · Schulregeln|Bosnien · Règles de l’école",
 "BOŞNAKÇA · Alışverişe gidiyorum": "البوسنية · التسوق|Bosnian · Shopping|Bosnisch · Einkaufen|Bosnien · Courses",
 "BOŞNAKÇA · Medya ve iletişim": "البوسنية · الإعلام والاتصال|Bosnian · Media and communication|Bosnisch · Medien und Kommunikation|Bosnien · Médias et communication",
 "BOŞNAKÇA · Gelecek planlarım": "البوسنية · خططي المستقبلية|Bosnian · My future plans|Bosnisch · Zukunftspläne|Bosnien · Mes projets",
 "GÜRCÜCE · Benim Bir Haftam": "الجورجية · أسبوعي|Georgian · My week|Georgisch · Meine Woche|Géorgien · Ma semaine",
 "GÜRCÜCE · Sağlığım": "الجورجية · صحتي|Georgian · My health|Georgisch · Meine Gesundheit|Géorgien · Ma santé",
 "GÜRCÜCE · Planlarım ve Hayallerim": "الجورجية · خططي وأحلامي|Georgian · Plans and dreams|Georgisch · Pläne und Träume|Géorgien · Projets et rêves",
 "GÜRCÜCE · Gürcüceyle Dünyaya Açılmak": "الجورجية · الجورجية والعالم|Georgian · Georgian and the world|Georgisch · Georgisch und die Welt|Géorgien · Le géorgien et le monde",
 "KURMANCCA · Merhaba, başlıyoruz (sılav, em dest pê dıkın)": "الكرمانجية · مرحبًا، لنبدأ|Kurmanji · Hello, let’s start|Kurmandschi · Hallo, los geht’s|Kourmandji · Bonjour, commençons",
 "KURMANCCA · Okulum ve çevrem (xwendıngeh û jîngeha mın)": "الكرمانجية · مدرستي ومحيطي|Kurmanji · My school and surroundings|Kurmandschi · Schule und Umgebung|Kourmandji · École et quartier",
 "KURMANCCA · Bedenım ve sağlığım (laş û tendurıstîya mın)": "الكرمانجية · جسمي وصحتي|Kurmanji · My body and health|Kurmandschi · Körper und Gesundheit|Kourmandji · Corps et santé",
 "KURMANCCA · Yurdum ve dünyam (welat û cîhana mın)": "الكرمانجية · وطني وعالمي|Kurmanji · My country and world|Kurmandschi · Land und Welt|Kourmandji · Pays et monde",
 "LAZCA · Okulda ilk günüm": "اللازية · أول يوم دراسي|Laz · First day at school|Lasisch · Erster Schultag|Laze · Premier jour d’école",
 "LAZCA · AILEM": "اللازية · أسرتي|Laz · My family|Lasisch · Meine Familie|Laze · Ma famille",
 "LAZCA · Okulum": "اللازية · مدرستي|Laz · My school|Lasisch · Meine Schule|Laze · Mon école",
 "LAZCA · Günlük hayatım": "اللازية · حياتي اليومية|Laz · My daily life|Lasisch · Mein Alltag|Laze · Mon quotidien",
 "LAZCA · Vücudum": "اللازية · جسمي|Laz · My body|Lasisch · Mein Körper|Laze · Mon corps",
 "LAZCA · Ailem ve evim": "اللازية · أسرتي ومنزلي|Laz · Family and home|Lasisch · Familie und Zuhause|Laze · Famille et maison",
 "LAZCA · Bugün hava nasıl?": "اللازية · كيف الطقس اليوم؟|Laz · Today’s weather|Lasisch · Wetter heute|Laze · Météo du jour",
 "LAZCA · Köy yaşamı ve kültürüm": "اللازية · القرية والثقافة|Laz · Village and culture|Lasisch · Dorf und Kultur|Laze · Village et culture",
 "LAZCA · Hayat hikâyem": "اللازية · قصة حياتي|Laz · My life story|Lasisch · Meine Lebensgeschichte|Laze · Histoire de ma vie",
 "LAZCA · Sofram ve tatlar": "اللازية · الأطعمة والنكهات|Laz · Food and flavours|Lasisch · Essen und Geschmack|Laze · Plats et saveurs",
 "LAZCA · Şehrim ve çevrem": "اللازية · مدينتي ومحيطي|Laz · My city and surroundings|Lasisch · Stadt und Umgebung|Laze · Ville et environs",
 "LAZCA · Hayvanları tanıyorum": "اللازية · التعرف على الحيوانات|Laz · Animals|Lasisch · Tiere|Laze · Animaux",
 "LAZCA · Gelenekler, kutlamalar ve kültürel yaşam": "اللازية · التقاليد والأعياد|Laz · Traditions and festivals|Lasisch · Traditionen und Feste|Laze · Traditions et fêtes",
 "LAZCA · Nereye gideceğiz?": "اللازية · إلى أين نذهب؟|Laz · Where shall we go?|Lasisch · Wohin gehen wir?|Laze · Où allons-nous ?",
 "LAZCA · Spor ve aktif yaşam": "اللازية · الرياضة والنشاط|Laz · Sport and activity|Lasisch · Sport und Bewegung|Laze · Sport et activité",
 "LAZCA · Çevre ve sürdürülebilir yaşam": "اللازية · البيئة والاستدامة|Laz · Sustainable living|Lasisch · Nachhaltiges Leben|Laze · Vie durable",
 "ZAZACA · Okulum": "الزازاكية · مدرستي|Zazaki · My school|Zazaisch · Meine Schule|Zazaki · Mon école",
 "ZAZACA · EVİM": "الزازاكية · منزلي|Zazaki · My home|Zazaisch · Mein Zuhause|Zazaki · Ma maison",
 "ZAZACA · Mevsim ve takvim": "الزازاكية · الفصول والتقويم|Zazaki · Seasons and calendar|Zazaisch · Jahreszeiten und Kalender|Zazaki · Saisons et calendrier",
 "ZAZACA · Beden ve sağlık": "الزازاكية · جسمي وصحتي|Zazaki · My body and health|Zazaisch · Körper und Gesundheit|Zazaki · Corps et santé",
 "ZAZACA · Yaşamım": "الزازاكية · حياتي|Zazaki · My life|Zazaisch · Mein Leben|Zazaki · Ma vie",
 "ZAZACA · Yiyecek ve içecekler": "الزازاكية · المأكولات والمشروبات|Zazaki · Food and drinks|Zazaisch · Essen und Trinken|Zazaki · Aliments et boissons",
 "ZAZACA · İnsan ve doğa": "الزازاكية · الإنسان والطبيعة|Zazaki · People and nature|Zazaisch · Mensch und Natur|Zazaki · Humains et nature",
 "ZAZACA · Trafik ve seyahat": "الزازاكية · المرور والسفر|Zazaki · Transport and travel|Zazaisch · Verkehr und Reisen|Zazaki · Transports et voyages",
 "ZAZACA · Şehrim": "الزازاكية · مدينتي|Zazaki · My city|Zazaisch · Meine Stadt|Zazaki · Ma ville",
 "ZAZACA · Oyun ve hayal": "الزازاكية · اللعب والخيال|Zazaki · Play and imagination|Zazaisch · Spiel und Fantasie|Zazaki · Jeu et imagination",
 "ZAZACA · Kitapların dünyası": "الزازاكية · عالم الكتب|Zazaki · World of books|Zazaisch · Bücherwelt|Zazaki · Monde des livres",
 "ZAZACA · Yaşam ve spor": "الزازاكية · الحياة والرياضة|Zazaki · Life and sport|Zazaisch · Leben und Sport|Zazaki · Vie et sport",
 "ZAZACA · Folklorumuz": "الزازاكية · تراثنا الشعبي|Zazaki · Our folklore|Zazaisch · Unsere Folklore|Zazaki · Notre folklore",
 "ZAZACA · Yaşam ve teknoloji": "الزازاكية · الحياة والتقنية|Zazaki · Life and technology|Zazaisch · Leben und Technik|Zazaki · Vie et technologie",
 "ZAZACA · Medya ve yayın": "الزازاكية · الإعلام والنشر|Zazaki · Media and publishing|Zazaisch · Medien und Verlage|Zazaki · Médias et édition",
 "ZAZACA · Dünyamız": "الزازاكية · عالمنا|Zazaki · Our world|Zazaisch · Unsere Welt|Zazaki · Notre monde",
 "İngilizce örnek etkinlik": "نشاط اللغة الإنجليزية|English activity|Englischübung|Exercice d’anglais",
 "Rehberlik etkinliği": "نشاط إرشادي|Guidance activity|Orientierungsübung|Exercice d’orientation",
 "“Şehrimiz…”": "مدينتنا|Our city|Unsere Stadt|Notre ville",
 "Gen": "الجين|Gene|Gen|Gène",
 "Fiziksel değişim": "تغيّر فيزيائي|Physical change|Physikalische Veränderung|Transformation physique",
 "Kaldıraç": "الرافعة|Lever|Hebel|Levier",
 "Katı basıncı": "ضغط الأجسام الصلبة|Pressure from solids|Druck von Festkörpern|Pression des solides",
 "Fotosentez": "البناء الضوئي|Photosynthesis|Fotosynthese|Photosynthèse",
 "Elektrik yükü": "الشحنة الكهربائية|Electric charge|Elektrische Ladung|Charge électrique",
 "Eksen eğikliği": "ميل المحور|Axial tilt|Achsenneigung|Inclinaison de l’axe"
}
export function courseName(s,lang){
 if(lang==='tr')return s
 const local=Object.hasOwn(courseNames,s)&&courseNames[s]
 return local?local.split('|')[['ar','en','de','fr'].indexOf(lang)]:translate(s,lang)
}
// Static exercise sets share examples across several grades and topics.
const explanations={
 "“Elif yağmur başlayınca şemsiyesini açtı.” cümlesinde olayın nedeni yağmurdur.": [
  [
   "To understand a text, find out who did what. Then ask why.",
   "Elif opened her umbrella when it started to rain.",
   "Why did Elif open her umbrella?"
  ],
  [
   "Finde im Text heraus, wer was getan hat. Frage dann nach dem Grund.",
   "Als es regnete, öffnete Elif ihren Regenschirm.",
   "Warum öffnete Elif ihren Schirm?"
  ],
  [
   "Pour comprendre un texte, cherche qui fait quoi, puis demande-toi pourquoi.",
   "Elif a ouvert son parapluie quand il a commencé à pleuvoir.",
   "Pourquoi Elif a-t-elle ouvert son parapluie ?"
  ]
 ],
 "Bir sayıya üç ekleyince sekiz oluyorsa sayı beştir.": [
  [
   "In algebra a letter can stand for an unknown number.",
   "If you add three to a number and get eight, the number is five.",
   "Twice a number is fourteen. What is the number?"
  ],
  [
   "In der Algebra kann ein Buchstabe für eine unbekannte Zahl stehen.",
   "Eine Zahl plus drei ergibt acht. Die Zahl ist fünf.",
   "Das Doppelte einer Zahl ist vierzehn. Wie heißt die Zahl?"
  ],
  [
   "En algèbre, une lettre peut représenter un nombre inconnu.",
   "Si on ajoute trois à un nombre et qu’on obtient huit, ce nombre est cinq.",
   "Le double d’un nombre est quatorze. Quel est ce nombre ?"
  ]
 ],
 "24 sayısı iki onluk ve dört birlikten oluşur.": [
  [
   "In a two-digit number the left digit shows tens and the right digit shows ones.",
   "24 has two tens and four ones.",
   "How many tens are in 35?"
  ],
  [
   "Bei zweistelligen Zahlen stehen die Zehner links und die Einer rechts.",
   "24 hat zwei Zehner und vier Einer.",
   "Wie viele Zehner hat 35?"
  ],
  [
   "Dans un nombre à deux chiffres, les dizaines sont à gauche et les unités à droite.",
   "24 a deux dizaines et quatre unités.",
   "Combien de dizaines y a-t-il dans 35 ?"
  ]
 ],
 "Üç kutunun her birinde dört top varsa toplam 12 top vardır.": [
  [
   "Multiplication counts equal groups.",
   "Three boxes with four balls each hold twelve balls.",
   "How many balls are in four boxes with five balls each?"
  ],
  [
   "Mit der Multiplikation zählst du gleich große Gruppen.",
   "Drei Kisten mit je vier Bällen enthalten zusammen zwölf Bälle.",
   "Wie viele Bälle sind in vier Kisten mit je fünf Bällen?"
  ],
  [
   "La multiplication permet de compter des groupes égaux.",
   "Trois boîtes de quatre balles contiennent douze balles en tout.",
   "Combien de balles y a-t-il dans quatre boîtes de cinq balles ?"
  ]
 ],
 "On iki elmayı dört kişiye paylaştırırsan herkese üç elma düşer.": [
  [
   "Division helps us share equally.",
   "Share twelve apples equally among four people. Each gets three.",
   "How would you share sixteen apples among four people?"
  ],
  [
   "Beim Dividieren teilen wir gleichmäßig auf.",
   "Verteile zwölf Äpfel auf vier Personen. Jede bekommt drei.",
   "Wie verteilst du sechzehn Äpfel auf vier Personen?"
  ],
  [
   "La division aide à faire des parts égales.",
   "Si quatre personnes se partagent douze pommes, chacune en reçoit trois.",
   "Comment partager seize pommes entre quatre personnes ?"
  ]
 ],
 "Evde veya okulda bu konuyla ilgili bir olay düşün.": [
  [
   "Explain the idea in your own words. Connect it to daily life.",
   "Think of something related that happened at home or at school.",
   "What example would you give a friend?"
  ],
  [
   "Erkläre den Begriff mit eigenen Worten und verbinde ihn mit deinem Alltag.",
   "Denk an etwas dazu, das zu Hause oder in der Schule passiert ist.",
   "Welches Beispiel würdest du einem Freund geben?"
  ],
  [
   "Explique cette idée avec tes mots et relie-la à la vie quotidienne.",
   "Pense à un événement lié au sujet à la maison ou à l’école.",
   "Quel exemple donnerais-tu à un ami ?"
  ]
 ],
 "Bir gölgenin boyunun değiştiğini fark etmek gözlemdir.": [
  [
   "An observation tells what you notice. An explanation tells why.",
   "Noticing a shadow change length is an observation.",
   "What change can you observe here?"
  ],
  [
   "Eine Beobachtung beschreibt, was du bemerkst. Eine Erklärung nennt den Grund.",
   "Du bemerkst, dass ein Schatten länger wird. Das ist eine Beobachtung.",
   "Welche Veränderung kannst du hier beobachten?"
  ],
  [
   "Une observation décrit ce que tu remarques. Une explication en donne la raison.",
   "Remarquer que la longueur d’une ombre change est une observation.",
   "Quel changement peux-tu observer ici ?"
  ]
 ],
 "İngilizcede sabahları “Good morning” diyebilirsin.": [
  [
   "Pick a greeting that fits the time of day.",
   "In the morning you can say “Good morning”.",
   "How would you greet a friend in English in the morning?"
  ],
  [
   "Wähle einen Gruß, der zur Tageszeit passt.",
   "Morgens sagst du auf Englisch „Good morning“.",
   "Wie begrüßt du morgens einen Freund auf Englisch?"
  ],
  [
   "Choisis une salutation adaptée au moment de la journée.",
   "Le matin, tu peux dire « Good morning » en anglais.",
   "Comment saluer un ami en anglais le matin ?"
  ]
 ],
 "Bir afişte büyük ve koyu harfler başlığı öne çıkarabilir.": [
  [
   "Describe the shape, colour and purpose of a design separately.",
   "Large, bold letters help a poster title stand out.",
   "What detail would you change to show the main idea?"
  ],
  [
   "Beschreibe Form, Farbe und Zweck eines Entwurfs einzeln.",
   "Große, dicke Buchstaben heben die Überschrift auf einem Plakat hervor.",
   "Was würdest du ändern, um die Hauptidee zu zeigen?"
  ],
  [
   "Décris séparément la forme, la couleur et le but d’un dessin.",
   "De grandes lettres épaisses font ressortir le titre d’une affiche.",
   "Quel détail changerais-tu pour faire ressortir l’idée principale ?"
  ]
 ],
 "Önce iki yavaş, sonra iki hızlı vuruş hayal et. Sırayı koruyarak tekrarla.": [
  [
   "Break a movement or rhythm into small parts to learn it.",
   "Imagine two slow beats followed by two fast ones. Repeat in that order.",
   "How would you describe this sequence to a friend?"
  ],
  [
   "Teile eine Bewegung oder einen Rhythmus zum Üben in kleine Abschnitte.",
   "Stell dir zwei langsame und dann zwei schnelle Schläge vor. Wiederhole die Folge.",
   "Wie würdest du diese Reihenfolge einem Freund erklären?"
  ],
  [
   "Pour apprendre un mouvement ou un rythme, divise-le en petites parties.",
   "Imagine deux coups lents puis deux coups rapides. Répète dans cet ordre.",
   "Comment expliquer cette suite à un ami ?"
  ]
 ],
 "Üçün dördüncü kuvveti, dört tane üçün çarpımıdır. Sonuç seksen birdir.": [
  [
   "A positive whole-number exponent tells how many times the base is used as a factor.",
   "Three to the fourth power is 3 × 3 × 3 × 3, which is 81.",
   "How do you write two to the third power as a product?"
  ],
  [
   "Ein positiver ganzzahliger Exponent zeigt, wie oft die Basis als Faktor vorkommt.",
   "Drei hoch vier ist 3 × 3 × 3 × 3, also 81.",
   "Wie schreibst du zwei hoch drei als Produkt?"
  ],
  [
   "Un exposant entier positif indique combien de fois la base apparaît comme facteur.",
   "Trois puissance quatre vaut 3 × 3 × 3 × 3, soit 81.",
   "Comment écrire deux puissance trois sous forme de produit ?"
  ]
 ],
 "Yedinin pozitif bölenleri sadece bir ve yedidir.": [
  [
   "A prime number is a whole number greater than one with exactly two positive divisors.",
   "The only positive divisors of seven are one and seven.",
   "Why is nine not prime?"
  ],
  [
   "Eine Primzahl ist eine natürliche Zahl größer als eins mit genau zwei positiven Teilern.",
   "Sieben hat nur die positiven Teiler eins und sieben.",
   "Warum ist neun keine Primzahl?"
  ],
  [
   "Un nombre premier est un entier supérieur à un qui a exactement deux diviseurs positifs.",
   "Les seuls diviseurs positifs de sept sont un et sept.",
   "Pourquoi neuf n’est-il pas premier ?"
  ]
 ],
 "Bu konuyla ilgili iki farklı durumu karşılaştır. Ortak yönlerini bul.": [
  [
   "Explain the idea in your own words and relate it to daily life.",
   "Compare two situations related to this topic. What do they share?",
   "What example would you give a friend?"
  ],
  [
   "Erkläre den Begriff mit eigenen Worten und verbinde ihn mit deinem Alltag.",
   "Vergleiche zwei Situationen zu diesem Thema. Was haben sie gemeinsam?",
   "Welches Beispiel würdest du einem Freund geben?"
  ],
  [
   "Explique l’idée avec tes propres mots et relie-la à ta vie quotidienne.",
   "Compare deux situations liées au sujet. Qu’ont-elles en commun ?",
   "Quel exemple donnerais-tu à un ami ?"
  ]
 ],
 "Üç kere beş on beş eder. Üç ve beş on beşin bölenleridir.": [
  [
   "A positive divisor divides a number without a remainder.",
   "3 × 5 = 15. Both 3 and 5 divide 15.",
   "How can you find all the positive divisors of 20?"
  ],
  [
   "Ein positiver Teiler teilt eine Zahl ohne Rest.",
   "3 × 5 = 15. Also sind 3 und 5 Teiler von 15.",
   "Wie findest du alle positiven Teiler von 20?"
  ],
  [
   "Un diviseur positif divise un nombre sans reste.",
   "3 × 5 = 15. Donc 3 et 5 divisent 15.",
   "Comment trouver les diviseurs positifs de 20 ?"
  ]
 ],
 "İki mavi ve bir sarı eş top arasından rastgele mavi seçme olasılığı üçte ikidir.": [
  [
   "For equally likely outcomes, divide the number of favourable outcomes by the total number of outcomes.",
   "Of three identical-sized balls, two are blue and one yellow. The chance of picking blue at random is two thirds.",
   "What is the chance of picking yellow?"
  ],
  [
   "Bei gleich wahrscheinlichen Ergebnissen teilst du die Zahl der günstigen durch die Zahl aller Ergebnisse.",
   "Von drei gleich großen Kugeln sind zwei blau und eine gelb. Beim zufälligen Ziehen beträgt die Wahrscheinlichkeit für Blau zwei Drittel.",
   "Wie wahrscheinlich ist Gelb?"
  ],
  [
   "Si les issues ont la même chance de se produire, divise le nombre de cas favorables par le nombre total de cas.",
   "Parmi trois boules de même taille, deux sont bleues et une jaune. La probabilité de tirer une bleue au hasard est de deux tiers.",
   "Quelle est la probabilité de tirer la jaune ?"
  ]
 ],
 "DNA’yı bir yemek kitabına, geni o kitaptaki bir tarife benzetebilirsin.": [
  [
   "A gene is a section of DNA with instructions for a specific function. DNA can contain many genes.",
   "Imagine DNA as a cookbook and a gene as a recipe.",
   "If one recipe changes, does every recipe in the book change?"
  ],
  [
   "Ein Gen ist ein Abschnitt der DNA mit Informationen für eine bestimmte Funktion. Die DNA kann viele Gene enthalten.",
   "Stell dir die DNA als Kochbuch vor und ein Gen als Rezept.",
   "Wenn sich ein Rezept ändert, ändern sich dann alle Rezepte?"
  ],
  [
   "Un gène est une partie de l’ADN qui porte des instructions précises. L’ADN peut contenir beaucoup de gènes.",
   "Imagine que l’ADN est un livre de cuisine et le gène une recette.",
   "Si une recette change, est-ce que toutes les recettes changent ?"
  ]
 ],
 "Aynı kişi iki ayak üzerinde durunca ağırlığı daha geniş bir alana yayılır.": [
  [
   "Divide the force perpendicular to a surface by the contact area to find pressure. With the same force, a larger area means less pressure.",
   "Standing on two feet spreads your weight over a larger area.",
   "Why do wide shoes help on snow?"
  ],
  [
   "Druck ist die senkrechte Kraft geteilt durch die Kontaktfläche. Bei gleicher Kraft sinkt der Druck mit größerer Fläche.",
   "Auf zwei Füßen verteilt sich dein Gewicht auf eine größere Fläche.",
   "Warum helfen breite Schuhe im Schnee?"
  ],
  [
   "La pression est la force perpendiculaire divisée par l’aire de contact. À force égale, une grande surface réduit la pression.",
   "Sur deux pieds, ton poids se répartit sur une plus grande surface.",
   "Pourquoi des chaussures larges aident-elles sur la neige ?"
  ]
 ],
 "Buz eriyince sıvı su olur. İkisinde de aynı su molekülleri bulunur.": [
  [
   "A physical change can alter shape or state without making a new substance.",
   "Melting ice becomes liquid water. Both contain the same water molecules.",
   "Why is folding paper in half a physical change?"
  ],
  [
   "Bei einer physikalischen Veränderung können sich Form oder Zustand ändern. Es entsteht kein neuer Stoff.",
   "Eis schmilzt zu Wasser. Beide enthalten die gleichen Wassermoleküle.",
   "Warum ist das Falten von Papier eine physikalische Veränderung?"
  ],
  [
   "Un changement physique modifie la forme ou l’état sans créer une nouvelle substance.",
   "La glace fond en eau liquide. Les deux contiennent les mêmes molécules d’eau.",
   "Pourquoi plier une feuille en deux est-il un changement physique ?"
  ]
 ],
 "Kapının kolu menteşeden uzaktadır. Kapıyı buradan itmek daha kolaydır.": [
  [
   "A lever turns about a fixed point. For the same load, pushing at right angles farther from that point takes less force.",
   "A door handle is far from the hinges. It is easier to push there.",
   "Why is it harder to push near the hinges?"
  ],
  [
   "Ein Hebel dreht sich um einen festen Punkt. Bei gleicher Last brauchst du weniger Kraft, wenn du weiter außen senkrecht drückst.",
   "Der Türgriff liegt weit von den Scharnieren entfernt. Dort lässt sich die Tür leicht aufdrücken.",
   "Warum ist es nahe an den Scharnieren schwieriger?"
  ],
  [
   "Un levier tourne autour d’un point fixe. Pour une même charge, pousser perpendiculairement plus loin du pivot demande moins de force.",
   "La poignée est loin des charnières. La porte s’ouvre plus facilement à cet endroit.",
   "Pourquoi est-il plus difficile de pousser près des charnières ?"
  ]
 ],
 "Güneş alan bir yaprakta ışık enerjisi besinde depolanan kimyasal enerjiye dönüşür.": [
  [
   "Green plants use light to make food from water and carbon dioxide. They release oxygen.",
   "A leaf turns light energy into chemical energy stored in food.",
   "What happens to photosynthesis without light?"
  ],
  [
   "Grüne Pflanzen stellen mit Licht aus Wasser und Kohlendioxid Zucker her. Dabei geben sie Sauerstoff ab.",
   "Das Blatt wandelt Lichtenergie in chemische Energie um, die im Zucker gespeichert ist.",
   "Was passiert mit der Fotosynthese ohne Licht?"
  ],
  [
   "Les plantes vertes utilisent la lumière pour fabriquer du sucre à partir d’eau et de dioxyde de carbone. Elles libèrent de l’oxygène.",
   "Une feuille transforme la lumière en énergie chimique stockée dans le sucre.",
   "Que devient la photosynthèse sans lumière ?"
  ]
 ],
 "İki balon da negatif yüklüyse birbirini iter.": [
  [
   "Electric charges are positive or negative. Like charges repel and opposite charges attract.",
   "Two negatively charged balloons repel each other.",
   "What happens when you bring a positive and a negative balloon together?"
  ],
  [
   "Elektrische Ladungen sind positiv oder negativ. Gleiche Ladungen stoßen sich ab, ungleiche ziehen sich an.",
   "Zwei negativ geladene Luftballons stoßen sich ab.",
   "Was passiert, wenn du einen positiven und einen negativen Ballon zusammenbringst?"
  ],
  [
   "Les charges électriques sont positives ou négatives. Les charges de même signe se repoussent, celles de signes opposés s’attirent.",
   "Deux ballons chargés négativement se repoussent.",
   "Que se passe-t-il si on rapproche un ballon positif et un ballon négatif ?"
  ]
 ],
 "Bir çizim için önce kare çiz, sonra üstüne üçgen ekle.": [
  [
   "An algorithm lists the steps to solve a problem in order.",
   "Draw a square, then add a triangle on top.",
   "How would the result change if you skipped a step?"
  ],
  [
   "Ein Algorithmus beschreibt der Reihe nach die Schritte zur Lösung einer Aufgabe.",
   "Zeichne ein Quadrat und setze ein Dreieck darauf.",
   "Was ändert sich, wenn ein Schritt fehlt?"
  ],
  [
   "Un algorithme décrit dans l’ordre les étapes pour résoudre un problème.",
   "Dessine un carré puis ajoute un triangle au-dessus.",
   "Que change l’oubli d’une étape ?"
  ]
 ],
 "Bir selamlaşma sözü seç. Onu kime ve ne zaman söyleyeceğini anlat.": [
  [
   "Remember a new word by linking it to a situation where you use it.",
   "Pick a greeting. Say when you use it and with whom.",
   "How would you greet someone in your own language then?"
  ],
  [
   "Merke dir ein neues Wort mit einer Situation, in der du es benutzt.",
   "Wähle einen Gruß. Wann und zu wem sagst du ihn?",
   "Was würdest du dann in deiner Sprache sagen?"
  ],
  [
   "Pour retenir un mot, associe-le à une situation où tu l’utilises.",
   "Choisis une salutation. Dis quand tu l’emploies et avec qui.",
   "Que dirais-tu dans ta langue dans cette situation ?"
  ]
 ]
}
export function readyCard(c,lang){
 if(lang==='ar'&&arabicCard(c))return arabicCard(c)
 if(lang==='tr')return [c.term||c.topic,c.fact,c.example,c.ask]
 const hand=examples[c.lesson==='Matematik'&&c.topic==='Çarpma'?'math':c.term||c.topic]?.[lang]
 if(hand)return hand
 const title=courseName(c.term||c.topic,lang)
 const exercise=explanations[c.example]?.[['en','de','fr'].indexOf(lang)]
 if(exercise)return [title,...exercise]
 const math=c.fact.includes(' konusundan bir soru seç.')
 const lines=[c.fact,c.example,c.ask].map(t=>translate(t,lang))
 if(math){
  lines[0]={en:'Pick a question about this topic. What do you know? What do you need to find?',de:'Wähle eine Aufgabe zu diesem Thema. Was ist gegeben und was ist gesucht?',fr:'Choisis un exercice sur ce sujet. Que sais-tu ? Que cherches-tu ?'}[lang]
  lines[1]={en:'Solve it step by step. Explain why you chose each operation.',de:'Löse die Aufgabe Schritt für Schritt. Begründe jede Rechnung.',fr:'Avance étape par étape. Explique pourquoi tu choisis chaque opération.'}[lang]
  lines[2]={en:'How else could you check your answer?',de:'Wie kannst du dein Ergebnis noch überprüfen?',fr:'Comment vérifier ton résultat autrement ?'}[lang]
 }
 return [title,...lines]
}
export const instructions={
 tr:['Kendi sözlerinle anlat.','Örnekteki kavramı bul ve anlamını söyle.','Örneği dinle ve soruyu sesli yanıtla.','Örneği birlikte okuyun ve sırayla anlatın.','Öğrenciler sözlü veya çizimle yanıt verebilir.'],
 en:['Explain it in your own words.','Find and explain the key idea.','Listen to the example and answer aloud.','Read together and take turns explaining.','Students can speak or draw their answers.'],
 de:['Erkläre es mit eigenen Worten.','Finde und erkläre den wichtigsten Begriff.','Hör dir das Beispiel an und antworte laut.','Lest zusammen und erklärt es abwechselnd.','Antwortet mündlich oder mit einer Zeichnung.'],
 fr:['Explique avec tes propres mots.','Repère et explique le mot clé.','Écoute l’exemple et réponds à voix haute.','Lisez ensemble et expliquez à tour de rôle.','Les élèves peuvent répondre oralement ou par un dessin.'],
 ar:['اشرح بأسلوبك.','حدّد الفكرة الأساسية واشرحها.','استمع إلى المثال وأجب بصوت مسموع.','اقرؤوا المثال معًا وتناوبوا على الشرح.','يمكن للطلاب الإجابة بالكلام أو بالرسم.']
}
