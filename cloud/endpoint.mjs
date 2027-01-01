// owner comes exclusively from the authenticated server adapter. The payload is
// the same validated, portable game that a player can download in Settings.
import {readSave} from '../dist/transfer.mjs';
const LIMIT=1572864;
export const json=(payload,status=200)=>Response.json(payload,{status,headers:{
 'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','Vary':'Cookie, Origin'
}});
async function body(req){
 if(Number(req.headers.get('Content-Length'))>LIMIT)throw new RangeError();
 const reader=req.body?.getReader();
 if(!reader)throw new SyntaxError();
 const blocks=[];let size=0;
 for(;;){
  const {value,done}=await reader.read();
  if(done)break;
  size+=value.byteLength;
  if(size>LIMIT){await reader.cancel();throw new RangeError()}
  blocks.push(value)
 }
 return JSON.parse(await new Blob(blocks).text())
}
export async function handleCloud(request,db,userId){
 if(!userId)return json({error:'sign-in'},401);
 const url=new URL(request.url);
 if(!db)return json({error:'offline'},503);
 try{
  if(request.method==='GET'){
   const requested=url.searchParams.get('revision');
   if(requested!=null&&!/^[1-9]\d{0,14}$/.test(requested))return json({error:'revision'},400);
   const columns='SELECT revision,saved_at,payload FROM cloud_saves WHERE owner=?';
   const row=await (requested?db.prepare(columns+' AND revision=?').bind(userId,Number(requested)):
    db.prepare(columns+' ORDER BY revision DESC LIMIT 1').bind(userId)).first();
   if(!row)return requested?json({error:'missing'},404):json({revision:0,savedAt:null,save:null});
   return json({revision:row.revision,savedAt:row.saved_at,save:JSON.parse(row.payload)});
  }
  if(request.method!=='PUT')return json({error:'method'},405);
  if(request.headers.get('Origin')!==url.origin||request.headers.get('X-DOMT')!=='1')return json({error:'origin'},403);
  if(request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')return json({error:'type'},415);
  let submission;
  try{submission=await body(request)}catch(e){return json({error:'body'},e instanceof RangeError?413:400)}
  const {base,save}=submission??{};
  if(!Number.isSafeInteger(base)||base<0||base>=Number.MAX_SAFE_INTEGER||!save||Object.keys(submission).some(k=>!['base','save'].includes(k)))return json({error:'invalid'},400);
  const payload=JSON.stringify(save);
  try{await readSave(new Blob([payload]))}catch{return json({error:'invalid'},400)}
  const savedAt=Date.now(),revision=base+1;
  // Both statements execute in a single transaction. A stale writer cannot
  // insert or prune another device's current or two previous checkpoints.
  const [write]=await db.batch([
   db.prepare('INSERT INTO cloud_saves(owner,revision,saved_at,payload) SELECT ?,?,?,? WHERE ?=(SELECT COALESCE(MAX(revision),0) FROM cloud_saves WHERE owner=?)')
    .bind(userId,revision,savedAt,payload,base,userId),
   db.prepare('DELETE FROM cloud_saves WHERE owner=? AND revision <= (SELECT MAX(revision)-3 FROM cloud_saves WHERE owner=?)').bind(userId,userId)
  ]);
  return write.meta.changes===1?json({revision,savedAt}):json({error:'changed'},409)
 }catch{return json({error:'unavailable'},503)}
}
