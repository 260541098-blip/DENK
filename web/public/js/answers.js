const topics = [
  ['🌍 Doğa ve Bilim',
    ['Gökyüzü neden mavi?', 'Güneş ışığında birçok renk vardır. Havadaki minicik tanecikler mavi ışığı kırmızı ışıktan daha çok dağıtır. Bu yüzden gökyüzünün her yanından gözümüze mavi ışık gelir.'],
    ['Yağmur nasıl oluşur?', 'Güneş, denizlerdeki ve göllerdeki suyu ısıtır. Suyun bir kısmı buhar olup havaya karışır. Buhar soğuyunca minik damlacıklar oluşur. Bunlar bulutları oluşturur. Damlacıklar birleşip ağırlaşınca yağmur olarak yere düşer.'],
    ['Güneş neden sıcaktır?', 'Güneş’in merkezinde hidrojen denen çok küçük parçacıkların çekirdekleri birleşir. Bu sırada çok fazla enerji açığa çıkar. Bu enerji Güneş’i sıcak tutar ve ışık olarak bize ulaşır.'],
    ['Gökkuşağı nasıl oluşur?', 'Güneş ışığı yağmur damlasına girerken yön değiştirir ve renklerine ayrılır. Işık damlanın içinde yansıyıp dışarı çıkar. Birçok damladan gelen renkleri gökyüzünde kocaman bir yay gibi görürüz.'],
    ['Gece ve gündüz nasıl oluşur?', 'Dünya kendi etrafında döner. Yaşadığımız yer Güneş’e dönükken gündüz olur. Dünya döndükçe yaşadığımız yer karanlıkta kalır ve gece olur. Bir tam dönüş yaklaşık 24 saat sürer.']],
  ['🐾 Hayvanlar',
    ['Balıklar nasıl nefes alır?', 'Balıklar ağızlarına su alır. Su, solungaç denen organlarından geçer. Solungaçlar suda çözünmüş oksijeni alıp kana geçirir. Bizim akciğerlerimiz de oksijeni havadan alır.'],
    ['Kuşlar nasıl uçar?', 'Kuşlar kanatlarıyla havayı aşağı ve geriye iter. Hava da kuşu yukarı ve ileri doğru iter. Bazı kuşlar yükselen havadan yararlanarak kanat çırpmadan da süzülebilir.'],
    ['Kediler neden miyavlar?', 'Kediler bize bir şey anlatmak için miyavlayabilir. Acıkmış, oyun oynamak istemiş ya da kapının açılmasını bekliyor olabilirler. Ne istediklerini anlamak için nereye baktıklarına ve nasıl davrandıklarına dikkat edebilirsin.'],
    ['Arılar nasıl bal yapar?', 'Arılar çiçeklerden nektar denen tatlı bir sıvı toplar. Vücutlarındaki özel maddeler nektarın içindeki şekerleri değiştirir. Arılar nektarı peteklere koyup kanatlarıyla hava üfler. Suyun bir kısmı uçunca geriye koyu, tatlı bal kalır.'],
    ['Dinozorlar neden yok oldu?', 'Yaklaşık 66 milyon yıl önce Dünya’ya çok büyük bir gök taşı çarptı. Havaya kalkan toz Güneş ışığını azalttı. Birçok bitki öldü ve hayvanlar yiyecek bulamadı. Kuşların ataları hayatta kaldı. Bugünkü kuşlar da dinozor ailesindendir!']],
  ['📚 Dersler',
    ['Çarpım tablosunu nasıl öğrenebilirim?', 'Önce 2’şer, 5’er ve 10’ar saymayı dene. Sonra üç sıra çiz ve her sıraya dört yıldız koy. Yıldızları sayınca 4 + 4 + 4 = 12 bulursun. Yani 3 × 4 = 12. Her gün birkaç işlemi böyle çizerek çalışabilirsin.'],
    ['Eş anlamlı kelime nedir?', 'Yazılışları farklı ama anlamları aynı olan kelimelere eş anlamlı kelimeler denir. Örneğin “yanıt” ve “cevap” eş anlamlıdır. “Sorunun yanıtını buldum.” yerine “Sorunun cevabını buldum.” diyebilirsin.'],
    ['Bir yıl kaç gündür?', 'Bir yıl genellikle 365 gündür. Artık yıl dediğimiz bazı yıllarda şubat 29 gün sürer. O zaman yıl 366 gün olur. Örneğin 2028 bir artık yıldır.'],
    ['Üçgenin kaç kenarı vardır?', 'Üçgenin 3 kenarı ve 3 köşesi vardır. Bir kâğıda aynı çizgi üzerinde olmayan üç nokta koy. Noktaları düz çizgilerle birbirine bağla. İşte bir üçgen!'],
    ["Türkiye'nin başkenti neresidir?", 'Türkiye’nin başkenti Ankara’dır. Ankara, İç Anadolu Bölgesi’nde yer alır. Türkiye Büyük Millet Meclisi ve Anıtkabir de bu şehirdedir.']],
  ['🚀 Merak Ettiklerimiz',
    ['Uzayda neden yer çekimi yokmuş gibi görünür?', 'Uzay istasyonunda da Dünya’nın çekimi vardır. Astronotlar ve istasyon birlikte Dünya’ya doğru düşer. Aynı zamanda çok hızlı ilerledikleri için yere çarpmadan Dünya’nın çevresinde dönerler. Birlikte düştükleri için astronotlar istasyonun içinde süzülür.'],
    ['Ay neden şekil değiştirir?', 'Ay her zaman top gibi yuvarlaktır. Güneş, Ay’ın bir yarısını aydınlatır. Ay Dünya’nın çevresinde dolanırken biz bu aydınlık kısmın bazen azını, bazen tamamını görürüz. Böylece hilal ve dolunay gibi şekiller ortaya çıkar.'],
    ['İnsanlar neden rüya görür?', 'Uyurken de beynimiz çalışır. Bazen anılarımızı, duygularımızı ve hayal ettiğimiz şeyleri bir araya getirir. Bunları rüyamızda bir hikâye gibi yaşayabiliriz. Bilim insanları neden rüya gördüğümüzü hâlâ araştırıyor.'],
    ['Uçaklar nasıl uçar?', 'Motorlar uçağı ileri doğru hareket ettirir. Kanatlar, yanlarından geçen havayı aşağı doğru yönlendirir. Hava da kanatları yukarı doğru iter. Bu yukarı itme yeterince güçlü olunca uçak havalanır.'],
    ['Robotlar nasıl çalışır?', 'Robotlar bir bilgisayar programındaki komutları uygular. Örneğin robot süpürgenin algılayıcıları önündeki duvarı fark eder. Program, motorlara dönme komutu verir. Böylece süpürge yönünü değiştirir.']],
];

const picks = [
  topics[0][4],
  topics[1][4],
  ['Uzayda neler var?', 'Uzayda yıldızlar, gezegenler, uydular, gaz ve toz bulutları vardır. Güneş bir yıldız, Dünya bir gezegen, Ay ise Dünya’nın doğal uydusudur.'],
  ['Ay neden parlar?', 'Ay kendi ışığını üretmez. Güneş’ten gelen ışığın bir kısmını bize yansıtır. Karanlıkta bir topa el feneri tuttuğunda topun aydınlık görünmesi de buna benzer.'],
  ['Tırtıl nasıl kelebeğe dönüşür?', 'Tırtıl yaprak yiyerek büyür. Sonra pupa denen evreye girer. Bu evrede vücudu değişir ve kanatları gelişir. Dışarı çıktığında artık bir kelebektir. Bu değişime başkalaşım denir.'],
  ['Bitkiler nasıl büyür?', 'Yeterince su, hava ve uygun sıcaklık bulan bir tohum filizlenebilir. Kökler topraktan su ve mineralleri alır. Yapraklar güneş ışığını kullanarak besin üretir. Bitki bu besinle yeni kökler, yapraklar ve dallar oluşturur.'],
];

function key(t) {
  return t.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/ı/g, 'i').replace(/[^a-z0-9]/g, '').replace('dinazor', 'dinozor');
}
const answers = new Map([...picks, ...topics.flatMap((t) => t.slice(1))].map(([q, a]) => [key(q), a]));

// Güvenli özyinelemeli dört işlem ayrıştırıcı (eval kullanmaz)
function calc(q) {
  const t = q
    .replace(/^(?:hesapla|kaç eder)\s*/, '')
    .replace(/\s*(?:kaç(?:tır| eder)?|nedir|eder|yapar|sonucu nedir)?[?=.]*$/, '')
    .replace(/artı/g, '+')
    .replace(/eksi/g, '-')
    .replace(/çarpı|[×x]/g, '*')
    .replace(/bölü|÷/g, '/')
    .replace(/,/g, '.')
    .replace(/\s+/g, '');
  if (!/^[\d.()+*/-]{1,120}$/.test(t) || !/[+*/-]/.test(t)) return;
  let i = 0;
  function atom() {
    if (t[i] === '-') { i++; return -atom(); }
    if (t[i] === '(') { i++; const n = sum(); if (t[i++] !== ')') throw 0; return n; }
    const a = t.slice(i).match(/^\d+(?:\.\d+)?/);
    if (!a) throw 0;
    i += a[0].length;
    return +a[0];
  }
  function product() {
    let n = atom();
    while (t[i] === '*' || t[i] === '/') {
      const op = t[i++];
      const v = atom();
      if (op === '/' && v === 0) throw 1;
      n = op === '*' ? n * v : n / v;
    }
    return n;
  }
  function sum() {
    let n = product();
    while (t[i] === '+' || t[i] === '-') {
      const op = t[i++];
      const v = product();
      n += op === '+' ? v : -v;
    }
    return n;
  }
  try {
    const n = sum();
    if (i === t.length && Number.isFinite(n)) {
      return t.replaceAll('*', ' × ').replaceAll('/', ' ÷ ').replaceAll('.', ',')
        + ' = ' + n.toLocaleString('tr-TR', { maximumSignificantDigits: 12 });
    }
  } catch (e) {
    if (e === 1) return 'Bir sayıyı sıfıra bölemeyiz.';
  }
}

const REGEX_ANSWERS = [
  [/fotosentez|bitkiler nasıl beslen/, 'Bitkiler güneş ışığını kullanarak su ve karbondioksitten kendi besinlerini üretir. Buna fotosentez denir. Bu sırada havaya oksijen de verirler.'],
  [/gökyüzü neden mavi/, 'Güneş ışığı birçok renkten oluşur. Havadaki moleküller mavi ışığı kırmızı ışıktan daha çok saçar. Bu yüzden gökyüzünü mavi görürüz.'],
  [/türkiye.*başkent/, 'Türkiye’nin başkenti Ankara’dır.'],
  [/su döngüsü/, 'Güneş suyu ısıtır. Su buharlaşıp yükselir, soğuyunca küçük damlalara dönüşür ve bulutları oluşturur. Yağmur veya kar olarak tekrar yere düşer.'],
  [/kesir nedir/, 'Kesir, bir bütünün eş parçalarından kaçını aldığımızı gösterir. Bir elmayı dört eş parçaya bölüp birini yersen elmanın 1/4’ünü yemiş olursun.'],
  [/çarpma (işlemi )?nedir/, 'Çarpma, eşit grupları hızlıca toplamamıza yarar. Üç tabakta ikişer elma varsa 2 + 2 + 2 = 6 elma vardır. Bunu 3 × 2 = 6 diye de yazabiliriz.'],
  [/eş anlamlı (kelime|sözcük)/, 'Yazılışları farklı, anlamları aynı olan sözcüklerdir. Örneğin “okul” ve “mektep” eş anlamlıdır.'],
  [/mevsim(ler)? nasıl oluş/, 'Mevsimler, Dünya’nın dönme ekseninin eğik olması ve Güneş etrafında dolanması sayesinde oluşur. Bu yüzden yıl boyunca güneş ışınlarının geliş açısı ve gündüz süresi değişir.'],
  [/mıknatıs/, 'Mıknatıslar demir, nikel ve kobalt gibi maddeleri çeker; alüminyum, bakır, tahta ve plastiği çekmez. Her mıknatısın kuzey (N) ve güney (S) kutbu vardır: zıt kutuplar çeker, aynı kutuplar iter.'],
  [/elektrik devresi/, 'Basit bir elektrik devresinde pil (enerji kaynağı), ampul, iletken kablo ve anahtar bulunur. Anahtar kapalıyken devre tamamlanır ve ampul yanar.'],
  [/hâl değişim|hal degisim|erime|kaynama/, 'Katı bir madde ısı alarak sıvıya dönüşürse erime, sıvı madde gaz hâline geçerse buharlaşma/kaynama olur. Saf maddelerde hâl değişimi sırasında sıcaklık sabit kalır.'],
];

async function answer(text) {
  if (answers.has(key(text))) return answers.get(key(text));
  const q = text.toLocaleLowerCase('tr-TR').trim();
  const n = calc(q);
  if (n) return n;
  if (/^(selam|merhaba|hey)[!. ]*$/.test(q)) return 'Merhaba! Ben Bronz Muhafız. Bugün neyi merak ediyorsun?';
  if (/^(adın ne|sen kimsin)/.test(q)) return 'Ben Bronz Muhafız! Merak ettiğin soruları yanıtlamak ve dört işlem yapmak için buradayım.';
  if (/^(teşekkür|sağ ol)/.test(q)) return 'Rica ederim! Başka bir sorun olursa her zaman sorabilirsin.';
  for (const [r, a] of REGEX_ANSWERS) if (r.test(q)) return a;
  return 'Bu sorunun yanıtı çevrimdışı kütüphanemde yok. Yukarıdaki konulardan birini seçebilir, “Fotosentez nedir?” veya “Mevsimler nasıl oluşur?” gibi ders soruları sorabilir ya da “18 × 4” gibi dört işlem yazabilirsin.';
}


export {topics,picks}
import {diagnosisRequest,redirectMessage} from './learning.js'
// Cross-language lookup for the offline lesson library. The UI keeps the source visible.
const lessonsByIntent=[
 [/^(?:gokyuzu neden mavi|why is the sky blue|لماذا (?:تبدو )?السماء زرقاء|لماذا لون السماء ازرق|warum ist der himmel blau|pourquoi le ciel est il bleu|pourquoi le ciel est bleu)$/,
 ['Güneş ışığındaki mavi ışık havada kırmızı ışıktan daha çok saçılır. Bu yüzden gökyüzünü mavi görürüz.','يتشتت ضوء الشمس الأزرق في الهواء أكثر من الضوء الأحمر. لهذا نرى السماء زرقاء.','Air scatters the blue part of sunlight more than the red part. That is why the sky looks blue.','Luft streut blaues Sonnenlicht stärker als rotes. Deshalb erscheint uns der Himmel blau.','L’air diffuse davantage la lumière bleue du Soleil que la lumière rouge. Le ciel nous paraît donc bleu.']],
 [/^(?:gokkusag[ıi] nasil olusur|how does (?:a|the) rainbow (?:form|occur)|كيف (?:يتكون|يحدث) قوس قزح|wie entsteht (?:ein|der) regenbogen|comment se (?:forme|produit) (?:un|l )? ?arc en ciel)$/,
 ['Güneş ışığı yağmur damlalarına girince yön değiştirir. İçeride yansıyıp çıkarken renkler ayrılır. Böylece gökkuşağını görürüz.','ينكسر ضوء الشمس عند دخول قطرات المطر وينعكس داخلها. تخرج الألوان بزوايا مختلفة فنرى قوس قزح.','Sunlight bends as it enters a raindrop and reflects inside it. The colours leave at different angles, making a rainbow.','Sonnenlicht wird in Regentropfen gebrochen und im Inneren reflektiert. Die Farben treten in verschiedenen Winkeln aus. So entsteht ein Regenbogen.','La lumière du Soleil se réfracte dans les gouttes et se réfléchit à l’intérieur. Les couleurs ressortent sous différents angles, formant un arc-en-ciel.']],
 [/^(?:kesirleri ornekle anlat|kesir nedir|what is a fraction|explain fractions(?: with an example)?|اشرح الكسور(?: بمثال)?|ما هو الكسر|erkla(?:re|r) bruche(?: mit einem beispiel)?|was ist ein bruch|explique les fractions(?: avec un exemple)?)$/,
 ['Bir elmayı dört eş parçaya ayır. Bir parça elmanın 1/4’ü, iki parça 2/4’ü yani yarısıdır.','قسّم تفاحة إلى أربعة أجزاء متساوية. جزء واحد هو ربع التفاحة، وجزآن يساويان نصفها.','Cut an apple into four equal parts. One part is 1/4 of the apple. Two parts are 2/4, or one half.','Teile einen Apfel in vier gleich große Stücke. Ein Stück ist 1/4, zwei Stücke sind 2/4, also die Hälfte.','Coupe une pomme en quatre parts égales. Une part représente 1/4 et deux parts représentent 2/4, soit la moitié.']],
 [/^(?:fotosentez nedir|what is photosynthesis|ما (?:هو|هي) (?:البناء الضوئي|التمثيل الضوئي)|was ist (?:die )?(?:foto|photo)synthese|qu est ce que la photosynthese)$/,
 ['Bitkiler ışık enerjisiyle su ve karbondioksitten şeker üretir. Bu sırada oksijen açığa çıkar.','تستخدم النباتات طاقة الضوء لصنع السكر من الماء وثاني أكسيد الكربون، وتطلق الأكسجين.','Plants use light energy to make sugars from water and carbon dioxide. They release oxygen in the process.','Pflanzen stellen mit Lichtenergie aus Wasser und Kohlenstoffdioxid Zucker her. Dabei geben sie Sauerstoff ab.','Les plantes utilisent l’énergie lumineuse pour fabriquer du sucre à partir d’eau et de dioxyde de carbone. Elles libèrent de l’oxygène.']]
]
function libraryAnswer(question){
  const clean=question.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
  const language=globalThis.document?.documentElement.lang
  const index=['tr','ar','en','de','fr'].indexOf(language)
  return lessonsByIntent.find(([q])=>q.test(clean))?.[1][Math.max(0,index)]
}


export async function ask(question,previous={},signal){
  if(diagnosisRequest(question))return {text:redirectMessage,source:'Öğrenme desteği',guided:true}
  if(diagnosisRequest(previous.lastQ||''))previous={}
  const math=calc(question.toLocaleLowerCase('tr-TR').trim())
  if(math) return {text:math,source:'Hesap makinesi'}
  const known=libraryAnswer(question)||answers.get(key(question))
  if(known)return {text:known,source:'Denk ders kütüphanesi'}
  let status='Model erişilemiyor'
  try{
    const headers={'Content-Type':'application/json'}
    try { const token=sessionStorage.getItem('es_tab_session'); if(token) headers['x-denk-session']=token } catch {}
    const r=await fetch('/api/guardian',{method:'POST',headers,body:JSON.stringify({question,...previous}),signal:signal||AbortSignal.timeout(58000)})
    if(r.ok) return {text:(await r.json()).answer,source:'Yerel yapay zekâ'}
    if(r.status===403) status='Yapay zekâ için giriş yap'
    if(r.status===429) status='Model meşgul'
  }catch(e){ if(signal?.aborted) throw e }
  const offline=await answer(question)
  if(offline.startsWith('Bu sorunun yanıtı'))return {text:'Bu konuyu henüz bulamadım. Bir örnek seçebilir veya sorunu daha kısa yazabilirsin.',source:'Çevrimdışı kütüphane'}
  return {text:offline,source:status+' · Çevrimdışı kütüphane'}
}
