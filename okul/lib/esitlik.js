'use strict'
const cards=require('../public/esitlik.json')
const {latestRecords}=require('./study')
const {roleGuard}=require('./c4util')
const {execFile}=require('node:child_process')
const languages={tr:'Turkish',en:'English',ar:'Arabic',de:'German',fr:'French'}
const styles={simple:'Use simple everyday words.',words:'Define a key term with an analogy.',oral:'Use a spoken example without any equipment.'}
const audience={student:'Speak to the student.',teacher:'Write for a teacher to read aloud in class.',parent:'Give a parent and child a conversation example.'}
const cache=new Map()
const byBank=new Map(cards.flatMap((c,i)=>c.ids.map(id=>[id,i])))
function gradeOf(db,id){
 const st=db.students.find(s=>s.studentNo===id)
 return [db.studentGoals?.[id]?.grade,st?.grade,st?.sinif,db.classProfile?.sinif].map(Number).find(n=>Number.isInteger(n)&&n>=1&&n<=8)||null
}
function suggest(env,role,ids){
 const db=env.db
 const grade=gradeOf(db,role==='teacher'?null:ids[0])
 const scores=new Map()
 for(const id of ids){
  const seen=new Set(),level=gradeOf(db,id)
  for(const r of latestRecords(env,id).records.values()){
   if(r.result==='correct')continue
   let i=byBank.get(r.bank)
   if(i===undefined){
    const matches=cards.flatMap((c,j)=>c.grade===level&&((r.code&&c.codes.includes(r.code))||(r.theme&&r.theme.includes(c.topic)&&c.topic.length>4))?[j]:[])
    if(matches.length!==1)continue
    i=matches[0]
   }
   if(cards[i].grade!==level)continue
   const row=scores.get(i)||{index:i,wrong:0,blank:0,partial:0,people:0,at:''}
   row[r.result]++
   if(!seen.has(i))row.people++
   seen.add(i)
   if(row.at<r.at)row.at=r.at
   scores.set(i,row)
  }
 }
 const priority=r=>3*r.wrong+2*r.blank+r.partial
 const ranked=[...scores.values()].sort((a,b)=>b.people-a.people||priority(b)-priority(a)||b.at.localeCompare(a.at))
 const suggestions=ranked.map(({at,...r})=>r)
 return {grade,lesson:db.classProfile?.ders,index:suggestions.find(r=>cards[r.index].grade===grade)?.index??null,suggestions}
}
async function generate(role,card,mode,lang){
 const fields=['title','explanation','example','question']
 const schema={type:'object',properties:Object.fromEntries(fields.map(k=>[k,{type:'string'}])),required:fields,additionalProperties:false}
 const {grade,lesson,topic}=card
 const data=card.practice?{grade,lesson,topic}:{grade,lesson,topic,fact:card.fact,example:card.example,question:card.ask}
 const instruction='Write ONLY in '+languages[lang]+'. Teach the given Turkish curriculum topic to a grade '+grade+' learner. '+audience[role]+' '+styles[mode]+' Translate title into '+languages[lang]+'. Explain one fact in two short sentences. Give a concrete example and a related question. No equipment or instructions for experiments. Keep the entire lesson under 65 words. If a fact is supplied, adapt it accurately.'
 const res=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(60000),
 body:JSON.stringify({model:process.env.GUARDIAN_MODEL||'qwen3.5:9b-q4_K_M',stream:false,think:false,format:schema,options:{num_ctx:2048,num_predict:320,temperature:0.12},
 messages:[{role:'system',content:instruction},{role:'user',content:JSON.stringify(data)}]})})
 if(!res.ok)throw Error()
 const v=JSON.parse((await res.json()).message.content)
 if(!fields.every(k=>typeof v[k]==='string'&&v[k].trim()&&v[k].length<=520))throw Error()
 if(lang==='ar'&&!/[ء-ي]/.test(v.explanation))throw Error()
 return v
}
function speak(body,res,json){
 if(!Object.hasOwn(languages,body.lang)||typeof body.lang!=='string'||typeof body.text!=='string'||!body.text.trim()||body.text.length>2000)return json(res,400,{error:'invalid'})
 const child=execFile('python3',[require('node:path').join(__dirname,'../tts/card_voice.py'),body.lang],{encoding:'buffer',timeout:12000,maxBuffer:12*1024*1024},(err,out)=>{
  if(res.destroyed)return
  if(err||out.length<1000)return json(res,503,{error:'voice'})
  res.writeHead(200,{'Content-Type':'audio/wav','Cache-Control':'no-store'})
  res.end(out)
 })
 child.stdin.on('error',()=>{})
 child.stdin.end(body.text)
}
function handle(env,ctx,res,role,body,json){
 const s=roleGuard(env,ctx,res,role)
 if(!s)return true
 const send=(status,data)=>json(res,status,data)
 if(body.action==='speak'){speak(body,res,json);return true}
 if(body.action==='grade'){
  if(role!=='student'||!Number.isInteger(body.grade)||body.grade<1||body.grade>8){send(400,{error:'grade'});return true}
  env.db.studentGoals??={}
  const record=env.db.studentGoals[s.acc.studentNo]??={doneIds:[]}
  record.grade=body.grade
  env.saveDb()
 }
 if(['grade','suggest'].includes(body.action)){
  const ids=role==='teacher'?env.db.students.map(st=>st.studentNo):role==='student'?[s.acc.studentNo]:[body.child]
  if(role==='parent'&&!s.acc.rec.studentNos.includes(body.child)){send(403,{error:'forbidden'});return true}
  send(200,suggest(env,role,ids))
  return true
 }
 const {index,mode,lang='tr'}=body
 if(!Number.isInteger(index)||!cards[index]||typeof mode!=='string'||!Object.hasOwn(styles,mode)||typeof lang!=='string'||!Object.hasOwn(languages,lang)){send(400,{error:'invalid'});return true}
 const key=[role,index,mode,lang].join('/')
 if(!cache.has(key)){
  if(cache.size>=180)cache.delete(cache.keys().next().value)
  cache.set(key,generate(role,cards[index],mode,lang).catch(()=>{cache.delete(key);return null}))
 }
 cache.get(key).then(result=>{if(!res.destroyed)send(200,{result})})
 return true
}
module.exports={handle,suggest}
