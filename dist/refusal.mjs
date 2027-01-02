// Say why a swap was refused, and which space is to blame.
import {markNudge} from './rulebook.mjs';
import {OBSTACLES,isSolid,neighbors,findMatches} from './engine.mjs';
const pieces=['flames','drops','bolts','leaves','moons','swirls'];
const held={
 glue:'Glue is holding this piece. Match it where it sits.',
 staple:'This piece is stapled down. Match it where it sits.',
 frost:'This piece is frozen. Match it where it sits.',
 tape:'This piece is taped down. Make a match beside it.',
 lanyard:'This piece wears a badge. Match it or make a match beside it.'
};
// The longest line either piece would have joined.
function near(s,a,b){
 const tiles=[...s.tiles];[tiles[a],tiles[b]]=[tiles[b],tiles[a]];
 const same=(i,c)=>s.mask[i]&&!isSolid(s,i)&&tiles[i]?.c===c&&!tiles[i].cargo;
 let best={count:1};
 for(const i of [a,b]){
  const c=tiles[i].c;if(!(c>=0))continue;
  const x=i%s.n,y=Math.floor(i/s.n);
  for(const [dx,dy] of [[1,0],[0,1]]){
   const cells=[i];
   for(const way of [1,-1])for(let k=way;;k+=way){
    const u=x+dx*k,v=y+dy*k;
    if(u<0||v<0||u>=s.n||v>=s.n||!same(v*s.n+u,c))break;
    cells.push(v*s.n+u);
   }
   if(cells.length>best.count)best={count:cells.length,c};
  }
 }
 return best;
}
export function refusal(s,a,b){
 if(a===b||!neighbors(s,a).includes(b)||!s.mask[a]||!s.mask[b])return null;
 for(const i of [a,b]){
  if(isSolid(s,i)){const o=OBSTACLES[s.obstacles[i].type];return {at:[i],text:o.name+' won’t budge. '+o.rule}}
  if(s.tiles[i]?.note)return {at:[i],text:'Only Scribble picks up notes. Match beside it, and he walks there next.'};
  if(s.tiles[i]?.cargo&&!s.tiles[i].pulp)return {at:[i],text:'Parcels only fall. Clear the pieces below it.'};
 }
 for(const i of [a,b]){const text=held[s.obstacles[i]?.type];if(text)return {at:[i],text}}
 if(s.seams?.some(e=>e.hp>0&&(e.a===a&&e.b===b||e.a===b&&e.b===a)))return {at:[a,b],text:'There’s a stitch between these two. Match a piece on either side to cut it.'};
 if(!s.tiles[a]||!s.tiles[b])return null;
 if(s.tiles[a].c===s.tiles[b].c&&s.tiles[a].c>=0)return {plain:true,at:[a,b],text:'Those two are the same. Try a different neighbor.'};
 if(s.tiles[a].pulp||s.tiles[b].pulp)return {at:[a,b],text:s.tiles[a].p||s.tiles[b].p?'Pulp won’t trade places with a power. Fire the power first.':'Pulp is done. Save your moves.'};
 const {count,c}=near(s,a,b);
 return {plain:true,at:[a,b],text:count===2?'So close! That lines up two '+pieces[c]+'. You need three.':'Nothing lines up there. '+(markNudge(s)||'You need three in a row.')};
}
