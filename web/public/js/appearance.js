// Only appearance settings travel between devices. A pending patch belongs to
// one student, so switching accounts never uploads the previous student's work.
import { getTabToken } from './common.js';
import { applyColors } from './colors.js';
import { applyDesign } from './skins.js';

const demo = !!document.querySelector('script[src="/denk-demo.js"]');
const defaults = {theme:0,accent:-1,tone:1,simple:false,pet:'auto',name:'classic',paused:false};
const valid = {
  theme:[0,1,2,3,4,5], accent:[-1,0,1,2,3,4,5], tone:[0,1,2], simple:[false,true],
  pet:['auto','pati','pof','bilge','tosbi','buz','bal'],
  name:['classic','forest','space','sketch','ocean','pixel'], paused:[false,true]
};
const clean = o => Object.fromEntries(Object.keys(valid)
  .filter(k=>valid[k].includes(o?.[k])).map(k=>[k,o[k]]));
const get = key => {try{return localStorage.getItem(key)}catch{return null}};
const json = key => {try{return JSON.parse(get(key))}catch{return null}};
const put = (key,value) => {
  try {
    if(value===null)localStorage.removeItem(key);
    else localStorage.setItem(key,value);
    return true;
  } catch {return false}
};
let active;
function status(message) {
  const el=document.querySelector('#cx-colors .cx-storage');
  if(el && el.textContent!==message)el.textContent=message;
}
function pending(s) {
  return s.memory || clean(json(s.queue));
}
function enqueue(s,patch) {
  const next=clean(patch);
  s.memory=put(s.queue,Object.keys(next).length ? JSON.stringify(next) : null) ? null : next;
}
function cache(s,style) {
  const {theme,accent,tone,simple,pet,name,paused}=style;
  const colors={theme,accent,tone,simple};
  put(s.colors,JSON.stringify(colors));
  put(s.pet,pet);
  put(s.skin,JSON.stringify({name,paused}));
  applyColors(colors);
  applyDesign({name,paused,pet});
}
async function exchange(s,update) {
  const headers={'Content-Type':'application/json'};
  if(demo) {
    headers['x-denk-demo']=s.slot;
    if(update)headers['x-denk-edit']=s.grant;
  } else {
    headers['x-denk-learner']=decodeURIComponent(s.id);
    if(s.token)headers['x-denk-session']=s.token;
  }
  const ctrl=typeof AbortController==='function' ? new AbortController() : null;
  const timer=setTimeout(()=>ctrl?.abort(),8000);
  try {
    const result=await fetch(demo?'/denk-sync':'/api/student/appearance',{
      method:update?'PUT':demo?'POST':'GET',headers,credentials:'same-origin',
      cache:'no-store',keepalive:!!update,signal:ctrl?.signal,
      body:update?JSON.stringify(update):demo?'{}':undefined
    });
    if(!result.ok && result.status!==409)throw new Error('sync');
    const data=await result.json();
    if(!Number.isSafeInteger(data.revision)||data.revision<0||!data.style)throw new Error('format');
    if(data.grant)s.grant=data.grant;
    return {revision:data.revision, style:clean(data.style), conflict:result.status===409};
  } finally {clearTimeout(timer)}
}
function refresh(s=active) {
  if(!s || s!==active || s.local)return;
  if(s.running){s.again=true;return s.running}
  s.running=run(s).catch(()=>{
    if(active!==s)return;
    s.snapshot=null;
    status(Object.keys(pending(s)).length
      ? 'Eşitleme bekliyor. Bağlantı gelince yeniden deneyeceğiz.'
      : 'Şu an bu cihazdaki görünüm kullanılıyor. Eşitleme yeniden denenecek.');
  }).finally(()=>{
    s.running=null;
    if(s.again && active===s){s.again=false;refresh(s)}
  });
  return s.running;
}
async function run(s) {
  if(!s.snapshot || !Object.keys(pending(s)).length)s.snapshot=await exchange(s);
  for(let attempt=0;attempt<5 && active===s;attempt++){
    const {revision,style}=s.snapshot;
    const changes=pending(s);
    // Import existing device preferences once, only into an empty profile.
    const legacy=revision===0?s.legacy:{};
    const merged={...defaults,...legacy,...style,...changes};
    if(!Object.keys(changes).length && !Object.keys(legacy).length){
      if(s.applied!==revision && revision>0)cache(s,merged);
      s.applied=revision;
      status(demo?'Tema ve maskot bu örnek profili açan tüm cihazlarda aynı görünür.':
        'Tema ve maskot öğrenci hesabınla eşitleniyor.');
      return;
    }
    const response=await exchange(s,{revision,style:merged});
    if(s!==active)return;
    s.snapshot=response;
    if(response.conflict)continue;
    // Keep changes made while this request was in flight.
    const rest=pending(s);
    for(const [k,v] of Object.entries(changes))if(rest[k]===v)delete rest[k];
    enqueue(s,rest);
    s.legacy={};
  }
  if(s===active)throw new Error('busy');
}
export function startAppearance(id) {
  if(!id || (active?.id===id && active.token===getTabToken()))return;
  const s=active={id, token:getTabToken(),slot:['1041','1042','1043','1044'].indexOf(id)+1,
    queue:'denk-pending-style-v1:'+id, colors:'denk-colors-v1:student:'+id,
    pet:'denk-pet-v1:'+id,skin:'denk-skin-v1:'+id};
  if(demo && !s.slot){
    s.local=true;
    status('Bu profil yalnızca bu cihazda saklanıyor.');
    return;
  }
  s.legacy=clean({...json(s.colors),...json(s.skin),pet:get(s.pet)});
  status('Görünümün yükleniyor…');
  refresh(s);
}
document.addEventListener('denk:style',e=>{
  const s=active;
  if(!s||s.local)return;
  const patch=clean(e.detail);
  if(!Object.keys(patch).length)return;
  enqueue(s,{...pending(s),...patch});
  status('Görünümün kaydediliyor…');
  refresh(s);
});
export async function flushAppearance(){
  const s=active;
  if(!s || !Object.keys(pending(s)).length)return;
  await Promise.race([refresh(s),new Promise(resolve=>setTimeout(resolve,1800))]);
}
window.addEventListener('online',()=>refresh());
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
setInterval(()=>{if(!document.hidden)refresh()},30000);
