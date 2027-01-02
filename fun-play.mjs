// Plays levels and measures how they feel, not just who wins. Used by fun-levels.mjs.
// A run is played with far more moves than it needs, so one run prices every budget.
import {move,copy,suggest} from './dist/engine.mjs';
import {mailProgress} from './dist/mailroom.mjs';
import {policy,actionTime} from './play-policy.mjs';

export const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)/2)];
export const seedOf=(level,k,stream)=>Math.imul(2654435761,k+stream)^Math.imul(374761393,level);
// Share of the job that is done. Every goal counts the same, as on the goal card.
export const progress=s=>s.boss!==null?1-s.bossHP/s.maxHP:s.goals.reduce((n,g)=>n+Math.min(1,g.done/g.total),0)/s.goals.length;
// Small steps count too: a layer off an obstacle, a parcel a space closer.
function steps(s){
 let n=mailProgress(s);
 for(const o of s.obstacles)if(o?.goal)n-=o.hp;
 for(const [i,t] of s.tiles.entries())if(t?.cargo){let j=i;while(s.mask[j+s.n]&&!s.exits.includes(j))j+=s.n;n-=(j-i)/s.n}
 return n;
}
// What is left, in the smallest sense: goals with a single item to go, or a boss on its last legs.
const almost=s=>s.boss!==null?s.bossHP<=s.maxHP*.1:s.goals.reduce((n,g)=>n+Math.max(0,g.total-g.done)*(g.kind==='color'||g.kind==='restore'?1/3:1),0)<=2;
export function play(opening,seed){
 const s=copy(opening),bot=policy(seed),turns=[];
 let time=0;
 while(s.status==='playing'){
  const m=bot.choose(s),before=progress(s),step=steps(s);time+=bot.wait(s,m);
  // Moves worth considering: at least 60% as good as the best one on the board.
  const top=bot.seen&&Math.max(...bot.seen),open=bot.seen?bot.seen.filter(v=>v>=top*.6).length:9;
  const r=move(s,m.a,m.b,{record:false,measure:true,inPlace:true});
  if(!r.valid)throw Error('Invalid move on '+s.level);
  time+=actionTime(m,r);
  let fired=0,chain=0,pair=false;
  for(const f of r.frames)if(f.kind==='clear'){fired+=f.powerFX?.length||0;chain=Math.max(chain,f.chain||0);pair||=f.powerFX?.some(e=>e.combined)}
  const now=progress(s);
  turns.push({spent:s.initialMoves-s.moves,time,done:now,gain:now>before+1e-9||steps(s)>step||s.boss!==null,fired,chain,big:pair||fired>=3||chain>=5,open,near:almost(s)});
 }
 return {won:s.status==='won',turns};
}
// How the same run ends with a given number of moves, and what it was like.
export function under(run,moves){
 const t=run.turns,last=t.length-1;let k=t.findIndex(x=>x.spent>=moves);if(k<0)k=last;
 const own=t.slice(0,k+1),won=run.won&&k===last,end=own[k];
 let idle=0,drought=0;for(const x of own){idle=x.gain?0:idle+1;drought=Math.max(drought,idle)}
 // Behind: a fifth of the moves were left with over a quarter of the job still to do. Won anyway is a comeback.
 const behind=own.some((x,i)=>i<k&&x.spent>=moves*.8&&x.done<.75);
 return {won,time:end.time,turns:k+1,left:Math.max(0,moves-end.spent),near:!won&&end.near,behind,drought,
  idle:own.filter(x=>!x.gain).length/own.length,forced:own.filter(x=>x.open<2).length/own.length,
  powers:own.filter(x=>x.fired).length/own.length,big:own.some(x=>x.big),bigs:own.filter(x=>x.big).length};
}
const share=(a,f)=>a.length?a.filter(f).length/a.length:0,mean=(a,f)=>a.length?a.reduce((n,x)=>n+f(x),0)/a.length:0;
export function summarize(runs,moves){
 const rows=runs.map(r=>under(r,moves)),wins=rows.filter(r=>r.won),losses=rows.filter(r=>!r.won);
 const time=rows.map(r=>r.time).sort((a,b)=>a-b);
 return {win:wins.length/rows.length,left:wins.length?median(wins.map(r=>r.left)):0,close:share(wins,r=>r.left<=3),
  early:wins.filter(r=>r.turns<8).length/rows.length,time:median(time),long:time[Math.ceil(time.length*.9)-1],turns:mean(rows,r=>r.turns),
  // Near misses are counted over all attempts that failed. Comebacks over all wins.
  near:losses.length,nearly:losses.filter(r=>r.near).length,back:share(wins,r=>r.behind),
  drought:mean(rows,r=>r.drought),stuck:share(rows,r=>r.drought>=5),idle:mean(rows,r=>r.idle),forced:mean(rows,r=>r.forced),
  powers:mean(rows,r=>r.powers),big:share(rows,r=>r.big),bigs:mean(rows,r=>r.bigs)};
}
// Moves the built-in hint needs on its own. A boss must last long enough for its second attack.
export function hintNeed(opening){
 let s=copy(opening),need=0,shown=s.boss===null;
 while(s.status==='playing'){
  const m=suggest(s);if(!m)return Infinity;
  const next=move(s,m.a,m.b,{record:!shown});
  if(!shown&&s.phase===2&&next.frames.some(f=>f.kind==='attack'))shown=true;
  s=next.state;need=Math.max(need,s.initialMoves-s.moves+(s.status==='playing'?1:0));
 }
 return s.status==='won'&&shown?need:Infinity;
}
