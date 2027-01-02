// A weaker player than play-policy.mjs: somebody on a sofa. They see only two to four of the possible moves,
// mostly big ones and ones near their last move. In a third of the moves they forget what the level asks for.
// Power-ups wait until they are many or the moves run short, and every second time a boss marks his spaces
// they do not notice. Like the other player they see only the board, never what falls in next.
// weak-report.mjs says how `hunt` was set, and measures the levels with it.
import {legalMoves} from './dist/engine.mjs';
import {visibleMatch,readBoard,valueOf} from './play-policy.mjs';
// hunt: how much a move that helps the goal stands out, while they think of the goal.
export const SOFA={see:[2,4],forget:1/3,overlook:.5,near:2,hunt:2,early:.15,few:5,many:3};
export function casual(seed,tune={}){
 const {see,forget,overlook,near,hunt,early,few,many}={...SOFA,...tune};
 let n=seed>>>0,last=null,strike=-1,sees=false;
 const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
 return {choose(s){
  if(s.opening)return {a:s.opening.a,b:s.opening.b};
  if(s.followUp!=null&&s.tiles[s.followUp]?.p)return {a:s.followUp,b:s.followUp};
  const legal=legalMoves(s);if(!legal.length)throw Error('No legal actions '+s.level+' turn '+s.turn);
  const t=s.tiles,powers=t.reduce((k,x)=>k+!!x?.p,0),ready=powers>=many||s.moves<=few||rand()<early,thinks=rand()>=forget;
  if(s.aims?.length){if(strike<0){strike=1;sees=rand()>=overlook}}else strike=-1;
  const info=thinks?readBoard(s,sees&&!!s.aims?.length):null;
  const far=i=>last==null?3:Math.hypot(i%s.n-last%s.n,Math.floor(i/s.n)-Math.floor(last/s.n));
  const seen=legal.map(m=>{
   const power=t[m.a].p||t[m.b].p,hits=new Set();
   if(!power){visibleMatch(s,m.a,t[m.b].c,m.b,hits);visibleMatch(s,m.b,t[m.a].c,m.a,hits)}
   const size=power?4:Math.max(3,hits.size),worth=thinks?valueOf(s,m,info,'fair'):0;
   let eye=(power?ready?4:.02:size>=5?5:size===4?2.5:1)*(1+near*Math.exp(-far(m.b)/2));
   if(thinks)eye*=(1+Math.max(0,worth)/4)**hunt;
   return {m,eye,worth:thinks?worth*(.75+rand()*.5):size*3+rand()*4-far(m.b)};
  });
  let best=null;
  for(let k=see[0]+Math.floor(rand()*(see[1]-see[0]+1));k>0&&seen.length;k--){
   let at=rand()*seen.reduce((x,y)=>x+y.eye,0),i=0;while(i<seen.length-1&&(at-=seen[i].eye)>0)i++;
   const [x]=seen.splice(i,1);if(!best||x.worth>best.worth)best=x;
  }
  last=best.m.b;return best.m;
 }};
}
