import {api,esc,getPrefs,setPrefs,icon,tts,toast} from './common.js'
import {lessons,plan} from './lessons.js'
import {languages,labels} from './labels.js'
import {installMenu} from './bridge-menu.js'
const $=s=>document.querySelector(s)
let owner='',pref={},level=1,chosen=null,answer=null,expanded=false,rows,session=0,halt=()=>{}
const dir=l=>l==='ar'?'rtl':'ltr'
const read=(id)=>{try{return JSON.parse(localStorage.getItem('denk.bridge.1.'+id))||{}}catch{return {}}}
function store(){
 if(owner&&sessionStorage.getItem('es_student')===owner)try{localStorage.setItem('denk.bridge.1.'+owner,JSON.stringify(pref))}catch{}
}
const locale=()=>Object.hasOwn(languages,pref.lang)?pref.lang:'tr'
const lang=()=>pref.stage>2?'tr':locale()
const options=(pairs,v)=>pairs.map(([id,text])=>`<option ${Object.hasOwn(languages,id)?'lang="'+id+'" dir="'+dir(id)+'" ':''}value="${id}" ${String(id)===String(v)?'selected':''}>${esc(text)}</option>`).join('')
const globe='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/></svg>'
const menu=installMenu(play)
export function syncLangBar(){
 const bar=$('#lang-bar')
 if(!bar)return
 const id=sessionStorage.getItem('es_student')
 if(!id)return
 if(owner!==id){
  owner=id;pref=read(id);chosen=answer=null;expanded=false
  level=pref.grade||8
  const entry=sessionStorage.getItem('denk.entry.lang')
  sessionStorage.removeItem('denk.entry.lang')
  if(entry&&Object.hasOwn(languages,entry)){pref.lang=entry;pref.stage=1}
  if(!Object.hasOwn(languages,pref.lang))pref.lang=getPrefs().lang
  if(!Array.isArray(pref.answers))pref.answers=[]
  pref.base=locale()
  pref.stage=pref.stage||1
  store()
  if(getPrefs().lang!==pref.base)setPrefs({lang:pref.base})
 }else if(getPrefs().lang!==pref.base){
  halt()
  pref.lang=pref.base=getPrefs().lang;pref.stage=1;expanded=false;store()
 }
 const l=locale(),u=labels[l]
 bar.hidden=false
 bar.lang=l;bar.dir=dir(l)
 bar.innerHTML=`<a href="#dil">${globe} ${u.name}</a><select aria-label="${u.language}" id="bridge-lang">${options(Object.entries(languages),l)}</select>`
 const choose=v=>{
  halt();pref.lang=v;pref.stage=1;expanded=false
  pref.base=v
  store()
  if(getPrefs().lang!==pref.base)setPrefs({lang:pref.base})
  else syncLangBar()
 }
 bar.querySelector('select').onchange=e=>{choose(e.target.value);$('#bridge-lang').focus({preventScroll:true})}
 document.body.dataset.bridge=locale()
 menu(locale())
 document.querySelector(".fp-stage .fp")?.redraw?.()
 if(location.hash==='#dil'&&$('#bridge')){
  if(rows)draw()
  else if($('#bridge[data-offline]'))showOffline($('#stage'))
 }
}
window.addEventListener('hashchange',()=>{session++;halt();$('#bridge-dict')?.close()})
window.addEventListener('pagehide',()=>halt())
async function profile(id,rev){
 if(!navigator.onLine)return
 try{
  const {data}=await api('/api/student/esitlik',{method:'POST',body:{action:'suggest'}})
  if(session!==rev||owner!==id||!(Number.isInteger(data?.grade)&&data.grade>=1&&data.grade<=8))return
  const g=data.grade
  if(!pref.grade||pref.school!==g){pref.grade=g;level=g;chosen=null;answer=null}
  pref.school=g;pref.priority=[];store()
  if(data.suggestions?.length){
   const {rows}=await fetch('/hafta/'+g+'.json').then(r=>r.json())
   if(session!==rev||owner!==id)return
   pref.priority=data.suggestions.map(p=>rows.find(r=>r[0]===p.index)?.[1]).filter(Boolean);store()
  }
 }catch{}
}
function showOffline(stage){
 const l=locale()
 stage.innerHTML=`<div id="bridge" data-offline lang="${l}" dir="${dir(l)}"><h2 id="stage-h">${labels[l].name}</h2><p>${labels[l].offline}</p></div>`
}
export async function bridge(stage){
 const rev=++session
 syncLangBar()
 stage.innerHTML='<div id="bridge" aria-busy="true">…</div>'
 try{
  const [data]=await Promise.all([rows||fetch('/dil/lessons.json').then(r=>r.json()),Promise.race([profile(owner,rev),new Promise(r=>setTimeout(r,1800))])])
  rows=data
 }catch{
  if(rev===session)showOffline(stage)
  return
 }
 if(rev!==session||location.hash!=='#dil'||!$('#bridge'))return
 session++;if(chosen===null||answer!==null){chosen=recommend();answer=null}
 draw('stage-h')
}
const recommend=()=>plan(level,0,pref.answers,level===pref.school?pref.priority:[])[0].ids[0]
function line(i,l){
 const a=lessons[i]
 return l==='tr'?[a.title,a.body,a.question,a.choices,a.why]:rows[l][i]
}
function word(i,l){
 const item=i>=48?rows.extra[i-48]:rows.ar[i].slice(5)
 if(l==='tr')return [item[0],item[2],item[4]]
 if(l==='ar')return [item[1],item[3],item[5]]
 return rows.glossary[l][i]
}
const sounds=(key,l,label=labels[l].listen)=>`<button type="button" class="db-audio" lang="${l}" data-sound="${l}${key}" aria-label="${esc(label===labels[l].listen?label:labels[l].listen+' · '+label)}" aria-pressed="false">${icon('sound',19)}<span>${esc(label)}</span></button>`
export function stopReading(){halt()}
export async function play(btn,file,l,say){
 const was=btn.getAttribute('aria-pressed')==='true'
 halt();tts.stop();tts.unlock()
 if(was)return
 let active=true,audio,url
 const stop=halt=()=>{active=false;halt=()=>{};audio?.pause();if(url)URL.revokeObjectURL(url);btn.setAttribute('aria-pressed','false');tts.stop()}
 btn.setAttribute('aria-pressed','true')
 const fail=()=>{if(active){stop();toast(labels[locale()].unavailable)}}
 try{
  if(!file)throw Error()
  const r=await fetch('/dil/ses/'+file+'.mp3')
  if(!r.ok)throw Error()
  const blob=await r.blob()
  if(!active||!btn.isConnected)return
  url=URL.createObjectURL(blob);audio=new Audio(url);audio.playbackRate=getPrefs().rate||1
  audio.onended=()=>{if(active)stop()};audio.onerror=fail
  await audio.play()
 }catch{
  if(!active)return
  if(!say)return fail()
  tts.speak(say,{lang:l,onend:()=>{if(active)stop()},oncancel:stop,onerror:fail})
 }
}
function listen(btn){
 const file=btn.dataset.sound,l=file.slice(0,2),n=Number(file.slice(2).replace(/^[kw]/,''))
 const text=file[2]==='k'?word(n,l)[0]:file[2]==='w'?line(n,l)[4]:line(n,l).slice(0,4).flat().join('. ')
 play(btn,file,l,text)
}
function draw(focus){
 const box=$('#bridge')
 if(!box)return
 const l=locale(),m=lang(),u=labels[l],i=chosen??recommend()
 chosen=i
 const a=lessons[i],both=l!=='tr'&&(pref.stage===2||expanded),langs=both?[m,m==='tr'?l:'tr']:[m]
 const group=lessons.filter(t=>t.grade===level)
 const recent=[...pref.answers].reverse(),last=n=>recent.find(x=>x.lesson===n)
 const completed=group.filter(x=>last(x.id)?.choice===x.correct).length
 const pick=recommend(),why=last(pick)?last(pick).choice===lessons[pick].correct?u.revise:u.review:(level===pref.school&&pref.priority?.includes(lessons[pick].subject))?u.priority:u.new
 const mark=(s,t,language)=>{
  if(!t)return esc(s)
  const at=s.toLocaleLowerCase(language).indexOf(t.toLocaleLowerCase(language))
  if(at<0||at>0&&/[a-zçğıöşü]/i.test(s[at-1]))return esc(s)
  return esc(s.slice(0,at))+`<button type="button" class="db-link" data-word="${i}">${esc(s.slice(at,at+t.length))}</button>`+esc(s.slice(at+t.length))
 }
 const pair=f=>langs.map(t=>`<div dir="${dir(t)}" lang="${t}">${f(line(i,t),t)}</div>`).join('')
 const good=answer===a.correct
 const pickList=group.map(x=>[x.id,(last(x.id)?.choice===x.correct?'✓ ':'')+line(x.id,l)[0]])
 const field=(id,title,values,value)=>`<label ${id==='stage'?`lang="${l}" dir="${dir(l)}"`:''}>${title}<select id="db-${id}">${options(values,value)}</select></label>`
 box.lang=l;box.dir=dir(l);box.removeAttribute('aria-busy')
 box.innerHTML=`<header><h2 tabindex="-1" id="stage-h">${u.name}</h2><button class="db-soft" id="db-book">${icon('book',20)} ${u.words}</button></header>
 <div class="db-controls">${field('grade',u.grade,Array.from({length:8},(_,i)=>[i+1,i+1]),level)}
 ${field('lesson',u.lesson,pickList,i)}
 ${l==='tr'?'':field('stage',u.stage,[1,2,3,4].map(n=>[n,u['s'+n]]),pref.stage)}</div>
 <section class="db-card">
 <div class="db-coach"><span>${icon('flag',19)} <b>${u.coach}</b> ${i===pick?why:`<button type="button" class="db-link" id="db-pick">${esc(line(pick,l)[0])}</button>`}</span><span>${u.progress} <bdi>${completed}/6</bdi></span></div>
 <div class="db-pair">${pair(([title,body],t)=>`<h3 tabindex="-1">${esc(title)}</h3><p>${mark(body,word(i,t)[0],t)}</p>${sounds(i,t)}`)}</div>
 <div class="db-tools"><button type="button" class="db-soft" data-word="${i}">${icon('book',18)} ${langs.map(t=>`<bdi lang="${t}" dir="${dir(t)}">${esc(word(i,t)[0])}</bdi>`).join(' · ')}</button>
 ${l!=='tr'&&pref.stage===3?`<button id="db-trans" class="db-link" aria-pressed="${expanded}">${expanded?u.close:u.translate}</button>`:''}</div>
 <div class="db-pair db-q">${pair(x=>esc(x[2]))}</div>
 <div class="db-answers">${a.choices.map((_,j)=>`<button type="button" data-answer="${j}" ${answer!==null?'disabled':''} class="${answer===j?(good?'right':'wrong'):''}"><b>${(l==='ar'?'أبج':'ABC')[j]}</b><span>${langs.map(t=>`<bdi lang="${t}" dir="${dir(t)}">${esc(line(i,t)[3][j])}</bdi>`).join('')}</span></button>`).join('')}</div>
 ${answer===null?'':`<section class="db-result" tabindex="-1" role="status"><strong>${good?'✓ '+u.success:u.retry}</strong><div class="db-pair">${pair((x,t)=>`<p>${esc(x[4])}</p>${sounds('w'+i,t)}`)}</div><button class="btn btn-primary" id="db-next">${good?u.next:u.again}</button></section>`}
 </section><a class="db-link" href="#">${u.home}</a>`
 box.onchange=e=>{
  halt()
  const n=+e.target.value
  if(e.target.id==='db-stage'){
   pref.stage=n;expanded=false;store();syncLangBar();$('#db-stage')?.focus();return
  }
  if(e.target.id==='db-grade'){pref.grade=level=n;chosen=recommend();store()}else chosen=n
  answer=null;expanded=false;draw(e.target.id)
 }
 box.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.sound)return listen(b)
  halt()
  if(b.dataset.word||b.id==='db-book')return dictionary(b.dataset.word?+b.dataset.word:48)
  if(b.id==='db-trans'){expanded=!expanded;draw('db-trans');return}
  if(b.dataset.answer!==undefined&&answer===null){
   answer=+b.dataset.answer
   pref.answers.push({lesson:i,choice:answer,at:Date.now()});pref.answers=pref.answers.slice(-240);store()
   draw('.db-result');return
  }
  if(b.id==='db-pick'||b.id==='db-next'){
   if(b.id==='db-pick'||good)chosen=pick===i&&good?group[(i+1)%6].id:pick
   answer=null;expanded=false;draw('h3')
  }
 }
 if(focus){
  const el=box.querySelector(focus.startsWith('.')||focus==='h3'?focus:'#'+focus)
  el?.focus({preventScroll:true})
  el?.scrollIntoView({block:focus==='stage-h'||focus==='h3'?'start':'nearest'})
 }
}

const pictures=['✏️ + ✏️','🍎 → E','🧒 🧒 🧒','🔴 🔵 🔴 🔵','🍎 el • ma','☀️ 🕛','🔟 + 1','❓','🏠 → 🏫','🍒 🍒 🍒','☀️ ↔ 🌙','🚰 💧','◔ ¼','🌱 → 🌳','🫷 ⚽','🍎🍎  |  🍎🍎','❤️ = 💗','🧊 → 💧','↔ ▭ ↕','🐟 🪽','🧲 📎','🍕 ½','📖 💡','🌎 ↻','123,45','📖 🔎','🌒 🌓 🌕','▦','🌧 → ☂️','🛞 🛣','2×3 = 3×2','🐘 > 🐈','🚗 / 🕒','⅜','📏 🔎','→ →','⚖️','🗓️ →','🍎 ↓','💯','🗣️ 📖','↘ ┴ ↗','√9 = 3','🏃 📖','▦','📈','🔎 💡','🥾 ❄️','☀️ ↑ 💧','☀️ 🌿','💧 🥤','👣 ❄️','🔬','🫸 ⚽']
function dictionary(start){
 const d=document.createElement('dialog'),m=locale(),u=labels[m]
 d.id='bridge-dict';d.lang=m;d.dir=dir(m);d.setAttribute('aria-labelledby','db-dtitle')
 document.body.append(d)
 const entries=Array.from({length:48+rows.extra.length},(_,i)=>[i,word(i,m)[0]]).sort((a,b)=>a[1].localeCompare(b[1],m))
 d.innerHTML=`<header><h2 id="db-dtitle">${u.words}</h2><button class="db-soft" id="db-close" aria-label="${u.close}">${icon('close')}</button></header><select aria-label="${u.words}">${options(entries,start)}</select><section></section>`
 const show=i=>{
  halt()
  const detail=t=>{
   const [term,meaning,example]=word(i,t)
   return `<div dir="${dir(t)}" lang="${t}"><div class="db-tools">${sounds('k'+i,t,term)}</div>
   <p>${esc(meaning)}</p><p><b>${labels[t].sample}</b> · ${esc(example)}</p></div>`
  }
  d.querySelector('section').innerHTML=`<div class="db-picture" dir="ltr" aria-hidden="true">${picture(i,m)}</div>
   ${detail(m)}${m==='tr'?'':`<details ${pref.stage===2?'open':''}><summary>${u.turkish}</summary>${detail('tr')}</details>`}`
 }
 d.querySelector('select').onchange=e=>show(+e.target.value)
 d.onclick=e=>{
  const btn=e.target.closest('[data-sound]')
  if(btn)listen(btn)
  if(e.target===d||e.target.closest('#db-close'))d.close()
 }
 d.onclose=()=>{halt();d.remove()}
 show(start);d.showModal()
}
// Tiny process sketches stay available with the lesson text.
const sun='<g fill="#ffbb30" stroke="#ed961a" stroke-width="3"><circle cx="44" cy="34" r="16"/><path d="M44 8v4m0 44v4M18 34h4m44 0h4M25 15l4 4m30 30 4 4M25 53l4-4m30-30 4-4"/></g>'
const leaf='<path fill="#33b484" d="M132 80Q76 84 77 36q55-3 55 44"/><path fill="#138158" d="M134 63q-1-51 57-51-4 53-57 51"/><path stroke="#155a42" stroke-width="4" d="M134 101V62l32-31m-32 49-39-30"/>'
function picture(i,m){
 if(m!=='tr'&&i===1)return '🎧 💬'
 if(m!=='tr'&&i===4)return '👏 • 👏'
 const parts=[
  sun+'<path fill="#4caef5" d="M4 93q32-10 64 0t64 0t64 0t50 0v19H4Z"/>'+[110,151,192].map((x,n)=>`<g transform="translate(${x} ${n===1?13:26})"><path stroke="#166aa5" stroke-width="4" d="M0 55c12-14-15-25 0-49m-11 6L0 3l7 13"/></g>`).join(''),
  sun+leaf+'<path fill="#bf7249" d="M105 88h56l-5 24h-46Z"/><path stroke="#df8c1b" stroke-width="4" d="M64 21l40 8m-9-10 9 10-10 6"/>',
  '<path fill="#67bdee" stroke="#317bae" stroke-width="4" d="M92 14h69l-9 84h-52Z"/><path fill="#eaf9ff" d="M97 18h59l-3 19H99Z"/>'+[74,177,188,66].map((x,n)=>`<path transform="translate(${x},${n*16+16})" fill="#198acb" d="M0 0q-15 22 0 22T0 0"/>`).join('')
 ]
 return parts[i-48]?`<svg viewBox="0 0 250 112" width="228" style="display:block;max-width:100%;margin:auto" fill="none" stroke-linecap="round" stroke-linejoin="round">${parts[i-48]}</svg>`:pictures[i]
}
