// What the supply shop sells, who may use it where, and what a save may say about it.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {init,prepBoard,finishBoard} from './dist/progress.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepEvents} from './dist/events.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {makeLevel,move,suggest} from './dist/engine.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {GOODS,MONTHS,FIRST_MONTH,STARTING,SHELVES,HELPERS,HELPER_MAX,KIT,findGood,floorPrice} from './dist/catalog.mjs';
import {buy,use,using,owns,monthNow,addFloor,floors,saveFor,goalOf,validRewards,keepsRewards} from './dist/spend.mjs';
import {buyHelper,buyKit,inDesk,canStart,headStart,canRescue,rescueStreak,canExcuse,excuseDay,vend,shelfOpen,startChip,lossHelp,streakNote,slipOffer} from './dist/helpers.mjs';
import {shopPage,openShelves,visit,unseen,look,thanks} from './dist/shopfront.mjs';
import {waresPage,wareCard,towerCard} from './dist/wares.mjs';
import {treasureArt,helperArt} from './dist/treasures.mjs';
import {pieceBurst,setEffect} from './dist/looks.mjs';
import {wear,wears,validStaff} from './dist/staffbenefits.mjs';

const draw=i=>'<i>'+i+'</i>',icon=i=>'<u>'+i+'</u>',clean=html=>{assert.ok(html);assert.doesNotMatch(html,/undefined|NaN|\[object/)};
const BOOST=[['cut','Scissors',35],['cross','Crosscut',60],['prism','Confetti',75]].map(([id,name,cost])=>({id,name,cost,desc:'Help.'}));
const fresh=(highest=147,extra={})=>{
 const s={version:2,mode:'journey',coins:1e6,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,2])),streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true},seen:{},stamps:{},finds:{},...extra};
 init(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepEvents(s);
 s.journey=makeLevel(highest);Object.assign(s.journey,{partner:0,charge:0,uses:0});prepBoard(s,s.journey);return s;
};
const roundtrip=async s=>readSave(new Blob([encodeSave(s)]));
const LAST=MONTHS.at(-1).at,css=readFileSync('dist/shop.css','utf8')+readFileSync('dist/rewards.css','utf8');

// Every thing: bought once, used, saved, drawn, and never charged twice.
{let n=0;const s=fresh();
 for(const [kind,g] of Object.entries(GOODS))for(const x of g.list){
  clean(wareCard(s,kind,x.id,draw,LAST));if(!x.cost){assert.ok(owns(s,kind,x.id));continue}
  const had=s.coins;assert.ok(!owns(s,kind,x.id));assert.ok(buy(s,kind,x.id,LAST),x.id);assert.equal(s.coins,had-x.cost);
  assert.ok(!buy(s,kind,x.id,LAST));assert.equal(s.coins,had-x.cost);
  if(kind==='outfit'){assert.ok(wear(s,x.look));assert.ok(wears(s,x.look)&&validStaff(s))}
  else if(kind!=='upgrade'){assert.ok(use(s,kind,x.id));assert.equal(using(s,kind),x.id);assert.ok(use(s,kind,STARTING[kind]));assert.equal(using(s,kind),STARTING[kind]);use(s,kind,x.id)}
  if(kind==='paper')for(const want of ['[data-paper='+x.id+']','[data-sheet='+x.id+']'])assert.ok(css.includes(want),want);
  if(kind==='treasure')clean(treasureArt(x.id));if(kind==='upgrade')clean(helperArt(x.id));
  clean(thanks(kind,x));assert.ok(validRewards(s),x.id);n++;
 }
 const poor=fresh(147,{coins:299});assert.ok(!buy(poor,'treasure','plant'));assert.equal(poor.coins,299);assert.ok(!use(poor,'treasure','plant'));assert.ok(!buy(poor,'treasure','nope'));assert.ok(!buy(poor,'nope','plant'));
 const back=await roundtrip(s);assert.deepEqual(back.rewards,s.rewards);assert.ok(n>45);
 for(const v of ['',...SHELVES.map(x=>x.id)])clean(shopPage(s,draw,BOOST,icon,v,LAST));
}

// Twelve months, in order, that arrive on time and stay.
{assert.equal(MONTHS.length,12);MONTHS.forEach((m,i)=>assert.equal(m.at,FIRST_MONTH+i));
 assert.equal(monthNow(new Date(2026,5,1)),FIRST_MONTH);assert.equal(monthNow(new Date(2027,6,31,23)),FIRST_MONTH+6);
 const s=fresh();assert.ok(!buy(s,'paper','m-beach',FIRST_MONTH+4));assert.equal(wareCard(s,'paper','m-beach',draw,FIRST_MONTH+4),'');
 assert.ok(buy(s,'paper','m-beach',FIRST_MONTH+5));use(s,'paper','m-beach');
 // Put the clock back: it is still owned, still in use and still a valid save.
 assert.ok(wareCard(s,'paper','m-beach',draw,FIRST_MONTH));assert.equal(using(s,'paper'),'m-beach');assert.ok(validRewards(s));
 assert.match(waresPage(s,draw,'month',FIRST_MONTH+30),/Earlier months/);assert.doesNotMatch(waresPage(fresh(),draw,'month',FIRST_MONTH),/Earlier months|m-hearts/);}

// The tower climbs, costs more each time and has no last floor.
{const s=fresh(147,{coins:500});assert.ok(addFloor(s));assert.equal(s.coins,0);assert.equal(using(s,'treasure'),'tower');assert.ok(!addFloor(s));assert.equal(floors(s),1);assert.ok(validRewards(s));
 assert.ok(floorPrice(1)>floorPrice(0));assert.equal(floorPrice(5000),5000);s.rewards.tower=4321;clean(towerCard(s));clean(treasureArt('tower',4321));}

// Head start: two apart, before the first move, once, and never where it would be unfair.
{let tried=0;for(let l=40;l<3000;l+=61){const s=fresh(l);buyHelper(s,'start');const b=s.journey,before=b.tiles.map(t=>t?.p);if(!canStart(s,b))continue;
  const spots=headStart(s,b);if(!spots){assert.equal(inDesk(s,'start'),1);continue}tried++;
  assert.equal(b.tiles.filter((t,i)=>t?.p!==before[i]).length,2);const [x,y]=spots.map(i=>[i%b.n,Math.floor(i/b.n)]);assert.ok(Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])>1);
  assert.equal(inDesk(s,'start'),0);assert.ok(!canStart(s,b));assert.ok((await roundtrip(s)).journey.headStart);const m=suggest(b);if(m)assert.ok(move(b,m.a,m.b,{record:false}).valid)}
 assert.ok(tried>30);
 const s=fresh();buyHelper(s,'start');assert.match(startChip(s,s.journey,false),/head-start/);
 for(const mark of ['custom','lab','lesson','shift','bonus','payday','rival','weekEvent','benefitDemo','testId'])assert.ok(!canStart(s,{...s.journey,[mark]:1}),mark);
 assert.ok(!canStart(s,{...s.journey,day:3})&&!canStart(s,{...s.journey,turn:1}));for(const mode of ['challenge','trial','bonus','rush','jam','payday'])assert.ok(!canStart({...s,mode},s.journey),mode);}

// Streak saver: after a loss, once on a level, from the desk or straight from the coins.
{const s=fresh(147,{streak:12,coins:80}),b=s.journey;b.status='lost';b.moves=0;finishBoard(s,b);
 assert.equal(s.streak,5);assert.equal(b.lostStreak,12);assert.ok(canRescue(s,b));
 // Going on costs 40 and keeps the streak, so nobody is sold an 80 coin saver beside it. One in the desk is still offered.
 assert.equal(lossHelp(s,b),'');assert.match(streakNote(s,b),/Super Confetti can stay on[^]*A fresh try starts from 5/);
 b.boughtMoves=10;assert.match(lossHelp(s,b),/save-streak[^]*streak of 12/);assert.doesNotMatch(lossHelp(s,b)+streakNote(s,b),/can stay|caught/);delete b.boughtMoves;
 s.rewards={helpers:{saver:[1,0]}};assert.match(lossHelp(s,b),/save-streak/);assert.doesNotMatch(lossHelp(s,b)+streakNote(s,b),/can stay|caught/);s.rewards={caught:5};
 s.coins=20;assert.match(lossHelp(s,b),/Pip caught it at 5/);assert.equal(streakNote(s,b),'');s.coins=80;assert.ok(validRewards(s));assert.equal((await roundtrip(s)).journey.lostStreak,12);
 assert.ok(rescueStreak(s,b));assert.equal(s.streak,12);assert.equal(s.coins,0);assert.deepEqual(s.rewards.helpers.saver,[1,1]);assert.ok(!rescueStreak(s,b));
 b.lostStreak=12;s.streak=5;s.coins=900;assert.ok(!canRescue(s,b),'once on a level');
 const low=fresh(147,{streak:2});low.journey.status='lost';finishBoard(low,low.journey);assert.ok(!canRescue(low,low.journey));}

// Excused day: exactly one missed day, before today's Daily is opened.
{const s=fresh(147);s.challenge=null;s.days={...s.days,run:6,last:98};assert.ok(canExcuse(s,100));assert.ok(!canExcuse(s,99)&&!canExcuse(s,101));
 assert.ok(!canExcuse({...s,challenge:{day:100}},100));assert.ok(!canExcuse({...s,coins:0},100));assert.ok(excuseDay(s,100));assert.equal(s.days.last,99);assert.equal(s.days.run,6);assert.ok(!excuseDay(s,100));assert.equal(slipOffer(s),'');}

// Vending machine: one tool a week, and turning the clock back gives nothing.
{const s=fresh();assert.equal(vend(s,3000),'');buy(s,'upgrade','vending');const sum=()=>Object.values(s.boosts).reduce((a,b)=>a+b),had=sum();
 assert.ok(vend(s,3000));assert.equal(vend(s,3000),'');assert.equal(vend(s,2999),'');assert.ok(vend(s,3001)&&vend(s,3002));assert.equal(sum(),had+3);assert.deepEqual(s.boosts,{cut:4,cross:4,prism:3});}

// Counters.
{const s=fresh(147,{coins:KIT.cost});assert.ok(buyKit(s));assert.equal(s.coins,0);assert.ok(!buyKit(s));assert.deepEqual(s.boosts,{cut:4,cross:4,prism:3});assert.ok(KIT.cost<BOOST.reduce((n,b)=>n+b.cost,0));
 s.coins=1e5;for(let i=0;i<HELPER_MAX;i++)assert.ok(buyHelper(s,'slip'));assert.ok(!buyHelper(s,'slip'));assert.ok(!buyHelper(s,'nope'));}

// Saving for something, and shelves that open one at a time.
{const s=fresh();assert.ok(saveFor(s,'treasure','statue'));assert.equal(goalOf(s).x.name,'Golden Pip');assert.match(shopPage(s,draw,BOOST,icon),/can get it now/);buy(s,'treasure','statue');assert.equal(s.rewards.goal,undefined);assert.ok(!saveFor(s,'treasure','statue'));
 const counts=[9,30,50,70,90,110,130].map(l=>openShelves(fresh(l)).length);assert.deepEqual(counts,[3,4,5,6,7,8,9]);
 const early=fresh(20);assert.ok(!unseen(early));assert.match(shopPage(early,draw,BOOST,icon),/opens at level 30/);assert.ok(!visit(early,'effects'));
 const mid=fresh(30);assert.ok(unseen(mid));assert.match(shopPage(mid,draw,BOOST,icon),/>New</);look(mid);assert.ok(!unseen(mid));assert.ok(visit(mid,'effects'));assert.doesNotMatch(shopPage(mid,draw,BOOST,icon),/>New</);assert.ok(validRewards(mid));
 assert.ok(shelfOpen({...fresh(20),rewards:{treasures:{plant:true}}},'treasures'));}

// A save from before the shop grew is left exactly as it was.
{const old=fresh(300);old.rewards={papers:{kraft:true},paper:'kraft',outfits:{chef:true},sets:{'medals-1':true}};delete old.rewards.sets;const text=JSON.stringify(old.rewards);assert.deepEqual((await roundtrip(old)).rewards,JSON.parse(text));assert.equal(using(old,'effect'),'scraps');}

// Made-up saves are refused.
for(const bad of [{effects:{scraps:true}},{effects:{zap:true}},{effects:{ink:1}},{effect:'ink'},{show:'tape'},{treasure:'statue'},{treasure:'tower'},{tower:0},{tower:-1},{tower:1.5},{tower:1e9},{helpers:{start:[1,2]}},{helpers:{start:[1]}},{helpers:{start:[-1,0]}},{helpers:{gun:[1,0]}},{helpers:[]},{vended:3000},{rescued:0},{goal:'paper:nope'},{goal:7},{visited:{cellar:true}},{visited:{effects:1}},{shelves:99},{coins:5},{upgrades:{express:'yes'}},{papers:{'m-never':true}}])
 assert.ok(!validRewards({rewards:bad}),JSON.stringify(bad));
await assert.rejects(roundtrip(fresh(147,{rewards:{effect:'ink'}})));
{const s=fresh();s.journey.headStart='yes';await assert.rejects(roundtrip(s))}

// Another device may add to these, never take away. A used helper stays used.
{const a={rewards:{effects:{ink:true},treasures:{fish:true},upgrades:{express:true},tower:4,vended:9,helpers:{start:[3,1]}}},with_=x=>({rewards:{...a.rewards,...x}});
 assert.ok(keepsRewards(a,a));assert.ok(keepsRewards(a,with_({helpers:{start:[3,3]},tower:5})));assert.ok(keepsRewards({},a));
 for(const x of [{effects:{}},{treasures:{}},{upgrades:{}},{tower:3},{vended:8},{helpers:{start:[3,0]}},{helpers:{start:[2,1]}},{helpers:{}}])assert.ok(!keepsRewards(a,with_(x)),JSON.stringify(x));}

// The starting effect keeps the original scraps.
setEffect('scraps');assert.equal(pieceBurst('#ff6858',1),null);for(const x of GOODS.effect.list.slice(1)){setEffect(x.id);assert.equal(typeof pieceBurst('#ff6858',1),'function',x.id)}
console.log('Shop passed: '+Object.values(GOODS).reduce((n,g)=>n+g.list.length,0)+' things, '+HELPERS.length+' helpers, '+SHELVES.length+' shelves, 12 months.');
