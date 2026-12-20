'use strict'
const {roleGuard,responder}=require('./c4util')
const DAY=86400000
// Compare school calendar days (Türkiye). Counts describe recorded work only.
const day=ms=>Math.floor((ms+10800000)/DAY)
function summary(db,no,data,today){
 const days=new Set()
 let last=null
 function add(at){
  const stamp=Date.parse(at)
  if(!Number.isFinite(stamp)||day(stamp)>today)return
  const d=day(stamp)
  if(last===null||d>last)last=d
  if(today-d<14)days.add(d)
 }
 for(const s of db.submissions||[])if(s.studentNo===no)add(s.submittedAt)
 for(const v of db.videoViews||[])if(v.studentNo===no)add(v.completedAt)
 for(const p of db.practiceLogs||[])if(p.studentNo===no)add(p.at)
 const labs=db.labTrials?.[no]||[]
 for(const t of labs)add(t.at)
 for(const at of Object.values(data.careers||{}))add(at)
 for(const at of Object.values(data.lessonDays||{}))add(at)
 const log=data.log||{}
 for(const d of Object.keys(log))if(log[d]?.length)add(new Date(Number(d)*DAY).toISOString())
 const count=role=>Object.entries(log).filter(([d,v])=>today-d>=0&&today-d<14&&v.includes(role)).length
 return {recent:[...days].filter(d=>today-d<7).length,prior:[...days].filter(d=>today-d>=7).length,
  gap:last===null?null:today-last,technical:count('tech'),experiment:count('lab'),today:log[today]||[],
  labs:labs.filter(t=>{const age=today-day(Date.parse(t.at));return age>=0&&age<14}).length,
  missions:Object.values(data.careers||{}).filter(t=>today-day(Date.parse(t))<14).length,
  request:data.request||null,invite:data.invite||null,returned:data.returned||null}
}
exports.handle=function(env,ctx,res,role,method){
 const {db,saveDb,err,sendJson}=env
 const {ok,no}=responder(err,sendJson,res)
 const s=roleGuard(env,ctx,res,role)
 if(!s)return true
 const now=new Date().toISOString(),today=day(Date.now()),b=ctx.body||{}
 const all=db.participation||{}
 if(role==='teacher'&&method==='GET'){
  return ok(200,{rows:db.students.map(st=>({studentNo:st.studentNo,name:env.h.fullName(st),...summary(db,st.studentNo,all[st.studentNo]||{},today)}))})
 }
 const id=role==='student'?s.acc.studentNo:b.studentNo
 const st=db.students.find(row=>row.studentNo===id)
 if(!st||(role==='parent'&&!s.acc.rec.studentNos?.includes(id)))return no(403,'forbidden','Öğrenci seçilemedi.')
 const data=all[id]||{}
 const family=()=>({promise:data.promise||null})
 const student=()=>({...family(),done:Object.keys(data.careers||{}).map(Number),
  grade:[db.studentGoals?.[id]?.grade,st.grade,st.sinif,db.classProfile?.sinif].map(Number).find(n=>Number.isInteger(n)&&n>=1&&n<=8)||null,
  request:data.request||null,invite:data.invite||null})
 if(role==='student'&&method==='GET')return ok(200,student())
 const bad=()=>no(400,'bad_request','İşlem geçersiz.')
 if(method!=='POST')return bad()
 if(role==='student'){
  if(b.action==='complete'&&Number.isInteger(b.id)&&b.id>=0&&b.id<8){
   data.careers||={}
   data.careers[b.id]??=now
  }else if(b.action==='lesson'&&Number.isInteger(b.id)&&b.id>=0&&b.id<48){
   data.lessonDays||={}
   data.lessonDays[today]=now
   for(const stamp of Object.keys(data.lessonDays))if(today-stamp>=14)delete data.lessonDays[stamp]
   if(data.invite){data.returned=now;delete data.invite}
  }else if(b.action==='request'&&['time','tech','return',null].includes(b.kind)){
   data.request=b.kind?{kind:b.kind,at:now}:null
  }else return bad()
 }else if(role==='teacher'){
  if(b.action==='mark'&&['tech','lab'].includes(b.kind)&&typeof b.value==='boolean'){
   const log=data.log||={}
   const marks=new Set(log[today]||[])
   if(b.value)marks.add(b.kind);else marks.delete(b.kind)
   log[today]=[...marks]
   for(const d of Object.keys(log))if(!log[d].length||today-d>=14)delete log[d]
  }else if(b.action==='invite'){
   data.invite=now;delete data.returned
  }else if(b.action==='resolved'&&data.request&&data.request.at===b.at){
   delete data.request
  }else return bad()
 }else if(role==='parent'){
  if(b.action==='read')return ok(200,family())
  if(b.action!=='promise'||!['time','share','try',null].includes(b.kind))return bad()
  data.promise=b.kind
 }else return bad()
 db.participation||={}
 db.participation[id]=data
 saveDb()
 return ok(200,role==='teacher'?summary(db,id,data,today):role==='parent'?family():student())
}
