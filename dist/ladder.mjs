// The win streak ladder. Two steps, and a loss takes one of them instead of everything.
// Pure rules only. ball.mjs draws it, progress.mjs counts it, benefits.mjs deals it.
import {isOpen} from './schedule.mjs';
import {HELP} from './crew.mjs';
import {ROCKET_SPOTS} from './rocket-spots.mjs';
// Wins in a row, and the one power each new level then starts with. At 10 the Super Confetti
// joins the Rocket. ladder-report.mjs measures each step. Every one must win more than the last.
export const STEPS=[[5,'row'],[10,'row']];
export const stepOf=n=>STEPS.filter(([at])=>n>=at).length;
export const powerAt=n=>STEPS[stepOf(n)-1]?.[1]||'';
// Where a loss or a restart leaves a streak.
export const caughtAt=n=>STEPS[stepOf(n)-2]?.[0]||0;
// rewards.caught remembers where Pip caught it, so the tools paid at 5 and 10 straight wins still
// need 5 and 10 straight wins. Without it every drop from 10 to 5 would pay them again.
function setStreak(s,n,caught){
 s.streak=n;
 if(caught)(s.rewards??={}).caught=caught;else delete s.rewards?.caught;
}
export const straightWins=s=>s.streak-(s.rewards?.caught||0);
// stats.row is the longest true row that is over. Before it was kept, the longest run the player was shown.
export const oldBest=s=>s.stats?.row??Math.max(s.longest||0,0);
export function closeRow(s,n){if(n>oldBest(s))(s.stats??={}).row=n}
// The best run of wins so far. Saves from before it was kept begin with the run they are on.
export const longestStreak=s=>Math.max(s.longest||0,s.streak||0);
export const keepLongest=s=>{const n=longestStreak(s);if(n)s.longest=n};
// A lost board keeps what it cost, so paying to go on or a Streak saver can give all of it back.
export function dropStep(s,b){
 // Without a board there is no way back, so the row is over at once. Otherwise see endRow in streak.mjs.
 if(!b)closeRow(s,straightWins(s));
 if(!s.streak)return;
 if(b){b.lostStreak=s.streak;if(s.rewards?.caught)b.lostCaught=s.rewards.caught}
 const n=caughtAt(s.streak);setStreak(s,n,n);
}
export function restoreStreak(s,b){
 if(!b.lostStreak)return;
 if(b.lostStreak>s.streak){setStreak(s,b.lostStreak,b.lostCaught);keepLongest(s)}
 if(s.streak>=10&&isOpen(s,'streak'))b.superConfetti=true;
 delete b.lostStreak;delete b.lostCaught;
}

// A Rocket near the middle spoils the luck of some deals: it changes what falls next. tune-rocket.mjs
// plays them and names a better space, for a Rocket that is alone on the level's own board.
export const rocketSpot=(b,powers)=>powers.length===1&&powers[0]==='row'&&!b.variant&&!startPowers(b).length&&!broughtTo(b).length?ROCKET_SPOTS[b.level]:undefined;
// Turn ordinary pieces near the middle of an unplayed board into powers, the same way every time
// and without drawing a random number. Never a guided swap, a marked tile, a parcel, gold paper
// or anything under an obstacle. Kept apart, so a ready-made pair is never part of the deal.
// `named` is the space for a lone power, if it is free. Otherwise the nearest to the middle.
export function placePowers(b,powers,named=rocketSpot(b,powers)){
 const free=b.tiles.flatMap((t,i)=>t&&t.c>=0&&!t.p&&!t.cargo&&!t.red&&!t.gilded&&!t.coin&&!b.obstacles[i]&&![b.opening?.a,b.opening?.b].includes(i)&&!b.reserved?.includes(i)&&!b.concept?.spots?.includes(i)?[i]:[]);
 const xy=i=>[i%b.n,Math.floor(i/b.n)],mid=(b.n-1)/2;
 // Linked clips open when one move clears both, so a power dealt beside them would be the whole level.
 const clips=b.concept?.id==='clips'?b.concept.spots.map(i=>xy(i)[1]):[];
 const far=(i,x,y)=>{const [u,v]=xy(i);return Math.abs(u-x)+Math.abs(v-y)};
 const spots=[],old=b.tiles.flatMap((t,i)=>t?.p?[i]:[]);
 powers.forEach((_,k)=>{
  const x=powers.length===1?mid:mid-1.5+3*k/(powers.length-1);
  const fit=free.filter(i=>clips.every(y=>Math.abs(xy(i)[1]-y)>2)&&[...spots,...old].every(j=>far(i,...xy(j))>1)).sort((i,j)=>far(i,x,mid)-far(j,x,mid)||i-j),i=powers.length===1&&fit.includes(named)?named:fit[0];
  if(i!==undefined)spots.push(i);
 });
 if(spots.length<powers.length)return null;
 spots.forEach((i,k)=>b.tiles[i].p=powers[k]);
 return spots;
}
// A new level that opens part way up the ladder. Called once, as the board is dealt, while the
// board before it is still in the save. Only the first try brings a power: retries start plain.
export function dealLadder(s,b){
 if(b?.status!=='playing'||s.mode!=='journey'||s.stars[b.level]||b.turn||b.streakStart||!isOpen(s,'streak'))return null;
 const last=s.journey,power=powerAt(s.streak||0);
 if(!power||last&&last!==b&&last.level===b.level&&(last.turn>0||last.status!=='playing'))return null;
 const spots=placePowers(b,[power]);
 if(spots)b.streakStart=true;
 return spots;
}
// The power a streak brought pops once as the board opens.
export function popStart(board,b){
 if(b.streakStart&&!b.turn)b.tiles.forEach((t,i)=>{if(t?.p==='row')board?.querySelector('[data-i="'+i+'"]')?.classList.add('gifted')});
}
/* ---- Everything a level can start with ---- */
// How many places there are is part of the budget in crew.mjs. Free gifts do not add up: a cup of
// cocoa turns a free Rocket into UPGRADE and only brings its own Popper when there is none. What
// is free takes a place from what a player may bring. boost-report.mjs measures the fullest boards.
export const PLACES=HELP.places,UPGRADE='kite';
export function roomFor(b){
 const free=Math.min(1,startPowers(b).length)+(b.superConfetti?1:0);
 return Math.max(0,PLACES-free-broughtTo(b).length);
}
// [power, where it came from], in the order they were put down. Never more than one is free.
export const startPowers=b=>{
 const from=b.streakStart?'streak':b.assisted===5?'help':'';
 return b.cocoa?[from?[UPGRADE,'both']:['bomb','cocoa']]:from?[['row',from]]:[];
};
export const broughtTo=b=>b.brought||(b.headStart?['row','bomb']:[]);
