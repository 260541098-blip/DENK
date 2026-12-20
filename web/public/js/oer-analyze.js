// Extractive TextRank over sentence similarity. All analysis stays on this device.
const stop=new Set('ama veya için gibi göre bunu olan olarak içine kadar başka sonra yüzden daha biraz bir aynı bile hem nasıl biri bazı her tüm çok şey hangi ancak güzel zaman önce kadar burada şimdi böyle olur vardır olabilir örneğin'.split(' '))
const tokens=s=>s.toLocaleLowerCase('tr').match(/\p{L}{3,}/gu)?.filter(x=>!stop.has(x))||[]
const stem=w=>w.replace(/(ları|leri|ler|lar|dır|dir|tir|tır|dur|tür|tur|dür)$/u,'')
export function analyze(source,title,catalog){
 const sentences=source.split(/(?<=[.!?])\s+(?=[\p{Lu}\d“"])|\n+/u).map(s=>s.trim()).filter(Boolean).slice(0,60)
 if(!sentences.length)return {}
 const words=sentences.map(tokens),bags=words.map(row=>new Set(row.map(stem)))
 const edges=bags.map((bag,i)=>bags.map((b,j)=>i===j?0:[...bag].filter(w=>b.has(w)).length/Math.sqrt((bag.size||1)*(b.size||1))))
 const weights=edges.map(row=>row.reduce((s,x)=>s+x,0))
 let scores=sentences.map(()=>1)
 for(let step=0;step<18;step++)scores=scores.map((_,i)=>.15+.85*edges[i].reduce((v,x,j)=>v+(weights[j]?x*scores[j]/weights[j]:scores[j]/scores.length),0))
 const best=sentences.map((s,i)=>({s,i,score:scores[i]/(1+Math.max(0,s.length-105)/150)})).sort((a,b)=>b.score-a.score)
 const simple=best.slice(0,3).sort((a,b)=>a.i-b.i).map(x=>x.s).join('\n').replace(/;\s+/g,'.\n')
 const f=new Map(),heading=tokens(title).map(stem)
 words.forEach((arr,i)=>arr.forEach(w=>{
  const k=stem(w);f.set(k,(f.get(k)||0)+scores[i]+(heading.includes(k)?1:0))
 }))
 const line=best.find(x=>words[x.i].length)||best[0]
 const word=words[line.i].slice().sort((a,b)=>f.get(stem(b))-f.get(stem(a)))[0]
 const term=word||title||'Konu'
 const mask=word?line.s.replace(new RegExp('(?<![\\p{L}])'+word+'(?![\\p{L}])','iu'),'________'):line.s
 const match=catalog.find(c=>c.tr[2].trim()===source.trim())
 const related=match||catalog.find(c=>tokens(c.tr[5]).length&&tokens(c.tr[5]).every(w=>f.has(stem(w))))
 return {term,goal:match?.tr[1]||term+' kavramını kendi sözlerinle anlat.',simple:match?.simple||simple.slice(0,900),
   question:match?.tr[3]||(mask.includes('________')?'Boşluğu tamamla. '+mask:'Bu cümleyi kendi sözlerinle yaz. '+line.s),
   answer:match?.tr[4]||word||line.s,arabic:match?.ar?.[2]||'',
   glossary:!match&&related?related.tr[5]+' · '+related.ar[5]:'',
   visual:'İlk kutuda '+(title||'dersin adı')+', ikinci kutuda '+term+' yazıyor. Bağlantı bu kavramı anlatıyor. '+line.s}
}

