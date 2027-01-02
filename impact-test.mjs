// Powers hit what they fly over: when each piece bursts, when the board falls, and that only the
// picture changes. The plan is checked on real engine frames, the drawing on a clock of its own.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AFTER,STEP,impactPlan} from './dist/impact.mjs';
import {OBSTACLES,POWER_RULES,finale,makeLevel,move,suggest} from './dist/engine.mjs';
import {playFrame,playPowers} from './dist/effects.mjs';
import {forceOf} from './dist/react.mjs';
import {gem} from './dist/art.mjs';
import {pace,lasts} from './dist/spare-show.mjs';

const powers=Object.keys(POWER_RULES),fresh=()=>makeLevel(20,0,{recipe:'first',shape:'full-sheet',boss:false});
const clears=r=>r.frames.filter(f=>f.kind==='clear'&&f.powerFX?.length);
// How long the game used to hold everything back, and the 200 ms in which all of it burst at once.
const sample=(a,n)=>a.length<=n?a:Array.from({length:n},(_,k)=>a[Math.floor(k*a.length/n)]);
function before(events){
 const anchors=events[0].payload?2:1,busy=events.length>3,shown=events.length>8?[...events.slice(0,anchors),...sample(events.slice(anchors),8-anchors)]:events;
 return 200+Math.min(1270,Math.max(...shown.map((e,k)=>(e.delay??Math.min(k*55,230))+({row:482,col:482,bomb:570,dragon:570,prism:510,kite:490,stamp:445,fan:445,cut:300,
  crane:390+38*(Math.min(e.targets.length,busy?3:6)-1),plane:e.payload?620:(e.combo==='airmail'||e.combo==='airburst'?435:busy?460:520)+45})[e.type])));
}
const savings=[];let checked=0;
function check(frame,prior,name){
 const copy=JSON.stringify(frame),p=impactPlan(frame,prior.n),again=impactPlan(frame,prior.n),n=prior.n;
 assert.equal(JSON.stringify(frame),copy,name+': the plan changes nothing');
 assert.deepEqual([...p.hits],[...again.hits],name+': the same move always looks the same');
 const hurt=prior.obstacles.flatMap((o,i)=>o&&(frame.state.obstacles[i]?.hp??0)<o.hp?[i]:[]);
 for(const i of [...frame.indices,...hurt,...frame.removedObstacles]){
  const t=p.at(i);assert.ok(Number.isFinite(t)&&t>=0&&t<=p.last+.01,name+': space '+i+' is hit while the picture runs');
 }
 assert.ok(p.first>=0&&p.first<=p.last,name);
 // Nothing that was set off by something else starts before it is reached.
 const reached=(i,but)=>Math.min(...frame.powerFX.filter(x=>x!==but&&x.targets.includes(i)).map(x=>p.of(x).start));
 for(const e of frame.powerFX)if(!e.combined&&!e.skill&&e!==frame.powerFX[0]&&reached(e.i,e)<Infinity)assert.ok(p.of(e).start>=Math.min(reached(e.i,e),230*p.rate)-.01,name+': '+e.type+' waits to be reached');
 // The nearest piece goes before the farthest one.
 if(frame.powerFX.length===1&&STEP[frame.powerFX[0].type]&&frame.powerFX[0].type!=='crane'){
  const e=frame.powerFX[0],d=i=>Math.hypot(i%n-e.i%n,Math.floor(i/n)-Math.floor(e.i/n)),far=e.targets.filter(i=>i!==e.i).sort((a,b)=>d(a)-d(b));
  for(let k=1;k<far.length;k++)assert.ok(p.at(far[k])>=p.at(far[k-1])-.01,name);
 }
 // The desk knocks with a hit, not with the launch.
 const push=forceOf(frame.powerFX,frame.indices.length,n,p);assert.ok(push.at>=0&&push.at<=p.last+.01,name+': the desk knocks during the picture');
 const was=before(frame.powerFX),now=p.last+AFTER;
 assert.ok(now<=was-150,name+': '+Math.round(now)+' ms against '+Math.round(was)+' before');
 savings.push(was-now);checked++;return p;
}
const first=(b,r)=>{const k=r.frames.findIndex(f=>f.kind==='clear'&&f.powerFX?.length);return [r.frames[k],k?r.frames[k-1].state:b]};
for(const p of powers)for(const at of [27,24,0,63]){const b=fresh();b.tiles[at].p=p;check(...first(b,move(b,at,at)),p+' at '+at)}
for(const p of powers)for(const q of powers){const b=fresh();b.tiles[18].p=p;b.tiles[19].p=q;const [f,prior]=first(b,move(b,18,19)),plan=check(f,prior,p+' and '+q);
 // Both halves of a pair leave their spaces.
 for(const i of [18,19])assert.ok(plan.fired.has(i),p+' and '+q+': '+i+' stays behind')}
// One power sets off the next. Every one of them has to wait its turn.
{const b=fresh();b.tiles[24].p='row';b.tiles[29].p='bomb';b.tiles[38].p='col';b.tiles[62].p='plane';
 const [f,prior]=first(b,move(b,24,24)),p=check(f,prior,'chain'),times=f.powerFX.map(e=>p.of(e).start);
 assert.equal(f.powerFX.length>=3,true);assert.ok(times[1]>0&&times[2]>times[1],'the chain goes off link by link')}
// A board full of powers, and the tools and coworkers' skills.
{const b=fresh();b.tiles.forEach((t,i)=>{if(i%3===0)t.p=powers[i/3%powers.length]});const r=move(b,27,27);let prior=b;for(const f of r.frames){if(f.kind==='clear'&&f.powerFX?.length)check(f,prior,'full board');prior=f.state}}
for(const tool of ['cut','cross','prism','square','lines','near','mend','planes']){
 const b=fresh();b.obstacles[12]={type:'cabinet',hp:3,goal:true};b.obstacles[40]={type:'foil',hp:2,goal:true};
 const r=move(b,27,27,{booster:tool});if(!r.valid)continue;
 const [f,prior]=first(b,r),p=check(f,prior,'tool '+tool);
 // The coworker's own piece stays when the skill does not take it.
 for(const i of p.fired.keys())assert.ok(f.indices.includes(i));
}
// Blockers of every kind beside and under a rocket.
for(const [type,def] of Object.entries(OBSTACLES)){const b=fresh();b.tiles[27].p='row';for(const i of [29,37])b.obstacles[i]={type,hp:def.hp+1,goal:true,color:2};const r=move(b,27,27);if(r.valid&&clears(r).length)check(...first(b,r),type)}
// Real boards, bosses and the spare-move show included.
let shows=0;
for(let l=3;l<=420;l+=l<80?11:37){
 let s=makeLevel(l),turns=0;
 while(s.status==='playing'&&turns++<60){const m=suggest(s);if(!m)break;const r=move(s,m.a,m.b);let prior=s;for(const f of r.frames){if(f.kind==='clear'&&f.powerFX?.length)check(f,prior,'level '+l);prior=f.state}s=r.state}
 const show=s.status==='won'&&finale(s);if(!show)continue;shows++;
 const beat=pace(show.frames);let wave=-1,sum=beat.intro+beat.end;
 for(const f of show.frames){
  if(f.kind==='gift')sum+=beat.gift;
  else if(f.kind!=='clear')sum+=beat.fall(Math.max(0,wave));
  else{wave++;const share=beat.clear(wave)+(f.powerFX?.length?beat.blast(wave):0);sum+=share;
   if(f.powerFX?.length){const p=impactPlan(f,s.n,share*.75);assert.ok(p.first<=share,'level '+l+': the show never waits longer than its share')}}
 }
 assert.ok(Math.abs(sum-lasts(show.frames))<1,'the show is exactly as long as before');
}
assert.ok(shows>=5);

// The drawing, on a clock of its own: every piece starts to burst when the plan says so.
let now=0,id=0,started=[];
const timers=new Map(),frames=new Map(),paint=new Proxy({},{get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
const run=ms=>{for(const end=now+ms;now<end;){now+=8;for(const [k,f] of [...frames]){frames.delete(k);f(now)}for(const [k,t] of [...timers])if(now>=t.at){timers.delete(k);t.f()}}};
function node(i=0,part=''){return {style:{},dataset:{i},isConnected:true,classList:{remove(){}},closest:()=>null,setAttribute(){},appendChild(){},prepend(){},remove(){this.isConnected=false},cloneNode:()=>node(i),
 getBoundingClientRect:()=>({width:40,height:40,left:i%8*40,top:Math.floor(i/8)*40}),getContext:()=>paint,querySelector:q=>node(i,q),querySelectorAll:()=>[],set innerHTML(v){this.firstElementChild=v?node():null},
 animate(keys,o){started.push({i,part,at:now+o.delay,end:keys.at(-1).opacity,ms:o.duration});return {cancel(){}}}}}
const shell=node(),board=node(),cells=Array.from({length:64},(_,i)=>node(i));board.querySelectorAll=()=>cells;
const world={document:{getElementById:()=>null,hidden:false,createElement:()=>node()},window:{devicePixelRatio:2,matchMedia:()=>({matches:world.still})},performance:{now:()=>now},
 requestAnimationFrame:f=>(frames.set(++id,f),id),cancelAnimationFrame:k=>frames.delete(k),setTimeout:(f,ms=0)=>(timers.set(++id,{at:now+ms,f}),id),clearTimeout:k=>timers.delete(k)};
const saved={};for(const k of Object.keys(world)){saved[k]=Object.getOwnPropertyDescriptor(globalThis,k);Object.defineProperty(globalThis,k,{value:world[k],configurable:true,writable:true})}
let drawn=0;
try{
 for(const [p,q] of [['row'],['col'],['bomb'],['plane'],['prism'],['crane'],['row','bomb'],['prism','prism'],['row','prism'],['plane','bomb'],['bomb','bomb']]){
  const b=fresh();b.tiles[18].p=p;if(q)b.tiles[19].p=q;const [f,prior]=first(b,move(b,18,q?19:18)),plan=impactPlan(f,8),t0=now;started=[];
  let back=null;const play=playPowers(f.powerFX,board,shell,gem,true,plan).then(x=>{back=x});
  run(plan.first+8);await play;
  assert.equal(back,plan);assert.ok(now-t0>=plan.first&&now-t0<plan.first+20,p+': back at the first hit');
  playFrame(f,board,shell,gem,true,prior,plan);
  // A piece is set off just before its own hit, so the clock runs to the end first.
  run(3000);assert.equal(timers.size+frames.size,0,'nothing is left running');
  for(const i of f.indices){
   const gone=started.filter(x=>x.i===i&&x.part==='.piece'&&x.end===0);
   assert.equal(gone.length,1,p+' '+(q||'')+': piece '+i+' goes once');
   const due=plan.fired.has(i)?plan.fired.get(i):plan.at(i);
   assert.ok(Math.abs(gone[0].at-t0-due)<=16,p+' '+(q||'')+': piece '+i+' goes at '+Math.round(gone[0].at-t0)+', due at '+Math.round(due));
   assert.ok(gone[0].at+gone[0].ms<=t0+plan.last+AFTER+16,'and is gone before the board falls');drawn++;
  }
 }
 // Calm: no flights, no plan, no wait.
 world.still=true;started=[];const b=fresh();b.tiles[18].p='row';const [f,prior]=first(b,move(b,18,18));
 assert.equal(await playPowers(f.powerFX,board,shell,gem,true,impactPlan(f,8)),undefined);playFrame(f,board,shell,gem,true,prior,undefined);assert.equal(started.length,0);
}finally{for(const k of Object.keys(world))saved[k]?Object.defineProperty(globalThis,k,saved[k]):delete globalThis[k]}

// The banner of a pair keeps its own place, whatever the board's classes do.
const css=readFileSync(new URL('./dist/choreography.css',import.meta.url),'utf8'),app=readFileSync(new URL('./dist/app.mjs',import.meta.url),'utf8');
assert.doesNotMatch(css,/combo-board[^,{]*\.combo-text/);assert.match(css,/\.combo-text\.pw-banner/);assert.match(app,/comboName\(frame\.powerFX\),' pw-banner'\)/);
assert.equal(impactPlan({powerFX:[]}),null);assert.equal(impactPlan({}),null);
savings.sort((a,b)=>a-b);
console.log(checked+' blasts planned: the board falls '+Math.round(savings[0])+' to '+Math.round(savings.at(-1))+' ms sooner, '+Math.round(savings[savings.length>>1])+' in the middle. '+drawn+' pieces burst when they are hit, '+shows+' shows keep their length.');
