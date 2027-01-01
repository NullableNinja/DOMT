// The order of the campaign: ten levels to a world, with the bonus case earned in the
// last world after the fifth level and a Payday after the boss. No markup in here.
// Worlds count from 0, bonus cases and Paydays keep their own numbers (chapter, from 1).
import {isOpen} from './schedule.mjs';
import {CAMPAIGN_LENGTH} from './level-catalog.mjs';
export const WORLD=10,FLOOR=5,WORLDS=CAMPAIGN_LENGTH/WORLD;
export const worldOf=level=>Math.floor((level-1)/WORLD);
const finished=s=>worldOf(s.highest); // Worlds whose boss is beaten.

// save.path = {from, skip, world}
// from: the first level whose stops are offered. Anything earlier is never pushed.
// skip: the level whose stop was turned down last. Only the newest one can matter.
// world: how many worlds have had their celebration.
export function prepPath(s){
 if(s.path===undefined||!validPath(s))s.path={from:s.highest,skip:0,world:finished(s)};
 return s.path;
}
export function validPath(s){
 const p=s.path;
 if(p===undefined)return true;
 const whole=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
 return !!p&&typeof p==='object'&&Object.getPrototypeOf(p)===Object.prototype&&Object.keys(p).sort().join()==='from,skip,world'&&
  whole(p.from,1,s.highest)&&whole(p.skip,0,s.highest-1)&&whole(p.world,0,finished(s));
}
const FEATURE={bonus:'stamps',payday:'payday'};
const sideAfter=level=>level%WORLD===5&&level>WORLD?{kind:'bonus',id:worldOf(level),after:level}:level>0&&level%WORLD===0?{kind:'payday',id:level/WORLD,after:level}:null;
const done=(s,x)=>x.kind==='bonus'?!!s.stamps?.[x.id]:s.paydays?.[x.id]!=null;
// Half played, so there is something to come back to.
const playing=(s,x)=>{const b=s[x.kind];return b?.[x.kind]===x.id&&b.status==='playing'&&b.turn>0};

// The side stop right behind the next level, played or not. Null when there is none.
export function stopHere(s){
 const x=sideAfter(s.highest-1);
 return x&&s.path&&x.after>=s.path.from&&isOpen(s,FEATURE[x.kind])?x:null;
}
// What the player should do now: a side stop that is waiting, or the next level.
export function nextStop(s){
 const x=stopHere(s),b=s.journey;
 const begun=b?.level===s.highest&&(b.introduced||b.turn>0||b.status==='lost');
 return x&&!done(s,x)&&x.after!==s.path.skip&&!begun?{...x,state:'ready',playing:playing(s,x)}:{kind:'level',id:s.highest,state:'ready'};
}
export function skipStop(s){const x=stopHere(s);if(x)s.path.skip=x.after;return !!x}

// Every stop of one world in playing order. state is locked, ready, done or skipped.
// Skipped side stops stay playable. Ones whose feature has not opened yet are left out.
export function stopsFor(s,world){
 const next=nextStop(s),out=[];
 for(let k=1;k<=WORLD;k++){
  const level=world*WORLD+k,stars=s.stars[level]||0;
  out.push({kind:'level',id:level,state:level===s.highest?'ready':level<s.highest?'done':'locked',stars,boss:k===WORLD});
  const x=sideAfter(level);
  if(x&&isOpen(s,FEATURE[x.kind]))out.push({...x,state:done(s,x)?'done':level>=s.highest?'locked':next.kind===x.kind&&next.id===x.id?'ready':'skipped',playing:playing(s,x)});
 }
 return out;
}

// The world to celebrate now, or -1. One party only, even if several worlds arrived at once.
export const worldDue=s=>s.path&&finished(s)>s.path.world?finished(s)-1:-1;
export function worldSeen(s){s.path.world=finished(s)}
export const finishesFloor=world=>(world+1)%FLOOR===0;
export const starsIn=(s,world,count=1)=>{let n=0;for(let l=world*WORLD+1;l<=(world+count)*WORLD;l++)n+=s.stars[l]||0;return n};
