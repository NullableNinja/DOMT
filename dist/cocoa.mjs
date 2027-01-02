// Hot cocoa. A cup Pip makes at a high point, kept until the player wants it. While it is warm,
// every new level starts with a Popper, retries too. A streak's Rocket is upgraded instead, so
// the two never add up. It is never for sale. Rules only, no drawing.
//
// save.cocoa = {got, used, left, day, run}. Nobody has it before the first cup.
//  got, used  cups made and cups started. Both only grow, so no device can bring a cup back.
//  left       milliseconds of play left in the cup on the desk
//  day        the calendar day of the newest cup
//  run        levels won with this cup, or -1 once the player has been told
import {placePowers,roomFor,startPowers,UPGRADE} from './ladder.mjs';
import {makeLevel} from './engine.mjs';
// Ten minutes of play is about eight levels. See boost-report.mjs.
export const MINUTES=10,FULL=MINUTES*60000;
// The boss that finishes the first floor. In this campaign the office has nothing new to show one
// level before or after it. schedule-test.mjs plays it through and checks.
// Every second boss after that: with one at each, a calm player had a warm cup nine levels in ten,
// and a gift that is always there is not one.
export const FIRST=50,EVERY=20;
const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi,KEYS='day,got,left,run,used';
export function validCocoa(s){
 const c=s.cocoa;
 if(c===undefined)return true;
 return !!c&&typeof c==='object'&&Object.getPrototypeOf(c)===Object.prototype&&Object.keys(c).sort().join()===KEYS&&
  // One cup a boss at most, and only for bosses that are beaten.
  int(c.got,1,Math.max(1,Math.floor((s.highest-1)/10)))&&int(c.used,0,c.got)&&int(c.left,0,FULL)&&int(c.day,0,1000000)&&int(c.run,-1,1000000)&&
  (c.used>0||c.left===0&&c.run===-1)&&(c.left===0||c.run>=0);
}
// An automatic cloud update may hold newer cups or a cooler one. Never fewer, and never a refill.
export const keepsCocoa=(a,b)=>!a.cocoa||!!b.cocoa&&b.cocoa.got>=a.cocoa.got&&b.cocoa.used>=a.cocoa.used&&(b.cocoa.used>a.cocoa.used||b.cocoa.left<=a.cocoa.left);
// A damaged cup is thrown away at startup. Nothing else in the save depends on it.
export function prepCocoa(s){if(!validCocoa(s))delete s.cocoa}
export const cups=s=>s.cocoa?s.cocoa.got-s.cocoa.used:0;
export const isWarm=s=>!!s.cocoa&&s.cocoa.left>0;
export const minutesLeft=s=>isWarm(s)?Math.ceil(s.cocoa.left/60000):0;

// At most one a day, so a long sitting does not pile them up. Called once, with the win itself, so a boss can
// never pay twice whatever the clock says. A day that is only different is enough: a clock put
// back must not lock anyone out.
export function giveCup(s,b,day){
 if(b.boss===null||b.level<FIRST||(b.level-FIRST)%EVERY||s.cocoa?.day===day)return false;
 const c=s.cocoa??={got:0,used:0,left:0,day:0,run:-1};
 c.got++;c.day=day;b.cup=true;
 return true;
}
// One cup at a time. The next one waits.
export function drink(s){
 if(!cups(s)||isWarm(s))return false;
 Object.assign(s.cocoa,{used:s.cocoa.used+1,left:FULL,run:0});
 return true;
}
// A free Rocket becomes the better piece, where it lies. Without one the cup brings a Popper.
function pour(b){
 let spots=null;
 if(startPowers(b).length){
  const was=makeLevel(b.level).tiles,i=b.tiles.findIndex((t,i)=>t?.p==='row'&&!was[i]?.p);
  if(i>=0){b.tiles[i].p=UPGRADE;spots=[i]}
 }else if(roomFor(b))spots=placePowers(b,['bomb']);
 if(spots)b.cocoa=true;
 return spots;
}
// Called whenever a board opens. A new level gets its power once, before the first move.
export function serve(s,b){
 if(!isWarm(s)||!b||s.mode!=='journey'||s.stars[b.level]||b.status!=='playing'||b.turn||b.cocoa)return null;
 return pour(b);
}
// Starting a level over before its first move deals the same board. What was on it stays on it.
export function keepStart(was,b){
 if(was?.cocoa&&!was.turn&&was.status==='playing'&&was.level===b.level&&!b.turn&&!b.cocoa)pour(b);
}
// The cup cools only while a level it helped is being played. True when it has just run out.
export const cooling=(s,b)=>isWarm(s)&&!!b?.cocoa&&b.status==='playing'&&s.mode==='journey';
export function cool(s,ms){
 if(!isWarm(s)||!(ms>0))return false;
 s.cocoa.left=Math.max(0,s.cocoa.left-Math.round(ms));
 return !isWarm(s);
}
export function countWin(s,b){if(b.cocoa&&s.cocoa?.run>=0)s.cocoa.run++}
// The friendly end, once: how many levels it was. Null while there is nothing to tell, or while
// the last level it helped is still going.
export function tellEnd(s){
 const c=s.cocoa,b=s.journey;
 if(!c||c.left||c.run<0||b?.cocoa&&b.status==='playing')return null;
 const n=c.run;c.run=-1;
 return n;
}
