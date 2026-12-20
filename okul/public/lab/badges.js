// Small decorative catalogue icons. The experiment itself uses WebGL.
const ink='#20354f', white='#fffefa', honey='#ffca55', peach='#ff896e', sky='#91dcff', mint='#5ad5b6', lilac='#c4afff'
const label='var(--text,#20354f)'
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const g=(x,y,s,scale=1,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">${s}</g>`
const path=(d,f='none',s=ink,w=3)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
const box=(x,y,w,h,f=white,r=7,s=ink,line=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${line}"/>`
const oval=(x,y,rx,ry,f,s=ink,w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
const dot=(x,y,r,f,s=ink,w=3)=>oval(x,y,r,r,f,s,w)
const txt=(x,y,s,c=label,size=24)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="650" text-anchor="middle" stroke="none">${s}</text>`
const svg=(w,h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;max-width:100%;height:auto" stroke-linecap="round" stroke-linejoin="round" font-family="Lexend, sans-serif">${s}</svg>`
const line=(x,y,u,v,s,w)=>path(`M${x} ${y}L${u} ${v}`,'none',s,w)
const arrow=(x,y,length,angle=0)=>g(x,y,box(0,-3,length-5,6,label,3,'none')+path(`M${length-14} -11l15 11-15 11Z`,label,label),1,angle)
const rays=(r,length,n=8,c=label)=>many(n,i=>g(0,0,line(0,-r,0,-r-length,c,5),1,360*i/n))
const sun=rays(41,12,10,'#e89721')+dot(0,0,32,honey)+path('M-18-9q4-9 14-10','none',white,5)
const apple=path('M0-7Q-3-14 1-21')+path('M1-14Q4-24 14-21Q12-11 1-14Z',mint)+path('M0-9C-22-21-22 5-11 15Q-7 20 0 17Q7 20 11 15C22 4 21-19 0-9Z','#ff7767')+path('M-10 2q-1-5 4-6','none',white)
const bulb=path('M-14 19C-15 10-30 8-30-13A30 30 0 1 1 30-13C30 7 15 11 14 19Z',honey)+path('M-6 18L-12-10L0-1L12-10L6 18')+path('M-19-14Q-18-24-10-28','none',white,5)+box(-15,19,30,17,sky)+line(-11,27,11,27)+line(-6,39,6,39,ink,6)
const stand=path('M-27 45L0 0L27 45Z',mint)+dot(0,6,5,white)
const ice=box(-20,-20,40,40,'#bfe7ff')+path('M-11-8l6-5M-10 3L3-10','none',white,5)
const leaf=path('M0 0Q-31 3-35-30Q-6-33 0 0Z',mint)+path('M0 0L-19-16')
const cube=path('M-48-27L0-54L48-27V27L0 54L-48 27Z',sky)+path('M-48-27L0-54L48-27L0 0Z',honey)+path('M0 0L48-27V27L0 54Z',mint)
const earth=dot(0,0,69,sky)+path('M-62-13l18-28 19 5 12 21 13 3-6 22-8 3-2 30-12-12-3-22-23-7ZM25-46l22 11 11 21-28-6-13 7-8-11ZM35 12l25 9-11 19-17-4Z',mint,ink,2)+path('M-37-54q36-25 74 0l-31 5-14-5-8 4ZM-24 58q24 10 48 0l-21-7Z',white,'none')
const moon=i=>{
 const side=i<5?1:0, p=[0,56,0,56,0,56,0,56][i]
 const edge=p?`A${p} 78 0 0 ${[1,5].includes(i)?0:1} 0-78`:'L0-78'
 return dot(0,0,78,'#354765','#98aecd')+(i===4?dot(0,0,78,'#fff0bd','none'):i?path(`M0-78A78 78 0 0 ${side} 0 78${edge}Z`,'#fff0bd','none'):'')+`<g opacity=".21">${dot(-31,-24,16,ink,'none')+dot(23,14,18,ink,'none')+dot(39,-32,9,ink,'none')+dot(-12,45,9,ink,'none')}</g>`
}
const marks={
 'ay-evreleri':g(0,0,moon(1),.33),
 'isik-golge':path('M-12-8L26-25V25L-12 8Z',honey)+box(-28,-11,30,22,mint)+box(-9,-16,10,32,lilac,4),
 'elektrik-devresi':g(0,1,bulb,.68),
 miknatis:path('M-23-24V1A23 23 0 0 0 23 1V-24H7V1A7 7 0 0 1-7 1V-24Z',peach)+box(-23,-24,16,14,white,2)+box(7,-24,16,14,sky,2),
 'hal-degisimi':g(-9,7,ice,.8,-11)+box(7,-27,15,45,white)+dot(14,16,12,peach)+line(14,10,14,-10,peach,6),
 mevsimler:g(-5,5,earth,.31)+g(15,-15,sun,.31),
 kaldirac:g(-6,1,stand,.55)+g(0,0,box(-28,-4,56,8,honey,3)+box(-22,-20,16,16,lilac,3),1,-13),
 'denklem-terazisi':box(-6,0,12,21,mint)+box(-17,16,34,8,sky)+box(-28,-3,56,8,honey)+box(-23,-23,20,20,lilac,3)+txt(-13,-8,'x',ink,16)+box(5,-19,16,16,sky,3),
 'carpma-tabaklari':oval(0,15,28,12,sky)+g(0,-4,apple,1.15),
 'kup-acinimi':g(0,0,cube,.5),
 fotosentez:line(4,22,4,-21,label,4)+g(4,1,leaf,.85)+g(4,11,leaf,-.8,-87),
 basinc:box(-26,14,52,10,honey)+box(-17,-4,34,17,mint)+g(0,-28,arrow(0,0,20,90),.94)
}
export function badge(id){return svg(64,64,g(32,32,marks[id]||''))}

// Keep the small catalogue icons offline and in data-saver mode.
export function preview(id){
 const icon=badge(id)
 if(document.documentElement.dataset.saver==='on'||!navigator.onLine)return icon
 return `<span class="lab-thumb" aria-hidden="true">${icon}<img alt="" decoding="async" loading="lazy" width="436" height="235" src="/lab/cards/${id}.jpg"></span>`
}
document.addEventListener('error',e=>{
 if(e.target?.matches?.('.lab-thumb img'))e.target.remove()
},true)
