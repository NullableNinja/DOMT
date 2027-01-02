// The public game's online services: cloud saves and anonymous totals. tally.mjs adds the daily counters.
// A save belongs to a random code the player keeps. There is no account, name or
// email. The server stores a hash of the code, so it cannot be read back.
// Level totals carry a level number and a result, never an id for the player.
export const VERSION='2.9.4';
export const HOME='nullableninja.github.io';
export const SITE='https://llpsoqhtkdtiefkudgvf.supabase.co/';
const SERVER=SITE+'rest/v1/rpc/';
// Safe to publish. It can only call the functions in cloud/public-schema.sql and cloud/0002-counters.sql.
const KEY='sb_publishable_rVPg3g43ZCC894y_8BZemg_vxVauFts';

// No I, L, O or U: nothing to misread when copying a code by hand.
const LETTERS='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export function makeCode(){
 return Array.from(crypto.getRandomValues(new Uint8Array(20)),n=>LETTERS[n&31]).join('')
}
export function cleanCode(text){
 const code=String(text??'').toUpperCase().replace(/^\s*DOMT\b/,'').replace(/[^0-9A-Z]/g,'').replace(/[IL]/g,'1').replace(/O/g,'0');
 return /^[0-9A-HJKMNP-TV-Z]{20}$/.test(code)?code:null
}
export const showCode=code=>code.match(/.{5}/g).join('-');
const accountOf=async code=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('account:'+code))),v=>v.toString(16).padStart(2,'0')).join('');

// `token` is the grown-up's, see family.mjs. Without one the server sees nobody.
export const heads=token=>({apikey:KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})});
export const issue=(code,status)=>Object.assign(new Error('Sync unavailable'),{code,status});
export async function call(name,body,extra={}){
 const result=await fetch(SERVER+name,{method:'POST',headers:heads(),body:JSON.stringify(body),
  credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000),...extra});
 if(!result.ok)throw issue(result.status===413?'large':'offline',result.status);
 return result.json()
}
const counting=n=>Number.isSafeInteger(n)&&n>0;
// Speaks the same language as exchange() in cloud.mjs, so the sync rules are shared. `open` says whose
// save it is and how to reach it: {mine, load(revision, known), store(base, text)}.
export function talk(open){
 let held=null;
 return async({account,revision,base,save})=>{
  const {mine,load,store}=await open();
  if(account&&account!==mine)throw issue('account');
  const known=!save&&!revision&&held?.account===mine?held.revision:null;
  const data=save?await store(base,JSON.stringify(save)):await load(revision||null,known);
  if(data?.error)throw issue({changed:'changed',missing:'missing',large:'large',invalid:'invalid',login:'login',left:'account'}[data.error]||'offline');
  if(!data||!counting(data.revision)&&data.revision!==0||data.revision&&!counting(data.savedAt))throw issue('invalid');
  if(save&&data.revision!==base+1||revision&&data.revision!==revision)throw issue('changed');
  if(data.same&&data.revision!==known)throw issue('invalid');
  const record={revision:data.revision,savedAt:data.savedAt,account:mine};
  if(save){held={account:mine,revision:data.revision,save:structuredClone(save)};return record}
  const copy=data.same?structuredClone(held.save):data.save;
  if(!revision)held=data.revision?{account:mine,revision:data.revision,save:structuredClone(copy)}:null;
  return {...record,save:copy??null}
 }
}
export const codeExchange=(getCode,send=call)=>talk(async()=>{
 const code=getCode();
 if(!code)throw issue('login');
 return {mine:await accountOf(code),load:(revision,known)=>send('domt_load',{p_code:code,p_revision:revision,p_known:known}),store:(base,text)=>send('domt_store',{p_code:code,p_base:base,p_save:text})}
});
export async function eraseCode(code,send=call){
 const done=await send('domt_erase',{p_code:code});
 if(!done?.ok)throw issue('offline')
}

// The code lives beside the save, never inside it, so an exported save is safe to share.
export function codeStore(key,storage=globalThis.localStorage){
 const slot=key+'-code-v1',prompt=key+'-safe-v1';
 const read=k=>{try{return storage.getItem(k)}catch{return null}};
 return {
  get:()=>cleanCode(read(slot)||''),
  set(code){try{storage.setItem(slot,code);return storage.getItem(slot)===code}catch{return false}},
  clear(){try{storage.removeItem(slot)}catch{}},
  get asked(){return read(prompt)==='1'},
  ask(){try{storage.setItem(prompt,'1')}catch{}}
 }
}

// Totals go out every few finished levels and whenever the player looks away, because many people
// never go back to the map. The server keeps no receipt for these, so a batch leaves the disk
// before it is sent and only comes back if the server plainly refused it. A lost answer can
// leave a result out. It can never count one twice.
// `may` says whether this player may be counted at all, see age.mjs. Until then nothing is noted or sent.
const ENOUGH=4,BATCH=50,LIMIT=120,HOURLY=20,RETRY=10*60000;
const refused=e=>e?.status>=400&&![408,502,504].includes(e.status)&&e.status<520;
export function createStats({key,storage=globalThis.localStorage,send=call,version=VERSION,quiet=false,may=()=>true,now=Date.now,online=()=>globalThis.navigator?.onLine!==false}){
 const slot=key+'-stats-v1';
 const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 let sending=false,sure=false,wait=0,off=false;
 // Another tab may have sent or added something, so always start from the disk.
 function read(){
  let d;try{d=JSON.parse(storage.getItem(slot))}catch{}
  if(!plain(d))d={};
  return {on:off||!may()?false:typeof d.on==='boolean'?d.on:!quiet,at:plain(d.at)?d.at:{},queue:Array.isArray(d.queue)?d.queue.filter(plain).slice(-LIMIT):[],
   hour:Number.isSafeInteger(d.hour)?d.hour:0,sent:Number.isSafeInteger(d.sent)&&d.sent>0?d.sent:0}
 }
 const keep=d=>{d.queue=d.queue.slice(-LIMIT);try{storage.setItem(slot,JSON.stringify(d));return true}catch{return false}};
 // `name` is the level, or the day for the daily puzzle. Tries start again when it changes.
 // True when enough finished levels are waiting to be worth sending.
 function move(mode,name,before,after,result){
  if(!['journey','challenge'].includes(mode)||before.turn&&after.status==='playing')return false;
  const d=read();
  if(!d.on)return false;
  let at=d.at[mode];
  if(!before.turn&&after.turn===1){
   at=at?.name===name?{name,tries:Math.min(999,at.tries+1),open:true}:{name,tries:1,open:true};
   d.at[mode]=at;d.queue.push({m:mode,l:after.level,e:'start',first:at.tries===1?1:0})
  }
  // A board begun before this release has no start to match, so leave it out.
  if(after.status!=='playing'&&at?.name===name&&at.open){
   d.queue.push(after.status==='won'?{m:mode,l:after.level,e:'win',tries:at.tries,left:result.left,given:after.initialMoves,stars:result.stars,bought:after.boughtMoves?1:0}:{m:mode,l:after.level,e:'loss'});
   if(after.status==='won')at.open=false
  }
  keep(d);
  return d.queue.filter(e=>e.e!=='start').length>=ENOUGH
 }
 async function flush(leaving=false){
  if(sending||now()<wait||!online()||!read().on||!read().queue.length)return;
  sending=true;
  let batch=[];
  try{
   // Ask something that counts nothing first, so a dead connection costs no results.
   // There is no time for that on the way out.
   if(!sure&&!leaving)await send('domt_count',{p_version:version,p_events:null});
   const d=read(),hour=Math.floor(now()/3600000);
   if(d.hour!==hour){d.hour=hour;d.sent=0}
   // The server allows 120 an hour for everyone behind one address.
   if(!d.on||!d.queue.length||d.sent>=HOURLY)return;
   batch=d.queue.splice(0,BATCH);d.sent++;
   if(!keep(d)){batch=[];return}
   // keepalive lets the request finish after the page is gone.
   const done=await send('domt_count',{p_version:version,p_events:batch},{keepalive:true});
   if(done?.error==='busy')throw issue('offline',429);
   sure=true
  }catch(e){
   sure=false;wait=now()+RETRY;
   const d=read();
   if(batch.length&&refused(e)&&d.on){d.queue.unshift(...batch);keep(d)}
  }finally{sending=false}
 }
 return {
  move,flush,
  get on(){return read().on},
  set(on){const d=read();d.on=!!on;if(!on){d.queue=[];d.at={}}off=!keep(d)&&!on}
 }
}
