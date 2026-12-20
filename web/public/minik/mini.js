import {applyLook,parentLook,currentLook,illustration} from '/js/study-look.js'
import {art} from './art.js'
import {games,animals,colors,shapes,feelings,stories,common,label,sayColor,sayShape,numberHint,colorHint,complete} from './play.js'
import {speak,stop,preload,prime,soundPath} from './audio.js'
const $=s=>document.querySelector(s),main=$('main')
const role=new URLSearchParams(location.search).get('rol')
const returnLink={ogrenci:['/ogrenci.html','Öğrenci paneline dön'],veli:['/veli.html','Veli paneline dön'],ogretmen:['/ogretmen.html','Öğretmen paneline dön']}
if(Object.hasOwn(returnLink,role)){
 $('#return').href=returnLink[role][0]
 $('#return').setAttribute('aria-label',returnLink[role][1])
}
const pref=role==='veli'?parentLook():currentLook(role==='ogrenci')
applyLook(pref)
if(role==='ogrenci'&&pref.name!=='classic'&&!pref.simple&&!document.documentElement.classList.contains('hc')){
 const mark=document.createElement('span')
 mark.className='skin-picture'
 mark.innerHTML=illustration({...pref,pet:'auto'},'')
 $('#return').append(mark)
}
const family=$('dialog'),auto=$('#mute'),visual=$('#hint')
auto.checked=true
visual.checked=document.documentElement.classList.contains('captions')
const pet=id=>`<img class="pet" src="/img/pets/${id}.webp" alt="" width="180" height="180" draggable="false">`
const speaker=()=>`<button id="speaker" aria-label="Tekrar dinle" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3Z"/><path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/></svg></button>`
const shuffle=list=>{
 const copy=[...list]
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[copy[i],copy[j]]=[copy[j],copy[i]]
 }
 return copy
}
let game,turn,story,answer,choices,options,used,miss,level,lines,solved
const memory=new Map()
let nextStory=0,previousVisual
// One skill estimate per activity. Only the first choice on a fresh question
// is evidence. A Bayesian knowledge tracing update accounts for guessing,
// a slip and the chance of learning from this turn. No identity is stored.
function learn(correct){
 const p=memory.get(game.id)??.36
 const guess=1/choices.length
 const known=p*(correct?.88:.12)
 const unknown=(1-p)*(correct?guess:1-guess)
 const posterior=known/(known+unknown)
 memory.set(game.id,posterior+(1-posterior)*.13)
}
function narrate(words,now=true){
 stop()
 lines=words
 if(auto.checked&&now)speak(lines,$('#speaker'))
}
function home(focus){
 stop()
 game=null
 $('#home').hidden=true
 main.className='choose'
 main.innerHTML=`<div class="welcome"><div><h1 tabindex="-1">Minik Denk</h1><p>Bir arkadaş seç, birlikte oynayın!</p></div>${speaker()}</div>
 <div class="friends">${games.map(g=>`<button data-game="${g.id}" aria-label="${g.name} ile ${g.title.toLocaleLowerCase('tr')}">
  <span class="island" aria-hidden="true"><span class="mark">${art(g.token)}</span>${pet(g.id)}<span class="spark"></span></span>
  <span class="name"><b>${g.title}</b><small>${g.name}</small></span></button>`).join('')}</div>`
 narrate([common.hello,common.intro],false)
 if(focus)$('[data-game="'+focus+'"]').focus()
}
function start(id){
 game=games.find(g=>g.id===id)
 turn=0;used=[]
 if(id==='bal'){story=stories[nextStory];nextStory=1-nextStory}
 $('#home').hidden=false
 draw()
}
function draw(){
 const id=game.id
 solved=false;miss=0
 const p=memory.get(id)??.36
 level=p<.5?0:p<.75?1:2
 options=Object.keys(({pati:colors,pof:{1:1,2:2,3:3,4:4,5:5},bilge:animals,tosbi:shapes,buz:animals,bal:feelings})[id])
 const pool=id==='pof'?options.slice(0,level+3):options
 answer=id==='bal'?story[turn][1]:shuffle(pool.filter(k=>!used.includes(k)))[0]
 used.push(answer)
 choices=shuffle([answer,...shuffle(pool.filter(k=>k!==answer)).slice(0,1+level)])
 board()
}
function prompt(id,k){
 const easy=level===0||visual.checked
 switch(id){
  case 'pati':return [sayColor(k),colorHint(k),easy?k:'red-balloon']
  case 'pof':return [common.count,numberHint(k),'count']
  case 'bilge':return [animals[k][2],animals[k][3],({bird:'tree',cow:'flower',sheep:'cloud',dog:'ball',cat:'house'})[k]]
  case 'tosbi':return [easy?common.shape:sayShape(k),shapes[k][1],k]
  case 'buz':return [common.listen,animals[k][3],'music']
  case 'bal':return [story[turn][2],story[turn][3],story[turn][0]]
 }
}
const stars=n=>`<div class="stars" role="img" aria-label="Üç yıldızdan ${n} tanesini kazandın">${[1,2,3].map(i=>`<span class="${i<=n?'lit':''}">${art('star')}</span>`).join('')}</div>`
const count=k=>`<div class="apples" role="img" aria-label="${k} elma">${Array.from({length:+k},()=>art('apple')).join('')}</div>`
function picture(id,k){
 if(id==='pof')return `<span class="number">${k}</span><span class="dots" aria-hidden="true">${'<i></i>'.repeat(+k)}</span>`
 return art(k)
}
function board(){
 const {id,name,title}=game
 const [task,hint,token]=prompt(id,answer)
 const more=visual.checked||miss>0
 const sample=token==='count'?count(answer):token==='red-balloon'&&!more?art('box'):art(token==='red-balloon'?answer:token)
 const clue=id==='buz'?`<span class="call">${animals[answer][1]}</span>`:''
 const extraArt=(visual.checked||miss>1)&&['bilge','buz','bal'].includes(id)?'<span class="pair-picture">'+art(answer)+'</span>':''
 main.className='round'
 main.innerHTML=`<div class="bar"><h1>${name} <span>· ${title}</span></h1>${stars(turn)}</div>
 <section class="question"><div class="host">${pet(id)}</div>
 <div class="bubble"><div class="prompt"><h2 tabindex="-1">${task}</h2>${speaker()}</div>
 <div class="example" data-art="${id}">${extraArt||sample}${clue}</div>
 <p id="extra" role="status">${miss?common.again+' ':''}${more?hint:''}</p></div></section>
 <div class="answers" role="group" aria-label="Yanıtını seç" data-count="${choices.length}">
 ${choices.map(k=>`<button data-answer="${k}" aria-label="${label(id,k)}${id==='pati'?', '+colors[k][1]+' işaretli':''}" class="${miss>=2&&k===answer?'guide':''}">${picture(id,k)}${id==='pof'?'':`<span>${label(id,k)}</span>`}</button>`).join('')}</div>`
 const spokenHint=more||(id==='tosbi'&&task===common.shape)||(id==='pof'&&document.documentElement.classList.contains('audioDesc'))
 const words=miss?[common.again,hint]:[task,...(spokenHint?[hint]:[])]
 if(id==='buz')words.push('@'+answer)
 narrate(words)
 $('h2').focus({preventScroll:true})
 if(!miss)window.scrollTo(0,0)
}
function choose(k){
 if(solved)return
 if(!miss)learn(k===answer)
 if(k!==answer){
  miss++
  if(choices.length>2)choices=choices.filter(v=>v!==k)
  board()
  if(miss>1)$('#extra').scrollIntoView({block:'nearest'})
  return
 }
 solved=true
 const id=game.id
 const reply=id==='bal'?story[turn][4]:complete(id,k)
 turn++
 main.className='round success'
 main.innerHTML=`<div class="bar"><h1>${game.name} <span>· ${game.title}</span></h1>${stars(turn)}</div>
 <section class="cheer"><div class="together">${pet(id)}<div>${id==='pof'?count(k):art(k)}</div></div>
 <div class="prompt"><h2 tabindex="-1">${common.yes} ${reply}</h2>${speaker()}</div>
 <button id="next">${art('star')}<span>${turn===3?'Bitir':'Devam'}</span></button></section>`
 $('h2').focus({preventScroll:true})
 window.scrollTo(0,0)
 narrate([common.yes,reply,common.next])
}
function finish(){
 main.className='round end'
 main.innerHTML=`<section class="cheer">${stars(3)}${pet(game.id)}
 <div class="prompt"><h1 tabindex="-1">Üç yıldız topladın!</h1>${speaker()}</div>
 <p>${game.family}</p>
 <div class="last"><button id="again"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 1 1 2 6M4 4v7h7"/></svg>Yeniden</button><button id="all">${art('house')}Oyunlar</button></div></section>`
 $('h1').focus()
 narrate([common.finish,game.family])
}
function exitGame(){home(game?.id)}
window.addEventListener('mini-silent',()=>{
 if(!game||solved)return
 const sample=$('.example')
 if(!sample||sample.querySelector('.pair-picture'))return
 if(['bilge','buz','bal','pati'].includes(game.id)){
  sample.innerHTML='<span class="pair-picture">'+art(answer)+'</span>'
  $('#extra').textContent=prompt(game.id,answer)[1]
 }
})
$('#home').onclick=exitGame
$('#skip').onclick=e=>{e.preventDefault();main.focus()}
main.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 prime()
 if(b.dataset.game)start(b.dataset.game)
 else if(b.dataset.answer)choose(b.dataset.answer)
 else if(b.id==='next')turn===3?finish():draw()
 else if(b.id==='again')start(game.id)
 else if(b.id==='all')exitGame()
 else if(b.id==='speaker'){
  if(b.getAttribute('aria-pressed')==='true')stop()
  else speak(lines,b)
 }
}
$('#family').onclick=()=>{
 previousVisual=visual.checked
 stop()
 $('#ideas').innerHTML=games.map(g=>`<details ${g===game?'open':''}><summary>${g.name} · ${g.title}</summary><p>${g.family}</p></details>`).join('')
 family.showModal()
}
$('#close').onclick=()=>family.close()
family.onclose=()=>{if(game&&!solved&&previousVisual!==visual.checked)board()}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!family.open&&game){e.preventDefault();exitGame()}
})
home()
const saver=document.documentElement.dataset.saver==='on'
if(!saver)preload()
const status=$('#ready')
status.textContent='İlk dinleme için internet bağlantısı gerekir.'
if(navigator.serviceWorker){
 const prepare=async ()=>{
  const reg=await navigator.serviceWorker.ready
  const sound=!saver||!!(await caches.match(soundPath))
  const channel=new MessageChannel()
  channel.port1.onmessage=e=>{
   status.textContent=e.data?.ok?(sound?'Bu cihazda oyunlar ve sesler çevrimdışı kullanıma hazır.':'Düşük veri açık. Oyunlar hazır. Türkçe sesler ilk dinlemede indirilir.'):'Çevrimdışı hazırlık tamamlanamadı. Bağlantıyı kontrol edin.'
   channel.port1.close()
  }
  reg.active.postMessage({type:'denk:prepare-mini',sound,locale:document.documentElement.lang},[channel.port2])
 }
 const request=()=>prepare().catch(()=>{})
 navigator.serviceWorker.register('/sw.js').then(request).catch(()=>{})
 navigator.serviceWorker.addEventListener('controllerchange',request)
 window.addEventListener('mini-sound',request)
}
