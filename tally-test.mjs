// The anonymous daily counters: what is counted, what is sent, and that a tick is never lost or
// doubled. Also the note about repaired levels.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createTally,bucketOf,returnsOf,BUCKETS,FEATURES,RETURNS,ACTIONS,featureOf} from './dist/tally.mjs';
import {createStats} from './dist/online.mjs';
import {repairNote,REPAIRS} from './dist/repairs.mjs';
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),keys:()=>[...m.keys()]}};
const at=(file)=>readFileSync(new URL(file,import.meta.url),'utf8');
assert.deepEqual([0,1,2,7,8,30,31,900].map(bucketOf),['first','day1','week','week','month','month','later','later']);
// The server stand-in adds up totals and remembers receipts, like cloud/0002-counters.sql.
function world(){
 const w={day:20000,clock:0,up:true,drop:false,sent:[],seen:new Set(),total:{},storage:memory()};
 w.send=async(name,body)=>{
  assert.equal(name,'domt_tally');if(!w.up)throw Error('offline');
  w.sent.push(structuredClone(body));
  if(!w.seen.has(body.p_receipt)){w.seen.add(body.p_receipt);for(const t of body.p_ticks){const k=t.d+' '+t.n;w.total[k]=(w.total[k]||0)+1}}
  if(w.drop)throw Error('The answer was lost');
  return {ok:true}};
 w.stats={on:true};
 w.open=()=>createTally({key:'k',stats:w.stats,today:()=>w.day,storage:w.storage,send:w.send,version:'2.7.0',now:()=>w.clock});
 return w
}
// A new player's first ten weeks, closing the game between visits.
{const w=world();for(const d of [0,1,3,9,40]){w.day=20000+d;const t=w.open();t.visit();t.visit();t.tap({action:'shop'});t.tap({action:'window'});t.tap({action:'shop'});t.tap({action:'close'});await t.flush();await t.flush()}
 assert.deepEqual(w.total,{'20000 first':1,'20000 shop':1,'20001 day1':1,'20001 shop':1,'20003 week':1,'20003 shop':1,'20009 month':1,'20009 back3':1,'20009 shop':1,'20040 later':1,'20040 back14':1,'20040 shop':1});
 // Nothing that could point at a player: no id, no start day, no level, and a new receipt each time.
 assert.deepEqual([...new Set(w.sent.flatMap(Object.keys))].sort(),['p_receipt','p_ticks','p_version']);
 assert.deepEqual([...new Set(w.sent.flatMap(b=>b.p_ticks).flatMap(Object.keys))].sort(),['d','k','n']);
 assert.equal(new Set(w.sent.map(b=>b.p_receipt)).size,w.sent.length);assert.ok(w.sent.every(b=>/^[0-9a-f]{32}$/.test(b.p_receipt)))}
// Somebody who was already playing is never called new.
{const w=world();let t=w.open();t.visit(true);w.day++;t=w.open();t.visit(true);await t.flush();assert.deepEqual(w.total,{'20000 later':1,'20001 later':1})}
// Offline for days, then back: each day keeps its own date.
{const w=world();w.up=false;for(let d=0;d<4;d++){const t=w.open();t.visit();await t.flush();w.day++}
 w.up=true;await w.open().flush();assert.deepEqual(w.total,{'20000 first':1,'20001 day1':1,'20002 week':1,'20003 week':1})}
// The answer is lost, the game is closed, more happens, and the batch goes out again: counted once.
{const w=world();let t=w.open();t.visit();w.drop=true;await t.flush();w.drop=false;
 t=w.open();t.tap({action:'hq'});await t.flush();await t.flush();
 assert.deepEqual(w.total,{'20000 first':1,'20000 hq':1});assert.equal(w.sent[0].p_receipt,w.sent[1].p_receipt);assert.deepEqual(w.sent[0].p_ticks,w.sent[1].p_ticks)}
// Two tabs share one day and one batch.
{const w=world(),a=w.open(),b=w.open();a.visit();b.visit();a.tap({action:'hq'});b.tap({action:'hq'});await Promise.all([a.flush(),b.flush()]);await a.flush();await b.flush();assert.deepEqual(w.total,{'20000 first':1,'20000 hq':1})}
// A batch older than the server's memory of receipts is dropped, not risked.
{const w=world(),t=w.open();t.visit();w.drop=true;await t.flush();w.drop=false;w.day+=20;const u=w.open();u.visit();await u.flush();assert.deepEqual(w.total,{'20000 first':1,'20020 month':1,'20020 back14':1})}
// No function on the server yet: quiet, nothing lost, and no hammering.
{const w=world(),t=w.open();w.up=false;let tries=0;const send=w.send;w.send=null;
 const u=createTally({key:'k',stats:w.stats,today:()=>w.day,storage:w.storage,send:async()=>{tries++;throw Error('404')},version:'2.7.0',now:()=>w.clock});
 u.visit();for(let i=0;i<5;i++)await u.flush();assert.equal(tries,1);w.clock+=31*60000;await u.flush();assert.equal(tries,2);
 w.up=true;w.send=send;await w.open().flush();assert.deepEqual(w.total,{'20000 first':1})}
// A long time without the server stays small.
{const w=world();w.up=false;for(let d=0;d<300;d++){const t=w.open();t.visit();await t.flush();w.day++}
 assert.ok(JSON.parse(w.storage.getItem('k-tally-v1')).queue.length<=200)}
// Playing past midnight, and a clock set back.
{const w=world(),t=w.open();t.visit();w.day++;t.tap({action:'hq'});w.day-=5;t.tap({action:'shop'});t.visit();await t.flush();assert.deepEqual(w.total,{'20000 first':1,'20001 day1':1,'20001 hq':1})}
// Off means off: nothing kept, nothing sent, and off and on again cannot count a day twice.
{const w=world(),t=w.open();t.visit();w.stats.on=false;t.clear();t.visit();t.tap({action:'hq'});await t.flush();assert.equal(w.sent.length,0);assert.deepEqual(JSON.parse(w.storage.getItem('k-tally-v1')),{last:20000});
 w.stats.on=true;t.visit(true);await t.flush();assert.equal(w.sent.length,0);w.day++;t.visit(true);await t.flush();assert.deepEqual(w.total,{'20001 later':1})}
// Browsers that ask not to be tracked start with the shared switch off.
{const storage=memory(),stats=createStats({key:'k',storage,send:async()=>{throw 1},quiet:true}),t=createTally({key:'k',stats,today:()=>20000,storage,send:async()=>assert.fail('sent')});t.visit();await t.flush();assert.deepEqual(storage.keys(),[])}
// Broken storage never stops the game and never sends twice.
{let n=0;const t=createTally({key:'k',stats:{on:true},today:()=>20000,storage:{getItem(){throw 1},setItem(){throw 1},removeItem(){}},send:async()=>n++});t.visit();t.tap({action:'hq'});await t.flush();assert.equal(n,0);
 for(const junk of ['{','[]','null','{"queue":[5,{"d":1,"k":"use","n":"__proto__"}],"out":{"id":"x"}}']){const storage=memory();storage.setItem('k-tally-v1',junk);const u=createTally({key:'k',stats:{on:true},today:()=>20000,storage,send:async(_,b)=>{assert.deepEqual(b.p_ticks,[{d:20000,k:'visit',n:'first'}]);return {ok:true}}});u.visit();await u.flush()}}
// Every name has a row in the database, and every button it listens to is still in the game.
{const sql=readdirSync(new URL('cloud/',import.meta.url)).filter(f=>/^000\d-.*\.sql$/.test(f)).map(f=>at('cloud/'+f)).join('\n'),app=at('dist/app.mjs'),code=readdirSync(new URL('dist/',import.meta.url)).filter(f=>f.endsWith('.mjs')&&f!=='tally.mjs').map(f=>at('dist/'+f)).join('\n');
 for(const n of BUCKETS)assert.ok(sql.includes("('visit', '"+n+"')"),n);for(const n of [...FEATURES,...RETURNS])assert.ok(sql.includes("('use', '"+n+"')"),n);
 for(const a of ACTIONS)assert.ok(code.includes("'"+a+"'")||code.includes('data-action="'+a+'"'),'No button called '+a);
 assert.equal(featureOf({action:'rival',practice:'1'}),'');assert.equal(featureOf({action:'constructor'}),'');
 assert.match(app,/const daybook=stats\?createTally/);assert.match(app,/online&&!navigator\.webdriver\?createStats/);assert.match(app,/Share anonymous totals<small>/)}
// Coming back: the gap decides one tick, the day since the start another, and a finished board a third.
assert.deepEqual([[0,0],[1,1],[2,2],[3,3],[13,13],[14,14],[400,400],[7,7],[1,7],[30,30],[2,30],[6,8]].map(x=>returnsOf(...x).join()),['','','','back3','back3','back14','back14','back3,day7','day7','back14,day30','day30','back3']);
{const w=world();let t=w.open();t.visit();t.finished();w.day+=1;t=w.open();t.visit();t.finished();w.day+=6;t=w.open();t.visit();t.finished();t.finished();t.visit();w.day+=23;t=w.open();t.visit();await t.flush();
 assert.deepEqual(w.total,{'20000 first':1,'20001 day1':1,'20007 week':1,'20007 back3':1,'20007 day7':1,'20007 backplay':1,'20030 month':1,'20030 back14':1,'20030 day30':1})}
// Somebody from before the counter has no start day, so no exact day, but the gap is known. So is a board
// finished after midnight: that is a new day and no return.
{const w=world();let t=w.open();t.visit(true);w.day+=7;t=w.open();t.visit(true);w.day++;t.tap({action:'map'},true);t.finished();await t.flush();assert.deepEqual(w.total,{'20000 later':1,'20007 later':1,'20007 back3':1,'20008 later':1})}
// A clock set back, and the switch off, say nothing.
{const w=world();let t=w.open();t.visit();w.day-=30;t=w.open();t.visit();t.finished();await t.flush();assert.deepEqual(w.total,{'20000 first':1});w.stats.on=false;w.day+=90;t.visit();t.finished();await t.flush();assert.deepEqual(w.total,{'20000 first':1})}
// Repaired levels are announced once for each release, and never while the list is empty.
{const storage=memory(),r={release:'2.7.1',levels:[19,29,29]};
 assert.equal(repairNote('k',90,true,{storage}),REPAIRS.levels.length?repairNote('x',90,true,{storage:memory()}):'');
 assert.equal(repairNote('k',90,false,{repairs:r,storage}),'');assert.equal(repairNote('k',1,true,{repairs:r,storage}),'');
 assert.equal(repairNote('k',90,true,{repairs:r,storage}),'Pip sharpened 2 files. They play fairer now.');assert.equal(repairNote('k',90,true,{repairs:r,storage}),'');
 assert.match(repairNote('k',90,true,{repairs:{release:'2.8',levels:[5]},storage}),/1 file\. It plays/)}
console.log('Daily counters passed: '+BUCKETS.length+' return buckets, '+FEATURES.length+' features, nothing identifying, lost answers and offline days counted once.');
