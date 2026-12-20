'use strict'
const {execFile}=require('node:child_process')
const path=require('node:path')
let working=false
module.exports=async function listen(req,res,sendJson){
 const fail=status=>sendJson(res,status,{error:'speech'})
 if(working)return fail(429)
 if(req.headers['content-type']!=='application/octet-stream')return fail(415)
 const chunks=[]
 let length=0
 for await(const data of req){
   length+=data.length
   if(length>32_000*25)return fail(413)
   chunks.push(data)
 }
 if(length<3200||length%2)return fail(400)
 if(working)return fail(429)
 working=true
 const folder=path.join(__dirname,'../tts')
 const child=execFile(process.env.DENK_PYTHON||path.join(folder,'.venv/bin/python'),[path.join(folder,'listen.py')],{timeout:20000},(error,out)=>{
   working=false
   if(res.destroyed)return
   if(error)return fail(503)
   sendJson(res,200,{text:out.trim()})
 })
 child.stdin.on('error',()=>{})
 child.stdin.end(Buffer.concat(chunks))
}
