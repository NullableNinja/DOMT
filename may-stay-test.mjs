// A board may hold a few more obstacles than it asks for. Run: node may-stay-test.mjs
import assert from 'node:assert/strict';
import {makeLevel,move,copy,suggest,mayStay} from './dist/engine.mjs';
import {describeGoals,onlyKind,obstacleGroups} from './dist/objectives.mjs';
import {choiceNote} from './dist/reunion.mjs';
import {CAMPAIGN} from './dist/level-catalog.mjs';

// Ordinary boards that ask for obstacles, each with two of them to spare.
const boards=[];
for(let level=301;level<=2000&&boards.length<60;level+=7){
 const s=makeLevel(level),g=s.goals.find(x=>x.kind==='obstacles');
 if(s.boss!==null||!g||g.total<5)continue;
 // A board that asks for everything has nothing to spare, and says nothing.
 if(!CAMPAIGN[level-1].spare){assert.equal(mayStay(s),0,'level '+level);assert.deepEqual(choiceNote(s,{}),[])}
 g.total=s.obstacles.filter(o=>o?.goal).length-2;s.moves=s.initialMoves=60;boards.push(s);
}
assert(boards.length>=40);
let left=0,won=0;
for(const start of boards){
 let s=copy(start);const g=()=>s.goals.find(x=>x.kind==='obstacles'),n=g().total;
 assert.equal(mayStay(s),2);
 assert.deepEqual(choiceNote(s,{}),['<b>Your pick</b> Any '+n+' will do. The rest can stay.']);
 assert.deepEqual(choiceNote(s,{spare:true}),[],'said once');
 // The goal names the number it wants, never the number on the board.
 const line=describeGoals(s).find(x=>x.kind==='obstacles');
 assert(line.text.includes(' '+n+' ')&&!line.text.includes(' '+(n+2)+' '),line.text);
 assert(!line.detail.includes('will do'),'the count alone is enough later');
 while(s.status==='playing'){
  const before=g().done,had=mayStay(s),m=suggest(s);if(!m)break;
  const r=move(s,m.a,m.b,{record:false});assert(r.valid);s=r.state;
  assert(g().done>=before&&g().done<=n);
  const marked=s.obstacles.filter(o=>o?.goal).length;
  if(g().done<n)assert(marked>=n-g().done&&mayStay(s)<=had,'enough obstacles for the rest of the goal');
  else assert.equal(marked,0,'nothing aims at what may stay');
 }
 if(s.status==='won'){won++;if(s.obstacles.some(Boolean))left++}
}
assert(won>=boards.length*.8,'the hint wins most of them: '+won);
assert(left>0,'some are won with obstacles on the board');
console.log('may stay: '+boards.length+' boards, the hint won '+won+', '+left+' with obstacles left over');
// The card has one picture for the obstacles. Where a few may stay, or only one kind is the job, every obstacle that
// counts is of the kind in that picture. Otherwise a child looks for a fourth crate that is a slime.
let part=0;
for(const [i,p] of CAMPAIGN.entries()){
 if(!p.spare&&!p.only)continue;
 const s=makeLevel(i+1),label='Level '+(i+1),kinds=new Set(s.obstacles.filter(o=>o?.goal).map(o=>o.type));part++;
 assert.equal(kinds.size,1,label+' counts '+[...kinds]);assert(kinds.has(onlyKind(s)),label);
 assert.deepEqual(obstacleGroups(s).map(g=>g.type),[...kinds],label);
 assert.notEqual(describeGoals(s).find(g=>g.kind==='obstacles').label,'Obstacles',label);
 if(p.only)assert.equal(onlyKind(s),p.only,label);
}
assert(part>0);console.log(part+' levels ask for a part, each of one kind.');
