// Time card, weekly goals and mini games: every prize is paid once, whatever the clock does.
import assert from 'node:assert/strict';
import {prepEvents,validEvents,keepsEvents,finishLevel,countGoals,collect,cardView,goalView,seals,eventsReady,gamePays,gameCoins,finishGame,gameOfDay,newsDue,weekOf,monthOf,freshStamp,CARD,SMALL,stampPrize,GAME_IDS,GAME_PRIZES} from './dist/events.mjs';
import {eventsPage} from './dist/events-ui.mjs';
import {GAMES,tierOf} from './dist/minigames.mjs';
import {plan,grade,laneMap} from './dist/game-plane.mjs';
import {marksOn} from './dist/game-stamp.mjs';
import {SCHEDULE,prepSchedule,isOpen,dueIntro,introduce} from './dist/schedule.mjs';
import {init,today,dayIndex,recordMove,finishBoard,starsFor} from './dist/progress.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {makeLevel,move,suggest} from './dist/engine.mjs';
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
 for(const [i,d] of days.entries()){const day=at(2027,1,d),had=clone(wealth(s)),p=stampPrize(i+1),next=cardView(s,day).next;assert.equal(next,p);finishLevel(s,end(),0,day);
  assert.deepEqual(wealth(s),[had[0]+(p.coins||0),had[1]+(p.tool==='cut'),had[2]+(p.tool==='cross'),0]);assert.equal(finishLevel(s,end(),0,day),'')}
 assert.deepEqual(wealth(s),[120+21*SMALL.coins,1,1,0]);assert.deepEqual(seals(s),[monthOf(at(2027,1,1))]);
 const before=clone(wealth(s));
 // Into February, back to January, forward again and a reload each time.
 for(const day of [at(2027,2,1),at(2027,1,15),at(2026,6,1),at(2027,2,1)]){const t=clone(s);assert.equal(prepEvents(t,day),'');assert.equal(collect(t,'card',day),'');assert.deepEqual(wealth(t),before);assert.equal(cardView(t,at(2027,1,1)).list.length,26)}
 assert.equal(cardView(s,at(2027,2,1)).list.length,0);assert.equal(cardView(s,at(2027,2,1)).size,28);assert.equal(cardView(s,at(2028,2,1)).size,29);assert.equal(cardView(s,at(2027,12,1)).size,31);
}
// Cards from before. This month's small stamps are paid now, big ones only if they never were,
// and a month that ended owes no more than it did then.
{const mk=(y,m,n,p)=>{const s=fresh(200,at(2026,1,1));s.events.cards[monthOf(at(y,m,1))]={d:2**n-1,p,g:[0,0,0]};return s},day=at(2027,4,20);
 for(const [n,p,coins,cut,cross] of [[1,0,10,0,0],[2,1,10,0,0],[2,0,30,0,0],[9,3,70,0,0],[9,1,70,1,0],[13,7,100,0,0],[18,7,140,0,1],[25,31,200,0,0],[25,0,320,1,1]]){
  const s=mk(2027,4,n,p);assert.ok(validEvents(s));const old=clone(s);
  assert.match(prepEvents(s,day),/^Event prizes paid/);assert.deepEqual(wealth(s),[coins,cut,cross,0],n+' stamps');
  assert.ok(validEvents(s)&&keepsEvents(old,s)&&!keepsEvents(s,old));
  for(const d of [day,at(2027,5,1),day,at(2027,5,2)])assert.equal(prepEvents(s,d),'');
  if(n<20){const c=s.coins;assert.match(finishLevel(s,end(),0,at(2027,4,28)),/Clocked in/);assert.equal(s.coins-c,stampPrize(n+1).coins||0)}
 }
 const done=mk(2027,3,9,1);assert.equal(prepEvents(done,day),'Event prizes paid · +1 Scissors');assert.equal(prepEvents(done,day),'');assert.ok(!('t' in done.events.cards[monthOf(at(2027,3,1))]));
}
// Weekly goals: three different ones, the same after any reload, matching the existing event week.
{const kinds=new Set();
 for(const highest of [4,12,40,140,900])for(let w=0;w<60;w++){
  const day=at(2027,1,4)+w*7,a=fresh(highest,day),b=fresh(highest,day+3);
  const g=a.events.weeks[weekOf(day)].g;assert.equal(new Set(g).size,3);assert.deepEqual(g,b.events.weeks[weekOf(day)].g);g.forEach(k=>kinds.add(k));
  if(highest<30)assert.ok(!g.some(k=>['paired','skills','dailies'].includes(k)));
  if(highest<=10)assert.ok(!g.includes('bosses'));
  // Levels won during the week change neither the goals nor their size.
  const before=goalView(a,day);a.highest=5000;prepEvents(a,day+2);assert.deepEqual(goalView(a,day+6),before);
 }
 assert.equal(kinds.size,9);
 assert.equal(weekOf(at(2027,1,3))+1,weekOf(at(2027,1,4)));assert.equal(new Date(at(2027,1,4)*86400000).getUTCDay(),1);
}
// Never a goal from a closed feature, and nothing at all before the goals open.
{const s=base(135);s.schedule={open:{shuffle:3,tools:9,card:116,games:123}};load(s,at(2027,1,4));
 assert.equal(goalView(s,at(2027,1,4)),null);assert.deepEqual(countGoals(s,{clears:9999},at(2027,1,4)),[]);assert.deepEqual(s.events.weeks,{});
 introduce(s,'goals');
 for(let w=0;w<60;w++){prepEvents(s,at(2027,1,4)+w*7);assert.ok(!s.events.weeks[weekOf(at(2027,1,4))+w].g.some(k=>['skills','dailies'].includes(k)))}
}
// Filling, collecting and the week turning over.
{const day=at(2027,6,7),s=fresh(200,day),id=weekOf(day),week=s.events.weeks[id]={l:200,g:['clears','bosses','wins'],n:[0,0,0],p:0};
 assert.deepEqual(countGoals(s,{clears:1499},day),[]);assert.equal(countGoals(s,{clears:5},day+1).length,1);assert.deepEqual(countGoals(s,{clears:5},day+1),[]);
 assert.equal(collect(s,'goals',day+1),'+20 coins');assert.equal(collect(s,'goals',day+1),'');
 assert.match(finishLevel(s,end('won',3),2,day+2),/Weekly goal done · Beat a boss/);
 for(let i=0;i<9;i++)finishLevel(s,end(),1,day+2);
 const late=clone(s),paid=prepEvents(late,day+7);
 assert.equal(paid,'Event prizes paid · +40 coins · +1 Crosscut');assert.equal(prepEvents(late,day+7),'');assert.equal(prepEvents(late,day),'');assert.equal(collect(late,'goals',day),'');assert.equal(prepEvents(late,day+14),'');
 assert.equal(collect(s,'goals',day+3),'+40 coins · +1 Crosscut');assert.equal(week.p,15);assert.equal(prepEvents(s,day+7),'');
 assert.deepEqual(wealth(s).slice(0,3),wealth(late).slice(0,3));
 // The old week stays frozen while the new one counts.
 const frozen=clone(week);countGoals(s,{clears:100,wins:1,made:3},day+8);assert.deepEqual(s.events.weeks[id],frozen);
}
// Real boards feed the goals through recordMove, and practice does not.
{const day=dayIndex(),s=fresh(200,day),week=s.events.weeks[weekOf(day)]={l:200,g:['clears','made','wins'],n:[0,0,0],p:0};
 const b=Object.assign(makeLevel(200),{partner:0,charge:0,uses:0}),m=suggest(b),r=move(b,m.a,m.b),clears=s.stats.clears,made=s.stats.made;
 recordMove(s,r.state,r.frames);assert.ok(week.n[0]>0);assert.equal(week.n[0],s.stats.clears-clears);assert.equal(week.n[1],s.stats.made-made);
 const n=clone(week.n);s.mode='trial';recordMove(s,r.state,r.frames);assert.deepEqual(week.n,n);
}
// Mini games: the best game of the day sets the prize, and a better one pays the difference.
{const day=at(2027,2,10),s=fresh(200,day);
 assert.ok(gamePays(s,day));assert.deepEqual(finishGame(s,'rush',0,0,day),{coins:GAME_PRIZES[0],best:false});assert.ok(gamePays(s,day));assert.equal(finishGame(clone(s),'rush',1,0,day).coins,0);
 assert.deepEqual(finishGame(s,'plane',1500,2,day),{coins:15,best:true});assert.ok(!gamePays(s,day));assert.deepEqual(finishGame(s,'plane',900,1,day),{coins:0,best:false});assert.equal(s.coins,25);assert.equal(gameCoins(s,day),25);
 const steps=fresh(200,day);assert.deepEqual([1,0,1,2,2].map(t=>finishGame(steps,'rush',5,t,day).coins),[15,0,0,10,0]);assert.ok(validEvents(steps));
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
 finishLevel(old,end(),1,at(2027,1,4));finishGame(old,'peel',1400,1,at(2027,1,4));old.events.met=true;
 assert.deepEqual((await readSave(new Blob([encodeSave(old)]))).events,clone(old.events));
 const good=old.events,w=Object.keys(good.weeks)[0],m=Object.keys(good.cards)[0];
 for(const spoil of [e=>{e.extra=1},e=>{e.cards[m].d=-1},e=>{e.cards[m].p=32},e=>{e.cards[m].t=2},e=>{e.cards[m].t=-1},e=>{e.cards.x=e.cards[m]},e=>{e.weeks[w].g=['wins','wins','made']},e=>{e.weeks[w].g[0]='coins'},e=>{e.weeks[w].n=[1]},e=>{e.best.chess=4},e=>{e.met=1},e=>{delete e.weeks}]){
  const e=clone(good);spoil(e);assert.ok(!validEvents({events:e}));await assert.rejects(readSave(new Blob([JSON.stringify({...JSON.parse(encodeSave(old)),events:e})])))}
 const more=clone(old);finishLevel(more,end(),1,at(2027,1,6));assert.ok(keepsEvents(old,more));assert.ok(!keepsEvents(more,old));assert.ok(keepsEvents({},old));assert.ok(!keepsEvents(old,{}));
}
// Arrivals. Veterans get everything at once and one card. Everyone else meets them one at a time.
{for(const s of [base(1500),base(30)]){load(s,at(2027,1,4));assert.ok(['card','games','goals'].every(id=>isOpen(s,id)));assert.equal(dueIntro(s),null);assert.ok(newsDue(s));s.events.met=true;assert.ok(!newsDue(s))}
 const order=SCHEDULE.map(f=>f.id),mid=Object.fromEntries(SCHEDULE.filter(f=>!['card','games','goals'].includes(f.id)).map(f=>[f.id,f.at]));
 const far=base(400);far.schedule={open:clone(mid)};load(far,at(2027,1,4));assert.ok(newsDue(far));
 const near=base(117);near.schedule={open:clone(mid)};load(near,at(2027,1,4));assert.ok(!newsDue(near));assert.ok(!isOpen(near,'games'));assert.equal(dueIntro(near).id,'card');
 assert.deepEqual(order.slice(-2),['games','goals']);assert.ok(order.indexOf('card')<order.indexOf('staff'));
}
// The page: one red button, nothing that reads as loss or pressure, at any stage of the schedule.
for(const open of [2,13,15,17,18,19])for(const d of [new Date(2027,0,6),new Date(2027,0,9)]){
 const s=base(140);s.schedule={open:Object.fromEntries((open===2?SCHEDULE.filter(f=>['shuffle','tools'].includes(f.id)):SCHEDULE.slice(0,open)).map(f=>[f.id,f.at]))};load(s,dayIndex(d));
 const html=eventsPage(s,draw,d);
 assert.ok((html.match(/ev-go red/g)||[]).length<=1);if(open>=5)assert.match(html,/ev-go red/);
 assert.doesNotMatch(html,/undefined|NaN|null|\bmissed\b|\blost\b|hurry|expires|only \d|time left/i);
 // One thing still to come is enough.
 assert.equal((html.match(/ev-item later/g)||[]).length,Number(open<19));assert.equal(/Case of the Week/.test(html),open>=5);
}
console.log('Cards, goals and mini games pay once through month ends, week ends, reloads and clock changes. Older saves load unchanged.');
