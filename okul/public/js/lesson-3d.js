// Lazy, self-contained scene. Step text, timing and progress stay in step-diagram.js.
import * as T from '../vendor/three/three.module.js'

const pi=Math.PI
const at=(x,y,z=0)=>new T.Vector3(x,y,z)
function add(parent,obj,x=0,y=0,z=0){
  obj.position.set(x,y,z)
  parent.add(obj)
  return obj
}
const group=(...a)=>add(a[0],new T.Group(),...a.slice(1))
const finish=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.42,...extra})
const tint=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide})
function shape(parent,geometry,mat,...p){return add(parent,new T.Mesh(geometry,mat),...p)}
function cylinder(parent,top,bottom,height,material,...p){
  return shape(parent,new T.CylinderGeometry(top,bottom,height,48),material,...p)
}
function ring(parent,r,tube,mat,...p){
  const m=shape(parent,new T.TorusGeometry(r,tube,8,64),mat,...p)
  m.rotation.x=pi/2
  return m
}
function line(parent,points,width,mat){
  const curve=new T.CatmullRomCurve3(points)
  return shape(parent,new T.TubeGeometry(curve,Math.max(4,points.length*4),width,7,false),mat)
}
function texture(draw){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  draw(canvas.getContext('2d'))
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  return map
}
function radial(ctx){
  const g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#fff');g.addColorStop(.52,'#ffffff85');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
}
function shadow(parent,map,x,z,w,d){
  const mat=new T.MeshBasicMaterial({color:0x072240,map,transparent:true,opacity:.55,depthWrite:false})
  const plane=shape(parent,new T.PlaneGeometry(w,d),mat,x,.012,z)
  plane.rotation.x=-pi/2
  return plane
}
function platform(parent,map){
  const layers=[
    [4.43,4.26,.19,-.31,0x162952],[4.49,4.43,.045,-.19,0x56c8ef],
    [4.50,4.49,.14,-.1,0x385c9e],[4.43,4.50,.06,-.03,0x9fc7ea]
  ]
  for(const [a,b,h,y,c] of layers)cylinder(parent,a,b,h,finish(c),0,y).scale.z=.55
  ring(parent,4.23,.012,tint(0xe3f8ff),0,.003).scale.y=.55
  const floor=shadow(parent,map,0,0,11,6)
  floor.position.y=-.46
}

export function photosynthesis(world,spotMap,kit){
  const gold=finish(0xffaa21,{metalness:.13}),amber=finish(0xef6c18),navy=finish(0x173155)
  const metal=finish(0x8da9cb,{metalness:.23}),white=tint(0xfffbd4)
  const light=group(world,-2.12,0,0)
  const ball=new T.SphereGeometry(1,24,16)
  shadow(light,spotMap,.05,.03,2.4,1.96)
  cylinder(light,.72,.73,.1,navy,0,.06)
  cylinder(light,.61,.73,.17,gold,0,.18)
  cylinder(light,.20,.25,.12,navy,0,.32)
  cylinder(light,.09,.115,.37,metal,0,.49)
  const arm=[at(0,.61),at(-.42,1.83),at(.48,2.97)]
  for(let i=0;i<2;i++)for(const z of [-.082,.082]){
    line(light,arm.slice(i,i+2).map(v=>at(v.x,v.y,z)),.078,gold)
  }
  for(const h of arm){
    cylinder(light,.158,.158,.4,navy,...h.toArray()).rotation.x=pi/2
    cylinder(light,.091,.091,.42,gold,...h.toArray()).rotation.x=pi/2
  }
  line(light,[at(-.2,.18,-.2),at(-.55,1.23,-.18),at(-.59,1.94,-.12),at(.28,2.98,-.13),at(.59,3.02)],.025,navy)
  const head=group(light,.65,2.94)
  head.rotation.z=1.10
  cylinder(head,.236,.25,.37,amber,0,.18)
  cylinder(head,.195,.195,.09,navy,0,.396)
  cylinder(head,.25,.617,.68,gold,0,-.29)
  ring(head,.603,.043,amber,0,-.62)
  cylinder(head,.588,.588,.025,white,0,-.635)
  shape(head,ball,white,0,-.648).scale.set(.25,.18,.25)
  const bulb=add(head,new T.PointLight(0xffed9a,6,8,1.65),0,-.97)
  const glow=add(head,new T.Sprite(new T.SpriteMaterial({map:spotMap,color:0xffdf68,blending:T.AdditiveBlending,transparent:true,opacity:.48,depthWrite:false})),0,-.84)
  glow.scale.setScalar(1.83)
  const beam=shape(head,new T.CylinderGeometry(.53,1,1,48,1,true),
    new T.ShaderMaterial({
      uniforms:{power:{value:.34}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 v;uniform float power;void main(){gl_FragColor=vec4(1.,.77,.27,power*pow(v.y,1.45));}'
    }))
  const vessel=group(world,1.46,0)
  if(kit)Object.assign(kit,{light,vessel})
  shadow(vessel,spotMap,.13,.03,4.7,3.8)
  const glass=tint(0xa7edff,.115),edge=tint(0xb6f5ff,.8),spec=tint(0xffffff,.78)
  const water=tint(0x14baee,.19),surface=tint(0x5fe4ff,.26)
  const jar=(r,h,mat,y)=>shape(vessel,new T.CylinderGeometry(r,r,h,72,1,true),mat,0,y)
  jar(1.36,3.17,glass,1.67)
  jar(1.31,2.61,water,1.49)
  cylinder(vessel,1.303,1.303,.012,surface,0,2.8)
  cylinder(vessel,1.34,1.31,.14,finish(0x438aba),0,.114)
  for(const y of [.1,.19,2.8,3.23])ring(vessel,y===2.8?1.31:1.36,y===3.23?.044:.022,edge,0,y)
  const p=(theta,y,r=1.369)=>at(Math.sin(theta)*r,y,Math.cos(theta)*r)
  const arc=(theta,len,y,r,w,mat)=>line(vessel,Array.from({length:9},(_,i)=>p(theta+len*i/8,y,r)),w,mat)
  for(let i=0;i<10;i++)arc(.72,i%2?.15:.29,.77+i*.224,1.38,.014,spec)
  for(const angle of [-1.13,1.22,-1.04])line(vessel,[p(angle,.5),p(angle,3.03)],angle===-1.13?.036:.012,tint(0xffffff,.53))
  for(const angle of [-1.57,.4,2.3])arc(angle,.58,3.26,1.36,.017,spec)
  cylinder(vessel,1.267,1.287,.144,finish(0x456586),0,.26)
  const stones=[0xffc487,0x5086a4,0xd6ebdb,0x52709e,0xe29876,0x284c73].map(c=>finish(c))
  const gem=new T.DodecahedronGeometry(1,0)
  for(let i=0;i<60;i++){
    const a=i*2.4,r=1.105*Math.sqrt(i/60),size=.116+.086*(1+Math.cos(i*1.5))/2
    const pebble=shape(vessel,gem,stones[i%6],Math.cos(a)*r,.346+Math.sin(5*i)*.034,Math.sin(a)*r)
    pebble.scale.set(size*1.22,size*.71,size);pebble.rotation.y=a
  }
  const stem=finish(0x208450)
  const leaves=[0x68c92e,0x20bc69,0xa5d637,0x009c63].map(c=>finish(c,{side:T.DoubleSide,roughness:.63}))
  const vein=finish(0xceff74)
  function leaf(base,tip,w,i){
    const path=new T.QuadraticBezierCurve3(base,base.clone().lerp(tip,.55).add(at(0,.16,0)),tip)
    const points=[],indices=[]
    const across=at(0,0,1).cross(tip.clone().sub(base)).normalize()
    across.z=i%2?.26:-.33
    for(let j=0;j<=10;j++){
      const center=path.getPoint(j/10),width=w*Math.sin(j*pi/10)**.83
      for(let k=-1;k<=1;k++){
        const v=center.clone().addScaledVector(across,width*k)
        v.z+=k?-.045*width/w:0
        points.push(v.x,v.y,v.z)
      }
      if(j)for(let k=0;k<2;k++){
        const a=3*(j-1)+k
        indices.push(a,a+1,a+3,a+3,a+1,a+4)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals()
    shape(vessel,g,leaves[i%4])
    line(vessel,path.getPoints(5),.009,vein)
  }
  const sprouts=[]
  for(const [k,x,h,z] of [[0,-.68,1.18,-.1],[1,.69,1.39,-.17],[2,.03,2.01,.24]]){
    const root=at(.21*x,.34,z)
    const axis=new T.QuadraticBezierCurve3(root,at(x*1.21-.11,h*.68,z+.08),at(x,h,z))
    line(vessel,axis.getPoints(6),.034,stem)
    for(let i=0;i<7;i++){
      const base=axis.getPoint(.18+.8*i/6)
      const span=(i%2?-1:1)*(1.2-i*.076)*(k===2?.61:.4)
      const tip=base.clone().add(at(i===6?.055:span,.21+(i===6?.26:.11),.12*Math.sin(i*8)))
      leaf(base,tip,k===2?.15:.104,k+i)
      if(i===6||i===4)sprouts.push(tip)
    }
  }
  const gas=tint(0xd6faff,.36),high=tint(0xffffff),outline=tint(0xa8faff,.86)
  const bubbleRing=new T.TorusGeometry(1,.075,5,20)
  const bubbles=Array.from({length:18},(_,i)=>{
    const node=group(vessel)
    shape(node,ball,gas)
    shape(node,bubbleRing,outline)
    shape(node,ball,high,-.32,.37,.79).scale.setScalar(.19)
    return {node,base:sprouts[(i*5)%sprouts.length]}
  })
  let pos
  return (step,time,dt,animated)=>{
    const lab=typeof step==='object'
    const target=lab ? -1.36-(step.dist-10)*.046 : ([-2.12,-1.33,-3.19,-1.8][step]??-2.12)
    pos=pos===undefined||!animated?target:T.MathUtils.damp(pos,target,4,dt)
    light.position.x=pos
    const length=(.6-pos)*1.26
    beam.scale.y=length;beam.position.y=-.64-length*.5
    const power=lab ? step.light/100 : 1
    const strength=1.86/(.53-pos)
    beam.visible=glow.visible=power>0
    white.color.set(power ? 0xfffbd4 : 0xa5b6c6)
    bulb.intensity=12*strength**2*power
    glow.material.opacity=(.24+.45*strength)*power
    beam.material.uniforms.power.value=(.25+.21*strength)*power
    const count=lab ? Math.min(18,Math.ceil(step.rate/3)) : ([7,18,3,11][step]||7)
    // One complete ascent releases one bubble. Keep the total flux in bubbles/min.
    const speed=lab&&count ? step.rate/(60*count) : 0
    bubbles.forEach(({node,base},i)=>{
      node.visible=i<count
      if(!node.visible)return
      const u=lab ? (i/count+time*speed+.08)%1 : (i*.618+time*(.36+i%4*.024))%1
      node.position.copy(base)
      node.position.x+=Math.sin(i+u*5.2)*.08
      node.position.y+=(2.8-base.y)*u
      node.scale.setScalar((.045+i%3*.014)*Math.min(1,(1-u)*10,u*12+.25))
    })
    return Math.abs(target-pos)>.002
  }
}

// Generic teacher-authored steps use numbered blocks, never invented subject matter.
function sequence(world,total){
  const count=Math.min(total,6),span=Math.min(1.75,7.1/count)
  const blocks=Array.from({length:count},(_,i)=>{
    const node=group(world,(i-(count-1)/2)*span,0,0)
    const mat=finish(0x4083d6)
    const base=cylinder(node,span*.49,span*.49,1,mat,0,.5);base.geometry.translate(0,.5,0);base.position.y=0
    const tile=shape(node,new T.BoxGeometry(span*.81,span*.81,span*.81),mat)
    const number=tint(0xffffff)
    const label=shape(node,new T.PlaneGeometry(span*.74,span*.74),number,0,1,span*.41)
    return {base,tile,mat,label}
  })
  return (step,time,dt,animated)=>{
    const start=Math.min(Math.max(0,step-2),total-count)
    let moving=false
    blocks.forEach(({base,tile,mat,label},i)=>{
      const n=i+start,on=n===step,h=on?2.1:n<step?1.18:.58
      base.scale.y=animated?T.MathUtils.damp(base.scale.y,h,7,dt):h
      moving||=Math.abs(base.scale.y-h)>.005
      label.position.y=tile.position.y=base.scale.y+span*.41
      mat.color.set(on?0xe96726:n<step?0x137f77:0x33568f)
      if(label.userData.index!==n){
        label.userData.index=n
        label.material.map?.dispose()
        label.material.map=texture(ctx=>{
          ctx.font='bold 68px sans-serif';ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(n+1,64,67,114)
        })
        label.material.transparent=true;label.material.depthWrite=false;label.material.needsUpdate=true
      }
    })
    return moving
  }
}

export {radial,at,add,group,finish,tint,shape,cylinder,ring,line,texture,shadow}
export function mountModel({photo,total,reduced,onFailure,build,space=false}){
  const canvas=document.createElement('canvas')
  canvas.className='dg-model'
  canvas.tabIndex=0
  canvas.setAttribute('role','img')
  const options={alpha:true,antialias:true,powerPreference:'low-power'}
  const context=canvas.getContext('webgl2',options)
  if(!context)throw new Error('WebGL2 unavailable')
  const renderer=new T.WebGLRenderer({canvas,context,...options})
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7))
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,3,-3,.1,100)
  const world=group(scene)
  const map=texture(radial)
  if(!space){
    platform(world,map)
    add(scene,new T.HemisphereLight(0xf0faff,0x8194d7,1.77))
    add(scene,new T.DirectionalLight(0xfff6e4,2.1),-3,6,5)
    add(scene,new T.DirectionalLight(0x99ddff,2.25),4,4,-4)
  }
  const animate=build?build(world,map):photo?photosynthesis(world,map):sequence(world,total)
  let playing=false,step=0,t=0,frame=0,last=0,visible=true,dead=false,drag
  const startPitch=space?.065:.26
  let yaw=0,pitch=startPitch
  const resize=new ResizeObserver(()=>{if(canvas.isConnected)redraw()})
  const observe=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;redraw()})
  resize.observe(canvas);observe.observe(canvas)
  function redraw(){
    if(frame||!visible||dead||document.hidden||!canvas.isConnected)return
    frame=requestAnimationFrame(tick)
  }
  function tick(now){
    frame=0
    if(!visible||dead||!canvas.isConnected)return
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    if(playing&&!reduced&&now-last<32&&!drag){redraw();return}
    const dt=Math.min(.1,(now-last)/1000)
    last=now
    if(playing)t+=dt
    const height=Math.max(5.17+Math.max(0,pitch-.26)*4+Math.abs(yaw)*.87,9.65*h/w),width=height*w/h
    if(camera.top!==height/2||camera.right!==width/2||canvas.height!==Math.floor(h*renderer.getPixelRatio())||canvas.width!==Math.floor(w*renderer.getPixelRatio())){
      Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2})
      renderer.setSize(w,h,false)
      camera.updateProjectionMatrix()
    }
    camera.position.set(Math.sin(yaw)*14,1.34+Math.tan(pitch)*14,Math.cos(yaw)*14)
    camera.lookAt(0,1.34,0)
    const changing=animate(step,t,dt,playing&&!reduced)
    renderer.render(scene,camera)
    if(changing||(playing&&photo&&!reduced&&(typeof step!=='object'||step.rate>0)))redraw()
  }
  function rotate(x,y=0){
    yaw=T.MathUtils.clamp(yaw+x,-1.04,1.04)
    pitch=T.MathUtils.clamp(pitch+y,space?-.28:.1,.56)
    redraw()
  }
  function reset(){yaw=0;pitch=startPitch;redraw()}
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return
    canvas.setPointerCapture(e.pointerId)
    drag=[e.clientX,e.clientY]
  }
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return
    rotate((drag[0]-e.clientX)*.008,(e.clientY-drag[1])*.005)
    drag=[e.clientX,e.clientY]
  }
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{drag=null}
  canvas.onkeydown=e=>{
    if(e.key==='Home')reset()
    else if(e.key==='ArrowLeft')rotate(-.15)
    else if(e.key==='ArrowRight')rotate(.15)
    else if(e.key==='ArrowDown')rotate(0,-.08)
    else if(e.key==='ArrowUp')rotate(0,.08)
    else return
    e.preventDefault()
  }
  function fail(){if(!dead)onFailure()}
  canvas.addEventListener('webglcontextlost',fail)
  document.addEventListener('visibilitychange',redraw)
  return {
    attach(parent,index,run,label){
      if(canvas.parentNode!==parent)parent.prepend(canvas)
      canvas.setAttribute('aria-label',label)
      step=index
      playing=run
      redraw()
    },
    reset,
    update(value){step=value;redraw()},
    canPause:!reduced&&(photo||space),
    toggleMotion(){playing=!playing;redraw();return playing},
    destroy(){
      dead=true;cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',redraw)
      canvas.removeEventListener('webglcontextlost',fail)
      resize.disconnect();observe.disconnect()
      const objects=new Set()
      scene.traverse(o=>{
        if(o.geometry)objects.add(o.geometry)
        if(o.material){objects.add(o.material);if(o.material.map)objects.add(o.material.map)}
      })
      for(const obj of objects)obj.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    }
  }
}
