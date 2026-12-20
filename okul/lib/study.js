'use strict'
const {createHash}=require('node:crypto')
const {REASONS}=require('./c4util')
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0,18)
const unit=code=>String(code||'').split('.').filter(Boolean).slice(0,3).join('.')
const clean=theme=>String(theme||'').replace(/^Ünite \d+:\s*/,'').split(' / ')[0].trim()
function latestRecords(env,no){
 const {db,h}=env
 const cur=env.mods.curriculum
 const byId=new Map()
 for(const set of cur.loadBank().setler)for(const q of set.sorular){
   const code=q.mufredat?.kod||q.mufredat?.tema_kodu||''
   byId.set(q.id,{id:q.id,code,theme:q.mufredat?.tema_veya_unite||set.ders,lesson:set.ders,grade:String(set.sinif)})
 }
 // Keep the latest graded attempt per question, including retries in practice.
 const records=new Map()
 function add(item){
   if(!['wrong','partial','blank','correct'].includes(item.result))return
   const old=records.get(item.id)
   if(!old||item.at>=old.at)records.set(item.id,item)
 }
 for(const sub of db.submissions){
   if(sub.studentNo!==no||!sub.submittedAt)continue
   const c=h.content(sub.contentId)
   if(c?.type!=='assignment'||c.status==='draft'||!h.visibleTo(c,no))continue
   h.grade(c,sub).perQuestion.forEach((r,i)=>{
     const q=c.assignment.questions[i]
     const reason=r.reason||sub.reasons?.[q.id]
     add({id:q.bankId||c.id+'/'+q.id,bank:q.bankId,code:q.curriculum?.code,theme:q.curriculum?.theme||h.topicTitle(c.topicId)||c.title,
      at:sub.submittedAt,result:r.result,reason:Object.hasOwn(REASONS,reason)?reason:'',review:c.id,number:i+1,type:q.type})
   })
 }
 for(const l of db.practiceLogs||[]){
   if(l.studentNo!==no)continue
   const item=byId.get(l.bankId)
   add({id:l.bankId,bank:l.bankId,theme:l.theme||item?.theme,code:l.code||item?.code,at:l.at,result:l.result,hints:l.hintsUsed})
 }
 return {records,byId}
}
function studyPlan(env,no){
 const {db}=env
 const {records,byId}=latestRecords(env,no)
 const groups=new Map()
 for(const r of records.values()){
   const key=unit(r.code)||clean(r.theme)||r.id
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(r)
 }
 const tasks=[]
 for(const [key,group] of groups){
   const misses=group.filter(x=>x.result!=='correct').sort((a,b)=>b.at.localeCompare(a.at))
   if(!misses.length)continue
   const focus=misses.find(x=>x.reason)||misses[0]
   const counts={wrong:0,blank:0,partial:0}
   for(const x of misses)counts[x.result]++
   const same=[...byId.values()].filter(x=>unit(x.code)===key)
   const candidates=[...new Set([...misses.filter(x=>byId.has(x.bank)).map(x=>x.bank),...same.filter(x=>!records.has(x.id)).map(x=>x.id),...same.map(x=>x.id)])].slice(0,3)
   const review=misses.find(x=>x.review)
   const id='study-'+hash([no,key,misses.map(x=>[x.id,x.at,x.result,x.reason])])
   const action=candidates.length?'#sinav/'+id:review?'#odev/'+encodeURIComponent(review.review):'#sinav'
   const score=counts.wrong*3+counts.partial+counts.blank*2
   tasks.push({id,theme:clean(focus.theme)||key,counts,total:group.length,reason:REASONS[focus.reason]||'',reasonKey:focus.reason||'',
    hints:misses.reduce((n,x)=>n+(x.hints||0),0),at:misses[0].at,score,action,candidates,
    review:review?{hash:'#odev/'+encodeURIComponent(review.review),number:review.number}:null,
    done:!!db.studentGoals?.[no]?.doneIds?.includes(id)})
 }
 tasks.sort((a,b)=>b.score-a.score||b.at.localeCompare(a.at))
 return {attempts:records.size,tasks}
}
const methods={
 compare:'Karıştırdığın iki kavramı yan yana yaz. Her biri için bir örnek bul ve farkını tek cümleyle açıkla.',
 read:'Soruyu yavaşça oku veya dinle. Verilenleri ve senden isteneni ayrı ayrı söyle.',
 steps:'Eksik bıraktığın çözümü küçük adımlara ayır. Önce bildiğin kısmı yaz, ardından eksik adımı tamamla.',
 recall:'Önce notlarını kapatıp konuyu anlat. Sonra açıklamayı kontrol edip eksik kalan bir bilgiyi yaz.',
 check:'Cevabını işaretlemeden önce seçeneği tekrar oku. Diğer seçenekleri neden elediğini söyle.'
}
const cache=new Map()
async function strategy(plan){
 const tasks=plan.tasks.filter(t=>!t.done).slice(0,3)
 const input=tasks.map(t=>({...t.counts,reason:t.reasonKey,hints:t.hints,total:t.total}))
 if(!input.length)return {ai:false,steps:[]}
 const key=hash(input)
 let codes=cache.get(key)
 if(!codes){
   try{
    const properties=Object.fromEntries(input.map((_,i)=>['s'+i,{type:'string',enum:Object.keys(methods)}]))
    const response=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({model:process.env.GUARDIAN_MODEL||'qwen3.5:9b-q4_K_M',stream:false,think:false,options:{temperature:0,num_ctx:2048,num_predict:80},
       format:{type:'object',properties,required:Object.keys(properties),additionalProperties:false},
       messages:[{role:'system',content:'Choose one study method for each record in order, starting with s0. compare for confused concepts, read for misread or reading difficulty, steps for partial/blank or time, check for slips, recall for uncertainty or wrong answers. Use evidence from reason, errors and hints.'},{role:'user',content:JSON.stringify(input)}]}),
       signal:AbortSignal.timeout(40000)})
    if(!response.ok)throw Error()
    const data=JSON.parse((await response.json()).message.content)
    const result=input.map((_,i)=>data['s'+i])
    if(result.every(x=>Object.hasOwn(methods,x))){
      codes=result
      if(cache.size>=100)cache.delete(cache.keys().next().value)
      cache.set(key,codes)
    }
   }catch{}
 }
 return {ai:!!codes,steps:tasks.map((t,i)=>({id:t.id,method:methods[codes?.[i]||fallback(t)]}))}
}
function fallback(t){
 const reason={confused:'compare',misread:'read',reading:'read',tech:'read',slip:'check',follow:'steps',time:'steps',unsure:'recall'}
 return reason[t.reasonKey]||(t.counts.blank||t.counts.partial?'steps':'recall')
}
module.exports={latestRecords,studyPlan,strategy,fallback,methods}
