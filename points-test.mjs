import assert from 'node:assert/strict';
import {praise,praiseTier,PRAISE,gained,sizeOf,scoreSlip} from './dist/points.mjs';
import {makeLevel,move,suggest} from './dist/engine.mjs';
assert.equal(praise(1,90),null);assert.equal(praise(3,300),null);
assert.deepEqual([[4,0],[5,0],[6,0],[7,0],[9,0],[1,1000],[2,6500]].map(x=>praiseTier(...x)),[0,2,3,4,5,1,5]);
let prev='';for(let i=0;i<200;i++){const p=praise(5+i%6,0,(i*37%100)/100);assert.notEqual(p.word,prev);assert.ok(PRAISE[p.tier-1].includes(p.word));prev=p.word}
assert.equal(new Set(PRAISE.flat()).size,20);assert.ok(PRAISE.flat().every(w=>w.length<=18));
assert.equal(gained({state:{score:300}},{score:120}),180);assert.equal(sizeOf(90),'');assert.equal(sizeOf(2000),'huge');
assert.match(scoreSlip({score:1,spare:{moves:1,bonus:250}}),/1 spare move</);
// How often praise appears in ordinary play: a treat, not every move.
const n=[0,0,0,0,0,0];let turns=0;
for(let l=12;l<=600;l+=21){let s=makeLevel(l);while(s.status==='playing'){const m=suggest(s),r=move(s,m.a,m.b),chain=Math.max(1,...r.frames.map(f=>f.kind==='clear'&&f.chain||1));n[praiseTier(chain,r.state.score-s.score)]++;turns++;s=r.state}}
const rate=1-n[0]/turns;console.log('Praise on',Math.round(rate*100)+'% of',turns,'moves, by tier',n.slice(1).join(' '));
assert.ok(rate>.1&&rate<.45&&n[2]>n[3]&&n[3]>=n[5]);
