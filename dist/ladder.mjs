// The win streak ladder. Three steps, and a loss takes one of them instead of everything.
// Pure rules only. ball.mjs draws it, progress.mjs counts it, benefits.mjs deals it.
import {isOpen} from './schedule.mjs';
// Wins in a row, and what the next new level starts with. At 10 the Super Confetti itself takes over.
export const STEPS=[[3,['row']],[6,['row','plane']],[10,[]]];
export const stepOf=n=>STEPS.filter(([at])=>n>=at).length;
export const perksAt=n=>STEPS[stepOf(n)-1]?.[1]||[];
// Where a loss or a restart leaves a streak.
export const caughtAt=n=>STEPS[stepOf(n)-2]?.[0]||0;
export function dropStep(s){
 const had=s.streak||0;
 s.streak=caughtAt(had);
 return had;
}

// Turn ordinary pieces near the middle of an unplayed board into powers, the same way every time
// and without drawing a random number. Never a guided swap, a marked tile, a parcel, gold paper
// or anything under an obstacle. Kept apart, so a ready-made pair is never part of the deal.
export function placePowers(b,powers){
 const free=b.tiles.flatMap((t,i)=>t&&t.c>=0&&!t.p&&!t.cargo&&!t.gilded&&!b.obstacles[i]&&![b.opening?.a,b.opening?.b].includes(i)&&!b.reserved?.includes(i)&&!b.concept?.spots?.includes(i)?[i]:[]);
 const xy=i=>[i%b.n,Math.floor(i/b.n)],mid=(b.n-1)/2;
 const far=(i,x,y)=>{const [u,v]=xy(i);return Math.abs(u-x)+Math.abs(v-y)};
 const spots=[],old=b.tiles.flatMap((t,i)=>t?.p?[i]:[]);
 powers.forEach((_,k)=>{
  const x=powers.length===1?mid:mid-1.5+3*k/(powers.length-1);
  const i=free.filter(i=>[...spots,...old].every(j=>far(i,...xy(j))>1)).sort((i,j)=>far(i,x,mid)-far(j,x,mid)||i-j)[0];
  if(i!==undefined)spots.push(i);
 });
 if(spots.length<powers.length)return null;
 spots.forEach((i,k)=>b.tiles[i].p=powers[k]);
 return spots;
}
// A new level that opens part way up the ladder. Called once, as the board is dealt.
export function dealLadder(s,b){
 if(s.mode!=='journey'||s.stars[b.level]||b.turn||b.streakStart||!isOpen(s,'streak'))return null;
 const powers=perksAt(s.streak||0),spots=powers.length?placePowers(b,powers):null;
 if(spots)b.streakStart=powers.length;
 return spots;
}
