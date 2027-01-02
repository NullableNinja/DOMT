// node plan-mill.mjs : lays out cases 5,001–6,000 and writes dist/mill-budgets.mjs.
// It decides what is on each board. Sizes, deals and moves come from calibrate-mill.mjs,
// so running this again keeps every row that has already been measured.
// FRESH=1 starts over, and only makes sense before the volume has shipped.
import './mill-preview.mjs';
import {writeFileSync,existsSync,readFileSync} from 'node:fs';
import {file,writePlans} from './mill-file.mjs';
// The catalog needs a full-length volume to grow into, even on the first run.
if(process.env.FRESH||!existsSync(file))writeFileSync(file,"export const millPlans=Array(1000).fill('millrun water-wheel - sluice 0 0 - 6 0 0 50 5 0 -');\nexport const millReady=true;\n");
const {CAMPAIGN,SHAPES,RECIPES,RECIPE_BY_ID}=await import('./dist/level-catalog.mjs');
const {makeLevel}=await import('./dist/engine.mjs');
const {millPlans}=await import('./dist/mill-budgets.mjs');
const {millCutouts,readPlan}=await import('./dist/mill-levels.mjs');
const mill=['sluice','pulp','rejects'],press=['roller','headline','lantern','plate'],mail=['address','postage','express','letters'];
const size={sluice:5,pulp:4,rejects:9,roller:6,headline:10,lantern:5,plate:7,address:6,postage:8,express:6,letters:4};
const kept=new Map(process.env.FRESH?[]:millPlans.flatMap((row,k)=>row.endsWith(' -')?[]:[[k,row]]));
const own=SHAPES.slice(-millCutouts.length).map(s=>s.id);
const whole=s=>s.n===9&&[3,4,5].every(r=>[3,4,5].every(c=>s.mask[r*9+c]));
const roomy=SHAPES.filter(s=>s.mask.filter(Boolean).length>=46&&!own.includes(s.id)).map(s=>s.id);
const steady=SHAPES.filter(s=>whole(s)&&s.mask.filter(Boolean).length>=54&&!own.includes(s.id)).map(s=>s.id);
// Jobs in rotation. Each ten-case chapter takes its seven from a moving window, so a
// job is away for weeks before it returns with a different sheet or partner.
const jobs=['news','windows','strongroom','papertrail','walls','mailrun','timeclock','creases','spotlight','meeting','foil','desks','chromatic','duplicate','teatime','expense','pods','network','late','security','frost','retrieval','seams','shredding','tapes','storm','legal','cashbox','repair','airmail','slime','double','allhands','archive','interview','finalaudit','fold','magnetic','workshop','appeal','drawers','delivery','portals','restore','payday','mixed','current','namebadges','scorch','audit','shutters','wind','press','rescue','auditwind'];
const guardians=['press','restore','storm','payday','walls','repair','current','seams','workshop','audit','wind','magnetic'];
const extras=['','seams','wind','current','restore','portals'];
const clash={cargo:['wind','current','restore','portals'],'cargo-seams':extras.slice(1),seams:['seams'],wind:['wind'],current:['current'],restore:['restore'],portals:['portals'],fold:['seams','current','restore','portals']};
// Mail rules keep the company they kept in the Mail Room.
const partners={address:extras,postage:extras,express:['','seams','wind','portals'],letters:['','seams'],roller:['','seams','portals','current'],headline:extras,lantern:['','seams','current','restore','portals'],plate:['','seams','portals','current'],
 // A lump has to roll and a reject has to climb, so neither goes where pieces travel by themselves.
 sluice:['','seams','wind','portals','current'],pulp:['','seams','current'],rejects:['','seams','current']};
// A chapter never repeats a sheet or a job, and no case repeats a sheet, job and extra from anywhere before it.
const used=new Set(CAMPAIGN.slice(0,5000).map(c=>[c.recipe,c.shape,c.extra].join('/')));
const identity=row=>row.split(' ').slice(0,3).map(x=>x==='-'?'':x).join('/');
// While the Night Train is built beside this volume, TRAIN=<its train-budgets.mjs> keeps clear of its cases too.
if(process.env.TRAIN)for(const [,row] of readFileSync(process.env.TRAIN,'utf8').matchAll(/^ '(.+)',?$/gm))used.add(identity(row));
for(const k of [...kept.keys()]){
 const [recipe,shape]=kept.get(k).split(' '),from=k-k%10;
 const twin=[...kept.keys()].some(j=>j<k&&j>=from&&kept.get(j).split(' ').slice(0,2).some((x,i)=>x===[recipe,shape][i]));
 // A volume opens on its new sheet, so that chapter cannot use it twice.
 const debut=k%50>0&&k%50<10&&shape===own[Math.floor(k/50)];
 if(twin||debut||used.has(identity(kept.get(k)))){console.log('Measure '+(5001+k)+' again');kept.delete(k)}else used.add(identity(kept.get(k)));
}
const last=new Map();
let n=20311;
const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
const shuffle=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function load(s){
 const kinds=new Set(s.obstacles.filter(Boolean).map(o=>o.type));
 return kinds.size+[s.gravity.rotates,s.portals.length,s.current.length,s.seams.length,s.patches,s.fold,s.concept,s.cargoStarts.length].filter(Boolean).length;
}
const rows=[];
let turn=0;
for(let k=0;k<1000;k++){
 const level=5001+k,slot=k%10,chapter=Math.floor(k/10),era=Math.floor(k/250),age=chapter-25*era,volume=Math.floor(k/50),debut=age===0&&era<3;
 const limit=k%50===49?5:debut?3:4;
 let rule='-',tier=0;
 if(slot===0){
  // The last quarter turns all three rules over in turn and ends on the hardest.
  rule=mill[era]||mill[(chapter+1)%3];tier=debut?0:era===3?3+(age>12):Math.min(4,1+Math.floor(age/7))}
 else if(debut&&[1,3,6].includes(slot)){rule=mill[era];tier=slot===1?0:1}
 else if(slot===6){
  // Older mill rules come round most, then the press and the mail, so nothing learned goes stale.
  const older=mill.slice(0,era),list=era===3?[...mill,...press,...mill,...mail]:[...older,...press,...older,...mail];
  rule=list[(chapter*5+era)%list.length];
  if(era===3&&rule===mill[(chapter+1)%3])rule=mill[chapter%3];
  tier=2+Math.floor(age/9);
 }
 let recipe,pool,types=[],done=false;
 const spaced=(list,gap)=>{const ok=list.filter(x=>k-(last.get(x)??-99)>gap);return ok.length?ok:list};
 if(kept.has(k)){const row=kept.get(k),[r,shape]=row.split(' ');rows.push(row);last.set(shape,k);if(rule==='-'&&slot!==9)turn++;continue}
 for(let tries=0;tries<400&&!done;tries++){
  if(k===999){recipe='restore';pool=[own[19]]}
  else if(rule!=='-'){recipe=slot===0?'millrun':slot===1?'firstdip':slot===3?'seconddip':'watermark';pool=steady}
  else if(slot===9){recipe=guardians[(chapter+Math.floor(tries/40))%guardians.length];pool=roomy}
  else{recipe=jobs[(turn+Math.floor(tries/40)*7)%jobs.length];pool=roomy}
  const spec=RECIPE_BY_ID[recipe],home=k%50===0||tries<200&&(k%50+volume)%9===0&&k<990&&own[volume];
  const shape=home?own[volume]:shuffle(spaced(pool,14))[0];
  const ban=clash[spec.feature]||[];
  let extra=rule==='-'?shuffle(extras.filter(x=>!ban.includes(x)))[0]:debut?'':shuffle(partners[rule])[0];
  if(k%50===0&&debut)extra='';
  if(used.has([recipe,shape,extra].join('/')))continue;
  // Cases already measured later in the chapter count too.
  const beside=[...rows.slice(k-slot),...Array.from({length:9-slot},(_,j)=>kept.get(k+1+j)).filter(Boolean)].map(x=>x.split(' '));
  if(beside.some(x=>x[0]===recipe||x[1]===shape))continue;
  const room=limit-(extra?1:0)-(['obstacles','collect'].includes(spec.feature)?0:1)-(rule==='-'?0:1);
  const want=rule!=='-'?0:Math.min(room,slot===9?3:slot<3?2:slot<6?3:4);
  if(want<(rule==='-'&&spec.types.length?1:0))continue;
  const kinds=[...new Set(spec.types)],from=Math.floor(rand()*(kinds.length||1));
  types=rule!=='-'?[]:[...kinds.slice(from),...kinds.slice(0,from)].slice(0,want);
  // The signature piece of the job is always on the board.
  if(types.length&&!types.includes(kinds[0]))types=[kinds[0],...types.slice(0,want-1)];
  const amount=rule!=='-'?0:slot===9?5:recipe==='rescue'?0:slot<3?6:slot<7?7:8;
  const collect=rule!=='-'||slot===9?0:slot>2&&rand()<.6?1:2;
  const colors=rule!=='-'||slot===9?5:slot===2||slot===7?6:5+(k%3===0);
  const row=[recipe,shape,extra||'-',rule,Math.min(tier,4),amount,types.join('+')||'-',rule!=='-'?size[rule]:slot===9?450:0,collect,slot===9||rule!=='-'?0:35,50,colors,0,'-'].join(' ');
  const plan=CAMPAIGN[level-1];
  CAMPAIGN[level-1]={...readPlan(row,k),moves:30};
  const s=makeLevel(level);
  if(load(s)>limit||s.shape!==shape||types.some(t=>!s.obstacles.some(o=>o?.type===t))||rule==='-'&&slot!==9&&s.goals.length>3){if(plan)CAMPAIGN[level-1]=plan;continue}
  rows.push(row);used.add([recipe,shape,extra].join('/'));last.set(shape,k);done=true;
 }
 if(!done)throw Error('No sheet for '+level);
 if(rule==='-'&&slot!==9)turn++;
}
writePlans(rows);
console.log(rows.length,'cases planned,',rows.filter(r=>!r.endsWith(' -')).length,'measured.');
