// All inference stays in this worker. Only public model assets are fetched.
import * as ort from './ort.wasm.min.mjs'
import {symbols} from './symbols.js'

async function unpack(name){
  const res=await fetch(new URL(name,import.meta.url))
  if(!res.ok||!res.body)throw Error('Voice data unavailable')
  const stream=res.body.pipeThrough(new DecompressionStream('gzip'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}
async function init(){
  ort.env.wasm.numThreads=1
  ort.env.wasm.proxy=false
  ort.env.wasm.wasmPaths=new URL('./',import.meta.url).href
  const [wasm,model]=await Promise.all([unpack('engine.bin'),unpack('tr-q8.bin')])
  ort.env.wasm.wasmBinary=wasm
  return ort.InferenceSession.create(model,{executionProviders:['wasm'],graphOptimizationLevel:'basic'})
}
const session=init()
function normalize(s){
  const units={cm:'santimetre',m:'metre',N:'newton',Pa:'paskal',W:'vat',V:'volt',dk:'dakika',g:'gram',kg:'kilogram',s:'saniye',kJ:'kilojul'}
  return s.replace(/[\u{1F300}-\u{1FAFF}✔✘⚖️•<>[\]]/gu,' ')
    .replace(/−|(?<!\w)-(?=\d)/g,' eksi ').replace(/(\d)\s*-\s*(\d)/g,'$1 eksi $2')
    .replace(/3B\b/g,'üç boyutlu').replace(/°C/g,' derece').replace(/°/g,' derece')
    .replace(/CO₂/g,' karbondioksit ').replace(/²/g,' kare ').replace(/³/g,' küp ')
    .replace(/%(\d+)/g,'yüzde $1').replace(/(\d+)%/g,'yüzde $1')
    .replace(/(\d)\s*(cm|m|N|Pa|W|V|dk|g|kg|s|kJ)\b/g,(_,n,u)=>n+' '+units[u])
    .replace(/×/g,' çarpı ').replace(/[÷/]/g,' bölü ').replace(/\+/g,' artı ').replace(/=/g,' eşittir ').replace(/≠/g,' eşit değildir ')
    .replace(/(\d*)x\b/g,'$1 iks').replace(/[·—]/g,', ').replace(/\s+/g,' ').trim()
}
export async function read(voice,text,rate){
  const model=await session
  if(voice.set_voice('tr','')!==0)throw Error('Turkish voice unavailable')
  const plain=normalize(text)
  const phonemes=voice.synthesize_and_get_phonemes(plain,()=>false)
    .replace(/_/g,'').trim().replace(/\n+/g,', ').normalize('NFD')
  if(!phonemes)throw Error('No speech')
  const ids=[1,0]
  for(const c of phonemes+(/[?!]$/.test(plain)?plain.at(-1):'.')){
    if(Object.hasOwn(symbols,c))ids.push(...symbols[c],0)
  }
  ids.push(2)
  const feeds={
    input:new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),
    input_lengths:new ort.Tensor('int64',new BigInt64Array([BigInt(ids.length)]),[1]),
    scales:new ort.Tensor('float32',Float32Array.of(.54,.98/rate,.38),[3])
  }
  const outputs=await model.run(feeds)
  const data=outputs.output.data
  let peak=0
  for(const x of data)peak=Math.max(peak,Math.abs(x))
  if(!(peak>.001))throw Error('Empty speech')
  const samples=new Float32Array(data.length+2205)
  const scale=.92/peak
  for(let i=0;i<data.length;i++)samples[i]=data[i]*scale
  outputs.output.dispose()
  return samples
}
