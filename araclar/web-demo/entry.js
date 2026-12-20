const shim=require('./shim')
const ready=require('sql.js/dist/sql-asm.js')().then(lib=>{shim.init(lib);return require('../../okul/server.js')})
const original=window.fetch.bind(window)
const read=k=>JSON.parse(shim.get(k)||'{}')
async function run(input,options){
 const app=await ready, url=new URL(input.url||input,location.href)
 const h=Object.fromEntries(new Headers(options.headers||input.headers)), method=options.method||input.method||'GET'
 let cookie=read('cookies')
 if(['/api/guardian','/api/listen','/api/tts'].includes(url.pathname)||options.body instanceof Blob||options.body instanceof FormData)return Response.json({message:'Çevrimdışı sunum'}, {status:503})
 if(url.pathname.endsWith('/esitlik')&&['speak',undefined].includes(JSON.parse(options.body||'{}').action))return Response.json({result:null},{status:503})
 const req={method,url:url.pathname+url.search,socket:{remoteAddress:'127.0.0.1'},headers:{...h,host:location.host,origin:location.origin,referer:location.href,'user-agent':navigator.userAgent,cookie:Object.entries(cookie).map(([k,v])=>k+'='+v).join('; ')},on(k,fn){if(k==='data'&&options.body)fn(Buffer.from(options.body));if(k==='end')fn()},resume(){}}
 const state=read('class')
 if(state.students)Object.assign(app.db,state)
 for(const name of ['sessions','presence']){app[name].clear();for(const [k,v] of Object.entries(read(name)))app[name].set(k,v)}
 shim.restore()
 return new Promise((resolve,reject)=>{
 const headers={}
 let status=200
 const res={on(){},once(){},setHeader(k,v){headers[k]=v},getHeader(k){return headers[k]},writeHead(s,h){status=s;Object.assign(headers,h);this.headersSent=true},end(data){
  try{
   for(const c of headers['Set-Cookie']||[]){const [k,v]=c.split(';')[0].split('=');cookie[k]=v}
   shim.set('cookies',JSON.stringify(cookie))
   for(const name of ['sessions','presence'])shim.set(name,JSON.stringify(Object.fromEntries(app[name])))
   if(method!=='GET'){shim.set('class',JSON.stringify(app.db));shim.save()}
   resolve(new Response(status===204?null:data,{status,headers:{'content-type':headers['Content-Type']||'application/json'}}))
  }catch(e){reject(e)}
 }}
 app.handler(req,res).catch(reject)
 })
}
window.fetch=(input,opts={})=>{
 const url=new URL(input.url||input,location.href)
 if(url.origin!==location.origin||!url.pathname.startsWith('/api/'))return original(input,opts)
 const invoke=()=>run(input,opts).catch(e=>{console.error(e);return Response.json({message:'Sunum verileri açılamadı.'},{status:500})})
 return navigator.locks?navigator.locks.request('denk-class',invoke):invoke()
}
