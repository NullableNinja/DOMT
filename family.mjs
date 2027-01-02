// The grown-up's account: one email address, one household, every player on every device.
//
// Signing in is a code by email, through Supabase Auth, with plain requests. The code goes back to the same page
// that asked for it, so there is no link to open, no redirect and nothing for PKCE to protect.
// A player who is in the account syncs by the same rules as a save code (cloud.mjs). Only the address differs.
//
// Kept on the device in unfolded-family-v1: the two tokens, the id of the account, a shortened address to show,
// links {player here: player in the account}, and who stays out. Nothing of it is in a save.
import {SITE,call,heads,issue,talk} from './online.mjs';
import {createSync} from './cloud.mjs';
import {createVault} from './safekeep.mjs';
import {encodeSave} from './transfer.mjs';
import {keyOf,makeId} from './people.mjs';
import {createAges} from './family-ages.mjs';

// Off until cloud/0004-accounts.sql is applied and mail is set up, see docs/profiles.md. Then set this to true.
export const ACCOUNTS=false;
export const BOOK='unfolded-family-v1';
const ID=/^[a-z0-9]{8}$/,EARLY=90000;
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const words=(x,n=4096)=>typeof x==='string'&&x.length<=n?x:'';
const ids=x=>Array.isArray(x)?x.filter(v=>typeof v==='string'&&(v==='first'||ID.test(v))).slice(0,60):[];
const pairs=x=>Object.fromEntries(Object.entries(plain(x)?x:{}).filter(([a,b])=>(a==='first'||ID.test(a))&&typeof b==='string'&&ID.test(b)).slice(0,60));
export const cleanMail=text=>{const s=String(text??'').trim();return /^[^\s@<>"]{1,64}@[^\s@<>"]+\.[^\s@<>".]{2,}$/.test(s)&&s.length<=254?s:''};
export const cleanPin=text=>{const s=String(text??'').replace(/\D/g,'');return s.length>=6&&s.length<=8?s:''};
// Enough for a grown-up to know it again, too little for anybody else.
export const shortMail=mail=>{const [a,b]=mail.split('@');return a.slice(0,1)+'•••@'+b};

export async function knock(path,body,token,method='POST'){
 let r;
 try{r=await fetch(SITE+'auth/v1/'+path,{method,headers:heads(token),body:JSON.stringify(body||{}),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)})}catch{throw issue('offline')}
 const data=await r.json().catch(()=>null);
 // Only a plain no is a no. A paused project or a wrong turn on the way is not.
 if(!r.ok)throw Object.assign(issue(r.status===429?'busy':[400,401,403,422].includes(r.status)?'refused':'offline',r.status),{why:words(data?.error_code||data?.code,60)});
 return data
}

export function createFamily({people,build,storage,knocking=knock,send=call,now=Date.now,locks=globalThis.navigator?.locks,drop=()=>{},ages=createAges({storage,people})}){
 storage??=globalThis.localStorage;
 function read(){
  let d;try{d=JSON.parse(storage.getItem(BOOK))}catch{}
  if(!plain(d))d={};
  return {v:1,user:words(d.user,60),mail:words(d.mail,300),access:words(d.access,9000),refresh:words(d.refresh),until:Number.isSafeInteger(d.until)?d.until:0,
   names:d.names===true,set:d.set===true,links:pairs(d.links),was:pairs(d.was),off:ids(d.off),skip:ids(d.skip),dirty:ids(d.dirty)}
 }
 const keep=d=>{try{storage.setItem(BOOK,JSON.stringify(d));return true}catch{return false}};
 const change=f=>{const d=read();f(d);if(!keep(d))throw issue('local')};
 const slotOf=local=>keyOf(local)+'-sync-v1';
 const without=(list,x)=>list.filter(v=>v!==x);
 let list=null,looking=Promise.resolve();
 function session(d,s,mail){
  if(!plain(s)||!words(s.access_token,9000)||!words(s.refresh_token)||!words(s.user?.id,60))throw issue('offline');
  // Another account on this device: who is who starts over.
  if(d.user!==s.user.id){for(const l of Object.keys(d.links))loosen(l);list=null}
  if(d.user!==s.user.id)Object.assign(d,{set:false,links:{},was:{},off:[],skip:[],dirty:[],names:false});
  Object.assign(d,{user:s.user.id,access:s.access_token,refresh:s.refresh_token,until:now()+(Number(s.expires_in)>0?Number(s.expires_in):3600)*1000});
  if(mail)d.mail=shortMail(mail)
 }
 // Ends the link to the cloud a player had, with a code or an account. `drop` is for whoever plays on this page.
 const loosen=local=>{if(local===people.on)drop();try{storage.removeItem(slotOf(local))}catch{}};
 // A refresh token works once. Two tabs must not use the same one, so they take turns and look again first.
 const turns=f=>locks?locks.request(BOOK,f):f();
 async function token(stale=''){
  const fine=d=>d.access&&d.access!==stale&&d.until-now()>EARLY;
  let d=read();
  if(!d.refresh)throw issue('login');
  if(fine(d))return d.access;
  return turns(async()=>{
   d=read();
   if(!d.refresh)throw issue('login');
   if(fine(d))return d.access;
   const used=d.refresh;
   let s;
   try{s=await knocking('token?grant_type=refresh_token',{refresh_token:used})}
   catch(e){
    if(e.code!=='refused')throw issue('offline');
    change(x=>{if(x.refresh===used)x.access=x.refresh=''});
    throw issue('login')
   }
   change(x=>{if(x.refresh===used)session(x,s)});
   return s.access_token
  })
 }
 async function ask(name,body={}){
  let t=await token(),r;
  const go=()=>send(name,body,{headers:heads(t)});
  try{r=await go()}catch(e){if(e.status!==401)throw e;t=await token(t);r=await go()}
  // The account is gone, deleted on another device.
  if(r?.error==='login'){change(d=>{d.access=d.refresh=''});throw issue('login')}
  return r
 }
 const sure=async(name,body)=>{const r=await ask(name,body);if(r?.error||!r)throw issue({full:'full',missing:'missing',left:'missing',fresh:'fresh'}[r?.error]||'offline');return r};
 const exchangeFor=local=>talk(async()=>{
  const d=read(),person=d.links[local];
  if(!person)throw issue('account');
  return {mine:'family:'+d.user+':'+person,load:(revision,known)=>ask('domt_family_load',{p_person:person,p_revision:revision,p_known:known}),store:(base,text)=>ask('domt_family_store',{p_person:person,p_base:base,p_save:text})}
 });
 const game=local=>{try{return JSON.parse(storage.getItem(keyOf(local)))}catch{return null}};
 const bare=local=>{try{return storage.getItem(keyOf(local))===null&&storage.getItem(keyOf(local)+'-recovery')===null}catch{return false}};
 // Somebody who has not finished a level has nothing to keep or to lose.
 const fresh=s=>!s||s.highest===1&&!Object.keys(s.stars||{}).length;
 const unlinked=d=>people.list.filter(p=>!d.links[p.id]&&!d.off.includes(p.id)&&!fresh(game(p.id)));
 // The game of somebody who is not playing on this page. What needs a question waits until they do.
 async function carry(local){
  if(local===people.on||storage.getItem(slotOf(local)))return;
  const empty=bare(local),vault=createVault(keyOf(local),build,storage);
  if(empty)vault.load();
  const sync=createSync({key:keyOf(local),storage,request:exchangeFor(local),available:()=>true,safeToApply:()=>false,notify(){},
   snapshot:()=>empty?'{}':encodeSave(game(local)),replace:s=>empty&&bare(local)&&vault.replace(s)});
  await sync.run('inspect');
  const v=sync.view();
  if(v.stage!=='compare'||!v.head)return;
  if(empty&&v.head.save)await sync.run('pull');else if(!empty&&!v.head.save)await sync.run('push')
 }
 const tell=(local,person)=>{
  const p=people.list.find(p=>p.id===local),d=read();
  return p?sure('domt_family_person',{p_person:person,p_face:p.face,p_name:d.names&&p.name||null}):null
 };
 async function enroll(local){
  const d=read(),person=ID.test(local)&&!Object.values(d.links).includes(local)?local:makeId();
  await tell(local,person);
  loosen(local);
  change(d=>{d.links[local]=person;delete d.was[local];d.off=without(d.off,local);d.skip=without(d.skip,person)})
 }
 function join(local,person){
  loosen(local);
  change(d=>{d.links[local]=person;delete d.was[local];d.off=without(d.off,local);d.skip=without(d.skip,person)})
 }
 async function load(){
  const r=await sure('domt_family');
  if(!Array.isArray(r.people))throw issue('offline');
  list=r.people.filter(p=>plain(p)&&ID.test(p.id)).map(p=>({id:p.id,face:Number.isSafeInteger(p.face)?p.face:0,name:words(p.name,40),gone:Number.isSafeInteger(p.gone)?p.gone:0,highest:Number.isSafeInteger(p.highest)?p.highest:0}));
  change(d=>{d.names=r.names===true});
  return list
 }
 // Makes the device and the account agree on who there is. Never takes a game off the device.
 async function settle(){
  const there=await load();
  for(const [local,person] of Object.entries(read().links)){
   const s=there.find(p=>p.id===person&&!p.gone),p=people.list.find(p=>p.id===local);
   if(!s){loosen(local);change(d=>{delete d.links[local];if(people.knows(local)){d.was[local]=person;d.off.push(local)}});continue}
   // Removed here for good: does not come back by itself.
   if(!people.knows(local)){change(d=>{delete d.links[local];d.skip.push(person)});continue}
   if(!p)continue;
   if(read().dirty.includes(local)){await tell(local,person);change(d=>{d.dirty=without(d.dirty,local)})}
   else{
    const face=s.face!==p.face&&people.faceFree(s.face,local)?s.face:p.face,name=s.name||p.name;
    if(face!==p.face||name!==p.name)people.edit(local,{face,name})
   }
  }
  if(!read().set)return;
  for(const s of there.filter(p=>!p.gone)){
   const d=read();
   if(Object.values(d.links).includes(s.id)||d.skip.includes(s.id))continue;
   const before=Object.keys(d.was).find(l=>d.was[l]===s.id&&people.knows(l)),only=people.list,empty=only.length===1&&!d.links[only[0].id]&&!d.off.includes(only[0].id)&&fresh(game(only[0].id))?only[0]:null;
   if(before)join(before,s.id);
   else if(empty){join(empty.id,s.id);people.edit(empty.id,{face:people.faceFree(s.face,empty.id)?s.face:empty.face,name:s.name||empty.name})}
   else{const local=people.adopt(s);if(local)join(local,s.id)}
  }
  for(const p of unlinked(read()).filter(p=>ages.joinsAlone(p.id))){
   if(there.filter(s=>!s.gone).length>=6)break;
   await enroll(p.id);there.push({id:read().links[p.id],gone:0})
  }
  for(const local of Object.keys(read().links))if(people.list.some(p=>p.id===local))await carry(local)
 }
 return {
  get signedIn(){return !!read().refresh},
  // Was signed in, and is not any more without having asked for it.
  get lapsed(){const d=read();return !d.refresh&&!!d.user&&!!d.mail},
  get mail(){return read().mail},
  get names(){return read().names},
  get ready(){return read().set},
  has:local=>!!read().links[local],
  exchange:exchangeFor(people.on),
  // Who still has to be asked about, and who in the account they could be.
  get open(){const d=read(),taken=Object.values(d.links);return {here:unlinked(d).map(p=>({...p,highest:game(p.id).highest,young:ages.young(p.id),waits:ages.needsYes(p.id)})),there:(list||[]).filter(p=>!p.gone&&!taken.includes(p.id))}},
  get list(){const d=read();return (list||[]).map(p=>{const local=Object.keys(d.links).find(l=>d.links[l]===p.id&&people.list.some(q=>q.id===l))||'';return {...p,local,highest:local&&game(local)?.highest||p.highest}})},
  // Players who stay on this device only.
  get out(){const d=read();return people.list.filter(p=>!d.links[p.id]&&(d.off.includes(p.id)||!fresh(game(p.id))))},
  async take(local){await load();if(list.filter(p=>!p.gone).length>=6)throw issue('full');await enroll(local);return this.look()},
  write:mail=>knocking('otp',{email:mail,create_user:!ages.onlyKnown(people.on)}),
  async enter(mail,pin){const s=await knocking('verify',{type:'email',email:mail,token:pin});change(d=>session(d,s,mail));await load()},
  // choice: {player here: 'new' | 'off' | id of a player in the account}
  async arrange(choice,names){
   await sure('domt_family_names',{p_yes:!!names});change(d=>{d.names=!!names});
   for(const p of this.open.here){
    const c=choice[p.id]||'off';
    if(c==='off')change(d=>{d.off.push(p.id)});
    else if(c!=='new'&&this.open.there.some(s=>s.id===c))join(p.id,c);
    else await enroll(p.id)
   }
   change(d=>{d.set=true});return this.look()
  },
  // At the start, after a change, and when the page of the account opens. One at a time.
  look(){return looking=looking.catch(()=>{}).then(settle)},
  async setNames(yes){
   await sure('domt_family_names',{p_yes:yes});
   change(d=>{d.names=yes;if(yes)d.dirty=[...new Set([...d.dirty,...Object.keys(d.links)])]});return this.look()
  },
  // A face or nickname was changed here. It goes out now or with the next look.
  changed(local){const d=read();if(!d.links[local])return;try{change(d=>{d.dirty=[...new Set([...d.dirty,local])]})}catch{}if(d.refresh)this.look().catch(()=>{})},
  async remove(person,back=false){await sure('domt_family_remove',{p_person:person,p_back:back});return this.look()},
  bring(person){change(d=>{d.skip=without(d.skip,person)});return this.look()},
  async signOut(){
   const d=read();
   for(const l of Object.keys(d.links))loosen(l);
   change(d=>{d.access=d.refresh=d.mail=''});list=null;
   // The device is signed out either way.
   if(d.access)await knocking('logout?scope=local',{},d.access).catch(()=>{})
  },
  async forget(person){await sure('domt_family_forget',{p_person:person});return this.look()},
  // Every device, this one too. Only the server can do that, so nothing changes here until it has said yes.
  // It may no longer know this sign-in. Then a new one is needed first, and the page asks for it.
  async signOutAll(){
   try{
    const t=await token();
    // Somebody who read a token once may have set a password, and could throw everybody out with it again and
    // again. One that nobody knows takes its place. Signing in here never uses a password.
    // If the server refuses it, the old one still works. Then nobody is told that everybody is out.
    await knocking('user',{password:'Aa1!'+Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('')},t,'PUT');
    await knocking('logout?scope=global',{},t)
   }
   catch(e){if(['refused','login'].includes(e.code)){change(d=>{d.access=d.refresh=''});throw issue('again')}throw e}
   change(d=>{d.access=''});return this.signOut()
  },
  async erase(){
   await sure('domt_family_delete');
   for(const l of Object.keys(read().links))loosen(l);
   storage.removeItem(BOOK);list=null
  },
  // For whoever plays on this page: the first meeting of this device and the account. True when it takes a person to choose.
  async greet(cloud,save){
   if(!read().links[people.on]||cloud.view().linked||cloud.view().working)return false;
   await cloud.run('inspect');
   const v=cloud.view();
   if(v.stage!=='compare'||!v.head)return false;
   if(!v.head.save){await cloud.run('push');return false}
   if(fresh(save)){await cloud.run('pull');return false}
   return true
  }
 }
}
