import assert from 'node:assert/strict';
import {policy,actionTime} from './play-policy.mjs';
import {move,suggest,legalMoves,BOSSES,findMatches} from './dist/engine.mjs';
import * as week from './dist/weekend.mjs';
const RealDate=Date;
let now;
globalThis.Date=class extends RealDate{
 constructor(...args){super(...(args.length?args:[now]))}
 static now(){return now}
};
function setDay(index,day=4) {
 const mon=RealDate.UTC(2026,0,5)/86400000;
 const offset=(index+6-(mon+3)/7%6)%6;
 const d=new RealDate(2026,0,5+7*offset+day,12);
 now=d.getTime();
}
const start=(s,view,stage=0,demo=false)=>week.weekAction(s,view,demo,{action:'week-start',stage}).board;
const employee='employee',revenge='revenge';
function simulate(b,k){
 const ai=policy(k),scores=[];
 let duration=0,s=b;
 while(s.status==='playing'){
  const act=k===-1?suggest(s):ai.choose(s);
  duration+=ai.wait(s,act);
  const r=move(s,act.a,act.b,{record:false,measure:true});
  assert.ok(r.valid&&week.afterWeekMove(s,r.state,r.frames,act.a,act.b));
  duration+=actionTime(act,r);s=r.state;scores.push(s.score);
 }
 return {value:b.boss===null?s.score:b.maxHP-s.bossHP,k,scores,duration:Math.round(duration),won:s.status==='won'};
}
if(process.argv.includes('--tune')){
 for(let j=0;j<6;j++){
  setDay(j);
  for(const b of [start({},employee),...[0,1,2].map(i=>start({},revenge,i,true))]){
   const n=250,rows=Array.from({length:n},(_,k)=>simulate(b,k)).sort((a,b)=>a.value-b.value);
   const hint=simulate(b,-1).value;
   console.log(j,b.weekName,/[A-Z]/.test(b.weekName),[.10,.18,.25,.30,.36,.40,.5,.66,.75,.9].map(x=>rows[Math.floor(n*x)].value).join(','),'hint',hint,'s',Math.round(rows.reduce((a,r)=>a+r.duration,0)/n),'wins',rows.filter(r=>r.won).length*100/n);
   if(b.weekEvent===employee)for(const x of [.15,.46,.73]){
    const row=rows[Math.floor(n*x)];console.log(row.k,JSON.stringify(row.scores));
   }
  }
 }
}

const seeds=[[41,39,188],[219,53,47],[235,19,157],[85,28,125],[242,81,125],[12,177,162]];
const profile=()=>({mode:'trial',benefits:{},stars:{1:3},coins:100,streak:5,journey:{level:2},boosts:{cut:3,cross:7,prism:1}});
const draw=i=>'<i data-sprite="'+i+'"></i>';
const clean=html=>{assert.ok(html.length>0);assert.doesNotMatch(html,/NaN|undefined|null/)};
function play(b,k=-1){
 const ai=policy(k);
 assert.ok(b);
 assert.equal(findMatches(b).length,0);
 assert.ok(legalMoves(b,1).length);
 const initial=b;
 clean(week.weekIntro(b,draw));
 while(b.status==='playing'){
  const act=k===-1?suggest(b):ai.choose(b);
  ai.wait(b,act);
  const {state,valid,frames}=move(b,act.a,act.b);
  assert.ok(valid&&week.afterWeekMove(b,state,frames,act.a,act.b));
  b=state;
  clean(week.weekHUD(b));clean(week.weekMeta(b));clean(week.weekAnnouncement(b));
  if(b.weekEvent===employee&&k>=0)assert.ok(week.weekHUD(b).includes('>'+b.score.toLocaleString('en-US')+'</b>'),'The recorded ghost follows this exact run.');
 }
 assert.ok(b.turn<=initial.initialMoves);
 return b;
}
function file(s,b){
 s.trial=b;
 assert.equal(week.fileWeek(s,b),true);
 clean(week.weekResult(s,b,draw));
 assert.equal(week.fileWeek(s,b),false);
 assert.equal(week.validWeek(s),true);
}
const sample=profile();
week.prepWeek(sample);
for(let j=0;j<6;j++){
 setDay(j);
 const s=profile();
 week.prepWeek(s);
 assert.equal(week.validWeek(s),true);
 clean(week.weekPage(s,draw,employee,false));
 clean(week.weekPage(s,draw,revenge,false));
 for(let i=0;i<3;i++){
  const b=play(start(s,employee),seeds[j][i]);
  assert.equal(b.status,'won');
  assert.equal(b.turn,9);
  file(s,b);
  assert.equal(b.reward,[10,20,35][i]);
  file(s,play(start(s,employee),seeds[j][i]));
  assert.equal(s.trial.reward,0);
 }
 assert.equal(s.coins,165);
 assert.equal(start(s,revenge,1),undefined);
 for(let i=0;i<3;i++){
  const before=structuredClone(sample.benefits),balance=sample.coins;
  const trial=play(start(sample,revenge,i,true));
  assert.ok(BOSSES[trial.boss].rival);
  assert.ok(trial.practiceWeek);
  file(sample,trial);
  assert.deepEqual(sample.benefits,before);
  assert.equal(sample.coins,balance);
  const b=play(start(sample,revenge,i));
  assert.equal(b.status,'won');
  file(sample,b);
  assert.equal(b.reward,[10,15,25][i]);
  assert.equal(b.newPin,i===2);
  const repeat=play(start(sample,revenge,i));
  file(sample,repeat);
  assert.equal(repeat.reward,0);
  assert.ok(!repeat.newPin);
 }
 assert.equal(Object.keys(sample.benefits.week).length,j+1);
 assert.equal(sample.coins,100+50*(j+1));
 assert.deepEqual(sample.journey,{level:2});assert.equal(sample.streak,5);
 assert.deepEqual(sample.stars,{1:3});assert.deepEqual(sample.boosts,profile().boosts);
}
assert.match(week.weekPage(sample,draw,revenge,false),/6\/6/);

setDay(2,0);
const s=profile();
week.prepWeek(s);
assert.equal(start(s,revenge),undefined);
assert.equal(start(s,employee,1),undefined);
assert.ok(start(s,revenge,2,true).practiceWeek);
assert.ok(!week.weekPage(s,draw,revenge,false).includes('data-practice="0"'));
const prior=structuredClone(s.benefits);
file(s,play(start(s,employee,0,true),seeds[2][2]));
assert.deepEqual(s.benefits,prior);assert.equal(s.coins,100);
const invalid=play(start(s,employee),seeds[2][0]);
s.trial=invalid;
invalid.score+=1000;assert.equal(week.fileWeek(s,invalid),false);
invalid.score-=1000;invalid.weekMoves[0]=[81,0];assert.equal(week.fileWeek(s,invalid),false);
const expired=play(start(s,employee),seeds[2][2]);
setDay(3,0);
file(s,expired);
assert.equal(s.coins,100);assert.equal(expired.weekExpired,true);
assert.equal(week.validWeek({}),true);
for(const bad of [null,[],{fake:0},{3:{best:-1,cleared:0}},{1:{best:3,cleared:4}},{2:{best:2,cleared:1,a:true}}]){
 assert.equal(week.validWeek({benefits:{week:bad}}),false);
}

setDay(4,5);
const live=profile(),expected={};
for(const event of [employee,revenge]){
 let b=start(live,event);
 for(let i=0;i<3;i++){
  const {a,b:to}=legalMoves(b)[0],result=move(b,a,to);
  assert.ok(week.afterWeekMove(b,result.state,result.frames,a,to));
  b=result.state;
  assert.equal(week.trackWeek(live,b),true);
 }
 expected[event]=b;
}
assert.equal(week.validWeek(live),true);
const loaded=JSON.parse(JSON.stringify(live));
for(const event of [employee,revenge]){
 const before=structuredClone(loaded.benefits);
 const trial=play(start(loaded,event,0,true));
 week.trackWeek(loaded,trial);
 file(loaded,trial);
 assert.deepEqual(loaded.benefits,before);
 loaded.trial=null;
 assert.match(week.weekPage(loaded,draw,event,false),/week-resume/);
 assert.doesNotMatch(week.weekPage(loaded,draw,event,true),/week-resume/);
 const resumed=week.weekAction(loaded,event,false,{action:'week-resume'}).board;
 assert.deepEqual(resumed,expected[event]);
 const bad=structuredClone(loaded);
 bad.benefits.runs[event].moves[0]=[81,81];assert.equal(week.validWeek(bad),false);
 const run=play(resumed);
 assert.equal(week.trackWeek(loaded,run),true);
 file(loaded,run);
 assert.equal(loaded.benefits.runs[event],undefined);
}
assert.equal(week.validWeek(loaded),true);
console.log('Six schedules, 18 ghost replays, 18 boss stages, pin collection, trial reconstruction, expiry, promotions, demos and idempotence passed.');
