// Rush Hour: in every second ten from the fifth on, the bonus stage is a race with a paper clock.
// Sixty seconds, no move limit, every piece counts. Or 20 moves without a clock, for the same prizes.
// It cannot be lost. Rules only, no markup and no clock in here. docs/rush-hour.md tells the whole story.
//
// It lives in the save of the bonus stage and needs no new field:
//   initialMoves   600 with the clock, 9020 without. No quiet stage has either number.
//   moves          tenths of a second left, or the moves left of 20
//   goals[0].done  pieces cleared so far
//   stamps[n]      the best result: steps reached, pieces, clock or not. See code(). It always ends
//                  in 1, and the score of a quiet stage in 0 or 5.
import {makeLevel,move,finale} from './engine.mjs';
import {withoutAir} from './bonus-early.mjs';
import {kindAt} from './stage-kinds.mjs';
export const SECONDS=60,TENTHS=SECONDS*10,MOVES=20,CALM=9000+MOVES,GOAL=10000;
// What falls in between the pieces, on every `every`th move, and the sheet it falls on.
// `steps` are the pieces for the three prizes. rush-report.mjs measures them.
export const THEMES=[
 {id:'coffee',name:'Coffee Run',desc:'Poppers fall in with the coffee.',shape:'coffee-mug',falls:['bomb'],every:4,c:3,steps:[160,260,370],calm:[150,240,340]},
 {id:'mail',name:'Mail Sorting',desc:'Every few swipes a plane brings more mail.',shape:'envelope',falls:['plane'],every:3,c:1,steps:[160,250,340],calm:[150,240,330]},
 {id:'storm',name:'Paper Storm',desc:'The window is open. Rockets blow in.',shape:'full-sheet',falls:['row','col'],every:3,c:2,steps:[180,300,400],calm:[170,270,390]},
 {id:'lunch',name:'Lunch Rush',desc:'Kites drop in on the lunch line.',shape:'lunch-pail',falls:['kite'],every:4,c:0,steps:[210,320,430],calm:[190,290,450]},
 {id:'party',name:'Office Party',desc:'Somebody brought Confetti Bombs.',shape:'gift-ribbon',falls:['prism'],every:7,c:4,steps:[210,310,390],calm:[170,260,330]}
];
// What each step pays, one after the other.
export const PRIZES=[30,15,15];
export const rushStage=n=>Number.isSafeInteger(n)&&n<1000000&&kindAt(n)==='rush';
export const themeOf=n=>THEMES[(n/2-1)%THEMES.length];
export const rushInfo=n=>themeOf(n);

// Twenty moves clear less than a minute does, so each way has its own three steps for the same prizes.
export const stepsOf=(n,clock=true)=>themeOf(n)[clock?'steps':'calm'];
export const stepsDone=(n,count,clock=true)=>stepsOf(n,clock).filter(x=>count>=x).length;
export const paid=steps=>PRIZES.slice(0,steps).reduce((a,b)=>a+b,0);

// The best result of a stage, or null. A higher step beats any number of pieces, so a prize that was paid
// is never forgotten. Null too for a stamp that was won on the quiet stage of old.
const code=({steps,count,clock})=>steps*1e6+count*100+(clock?0:10)+1;
const coded=v=>v>10&&v%10===1;
export function bestOf(save,n){
 const v=save.stamps?.[n];if(!rushStage(n)||!coded(v))return null;
 return {steps:Math.min(3,Math.floor(v/1e6)),count:Math.floor(v%1e6/100),clock:v%100===1};
}
export const isRush=s=>!!s?.bonus&&rushStage(s.bonus)&&(s.initialMoves===TENTHS||s.initialMoves===CALM);
export const clocked=s=>isRush(s)&&s.initialMoves===TENTHS;
export const cleared=s=>s.goals[0].done;
// What stands behind a level. Whoever won the quiet stage there keeps it, and so does a stage half played.
export function rushHere(save,n){
 if(!rushStage(n))return false;
 const b=save.bonus;
 if(b?.bonus===n&&b.status==='playing'&&b.turn>0)return isRush(b);
 return !save.stamps?.[n]||coded(save.stamps[n]);
}
export function rushBoard(n,{clock=true,seed}={}){
 if(!rushStage(n))throw RangeError('No rush hour here');
 const t=themeOf(n),s=makeLevel(n*10,seed??(Math.imul(n,60493)+977)>>>0,{shape:t.shape,recipe:'first',boss:false});
 // Five colors at every height of the office: more falls into place, and the steps hold for every stage.
 s.level=1;withoutAir(s);s.level=n*10;const moves=clock?TENTHS:MOVES;
 return Object.assign(s,{bonus:n,partner:0,charge:0,uses:0,moves,initialMoves:clock?TENTHS:CALM,goals:[{kind:'color',c:t.c,total:GOAL,done:0}]});
}

function count(s,frames,from){
 let sum=from;
 for(const f of frames){if(f.kind==='clear')sum+=f.indices.length;if(f.state)f.state.goals[0].done=Math.min(GOAL-1,sum)}
 return Math.min(GOAL-1,sum);
}
// After every move, before it is shown. Counts the pieces, puts the clock back where it was and
// lets the next present fall in. `left` is the clock in tenths.
export function afterRushMove(prev,next,frames,left=prev.moves){
 if(!isRush(prev)||next.turn!==prev.turn+1)return false;
 const t=themeOf(prev.bonus),clock=clocked(prev),moves=clock?Math.max(1,left):prev.moves-1;
 next.goals[0].done=count(next,frames,prev.goals[0].done);
 if(next.turn%t.every===0){
  // It comes down as the piece it replaces, so the board stays as settled as it was.
  const fall=frames.findLast(f=>f.kind==='fall'),k=frames.indexOf(fall);
  if(fall&&!frames.slice(k+1).some(f=>f.kind!=='mechanic')){
   const spots=fall.falling.map(f=>f.i).filter(i=>next.tiles[i]&&!next.tiles[i].p&&!next.obstacles[i]).sort((a,b)=>a-b);
   if(spots.length){
    const i=spots[next.turn*7%spots.length],p=t.falls[next.turn/t.every%t.falls.length];
    for(const s of new Set([next,...frames.slice(k).map(f=>f.state).filter(Boolean)]))if(s.tiles[i])s.tiles[i].p=p;
   }
  }
 }
 for(const f of frames)if(f.state)f.state.moves=moves;
 next.moves=moves;
 // No moves left is the end of the stage and not a loss. closeRush() follows at once.
 next.status='playing';
 return true;
}
// Time. Every power that is left goes off, and there are always three of them. The result is on the
// board before anybody sees the show, so closing the game during it loses nothing.
export function closeRush(s){
 if(!isRush(s)||s.status!=='playing')return null;
 const armed=s.tiles.filter(t=>t?.p).length,from=cleared(s);
 const show=finale({...s,status:'won',moves:3,boughtMoves:0},Math.max(0,3-armed));
 const total=count(s,show.frames,from);
 s.goals[0].total=s.goals[0].done=Math.max(1,total);s.score=show.score;s.moves=0;s.status='won';
 return {frames:show.frames,from,total,board:show.state};
}
export const resultOf=s=>({count:cleared(s),clock:clocked(s),steps:stepsDone(s.bonus,cleared(s),clocked(s))});
// The stamp is always earned. Each step pays once, so a better result later pays only what is new.
export function fileRush(save,s){
 if(!isRush(s)||s.status!=='won'||s.rewarded)return false;
 const n=s.bonus,was=bestOf(save,n),now=resultOf(s),pay=Math.max(0,paid(now.steps)-paid(was?.steps||0)),better=!was||code(now)>code(was);
 Object.assign(s,{rewarded:true,reward:pay,personalBest:!!was&&better,first:!was});
 save.coins+=pay;
 if(better)save.stamps[n]=code(now);
 return true;
}
// A move with everything that belongs to it, for tests and reports.
export function playRush(s,a,b,left){const r=move(s,a,b);if(r.valid)afterRushMove(s,r.state,r.frames,left);return r}
