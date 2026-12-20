// Shared by the app and the standalone HTML. Keep the reader free of imports and network calls.
export function readBag(root, bag, player) {
  const el=(parent,tag,txt,cls)=>{
    const node=document.createElement(tag)
    if(txt!=null)node.textContent=txt
    if(cls)node.className=cls
    parent.append(node)
    return node
  }
  const btn=(p,t,fn)=>{const b=el(p,'button',t); b.type='button';b.onclick=fn;return b}
  root.replaceChildren()
  const toolbox=el(root,'details',null,'bp-toolbox')
  el(toolbox,'summary','Okuma ve yazdırma')
  const tools=el(toolbox,'div',null,'bp-row bp-tools')
  for(const [text,cls] of [['Büyük yazı','bp-large'],['Yüksek karşıtlık','bp-contrast']]){
    const page=document.documentElement
    const inherited=()=>cls==='bp-large'?Number(page.dataset.text)>1:page.classList.contains('hc')
    const toggle=btn(tools,text,()=>{
      if(inherited()){
        // The downloaded document owns its reading controls, unlike a dialog.
        if(!document.body.matches('.bp-page:not(.study-page)'))return
        if(cls==='bp-large')delete page.dataset.text
        else page.classList.remove('hc')
      }else root.classList.toggle(cls)
      toggle.setAttribute('aria-pressed',String(root.classList.contains(cls)||inherited()))
    })
    toggle.setAttribute('aria-pressed',String(inherited()||root.classList.contains(cls)))
    if(inherited()&&!document.body.matches('.bp-page:not(.study-page)')){
      toggle.disabled=true
      toggle.textContent=text+' açık'
    }
  }
  btn(tools,'Yazdır',()=>{
    const folded=[...root.querySelectorAll('details:not([open])')]
    folded.forEach(d=>d.open=true)
    window.addEventListener('afterprint',()=>folded.forEach(d=>d.open=false),{once:true})
    window.print()
  })
  const narrate=(parent,txt)=>{
    let u
    const b=btn(parent,'Sesli oku',()=>{
      if(player){
        if(u){player.stop();return}
        const reset=()=>{u=null;b.textContent='Sesli oku'}
        u=true;b.textContent='Okumayı durdur';msg.textContent=''
        player.speak(txt,{lang:'tr',rate:.9,onend:reset,oncancel:reset,onerror:()=>{reset();msg.textContent='Ses durdu. Metni okuyabilirsin.'}})
        return
      }
      const synth=window.speechSynthesis
      const voice=synth?.getVoices().find(v=>v.localService&&/^tr\b/i.test(v.lang))
      const stop=()=>{u=null;b.textContent='Sesli oku'}
      if(!voice){msg.textContent='Cihazda Türkçe ses yok. Yazılı metni kullanabilirsin.';return}
      synth.cancel()
      if(u){stop();return}
      const speech=new SpeechSynthesisUtterance(txt)
      u=speech;speech.voice=voice;speech.lang=voice.lang;speech.rate=.9
      speech.onend=()=>{if(u===speech)stop()}
      speech.onerror=()=>{if(u===speech){msg.textContent='Ses durdu. Metni okuyabilirsin.';stop()}}
      b.textContent='Okumayı durdur';synth.speak(speech)
    })
    const msg=el(parent,'span');msg.setAttribute('role','status')
  }
  const tabRow=el(root,'div',null,'bp-days')
  tabRow.setAttribute('role','group')
  tabRow.setAttribute('aria-label','Çalışma gününü seç')
  const groups=[]
  function pick(day){
    groups.forEach(({tab,section},i)=>{
      tab.setAttribute('aria-pressed',String(day===i))
      section.hidden=day!==i
    })
    root.querySelector('audio')?.pause()
    if(player)player.stop();else window.speechSynthesis?.cancel()
  }
  for(let i=0;i<5;i++){
    const items=bag.days.filter((q,k)=>k%5===i)
    const tab=btn(tabRow,(i+1)+'. gün',()=>pick(i))
    const list=el(root,'section',null,'bp-card bp-day')
    list.id='bp-day-'+i
    tab.setAttribute('aria-controls',list.id)
    tab.setAttribute('aria-pressed',String(i===0))
    list.hidden=i!==0
    groups.push({tab,section:list})
    el(list,'h3',(i+1)+'. gün','bp-paper')
    for(const [,subject,topic,prompt,choices,answer,why] of items){
      const block=el(list,'section')
      el(block,'p',subject,'bp-tag')
      block.title=topic
      el(block,'h4',prompt)
      const row=el(block,'div',null,'bp-row')
      const result=el(block,'p')
      result.setAttribute('role','status')
      const explain='Yanıt: '+answer+'. '+why
      if(choices.length){
        for(const c of choices){
          const opt=btn(row,c,()=>{
            row.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===opt)))
            result.textContent=c===answer?'Doğru! '+why:'Bir daha dene. İstersen çözüme bak.'
          })
          opt.setAttribute('aria-pressed','false')
        }
      }else el(row,'p','Yanıtını düşün veya defterine yaz.')
      const actions=el(block,'div',null,'bp-row bp-secondary')
      btn(actions,'Çözümü göster',()=>{result.textContent=explain})
      narrate(actions,[prompt,...choices].join('. '))
      el(block,'p',explain,'bp-paper')
    }
  }
  const lesson=el(root,'details',null,'bp-card bp-audio-card')
  el(lesson,'summary','Matematik · '+bag.name)
  el(lesson,'p',bag.line)
  if(bag.audio&&/^data:audio\/mpeg;base64,[A-Za-z0-9+/=]+$/.test(bag.audio)){
    const a=el(lesson,'audio')
    a.controls=true;a.src=bag.audio;a.setAttribute('aria-label',bag.name+' ses kaydı')
    a.onerror=()=>{el(lesson,'p','Ses açılamadı. Yukarıda aynı dersin metni var.')}
  }else narrate(lesson,bag.line)
  const lab=el(root,'details',null,'bp-card bp-lab')
  el(lab,'summary','Mini deney · Teraziyi dengele')
  el(lab,'p','İki kefeye eşit ağırlıkta taşlar koy. Hangi taraf aşağı iner?')
  const beam=el(lab,'div',null,'bp-beam');beam.setAttribute('aria-hidden','true')
  const sliders=['Sol','Sağ'].map((label,i)=>{
    const l=el(lab,'label',label+' kefedeki taş sayısı')
    const r=el(l,'input')
    r.type='range';r.min=0;r.max=10;r.value=i?5:2
    r.oninput=update
    return r
  })
  const out=el(lab,'output')
  function update(){
    const [a,b]=sliders.map(s=>+s.value)
    beam.style.transform='rotate('+((b-a)*1.6)+'deg)'
    out.textContent='Sol '+a+', sağ '+b+'. '+(a===b?'Denge sağlandı!':(a>b?'Sol':'Sağ')+' taraf daha ağır. Fark '+Math.abs(a-b)+' taş.')
  }
  update()
  el(root,'p','Bu alıştırmalar öğretmenine gönderilmez.','bp-disclaimer')
  root.append(toolbox)
}
export function bagFile(bag,css) {
  const data=JSON.stringify(bag).replace(/</g,'\\u003c')
  const root=document.documentElement
  const classes=['hc','spacing','big','font-std'].filter(k=>root.classList.contains(k)).join(' ')
  const text=['2','3','4'].includes(root.dataset.text)?root.dataset.text:''
  return new Blob(['<!doctype html><html lang="tr" class="',classes,'" data-text="',text,'"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; media-src data:"><title>Denk · Eğitim çantam</title><style>',css,'</style><body class="bp-page"><main class="bp"><h1>Denk · Eğitim çantam</h1><div id="reader"></div></main><script>(',readBag.toString(),')(document.getElementById("reader"),',data,')</script></body></html>'],{type:'text/html;charset=utf-8'})
}
