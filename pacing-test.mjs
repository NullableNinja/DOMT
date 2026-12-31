// Reproducible playtest stress simulation. No tools. One quarter of decisions
// choose a uniformly random legal move. Others use the same hint as the game.
// This is a sensitivity check, not an estimate of human win rates.
import assert from 'node:assert/strict';
import {CAMPAIGN_LENGTH,makeLevel,move,legalMoves,suggest} from './dist/engine.mjs';
const runs=Number(process.argv[2]||4),bonus=Number(process.argv[3]||0);
assert.ok(Number.isInteger(runs)&&runs>0&&runs<=50&&Number.isInteger(bonus)&&bonus>=0);
const results=[],regionWins=Array(Math.ceil(CAMPAIGN_LENGTH/10)).fill(0);
let wins=0,noisy=0,turns=0;
for(let level=1;level<=CAMPAIGN_LENGTH;level++){
 let levelWins=0,elapsed=[];
 for(let k=0;k<runs;k++){
  let rng=(Math.imul(2654435761,level)+Math.imul(739393,k+1))>>>0;
  const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296};
  let s=makeLevel(level);
  s.moves+=bonus;s.initialMoves+=bonus;
  while(s.status==='playing'){
   let m;
   if(random()<.25){
    const candidates=legalMoves(s);
    m=candidates[Math.floor(random()*candidates.length)];noisy++;
   }else m=suggest(s);
   const result=move(s,m.a,m.b,{record:false});
   assert.ok(result.valid);s=result.state;turns++;
  }
  if(s.status==='won'){wins++;levelWins++;regionWins[Math.floor((level-1)/10)]++}
  elapsed.push(s.status==='won'?s.turn:'lost');
 }
 results.push({level,levelWins,elapsed});
 if(process.argv.includes('--verbose'))console.log(level,levelWins,elapsed.join(','));
}
console.log(wins+'/'+runs*CAMPAIGN_LENGTH,'won with',bonus,'bonus moves, no tools and',Math.round(100*noisy/turns)+'% random actions.');
console.log('Region wins out of '+runs*10,regionWins);
console.log('Fewer than half of runs won on levels',results.filter(r=>r.levelWins*2<runs).map(r=>r.level));
assert.ok(wins/(runs*CAMPAIGN_LENGTH)>.6);
