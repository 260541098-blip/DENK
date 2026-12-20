// One UI locale per tab. Turkish remains the storage / answer-key language.
import {languages,labels} from './labels.js'
const locales=Object.keys(languages)
const valid=l=>Object.hasOwn(languages,l)||(l==='ku'&&location.pathname.startsWith('/ders'))
const get=(d,s)=>d&&Object.hasOwn(d,s)?d[s]:null
const menu=Object.fromEntries(locales.map(l=>[l,Object.fromEntries(Object.keys(labels.tr).map(k=>[labels.tr[k],labels[l][k]]))]))
const dayNames='Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(' ')
let pack,pending,active='tr',ready=false
const normalize=s=>s.replace(/\s+/g,' ').trim()
const rules=[
 [/^No (\d+)$/,'الرقم $1|No. $1|Nr. $1|N° $1'],
 [/^(.+?)[’'](?:nın|nin|nun|nün|ın|in|un|ün) velisi$/,'وليّ أمر $1|Parent of $1|Elternteil von $1|Parent de $1'],
 [/^Öğrenci No (\d+)$/,'رقم الطالب $1|Student ID $1|Schülernummer $1|Numéro d’élève $1'],
 [/^(\d+) sa (\d+) dk$/,'$1 س $2 د|$1 h $2 min|$1 Std. $2 Min.|$1 h $2 min'],
 [/^(\d+) bağlı$/,'متصلون $1|$1 online|$1 online|$1 en ligne'],
 [/^(\d+) öğrenci çalışıyor$/,'يدرس الآن $1|$1 studying now|$1 lernen gerade|$1 en activité'],
 [/^(\d+) yeni$/,'جديد $1|$1 new|$1 neu|$1 nouveau'],
 [/^(\d+) materyal$/,'عدد الموارد $1|Resources $1|Materialien $1|Ressources $1'],
 [/^(\d+) \/ (\d+) adım$/,'الخطوة $1 من $2|Step $1 of $2|Schritt $1 von $2|Étape $1 sur $2'],
 [/^(\d+) öğrenci için tekrar önerisi$/,'مراجعة مقترحة لعدد $1 من الطلاب|Review for $1 students|Wiederholung für $1 Lernende|Révision pour $1 élèves'],
 [/^(.+) derste şu ayarları kullanıyor:$/,'إعدادات $1 في الدرس|Class settings for $1|Einstellungen von $1|Réglages de $1'],
 [/^(\d+) sa$/,'$1 س|$1 h|$1 Std.|$1 h'],
 [/^(\d+) sn$/,'$1 ث|$1 s|$1 Sek.|$1 s'],
 [/^Kod ([A-F0-9]+)$/,'الرمز $1|Code $1|Code $1|Code $1'],
 [/^Cihaz ([A-F0-9]+)$/,'الجهاز $1|Device $1|Gerät $1|Appareil $1'],
 [/^(.+) paylaşımlı$/,'$1 مشترك|$1 shared|$1 geteilt|$1 partagé'],
 [/^(\d+) oksijen kabarcığı$/,'فقاعات الأكسجين $1|Oxygen bubbles $1|Sauerstoffblasen $1|Bulles d’oxygène $1'],
 [/^(\d+)% \(Orta\)$/,'$1% (متوسط)|$1% (medium)|$1% (mittel)|$1% (moyen)'],

 [/^Merhaba,? (.+)$/,'مرحبًا، $1|Hello, $1|Hallo, $1|Bonjour, $1'],
 [/^Tekrar hoş geldin(?:iz)?, (.+)$/,'أهلاً بعودتك، $1|Welcome back, $1|Willkommen zurück, $1|Bon retour, $1'],
 [/^(\d+)\. [Ss]ınıf$/,'الصف $1|Grade $1|Klasse $1|Classe $1'],
 [/^(\d+)\. gün$/,'اليوم $1|Day $1|Tag $1|Jour $1'],
 [/^(\d+) öğrenci$/,'عدد الطلاب $1|Students $1|Lernende $1|Élèves $1'],
 [/^(\d+) yanlış$/,'أخطاء $1|$1 incorrect|$1 falsch|$1 incorrectes'],
 [/^(\d+) boş$/,'بلا إجابة $1|$1 blank|$1 offen|$1 sans réponse'],
 [/^(\d+) doğru$/,'إجابات صحيحة $1|$1 correct|$1 richtig|$1 correctes'],
 [/^(\d+) kısmen doğru$/,'إجابات جزئية $1|$1 partially correct|$1 teilweise richtig|$1 partiellement correctes'],
 [/^(\d+) soru$/,'عدد الأسئلة $1|Questions $1|Fragen $1|Questions $1'],
 [/^Soru (\d+(?: \/ \d+)?)()$/,'السؤال $1$2|Question $1$2|Frage $1$2|Question $1$2'],
 [/^(\d+) (?:dk|dakika)$/,'$1 د|$1 min|$1 Min.|$1 min'],
 [/^(\d+) dk önce$/,'قبل $1 دقيقة|$1 min ago|vor $1 Min.|il y a $1 min'],
 [/^(\d+) sa önce$/,'قبل $1 ساعة|$1 h ago|vor $1 Std.|il y a $1 h'],
 [/^(\d+) ödevi bitirdin, (\d+) ödev bekliyor\.$/,'أنهيت $1 من الواجبات، وبقي $2.|Assignments completed $1, pending $2.|Aufgaben erledigt $1, offen $2.|Devoirs terminés $1, en attente $2.'],
 [/^(\d+) ödevi bitirdin\.$/,'أنهيت $1 من الواجبات.|Assignments completed $1.|Erledigte Aufgaben $1.|Devoirs terminés $1.'],
 [/^(\d+) sorudan (\d+) tanesini cevapladın(, (\d+) tanesi boş)?\.$/,'أجبت عن $2 من $1.|You answered $2 of $1 questions.|Du hast $2 von $1 Fragen beantwortet.|Tu as répondu à $2 questions sur $1.'],
 [/^(\d+) sorunun hepsini cevapladın\.$/,'أجبت عن كل الأسئلة وعددها $1.|You answered all $1 questions.|Du hast alle $1 Fragen beantwortet.|Tu as répondu aux $1 questions.'],
 [/^(\d+) soru boş\. Yine de teslim edilsin mi\?$/,'عدد الأسئلة الفارغة $1. هل تريد التسليم؟|$1 left blank. Submit anyway?|$1 unbeantwortet. Trotzdem abgeben?|$1 sans réponse. Envoyer quand même ?']
]
function match(s,l,index,depth){
 if(l==='ku'){
  const lookup=t=>get(pack?.ku,t)||t
  if(/^Merhaba, /.test(s))return 'Silav, '+s.slice(9)
  return lookup(s)
 }
 if(/^(?:Prof\. )?Dr\. |^(?:Elif Kaya|Ayşe Kaya|Zeynep Arslan|Mert Yıldız|Baran Demir|Hakan Demir|Selin Aydın)$/.test(s))return s
 if(!s||depth>5||!/[a-zA-ZÇĞİÖŞÜçğıöşü]/.test(s))return s
 if(['Pati','Bal','Pof','Bilge','Tosbi','Buz','Elif','Selin','Ayşe','Mert','Baran','Zeynep','Hakan','Denk','PIN','Türkçe','English','Deutsch','Français','Kurmancî'].includes(s))return s
 const sub=t=>match(t,l,index,depth+1)
 const take=str=>{
  const item=str?.split('|')[index]
  return item&&!item.includes('<unk>')?item:null
 }
 const direct=take(get(pack?.manual,s))||get(menu[l],s)||(l==='ar'&&get(pack?.arabic,s))||take(get(pack?.student,s))||take(get(pack?.lab,s))
 if(direct)return direct
 for(const [re,line] of [...rules,...(pack?.patterns||[])]){
  if(re.test(s)&&take(line))return s.replace(re,take(line))
 }
 if(!s.includes(' · ')&&s.endsWith(' oluşturuldu'))return ['تاريخ الإنشاء','Created','Erstellt','Créé'][index]+' '+sub(s.slice(0,-' oluşturuldu'.length))
 if(s.startsWith('Öğrenci nedenleri: '))return sub('Öğrenci nedenleri')+': '+sub(s.slice('Öğrenci nedenleri: '.length))
 if(s.includes(' · ')&&s.endsWith('. sınıf'))return s.split(' · ').map(sub).join(' · ')
 const grades=s.match(/^([\d, ]+)\. sınıf$/)
 if(grades)return ['الصفوف ','Grades ','Klassen ','Classes '][index]+grades[1]
 const lab=/^\/(lab|minik)\//.test(location.pathname)&&pack?.labText?.(s,l)
 if(lab&&lab!==s)return lab
 if(s.startsWith(': '))return ': '+sub(s.slice(2))
 if(s.startsWith('Süre '))return ['المدة','Time','Dauer','Durée'][index]+' '+s.slice(5).replace(/(\d+) (dk|sn|sa)/g,part=>sub(part))
 if(s.endsWith(' tarihli not'))return ['ملاحظة','Note','Notiz','Note'][index]+' · '+sub(s.slice(0,-12))
 if(s.includes(' · '))return s.split(' · ').map(sub).join(' · ')
 if(s.includes(' → '))return s.split(' → ').map(sub).join(l==='ar'?' ← ':' → ')
 const count=s.match(/^(.+?) (\([\d /]+\))$/)
 if(count&&sub(count[1])!==count[1])return sub(count[1])+' '+count[2]
 const suffix=s.match(/^(.+?) (\(\d+\)|\d+\/\d+|[→↗↓])$/)
 if(suffix)return sub(suffix[1])+' '+suffix[2]
 const lead=s.match(/^([A-F]\)|\d+\.|[✓✕+↗←→▶↺✦•·])\s*(.+)$/u)
 if(lead&&sub(lead[2])!==lead[2])return lead[1]+' '+sub(lead[2])
 if(/^Son gün /.test(s))return ['آخر موعد','Due','Fällig','Échéance'][index]+' '+sub(s.slice(8))
 const date=s.match(/^(\d{1,2}) (\S+)(.*)$/)
 if(date&&dayNames.includes(date[2]))return date[1]+' '+new Intl.DateTimeFormat(l,{month:'long'}).format(new Date(2025,dayNames.indexOf(date[2]),1))+date[3]
 const val=take(get(pack?.general,s))
 if(val)return val
 const quote=s.match(/^“(.+)”$/)
 if(quote)return '“'+sub(quote[1])+'”'
 const pair=s.match(/^([^:]+): (.+)$/)
 if(pair)return sub(pair[1])+': '+sub(pair[2])
 if(/[.:!?…]$/.test(s)){
  const base=s.slice(0,-1)
  if(sub(base)!==base)return sub(base)+s.at(-1)
 }
 return s
}
export function translate(s,l=document.documentElement.lang){
 if(!s||!valid(l)||l==='tr'||typeof s!=='string')return s
 if(l==='ar'&&/^\d+ \/ \d+$/.test(s.trim()))return '\u2066'+s+'\u2069'
 const key=normalize(s),value=match(key,l,locales.indexOf(l)-1,0)
 return value===key?s:s.replace(s.trim(),()=>value)
}
const source=new WeakMap()
const attrs=['aria-label','placeholder','title','alt','aria-valuetext','aria-description','data-label']
const exclude='style,script,noscript,[contenteditable],code,[translate="no"],#bridge,#bridge-dict,#lang-bar,body:not(.index) #cx-owner,.row-link,.pick-name,.reply-list,#app-language option,[name=lang] option,.db-local,.db-original,#eq-lang,#eq-topic,#eq-lesson,#eq-grade,#equal-card article [lang],.lb-card [lang],.gl-ar,.gl-en,option:not([value]),[data-original-text]'
function write(node,field){
 const value=field?node.getAttribute(field):node.data
 if(!value?.trim()||value.length>3000)return
 const record=source.get(node)||new Map(),last=record.get(field)
 const raw=last?.result===value?last.raw:value
 const result=translate(raw,active)
 if(result===value)return
 record.set(field,{raw,result});source.set(node,record)
 if(field)node.setAttribute(field,result)
 else node.data=result
}
function paint(root){
 if(!root?.isConnected)return
 if(root.nodeType===3){if(root.parentElement&&root.parentElement.tagName!=='TEXTAREA'&&!root.parentElement.closest(exclude))write(root);return}
 if(root.nodeType!==1)return
 for(const el of root.matches('.db-local')?[root]:root.querySelectorAll('.db-local')){
  const raw=el.dataset.label,t=translate(raw,active)
  if(!raw)continue
  el.hidden=raw===t
  if(t!==el.textContent)el.textContent=t
 }
 if(root.closest(exclude))return
 const tree=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode(n){
  return n.nodeType===1&&n.matches(exclude)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT
 }})
 let n=root
 do{
  if(n.nodeType===3){if(n.parentElement.tagName!=='TEXTAREA')write(n)}
  else for(const k of attrs)if(n.hasAttribute(k)&&(k!=='data-label'||n.matches('td,th')))write(n,k)
 }while((n=tree.nextNode()))
}
function watch(){
 if(active==='tr')return
 observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributeFilter:attrs})
 const title=document.querySelector('title')
 if(title)observer.observe(title,{childList:true,subtree:true,characterData:true})
}
const observer=new MutationObserver(records=>{
 observer.disconnect()
 try{
  const roots=new Set()
  for(const r of records){
   if(r.type==='childList')r.addedNodes.forEach(n=>roots.add(n))
   else roots.add(r.target)
  }
  for(const n of roots)paint(n)
 }finally{watch()}
})
function render(){
 observer.disconnect()
 try{
  paint(document.body)
  paint(document.querySelector('title'))
 }finally{watch()}
}
export function setLanguage(lang){
 const l=valid(lang)?lang:'tr',doc=document.documentElement
 if(ready&&active===l&&doc.lang===l&&doc.dir===(l==='ar'?'rtl':'ltr'))return
 active=l;ready=true
 doc.lang=l;doc.dir=l==='ar'?'rtl':'ltr'
 document.body.dataset.bridge=l
 const picker=document.querySelector('#app-language')
 if(picker)picker.value=l
 if(l!=='ku')try{sessionStorage.setItem('denk.ui.lang',l)}catch{}
 if(l!=='tr'&&!pack)loadPack()
 render()
}
export function loadPack(){
  return pending??=import('./i18n-packs.js').then(p=>{
   pack=p;render()
   if(navigator.serviceWorker)navigator.serviceWorker.ready.then(reg=>reg.active?.postMessage({type:'denk:cache-locales'})).catch(()=>{})
   document.dispatchEvent(new Event('denk:translated'));return p
  }).catch(err=>{pending=null;ready=false;console.error('Language pack',err)})
}
export function tabLanguage(){
 try{
  const tab=sessionStorage.getItem('denk.ui.lang')
  if(valid(tab))return tab
  const v=JSON.parse(localStorage.getItem('es_a11y')||'{}').lang
  if(valid(v))return v
 }catch{}
 return 'tr'
}
