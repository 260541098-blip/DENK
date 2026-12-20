const {sha256}=require('@noble/hashes/sha256'),{sha1}=require('@noble/hashes/sha1'),{hmac}=require('@noble/hashes/hmac'),{scrypt}=require('@noble/hashes/scrypt')
const hash=(alg,key)=>{const h=key?hmac.create(sha256,key):(alg==='sha1'?sha1:sha256).create();return {update(x){h.update(x);return this},digest(enc){let b=Buffer.from(h.digest());return enc?b.toString(enc):b}}}
const files={'soru-bankasi.json':require('../../okul/data/mufredat/soru-bankasi.json'),'programlar-2026.json':require('../../okul/data/mufredat/programlar-2026.json')}
function request(){let emit;const req={on(k,f){if(k==='error')emit=f;return req},destroy(){},end(){queueMicrotask(()=>emit?.(new Error('offline')))}};return req}
let SQL,sqlite,stored
const get=k=>localStorage.getItem('denk-demo-'+k)
const set=(k,v)=>localStorage.setItem('denk-demo-'+k,v)
const restore=()=>{const raw=get('lessons');if(raw!==stored||!sqlite){sqlite?.close();sqlite=new SQL.Database(raw?Buffer.from(raw,'base64'):undefined);stored=raw}}
module.exports={init:lib=>{SQL=lib},restore,save(){stored=Buffer.from(sqlite.export()).toString('base64');set('lessons',stored)},get,set,
 DatabaseSync:class {constructor(){restore()}exec(q){sqlite.exec(q)}prepare(q){
 const all=(...a)=>{const stmt=sqlite.prepare(q);try{stmt.bind(a);let rows=[];while(stmt.step())rows.push(stmt.getAsObject());return rows}finally{stmt.free()}}
 return {all,get:(...a)=>all(...a)[0],run:(...a)=>{sqlite.run(q,a);return {changes:sqlite.getRowsModified()}}}}},
 createHash:hash,createHmac:hash,randomUUID:()=>crypto.randomUUID(),randomBytes:n=>Buffer.from(crypto.getRandomValues(new Uint8Array(n))),
 scrypt(p,s,n,opt,cb){try{cb(null,Buffer.from(scrypt(p,s,{N:opt.N,r:opt.r,p:opt.p,dkLen:n})))}catch(e){cb(e)}},
 timingSafeEqual:(a,b)=>a.equals(b),mkdirSync(){},readdirSync:()=>[],networkInterfaces:()=>({}),
 existsSync:f=>f.endsWith('db.json')||!!files[f.split('/').pop()],
 readFileSync:f=>f.endsWith('db.json')?get('class')||JSON.stringify(require('./examples.json')):JSON.stringify(files[f.split('/').pop()]),
 writeFileSync(f,data){if(f.endsWith('db.json.tmp'))set('class',data)},renameSync(){},
 request, getHttp(){const r=request();r.end();return r}}
