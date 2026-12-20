import {setLanguage,translate} from './i18n.js'
import {arabic,voiceMap} from './bridge-ar.js'
Object.assign(arabic,{'Minik Denk':'دينك للصغار','4–6 yaş için sesli oyunlar':'ألعاب صوتية بالتركية لعمر ٤–٦ سنوات','Açık Kütüphane':'المكتبة المفتوحة','Oku, dinle veya indir':'اقرأ أو استمع أو نزّل','Geleceğimi keşfediyorum':'أكتشف مستقبلي','8 meslek ve uygulamalı görevler':'ثماني مهن ومهام عملية','Esnek ders':'درس مرن','5, 10 veya 15 dakika':'5 أو 10 أو 15 دقيقة'})
const get=(map,k)=>Object.hasOwn(map,k)?map[k]:null
export function normalizeFill(q,v){
 if(typeof v!=='string'||!get(arabic,q.text))return v
 if(/^(winter|hiver)$/i.test(v.trim()))return 'kış'
 if(/^(photosynthesis|photosynthèse|photosynthese|fotosynthese)$/i.test(v.trim()))return 'fotosentez'
 const s=v.trim().normalize('NFC').replace(/[\u064b-\u065f\u0640]/g,'')
 if(['الشتاء','شتاء','فصل الشتاء'].includes(s))return 'kış'
 if(['البناء الضوئي','التمثيل الضوئي','التركيب الضوئي'].includes(s))return 'fotosentez'
 return v
}
export function installMenu(play){
 let active='tr'
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-say]')
  if(!b||active!=='ar')return
  const key=Object.keys(voiceMap).find(s=>b.dataset.say.startsWith(s))
  const t=key?arabic[key]:get(arabic,b.dataset.say)||get(arabic,b.dataset.say.replace(/^Öğretmeninden duyuru: /,''))
  if(!t)return
  e.stopImmediatePropagation()
  play(b,key?voiceMap[key]:null,'ar',t)
 },true)

 return l=>{active=l;setLanguage(l)}
}
