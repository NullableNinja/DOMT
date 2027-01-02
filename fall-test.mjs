// Pieces fall: from where, how long, in which order, and that nobody waits longer than before.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeLevel,move,legalMoves,isSolid} from './dist/engine.mjs';
import {fallPlan,early,time,quick,HELD,SETTLE} from './dist/fall.mjs';
import {afterFall,bounds} from './dist/pieces.mjs';
import {landing,PACKS} from './dist/soundpacks.mjs';
import {pace} from './dist/spare-show.mjs';

// Gravity: longer for a longer way, but less and less for each row.
assert.ok(time(1)>=130&&time(1)<=150&&time(9)>=330&&time(9)<=380);
for(let d=2;d<=9;d++)assert.ok(time(d)>time(d-1)&&time(d)-time(d-1)<=time(Math.max(2,d-1))-time(Math.max(1,d-2))+1e-9);
assert.deepEqual([1,2,3,4,9].map(c=>+quick(c).toFixed(2)),[1,.9,.8,.7,.7]);
assert.ok(SETTLE>=80&&SETTLE<=100);
assert.deepEqual(HELD,JSON.parse(readFileSync('dist/engine.mjs','utf8').match(/const locked=.*?(\[.*?\])/)[1].replaceAll("'",'"')),'the engine holds the same kinds');

const same=(a,b)=>a&&b&&a.c===b.c&&(a.p||'')===(b.p||'')&&!!a.cargo===!!b.cargo;
let falls=0,pieces=0,entered=0,under=0,gated=0,before=0,after=0,moves=0;const ways=new Set();
function check(f,was,s,chain){
 const plan=fallPlan(f,was,s,{chain}),n=s.n;if(!f.falling.length){assert.equal(plan,null);return plan}
 falls++;ways.add(plan.dir);
 assert.deepEqual(plan.list.map(d=>d.i).sort((a,b)=>a-b),f.falling.map(x=>x.i).sort((a,b)=>a-b),'every piece that moves, once');
 const [dy,dx]={down:[1,0],up:[-1,0],left:[0,-1],right:[0,1]}[plan.dir],portal=f.events?.some(e=>e.type==='portal');
 const columns=[],box=bounds(s);
 for(const d of plan.list){
  pieces++;const r=Math.floor(d.i/n),c=d.i%n,R=r+d.y,C=c+d.x;
  assert.ok(d.delay>=0&&d.time>0&&d.near<d.end&&d.end<=plan.land+1e-9);
  assert.ok((d.x*dx+d.y*dy)<=0||portal||s.fold,'never against gravity');
  if(d.fresh){entered++;
   // A new piece starts beyond the last space it could have fallen through.
   assert.ok(Number.isInteger(R)&&Number.isInteger(C));
   if(d.under===undefined)assert.ok(R<box.top||R>box.bottom||C<box.left||C>box.right,'from outside the board');
   else{under++;const stop=d.i-(d.under+1)*(dy*n+dx);assert.ok(!s.mask[stop]||isSolid(s,stop)||HELD.includes(s.obstacles[stop]?.type),'from behind what stops it')}
  }else if(d.held)assert.ok(HELD.includes(s.obstacles[d.i]?.type));
  else if(d.gate)gated++;
  else if(!portal)assert.ok(same(was.tiles[R*n+C],s.tiles[d.i]),'an old piece starts where it lay '+JSON.stringify([s.level,d,was.tiles[R*n+C],s.tiles[d.i],f.events,f.falling,n]));
  if(!d.order)columns.push([]);if(Number.isInteger(d.rows)&&!d.gate)columns.at(-1).push(d);
 }
 // In one column the lower piece starts first, and nobody runs into the one below.
 if(!portal)for(const all of columns)for(let k=1;k<all.length;k++){
  const a=all[k-1],b=all[k];assert.ok(b.delay>=a.delay);
  const at=(d,t)=>{const u=Math.min(1,Math.max(0,(t-d.delay)/d.time));return (1-u*u)},pos=(d,t)=>dy?(Math.floor(d.i/n)+d.y*at(d,t))*dy:(d.i%n+d.x*at(d,t))*dx;
  for(let t=0;t<=plan.land;t+=12)assert.ok(pos(a,t)-pos(b,t)>.93,'pieces overlap '+JSON.stringify([s.level,t,a.i,b.i,f.falling.filter(x=>x.i%n===b.i%n),s.tiles.map((x,i)=>i%n===b.i%n?[i,was.tiles[i],x,s.obstacles[i]?.type,s.mask[i]]:0).filter(Boolean)]));
 }
 return plan;
}
const was175=(f,last)=>last&&(f.events?.length||f.created?.length)?280:f.events?.length?420:f.created?.length?350:175;
// A stretch of the campaign, and a few boards with wind and with gates, wherever the plan has put them.
const list=[];for(let level=5;level<3000;level+=level<400?9:61)list.push(level);
for(const feature of ['wind','portals'])for(let level=301,found=0;level<3000&&found<6;level++)if(makeLevel(level).feature===feature){list.push(level);found++}
for(const level of list){
 let s=makeLevel(level);
 // The wind turns every three moves, so the fourth side comes with the tenth.
 for(let k=0;k<(s.feature==='wind'?12:9)&&s.status==='playing';k++){
  const all=legalMoves(s);if(!all.length)break;const m=all[k*7%all.length],r=move(s,m.a,m.b,{});let was=s,chain=1;
  const text=JSON.stringify(r.state);
  for(const f of r.frames){
   if(f.kind==='clear'){chain=f.chain;const hit=f.powerFX?.length;before+=hit?160:200;after+=160*(hit?1:quick(chain))}
   if(f.kind==='fall'){const last=f===r.frames.at(-1)&&r.state.status==='playing',plan=check(f,was,f.state,chain);before+=was175(f,last);after+=afterFall(f,last,plan?.land)}
   was=f.state;
  }
  assert.equal(JSON.stringify(r.state),text);moves++;s=r.state;
 }
}
// Every direction, portals, and boards with gaps and things in the way have been seen.
assert.deepEqual([...ways].sort(),['down','left','right','up']);assert.ok(under>200&&gated>5&&entered>1000,[under,gated,entered].join());
assert.ok(after<before,'the wait grew from '+before/moves+' to '+after/moves);

// The show of spare moves has less time, and every piece has landed before the next one goes off.
{const s=makeLevel(12),m=legalMoves(s)[0],r=move(s,m.a,m.b,{}),k=r.frames.findIndex(f=>f.kind==='fall');
 assert.ok(Math.abs(fallPlan(r.frames[k],r.frames[k-1].state,r.frames[k].state,{within:90}).land-90)<1e-6);}

// After a big blast each column waits for its own last hit, and nothing else changes.
{const s=makeLevel(12),m=legalMoves(s)[0],r=move(s,m.a,m.b,{}),k=r.frames.findIndex(f=>f.kind==='fall'),was=r.frames[k-1].state,now=r.frames[k].state,n=now.n;
 const plain=fallPlan(r.frames[k],was,now),late=fallPlan(r.frames[k],was,now,{free:i=>i%n*10});
 for(const d of late.list)assert.ok(Math.abs(d.delay-plain.by.get(d.i).delay-d.i%n*10)<1e-6&&d.time===plain.by.get(d.i).time);
 assert.ok(late.list.length===plain.list.length&&early({indices:Array(40)})>0&&early({indices:[1,2,3]})===0);}

// One tap for a wave: soft in every pack, heavier for more pieces.
for(const pack of Object.keys(PACKS)){const a=landing(pack,3),b=landing(pack,60);assert.ok(a[1]<b[1]&&b[1]<=.35&&a[2]>b[2]&&b[2]>.3)}
console.log(falls+' falls, '+pieces+' pieces, '+entered+' new, '+under+' from behind something, '+gated+' through a gate. Waits per move '+Math.round(before/moves)+' -> '+Math.round(after/moves)+' ms.');
