// Reading preferences are tab-scoped to avoid borrowing another pupil's theme.
// Only the small set of visual choices below may travel with a local notebook.
import {presets,accents,landscape} from './color-art.js'
import {themes} from './skin-art.js'
const skinNames=['forest','space','sketch','ocean','pixel']
const pets=['pati','pof','bilge','tosbi','buz','bal']
const html=document.documentElement
document.addEventListener('error',e=>{
  if(e.target?.matches?.('.companion img'))e.target.remove()
},true)
function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function choice(v,min,max,fallback){return Number.isInteger(v)&&v>=min&&v<=max?v:fallback}
function clean(s){
  return {theme:choice(s?.theme,0,5,0),tone:choice(s?.tone,0,2,1),accent:choice(s?.accent,-1,5,-1),
    simple:s?.simple===true,paused:s?.paused===true,name:skinNames.includes(s?.name)?s.name:'classic',pet:pets.includes(s?.pet)?s.pet:'auto'}
}
export function currentLook(student=false){
  let id=''
  try{if(student)id=encodeURIComponent(sessionStorage.getItem('es_student')||'')}catch{}
  if(!id)return clean(read('denk-colors-v1:entry'))
  let pet
  try{pet=localStorage.getItem('denk-pet-v1:'+id)}catch{}
  return clean({...read('denk-colors-v1:student:'+id),...read('denk-skin-v1:'+id),pet,...read('denk-pending-style-v1:'+id)})
}
export function bookLook(key){
  const student=new URLSearchParams(location.search).get('rol')==='ogrenci'
  let owner=''
  try{if(student)owner=sessionStorage.getItem('es_student')||''}catch{}
  const selection=currentLook(!!owner)
  if(!key)return selection
  const saved='denk.notebook-colors.v1.'+key
  const previous=read(saved)
  // Never repaint a saved journal with a sibling's preference on a shared tablet.
  if(previous&&(!owner||previous.owner!==owner))return clean(previous)
  try{localStorage.setItem(saved,JSON.stringify({...selection,owner}))}catch{}
  return selection
}
function mix(a,b,x) {
  return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-x)+parseInt(b.slice(i,i+2),16)*x).toString(16).padStart(2,'0'))
    .join('')
}
function colors(p){
  const [,bg,end,ink,sub,a,deep,soft,vivid] = presets[p.theme]
  const dark = p.theme===5 || html.classList.contains('dark') || html.dataset.theme==='dark'
  const night=p.accent<0?['#a5daff','#96edbc','#ffc28b','#debeff','#89edfa','#ffcf69'][p.theme]:accents[p.accent][2]
  return {
    start:dark&&p.theme!==5?mix('#101525',bg,.09):[mix(bg,soft,.47),bg,mix(bg,deep,.31)][p.tone],
    end:dark&&p.theme!==5?mix('#121737',deep,.3):end,
    card:dark?(p.theme===5?[soft,vivid,'#354783'][p.tone]:mix('#142039',deep,[.09,.16,.24][p.tone])):[soft,vivid,mix(bg,soft,.39)][p.tone],
    ink:dark?'#f5f6ff':ink,sub:dark?'#d6e0f6':sub,
    accent:dark?night:p.accent<0?a:accents[p.accent][1],on:dark?'#142249':'#fff'
  }
}
export function printColors(p){
  const c=colors(p)
  return 'body.bp-page{background:linear-gradient('+c.start+','+c.end+') fixed;--text:'+c.ink+';--surface:'+c.card+';--action:'+c.accent+';--on-action:'+c.on+';color:'+c.ink+'}'
}
export function applyLook(p){
  const body=document.body
  body.dataset.palette=p.theme
  body.dataset.skin=p.name
  body.toggleAttribute('data-paused',p.paused)
  body.toggleAttribute('data-simple',p.simple)
  body.toggleAttribute('data-night',p.theme===5||html.classList.contains('dark')||html.dataset.theme==='dark')
  for(const [k,v] of Object.entries(colors(p)))body.style.setProperty('--cx-'+k,v)
  let scene=document.getElementById('study-scenery')
  if(!scene){scene=document.createElement('div');scene.id='study-scenery';body.prepend(scene)}
  if(scene.dataset.id!==String(p.theme)){scene.innerHTML=landscape(p.theme);scene.dataset.id=p.theme}
}
export function illustration(p,fallback){
  const i=skinNames.indexOf(p.name)
  if(p.simple)return ''
  const motif=i>=0?'<svg aria-hidden="true" class="study-scene" viewBox="0 0 400 360">'+themes[i]().replace(/(id="|url\(#)/g,'$1study-')+'</svg>':fallback
  const img=p.pet!=='auto'&&html.dataset.saver!=='on'?'<img alt="" width="110" height="110" src="/img/pets/'+p.pet+'.webp" decoding="async">':''
  return '<div class="companion" aria-hidden="true" data-skin="'+p.name+'" '+(p.paused?'data-paused':'')+'>'+motif+img+'</div>'
}
export function symbol(name){
  const path={
    plan:'M7 3v4m10-4v4M3 10h18M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3M9 15l2 2 4-4',
    library:'M12 21V6Q8 3 2 5v14q6-2 10 2 4-4 10-2V5q-6-2-10 1',
    contact:'M3 19l1-4a9 8 0 1 1 4 4zM8 11h.1m4 0h.1m4 0h.1',
    past:'M4 9a9 9 0 1 1 1 8M2 4v6h6m4-3v6l4 2',
    codes:'M8 11V8a4 4 0 0 1 8 0v3M5 11h14v10H5zM12 15v2',
    restore:'M12 3v12m-5-5 5 5 5-5M3 16v4h18v-4',
    new:'M12 5v14m-7-7h14',
    back:'M20 12H4m7-7-7 7 7 7',
    listen:'M4 16v-4a8 8 0 0 1 16 0v4M4 13h4v7H4zm12 0h4v7h-4z'
  }[name]
  return path?'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>':''
}

// The parent palette is independent from the learner; follow entrance colours by default.
export function parentLook(){
 const source=currentLook(false)
 const override=read('denk-colors-v1:parent')
 if(override&&Number.isInteger(override.theme)&&override.theme>=0&&override.theme<6)
   return clean({...source,theme:override.theme,accent:-1})
 return source
}
export function watchParentLook(){
  const body=document.body
  let last
  function refresh(){
    const parent=body.classList.contains('veli')||body.dataset.role==='parent'
    if(!parent){
      if(last){
        delete body.dataset.parentPalette
        delete body.dataset.parentNight
        for(const k of Object.keys(last))body.style.removeProperty('--family-'+k)
        last=null
      }
      return
    }
    const p=parentLook()
    const picker=document.querySelector('#parent-color')
    if(picker)picker.value=String(p.theme)
    const next=colors(p)
    body.dataset.parentPalette=p.theme
    body.toggleAttribute('data-parent-night',p.theme===5||html.classList.contains('dark')||html.dataset.theme==='dark')
    for(const [k,v] of Object.entries(next))if(last?.[k]!==v)body.style.setProperty('--family-'+k,v)
    last=next
  }
  new MutationObserver(refresh).observe(html,{attributes:true,attributeFilter:['class','data-theme']})
  new MutationObserver(refresh).observe(body,{attributes:true,attributeFilter:['data-role']})
  const picker=document.querySelector('#parent-color')
  if(picker){
    presets.forEach(([title],i)=>picker.add(new Option(title,String(i))))
    picker.onchange=()=>{
      const selected=Number(picker.value)
      try{
        if(currentLook(false).theme===selected)localStorage.removeItem('denk-colors-v1:parent')
        else localStorage.setItem('denk-colors-v1:parent',JSON.stringify({theme:selected}))
      }catch{picker.value=String(parentLook().theme)}
      refresh()
    }
  }
  window.addEventListener('storage',e=>{if(!e.key||['denk-colors-v1:entry','denk-colors-v1:parent'].includes(e.key))refresh()})
  window.addEventListener('pageshow',refresh)
  refresh()
}
