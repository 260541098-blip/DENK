import { icon, tts } from './common.js';
import { needs, matchNeeds, redirectMessage } from './learning.js';
import { petImage } from './pets.js';

const choices = {
  text: ['Büyük yazı','Metin daha büyük görünür.'],
  spacing: ['Geniş aralık','Harflerin ve satırların arası açılır.'],
  line: ['Satır takibi','Parmağının ya da imlecin olduğu satır belirginleşir.'],
  tts: ['Sesli okuma','Soruları “Dinle” ile dinleyebilirsin.'],
  audioDesc: ['Sesli betimleme','Desteklenen görseller sesle anlatılır.'],
  simple: ['Sade anlatım','Desteklenen yönergeler daha kısa olur.'],
  stepByStep: ['Adım adım anlatım','Sonraki adıma sen geçersin.'],
  captions: ['Altyazı','Desteklenen anlatımlarda yazı da görünür.'],
  transcript: ['Anlatım metni','Dersin adımlarını yan yana okuyabilirsin.'],
  visualAlerts: ['Görsel uyarılar','Bildirimler belirgin bir çerçeveyle gösterilir.'],
  calm: ['Az hareket','Animasyonlar ve otomatik geçişler azalır.'],
  big: ['Büyük düğmeler','Seçeneklere dokunmak kolaylaşır.'],
  hc: ['Yüksek karşıtlık','Tema renklerinin yerini siyah ve beyaz alır.'],
  pattern: ['Desenli işaretler','Bazı şemalarda renklerin yanında desenler de görünür.'],
  lang: ['Dil Köprüsü','Kavram kartlarında ikinci bir dil görürsün.']
};
const paths={
 steps:'M3 19h6v-5h6V9h6M4 10l7-7M5 3h6v6',
 subtitle:'M3 4h18v16H3zM6 12h4m3 0h5M6 16h8m3 0h1',
 pause:'M9 9v6m6-6v6M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 tap:'M8 9a5 5 0 1 1 9-3M10 13V6a2 2 0 0 1 4 0v4l5 1a3 3 0 0 1 2 3l-1 7H9l-6-7q1-3 4-1l3 2z',
 contrast:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20v20m3-16v12m3-10v8',
 language:'M2 5h12M8 2v3m4 0C11 12 7 15 3 17m2-9 6 6m1 7 5-12 5 12m-8-4h6'
};
const picture = k => paths[k] ?
  '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+paths[k]+'"/></svg>' : icon(k,24);
let owner='',banner,launch;
function dismiss(){
  if(!owner)return;
  try{localStorage.setItem(owner,'1')}catch{}
  banner.hidden=true;
}
export function profileOwner(id){
  if(!id || !banner || owner==='denk-profile-intro:'+id)return;
  owner='denk-profile-intro:'+id;
  let seen=false;
  try{seen=localStorage.getItem(owner)==='1'}catch{}
  banner.hidden=seen || !!location.hash && location.hash!=='#odevler';
}

export function mountProfile({nav,readingPanel,opener,save,cancel,reading}){
  const tab=document.createElement('button');
  tab.type='button';
  tab.textContent='Öğrenme profilim';
  tab.setAttribute('aria-controls','cx-profile');
  nav.append(tab);
  nav.classList.add('has-profile');
  const panel=document.createElement('section');
  panel.id='cx-profile';
  panel.hidden=true;
  panel.setAttribute('aria-label','Öğrenme profilim');
  readingPanel.after(panel);
  banner=document.createElement('aside');
  banner.className='lp-invite no-print';
  banner.hidden=true;
  banner.innerHTML=`
    ${petImage('lp-friend')}
    <div><strong>Nasıl öğrenmek istersin?</strong><span>Yazı, ses ve anlatımı birlikte ayarlayalım.</span></div>
    <button type="button" class="btn btn-quiet" data-profile-open aria-haspopup="dialog">Profilimi oluştur</button>
    <button type="button" class="lp-later" aria-label="Şimdilik geç" title="Şimdilik geç">${icon('close')}</button>`;
  document.querySelector('#main .page-head').after(banner);
  window.addEventListener('hashchange',()=>{
    if(location.hash && location.hash!=='#odevler')banner.hidden=true;
  });
  banner.querySelector('.lp-later').onclick=()=>{dismiss();opener.focus()};
  banner.querySelector('[data-profile-open]').onclick=()=>launch();
  const $=sel=>panel.querySelector(sel);
  panel.innerHTML=`
    <div class="lp-setup">
      <div class="lp-heading">${petImage('lp-friend')}<div><h3 tabindex="-1">Sana ne yardımcı olur?</h3>
        <p>Birden fazla seçenek işaretleyebilirsin.</p></div></div>
      <details class="lp-active" hidden><summary></summary><p></p></details>
      <div class="lp-needs" role="group" aria-label="Öğrenme tercihlerim">
        ${needs.map(([id,label,pic])=>`<button type="button" data-need="${id}" aria-pressed="false">
        <span class="lp-picture">${picture(pic)}</span>${label}<span class="lp-mark">${icon('check',18)}</span></button>`).join('')}
      </div>
      <div class="lp-lang" hidden>
        <label for="lp-lang-choice">Türkçenin yanında hangi dil olsun?</label>
        <select id="lp-lang-choice" class="input"><option value="en">English</option><option value="ar">العربية</option><option value="de">Deutsch</option><option value="fr">Français</option></select>
      </div>
      <div class="lp-suggest">
        <label for="lp-words">İstersen kendi sözlerinle anlat</label>
        <div><input type="text" class="input" id="lp-words" autocomplete="off" spellcheck="false" maxlength="180" aria-describedby="lp-privacy" placeholder="Okurken satırları kaçırıyorum">
        <button type="button" class="btn btn-quiet lp-find">Öner</button></div>
        <small id="lp-privacy">Yalnızca neyin işine yarayacağını yaz. Cümlen bu cihazda incelenir ve kaydedilmez.</small>
      </div>
      <p class="lp-feedback" role="status"></p>
      <button type="button" class="lp-speak">${icon('sound')} Seçenekleri dinle</button>
      <p class="lp-voice-note" role="status"></p>
    </div>
    <div class="lp-review" hidden>
      <h3 tabindex="-1">Sana önerilen ayarlar</h3>
      <p>İstemediğin ayarı kapatabilirsin. Diğer ayarların aynı kalır.</p>
      <div class="lp-example"><strong>Örnek anlatım</strong><p></p><button type="button" class="lp-speak">${icon('sound')} Örneği dinle</button><p class="lp-voice-note" role="status"></p></div>
      <div class="lp-results"></div>
      <small>Yalnızca onayladığın ayarlar kaydedilir. Sonradan Okuma ve ses bölümünden değiştirebilirsin.</small>
    </div>`;
  const setup=$('.lp-setup'),review=$('.lp-review'),input=$('#lp-words'),lang=$('#lp-lang-choice');
  const feedback=$('.lp-feedback'),results=$('.lp-results');
  const original=save.innerHTML;
  function localStatus(){
    const fields=Object.entries(choices).filter(([k])=>results.querySelector('[data-option="'+k+'"]:checked')).map(([,v])=>v[0]);
    return fields.join('. ');
  }
  let chosen=new Set(),step=0,fields=[],speaking,serial=0;
  function stop(){
    serial++;
    if(speaking){tts.stop();speaking.innerHTML=speaking._label;speaking=null}
  }
  function showCurrent(){
    const current=reading.current();
    const enabled=Object.keys(choices).filter(k=>k==='text'?current.text>1:k==='lang'?current.lang!=='tr':current[k]);
    $('.lp-active').hidden=!enabled.length;
    $('.lp-active summary').textContent='Açık ayarlarım ('+enabled.length+')';
    $('.lp-active p').textContent=enabled.map(k=>choices[k][0]).join(' · ')+'. Okuma ve ses bölümünden değiştirebilirsin.';
  }
  function update(){
    panel.querySelectorAll('[data-need]').forEach(b=>b.setAttribute('aria-pressed',String(chosen.has(b.dataset.need))));
    $('.lp-lang').hidden=!chosen.has('language');
    if(panel.hidden)return;
    cancel.textContent=step?'Geri':'Vazgeç';
    save.textContent=step?'Uygula':'Önerileri gör';
    save.disabled=!step&&!chosen.size&&!input.value.trim();
  }
  function suggest(){
    const text=input.value.trim();
    if(!text){input.focus();return false}
    const result=matchNeeds(text);
    input.value='';
    for(const id of result.ids)chosen.add(id);
    if(result.ids.includes('language')&&result.lang)lang.value=result.lang;
    feedback.textContent=result.health?redirectMessage:result.ids.length?
      'Önerilen destekler · '+needs.filter(([id])=>result.ids.includes(id)).map(([,label])=>label).join(', ')+'. Seçimini değiştirebilirsin.':
      'Ne istediğini tam anlayamadım. Yukarıdaki seçeneklerden birini seçebilirsin.';
    update();
    feedback.scrollIntoView?.({block:'nearest'});
    return result.ids.length>0;
  }
  $('.lp-find').onclick=suggest;
  input.oninput=()=>{feedback.textContent='';update()};
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();suggest()}};
  panel.querySelectorAll('[data-need]').forEach(b=>b.onclick=()=>{
    const id=b.dataset.need;
    if(chosen.has(id))chosen.delete(id);else chosen.add(id);
    feedback.textContent='';
    update();
  });
  function renderSample(){
    const checked=k=>!!results.querySelector('[data-option="'+k+'"]:checked');
    const box=$('.lp-example'),copy=box.querySelector('p');
    box.classList.toggle('large',checked('text'));
    box.classList.toggle('spaced',checked('spacing'));
    box.classList.toggle('contrast',checked('hc'));
    const word=checked('lang')?(' · '+({ar:'الظل',de:'Schatten',fr:'Ombre',en:'Shadow'})[lang.value]):'';
    box.querySelector('strong').textContent='Gölge'+word;
    copy.textContent=checked('simple')?'Kitap ışığı keser. Arkasında gölge oluşur.':'Bir kitap ışığın geçmesini engellediğinde arkasında gölge oluşur.';
    if(checked('stepByStep'))copy.textContent='1. Kitabı ışığın önüne koy.\n2. Arkasındaki gölgeyi bul.';
    box.querySelector('button').hidden=!(checked('tts')||checked('audioDesc'));
  }
  panel.addEventListener('change',()=>{if(step){stop();renderSample()}});
  panel.querySelectorAll('.lp-speak').forEach(b=>b.onclick=async()=>{
    const was=speaking===b;
    stop();if(was)return;
    const token=serial;
    const note=b.parentElement.querySelector('.lp-voice-note');
    note.textContent='';
    speaking=b;
    b._label=b.innerHTML;
    b.textContent='Durdur';
    const text=step?localStatus()+'. '+$('.lp-example p').textContent:'Sana ne yardımcı olur? '+needs.map(([,label])=>label).join('. ');
    const ready=await tts.ready().catch(()=>false);
    if(token!==serial)return;
    if(!ready||!tts.speak(text,{oncancel:()=>{if(token===serial)stop()},onerror:()=>{if(token===serial){stop();note.textContent='Ses oynatılamadı. Bağlantını kontrol edip yeniden dene.'}},onend:()=>{if(token===serial)stop()}})){
      stop();
      note.textContent='Türkçe ses bulunamadı. Yazılı seçeneklerle devam edebilirsin.';
    }
  });
  function go(next){
    stop();step=next;
    setup.hidden=!!step;review.hidden=!step;
    if(step){
      const current=reading.current();
      fields=needs.filter(([id])=>chosen.has(id)).flatMap(n=>n[3]);
      results.innerHTML=fields.map(k=>{
        const [label,detail]=choices[k];
        const active=k==='text'?current.text>1:k==='lang'?current.lang===lang.value:current[k];
        return `<label class="switch-row"><span class="lbl">${label}${k==='lang'?' · '+lang.selectedOptions[0].textContent:''}${active?' <small>Şu an açık</small>':''}<small>${detail}</small></span><input type="checkbox" role="switch" class="switch" data-option="${k}" checked aria-label="${label}"></label>`;
      }).join('');
      renderSample();
    }
    update();
    panel.scrollTop=0;
    (step?review:setup).querySelector('h3').focus({preventScroll:true});
  }
  function reset(){
    stop();
    input.value='';feedback.textContent='';
    panel.querySelectorAll('.lp-voice-note').forEach(el=>el.textContent='');
    $('.lp-active').open=false;
    chosen.clear();step=0;fields=[];results.replaceChildren();
    setup.hidden=false;review.hidden=true;
    lang.value=['ar','en','de','fr'].includes(reading.current().lang)?reading.current().lang:'en';
    update();
  }
  document.addEventListener("denk:profile",e=>launch(e.detail.ids,e.detail.lang));
  launch=(ids=[],language)=>{
    if(!owner||opener.disabled)return;
    opener.click();tab.click();
    chosen=new Set(ids);
    if(language)lang.value=language;
    go(0);
  };
  return {
    reset,
    show(visible){
      panel.hidden=!visible;
      if(visible){showCurrent();update();panel.scrollTop=0}
      else {stop();save.innerHTML=original;save.disabled=false;cancel.textContent='Vazgeç'}
    },
    back(){
      if(!panel.hidden && step){go(0);return true}
      return false;
    },
    submit(){
      if(panel.hidden)return true;
      if(!step){
        if(input.value.trim()&&!suggest())return false;
        if(chosen.size)go(1);
        return false;
      }
      const current=reading.current();
      const patch={};
      for(const k of fields){
        const on=results.querySelector('[data-option="'+k+'"]').checked;
        patch[k]=k==='text'?(on?Math.max(2,current.text):1):k==='lang'?(on?lang.value:'tr'):on;
      }
      if((patch.tts || patch.audioDesc) && !current.tts && !current.audioDesc)patch.voice='auto';
      reading.choose(patch);
      dismiss();

      return true;
    }
  };
}
