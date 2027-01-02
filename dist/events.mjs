// Rules for the time card and the mini game prize. Today's goals are in daygoals.mjs. No drawing here.
// Everything is filed under the local month or week it belongs to and nothing is ever
// deleted, so a clock that jumps around finds its old card again and pays each prize once.
import {isOpen,RETIRED} from './schedule.mjs';
import {ownMoves} from './spend.mjs';
// What each stamp pays is in stamps.mjs.
import {CARD,SMALL,stampPrize,prizeFor,givePrize as give,stickersIn,START} from './stamps.mjs';
export {CARD,SMALL,stampPrize};
import {countGoals,goalView,validGoals,keepsGoals} from './daygoals.mjs';

const localDay=(d=new Date())=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
export const weekOf=day=>Math.floor((day+3)/7);
export const monthOf=day=>{const d=new Date(day*86400000);return d.getUTCFullYear()*12+d.getUTCMonth()};
const dateBit=day=>2**(new Date(day*86400000).getUTCDate()-1);
const has=(mask,bit)=>Math.floor(mask/bit)%2===1;
const bits=mask=>{let n=0;for(;mask>=1;mask=Math.floor(mask/2))n+=mask%2;return n};

// Anyone who met one of these knew the busier office.
const OLD=RETIRED;
export const TOOLS={cut:'Scissors',cross:'Crosscut',prism:'Confetti'};
const HELP={row:'Rocket',bomb:'Popper'};
export const GOAL_PRIZES=[{coins:20},{coins:20},{coins:20}],ALL_THREE={tool:'cross'};
// Coins for the first mini game of the day, by how well it went.
export const GAME_PRIZES=[10,15,25];
export const GAME_IDS=['rush','plane','peel'];
export const prizeText=p=>[p.coins?p.coins+' coins':'',p.tool?'1 '+TOOLS[p.tool]:'',p.seal?'month seal':'',p.help?'1 '+HELP[p.help]:'',p.treat?'a pet treat':'',p.sticker?'a sticker':''].filter(Boolean).join(' + ');

// The weekly goals have ended; daygoals.mjs replaced them. Weeks in old saves keep their
// place here: each goal, how many it asked for, and how many past level 300.
const KINDS={clears:[1500,1200],made:[75,60],fired:[60,50],paired:[5,5],skills:[8,8],bosses:[1,2],wins:[10,10],stars:[20,20],dailies:[2,2]};
const target=(week,i)=>KINDS[week.g[i]][week.l>300?1:0];

// Save data: cards by month {d: days played, p: big prizes paid, t: stamps paid so far, g: days each mini game prize paid, one list per size},
// weeks {l: level on the first day, g: goals, n: counts, p: prizes paid}, best scores, met: news card seen (2 is the newest).
const plain=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
const int=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
const exact=(x,keys)=>plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const book=(x,ok)=>plain(x)&&Object.entries(x).every(([k,v])=>/^(0|[1-9][0-9]{0,5})$/.test(k)&&ok(v));
export function validEvents(s){
 const e=s.events;
 return e===undefined||plain(e)&&Object.keys(e).every(k=>['cards','weeks','best','met','today','done'].includes(k))&&validGoals(e)&&
  book(e.cards,c=>exact(c,c?.t===undefined?['d','p','g']:['d','p','g','t'])&&(c.t===undefined||int(c.t,bits(c.d)))&&int(c.d,2**31-1)&&Array.isArray(c.g)&&c.g.length===3&&c.g.every(n=>int(n,2**31-1))&&int(c.p,31))&&
  book(e.weeks,w=>exact(w,['l','g','n','p'])&&int(w.l,100000001)&&int(w.p,15)&&
   [w.g,w.n].every(a=>Array.isArray(a)&&a.length===3)&&new Set(w.g).size===3&&w.g.every(k=>Object.hasOwn(KINDS,k))&&w.n.every(n=>int(n,Number.MAX_SAFE_INTEGER)))&&
  plain(e.best)&&Object.entries(e.best).every(([k,n])=>GAME_IDS.includes(k)&&int(n,1000000))&&(e.met===undefined||e.met===true||e.met===2);
}
// Only let an automatic cloud update add to what was earned.
export function keepsEvents(old,newer){
 const a=old.events,b=newer.events;
 if(!a)return true;
 if(!b)return false;
 const covers=(x,y)=>{for(let bit=1;bit<=x;bit*=2)if(has(x,bit)&&!has(y||0,bit))return false;return true};
 return Object.entries(a.cards).every(([k,c])=>['d','p'].every(f=>covers(c[f],b.cards[k]?.[f]))&&c.g.every((n,i)=>covers(n,b.cards[k]?.g[i]))&&(c.t||0)<=(b.cards[k]?.t||0))&&
  Object.entries(a.weeks).every(([k,w])=>b.weeks[k]&&covers(w.p,b.weeks[k].p)&&w.n.every((n,i)=>b.weeks[k].n[i]>=n))&&keepsGoals(a,b);
}

const blankCard=()=>({d:0,p:0,g:[0,0,0]});
const cardAt=(s,day)=>s.events.cards[monthOf(day)]||blankCard();
// Stickers on all cards. Only paid stamps count, so each number comes up once.
export const stickerCount=s=>Object.entries(s.events?.cards||{}).reduce((n,[id,c])=>n+(+id<START?0:stickersIn(c.t||0)),0);
// Which sticker a place on this month's card is, or would be when it is reached.
export const nthAt=(s,day,at)=>monthOf(day)<START?0:stickerCount(s)+stickersIn(at)-stickersIn(cardAt(s,day).t||0);
const openCard=(s,day)=>s.events.cards[monthOf(day)]??=blankCard();
// Pays every stamp that is still owed. A big prize the older rules already paid is skipped.
// A month that ended under the older rules owes only its big prizes.
function payCard(s,card,month,ended=false){
 const out=[],n=bits(card.d),first=card.t===undefined,old=ended&&card.t===undefined,pay=prize=>{give(s,prize);out.push(prize)};
 CARD.forEach(([at,prize],i)=>{if(n>=at&&!has(card.p,2**i)){card.p+=2**i;pay(prize)}});
 if(old||n===(card.t||0))return out;
 const had=stickerCount(s)-stickersIn(card.t||0);
 for(let at=(card.t||0)+1;at<=n;at++)if(!CARD.some(c=>c[0]===at))pay(first?SMALL:prizeFor(s,at,month<START?0:had+stickersIn(at)));
 card.t=n;
 return out;
}
// `started` pays any goal that was started, for the week the weekly goals ended.
function payWeek(s,week,started=false){
 const out=[],pay=(i,prize)=>{week.p+=2**i;give(s,prize);out.push(prize)};
 GOAL_PRIZES.forEach((prize,i)=>{if((started?week.n[i]>0:week.n[i]>=target(week,i))&&!has(week.p,2**i))pay(i,prize)});
 if(week.p===7)pay(3,ALL_THREE);
 return out;
}
const total=prizes=>{
 const coins=prizes.reduce((n,p)=>n+(p.coins||0),0),out=coins?['+'+coins+' coins']:[];
 for(const k of Object.keys(TOOLS)){const n=prizes.filter(p=>p.tool===k).length;if(n)out.push('+'+n+' '+TOOLS[k])}
 for(const k of Object.keys(HELP)){const n=prizes.filter(p=>p.help===k).length;if(n)out.push('+'+n+' '+HELP[k])}
 if(prizes.some(p=>p.treat))out.push('Pet treat');
 if(prizes.some(p=>p.sticker))out.push('Sticker');
 if(prizes.some(p=>p.seal))out.push('Month seal');
 return out.join(' · ');
};
// Run at startup and when the date changes. Pays whatever an older card or week still owes.
// The first run with daily goals also settles the errands and the weekly goals they replaced.
export function prepEvents(s,day=localDay()){
 if(s.events===undefined||!validEvents(s))s.events={cards:{},weeks:{},best:{}};
 const e=s.events,paid=[],turn=e.done===undefined;
 if(turn){payErrands(s);if(!OLD.some(id=>s.schedule?.open[id]!==undefined&&!(id==='events'&&[1,2,3,4].includes(s.schedule.open[id]))))e.met=2}
 e.done??={};
 for(const [id,card] of Object.entries(e.cards))if(+id<=monthOf(day))paid.push(...payCard(s,card,+id,+id<monthOf(day)));
 for(const [id,week] of Object.entries(e.weeks))if(+id<=weekOf(day))paid.push(...payWeek(s,week,turn&&+id===weekOf(day)));
 goalView(s,day);
 // The day may have turned before this ran, so the errands are read from what was really paid.
 const text=total(paid),errands=errandPay-errandTold;errandTold=errandPay;
 return [errands?'Your finished errands paid '+errands+' coins':'',text?'Prizes paid · '+text:''].filter(Boolean).join(' · ');
}
// What finished errands paid this session, for the toast and for the card about the calmer office.
let errandPay=0,errandTold=0;
export const errandsPaid=()=>errandPay;
// Errands that were finished and never collected. Only saves from before the daily goals have any.
export function payErrands(s){
 const d=s.day;if(!d||s.events?.done||!isOpen(s,'daily'))return 0;
 let coins=0;
 for(const [k,max,pay] of [['pieces',75,20],d.id%2?['made',4,25]:['fired',3,25],d.id%3?['wins',2,40]:['combo',3,40]])
  if(d[k]>=max&&!d.claimed.includes(k)){d.claimed.push(k);coins+=pay}
 s.coins+=coins;errandPay+=coins;
 return coins;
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
  if(!has(card.d,bit)){card.d+=bit;const got=total(payCard(s,card,monthOf(day)));fresh={page:true,clock:true};note='Clocked in · '+days(bits(card.d))+' · '+got}
 }
 if(won&&!b.payday)countGoals(s,{wins:1,spare:+(ownMoves(b)>=5),stars:['journey','replay','challenge'].includes(s.mode)?stars:0},day);
 return note;
}
export const days=n=>n+(n===1?' day':' days');
// True once after a new stamp for each place that shows it landing.
export const freshStamp=(where='page')=>{const was=!!fresh[where];fresh[where]=false;return was};

const daysIn=month=>new Date(Date.UTC(Math.floor(month/12),month%12+1,0)).getUTCDate();
// Everything the card can pay this month, in order. No month can hold more stamps than days.
export function cardView(s,day=localDay()){
 const card=cardAt(s,day),list=[],size=daysIn(monthOf(day));
 for(let i=0;i<31;i++)if(has(card.d,2**i))list.push(i+1);
 return {list,size,stamped:has(card.d,dateBit(day)),prizes:Array.from({length:size},(_,i)=>prizeFor(s,i+1,nthAt(s,day,i+1))),
  next:list.length<size?prizeFor(s,list.length+1,nthAt(s,day,list.length+1)):null,big:CARD.find(([n])=>n>list.length)};
}
// Months whose seal was earned, newest last.
export const seals=s=>Object.entries(s.events?.cards||{}).filter(([,c])=>has(c.p,16)).map(([id])=>+id).sort((a,b)=>a-b);
export const gameOfDay=(day=localDay())=>GAME_IDS[day%GAME_IDS.length];
// Coins the mini games have paid today, and whether a better game could still add to them.
export const gameCoins=(s,day=localDay())=>s.events?GAME_PRIZES[cardAt(s,day).g.filter(n=>has(n,dateBit(day))).length-1]||0:0;
export const gamePays=(s,day=localDay())=>!!s.events&&s.schedule?.open.games!==undefined&&gameCoins(s,day)<GAME_PRIZES.at(-1);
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

// One card about the calmer office, for players who knew it before. Everyone else starts with it.
export const newsDue=s=>!!s.events&&s.events.met!==2&&isOpen(s,'goals');
