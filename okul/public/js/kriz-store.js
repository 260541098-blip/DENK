// One record per unsent event. Acknowledgements remove only the identifiers
// returned by the service, including after an interrupted upload or two tabs.
const prefix='denk.continuity.1.'
const letters='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>letters[x%32]).join('')
export const codeText=s=>s.match(/.{4}/g).join(' ')
export function normalize(s){
  const key=s.replace(/[\s-]/g,'').toUpperCase()
  if(!/^[A-Z2-9]{24}$/.test(key))throw Error('Koddaki 24 harf ve rakamı kontrol et.')
  return key
}
const read=k=>JSON.parse(localStorage.getItem(prefix+k)||'null')
const write=(k,data)=>{
  const value=JSON.stringify(data)
  try{
    localStorage.setItem(prefix+k,value)
    if(localStorage.getItem(prefix+k)===value)return
  }catch{}
  throw Error('Bu cihazda yer açılamadı. Kayıt yapılmadı. Tarayıcı depolamasını kontrol et.')
}
const index=pin=>'pin.'+pin
export function stored(){
  try{return Object.keys(localStorage).some(k=>k.startsWith(prefix+'pin.'))}catch{return false}
}
export function unlock(pin){
  const key=read(index(pin))
  if(!key||!read(key))throw Error('Bu numarayla kayıtlı defter yok. Numarayı kontrol et veya geri yükleme kodunu kullan.')
  return {key,role:'student'}
}
export function checkPin(pin,key){
  if(!/^\d{6}$/.test(pin))throw Error('Cihaz numarası için altı rakam gir.')
  const other=read(index(pin))
  if(other&&key!==other)throw Error('Bu cihaz numarası kullanılıyor. Farklı bir numara seç.')
}
export function create(pin,grade,absence,priorities){
  checkPin(pin)
  const key=token(),tutor=token(),book={key,role:'student'}
  write(key,{grade,tutor,revision:-1,history:[]})
  add(book,{type:'plan',absence,priorities})
  write(index(pin),key)
  return book
}
export function snapshot(book){
  if(book.role==='teacher')return book.data
  const data=read(book.key)
  if(!data)throw Error('Bu cihazda defter bulunamadı. Geri yükleme kodunu kullan.')
  const pending=Object.keys(localStorage).filter(k=>k.startsWith(prefix+book.key+'.')).map(k=>read(k.slice(prefix.length))).filter(Boolean).sort((a,b)=>a.at-b.at)
  const known=new Set(data.history.map(e=>e.id))
  return {...data,pending,history:data.history.concat(pending.filter(e=>!known.has(e.id)))}
}
export function add(book,event){
  const item={...event,at:Date.now(),id:token()}
  if(book.role==='teacher')return item
  write(book.key+'.'+item.id,item)
  return item
}
async function request(body){
  const abort=new AbortController(), timer=setTimeout(()=>abort.abort(),10000)
  try{
    const res=await fetch('/denk-kriz',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:abort.signal})
    if(res.status===404)throw Error('Bu kodla defter bulunamadı. Kodun türünü ve ilk eşitlemenin tamamlandığını kontrol et.')
    if(res.status===413)throw Error('Defter kapasitesi doldu. Yeni kayıtlar bu cihazda bekliyor.')
    if(!res.ok)throw Error('Sunucu kaydı doğrulamadı. Lütfen yeniden dene.')
    const value=await res.json()
    if(!Number.isInteger(value.revision)||(!value.unchanged&&!Array.isArray(value.history)))throw Error('Sunucu yanıtı doğrulanamadı.')
    return value
  }catch(e){
    if(e instanceof TypeError||e.name==='AbortError')throw Error('Sunucuya ulaşılamadı. Bağlantını kontrol et.')
    throw e
  }finally{clearTimeout(timer)}
}
export async function restore(code,pin){
  const key=normalize(code),role=pin===undefined?'teacher':'student'
  if(role==='student')checkPin(pin,key)
  const data=await request({key,role})
  if(role==='teacher')return {role,key,data}
  checkPin(pin,key)
  if((read(key)?.revision??-1)<=data.revision)write(key,data)
  write(index(pin),key)
  return {role,key}
}
export async function sync(book,item){
  const {key,role}=book
  const current=snapshot(book)
  const changes=role==='teacher'?(item?[item]:[]):current.pending.slice(0,60)
  const {grade,tutor,revision}=current
  const value=await request({key,role,revision,changes,create:revision<0?{grade,tutor}:undefined})
  if(value.unchanged)return false
  const ack=new Set(value.history.map(e=>e.id))
  if(!changes.every(e=>ack.has(e.id)))throw Error('Teslim doğrulanamadı.')
  if(role==='teacher'){
    if(value.revision>=book.data.revision)book.data=value
  }else{
    if((read(key)?.revision??-1)<=value.revision)write(key,value)
    for(const e of changes)localStorage.removeItem(prefix+key+'.'+e.id)
  }
  return true
}
