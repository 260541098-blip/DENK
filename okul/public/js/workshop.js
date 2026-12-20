import {ask} from './answers.js'

export const themes=[
 ['Engelsiz Erişim','Eğitim herkese ulaşsın','Kim dışarıda kalıyor?',[
 ['Erişilebilir Öğrenme','Satır satır okuma',reading],
 ['Dezavantajlı Bölgelere Erişim','İnternetsiz ders paketi',pack],
 ['Kriz Anında Kesintisiz Eğitim','Kaldığım yerden devam',resume],
 ['Dil Bariyerini Aşmak','İki dilde eşleştirme',language],
 ['Kız Çocuklarının Eğitimi','Bilim ekibinde sıra bende',roles],
 ['Açık Eğitim Kaynakları','Çalışma kâğıdı oluştur',sheet],
 ['Sanal Laboratuvar','Dengeyi bul',lever],
 ['Erken Çocukluk Eğitimi','Sıradaki şekil hangisi?',pattern]]],
 ['Her Öğrenciye Kendi Yolu','Kendi hızında ilerle','Öğrenci nasıl başarılı olur ve sistemden kopmaz?',[
 ['Kişiselleştirilmiş Eğitim','Seviyene göre kesirler',adaptive],
 ['Ücretsiz Sınav Hazırlığı','Üç soruluk prova',exam],
 ['Görünmeyen Yetenekler','Bir fikri üç yolla anlat',talent],
 ['Herkese Bir Mentor','Yapay zekâ mentörü',()=>mentor(false)],
 ['Okul Terkini Önleme','Derse dönüş planım',rejoin],
 ['Duygusal ve Sosyal Destek','Destek istemeyi dene',support],
 ['Mesleki ve Teknik Eğitim','Atölyede malzeme hesabı',trade],
 ['Hayat Boyu Öğrenme','Yedi günlük hedef',week]]],
 ['Adil ve Güçlü Eğitim Ekosistemi','Birlikte öğren','Eşitliği sağlayacak sistem nasıl kurulur?',[
 ['Öğretmeni Güçlendiren Yapay Zekâ','Ders taslağı hazırla',()=>mentor(true)],
 ['Ailenin Eğitime Katılımı','Evde ölçüm günlüğü',family],
 ['Dijital Okuryazarlık','Haberin kaynağını araştır',source],
 ['Adil Yapay Zekâ','Karar kuralını sınayalım',fair]]]
]
let host,controller
export function cancelWorkshop(){controller?.abort()}
export function run(hostElement,fn){
 cancelWorkshop()
 host=hostElement
 controller=new AbortController()
 fn()
}
function node(tag,text,parent=host,cls=''){
 const el=document.createElement(tag)
 el.className=cls
 if(text!=null)el.textContent=text
 parent.append(el)
 return el
}
function intro(title,body){
 host.replaceChildren()
 node('h3',title)
 if(body)node('p',body)
}
function button(title,action,parent=host,cls=''){
 const el=node('button',title,parent,cls)
 el.type='button'
 el.onclick=action
 return el
}
function area(){return node('div',null,host,'ws-actions')}
function note(text){const box=node('article',text);box.setAttribute('role','status');return box}
function field(label,items){
 const l=node('label',label,host,'ws-field')
 const el=node(items?'select':'input',null,l)
 if(items)items.forEach(t=>node('option',t,el))
 else el.maxLength=110
 return el
}
function download(label,name,content){
 button(label,()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\ufeff',content()],{type:'text/plain;charset=utf-8'}))
  a.download='Denk-'+name+'.txt';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 },host,'lp-next')
}
function owner(){
 try{return location.pathname+':'+(sessionStorage.getItem('es_student')||'demo')}catch{return 'demo'}
}
const memory=new Map()
function saved(k,fallback,value){
 const key='denk.workshop.'+owner()+k
 if(value!==undefined){memory.set(key,value);try{sessionStorage.setItem(key,JSON.stringify(value))}catch{};return value}
 try{return JSON.parse(sessionStorage.getItem(key))??memory.get(key)??fallback}catch{return memory.get(key)??fallback}
}
function list(items,key){
 let flags=key?saved(key,[]):[]
 const status=node('p','');status.setAttribute('role','status')
 const progress=node('progress');progress.max=items.length;progress.setAttribute('aria-label','Tamamlanan adımlar')
 function update(){
  const count=items.filter((_,i)=>flags[i]).length
  status.textContent=count===items.length?'Tamamlandı ✓':count+' / '+items.length+' adım'
  progress.value=count
  if(key)saved(key,[],flags)
 }
 items.forEach((t,i)=>{
  const l=node('label',null,host,'ws-check')
  const c=node('input',null,l);c.type='checkbox';c.checked=!!flags[i]
  node('span',t,l)
  c.onchange=()=>{flags[i]=c.checked;update()}
 })
 update()
}
function quiz(q,opts,right,why,next,label='Devam et'){
 intro(q)
 const group=area()
 opts.forEach((text,i)=>button(text,()=>{
   group.replaceChildren()
   note((i===right?'Doğru! ':'Yanıtın “'+text+'”. ')+why)
   button(label,()=>next(i===right),host,'lp-next').focus()
 },group))
}
function reading(){
 const lines=['Bir tohum toprağa düştü.','Su aldı ve kabuğu çatladı.','Önce kökü, sonra filizi çıktı.','Filiz ışığa doğru büyüdü.']
 let i=0
 intro('Filizin yolculuğu','Yazı boyutunu ayarla ve her seferinde bir cümle oku.')
 const size=field('Yazı boyutu',['Normal','Büyük','Çok büyük'])
 const box=note(''),actions=area()
 const prev=button('Geri',()=>{i--;draw()},actions)
 const next=button('İleri',()=>{i=(i+1)%lines.length;draw()},actions)
 function draw(){
  box.style.fontSize=[1.1,1.5,2][size.selectedIndex]+'rem'
  box.textContent=lines[i];prev.disabled=i===0
  next.textContent=i===lines.length-1?'Tekrar oku':'İleri · '+(i+1)+' / 4'
 }
 size.onchange=draw;draw()
}
const lessons=[
 ['Matematik','Bir bütünün eş parçalarından birini 1/n ile gösterebiliriz. Burada n toplam parça sayısıdır.','Bir kâğıdı dört eş parçaya böl ve üçünü boya. Hangi kesri gösterdin?','3/4'],
 ['Fen bilimleri','Işık geçirmeyen bir cisim, ışığın ulaşamadığı bölgede gölge oluşturur.','Bir kitap ve saydam camdan hangisi ışığı daha çok engeller?','Kitap'],
 ['Türkçe','Aynı anlamı taşıyan sözcüklere eş anlamlı sözcükler denir.','“Yanıt” ve “soru” sözcüklerinden hangisi “cevap” ile eş anlamlıdır?','Yanıt']
]
function pack(){
 intro('Bağlantı olmadan çalış','İstediğin dersleri seç. Metin dosyasını daha sonra telefonda veya bilgisayarda açabilirsin.')
 const checks=lessons.map(([title])=>{
  const l=node('label',null,host,'ws-check'),c=node('input',null,l)
  c.type='checkbox';c.checked=true;node('span',title,l);return c
 })
 const info=note('')
 const content=()=>lessons.filter((_,i)=>checks[i].checked).map(([t,b,q,a])=>t+'\n'+b+'\n'+q+'\n\nKontrol • '+a).join('\n\n')
 download('Ders paketini indir','dersler',content)
 const save=host.lastChild
 function update(){save.disabled=!content();info.textContent=checks.filter(c=>c.checked).length+' ders · '+(new Blob([content()]).size+3)+' bayt'}
 checks.forEach(c=>c.onchange=update);update()
}
function resume(){
 const teacher=document.body.classList.contains('ogretmen')
 intro(teacher?'Kriz sınıfı':'Kriz modu',teacher?'Öğretmen koduyla gönderilen kısa dersleri ve yardım isteklerini takip et.':'Kısa dersler ve telafi planınla kaldığın yerden devam et. Cihaz değiştirirken geri yükleme kodunu kullan.')
 button(teacher?'Kriz sınıfını aç':'Kriz modunu aç',()=>location.assign('/kriz.html'+(teacher?'?rol=ogretmen':document.body.classList.contains('ogrenci')?'?rol=ogrenci':'')),host,'lp-next')
}
function language(){
 const words=[['Shadow','Gölge'],['Light','Işık'],['Seed','Tohum'],['Water','Su']]
 let i=0
 intro('İngilizce sözcüğün Türkçesini bul')
 const word=note(''),g=area(),status=node('p','')
 status.setAttribute('role','status')
 function draw(){
  word.textContent=(i+1)+' / 4 · '+words[i][0]
  g.replaceChildren()
  ;[2,0,3,1].forEach(j=>button(words[j][1],()=>{
   if(j!==i){status.textContent='Tekrar dene. İlk harf '+words[i][1][0]+'.';return}
   status.textContent=words[i].join(' = ')+' ✓'
   if(++i<4)draw()
   else{word.textContent='Dört eşleştirme tamamlandı.';g.replaceChildren();button('Tekrar çalış',language,g)}
  },g))
 }
 draw()
}
function roles(){
 intro('Robotik kulübünde eşit görev paylaşımı','Elif ve Zeynep de kod yazmak istiyor. Üç tur boyunca herkese her görevde deneyim kazandır.')
 const people=['Elif','Zeynep','Can'],tasks=['Kodlama','Devre kurma','Sunum']
 let i=0
 const box=note(''),move=button('Görevleri değiştir',()=>{i=(i+1)%3;draw()})
 function draw(){
  box.textContent='Tur '+(i+1)+' / 3\n\n'+people.map((p,j)=>p+' · '+tasks[(i+j)%3]).join('\n')
  move.textContent=i===2?'İlk tura dön':'Görevleri değiştir'
  if(i===2)box.textContent+='\n\nHerkes bir kez kod yazdı, devre kurdu ve sunum yaptı.'
 }
 draw()
}
function sheet(){
 intro('Çarpma alıştırmaları','Düzenlenebilir alıştırma kâğıdını indir. Lisanslı dersler için Açık Kütüphane’yi aç.')
 const library=node('button','Açık Kütüphane');library.type='button';library.dataset.oer=''
 const factor=field('Çarpan',['2','3','4','5','6','7','8','9'])
 const box=note('')
 function generate(){
  const n=Number(factor.value),start=Math.floor(Math.random()*9)
  const rows=Array.from({length:5},(_,i)=>(start+i)%9+1)
  box.textContent=rows.map(x=>n+' × '+x+' = ____').join('\n')+'\n\nYanıt anahtarı · '+rows.map(x=>x*n).join(', ')
 }
 factor.onchange=generate;generate()
 button('Yeni sorular',generate)
 download('Düzenlenebilir kâğıdı indir','carpma',()=>box.textContent+'\n\nDenk · Çarpma alıştırmaları · Bu cihazda oluşturuldu.')
}
function lever(){
 intro('Tahterevalliyi dengele','Solda 2 kg yük merkezden 3 m uzakta. Sağdaki 3 kg yükü hareket ettir. Çubuğun ağırlığını ihmal ediyoruz.')
 const drawing=node('div',null,host,'ws-lab')
 drawing.innerHTML='<div><b>2 kg</b><b>3 kg</b></div>'
 const range=field('Sağdaki uzaklık');range.type='range';range.min=1;range.max=4;range.step=.5;range.value=3
 const box=note('')
 function draw(){
  const x=Number(range.value),d=3*x-6
  drawing.firstChild.style.transform='rotate('+d*3+'deg)'
  drawing.lastChild.lastChild.style.left=(50+x*10)+'%'
  box.textContent='Sağ kol '+x.toLocaleString('tr')+' m · '+(d===0?'Dengede! 2 × 3 = 3 × 2.':d>0?'Sağ taraf aşağıda. Yükü merkeze yaklaştır.':'Sol taraf aşağıda. Yükü merkezden uzaklaştır.')
 }
 range.oninput=draw;draw()
}
function pattern(){
 const rounds=[['● ▲ ● ▲',0],['▲ ▲ ■ ▲ ▲',2],['■ ● ▲ ■ ●',1]]
 let i=0
 function draw(){
  intro('Sırada hangi şekil var?')
  const seq=note(rounds[i][0]+'  ?');seq.classList.add('ws-shapes')
  const group=area(),result=node('p','');result.setAttribute('role','status')
  ;['● Daire','▲ Üçgen','■ Kare'].forEach((t,j)=>button(t,()=>{
   if(j!==rounds[i][1]){result.textContent='Baştaki şekillere tekrar bak.';return}
   if(++i<3)draw()
   else{intro('Üç örüntüyü de tamamladın!');button('Yeniden oyna',pattern)}
  },group))
 }
 draw()
}
function adaptive(){
 quiz('6 eş dilimin 3’ü boyalı. Boyalı bölüm hangi kesirdir?',['6/3','3/6','3/9'],1,'Pay boyalı dilim sayısıdır. Payda tüm dilimlerin sayısıdır.',correct=>{
  if(correct)quiz('3/6 ile hangi kesir aynı miktarı gösterir?',['1/3','2/3','1/2'],2,'3 ve 6’yı 3’e bölersek 1/2 buluruz.',adaptive,'Tekrar dene')
  else{
   quiz('Önce parçaları sayalım. Dört parçadan kaçı boyalı?',['1','2','4'],0,'Tek boyalı parça 1/4 eder.',adaptive,'İlk soruya dön')
   const bars=node('div',null,host,'lp-parts')
   bars.innerHTML='<i></i><i></i><i></i><i></i>'
   bars.children[1].style.background='var(--shade)'
   bars.setAttribute('aria-label','Bir boyalı ve üç boş parça')
   host.insertBefore(bars,host.querySelector('.ws-actions'))
  }
 },'Bana uygun soruyu aç')
}
function exam(){
 const qs=[
 ['120 sayısının dörtte biri kaçtır?',['20','30','40'],1,'120 ÷ 4 = 30.'],
 ['Hangi cisim kendi ışığını üretir?',['Ay','Ayna','Güneş'],2,'Güneş bir ışık kaynağıdır.'],
 ['Hangi cümlede karşılaştırma var?',['Bugün daha sıcak.','Güneş doğdu.','Su içtim.'],0,'“Daha” sözcüğü iki durumu karşılaştırır.']]
 let i=0,wrong=[]
 function draw(){
  if(i===qs.length){
   intro((3-wrong.length)+' / 3 doğru',wrong.length?'Tekrar edilecek sorular':'Üç soruyu da doğru yanıtladın.')
   wrong.forEach(([q,,,why])=>note(q+'\n'+why))
   button('Tekrar çöz',exam);return
  }
  const [q,opts,key]=qs[i]
  intro((i+1)+' / 3 · '+q)
  opts.forEach((t,j)=>button(t,()=>{if(key!==j)wrong.push(qs[i]);i++;draw()}))
 }
 draw()
}
function talent(){
 intro('Bir bulutu nasıl anlatmak istersin?','Puan yok. Bir anlatım yolu seç ve üretmeyi dene.')
 const ways=[['Çizerek','Bulutun su döngüsündeki yolunu üç kareye çiz.'],['Hikâyeyle','Bir damlanın ağzından buluta yolculuğunu anlat.'],['Ritimle','Buharlaşmaya yavaş, yağmura hızlı bir ritim bul.']]
 ways.forEach(([name,task])=>button(name,()=>{
  intro(name,task)
  const idea=field('Fikrini birkaç kelimeyle yaz')
  download('Fikir kartımı indir','fikir',()=>[name,task,idea.value].join('\n'))
  const file=host.lastChild;file.disabled=true;idea.oninput=()=>file.disabled=!idea.value.trim()
  button('Başka bir yol dene',talent)
 }))
}
function mentor(teacher){
 intro(teacher?'Ders tasarım yardımcısı':'Bugün ne öğrenmek istiyorsun?',teacher?'Etkinliği sınıfta kullanmadan önce kontrol edin. Öğrenci adı yazmayın.':'Konu ve hedefini seç. Birlikte adım adım çalışalım.')
 const topic=field('Konu',['Kesirler','Fotosentez','Mevsimler','Işık ve gölge','Paragrafta ana fikir'])
 const goal=field(teacher?'Sınıfın ihtiyacı':'Hedefim',teacher?['Malzemesiz etkinlik','Farklı okuma düzeyleri','Grup çalışması']:['İlk kez öğrenmek','Yanlışımı bulmak','Sınava hazırlanmak'])
 const time=field('Süre',['5 dakika','10 dakika','20 dakika'])
 const detail=field(teacher?'Ek bilgi (isteğe bağlı)':'Nerede takıldın? (isteğe bağlı)')
 detail.placeholder=teacher?'Örn. 6. sınıf, 24 kişi':'Örn. Pay ve paydayı karıştırıyorum'
 const output=node('div',null,host,'ws-output')
 const signal=controller.signal
 let prev={}
 const start=button(teacher?'Ders taslağı oluştur':'Planımı hazırla',()=>generate(false),host,'lp-next')
 host.insertBefore(start,output)
 let busy=false
 async function generate(hint){
  if(busy)return
  busy=true
  const m=parseInt(time.value),a=Math.floor(m*.3)
  const anchor=[
   'Pay seçilen eş parça sayısı, payda bütünün bölündüğü toplam eş parça sayısıdır.',
   'Bitkiler fotosentezde ışık enerjisi, su ve karbondioksit kullanarak besin üretir.',
   'Mevsimler Dünya’nın eksen eğikliği ve Güneş etrafındaki dolanımı ile oluşur.',
   'Işık geçirmeyen cisimler ışığın ulaşmasını engelleyerek gölge oluşturur.',
   'Ana fikir, yazarın metinde iletmek istediği temel düşüncedir.'
  ][topic.selectedIndex]
  const context=[topic.value,goal.value,detail.value,anchor].filter(Boolean).join(' · ')
  const spoken=teacher&&goal.selectedIndex===0
  const fractions=topic.selectedIndex===0
  const q=fractions?('Öğretim örneği seç. Yalnızca bir kelime yaz: ELMA, ŞERİT veya ZAMAN. ELMA bir bütünün parçaları, ŞERİT pay ile paydayı ayırt etme, ZAMAN eşdeğer kesirler içindir. '+(hint?'Önceki seçim için ipucu verilecek. ':'')+context):(hint?'Önceki etkinlik için çözümü vermeyen bir ipucu yaz. ':spoken?'Sadece konuşarak ve hayal ederek uygulanacak sözlü bir tartışma sorusu yaz. Hiçbir araç, çizim, yazı ya da nesne gerektirmesin. ':teacher?'Öğretmen için sınıfta uygulanabilecek erişilebilir bir etkinlik öner. Öğrencilere verilecek yönergeyi yaz. ':'Öğrencinin konuyu anlaması için gündelik hayattan bir örnekle kısa bir uygulama ver. Çözümü açıklama. ')+
    'Sadece iki kısa cümle, en fazla 35 kelime. Selamlama veya matematik kodu kullanma. Süreyi yazma. Konu ve ihtiyaç '+context
  const disabled=[topic,goal,time,detail,start]
  disabled.forEach(el=>el.disabled=true)
  if(!hint)output.replaceChildren()
  const waiting=node('p','Yanıt hazırlanıyor…',output)
  waiting.setAttribute('role','status')
  const fallback=[
   ['Bir kâğıdı dört eş parçaya ayır. Bir parçayı boya.','Dört eş parçanın ikisi bütünün ne kadarıdır?'],
   ['Bir yaprak çiz. Su ve karbondioksitin girişini, ışığın yönünü oklarla göster.','Işık olmazsa besin üretimi nasıl etkilenir?'],
   ['Eğik bir Dünya çiz ve iki yarım küreye gelen ışınları karşılaştır.','İki yarım küre aynı anda neden farklı mevsimler yaşar?'],
   ['Pencereden gelen ışığın önüne bir kitap koy. Gölgeyi gözle.','Işığın önündeki kitabı döndürürsen gölge nasıl değişebilir?'],
   ['Kısa bir paragraf oku ve tekrarlanan ifadelerin altını çiz.','Yazarın asıl söylemek istediğini tek cümleyle nasıl anlatırsın?']
  ][topic.selectedIndex]
  try{
   const result=fractions&&hint&&prev.lastA?.length<10?{source:'Yerel yapay zekâ',text:prev.lastA}:await ask(q.slice(0,500),hint?prev:{},signal)
   if(signal.aborted)return
   const conflict=spoken&&/ka[ğg][ıi]t|kalem|tahta|çiz|yazın|yazdır|tablet|ekran|resim|karton|katla|boya|kesin|kâğı|projeksiyon/i.test(result.text)
   // Keep numerical examples and hints paired. Never display generated definitions here.
   const templates=[
    ['Bir elmayı dört eş dilim olarak hayal et. Üç dilim yediğinde yediğin kısmı kesirle ifade et.','Önce dört eş dilimin hepsini say. Sonra sadece yediklerini say.','Dört eş dilimden biri kalırsa hangi kesir kalır?'],
    ['Sekiz eş bölmeli bir şerit düşün. Üç bölme mavi. Mavi kısmı kesir olarak söyle ve her sayının neyi gösterdiğini anlat.','Pay için mavi bölmeleri, payda için mavi ve renksiz bölmelerin tamamını say.','Bir bölme daha mavi olursa pay ve paydadan hangisi değişir?'],
    ['Bir saati dört eş zaman dilimine ayırdığını düşün. İki dilim süren bir oyun kaç saat sürer? İki farklı kesirle ifade et.','Bir saatin dörtte biri 15 dakikadır. İki dilimin süresini yarım saatle karşılaştır.','Dörtte iki saat ile yarım saat aynı süre midir?']
   ]
   const pick=fractions&&hint&&prev.lastA?.length<10?[prev.lastA]:result.text.toLocaleUpperCase('tr-TR').match(/ELMA|ŞER[İI]T|ZAMAN/)
   const template=templates[pick?.[0]==='ZAMAN'?2:pick?.[0].startsWith('Ş')?1:0]
   const ai=result.source==='Yerel yapay zekâ'&&(fractions?!!pick:!conflict)
   const example=spoken?['Bir elmanın dört eş dilimini hayal edin. Bir dilim yenirse kalan kesri sözlü olarak anlatın.','Kendinizi bir yaprağın yerine koyun. Besin üretmek için neye ihtiyacınız olduğunu anlatın.','Yazın başka bir yarım küreye gittiğinizi hayal edin. Karşılaştığınız mevsimi anlatın.','Güneşli bir günde kendi gölgenizi hayal edin. Gölgenizin nasıl oluştuğunu anlatın.','Herkes aynı konuda bir cümle söylesin. Ortak düşünceyi tek cümlede özetleyin.'][topic.selectedIndex]:fallback[0]
   const generated=fractions?template[hint?1:0]:result.text.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g,'$1/$2').replace(/\$|\*\*/g,'')
   const text=hint?(ai?generated:anchor+' '+fallback[1]):
    [a+' dk · '+(teacher?['Konuyla ilgili bildiklerinizi sırayla söyleyin.','Kavramı sesli okuyup bir şekille anlatın.','İkişerli ekiplerde anlatıcı ve gözlemci seçin.']:['Başlığa bakıp bir tahmin yaz.','Son hatanı kendi sözlerinle anlat.','Hatırladığın iki bilgiyi yaz.'])[goal.selectedIndex],
    (m-2*a)+' dk · '+(ai?generated:example),a+' dk · '+(fractions&&ai?template[2]:fallback[1])].join('\n\n')
   prev={lastQ:q,lastA:fractions&&ai?pick[0]:text}
   waiting.textContent=ai?(fractions?'Yerel yapay zekânın seçtiği ders örneği':'Yerel yapay zekâ · Yanıtı kontrol et.'):conflict?'Öneri malzeme gerektirdi. Hazır örnek gösteriliyor.':result.source.includes('meşgul')?'Model meşgul. Hazır örnek gösteriliyor.':'Yerel model yanıt vermedi. Hazır örnek gösteriliyor.'
   if(!hint)node('p',anchor,output,'ws-anchor')
   const preview=node('article',text,output)
   waiting.scrollIntoView({block:'nearest'})
   if(!hint){
    button('Başka bir ipucu al',e=>{e.currentTarget.remove();generate(true)},output)
    const edit=node('textarea',null,output)
    edit.value=text;edit.hidden=true;edit.rows=6;edit.setAttribute('aria-label','Taslağı düzenle')
    button('Düzenle',e=>{preview.hidden=true;edit.hidden=false;edit.focus();e.currentTarget.remove()},output)
    const link=document.createElement('a')
    button('Metni indir',()=>{
     link.href=URL.createObjectURL(new Blob([topic.value+'\n'+edit.value],{type:'text/plain;charset=utf-8'}))
     link.download='Denk-plan.txt';link.click();const url=link.href;setTimeout(()=>URL.revokeObjectURL(url),3000)
    },output)
   }
  }catch{if(!signal.aborted)waiting.textContent='Tekrar dene.'}
  finally{busy=false;disabled.forEach(el=>el.disabled=false)}
 }
 ;[topic,goal,time,detail].forEach(el=>el.oninput=()=>output.replaceChildren())
}
function rejoin(){
 intro('Bugün yeniden başlamak için neye ihtiyacın var?','Bu seçim öğretmenine gönderilmez.')
 ;[['Dersi kaçırdım','Defterdeki son başlığı bul.','Bir arkadaşından dersin iki ana fikrini öğren.','Anlamadığın noktayı öğretmenine sor.'],
 ['İnternetim kesiliyor','İnternetsiz ders paketini indir.','Bir konuyu kâğıtta çalış.','Bağlantı geldiğinde sorunu ilet.'],
 ['Çok ödev birikti','En yakın teslim tarihini bul.','Bir ödevi 5 dakikalık parçalara böl.','Öğretmeninden öncelik sırası iste.']].forEach(([why,...steps])=>button(why,()=>{
  intro('Küçük bir adımla başla',why);list(steps);button('Başka bir engel seç',rejoin)
 }))
}
function support(){
 intro('Nasıl destek isteyebilirsin?','Kendine uygun bir konuşma örneği oluştur. Seçimin kaydedilmez veya gönderilmez.')
 const feeling=field('Bugün',['Çekiniyorum','Yorgunum','Kendimi yalnız hissediyorum'])
 const need=field('İhtiyacım',['Bir örnek daha','Birlikte çalışmak','Kısa bir mola'])
 const box=note('')
 const draw=()=>box.textContent=feeling.value+'. '+['Konuyu başka bir örnekle anlatabilir misiniz?','Bir arkadaşımla çalışabilir miyim?','Kısa bir ara verip yeniden başlayabilir miyim?'][need.selectedIndex]
 feeling.onchange=need.onchange=draw;draw()
}
function trade(){
 intro('Raf üretiminde kesim planı','240 cm tahtadan eşit raflar çıkar. Bu örnekte kesim payı yok. Hedefin en az 4 raf ve sıfır artık.')
 const width=field('Raf uzunluğu');width.type='range';width.min=35;width.max=85;width.step=5;width.value=55
 const box=note('')
 function draw(){
  const w=+width.value,n=Math.floor(240/w),left=240%w
  box.textContent=w+' cm × '+n+' raf · '+left+' cm artık'+(!left&&n>=4?' · Hedef tamamlandı!':'')
  const strip=node('div',null,box,'ws-strip')
  for(let i=0;i<n;i++)node('span',w,strip).style.width=w/2.4+'%'
 }
 width.oninput=draw;draw()
}
function week(){
 intro('Bir haftalık öğrenme günlüğü','Bu sekmede ilerlemeni işaretle. Her gün 5 dakika ayır.')
 const skill=field('Bu hafta',['Yeni bir dil','Gözlem çizimi','Zihinden hesap'])
 const tasks=['Bir sözcük öğren ve cümlede kullan.','Yakınındaki bir nesneyi çiz.','İki sayıyı zihinden topla ve kontrol et.']
 function draw(){
  while(skill.parentElement.nextSibling)skill.parentElement.nextSibling.remove()
  note(tasks[skill.selectedIndex])
  list(Array.from({length:7},(_,i)=>(i+1)+'. gün · Çalıştım'),'week'+skill.selectedIndex)
 }
 skill.onchange=draw;draw()
}
function family(){
 intro('Bir masayı iki kişi ölçün','Aynı kenarı önce kendi karışınla, sonra bir aile üyesinin karışıyla ölç.')
 const values=['Benim sonucum','Ailemin sonucu'].map(t=>{const f=field(t);f.type='number';f.min=1;f.max=100;return f})
 const box=note('İki ölçümü de gir.')
 values.forEach(f=>f.oninput=()=>{
  if(!values.every(n=>n.value&&n.validity.valid)){box.textContent='1 ile 100 arasında iki tam sayı gir.';return}
  const d=Math.abs(values[0].value-values[1].value)
  box.textContent='Fark '+d+' karış. '+(d?'Karış uzunluklarınız farklı olabilir.':'İki sayım da aynı çıktı.')+' Aynı kenarı bir de santimetreyle ölçün. Ortak birim neyi kolaylaştırdı?'
 })
}
function source(){
 intro('“Yarın bütün okullar tatil!”','Bu kurgusal paylaşımı iletmeden önce hangi kanıtları ararsın?')
 const clues=['Paylaşım geçen yıl yazılmış.','Yazarın kimliği belirsiz.','Okulun bugünkü duyurusunda tatil bilgisi yok.']
 const group=area()
 ;['Tarihi aç','Yazarı incele','Okulla karşılaştır'].forEach((t,i)=>button(t,e=>{e.currentTarget.disabled=true;note(clues[i])},group))
 const decision=field('Kararın',['Hemen paylaşırım','Doğrulamadan paylaşmam'])
 button('Kararımı kontrol et',()=>{
   const box=host.querySelector('.ws-verdict')||node('article','',host,'ws-verdict')
   box.textContent=(decision.selectedIndex?'İyi karar. ':'Önce dur. ')+'Eski ve kaynağı belirsiz bir duyuru bugünü kanıtlamaz.'
 })
}
function fair(){
 intro('Aynı başarı, farklı bağlantı','İki öğrenci de 8 soruyu doğru çözdü. Deneme kuralı, çevrimdışı teslimden iki puan kesiyor. Destek önerisi 7 puanın altında çıkıyor.')
 const label=node('label',null,host,'ws-check'),c=node('input',null,label)
 c.type='checkbox';c.checked=true;node('span','Bağlantı türünü puana kat',label)
 const box=note('')
 function draw(){
  box.textContent='Çevrimiçi teslim · 8/10\nÇevrimdışı teslim · '+(c.checked?'6/10 · Destek önerildi':'8/10')+'\n\n'+(c.checked?'Bağlantı farkı sonucu değiştirdi. Kutuyu kaldır ve tekrar karşılaştır.':'İki çalışma eşit değerlendirildi. Öğrenme desteğini belirlemek için hatalara ve öğrencinin görüşüne de bak.')
 }
 c.onchange=draw;draw()
 node('small','Bu örnek gerçek öğrenci notlarını değiştirmez.')
}
