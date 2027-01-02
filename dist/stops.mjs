// The order of the campaign: five levels, a bonus stage, five more with the boss, then
// Payday, the coin stage. Every second bonus stage is a Rush Hour (rush.mjs) and says so, and every fourth a Rescue (stage-kinds.mjs). No markup in here. Worlds count from 0. Bonus stages and Paydays
// keep their own numbers, which are the boss that opened them: bonus 1 comes after level 15.
// Level 5 has no boss behind it. New players find the opening bonus stage there. Whoever had Paydays
// before they met it finds the welcome Payday (-1) in that place, and nobody finds both.
import {isOpen} from './schedule.mjs';
import {CAMPAIGN_LENGTH} from './level-catalog.mjs';
import {OPENING} from './opening-bonus.mjs';
import {rushHere,isRush} from './rush.mjs';
import {rescueHere,isRescue} from './rescue.mjs';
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
// What was played or begun there decides first. Otherwise it is Payday as soon as Paydays are open.
const begun=b=>b?.status==='playing'&&b.turn>0;
function afterFive(s){
 const welcome=s.paydays?.[-1]!=null||s.payday?.payday===-1&&begun(s.payday)||!(s.stamps?.[OPENING]||s.bonus?.bonus===OPENING&&begun(s.bonus))&&isOpen(s,'payday');
 return welcome?{kind:'payday',id:-1,after:5}:{kind:'bonus',id:OPENING,after:5};
}
// May the saved board of stage n go on? One that an older version opened without a move gives way to what stands there now.
export const goesOn=(s,n)=>{const b=s.bonus;return b?.bonus===n&&b.status==='playing'&&(b.turn>0||isRush(b)===rushHere(s,n)&&isRescue(b)===rescueHere(s,n))};
const sideAfter=(s,level)=>level===5?afterFive(s):level%WORLD===5?{kind:'bonus',id:worldOf(level),after:level,...(rushHere(s,worldOf(level))?{rush:true}:rescueHere(s,worldOf(level))?{rescue:true}:{})}:level>0&&level%WORLD===0?{kind:'payday',id:level/WORLD,after:level}:null;
const done=(s,x)=>x.kind==='bonus'?!!s.stamps?.[x.id]:s.paydays?.[x.id]!=null;
// Half played, so there is something to come back to.
const playing=(s,x)=>{const b=s[x.kind];return b?.[x.kind]===x.id&&begun(b)};

// The side stop right behind the next level, played or not. Null when there is none.
export function stopHere(s){
 const x=sideAfter(s,s.highest-1);
 return x&&s.path&&x.after>=s.path.from?x:null;
}
// What the player should do now: a side stop that is waiting, or the next level.
export function nextStop(s){
 const x=stopHere(s),b=s.journey;
 const started=b?.level===s.highest&&(b.introduced||b.turn>0||b.status==='lost');
 return x&&!done(s,x)&&x.after!==s.path.skip&&!started?{...x,state:'ready',playing:playing(s,x)}:{kind:'level',id:s.highest,state:'ready'};
}
export function skipStop(s){const x=stopHere(s);if(x)s.path.skip=x.after;return !!x}

// Every stop of one world in playing order. state is locked, ready, done or skipped.
// Skipped side stops stay playable.
export function stopsFor(s,world){
 const next=nextStop(s),out=[];
 for(let k=1;k<=WORLD;k++){
  const level=world*WORLD+k,stars=s.stars[level]||0;
  out.push({kind:'level',id:level,state:level===s.highest?'ready':level<s.highest?'done':'locked',stars,boss:k===WORLD});
  const x=sideAfter(s,level);
  if(x)out.push({...x,state:done(s,x)?'done':level>=s.highest?'locked':next.kind===x.kind&&next.id===x.id?'ready':'skipped',playing:playing(s,x)});
 }
 return out;
}

// Side stages of a world that were passed by and still wait there.
export const missed=(s,world)=>stopsFor(s,world).filter(x=>x.kind!=='level'&&x.state==='skipped').length;
// The newest Payday nobody has played, as the world it stands in. -1 when all are paid.
export function paydayWorld(s){
 for(let w=worldOf(s.highest);w>=0;w--)if(stopsFor(s,w).some(x=>x.kind==='payday'&&x.state!=='done'&&x.state!=='locked'))return w;
 return -1;
}

// The world to celebrate now, or -1. One party only, even if several worlds arrived at once.
export const worldDue=s=>s.path&&finished(s)>s.path.world?finished(s)-1:-1;
export function worldSeen(s){s.path.world=finished(s)}
export const finishesFloor=world=>(world+1)%FLOOR===0;
export const starsIn=(s,world,count=1)=>{let n=0;for(let l=world*WORLD+1;l<=(world+count)*WORLD;l++)n+=s.stars[l]||0;return n};
