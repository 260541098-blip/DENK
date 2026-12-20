// Denk öğrenci temalarının çevrimdışı SVG çizimleri.
const path=(d,c,extra='')=>'<path d="'+d+'" fill="'+c+'" '+extra+'/>'
const line=(d,c,w=3,extra='')=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra)
const circ=(x,y,r,c,s='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+s+'/>'
const el=(x,y,a,b,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'"/>'
const box=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'"/>'
const group=(x,y,rot,scale,inside)=>'<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+scale+')">'+inside+'</g>'
const part=(name,body)=>'<g class="'+name+'" style="transform-box:fill-box;transform-origin:center">'+body+'</g>'
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const glow=(x,y,s,c='#ffe58a')=>group(x,y,0,s,part('twinkle',path('M0 -14 Q1 -1 11 0 Q1 1 0 14 Q-1 1 -11 0 Q-1 -1 0 -14',c)))
const grad=(id,from,to)=>'<linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+from+'"/><stop offset="1" stop-color="'+to+'"/></linearGradient>'
const face=(x,y,dist,r,c='#222339',blush='#f88372')=>group(x,y,0,1,
 el(-dist-9,11,10,5,blush)+el(dist+9,11,10,5,blush)+
 part('eyes',[-dist,dist].map(z=>el(z,0,r,r*1.23,c)+circ(z-r*.22,-r*.4,r*.27,'white')).join(''))+line('M-8 9 Q0 20 8 9',c,3.5))
const leaf=(x,y,a,s,c,lineColor='#155746')=>group(x,y,a,s,path('M0 0 Q-35 -30 0 -67 Q33 -22 0 0',c)+line('M0 0V-42',lineColor,2.8))
const sprig=(x,y,a,s)=>group(x,y,a,s,line('M0 0Q0 -55 4 -95','#72c495',3)+[-30,-55,-78].map((v,i)=>leaf(1,v,-65,.72-i*.12,'#44af7e')+leaf(2,v,58,.74-i*.13,'#7cd177')).join('')+leaf(4,-93,2,.58,'#97d75f'))
const star=(x,y,s,c='#ffd655')=>group(x,y,0,s,path('M0-18L6-6 19-4 10 5 12 18 0 12 -12 18 -10 5 -19-4 -6-6Z',c))
const flower=(x,y,s)=>group(x,y,0,s,repeat(6,i=>group(0,0,i*60,1,el(0,-11,6,9,'#fff7dd')))+circ(0,0,7,'#ffba3e'))
const forest=()=>{
let t='<defs>'+grad('fur','#ffac45','#ed5a27')+grad('pot','#ffb35c','#e36832')+'</defs>'
t+=circ(222,171,142,'#237860')+circ(222,171,118,'#318a69')
t+=path('M-500 314Q-385 345 -292 325T-60 295Q86 245 244 273Q355 233 432 221V600H-500Z','#1a7354')+path('M-500 329Q-380 309 -265 351T-26 329Q100 273 214 294T433 259V600H-500Z','#318761')
t+=part('sway',sprig(83,285,-22,.84)+sprig(373,266,8,1.15))+sprig(61,305,-53,.56)
t+=group(350,24,0,1,leaf(17,0,212,.84,'#50b879')+leaf(37,-19,170,1.45,'#7ed262')+leaf(60,-22,145,1.24,'#4db576')+leaf(7,-13,251,1.21,'#339969'))
t+=group(68,64,0,1,part('flutter',el(-7,-4,8,11,'#ffaf4f')+el(8,-5,8,12,'#ffe082')+el(-6,6,5,6,'#ffd569')+el(6,6,5,6,'#ffa649')+el(0,2,2,9,'#273329')))
t+=el(211,299,128,17,'#104e404f')
t+=part('tail',path('M236 275 C259 196 326 260 339 148 C407 252 323 327 236 275','url(#fur)')+path('M339 148Q335 192 320 205L333 199L335 215L347 208L355 221L364 212Q359 177 339 148','#fff2d4'))
t+=path('M156 200 Q114 323 239 290 Q300 258 237 182Z','#e87230')+el(201,246,47,52,'#ffedce')
t+=el(159,288,26,13,'#65322b')+el(250,288,25,13,'#65322b')
t+=part('fox',path('M116 122Q90 69 101 35Q164 44 177 89L243 82Q276 35 306 36Q317 83 289 128Z','#ed732f')+path('M125 105Q109 69 113 52Q142 57 165 91M253 88Q275 59 295 51L285 109','#7b3830')+path('M90 164Q105 149 113 120Q128 74 196 74Q274 70 290 128Q296 148 311 161L299 165L310 171Q273 218 202 220Q121 221 82 175L97 169Z','url(#fur)')+path('M89 174Q111 170 118 148Q161 136 199 178Q242 137 288 148Q295 167 308 171Q280 217 202 220Q124 220 89 174','#fff4d8')+line('M143 125l12 -4M244 121l12 5','#803b27',5)+part('eyes',[153,247].map(x=>el(x,153,9,12,'#36252d')+circ(x-2,149,3,'white')).join(''))+el(132,172,12,6,'#f8ad88')+el(269,171,12,6,'#f8ad88')+path('M187 172Q200 166 213 172Q212 180 200 184Q188 179 187 172','#372331')+line('M200 183v5m-15 -1q15 14 30 0','#562a2a',3)+group(191,80,-19,.52,leaf(0,0,-27,.95,'#9cd963')+leaf(0,0,54,.92,'#cce866')))
t+=part('plant',line('M209 250Q201 218 210 215','#316c39',5)+leaf(205,232,-62,.63,'#77c448')+leaf(206,224,59,.64,'#94df54'))
t+=path('M161 243H251L243 302H171Z','url(#pot)')+box(155,235,102,17,'#ffc667',6)+el(156,252,19,16,'#673431')+el(257,252,19,16,'#673431')+path('M207 288Q178 268 198 265Q203 264 207 269Q215 258 222 268Q226 276 207 288','#fff5d3')
t+=flower(70,302,.72)+flower(22,321,.46)+flower(332,285,.65)+sprig(398,339,-24,.58)+glow(311,116,.95)+glow(33,131,.58)+glow(71,178,.9)+glow(247,43,.44)
return t}
const space=()=>{
let t='<defs>'+grad('planet','#887cff','#5343ab')+grad('visor','#243372','#332350')+grad('suit','#fff','#bbb9f7')+'</defs>'
t+=repeat(51,i=>circ((i*97)%474-45,(i*i*3+49*i)%340,1+i%3*.5,'#dfdfff99'))
t+=group(204,177,-27,1,'<ellipse rx="209" ry="88" stroke="#dcd3ff75" fill="none" stroke-dasharray="7 8" stroke-width="2"/>')
t+=part('planet',group(68,75,-23,1,circ(0,0,32,'#ff8760')+path('M-30 -10Q0 -19 30 -10L32 -3Q0 -13 -32 -4','#ffc267')+line('M-27 -8C-101 -7 -24 26 41 6 Q65 -3 27 -8','#ffda89',6)))+circ(342,248,27,'#95f2ec')+circ(332,238,7,'#42bfd6')+circ(350,252,5,'#42bfd6')
t+=path('M-140 565 Q38 224 298 300Q380 325 448 382V600Z','url(#planet)')+el(182,309,26,8,'#5045b6')+el(91,340,18,7,'#5345b6')
let a=box(-69,0,135,94,'#7f83c1',22)
a+=line('M-29 75L-52 110L-70 112M26 79L45 105L62 96','#b1aaf2',37)+line('M-29 72L-52 104L-70 107M24 73L44 100L59 92','#eef5ff',29)+line('M-72 96l2 24M54 84l17 20','#ffa34c',13)
a+=line('M-36 21Q-66 16 -79 42','#dee8ff',29)+circ(-82,45,16,'#ff9958')
a+=group(57,27,0,1,part('wave',line('M-20 0Q55 5 54 -47','#eff4ff',30)+box(36,-67,36,32,'#ff9853',15)+circ(39,-54,8,'#ff9853')+box(38,-40,31,10,'#7c72c9',4)))
a+=box(-49,-19,98,110,'url(#suit)',35)+box(-32,29,64,43,'#8689c4',11)+box(-27,33,54,32,'#323865',8)+box(-18,42,19,6,'#62e8e5',2)+box(-18,54,28,4,'#989ee1',2)+circ(16,45,6,'#ffad54')
a+=line('M42 -88L54 -125','#dadfff',5)+part('beacon',circ(55,-125,9,'#ffc162'))
a+=box(-94,-60,188,51,'#a3a7e4',17)+box(-95,-52,190,34,'#ff9f60',13)
a+=box(-82,-111,164,131,'url(#suit)',61)+box(-72,-95,144,101,'#7978b0',45)+box(-67,-91,134,93,'url(#visor)',43)+line('M-52 -57Q-44 -78 -19 -79','#7683dc',7)+face(0,-41,31,7,'#89fff3','#bb7de6')+glow(44,-68,.55,'white')
t+=part('astro',group(202,161,10,1,a))+glow(339,95,1.1)+glow(101,241,.9)+glow(359,164,.65)+glow(132,30,.5)+part('comet',line('M380 5L316 52','#fff4bc',3)+star(316,52,.85))
return t}
const ink='#19365c'
const sketch=()=>{
let t=group(112,247,-16,1,part('draw',line('M-343 -15q126 7 177 14Q-114 10 -81 -13T-17 2Q-2 27 -23 24Q-45 22 -22 7L4 -4','#ee6553',5)))
t+=line('M61 97C-11 52 49 13 69 35S30 71 34 44 Q39 24 106 26',ink,2.5,'stroke-dasharray="5 8"')+group(96,12,6,.75,path('M0 0L77 0L18 52L22 27Z','#ffcf4e')+line('M0 0L77 0L18 52L22 27ZM22 27L77 0',ink,4))
t+=group(340,206,-12,1,part('draw',line('M0 84Q3 72 -14 28M-7 54Q-42 30 -48 55Q-18 64 -6 55M-6 64Q10 24 24 40Q28 58 -6 64','#238a66',4)+repeat(7,i=>group(-14,6,i*360/7,1,el(0,-20,10,18,'#f67964')+line('M-8 -9Q-19 -39 0 -38Q18 -36 8 -9',ink,2.5)))+circ(-14,6,15,'#ffd459','stroke="'+ink+'" stroke-width="3"')))
t+=path('M118 311Q230 293 307 308L210 323L179 319Z','#cbd9ec')
t+=line('M159 227Q179 249 164 288M215 216Q252 227 250 267',ink,6)
const shoe=path('M0 0Q-30 -3 -31 21L18 20L17 -1Z','#f15d4c')+line('M0 0Q-30 -3 -31 21L18 20L17 -1ZM-27 13H17M-10 1L-5 8',ink,4)
t+=group(166,283,-3,1,shoe)+group(249,266,17,1,shoe)
t+=group(218,147,25,1,part('pencil',box(-46,-113,92,198,'#ffce41',6)+box(-46,-114,22,197,'#f99830',6)+box(27,-111,18,193,'#ffec88',5)+box(-46,-132,92,47,'#ff786e',17)+box(-46,-94,92,25,'#a9d9d7',2)+path('M-46 84L0 147L46 84Q34 70 23 85Q0 69 -23 85Q-36 72 -46 84','#ffe4b4')+path('M-17 125L0 147L17 125Z',ink)+line('M-46 84V-113Q-46 -132 -27 -132H27Q46 -132 46 -112V84L0 147ZM-46 -94H46M-46 -69H46M-46 84Q-36 72 -23 85Q0 69 23 85Q34 70 46 84M-25 -113L11 -113',ink,4)+line('M-39 -83H37','#fff',4)+line('M-46 28Q-91 49 -99 11M45 25Q93 15 83 -34',ink,5)+[-99,84].map((x,i)=>circ(x,i?-38:7,13,'white','stroke="'+ink+'" stroke-width="4"')).join('')+circ(-25,-7,23,'#fff9df','stroke="'+ink+'" stroke-width="5"')+circ(25,-7,23,'#fff9df','stroke="'+ink+'" stroke-width="5"')+face(0,-5,23,6,ink,'#ff9473')+''))
t+=group(50,190,-5,.86,star(0,0,1.3)+line('M0-23L8-8 25-5 13 6 16 23 0 16 -16 23 -13 6 -25-5 -8-8Z',ink,3))+line('M307 65l16 -18m-8 32 24 -9m-13 22 20 2M70 152l-20 -9m20 -6 -6 -18','#e85946',4)+glow(106,97,.85,ink)+glow(309,144,.7,ink)
return t}
const ocean=()=>{
 let t='<defs>'+grad('pink','#ffae99','#fd607b')+grad('water','#a9fff654','#a9fff600')+'</defs>'
 t+=repeat(4,i=>path('M'+(145+i*85)+' -10l-170 305h80l125 -305Z','url(#water)'))
 t+=path('M-600 344Q-112 279 21 321Q175 381 266 296T485 270V560H-600Z','#116885')+path('M-600 320Q-315 360 44 336T441 302V520H-600Z','#054268')
 t+=part('sway',line('M349 307Q329 275 354 230T363 168M339 273Q396 262 389 212M355 233Q326 211 337 189','#6be3c9',13)+line('M42 330Q46 254 13 217M39 276Q75 263 67 236M38 300Q-9 284 -13 259','#f59a83',12))
 const fish=path('M-27 0Q-7 -31 25 0Q-6 31 -27 0L-45 12V-13Z','#ffd65c')+circ(9,-2,3,'#183449')+line('M-7 -11Q-13 0 -7 11','white',4)
 t+=part('fish',group(76,95,10,1,fish)+group(42,137,8,.55,fish))+group(349,58,174,.64,fish)
 let oct=''
 for(let j=0;j<2;j++){
 let arm=''
 ;['M4 26Q41 161 83 130Q94 119 79 110','M30 28Q69 135 113 99Q128 85 105 77','M57 16Q112 92 129 47Q134 31 119 29','M58 -6Q141 25 110 -25'].forEach((d,i)=>{arm+=part('tentacle',line(d,'#c74371',30)+line(d,'#ff8190',24)+circ([78,105,119,110][i],[110,77,29,-25][i],6,'#ffc0b1'))})
 oct+='<g transform="scale('+(j?-1:1)+' 1)">'+arm+'</g>'
 }
 oct+=box(-94,-112,188,176,'url(#pink)',82)+line('M-62 -74Q-48 -91 -24 -91','#ffcfbc',9)+circ(43,-75,8,'#ffdbb5')+circ(58,-60,5,'#ffdbb5')+circ(39,-51,4,'#ffdbb5')
 oct+=line('M-95 -13H95','#382653',7)+[-39,39].map(x=>circ(x,-14,36,'#ffc776','stroke="#342545" stroke-width="6"')+circ(x,-14,27,'#fff1cd')).join('')+part('eyes',[-39,39].map(x=>el(x,-13,10,13,'#30274c')+circ(x-3,-17,3,'white')).join(''))+el(-63,25,12,6,'#ef4667')+el(63,25,12,6,'#ef4667')+path('M-16 22Q0 26 16 22Q0 54 -16 22','#7e244e')
 t+=part('octo',group(207,143,-4,.99,oct))
 t+=repeat(11,i=>{let x=[79,95,143,325,333,296,65,364,132,254,32][i],y=[162,213,44,102,144,60,56,265,272,296,79][i],r=4+i%4*3;return part('bubble',circ(x,y,r,'#dbffff21','stroke="#aaf5ff" stroke-width="1.5"')+circ(x-r*.29,y-r*.36,r*.22,'#fff'))})
 t+=group(85,302,19,.9,star(0,0,1.3,'#ffb84f')+circ(0,0,4,'#ff8e52'))+glow(115,74,.65,'white')+glow(315,162,.6,'white')
 return t}
const pixel=()=>{
const sprite=(rows,palette,x,y,size)=>group(x,y,0,size,rows.map((row,j)=>Array.from(row,(v,i)=>palette[v]?box(i,j,1.02,1.02,palette[v]):'').join('')).join(''))
const palette={o:'#221938',w:'#fff9e7',y:'#ffda49',s:'#ff9e30',p:'#ff796b',b:'#ffb229',r:'#fe5161',c:'#51cddd',d:'#2b868f',l:'#7ef382',g:'#2ba766',k:'#334474',v:'#7764b0'}
const bird=['.......oo..oo....','......oyyooyo....','....ooyyyyyo....','...oywwyyyyyoo..','..oywyyyyyyyyyo.','..oyyyyyyyyyyyo.','.oyyyyyoyyyyoyo.','.oyyyyyoyyyyoyoo','.oyyppyyyssoyyso','.osyyyyyyoooyoo.','..osyyyyyyyyyo..','...orrrrrrrro...','oooyosrrrrsoo...','oyyyoyywwwwyo...','.ossosswwwwyo...','..ooossssssso...','.....ooooooo....','......oo..oo....','.....ooo..ooo...']
const fir=['...l...','..lll..','.llglg.','..lgl..','.lglgl.','llgglgg','..oko..','..oko..']
const cloud=['...wwww....','..wwwwww...','.wwwwwwwww.','wwwwwwwwwww','vvvvvvvvvvv']
let t='<g shape-rendering="crispEdges">'+repeat(23,i=>group((i*79)%409-15,15+i*i*17%268,0,(i%3+1)*.48,part('twinkle',box(-1,-4,2,8,'#ffd687')+box(-4,-1,8,2,'#fff8a3'))))
t+=part('cloud',sprite(cloud,palette,16,126,5)+sprite(cloud,palette,307,70,7))
t+=repeat(13,i=>box(i*38-35,260-(i%3)*16,39,90,'#51408e')+box(i*38-35,250-(i%3)*16,39,11,'#8774cf'))
t+=sprite(fir,palette,41,193,12)+sprite(fir,palette,332,166,14)+sprite(fir,palette,274,221,9)
t+=box(-540,318,1120,300,'#241d49')+repeat(26,i=>box(i*40-518,320-(i%3)*6,41,10,'#554295'))
t+=box(70,277,283,63,'#211e41')+box(70,277,283,21,'#4bae69')+box(70,277,283,10,'#bbf573')+repeat(14,i=>box(72+i*20,295,10,6*(i%4),'#47ae65')+box(70+i*20,313+(i%2)*8,10,10,'#45305c'))
t+=part('reward',sprite(['....o....','...oyo...','...oyo...','oooyyyooo','oywyyyys o'.replace(' ',''),'.oyyyyso.','..oyyso..','.oyyysso.','.oososo o.'.replace(' ',''),'o..ooo..o'],palette,185,20,6))
t+=part('bird',group(144,113,0,8.5,part('scarf',path('M5 11H-3V10H-5V12H-4V14H-1V13H5Z','#fe5161'))+sprite(bird,palette,0,0,1)))
return t+'</g>'}
const themes=[forest,space,sketch,ocean,pixel]
const tokens=[leaf(17,32,0,.45,'#53b67b'),star(17,16,.89),flower(17,17,.82).replaceAll('#fff7dd','#fd7957'),group(18,17,0,.47,path('M-27 0Q-7 -31 25 0Q-6 31 -27 0L-42 12V-13Z','#f38345')+circ(9,-2,3,'#152345')),path('M3 7H7V3H13V6H17V10H20V6H23V3H29V7H32V17H29V20H25V24H21V28H16V31H13V27H10V23H6V19H3Z','#ee5171')]

export { themes, tokens };
