import {translate} from '/js/i18n.js'
import * as T from '/vendor/three/three.module.js'

const navy='#233c61',white='#fffaf0',red='#e7524e',orange='#f69948',yellow='#ffcc50',
 mint='#53c7b6',green='#38a762',blue='#4284da',ice='#bfe9fa',wood='#d7a565'
const v=(...p)=>new T.Vector3(...p),pi=Math.PI
const repeat=(n,f)=>{for(let i=0;i<n;i++)f(i)}
function clear(root){
 root.traverse(o=>{o.shadow?.dispose();if(o.isMesh)o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
 root.clear()
}
function round(w,h,d,r){
 const shape=new T.BoxGeometry(w,h,d,4,4,4),p=shape.attributes.position,n=shape.attributes.normal
 r=Math.min(r,w*.49,h*.49,d*.49)
 const max=v(w/2-r,h/2-r,d/2-r),min=max.clone().negate()
 for(let i=0;i<p.count;i++){
  const pt=v().fromBufferAttribute(p,i),base=pt.clone().clamp(min,max),norm=pt.sub(base).normalize()
  if(norm.lengthSq()){p.setXYZ(i,...base.addScaledVector(norm,r).toArray());n.setXYZ(i,...norm.toArray())}
 }
 return shape
}
function create(root,id,s){
 const add=(o,x,y,z)=>{o.position.set(x,y,z);root.add(o);return o}
 function part(geo,col,x,y,z,opacity=1){
  const mat=new T.MeshPhongMaterial({color:col,shininess:22,specular:0x222222,transparent:opacity<1,opacity,depthWrite:opacity===1})
  const o=add(new T.Mesh(geo,mat),x,y,z)
  o.castShadow=opacity===1
  o.receiveShadow=true
  return o
 }
 const box=(x,y,z,w,h,d,c,r=.09,a=1)=>part(round(w,h,d,r),c,x,y,z,a)
 const ball=(x,y,z,r,c,a=1)=>part(new T.SphereGeometry(r,36,24),c,x,y,z,a)
 const disk=(x,y,z,r,h,c,a=1)=>part(new T.CylinderGeometry(r,r,h,40),c,x,y,z,a)
 function bar(a,b,r,c,opacity=1){
  const start=v(...a),end=v(...b),u=end.clone().sub(start),m=start.lerp(end,.5)
  const rod=disk(m.x,m.y,m.z,r,u.length(),c,opacity)
  rod.quaternion.setFromUnitVectors(v(0,1,0),u.normalize())
  return rod
 }
 function loop(x,y,z,r,t,c){
  const ring=part(new T.TorusGeometry(r,t,10,56),c,x,y,z)
  ring.rotation.x=pi/2
  return ring
 }
 function label(str,x,y,z,h=.5,bg=navy,fg=white){
  str=translate(String(str))
  const cv=document.createElement('canvas'),g=cv.getContext('2d')
  cv.height=100
  g.font='bold 64px sans-serif'
  cv.width=Math.max(100,Math.ceil(g.measureText(str).width+50))
  g.font='bold 64px sans-serif'
  g.fillStyle=bg;g.beginPath();g.roundRect(0,0,cv.width,100,26);g.fill()
  g.lineWidth=5;g.strokeStyle=fg;g.stroke()
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(str,cv.width/2,53)
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
  const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false,depthWrite:false}))
  sprite.renderOrder=5;sprite.scale.set(h*cv.width/100,h,1)
  return add(sprite,x,y,z)
 }
 const lamp=(x,y,z,r,on)=>{
  const b=ball(x,y,z,r,on?yellow:ice,on?1:.65)
  if(on){
   b.material.emissive.set('#ffc345')
   repeat(7,i=>{const a=(i-1)*pi/8,p=t=>[x+r*t*Math.cos(a),y+r*t*Math.sin(a),z];bar(p(1.27),p(1.56),r*.065,orange)})
  }
  disk(x,y-r,z,r*.63,r*.52,navy)
 }
 const dots=(x,y,z,n,c)=>{
  repeat(n,i=>disk(x+(i%4-1.5)*.42,y+.15+Math.floor(i/4)*.36,z,.19,.32,c))
 }
 const table=(w,d)=>box(0,-.15,0,w,.3,d,white,.14)
 let elevation=.35,azimuth=0,space=false
 if(id==='ay-evreleri'){
  elevation=0;space=true
  const moon=ball(0,0,0,2,'#ece4d5')
  moon.material.specular.set(0)
  moon.receiveShadow=false
  repeat(16,i=>{
   const a=i*2.4,d=.28+.088*i,p=v(d*Math.cos(a),d*Math.sin(a),Math.sqrt(4-d*d))
   const crater=ball(...p.toArray(),.1+(i%4)*.054,'#beb9b2')
   crater.material.specular.set(0);crater.scale.z=.08
   crater.lookAt(p.clone().multiplyScalar(2));crater.castShadow=false
  })
  const a=s.phase*pi/4
  add(new T.DirectionalLight(0xfff4dc,3.7),Math.sin(a)*10,0,-Math.cos(a)*10)
  add(new T.AmbientLight(0x93acff,.27),0,0,0)
 }else if(id==='isik-golge'){
  azimuth=-.68;elevation=.23
  table(8.8,3.9)
  const x=-3.6+1.8*s.distance,cy=1.93
  box(3.6,cy,0,.1,3.85,3.81,white)
  if(s.material!==2)bar([3.52,cy,0],[3.54,cy,0],1.68/s.distance,navy,s.material===0?1:.3)
  for(const z of [-1,1])bar([-3.6,cy,0],[3.53,cy+1.68*z/s.distance,0],.033,orange,.96)
  bar([-3.6,.04,0],[-3.6,cy-.48,0],.092,navy)
  lamp(-3.6,cy,0,.39,true)
  bar([x,0,0],[x,cy-.38,0],.065,navy)
  bar([x-.055,cy,0],[x+.055,cy,0],.42,blue,[1,.48,.15][s.material])
  loop(x,cy,0,.42,.023,blue).rotation.z=pi/2
  label(['Opak','Yarı saydam','Saydam'][s.material],x,cy-1.27,0,.64)
 }else if(id==='elektrik-devresi'){
  elevation=.79;azimuth=-.14
  table(9,5.3)
  const on=s.power&&s.closed&&s.wire===1
  const line=(x1,z1,x2,z2,c)=>bar([x1,.19,z1],[x2,.19,z2],.085,c)
  for(const i of [-1,1]){
   const x=i*3.2
   line(x,-1.6,x,1.6,i>0?red:blue)
   line(x,-1.6,i*.95,-1.6,i>0?red:blue)
   for(const z of [-1.6,1.6])ball(x,.19,z,.13,navy)
  }
  line(-3.2,1.6,-.98,1.6,blue);line(3.2,1.6,.98,1.6,red)
  box(0,.24,-1.6,2,.38,1,navy)
  lamp(0,1.22,-1.6,.64,on)
  for(const x of [-3.2,3.2,0])box(x,.13,x===0?1.6:0,x===0?2.52:1,.22,x===0?1.04:2.12,ice)
  for(const i of [-1,1]){
   for(const x of [-3.2,3.2])disk(x,.49,i*.88,.19,.55,navy)
   box(i*1.11,.55,1.6,.14,.62,.79,navy)
  }
  bar([3.2,.79,.88],[s.closed?3.2:2.11,s.closed?.79:1.94,s.closed?-.88:.13],.14,orange)
  if(!s.closed)ball(2.11,1.94,.13,.25,red)
  if(s.wire)bar([-3.2,.79,-.88],[-3.2,.79,.88],.145,s.wire===1?'#b65b30':'#955dbc')
  if(s.power){
   bar([-1.02,.65,1.6],[.97,.65,1.6],.37,navy)
   bar([.36,.65,1.6],[.97,.65,1.6],.38,orange)
   bar([.98,.65,1.6],[1.08,.65,1.6],.16,navy)
   label('−',-.68,.96,1.64,.46);label('+',.66,.96,1.64,.46)
  }else label('Pil yok',0,.49,1.6)
  label(['Boş','Bakır','Plastik'][s.wire],-3.2,.3,2.04,.62)
  label(s.closed?'Kapalı':'Açık',3.2,.3,2.04,.62)
 }else if(id==='miknatis'){
  elevation=.48
  const same=s.left===s.right,dist=same?2.77:1.96
  table(10,3.8)
  for(const i of [-1,1]){
   const x=i*dist
   for(const j of [-1,1]){
    const pole=(i<0?s.left:s.right)^(j===1?1:0)
    box(x+i*j*.82,.46,0,1.65,.86,1.49,pole?blue:red,.11)
    label(pole?'S':'N',x+i*j*.82,.92,0,.7,white,navy)
   }
   const dir=i*(same?1:-1),tip=x+dir
   bar([x-dir,1.9,0],[tip-.33*dir,1.9,0],.095,orange)
   for(const k of [-1,1])bar([tip-.6*dir,1.9+.35*k,0],[tip,1.9,0],.095,orange)
  }
 }else if(id==='hal-degisimi'){
  elevation=.21;azimuth=-.17
  const n=s.stage,temp=[-10,0,20,60,100,100,110][n],level=[0,.98,2.05,2.05,1.87,1,0][n]
  disk(0,.17,0,1.71,.33,navy)
  loop(0,.36,0,1.34,.075,n>1?orange:blue)
  disk(0,2.02,0,1.36,3.31,ice,.19)
  loop(0,3.67,0,1.36,.052,blue)
  if(level)disk(0,.38+level/2,0,1.31,level,blue,.72)
  if(n<2)repeat(n===0?8:4,i=>{
   const a=i*pi/2+pi/4
   box(.71*Math.cos(a),n===1?1.27:.87+.89*Math.floor(i/4),.71*Math.sin(a),.89,.89,.89,ice,.12,.9)
  })
  if(n>=4)repeat(n===6?25:15,i=>{
   const a=i*2.4,y=.6+(i*.89)%2.91
   ball(Math.sin(a)*.92,y,Math.cos(a)*.92,.075+.034*(i%3),y<level+.38?white:blue,.8)
  })
  const y=.6+2.86*(temp+10)/120
  bar([2.1,.43,0],[2.1,3.77,0],.14,ice)
  bar([2.1,.43,.08],[2.1,y,.08],.105,red)
  ball(2.1,.45,.08,.25,red)
  label(temp+' °C',2.1,4.18,0,.52)
  label(['Buz','Buz + su','Su','Su','Kaynama','Kaynama','Su buharı'][n],0,.29,1.46,.54)

 }else if(id==='kaldirac'||id==='denklem-terazisi'){
  elevation=.21;azimuth=0
  const lever=id==='kaldirac',delta=lever?s.arm*s.force-300:5-s.x
  const angle=-Math.sign(delta)*.187,pivotX=lever?-1.65:0,pivotY=1.41
  const tip=d=>[pivotX+d*Math.cos(angle),pivotY+d*Math.sin(angle),0]
  box(0,-.12,0,8.6,.24,2.12,white,.12)
  box(pivotX,.18,0,1.49,.36,1.54,navy)
  box(pivotX,.83,0,.64,1.36,.71,mint)
  const beam=box(...tip(lever?1.5:0),lever?6.4:7.16,.29,.62,wood)
  beam.rotation.z=angle
  bar([pivotX,pivotY,-.47],[pivotX,pivotY,.47],.24,navy)
  bar([pivotX,pivotY,.48],[pivotX,pivotY,.55],.115,yellow)
  for(const sign of [-1,1]){
   const [x,y]=tip(lever?sign===1?s.arm:-1:sign*2.58)
   if(lever){
    const f=sign===1?s.force:300,h=.42+f/300*.61
    const weight=box(x,y+h/2+.14,0,.91,h,1.08,sign===1?blue:orange)
    weight.rotation.z=angle
    label(f+' N',x,y+h+.61,0,.54)
   }else{
    disk(x,y+.32,0,1.26,.26,navy)
    loop(x,y+.42,0,1.22,.055,wood)
    if(sign===-1){
     box(x-.48,y+.91,0,.9,.9,.92,blue)
     label('x',x-.5,y+.91,.65,.48)
     repeat(3,i=>disk(x+.39,y+.6+.31*i,0,.32,.29,yellow))
    }else dots(x,y+.47,0,8,yellow)
    label(sign===-1?'x + 3':'8',x,y+1.86,0,.56)
   }
  }
  if(lever){
   for(const d of [-1,1,2,3,4]){
    const [x,y]=tip(d)
    ball(x,y,.34,.072,navy)
   }
  }else label('x = '+s.x,0,.39,.8,.55)
 }else if(id==='carpma-tabaklari'){
  elevation=.91
  const n=s.plates
  table(n===1?3.55:6.95,n>2?6.93:3.55)
  repeat(n,i=>{
   const x=i===n-1&&n%2?0:i%2?1.68:-1.68,z=n<=2?0:i<2?-1.68:1.68
   disk(x,.07,z,1.51,.14,blue)
   disk(x,.16,z,1.39,.05,ice)
   loop(x,.2,z,1.46,.07,blue)
   repeat(s.apples,k=>{
    const a=(k*2*pi/s.apples)+.28,r=s.apples===1?0:.84
    const X=x+r*Math.cos(a),Z=z+r*Math.sin(a)
    for(const side of [-1,1])ball(X+side*.08,.55,Z,.334,red).scale.y=1.06
    bar([X,.77,Z],[X+.035,1.06,Z],.036,navy)
    ball(X+.135,1,Z,.17,green).scale.set(1,.44,.6)
   })
  })
 }else if(id==='kup-acinimi'){
  elevation=s.fold?.48:1.16;azimuth=s.fold?.61:.02
  const colors=['#ff9f73',yellow,blue,mint,'#aa87d8',white]
  const cell=(i,x,y,z,rx=0,rz=0)=>{
   const plane=box(x,y,z,1.55,.074,1.55,colors[i],.036)
   plane.rotation.set(rx,0,rz)
   if(!s.fold)label(String(i+1),x,.1,z,.59,white,navy)
  }
  if(!s.fold){
   const net=s.net?[[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]]:[[-1,0],[0,0],[1,0],[2,0],[0,-1],[0,1]]
   net.forEach(([x,z],i)=>cell(i,1.61*x,0,1.61*z))
  }else if(!s.net){
   cell(0,-.81,0,0,0,pi/2);cell(1,0,0,.81,pi/2);cell(2,.81,0,0,0,pi/2)
   cell(3,0,0,-.81,pi/2);cell(4,0,.81,0);cell(5,0,-.81,0)
   const faces=[[0,-1,0,0],[1,0,0,1],[2,1,0,0],[3,0,0,-1],[4,0,1,0],[5,0,-1,0]]
   for(const [i,x,y,z] of faces){
    const badge=label(String(i+1),x*.86,y*.86,z*.86,.43,white,navy)
    badge.userData.outside=v(x,y,z)
   }
  }else{
   // Fold the two center faces to a right angle. The two end pairs would occupy the same space.
   cell(1,0,0,.81,pi/2);cell(4,0,.81,0)
   for(const sign of [-1,1]){
    cell(sign<0?0:2,sign*.81,0,0,0,pi/2)
    cell(sign<0?3:5,sign*.91,0,0,0,pi/2)
    for(const d of [-1,1])bar([sign*.98,.54,d*.54],[sign*.98,-.54,-d*.54],.067,red)
   }
   label('Yüzler çakışıyor',0,1.39,0,.42)
  }
 }else throw Error('Bilinmeyen deney')
 if(!space){
  add(new T.HemisphereLight(0xfffcf0,0xc3d9ff,1.63),0,9,1)
  const light=add(new T.DirectionalLight(0xfff7e3,2.02),-3,8,4)
  light.castShadow=id!=='isik-golge'
  Object.assign(light.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:21})
  light.shadow.camera.updateProjectionMatrix()
  light.shadow.normalBias=.024
 }
 return {elevation,azimuth}
}

function frame(scene,camera,aspect){
 // Fit the projected props and camera-facing captions, including narrow devices.
 camera.updateMatrixWorld()
 scene.updateMatrixWorld()
 const area=new T.Box3(),m=new T.Matrix4()
 scene.traverse(o=>{
  if(o.isSprite){
   if(o.userData.outside){o.visible=o.userData.outside.dot(camera.position)>.3*camera.position.length();if(!o.visible)return}
   const p=v().setFromMatrixPosition(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
   area.expandByPoint(p.clone().addScaledVector(o.scale,.5))
   area.expandByPoint(p.clone().addScaledVector(o.scale,-.5))
  }else if(o.isMesh){
   m.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld)
   const a=o.geometry.attributes.position
   const point=v()
   // Project actual mesh vertices to avoid the loose bounds of a rotated cylinder.
   for(let j=0;j<a.count;j++)area.expandByPoint(point.fromBufferAttribute(a,j).applyMatrix4(m))
  }
 })
 const center=area.getCenter(v()),size=area.getSize(v())
 const h=Math.max(size.y,size.x/aspect)*.568,w=h*aspect
 Object.assign(camera,{left:center.x-w,right:center.x+w,top:center.y+h,bottom:center.y-h})
 camera.updateProjectionMatrix()
}

export function mount(host,id,state){
 const canvas=document.createElement('canvas')
 const ctx=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
 if(!ctx)throw Error('WebGL 2 kullanılamıyor')
 const renderer=new T.WebGLRenderer({canvas,context:ctx,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,3,-3,.1,80)
 renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 canvas.style.cssText='width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab;outline-offset:-5px'
 canvas.tabIndex=0
 canvas.setAttribute('role','img')
 canvas.setAttribute('aria-label','Üç boyutlu düzenek. Ok tuşlarıyla döndür. Home tuşuyla ilk açıya dön.')
 host.append(canvas)
 let yaw=0,pitch=0,base,drag=null,pending=0,dead=false,width=0,height=0
 function render(){
  pending=0
  if(dead||!base||ctx.isContextLost())return
  const w=host.clientWidth,h=host.clientHeight
  if(!w||!h)return
  if(w!==width||h!==height)renderer.setSize(width=w,height=h,false)
  const az=base.azimuth+yaw,el=base.elevation+pitch
  camera.position.setFromSphericalCoords(21,pi/2-el,az)
  camera.lookAt(0,0,0)
  if(id==='ay-evreleri'){
   // Keep the phase fixed while inspecting the lunar surface.
   const light=scene.children.find(o=>o.isDirectionalLight)
   light.position.copy(light.userData.initial).applyQuaternion(camera.quaternion)
  }
  frame(scene,camera,w/h)
  try{renderer.render(scene,camera)}catch(e){if(!ctx.isContextLost())throw e}
 }
 function schedule(){if(!dead&&!pending)pending=requestAnimationFrame(render)}
 function turn(x,y){
  const limit=id==='kup-acinimi'?pi:.57
  yaw=T.MathUtils.clamp(x,-limit,limit)
  pitch=T.MathUtils.clamp(y,Math.max(-.5,-.16-base.elevation),Math.min(.5,1.48-base.elevation))
  schedule()
 }
 canvas.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  const move={ArrowRight:[yaw+.13,pitch],ArrowLeft:[yaw-.13,pitch],ArrowDown:[yaw,pitch-.1],ArrowUp:[yaw,pitch+.1],Home:[0,0]}[e.key]
  if(move){e.preventDefault();e.stopPropagation();turn(...move)}
 }
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId}
  canvas.style.cursor='grabbing'
 }
 canvas.onpointermove=e=>{
  if(drag?.id===e.pointerId)turn(drag.yaw+(e.clientX-drag.x)*.011,drag.pitch+(e.clientY-drag.y)*.009)
 }
 canvas.onlostpointercapture=()=>{drag=null;canvas.style.cursor='grab'}
 canvas.addEventListener('webglcontextrestored',schedule)
 const observer=new ResizeObserver(schedule)
 observer.observe(host)
 function update(next){
  if(dead)return
  clear(scene)
  base=create(scene,id,next)
  if(id==='ay-evreleri'){
   const light=scene.children.find(o=>o.isDirectionalLight)
   light.userData.initial=light.position.clone()
  }
  turn(yaw,pitch)
 }
 function destroy(){
  if(dead)return
  dead=true;observer.disconnect();cancelAnimationFrame(pending)
  clear(scene)
  canvas.removeEventListener('webglcontextrestored',schedule)
  canvas.remove();renderer.dispose();renderer.forceContextLoss()
 }
 try{update(state);cancelAnimationFrame(pending);render()}catch(error){destroy();throw error}
 return {update,destroy,reset:()=>turn(0,0)}
}

