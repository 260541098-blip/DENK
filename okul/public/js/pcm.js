class Capture extends AudioWorkletProcessor {
 constructor(){super();this.buf=new Float32Array(1600);this.i=0}
 process(inputs){
   const ch=inputs[0]?.[0]
   if(ch)for(const sample of ch){
     this.buf[this.i++]=sample
     if(this.i===this.buf.length){this.port.postMessage(this.buf);this.i=0}
   }
   return true
 }
}
registerProcessor('pcm-input',Capture)
