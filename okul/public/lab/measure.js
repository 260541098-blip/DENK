// Shared apparatus for guided tasks and free measurements. The caller owns the measurements.
import * as T from '/vendor/three/three.module.js'
import {mountModel,at,add,group,finish,tint,shape,cylinder,ring,line,texture,shadow} from '/js/lesson-3d.js'
const pi=Math.PI
function pressure(world,spot){
 const tray=group(world,0,0,0)
 tray.rotation.y=-.24
 const box=(node,x,y,z,w,h,d,mat)=>shape(node,new T.BoxGeometry(w,h,d),mat,x,y,z)
 const blue=finish(0x2362b9),steel=finish(0xbfe9ff),dark=finish(0x153560)
 const sand=finish(0xf9be68),edge=finish(0xf29633)
 shadow(tray,spot,0,0,8.4,4.5)
 box(tray,0,.13,0,5.9,.22,2.92,dark)
 box(tray,0,.25,0,5.83,.07,2.84,edge)

 for(const dir of [-1,1]){
  box(tray,dir*2.92,.44,0,.09,.63,2.94,blue)
  box(tray,dir*2.92,.76,0,.12,.055,2.96,steel)
 }
 // A cutaway in the sand follows the changing footprint and indentation.
 const pads=[-1,1].flatMap(dir=>[0,1].map(across=>({dir,across,part:box(tray,0,.52,0,1,.48,1,sand)})))
 const load=group(tray)
 const foot=box(load,0,.15,0,1,.3,1,dark)
 const lip=box(load,0,.29,0,1,.09,1,steel)
 const block=box(load,0,.53,0,1,.45,1,blue)
 const rim=box(load,0,.76,0,1,.08,1,steel)
 const weights=Array.from({length:10},(_,i)=>{
  const w=group(load,0,.86+i*.113,0)
  cylinder(w,.43,.45,.113,finish(i%2?0xee7917:0xffb421),0,0)
  ring(w,.43,.015,tint(0xffedab),0,.04)
  return w
 })
 const arrow=group(load)
 const red=finish(0xff5248)
 cylinder(arrow,.095,.095,.64,red,0,.59)
 cylinder(arrow,.245,0,.34,red,0,.17)
 const ruler=group(tray,2.32,.77,.56)
 box(ruler,0,.85,0,.46,1.73,.15,dark)
 for(let i=0;i<=16;i++)box(ruler,-.09,i*.1,.085,i%5===0?.26:.125,.024,.025,steel)
 const pointer=box(ruler,-.31,0,.12,.53,.07,.08,red)
 for(let i=0;i<38;i++){
  const x=(i%2?1:-1)*(1.64+((i*71)%107)/96),z=((i*53)%97)/37-1.27
  cylinder(tray,.022+i%3*.014,.029,.014,i%3?edge:steel,x,.766,z)
 }
 let force,area
 return (s,t,dt,animate)=>{
  const ease=(a,b)=>a===undefined||!animate?b:T.MathUtils.damp(a,b,9,dt)
  force=ease(force,s.force);area=ease(area,s.area)
  const width=1.22*Math.sqrt(area),depth=.92*Math.sqrt(area)
  const sink=.65*(force/area)/100
  load.position.y=.76-sink
  for(const panel of [foot,lip,block,rim]){
   panel.scale.x=width;panel.scale.z=depth
  }
  for(const {part,across,dir} of pads){
   const w=across?width:(5.83-width)/2,d=across?(2.84-depth)/2:2.84
   part.position.set(across?0:dir*(width+w)/2,.52,across?dir*(depth+d)/2:0)
   part.scale.set(w,1,d)
  }
  // Expose the recess on all four edges.
  foot.position.y=.15;foot.scale.y=1
  weights.forEach((w,i)=>{w.visible=i<s.force/10})
  arrow.position.y=.92+.113*s.force/10
  pointer.position.y=load.position.y
  return Math.abs(force-s.force)>.01||Math.abs(area-s.area)>.001
 }
}

// Hand-drawn longitude/latitude outlines wrap a sphere. Sunlight stays fixed
// while the axis is expressed relative to the Earth–Sun direction.
function continents(ctx){
 const w=1024,h=512
 ctx.canvas.width=w;ctx.canvas.height=h
 ctx.fillStyle='#258ce0';ctx.fillRect(0,0,w,h)
 function patch(points,color){
  ctx.beginPath()
  points.forEach(([x,y])=>ctx.lineTo((180+x)*w/360,(90-y)*h/180))
  ctx.closePath();ctx.fillStyle=color;ctx.fill()
 }
 const land='#72d884'
 patch([[-17,15],[-12,28],[0,36],[12,37],[21,32],[33,31],[43,12],[51,12],[43,0],[39,-15],[32,-28],[20,-35],[15,-30],[12,-17],[8,-5],[9,5],[-5,4]],land)
 patch([[-10,36],[-8,44],[2,45],[-5,50],[8,54],[12,59],[5,59],[17,69],[31,70],[38,64],[61,69],[82,73],[100,76],[115,73],[135,71],[166,68],[178,62],[157,56],[145,46],[130,41],[118,23],[109,21],[104,9],[99,16],[91,22],[79,7],[69,23],[56,27],[49,17],[42,14],[35,30],[25,37],[15,44],[17,37],[9,44],[2,41]],land)
 patch([[-81,9],[-72,13],[-52,4],[-35,-6],[-43,-23],[-54,-35],[-66,-55],[-73,-48],[-72,-26],[-81,-6]],land)
 patch([[-167,65],[-147,72],[-116,69],[-90,75],[-62,56],[-82,34],[-98,22],[-78,9],[-86,8],[-109,21],[-124,39],[-128,55]],land)
 patch([[112,-21],[134,-11],[142,-12],[154,-27],[145,-39],[128,-31],[115,-35]],land)
 patch([[49,-12],[50,-21],[45,-26],[44,-18]],land)
 patch([[-11,51],[-6,59],[1,54],[0,51]],land)
 patch([[-70,76],[-45,83],[-19,78],[-27,69],[-45,60]],'#ebfcff')
 patch([[-11,27],[7,32],[31,26],[36,15],[10,13],[-14,17]],'#e6ce77')
 ctx.fillStyle='#f4ffff';ctx.fillRect(0,0,w,20);ctx.fillRect(0,h-39,w,39)
 ctx.strokeStyle='#ffffff42';ctx.lineWidth=1
 for(let x=0;x<w;x+=w/12)ctx.strokeRect(x,0,w/12,h)
 for(let y=0;y<h;y+=h/6)ctx.strokeRect(0,y,w,h/6)
}
function seasons(world,spot){
 const origin=group(world,1.76,1.35,0),pivot=group(origin)
 const sphere=new T.SphereGeometry(1,64,42)
 const planet=shape(pivot,sphere,new T.MeshPhongMaterial({map:texture(continents),shininess:8,specular:0x0e2747}))
 planet.scale.setScalar(1.58)
 const pale=tint(0xd7fbff)
 cylinder(pivot,.027,.027,4.34,pale,0,0)
 for(const i of [-1,1]){
  shape(pivot,sphere,tint(i===1?0xffd052:0x74dfff),0,i*2.13).scale.setScalar(.09)
  ring(pivot,1.585*Math.cos(40*pi/180),.013,tint(i===1?0xffdb70:0x76e2ff),0,i*1.585*Math.sin(40*pi/180))
 }
 ring(pivot,1.59,.021,pale,0,0)
 const sun=group(world,-2.9,1.35)
 const halo=add(sun,new T.Sprite(new T.SpriteMaterial({map:spot,color:0xff9820,transparent:true,depthWrite:false,blending:T.AdditiveBlending})),0,0)
 halo.scale.setScalar(4.15)
 const sunny=shape(sun,sphere,new T.MeshPhongMaterial({color:0xffbe28,emissive:0xff7915,specular:0xffda61}))
 sunny.scale.setScalar(.98)
 add(world,new T.DirectionalLight(0xfff7dd,3.55),-8,0,0)
 add(world,new T.AmbientLight(0x809ee2,.56),0,0)
 for(let i=0;i<16;i++){
  const a=i*pi/8,pt=d=>at(Math.cos(a)*d,Math.sin(a)*d)
  line(sun,[pt(1.1),pt(i%2?1.26:1.35)],.026,tint(0xffbd4c))
 }
 const rays=group(world,-1.36,1.35,0)
 for(let i=-2;i<=2;i++){
  const y=i*.48,x=3.12-Math.sqrt(1.58**2-y*y)
  line(rays,[at(0,y),at(x-.23,y)],.017,tint(0xffd55c))
  cylinder(rays,0,.085,.2,tint(0xffdf75),x-.14,y).rotation.z=-pi/2
 }
 let lastAxis
 return (s,time,dt,animate)=>{
  const theta=s.tilt*pi/180,orbit=s.month*pi/2
  const axis=at(-Math.sin(theta)*Math.sin(orbit),Math.cos(theta),Math.sin(theta)*Math.cos(orbit))
  const q=new T.Quaternion().setFromUnitVectors(at(0,1,0),axis)
  if(!animate||!lastAxis)pivot.quaternion.copy(q)
  else pivot.quaternion.slerp(q,1-Math.exp(-7*dt))
  lastAxis=true
  planet.rotation.y=-1.87+time*.068
  return animate
 }
}

export function mountMeasure(host,kind,values,onFailure){
 const space=kind==='mevsim'
 const reduced=document.documentElement.classList.contains('calm')||matchMedia('(prefers-reduced-motion: reduce)').matches
 const model=mountModel({photo:kind==='fotosentez',build:space?seasons:kind==='basinc'?pressure:null,space,reduced,onFailure})
 model.attach(host,values,!reduced,'Üç boyutlu düzenek. Ok tuşlarıyla döndür. Home tuşuyla ilk açıya dön.')
 return model
}
