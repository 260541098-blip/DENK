import * as T from '/vendor/three/three.module.js'
import {buildSimsek,defaults,profileKey} from './model.js'

export function mount(host,chat,state){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
 const scene=new T.Scene(),pivot=new T.Group(),base=new T.Group()
 scene.add(pivot)
 pivot.add(base)
 base.rotation.x=-Math.PI/2
 const settings={...defaults}
 try{Object.assign(settings,JSON.parse(localStorage.getItem(profileKey)||'{}'))}catch{}
 const rig=buildSimsek(scene,pivot,base,settings,state)
 rig.apply()
 const cam=new T.OrthographicCamera(-3,3,3,-3,.1,100)
 cam.position.z=14
 const canvas=renderer.domElement,face=chat.querySelector('.bm-face')
 canvas.setAttribute('aria-hidden','true')
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 let last=0,elapsed=0,paused=false
 function move(){
   const open=chat.open
   ;(open?face:host).append(canvas)
   renderer.setSize(open?256:360,open?256:432,false)
   Object.assign(cam,open?{left:-2.22,right:2.22,top:3.05,bottom:-1.39}:{left:-2.76,right:2.44,top:3.24,bottom:-3})
   cam.updateProjectionMatrix()
   paused=false
 }
 move()
 new MutationObserver(move).observe(chat,{attributes:true,attributeFilter:['open']})
 canvas.addEventListener('webglcontextlost',()=>{renderer.setAnimationLoop(null);canvas.remove()})
 renderer.setAnimationLoop(now=>{
   const quiet=calm.matches||document.documentElement.classList.contains('calm')
   if(document.hidden||(quiet&&paused)||now-last<40)return
   if(!quiet)elapsed=(elapsed+Math.min(100,now-last)*settings.rate)%4000
   last=now
   paused=quiet
   rig.pose(quiet?0:elapsed/4000,!quiet,.09,0)
   renderer.render(scene,cam)
 })
}
