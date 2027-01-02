// Headless rendering contract. Advance every timeline using an explicit clock,
// collect paint operations, and reject NaN interpolation or dangling stickers.
// Run in a separate process with node kinetic-test.mjs. No DOM package required.
import {hasMaterial} from './dist/materials.mjs';
import assert from 'node:assert/strict';
import {OBSTACLES,POWER_RULES,makeLevel,move,bookFolds,powerLesson} from './dist/engine.mjs';
import {playFrame,playPowers,playFold,comboName} from './dist/effects.mjs';
import {gem,guideIcon,obstacleMarkup} from './dist/art.mjs';

const powerIds=Object.keys(POWER_RULES);
const machines=new Set();
for(const [k,id] of powerIds.entries()){
  const icon=gem(k%6,id);
  assert.match(icon,/launch-ring/);
  assert.match(icon,/tap-tab/);
  assert.doesNotMatch(icon,/undefined|NaN/);
  machines.add(icon.slice(icon.indexOf('die machine')));
}
assert.equal(machines.size,powerIds.length);
for(const [id,def] of Object.entries(OBSTACLES)){
  const cell=obstacleMarkup({boss:null,turn:0},0,{type:id,hp:def.hp},!!def.solid);
  for(const item of [cell,guideIcon(id)]){
    assert.match(item,/tile-art|<svg/);
    assert.doesNotMatch(item,/undefined|NaN|launch-ring|tap-tab/);
  }
  // Redrawn materials show each layer in the art. Everything else carries a number.
  if(hasMaterial(id))assert.equal(new Set(Array.from({length:def.hp},(_,k)=>obstacleMarkup({boss:null,turn:0},0,{type:id,hp:k+1},!!def.solid))).size,def.hp);
  else assert.match(cell,/class="hp"/);
}
assert.doesNotMatch(gem(3),/machine|tap-tab/);
assert.doesNotMatch(gem('x"','x"'),/x"/);
assert.equal(guideIcon('unknown'),'');
assert.equal(obstacleMarkup({},0,null,false),'');

let now=0,id=0,animCount=0,paintCount=0,stages=0,reduce=false;
const raf=new Map(),timers=new Map();
const clock={now:()=>now};
function tick(){
  for(let i=0;raf.size||timers.size;i++){
    assert.ok(i<90,'Animation overran its budget');
    now+=32;
    for(const [id,fn] of Array.from(raf)){raf.delete(id);fn(now)}
    for(const [id,{at,fn}] of Array.from(timers))if(now>=at){timers.delete(id);fn()}
  }
  assert.equal(stages,0);
}
const ctx={};
for(const k of ['clearRect','moveTo','lineTo','rotate','translate','scale','fillRect','strokeRect','arc','ellipse','setLineDash','quadraticCurveTo','bezierCurveTo','save','restore','beginPath','closePath','fill','stroke']){
  ctx[k]=(...v)=>{
    for(const n of v)if(typeof n==='number')assert.ok(Number.isFinite(n),k+' receives finite numbers');
    paintCount++;
  };
}
function node(i=0,side=40){
  return {
    style:{},dataset:{i},classList:{remove(){}},isConnected:true,closest(){return null},
    getBoundingClientRect(){return {width:side,height:side,left:i%8*40,top:Math.floor(i/8)*40}},
    getContext(){return ctx},
    setAttribute(){},appendChild(){},prepend(){},
    remove(){if(this.className==='pf-stage')stages--;this.isConnected=false},
    cloneNode(){return node(i)},
    querySelector(){return node(i)},querySelectorAll(){return []},
    set innerHTML(value){this.firstElementChild=value?node():null},
    animate(frames,opts){
      assert.ok(Number.isFinite(opts.duration)&&Number.isFinite(opts.delay));
      assert.doesNotMatch(JSON.stringify(frames),/undefined|NaN|Infinity/);
      animCount++;return {cancel(){}}
    }
  };
}
const shell=node(0,320),board=node(0,320);
shell.appendChild=el=>{if(el.className==='pf-stage')stages++};
board.querySelectorAll=()=>Array.from({length:64},(_,j)=>node(j));
const previous={};
const mocks={
  document:{getElementById(){return node()},hidden:false,createElement(name){return node(0,name==='div'?320:40)}},
  window:{devicePixelRatio:3,matchMedia:()=>({matches:reduce})},performance:clock,
  requestAnimationFrame:fn=>{raf.set(++id,fn);return id},cancelAnimationFrame:key=>raf.delete(key),
  setTimeout:(fn,delay)=>{timers.set(++id,{at:now+delay,fn});return id},clearTimeout:key=>timers.delete(key)
};
let pairs=0,deliveries=0;
const fresh=()=>makeLevel(20,0,{recipe:'first',shape:'full-sheet',boss:false});
try{
  for(const [k,v] of Object.entries(mocks)){
    previous[k]=Object.getOwnPropertyDescriptor(globalThis,k);
    Object.defineProperty(globalThis,k,{value:v,configurable:true});
  }
  for(const p of powerIds)for(const q of powerIds){
    const b=fresh();b.tiles[18].p=p;b.tiles[19].p=q;
    const {frames}=move(b,18,19),events=frames.find(x=>x.kind==='clear').powerFX;
    assert.notEqual(comboName(events),'Double fold!');
    const snapshot=JSON.stringify(events),start=paintCount;
    if(events[0].payload){
      const [plane,payload]=events;
      assert.equal(plane.type,'plane');
      assert.equal(payload.type,plane.payload);
      assert.equal(payload.i,plane.targets[0]);
      assert.ok(payload.delay>=580);
      assert.notEqual(plane.i,plane.cargoOrigin);
      deliveries++;
    }
    const playing=playPowers(events,board,shell,gem);tick();await playing;
    assert.ok(paintCount>start);
    assert.equal(JSON.stringify(events),snapshot);
    pairs++;
  }
  for(const kind of ['copy','fusion','tear','accordion']){
    const b=fresh();b.tiles[17].p='col';b.tiles[18].p='plane';
    const [a,c]=bookFolds(b,kind)[0],frame=move(b,a,c,{book:kind}).frames[0];
    assert.equal(frame.foldKind,kind);
    const start=paintCount;
    const playing=playFold(kind,frame,board,shell,gem);tick();await playing;
    assert.ok(paintCount>start);
  }
  const boardState=fresh();
  for(const [i,[type,def]] of Object.entries(OBSTACLES).entries()){
    const before=structuredClone(boardState),after=structuredClone(boardState);
    before.obstacles[9]={type,hp:def.hp};before.tiles[9].c=i%6;
    for(const broken of [true,false]){
      if(!broken)after.obstacles[9]={type,hp:def.hp-1};
      const start=paintCount;
      playFrame({kind:'clear',state:after,indices:[9],removedObstacles:broken?[9]:[]},board,shell,gem,true,before);tick();
      assert.ok(paintCount>start,type);
    }
  }
  const extra=['carbon','magnet','bubble','extra-move','filed','jam','payroll'];
  for(const type of extra){
    const start=paintCount;
    playFrame({kind:'mechanic',state:boardState,events:[{type,indices:[7,13,24]}]},board,shell,gem);tick();
    assert.ok(paintCount>start);
  }
  const lesson=powerLesson('slime');
  const {a,b}=lesson.opening;
  const frames=move(lesson,a,b).frames;
  for(const [j,frame] of frames.entries()){
    playFrame(frame,board,shell,gem,true,j?frames[j-1].state:lesson);tick();
  }
  const start=paintCount;
  reduce=true;
  await playPowers([{type:'plane',i:2,targets:[14]}],board,shell,gem);
  await playFold('copy',{state:boardState,a:13,b:14},board,shell,gem);
  playFrame(frames[0],board,shell,gem);tick();
  assert.equal(paintCount,start);
}finally{
  for(const k of Object.keys(mocks))if(previous[k])Object.defineProperty(globalThis,k,previous[k]);else delete globalThis[k];
}
console.log(pairs+' ordered combinations, '+deliveries+' special deliveries, '+Object.keys(OBSTACLES).length+' blockers, 4 new folds and reduced motion verified against the simulated animation clock. '+animCount+' timed effects.');
