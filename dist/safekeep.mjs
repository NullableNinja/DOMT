// Browser recovery only. The primary key and its exact JSON format stay unchanged.
// This module never opens an uploaded file. File imports, including the old
// portable "-backup" slot, must go through readSave before a confirmed replace.
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const decode=raw=>{try{return JSON.parse(raw)}catch{return null}};
const level=s=>s?.highest??0;
function local(s){
 if(!plain(s)||!uint(s.highest)||s.highest<1||s.highest>100000001)return false;
 if(s.version!=null&&![1,2].includes(s.version))return false;
 if(s.coins!=null&&!uint(s.coins))return false;
 for(const k of ['settings','stars','stats','companions','boosts','extras','paydays','stamps'])
  if(k in s&&!plain(s[k]))return false;
 if(s.day!=null&&(!plain(s.day)||(s.day.bonus!=null&&typeof s.day.bonus!=='string')))return false;
 if(s.stars&&Object.entries(s.stars).some(([key,v])=>!/^\d+$/.test(key)||!uint(v)||v>3))return false;
 // A portable transcript is not a playable local Payday board.
 for(const k of ['journey','challenge','replay','trial','bonus','payday','rush','jam','overtime','perfect']){
  const b=s[k];if(b==null)continue;
  if(!plain(b)||!Array.isArray(b.tiles)||!Array.isArray(b.mask)||b.tiles.length!==b.mask.length||
    b.n*b.n!==b.tiles.length||!Array.isArray(b.obstacles)||!Array.isArray(b.goals))return false;
 }
 return true;
}
function newer(a,b){
 const parts=x=>String(x).match(/\d+/g)?.map(Number)||[];
 const A=parts(a),B=parts(b);
 for(let i=0;i<Math.max(A.length,B.length);i++)
  if((A[i]||0)!==(B[i]||0))return (A[i]||0)>(B[i]||0);
 return false;
}
const blocked='Browser storage is unavailable. Export a save before closing.';
const stale='Another tab or newer version changed this save. Reload to continue.';
const damaged='The stored save is unreadable. It was kept intact. Review recovery copies or import a backup.';
const pressure='Storage is full. Your previous save was kept. Export a save before leaving.';
const reason=e=>e?.name==='QuotaExceededError'||e?.code===22||/quota|storage full/i.test(e?.message)?pressure:blocked;
const labels={pre:'Before restore or reset',upgrade:'Before update',prior:'Previous level',best:'Highest level',recent:'Recovery checkpoint',foreign:'Other browser session'};
const capture=raw=>({raw,time:Date.now()});
function usable(entry){
 if(typeof entry?.raw!=='string')return null;
 const s=decode(entry.raw);return local(s)?s:null;
}
function parseLedger(text){
 const root=decode(text);
 if(!plain(root)||root.kind!==1||!uint(root.serial)||typeof root.build!=='string')return null;
 const out={kind:1,serial:root.serial,build:root.build,replaced:!!root.replaced};
 for(const k of Object.keys(labels))if(usable(root[k]))out[k]=root[k];
 if(typeof root.broken==='string')out.broken=root.broken;
 return out;
}
export function createVault(key,build,storage){
 build=String(build);
 const ledgerKey=key+'-recovery',legacyKey=key+'-backup';
 let raw,ledgerText,current,book,loaded=false,broken=false,menu=[];
 const api={load,store:s=>save(s,false),replace:s=>save(s,true),copies,read,problem:'',message:'',stale:false};
 function fail(message){
  api.problem=message;
  if(message===stale)api.stale=true;
  return false;
 }
 function unchanged(){
  return storage.getItem(key)===raw&&storage.getItem(ledgerKey)===ledgerText;
 }
 function commit(next,text){
  // Commit the recovery ledger first. If a write fails, the old primary
  // is still available and an interrupted write can be replayed at startup.
  if(api.stale||!unchanged())return fail(stale);
  next.serial=book.serial+1;
  const nextLedger=JSON.stringify(next);
  storage.setItem(ledgerKey,nextLedger);
  if(storage.getItem(ledgerKey)!==nextLedger||storage.getItem(key)!==raw)return fail(stale);
  try{
   if(text!==raw)storage.setItem(key,text);
  }catch(e){
   if(storage.getItem(ledgerKey)===nextLedger){
    if(ledgerText===null)storage.removeItem(ledgerKey);
    else storage.setItem(ledgerKey,ledgerText);
   }
   throw e;
  }
  if(storage.getItem(key)!==text||storage.getItem(ledgerKey)!==nextLedger)return fail(stale);
  raw=text;ledgerText=nextLedger;book=next;current=text;broken=false;api.problem='';
  return true;
 }
 function load(){
  api.stale=false;api.problem=api.message='';loaded=false;broken=false;menu=[];
  try{
   storage??=globalThis.localStorage;
   raw=storage.getItem(key);ledgerText=storage.getItem(ledgerKey);
   const priorBook=parseLedger(ledgerText);
   book=priorBook||{kind:1,build,serial:0};
   const active=decode(raw),good=local(active);
   current=good?raw:null;
   loaded=true;
   // An unknown newer schema must not be auto-repaired by an older build.
   if(plain(active)&&Number(active.version)>2){fail(stale);return null}
   if(newer(book.build,build)){fail(stale);return good?active:null}
   if(ledgerText!==null&&!priorBook){broken=true;fail(damaged);return good?active:null}
   const next={...book,build};
   // Older game tabs do not know about the recovery key. Keep their writes
   // available for manual review rather than allowing a rollback. Only the
   // current timeline is eligible for automatic recovery after a reset.
   const recent=usable(book.recent);
   let candidate=recent?book.recent:null;
   for(const k of ['best','prior','upgrade']){
    if(book.replaced&&k==='upgrade')continue;
    if(level(usable(book[k]))>level(usable(candidate)))candidate=book[k];
   }
   if(candidate&&candidate.raw!==raw){
    const externalNewer=good&&active.highest>level(usable(candidate))&&!book.replaced;
    if(!externalNewer){
     if(good)next.foreign=capture(raw);
     else if(raw!==null)next.broken=raw;
     current=candidate.raw;
    }
   }
   if(!current){
    if(raw!==null||book.serial>0){broken=true;fail(damaged)}
    return null;
   }
   const value=decode(current);
   const upgrade=!priorBook||book.build!==build;
   const repair=raw!==current;
   if(upgrade)next.upgrade=capture(current);
   if(upgrade||repair||!recent||book.recent.raw!==current||!book.best){
    next.recent=capture(current);
    if(level(usable(book.best))<value.highest)next.best=next.recent;
    try{
     if(commit(next,current)&&repair)api.message='Recovered level '+value.highest+' from a saved checkpoint.';
    }catch(e){fail(reason(e))}
   }
   return value;
  }catch(e){fail(reason(e));return null}
 }
 function save(s,explicit){
  if(!loaded||api.stale)return false;
  if(broken&&!explicit)return fail(damaged);
  try{
   if(!unchanged())return fail(stale);
   if(!local(s))return fail('Could not verify the current game. The previous save is intact.');
   const text=JSON.stringify(s),old=decode(current);
   if(!explicit&&level(s)<level(old))return fail('An earlier level cannot overwrite your save. Review recovery copies first.');
   if(!explicit&&text===raw&&book.recent?.raw===raw&&book.build===build){
    api.problem='';return true
   }
   const next={...book,build,recent:capture(text)};
   if(book.build!==build||!book.serial)next.upgrade=current?capture(current):undefined;
   if(explicit){
    if(current)next.pre=capture(current);
    if(broken&&raw!==null)next.broken=raw;
    delete next.prior;
    next.best=next.recent;next.replaced=true;
   }else if(!book.best||s.highest>level(usable(book.best))){
    if(old&&old.highest<s.highest)next.prior=capture(current);
    next.best=next.recent;
   }
   return commit(next,text);
  }catch(e){return fail(reason(e))}
 }
 function copies(){
  menu=[];
  if(!loaded)return [];
  try{
   for(const [k,label] of Object.entries(labels)){
    const entry=book[k],s=usable(entry);
    if(!s||menu.some(v=>v.raw===entry.raw))continue;
    if(k!=='upgrade'&&entry.raw===raw)continue;
    menu.push({label,highest:s.highest,coins:s.coins??0,time:entry.time,raw:entry.raw,portable:false});
   }
   const old=storage.getItem(legacyKey),s=decode(old);
   if(plain(s)&&uint(s.highest)&&s.highest>0)
    menu.push({label:'Previous imported save',highest:s.highest,coins:uint(s.coins)?s.coins:0,raw:old,portable:true});
  }catch(e){fail(reason(e))}
  return menu.map(({raw,...entry},index)=>({...entry,index}));
 }
 function read(index){
  if(!menu.length)copies();
  return uint(index)&&menu[index]?decode(menu[index].raw):null;
 }
 return api;
}
