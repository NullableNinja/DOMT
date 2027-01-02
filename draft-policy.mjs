// What a planned clear does for a First Drafts rule. Only what a player can see counts: the
// match, where the columns land, and what is on the page. New pieces are unknown.
import {isSolid} from './dist/engine.mjs';
import {onPage,shapesIn,shapesAhead,tracePlan,notes} from './dist/draftroom.mjs';
// The board once these spaces are empty and everything above has dropped.
function dropped(s,hits,swap){
 const {n}=s,t=s.tiles.slice(),from=Array.from(t,(_,i)=>i);
 if(swap){[t[swap.a],t[swap.b]]=[t[swap.b],t[swap.a]]}
 if(s.gravity?.dir&&s.gravity.dir!=='down')return t;
 const out=t.map(()=>null);
 for(let x=0;x<n;x++){
  let at=n-1;
  for(let y=n-1;y>=0;y--){
   const i=y*n+x;
   if(!s.mask[i]||isSolid(s,i)){at=y-1;continue}
   if(hits.has(i)||!t[i])continue;
   while(at>y&&!s.mask[at*n+x])at--;
   out[at*n+x]=t[i];at--;
  }
 }
 return out;
}
// `view` 'naive' wants the goal but does not plan the second half. 'blind' ignores both.
export function draftValue(s,hits,powered,colorAt,m,view){
 const c=s.concept,g=s.goals[0],{n}=s;
 if(g.done===g.total||view==='blind')return 0;
 if(c.id==='tracing'){
  if(powered)return 0;
  const {file,draft}=tracePlan(c,shapesIn(n,hits,colorAt)),page=onPage(c.page);
  if(file>=0)return 26;
  if(!(draft>=0))return c.draft>=0?-6:0;
  if(view==='naive')return c.draft>=0?0:9;
  const again=shapesAhead({...s,tiles:dropped(s,new Set(hits),m)}).has(page[draft].k);
  return (c.draft>=0?0:5)+(again?11:0);
 }
 // Where the notes will lie, and whether his path or this match reaches them there.
 const land=dropped(s,new Set(hits),m),on=land.flatMap((t,i)=>t?.note?[i]:[]);
 const near=list=>{const w=new Set(list);for(const i of list)for(const j of [i-n,i+n,i%n?i-1:-1,i%n<n-1?i+1:-1])if(j>=0)w.add(j);return w};
 const now=near(c.spots),next=near([...hits]),lay=on.filter(i=>!now.has(i)&&next.has(i)).length;
 return (view==='naive'?0:13*on.filter(i=>now.has(i)).length)+9*lay;
}
