import {makeLevel,applyJam,OBSTACLES} from './engine.mjs';
export const SHIFTS={
 overtime:{name:'Overtime',sprite:11,desc:'Keep the office open. Clear a file to bank up to 6 spare moves. Each new file adds pressure.',rule:'Finish the goals to advance. Leftover moves carry forward, up to 6. Your clock shrinks as the stack grows.'},
 rush:{name:'Boss Rush',sprite:23,desc:'Take on the six department heads in a single run. Spare moves follow you upstairs.',rule:'Defeat six directors. Up to 5 unspent moves carry into the next fight. Two directors require permits.'},
 jam:{name:'Paper Jam',sprite:15,desc:'A runaway printer eats a row every three moves. Beat it to the top.',rule:'Match beside printer blocks. Complete your collection before the eighth row feeds. Printing advances every 3 moves.'},
 perfect:{name:'Perfect Filing',sprite:3,desc:'Eight miniature puzzles. File every foil seal in exactly the moves you have.',rule:'Use only the powers on the board. Foil breaks on a direct power hit. A distant pair may need two taps, neighbors can combine.'}
};
export const directors=[50,100,150,200,250,300];
// Foil seals mark the tray positions. Lists of [index, power] are on an 8x8 grid.
const files=[
 ['Across the desk',[[26,'row'],[44,'col']],[24,31],1],
 ['Corner office',[[27,'row'],[28,'col'],[53,'bomb']],[4,31,60,24],1],
 ['Crossed wires',[[19,'kite'],[38,'row']],[1,5,33,55],1],
 ['Seal of approval',[[36,'stamp'],[18,'row']],[20,34,38,52,22],1],
 ['Shifting papers',[[10,'row'],[51,'row'],[35,'col']],[8,15,48,55],2],
 ['Two departments',[[49,'bomb'],[14,'bomb'],[28,'stamp']],[40,58,5,23],2],
 ['Double entry',[[18,'col'],[20,'col'],[38,'row']],[2,58,4,60],2],
 ['Executive order',[[8,'row'],[32,'row'],[56,'row'],[37,'col']],[9,15,34,39,58,63],3]
];
export const countFor=id=>({perfect:files.length,rush:directors.length,jam:1})[id]||Infinity;
export const shiftTitle=b=>b.shift==='perfect'?files[b.round-1][0]:b.shift==='jam'?'Feed '+Math.min(8,(b.jamRows||0)+1)+' of 8 · '+(3-b.turn%3)+' moves':(b.shift==='rush'?'Director ':'File ')+b.round+(b.shift==='rush'?' / 6':'');
export function shiftBoard(id,round=1,bank=0,seed=0){
 let b,moves;
 if(id==='jam'||id==='perfect')seed=0;
 if(id==='rush'){
  b=makeLevel(directors[round-1]);moves=b.moves+Math.min(5,bank);
 }else if(id==='overtime'){
  // Traverse all nine non-boss recipe slots, skipping each tenth hearing.
  // The onboarding run uses known variants before the variant stream takes over.
  const index=(round-1)%89730000;
  const level=301+index+Math.floor(index/9);
  const opening=[0,0,1,1,6,6,4,0,0,3,0,0,0,0,1,0,3,0];
  b=makeLevel(level,opening[round-1]??seed,{overtime:true});
  moves=Math.max(9,22-Math.floor((round-1)/3))+Math.min(bank,6);
 }else{
  b=makeLevel(7,seed,{recipe:'first',shape:'full-sheet',boss:false});
  if(id==='jam'){
   b.goals=[{kind:'color',c:1,total:28,done:0},{kind:'color',c:0,total:28,done:0}];
   b.tiles[44].p='plane';b.tiles[43].p='row';b.jamRows=0;moves=24;
  }else if(id==='perfect'){
   const [,pieces,targets,n]=files[round-1];
   b.tiles=b.tiles.map((_,i)=>({c:(Math.floor(i/8)*2+i%8)%6,p:null}));
   for(const [i,p] of pieces)b.tiles[i].p=p;
   for(const i of targets)b.obstacles[i]={type:'foil',hp:OBSTACLES.foil.hp,goal:true};
   b.goals=[{kind:'obstacles',total:targets.length,done:0}];moves=n;b.foldUsed=true;
  }else throw Error('Unknown shift');
 }
 return Object.assign(b,{shift:id,round,bank,seed,partner:0,charge:0,uses:0,moves,initialMoves:moves});
}
export function afterShiftMove(prev,next){
 if(next.shift==='jam'&&next.turn>prev.turn&&next.turn%3===0&&next.status==='playing')return applyJam(next);
 return [];
}
export const advanceShift=b=>shiftBoard(b.shift,b.round+1,b.moves,b.seed);
export function fileShift(save,b){
 if(b.rewarded)return false;
 b.rewarded=true;
 const won=b.status==='won',n=b.round-(won?0:1);
 const rec=save.records[b.shift]??={wins:0,best:0,score:0};
 rec.best=Math.max(n,rec.best);
 rec.score=Math.max(b.score,rec.score);
 if(won)rec.wins++;
 return true;
}
const posters={overtime:'Clear files. Stay late.',rush:'Six bosses, one run.',jam:'Beat the printer to the top.',perfect:'Eight exact puzzles.'};
export function shiftMenu(s,creature){
 return '<section class="tb tb-shifts"><header class="tb-head"><h1 class="tb-sign">Extra shifts</h1></header><div class="tb-posters">'+Object.entries(SHIFTS).map(([id,x])=>{
  const b=s[id],rec=s.records[id],active=b?.status==='playing',next=b?.status==='won'&&b.round<countFor(id);
  return '<article class="tb-poster '+id+'"><div><h2>'+x.name+'</h2><p>'+posters[id]+'</p><div class="tb-row"><button class="tb-start" data-action="shift" data-id="'+id+'">'+(active?'Resume · '+b.round:next?'Next · '+(b.round+1):'Start')+'</button>'+(b&&(active||next)?'<button class="tb-over" data-action="new-shift" data-id="'+id+'" aria-label="Start '+x.name+' over">Start over</button>':rec?.best?'<small>Best '+rec.best+'</small>':'')+'</div></div>'+creature(x.sprite)+'</article>'
 }).join('')+'</div><p class="tb-foot">Shifts save on their own. Tools stay at the office.</p><div class="tb-pair three"><button class="tb-plain" data-action="jump">Practice</button><button class="tb-plain" data-action="boardlab">Board studio</button><button class="tb-plain" data-action="pairs">Mix powers</button></div></section>';
}
