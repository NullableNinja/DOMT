// Two anonymous daily counters for the public game: did somebody come back, and which features
// get used. Each is one tick on a shared total for the day. Nothing sent says who ticked it.
//
// The day a player started stays on the device and only chooses the bucket. A batch carries a
// random receipt, used for that batch alone, so the server can ignore a repeat when its answer
// was lost on the way back. The next batch gets a new one.
import {VERSION,call} from './online.mjs';
export const BUCKETS=['first','day1','week','month','later'];
// 'later' also covers anyone who was playing before this counter existed.
export const bucketOf=days=>days<=0?'first':days===1?'day1':days<=7?'week':days<=30?'month':'later';
// What counts as using a feature: pressing something that opens or starts it. Practice and samples are left out.
// A new name here also needs a row in private.tally_names (cloud/0002-counters.sql and later files).
// The server skips a name it does not know and takes the rest of the batch.
const USES={
 daily:'start-daily',events:'events',clock:'punch',trips:'staff-send',
 payday:'payday',bonus:'bonus',
 shop:'shop window',hq:'hq',studio:'studio',staff:'companions',album:'album collection',story:'journal chapters shelf',
 mail:'mail',streak:'streak',tools:'boost',skill:'skill',fold:'book-fold',shuffle:'do-shuffle',
 moves:'buy-moves',headstart:'head-start head-retry',saver:'save-streak',practice:'jump testroom train',share:'pass-send',link:'pass-play'
};
const OWNER=Object.fromEntries(Object.entries(USES).flatMap(([name,list])=>list.split(' ').map(a=>[a,name])));
export const FEATURES=Object.keys(USES);
export const ACTIONS=Object.keys(OWNER);
export const featureOf=({action,practice}={})=>practice==='1'?'':Object.hasOwn(OWNER,action)?OWNER[action]:'';
// Not buttons: facts about coming back. At most one tick each on a day, sent with the features.
// back3, back14   the first visit after 3-13, or 14 and more, days away
// backplay        a board finished on such a day
// day7, day30     exactly that many days after this device's first
// They are not visits, so the visitor totals stay right. Rows are in cloud/0003-comeback.sql.
export const RETURNS=['back3','back14','backplay','day7','day30'];
export const returnsOf=(gap,age)=>[gap>=14?'back14':gap>=3?'back3':'',age===7?'day7':age===30?'day30':''].filter(Boolean);
const NAMES=[...FEATURES,...RETURNS];
const LIMIT=200,BATCH=50,STALE=10,RETRY=30*60000;
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const isDay=n=>Number.isSafeInteger(n)&&n>0&&n<1e6;
const receipt=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
// `stats` holds the one switch in Settings. `today` is the calendar day on this device.
export function createTally({key,stats,today,storage=globalThis.localStorage,send=call,version=VERSION,now=Date.now}){
 const slot=key+'-tally-v1';
 let sending=false,wait=0,seen=0;
 // Another tab may have counted today or sent a batch already, so always start from the disk.
 function read(){
  let d;try{d=JSON.parse(storage.getItem(slot))}catch{}
  if(!plain(d))d={};
  const q=Array.isArray(d.queue)?d.queue.filter(x=>plain(x)&&isDay(x.d)&&(x.k==='visit'?BUCKETS:x.k==='use'?NAMES:[]).includes(x.n)).slice(-LIMIT):[];
  const out=plain(d.out)&&/^[0-9a-f]{32}$/.test(d.out.id)&&isDay(d.out.day)&&Number.isSafeInteger(d.out.n)&&d.out.n>0&&d.out.n<=Math.min(BATCH,q.length)?d.out:null;
  return {start:isDay(d.start)?d.start:d.start===0?0:null,last:isDay(d.last)?d.last:0,used:Array.isArray(d.used)?d.used.filter(x=>NAMES.includes(x)):[],queue:q,out}
 }
 const keep=d=>{try{storage.setItem(slot,JSON.stringify(d));return true}catch{return false}};
 // Ticks the day once. `played` is true for a save that already had progress.
 function visit(played=false){
  if(!stats.on)return;
  const d=read(),day=seen=today();
  if(day<=d.last)return;
  // Zero is a start nobody wrote down.
  d.start??=played?0:day;
  const away=d.last?day-d.last:0;
  d.last=day;d.used=[];
  d.queue.push({d:day,k:'visit',n:d.start?bucketOf(day-d.start):'later'});
  for(const n of returnsOf(away,d.start?day-d.start:0)){d.used.push(n);d.queue.push({d:day,k:'use',n})}
  trim(d);keep(d)
 }
 // Every tap in the game comes through here. Playing past midnight starts a new day.
 function tap(data,played){
  if(!stats.on)return;
  if(today()!==seen)visit(played);
  use(featureOf(data));
 }
 // A real board ended. It only counts on the day of a return.
 function finished(){
  if(stats.on&&read().used.some(x=>x==='back3'||x==='back14'))use('backplay')
 }
 function use(name){
  if(!name||!stats.on||!NAMES.includes(name))return;
  const d=read();
  // A feature always belongs to a day that was counted.
  if(d.last!==today()||d.used.includes(name))return;
  d.used.push(name);d.queue.push({d:d.last,k:'use',n:name});trim(d);keep(d)
 }
 // A batch in flight is never cut short, or its receipt would stand for something else.
 function trim(d){while(d.queue.length>LIMIT)d.queue.splice(d.out?.n||0,1)}
 // True when a batch went through and more may be waiting.
 async function sendOne(){
  let d=read();
  if(d.out&&today()-d.out.day>STALE){d.queue.splice(0,d.out.n);d.out=null}
  if(!d.queue.length)return false;
  d.out??={id:receipt(),n:Math.min(BATCH,d.queue.length),day:today()};
  // Without a note of the receipt a lost answer would count twice, so do not send.
  if(!keep(d))return false;
  const {id,n}=d.out,done=await send('domt_tally',{p_version:version,p_receipt:id,p_ticks:d.queue.slice(0,n)},{keepalive:true});
  // A refused batch would be refused again, so it goes. A busy server gets another chance.
  if(!done?.ok&&done?.error!=='invalid')throw Error('busy');
  d=read();
  if(d.out?.id===id){d.queue.splice(0,n);d.out=null;keep(d)}
  return true
 }
 async function flush(){
  if(!stats.on||sending||now()<wait)return;
  sending=true;
  try{for(let k=0;k<6&&stats.on&&await sendOne();k++);}
  // Offline, or a server without this function yet. Say nothing and try again later.
  catch{wait=now()+RETRY}finally{sending=false}
 }
 // Turning the switch off forgets the start day and anything waiting. The last counted day stays,
 // so switching off and on again cannot count it twice.
 const clear=()=>keep({last:read().last});
 return {visit,tap,finished,flush,clear}
}
// Sends both kinds of totals now, and again each time the player looks away or closes the game.
export function createPost({stats,daybook,page=document,win=window}){
 const post=leaving=>{stats?.flush(leaving===true);daybook?.flush()};
 page.addEventListener('visibilitychange',()=>{if(page.hidden)post(true)});
 win.addEventListener('pagehide',()=>post(true));
 return post
}
