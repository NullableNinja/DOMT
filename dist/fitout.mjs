// Fitting out the office. Every world that is finished leaves one bare spot, and coins fill it.
// Five worlds make a floor, so a floor has five spots, in the order of its worlds. Looks only.
//
// save.fit = {spots, day}
// spots: one digit per world, 0 bare, 1 or 2 the design that stands there. Zeros at the end are left off.
// day: the last day a floor reopened. One floor a day, so there is something left for tomorrow.
// The first three spots of the first six floors were sold before this, and stay where they
// always were: save.extras.rooms = {floor: three digits}. An older version still reads those.
import {worldOf} from './stops.mjs';
import {dayIndex} from './progress.mjs';
// How many floors the building has.
export const FLOORS=200;
export const SPOTS=['Desk','Lights','Showpiece','Paint','Party'],PARTY=4;
const FIRST=[200,300,450,600,800],LATER=[500,600,700,800,900],ALL=FLOORS*5;
export const priceOf=w=>(w<5?FIRST:LATER)[w%5];
const plain=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
const old=w=>w<30&&w%5<3,oldRoom=(s,f)=>{const code=s.extras?.rooms?.[f];return typeof code==='string'&&/^[012]{3}$/.test(code)?code:'000'};
export function validRooms(x){return plain(x)&&Object.entries(x).every(([k,v])=>/^[0-5]$/.test(k)&&typeof v==='string'&&/^[012]{3}$/.test(v))}

export const worldsDone=s=>Math.min(ALL,worldOf(s.highest||1));
export const designAt=(s,w)=>old(w)?+oldRoom(s,Math.floor(w/5))[w%5]:+(s.fit?.spots?.[w]||0);
export const roomOf=(s,f)=>Array.from({length:5},(_,k)=>designAt(s,f*5+k));
export const tierOf=(s,f)=>roomOf(s,f).filter(Boolean).length;
export const oldTier=(s,f)=>f<6?roomOf(s,f).slice(0,3).filter(Boolean).length:0;
export const oldCount=s=>[0,1,2,3,4,5].reduce((n,f)=>n+oldTier(s,f),0);

// done, open, tomorrow (a floor has reopened today), rest (the other four come first) or locked.
export function spotState(s,w,today=dayIndex()){
 if(w<0||w>=ALL)return 'locked';
 if(designAt(s,w))return 'done';
 if(w>=worldsDone(s))return 'locked';
 if(w%5!==PARTY)return 'open';
 if(roomOf(s,(w-PARTY)/5).slice(0,PARTY).some(x=>!x))return 'rest';
 return s.fit?.day===today?'tomorrow':'open';
}
export function floorsOpen(s){
 let n=Math.max(1,Math.ceil(worldsDone(s)/5));
 while(n<6&&oldTier(s,n))n++; // A desk could once be bought as soon as its floor opened.
 return n;
}
// Floors with something left to fill, lowest first.
export const floorsToDo=s=>Array.from({length:floorsOpen(s)},(_,f)=>f).filter(f=>Array.from({length:5},(_,k)=>f*5+k).some(w=>w<worldsDone(s)&&!designAt(s,w)));
// The floor the player has got to. The page opens there, not at the bottom of a long list.
export const standingOn=s=>floorsOpen(s)-1;
// What comes next: the first open spot the coins are enough for, else the cheapest open one.
// The floor that is on the screen goes first, then the one the player has got to, then floors
// somebody has begun, and then from the bottom up. -1 when nothing is open.
export function nextSpot(s,today=dayIndex(),floor=standingOn(s)){
 const all=floorsToDo(s),begun=f=>tierOf(s,f)>0,order=new Set([floor,standingOn(s),...all.filter(begun),...all]);let dear=-1;
 for(const f of order)for(let w=f*5;w<f*5+5;w++){
  if(spotState(s,w,today)!=='open')continue;
  if(priceOf(w)<=s.coins)return w;
  if(dear<0||priceOf(w)<priceOf(dear))dear=w;
 }
 return dear;
}
export const canPay=(s,w)=>Number.isSafeInteger(s.coins)&&s.coins>=priceOf(w);

function put(s,w,design){
 if(old(w)){
  const f=Math.floor(w/5),code=[...oldRoom(s,f)];code[w%5]=String(design);
  s.extras??={};(s.extras.rooms??={})[f]=code.join('');return;
 }
 const a=[...(s.fit?.spots||'').padEnd(w+1,'0')];a[w]=String(design);
 (s.fit??={spots:''}).spots=a.join('').replace(/0+$/,'');
}
// Buys a spot, or changes the design of one that is already paid for, which is free for good.
// Returns null when it may not happen. Nothing is changed then.
export function fitOut(s,w,design,today=dayIndex()){
 if(!Number.isInteger(w)||![1,2].includes(design))return null;
 const state=spotState(s,w,today),now=designAt(s,w);
 if(state==='done'){if(now===design)return null;put(s,w,design);return {paid:0}}
 if(state!=='open'||!canPay(s,w))return null;
 s.coins-=priceOf(w);put(s,w,design);
 if(w%5===PARTY)s.fit.day=today;
 return {paid:priceOf(w)};
}
// Coins and furniture are written in one go or not at all. store() says whether the save was kept:
// it is not when the storage is full or another tab has played on.
export function fitAndKeep(s,w,design,store,today=dayIndex()){
 const before={coins:s.coins,fit:structuredClone(s.fit),rooms:structuredClone(s.extras?.rooms)},done=fitOut(s,w,design,today);
 if(!done)return null;
 if(store())return done;
 s.coins=before.coins;if(before.fit)s.fit=before.fit;else delete s.fit;
 if(before.rooms)s.extras.rooms=before.rooms;else if(s.extras)delete s.extras.rooms;
 return {failed:true};
}
// Opening the page once is enough to stop Home from mentioning it.
export function visitOffice(s){if(s.fit)return false;s.fit={spots:''};return true}

export function validFit(s){
 const x=s.fit;
 if(x===undefined)return true;
 return plain(x)&&Object.keys(x).every(k=>k==='spots'||k==='day')&&typeof x.spots==='string'&&/^(?:[012]*[12])?$/.test(x.spots)&&x.spots.length<=worldsDone(s)&&
  [...x.spots].every((v,w)=>v==='0'||!old(w))&&(x.day===undefined||Number.isSafeInteger(x.day)&&x.day>0&&x.day<=1e6&&[...x.spots].some((v,w)=>w%5===PARTY&&v!=='0'));
}
// A damaged field keeps every spot that still makes sense.
export function prepFit(s){
 if(validFit(s))return;
 const spots=[...String(s.fit?.spots||'')].slice(0,worldsDone(s)).map((v,w)=>'12'.includes(v)&&!old(w)?v:'0').join('').replace(/0+$/,'');
 if(spots)s.fit={spots};else delete s.fit;
}
// Another device may add furniture or change a design. What was paid for never disappears.
export const keepsFit=(a,b)=>[...(a.fit?.spots||'')].every((v,w)=>v==='0'||(b.fit?.spots?.[w]||'0')!=='0');
