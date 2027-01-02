// A deliberately fallible match-three player. The policy sees only the current
// board. It never executes candidate moves or peeks at the random refill stream.
import {legalMoves,isSolid,blockedSwap,suggest} from './engine.mjs';
import {isMail,mailAims} from './mailroom.mjs';
import {openMarks} from './boss-aim.mjs';
import {isPress,wantedType,walk,litSpaces} from './pressroom.mjs';
import {isTrain} from './nighttrain.mjs';
import {trainValue} from './train-policy.mjs';
import {isDraft} from './draftroom.mjs';
import {draftValue} from './draft-policy.mjs';
import {isMill,digging,lumps,rollPath} from './millroom.mjs';
export function visibleMatch(s,i,color,omit,hits){
 const {n,tiles:t}=s;
 const eq=j=>j!==omit&&t[j]?.c===color&&t[j].p!=='prism';
 const x=i%n;
 const d=hits.size;
 let l=i,r=i,u=i,v=i;
 while(l%n&&eq(l-1))l--;while(r%n<n-1&&eq(r+1))r++;
 while(eq(u-n))u-=n;while(eq(v+n))v+=n;
 if(r-l>=2)for(let j=l;j<=r;j++)hits.add(j);
 if(v-u>=2*n)for(let j=u;j<=v;j+=n)hits.add(j);
 for(const h of [1,-1])if((h===1?x<n-1:x>0)&&eq(i+h))for(const y of [-n,n]){
  if(eq(i+y)&&eq(i+h+y)){hits.add(i);hits.add(i+h);hits.add(i+y);hits.add(i+h+y)}
 }
 return hits.size-d;
}
const direct=new Set(['slime','laminate','ink','wax','crease','frost','staple','glue','receipt','carbon','memo','docket','spotlight','blackout','bubble','magnet','payroll']);
export function readBoard(s,blocks=false){
 const {tiles,obstacles:obs,n,mask}=s;
 const value=new Float32Array(mask.length),color=new Float32Array(6),close=new Float32Array(mask.length);
 
 let gx=0;
 for(const g of s.goals)if(g.kind==='color'&&g.done<g.total)color[g.c]+=1.65;
 for(let j=0;j<mask.length;j++){
  const tile=tiles[j],o=obs[j];
  if(tile?.p){value[j]+=2}
  if(tile?.cargo&&!tile.note)for(let i=j+n;mask[i];i+=n)value[i]+=3.7;
  if(!o)continue;
  if(o.type==='colorlock'||o.type==='receipt')color[o.color]+=.85;
  const v=o.type==='permit'?10:o.type==='flap'?8:o.goal?4.4:1;
  value[j]+=v;
  if(['foil','vault'].includes(o.type)){value[j]+=4;gx++;continue}
  if(direct.has(o.type))continue;
  if(j%n)close[j-1]+=.77*v;
  if(j%n<n-1)close[j+1]+=.77*v;
  if(j>=n)close[j-n]+=.77*v;
  if(j+n<mask.length)close[j+n]+=.77*v;
 }
 for(const seam of s.seams||[])if(seam.hp){value[seam.a]+=3;value[seam.b]+=3}
 // A boss's marked spaces. A player who blocks wants a match through as many as possible.
 if(blocks)for(const {i} of openMarks(s))value[i]+=12;
 // Mail marks. The player aims at the glowing spaces and keeps a lost letter
 // out of ordinary matches. Nothing here looks past the visible board.
 if(isMail(s)){
  const c=s.concept;
  for(const i of mailAims(s))value[i]+=c.id==='postage'?9:14;
  if(c.id==='letters')c.spots.forEach((i,k)=>{
   if(c.home[k])return;
   value[i]-=12;
   for(let j=i+2*n;mask[j];j+=n)value[j]+=5;
  });
 }else if(s.concept&&!isPress(s)&&!isTrain(s)&&!isMill(s)&&!isDraft(s)){
  const {id,spots,inks}=s.concept,done=s.goals[0].done;
  const targets=id==="pin"?spots.slice(done%2?3:1,done%2?5:3):id==="ticket"?[spots[done]]:spots;
  for(const spot of targets)value[spot]+=id==="blot"&&inks.includes(tiles[spot]?.c)?3:14;
 }
 return {value,color,close,gx};
}
// The most pieces of any one element left on the plate once these spaces empty and the columns
// drop. New pieces are unknown, so they count for nothing.
function plated(s,hits,colorAt){
 const c=s.concept,gone=new Set(hits),{n}=s,top=Math.floor(c.spots[0]/n),low=Math.floor(c.spots.at(-1)/n);
 const count=Array(s.colors).fill(0);
 for(const x of [0,1,2].map(k=>c.spots[k]%n)){
  let y=n-1;while(y>low&&![...Array(y-low)].every((_,k)=>s.mask[(low+k+1)*n+x]&&!isSolid(s,(low+k+1)*n+x)))y--;
  let at=y;
  for(let k=y;k>=0&&at>=top;k--){
   const i=k*n+x;
   if(!s.mask[i]||isSolid(s,i)){at=k-1;continue}
   if(gone.has(i)||!s.tiles[i])continue;
   if(at<=low&&!s.tiles[i].cargo)count[colorAt(i)]++;
   at--;
  }
 }
 return Math.max(...count);
}
// What a planned clear does for a Print Shop rule. `hits` are the spaces it takes,
// `type` is the letter it would set. Only what a player can see on the board counts.
function pressValue(s,hits,type,colorAt){
 const c=s.concept,g=s.goals[0];
 if(g.done===g.total)return 0;
 if(c.id==='headline')return type===wantedType(s)?15:type===2?-12:0;
 if(c.id==='roller'){
  const mid=c.spots[c.at]%s.n,goal=c.plates.reduce((a,k)=>Math.abs(k-c.at)<Math.abs(a-c.at)?k:a,c.plates[0]);
  let d=0;for(const i of hits)d+=Math.sign(i%s.n-mid);
  return 5*Math.max(-3,Math.min(3,d*Math.sign(goal-c.at)));
 }
 if(c.id==='lantern'){
  const lit=litSpaces(s);if(![...hits].some(i=>lit.includes(i)))return 0;
  const steps=walk(s);
  return 9*Math.max(0,steps[c.spots[0]]-Math.min(...[...hits].map(i=>steps[i])));
 }
 const now=c.spots.filter(i=>s.tiles[i]?.c===c.want).length;
 return 15*(plated(s,hits,colorAt)-now);
}
// The same for the Mill. Water wants the shortest route, lumps want company, and a
// red mark wants four of a kind or a power.
function millValue(s,hits,powered,colorAt,m){
 const c=s.concept,g=s.goals[0],{n}=s;
 if(g.done===g.total)return 0;
 if(c.id==='sluice'){
  const beside=[c.wheel-n,c.wheel+n,c.wheel%n?c.wheel-1:-1,c.wheel%n<n-1?c.wheel+1:-1];
  const far=dug=>{const cost=digging(s,c.spots[0],dug);return Math.min(...beside.map(i=>cost[i]??Infinity))};
  return 9*(far(c.dug)-far([...c.dug,...hits].filter(i=>i!==c.wheel)));
 }
 if(c.id==='rejects'){
  let score=0;
  for(const i of hits){
   const from=i===m.a?m.b:i===m.b?m.a:i;
   if(!s.tiles[from]?.red)continue;
   const same=[...hits].filter(j=>colorAt(j)===colorAt(i)).length;
   score+=powered||same>3?16:-5;
  }
  return score;
 }
 // Where the lumps will lie once the columns drop.
 const pushed=s.tiles[m.a]?.pulp?[m.a,m.b]:s.tiles[m.b]?.pulp?[m.b,m.a]:[];
 const gone=new Set(hits),on=lumps(s).map(i=>{
  let at=i===pushed[0]?rollPath(s,...pushed,(x,y)=>!blockedSwap(s,x,y)).at(-1):i,down=0;
  for(let j=at+n;j<s.mask.length&&s.mask[j];j+=n)down+=gone.has(j);
  return at+down*n;
 });
 const near=list=>list.length<2?6:Math.min(...list.flatMap((a,k)=>list.slice(k+1).map(b=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n)))));
 return 9*(near(lumps(s))-near(on));
}
export function valueOf(s,m,b,view){
 const {a,b:j}=m,{n,tiles:t}=s,p=t[a].p,q=t[j].p;
 const {value:v,close,color,gx}=b;
 const press=isPress(s)?(hits,type,at)=>pressValue(s,hits,type,at):isTrain(s)?(hits,type,at)=>trainValue(s,hits,type,m,at,view):isDraft(s)?(hits,type,at)=>draftValue(s,[...hits],type===2,at,m,view):isMill(s)&&view!=='blind'?(hits,type,at)=>millValue(s,hits,type===2,at,m):()=>0;
 if(p&&q&&a!==j)return (p==='prism'||q==='prism'?55:32)+(s.concept?.id==='plate'||isMill(s)?0:press([],2));
 if(p||q){
  const at=p?j:a,kind=p||q;
  const bonus=i=>i>=0&&i<t.length&&s.mask[i]?(v[i]+close[i]*.36+(color[t[i]?.c]||0)+.58):0;
  let score=2;
  // The pieces a straight or round blast will plainly take.
  const r=kind==='bomb'?1:kind==='stamp'?2:0,x=at%n,y=Math.floor(at/n);
  score+=press(t.flatMap((tile,i)=>tile&&(kind==='row'?Math.floor(i/n)===y:kind==='col'?i%n===x:r&&Math.max(Math.abs(i%n-x),Math.abs(Math.floor(i/n)-y))<=r)?[i]:[]),2,i=>t[i]?.c);
  if(kind==='row'||kind==='col'){
   const first=kind==='row'?at-at%n:at%n;
   for(let k=0;k<n;k++)score+=bonus(first+k*(kind==='row'?1:n));
  }else if(kind==='bomb'||kind==='stamp'){
   const r=kind==='stamp'?2:1;
   for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(at%n+x>=0&&at%n+x<n&&Math.max(Math.abs(x),Math.abs(y))===r)score+=bonus(at+y*n+x);
  }else if(kind==='prism'){
   score+=10;
   if(a!==j){const c=t[at].c;for(let k=0;k<t.length;k++)if(t[k]?.c===c)score+=bonus(k)}
  }else if(kind==='plane'||kind==='crane')score+=(kind==='plane'?7:12)+(gx?7:0);
  else score+=11;
  return score+(a===j?1.5:0);
 }
 const hits=new Set();
 const first=visibleMatch(s,a,t[j].c,j,hits),second=visibleMatch(s,j,t[a].c,a,hits);
 let score=0,patch=false;
 for(const k of hits){
  const c=t[k===a?j:k===j?a:k].c;
  const o=s.obstacles[k];
  score+=1+color[c]+close[k]+(o?.type==='foil'||o?.type==='vault'?0:v[k]);
  if(s.patches?.[k])patch=true;
 }
 if(hits.size||['plate','pulp'].includes(s.concept?.id))score+=press(hits,hits.size>3?1:0,k=>t[k===a?j:k===j?a:k].c);
 if(patch)score+=7;
 const size=Math.max(first,second);
 if(size>=4)score+=(size===4?6:12)+(gx?4:0);
 return score;
}
// Every second player answers a boss's marks. `blocks` makes one player always or never do it.
// `view` is for testing a rule: 'naive' wants the goal but ignores how the rule works, and
// 'blind' ignores both. Pass it as text, or with `blocks` as {view,blocks}.
export function policy(seed,how='fair'){
 const {view='fair',blocks=!!(Math.imul(seed>>>0,0x9e3779b1)>>>31)}=typeof how==='string'?{view:how}:how;
 let n=seed>>>0;
 const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
 const skill=rand(),lapse=.04+.16*skill;
 // `choose` is also passed around on its own, so it may not rely on `this`.
 const me={
  // How good each swap looked on the last turn, or null if the player did not really look.
  seen:null,
  // `blind` plays on without looking at the rule, to see whether the rule matters.
  choose(s,blind=false){
   me.seen=null;
   if(s.opening)return {a:s.opening.a,b:s.opening.b};
   if(s.followUp!=null&&s.tiles[s.followUp]?.p)return {a:s.followUp,b:s.followUp};
   const legal=legalMoves(s);if(!legal.length)throw Error('No legal actions '+s.level+' turn '+s.turn);
   if(legal.length===1)me.seen=[1];
   if(legal.length===1||rand()<lapse)return legal[Math.floor(rand()*legal.length)];
   const info=readBoard(s,blocks);
   let best,high=-Infinity;
   me.seen=[];
   for(const m of legal){
    const worth=valueOf(s,m,info,view);
    if(m.a!==m.b)me.seen.push(worth);
    const score=worth*(.8+rand()*.4)+rand()*(1+skill*4);
    if(score>high){high=score;best=m}
   }
   return best;
  },
  wait(s,m){
   return (s.opening||s.followUp!=null?1.6:1.75+skill*.9)+(m.a===m.b ? .35 : .8)*rand()+rand()*.85;
  }
 };
 return me;
}

// A child, or somebody half asleep. Takes a match that catches the eye, a little sooner when it is a wanted color
// or beside something to clear. Never plans, sees a power-up every third time, and when nothing comes to mind,
// waits until the hint shows one. Boss marks mean nothing to this player.
export function child(seed){
 let n=(seed^0x2f6e2b1)>>>0;const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
 const me={choose(s){
  if(s.opening)return {a:s.opening.a,b:s.opening.b};
  const legal=legalMoves(s);if(!legal.length)throw Error('No legal actions '+s.level+' turn '+s.turn);
  if(rand()<.15)return suggest(s);
  const taps=legal.filter(m=>m.a===m.b),swaps=legal.filter(m=>m.a!==m.b);
  if(taps.length&&(!swaps.length||rand()<.35))return taps[Math.floor(rand()*taps.length)];
  const info=readBoard(s),weight=swaps.map(m=>1+Math.max(0,Math.min(2,valueOf(s,m,info,'naive')*.1)));
  let at=rand()*weight.reduce((a,b)=>a+b,0);for(const [i,w] of weight.entries())if((at-=w)<0)return swaps[i];
  return swaps.at(-1);
 },wait:()=>2.2+rand()*2.5};
 return me;
}

// Modeled seconds at default motion. These are animation and decision estimates,
// not wall-clock speeds or measurements from real people.
export function actionTime(m,r){
 let ms=0;
 for(const f of r.frames){
  if(f.kind==='swap')ms+=145;
  if(f.kind==='book')ms+=600;
  if(f.kind==='clear'){
   ms+=200;
   if(f.events?.some(e=>e.type==='unfold'))ms+=480;
   let longest=0;
   for(const [k,e] of (f.powerFX||[]).entries()){
    longest=Math.max(longest,(e.delay??Math.min(k*55,230))+({row:482,col:482,plane:565,bomb:570,prism:510,crane:470,kite:440,stamp:420,fan:500,cut:300}[e.type]||490));
   }
   ms+=Math.min(1270,longest);
  }
  if(f.kind==='fall')ms+=f.events?.length?420:f.created?.length?350:175;
  if(f.kind==='mechanic')ms+=f.events?.some(e=>e.type==='phase')?800:f.events?.some(e=>e.type==='current')?500:250;
  if(f.kind==='attack')ms+=430;
  if(f.kind==='shuffle')ms+=300;
 }
 if(r.state.status!=='playing')ms+=280+(r.state.status==='won'&&r.state.boss!==null?1580:0);
 return ms/1000;
}
