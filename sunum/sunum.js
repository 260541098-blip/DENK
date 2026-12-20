'use strict';
const $ = selector => document.querySelector(selector);
const titles = [
  'Doğduğun yer, dersini belirlemesin.', 'Okul dışında kalan çocuklar ve gençler',
  'Fen laboratuvarına erişim', 'Sanal laboratuvarda elektrik devresi',
  'İnternete erişim', 'Eğitim Çantam ile beş gün çevrimdışı',
  'Eğitime erişimde engeller', 'Ses, altyazı ve ekran ayarları',
  'Okuma ve matematik becerileri', 'Satır vurgusu, geniş aralık ve sesli okuma',
  'Kişiselleştirilmiş eğitim', 'Kesirler için adım adım ipucu',
  'Kriz anında kesintisiz eğitim', 'Üç günlük telafi planı',
  'Dil bariyeri', 'Dil Köprüsü ile aynı kavramı farklı dillerde öğrenme',
  'Ailenin eğitime katılımı', 'Veli paneli ve ev etkinlikleri',
  'Okuldan sonra kime soracağım?', 'Yapay zekâ mentörü',
  'Denk önerir, öğretmen karar verir.', 'Denk ekranları', 'Aynı ders, herkes için.'
];
const posters = ['Kim dışarıda kalıyor?', 'Denk neyi değiştiriyor?'];
const base = 'MEKA-Genclik-Denk-Temalar/01-Gokyuzu/';
const files = [base+'01-Problemler-Gokyuzu-4K.png',base+'02-Cozumler-Gokyuzu-4K.png'];
const films = {film:['Aynı ders, herkes için','videolar/Denk-Tanitim-Filmi-Ayni-Ders-Herkes-Icin.mp4']};
const modes = [...document.querySelectorAll('[data-mode]')];
films.soylesi=["Öğretmen röportajı · Sınıfta öğrenme engelleri","videolar/Ogretmen-Roportaji-Sinifta-Ogrenme-Engelleri.mp4"];
$('[data-mode="soylesi"]').hidden=false;
const image = $('#slide'), video = $('video'), zones = $('#zones'), dialog = $('dialog');
const demo = $('#live').href;
let mode, page, count, timer;
const position = {sunum:1,afis:1};
const two = n => String(n).padStart(2,'0');
function linkTo(n) {
  return mode==='afis' ? files[n-1] : 'slayt/'+two(n)+'.webp';
}
function setPage(n) {
  if (!count || n<1 || n>count) return;
  show(mode,n);
}
function show(next,n=position[next] || 1) {
  if (dialog.open) dialog.close();
  document.body.classList.remove('tools');
  if (!video.hidden) video.pause();
  mode = next;
  const film = films[mode];
  document.body.classList.toggle('video-mode',!!film);
  const names = mode==='afis' ? posters : titles;
  count = film ? 0 : names.length;
  page = n;
  if (!film) position[mode] = page;
  const name = film ? film[0] : names[page-1];
  const path = film ? film[1] : linkTo(page);
  const hash = mode==='sunum' ? page : mode==='afis' ? 'afis-'+page : mode;
  try { history.replaceState(null,'','#'+hash); } catch {}
  $('#warning').hidden = true;
  modes.forEach(b=>b.setAttribute('aria-current',String(b.dataset.mode===mode)));
  $('#name').textContent = name;
  $('#counter').textContent = film ? 'Video' : two(page)+' / '+two(count);
  $('#progress').style.width = (film ? 0 : page/count*100)+'%';
  $('#back').disabled = page===1;
  $('#forward').textContent = page===count ? 'Başa dön' : 'Sonraki';
  for(const id of ['#back','#forward','#list']) $(id).hidden = !!film;
  $('#resume').hidden = !film;
  $('#original').href = path;
  $('#original').hidden = mode==='sunum';
  video.hidden = !film;
  image.hidden = !!film;
  zones.replaceChildren();
  if (film) {
    if (video.getAttribute('src')!==path) video.src=path;
  } else {
    image.alt = name;
    image.src = path;
    if (page<count) new Image().src = linkTo(page+1);
    if (mode==='sunum') addLinks();
  }
}
function zone(label,x,y,w,h,action) {
  const el = document.createElement(action ? 'button' : 'a');
  el.title = label;
  el.setAttribute('aria-label',label);
  Object.assign(el.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
  if (action) el.onclick = action;
  else { el.href=demo; el.target='_blank'; el.rel='noopener'; }
  zones.append(el);
}
function addLinks(){
  if (page>=3 && page<=20) {
    const boundaries=[15.6,27.2,35.2,42.7,50.8,60.1,65.6,69.8,74.4,84.7];
    ['Laboratuvar','İnternet','Engelsiz','Okuma','Öğrenme','Kriz','Dil','Aile','Yapay zekâ'].forEach((title,i)=>{
      const first = i*2+3;
      zone(title,boundaries[i],2.9,boundaries[i+1]-boundaries[i],6.2,()=>setPage(page===first ? first+1 : first));
    });
    zone('Denk canlı demosunu aç',66.8,14.8,13.5,6);
  }
  if (page===23) zone('Denk canlı demosunu aç',70,4,24,47);
  if ([1,3,6,7,9,10,11,15,16,17,18,19,22].includes(page)) {
    const actions=[()=>setPage(1),()=>show('film'),list,full,()=>setPage(page-1),()=>setPage(page+1)];
    ['Başa dön','Tanıtım filmi','Bölümler','Tam ekran','Önceki slayt','Sonraki slayt'].forEach((label,i)=>{
      zone(label,72.65+i*4.13,89.1,4.13,7.4,actions[i]);
    });
  }
}
function list(){
  const box = $('#contents');
  box.replaceChildren();
  const names = mode==='afis'? posters:titles;
  names.forEach((title,i)=>{
    const b = document.createElement('button');
    const number = document.createElement('span');
    number.textContent=two(i+1);
    b.append(number,title);
    b.setAttribute('aria-current',String(page===i+1));
    b.onclick=()=>setPage(i+1);
    box.append(b);
  });
  const note=document.createElement('p');
  note.textContent='Slaytlar sunum kaydından alınmıştır. Uygulamayı denemek için Canlı demo’yu açın. Sayfaları yön tuşlarıyla veya kaydırarak değiştirin. F tam ekranı açıp kapatır.';
  box.append(note);
  dialog.showModal();
  box.children[page-1].focus();
}
function warn(message){
  $('#warning').textContent=message;
  $('#warning').hidden=false;
}
function reveal(){
  document.body.classList.add('tools');
  clearTimeout(timer);
  timer=setTimeout(()=>document.body.classList.remove('tools'),2100);
}
async function full(){
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    document.activeElement?.blur();
  } catch {warn('Tam ekran bu tarayıcıda desteklenmiyor. Sunuma normal görünümde devam edebilirsiniz.');setTimeout(()=>$('#warning').hidden=true,3100);}
}
document.addEventListener('fullscreenchange',()=>{
  $('#full').textContent=document.fullscreenElement?'Küçült':'Tam ekran';
  document.body.classList.remove('tools');
});
document.addEventListener('pointermove',e=>{
  if (document.fullscreenElement && !e.target.closest('#zones, video') && e.clientY>innerHeight*.87) reveal();
});
$('#resume').onclick=()=>show('sunum');
$('#full').onclick=full;
$('#back').onclick=()=>setPage(page-1);
$('#forward').onclick=()=>setPage(page===count?1:page+1);
$('#list').onclick=list;
modes.forEach(b=>b.onclick=()=>show(b.dataset.mode));
image.onerror=()=>warn('Görsel açılamadı. Paketi tüm klasörleriyle birlikte çıkarın veya bağlantınızı kontrol edin.');
video.onerror=()=>{if(!video.hidden) warn('Video açılamadı. Dosyayı aç seçeneğiyle yerel oynatıcıyı deneyin.');};
video.ontimeupdate=()=>{if(!video.hidden && video.duration) $('#progress').style.width=video.currentTime/video.duration*100+'%';};
document.addEventListener('keydown',e=>{
  if(dialog.open || e.ctrlKey || e.altKey || e.metaKey) return;
  if(e.key.toLowerCase()==='f') return full();
  if(!count || e.target===video) return;
  if(e.key===' ' && e.target.closest('button,a')) return;
  const target={ArrowLeft:page-1,PageUp:page-1,ArrowRight:page+1,PageDown:page+1,' ':page+1,Home:1,End:count}[e.key];
  if(typeof target==='number'){e.preventDefault();setPage(target);}
});
let start;
$('main').addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
$('main').addEventListener('touchend',e=>{
  if(!start || !count) return;
  const end=e.changedTouches[0], dx=end.clientX-start.clientX;
  if(Math.abs(dx)>45 && Math.abs(dx)>1.5*Math.abs(end.clientY-start.clientY)) setPage(page-Math.sign(dx));
  else if(document.fullscreenElement && !e.target.closest('button,a')) reveal();
  start=null;
},{passive:true});
function followHash(){
  const h = location.hash.slice(1);
  if (Object.hasOwn(films,h)) show(h);
  else if (/^afis-[12]$/.test(h)) show('afis',Number(h.at(-1)));
  else show('sunum',/^([1-9]|1\d|2[0-3])$/.test(h) ? Number(h) : 1);
}
window.addEventListener('hashchange',followHash);
followHash();
