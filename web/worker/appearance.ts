import { z } from 'zod';

// These are the four shared public samples in the role picker.
// No access to school accounts, homework or real learner identifiers.
const style = z.object({
  theme:z.number().int().min(0).max(5),
  accent:z.number().int().min(-1).max(5),
  tone:z.number().int().min(0).max(2),
  simple:z.boolean(),
  pet:z.enum(['auto','pati','pof','bilge','tosbi','buz','bal']),
  name:z.enum(['classic','forest','space','sketch','ocean','pixel']),
  paused:z.boolean(),
}).strict();
const payload = z.object({
  revision:z.number().int().nonnegative(),
  style,
}).strict();
type Profile = {revision:number;style:string;edit_key:string};

export async function appearance(req:Request,db:D1Database) {
  const reply = (v:unknown,status=200) => Response.json(v,{
    status,headers:{'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff'}
  });
  const url=new URL(req.url);
  const slot=Number(req.headers.get('x-denk-demo'));
  if(![1,2,3,4].includes(slot) || req.headers.get('sec-fetch-site')==='cross-site'
     || (req.headers.has('origin') && req.headers.get('origin')!==url.origin)) return reply({},403);
  if(req.method!=='POST' && req.method!=='PUT')return reply({},405);
  if(req.headers.get('content-type')!=='application/json')return reply({},415);
  if(Number(req.headers.get('content-length'))>1024)return reply({},413);
  const read=()=>db.prepare('SELECT revision,style,edit_key FROM demo_styles WHERE slot=?').bind(slot).first<Profile>();
  const snapshot=(row:Profile)=>({revision:row.revision,style:JSON.parse(row.style)});
  if(req.method==='POST'){
    // Enter a shared sample. The edit capability is limited to that slot,
    // kept in memory and never accepted for other profiles.
    let row=await read();
    if(!row){
      await db.prepare('INSERT OR IGNORE INTO demo_styles(slot,edit_key) VALUES (?,?)')
        .bind(slot,crypto.randomUUID()).run();
      row=await read();
    }
    if(!row)return reply({},503);
    return reply({...snapshot(row),grant:row.edit_key});
  }
  const grant=req.headers.get('x-denk-edit');
  if(!grant || grant.length!==36)return reply({},403);
  const body=payload.safeParse(await req.json().catch(()=>null));
  if(!body.success)return reply({},400);
  const {style:next,revision}=body.data;
  const result=await db.prepare('UPDATE demo_styles SET style=?, revision=revision+1 WHERE slot=? AND edit_key=? AND revision=?')
    .bind(JSON.stringify(next),slot,grant,revision).run();
  if(result.meta.changes===1)return reply({revision:revision+1,style:next});
  const current=await read();
  if(!current || current.edit_key!==grant)return reply({},403);
  return reply(snapshot(current),409);
}
