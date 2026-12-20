// This endpoint only accepts fixed classroom events. Neither names nor free text
// are part of the protocol. A teacher capability cannot retrieve the learner key.
const code = /^[A-Z2-9]{24}$/
const int=(n,low,high)=>Number.isInteger(n)&&n>=low&&n<=high
const response=(status,data={})=>({status,data})
function event(raw,teacher,grade){
  if(!raw || typeof raw.id!=='string'||!code.test(raw.id)||!int(raw.at,1,Date.now()+86400000))return
  const {id,at,type,lesson,choice,absence,priorities}=raw
  const base={id,at,type}
  const valid=int(lesson,6*grade-6,6*grade-1)
  if(teacher){
    if(type==='task'&&valid)return {...base,lesson}
    if(type==='reply'&&int(choice,0,4))return {...base,choice}
    return
  }
  if(type==='plan'&&int(absence,0,365)&&int(priorities,0,7))return {...base,absence,priorities}
  if(type==='help'&&int(choice,0,3))return {...base,choice}
  if(type==='answer'&&valid&&int(choice,0,2))return {...base,lesson,choice}
  if(type==='open'&&valid&&int(choice,-1,2))return {...base,lesson,choice}
}
export async function journal(db,body){
  if(!body||typeof body.key!=='string'||!code.test(body.key)||!['student','teacher'].includes(body.role))return response(400)
  const {key,role,changes=[],create,revision}=body
  const teacher=role==='teacher'
  if(!Array.isArray(changes)||changes.length>60)return response(400)
  if(create){
    if(teacher||!int(create.grade,1,8)||typeof create.tutor!=='string'||!code.test(create.tutor)||create.tutor===key)return response(400)
    await db.prepare('INSERT OR IGNORE INTO continuity(learner,tutor,grade) VALUES(?,?,?)').bind(key,create.tutor,create.grade).run()
  }
  for(let i=0;i<4;i++){
    const row=await db.prepare(teacher?'SELECT grade,revision,history FROM continuity WHERE tutor=?':'SELECT grade,revision,history,tutor FROM continuity WHERE learner=?').bind(key).first()
    if(!row)return response(404)
    if(create&&(row.grade!==create.grade||row.tutor!==create.tutor))return response(409)
    if(!changes.length&&revision===row.revision)return response(200,{revision,unchanged:true})
    const history=JSON.parse(row.history)
    const seen=new Map(history.map(e=>[e.id,e]))
    let changed=false
    for(const raw of changes){
      const e=event(raw,teacher,row.grade)
      if(!e)return response(400)
      if(seen.has(e.id)){
        if(JSON.stringify(seen.get(e.id))!==JSON.stringify(e))return response(409)
        continue
      }
      history.push(e);seen.set(e.id,e);changed=true
    }
    if(changed){
      const text=JSON.stringify(history)
      if(text.length>750000)return response(413)
      const result=await db.prepare(teacher?'UPDATE continuity SET history=?,revision=revision+1 WHERE tutor=? AND revision=?':'UPDATE continuity SET history=?,revision=revision+1 WHERE learner=? AND revision=?').bind(text,key,row.revision).run()
      if(!result.meta.changes)continue
    }
    const snapshot={grade:row.grade,revision:row.revision+Number(changed),history}
    if(!teacher)snapshot.tutor=row.tutor
    return response(200,snapshot)
  }
  return response(503)
}
