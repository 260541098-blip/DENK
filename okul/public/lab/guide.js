export const setting=(d,key,value)=>d.controls[key].names[d.controls[key].values.indexOf(value)]
export const describe=(d,s)=>Object.keys(d.controls).map(k=>d.controls[k].label+' · '+setting(d,k,s[k])).join('. ')+'.'
export function states(d){
 return Object.entries(d.controls).reduce((rows,[key,c])=>rows.flatMap(r=>c.values.map(v=>({...r,[key]:v}))),[{}])
}
export function action(d,k,v){
 return d.controls[k].label+' için “'+setting(d,k,v)+'” seçip tekrar kontrol et.'
}
// A small on-device nearest-neighbour classifier. Character trigrams match Turkish
// inflections. Examples are the control name, synonyms and its explanation.
// No question, transcript or personal identifier leaves the tab.
function features(text){
 const words=text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i').match(/[\p{L}\p{N}]+/gu)||[]
 const tokens=new Set()
 for(const w of words.filter(w=>!['bir','ile','nasil','neden','mi','miyim','icin','ne','olur'].includes(w))){
  tokens.add(w)
  for(let i=0;i<w.length-2;i++)tokens.add(w.slice(i,i+3))
 }
 return tokens
}
export function guide(d,translate){
 const samples=[]
 for(const [k,c] of Object.entries(d.controls)){
  for(const s of [c.label,c.why,...c.clue.split(' '),...c.names])samples.push([k,features(s)])
 }
 function classify(q){
  const examples=[...samples]
  if(translate&&document.documentElement.lang!=='tr'){
   for(const [k,c] of Object.entries(d.controls)){
    for(const t of [c.label,c.why,...c.names])examples.push([k,features(translate(t))])
   }
  }
  const f=features(q)
  const score=examples.map(([k,x])=>{
   const n=[...x].filter(t=>f.has(t)).length
   return [k,n/Math.sqrt((x.size||1)*(f.size||1))]
  }).filter(([,score])=>score>.24).sort((a,b)=>b[1]-a[1]).slice(0,3)
  const totals={}
  for(const [k,v] of score)totals[k]=(totals[k]||0)+v*v
  return Object.keys(totals).sort((a,b)=>totals[b]-totals[a])[0]
 }
 // Search the valid setups for the shortest path from this observation.
 const targets=states(d).filter(d.hit)
 const diff=(s,t)=>Object.keys(d.controls).filter(k=>s[k]!==t[k])
 const closest=(s,ask)=>targets.slice().sort((a,b)=>diff(s,a).length-diff(s,b).length||Number(s[ask]===a[ask])-Number(s[ask]===b[ask]))[0]
 let last=null,count=0
 return (s,q='')=>{
  const asked=q.trim()?classify(q):null,target=closest(s,asked),missing=diff(s,target)
  const key=asked||missing[0]
  if(!key)return [d.observe(s)]
  const results=[]
  if(q.trim()&&!asked)results.push('Sorunu tam anlayamadım. Düzenekteki bir adıma bakalım.')
  if(last&&missing.length===1&&missing.length<last.length)results.push('Hedefe yaklaştın. Bir adım daha var.')
  if(last?.key===key&&last.value===s[key])count++
  else count=1
  last={length:missing.length,value:s[key],key}
  results.push(d.observe(s))
  if(!missing.includes(key))results.push('Bu ayar hedefe uygun.')
  results.push(count>1&&missing.includes(key)?action(d,key,target[key]):d.controls[key].why)
  return results
 }
}
export const generic=['Sorunu tam anlayamadım. Düzenekteki bir adıma bakalım.','Hedefe yaklaştın. Bir adım daha var.','Bu ayar hedefe uygun.','Hedefe ulaştın!','Tahminin kaydedildi.','İlk soruyu doğru yanıtladın.','İlk soruda farklı bir seçim yaptın.','Son soruyu doğru yanıtladın.','Son soruyu birlikte inceleyelim.']
export const quiz=q=>[q[0],q[1].join('. ')+'.']

