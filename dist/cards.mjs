// Card packs: rules only, no drawing. docs/card-packs.md has the reasons and the numbers.
//
// PROMISE. Children play this. A pack is only ever EARNED BY PLAYING. It is never sold: not for coins, not for
// gems, not for money, and no text may suggest buying one. No card is held back, and the chances are written on
// the page. Nothing here may spend or ask for anything but scraps. cards-test.mjs checks all of it.
//
// save.cards = {at, base, opened, scraps:[got,spent], books:{id:{have,paid}}}. Nobody has it before the first pack.
//  at      the level of the welcome, so the next introduction keeps its distance
//  base    what record() said on the day the packs arrived. What was done before does not rain packs
//  opened  packs opened
//  scraps  both totals only grow, so no device can bring scraps back
//  have    one digit for each card, 1 when it is there. paid: one digit for each set prize collected
// How many packs somebody has earned is worked out from records the save keeps for good, as with gems. So no
// boss and no week can ever pay twice, whatever closes in the middle.
import {BOOKS,SIZE,cardsOf} from './card-data.mjs';
import {calmMoment} from './schedule.mjs';
import {STORY_RANK,TOP} from './caseladder.mjs';

export const PACK=4,FIRST_LEVEL=28;
// Of ten cards, how many have one, two and three stars. Within its stars every card is as likely as the next.
export const ODDS=[6,3,1];
// A double becomes as many scraps as it has stars. Ten times its stars buys the card the player picks.
export const scrapsFor=c=>c.stars,priceOf=c=>c.stars*10;
// Packs that are kept when a collection is finished before the next one is out.
const KEPT=3;
const dayMonth=(d=new Date())=>d.getFullYear()*12+d.getMonth();
const bits=x=>[...x].filter(v=>v==='1').length;
const lists=new Map();
export function cardsIn(id){
 const b=BOOKS.find(b=>b.id===id);if(!b)return [];
 if(!lists.has(id))lists.set(id,cardsOf(b));
 return lists.get(id);
}

/* ---- Where packs come from ---- */
// A boss finishes the picture of its world, so the two are one moment and one pack. Every fifth also finishes a floor.
export const WAYS=[
 {id:'boss',name:'Beat a new boss and finish its picture',count:s=>Object.keys(s.stars||{}).filter(l=>l%10===0&&s.stars[l]>0).length},
 {id:'floor',name:'Finish a floor, every 50 levels: one more',count:s=>Object.keys(s.stars||{}).filter(l=>l%50===0&&s.stars[l]>0).length},
 {id:'story',name:'Finish the weekly story, rank '+STORY_RANK,count:s=>weeks(s).filter(w=>w.q>=STORY_RANK).length},
 {id:'top',name:'Reach the last rank of the week, '+TOP,count:s=>weeks(s).filter(w=>w.q>=TOP).length}
];
const weeks=s=>Object.values(s.benefits?.case?.weeks||{});
export const record=s=>WAYS.reduce((n,w)=>n+w.count(s),0);

/* ---- The collection that is running ---- */
const out=(b,month=dayMonth())=>b.from<=month;
const mine=(s,id)=>s.cards?.books[id]||{have:'0'.repeat(cardsIn(id).length),paid:'0'.repeat(cardsIn(id).length/SIZE)};
export const has=(s,id,n)=>mine(s,id).have[n]==='1';
export const countOf=(s,id)=>bits(mine(s,id).have);
// Of every collection in the save, also one from a later version: [found, all].
export const allCards=s=>Object.values(s.cards?.books||{}).reduce(([n,of],b)=>[n+bits(b.have),of+b.have.length],[0,0]);
export const isFull=(s,id)=>countOf(s,id)===cardsIn(id).length;
// The oldest one still unfinished, so nobody ever misses one. Null when everything that is out is finished.
export const running=(s,month)=>s.cards?BOOKS.find(b=>out(b,month)&&!isFull(s,b.id))||null:null;
// What the page shows: the running one, or else the newest that is finished.
export const startedBooks=s=>BOOKS.filter(b=>s.cards?.books[b.id]);
export const shownBook=(s,month)=>running(s,month)||BOOKS.filter(b=>out(b,month)).at(-1);
export const packs=(s,month)=>running(s,month)?Math.max(0,1+record(s)-s.cards.base-s.cards.opened):0;
export const scraps=s=>s.cards?s.cards.scraps[0]-s.cards.scraps[1]:0;

// The first pack is a welcome. It keeps its distance from the introductions of schedule.mjs, and they keep theirs.
// Somebody far past that level gets them at the first chance: on any level but a boss, as long as its board is untouched.
const late=s=>s.highest>FIRST_LEVEL+10&&s.highest%10!==0&&!(s.journey?.level===s.highest&&(s.journey.introduced||s.journey.turn));
export const welcomeDue=s=>!s.cards&&s.highest>=FIRST_LEVEL&&(late(s)||calmMoment(s));
export function welcome(s){if(!s.cards)s.cards={base:record(s),opened:0,at:s.highest,scraps:[0,0],books:{}};openBook(s);return s.cards}
// A new collection starts with at most three packs from before it.
// rest: packs that piled up while nothing was running. Packs won on the way to a finished collection all stay.
function openBook(s,month,rest=false){
 const b=running(s,month);if(!b||s.cards.books[b.id])return;
 s.cards.books[b.id]=mine(s,b.id);
 if(rest&&Object.keys(s.cards.books).length>1)s.cards.base+=Math.max(0,packs(s,month)-KEPT);
}
// At startup. A damaged record is put away; nothing else depends on it.
export function prepCards(s,month){if(!validCards(s))delete s.cards;if(s.cards)openBook(s,month,true)}

/* ---- Opening ---- */
// Four different cards. Everything is in the save before anything moves on the screen.
export function openPack(s,{rnd=Math.random,month}={}){
 if(!packs(s,month))return null;
 openBook(s,month);
 const book=running(s,month),own=s.cards.books[book.id],got=[];
 while(got.length<PACK){
  let roll=rnd()*ODDS.reduce((a,b)=>a+b),stars=1;
  for(const part of ODDS){if(roll<part)break;roll-=part;stars++}
  const list=cardsIn(book.id).filter(c=>c.stars===Math.min(stars,ODDS.length)&&!got.some(g=>g.card===c));
  got.push({card:list[Math.min(list.length-1,Math.floor(rnd()*list.length))]});
 }
 const before=full(own.have);
 for(const g of got){
  g.fresh=own.have[g.card.n]!=='1';
  if(g.fresh)own.have=put(own.have,g.card.n);else{g.scraps=scrapsFor(g.card);s.cards.scraps[0]+=g.scraps}
 }
 s.cards.opened++;openBook(s,month);
 return {book,cards:got,sets:full(own.have).filter(k=>!before.includes(k)).map(k=>book.sets[k]),done:isFull(s,book.id)};
}
const put=(x,n)=>x.slice(0,n)+'1'+x.slice(n+1);
const full=have=>Array.from({length:have.length/SIZE},(_,k)=>k).filter(k=>!have.slice(k*SIZE,k*SIZE+SIZE).includes('0'));
// Scraps buy any card that is missing, chosen by the player.
export const canPick=(s,id,n)=>!!s.cards&&!!cardsIn(id)[n]&&!!s.cards.books[id]&&!has(s,id,n)&&scraps(s)>=priceOf(cardsIn(id)[n]);
export function pick(s,id,n,month){
 if(!canPick(s,id,n))return null;
 const own=s.cards.books[id];
 s.cards.scraps[1]+=priceOf(cardsIn(id)[n]);own.have=put(own.have,n);openBook(s,month);
 return cardsIn(id)[n];
}

/* ---- Prizes ---- */
export const setCount=(s,id,k)=>bits(mine(s,id).have.slice(k*SIZE,k*SIZE+SIZE));
export const setState=(s,id,k)=>mine(s,id).paid[k]==='1'?'paid':setCount(s,id,k)===SIZE?'ready':'open';
export const keepState=(s,b)=>s.rewards?.treasures?.[b.keep.id]?'paid':isFull(s,b.id)?'ready':'open';
export const bookReady=(s,b)=>b.sets.filter((_,k)=>setState(s,b.id,k)==='ready').length+(keepState(s,b)==='ready');
export const prizesReady=s=>startedBooks(s).reduce((n,b)=>n+bookReady(s,b),0);
export function claim(s,id,k){
 const b=BOOKS.find(b=>b.id===id);if(!b||!s.cards?.books[id])return null;
 if(k==='keep'){
  if(keepState(s,b)!=='ready')return null;
  const r=s.rewards??={};(r.treasures??={})[b.keep.id]=true;r.treasure??=b.keep.id;
  return {keep:b.keep};
 }
 if(!b.sets[k]||setState(s,id,k)!=='ready')return null;
 const own=s.cards.books[id],pay=b.sets[k].pay;own.paid=put(own.paid,+k);
 for(const [what,n] of Object.entries(pay))if(what==='coins')s.coins+=n;else s.boosts[what]+=n;
 return pay;
}

/* ---- The save ---- */
const plain=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
const int=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
export function validCards(s){
 const c=s.cards;
 if(c===undefined)return true;
 if(!plain(c)||Object.keys(c).sort().join()!=='at,base,books,opened,scraps'||!plain(c.books))return false;
 const all=record(s);
 if(!int(c.base,0,all)||!int(c.opened,0,1+all-c.base)||!int(c.at,1,s.highest)||
  !Array.isArray(c.scraps)||c.scraps.length!==2||!int(c.scraps[0],0,c.opened*PACK*ODDS.length)||!int(c.scraps[1],0,c.scraps[0]))return false;
 let cards=0;
 for(const [id,b] of Object.entries(c.books)){
  // A collection from a later version is unknown here. It is kept as it is, so a way back loses no card.
  const size=cardsIn(id).length;
  if(!/^[a-z]{2,20}$/.test(id)||!plain(b)||Object.keys(b).sort().join()!=='have,paid'||typeof b.have!=='string'||typeof b.paid!=='string')return false;
  if(!/^[01]+$/.test(b.have)||(size?b.have.length!==size:b.have.length%SIZE!==0||b.have.length>200)||!/^[01]+$/.test(b.paid)||b.paid.length!==b.have.length/SIZE)return false;
  if([...b.paid].some((v,k)=>v==='1'&&!full(b.have).includes(k)))return false;
  cards+=bits(b.have);
 }
 // Every card came out of a pack or was paid for with scraps.
 return cards<=c.opened*PACK+Math.floor(c.scraps[1]/10);
}
// Another device may only have more: no card, prize or pack is lost, and no spent scraps come back.
const covers=(a,b)=>[...a].every((v,i)=>v==='0'||b?.[i]==='1');
export function keepsCards(a,b){
 const x=a.cards,y=b.cards;
 return !x||!!y&&y.opened>=x.opened&&y.base>=x.base&&y.scraps.every((n,i)=>n>=x.scraps[i])&&
  Object.entries(x.books).every(([id,own])=>covers(own.have,y.books[id]?.have)&&covers(own.paid,y.books[id]?.paid));
}
