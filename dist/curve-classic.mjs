// The older learning curve. It still deals the levels after SETTLED in arrivals.mjs, exactly as before.
// Delete this file once SETTLED reaches 1,000.
import {BOSSES} from './office.mjs';
import {budgets} from './curriculum-budgets.mjs';
import {clash,brings,terrain,thrown,formerRules as introductions,formerFolds,formerGifts,FORMER_AIR} from './arrivals.mjs';
import {LAST,solo,ruleOf,effort,most,awkward,plainSheets,bossPlan,bossRules,roll,stock,trim,resize,setList} from './curriculum.mjs';

// One new board rule at a time, easiest and most satisfying first. A rule is an
// obstacle id, or one of cargo, seams, current, restore, portals and wind.
const foldLevels=formerFolds[1];
// The sixth piece and the fancier gift powers have their own quiet levels.
const AIR=FORMER_AIR;
const firstGifts=formerGifts;
const limit=level=>level<=40?2:level<=100?3:4;
const showpiece=level=>level>100&&level%50===48;
// One hard file per fifty levels, with a breather right after it.
const hardFile=level=>level>100&&level%50===26;

// Terrain is drawn by the recipe feature or by the page's extra.
const treats=['crate','bubble','mailbox','copier','safe','cache','spotlight','memo','payroll','carbon'];
// Rules that leave room for a boss fight, and the ones a boss can throw.
const arena=['crate','bubble','mailbox','slime','ink','copier','spotlight','memo','safe','cache','payroll','carbon','seams','current','portals','wind'];
// Split or cramped sheets make a poor classroom.
// Fixed deals with a marked swipe. They teach the first powers.
const guides={1:['pocket',23],2:['postcard',1863],6:['full-sheet',3835],7:['full-sheet',2512],8:['full-sheet',3]};

const introduced=Object.fromEntries(introductions.map(([level,rule])=>[rule,level]));
const debuts=Object.fromEntries(introductions);
// Two or three gentle boards follow each new rule before it joins bigger mixes.
const practice=(()=>{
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
// shapes: the 120 numbered cutouts. layouts: {level:shape} for first appearances.
// filed: recipe/shape/extra combinations already used by levels 1,001–2,000. mailed: the same for 2,001–3,000.
export function drawClassic({shapes,recipes,layouts,filed,mailed=[]}){
 const pages=[],lastRule={},lastShape={},lastRecipe={},done=new Set([...filed,...Object.values(guides).map(([shape])=>'first/'+shape+'/')]);
 const sheets=shapes.slice(0,100),premiere=Object.fromEntries(Object.entries(layouts).filter(([n])=>n<=LAST).map(([n,id])=>[id,+n]));
 const space=s=>s.mask.filter(Boolean).length;
 const older=Object.values(recipes).filter(r=>!r.id.startsWith('only-')&&!r.id.startsWith('s-')&&r.types.length>1);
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
