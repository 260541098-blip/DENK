import * as T from '/vendor/three/three.module.js'
import {buildBronze} from './bronze.js'

export function mount(host,chat,state){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 const scene=new T.Scene(),base=new T.Group()
 scene.add(base)
 const rig=buildBronze(scene,base,{B:'#ba7950',O:'#f5b877',W:'#70422e',C:'#ff7206'},true)
 const cam=new T.OrthographicCamera(-2.1,2.1,2.6,-2.45,.1,30)
 cam.position.z=10
 const canvas=renderer.domElement
 canvas.setAttribute('aria-hidden','true')
 const calm=matchMedia('(prefers-reduced-motion:reduce)')
 let last=-1000,start=performance.now(),focus=0,amplitude=0,previous='',first=true
 const face=chat.querySelector('.bm-face')
 function move(){
   const open=chat.open
   ;(open?face:host).append(canvas)
   renderer.setSize(open?256:360,open?256:432,false)
   Object.assign(cam,open?{left:-1.02,right:1.02,top:2.56,bottom:.52}:{left:-2.1,right:2.1,top:2.6,bottom:-2.44})
   cam.updateProjectionMatrix()
   previous=''
 }
 move()
 new MutationObserver(move).observe(chat,{attributes:true,attributeFilter:['open']})
 host.addEventListener('pointerenter',()=>start=performance.now())
 canvas.addEventListener('webglcontextlost',()=>{renderer.setAnimationLoop(null);canvas.remove()})
 function tick(now){
   const mode=state.mode,quiet=calm.matches||document.documentElement.classList.contains('calm')
   if(document.hidden||(!first&&mode===previous&&(quiet||now-last<(mode==='idle'&&now-start>2400?105:50))))return
   previous=mode;last=now
   const t=quiet?0:now/1000,age=(now-start)/1000
   const talk=mode==='speaking',listen=mode==='listening',thinking=mode==='thinking'
   amplitude+=((talk?state.level():0)-amplitude)*.65
   const a=quiet?0:amplitude
   const wave=quiet||age>2.25||chat.open?0:Math.sin(Math.PI*age/2.25)**2
   focus+=((listen?1:0)-focus)*.25
   rig.root.rotation.y=(chat.open?0:-.24)+.09*Math.sin(t*1.8)
   rig.root.position.y=2.2*Math.sin(t*2.6)
   rig.head.scale.setScalar(chat.open?1.35:1.55)
   rig.head.rotation.set(.06*Math.sin(t*2.7)+.14*a,.15*Math.sin(t*1.5),-.19*focus+.065*Math.sin(t*2)+.1*a)
   rig.arms[0].rotation.z=-.16-wave*1.32-.22*a
   rig.elbows[0].rotation.z=-wave*(1.36+.36*Math.sin(t*13))
   rig.arms[1].rotation.z=.14+.24*focus+.07*Math.sin(t*2)
   rig.elbows[1].rotation.x=-.1-.85*a-.8*focus
   rig.eyes.forEach(o=>o.scale.y=1-.83*Math.pow(Math.max(0,Math.sin(t*1.42)),140))
   rig.vents.forEach((v,i)=>{v.scale.x=1-.55*a*Math.abs(Math.cos(i+t*7));v.material.emissive.setRGB(a,.28*a,.015*a)})
   rig.materials.C.emissiveIntensity=thinking?1+Math.sin(t*6):.65+2*a
   renderer.render(scene,cam)
   first=false
 }
 renderer.setAnimationLoop(tick)
}
