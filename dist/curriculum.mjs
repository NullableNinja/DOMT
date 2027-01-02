// The learning curve for levels 1–1,000: what a player meets, when, and how boards mix it.
// Change the tables below to move a rule, then run tune-curve.mjs and curve-test.mjs.
import {BOSSES} from './office.mjs';
import {budgets} from './curriculum-budgets.mjs';

export const LAST=1000;
// One new board rule at a time, easiest and most satisfying first. A rule is an
// obstacle id, or one of cargo, seams, current, restore, portals and wind.
export const introductions=[
 // Learn by breaking things. Five rules by level 40.
 [4,'crate'],[12,'bubble'],[18,'mailbox'],[24,'tape'],[33,'slime'],
 // Twelve by level 100.
 [42,'cargo'],[51,'safe'],[58,'seams'],[66,'copier'],[74,'ink'],[82,'cache'],[92,'frost'],
 // Twenty-two by level 300, in time for the CEO's wind and frost.
 [112,'flap'],[132,'spotlight'],[152,'current'],[172,'foil'],[192,'cabinet'],
 [212,'restore'],[234,'memo'],[252,'portals'],[272,'ribbon'],[292,'wind'],
 // About one every 22 levels from here. Plain breakables first.
 [314,'envelope'],[334,'payroll'],[354,'corrugated'],[374,'pod'],[394,'glue'],
 [414,'carbon'],[434,'laminate'],[454,'paperwork'],[474,'lanyard'],[494,'press'],
 // Rules with a direction, a timer or a twist.
 [513,'archivebox'],[534,'desk'],[554,'staple'],[574,'elementseal'],[594,'scorch'],
 [614,'wax'],[634,'cocoon'],[653,'contract'],[674,'shutter'],[694,'vault'],
 [713,'shredder'],[734,'crease'],[754,'clock'],[774,'docket'],[794,'blackout'],
 // The ones that need a second look.
 [814,'colorlock'],[842,'receipt'],[872,'overtime'],[903,'magnet'],[933,'audit']
];
// Folds are ideas too, so each gets a level without a new rule.
export const foldLevels={book:5,tear:15,accordion:29,fusion:55,copy:78};
// The table before the curve was spread out. Players keep what it already gave them.
const firstFolds={book:5,copy:12,accordion:16,tear:19,fusion:24};
// A kept fold is stored in save.seen as fold-<id>. fold-book also marks a save as checked.
export function keepFolds(save){
 const seen=save.seen??={};
 if(seen['fold-book'])return;
 seen['fold-book']=true;
 for(const [id,level] of Object.entries(firstFolds))if(save.highest>=level)seen['fold-'+id]=true;
}
export function foldOpen(id,level,seen){
 return level>=(seen?.['fold-'+id]?Math.min(firstFolds[id],foldLevels[id]):foldLevels[id]??5);
}
// How far a player has come with a fold, kept in save.seen: fold-<id>-met once its card has been
// played past, -used once it has been folded, -skip once its guide was turned down.
export const FOLD_MARKS=['met','used','skip'];
export const foldMark=(seen,id,mark)=>!!seen?.['fold-'+id+'-'+mark];
export const markFold=(save,id,mark)=>{(save.seen??={})['fold-'+id+'-'+mark]=true};
// Boards saved before these marks existed still say which fold was used on them.
export function rememberFolds(save){
 for(const b of Object.values(save))if(b?.foldUsed===true&&Object.hasOwn(foldLevels,b.foldKind))markFold(save,b.foldKind,'used');
}
export const newFold=(level,seen)=>Object.keys(foldLevels).find(id=>foldLevels[id]===level&&!foldMark(seen,id,'met')&&(id==='book'||!seen?.['fold-'+id]));
// The sixth piece and the fancier gift powers have their own quiet levels.
export const AIR=37;
const firstGifts={9:'col',21:'kite',31:'fan',44:'stamp',63:'crane'};
export {firstGifts as giftLevels};
const limit=level=>level<=40?2:level<=100?3:4;
const showpiece=level=>level>100&&level%50===48;
// One hard file per fifty levels, with a breather right after it.
const hardFile=level=>level>100&&level%50===26;

// A board for each obstacle on its own. Older recipes cover the others.
const soloBoards=[
 ['bubble','Pop Quiz','Match on the bubble wrap. Each pop hits the spaces next door.'],
 ['mailbox','Tube Station','Match beside a mailbox to send a rocket along its row.'],
 ['tape','Sticky Situation','Match beside the tape to free the piece underneath.'],
 ['safe','Loose Change','Crack a safe to earn an extra move.'],
 ['copier','Copy That','Hit a copier twice and two planes fly out.'],
 ['cache','Surprise Package','Two hits open each parcel. There is a power inside.'],
 ['frost','Cold Desk','Match on the frozen pieces twice to thaw them.'],
 ['spotlight','Lights Up','Match on a lamp to leave a Paper Popper.'],
 ['cabinet','Top Drawer','Matches open one drawer. Powers open two.'],
 ['memo','Note to Self','Match on a memo to gain a move.'],
 ['ribbon','All Tied Up','Match on or beside each ribbon three times.'],
 ['envelope','Open Mail','Match beside each letter twice.'],
 ['payroll','Small Bonus','Match on the pay stubs for 500 points each.'],
 ['corrugated','Thick Walls','Three hits bring down each wall.'],
 ['pod','Little Sprouts','Open the pods and drop their parcels at the exit.'],
 ['glue','Stuck Fast','Match on the glue to free a piece.'],
 ['carbon','Smudged Fingers','Match twice and the carbon prints more of that color.'],
 ['laminate','Shiny Side Up','Match on the laminate twice.'],
 ['paperwork','Clean Sweep','File the paperwork to wipe the ink from its row.'],
 ['lanyard','Badge Check','Match on or beside each badge twice.'],
 ['press','Hot Off the Press','Stop the press before it stamps more ink.'],
 ['archivebox','Side Door','Hit the side drawers from the left or right.'],
 ['desk','Top and Bottom','Hit the desks from above or below.'],
 ['staple','Staple Diet','Match twice on the staples.'],
 ['elementseal','Seal the Deal','Match the marked color beside its seal.'],
 ['scorch','Warm Paper','Put out the scorch marks before they spread.'],
 ['wax','Wax Off','Match on the wax twice.'],
 ['cocoon','Wrapped Up','Three matches beside a cocoon open it.'],
 ['contract','Sign Here','One match on the contract voids it.'],
 ['shutter','Window Hours','Hit the shutters while they are open.'],
 ['vault','Double Locked','Only powers open a vault. Bring two.'],
 ['shredder','Paper Cuts','Stop the shredder before it drops more scraps.'],
 ['crease','Iron It Out','Hit a crease twice before it folds back.'],
 ['clock','Tick Tock','Stop the clocks before they gain a layer.'],
 ['docket','Order in Court','Match twice, or once in a cascade.'],
 ['blackout','Lights Out','Clear the black bars before they stain the row.'],
 ['colorlock','Combination Lock','Collect the marked color anywhere on the board.'],
 ['receipt','Keep the Receipt','Collect seven of the marked color, or use a power.'],
 ['overtime','Working Late','Hit twice within three turns to go home.'],
 ['magnet','Opposites Attract','Magnets pull in a piece of their own color.'],
 ['audit','Surprise Audit','Match beside the notice, or use a power.']
];
export const soloRecipes=soloBoards.map(([type,name,rule])=>['only-'+type,name,rule,['full-sheet','postcard','folio','corner-cut'],[type],'obstacles',24,4]);
const solo={crate:'packing',slime:'droplets',ink:'blot',foil:'seal',flap:'unlock',cargo:'post',seams:'thread',
 ...Object.fromEntries(['current','restore','portals','wind'].map(k=>[k,k])),...Object.fromEntries(soloBoards.map(([type])=>[type,'only-'+type]))};

// Terrain is drawn by the recipe feature or by the page's extra.
const terrain={flap:'fold',cargo:'cargo',seams:'seams',current:'current',restore:'restore',portals:'portals',wind:'wind'};
const ruleOf={fold:['flap'],cargo:['cargo'],'cargo-seams':['cargo','seams'],seams:['seams'],current:['current'],restore:['restore'],portals:['portals'],wind:['wind']};
// What a rule brings along. A press is also an ink board.
const brings={press:['ink'],blackout:['ink'],shredder:['ribbon'],pod:['cargo']};
// Rules that fight each other, or ask for the same kind of attention.
const apart=[['cargo','wind','restore'],['cargo','current'],['cargo','portals'],['cargo','flap'],['pod','wind'],['pod','current'],['pod','portals'],['pod','flap'],['pod','restore'],
 ['portals','current','flap'],['foil','vault'],['colorlock','receipt','elementseal'],['press','blackout','shredder'],['clock','overtime','crease','shutter'],['tape','glue','staple','frost','lanyard']];
const clash=(a,b)=>apart.some(g=>g.includes(a)&&g.includes(b));
// Rough effort for one of each, and the most a board should hold.
const effort={corrugated:3,cocoon:3,cabinet:2.5,ribbon:2,archivebox:3,desk:3,vault:4,foil:2.5,pod:3,colorlock:3,receipt:3,press:3,shredder:2,
 crate:1,bubble:1,mailbox:1,tape:1,ink:1,glue:1,memo:1,payroll:1,spotlight:1,contract:1,scorch:1,blackout:1,clock:1.5};
const most={foil:3,vault:2,press:2,shredder:2,blackout:2,colorlock:2,receipt:3,pod:2,mailbox:3,copier:2,magnet:3,audit:3,cache:3,spotlight:3,clock:3,overtime:3,cabinet:4,cocoon:3,archivebox:3,desk:3,memo:3,safe:3,carbon:4,scorch:4};
const treats=['crate','bubble','mailbox','copier','safe','cache','spotlight','memo','payroll','carbon'];
// Rules that leave room for a boss fight, and the ones a boss can throw.
const arena=['crate','bubble','mailbox','slime','ink','copier','spotlight','memo','safe','cache','payroll','carbon','seams','current','portals','wind'];
const thrown=['crate','slime','bubble','ink','ribbon','frost','glue','staple','wax','paperwork'];
// Split or cramped sheets make a poor classroom.
const awkward=['shelves','quadrants','staff-lift','crown','bridge','arch','ribbon','hourglass'];
// Fixed deals with a marked swipe. They teach the first powers.
const guides={1:['pocket',23],2:['postcard',1863],6:['full-sheet',3835],7:['full-sheet',2512],8:['full-sheet',3]};
const plainSheets=['full-sheet','postcard','folio','corner-cut','fold-margin'];

const introduced=Object.fromEntries(introductions.map(([level,rule])=>[rule,level]));
const debuts=Object.fromEntries(introductions);
// Two or three gentle boards follow each new rule before it joins bigger mixes.
export const practice=(()=>{
 const days={},taken=level=>level%10===0||debuts[level]||days[level]||[1,2,3,6,7,8,AIR].includes(level)||
  level!==5&&Object.values(foldLevels).includes(level)||firstGifts[level]&&level!==9||level%50===1||level%50===26||showpiece(level);
 for(const [i,[level,rule]] of introductions.entries()){
  const next=introductions[i+1]?.[0]??Infinity,found=[];
  for(const gap of [2,4,1,6,3,5,7]){
   const day=level+gap;
   if(found.length<(level<40?2:3)&&day<next&&!taken(day)){days[day]=rule;found.push(day)}
  }
 }
 return days;
})();
const ready=Object.fromEntries(introductions.map(([level,rule])=>[rule,Math.max(level,...Object.entries(practice).filter(([,r])=>r===rule).map(([n])=>+n))]));
export const taughtBy=level=>introductions.filter(([n])=>n<=level).map(([,rule])=>rule);

// Every rule a board asks the player to handle, including what its boss will add.
export function boardRules(s){
 const rules=new Set();
 const add=type=>{if(type==='permit')return;rules.add(type);for(const k of brings[type]||[])rules.add(k)};
 for(const o of s.obstacles)if(o)add(o.type);
 if(s.seams?.length)add('seams');
 if(s.current?.length)add('current');
 if(s.portals?.length)add('portals');
 if(s.patches)add('restore');
 if(s.cargoStarts?.length)add('cargo');
 if(s.gravity?.rotates)add('wind');
 if(s.boss!=null)for(const k of bossRules(s.boss,s.finale,s.tactic,s.current?.length))add(k);
 return rules;
}
// A boss attacks with its own obstacle, then adds something at half health.
export function bossPlan(index,finale,tactic){
 const boss=BOSSES[index];
 return {hazard:boss.hazard,late:boss.rival?boss.hazard:finale||boss.kind===3?'frost':boss.kind===4?'glue':boss.hazard,
  twist:boss.rival?'':finale?'reverse':['sideways','seams','reverse','belt',''][boss.kind],...tactic};
}
const bossRules=(index,finale,tactic)=>{
 const {hazard,late,twist}=bossPlan(index,finale,tactic);
 return [hazard,late,{sideways:'wind',reverse:'wind',seams:'seams'}[twist]].filter(Boolean);
};
// Early bosses only use rules the player has practiced.
function tacticFor(level){
 const index=(level/10-1)%BOSSES.length,plan=bossPlan(index,level===300||level===LAST),boss=BOSSES[index];
 if(boss.rival)return null;
 const known=k=>!k||ready[k]<level,tactic={},spare=thrown.filter(known);
 if(!known(plan.hazard))tactic.hazard=spare[(level/10)%spare.length];
 const late=plan.late===plan.hazard?tactic.hazard:known(plan.late)?null:tactic.hazard||plan.hazard;
 if(late)tactic.late=late;
 const needs={sideways:'wind',reverse:'wind',seams:'seams'}[plan.twist];
 if(!known(needs))tactic.twist=needs==='wind'&&ready.seams<level&&limit(level)>3?'seams':'';
 return Object.keys(tactic).length?tactic:null;
}
function roll(level,k=0){
 let x=(Math.imul(level,0x85ebca6b)+Math.imul(k+1,0x165667b1))>>>0;
 x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0;
}
// Share out the effort. Everyone gets one before anyone gets two.
function stock(types,effortLeft){
 const set=Object.fromEntries(types.map(k=>[k,1]));
 let left=effortLeft-types.reduce((n,k)=>n+(effort[k]||2),0);
 for(let k=0,quiet=0;types.length&&left>0&&quiet<types.length;k++){
  const type=types[k%types.length];
  if(set[type]>=(most[type]||6)||left<(effort[type]||2)*.6){quiet++;continue}
  quiet=0;set[type]++;left-=effort[type]||2;
 }
 return set;
}
// A sheet only has room for so many obstacles.
function trim(set,room){
 while(Object.values(set).reduce((a,b)=>a+b,0)>room)set[Object.keys(set).reduce((a,b)=>set[b]>set[a]?b:a)]--;
 return set;
}
// A few more or a few fewer of everything. The tuning script uses this to fit a page to its moves.
export function resize({draft,...page},size=0){
 // Always start from the planned amounts, never from an earlier resize.
 const edit={...draft};Object.assign(page,draft);
 if(edit.set)edit.amount=setList(edit.set).length;
 if(!size)return edit;
 if(page.collection)edit.collection=Math.max(8,Math.min(page.collect>1?42:54,page.collection+2*size));
 if(page.bossHP)edit.bossHP=Math.max(90,page.bossHP+18*size);
 if(page.set){
  const set=edit.set={...page.set},types=Object.keys(set);
  for(let k=0;k<Math.trunc(Math.abs(size)/2);k++){
   const full=Object.values(set).reduce((a,b)=>a+b,0)>=page.room,open=types.filter(t=>size>0?!full&&set[t]<(most[t]||6):set[t]>1);
   if(!open.length)break;
   const pick=open.reduce((a,b)=>(size>0?set[b]<set[a]:set[b]*(effort[b]||2)>set[a]*(effort[a]||2))?b:a);
   set[pick]+=Math.sign(size);
  }
  edit.amount=setList(set).length;
 }
 return edit;
}
// Explicit list of obstacles for the engine, dealt in turns.
export function setList(set){
 const left={...set},list=[];
 while(Object.values(left).some(n=>n>0))for(const k of Object.keys(left))if(left[k]-->0)list.push(k);
 return list;
}

// shapes: the 120 numbered cutouts. layouts: {level:shape} for first appearances.
// filed: recipe/shape/extra combinations already used by levels 1,001–2,000. mailed: the same for 2,001–3,000.
export function drawCurriculum({shapes,recipes,layouts,filed,mailed=[]}){
 const pages=[],lastRule={},lastShape={},lastRecipe={},done=new Set([...filed,...Object.values(guides).map(([shape])=>'first/'+shape+'/')]);
 const sheets=shapes.slice(0,100),premiere=Object.fromEntries(Object.entries(layouts).filter(([n])=>n<=LAST).map(([n,id])=>[id,+n]));
 const space=s=>s.mask.filter(Boolean).length;
 const older=Object.values(recipes).filter(r=>!r.id.startsWith('only-')&&r.types.length>1);
 const closure=rules=>[...new Set(rules.flatMap(r=>[r,...brings[r]||[]]))];
 const recipeRules=r=>closure([...new Set(r.types),...ruleOf[r.feature]||[]]);
 let chapter;
 const since=(rule,level)=>level-(lastRule[rule]??introduced[rule]);
 function chooseRules(level,count,pool,start=[],allowClash=false){
  const picked=start.slice();
  const due=pool.map(rule=>({rule,score:since(rule,level)*(treats.includes(rule)?1.15:1)+(since(rule,level)>42?60:0)+roll(level,rule.length*7+rule.charCodeAt(0)*31+rule.charCodeAt(1))%9}))
   .sort((a,b)=>b.score-a.score);
  for(const {rule} of due){
   const all=closure([...picked,rule]);
   if(picked.includes(rule)||all.length>count)continue;
   if(all.some((a,i)=>all.slice(i+1).some(b=>allowClash&&!terrain[a]&&!terrain[b]?false:clash(a,b))))continue;
   if(all.filter(r=>terrain[r]).length>2)continue;
   picked.push(rule);
   if(all.length===count)break;
  }
  return picked;
 }
 function fits(shape,rules,level,kind){
  const room=space(shape),{id}=shape;
  if(premiere[id]>level)return false;
  if(kind==='debut'&&!plainSheets.includes(id))return false;
  if(kind==='boss'&&room<47||kind==='practice'&&(room<50||awkward.includes(id)))return false;
  if(rules.length>2&&room<45||rules.length>4&&room<58)return false;
  if(rules.includes('restore')&&['shelves','quadrants','staff-lift','crown'].includes(id))return false;
  if(rules.some(r=>['cargo','pod'].includes(r))){
   // Parcels need two tall lanes.
   const lanes=Array.from({length:shape.n},(_,c)=>shape.rows.reduce((n,row)=>n+(row[c]==='1'),0)).filter(n=>n>=6);
   if(lanes.length<4||['shelves','quadrants'].includes(id))return false;
  }
  return true;
 }
 for(let level=1;level<=LAST;level++){
  const unit=level%10||10,era=Math.min(9,Math.floor(level/100)),cap=limit(level);
  if(unit===1)chapter={shapes:new Set(),recipes:new Set()};
  const boss=unit===10,debut=debuts[level],drill=practice[level],show=showpiece(level);
  const kind=debut?'debut':drill?'practice':boss?'boss':show?'show':hardFile(level)?'hard':unit===7?'rest':unit===1?'opener':unit===9?'peak':'build';
  const known=introductions.filter(([n,rule])=>n<level&&ready[rule]<level).map(([,rule])=>rule);
  const quietFold=Object.values(foldLevels).includes(level)||level===AIR;
  const guided=guides[level];
  let sheet;
  if(guided)sheet={recipe:'first',shape:guided[0],moves:17,amount:0,colors:5,extra:'',seed:guided[1],collection:level===1?16:24,kind:'guided'};
  else{
   const tactic=boss?tacticFor(level):null;
   const mine=boss?closure(bossRules((level/10-1)%BOSSES.length,level===300||level===LAST,tactic)):[];
   let rules=[],older1=null;
   if(debut)rules=[debut];
   else if(drill)rules=chooseRules(level,1+closure([drill]).length,known.filter(r=>level>60||!terrain[r]),[drill]);
   else if(boss){
    const pool=known.filter(r=>arena.includes(r)&&!mine.includes(r));
    rules=chooseRules(level,Math.min(cap-mine.length,level<=100?1:2),pool);
   }else if(kind==='rest')rules=Math.floor(level/10)%(level>100?3:2)===0?[]:chooseRules(level,1,known.filter(r=>treats.includes(r)));
   else if(kind==='opener'&&level<=100&&Math.floor(level/10)%2)rules=[];
   else{
    const want=show?level<260?5:6:kind==='hard'?4:quietFold?1:level<=40?(unit===1||unit===8?1:2):
     level<=100?({1:1,2:2,3:2,4:2,5:2,6:2,8:2,9:3}[unit]):({1:1+Number(era>3),2:2,3:3,4:2,5:3,6:3,8:3,9:4}[unit]);
    const pool=show?known.filter(r=>introduced[r]<=level-80):level<9?[]:known;
    // Later chapters borrow the older mixed assignments whenever every rule is familiar.
    if(level>100&&want>2&&(show||roll(level,3)%3)){
     const fit=older.filter(r=>{
      const all=recipeRules(r);
      return all.length<=want&&all.length>=(show?5:2)&&all.every(x=>pool.includes(x))&&!chapter.recipes.has(r.id)&&level-(lastRecipe[r.id]??-999)>60;
     }).map(r=>{const all=recipeRules(r);return {r,score:all.reduce((n,x)=>n+since(x,level),0)/all.length+(lastRecipe[r.id]?0:40)+roll(level,r.id.length)%10}}).sort((a,b)=>b.score-a.score);
     if(fit[0]&&fit[0].score>22)older1=fit[0].r;
    }
    rules=older1?recipeRules(older1):chooseRules(level,want,pool,[],show);
   }
   const all=closure(rules),features=rules.filter(r=>terrain[r]),types=(older1?[...new Set(older1.types)]:rules.filter(r=>!terrain[r])).filter(r=>r!=='flap');
   // The recipe names the board after the rule that matters most and is not taken this chapter.
   const heads=older1?[older1.id]:rules.map(r=>({r,id:solo[r]})).sort((a,b)=>
    (debut?0:chapter.recipes.has(a.id)-chapter.recipes.has(b.id))||(drill&&level>60?(a.r===drill)-(b.r===drill):0)||!!terrain[b.r]-!!terrain[a.r]||level-(lastRecipe[b.id]??-99)-(level-(lastRecipe[a.id]??-99))).map(x=>x.id);
   if(!heads.length)heads.push('first');
   let pick=null;
   const pickSheet=(strict,names=heads)=>{
    for(const id of names){
     const mineFeature=older1?ruleOf[older1.feature]||[]:Object.keys(solo).filter(k=>solo[k]===id&&terrain[k]);
     const rest=features.filter(f=>!mineFeature.includes(f));
     if(rest.length>1)continue;
     const extra=rest.length?terrain[rest[0]]:'';
     const order=(premiere&&layouts[level]?[shapes.find(s=>s.id===layouts[level])]:sheets.filter(s=>fits(s,all,level,kind)))
      .map(s=>({s,score:(level-(lastShape[s.id]??-60))+roll(level,s.id.length*13+s.id.charCodeAt(0))%14-(level<12&&!plainSheets.includes(s.id)?99:0)})).sort((a,b)=>b.score-a.score);
     for(const {s} of order){
      if(strict&&(chapter.shapes.has(s.id)||chapter.recipes.has(id)&&level>100))continue;
      if(done.has([id,s.id,extra].join('/')))continue;
      return {id,shape:s.id,extra};
     }
    }
   };
   pick=pickSheet(true)||level>300&&pickSheet(true,['first',...mine.filter(r=>!terrain[r]).map(r=>solo[r])])||pickSheet(false);
   if(!pick)throw Error('No layout for level '+level+' '+rules);
   const narrow=space(shapes.find(s=>s.id===pick.shape))<52;
   const easy=['debut','practice','rest'].includes(kind);
   const colors=level<AIR||easy||boss&&unit&&roll(level,5)%3||narrow||all.includes('cargo')||all.includes('restore')||level!==AIR&&roll(level,6)%2?5:6;
   const work=({debut:7,practice:8,rest:7,opener:8,build:11,peak:13,show:16,hard:15,boss:6}[kind]+(easy?0:Math.min(3,era*.5)))-features.length*(easy?1:1.5);
   sheet={recipe:pick.id,shape:pick.shape,moves:24,amount:0,colors,extra:pick.extra,seed:0,kind};
   if(types.length){
    sheet.room=Math.floor(space(shapes.find(s=>s.id===pick.shape))/4)-1;
    sheet.set=trim(stock(types,Math.max(types.length,work)),sheet.room);sheet.amount=setList(sheet.set).length;
   }
   if(boss){
    sheet.bossHP=level===300?330:level===LAST?390:Math.min(330,({10:110,20:135,30:150,40:160,50:185}[level]||180+Math.floor(level/10)*3));
    if(tactic)sheet.tactic=tactic;
   }else{
    const goals=(types.length?1:0)+features.filter(f=>['flap','cargo','seams','restore'].includes(f)).length+Number(rules.includes('pod')&&!features.includes('cargo'));
    // A color order on nearly every board gives a case some length, so a lucky start cannot end it.
    sheet.collect=level<11?goals?0:1+Number(level===3):!goals?2:goals>2?0:goals>1||easy?1:1+Number(roll(level,8)%3===0);
    sheet.collection=(sheet.collect>1?22:28)+Math.min(6,Math.floor(era*.7))-(level<11?8:level<=40?4:0)-(easy?4:0);
    const toys=['row','plane','bomb','prism',...Object.entries(firstGifts).filter(([n])=>n<level).map(([,p])=>p)];
    const powerOnly=types.some(t=>t==='foil'||t==='vault');
    if(firstGifts[level])sheet.giftPower=firstGifts[level];
    else if(level===3)sheet.giftPower=null;
    else if(powerOnly&&(easy||all.length>3))sheet.giftPower=debut?'row':'crane';
    else if(kind==='rest'||kind==='show'||(unit===4||unit===8)&&!easy||level===15)sheet.giftPower=toys[(Math.floor(level/10)*3+unit)%toys.length];
   }
   for(const r of all)lastRule[r]=level;
  }
  const deal=budgets[level-1];
  if(deal){
   const [seed,moves,colors,size]=deal;
   sheet.draft=Object.fromEntries(['set','collection','bossHP'].filter(k=>sheet[k]!=null).map(k=>[k,sheet[k]]));
   Object.assign(sheet,{seed,moves,colors},resize(sheet,size));
  }
  if(sheet.set)sheet.amount=setList(sheet.set).length;
  chapter.shapes.add(sheet.shape);chapter.recipes.add(sheet.recipe);
  lastShape[sheet.shape]=level;lastRecipe[sheet.recipe]=level;
  done.add([sheet.recipe,sheet.shape,sheet.extra].join('/'));
  pages.push(sheet);
 }
 // The Mail Room already used some of these combinations. Cut those cases from another sheet.
 const taken=new Set([...done,...mailed]);
 for(const [i,p] of pages.entries()){
  if(!mailed.includes([p.recipe,p.shape,p.extra].join('/')))continue;
  const near=new Set(pages.slice(Math.max(0,i-12),i+13).map(q=>q.shape)),room=space(shapes.find(s=>s.id===p.shape));
  const next=sheets.filter(s=>!near.has(s.id)&&!(premiere[s.id]>i+1)&&!taken.has([p.recipe,s.id,p.extra].join('/'))&&fits(s,ruleOf[recipes[p.recipe].feature]||[],i+1,p.kind)&&(!p.set||space(s)>=room))
   .sort((a,b)=>Math.abs(space(a)-room)-Math.abs(space(b)-room))[0];
  p.shape=next.id;taken.add([p.recipe,p.shape,p.extra].join('/'));
 }
 return pages;
}
