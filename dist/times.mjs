// Wins in a row multiply what the weekly event finds in a level: x1, and from 3 wins x2, from 5 x3, from 10 x5.
// The row is the one the player sees everywhere (streak.mjs). It is paid by the win, so a lost level keeps what
// it found, exactly as before, and nothing is ever taken away. Rules only, times-ui.mjs draws them.
import {inARow} from './streak.mjs';
import {sourceAt} from './caseladder.mjs';
// From this level on there are the multiplier and the race: docs/whats-open-when.md. Before it the week is as it was.
export const OPENS=148;
export const timesOpen=s=>s.highest>=OPENS;
export const TIMES=[[0,1],[3,2],[5,3],[10,5]];
export const timesAt=n=>TIMES.filter(([at])=>n>=at).at(-1)[1];
export const timesNow=s=>timesOpen(s)?timesAt(inARow(s)):1;
// Tough levels count double already. Together it is never more than this, and the row never adds more to one
// level than so many everyday levels bring.
export const MOST_TIMES=6,MOST_LEVELS=8;
// n: what was found on the board. worth: 2 on a tough one. Returns the whole factor and what it adds to n*worth.
export function timesFor(t,n,worth,times){
 const all=times>1?Math.max(worth,Math.min(MOST_TIMES,times*worth)):worth;
 return {all,extra:extraOf(t,n,worth,all)};
}
export const extraOf=(t,n,worth,all)=>Math.max(0,Math.min(n*(all-worth),Math.round(MOST_LEVELS*sourceAt(t).rate)));
// Where the row is now and what comes next: {row, times, next: {at, times, left} or null}.
export function timesView(s){
 const row=inARow(s),x=TIMES.find(([at])=>at>row);
 return {row,times:timesAt(row),next:x?{at:x[0],times:x[1],left:x[0]-row}:null};
}
