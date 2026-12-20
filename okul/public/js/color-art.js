const presets=[
 ['Gökyüzü','#b3e3ff','#e6f6ff','#1a3154','#38536f','#2254ba','#7dc5fa','#f5fcff','#e1f2ff'],
 ['Orman','#afe3c7','#e6f4bd','#113e35','#31584d','#08604e','#5db488','#f1fff1','#d4f4dd'],
 ['Gün batımı','#ffb5a1','#ffeab0','#502339','#704053','#a22e40','#fb9569','#fff8ec','#ffe1d2'],
 ['Leylak','#cdb5ff','#ffd8e9','#302351','#584273','#6634b8','#9776e0','#fbf5ff','#eee2ff'],
 ['Okyanus','#8de8ed','#43b4d3','#0a3349','#215265','#005d80','#2c9fbe','#e7ffff','#bff2ef'],
 ['Yıldızlar','#141b45','#353779','#f6f6ff','#d5dcff','#ffcf69','#6862b8','#222d58','#323f76']
]
const accents=[['Mavi','#2153ba','#9fcfff'],['Yeşil','#06654e','#6fe1b7'],['Bordo','#a02f49','#ffadc2'],['Mor','#6635bf','#cbb9ff'],['Petrol','#005e7b','#76edfa'],['Turuncu','#a64806','#ffcf69']]
const svg=(v,c)=>'<svg aria-hidden="true" viewBox="'+v+'" xmlns="http://www.w3.org/2000/svg">'+c+'</svg>'
const sym={
 palette:'M12 2a10 10 0 1 0 0 20c3 0 3-2 2-4s0-3 2-3h2q4 0 4-4C22 6 17 2 12 2ZM7 12h.5m1-4H9m4-2h.5m4 4h.5',
 gear:'M9 3l.5-1h5l.6 2.5 2 1.2 2.6-.7 2.2 4-1.9 2v2l1.9 2-2.2 4-2.6-.7-2 1.2-.6 2.5h-5l-.6-2.5-2-1.2-2.6.7-2.2-4L4 13v-2L2 9l2.2-4 2.6.7 2-1.2z M15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0',
 arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',close:'M6 6l12 12M18 6 6 18',check:'M4 12l5 5L20 6',
 play:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M10 8v8l6-4z',
 sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
 eye:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 text:'M2 18 7 5l5 13M4 14h6m4 4 4-9 4 9m-7-3h6',
 book:'M12 6Q7 3 2 5v15q5-2 10 0 5-2 10 0V5q-5-2-10 1Zm0 0v14',
 spark:'M9.5 3q1 9 8 9-7 1-8 10Q9 13 1 12q8 0 8.5-9ZM19 1q0 4 4 5-4 0-4 5-1-5-5-5 4-1 5-5Z',
 undo:'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',
 chat:'M21 11a9 9 0 0 1-13 8l-5 2 1-5A9 9 0 1 1 21 11ZM8 10h8m-8 4h5',
 down:'M6 9l6 6 6-6'
}
const ic=(k,w=21)=>'<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+sym[k]+'"/></svg>'
const g=(x,y,s,body,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`
const path=(d,c,attr='')=>`<path d="${d}" fill="${c}" ${attr}/>`
const stroke=(d,c,w=3,attr='')=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${attr}`)
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const star=(x,y,s,c)=>g(x,y,s,path('M0-23Q2-2 17 0Q3 1 0 23Q-3 2-17 0Q-3-2 0-23',c))
const cloud=(x,y,s)=>g(x,y,s,path('M-119 24Q-120 0-80 0C-74-45-36-50-18-39C5-105 91-72 83-12Q130-17 136 24Z','#ffffffa3'))
const sun=(x,y,r)=>g(x,y,r,dot(0,0,66,'#fff4ae63')+dot(0,0,48,'#ffd467')+dot(-19,-6,4,'#74383a')+dot(19,-6,4,'#74383a')+stroke('M-7 3Q0 12 7 3','#74383a',3)+dot(-26,4,6,'#ffab63')+dot(26,4,6,'#ffab63'))
const balloon=g(0,0,.88,stroke('M-16 39L-10 63H10L16 39','#865751',3)+path('M-13 60H13L9 79H-9Z','#bc6a3c')+path('M-17 47C-88-25-30-68 6-62C75-53 58 10 17 47Z','#f9694a')+path('M-11 47Q-53-42-3-62Q37-58 10 47Z','#fff5c6')+path('M-16 45h32v7h-32Z','#815348')+stroke('M-30-38l-7 12','#fff7cfa6',6),11)
const plane=g(0,0,.93,path('M-68-4L55-39L-6 41L-18 11Z','#fff')+path('M-18 11L55-39L-9 24L-25 35Z','#6583cf')+path('M-25 35L-8 23L55-39Z','#294e97')+path('M-68-4L55-39L-18 11Z','#f6fcff'),-6)
const leaf=(x,y,s,r,c)=>g(x,y,s,path('M0 0Q-55-40 0-87Q57-37 0 0',c)+stroke('M0 0V-50','#17396042',3),r)
const sprig=(x,y,s,r,c,d)=>g(x,y,s,stroke('M0 0Q10-39 0-139',d,7)+leaf(3,-23,1,-59,c)+leaf(5,-43,.91,55,d)+leaf(3,-83,.9,-60,c)+leaf(1,-96,.87,25,d),r)
const flower=(x,y,s,c)=>g(x,y,s,repeat(6,i=>g(0,0,1,dot(0,-13,8.5,c),i*60))+dot(0,0,7,'#ffad32'))
const tree=(x,y,s,c)=>g(x,y,s,stroke('M0-160V0','#326959',11)+path('M0-226Q-20-226-71-65Q-84-32 0-37Q84-32 71-65Q22-226 0-226',c)+stroke('M0-161V-30M0-77L-33-110M0-115L24-139','#193c5330',6))
const wing=g(0,0,1,path('M0 0C-93-115-103-2-45 7C-77 58-9 50 0 0','#ff8c58')+path('M0 0Q31-104 60-57Q75-27 27-2Q83 24 31 42Q4 38 0 0','#ffb340')+stroke('M5 17L-4-9L-20-24M-4-9L4-30','#5a3652',6),-15)
const planet=(x,y,s)=>g(x,y,s,dot(0,0,53,'#fd9e75')+path('M-50-17Q5 3 53-10L51 9Q-2 22-52-3Z','#ffbd84')+stroke('M-49-9C-199 27 196 29 48-10','#f9dc9a',8)+dot(23,-29,7,'#e5836e'),-23)
const fish=(x,y,s,c)=>g(x,y,s,path('M-35-1Q0-45 34-4L56-22V23L32 4Q2 43-35-1',c)+dot(-14,-4,4,'#18475e')+stroke('M8-13L17 0L8 14','#fff7d5',5),-9)
function landscape(k){
 let a='',b='',base=''
 const hills=[['#99cef6','#69b8e6','#4b94d2'],['#8fd58c','#5aba85','#30957b'],['#ffb067','#f1845b','#c55c58'],['#c2a4ed','#ab86da','#8764c7'],['#268bb2','#107497','#155884'],['#444989','#30396d','#212952']][k]
 if(k===0){
 a=cloud(53,159,1.3)+sun(174,92,.89)+cloud(275,148,.65)+cloud(95,126,.64)+cloud(1282,174,1.43)+cloud(1080,58,.53)+g(1212,93,.91,balloon)+stroke('M235 83q33 17 50-12M279 99q19 15 34-8','#296eac',3)
 b=cloud(1271,620,1.72)+cloud(40,659,1.5)+cloud(1100,732,1)+cloud(217,729,1.4)
 } else if(k===1){
 a=sun(184,105,.88)+cloud(50,141,1)+cloud(1214,134,1.12)+g(1202,93,.79,wing)+tree(49,448,.96,'#5cb993')+tree(1333,500,1.3,'#489d79')
 b=tree(133,689,.89,'#3f956f')+tree(48,689,1.3,'#277d68')+tree(1261,702,1.17,'#318463')
 } else if(k===2){
 a=cloud(130,143,1.26)+g(200,79,.89,balloon)+sun(1191,95,1.08)+cloud(1325,132,1.45)+cloud(1091,158,.61)+stroke('M298 71q26 22 43-3M277 90q19 17 32-2','#9a4a4b')
 b=cloud(1270,613,1.11)+cloud(60,640,1.48)
 } else if(k===3){
 a=cloud(159,151,1.37)+cloud(1233,137,1.31)+g(195,80,.86,wing)+g(1180,87,.82,plane)+stroke('M1129 104Q1082 156 1055 110T1001 122','#76579c',3,'stroke-dasharray="6 8"')
 b=flower(97,606,3,'#ffbdda')+flower(1274,645,2.3,'#fff0a7')
 } else if(k===4){
 a=repeat(6,i=>path(`M${i*238} 0h106l-260 815h-175Z`,'#f1ffff27'))+repeat(30,i=>g(i%2?53+(i*137)%211:1122+(i*181)%251,(i*199)%668,.5+i%4*.22,'<circle r="14" stroke="#fff9" stroke-width="3" fill="#fff2"/>'+dot(-4,-6,3,'white')))+fish(1197,78,1.22,'#ff8f5d')+fish(1274,135,.76,'#ffca65')+g(188,96,1,'<g transform="scale(-1 1)">'+fish(0,0,1,'#9b79d9')+'</g>')
 b=sprig(81,805,1.5,-6,'#ff9262','#ffbe7b')+sprig(1300,808,1.5,10,'#fa7e91','#ffb7bf')
 } else {
 a=repeat(91,i=>star(21+(i*773)%1350,11+(i*i*43)%614+((i*773)%1350>350&&(i*773)%1350<1010?177:0),.09+(i%4)*.05,'#ffefa7'))+planet(195,100,.92)+g(1195,90,1,path('M-7-55A58 58 0 1 0 52 20Q-25 15-7-55','#ffdf88'))+star(1233,49,.85,'#fce583')+star(1130,85,.5,'#fff')
 b=planet(1292,611,.68)+star(79,595,1,'#f7e8a5')
 }
 base=path('M-10 484Q138 602 301 582T716 653Q1210 621 1410 446V821H-10',hills[0])+path('M-10 585Q241 785 603 690Q1286 572 1410 660V821H-10',hills[1])+path('M-10 681Q333 613 725 785Q1220 780 1410 577V821H-10',hills[2])
 const fg=k===5?repeat(17,i=>star(27+i*85,700+(i*31)%94,.23,'#bac9fc')):sprig(32,825,1.11,13,hills[0],hills[1])+sprig(1360,816,1.2,-8,hills[0],hills[1])+repeat(17,i=>flower(36+i*84,759+(i*67)%49,(i%3+1)*.23,k===4?'#ffac90':i%2?'#ffffffbc':'#fff199'))
 return '<svg viewBox="0 0 1400 810" preserveAspectRatio="none" aria-hidden="true">'+a+base+b+fg+'</svg>'
}
function mobileArt(k){
 const left=[sun(44,44,.62),tree(40,84,.32,'#2f996f'),g(42,43,.46,balloon),g(43,45,.51,wing),fish(34,40,-.59,'#a561d8'),planet(39,40,.51)][k]
 const right=[g(43,43,.51,balloon),g(42,39,.48,wing),sun(42,39,.62),g(41,43,.56,plane),fish(35,45,.68,'#ff854b'),g(38,37,.53,path('M-7-55A58 58 0 1 0 52 20Q-25 15-7-55','#ffdf88'))][k]
 return '<div class="mobart">'+svg('0 0 84 94',left)+svg('0 0 84 94',right)+'</div>'
}

export { presets, accents, landscape, mobileArt, ic };
