import {keepsBenefits} from './benefits.mjs';
import {keepsRewards} from './spend.mjs';
import {keepsEvents} from './events.mjs';
import {keepsCocoa} from './cocoa.mjs';
import {keepsPets} from './pets.mjs';
import {keepsFavorites} from './favorites.mjs';
import {keepsFit} from './fitout.mjs';
import {keepsCards} from './cards.mjs';
// Opt-in sync. The cloud contains portable saves only. The local journal stays on
// the phone. A fingerprint, not a second copy of the save, tracks the last sync.
import {encodeSave,readSave} from './transfer.mjs';
import {keepsShelf} from './shelved.mjs';

export async function fingerprint(text){
 const raw=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
 return Array.from(new Uint8Array(raw),v=>v.toString(16).padStart(2,'0')).join('')
}
const issue=code=>Object.assign(new Error('Sync unavailable'),{code});
const valid=n=>Number.isSafeInteger(n)&&n>0;
export async function exchange({account,revision,base,save}){
 const url=new URL('./api/cloud',location.href);
 if(revision)url.searchParams.set('revision',revision);
 const headers={'X-DOMT':'1','Accept':'application/json'};
 if(account)headers['X-DOMT-Account']=account;
 const options={headers,method:'GET',credentials:'same-origin',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)};
 if(save){
  options.method='PUT';headers['Content-Type']='application/json';
  options.body=JSON.stringify({base,save});
 }
 const result=await fetch(url,options);
 if(!result.ok)throw issue(({401:'login',403:'account',404:'missing',409:'changed',413:'large',400:'invalid'})[result.status]||'offline');
 const signed=result.headers.get('X-DOMT-Account');
 if(!signed||account&&account!==signed)throw issue('account');
 const data=await result.json();
 if(!valid(data.revision)&&data.revision!==0||data.revision&&!valid(data.savedAt))throw issue('invalid');
 if(save&&data.revision!==base+1||revision&&data.revision!==revision)throw issue('changed');
 return {...data,account:signed}
}
async function checked(record){
 if(!record.revision){
  if(record.save!==null)throw issue('invalid');
  return {...record,hash:null}
 }
 const raw=JSON.stringify(record.save);
 let local;
 try{local=await readSave(new Blob([raw]))}catch(e){throw issue(e.away?'offline':'invalid')}
 return {...record,local,hash:await fingerprint(encodeSave(local))}
}
// Another device may only have more. docs/feature-schedule.md says for every field of 3.0 why it is here or not.
export function canAdvance(a,b){
 if(b.highest<a.highest||(b.longest||0)<(a.longest||0)||(b.stats?.row||0)<(a.stats?.row||0)||!keepsBenefits(a,b)||!keepsRewards(a,b)||!keepsEvents(a,b)||!keepsPets(a,b)||!keepsCocoa(a,b)||!keepsFit(a,b)||!keepsShelf(a,b)||!keepsFavorites(a,b)||!keepsCards(a,b))return false;
 for(const key of ['stars','stamps','bests','companions','mastery','paydays','finds','medals']){
  if(Object.keys(a[key]||{}).some(k=>b[key]?.[k]==null||b[key][k]<a[key][k]))return false
 }
 for(const [floor,old] of Object.entries(a.extras?.rooms||{})){
  if([...old].some((v,k)=>v!=='0'&&(b.extras?.rooms?.[floor]?.[k]??'0')==='0'))return false
 }
 if(Object.entries(a.extras?.rivals||{}).some(([id,n])=>n>(b.extras?.rivals?.[id]??-1)))return false;
 for(const key of ['read','rooms','found','rivals','mixes']){
  if(Object.keys(a.extras?.[key]||{}).some(k=>b.extras?.[key]?.[k]==null))return false
 }
 return true
}
export function createSync({key,snapshot,available,replace,safeToApply,notify,request=exchange,storage,wait=1500,idle=()=>true}){
 const slot=key+'-sync-v1';
 let link=null,head=null,pick=null,stage='off',working=false,dirty=false,again=false,token=0,delay=null;
 const view=()=>({stage,working,linked:!!link,revision:link?.revision,time:link?.time,head,pick});
 const announce=state=>{stage=state;notify(view())};
 try{
  storage??=globalThis.localStorage;
  const l=JSON.parse(storage.getItem(slot));
  if(l&&typeof l.account==='string'&&l.account&&valid(l.revision)&&valid(l.time)&&typeof l.hash==='string'&&l.hash.length===64){
   link=l;stage='pending'
  }
 }catch{}
 function guard(id){
  if(id!==token||!available())throw issue('local');
  const disk=JSON.parse(storage.getItem(slot));
  if(link&&JSON.stringify(disk)!==JSON.stringify(link)||!link&&disk?.account)throw issue('stale')
 }
 function unlink(){
  const was=JSON.stringify(link);clearTimeout(delay);delay=null;token++;link=head=pick=null;working=dirty=again=false;
  try{if(storage.getItem(slot)===was)storage.removeItem(slot)}catch{return announce('local')}
  announce('off')
 }
 function remember(record,hash){
  const meta={account:record.account,revision:record.revision,time:record.savedAt,hash};
  try{storage.setItem(slot,JSON.stringify(meta))}catch{throw issue('local')}
  link=meta
 }
 function changed(){
  if(!link)return;
  dirty=true;
  if(working){again=true;return}
  if(['conflict','account','stale','local','large'].includes(stage))return;
  // A long wait counts from the first change, so steady play still gets saved.
  if(wait>1500&&delay){if(stage!=='pending')announce('pending');return}
  clearTimeout(delay);announce('pending');
  const go=()=>{delay=null;if(idle())run();else delay=setTimeout(go,1000)};
  delay=setTimeout(go,wait);
 }
 async function run(action='auto',revision=0){
  if(working){if(action==='auto')again=true;return}
  const manual=action!=='auto';
  if(!manual&&(!link||pick||['conflict','local','stale','account','invalid','large'].includes(stage)))return;
  clearTimeout(delay);delay=null;working=true;again=false;
  const id=++token;
  const previous=head,chosen=pick||head;
  announce('checking');
  try{
   guard(id);
   if(action==='history'){
    pick=null;
    if(!head||!valid(revision)||revision>=head.revision)throw issue('missing');
    const past=await checked(await request({account:head.account,revision}));
    guard(id);pick=past;return announce('compare')
   }
   const remote=await checked(await request({account:link?.account||previous?.account}));
   guard(id);head=remote;pick=null;
   let raw;
   try{raw=snapshot()}catch{throw issue('invalid')}
   const hash=await fingerprint(raw);
   guard(id);
   if(snapshot()!==raw)throw issue('pending');
   dirty=false;
   const same=remote.hash===hash;
   const current=link&&link.account===remote.account&&link.revision===remote.revision;
   const localChange=link&&link.hash!==hash;
   if(action==='inspect'&&!link)return announce('compare');
   if(['push','pull'].includes(action)&&(!previous||remote.revision!==previous.revision||remote.account!==previous.account))throw issue('conflict');
   if(action==='pull'||!manual&&link&&!current&&!localChange&&!same&&remote.revision>link.revision&&safeToApply()&&canAdvance(JSON.parse(raw),remote.save)){
    const record=action==='pull'?chosen:remote;
    if(!record?.local||record.account!==remote.account)throw issue('missing');
    // Historical copies stay local until the player explicitly syncs again.
    if(record.revision!==remote.revision){
     if(!replace(record.local))throw issue('local');
     unlink();return
    }
    if(!replace(record.local))throw issue('local');
    remember(record,record.hash);return announce('restored')
   }
   if(same){remember(remote,hash);return announce('synced')}
   if(!current&&action!=='push')throw issue('conflict');
   if(action==='inspect')return announce('compare');
   if(action!=='push'&&(!localChange||!remote.save||!canAdvance(remote.save,JSON.parse(raw))))throw issue('conflict');
   guard(id);
   const receipt=await request({account:remote.account,base:remote.revision,save:JSON.parse(raw)});
   guard(id);
   remember(receipt,hash);head={...receipt,hash,save:JSON.parse(raw)};
   return announce(dirty?'pending':'synced')
  }catch(e){
   if(token!==id)return;
   if(e.code==='changed'){head=null;announce('conflict')}
   else announce(typeof e.code==='string'?e.code:'offline')
  }finally{
   if(token===id){
    working=false;notify(view());
    if((again||stage==='pending')&&link&&!['conflict','account','local','stale','offline','invalid','large'].includes(stage))changed()
   }
  }
 }
 function release(){pick=null;if(link&&stage==='compare'){announce('pending');changed()}}
 return {view,run,changed,unlink,release,slot}
}
