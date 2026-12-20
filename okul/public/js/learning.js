// In-device retrieval over a closed set of educational examples. Only learning
// support IDs can leave the matcher. No free-form output, history or telemetry.
export const needs = [
  ['read', 'Yazıları büyüt', 'text', ['text','spacing','line'], [
    'yazıları büyük görmek istiyorum', 'metin çok küçük', 'satırları takip edemiyorum',
    'satırları karıştırıyorum', 'okurken satır atlıyorum', 'okurken yerimi kaybediyorum','harfleri karıştırıyorum',
    'satırları kaçırıyorum','küçük yazıları okuyamıyorum','metni takip etmekte zorlanıyorum','harfler birbirine giriyor','okumakta zorlanıyorum','yazılar küçük geliyor','yazıyı büyüt']],
  ['listen', 'Dinleyerek öğren', 'sound', ['tts','audioDesc'], [
    'dinleyerek daha iyi öğreniyorum','soruları sesli oku','yazıları dinlemek istiyorum',
    'sesli okumak istiyorum','sesli anlatım istiyorum','resimleri sesli anlat','dersi dinlemek istiyorum','bana sesli oku']],
  ['short', 'Adım adım ilerle', 'steps', ['simple','stepByStep'], [
    'adım adım anlat','tek tek ilerlemek istiyorum','uzun cümleler zor geliyor',
    'uzun metinleri anlamakta zorlanıyorum','kısa cümleler istiyorum','yavaş anlat','sade anlat','kendi hızımda ilerlemek istiyorum']],
  ['caption', 'Altyazıyla takip et', 'subtitle', ['captions','transcript','visualAlerts'], [
    'alt yazı istiyorum','altyazı istiyorum','sesi duyamıyorum','sesleri duyamıyorum','sesi duymakta zorlanıyorum',
    'anlatımı yazılı görmek istiyorum','sesi açamıyorum','sessiz çalışmak istiyorum','ses olmadan okumak istiyorum']],
  ['focus', 'Hareketi azalt', 'pause', ['calm'], [
    'hareketler dikkatimi dağıtıyor','ekran çok hareketli','animasyonlar dursun','dikkatim dağılıyor',
    'sakin ekran istiyorum','hareketleri azalt','odaklanmakta zorlanıyorum']],
  ['touch', 'Düğmeleri büyüt', 'tap', ['big'], [
    'küçük düğmelere basamıyorum','ekrana dokunmak zor','butonları büyüt','düğmeler küçük geliyor','düğmelere basmakta zorlanıyorum']],
  ['contrast', 'Renkleri belirginleştir', 'contrast', ['hc','pattern'], [
    'yazıları daha net görmek istiyorum','renkleri ayırt edemiyorum','renkleri karıştırıyorum','yüksek kontrast istiyorum','renkler soluk geliyor','karşıtlığı artır']],
  ['language', 'İki dilde çalış', 'language', ['lang'], [
    'türkçeyi anlamakta zorlanıyorum','türkçem yeterli değil','iki dilde çalışmak istiyorum',
    'almanca destek istiyorum','fransızca konuşuyorum','fransızca destek istiyorum','almanca konuşuyorum','arapça destek istiyorum','arapça konuşuyorum','ingilizce konuşuyorum','ingilizce destek istiyorum','türkçe öğreniyorum','kelimeleri iki dilde görmek istiyorum']]
];
// Explicit requests only. Keep the original Turkish similarity model independent.
const internationalNeeds=[
 ['read', /لا (?:استطيع|اقدر) قراءة (?:الخط|النص) الصغير|(?:الخط|النص) صغير|كبر (?:الخط|النص)|\b(?:can t|cannot|cant) read small (?:text|print)|\b(?:larger|bigger) (?:text|print|font)|\b(?:text|font) is too small|kleine schrift nicht lesen|schrift (?:ist )?zu klein|grossere schrift|schrift vergro[sß]ern|schrift grosser|lire les petits caracteres|texte trop petit|agrandir le texte|texte plus grand/u],
 ['listen',/اقرا لي|اقرا النص|اريد (?:الاستماع|قراءة صوتية)|\bread (?:it |the text |this |the questions )?(?:out loud|aloud)|\bread (?:it |this )?to me|vorlesen|lies (?:mir )?.*vor\b|lis (?:le texte )?a voix haute|lecture a voix haute|lis moi/],
 ['short',/خطوة بخطوة|خطوات قصيرة|step by step|shorter steps|schritt fur schritt|kurze schritte|etape par etape|pas a pas|phrases courtes/],
 ['caption',/ترجمة نصية|نصا? (?:على الشاشة|للفيديو)|اريد ترجمة مكتوبة|لا (?:اسمع|استطيع سماع)|\b(?:subtitles?|captions?)\b|untertitel|sous titres/],
 ['focus',/اوقف (?:الحركة|الرسوم المتحركة)|قلل الحركة|reduce (?:the )?(?:motion|movement)|stop (?:the )?animations|weniger bewegung|animationen (?:stoppen|ausschalten)|reduire (?:les animations|le mouvement)|arreter les animations/],
 ['touch',/ازرار اكبر|الازرار صغيرة|كبر الازرار|(?:bigger|larger) buttons|buttons (?:are )?too small|grossere (?:tasten|schaltflachen|buttons)|(?:tasten|schaltflachen|buttons) (?:sind )?zu klein|boutons (?:trop petits|plus grands)|agrandir les boutons/],
 ['contrast',/تباين (?:عال|اكبر)|زد التباين|(?:high|higher|more) contrast|(?:mehr|hoher|hoheren) kontrast|kontrast erhohen|plus de contraste|contraste eleve/],
 ['language',/اتحدث العربية|اريد (?:اللغة )?العربية|باللغة العربية|دعم بالعربية|i speak english|(?:in|need) english|english support|ich spreche deutsch|auf deutsch|deutsche sprache|je parle francais|en francais/]
]
function internationalRequest(phrase){
  const match=internationalNeeds.filter(([,re])=>re.test(phrase))
  if(!match.length)return null
  if(/لا (?:اريد|احتاج|تكبر)|بدون |(?:^| )(?:don t|do not|dont|no|without|not |kein\w*|nicht |ohne|pas |sans |aucun)/.test(phrase.replace(/nicht lesen|pas a lire|pas lire/g,'')))return {ids:[],lang:null}
  const language=match.some(([k])=>k==='language')
  return {ids:match.map(([k])=>k),lang:!language?null:phrase.includes('العربية')?'ar':phrase.includes('deutsch')?'de':phrase.includes('francais')?'fr':'en'}
}


function normalize(text){
  return String(text).toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i').replace(/ß/g,'ss').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
export const redirectMessage='Sağlıkla ilgili tanı koyamam. Ders çalışırken sana ne yardımcı olur? Büyük yazı, sesli okuma veya kısa adımlar seçebilirsin.';
export function diagnosisRequest(text) {
  if(/تشخيص|مرض|توحد|عسر القراءة|اضطراب|اعاقة|dyslex|legasthen|diagnos|diagnost|krankheit|maladie|autism|autist|trouble du/.test(normalize(text)))return true;
  return /\b(teshis|tani(?:si|yi)?\b|tanila|tani koy|hastali|hastay|hastam|belirti|sendrom|rahatsizlig|bozuklug|engel(?:li|im)|engelim|ozel gereksin|disle|dyslex|dikkat bozuk|gozlerim bozuk|konsantrasyon bozuk|kor muy|sagir miy|hastasi|hastasin|hasta miy|tibbi|otiz|otist|autis|dehb|adhd|hiperaktiv|dikkat eksik|depres|anksiyet|diskalk|disgraf|saglik sorunu|diagnos|disabilit)/.test(normalize(text));
}
// Character trigrams are tolerant of suffixes and unaccented Turkish input.
// TF-IDF cosine similarity, nearest example with an abstention threshold.
const examples=needs.flatMap(([id,,,,phrases])=>phrases.map(phrase=>({id,phrase})));
function grams(text){
  const set=new Set();
  for(const w of normalize(text).split(' ')){
    if(w.length<3 || ['istiyorum','olsun','bana','daha','bir','cok','lutfen','zor','iyi','geliyor','istiyom','ben','yardim','zorlaniyorum'].includes(w))continue;
    const word=' '+w;
    for(let i=0;i+2<word.length;i++)set.add(word.slice(i,i+3));
  }
  return set;
}
const frequencies=new Map();
for(const item of examples){
  item.terms=grams(item.phrase);
  for(const g of item.terms)frequencies.set(g,(frequencies.get(g)||0)+1);
}
function vector(terms){
  const weights=new Map();
  let norm=0;
  for(const term of terms){
    const weight=1+Math.log((examples.length+1)/(1+(frequencies.get(term)||0)));
    norm+=weight*weight;
    weights.set(term,weight);
  }
  return {weights,norm:Math.sqrt(norm)};
}
for(const item of examples)item.vec=vector(item.terms);
export function matchNeeds(text){
  const phrase=normalize(text.slice(0,180));
  if(diagnosisRequest(text))return {ids:[],health:true};
  const explicit=internationalRequest(phrase);
  if(explicit)return explicit;
  const ids=new Set();
  for(const part of phrase.split(/\b(?:ve|ayrica|bir de|ama)\b/)){
    if(/\b(?:istemiyor|istemem|olmasin|kapat|gerek yok|ihtiyacim yok|zorlanmiyorum|kucult|kucuk (?:yazi |dugme |metin )?(?:istiyor|olsun)|yapma\b)/.test(part))continue;
    const query=vector(grams(part));
    if(!query.norm)continue;
    const scores=new Map();
    for(const {id,vec} of examples){
      let dot=0;
      for(const [g,w] of query.weights)dot+=w*(vec.weights.get(g)||0);
      scores.set(id,Math.max(scores.get(id)||0,dot/(vec.norm*query.norm)));
    }
    const top=[...scores].sort((a,b)=>b[1]-a[1]);
    if(top[0][1]>=0.48 && top[0][1]-top[1][1]>=0.09)ids.add(top[0][0]);
  }
  return {ids:[...ids],lang:/\barapca/.test(phrase)?'ar':/\bingilizce/.test(phrase)?'en':/\balmanca/.test(phrase)?'de':/\bfransizca/.test(phrase)?'fr':null};
}
