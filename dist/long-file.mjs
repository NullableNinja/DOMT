import {onVolume} from './volumes.mjs';
import {funDeal} from './fun-file.mjs';
// The measured deals come with the long file's own volume.
let longBudgets=()=>{throw new Error('The long file has not arrived yet.')};
onVolume(v=>{if(v.rules?.longBudgets)longBudgets=v.rules.longBudgets});
// The long file plans cases 3,001–10,000 a chapter at a time from familiar rules.
// Each chapter runs as a wave: a gentle start, a build, a short rest, a climb and a boss.
// One climb in five ends with a hard file.
export const LONG_START=3001,LONG_END=10000;
// Silhouettes cut for the long file, in the same notation as the earlier die-cuts.
export const silhouettes=[
 ['Tape dispenser','57a7n9999','The reel sits over a heavy base.'],
 ['Desk fan','579f97579','A round cage balances on a wide foot.'],
 ['Long stapler','jnv9wv999','The jaw opens at one corner.'],
 ['Folded dart','tln9wokmu','One long wing crosses the whole sheet.'],
 ['Gum wrapper','c9977799c','Twisted ends pinch a flat middle.'],
 ['Office plant','dd9957777','Two leaves lean away from the pot.'],
 ['Swivel chair','77795799e','A tall back rolls on two wheels.'],
 ['Thumbtack','779975333','A wide head ends in a sharp point.'],
 ['Lost kite','3579975yy','Loose tails hang below the kite.'],
 ['Snow globe','579997599','A round dome rests on a wide stand.'],
 ['Gift ribbon','pd9aa9a99','A loose bow sits on top of the box.'],
 ['Paper boat','3557c9975','The sail leans over a shallow hull.'],
 ['Paper hat','35799999c','The brim curls up at both corners.'],
 ['Cat door','779999iii','A side flap opens at the bottom.'],
 ['Window seat','9ii999ooo','A window sits above a step to one side.'],
 ['Zigzag file','nnwwnnwwn','The edge folds back and forth.'],
 ['Long corridor','999lll999','A hall joins two rooms along one wall.'],
 ['Broken stamp','vw9v9w9vw','Small bites are missing from both edges.'],
 ['Two lamps','dd9777bbb','Twin shades share a pair of stands.'],
 ['Toaster slot','9999c9999','A wide slot nearly splits the sheet.'],
 ['Empty frame','99bbb9999','Hang a few matches around the missing picture.'],
 ['Short ladder','b9b9b9b9b','Four wide rungs cross three rails.'],
 ['Coat hanger','335799975','A narrow hook widens to broad shoulders.'],
 ['Paper crane','cde799753','Open wings fold into a narrow tail.'],
 ['Corner office','jjjj99999','The best desk has a wall on two sides.']
];
// Every chapter draws from different drawers, so a scenario rests for about 40 cases.
const drawers=[
 ['walls','slime','windows','cashbox','payday','meeting','teatime'],
 ['fold','shutters','expense','double','legal','tapes','repair'],
 ['wind','current','portals','magnetic','spotlight','network','interview'],
 ['delivery','pods','rescue','airmail'],
 ['chromatic','workshop','audit','timeclock','retrieval','drawers'],
 ['restore','creases','seams','news','namebadges','allhands'],
 ['archive','press','frost','papertrail','shredding','appeal'],
 ['scorch','foil','duplicate','mailrun','strongroom','desks'],
 ['mixed','storm','security','finalaudit','auditwind','late']
];
const rests=['droplets','thread','seal','post','first','blot','unlock','packing'];
const fastenerRules=['clips','ticket','blot','pin'];
// One row for each kind of second phase. All keep an open floor for the fight.
const reviews=[
 ['first','portals','magnetic','meeting','workshop'],
 ['seams','restore','payday','walls','audit'],
 ['wind','storm','cashbox','expense','teatime'],
 ['current','repair','spotlight','slime','interview'],
 ['press','papertrail','network','legal','mailrun']
];
const terrain=['wind','current','portals','seams','restore',''];
const toys=['row','plane','kite','bomb','col','stamp','fan','prism','crane'];
// Mailboxes and copiers clear half the board on their own. Pods take a while.
const load={mailrun:3,duplicate:3,audit:1,pods:-1};
const split=['shelves','quadrants','staff-lift','crown'];
// A board never asks for more than four rules at once, obstacles and terrain together.
const RULES=4;
const spill={foil:['slime'],workshop:['slime'],storm:['ink'],archive:['elementseal']};
export function rulesOn({recipe,extra,kinds,fastener},recipes){
 const {types,feature}=recipes[recipe],cargo=feature==='cargo-seams'?['cargo','seams']:[feature];
 return new Set([...types.slice(0,kinds),...spill[recipe]||[],...cargo,extra,fastener].filter(x=>x&&x!=='obstacles'&&x!=='collect')).size;
}
const rest=c=>4+c%3;
const review=c=>{const n=c+(LONG_START-1)/10;return reviews[n%5][Math.floor(n/5)%5]};
function roll(a,b){
 let x=(Math.imul(a,0x85ebca6b)+Math.imul(b,0x165667b1))>>>0;
 x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0;
}
export function longPlanner(shapes,recipes,page){
 // Later chapters may add layouts to the catalog. Keep this hand fixed.
 const sheets=shapes.filter(s=>s.mask.filter(Boolean).length>=47),hands=sheets.length/10;
 const middle=s=>s.n===9&&[30,31,32,39,40,41,48,49,50].every(i=>s.mask[i]);
 const memo=new Map();
 // Deal the whole run once, always choosing the scenario that has rested longest.
 // The next two bosses are reserved first so a neighbor never gives them away.
 let schedule;
 function deal(){
  const last={},seen=(id,at)=>last[id]=at,queue=[];
  seen(review(0),9);
  const freshest=(list,c)=>list.filter(id=>id!==review(c+1)&&id!==review(c)).reduce((a,b)=>(last[b]??-1e4+list.indexOf(b))<(last[a]??-1e4+list.indexOf(a))?b:a);
  for(let c=0;c<(LONG_END-LONG_START+1)/10;c++){
   const jobs=Array(10),pause=rest(c);
   seen(jobs[9]=review(c),c*10+9);
   jobs[pause]=c%2?freshest(rests,c):'benefits';
   if(c%2)seen(jobs[pause],c*10+pause);
   // One of the nine drawers sits out each time. Nothing repeats inside a chapter.
   const skip=1+c%8,open=[0,1,2,3,4,5,6,7,8].filter(d=>d!==skip);
   const stride=1+Math.floor(c/7)%6;
   let k=c;
   for(let slot=0;slot<9;slot++)if(slot!==pause){
    const id=jobs[slot]=freshest(drawers[slot?open[1+k%7]:0],c);
    seen(id,c*10+slot);if(slot)k+=stride;
   }
   queue.push(jobs);
  }
  return queue;
 }
 function chapter(c){
  const jobs=(schedule??=deal())[c],tour=Math.floor(c/hands),era=Math.floor(c/100),pause=rest(c);
  // Ten stacks turn at different speeds. A silhouette stays away for 100 cases.
  const hand=Array.from({length:10},(_,k)=>sheets[k*hands+(c+tour*(k%5))%hands]);
  const plan=[];
  const fits=(slot,shape)=>jobs[slot]!=='benefits'||middle(shape);
  const order=[pause,...jobs.keys()].filter((slot,i,a)=>a.indexOf(slot)===i);
  for(const slot of order){
   let k=(slot+tour*3+c)%hand.length;
   while(!fits(slot,hand[k]))k=(k+1)%hand.length;
   plan[slot]=hand.splice(k,1)[0];
  }
  let before=[];
  return jobs.map((id,slot)=>{
   const level=LONG_START+c*10+slot,spec=recipes[id],shape=plan[slot],{feature}=spec,boss=slot===9;
   const hard=slot===8&&c%5===2;
   const cargo=feature.startsWith('cargo'),quiet=slot===0||slot===pause&&id!=='benefits';
   const choices=quiet||feature==='cargo-seams'?['']:cargo?['','seams']:terrain.filter(f=>f!==feature&&
    (f!=='restore'||!split.includes(shape.id)&&!boss)&&
    (!['fold','portals','current'].includes(feature)||!['portals','current'].includes(f)));
   const turn=roll(level,7),rules=choices.map((_,k)=>choices[(turn+k)%choices.length]);
   const extra=rules.find(f=>!f||!before.includes(f))??'';
   before=[feature,extra];
   const narrow=shape.mask.filter(Boolean).length<54;
   const colors=slot<1||slot===pause||boss||cargo||narrow||extra==='restore'||feature==='restore'||turn%4===0?5:6;
   const amount=!spec.types.length?0:Math.max(spec.types.length,(slot===pause||cargo?4:boss?5:6+Math.floor(slot/4)+Number(era>2)+Number(hard))+(load[id]||0));
   const sheet=page(id,shape.id,24+Math.floor(slot/2),amount,colors,extra);
   if(rulesOn(sheet,recipes)>RULES)sheet.extra='';
   for(let kinds=spec.types.length-1;rulesOn(sheet,recipes)>RULES;kinds--)sheet.kinds=kinds;
   sheet.part=hard?'hard':slot===pause?'rest':['opener','build','build','build','build','build','build','build','peak','boss'][slot];
   sheet.collection=slot===0||slot===pause?18+Math.floor(era/2):26+Math.floor(slot/2)+Math.floor(era/2)+(hard?4:0);
   // Many obstacle pages add a collection, so one lucky blast cannot finish the job.
   sheet.collectFoil=id==='foil'||feature==='obstacles'&&slot>0&&slot!==pause&&!boss&&!['seams','restore'].includes(extra)&&turn%3>0;
   if(id==='benefits')sheet.fastener=fastenerRules[(c>>1)%4];
   else if(boss)sheet.bossHP=level===LONG_END?480:360+era*14+turn%21+(level%100?0:25);
   else if(['foil','strongroom','security','mixed'].includes(id))sheet.giftPower='crane';
   else if((slot===3||slot===7||slot===pause)&&!['mailrun','duplicate'].includes(id))sheet.giftPower=toys[(c+slot)%toys.length];
   const deal=longBudgets(level);
   // A page without a measured deal stays a plan. Play keeps the older board until then.
   return Object.assign(sheet,deal,deal&&funDeal(level),{tuned:!!deal});
  });
 }
 return level=>{
  if(level<LONG_START||level>LONG_END)return null;
  const c=Math.floor((level-LONG_START)/10);
  if(!memo.has(c)){if(memo.size>20)memo.clear();memo.set(c,chapter(c))}
  return memo.get(c)[(level-LONG_START)%10];
 };
}
