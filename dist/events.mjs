// Rules for the time card, the weekly goals and the mini game prize. No drawing here.
// Everything is filed under the local month or week it belongs to and nothing is ever
// deleted, so a clock that jumps around finds its old card again and pays each prize once.
import {isOpen} from './schedule.mjs';

const localDay=(d=new Date())=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
export const weekOf=day=>Math.floor((day+3)/7);
export const monthOf=day=>{const d=new Date(day*86400000);return d.getUTCFullYear()*12+d.getUTCMonth()};
const dateBit=day=>2**(new Date(day*86400000).getUTCDate()-1);
const has=(mask,bit)=>Math.floor(mask/bit)%2===1;
const bits=mask=>{let n=0;for(;mask;mask=Math.floor(mask/2))n+=mask%2;return n};

export const TOOLS={cut:'Scissors',cross:'Crosscut',prism:'Confetti'};
// Every stamp pays. These five pay more, and every other stamp pays SMALL.
// Older cards paid only these, so each keeps its own bit in the save.
export const SMALL={coins:10};
export const CARD=[[2,{coins:20}],[7,{tool:'cut'}],[12,{coins:40}],[18,{tool:'cross'}],[24,{coins:60,seal:true}]];
export const GOAL_PRIZES=[{coins:20},{coins:20},{coins:20}],ALL_THREE={tool:'cross'};
export const stampPrize=at=>CARD.find(([n])=>n===at)?.[1]||SMALL;
// Coins for the first mini game of the day, by how well it went.
export const GAME_PRIZES=[10,15,25];
export const GAME_IDS=['rush','plane','peel'];
export const prizeText=p=>[p.coins?p.coins+' coins':'',p.tool?'1 '+TOOLS[p.tool]:'',p.seal?'month seal':''].filter(Boolean).join(' + ');

// A relaxed week is about a dozen levels. Later boards are smaller, so they ask for less.
// Each goal: how many, how many past level 300, its words, and whether this player can do it yet.
const KINDS={
 clears:[1500,1200,n=>'Clear '+n.toLocaleString('en-US')+' pieces',()=>true],
 made:[75,60,n=>'Make '+n+' powers',()=>true],
 fired:[60,50,n=>'Set off '+n+' powers',()=>true],
 paired:[5,5,n=>'Combine '+n+' pairs of powers',s=>s.highest>=30],
 skills:[8,8,n=>'Use a coworker '+n+' times',s=>s.highest>=30&&isOpen(s,'staff')],
 bosses:[1,2,n=>n>1?'Beat '+n+' bosses, old or new':'Beat a boss, old or new',s=>s.highest>10],
 wins:[10,10,n=>'Win '+n+' levels',()=>true],
 stars:[20,20,n=>'Earn '+n+' stars, replays count',()=>true],
 dailies:[2,2,n=>'Win '+n+' daily puzzles',s=>s.highest>=90&&isOpen(s,'daily')]
};
const SETS=[['clears','made','fired'],['paired','skills','bosses'],['wins','stars','dailies']];
const mix=n=>{n=Math.imul(n^n>>>15,0x2c1b3c6d);n=Math.imul(n^n>>>12,0x297a2d39);return (n^n>>>15)>>>0};
function pickGoals(s,week){
 const first=mix(week*3)%3;
 return SETS.map((set,i)=>{
  if(!i)return set[first];
  const pool=set.filter(k=>KINDS[k][3](s));
  // A brand-new player may have nothing from this set yet, so they get a second one from the first.
  return pool.length?pool[mix(week*3+i)%pool.length]:SETS[0][(first+1)%3];
 });
}
const target=(week,i)=>KINDS[week.g[i]][week.l>300?1:0];

// Save data: cards by month {d: days played, p: big prizes paid, t: stamps paid so far, g: days each mini game prize paid, one list per size},
// weeks {l: level on the first day, g: goals, n: counts, p: prizes paid}, best scores, met: news card seen.
const plain=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
const int=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
const exact=(x,keys)=>plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const book=(x,ok)=>plain(x)&&Object.entries(x).every(([k,v])=>/^(0|[1-9][0-9]{0,5})$/.test(k)&&ok(v));
export function validEvents(s){
 const e=s.events;
 return e===undefined||plain(e)&&Object.keys(e).every(k=>['cards','weeks','best','met'].includes(k))&&
  book(e.cards,c=>exact(c,c?.t===undefined?['d','p','g']:['d','p','g','t'])&&(c.t===undefined||int(c.t,bits(c.d)))&&int(c.d,2**31-1)&&Array.isArray(c.g)&&c.g.length===3&&c.g.every(n=>int(n,2**31-1))&&int(c.p,31))&&
  book(e.weeks,w=>exact(w,['l','g','n','p'])&&int(w.l,100000001)&&int(w.p,15)&&
   [w.g,w.n].every(a=>Array.isArray(a)&&a.length===3)&&new Set(w.g).size===3&&w.g.every(k=>Object.hasOwn(KINDS,k))&&w.n.every(n=>int(n,Number.MAX_SAFE_INTEGER)))&&
  plain(e.best)&&Object.entries(e.best).every(([k,n])=>GAME_IDS.includes(k)&&int(n,1000000))&&(e.met===undefined||e.met===true);
}
// Only let an automatic cloud update add to what was earned.
export function keepsEvents(old,newer){
 const a=old.events,b=newer.events;
 if(!a)return true;
 if(!b)return false;
 const covers=(x,y)=>{for(let bit=1;bit<=x;bit*=2)if(has(x,bit)&&!has(y||0,bit))return false;return true};
 return Object.entries(a.cards).every(([k,c])=>['d','p'].every(f=>covers(c[f],b.cards[k]?.[f]))&&c.g.every((n,i)=>covers(n,b.cards[k]?.g[i]))&&(c.t||0)<=(b.cards[k]?.t||0))&&
  Object.entries(a.weeks).every(([k,w])=>b.weeks[k]&&covers(w.p,b.weeks[k].p)&&w.n.every((n,i)=>b.weeks[k].n[i]>=n));
}

const blankCard=()=>({d:0,p:0,g:[0,0,0]});
const cardAt=(s,day)=>s.events.cards[monthOf(day)]||blankCard();
const openCard=(s,day)=>s.events.cards[monthOf(day)]??=blankCard();
// The week's goals are chosen once, on the first visit of the week, and then only read.
function openWeek(s,day){
 if(!s.events||!isOpen(s,'goals'))return null;
 const id=weekOf(day);
 return s.events.weeks[id]??={l:s.highest,g:pickGoals(s,id),n:[0,0,0],p:0};
}
function give(s,prize){
 if(prize.coins)s.coins+=prize.coins;
 if(prize.tool)s.boosts[prize.tool]++;
}
// Pays every stamp that is still owed. A big prize the older rules already paid is skipped.
// A month that ended under the older rules owes only its big prizes.
function payCard(s,card,ended=false){
 const out=[],n=bits(card.d),old=ended&&card.t===undefined,pay=prize=>{give(s,prize);out.push(prize)};
 CARD.forEach(([at,prize],i)=>{if(n>=at&&!has(card.p,2**i)){card.p+=2**i;pay(prize)}});
 if(old||n===(card.t||0))return out;
 for(let at=(card.t||0)+1;at<=n;at++)if(!CARD.some(c=>c[0]===at))pay(SMALL);
 card.t=n;
 return out;
}
function payWeek(s,week){
 const out=[],pay=(i,prize)=>{week.p+=2**i;give(s,prize);out.push(prize)};
 GOAL_PRIZES.forEach((prize,i)=>{if(week.n[i]>=target(week,i)&&!has(week.p,2**i))pay(i,prize)});
 if(week.p===7)pay(3,ALL_THREE);
 return out;
}
const total=prizes=>{
 const coins=prizes.reduce((n,p)=>n+(p.coins||0),0),out=coins?['+'+coins+' coins']:[];
 for(const k of Object.keys(TOOLS)){const n=prizes.filter(p=>p.tool===k).length;if(n)out.push('+'+n+' '+TOOLS[k])}
 if(prizes.some(p=>p.seal))out.push('Month seal');
 return out.join(' · ');
};
// Run at startup and when the date changes. Pays whatever an older card or week still owes.
export function prepEvents(s,day=localDay()){
 if(s.events===undefined||!validEvents(s))s.events={cards:{},weeks:{},best:{}};
 openWeek(s,day);
 const e=s.events,paid=[];
 for(const [id,card] of Object.entries(e.cards))if(+id<=monthOf(day))paid.push(...payCard(s,card,+id<monthOf(day)));
 for(const [id,week] of Object.entries(e.weeks))if(+id<weekOf(day))paid.push(...payWeek(s,week));
 return paid.length?'Event prizes paid · '+total(paid):'';
}

// Called with every counted move and every finished level.
export function countGoals(s,add,day=localDay()){
 const week=openWeek(s,day);if(!week)return [];
 const done=[];
 week.g.forEach((k,i)=>{
  const before=week.n[i],goal=target(week,i);
  week.n[i]+=add[k]||0;
  if(before<goal&&week.n[i]>=goal)done.push(KINDS[k][2](goal));
 });
 return done;
}
// A practice board never counts. Real weekly races use the practice slot, so ask the board.
export const counts=(s,b)=>s.mode!=='trial'||b.practiceWeek===false||b.practiceRival===false;
let fresh={};
export function finishLevel(s,b,stars,day=localDay()){
 if(!s.events||b.status==='playing'||!counts(s,b))return '';
 let note='';
 const won=b.status==='won';
 // The first win of the day clocks Pip in. Any real win counts, old levels too.
 if(won&&isOpen(s,'card')){
  const card=openCard(s,day),bit=dateBit(day);
  if(!has(card.d,bit)){card.d+=bit;const got=total(payCard(s,card));fresh={page:true,clock:true};note='Clocked in · '+days(bits(card.d))+' · '+got}
 }
 const add=won?{wins:+!b.payday,bosses:+(b.boss!==null),stars:['journey','replay','challenge'].includes(s.mode)?stars:0,dailies:+(s.mode==='challenge'&&!s.day?.won)}:{};
 const done=countGoals(s,add,day);
 return done.length?'Weekly goal done · '+done[0]:note;
}
export const days=n=>n+(n===1?' day':' days');
// True once after a new stamp for each place that shows it landing.
export const freshStamp=(where='page')=>{const was=!!fresh[where];fresh[where]=false;return was};

const daysIn=month=>new Date(Date.UTC(Math.floor(month/12),month%12+1,0)).getUTCDate();
// Everything the card can pay this month, in order. No month can hold more stamps than days.
export function cardView(s,day=localDay()){
 const card=cardAt(s,day),list=[],size=daysIn(monthOf(day));
 for(let i=0;i<31;i++)if(has(card.d,2**i))list.push(i+1);
 return {list,size,stamped:has(card.d,dateBit(day)),prizes:Array.from({length:size},(_,i)=>stampPrize(i+1)),
  next:list.length<size?stampPrize(list.length+1):null,big:CARD.find(([n])=>n>list.length)};
}
export function goalView(s,day=localDay()){
 const week=openWeek(s,day);if(!week)return null;
 const goals=week.g.map((k,i)=>{const max=target(week,i);return {text:KINDS[k][2](max),n:Math.min(max,week.n[i]),max,met:week.n[i]>=max,paid:has(week.p,2**i),prize:GOAL_PRIZES[i]}});
 return {goals,ready:goals.some(g=>g.met&&!g.paid),all:week.p>=8};
}
// Months whose seal was earned, newest last.
export const seals=s=>Object.entries(s.events?.cards||{}).filter(([,c])=>has(c.p,16)).map(([id])=>+id).sort((a,b)=>a-b);
export const eventsReady=(s,day=localDay())=>!!s.events&&!!goalView(s,day)?.ready;
export function collect(s,what,day=localDay()){
 if(!s.events||what!=='goals'||!isOpen(s,what))return '';
 return total(payWeek(s,openWeek(s,day)));
}

export const gameOfDay=(day=localDay())=>GAME_IDS[day%GAME_IDS.length];
// Coins the mini games have paid today, and whether a better game could still add to them.
export const gameCoins=(s,day=localDay())=>s.events?GAME_PRIZES[cardAt(s,day).g.filter(n=>has(n,dateBit(day))).length-1]||0:0;
export const gamePays=(s,day=localDay())=>!!s.events&&isOpen(s,'games')&&gameCoins(s,day)<GAME_PRIZES.at(-1);
// The best game of the day sets the prize. A better one later pays the difference.
export function finishGame(s,id,score,tier,day=localDay()){
 if(!s.events||!GAME_IDS.includes(id))return {coins:0,best:false};
 score=Math.max(0,Math.min(1000000,Math.round(score)||0));
 const best=score>(s.events.best[id]||0),had=gameCoins(s,day),top=Math.max(0,Math.min(GAME_PRIZES.length-1,tier));
 if(best)s.events.best[id]=score;
 const coins=gamePays(s,day)?Math.max(0,GAME_PRIZES[top]-had):0,bit=dateBit(day);
 if(coins){const g=openCard(s,day).g;for(let i=0;i<=top;i++)if(!has(g[i],bit))g[i]+=bit}
 s.coins+=coins;
 return {coins,best};
}

// Players who were already past all of this get everything at once and one card about it.
export const newsDue=s=>!!s.events&&!s.events.met&&['card','games','goals'].every(id=>isOpen(s,id)&&s.schedule?.open[id]===0);
