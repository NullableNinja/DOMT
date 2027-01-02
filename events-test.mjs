// Time card and mini games: every prize is paid once, whatever the clock does.
import assert from 'node:assert/strict';
import {prepEvents,validEvents,keepsEvents,finishLevel,cardView,seals,gamePays,gameCoins,finishGame,gameOfDay,newsDue,weekOf,monthOf,freshStamp,CARD,SMALL,stampPrize,GAME_IDS,GAME_PRIZES} from './dist/events.mjs';
import {eventsPage} from './dist/events-ui.mjs';
import {todayPage} from './dist/today-page.mjs';
import {prizeFor,worth} from './dist/stamps.mjs';
import {GAMES,tierOf} from './dist/minigames.mjs';
import {plan,grade,laneMap} from './dist/game-plane.mjs';
import {marksOn} from './dist/game-stamp.mjs';
import {SCHEDULE,prepSchedule,isOpen,dueIntro,introduce} from './dist/schedule.mjs';
import {init,today,dayIndex} from './dist/progress.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';

const at=(y,m,d)=>Date.UTC(y,m-1,d)/86400000,draw=i=>'['+i+']',clone=x=>JSON.parse(JSON.stringify(x));
const base=(highest=200)=>({coins:0,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1,1:1},equipped:0,boosts:{cut:0,cross:0,prism:0},
 settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null});
const load=(s,day)=>{init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);const note=prepEvents(s,day);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};return Object.assign(s,{}),note};
const fresh=(highest,day)=>{const s=base(highest);load(s,day);return s};
const end=(status='won',boss=null)=>({status,boss,level:5});
const wealth=s=>[s.coins,s.boosts.cut,s.boosts.cross,s.boosts.prism];

// One stamp a day, for the first win. A loss and practice never stamp.
{const d=at(2027,3,5),s=fresh(200,d);
 assert.equal(finishLevel(s,end('lost'),0,d),'');assert.ok(!freshStamp());
 assert.equal(finishLevel(s,end(),2,d),'Clocked in · 1 day · +10 coins');assert.ok(freshStamp('clock'));assert.ok(!freshStamp('clock'));assert.ok(freshStamp());assert.ok(!freshStamp());
 assert.equal(finishLevel(s,end(),2,d),'');assert.equal(cardView(s,d).list.length,1);
 s.mode='trial';assert.equal(finishLevel(s,end(),3,d+1),'');assert.equal(finishLevel(s,{...end(),practiceWeek:true},0,d+1),'');
 assert.match(finishLevel(s,{...end(),practiceWeek:false},0,d+1),/2 days · \+20 coins/);assert.match(finishLevel(s,{...end(),practiceRival:false},0,d+2),/3 days/);
 s.mode='journey';assert.equal(finishLevel(s,{status:'playing'},0,d+3),'');
}
// Every stamp pays on the spot, in any order, and each pays once.
{const s=fresh(200,at(2027,1,1)),days=[31,2,17,5,9,28,3,11,20,1,15,26,7,30,22,13,24,18,6,10,29,4,8,12,14,16];
 for(const [i,d] of days.entries()){const day=at(2027,1,d),had=clone(wealth(s)),p=prizeFor(s,i+1),next=cardView(s,day).next;assert.deepEqual(next,p);finishLevel(s,end(),0,day);
  assert.deepEqual(wealth(s),[had[0]+(p.coins||0),had[1]+(p.tool==='cut'),had[2]+(p.tool==='cross'),0]);assert.equal(finishLevel(s,end(),0,day),'')}
 assert.deepEqual(wealth(s),[Array.from({length:26},(_,i)=>stampPrize(i+1)).reduce((n,p)=>n+(p.treat?10:p.coins||0),0),1,1,0]);assert.deepEqual([s.rewards.helpers.row,s.rewards.helpers.bomb],[[1,0],[1,0]]);assert.deepEqual(seals(s),[monthOf(at(2027,1,1))]);
 const before=clone(wealth(s));
 // Into February, back to January, forward again and a reload each time.
 for(const day of [at(2027,2,1),at(2027,1,15),at(2026,6,1),at(2027,2,1)]){const t=clone(s);assert.equal(prepEvents(t,day),'');assert.deepEqual(wealth(t),before);assert.equal(cardView(t,at(2027,1,1)).list.length,26)}
 assert.equal(cardView(s,at(2027,2,1)).list.length,0);assert.equal(cardView(s,at(2027,2,1)).size,28);assert.equal(cardView(s,at(2028,2,1)).size,29);assert.equal(cardView(s,at(2027,12,1)).size,31);
}
// Cards from before. This month's small stamps are paid now, big ones only if they never were,
// and a month that ended owes no more than it did then.
{const mk=(y,m,n,p)=>{const s=fresh(200,at(2026,1,1));s.events.cards[monthOf(at(y,m,1))]={d:2**n-1,p,g:[0,0,0]};return s},day=at(2027,4,20);
 for(const [n,p,coins,cut,cross] of [[1,0,10,0,0],[2,1,10,0,0],[2,0,30,0,0],[9,3,70,0,0],[9,1,70,1,0],[13,7,100,0,0],[18,7,140,0,1],[25,31,200,0,0],[25,0,320,1,1]]){
  const s=mk(2027,4,n,p);assert.ok(validEvents(s));const old=clone(s);
  assert.match(prepEvents(s,day),/^Prizes paid/);assert.deepEqual(wealth(s),[coins,cut,cross,0],n+' stamps');
  assert.ok(validEvents(s)&&keepsEvents(old,s)&&!keepsEvents(s,old));
  for(const d of [day,at(2027,5,1),day,at(2027,5,2)])assert.equal(prepEvents(s,d),'');
  if(n<20){const c=s.coins;assert.match(finishLevel(s,end(),0,at(2027,4,28)),/Clocked in/);assert.equal(s.coins-c,prizeFor(s,n+1).coins||0)}
 }
 const done=mk(2027,3,9,1);assert.equal(prepEvents(done,day),'Prizes paid · +1 Scissors');assert.equal(prepEvents(done,day),'');assert.ok(!('t' in done.events.cards[monthOf(at(2027,3,1))]));
}
// The weekly goals have ended. Old weeks still pay what they owe, and the week it happened pays every goal that was started.
{const day=at(2027,6,9),id=weekOf(day),s=fresh(200,day);delete s.events.done;delete s.events.today;
 s.events.weeks={[id-1]:{l:200,g:['clears','bosses','wins'],n:[1500,0,3],p:0},[id]:{l:200,g:['made','skills','stars'],n:[75,1,0],p:1}};const old=clone(s);assert.ok(validEvents(s));
 assert.equal(prepEvents(s,day),'Prizes paid · +40 coins');assert.ok(keepsEvents(old,s));
 for(const d of [day,day+7,day-7,day])assert.equal(prepEvents(s,d),'');
 const all=clone(old);all.events.weeks[id].n=[1,1,1];assert.equal(prepEvents(all,day),'Prizes paid · +60 coins · +1 Crosscut');assert.equal(all.events.weeks[id].p,15);
}
// Mini games: the best game of the day sets the prize, and a better one pays the difference.
{const day=at(2027,2,10),s=fresh(200,day);s.schedule.open.games=0;
 assert.ok(gamePays(s,day));assert.deepEqual(finishGame(s,'rush',0,0,day),{coins:GAME_PRIZES[0],best:false});assert.ok(gamePays(s,day));assert.equal(finishGame(clone(s),'rush',1,0,day).coins,0);
 assert.deepEqual(finishGame(s,'plane',1500,2,day),{coins:15,best:true});assert.ok(!gamePays(s,day));assert.deepEqual(finishGame(s,'plane',900,1,day),{coins:0,best:false});assert.equal(s.coins,25);assert.equal(gameCoins(s,day),25);
 const steps=fresh(200,day);steps.schedule.open.games=0;assert.deepEqual([1,0,1,2,2].map(t=>finishGame(steps,'rush',5,t,day).coins),[15,0,0,10,0]);assert.ok(validEvents(steps));
 assert.equal(finishGame(clone(s),'peel',9,2,day+1).coins,25);
 const back=clone(s);assert.equal(finishGame(back,'peel',9,2,day-1).coins,25);assert.equal(finishGame(back,'peel',9,2,day).coins,0);assert.equal(finishGame(back,'peel',9,2,day-1).coins,0);
 assert.equal(cardView(s,day).list.length,0,'a mini game is not a level');
 assert.equal(new Set([day,day+1,day+2].map(gameOfDay)).size,3);assert.equal(finishGame(s,'nope',5,2,day+1).coins,0);
 const shut=base(110);shut.schedule={open:{shuffle:3}};load(shut,day);assert.equal(finishGame(shut,'rush',5000,2,day).coins,0);
 for(const id of GAME_IDS)for(const calm of [false,true]){const marks=GAMES[id][calm?'calm':'tiers'];assert.ok(marks[0]<marks[1]);assert.equal(tierOf(id,0,calm),0);assert.equal(tierOf(id,marks[0],calm),1);assert.equal(tierOf(id,marks[1],calm),2)}
}
// Every flight can be flown: the next spot is always within reach, and the calm map has a clear path.
for(let i=0;i<300;i++){
 const {list,end}=plan();let x=0,y=400;
 for(const o of list.filter(o=>o.kind!=='fan')){assert.ok(Math.abs(o.x)<=.95);if(o.kind==='target'){assert.ok(Math.abs(o.x-x)<=1.3);assert.ok(o.y-y>=130)}x=o.x;y=o.y}
 assert.ok(end>8000&&end<10500);
 const map=laneMap();let lanes=[2];for(const {row} of map){lanes=[0,1,2,3,4].filter(k=>row[k]!=='desk'&&lanes.some(l=>Math.abs(l-k)<2));assert.ok(lanes.length)}
 assert.ok(lanes.includes(2));
}
assert.deepEqual([grade(0)[1],grade(30)[1],grade(50)[1],grade(90)],[100,50,25,null]);assert.deepEqual([1,8,18].map(marksOn),[1,2,3]);

// Saves. Older ones load unchanged, new data survives the trip, damaged data is refused.
{const old=base(300);init(old);today(old);prepareExtras(old);prepBenefits(old);for(const k of ['seen','certified','finds','records','stamps'])old[k]??={};
 assert.ok(validEvents(old));const back=await readSave(new Blob([encodeSave(old)]));assert.equal(back.events,undefined);
 const kept=clone(old);load(old,at(2027,1,4));const {events,schedule,...rest}=old;assert.deepEqual(clone(rest),kept);
 old.events.weeks={[weekOf(at(2027,1,4))]:{l:300,g:['made','skills','stars'],n:[75,1,0],p:1}};finishLevel(old,end(),1,at(2027,1,4));finishGame(old,'peel',1400,1,at(2027,1,4));old.events.met=2;
 assert.deepEqual((await readSave(new Blob([encodeSave(old)]))).events,clone(old.events));
 const good=old.events,w=Object.keys(good.weeks)[0],m=Object.keys(good.cards)[0];
 for(const spoil of [e=>{e.done={[m]:[-1,0,0,0]}},e=>{e.extra=1},e=>{e.cards[m].d=-1},e=>{e.cards[m].p=32},e=>{e.cards[m].t=2},e=>{e.cards[m].t=-1},e=>{e.cards.x=e.cards[m]},e=>{e.weeks[w].g=['wins','wins','made']},e=>{e.weeks[w].g[0]='coins'},e=>{e.weeks[w].n=[1]},e=>{e.best.chess=4},e=>{e.met=1},e=>{e.today.n[0]=99},e=>{e.today.g[1]='coins'},e=>{e.today.g[1]=e.today.g[0]},e=>{e.done={x:[0,0,0,0]}},e=>{e.done={5:[1]}},e=>{delete e.weeks}]){
  const e=clone(good);spoil(e);assert.ok(!validEvents({events:e}));await assert.rejects(readSave(new Blob([JSON.stringify({...JSON.parse(encodeSave(old)),events:e})])))}
 const more=clone(old);finishLevel(more,end(),1,at(2027,1,6));assert.ok(keepsEvents(old,more));assert.ok(!keepsEvents(more,old));assert.ok(keepsEvents({},old));assert.ok(!keepsEvents(old,{}));
}
// Arrivals. The goals open at their level without a card. Anyone who knew the busier office gets one card about the change.
{for(const s of [base(1500),base(31)]){load(s,at(2027,1,4));assert.ok(isOpen(s,'card')&&isOpen(s,'goals'));assert.equal(dueIntro(s),null);assert.ok(newsDue(s));s.events.met=2;assert.ok(!newsDue(s))}
 const seen=base(1500);load(seen,at(2027,1,4));seen.events.met=true;delete seen.events.done;prepEvents(seen,at(2027,1,4));assert.ok(newsDue(seen));
 const young=base(31);young.schedule={open:{shuffle:3,tools:7,card:13,staff:19}};load(young,at(2027,1,4));assert.ok(!newsDue(young));assert.ok(isOpen(young,'goals'));
}
// The page: at most one red button, nothing that reads as loss or pressure, at any stage of the schedule.
for(let open=2;open<=SCHEDULE.length;open++)for(const d of [new Date(2027,0,6),new Date(2027,0,9)]){
 const s=base(140);s.schedule={open:Object.fromEntries(SCHEDULE.slice(0,open).map(f=>[f.id,f.at]))};load(s,dayIndex(d));
 for(const html of [eventsPage(s,draw,d),todayPage(s,draw,d)]){
 assert.ok((html.match(/ev-go red/g)||[]).length<=1);
 assert.doesNotMatch(html,/undefined|NaN|null|\bmissed\b|\blost\b|hurry|expires|only \d|time left|[Ee]rrand|[Ww]eekly goal/i);
 assert.ok((html.match(/(ev-item|td-row) later/g)||[]).length<=1)}
 assert.match(todayPage(s,draw,d),/Today’s goals/);assert.doesNotMatch(eventsPage(s,draw,d),/Today’s goals|tf-card|start-daily|ev-stamp/);
}
console.log('Cards and mini games pay once through month ends, week ends, reloads and clock changes. Older saves load unchanged.');
