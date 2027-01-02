// Wins in a row multiply the weekly items, and the week's race. The factor is the one Play promised, a loss keeps
// what it found, nobody gets less than before, nobody is last, and Monday's prize knows no place.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TIMES,OPENS,timesAt,timesFor,timesView,MOST_TIMES,MOST_LEVELS} from './dist/times.mjs';
import {timesPart,timesTag} from './dist/times-ui.mjs';
import {race,office,raceFamily,placeOf,ribbonOf,mondayCoins,foundIn,MONDAY,PLANT} from './dist/race.mjs';
import {racePart,lastRace,overWords,placeWords} from './dist/race-ui.mjs';
import {SOURCES,RANKS,PLUS,TOP,LAST_RANK,MOST,needOf,ranksAt,rankPrize,thirdKeep,keepId,sourceOf} from './dist/caseladder.mjs';
import {collectItems,timesItems,noted,caseReceipt,caseView,prepCase,weekOver,firstTimes,validCase,keepsCase,thisWeek,storyAt,lastWeek,isTough} from './dist/caseweek.mjs';
import {weekBar,barSteps,barGain,noteGain,caseWin,caseLine,caseCard} from './dist/caseweek-ui.mjs';
import {shapeKeep} from './dist/caseshape.mjs';
import {findGood} from './dist/catalog.mjs';
import {treasureArt} from './dist/treasures.mjs';
import {init,finishBoard,today} from './dist/progress.mjs';
import {prepBenefits,cycle} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {prepEvents} from './dist/events.mjs';
import {makeLevel} from './dist/engine.mjs';
import {inARow} from './dist/streak.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
const DAY=Date.UTC(2027,0,6)/864e5,WEEK=thisWeek(DAY),T=sourceOf(storyAt(WEEK)),clone=x=>JSON.parse(JSON.stringify(x));
const save=(highest=151,x={})=>{const s={version:2,mode:'journey',coins:0,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,2])),streak:0,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0},settings:{},seen:{},journey:null,...x};init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepEvents(s,DAY);s.benefits.case={weeks:{},roses:0};weekOver();return s};
const clean=h=>{assert.doesNotMatch(h,/undefined|NaN|null|\[object/);return h};
// A board that found n items, through the same door as a move.
const find=(s,b,n,day=DAY)=>{const t=sourceOf(storyAt(thisWeek(day))),x=SOURCES[t],all=Array.from({length:n},(_,i)=>i);return collectItems(s,all.map(()=>({c:x.c??0,...(x.fired?{p:'row'}:{})})),b,[{kind:'clear',indices:all,created:all,removedObstacles:all,state:{tiles:all.map(()=>({c:0,p:x.made?.[0]||'row'}))}}],day)};
const play=(s,status,n,level=s.highest,day=DAY)=>{const b=Object.assign(makeLevel(level),{partner:0,charge:0,uses:0,status});s.journey=b;if(n)find(s,b,n,day);finishBoard(s,b,day);return b};

/* ---- The steps ---- */
assert.ok(TIMES.length<=5);assert.deepEqual([0,1,2,3,4,5,9,10,400].map(timesAt),[1,1,1,2,2,3,3,5,5]);
SOURCES.forEach((x,t)=>{for(const worth of [1,2])for(const times of [1,2,3,5])for(const n of [0,1,3,40,200,900]){
 const {all,extra}=timesFor(t,n,worth,times);assert.ok(all<=MOST_TIMES&&all>=worth);assert.ok(extra>=0&&extra<=MOST_LEVELS*x.rate,'never absurd');assert.ok(extra<=n*(all-worth));if(times===1)assert.equal(extra,0)}});
assert.equal(timesFor(0,10,2,5).all,6,'tough and a long row together');assert.equal(timesFor(0,10,2,2).all,4);

/* ---- A whole row, through the real win ---- */
{const s=save(151);let k=0;
 for(let won=0;won<12;won++){const level=s.highest,w=isTough(level)?2:1,was=inARow(s);assert.equal(was,won);const b=play(s,'won',4,level);k+=4*w+timesFor(T,4,w,timesAt(was)).extra;
  assert.equal(foundIn(s,WEEK),k,'win '+(won+1));assert.equal(caseReceipt(s,b,DAY).times,timesAt(was)>1?timesFor(T,4,w,timesAt(was)).all:1,'the factor that stood on Play');
  const r=caseReceipt(s,b,DAY);assert.equal(r.before+r.found,r.n);assert.equal(r.here,4);assert.equal(finishBoard(s,b,DAY),false);assert.equal(foundIn(s,WEEK),k,'once');assert.ok(validCase(s.benefits))}
 // A loss keeps what it found and nothing more, and the row starts again.
 const b=play(s,'lost',4);assert.equal(caseReceipt(s,b,DAY).times,1);k+=4*(isTough(s.highest)?2:1);assert.equal(foundIn(s,WEEK),k);assert.equal(timesView(s).times,1);
 const c=play(s,'won',4);assert.equal(caseReceipt(s,c,DAY).times,1);
 // Replays and practice are never multiplied.
 const r=save(151,{streak:20});for(const mode of ['replay','trial','challenge']){r.mode=mode;const x={level:20};assert.deepEqual(timesItems(r,{...x,clues:4},20,DAY),[])}}
// A board that lay open over Sunday night multiplies only what this week found.
{const s=save(152,{streak:5}),b=Object.assign(makeLevel(152),{partner:0,charge:0,uses:0});s.journey=b;find(s,b,6);find(s,b,2,DAY+7);b.status='won';finishBoard(s,b,DAY+7);
 assert.equal(foundIn(s,WEEK),6);assert.equal(foundIn(s,WEEK+1),6);assert.equal(caseReceipt(s,b,DAY+7).found,6);assert.equal(b.clues,2)}
// Before its level there is none of it, and the week is as it was.
{const s=save(OPENS-1,{streak:12});assert.doesNotMatch(caseCard(s,()=>'',DAY),/class="tm"|class="rc"/);assert.doesNotMatch(weekBar(s,new Date(2027,0,6,12)),/wb-tag/);const b=play(s,'won',4);assert.equal(foundIn(s,WEEK),4*(isTough(OPENS-1)?2:1));assert.equal(caseReceipt(s,b,DAY).times,1);assert.match(caseCard(s,()=>'',DAY),/class="tm"/);
 const early=save(60);early.benefits.case.weeks={[WEEK]:{n:0,p:0,t:T,k:needOf(T,5),q:5}};prepCase(early,cycle(),DAY+7);assert.equal(early.coins,0);assert.equal(weekOver(),null)}
// The first time is told once.
{const s=save(151,{streak:3}),a=play(s,'won',4);assert.equal(firstTimes(s,a,DAY),2);const b=play(s,'won',4);assert.equal(firstTimes(s,b,DAY),0);const c=play(s,'won',4,s.highest,DAY+7);assert.equal(firstTimes(s,c,DAY+7),0)}
// Nothing found, nothing multiplied.
{const s=save(152,{streak:12});assert.equal(caseReceipt(s,play(s,'won',0),DAY),null)}

/* ---- Nobody gets less than before ---- */
{const coins=r=>rankPrize(r).coins||0;
 SOURCES.forEach((x,t)=>{const top=needOf(t,TOP),step=v=>{const g=v<40?1:v<150?5:10;return Math.max(1,Math.round(v/g)*g)},eight=step(8*x.rate);let was=0,now=0,a=0,c=0;
  for(let n=0;n<=Math.round(1000*x.rate);n+=Math.max(1,Math.round(x.rate/4))){const old=n<top?RANKS.filter((_,i)=>n>=needOf(t,i+1)).length:Math.min(MOST,TOP+Math.floor((n-top)/eight)),q=ranksAt(t,n);
   assert.ok(q>=old,x.id+' '+n);while(a<old)was+=++a>TOP?60:coins(a);while(c<q)now+=coins(++c);assert.ok(now>=was,x.id+' at '+n+' without any row')}
  // With help: always climbing, never later than without it, and what is missing only ever shrinks.
  for(const e of [0,1,5,20,60,300].map(k=>Math.round(k*x.rate))){
   for(let r=1;r<LAST_RANK+5;r++){assert.ok(needOf(t,r+1,e)>needOf(t,r,e));assert.equal(ranksAt(t,needOf(t,r,e),e),r);assert.equal(ranksAt(t,needOf(t,r,e)-1,e),r-1);if(r<=10)assert.equal(needOf(t,r,e),needOf(t,r),'the first ten are the same for everybody')}
   for(let bare=0;bare<300*x.rate;bare+=Math.ceil(7*x.rate)){const q=ranksAt(t,bare+e,e);assert.ok(q>=ranksAt(t,bare),'nobody gets less with a row');
    for(const [b,more] of [[1,0],[3,6],[10,40]])assert.ok(needOf(t,q+1,e+more)-(bare+b+e+more)<needOf(t,q+1,e)-(bare+e),'what is missing shrinks')}}});
 assert.ok(PLUS.every(([,p])=>Object.keys(p).every(k=>k==='coins'||k==='keep')),'coins and decorations only');assert.ok(PLUS.every(([,p])=>!p.coins||p.coins>=60&&p.coins<=200));
 for(let w=WEEK;w<WEEK+120;w++){const t=sourceOf(storyAt(w)),id=thirdKeep(t,w,!!shapeKeep(w,true));assert.ok(findGood('treasure',id)?.won);assert.notEqual(id,shapeKeep(w,true)||keepId(t,true),'not the golden one of the same week');assert.match(clean(treasureArt(id)),/<svg/)}}
// The whole ladder, paid once each, with a row and without.
{const s=save(200,{streak:30});let got=[];for(let i=0;i<400&&caseView(s,DAY).q<LAST_RANK+2;i++){const b={level:152,status:'won'};got.push(...find(s,b,SOURCES[T].rate),...timesItems(s,b,30,DAY))}
 assert.deepEqual(got.map(x=>x.rank),got.map((_,i)=>i+1));assert.ok(got.length>=LAST_RANK);assert.ok(s.rewards.treasures[thirdKeep(T,WEEK,!!shapeKeep(WEEK,true))]);assert.ok(validCase(s.benefits));clean(caseCard(s,()=>'',DAY));}
// Far above rank 24 by playing alone: still every rank once, and a sheet shows only its own.
{const s=save(200);let got=[];while(caseView(s,DAY).q<TOP+45){const b={level:152},n=find(s,b,Math.round(SOURCES[T].rate*1.5));got.push(...n);assert.deepEqual(caseReceipt(s,b,DAY).ranks,n.map(x=>x.rank));assert.ok(got.length<2000)}assert.deepEqual(got.map(x=>x.rank),got.map((_,i)=>i+1));clean(weekBar(s,new Date(2027,0,6,12)));clean(caseCard(s,()=>'',DAY))}

/* ---- The race ---- */
for(let w=WEEK;w<WEEK+60;w++){const t=sourceOf(storyAt(w)),rate=SOURCES[t].rate,o=office(w,t);
 assert.equal(o.length,5);assert.equal(o.at(-1).who,PLANT);assert.equal(o.at(-1).n,0);assert.ok(o.every((x,i)=>!i||x.n<o[i-1].n));assert.ok(o[0].n/rate<=24,'first place is within a casual week');assert.deepEqual(office(w,t),o,'fixed beforehand');
 for(const n of [0,1,o[0].n]){const s=save();s.benefits.case.weeks[w]={n:0,p:0,t,k:n,q:0};const r=race(s,w,t),me=r.find(x=>x.me);assert.ok(me.place<r.length,'never last, with '+n);if(n===o[0].n)assert.equal(me.place,1,'level with the first is first')}}
// People on this device: own numbers, no face twice, whatever their saves hold.
{const s=save();s.benefits.case.weeks[WEEK]={n:0,p:0,t:T,k:50,q:1};const other=k=>({benefits:{case:{weeks:{[WEEK]:{k}}}}}),folk=[{id:'first',face:2,name:'<b>Mo</b>',on:true,save:other(1)},{id:'b',face:13,name:'',on:false,save:other(50)},{id:'c',face:0,name:'Ada',on:false,save:other('x')},{id:'d',face:20,name:'Lu',on:false,save:null}];
 raceFamily(look=>folk.map(({save:x,...p})=>({...p,got:look(x)})));const r=race(s,WEEK,T),faces=r.map(x=>x.who);
 assert.equal(new Set(faces).size,faces.length,'no face twice');assert.equal(r.filter(x=>!x.office).length,4);assert.equal(r.find(x=>x.me).n,50,'the save in hand, not the one on the disk');assert.ok(r.findIndex(x=>x.me)<r.findIndex(x=>x.who===13));assert.equal(r.at(-1).who,PLANT);assert.equal(r.find(x=>x.name==='Ada').n,0);
 const h=clean(racePart(s,caseView(s,DAY),()=>'<i></i>','<svg></svg>'));assert.doesNotMatch(h,/<b>Mo<\/b>/);assert.match(h,/&#60;b&#62;Mo/);assert.match(h,/From the office/);
 for(const bad of [()=>{throw Error()},()=>null,()=>[],()=>[{face:0,name:'x',on:false,got:NaN}]]){raceFamily(bad);assert.equal(race(s,WEEK,T).filter(x=>x.me).length,1)}raceFamily(null)}
assert.deepEqual([1,2,3,4,11,12,13,21].map(placeWords),['1st','2nd','3rd','4th','11th','12th','13th','21st']);assert.deepEqual([1,2,3,4,9].map(ribbonOf),[1,2,3,4,4]);

/* ---- Monday ---- */
assert.ok(MONDAY.every(([,c],i)=>!i||c>MONDAY[i-1][1]));
{const s=save();s.benefits.case.weeks={[WEEK]:{n:0,p:0,t:T,k:needOf(T,10),q:10},[WEEK-3]:{n:14,p:3}};prepCase(s,cycle(),DAY);assert.equal(s.coins,0,'not before the week is over');
 prepCase(s,cycle(),DAY+7);const e=noted(WEEK,s.benefits.case.weeks[WEEK]).place;assert.equal(s.coins,mondayCoins(10));assert.ok(e>=1);assert.deepEqual(weekOver(),{week:WEEK,place:e,coins:60});assert.equal(weekOver(),null);
 for(const d of [DAY+7,DAY,DAY+30])prepCase(s,cycle(),d);assert.equal(s.coins,60,'once');assert.equal(lastWeek(s,DAY+7).place,e);assert.match(clean(lastRace(lastWeek(s,DAY+7))),/Last week/);assert.match(overWords({place:2,coins:30}),/2nd place. 30 coins/);
 // By what was found: the same coins in first and in last but one place.
 const pay=f=>{raceFamily(f);const x=save();x.benefits.case.weeks={[WEEK]:{n:0,p:0,t:T,k:needOf(T,5),q:5}};prepCase(x,cycle(),DAY+7);raceFamily(null);return [x.coins,noted(WEEK,x.benefits.case.weeks[WEEK]).place]};
 const alone=pay(null),last=pay(()=>[{face:0,on:true,name:''},...[1,3,5,6,8].map(face=>({face,name:'',on:false,got:1e6}))]);assert.equal(alone[0],last[0]);assert.ok(last[1]>alone[1]);
 const none=save();none.benefits.case.weeks={[WEEK]:{n:0,p:0,t:T,k:0,q:0}};prepCase(none,cycle(),DAY+7);assert.equal(none.coins,0);assert.equal(weekOver(),null)}

/* ---- The save ---- */
// No name that version 2.9 does not know: what is new lives in a number it reads and keeps.
{const s=save(148,{streak:5}),b=play(s,'won',9),w=s.benefits.case.weeks[WEEK];assert.equal(caseReceipt(s,b,DAY).times,3);assert.deepEqual(noted(WEEK,w),{extra:18,place:0});
 s.benefits.case.weeks[WEEK-1]={n:0,p:0,t:5,k:9,q:2};s.benefits.case.weeks[WEEK-2]={n:0,p:0,t:5,k:9,q:2};prepCase(s,cycle(),DAY+7);assert.deepEqual(noted(WEEK,w),{extra:18,place:w.n%16});assert.ok(w.n%16>0);assert.equal(s.benefits.case.weeks[WEEK-2].n,0,'no race before there was one');assert.ok(noted(WEEK-1,s.benefits.case.weeks[WEEK-1]).place>0);weekOver();
 for(const x of Object.values(s.benefits.case.weeks))assert.ok(Object.keys(x).every(k=>'nprtkq'.includes(k)));
 const boards='once free told brought cocoa cup clues purse streakStart'.split(' ');assert.ok(!Object.hasOwn(b,'times')&&boards.includes('clues'));
 const a=s.benefits,c=clone(a);c.case.weeks[WEEK].n-=w.n%16;assert.ok(!keepsCase(a,c),'a copy never takes Monday back');assert.ok(keepsCase(a,clone(a)));
 for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};s.settings={theme:'dark',music:true,sound:true,motion:true,musicVolume:40,soundVolume:72,muted:false};for(const g of s.journey.goals)g.done=g.total;s.journey.introduced=true;
 const back=await readSave(new Blob([encodeSave(s)]));assert.deepEqual(back.benefits.case,s.benefits.case);assert.equal(caseReceipt(back,back.journey,DAY).times,3);}
// A week that was under way on the oldest rules: its number makes room, grows only, and is no place.
for(let n=1;n<=40;n++){const s=save();s.benefits.case.weeks={[WEEK]:{n,p:0}};prepCase(s,cycle(),DAY);const w=s.benefits.case.weeks[WEEK];assert.ok(w.n>=n);assert.equal(noted(WEEK,w).place,0);prepCase(s,cycle(),DAY+7);assert.ok(noted(WEEK,w).place>0);weekOver()}

// The very first race, in a week that may hold a number from the oldest rules.
for(const n of [0,1,17,35]){const s=save();s.benefits.case.weeks={[WEEK-1]:{n,p:0,t:5,k:9,q:2}};const w=s.benefits.case.weeks[WEEK-1];assert.equal(noted(WEEK-1,w).place,0);for(let i=0;i<3;i++)prepCase(s,cycle(),DAY);assert.equal(s.coins,mondayCoins(2));assert.ok(noted(WEEK-1,w).place>0);assert.ok(validCase(s.benefits));weekOver()}

/* ---- What is said ---- */
for(let n=0;n<14;n++){const s=save(151,{streak:n}),h=clean(timesPart(s,'keys')),t=timesAt(n);assert.equal(h.match(/aria-current/g).length,1);assert.match(h,new RegExp('class="t'+t+' on"'));assert.equal(h.match(/<li/g).length,TIMES.length);assert.doesNotMatch(h,/los[te]|sorry|oops|buy|coins/i);
 const bar=clean(weekBar(s,new Date(2027,0,6,12)));assert.equal(/wb-tag/.test(bar),t>1);if(t>1)assert.match(bar,new RegExp('>x'+t+'<'))}
assert.equal(timesTag(1),'');
// The jump of the number: once, for the level that was just won.
{const now=new Date(),day=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/864e5,s=save(151,{streak:5});barSteps(s,day);const b=play(s,'won',4,151,day);noteGain(s,b,day);s.journey=null;const g=barGain(s,day);assert.ok(!isTough(151));assert.deepEqual([g.found,g.total],[4,12]);assert.match(g.tag,/x3/);barSteps(s,day);assert.equal(barGain(s,day),null);noteGain(s,b,day);assert.equal(barGain(s,day),null,'told already');
 const w=caseWin(s,b,day);if(!w.page){clean(w.html);assert.match(w.html,/x3/)}clean(caseLine(s,b,'',day))}
const css=readFileSync(new URL('./dist/times.css',import.meta.url),'utf8');assert.doesNotMatch(css,/infinite/);
console.log('Wins in a row and the race passed: '+TIMES.length+' steps, '+LAST_RANK+' ranks, nobody last, nobody with less than before.');
