// node streak-report.mjs [first] [last] [days per pace]
// What a row of wins adds to the coins of a player, measured on the real boards with the real pay: stars,
// coin pieces, bosses, medals, golden paper, clocking in, the day's wins and Payday. Bonus stages, the two
// other goals of the day, case ranks, Today's File, collections and events are left out, so the true share is a little smaller.
// The seeded player gets spare moves until the level is won; whether the first try is lost is drawn by
// lot, so that every column has the share of first tries it says.
import {pathToFileURL} from 'node:url';
import {makeLevel,move} from './dist/engine.mjs';
import {policy} from './play-policy.mjs';
import {init,prepBoard,finishBoard,starsFor} from './dist/progress.mjs';
import {prepBenefits,openCase,closeCase,collectBenefits} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepEvents,finishLevel} from './dist/events.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {collectCoins} from './dist/coins.mjs';
import {runPay,inARow} from './dist/streak.mjs';
import {spareMoves} from './dist/spare-coins.mjs';
import {paydayBoard,afterPaydayMove} from './dist/payday.mjs';
const PRICE={cut:35,cross:60,prism:75},Real=Date,START=Real.UTC(2027,0,4,12);
let day=0;globalThis.Date=class extends Real{constructor(...a){a.length?super(...a):super(START+day*864e5)}static now(){return START+day*864e5}};
const lot=seed=>()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
const fresh=first=>{
 const s={version:2,mode:'journey',coins:0,highest:first,stars:Object.fromEntries(Array.from({length:first-1},(_,i)=>[i+1,2])),streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{},seen:{}};
 init(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepEvents(s);return s};
const deal=(s,level)=>{const b=makeLevel(level);Object.assign(b,{partner:0,charge:0,uses:0});prepBoard(s,b);openCase(s,b);return s.journey=b};
// One won board. More moves are lent when they are needed and taken off again before stars are counted.
function win(s,level,seed){
 for(let k=0;;k++){
  let b=deal(s,level);const lent=k*8,bot=policy(seed+k*977);b.moves+=lent;
  while(b.status==='playing'){const m=bot.choose(b),r=move(b,m.a,m.b);b=s.journey=r.state;collectBenefits(s,b,r.frames);collectCoins(b,r.frames)}
  if(b.status==='won'){b.moves=Math.max(1,b.moves-lent);return b}
 }
}
function payday(chapter,seed){let b=paydayBoard(chapter);const bot=policy(seed);while(b.status==='playing'){const m=bot.choose(b),r=move(b,m.a,m.b,{measure:true});if(!r.valid||!afterPaydayMove(b,r.state,r.frames,m.a,m.b))break;b=r.state}return b.loot||0}
export function career({first=100,last=300,perDay=10,wins=.9,seed=1}={}){
 const s=fresh(first),rand=lot(seed*7919),out={levels:0,days:0,coins:0,row:0,spare:0,tools:0,before:0,best:0};day=0;let lostAt=0,run=0;
 for(let level=first;level<=last;level++){
  day=Math.floor((level-first)/perDay);
  let had=s.coins;
  if(rand()>=wins){const b=deal(s,level);b.status='lost';b.moves=0;finishBoard(s,b);closeCase(s,b);lostAt++}
  const b=win(s,level,seed*131071+level),stars=starsFor(b);
  finishBoard(s,b);closeCase(s,b);finishLevel(s,b,stars);
  const n=inARow(s),p=runPay(s,level,n);run=n;out.best=Math.max(out.best,n);
  out.row+=p.coins;out.spare+=spareMoves(b);for(const k in PRICE)out.tools+=p[k]*PRICE[k];out.before+=(n%5===0?PRICE.cut:0)+(n===10?PRICE.prism:0);
  if(level%10===0)s.coins+=payday(level/10,seed+level);
  out.coins+=s.coins-had;out.levels++;
 }
 out.days=day+1;out.firstTries=1-lostAt/out.levels;return out;
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const [first=100,last=300,seeds=3]=process.argv.slice(2).map(Number);
 console.log('Levels '+first+' to '+last+', '+seeds+' players for each line. Tools in coins, at shop prices.');
 console.log('levels a day | first tries won | coins a level without both | the row adds | share | spare moves add | share | all together | a day | tools a level (before) | longest row');
 for(const perDay of [5,10,20])for(const wins of [.75,.84,.9,.95]){
  const t={levels:0,days:0,coins:0,row:0,spare:0,tools:0,before:0,best:0,firstTries:0};
  for(let k=1;k<=seeds;k++){const r=career({first,last,perDay,wins,seed:k});for(const x in t)t[x]+=r[x]}
  const bare=(t.coins-t.row-t.spare)/t.levels,add=t.row/t.levels,spare=t.spare/t.levels;
  console.log([perDay,(t.firstTries/seeds*100).toFixed(0)+'%',bare.toFixed(0),'+'+add.toFixed(1),(add/bare*100).toFixed(1)+'%','+'+spare.toFixed(1),(spare/bare*100).toFixed(1)+'%',(t.coins/t.levels).toFixed(0),(t.coins/t.days).toFixed(0),(t.tools/t.levels).toFixed(1)+' ('+(t.before/t.levels).toFixed(1)+')',(t.best/seeds).toFixed(0)].join(' | '));
 }
}
