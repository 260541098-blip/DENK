import {tabLanguage,setLanguage} from './i18n.js'
const course=location.pathname.startsWith('/ders')
setLanguage(course&&sessionStorage.getItem('denk.course.ku')?'ku':tabLanguage())
document.addEventListener('denk:course-locale',e=>setLanguage(sessionStorage.getItem('denk.course.ku')?'ku':tabLanguage()))
document.addEventListener('denk:save-course-locale',e=>{
 const lang=e.detail
 if(lang==='ku'){sessionStorage.setItem('denk.course.ku','1');return setLanguage('ku')}
 sessionStorage.removeItem('denk.course.ku')
 try{
  const role=document.body.dataset.role
  if(role==='teacher'||role==='parent'){
   sessionStorage.setItem('denk.lang.'+role,lang)
   const entry=JSON.parse(sessionStorage.getItem('es_tab_access')||'null')
   if(entry?.role===role){
    entry.patch={...entry.patch,lang}
    sessionStorage.setItem('es_tab_access',JSON.stringify(entry))
   }
  }
  const id=sessionStorage.getItem('es_student')
  if(id&&document.body.dataset.role==='student'){
   const key='denk.bridge.1.'+id
   localStorage.setItem(key,JSON.stringify({...JSON.parse(localStorage.getItem(key)||'{}'),lang,base:lang,stage:1}))
  }
 }catch{}
 setLanguage(lang)
})
