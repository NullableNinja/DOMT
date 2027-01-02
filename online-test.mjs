// Save codes, their transport and the anonymous level totals, against a stand-in
// for the four database functions in cloud/public-schema.sql.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {VERSION,makeCode,cleanCode,showCode,codeExchange,codeStore,createStats} from './dist/online.mjs';
import {createSync} from './dist/cloud.mjs';
import {encodeSave} from './dist/transfer.mjs';
import {init,prepBoard,today} from './dist/progress.mjs';
import {makeLevel} from './dist/engine.mjs';
import {prepareExtras} from './dist/overtime.mjs';
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const profile=level=>{
 const s=init({highest:level,mode:'journey',coins:200,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,2])),boosts:{cut:3,cross:2,prism:1},equipped:0,settings:{theme:'dark',musicVolume:30,soundVolume:50},stamps:{},finds:{},seen:{},records:{},certified:{}});
 today(s);prepareExtras(s);s.journey=prepBoard(s,{...makeLevel(level),partner:0,charge:0,uses:0});return s
};
assert(readFileSync(new URL('./dist/app.mjs',import.meta.url),'utf8').includes("createVault(KEY,'"+VERSION+"')"),'The save vault and level totals must name the same release');
assert(readFileSync(new URL('./dist/app.mjs',import.meta.url),'utf8').includes("<b>Version '+VERSION+'</b>"),'Settings shows the running release');
// Codes
const seen=new Set();
for(let i=0;i<500;i++){const c=makeCode();assert.equal(cleanCode(showCode(c)),c);assert.equal(cleanCode('domt '+showCode(c).toLowerCase().replaceAll('-',' ')),c);seen.add(c)}
assert.equal(seen.size,500);
assert.equal(cleanCode('ABCDE-ABCDE-ABCDE-ABCDO'),'ABCDEABCDEABCDEABCD0');
for(const bad of ['',null,'ABCDE','ABCDE-ABCDE-ABCDE-ABCDU','ABCDE-ABCDE-ABCDE-ABCDEF'])assert.equal(cleanCode(bad),null);
// Two devices, one code
const rows={};let sent=[];
const send=async(name,b)=>{
 sent.push([name,b]);const list=rows[b.p_code]??=[];
 if(name==='domt_store'){if(list.length!==b.p_base)return {error:'changed'};list.push({revision:list.length+1,savedAt:1800000000000+list.length,save:JSON.parse(b.p_save)});const {save,...r}=list.at(-1);return r}
 const r=b.p_revision?list[b.p_revision-1]:list.at(-1);
 if(!r)return b.p_revision?{error:'missing'}:{revision:0,savedAt:null,save:null};
 return structuredClone(b.p_known===r.revision?{revision:r.revision,savedAt:r.savedAt,same:true}:r)
};
function device(save){
 const storage=memory(),codes=codeStore('k',storage),d={save,codes,storage};
 d.sync=createSync({key:'k',storage,snapshot:()=>encodeSave(d.save),available:()=>true,safeToApply:()=>true,notify(){},replace:s=>{d.save=s;return true},request:codeExchange(codes.get,send)});
 return d
}
const a=device(profile(30)),b=device(profile(1)),code=makeCode();
await a.sync.run('inspect');assert.equal(a.sync.view().stage,'login');
a.codes.set(code);await a.sync.run('inspect');assert.equal(a.sync.view().stage,'compare');
await a.sync.run('push');assert.equal(a.sync.view().stage,'synced');
assert(!encodeSave(a.save).includes(code),'The code must never enter a save file');
b.codes.set(code);await b.sync.run('inspect');await b.sync.run('pull');
assert.equal(b.save.highest,30);
sent=[];await a.sync.run();assert.equal(sent.length,1);assert.equal(sent[0][1].p_known,1,'An unchanged copy is not downloaded again');
a.save=profile(31);await a.sync.run();assert.equal(rows[code].length,2);
await b.sync.run();assert.equal(b.save.highest,31,'The second device follows');
// Going backwards is never automatic
a.save=profile(2);await a.sync.run();assert.equal(a.sync.view().stage,'conflict');assert.equal(rows[code].at(-1).save.highest,31);
// Another code cannot use this link
b.codes.set(makeCode());await b.sync.run();assert.equal(b.sync.view().stage,'account');
// Steady play saves on a fixed beat and waits for a move to finish
{const s=memory(),c=codeStore('k',s),k=makeCode();c.set(k);let busy=false,save=profile(5);
 const y=createSync({key:'k',storage:s,wait:1600,idle:()=>!busy,snapshot:()=>encodeSave(save),available:()=>true,safeToApply:()=>true,notify(){},replace:()=>true,request:codeExchange(c.get,send)});
 await y.run('inspect');await y.run('push');save=profile(6);busy=true;
 const beat=setInterval(()=>y.changed(),300);await new Promise(r=>setTimeout(r,1900));assert.equal(rows[k].length,1);
 busy=false;await new Promise(r=>setTimeout(r,1300));clearInterval(beat);assert.equal(rows[k].length,2);y.unlink()}
// Level totals
{const storage=memory(),out=[];let up=true,clock=0;
 const st=createStats({key:'k',storage,now:()=>clock,online:()=>true,send:async(n,b)=>{if(!up)throw new Error('offline');out.push(...b.p_events||[]);return b.p_events?{ok:true}:{error:'invalid'}}});
 const board=(level,turn,status='playing')=>({level,turn,status,initialMoves:20,boughtMoves:0});
 st.move('journey',9,board(9,3),board(9,4,'won'),{left:3,stars:2});
 st.move('trial',9,board(9,0),board(9,1),{});
 st.move('journey',9,board(9,0),board(9,1),{});st.move('journey',9,board(9,5),board(9,6,'lost'),{left:0});
 st.move('journey',9,board(9,0),board(9,1),{});st.move('journey',9,board(9,5),board(9,6,'won'),{left:3,stars:2});
 st.move('journey',10,board(10,0),board(10,1),{});
 up=false;await st.flush();assert.equal(out.length,0);up=true;clock+=11*60000;await st.flush();
 assert.deepEqual(out.map(e=>[e.l,e.e,e.first??e.tries??null]),[[9,'start',1],[9,'loss',null],[9,'start',0],[9,'win',2],[10,'start',1]]);
 assert.deepEqual([...new Set(out.flatMap(Object.keys))].sort(),['bought','e','first','given','l','left','m','stars','tries'],'Only level results are sent');
 await st.flush();assert.equal(out.length,5);
 st.move('journey',11,board(11,0),board(11,1),{});st.set(false);st.move('journey',12,board(12,0),board(12,1),{});await st.flush();assert.equal(out.length,5,'Turning it off drops what was waiting');
 assert.equal(createStats({key:'k',storage,send}).on,false);assert.equal(createStats({key:'z',storage,send,quiet:true}).on,false)}
console.log('Save codes, two devices, conflicts, paced syncing and anonymous level totals passed.');
