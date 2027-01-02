// How hard a drawn level is: two dozen quick games by the sofa player of casual-player.mjs, a few
// milliseconds at a time. This is that player without bosses and volume rules, which a drawing never has;
// maker-test.mjs checks that both choose the same moves.
import {legalMoves,move} from './engine.mjs';
export const GAMES=24,LIMIT=80;
function visible(s,i,color,omit,hits){
 const {n,tiles:t}=s,eq=j=>j!==omit&&t[j]?.c===color&&t[j].p!=='prism',x=i%n,before=hits.size;
 let l=i,r=i,u=i,v=i;
 while(l%n&&eq(l-1))l--;while(r%n<n-1&&eq(r+1))r++;while(eq(u-n))u-=n;while(eq(v+n))v+=n;
 if(r-l>=2)for(let j=l;j<=r;j++)hits.add(j);
 if(v-u>=2*n)for(let j=u;j<=v;j+=n)hits.add(j);
 for(const h of [1,-1])if((h===1?x<n-1:x>0)&&eq(i+h))for(const y of [-n,n])if(eq(i+y)&&eq(i+h+y))for(const j of [i,i+h,i+y,i+h+y])hits.add(j);
 return hits.size-before;
}
const direct=new Set(['slime','laminate','ink','wax','crease','frost','staple','glue','receipt','carbon','memo','docket','spotlight','blackout','bubble','magnet','payroll']);
function read(s){
 const {tiles,obstacles:obs,n,mask}=s,size=mask.length,value=new Float32Array(size),color=new Float32Array(6),close=new Float32Array(size);let gx=0;
 for(const g of s.goals)if(g.kind==='color'&&g.done<g.total)color[g.c]+=1.65;
 for(let j=0;j<size;j++){
  const o=obs[j];if(tiles[j]?.p)value[j]+=2;
  if(!o)continue;
  if(o.type==='colorlock'||o.type==='receipt')color[o.color]+=.85;
  const v=o.goal?4.4:1;value[j]+=v;
  if(o.type==='foil'||o.type==='vault'){value[j]+=4;gx++;continue}
  if(direct.has(o.type))continue;
  if(j%n)close[j-1]+=.77*v;if(j%n<n-1)close[j+1]+=.77*v;if(j>=n)close[j-n]+=.77*v;if(j+n<size)close[j+n]+=.77*v;
 }
 return {value,color,close,gx};
}
function worthOf(s,m,{value:v,close,color,gx}){
 const {a,b:j}=m,{n,tiles:t}=s,p=t[a].p,q=t[j].p;
 if(p&&q&&a!==j)return p==='prism'||q==='prism'?55:32;
 if(p||q){
  const at=p?j:a,kind=p||q,bonus=i=>i>=0&&i<t.length&&s.mask[i]?v[i]+close[i]*.36+(color[t[i]?.c]||0)+.58:0;let score=2;
  if(kind==='row'||kind==='col'){const first=kind==='row'?at-at%n:at%n;for(let k=0;k<n;k++)score+=bonus(first+k*(kind==='row'?1:n))}
  else if(kind==='bomb'||kind==='stamp'){const r=kind==='stamp'?2:1;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(at%n+x>=0&&at%n+x<n&&Math.max(Math.abs(x),Math.abs(y))===r)score+=bonus(at+y*n+x)}
  else if(kind==='prism'){score+=10;if(a!==j){const c=t[at].c;for(let k=0;k<t.length;k++)if(t[k]?.c===c)score+=bonus(k)}}
  else if(kind==='plane'||kind==='crane')score+=(kind==='plane'?7:12)+(gx?7:0);
  else score+=11;
  return score+(a===j?1.5:0);
 }
 const hits=new Set(),first=visible(s,a,t[j].c,j,hits),second=visible(s,j,t[a].c,a,hits);let score=0;
 for(const k of hits){const c=t[k===a?j:k===j?a:k].c,o=s.obstacles[k];score+=1+color[c]+close[k]+(o?.type==='foil'||o?.type==='vault'?0:v[k])}
 const size=Math.max(first,second);if(size>=4)score+=(size===4?6:12)+(gx?4:0);
 return score;
}
// Hints for a made level. The everyday hint tries each move and so knows what falls in next. In a contest
// that would play the level for you, so these only know what anybody can see.
export function visibleIdeas(s,count=4){
 const info=read(s),used=new Set(),list=[];
 for(const m of legalMoves(s).map(m=>({...m,w:worthOf(s,m,info)})).sort((x,y)=>y.w-x.w||x.a-y.a)){
  if(used.has(m.a)||used.has(m.b))continue;used.add(m.a).add(m.b);list.push({a:m.a,b:m.b});if(list.length>=count)break;
 }
 return list;
}
export function sofa(seed){
 let n=seed>>>0,last=null;const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
 return s=>{
  const legal=legalMoves(s);if(!legal.length)return null;
  const t=s.tiles,powers=t.reduce((k,x)=>k+!!x?.p,0),ready=powers>=3||s.moves<=5||rand()<.15,thinks=rand()>=1/3,info=thinks?read(s):null;
  const far=i=>last==null?3:Math.hypot(i%s.n-last%s.n,Math.floor(i/s.n)-Math.floor(last/s.n));
  const seen=legal.map(m=>{
   const power=t[m.a].p||t[m.b].p,hits=new Set();
   if(!power){visible(s,m.a,t[m.b].c,m.b,hits);visible(s,m.b,t[m.a].c,m.a,hits)}
   const size=power?4:Math.max(3,hits.size),worth=thinks?worthOf(s,m,info):0;
   let eye=(power?ready?4:.02:size>=5?5:size===4?2.5:1)*(1+2*Math.exp(-far(m.b)/2));
   if(thinks)eye*=(1+Math.max(0,worth)/4)**2;
   return {m,eye,worth:thinks?worth*(.75+rand()*.5):size*3+rand()*4-far(m.b)};
  });
  let best=null;
  for(let k=2+Math.floor(rand()*3);k>0&&seen.length;k--){
   let at=rand()*seen.reduce((x,y)=>x+y.eye,0),i=0;while(i<seen.length-1&&(at-=seen[i].eye)>0)i++;
   const [x]=seen.splice(i,1);if(!best||x.worth>best.worth)best=x;
  }
  last=best.m.b;return best.m;
 };
}
// The moves each game took. One number a game, so another number of moves needs no new games.
export function* games(board){
 const turns=[];
 for(let k=0;k<GAMES;k++){
  // Only the refills differ. What lies on the board at the start is what every player gets.
  const s=structuredClone(board),choose=sofa(1+k*7919);s.moves=LIMIT;s.rng=(s.rng^Math.imul(k+1,2654435761))>>>0;
  while(s.status==='playing'){const m=choose(s);if(!m||!move(s,m.a,m.b,{record:false,inPlace:true}).valid)break;yield null}
  turns.push(s.status==='won'?s.turn:Infinity);
 }
 return turns.sort((a,b)=>a-b);
}
export const feel=(turns,moves)=>{const won=turns.filter(x=>x<=moves).length/turns.length;return won>=.85?0:won>=.5?1:won>=.2?2:3};
// Moves that feel just right.
export const fitting=turns=>Math.max(8,Math.min(60,turns[Math.floor(turns.length*.68)]));
const later=f=>globalThis.requestIdleCallback?requestIdleCallback(f,{timeout:400}):setTimeout(()=>f({timeRemaining:()=>8}),30);
// Calls done(turns) once, unless stopped. Never works longer than a few milliseconds in one go.
export function measure(board,done,wait=later){
 const run=games(board);let on=true;
 const step=idle=>{
  if(!on)return;const until=performance.now()+Math.min(8,Math.max(3,idle?.timeRemaining?.()??6));
  do{const r=run.next();if(r.done){on=false;done(r.value);return}}while(performance.now()<until);
  wait(step);
 };
 wait(step);return ()=>{on=false};
}
