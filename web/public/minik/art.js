// Minik Denk — hand-drawn SVG toys. Paint servers belong to one instance only.
let serial = 0
const ink='#34273d', white='#fffef8', rose='#ef796a', bark='#793f30'
const colors={
 red:['#ff9b90','#f43c50','#b6193f','#842340'],
 orange:['#ffca74','#ff8b21','#df4f17','#9b3b1c'],
 yellow:['#fff690','#ffda2e','#f3a225','#b57709'],
 green:['#c1f986','#50ce79','#189664','#18634e'],
 blue:['#8befed','#31a6f0','#3162cc','#244b89'],
 purple:['#e4afff','#ae70ee','#7642d0','#563092'],
 teal:['#a5f7d9','#3bd3c1','#15a79e','#126366'],
 pink:['#ffd0d5','#ff829b','#f64d72','#a53357'],
 milk:['#ffffff','#fffdf3','#eed5bf','#70504a'],
 snow:['#ffffff','#eafaff','#abd7f6','#446997'],
 chocolate:['#d5915b','#a25b3b','#7f3b29','#522c2c'],
 caramel:['#ffe7a8','#fbbb67','#d38843','#85422b'],
 peach:['#ffdfb6','#ffb58a','#f38968','#b25c42']
}
const repeated=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const edge=(c,w)=>c?' stroke="'+c+'" stroke-width="'+w+'"':''
const path=(d,c='none',s,w=3)=>'<path d="'+d+'" fill="'+c+'"'+edge(s,w)+'/>' 
const line=(d,s=ink,w=4)=>path(d,'none',s,w)
const oval=(x,y,a,b,c,s,w=3)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'"'+edge(s,w)+'/>'
const dot=(x,y,r,c,s,w)=>oval(x,y,r,r,c,s,w)
const box=(x,y,a,b,r,c,s,w=3)=>'<rect x="'+x+'" y="'+y+'" width="'+a+'" height="'+b+'" rx="'+r+'" fill="'+c+'"'+edge(s,w)+'/>'
const group=(what,t,opacity=1)=>'<g transform="'+t+'" opacity="'+opacity+'">'+what+'</g>'
const move=(what,x,y,scale=1,tilt=0)=>group(what,'translate('+x+' '+y+') scale('+scale+') rotate('+tilt+')')
const pair=what=>what+group(what,'translate(160) scale(-1 1)')
const blush=(x=43,y=98)=>group(pair(oval(x,y,11,6,rose)),'',.59)
const eye=(x,y,r=7)=>dot(x,y,r,ink)+dot(x-r*.28,y-r*.36,r*.32,white)
const smile=(x=80,y=95)=>line('M'+(x-9)+' '+y+'q9 11 18 0')
const shine=(x,y,tilt=-38,w=11,h=5)=>group(move(oval(0,0,w,h,white),x,y,1,tilt),'',.77)
const heart='M0 54C-13 50-61 13-61-19C-61-54-23-64 0-36C23-64 61-54 61-19C61 13 13 50 0 54Z'
const star='M-9-54Q0-70 9-54L22-27L51-23Q69-20 56-6L34 15L40 45Q42 61 27 54L0 40L-27 54Q-42 61-40 45L-34 15L-56-6Q-69-20-51-23L-22-27Z'
const moon='M-1-60C-27-22-5 25 50 18Q64 15 54 31A62 62 0 1 1-14-61Q4-64-1-60Z'
const leaf='M-39 31C-73-27-3-31 44-49Q51 31 3 42Q-23 48-32 39L23-23Z'
const rays=(color,r,w=10)=>repeated(8,i=>move(line('M0-44V-58',color,w),0,0,1,45*i))+dot(0,0,r,color)
const petals=(c,s)=>repeated(6,i=>move(oval(0,-35,22,28,c,s),0,0,1,60*i))

export function art(key){
 const prefix='minik-art-'+(++serial)+'-'
 const defs=new Map()
 function paint(name){
  const id=prefix+name
  if(!defs.has(id)){
   const [a,b,c]=colors[name]
   defs.set(id,'<radialGradient id="'+id+'" cx="35%" cy="24%" r="81%"><stop stop-color="'+a+'"/><stop offset=".64" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>')
  }
  return 'url(#'+id+')'
 }
 const rim=name=>colors[name][3]
 const ovalToy=(x,y,w,h,name,s=3)=>oval(x,y,w,h,paint(name),rim(name),s)
 const round=(x,y,r,name)=>ovalToy(x,y,r,r,name)
 const toy=(d,name,s=3)=>path(d,paint(name),rim(name),s)
 const block=(x,y,w,h,r,name)=>box(x,y,w,h,r,paint(name),rim(name))
 const gleam=(x,y)=>shine(x,y)+dot(x+14,y-8,3,white)
 const eyes=(x=53,y=80,r=7)=>pair(eye(x,y,r))
 const cheeks=(x=42,y=95)=>blush(x,y)+eyes(x+9,y-13)
 const nose=path('M70 91Q80 87 90 91Q91 96 80 103Q69 96 70 91',ink)+shine(76,93,-9,3,1.4)
 const whiskers=pair(line('M80 100Q73 113 64 103',ink,3.5))
 const twig=line('M80 42Q86 22 72 12',bark,8)+move(toy(leaf,'green',5),103,26,.35,28)
 function balloon(name){
  const d='M75 119C46 112 28 80 29 56C30 27 51 9 80 9C109 9 130 27 131 56C132 80 114 112 85 119Z'
  const outline={red:path(heart,rim(name),rim(name),5),blue:path(star,rim(name),rim(name),5),yellow:rays('#915008',34,19),purple:path(moon,rim(name),rim(name),5),green:path(leaf,rim(name),rim(name),6),orange:petals(rim(name),rim(name))}[name]
  const mark={red:path(heart,white),blue:path(star,white),yellow:rays(white,29),green:path(leaf,white),purple:path(moon,white),orange:petals(white)+dot(0,0,15,'#f07424')}[name]
  return line('M80 125C60 144 104 132 81 154','#fef7e9',7)+line('M80 125C60 144 104 132 81 154',rim(name),3)+toy('M79 113L69 128Q80 132 91 128L81 113Z',name)+toy(d,name)+group(line('M41 53Q44 31 63 24',white,8),'',.7)+dot(73,21,3,white)+group(line('M116 81Q109 99 95 105',white,4),'',.38)+box(73,116,14,6,3,rim(name))+move(group(outline,'',.71)+mark,80,67,.55)
 }
 function shape(d,name){
  const face=path(d,paint(name),rim(name),3.5)
  return move(path(d,colors[name][2],rim(name),3.5),80,84)+move(face,80,74)+move(path(d,'none','#ffffff68',3),80,74,.93)
 }
 function face(mood){
  let color='yellow',look=eyes(56,78,8),mouth='',extra=''
  const brows=d=>pair(line(d,bark,5))
  switch(mood){
   case 'happy':
    look=pair(line('M43 79Q54 57 65 79',ink,7))
    mouth=path('M53 92Q80 98 107 92Q102 124 80 124Q58 124 53 92Z',ink)+path('M63 111Q80 102 97 111Q80 132 63 111',rose)
    break
   case 'sad':
    color='blue'
    look+=brows('M41 62Q54 62 62 50')
    mouth=line('M64 117Q80 96 96 117',ink,6)
    extra=path('M42 86Q23 107 40 110Q58 110 42 86',white,'#22588e',2)
    break
   case 'surprised':
    look=eyes(54,74,11)+brows('M42 50Q53 39 63 47')
    mouth=oval(80,108,12,16,ink)+oval(80,117,7,4,'#ea8883')
    break
   case 'angry':
    color='orange'
    look=brows('M39 57L67 70')+eyes(55,80,8)
    mouth=line('M61 116Q80 96 99 116',ink,7)
    extra=line('M92 34Q102 36 101 27M108 31Q106 39 115 40M112 47Q100 44 101 54M94 48Q96 40 89 40','#b32f24',4)
    break
   case 'scared':
    color='purple'
    look=pair(dot(55,79,16,white,ink,3))+eyes(57,79,6)+brows('M39 53Q52 54 63 41')
    mouth=path('M62 116C64 99 96 99 98 116Q99 123 89 120Q80 117 71 120Q61 123 62 116Z',ink)
    extra=pair(ovalToy(33,111,14,23,'milk'))
    break
   case 'calm':
    color='green'
    look=pair(line('M41 71Q54 88 66 71',ink,5))
    mouth=line('M67 98Q80 110 93 98',ink,4)
    break
  }
  return round(80,80,64,color)+shine(43,38,-39,12,5)+blush(42,97)+look+mouth+extra
 }
 function draw(){
  switch(key){
   case 'red':case 'blue':case 'yellow':case 'green':case 'orange':case 'purple':return balloon(key)
   case 'circle':return shape('M-58 0A58 58 0 1 0 58 0A58 58 0 1 0-58 0','red')+shine(45,40)
   case 'triangle':return shape('M-8-50Q0-65 8-50L62 39Q70 53 54 53H-54Q-70 53-62 39Z','green')+shine(62,54,-59,13,4)
   case 'square':case 'rectangle':{
    const rect=key==='rectangle',x=rect?15:27,y=rect?39:21,w=160-2*x,h=148-2*y,c=rect?'purple':'blue'
    return box(x,y+10,w,h,14,colors[c][2],rim(c),3.5)+block(x,y,w,h,14,c)+box(x+5,y+5,w-10,h-10,10,'none','#ffffff6b',3)+shine(x+29,y+14,0,14,3)
   }
   case 'star':return shape(star,'yellow')+shine(77,36,-60,10,3.5)
   case 'heart':return shape(heart,'pink')+gleam(40,44)
   case 'happy':case 'sad':case 'surprised':case 'angry':case 'scared':case 'calm':return face(key)
   case 'cat':
    return toy('M25 69Q14 45 25 15Q29 8 62 32Q80 28 98 32Q131 8 135 15Q146 45 135 69C157 110 129 139 80 139C31 139 3 110 25 69Z','caramel')+
      pair(path('M32 58Q26 40 31 25Q43 29 53 40Q39 45 32 58','#e88478'))+path('M60 34L69 50L69 33M74 32L80 55L86 32M91 33V50L100 34','#bc6937')+
      oval(80,108,30,18,'#fff4d6')+cheeks(40,91)+nose+whiskers+pair(line('M32 98L7 93M33 106L10 111',ink,3.5))
   case 'dog':
    return ovalToy(80,86,57,54,'caramel')+
      pair(toy('M52 37C49 15 21 23 9 65C-1 101 24 112 35 83Q47 54 52 37Z','chocolate'))+
      path('M69 34Q80 44 82 80Q86 99 113 105Q127 114 110 130Q80 147 50 130Q31 114 48 102Q70 96 69 34',white)+
      oval(106,75,17,22,'#b66337')+cheeks(45,93)+path('M69 105V119Q80 139 91 119V105Z',rose,ink,3)+line('M80 108V117','#a54050',2)+nose+whiskers
   case 'cow':
    return pair(toy('M46 45Q19 42 30 12Q34 31 55 27Z','yellow')+toy('M38 56Q11 35 7 54Q12 83 35 76Z','milk')+path('M33 57Q11 48 15 60Q23 71 37 69',rose))+
      toy('M26 94Q20 26 80 26Q140 26 134 94Q134 138 80 138Q26 138 26 94Z','milk')+
      path('M29 66Q34 36 61 31Q86 63 57 86Q27 103 29 66M101 31Q125 38 129 59Q105 70 99 49Z','#534153')+dot(54,72,12,white)+eyes(54,72)+ovalToy(80,110,47,29,'peach')+pair(oval(59,105,5,7,'#834840'))+smile(80,119)
   case 'duck':
    return toy('M22 86Q20 42 63 35Q56 22 65 14Q77 16 83 32Q91 16 107 23Q105 32 98 35Q139 45 138 86Q150 133 80 133Q10 133 22 86Z','yellow')+
      cheeks(39,93)+ovalToy(80,112,30,19,'orange')+toy('M48 103Q64 89 80 90Q96 89 112 103Q121 111 105 114Q80 119 55 114Q39 111 48 103Z','orange')+pair(oval(73,100,3,2,'#9c4325'))
   case 'sheep':
    return pair(ovalToy(25,85,18,22,'chocolate'))+repeated(12,i=>move(ovalToy(0,-45,22,22,'milk'),80,80,1,i*30))+dot(80,80,55,'#fff9e8')+
      ovalToy(80,88,43,46,'chocolate')+repeated(3,i=>ovalToy(51+29*i,45-(i%2)*8,18,16,'milk'))+
      pair(dot(60,84,10,white))+eyes(60,84)+oval(80,110,24,16,'#f8c69a')+move(nose+whiskers,20,30,.75)
   case 'bird':
    return move(toy('M0 0Q37-46 44-26Q38-14 24-5Q54-14 48 6Q25 19 0 12Z','blue'),101,101)+
      pair(line('M65 110V133L54 136M65 133L73 136',bark,6))+
      toy('M26 74Q15 14 83 24Q73 14 88 8Q93 8 95 22Q119 8 114 25L104 30Q129 44 123 81Q119 122 76 124Q29 122 26 74Z','blue')+
      oval(68,95,34,26,white)+move(ovalToy(0,0,18,31,'teal'),109,89,1,-41)+toy('M34 58L8 69L35 77Z','orange')+eye(55,57,10)+oval(58,74,10,5,'#ffad95')
   default:return object()
  }
 }
 function object(){
  switch(key){
   case 'apple':return toy('M80 45C16 12 4 97 44 135Q60 147 80 137Q99 147 114 135C156 97 140 10 80 45Z','red')+twig+line('M66 46Q80 55 94 46','#ab213c',5)+gleam(46,62)
   case 'pear':return twig+toy('M80 35Q57 35 52 61C47 78 26 85 29 111Q32 146 80 146Q128 146 131 111C134 85 113 78 108 61Q103 35 80 35Z','green')+gleam(51,88)+pair(dot(52,120,2.5,'#308646')+dot(62,127,2,'#308646'))
   case 'strawberry':return toy('M80 41C15 25 11 83 52 126Q80 158 108 126C149 83 145 25 80 41Z','red')+
     repeated(4,i=>repeated(5-i,j=>oval(42+i*9.5+19*j,70+17*i,3,4,'#ffe99b','#bc3f41',1)))+
     toy('M78 34Q69 12 57 12Q49 26 59 36Q33 25 23 43Q36 54 59 48Q46 57 52 64Q72 66 80 52Q88 66 108 64Q114 57 101 48Q124 54 137 43Q127 25 101 36Q111 26 103 12Q91 12 82 34Z','green')
   case 'butterfly':return pair(line('M80 66Q73 27 57 21')+dot(56,21,5,ink)+toy('M75 86C48 53 4 22 11 66Q16 95 56 95Q5 113 34 134Q63 147 75 106Z','purple')+
     move(ovalToy(0,0,22,36,'pink'),43,61,1,-46)+move(oval(0,0,10,18,'#ffdd62'),43,59,1,-46)+dot(47,115,11,'#8de0ff')+dot(36,83,4,white))+
     ovalToy(80,100,11,31,'chocolate')+round(80,66,19,'caramel')+eyes(73,65,3.5)+move(smile(),40,26,.5)
   case 'flower':return line('M80 81Q75 113 81 141',rim('green'),9)+move(toy(leaf,'green',7),57,120,.42,80)+move(toy(leaf,'green',7),101,116,.46,1)+
     move(petals(paint('pink'),rim('pink')),80,61,.84)+round(80,61,23,'yellow')+eyes(72,58,4)+move(smile(),32,9,.6)
   case 'sun':return move(rays('#ffa92d',32),80,80,1.17)+round(80,80,43,'yellow')+eyes(62,77,6)+blush(54,89)+smile(80,91)
   case 'moon':return move(toy(moon,'yellow'),80,80)+line('M39 82Q47 92 56 82',ink,4)+oval(43,98,8,5,'#ff9772')+smile(68,98)+move(toy(star,'orange',8),113,39,.33,12)+move(toy(star,'blue',14),85,57,.16,-15)
   case 'house':return block(105,26,18,41,3,'chocolate')+block(26,60,108,79,8,'milk')+toy('M10 68L72 16Q80 9 88 16L150 68Q154 82 137 80L80 34L23 80Q6 82 10 68Z','red')+
     block(38,83,36,56,6,'teal')+dot(65,114,4,paint('yellow'),bark,1.5)+block(89,83,32,31,4,'blue')+line('M105 85V112M91 98H119',white,3)+round(80,59,9,'blue')
   case 'tree':return toy('M71 78L66 144H97L89 78Z','chocolate')+
     toy('M42 108C4 102 10 61 34 55C23 34 45 19 55 24C76 1 112 10 116 36Q141 33 135 68C164 101 119 127 102 110Q79 124 61 111Q48 114 42 108Z','green')+
     gleam(63,34)+round(42,79,10,'red')+round(99,45,10,'red')+round(112,89,10,'red')
   case 'cloud':return toy('M38 122C0 122 0 65 33 65C38 19 102 13 110 56Q139 56 136 81C163 97 146 122 124 122Z','snow')+shine(57,47)+cheeks(47,95)+smile()
   case 'ball':return round(80,80,64,'milk')+
     path('M35 37Q67 3 110 25Q64 39 60 70Q41 47 16 72Q18 54 35 37Z',paint('red'))+
     path('M59 67Q95 15 137 53Q153 95 119 128Q130 82 59 67Z',paint('blue'))+
     path('M57 69Q103 89 89 143Q49 149 26 112Q60 108 57 69Z',paint('yellow'))+
     dot(80,80,64,'none','#514356')+round(58,67,15,'milk')+shine(46,39,-38,15,6)
   case 'box':return toy('M20 68L80 42L140 68V125L80 148L20 125Z','caramel')+path('M80 148L140 125V68L80 89Z','#b36e36',bark)+path('M20 68L80 90L140 68L80 45Z',paint('chocolate'),bark)+
     pair(toy('M20 68L9 44L67 24L80 46Z','caramel')+toy('M20 68L80 90L61 112L7 90Z','caramel'))
   case 'music':return toy('M42 113V39Q42 31 49 29L121 13Q130 11 130 19V99C130 121 84 126 84 105Q84 84 115 89V47L57 60V120C57 144 11 150 11 128Q11 108 42 113Z','purple')+
     line('M53 40L109 27','#f6cbff',5)+move(toy(star,'yellow',12),25,74,.19)+move(toy(star,'pink',12),79,72,.16)
   case 'book':return block(10,40,140,90,7,'blue')+
     pair(toy('M80 49Q54 28 17 28V119Q55 116 80 133Z','milk')+line('M28 82Q48 80 68 92M28 97Q48 95 68 107','#977b76',5))+
     move(toy(heart,'red',7),47,59,.24,8)+move(toy(star,'yellow',7),114,59,.24,-9)+path('M97 38L97 74L103 67L109 71V34Z',paint('teal'),rim('teal'),2)
   default:return round(80,80,48,'blue')+eyes(61,76)+smile()
  }
 }
 const drawing=draw()
 return '<svg aria-hidden="true" focusable="false" viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round"><defs>'+[...defs.values()].join('')+'</defs>'+drawing+'</svg>'
}
