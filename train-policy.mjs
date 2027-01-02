// What a planned clear does for a Night Train rule, for play-policy.mjs. `hits` are the
// spaces it takes, `type` is 2 for a power. Only what a player can see on the board counts.
import {carOf,suspects,nextStation,ticks} from './dist/nighttrain.mjs';
export function trainValue(s,hits,type,m,colorAt,view){
 const c=s.concept,g=s.goals[0],set=new Set(hits),list=[...set];
 if(g.done===g.total||view==='blind')return 0;
 const naive=view==='naive';
 if(c.id==='quiet'){
  let v=0;
  c.spots.forEach((i,k)=>{if(i>=0&&set.has(i)&&(naive||!c.quiet[k]))v+=14});
  if(naive)return v;
  // A car with somebody still waiting is worth keeping awake.
  const loud=new Set(type===2?[carOf(s.n,m.b)]:list.map(i=>carOf(s.n,i)));
  for(const k of loud)if(c.spots[k]>=0&&!set.has(c.spots[k])&&!c.quiet[k])v-=3;
  return v;
 }
 if(c.id==='points'){
  if(naive)return 0;
  const k=nextStation(c),want=Math.floor(k/(c.spots.length/2))!==c.rail;
  const up=type!==2&&list.some(i=>set.has(i+s.n)&&set.has(i+2*s.n)&&colorAt(i)===colorAt(i+s.n)&&colorAt(i)===colorAt(i+2*s.n));
  return (up===want?1:-1)*(ticks(c,k)===1?15:2);
 }
 if(c.id==='timetable'){
  const on=c.spots.filter(i=>set.has(i)).length;
  if(naive)return on*6;
  if(!c.wait)return on*9;
  return type===2?-14:type===1?7:0;
 }
 const all=suspects(s),hit=all.filter(i=>set.has(i)).length;
 if(naive)return c.spots.filter((i,k)=>!c.clue[k]&&set.has(i)).length*5;
 return !hit?0:all.length===1?24:8+10*hit/all.length+Math.min(hit,2)*3;
}
