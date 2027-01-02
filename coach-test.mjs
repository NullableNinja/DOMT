// Pip's tips are true: the same numbers come out of a fresh count, and each sentence says what the move does.
import assert from 'node:assert/strict';
import {makeLevel,move} from './dist/engine.mjs';
import {onDuty} from './dist/crew.mjs';
import {paydayBoard} from './dist/payday.mjs';
import {act} from './dist/replay.mjs';
import {createCoach,playOn,sayOf,effectOf,triedText,MARGIN,TIPS,lineEnd,helpedMost} from './dist/coach.mjs';
import {casual} from './casual-player.mjs';
function game(level,k){
 const b=onDuty(makeLevel(level),1);b.moves+=2;const p=casual(k*77+level),states=[b],actions=[];let s=b;
 while(s.status==='playing'){const m=p.choose(s),x={k:'swap',a:m.a,b:m.b};s=act(s,x).state;actions.push(x);states.push(s)}
 return {actions,states};
}
const finish=g=>{let x=g.next();while(!x.done)x=g.next();return x.value};
let tips=0,held=0,plain=0,shown=0,slow=0,asked=0;
for(const level of [58,90,410,1230,2330,3500]){
 let g;for(let k=0;;k++){g=game(level,k);if(g.states.at(-1).status==='lost')break}
 const before=JSON.stringify(g),c=createCoach(g);
 while(true){const t=performance.now(),end=c.step();slow=Math.max(slow,performance.now()-t);asked++;if(end)break}
 assert.equal(JSON.stringify(g),before,'The game stays as it was');
 assert.equal(c.chance.length,g.states.length);assert.ok(c.chance.every(v=>v>=0&&v<=1));assert.equal(c.chance.at(-1),0);
 assert.ok(c.tips.length<=TIPS);{const end=lineEnd(c.chance),most=helpedMost(c.did,end);assert.ok(most.length>0&&most.length<=3);if(end!==null)for(const m of most)assert.ok(m.at+1<=end,'A move after the end of the line');for(const t of c.tips)assert.ok(end===null||t.at<=end)}
 for(const t of c.tips){
  tips++;const s=g.states[t.at];
  assert.ok(move(s,t.x.a,t.x.b).valid);assert.ok(t.better/t.n-t.yours/t.n>=MARGIN);
  assert.match(t.say,/^(Here! [^!]+\.|Watch what happens with th(is|ese) [^!]+!)$/);if(t.say.startsWith('Watch')){shown++;assert.match(t.then,/^See\? It [a-z][^?!]+\.$/)}assert.ok(t.say.length<100,t.say);assert.ok(triedText(t).includes(' '+t.better+'.'));
  const e=effectOf(s,t.x),hit=/hit the boss for (\d+)/.exec(t.say);if(hit)assert.equal(+hit[1],e.damage);
  if(/worked out|^Watch/.test(t.say)){plain++;assert.equal(c.tips.length,1,'One without a reason, and only if there is no other')}
  // Another 60 games each, from other numbers.
  let a=0,b=0;for(let k=0;k<60;k++){a+=finish(playOn(s,9e6+k*31,g.actions[t.at]));b+=finish(playOn(s,9e6+k*31,t.x))}
  held+=b>a;
 }
}
assert.ok(tips>=6);assert.ok(held/tips>=.9,held+' of '+tips);
{const s=paydayBoard(3),all=[{k:'swap',a:0,b:1}],c=createCoach({actions:[],states:[{...s,status:'won'}]});while(!c.step());assert.ok(c.sure);assert.deepEqual(c.tips,[])}
// The card tells one story: line, tips and helpful moves are all counted in moves, and end at the same one.
{const line=[.9,.8,.5,.2,.04,.03,.02,0,0],did=[2,0,7,3].map(at=>({at,share:at===7?.9:.1+at/100,size:at,say:''}));
 assert.equal(lineEnd(line),4);assert.deepEqual(helpedMost(did,4).map(x=>x.at),[0,2,3]);assert.deepEqual(helpedMost(did).map(x=>x.at),[2,3,7]);
 assert.equal(lineEnd([.9,.8,.5,.2,0]),null);assert.equal(lineEnd([.9,.8,.9,1]),null);assert.equal(lineEnd([.02,0,0,0]),null);
 // A game that was never likely, or a move that only cleared: still one that helped.
 assert.deepEqual(helpedMost([{at:6,share:.2,size:3,say:'x'}],4).map(x=>x.at),[6]);assert.equal(helpedMost([{at:1,share:0,size:9}],4)[0].say,'Cleared 9 pieces')}
// The second of two moves in the same words never claims what the first did as well.
{const s=onDuty(makeLevel(58),1),x={k:'swap',a:s.opening?.a??0,b:s.opening?.b??1};if(act(s,x))assert.match(sayOf(s,x,x),/worked out better/)}
console.log(tips,'tips,',held,'hold up in a second count,',plain,'without a visible reason and',shown,'shown on the board instead. Longest step',slow.toFixed(1),'ms of',asked);
