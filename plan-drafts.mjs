// node plan-drafts.mjs : lays out cases 6,001–7,000 and writes dist/draft-budgets.mjs.
// It decides what is on each board. Sizes, deals and moves come from calibrate-drafts.mjs,
// so running this again keeps every row that has already been measured.
// RULES=1 lays out only the boards with this volume’s own two rules, and leaves the other 879 alone.
// AGAIN=6712,6754 lays those out again as well.
// FRESH=1 starts over, and only makes sense before the volume has shipped.
// Old rules stay inside castOf(level): six for every twenty levels, so nothing piles up.
import './drafts-preview.mjs';
import {writeFileSync,existsSync} from 'node:fs';
import {file,writePlans} from './drafts-file.mjs';
// The catalog needs a full-length volume to grow into, even on the first run.
if(process.env.FRESH||!existsSync(file))writeFileSync(file,"export const draftPlans=Array(1000).fill('firsttry lighthouse - tracing 0 0 - 1 0 0 50 5 0 -');\nexport const draftsReady=true;\n");
const {CAMPAIGN,SHAPES,RECIPES,RECIPE_BY_ID}=await import('./dist/level-catalog.mjs');
const {makeLevel}=await import('./dist/engine.mjs');
const {castOf}=await import('./dist/arrivals.mjs');
const {draftPlans}=await import('./dist/draft-budgets.mjs');
const {draftCutouts,readPlan}=await import('./dist/draft-levels.mjs');
const size={tracing:3,behind:5,sluice:5,pulp:4,rejects:9,quiet:8,points:6,timetable:20,tunnel:4,roller:6,headline:10,lantern:5,plate:7,address:6,postage:8,express:6,letters:4};
const again=(process.env.AGAIN||'').split(',').map(x=>x-6001);
const kept=new Map(process.env.FRESH?[]:draftPlans.flatMap((row,k)=>again.includes(k)||row.endsWith(' -')&&!(process.env.RULES&&!['tracing','behind'].includes(row.split(' ')[3]))?[]:[[k,row]]));
const own=SHAPES.slice(-draftCutouts.length).map(s=>s.id);
const whole=s=>s.n===9&&[3,4,5].every(r=>[3,4,5].every(c=>s.mask[r*9+c]));
const filled=s=>s.mask.filter(Boolean).length;
const roomy=SHAPES.filter(s=>filled(s)>=46&&!own.includes(s.id)).map(s=>s.id);
const steady=SHAPES.filter(s=>whole(s)&&filled(s)>=54&&!own.includes(s.id)).map(s=>s.id);
// What a board can be made of besides obstacles, and the job that brings it.
const terrain=['seams','cargo','current','restore','portals','wind'];
const jobs=RECIPES.filter(r=>r.types.length&&!r.id.startsWith('only-')&&!r.id.startsWith('s-')&&!['droplets','blot','packing','seal','press','fold','delivery'].includes(r.id));
const solo=RECIPES.filter(r=>r.id.startsWith('only-'));
const guardians=['press','restore','storm','payday','walls','repair','current','seams','workshop','audit','wind','magnetic'];
const clash={cargo:['wind','current','restore','portals'],'cargo-seams':terrain,seams:['seams','cargo'],wind:['wind','cargo'],current:['current','cargo'],restore:['restore','cargo'],portals:['portals','cargo'],fold:terrain};
// Rules keep the company they kept in their own volume.
const partners={address:terrain,postage:terrain,express:['seams','wind','portals'],letters:['seams'],roller:['seams','portals','current'],headline:terrain,lantern:['seams','current','restore','portals'],plate:['seams','portals','current'],
 quiet:['seams','current'],points:['seams'],timetable:['seams','current'],tunnel:['seams'],sluice:['seams','wind','portals','current'],pulp:['seams','current'],rejects:['seams','current'],
 tracing:['seams','portals','current','restore'],behind:['seams','portals']};
// Two older rules keep each volume of fifty company, and each comes back after a long time.
const older=['sluice','points','headline','postage','rejects','quiet','lantern','address','pulp','timetable','roller','express','tunnel','plate','letters'];
const used=new Set(CAMPAIGN.slice(0,6000).map(c=>[c.recipe,c.shape,c.extra].join('/')));
const identity=row=>row.split(' ').slice(0,3).map(x=>x==='-'?'':x).join('/');
for(const row of kept.values()){if(used.has(identity(row)))throw Error('Repeated '+row);used.add(identity(row))}
// Boards with an idea of their own, and the sheets that make it work. See draftroom.mjs. Sheets with two halves have a
// wall down the middle, and towers are high shelves. On a narrow one columns come easily and rows do not.
const halves=['bow-tie','staff-lift','double-page','bridge','cloakroom','headphones'],narrow=['long-bookmark','tall-stacks','paper-bug','staff-lift'];
const sheets={tracing:{5:narrow,6:halves,14:narrow,15:halves},behind:{5:['punch-card','tall-stacks','power-plug','empty-coat','toast-rack','paw-print'],7:halves}};
// In turn: what each chapter's rule board is about, from Pip's drafts on.
const ideas=[{tracing:[5,2,6,8,7,3]},{tracing:[15,14,16,13,17,12,18]},{behind:[5,2,6,8,7,9]},{tracing:[17,14,18,15,13,16],behind:[8,5,9,6,3,7]}];
// One board in every fifty that somebody would tell a friend about: an idea on the sheet it belongs to.
// The names are for us. docs/seventh-thousand.md says what is special about each.
export const tales={6041:['punch-card','The Wild Card'],6081:['tall-stacks','The Skyscraper'],6121:['bean-sprout','The Magic Bean'],6181:['headphones','Left Ear, Right Ear'],6211:['paper-gavel','Order, Order, Order'],
 6281:['airmail-wing','Ready for Takeoff'],6311:['open-notebook','Pip’s Exhibition'],6371:['ferry-ticket','Last Ferry to the Moon'],6421:['covered-cup','What Is Under the Cup'],6481:['left-sock','Pip’s Sock Drawer'],
 6511:['toast-rack','Notes on Toast'],6571:['garden-gate','The Paper Round'],6621:['drying-rack','Three on a Peg'],6661:['paw-print','High Five'],6731:['empty-coat','Both Sleeves'],
 6771:['power-plug','High Voltage'],6821:['headphones','Stereo'],6871:['front-page','Stop Press'],6921:['wooden-type','Any Letter You Like'],6971:['double-page','Ping-Pong']};
const last=new Map(),lastJob=new Map();
let n=40093;
const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
const shuffle=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function load(s){
 const kinds=new Set(s.obstacles.filter(Boolean).map(o=>o.type));
 return kinds.size+[s.gravity.rotates,s.portals.length,s.current.length,s.seams.length,s.patches,s.fold,s.concept,s.cargoStarts.length].filter(Boolean).length;
}
const rows=[];let before='';
for(let k=0;k<1000;k++){
 const level=6001+k,slot=k%10,chapter=Math.floor(k/10),era=Math.floor(k/250),age=chapter-25*era,volume=Math.floor(k/50),debut=age===0&&era<3;
 const limit=k%50===49?4:3;
 let rule='-',tier=0;
 // Era 2 is the second form of Tracing paper: Pip has been there first (tier 10 and up).
 // The last quarter turns both rules over in turn.
 const behind=era===2||era===3&&chapter%2===1;
 if(slot===0){
  rule=behind?'behind':'tracing';
  const list=ideas[era][rule];
  tier=debut?[0,10,0][era]:k%50===0?0:list[(era===3?Math.floor(age/2):age-1-Math.floor(age/5))%list.length];
 }else if(debut&&era!==1&&[1,3,6].includes(slot)){rule=era?'behind':'tracing';tier=slot===1&&!era?0:1}
 else if(slot===6){
  if(era&&chapter%5===2){rule=era===1||!behind&&era===3?'tracing':era===3?'behind':'tracing';tier=rule==='behind'?2:[16,18].includes(ideas[era].tracing?.[(age-Math.floor((age+1)/5))%7])?13:11}
  else{rule=older[(volume*2+chapter%2)%older.length];tier=2+Math.floor(age/9)}
 }
 // A chapter that shows a new sheet keeps to pages and notes that fit any sheet.
 if(k%50===0&&!debut)tier=rule==='behind'?3:era?4:volume%2+2;
 const cast=castOf(level),ground=cast.filter(r=>terrain.includes(r)),things=cast.filter(r=>!terrain.includes(r)&&r!=='flap');
 if(kept.has(k)){const row=kept.get(k),[r,shape]=row.split(' ');rows.push(row);last.set(shape,k);lastJob.set(r,k);continue}
 let done=false;
 const spaced=(list,seen,far)=>{const ok=list.filter(x=>k-(seen.get(x)??-999)>far);return ok.length?ok:list};
 for(let tries=0;tries<900&&!done;tries++){
  let recipe,pool=roomy;
  if(rule!=='-'){recipe=slot===0?'firsttry':slot===1?'warmup':slot===3?'secondtry':'faircopy';pool=sheets[rule]?.[tier]||steady;
   // These few sheets come back under another name.
   if(sheets[rule]?.[tier]||tales[level])recipe=['firsttry','warmup','secondtry','faircopy'][tries%4]}
  else if(slot===9)recipe=guardians[(chapter+Math.floor(tries/60))%guardians.length];
  else{
   // A job fits when the cast has something it is known for, and its ground.
   const suits=(tries<600?jobs:[...jobs,...solo]).filter(r=>r.types.some(t=>things.includes(t))&&(['obstacles','spread'].includes(r.feature)||r.feature.split('-').every(f=>ground.includes(f))));
   recipe=shuffle(spaced(suits.map(r=>r.id),lastJob,tries<300?24:tries<600?9:0))[0];
  }
  if(!recipe)continue;
  const spec=RECIPE_BY_ID[recipe],home=k%50===0||tries<200&&(k%50+volume)%9===0&&k<990&&own[volume];
  const shape=tales[level]?tales[level][0]:home&&!sheets[rule]?.[tier]?own[volume]:shuffle(spaced(pool,last,14))[0],ban=clash[spec.feature]||[];
  const choice=['',...ground.filter(x=>x!=='cargo'&&!ban.includes(x)&&(rule==='-'||partners[rule].includes(x)))];
  const extra=debut||tales[level]?'':shuffle(slot===9?['',...terrain.filter(x=>x!=='cargo'&&!ban.includes(x)&&ground.includes(x))]:choice)[0];
  if(used.has([recipe,shape,extra].join('/')))continue;
  const beside=[...rows.slice(k-slot),...Array.from({length:9-slot},(_,j)=>kept.get(k+1+j)).filter(Boolean)].map(x=>x.split(' '));
  // The sheet of a tale is kept free for it.
  if([1,2,3,4,5,6,7,8,9].some(d=>!tales[level]&&Math.floor((k+d)/10)===chapter&&tales[level+d]?.[0]===shape))continue;
  if(beside.some(x=>x[0]===recipe||x[1]===shape))continue;
  // And no job comes back within five levels, across chapters too.
  if([1,2,3,4].some(d=>rows[k-d]?.split(' ')[0]===recipe||(kept.get(k+d)||'').split(' ')[0]===recipe))continue;
  const room=limit-(extra?1:0)-(['obstacles','collect'].includes(spec.feature)?0:1)-(rule==='-'?0:1);
  const want=rule!=='-'?0:Math.min(room,slot<3?1+(k%3===0):slot===9?2:2+(slot>6));
  if(want<(rule==='-'?1:0))continue;
  // First what the job is known for, then whoever else is in the cast.
  const known=shuffle([...new Set(spec.types)].filter(t=>things.includes(t))),others=shuffle(things.filter(t=>!known.includes(t)));
  const types=rule!=='-'?[]:[...known,...others].slice(0,want);
  if(rule==='-'&&!types.length)continue;
  const amount=rule!=='-'?0:slot===9?5:recipe==='rescue'?0:slot<3?6:slot<7?7:8;
  const collect=rule!=='-'||slot===9?0:k%7===3?0:slot>2&&rand()<.6?1:2;
   const colors=rule!=='-'||slot===9?5:slot===2||slot===7?6:5+(k%3===0);
  const row=[recipe,shape,extra||'-',rule,tier,amount,types.join('+')||'-',rule!=='-'?size[rule]:slot===9?450:0,collect,slot===9||rule!=='-'?0:35,50,colors,0,'-'].join(' ');
  CAMPAIGN[level-1]={...readPlan(row,k),moves:30};
  // Some mail routes need a stretch of board that this sheet has cut away.
  let s;try{s=makeLevel(level)}catch{continue}
  const kinds=new Set(s.obstacles.filter(Boolean).map(o=>o.type));
  if(load(s)>limit||s.shape!==shape||types.some(t=>!kinds.has(t))||rule==='-'&&slot!==9&&s.goals.length>3)continue;
  // Nothing outside the cast, apart from what a boss brings along.
  if(slot!==9&&[...kinds].some(t=>!cast.includes(t)))continue;
  const mix=s.boss!==null?'boss':s.goals.map(g=>g.kind).sort().join();
  if(mix===before&&tries<500)continue;
  before=mix;rows.push(row);used.add([recipe,shape,extra].join('/'));last.set(shape,k);lastJob.set(recipe,k);done=true;
 }
 if(!done)throw Error('No sheet for '+level+' cast '+cast);
}
writePlans(rows);
console.log(rows.length,'cases planned,',rows.filter(r=>!r.endsWith(' -')).length,'measured.');
