// When anonymous level results are sent, and that none is ever counted twice.
import assert from 'node:assert/strict';
import {createStats} from './dist/online.mjs';
import {createPost} from './dist/tally.mjs';
const memory=()=>{const m=new Map();return {full:false,getItem:k=>m.get(k)??null,setItem(k,v){if(this.full)throw Error('full');m.set(k,String(v))}}};
// Stands in for domt_count: adds up events, keeps no receipt, and can fail before or after counting.
function world(){
 const w={clock:0,up:true,online:true,fail:'',storage:memory(),calls:[],real:0,total:{}};
 w.send=async(name,body,extra)=>{
  assert.equal(name,'domt_count');w.calls.push({body,extra});
  if(!w.up)throw Error('offline');
  if(!body.p_events)return {error:'invalid'};
  w.real++;
  if(w.fail==='busy')return {error:'busy'};
  if(Number(w.fail))throw Object.assign(Error('x'),{status:+w.fail});
  for(const e of body.p_events){const k=e.l+e.e;w.total[k]=(w.total[k]||0)+1}
  if(w.fail==='lost')throw Error('The answer was lost');
  return {ok:true}};
 w.open=()=>createStats({key:'k',storage:w.storage,send:w.send,now:()=>w.clock,online:()=>w.online});
 w.queue=()=>JSON.parse(w.storage.getItem('k-stats-v1'))?.queue||[];
 return w
}
const board=(level,turn,status='playing')=>({level,turn,status,initialMoves:20,boughtMoves:0});
const play=(st,level,status='won')=>{const a=st.move('journey',level,board(level,0),board(level,1),{});return st.move('journey',level,board(level,8),board(level,9,status),{left:3,stars:2})||a};
const once=(w,from,to)=>{for(let l=from;l<=to;l++){assert.equal(w.total[l+'start'],1,'start '+l);assert.equal(w.total[l+'win'],1,'win '+l)}};
// Level to level without ever seeing the map: every fourth result asks for a send.
{const w=world(),st=w.open(),asked=[];for(let l=1;l<=20;l++)if(play(st,l)){asked.push(l);await st.flush()}
 assert.deepEqual(asked,[4,8,12,16,20]);once(w,1,20);assert.equal(w.real,5);assert.equal(w.queue().length,0);
 assert.ok(w.calls.filter(c=>c.body.p_events).every(c=>c.extra.keepalive===true));
 assert.equal(st.move('journey',21,board(21,3),board(21,4),{}),false,'A move in the middle costs nothing')}
// One level, then the phone goes in a pocket.
{const w=world(),st=w.open();play(st,1);const on={},page={hidden:false,addEventListener:(n,f)=>on[n]=f},win={addEventListener:(n,f)=>on[n]=f};let days=0;
 createPost({stats:st,daybook:{flush:()=>days++},page,win});
 on.visibilitychange();assert.equal(w.calls.length,0,'Coming back sends nothing');
 page.hidden=true;on.visibilitychange();on.pagehide();await new Promise(r=>setTimeout(r));
 once(w,1,1);assert.equal(w.calls.length,1,'No time for a question on the way out');assert.equal(days,2);
 createPost({stats:null,daybook:null,page,win});on.pagehide()}
// The answer is lost, or the page dies halfway: never twice.
{const w=world();let st=w.open();play(st,1);w.fail='lost';await st.flush();w.fail='';w.clock+=6e6;play(st,2);await st.flush();once(w,1,2);
 play(st,3);w.send=()=>new Promise(()=>{});st=w.open();st.flush(true);await 0;assert.equal(w.queue().length,0,'It left the disk first')}
// A server that says no before counting anything gets it again later.
for(const fail of ['busy','429','503','500']){const w=world(),st=w.open();play(st,1);w.fail=fail;await st.flush();assert.equal(w.queue().length,2,fail);
 w.fail='';await st.flush();assert.equal(w.real,1,'Waits after '+fail);w.clock+=11*60000;play(st,2);await st.flush();once(w,1,2);assert.deepEqual(w.calls.at(-1).body.p_events.map(e=>e.l),[1,1,2,2],'Still in order')}
for(const fail of ['502','504','522']){const w=world(),st=w.open();play(st,1);w.fail=fail;await st.flush();assert.equal(w.queue().length,0,'Nobody knows with '+fail)}
// No connection: nothing is lost, whether or not the phone knows it is offline.
{const w=world(),st=w.open();play(st,1);w.up=false;await st.flush();w.online=false;w.clock+=6e6;await st.flush();assert.equal(w.calls.length,1);assert.equal(w.queue().length,2);w.up=w.online=true;await st.flush();once(w,1,1)}
// Two tabs share one list.
{const w=world(),a=w.open(),b=w.open();play(a,1);play(b,2);await Promise.all([a.flush(),b.flush()]);await b.flush();once(w,1,2)}
// At most 20 an hour from one device.
{const w=world(),st=w.open();for(let l=1;l<=40;l++){play(st,l);await st.flush(true)}assert.equal(w.real,20);assert.equal(w.queue().length,40);w.clock=36e5;await w.open().flush();await st.flush();once(w,1,40);assert.equal(w.real,21)}
// The switch: off drops what waits, also while a send is on its way, and in another tab.
{const w=world(),st=w.open(),b=w.open();play(st,1);let done;const was=w.send;w.send=null;
 const c=createStats({key:'k',storage:w.storage,online:()=>true,send:(n,x)=>x.p_events?new Promise((_,no)=>done=no):Promise.resolve({error:'invalid'})});
 const going=c.flush();await new Promise(r=>setTimeout(r));b.set(false);done(Object.assign(Error(),{status:503}));await going;
 assert.equal(w.queue().length,0);assert.equal(c.on,false);assert.equal(play(st,2),false);assert.equal(w.queue().length,0);w.send=was;
 const quiet=createStats({key:'q',storage:memory(),quiet:true,send:()=>assert.fail('sent')});play(quiet,1);await quiet.flush()}
// A full disk sends nothing, because it could not be sure to forget it. Off still means off.
{const w=world(),st=w.open();play(st,1);w.storage.full=true;await st.flush();assert.equal(w.real,0);st.set(false);assert.equal(st.on,false)}
// Lists from before this release, and nonsense.
{const w=world();w.storage.setItem('k-stats-v1','{"on":true,"at":{},"queue":[{"m":"journey","l":7,"e":"loss"},5,null],"sent":"x"}');await w.open().flush();assert.deepEqual(w.total,{'7loss':1});
 for(const junk of ['{','[]','null','5']){w.storage.setItem('k-stats-v1',junk);const st=w.open();assert.equal(st.on,true);play(st,1);await st.flush()}}
console.log('Sending passed: every four results and on the way out, 20 an hour, nothing counted twice.');
