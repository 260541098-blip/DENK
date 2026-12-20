// Use the active tab's learner, never the last student on a shared device.
import {watchParentLook,currentLook,applyLook,illustration} from './study-look.js'
const body=document.body
const root=document.documentElement
const path=location.pathname
const kind=path.startsWith('/anlatim/')?'clip':path.startsWith('/lab/deneyler/')?'free':path.startsWith('/oyun')?'play':path.startsWith('/ders')?'class':'guide'
for(const href of ['/css/study-look.css','/css/learning-look.css']){
 if(document.querySelector('link[href="'+href+'"]'))continue
 const l=document.createElement('link')
 l.rel='stylesheet';l.href=href;document.head.append(l)
}
const locationByKind={guide:'header .brand',free:'header #baslik',clip:'header',play:'.oyun-kimlik',class:'header .brand'}
let signature=''
function refresh(){
 const active=kind!=='class'||body.dataset.role==='student'
 if(!active){
  if(body.dataset.learning){
   delete body.dataset.learning
   delete body.dataset.palette
   delete body.dataset.skin
   document.getElementById('study-scenery')?.remove()
   document.getElementById('theme-mark')?.remove()
   signature=''
  }
  return
 }
 const p=currentLook(true)
 const contrast=root.classList.contains('hc')||root.dataset.theme==='contrast'
 const sig=JSON.stringify([p,root.dataset.theme,root.className,root.dataset.saver])
 if(signature===sig)return
 signature=sig
 body.dataset.learning=kind
 applyLook(p)
 const anchor=document.querySelector(locationByKind[kind])
 document.getElementById('theme-mark')?.remove()
 if(anchor&&!contrast&&!p.simple&&p.name!=='classic'&&root.dataset.saver!=='on'){
  const mark=document.createElement('span')
  mark.id='theme-mark';mark.setAttribute('aria-hidden','true')
  mark.innerHTML=illustration({...p,pet:'auto'},'')
  if(kind==='free')anchor.before(mark)
  else if(kind==='clip')anchor.prepend(mark)
  else anchor.append(mark)
 }
}
refresh()
if(kind==='class'){
 watchParentLook()
 new MutationObserver(refresh).observe(body,{attributes:true,attributeFilter:['data-role']})
}
new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['class','data-theme','data-saver']})
window.addEventListener('pageshow',refresh)
window.addEventListener('storage',e=>{
 if(!e.key||/^denk-(colors|skin|pending-style)-v1:/.test(e.key))refresh()
})

