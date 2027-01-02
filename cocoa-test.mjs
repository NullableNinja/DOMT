// Hot cocoa: when a cup comes, what it does, and that no clock, reload, tab or cloud save can
// lose one or make two.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FULL,FIRST,MINUTES,validCocoa,keepsCocoa,prepCocoa,cups,isWarm,minutesLeft,giveCup,drink,serve,keepStart,cool,cooling,countWin,tellEnd} from './dist/cocoa.mjs';
import {cupArt,cupButton,cupMark,cupSheet,startsWith} from './dist/cocoa-ui.mjs';
import {UPGRADE,roomFor,startPowers} from './dist/ladder.mjs';
import {init,prepBoard,finishBoard} from './dist/progress.mjs';
import {prepBenefits,openCase} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {prepPath} from './dist/stops.mjs';
import {makeLevel,move,suggest,extendBoard} from './dist/engine.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {createSync} from './dist/cloud.mjs';
import {createVault} from './dist/safekeep.mjs';
import {homeView} from './dist/home.mjs';
import {buyMoves} from './dist/spend.mjs';
const CUP={got:1,used:0,left:0,day:3,run:-1};
const fresh=(highest=147,x={})=>{
 const s={version:2,mode:'journey',coins:180,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,2])),streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true},seen:{},...x};
 init(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepPath(s);return s;
};
const deal=(s,l=s.highest)=>{const was=s.journey,b=makeLevel(l);Object.assign(b,{partner:0,charge:0,uses:0});prepBoard(s,b);openCase(s,b);keepStart(was,b);s.journey=b;serve(s,b);return b};
const end=(s,status,day)=>{const b=s.journey;b.status=status;if(status==='won'){b.bossHP=0;for(const g of b.goals)g.done=g.total}else b.moves=0;finishBoard(s,b,day);return b};
const powers=b=>b.tiles.flatMap(t=>t?.p?[t.p]:[]).sort().join();
const trip=async s=>readSave(new Blob([encodeSave(s)]));

assert.equal(FIRST%10,0);
// A cup at 80, 100, 120 and so on, one a day at most. None for anything else.
{const s=fresh(60);deal(s);end(s,'won',100);assert.equal(s.cocoa,undefined,'not before level '+FIRST);}
{const s=fresh(80);deal(s);end(s,'lost',100);assert.equal(s.cocoa,undefined);deal(s);const b=end(s,'won',100);
 assert.deepEqual(s.cocoa,{got:1,used:0,left:0,day:100,run:-1});assert.equal(b.cup,true);assert.equal(finishBoard(s,b,101),false);assert.equal(cups(s),1);assert.equal((await trip(s)).journey.cup,true);
 for(let l=81;l<=120;l++){deal(s);end(s,'won',l>110?101:100)}assert.equal(cups(s),2,'100 came on the same day, 90 and 110 have none, 120 was the next day');
 // Waiting cups keep. A clock put back or far ahead neither takes one away nor locks anyone out.
 for(let l=121;l<=160;l++){deal(s);end(s,'won',l>150?4000:7)}assert.equal(cups(s),4);await trip(s);
 s.mode='replay';s.replay=Object.assign(makeLevel(80),{partner:0,charge:0,uses:0,status:'won',bossHP:0});finishBoard(s,s.replay,9);assert.equal(cups(s),4,'not for an old boss');}
// Every new level while it is warm gets one Popper, in the same place every time, and nothing else changes.
let skipped=0;
for(let level=61;level<=400;level++){
 const plain=makeLevel(level),s=fresh(level,{cocoa:{...CUP,used:1,left:FULL,run:0}}),b=deal(s);
 if(!b.cocoa){skipped++;assert.equal(powers(b),powers(plain));continue}
 assert.equal(powers(b),[...powers(plain).split(',').filter(Boolean),'bomb'].sort().join());
 assert.equal(b.rng,plain.rng);assert.deepEqual(b.tiles.map(t=>t?.c),plain.tiles.map(t=>t?.c));assert.deepEqual(b.obstacles,plain.obstacles);
 assert.equal(serve(s,b),null,'once');assert.deepEqual(deal(s).tiles,b.tiles,'a restart before the first move changes nothing');
 if(level%15===1){assert.deepEqual((await trip(s)).journey.tiles,b.tiles);const m=suggest(b);assert.ok(move(b,m.a,m.b).valid)}
}
assert.ok(skipped<4,skipped+' levels without room');
// On a streak the Rocket becomes the better piece, where it lies. The two never add up, and a
// restart or an unstarted board gives the same. Retries start with a Popper, as the streak is for first tries.
for(const streak of [6,12])for(let level=61;level<=400;level+=3){
 const warm=x=>fresh(level,{streak,...x}),s=warm({cocoa:{...CUP,used:1,left:FULL,run:0}}),b=deal(s),p=deal(warm({})),at=p.tiles.findIndex((t,i)=>t?.p==='row'&&!makeLevel(level).tiles[i]?.p);
 if(at<0)continue;
 assert.deepEqual(startPowers(b),[[UPGRADE,'both']]);p.tiles[at].p=UPGRADE;assert.deepEqual(b.tiles,p.tiles);assert.equal(roomFor(b),streak===12?0:1);assert.deepEqual(deal(s).tiles,b.tiles);if(level%30===1)await trip(s);
}
{const s=fresh(147,{streak:12,cocoa:{...CUP,used:1,left:FULL,run:0}});let b=deal(s);end(s,'lost');b=deal(s);assert.deepEqual(startPowers(b),[['bomb','cocoa']]);assert.equal(roomFor(b),1);
 // What the player brought first keeps its place. A full board lets the cup wait.
 const t=fresh(147,{cocoa:{...CUP}});b=deal(t);b.brought=['row','bomb'];drink(t);assert.equal(serve(t,b),null);assert.ok(!cooling(t,b));}
// A level started in time keeps it, and bought moves do too. A level begun before the cup does not change.
{const s=fresh(147,{coins:900,cocoa:{...CUP,used:1,left:500,run:0}});deal(s);assert.ok(cool(s,1000));assert.equal(s.journey.cocoa,true);assert.equal(deal(s).cocoa,true,'also when restarted before a move');
 assert.equal(tellEnd(s),null,'not over a board');end(s,'lost');s.journey=buyMoves(s,s.journey,extendBoard);assert.equal(s.journey.cocoa,true);
 end(s,'won');assert.equal(tellEnd(s),1);assert.equal(tellEnd(s),null);assert.equal(s.cocoa.run,-1);assert.equal(deal(s).cocoa,undefined);await trip(s);
 const t=fresh(147,{cocoa:{...CUP}});deal(t).turn=2;assert.ok(drink(t));assert.equal(serve(t,t.journey),null);t.journey.turn=0;assert.ok(serve(t,t.journey));}
// Not on a replay, in the Daily, a bonus case, a Payday or practice.
for(const mode of ['replay','challenge','bonus','payday','trial','rush'])assert.equal(serve({...fresh(147,{cocoa:{...CUP,used:1,left:FULL,run:0}}),mode},makeLevel(147)),null,mode);
// Time runs only on a level the cup helped, and only in journey mode. Six wins later it says so.
{const s=fresh(147,{cocoa:{...CUP}});assert.ok(!cooling(s,s.journey));assert.ok(drink(s)&&!drink(s));assert.equal(minutesLeft(s),MINUTES);
 deal(s);assert.ok(cooling(s,s.journey));assert.ok(!cooling({...s,mode:'bonus'},s.journey));assert.ok(!cooling(s,makeLevel(3)));assert.ok(!cool(s,0)&&!cool(s,-5)&&!cool(s,NaN));
 for(let k=0;k<6;k++){end(s,'won');deal(s)}assert.equal(s.cocoa.run,6);while(isWarm(s))cool(s,1000);assert.equal(s.cocoa.left,0);assert.ok(!cooling(s,s.journey));
 s.journey.turn=1;end(s,'won');assert.equal(tellEnd(s),7);}
// Only whole, possible cups load. A save from before has none and stays that way.
{const s=fresh(147);assert.equal((await trip(s)).cocoa,undefined);
 for(const bad of [null,[],{},{...CUP,x:1},{...CUP,got:0},{...CUP,got:15},{...CUP,got:1.5},{...CUP,used:2},{...CUP,left:5},{...CUP,used:1,left:FULL+1,run:0},{...CUP,used:1,left:-1,run:0},{...CUP,used:1,left:9,run:-1},{...CUP,run:-2},{...CUP,day:-1},{...CUP,day:'3'}]){
  assert.ok(!validCocoa({...s,cocoa:bad}),JSON.stringify(bad));const t={...s,cocoa:bad};prepCocoa(t);assert.ok(!('cocoa' in t));await assert.rejects(async()=>trip({...s,cocoa:bad}))}
 for(const ok of [CUP,{...CUP,got:14},{...CUP,used:1,left:1,run:0},{...CUP,used:1,run:4},{...CUP,used:1}])assert.equal(JSON.stringify((await trip({...s,cocoa:ok})).cocoa),JSON.stringify(ok));
 for(const [k,v] of [['cocoa',1],['cocoa',false],['cup',true]]){const t=fresh(147);deal(t)[k]=v;await assert.rejects(trip(t))}}
// Cloud: a newer, cooler or later cup may arrive by itself. One that is gone, unused again or warmer may not.
{const a={cocoa:{got:3,used:1,left:400,day:9,run:2}},w=x=>({cocoa:{...a.cocoa,...x}});
 assert.ok(keepsCocoa({},a)&&keepsCocoa(a,a)&&keepsCocoa(a,w({left:0}))&&keepsCocoa(a,w({got:4}))&&keepsCocoa(a,w({used:2,left:FULL})));
 for(const b of [{},w({got:2}),w({used:0,left:0}),w({left:401})])assert.ok(!keepsCocoa(a,b));}
// The same through the real sync: this device uses a cup, the cloud still has it unopened.
{const mem=()=>{const m={};return {getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]}}};
 const before=fresh(147,{cocoa:{...CUP,got:2}});let server={revision:1,savedAt:5,save:JSON.parse(encodeSave(before)),account:'a'},mine=await trip(before),pulled=null;
 const sync=createSync({key:'k',storage:mem(),snapshot:()=>encodeSave(mine),available:()=>true,safeToApply:()=>true,notify(){},replace:s=>{pulled=s;return true},
  request:async({save})=>{if(save)server={revision:server.revision+1,savedAt:6,save,account:'a'};return structuredClone(server)}});
 await sync.run('inspect');await sync.run('push');assert.equal(sync.view().stage,'synced');drink(mine);cool(mine,60000);await sync.run();assert.equal(server.save.cocoa.used,1);assert.equal(pulled,null);
 // Another phone pushed an older cup count. Nothing is taken over without asking.
 server={...server,revision:server.revision+1,save:{...server.save,cocoa:{...CUP,got:2}}};await sync.run();assert.equal(pulled,null);assert.equal(sync.view().stage,'conflict');
}
// Two tabs: the one that was opened first stops saving, so a cup is used once.
{const disk={},storage={getItem:k=>disk[k]??null,setItem:(k,v)=>{disk[k]=String(v)},removeItem:k=>{delete disk[k]}},s=fresh(147,{cocoa:{...CUP}});
 const one=createVault('k','2.7',storage);one.load();assert.ok(one.store(s));const two=createVault('k','2.7',storage),t=two.load();
 assert.ok(drink(t)&&two.store(t));const old=structuredClone(s);drink(old);assert.ok(!one.store(old));assert.equal(JSON.parse(disk.k).cocoa.used,1);
 const again=createVault('k','2.7',storage).load();assert.equal(again.cocoa.left,FULL);assert.equal(cups(again),0);}
// What is drawn. Nothing at all until there is a cup, no seconds, and no selling.
{const s=fresh(147),clean=x=>assert.doesNotMatch(x,/undefined|NaN|coins|\bbuy\b|hurry|second(?!ary)/i,x.slice(0,80));
 assert.equal(cupButton(s),'');assert.doesNotMatch(homeView(s,()=>'',{cup:cupButton(s)}),/hm-go/);
 s.cocoa={...CUP};clean(cupSheet(s,true));assert.match(cupSheet(s),/Save it for later/);assert.match(homeView(s,()=>'',{cup:cupButton(s)}),/hm-go.*co-cup/);
 drink(s);deal(s);s.cocoa.left=61000;for(const x of [cupButton(s),cupSheet(s),cupMark(s,s.journey),startsWith(s.journey),cupArt(0),cupArt(1)])clean(x);
 assert.match(cupButton(s),/2 min/);assert.match(startsWith(s.journey),/Starts with/);s.journey.turn=1;assert.equal(startsWith(s.journey),'');cool(s,FULL);assert.match(cupMark(s,s.journey),/Last sip/);}
const app=readFileSync('dist/app.mjs','utf8');
assert.ok(app.indexOf('cocoa.serve(state())')<app.indexOf("tab='play';persist();enterLevel()"),'served before the board is saved');
console.log('Cocoa passed: a cup every second boss from level '+FIRST+', one a day at most, '+MINUTES+' minutes of play, one Popper on levels 61-400 ('+skipped+' had no room), and nothing lost or doubled by clocks, tabs, reloads or cloud saves.');
