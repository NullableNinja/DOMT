import {conceptRules,isMarked,markText,markNoun,markTip} from './rulebook.mjs';
import {bossPlan} from './curriculum.mjs';
import {bigBoss} from './big-bosses.mjs';
import {countdown,bossLine,aimLine} from './boss-marks.mjs';
import {blockDamage} from './boss-aim.mjs';
import {OPENING} from './opening-bonus.mjs';
import {makeLevel,guardianClock,phaseRule,BOSSES,POWERS,POWER_RULES,COLORS,OBSTACLES,RECIPE_BY_ID,SHAPE_BY_ID} from './engine.mjs';

export const progressOf=g=>Math.min(g.total,Math.max(0,g.done||0));
export const remaining=g=>g.total-progressOf(g);
export const levelTitle=s=>s.lesson?'Training':s.lab?'Power lab':s.custom?'Board lab':'Level '+s.level;
export const scenarioName=s=>s.concept?conceptRules[s.concept.id].name:s.lesson?POWERS[s.lesson]||OBSTACLES[s.lesson].name:s.lab?'Power practice':s.boss!==null?BOSSES[s.boss].name:RECIPE_BY_ID[s.recipe]?.name||'The First Fold';
export const boardName=s=>SHAPE_BY_ID[s.shape]?.name||'Classic board';
// What an obstacle goal is called when it is all one thing. A label, then how the task counts them.
const KINDS=Object.fromEntries(`crate Crates crate|bubble Bubble_wrap sheet_of_bubble_wrap|tape Tape strip_of_tape|slime Slime blob_of_slime|laminate Laminate laminated_space|envelope Letters letter
glue Glue blob_of_glue|staple Staples staple|ink Ink_blots ink_blot|wax Wax_seals wax_seal|cocoon Cocoons cocoon|ribbon Ribbons ribbon|scorch Scorch_marks scorch_mark|foil Foil_seals foil_seal
corrugated Walls wall|frost Ice sheet_of_ice|elementseal Seals seal|press Ink_presses ink_press|shutter Shutters shutter|cache Tool_parcels tool_parcel|crease Creases crease|colorlock Locks lock|pod Seed_pods seed_pod
safe Safes safe|cabinet Cabinets cabinet|copier Copiers copier|shredder Shredders shredder|mailbox Mailboxes mailbox|archivebox Drawers drawer|desk Desks desk|vault Vaults vault|memo Memos memo|payroll Pay_stubs pay_stub
spotlight Desk_lamps desk_lamp|carbon Carbon_sheets carbon_sheet|paperwork Paperwork stack_of_paperwork|blackout Redactions redaction|lanyard Badges badge|clock Time_clocks time_clock|magnet Magnets magnet|contract Contracts contract
overtime Overtime overtime_slip|docket Dockets docket|audit Audit_notices audit_notice|receipt Receipts receipt`.split(/[|\n]/).map(x=>{const [id,...w]=x.split(' ');return [id,w.map(y=>y.replaceAll('_',' '))]}));
const many=(n,one)=>{const [head,...rest]=one.split(/ (?=of )/),h=n===1?head:/(s|x|ch|sh)$/.test(head)?head+'es':head+'s';return n+' '+[h,...rest].join(' ')};
// So many of one blocker, in words: 'three crates' is left to whoever asks.
export const manyOf=(type,n)=>KINDS[type]?many(n,KINDS[type][1]):n+' '+(n===1?'blocker':'blockers');
const goalKinds=s=>[...new Set(s.obstacles.filter(o=>o?.goal).map(o=>o.type))];
// The one kind this board asks for, or undefined. Blockers vanish as they are cleared, so a board that
// is already under way is compared with how its level starts.
let known={};
export function onlyKind(s){
 const g=s.goals.find(x=>x.kind==='obstacles');if(!g)return;
 const key=[s.level,s.variant,s.shape,s.recipe,s.bonus,g.total,s.initialMoves].join(),left=goalKinds(s);
 if(!g.done)known={key,kinds:left};
 // Every box of the opening bonus stage is a crate.
 else if(s.bonus===OPENING)known={key,kinds:left.length?left:['crate']};
 else if(known.key!==key){
  const b=makeLevel(s.level,s.variant||0),h=b.goals.find(x=>x.kind==='obstacles');
  known={key,kinds:b.shape===s.shape&&h?.total===g.total&&left.every(k=>goalKinds(b).includes(k))?goalKinds(b):[]};
 }
 const [only,...more]=new Set([...known.kinds,...left]);
 return !more.length&&known.kinds.length&&KINDS[only]?only:undefined;
}
const names={seams:'Stitches',restore:'Restore',cargo:'Parcels',unfold:'Gate',obstacles:'Obstacles'};
const SINGLE=Object.fromEntries(Object.values(KINDS).filter(([label,one])=>label.toLowerCase().startsWith(one.split(' ')[0].slice(0,3))&&!/ of /.test(one)&&label.endsWith('s')).map(([label,one])=>[label,one[0].toUpperCase()+one.slice(1)]));
// A goal's name next to a number.
export const counted=(label,n)=>n===1&&({Stitches:'Stitch',Parcels:'Parcel',Obstacles:'Obstacle',...SINGLE})[label]||label;
const plural=(n,word)=>n+' '+word+(n===1?'':word==='stitch'?'es':'s');
export function describeGoals(s){
 if(s.boss!==null)return [{kind:'boss',total:s.maxHP,done:s.maxHP-s.bossHP,label:BOSSES[s.boss].name,
  text:s.lab?'Practice on '+BOSSES[s.boss].name:'Defeat '+BOSSES[s.boss].name,detail:s.permitFiled===false?'Match beside the permit twice. Until it is filed, the boss keeps 1 HP.':'Each cleared piece deals 1 damage. '+(s.aims?'A blocked hit deals '+blockDamage(s)+' more.':'Fire power-ups for bonus damage.')}];
 return s.goals.map(g=>{
  if(g.kind==='concept'){const f=conceptRules[s.concept.id];return {...g,label:isMarked(s)?markNoun(s):f.name,text:isMarked(s)?markText(s):f.text,detail:markTip(s)||f.tip}}
  if(g.kind==='mix')return {...g,label:'Combination',text:POWERS[s.pair[0]]+' + '+POWERS[s.pair[1]],detail:'Swipe the marked powers together or tap them one at a time.'};
  if(g.kind==='fire'){
   const title=POWERS[g.power],rule=POWER_RULES[g.power];
   return {...g,label:title,text:'Make and fire a '+title,detail:rule.make+'. '+rule.rule};
  }
  const n=g.total,kind=g.kind==='obstacles'&&KINDS[onlyKind(s)];
  const text={
   color:'Collect '+n+' '+COLORS[g.c]+' pieces',
   obstacles:'Clear '+(kind?many(n,kind[1]):plural(n,'obstacle')),
   seams:'Tear '+plural(n,'stitch'),
   restore:'Restore '+plural(n,'space'),
   cargo:'Deliver '+plural(n,'parcel'),
   unfold:'Open the folded gate'
  }[g.kind]||'Clear '+n+' targets';
  const detail={
   color:'Swap neighbors to line up three or more matching pieces.',
   obstacles:kind?OBSTACLES[onlyKind(s)].rule:'Each obstacle counts once, when its last layer breaks.',
   seams:'Match on either side of a stitch to free the edge.',
   restore:'Include a green space in a match to spread the repair.',
   cargo:'Clear the path below each parcel to its marked exit. Parcels only fall.',
   unfold:'Match beside the gate twice to reveal a hidden pocket.'
  }[g.kind]||'';
  return {...g,label:kind?kind[0]:g.kind==='color'?COLORS[g.c]:names[g.kind]||'Targets',text,detail};
 });
}
export function obstacleGroups(s){
 const groups=new Map();
 for(const o of s.obstacles){
  if(!o||!o.goal&&o.type!=='permit')continue;
  const type=o.type;
  if(!groups.has(type))groups.set(type,{type,count:0,colors:new Set()});
  let group=groups.get(type);group.count++;
  if(o.color!==undefined)group.colors.add(o.color);
 }
 return [...groups.values()].map(({type,count,colors})=>({type,count,colors:[...colors],name:OBSTACLES[type].name,rule:OBSTACLES[type].rule}));
}
// What an obstacle goal still asks for, always in the same order, so that a picture never changes places.
const PLACE=Object.keys(OBSTACLES);
export const kindsLeft=s=>obstacleGroups(s).filter(g=>g.type!=='permit').sort((a,b)=>PLACE.indexOf(a.type)-PLACE.indexOf(b.type));
export function attackText(s){
 if(s.boss===null)return '';
 if(s.bossHP<=0)return 'Guardian defeated';
 if(s.status==='lost')return 'Out of moves';
 const {remaining:n}=guardianClock(s);
 if(s.aims)return countdown(s,n);
 const boss=BOSSES[s.boss];
 const {hazard:own,late}=bossPlan(s.boss,s.finale,s.tactic),base=OBSTACLES[own].name;
 const hazard=boss.rival?'Red tape':base+(boss.kind===2?' + recolor':s.phase!==2||late===own?'':' + '+({frost:'frost',glue:'glue'}[late]||OBSTACLES[late].name.toLowerCase()));
 return (s.phase===2?'Phase 2 · ':'')+hazard+' in '+plural(n,'move')+'.';
}
export function previews(s){
 const a=[];
 if(s.permitFiled===false)a.push('File your permit to win. '+s.obstacles.find(o=>o?.type==='permit')?.hp+' hits left.');
 if(s.lab)a.push('You have unlimited tools. Your journey is safe.');
 if(!s.lab&&s.boss!==null&&s.status==='playing'){
  if(s.aims)a.push(bossLine(s)+' '+aimLine(s),bigBoss(s)?s.phase===2&&phaseRule(s):s.phase===2?'Strikes come every 2 moves now.':'At half health strikes come every 2 moves. '+phaseRule(s));
  else if(s.phase===2)a.push(attackText(s)+' Strikes repeat every 2 moves.');
  else a.push(attackText(s)+' At half health, attacks speed up to every 2 moves. '+phaseRule(s));
 }
 if(s.gravity?.rotates)a.push('Pieces fall '+s.gravity.dir+'. Gravity turns in '+plural(3-s.turn%3,'move')+'.');
 if(s.portals?.length)a.push('Numbered foldgates send pieces to an empty matching exit.');
 if(s.current?.length)a.push('The marked strip shifts one space after every move.');
 if(s.obstacles.some(o=>o?.type==='pod'))a.push('Some mail is still in seed pods. Break them to release the parcels.');
 if(s.obstacles.some(o=>o?.type==='press'||o?.type==='scorch')&&s.boss===null)a.push('New ink or scorch marks with a dotted corner are optional.');
 if(s.obstacles.some(o=>o?.type==='foil'||o?.type==='vault'))a.push('Line up four pieces to make a rocket for power-only targets.');
 if(s.seams?.some(e=>e.hp>0)&&s.boss!==null)a.push('Match beside a stitched edge to open it for swaps.');
 return a.filter(Boolean);
}
