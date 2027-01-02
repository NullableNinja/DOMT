// Payday is a small, independent economy. Only the chapter and its six
// actions are needed to reconstruct a run. Never restore coin counts from it.
import {makeLevel,move} from './engine.mjs';
import {withoutAir} from './bonus-early.mjs';

export const COIN_CAP=150;
const MOVES=6, MAX_CHAPTER=10000000;
const sheets=[
 'corner-cut','bank-vault','heartfold','ticket','coin-purse','compass','double-page',
 'ribbon','diamond','cash-register','full-sheet','spool','bow-tie','window',
 'hourglass','abacus','arch','paper-lantern','envelope','open-safe','ring'
];
// Higher ranks get the large coins. The next band gets single coins.
// x and y are distances to the center, u and v are signed coordinates.
const prints=[
 ['Gold Rush','Start with the big coins in the middle.',(x,y)=>-x-y],
 ['Double Entry','Fire rockets down the two gold columns.',(x,y)=>-Math.abs(x-2)],
 ['Paper Trail','Follow the gold from corner to corner.',(x,y)=>-Math.abs(x-y)],
 ['Pay Window','Work your way around the edges.',(x,y)=>Math.max(x,y)],
 ['Cross Check','Sweep the center row and column.',(x,y)=>-Math.min(x,y)],
 ['Cash Flow','Trace the gold zigzag across the page.',(x,y)=>-Math.abs(y-Math.abs(x-2)*1.5)],
 ['Petty Cash','Aim for the four little coin piles.',(x,y)=>-Math.abs(x-2)-Math.abs(y-2)],
 ['Gold Seal','Clear the diamond of gold.',(x,y)=>-Math.abs(x+y-3)],
 ['Bottom Line','Use the rockets along the bottom rows.',(x,y,u,v)=>v],
 ['Express Pay','Cut across the long diagonal.',(x,y,u,v)=>-Math.abs(u+v)]
];
function plan(chapter){
 if(chapter===-1)chapter=1; // The complimentary first room uses the Gold Rush layout.
 if(!Number.isInteger(chapter)||chapter<1||chapter>MAX_CHAPTER)throw RangeError('Invalid Payday chapter');
 const index=chapter-1;
 return {index,shape:sheets[index%sheets.length],print:prints[index%prints.length]};
}
export function paydayInfo(chapter){
 if(chapter===-1)return {name:'First Paycheck',desc:'Swap the Rocket and Popper in the middle.'};
 const {print:[name,desc]}=plan(chapter);
 return {name,desc};
}

// The sixth piece waits for its own level. Runs that began before this rule keep their six colors.
export function paydayBoard(chapter,sixColors=false){
 const {index,shape,print:[,,rank]}=plan(chapter);
 const s=makeLevel((index+1)*10,Math.imul(chapter,78131)>>>0,{recipe:'first',shape,boss:false});
 Object.assign(s,{payday:chapter,custom:true,partner:0,uses:0,charge:0,foldUsed:true,
  moves:MOVES,initialMoves:MOVES,loot:0,coinCells:s.mask.map(()=>0),history:[],
  goals:[{kind:'coins',total:COIN_CAP,done:0}]});
 if(!sixColors)withoutAir(s);
 const mid=(s.n-1)/2;
 const cells=[];
 s.mask.forEach((on,i)=>{
  if(!on)return;
  const u=i%s.n-mid,v=Math.floor(i/s.n)-mid,x=Math.abs(u),y=Math.abs(v);
  // Break ties symmetrically so narrow boards never fill with gold.
  cells.push({i,u,v,value:rank(x,y,u,v)*1000-y*10-x});
 });
 cells.sort((a,b)=>b.value-a.value);
 const gold=cells[Math.floor(cells.length*.19)].value,silver=cells[Math.floor(cells.length*.56)].value;
 for(const {i,value} of cells)s.coinCells[i]=value>=gold?3:value>=silver?1:0;

 // Give the player an immediately mixable pair, then scatter the other
 // powers so they can collect another band of coins on following moves.
 const pairs=[['bomb','row'],['col','row'],['plane','bomb'],['bomb','col']];
 const [left,right]=pairs[index%pairs.length];
 const distance=(c,u,v)=>(c.u-u)**2+(c.v-v)**2;
 const pair=cells.filter(({i,u})=>u<mid&&s.mask[i+1]).sort((a,b)=>distance(a,-.5,0)-distance(b,-.5,0))[0];
 s.tiles[pair.i].p=left;s.tiles[pair.i+1].p=right;
 function place(power,u,v){
  const cell=cells.filter(c=>!s.tiles[c.i].p).sort((a,b)=>distance(a,u,v)-distance(b,u,v))[0];
  s.tiles[cell.i].p=power;
 }
 const dir=chapter%2?1:-1;
 place('prism',-dir*2,-2);
 place('col',dir*2,-2);
 place('row',-dir,2);
 return s;
}

// Animate each clear separately. A refilled spot pays again in the same turn.
export function afterPaydayMove(prev,next,frames,a,b){
 if(!prev?.payday||next?.payday!==prev.payday||prev.status!=='playing'||
    next.turn!==prev.turn+1||next.moves!==prev.moves-1||!frames?.length)return false;
 const first=frames[0];
 a??=first.a??first.powerFX?.[0]?.i;
 b??=first.b??a;
 if(!Number.isInteger(a)||!Number.isInteger(b))return false;
 let loot=prev.loot;
 for(const f of frames){
  if(f.kind==='clear'){
   const before=loot;
   f.coinHits=[];
   for(const i of f.indices){
    if(!prev.coinCells[i]||loot===COIN_CAP)continue;
    f.coinHits.push(i);
    loot=Math.min(COIN_CAP,loot+prev.coinCells[i]);
   }
   f.coinValue=loot-before;
  }
  if(f.state){f.state.loot=loot;f.state.goals[0].done=loot}
 }
 next.loot=loot;
 next.history=[...prev.history,[a,b]];
 // The engine checks goals before offering a dead-board reshuffle. Keep the
 // goal open until turn six even if a spectacular chain filled the purse.
 next.goals[0].done=next.moves?Math.min(loot,COIN_CAP-1):loot;
 next.status=next.moves?'playing':'won';
 return true;
}

export function recoverPayday(data){
 if(!Array.isArray(data?.history)||data.history.length>MOVES)throw Error('Invalid Payday history');
 // A file names the five-color rule. Without it the run is older and is replayed on its own board.
 let s=paydayBoard(data.payday,!(data.five===true||data.colors===5));
 for(const pair of data.history){
  if(!Array.isArray(pair)||pair.length!==2||!pair.every(i=>Number.isInteger(i)&&s.mask[i]))throw Error('Invalid Payday move');
  const [a,b]=pair;
  const r=move(s,a,b,{measure:true});
  if(!r.valid||!afterPaydayMove(s,r.state,r.frames,a,b))throw Error('Illegal Payday move');
  s=r.state;
 }
 if(typeof data.introduced==='boolean')s.introduced=data.introduced;
 return s;
}

export function filePayday(save,s){
 if(!s?.payday||save.mode!=='payday'||save.payday!==s||(s.payday!==-1&&!save.stars?.[s.payday*10])||
    Object.hasOwn(save.paydays||{},s.payday)||s.rewarded||!(s.turn>0))return false;
 let verified;
 try{verified=recoverPayday(s)}catch{return false}
 if(verified.turn!==s.turn||verified.loot!==s.loot)return false;
 save.paydays??={};
 save.paydays[s.payday]=verified.loot;
 save.coins=(save.coins??0)+verified.loot;
 Object.assign(s,{rewarded:true,reward:verified.loot,status:'won'});
 return true;
}
