// The public game's online services: cloud saves and anonymous totals. tally.mjs adds the daily counters.
// A save belongs to a random code the player keeps. There is no account, name or
// email. The server stores a hash of the code, so it cannot be read back.
// Level totals carry a level number and a result, never an id for the player.
export const VERSION='2.6.1';
export const HOME='nullableninja.github.io';
const SERVER='https://llpsoqhtkdtiefkudgvf.supabase.co/rest/v1/rpc/';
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

const issue=code=>Object.assign(new Error('Sync unavailable'),{code});
export async function call(name,body,extra={}){
 const result=await fetch(SERVER+name,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body),
  credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000),...extra});
 if(!result.ok)throw issue(result.status===413?'large':'offline');
 return result.json()
}
const counting=n=>Number.isSafeInteger(n)&&n>0;
// Speaks the same language as exchange() in cloud.mjs, so the sync rules are shared.
export function codeExchange(getCode,send=call){
 let held=null;
 return async({account,revision,base,save})=>{
  const code=getCode();
  if(!code)throw issue('login');
  const mine=await accountOf(code);
  if(account&&account!==mine)throw issue('account');
  const known=!save&&!revision&&held?.account===mine?held.revision:null;
  const data=save?await send('domt_store',{p_code:code,p_base:base,p_save:JSON.stringify(save)}):
   await send('domt_load',{p_code:code,p_revision:revision||null,p_known:known});
  if(data?.error)throw issue({changed:'changed',missing:'missing',large:'large',invalid:'invalid'}[data.error]||'offline');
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

export function createStats({key,storage=globalThis.localStorage,send=call,version=VERSION,quiet=false}){
 const slot=key+'-stats-v1';
 let data={on:!quiet,at:{},queue:[]},sending=false;
 try{
  const old=JSON.parse(storage.getItem(slot));
  if(old&&typeof old==='object')data={on:typeof old.on==='boolean'?old.on:!quiet,at:old.at&&typeof old.at==='object'?old.at:{},queue:Array.isArray(old.queue)?old.queue.slice(-120):[]}
 }catch{}
 const keep=()=>{try{storage.setItem(slot,JSON.stringify(data))}catch{}};
 const push=e=>{data.queue.push(e);data.queue=data.queue.slice(-120)};
 // `name` is the level, or the day for the daily puzzle. Tries start again when it changes.
 function move(mode,name,before,after,result){
  if(!data.on||!['journey','challenge'].includes(mode))return;
  let at=data.at[mode];
  if(!before.turn&&after.turn===1){
   at=at?.name===name?{name,tries:Math.min(999,at.tries+1),open:true}:{name,tries:1,open:true};
   data.at[mode]=at;push({m:mode,l:after.level,e:'start',first:at.tries===1?1:0});keep()
  }
  // A board begun before this release has no start to match, so leave it out.
  if(after.status==='playing'||at?.name!==name||!at.open)return;
  push(after.status==='won'?{m:mode,l:after.level,e:'win',tries:at.tries,left:result.left,given:after.initialMoves,stars:result.stars,bought:after.boughtMoves?1:0}:{m:mode,l:after.level,e:'loss'});
  if(after.status==='won')at.open=false;
  keep()
 }
 async function flush(least=1,leaving=false){
  if(!data.on||sending||data.queue.length<least)return;
  sending=true;
  const batch=data.queue.slice(0,50);
  try{
   const done=await send('domt_count',{p_version:version,p_events:batch},leaving?{keepalive:true}:{});
   if(done?.ok||done?.error==='invalid'){data.queue=data.queue.slice(batch.length);keep()}
  }catch{}finally{sending=false}
 }
 return {
  move,flush,
  get on(){return data.on},
  set(on){data.on=!!on;if(!on){data.queue=[];data.at={}}keep()}
 }
}
