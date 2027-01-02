// Rescue: a coworker is stuck in a small paper room over the board, and the board is the plug under it.
// Matches take pieces away for good, nothing refills, and the paper of the room runs down into the gaps.
// When enough has run off, the coworker is free. Rules only, no markup and no clock in here.
// docs/rescue.md tells the whole story.
//
// It lives in the save of the bonus stage and needs no new field:
//   initialMoves   1800 with the clock, 9036 without. Only a mark: the engine knows a board without refill by it.
//   moves          tenths of a second left, or the breaths left of 36
//   mask           a space that has run empty is no space any more, so older versions read the board too
//   variant        the seed, plus how many times the stage was lost before (the head start)
//   cargoStarts    [rows of pieces still under the floor]
//   goals[0].done  how much has run off
//   stamps[n]      seconds left * 10 + 2. A quiet stage ends in 0 or 5, Rush Hour in 1.
import {makeLevel,move,findMatches,legalMoves,runsDry,TIMED,UNTIMED} from './engine.mjs';
import {kindAt} from './stage-kinds.mjs';
// initialMoves stays the mark of the stage. How long the clock runs is a number of its own.
export const TENTHS=700,SECONDS=TENTHS/10,BREATHS=UNTIMED-9000,STEPS=12;
export const COLS=9,ROWS=7,TOP=2,PIECES=COLS*ROWS;
export const TOTAL=104,DRAIN=1,STOCK=6,COLORS=5,HEAD=[0,18,36],PRIZE=60;
// What a match gives back, in tenths: a plain one, a good one, a big one. First while the cabinet is far away,
// then at the last moment. In between it grows from half time on. So a quick player is not handed time they do
// not need, and a child that looks around is carried. Without the clock: moves.
export const RELIEF={far:[0,10,20],near:[40,100,140],calm:[0,1,2]};
export const reliefAt=(left,size)=>{const near=Math.max(0,1-left/(TENTHS/2));return Math.round(RELIEF.far[size]+(RELIEF.near[size]-RELIEF.far[size])*near)};
// Whoever looks for a match longer than this gets help: the friend holds the cabinet, and the clock runs at a
// quarter of its speed until the next move. In milliseconds.
export const HOLD=4000,HELD=.25;
export const passes=(still,gone)=>{const full=Math.max(0,Math.min(gone,HOLD-still));return full+(gone-full)*HELD};
// A board from before the clock was cut to seventy seconds may hold up to three minutes. It opens with a full clock.
export function fitClock(s){if(clocked(s)&&s.moves>TENTHS)s.moves=TENTHS;return s}
// Lost twice against the clock: the way without it is offered first.
export const spareClock=s=>s.status==='lost'&&clocked(s)&&triesOf(s)>0;
// The last third. The friend looks worried and the clock can be heard.
export const tight=s=>s.moves<=limit(s)/3;
export const SCENES=[
 {id:'mail',who:20,name:'Return to Sender',friend:'Memo',help:'Memo',free:'Memo is free!',stuck:'Memo is stuck!',runs:'the paper',cry:'Achoo!',late:'Just a little flat.',
  lines:['“Signed, sealed, delivered. Mostly delivered.”','“I told them: no more free samples.”','“That was 40 birthday cards. For Greg.”','“I found my lunch from March.”','“Next time I send an email.”']},
 {id:'wash',who:6,name:'Spin Cycle',friend:'The Sock Collector',help:'the Sock Collector',free:'All clean!',stuck:'The Sock Collector is stuck in the wash!',runs:'the foam',cry:'Blub!',late:'Just a little dizzy.',
  lines:['“I lost eight socks. I found eleven.”','“I only asked for a short program.”','“Everything I own is pink now.”','“It said one spoon. I used the box.”','“I have never been this clean.”']}
];
export const rescueStage=n=>Number.isSafeInteger(n)&&n>0&&n<1000000&&kindAt(n)==='rescue';
export const sceneOf=n=>SCENES[(n-3)/4%SCENES.length];
export const lineOf=s=>{const l=sceneOf(s.bonus).lines;return l[(s.bonus-3)/4%l.length]};
export const isRescue=s=>runsDry(s)&&rescueStage(s.bonus);
export const clocked=s=>s.initialMoves===TIMED;
const limit=s=>clocked(s)?TENTHS:BREATHS;
// How near the cabinet is: 0 at the far wall, 12 at the friend's beak. Without the clock a step every three
// moves. With it the first steps are quicker than the last, so there is something to see from the start and
// it is close for a long while before it is late.
export const nearness=s=>{const gone=Math.max(0,1-s.moves/limit(s));return Math.min(s.moves>0?STEPS-1:STEPS,clocked(s)?Math.ceil(gone**.65*STEPS-1e-9)||0:Math.floor(gone*STEPS+1e-9))};
const coded=v=>v>0&&v%10===2;
export const bestOf=(save,n)=>coded(save.stamps?.[n])&&rescueStage(n)?{seconds:Math.floor(save.stamps[n]/10)}:null;
const seedOf=n=>(Math.imul(n,70607)+4099)>>>0;
export const triesOf=s=>Math.min(HEAD.length-1,(s.variant-seedOf(s.bonus))>>>0);
export const isOpen=(s,i)=>i>=TOP*COLS&&!s.mask[i];
export const opened=s=>{let n=0;for(let i=TOP*COLS;i<81;i++)n+=!s.mask[i];return n};
export const stockOf=s=>s.cargoStarts[0]||0;
// Columns that are empty down to the bottom. The paper leaves through them.
export const drains=s=>Array.from({length:COLS},(_,c)=>c).filter(c=>!s.mask[72+c]);

// What stands behind a level. Whoever won the quiet stage there keeps it, and so does a stage half played.
export function rescueHere(save,n){
 if(!rescueStage(n))return false;
 const b=save.bonus;
 if(b?.bonus===n&&b.status==='playing'&&b.turn>0)return isRescue(b);
 return !save.stamps?.[n]||coded(save.stamps[n]);
}
export function rescueBoard(n,{clock=true,tries=0,seed}={}){
 if(!rescueStage(n))throw RangeError('No rescue here');
 const again=Math.min(HEAD.length-1,Math.max(0,tries)),variant=(seed??seedOf(n)+again)>>>0;
 const s=makeLevel(n*10,variant,{shape:'inbox',recipe:'first',boss:false}),moves=clock?TENTHS:BREATHS;
 if(s.n!==COLS)throw Error('A rescue needs nine columns');
 let x=(variant^0x5bd1e995)>>>0;const rand=k=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*k)};
 s.colors=COLORS;s.obstacles=s.obstacles.map(()=>null);
 // The head start: that much has run off already, and the stack is so many rows shorter.
 s.cargoStarts=[STOCK-HEAD[again]/COLS];
 const from=TOP*COLS;s.mask=s.mask.map((_,i)=>i>=from);
 do{
  s.tiles=s.mask.map(()=>null);
  for(let i=from;i<81;i++){
   s.tiles[i]={c:rand(COLORS),p:null};
   for(let k=0;k<COLORS&&findMatches(s).length;k++)s.tiles[i].c=(s.tiles[i].c+1)%COLORS;
  }
 }while(findMatches(s).length||legalMoves(s,6).length<6);
 return Object.assign(s,{bonus:n,partner:0,charge:0,uses:0,moves,initialMoves:clock?TIMED:UNTIMED,goals:[{kind:'color',c:1,total:TOTAL,done:HEAD[again]}]});
}
// After every move, before it is shown. Counts what runs off and moves the cabinet.
// `left` is the clock in tenths. Returns what happened, for the show.
export function afterRescueMove(prev,next,frames,left=prev.moves){
 if(!isRescue(prev)||next.turn!==prev.turn+1)return null;
 const clears=frames.filter(f=>f.kind==='clear'),cleared=clears.reduce((n,f)=>n+f.indices.length,0);
 const good=clears.length>1||cleared>3,big=cleared>=9||clears.length>3,clock=clocked(prev);
 const from=prev.goals[0].done,channels=drains(next),ran=channels.length*DRAIN;
 // Pieces that left for good. A row that comes up from below is no loss and no gain.
 let sum=from,open=opened(prev);
 for(const f of frames)if(f.state){const now=opened(f.state);if(f.kind!=='rise')sum+=now-open;open=now;f.state.goals[0].done=Math.min(TOTAL-1,sum)}
 const done=next.tiles.some(Boolean)?Math.min(TOTAL,sum+ran):TOTAL,size=good?big?2:1:0,relief=clock?reliefAt(left,size):RELIEF.calm[size];
 next.goals[0].done=done;
 const moves=Math.min(limit(prev),Math.max(0,clock?left:prev.moves-1)+relief);
 for(const f of frames)if(f.state)f.state.moves=Math.max(1,moves);
 next.moves=moves;next.status=done>=TOTAL?'won':moves<=0?'lost':'playing';
 if(next.status==='won')next.moves=Math.max(1,moves);
 return {good,big,relief,channels:channels.length-drains(prev).length,ran};
}
// The clock ran out while the board rests.
export function timeUp(s){if(!isRescue(s)||s.status!=='playing')return false;s.moves=0;s.status='lost';return true}
// The same for everybody who gets there, once.
export function fileRescue(save,s){
 if(!isRescue(s)||s.status==='playing'||s.rewarded)return false;
 const n=s.bonus;Object.assign(s,{rewarded:true,reward:0});
 if(s.status!=='won')return true;
 const was=bestOf(save,n),seconds=Math.floor((clocked(s)?s.moves:s.moves*SECONDS*10/BREATHS)/10);
 if(!save.stamps[n]){s.reward=PRIZE;save.coins+=PRIZE;s.first=true}
 if(!was||seconds>was.seconds)save.stamps[n]=seconds*10+2;
 return true;
}
// A move with everything that belongs to it, for tests and reports.
export function playRescue(s,a,b,left){const r=move(s,a,b);if(r.valid)r.news=afterRescueMove(s,r.state,r.frames,left);return r}
