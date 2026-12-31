import {guardianClock,phaseRule,BOSSES,COLORS,OBSTACLES,RECIPE_BY_ID,SHAPE_BY_ID} from './engine.mjs';

export const progressOf=g=>Math.min(g.total,Math.max(0,g.done||0));
export const remaining=g=>g.total-progressOf(g);
export const levelTitle=s=>s.lab?'Power lab':s.custom?'Board lab':'Level '+s.level;
export const scenarioName=s=>s.lab?'Power practice':s.finale?'Emberfold’s return':s.boss!==null?BOSSES[s.boss].name:RECIPE_BY_ID[s.recipe]?.name||'The First Fold';
export const boardName=s=>SHAPE_BY_ID[s.shape]?.name||'Classic board';
const names={seams:'Stitches',restore:'Restore',cargo:'Parcels',unfold:'Gate',obstacles:'Obstacles'};
const plural=(n,word)=>n+' '+word+(n===1?'':word==='stitch'?'es':'s');
export function describeGoals(s){
 if(s.boss!==null)return [{kind:'boss',total:s.maxHP,done:s.maxHP-s.bossHP,label:BOSSES[s.boss].name,
  text:s.lab?'Practice on '+BOSSES[s.boss].name:'Defeat '+BOSSES[s.boss].name+(s.finale?' again':''),detail:'Each cleared piece deals 1 damage. Fire power-ups for bonus damage.'}];
 return s.goals.map(g=>{
  const n=g.total;
  const text={
   color:'Collect '+n+' '+COLORS[g.c]+' pieces',
   obstacles:'Clear '+plural(n,'obstacle'),
   seams:'Tear '+plural(n,'stitch'),
   restore:'Restore '+plural(n,'space'),
   cargo:'Deliver '+plural(n,'parcel'),
   unfold:'Open the folded gate'
  }[g.kind]||'Clear '+n+' targets';
  const detail={
   color:'Swap neighbors to line up three or more matching pieces.',
   obstacles:'Each obstacle counts once, when its last layer breaks.',
   seams:'Match on either side of a stitch to free the edge.',
   restore:'Include a green space in a match to spread the repair.',
   cargo:'Clear the path below each parcel to its marked exit. Parcels only fall.',
   unfold:'Match beside the gate twice to reveal a hidden pocket.'
  }[g.kind]||'';
  return {...g,label:g.kind==='color'?COLORS[g.c]:names[g.kind]||'Targets',text,detail};
 });
}
export function obstacleGroups(s){
 const groups=new Map();
 for(const o of s.obstacles){
  if(!o||!o.goal)continue;
  const type=o.type;
  if(!groups.has(type))groups.set(type,{type,count:0,colors:new Set()});
  let group=groups.get(type);group.count++;
  if(o.color!==undefined)group.colors.add(o.color);
 }
 return [...groups.values()].map(({type,count,colors})=>({type,count,colors:[...colors],name:OBSTACLES[type].name,rule:OBSTACLES[type].rule}));
}
const hazards=['Scorch','Crates','Ink and recolor','Glue','Ribbons'];
const fierceHazards=['Scorch','Crates','Ink and recolor','Glue and frost','Ribbons and glue'];
export function attackText(s){
 if(s.boss===null)return '';
 if(s.bossHP<=0)return 'Guardian defeated';
 if(s.status==='lost')return 'Out of moves';
 const {remaining:n}=guardianClock(s);
 const hazard=s.phase===2?(s.finale?'Fire and frost':fierceHazards[s.boss]):hazards[s.boss];
 return (s.phase===2?'Phase 2 · ':'')+hazard+' in '+plural(n,'move')+'.';
}
export function previews(s){
 const a=[];
 if(s.lab)a.push('You have unlimited tools. Your journey is safe.');
 if(!s.lab&&s.boss!==null&&s.status==='playing'){
  if(s.phase===2)a.push(attackText(s)+' Strikes repeat every 2 moves.');
  else a.push(attackText(s)+' At half health, attacks speed up to every 2 moves. '+phaseRule(s));
 }
 if(s.gravity?.rotates)a.push('Pieces fall '+s.gravity.dir+'. Gravity turns in '+plural(3-s.turn%3,'move')+'.');
 if(s.portals?.length)a.push('Numbered foldgates send pieces to an empty matching exit.');
 if(s.current?.length)a.push('The marked strip shifts one space after every move.');
 if(s.obstacles.some(o=>o?.type==='pod'))a.push('Some mail is still in seed pods. Break them to release the parcels.');
 if(s.obstacles.some(o=>o?.type==='press'||o?.type==='scorch')&&s.boss===null)a.push('New ink or scorch marks with a dotted corner are optional.');
 if(s.obstacles.some(o=>o?.type==='foil'))a.push('Line up four pieces to make a rocket for the foil seals.');
 if(s.seams?.some(e=>e.hp>0)&&s.boss!==null)a.push('Match beside a stitched edge to open it for swaps.');
 return a;
}
