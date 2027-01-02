// The daily play time: what counts, whose day it is, a changed clock, the reminder's words and the gate.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createPlaytime,keyFor,clean,settle,fresh,LIMITS} from './dist/playtime.mjs';
import {restWords,restCard,endCard,cornerCard,createCorner,firstFor} from './dist/corner.mjs';
import {newSum,gateCard,createGate,ALL} from './dist/gate.mjs';
const disk=(x={})=>({x,getItem:k=>x[k]??null,setItem(k,v){x[k]=v},removeItem(k){delete x[k]}});
const world=(store=disk(),key=keyFor())=>{const w={t:0,day:100,front:true,store};w.time=createPlaytime({store,key,now:()=>w.t,today:()=>w.day,visible:()=>w.front});
 // Seconds with a tap every `tap` seconds, looked at every five.
 w.run=(sec,tap=10)=>{for(let i=0;i<sec;i+=5){if(tap&&i%tap===0)w.time.touch();w.t+=5000;w.time.tick()}};return w};
assert.deepEqual(LIMITS,[0,15,30,45,60,90]);
// Off is the start, and then nothing is counted or kept.
{const w=world();w.run(600);assert.deepEqual(w.store.x,{});assert.ok(!w.time.due());assert.equal(w.time.view().limit,0)}
// Half an hour of playing, and ten minutes more.
{const w=world();w.time.setLimit(30);w.run(1795);assert.ok(!w.time.due());w.run(5);assert.ok(w.time.due());assert.equal(restWords(w.time.view()),'That’s the half hour you picked. Good place to stop.');
 w.run(300);w.time.more();assert.ok(!w.time.due(),'ten minutes from now, however long the board took');w.run(595);assert.ok(!w.time.due());w.run(5);assert.ok(w.time.due());assert.match(restWords(w.time.view()),/^That was 10 more minutes/);
 w.day++;assert.ok(!w.time.due(),'a new day');assert.equal(w.time.view().used,0);assert.equal(w.time.view().extra,false)}
// Only with the game in front and a touch in the last two minutes. Sleep is no playing.
{const w=world();w.time.setLimit(15);w.front=false;w.run(600);assert.equal(w.time.view().used,0);w.front=true;w.run(5);w.run(600,0);assert.ok(Math.abs(w.time.view().used-120)<=5,'two minutes after the last touch: '+w.time.view().used);
 const had=w.time.view().used;w.time.touch();w.t+=8*3600e3;w.time.tick();assert.equal(w.time.view().used,had)}
// A clock that is changed wins nothing.
{const w=world();w.time.setLimit(15);w.run(600);w.day=101;assert.equal(w.time.view().used,0);w.run(120);w.day=100;assert.equal(w.time.view().used,720,'back again: both are today');w.run(180);assert.ok(w.time.due());
 w.day=99;assert.ok(w.time.due(),'and backwards it is still over');w.day=100;assert.ok(w.time.due()===false||w.time.view().used>=0)}
{const w=world();w.time.setLimit(15);w.day=4000;w.run(900);assert.ok(w.time.due());w.time.more();w.day=100;assert.ok(w.time.due());w.run(5);w.day=101;assert.equal(w.time.view().used,0,'a wrong year costs one day, not years')}
// Two tabs add up, and the settings are never older than the last change.
{const store=disk(),a=world(store),b=world(store);a.time.setLimit(15);a.run(300);b.run(300);assert.equal(a.time.view().used,600);b.time.set('lock',true);a.run(5);assert.equal(b.time.view().lock,true)}
// Only the last days are kept, and a damaged record is a fresh one.
{const r=fresh();for(let d=1;d<50;d++)settle(Object.assign(r),d);assert.ok(Object.keys(r.days).length<=8);
 for(const bad of [null,5,'x',[],{limit:7,days:{a:1,5:-3,6:1e9},more:['x'],ask:'yes'}])assert.deepEqual(clean(bad),fresh())}
{const w=world({getItem(){throw Error()},setItem(){throw Error()}});w.time.setLimit(15);w.run(900);assert.ok(w.time.due(),'without storage it still works while the game is open')}
// One place for the name, one record for each profile, and nothing in the save.
assert.equal(keyFor(),'unfolded-playtime-v1');
{const {createPeople,FACES}=await import('./dist/people.mjs'),m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),key:i=>[...m.keys()][i]??null,get length(){return m.size}};
 const a=createPeople({storage}),id=a.add({face:FACES[1],name:'B'});a.turn(id);const b=createPeople({storage}),mine=p=>world({...storage,x:null},p.slot('unfolded-playtime-v1'));
 const wa=mine(a),wb=mine(b);wa.time.setLimit(15);wa.run(900);assert.ok(wa.time.due());assert.ok(!wb.time.due());assert.equal(wb.time.view().limit,0,'the other player has no limit')}
for(const f of ['app.mjs','corner.mjs','transfer.mjs','cloud.mjs'])assert.ok(!readFileSync('dist/'+f,'utf8').includes('unfolded-playtime'),f);
// The reminder: two buttons alike, no cross, and no word about what is missed.
{const v={limit:60,extra:false},html=restCard(v,'');assert.equal((html.match(/<button/g)||[]).length,2);assert.match(html,/>Stop for today<.*>10 more minutes</);assert.match(html,/That’s the hour you picked/);
 for(const limit of LIMITS.slice(1))assert.doesNotMatch(restCard({limit},'')+cornerCard({limit,used:61,ask:false,lock:false}),/\b(streak|miss\w*|los[et]\w*|tomorrow|rewards?|undefined|NaN)\b/i);
 assert.match(cornerCard({limit:0,used:0}),/gr-ask" disabled/);assert.match(cornerCard({limit:15,used:61}),/<b>1 minute<\/b>/);assert.match(gateCard({a:14,b:7,text:'14 × 7'}),/What is 14 × 7\?/)}
// What the buttons do. Without a document nothing is listened to, so only the plain paths are walked here.
{const w=world(),shown=[];let home=0,went=0;const c=createCorner({time:w.time,modal:x=>shown.push(x),close(){},pip:()=>'',home:()=>home++,settings(){}});
 assert.ok(!c.rest(()=>went++));w.time.setLimit(15);w.run(900);assert.ok(c.rest(()=>went++));assert.match(shown.at(-1),/15 minutes you picked/);assert.equal(went,0);
 c.act('gr-stop',{});assert.equal(home,1);assert.equal(shown.at(-1),endCard(''));assert.doesNotMatch(endCard(''),/play|level/i);assert.ok(c.resting);assert.equal(went,0);
 assert.ok(c.rest(()=>went++));c.act('gr-more',{});assert.equal(went,1);assert.ok(!c.resting);assert.ok(!c.rest(()=>{}));
 assert.ok(!c.act('reset-confirm',{}));assert.ok(!c.act('map',{}))}
// Wiping or replacing a game: always a sum under 13, for somebody else when it is locked, never from 16 on.
{const w=world();let who='child';const c=createCorner({time:w.time,modal(){},close(){},pip:()=>'',home(){},grown:()=>who==='grown',group:()=>who});
 assert.ok(c.locked,'a child, without any switch');who='teen';assert.ok(!c.locked);w.time.set('lock',true);assert.ok(c.locked,'locked');who='grown';assert.ok(!c.locked);
 const card=g=>cornerCard({limit:0,used:0,lock:false},[{id:'a',name:'A',face:'',group:g}],'a',g==='child');assert.match(card('child'),/aria-checked="true" data-action="gr-lock" disabled/);assert.match(card('teen'),/aria-checked="false" data-action="gr-lock" >/)}
// The gate: two digits times one, 108 at most, none twice before all had their turn, and another one after a slip.
{const seen=new Set();for(let i=0;i<ALL;i++){const x=newSum();assert.ok(x.a>10&&x.a<16&&x.b>2&&x.b<10&&x.answer===x.a*x.b&&x.answer<=108,x.text);seen.add(x.text)}assert.equal(seen.size,ALL);
 const shown=[];let in_=0,old=false;const g=createGate({modal:x=>shown.push(x),grown:()=>old}),right=()=>{const [,a,b]=/(\d+) × (\d+)/.exec(shown.at(-1));return a*b};
 g.ask(()=>in_++,{own:true});assert.ok(!g.answer(''));assert.equal(shown.length,1);const first=shown[0];assert.ok(!g.answer(right()+1));assert.equal(in_,0);assert.match(shown[1],/Not quite/);assert.notEqual(/\d+ × \d+/.exec(shown[1])[0],/\d+ × \d+/.exec(first)[0]);
 assert.ok(g.answer(' '+right()+' '));assert.equal(in_,1);assert.ok(!g.answer(1));
 // Sixteen or over: their own settings are open, but a promise to ask somebody else stays one.
 old=true;g.ask(()=>in_++,{own:true});assert.equal(in_,2);g.ask(()=>in_++,{});assert.equal(in_,2)}
// Whose limit it is. Three players on one device, and each record under its own name.
{const ben='benbenbe',mia='miamiami',who=[{id:'first',name:'Mum',face:'',group:'grown'},{id:mia,name:'Mia',face:'',group:'teen'},{id:ben,name:'Ben',face:'',group:'child'}];
 assert.equal(firstFor(who,'first',true),ben,'a grown-up comes for the child');assert.equal(firstFor(who.slice(0,2),'first',true),mia);assert.equal(firstFor(who.slice(0,1),'first',true),'first');assert.equal(firstFor(who,mia,false),mia,'anybody else starts with themselves');
 assert.deepEqual(['first',ben].map(id=>keyFor(id)),['unfolded-playtime-v1','unfolded-playtime-v1~'+ben]);
 const store=disk({'unfolded-save-v1':'mum','unfolded-save-v1~benbenbe':'ben','unfolded-save-v1~benbenbe-sync-v1':'note'}),before={...store.x},worlds=Object.fromEntries(who.map(p=>[p.id,world(store,keyFor(p.id))])),shown=[];
 const had=globalThis.document;globalThis.document={addEventListener(){},querySelector:()=>({focus(){},scrollTop:0}),getElementById:()=>null};const every=globalThis.setInterval;globalThis.setInterval=()=>0;
 let old=true;const c=createCorner({time:worlds.first.time,modal:x=>shown.push(x),close(){},pip:()=>'',home(){},grown:()=>old,me:'first',who:()=>who,timeOf:id=>worlds[id].time});
 c.act('gr-open',{});assert.match(shown.at(-1),/Play time for Ben/);assert.match(shown.at(-1),/data-id="benbenbe" aria-pressed="true"/);
 c.act('gr-limit',{id:'15'});c.act('gr-lock',{});assert.match(shown.at(-1),/Play time for Ben/,'stays with Ben');assert.equal(worlds[ben].time.view().limit,15);assert.equal(worlds[ben].time.view().lock,true);assert.equal(worlds.first.time.view().limit,0);assert.equal(worlds.first.time.view().lock,false);
 assert.deepEqual(Object.keys(store.x).filter(k=>store.x[k]!==before[k]),['unfolded-playtime-v1~benbenbe'],'one key and nothing of his game');
 c.act('gr-who',{id:'first'});assert.match(shown.at(-1),/Play time for Mum/);c.act('gr-limit',{id:'60'});assert.equal(worlds.first.time.view().limit,60);assert.equal(worlds[ben].time.view().limit,15);
 worlds[ben].run(900);assert.ok(worlds[ben].time.due(),'it counts for Ben');assert.ok(!worlds.first.time.due());assert.ok(!worlds[mia].time.due());
 // The same gate as ever: nobody under 16 sees a face before the sum.
 old=false;const n=shown.length;c.act('gr-open',{});assert.match(shown.at(-1),/data-gate/);assert.doesNotMatch(shown.at(-1),/gr-who/);assert.equal(shown.length,n+1);
 globalThis.setInterval=every;if(had)globalThis.document=had;else delete globalThis.document;
 // One player alone sees what was always there.
 const alone=cornerCard({limit:0,used:0},[who[0]],'first');assert.equal(alone,cornerCard({limit:0,used:0}));assert.match(alone,/>Play time a day</);assert.doesNotMatch(alone,/gr-who|Mum/)}
// Every new board passes the reminder, and a board that is half played does not.
{const app=readFileSync('dist/app.mjs','utf8');assert.match(app,/function openBoard\(\)\{[^}]*!state\(\)\.turn&&state\(\)\.status==='playing'&&corner\.rest\(openBoard\)/);assert.match(app,/function goOn\(found=false\)\{\n if\(corner\.rest/)}
assert.match(readFileSync('dist/app.mjs','utf8'),/function dismiss\(\)\{\n if\([^\n]*data-rest[^\n]*return;[^]{0,200}data-gate\] \[type=button\]/);
console.log('Play time passed.');
