// The same state model drives the drawing, spoken observation and assessment.
const range=n=>Array.from({length:n},(_,i)=>i+1)
const field=(label,values,names,why,clue='')=>({label,values,names:names||values.map(String),why,clue})
const pick=(label,names,why,clue)=>field(label,names.map((_,i)=>i),names,why,clue)
const moon=['Yeni ay','Büyüyen hilal','İlk dördün','Büyüyen şişkin ay','Dolunay','Küçülen şişkin ay','Son dördün','Küçülen hilal']
const water=['Buz, −10 °C','Buz ve su, 0 °C','Su, 20 °C','Su, 60 °C','Kaynama başlıyor, 100 °C','Yarısı buharlaştı, 100 °C','Buhar, 110 °C']
const pole=['Kuzey (N)','Güney (S)']
const compare=(a,b)=>a===b?'İki taraf dengede.':(a>b?'Sol':'Sağ')+' taraf aşağı iniyor.'
export const lessons={
'elektrik-devresi':{
 title:'Elektrik devresi',goal:'Ampulü yakmak için kesintisiz bir yol kur.',
 start:{power:1,closed:0,wire:0},
 controls:{
 power:pick('Pil',['Yok','Takılı'],'Pil devreye enerji verir. Yolda bir enerji kaynağı var mı?','enerji kaynak elektrik volt pilim yok güç'),
 wire:pick('Bağlantı',['Boşluk','Bakır tel','Plastik'],'Boşluk ve plastik akımı keser. Hangi malzeme elektriği iletir?','kablo bağlantı iletken yalıtkan elektrik geçer plastik bakır tel iletim'),
 closed:pick('Anahtar',['Açık','Kapalı'],'Açık anahtar yolu keser. İki ucu nasıl birleştirirsin?','anahtar aç kapa akım devre açık kapalı kesik')},
 observe:s=>s.power&&s.closed&&s.wire===1?'Ampul yanıyor. Akım için kapalı bir yol var.':'Ampul sönük. '+[!s.power&&'Pil eksik.',s.wire!==1&&(s.wire?'Plastik akımı iletmiyor.':'Telde boşluk var.'),!s.closed&&'Anahtar açık.'].filter(Boolean).join(' '),
 hit:s=>s.power===1&&s.closed===1&&s.wire===1,
 pre:['Pil ve tel sağlam. Anahtar açıkken ampul ne yapar?',['Yanar','Sönük kalır'],1],
 post:['Ampul yanarken bakır telin yerine plastik takarsan ne olur?',['Söner','Daha parlak yanar','Aynı kalır'],0],
 fact:'Ampulün yanması için pil ve kesintisiz bir iletken yol gerekir. Plastik bu yolu keser.'},
'ay-evreleri':{
 title:'Ay’ın evreleri',goal:'Türkiye’den bakınca sağ yarısı aydınlık görünen evreyi bul.',
 start:{phase:0},controls:{phase:pick('Evre',moon,'Yeni aydan sonra aydınlık bölüm sağdan büyür. Dolunaydan önceki yarım Ay’ı ara.','gece sağ sol aydınlık yarım evre dolunay hilal yeni ay')},
 observe:s=>moon[s.phase]+'. '+['Aydınlık yüz bize dönük değil.','Sağda ince bir yay var.','Sağ yarısı aydınlık.','Sağdan başlayarak yarıdan fazlası aydınlık.','Bize bakan yüz tamamen aydınlık.','Sol taraftan yarıdan fazlası aydınlık.','Sol yarısı aydınlık.','Solda ince bir yay var.'][s.phase],
 hit:s=>s.phase===2,
 pre:['Türkiye’den bakınca ilk dördünde hangi yarı aydınlıktır?',['Sol','Sağ','İkisi de'],1],
 post:['Dolunaydan sonra sol yarısı aydınlık görünen evre hangisi?',['Son dördün','İlk dördün','Yeni ay'],0],
 fact:'Türkiye’den görülen Ay’ın ilk dördünde sağ, son dördününde sol yarısı aydınlıktır.'},
'isik-golge':{
 title:'Işık ve gölge',goal:'Perdede en büyük ve en koyu gölgeyi oluştur.',
 start:{distance:3,material:1},controls:{
 material:pick('Cisim',['Opak','Yarı saydam','Saydam'],'Koyu bir gölge için ışığı geçirmeyen maddeyi düşün.','madde ışık geçirgenlik opak koyu gölge saydam'),
 distance:field('Işığa uzaklık',[1,2,3],['1 birim','2 birim','3 birim'],'Perde sabit. Cisim lambaya yaklaştıkça daha geniş bir ışık demetini keser.','uzak mesafe yakın lamba boyu büyük küçük perde')},
 observe:s=>s.material===2?'Işık geçiyor. Bu modelde belirgin gölge yok.':(s.material?'Soluk':'Koyu')+' gölge oluştu. Gölgenin boyu cismin boyunun '+['','4','2','yaklaşık 1,33'][s.distance]+' katı.',
 hit:s=>s.material===0&&s.distance===1,
 pre:['Perde sabitken opak cisim noktasal ışığa yaklaşırsa gölge nasıl değişir?',['Büyür','Küçülür'],0],
 post:['Aynı cismi lambadan uzaklaştırıp perdeye yaklaştırdın. Gölge ne olur?',['Kaybolur','Büyür','Küçülür'],2],
 fact:'Opak cisim ışığı keser. Noktasal ışık kaynağına yaklaştığında sabit perdedeki gölgesi büyür.'},
'miknatis':{
 title:'Mıknatıslar',goal:'Karşılıklı uçları değiştirerek iki mıknatısı birbirine çektir.',
 start:{left:0,right:0},controls:{
 left:pick('Soldaki uç',pole,'Sol ucu sağdakinden farklı yaparsan ne olur?','sol kuzey n yön'),
 right:pick('Sağdaki uç',pole,'Aynı kutuplar birbirini iter. Sağ ucu ters çevirmeyi düşün.','sağ güney s kutup ters')},
 observe:s=>s.left===s.right?'Aynı kutuplar karşı karşıya. Birbirini itiyorlar.':'Zıt kutuplar karşı karşıya. Birbirini çekiyorlar.',
 hit:s=>s.left!==s.right,
 pre:['Kuzey ile kuzey karşılaşınca ne olur?',['Çeker','İter'],1],
 post:['Birbirini çeken iki mıknatısın birini ters çevirdin. Şimdi ne olur?',['İter','Çeker','Değişmez'],0],
 fact:'Kuzey ile güney birbirini çeker. Aynı kutuplar birbirini iter.'},
'hal-degisimi':{
 title:'Hâl değişimi',goal:'Suyun yarısının buharlaştığı adımı bul. Kaynama başındaki sıcaklıkla karşılaştır.',
 start:{stage:0},controls:{stage:pick('Isıtma adımı',water,'Kaynama başlarken ve sürerken termometreye bak. Isı almak her zaman sıcaklığı artırır mı?','buz su kaynama termometre sıcaklık ısı katı sıvı buhar erime derece')},
 observe:s=>['Buz henüz erimedi.','Buz erirken sıcaklık sabit.','Bütün buz eridi.','Sıvı su ısınıyor.','Su kaynamaya başladı.','Kaynama sürüyor. Başlangıçta da şimdi de sıcaklık 100 derece.','Sıvı kalmadı. Buhar ısınıyor.'][s.stage],
 hit:s=>s.stage===5,
 pre:['Saf su normal hava basıncında kaynarken sıcaklığı ne olur?',['Artar','Sabit kalır','Azalır'],1],
 post:['Aynı basınçta buz ve su birlikteyken erime sürüyor. Sıcaklık ne olur?',['Artar','Azalır','Sabit kalır'],2],
 fact:'Sabit basınçta saf madde hâl değiştirirken aldığı enerji hâl değişimine gider. Sıcaklık sabit kalır.'},
'mevsimler':{
 title:'Mevsimler',goal:'Ankara’da günün en uzun olduğu tarihi ve Dünya’nın gerçek eksen eğikliğini seç.',
 start:{month:0,tilt:0},controls:{
 tilt:pick('Eksen eğikliği',['0°','23,5°'],'Eğiklik sıfırsa iki yarımküre sürekli benzer sürelerle aydınlanır.','eksen eğik açı dik sıfır'),
 month:pick('Tarih',['21 Mart','21 Haziran','23 Eylül','21 Aralık'],'Kuzey yarımküre Güneş’e doğru eğildiğinde Ankara’da günler uzar. Yazın başladığı ayı düşün.','ay mevsim yaz kış tarih haziran aralık ankara gündüz kuzey')},
 observe:s=>!s.tilt?'Eğiklik yok. Modelde gece ve gündüz yıl boyu yaklaşık eşit.':['Mart ekinoksu. Gece ve gündüz yaklaşık eşit.','Kuzey Güneş’e dönük. Ankara’da yaklaşık 15 saat gündüz var.','Eylül ekinoksu. Gece ve gündüz yaklaşık eşit.','Güney Güneş’e dönük. Ankara’da yaklaşık 9 saat gündüz var.'][s.month],
 hit:s=>s.month===1&&s.tilt===1,
 pre:['Ankara’da en uzun gündüz hangi ayda?',['Haziran','Aralık','Mart'],0],
 post:['21 Haziran’da Güney Yarımküre’deki Sidney’de hangi mevsim yaşanır?',['Yaz','Kış','İlkbahar'],1],
 fact:'Eksen eğikliği nedeniyle haziranda kuzeyde günler uzundur. Aynı anda güneyde kış yaşanır.'},
'kaldirac':{
 title:'Kaldıraç',goal:'Soldaki 300 N yükü mümkün olan en küçük kuvvetle dengele. Yük kolu 1 birim.',
 start:{arm:1,force:100},controls:{
 arm:field('Kuvvet kolu',range(4),range(4).map(x=>x+' birim'),'Destekten daha uzakta aynı etkiyi daha küçük kuvvetle oluşturabilirsin.','uzak uzun destek kol mesafe moment'),
 force:field('Kuvvet',[50,75,100,150,200,300],[50,75,100,150,200,300].map(x=>x+' N'),'Denge için kuvvet ile kol uzunluğunun çarpımı 300 olmalı.','kuvvet yük ağırlık newton denge hesapla')},
 observe:s=>'Sol moment 300, sağ moment '+s.arm*s.force+' newton metre. '+compare(300,s.arm*s.force),
 hit:s=>s.arm===4&&s.force===75,
 pre:['Yük aynı kalırken kuvvet kolu uzarsa denge için ne gerekir?',['Daha çok kuvvet','Daha az kuvvet'],1],
 post:['300 N yükün kolu 1 metre. Kuvvet kolu 3 metre olursa kaç N gerekir?',['900 N','300 N','100 N'],2],
 fact:'Dengede iki taraftaki kuvvet ve kol uzunluğu çarpımları eşittir. 300 bölü 3, 100 eder.'},
'denklem-terazisi':{
 title:'Denklem terazisi',goal:'Soldaki x + 3 ile sağdaki 8’i dengele.',
 start:{x:1},controls:{x:field('x değeri',range(8),null,'İki kefeden de 3 birim çıkarırsan sağda ne kalır?','eşit denklem terazi denge x kutu kefe')},
 observe:s=>'Sol kefede '+(s.x+3)+', sağ kefede 8 birim var. '+compare(s.x+3,8),hit:s=>s.x===5,
 pre:['x + 2 = 6 ise x kaçtır?',['8','4','3'],1],
 post:['x + 4 = 10 ise x kaçtır?',['6','14','5'],0],
 fact:'Eşitliği korumak için iki taraftan da aynı sayıyı çıkar. 10’dan 4 çıkınca 6 kalır.'},
'carpma-tabaklari':{
 title:'Çarpma tabakları',goal:'3 tabağa eşit sayıda toplam 12 elma koy.',
 start:{plates:2,apples:2},controls:{
 plates:field('Tabak sayısı',range(4),null,'Önce kaç eşit grup gerektiğine bak. Her tabak bir gruptur.','grup tabak kaç tane'),
 apples:field('Her tabakta',range(5),range(5).map(n=>n+' elma'),'Her tabağa bir elma daha koyarsan toplam kaç artar?','paylaştır elma meyve çarpma toplam eşit')},
 observe:s=>s.plates+' tabak var. Her tabakta '+s.apples+' elma, toplam '+s.plates*s.apples+' elma var.',hit:s=>s.plates===3&&s.apples===4,
 pre:['2 tabakta üçer elma var. Toplam kaç elma?',['5','6','9'],1],
 post:['4 tabakta üçer elma var. Toplam kaç elma?',['7','9','12'],2],
 fact:'Her tabakta eşit sayıda elma var. 3 + 3 + 3 + 3 toplamı 12 eder.'},
'kup-acinimi':{
 title:'Küp açınımı',goal:'Yüzleri üst üste gelmeden kapanan şekli bul ve katla.',
 start:{net:1,fold:0},controls:{
 net:pick('Açınım',['Haç biçimi','2 × 3 dikdörtgen'],'Dört kare yan yana dizilirse küpün yanlarını sarabilir. Alt ve üst için iki kare daha gerekir.','açınım biçim şekil kare altı yüz'),
 fold:pick('Görünüm',['Açık','Katlanmış'],'Seçtiğin açınımın kenarlarını birleştir. Yüzler çakışıyor mu?','katla kapat üst üste çakışır kapanır küp')},
 observe:s=>!s.fold?(s.net?'İki sırada üçer kare var.':'Dört kare yan yana. İkinci karenin altında ve üstünde birer kare var.'):s.net?'Yüzler çakışıyor. Bu açınım küp oluşturmuyor.':'Altı yüz birleşti. Küp kapandı.',
 hit:s=>s.net===0&&s.fold===1,
 pre:['Altı kareden oluşan her şekil katlanınca küp olur mu?',['Evet','Hayır'],1],
 post:['Altı kareyi tek sıra yaptın. Bu şerit tek başına kapalı bir küp olur mu?',['Hayır, açık yüz kalır','Evet, altı kare yeter'],0],
 fact:'Kare sayısı kadar diziliş de önemlidir. Küpün altı ayrı yüzü kapanmalı ve çakışmamalı.'},
'fotosentez':{
 title:'Fotosentez',goal:'Sıcaklığı ve karbondioksiti sabit tut. Dakikada 18 kabarcığa ulaş.',
 start:{light:25},controls:{light:field('Işık şiddeti',[0,25,50,75,100],['%0','%25','%50','%75','%100'],'Işığı bir kademe artırıp kabarcık sayısındaki değişimi bul.','fotosentez bitki ışık kabarcık oksijen miktarı')},
 observe:s=>'Bu modelde dakikada '+s.light*0.24+' oksijen kabarcığı oluşuyor.',hit:s=>s.light===75,
 pre:['Bu modelde ışık kesilirse fotosentez ne olur?',['Durur','Hızlanır'],0],
 post:['Işık %50’den %25’e inerse bu modelde kabarcık sayısı nasıl değişir?',['Artar','Azalır','Aynı kalır'],1],
 fact:'Bu basitleştirilmiş modelde ışık azalınca fotosentez yavaşlar. Gerçek bitkilerde başka etkenler de rol oynar.'},
'basinc':{
 title:'Katı basıncı',goal:'40 N kuvvetle zeminde 10 paskal basınç oluştur.',
 start:{force:20,area:1},controls:{
 force:field('Kuvvet',[20,40,60,80],['20 N','40 N','60 N','80 N'],'Önce uyguladığın kuvveti görevdeki değere getir.','kuvvet yük ağırlık newton'),
 area:field('Temas alanı',[1,2,4],['1 m²','2 m²','4 m²'],'Basıncı bulmak için kuvveti temas alanına böl. Alan büyüdükçe basınç ne olur?','alan basınç yüzey paskal basma geniş')},
 observe:s=>'Zemine uygulanan basınç '+s.force/s.area+' paskal.',hit:s=>s.force===40&&s.area===4,
 pre:['Ağırlık sabitken temas alanı büyürse basınç ne olur?',['Artar','Azalır'],1],
 post:['60 N kuvvet, 2 metrekareye eşit yayılırsa basınç kaç paskal olur?',['120','60','30'],2],
 fact:'Basınç, kuvvetin alana bölünmesiyle bulunur. 60 bölü 2, 30 paskal eder.'}
}

