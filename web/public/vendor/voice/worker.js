// Denk, 2026-12-20. GPL-3.0, see COPYING.txt and SOURCE.txt.
import create from './espeak-ng.js'
const engine=create().then(m=>new m.eSpeakNGWorker())
self.onmessage=async ({data:{text,id,lang,rate,neural}})=>{
  try{
    const voice=await engine
    if(!['tr','ar','en','de','fr','ku'].includes(lang)||voice.set_voice(lang,'')!==0)throw Error()
    if(neural&&lang==='tr'){
      const {read}=await import('./neural/synth.js')
      const samples=await read(voice,text,rate)
      self.postMessage({id,samples,hz:22050},[samples.buffer])
      return
    }
    voice.set_rate(Math.round(150*rate))
    const pieces=[]
    let length=0
    voice.synthesize(text.replace(/[<>[\]]/g,' '),pcm=>{
      pieces.push(pcm)
      length+=pcm.length
      return false
    })
    if(!length)throw Error()
    const samples=new Float32Array(length)
    let pos=0
    for(const part of pieces)for(const x of part)samples[pos++]=x/32768
    self.postMessage({id,samples,hz:voice.get_samplerate()},[samples.buffer])
  }catch(err){self.postMessage({id,error:err?.message||true})}
}
