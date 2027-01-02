// When each piece is reached once powers go off. The effects, the sounds, the knock of the desk and
// the falling pieces all follow this one plan. Times in milliseconds from the launch. It reads what
// the engine already decided and changes none of it.

// The burst of the last piece, and then the board falls.
export const AFTER=160;
// From launch to the first hit, and how much later each further space is hit.
export const FUSE={row:70,col:70,bomb:240,dragon:240,prism:170,plane:330,crane:220,kite:150,stamp:210,fan:130,cut:110};
// A power set off by another one is already burning.
const SHORT={row:40,col:40,bomb:150,dragon:150,prism:120,plane:300};
export const STEP={row:28,col:28,bomb:18,dragon:18,prism:12,crane:25,kite:18,fan:18};
// A plane with a parcel hands it over a little before the engine's own 620 ms.
export const DELIVERY=540;
// Pieces beside a starting plane are blown away by it.
const TAKEOFF=70;
// What the whole picture used to take. A long chain runs faster, so it always ends well before that.
const ONCE={row:482,col:482,bomb:570,dragon:570,prism:510,plane:505,crane:390,kite:490,stamp:445,fan:445,cut:300};
const SAVED=200;

const far=(a,b,n)=>[Math.abs(a%n-b%n),Math.abs(Math.floor(a/n)-Math.floor(b/n))];
export const typeOf=e=>e.type in FUSE?e.type:'cut';
function reach(e,start,fuse,n){
 const type=typeOf(e),out=new Map(),list=e.targets||[],put=(i,t)=>out.set(i,Math.min(out.get(i)??Infinity,start+t));
 if(type==='plane'){
  for(const i of list.slice(0,-1))put(i,TAKEOFF);
  if(list.length)out.set(list.at(-1),start+(e.payload?DELIVERY:fuse));
 }else if(type==='crane')list.forEach((i,k)=>put(i,fuse+k*STEP.crane));
 else for(const i of list){
  const [x,y]=far(i,e.i,n);
  // The nose of a rocket is a little ahead of its middle.
  put(i,fuse+(STEP[type]||0)*(type==='row'||type==='col'?Math.max(0,x+y-.4):Math.hypot(x,y)));
 }
 return out;
}
// `limit` is for the spare-move show, where every wave has its own short time.
export function impactPlan(frame,n=8,limit=Infinity){
 const events=frame?.powerFX;if(!events?.length)return null;
 const raw=new Map(),fuses=new Map(),hits=new Map(),own=new Map(),parcel=!!events[0].payload;
 const nearest=(i,step,from=hits)=>{let t=Infinity;for(const [j,at] of from){const [x,y]=far(i,j,n);t=Math.min(t,at+step*(x+y))}return t};
 function fire(e,start,chained){
  // Cranes that carry a power take their time.
  const fuse=chained&&SHORT[e.type]||FUSE[typeOf(e)]+(e.type==='crane'&&e===events[0]&&e.combined&&events.length>1?140:0),got=reach(e,start,fuse,n);
  raw.set(e,start);fuses.set(e,fuse);own.set(e,got);
  for(const [i,t] of got)hits.set(i,Math.min(hits.get(i)??Infinity,t));
 }
 const waiting=[];
 events.forEach((e,k)=>{
  // Pairs and skills launch when the engine says. What a crane drops goes off where it lands.
  if(k===0||e.combined||e.skill)fire(e,k&&parcel?DELIVERY:k&&events[0].type==='crane'?hits.get(e.i)??e.delay??0:e.delay||0,false);
  else waiting.push({e,k});
 });
 // Everything else goes off when something reaches it, the earliest first.
 while(waiting.length){
  let next=0;
  for(let j=1;j<waiting.length;j++)if((hits.get(waiting[j].e.i)??Infinity)<(hits.get(waiting[next].e.i)??Infinity))next=j;
  const [{e,k}]=waiting.splice(next,1),hit=hits.get(e.i),beside=hit===undefined?nearest(e.i,30):0;
  fire(e,hit??(beside<Infinity&&[...hits.keys()].some(i=>{const [x,y]=far(i,e.i,n);return x+y===1})?beside:Math.min(k*55,230)),hit!==undefined);
 }
 // A power leaves its space when it launches, whatever else passes by.
 const fired=new Map();
 const gone=frame.indices&&new Set(frame.indices);
 for(const e of events)if(e.type!=='cut'&&(!gone||gone.has(e.i)))fired.set(e.i,Math.min(fired.get(e.i)??Infinity,raw.get(e)));
 // The second half of a pair slides into the first.
 let partner=null;
 if(events[0].combined){
  const pair=(frame.indices||[]).slice(0,2);
  for(const [a,b] of [pair,[pair[1],pair[0]]])if(a!==undefined&&b!==undefined&&!fired.has(a)&&a!==events[0].cargoOrigin&&far(a,b,n)[0]+far(a,b,n)[1]===1)partner={i:a,to:b};
  if(partner)fired.set(partner.i,0);
  if(events[0].cargoOrigin!==undefined)fired.set(events[0].cargoOrigin,0);
 }
 for(const [i,t] of fired)hits.set(i,t);
 // Neighbours and locks that no power names follow the nearest hit, and the last hit at the latest.
 // Beside a power they wait for its blast. A plane or a crane blows them away as it leaves.
 const lit=new Map();
 for(const e of events)if(fired.has(e.i))lit.set(e.i,Math.min(lit.get(e.i)??Infinity,raw.get(e)+(e.type==='plane'||e.type==='crane'?0:fuses.get(e)-40)));
 if(partner)lit.set(partner.i,lit.get(partner.to)??0);
 const named=new Map([...hits,...lit]),latest=Math.max(...hits.values()),near=i=>Math.min(latest,nearest(i,40,named)+30);
 for(const i of [...frame.indices||[],...frame.removedObstacles||[]].filter(i=>!hits.has(i)).map(i=>[i,near(i)]))hits.set(...i);
 // When a power lands: a plane on its target, the others on the first piece that is not their own.
 const around=e=>{const t=[...own.get(e)].filter(([i])=>i!==e.i||e.targets.length<2).map(([,t])=>t);return t.length?t:[raw.get(e)]};
 const strikes=e=>e.type==='plane'?own.get(e).get(e.targets?.at(-1))??raw.get(e):Math.min(...around(e));
 // A blast is part of the picture even when everything around it is gone already.
 const last=Math.max(...hits.values(),...events.map(strikes)),struck=[...hits].filter(([i])=>!fired.has(i)).map(([,t])=>t);
 const first=struck.length?Math.min(...struck):last;
 const once=Math.min(1270,Math.max(...events.map((e,k)=>(parcel&&!e.combined?710:e.delay??Math.min(k*55,230))+ONCE[typeOf(e)]+(e.type==='crane'?38*Math.min(5,Math.max(0,(e.targets||[]).length-1)):0))));
 const rate=Math.max(.15,Math.min(1,(once-SAVED)/(last||1),limit/(last||1)));
 const scaled=new Map([...hits].map(([i,t])=>[i,t*rate]));
 const plan={
  rate,hits:scaled,first:first*rate,last:last*rate,partner,t0:null,
  fired:new Map([...fired].map(([i,t])=>[i,t*rate])),
  // Before the pace is applied. The stage of the effects applies it to everything it draws.
  launch:e=>raw.get(e),fuse:e=>fuses.get(e),
  // One power: when it starts, when it lands, and when it is done.
  of(e){
   const hit=strikes(e);
   return {start:raw.get(e)*rate,hit:hit*rate,last:Math.max(hit,...around(e))*rate};
  },
  at(i){return scaled.get(i)??Math.min(plan.last,near(i)*rate)},
  // From now on. Without a space: until the last hit.
  wait(i){return Math.max(0,(i===undefined?plan.last:plan.at(i))-(plan.t0===null?0:performance.now()-plan.t0))}
 };
 return plan;
}
