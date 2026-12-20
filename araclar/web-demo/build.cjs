const fs=require('fs'),path=require('path'),esbuild=require('esbuild')
const root='../../okul',dest='./build'
fs.mkdirSync(dest,{recursive:true})
const db=require(root+'/seed').buildSeedData()
fs.writeFileSync('examples.json',JSON.stringify(db))
esbuild.build({entryPoints:['entry.js'],bundle:true,minify:true,platform:'browser',outfile:dest+'/denk-demo.js',define:{__dirname:'"/demo"', 'process.env':'{}'},banner:{js:'(()=>{const Buffer=window.DenkBuffer;'},footer:{js:'})();'},plugins:[{name:'browser',setup(b){
 b.onResolve({filter:/^(node:)?(path|fs|os|http|https|crypto|child_process|sqlite)$/},({path:p})=>({path:p.endsWith('path')?require.resolve('path-browserify'):path.resolve('shim.js')}))
 b.onLoad({filter:/okul\/.*\.js$/},({path:p})=>{
 let s=fs.readFileSync(p,'utf8').replaceAll('fetch(', 'offlineOnly(').replace('provider = fetch','provider = offlineOnly')
 s='const offlineOnly=()=>Promise.reject(new Error("Offline demo"));\n'+s
 if(p.endsWith('/server.js'))s=s.replace('module.exports = {handler,','module.exports = {db,sessions,presence,handler,').replace('}, 60 * 1000).unref();','}, 60 * 1000);').replace(/function saveSoon\(\)[\s\S]*?\n}/,'function saveSoon(){saveDb()}').replace('function lanUrls() {','function lanUrls() { return [location.origin];')
 if(p.endsWith('/reports.js'))s=s.replace("require('http').get(","require('http').getHttp(")
 return {contents:s,loader:'js'}
 })
}}]}).catch(()=>process.exitCode=1)
