// The learning curve: what each level up to SETTLED uses, and how boards mix it.
// What is new and when lives in arrivals.mjs. After a change run tune-curve.mjs and curve-test.mjs.
import {BOSSES} from './office.mjs';
import {seatOf} from './boss-order.mjs';
import {rules,volumeRules,foldLevels,giftLevels,AIR,terrain,clash,alike,brings,thrown,castOf,AWAY,formerRules,formerFolds,formerGifts,FORMER_AIR} from './arrivals.mjs';
import {scenes} from './scenes.mjs';
import {bigPage} from './big-bosses.mjs';
export {foldLevels,giftLevels,AIR};
export {SETTLED,castOf} from './arrivals.mjs';

export const LAST=1000,introductions=rules;
// One file of measured deals for each thousand, so that one can be fitted without touching the other.
// Somebody else signs these off: a boss with a second wind.
const finale=level=>[300,1000,2000,3000].includes(level);
export const taughtBy=level=>rules.filter(([n])=>n<=level).map(([,rule])=>rule);
// The key a rule has in save.seen.
export const seenKey=rule=>rule==='flap'?'fold':rule;
// Older saves keep what the game had already given them: folds by level, and rules from levels they won.
// A kept fold is stored in save.seen as fold-<id>. fold-book and fold-pace mark a save as checked.
export function keepFolds(save){
 const seen=save.seen??={},keep=table=>{for(const [id,level] of Object.entries(table))if(save.highest>=level)seen['fold-'+id]=true};
 if(!seen['fold-book']){keep(formerFolds[0]);seen['fold-book']=true}
 if(seen['fold-pace'])return;
 keep(formerFolds[1]);seen['fold-pace']=true;
 const won=level=>save.stars?.[level]>0;
 for(const [level,rule] of formerRules)if(won(level))seen[seenKey(rule)]=true;
 for(const [level,power] of Object.entries(formerGifts))if(won(level))seen[power]=true;
 if(won(FORMER_AIR))seen.air=true;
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
const earliest=id=>Math.min(foldLevels[id]??5,...formerFolds.map(t=>t[id]??5));
export const foldOpen=(id,level,seen)=>level>=(seen?.['fold-'+id]?earliest(id):foldLevels[id]??5);
export const newFold=(level,seen)=>Object.keys(foldLevels).find(id=>foldLevels[id]===level&&!foldMark(seen,id,'met')&&(id==='book'||!seen?.['fold-'+id]));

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
// The plain board that teaches each rule.
export const solo={crate:'packing',slime:'droplets',ink:'blot',foil:'seal',flap:'unlock',cargo:'post',seams:'thread',
 ...Object.fromEntries(['current','restore','portals','wind'].map(k=>[k,k])),...Object.fromEntries(soloBoards.map(([type])=>[type,'only-'+type]))};

// Terrain is drawn by the recipe's feature or by the page's extra.
export const ruleOf={fold:['flap'],cargo:['cargo'],'cargo-seams':['cargo','seams'],seams:['seams'],current:['current'],restore:['restore'],portals:['portals'],wind:['wind']};
// Rough effort for one of each, and the most a board should hold.
export const effort={corrugated:3,cocoon:3,cabinet:2.5,ribbon:2,archivebox:3,desk:3,vault:4,foil:2.5,pod:3,colorlock:3,receipt:3,press:3,shredder:2,
 crate:1,bubble:1,mailbox:1,tape:1,ink:1,glue:1,memo:1,payroll:1,spotlight:1,contract:1,scorch:1,blackout:1,clock:1.5};
export const most={foil:3,vault:2,press:2,shredder:2,blackout:2,colorlock:2,receipt:3,pod:2,mailbox:3,copier:2,magnet:3,audit:3,cache:3,spotlight:3,clock:3,overtime:3,cabinet:4,cocoon:3,archivebox:3,desk:3,memo:3,safe:3,carbon:4,scorch:4};
const treats=['bubble','mailbox','copier','safe','cache','spotlight','memo','payroll','crate'];
// Split or cramped sheets make a poor classroom.
export const awkward=['shelves','quadrants','staff-lift','crown','bridge','arch','ribbon','hourglass'];
export const plainSheets=['full-sheet','postcard','folio','corner-cut','fold-margin'];

// The levels up to here were already one small step at a time, so they stay as they are.
export const OPENING=10;
const limit=level=>level<18?1:level<=100?2:3;
const showpiece=level=>level>100&&level%50===48;
// One hard file per fifty levels, with a breather right after it.
const hardFile=level=>level>100&&level%50===26;
const debuts=Object.fromEntries(rules),introduced=Object.fromEntries(rules.map(([n,r])=>[r,n]));
// Two or three gentle boards follow each new rule before it joins bigger mixes.
export const practice=(()=>{
 const days={},taken=level=>level%10===0||debuts[level]||days[level]||[1,2,3,6,7,8,AIR].includes(level)||
  level!==5&&Object.values(foldLevels).includes(level)||giftLevels[level]&&level!==9||level%50===1||level%50===26||showpiece(level);
 for(const [i,[level,rule]] of rules.entries()){
  const next=rules[i+1]?.[0]??Infinity,found=[];
  // From 1,001 on the ninth is a close one, so nobody practices there.
  for(const gap of level>1000?[2,4,5,6,3]:[2,4,1,6,3,5,7]){
   const day=level+gap;
   if(level>300&&(day%10===7||found.length>1))continue;
   if(found.length<(level<40?2:3)&&day<next&&!taken(day)){days[day]=rule;found.push(day)}
  }
 }
 return days;
})();
// From here on a rule may be mixed. Past level 300 a breather comes first.
const ready=Object.fromEntries(rules.map(([level,rule])=>{
 const last=Math.max(level,...Object.entries(practice).filter(([,r])=>r===rule).map(([n])=>+n));
 return [rule,level>300?last+(17-last%10)%10:last];
}));
// How much there is to do in a drawing. Bubbles take each other along, and a few kinds fall to matches beside them.
const quickly={bubble:.3,mailbox:.5,paperwork:1,contract:1,ribbon:1.5,pod:1};
// Nineteen was a little low: from 2,001 on it takes two more.
const lasting=(set,level)=>Object.entries(set).reduce((n,[type,k])=>n+k*(quickly[type]??effort[type]??2),0)>=(level<MAIL?19:21);
// How long each kind really holds out, measured from 2,001 on. One match is soon made, and a tape goes with its neighbors.
const holds={corrugated:3,desk:3,cocoon:3,vault:3,foil:2.5,cabinet:2.5,archivebox:2.5,ribbon:1.5,slime:1.5,elementseal:1.5,carbon:1.5,magnet:1.5,glue:1,payroll:1,memo:1,safe:1,pod:1,
 crate:.9,contract:.8,ink:.8,paperwork:.8,cache:.8,spotlight:.8,scorch:.7,clock:.5,copier:.5,tape:.4,mailbox:.4,bubble:.3};
const load=set=>Object.entries(set||{}).reduce((n,[t,k])=>n+k*(holds[t]??2),0),WORK=14,RIM=12,DRAWN=17,BARE=20,CHOICE=9;
// The most work these kinds can be on one board. Two vaults or three mailboxes are soon gone.
const holdsOut=types=>load(Object.fromEntries(types.filter(t=>!terrain[t]).map(t=>[t,most[t]||9])));
// At the rim and in the corners fewer matches come by, so there even a soft kind lasts.
const outside=['edges','corners','low','high','diagonal'];
// These want two matches right on them. There the last one would wait for luck, so they stay near the middle.
const lingers=['slime','laminate','wax','crease','frost','staple','docket'];
// Three matches from just the right side. As part of the goal they are always the last, so on a board without a choice
// another kind takes their place. Their own lessons keep them.
const stubborn=['desk','archivebox'];
// Tuned twice, and still one obstacle that nobody could reach. These boards clear everything on the way.
const noChoice=new Set([2013,2045,2082]);
// Foil and vaults fall only to powers. Waiting for one is no way to end a board.
// Nor do more than half of them want two matches right on them: that is waiting as well.
const sticky=set=>lingers.reduce((n,t)=>n+(set[t]||0),0)*2>setList(set).length;
// Where a few may stay, one kind is the job and the picture on the card shows it. Everything else is in the way.
const leads=(t,n)=>(t==='slime'?-20:0)-(['foil','vault'].includes(t)||stubborn.includes(t)?12:0)-(lingers.includes(t)?5:0)-(holds[t]??2)+(most[t]?0:4)+n*.5;
const leader=set=>Object.keys(set).reduce((a,b)=>leads(b,set[b])>leads(a,set[a])?b:a);
function leadBy(set,lead){
 const total=setList(set).length,others=Object.keys(set).filter(t=>t!==lead),few=others.length>1?2:total>13?4:3,out={};
 for(const t of Object.keys(set))if(t!==lead)out[t]=Math.min(set[t],few);
 return {[lead]:Math.min(14,total-setList(out).length),...out};
}
const canLast=(set,pattern)=>!!set&&!set.foil&&!set.vault&&!sticky(set)&&load(set)>=(pattern?.startsWith('b-')?DRAWN:outside.includes(pattern)||!pattern&&!Object.keys(set).some(t=>lingers.includes(t))?RIM:WORK);
// From 1,001 on a volume's own rule opens every ten levels and has the seventh case, in turn with the older ones.
// It gets two practices and a rest like everybody else, and only then something else on the same board.
const BENEFITS=1001,MAIL=2001,PRESS=3001,own=volumeRules.map(([,r])=>r);
const turnOf=level=>{
 if(level>=MAIL){
  const at=level-MAIL,era=Math.floor(at/250),c=Math.floor(at/10);
  if(level%10===1)return 4+era;
  if(level%10!==7)return -1;
  // Every third chapter somebody from the last volume drops by, more often while there is only one kind of mail.
  const guest=era?c%3===2:c%2===1;
  return guest?Math.floor(c/(era?3:2))%4:4+(c%3+Math.floor(c/3))%(era+1);
 }
 const at=level-BENEFITS,era=Math.floor(at/250);
 return level%10===1?era:level%10===7?(Math.floor(at/50)+Math.floor(at/10)%5)%(era+1):-1;
};
const volumeStart=Object.fromEntries(volumeRules.map(([n,r])=>[r,n]));
export const volumePractice={},volumeReady={};
for(const [n,r] of volumeRules)if(n<PRESS){
 // The mail has more to explain than a clip, so it practices in its first ten levels.
 if(n>=MAIL){volumePractice[n+2]=volumePractice[n+4]=r;volumeReady[r]=n+6;continue}
 for(let l=n+1,found=0;found<2;l++)if(own[turnOf(l)]===r){volumePractice[l]=r;found++;}
 // The rest is the next seventh case.
 const last=Math.max(...Object.keys(volumePractice).filter(l=>volumePractice[l]===r).map(Number));
 volumeReady[r]=last+((17-last%10)%10||10);
}
export const volumeRule=level=>{
 const r=level>=BENEFITS&&level<PRESS?volumePractice[level]||own[turnOf(level)]:null;
 return r&&level!==volumeReady[r]&&!(level>=MAIL&&Object.values(volumeReady).includes(level))?r:null;
};
const byMail=r=>volumeStart[r]>=MAIL;
// How tricky the marks are, from 0 on the first board to 4, and how much mail there is to send.
const mailTier=(r,level)=>{const at=level-volumeStart[r];return !at?0:volumePractice[level]||at<50?1:at<100?2:at<150?3:2+Math.floor(level/10)%3};
const mailSize={address:[6,7,7,6,5],postage:[8,10,12,13,14],express:[6,7,8,8,9],letters:[4,5,5,6,6]};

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
// Puts somebody else in front of a board. Everything the board throws stays as the level has it.
export function recast(s,who){
 if(who===s.boss)return s;
 const {hazard,late,twist}=bossPlan(seatOf(s.level),s.finale,s.tactic);
 s.tactic={hazard,late,twist};s.boss=who;return s;
}
export const bossRules=(index,finale,tactic)=>{
 const {hazard,late,twist}=bossPlan(index,finale,tactic);
 return [hazard,late,{sideways:'wind',reverse:'wind',seams:'seams'}[twist]].filter(Boolean);
};
// A boss attacks only with practiced rules from its own cast. Redline always brings his tape.
function tacticFor(level){
 const index=(level/10-1)%BOSSES.length,plan=bossPlan(index,finale(level)),boss=BOSSES[index];
 if(boss.rival)return null;
 const here=castOf(level).filter(r=>ready[r]<level),spare=thrown.filter(r=>here.includes(r)),tactic={};
 if(!here.includes(plan.hazard))tactic.hazard=spare[(level/10)%spare.length];
 const own=tactic.hazard||plan.hazard,late=plan.late===plan.hazard?tactic.hazard:here.includes(plan.late)?null:spare.find(r=>r!==own)||own;
 if(late)tactic.late=late;
 const needs={sideways:'wind',reverse:'wind',seams:'seams'}[plan.twist];
 if(needs&&!here.includes(needs))tactic.twist='';
 return Object.keys(tactic).length?tactic:null;
}
export function roll(level,k=0){
 let x=(Math.imul(level,0x85ebca6b)+Math.imul(k+1,0x165667b1))>>>0;
 x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0;
}
// Share out the effort. Everyone gets one before anyone gets two.
export function stock(types,effortLeft,full=6){
 const set=Object.fromEntries(types.map(k=>[k,1]));
 let left=effortLeft-types.reduce((n,k)=>n+(effort[k]||2),0);
 for(let k=0,quiet=0;types.length&&left>0&&quiet<types.length;k++){
  const type=types[k%types.length];
  if(set[type]>=(most[type]||full)||left<(effort[type]||2)*.6){quiet++;continue}
  quiet=0;set[type]++;left-=effort[type]||2;
 }
 return set;
}
// A sheet only has room for so many obstacles.
export function trim(set,room){
 while(Object.values(set).reduce((a,b)=>a+b,0)>room)set[Object.keys(set).reduce((a,b)=>set[b]>set[a]?b:a)]--;
 return set;
}
// Obstacles that fall to the first cascades were only an opening act. `work` from 1 to 3 asks for fewer pieces,
// makes room for more obstacles and puts them where a match seldom comes by. See goal-pace.mjs.
const PIECES=[1,.67,.5,.36],plenty={mailbox:6,cache:5,spotlight:5,cabinet:6,cocoon:5,carbon:7,scorch:7,colorlock:4,receipt:5,press:4,archivebox:4,desk:4,vault:3,copier:3,magnet:4};
// A few more or a few fewer of everything. The tuning script uses this to fit a page to its moves.
export function resize({draft,...page},size=0,work=0){
 // Always start from the planned amounts, never from an earlier resize.
 const edit={...draft};Object.assign(page,draft);
 if(edit.set)edit.amount=setList(edit.set).length;
 // On a board that ends on its obstacles more work means more of them, not more to collect.
 const last=page.ends==='obstacles';
 // A trial deal lies on top of the page, so a wish from an earlier deal has to be taken back.
 if(work>1||page.away)edit.away=work>1?work:0;
 if(!size&&!work)return edit;
 if(last&&page.collection)edit.collection=Math.max(8,page.collection+Math.min(0,size));
 else if(page.collection)edit.collection=Math.max(8,Math.min(page.collect>1?42:54,Math.round((page.collection+(work?1:2)*size)*PIECES[work])));
 if(page.size)edit.size=Math.max(2,Math.min(22,page.size+Math.round(size*({letters:.4,address:.6}[page.fastener]||1))));
 if(page.bossHP)edit.bossHP=Math.max(90,page.bossHP+18*size);
 // A drawing keeps every obstacle.
 if(page.set&&!page.pattern?.startsWith('b-')){
  // Laid-out scenes have room for more of a kind.
  const set=edit.set={...page.set},types=Object.keys(set),cap=work?12:page.pattern?9:6,limit=t=>t===page.only?16:work>1&&plenty[t]||most[t]||cap;
  // Fewer than planned soon means three crates and a long wait for the last one.
  const steps=Math.trunc(Math.abs(size)/(work||last?1:2));
  for(let k=0;k<(page.ends&&size<0?Math.min(1,steps):steps);k++){
   const full=Object.values(set).reduce((a,b)=>a+b,0)>=page.room*(work>1?1.3:1),open=types.filter(t=>size>0?!full&&set[t]<limit(t)&&(!page.only||t===page.only):set[t]>1);
   if(!open.length)break;
   const pick=open.includes(page.only)&&(size>0||set[page.only]>9)?page.only:open.reduce((a,b)=>(size>0?set[b]<set[a]:set[b]*(effort[b]||2)>set[a]*(effort[a]||2))?b:a);
   set[pick]+=Math.sign(size);
  }
  edit.amount=setList(set).length;
 }
 return edit;
}
// Past level 300 a parcel, a pocket or a few stitches can be all a board asks for, and it is over in five moves
// or hangs on one lucky fall. Measured with tune-curve.mjs: these want a color as well.
const colorToo=new Set([2099,2414,2815,302,306,316,355,356,361,366,385,386,396,411,432,444,448,455,468,483,502,506,511,515,543,566,576,581,583,589,596,621,622,623,649,661,674,683,693,709,719,733,744,762,781,788,792,809,812,828,836,839,862,866,871,876,882,898,905,914,919,939,961,966,969,975,998,1085,1154,1198,1246,1285,1298,1322,1375,1405,1483,1634,1648,1904,1979]);
// Where one color would repeat the goals of the level before or after: two colors, or the obstacles only in the way.
const colorsToo={2099:{collect:2,scenery:true,ends:undefined,spare:undefined},2414:{collect:0,ends:'obstacles',spare:true},2815:{collect:2,scenery:true,ends:undefined,spare:undefined},411:{collect:2},733:{collect:3,scenery:true},762:{collect:2,scenery:true},788:{collect:2,scenery:true},836:{collect:2},866:{collect:2,scenery:true},919:{collect:2,scenery:true},939:{collect:2},1285:{collect:1,scenery:true},1375:{collect:1,scenery:true},1405:{collect:1,scenery:true},1648:{collect:2},1904:{collect:2}};
// Explicit list of obstacles for the engine, dealt in turns.
export function setList(set){
 const left={...set},list=[];
 while(Object.values(left).some(n=>n>0))for(const k of Object.keys(left))if(left[k]-->0)list.push(k);
 return list;
}


// Goals set by hand, on top of the plan. Nothing but clearing wins in bursts or is over too soon, so these
// levels want a color as well, or more of it. Level 53 has one parcel instead of two.
// Levels 11-19 are a ramp: one or two goals and obstacles that last, and 19 is the first close one.
// After the mailbox's own lessons, five levels of 61-80 let it rest and use its neighbors instead.
const rested={68:{recipe:'s-popcorn',pattern:'twin',set:{bubble:9},collection:34},72:{recipe:'s-wrapped-twice',pattern:'ring',set:{tape:8},collection:26},
 75:{set:{bubble:10},collection:32},76:{set:null,scenery:false,amount:0,collection:32},77:{recipe:'s-bubble-bath',pattern:'core',set:{bubble:9},collection:28}};
export const amended={...rested,
 // In these shapes hardly a match reaches the rim, so the obstacles lie where the matches are.
 2013:{pattern:'wall'},2045:{pattern:'high'},2082:{pattern:'wall'},
 11:{collection:20,collect:1,set:{crate:9}},12:{collection:24,set:{bubble:6}},13:{collect:2,collection:18,scenery:true,set:{crate:12}},
 14:{collection:30,set:{bubble:9},pattern:'checker'},15:{kind:'build',collect:2,collection:22,scenery:true,set:{crate:9}},16:{collection:18,set:{bubble:9}},
 17:{collection:20,set:{bubble:12}},18:{set:{crate:11}},19:{collection:28,set:{crate:7,bubble:6}},
 43:{collect:0,extra:'cargo',set:{tape:9}},48:{collect:1,collection:34},52:{collect:1,collection:26},82:{collection:36},53:{parcels:1},65:{collect:1,collection:40},96:{collection:30},94:{collect:1,collection:36},98:{collect:1,collection:40},119:{collection:30},122:{collect:1,collection:36},164:{collection:52},185:{collect:1,collection:40},189:{collect:1,collection:40},191:{collect:2,collection:22},
 209:{collect:1,collection:32},214:{collection:35},253:{collect:1,collection:32},268:{collect:1,collection:46}};
// The rules a tuned page uses, read from its recipe and its obstacle list.
export const pageRules=(page,recipe)=>[...new Set([...Object.keys(page.set||{}),...ruleOf[recipe.feature]||[],...ruleOf[page.extra]||[]].flatMap(r=>[r,...brings[r]||[]]))];

// The shape of every ten levels from 1,001 on. The two quick puzzles sit at 1 and 7, the close one at 9 and the
// boss at 10. Between them three patterns take turns: calm, a climb with a present behind it, and an early climb.
const PARTS=[['build','build','talk','build','climb','gift'],['build','climb','gift','build','talk','build'],['talk','build','climb','build','gift','build']],SLOTS=[2,3,4,5,6,8];
const partsOf=(()=>{
 const memo=new Map();
 return c=>{
  if(memo.has(c))return memo.get(c);
  const from=BENEFITS+c*10,at=n=>from+n-1,parts={1:'opener',7:'rest',9:'peak',10:'boss'};
  for(const [i,n] of SLOTS.entries())parts[n]=PARTS[c%3][i];
  if(at(6)%50===26)parts[6]='hard';
  const fixed=n=>!!debuts[at(n)]||!!practice[at(n)]||!!volumePractice[at(n)]||hardFile(at(n));
  // The drawing keeps clear of lessons. The fifth of fifty closes on it.
  const now=SLOTS.find(n=>parts[n]==='talk'),want=c%5===4?8:now,spot=[want,now,4,6,3,8,2,5].find(n=>n&&!fixed(n));
  if(now&&now!==spot)parts[now]=parts[spot]==='talk'?'build':parts[spot]==='hard'?'build':parts[spot];
  parts[spot]='talk';
  for(const n of SLOTS){if(debuts[at(n)])parts[n]='debut';else if(practice[at(n)])parts[n]='practice'}
  for(const n of [1,3,5,7]){const r=volumeRule(at(n));if(!r)continue;if(volumeStart[r]===at(n))parts[n]='debut';else if(volumePractice[at(n)])parts[n]='practice'}
  memo.set(c,parts);return parts;
 };
})();
export const partOn=level=>partsOf(Math.floor((level-BENEFITS)/10))[level%10||10];
// The level in this stretch of ten that carries its drawing.
export const talkerOn=level=>{const c=Math.floor((level-BENEFITS)/10);return BENEFITS+c*10+ +Object.keys(partsOf(c)).find(n=>partsOf(c)[n]==='talk')-1};
// Three of the six lead for ten levels and the other three for the next ten, so that two chapters with the same
// cast still feel different.
const leadOn=(level,known)=>known.filter((_,i)=>i%2===Math.floor((level-1)/10)%2);
const middle=[30,31,32,39,40,41,48,49,50];

// Boards of 1–300 that 301–1,000 would otherwise deal again. A fixed list, for the same reason as the clean memory at 301.
const early=new Set(`s-stock-room/cliffs/ s-chain-of-pops/butterfold/ s-stock-room/bridge/ s-express-lift/double-page/ s-moving-day/keyhole/ s-stock-room/blotter/ s-plane-spotting/islets/ s-express-tubes/tall-stacks/ s-box-seat/board-table/ s-express-tubes/folio/ s-popcorn/cliffs/ s-rocket-row/pocket/ s-marked-bills/bookworm/ s-coffee-ring/dust-jacket/ s-box-seat/cable-tray/ s-frosted-window/butterfold/ s-chain-of-pops/quadrants/ s-do-not-cross/punch-card/ s-double-sided/arch/ s-box-seat/crescent/ s-ink-stream/envelope/ s-bubble-bath/mouse-pad/ s-popcorn/hourglass/ s-popcorn/tall-stacks/ s-wrapped-twice/coin-slot/ s-fragile/cable-tray/ s-low-tide/letterhead/ s-split-seam/shelves/ s-corner-office/shore/ s-soggy-boxes/outbox/ s-cold-front/blotter/ s-bubble-bath/bridge/ s-night-deposit/card-index/ s-bubble-bath/crown/ s-chain-of-pops/time-card/ s-corner-office/book-stand/ s-double-sided/power-plug/ s-night-deposit/binding-press/ s-split-seam/ticket/ s-plane-spotting/bridge/ s-stock-room/book-stand/ s-rocket-row/hourglass/ s-low-tide/crown/ s-merry-go-round/tall-stacks/`.split(' '));
// The same for 1,001–2,000.
const earlyToo=`s-split-seam/return-chute/ s-express-lift/diamond/ s-damp-cuffs/bean-bag/ s-air-post/binding-press/ s-bubble-bath/key-tag/ s-dirty-money/server-rack/ s-plane-spotting/arrowhead/ s-print-room/heartfold/ s-petty-copies/bank-vault/ first/folio/ s-wrapped-twice/water-cooler/ s-express-lift/key-tag/`.split(' ');
// And for 2,001–3,000.
const earlyMail=`s-frozen-goods/cooling-fan/ s-conveyor-lunch/bank-vault/ s-chain-of-pops/hourglass/ s-express-tubes/butterfold/ first/folio/ s-chain-of-pops/arch/ s-popcorn/quadrants/ s-loose-ends-only/coat-rack/ s-chain-of-pops/return-chute/ s-loose-ends-only/credit-slip/ s-air-post/cooling-fan/ s-leaky-pen/staff-lift/ s-corner-office/ticket/`.split(' ');

// The measured deal of a level: its seed, moves and colors, how much there is to do and how hard it is to reach.
// In place of the last one a row can name goals of its own, such as {collect:1,collection:28}.
function fit(sheet,level,deal){
 if(deal&&level>OPENING){
  const [seed,moves,colors,size,work]=deal,goals=typeof work==='object'?work:null;
  sheet.draft=Object.fromEntries(['set','collection','bossHP','size'].filter(k=>sheet[k]!=null).map(k=>[k,sheet[k]]));
  Object.assign(sheet,{seed,moves,colors:sheet.ends==='obstacles'?5:colors},resize(sheet,size,goals?0:work),amended[level],goals);
 }
 if(sheet.set)sheet.amount=setList(sheet.set).length;
}
// What a planned board asks for, in the words the engine uses.
const asks={fold:['unfold'],cargo:['cargo'],'cargo-seams':['cargo','seams'],seams:['seams'],restore:['restore']};
const goalsOf=(p,recipes)=>[...Array(p.collect||0).fill('color'),...p.set&&!p.scenery?['obstacles']:[],...new Set([...asks[recipes[p.recipe].feature]||[],...asks[p.extra]||[],...p.set?.pod?['cargo']:[]])].sort();
// The plan as first drawn, and the one where obstacles in the way are part of the job. Somebody who played both
// blind liked the first one better on most boards: the last obstacle too often was out of reach. tune-ending.mjs
// takes the second only where it ends better. Both are here for that tool.
export const plainPlan=[],workPlan=[],LASTING=2000;
// Obstacles on a board are there to be cleared. From 301 on ten levels have one board at most that asks for
// colors only. On the others the obstacles in the way become part of the job, and now and then all of it.
function workForIt(pages,recipes){
 const plain=p=>p.kind!=='boss'&&!p.fastener,goals=l=>pages[l-1]?plain(pages[l-1])?goalsOf(pages[l-1],recipes):[pages[l-1].kind+(pages[l-1].fastener||'')]:[];
 const look=l=>goals(l).join()+'|'+Object.keys(pages[l-1].set||{}).sort().join(),lastClear=l=>{for(let n=l-1;n>l-16;n--)if(goals(n).join()==='obstacles')return l-n;return 16};
 // Nothing but clearing ends in a hunt for the last crate. One level in twenty does.
 const cleared=l=>{let n=0;for(let k=1;k<l;k++)if(goals(k).join()==='obstacles')n++;return n};
 const mixed=l=>{const g=goals(l);return pages[l-1]&&pages[l-1].kind!=='debut'&&g.includes('color')&&g.includes('obstacles')&&g.every(k=>['color','obstacles'].includes(k))};
 for(let from=301;from<=Math.min(LASTING,pages.length);from+=10){
  const ten=Array.from({length:9},(_,k)=>from+k),only=ten.filter(l=>plain(pages[l-1])&&goals(l).every(k=>k==='color')),keep=only.find(l=>!pages[l-1].set)??only.find(l=>['rest','gift','opener'].includes(pages[l-1].kind));
  for(const l of only){
   const p=pages[l-1],was={collect:p.collect,scenery:p.scenery,set:p.set,room:p.room};if(l===keep)continue;
   // A breather with nothing on it, next to another one. It gets something light to clear.
   const sets=was.set?[was.set]:castOf(l).filter(r=>treats.includes(r)&&ready[r]<l).map(r=>({[r]:Math.min(most[r]||6,6)}));
   // Or the whole job is clearing, with something sturdy among it. 301–400 were finished before this was here.
   if(p.set&&l>400)for(const r of castOf(l))if(!terrain[r]&&r!=='slime'&&r!=='pod'&&!brings[r]&&!p.set[r]&&ready[r]<l&&(most[r]||9)*(light[r]??quickly[r]??effort[r]??2)>=6&&Object.keys(p.set).length+!!p.extra+!!ruleOf[recipes[p.recipe].feature]<3&&!asks[p.extra]&&!asks[recipes[p.recipe].feature]&&!Object.keys(p.set).some(h=>clash(h,r)||alike(h,r)))sets.push({...p.set,[r]:Math.min(most[r]||5,4)});
   const easy=['rest','gift','opener','practice','debut'].includes(p.kind);let best=null;
   for(const set of sets)for(const collect of [0,1,2]){
    Object.assign(p,{collect,scenery:false,set,room:p.room||10});const g=goals(l).join();
    if(!g.includes('obstacles')||goals(l).length>3||g===goals(l-1).join()||g===goals(l+1).join())continue;
    const three=[l-2,l-1,l].some(s=>[s,s+1,s+2].every(mixed));if(three&&l>1000)continue;
    const near=lastClear(l)<3||[1,2].some(k=>goals(l+k).join()==='obstacles');// Slime comes back, so a level of nothing but slime can hang on the last drop. Bubbles alone are gone in six moves.
    if(!collect&&(near||set.slime||worth(set,p.room)<10||['debut','practice'].includes(p.kind)))continue;
    const twins=ten.filter(n=>n!==l&&look(n)===look(l)).length,same=ten.filter(n=>n!==l&&goals(n).join()===g).length,score=twins*10+same*4+(three?6:0)+(p.kind!=='rest'&&set!==sets[0]?3:0)+(easy&&!collect?60:0)+(collect?collect:cleared(l)>=l*.05?14:lastClear(l)<16?7:l%3*2);
    if(!best||score<best.score)best={collect,set,score};
   }
   Object.assign(p,was,best?{collect:best.collect,set:best.set,scenery:false,room:p.room||10}:{});
  }
 }
 // Two that ask for the same with the same things do not stand within three levels of each other.
 for(let l=304;l<=Math.min(LASTING,pages.length);l++){
  const p=pages[l-1],twin=()=>[l-3,l-2,l-1,l+1,l+2,l+3].filter(n=>pages[n-1]&&plain(pages[n-1])&&look(n)===look(l)).length;
  if(!plain(p)||p.kind==='debut'||!goals(l).includes('obstacles')||!goals(l).includes('color')||!twin())continue;
  const was=p.collect;
  for(const collect of [1,2,3]){p.collect=collect;const g=goals(l).join();if(collect!==was&&goals(l).length<=3&&!twin()&&g!==goals(l-1).join()&&g!==goals(l+1).join())break;p.collect=was}
 }
 // Mailboxes and bubbles go by the handful, and two safes are not a day's work. One sturdier kind from the same
 // cast joins them, where the board still has a place for a rule.
 for(let l=301;l<=Math.min(LASTING,pages.length);l++){
  const p=pages[l-1];if(!plain(p)||['debut','practice'].includes(p.kind)||p.pattern?.startsWith('b-')||!goals(l).includes('obstacles')||worth(p.set,p.room)>=12)continue;
  const ten=Array.from({length:9},(_,k)=>l-l%10+1+k),rulesOn=n=>[...Object.keys(pages[n-1].set||{}),...ruleOf[recipes[pages[n-1].recipe].feature]||[],...ruleOf[pages[n-1].extra]||[]],here=rulesOn(l);if(here.length>=3)continue;
  const pair=(a,b)=>ten.filter(n=>n!==l&&plain(pages[n-1])&&rulesOn(n).includes(a)&&rulesOn(n).includes(b)).length;
  const more=castOf(l).filter(r=>!terrain[r]&&r!=='pod'&&r!=='cache'&&!brings[r]&&(effort[r]||2)*(most[r]||6)>=6&&!['foil','vault'].includes(r)&&!here.includes(r)&&!(r==='slime'&&!p.collect)&&ready[r]<l&&!here.some(h=>clash(h,r)||alike(h,r))&&here.every(h=>pair(h,r)<(l>1000?2:3))&&worth({[r]:9},12)>=6)
   .map(r=>[r,ten.filter(n=>rulesOn(n).includes(r)).length*3+roll(l,r.length*7+r.charCodeAt(0))%3]).sort((a,b)=>a[1]-b[1])[0];
  if(more){p.set={...p.set,[more[0]]:Math.min(most[more[0]]||5,4)};if(goalsOf(p,recipes).length>3)delete p.set[more[0]]}
 }
 for(const p of pages)for(const k in p)if(p[k]===undefined)delete p[k];
}
// The most work these kinds can be on a board with this much room.
const light={mailbox:.5,bubble:.3,copier:.7,spotlight:.8,cache:.8,safe:1.2,memo:1};
const worth=(set,room)=>{const types=Object.keys(set);return types.reduce((n,t)=>n+Math.min(most[t]||9,room/types.length)*(light[t]??quickly[t]??effort[t]??2),0)};

// shapes: the 120 numbered cutouts. layouts: {level:shape} for first appearances.
// classic: the older pages for the same levels. filed: recipe/shape/extra combinations used elsewhere.
// budgets: one row per level from 1 on. boards: the drawings and scenes that volumes 2 and 3 bring, from
// benefits-boards.mjs and mail-boards.mjs.
export function drawCurriculum({shapes,recipes,layouts,classic,budgets,boards=[],filed=[],was=[],later=[],beyond=[],last=LAST}){
 const talkers=boards.flatMap(b=>b.talkers),scenesFor=level=>level<BENEFITS?scenes:[...scenes,...boards.slice(0,Math.floor((level-1)/1000)).flatMap(b=>b.laterScenes)];
 // Nothing is ever put on a space with fewer than two neighbors, so a drawing may not need one.
 const besides=(s,i)=>[i%9>0&&s.mask[i-1],i%9<8&&s.mask[i+1],s.mask[i-9],s.mask[i+9]].filter(Boolean).length;
 const holds=(s,t)=>{const {cells}=t;return s.n===9&&cells.length<=Math.floor(s.mask.filter(Boolean).length*.25)&&cells.every(i=>s.mask[i]&&besides(s,i)>1)};
 // Levels 1–300 were dealt around the boards that used to follow them, and stay exactly as they were.
 // later: the boards of 3,001–6,000, which were there before 301–1,000 were dealt again. Newer ones step aside themselves.
 const before=new Set(was),ahead=new Set(later),pages=[],drawn=[],lastRule={},lastShape={},lastScene={},done=new Set([...filed,...classic.slice(0,OPENING).map(p=>[p.recipe,p.shape,p.extra].join('/'))]);
 const sheetsFor=level=>shapes.slice(0,level<BENEFITS?100:101+Math.floor((level-BENEFITS)/50)),premiere=Object.fromEntries(Object.entries(layouts).filter(([n])=>n<=last).map(([n,id])=>[id,+n]));
 const space=s=>s.mask.filter(Boolean).length,closure=list=>[...new Set(list.flatMap(r=>[r,...brings[r]||[]]))];
 const since=(rule,level)=>level-(lastRule[rule]??introduced[rule]);
 let chapter;
 function fits(shape,list,level,kind){
  const room=space(shape),{id}=shape;
  if(premiere[id]>level)return false;
  if(kind==='debut'&&!plainSheets.includes(id))return false;
  if(kind==='boss'&&room<(level>1000?52:47)||kind==='practice'&&(room<50||awkward.includes(id)))return false;
  if(list.length>2&&room<45||list.length>4&&room<58)return false;
  if(list.includes('restore')&&['shelves','quadrants','staff-lift','crown'].includes(id))return false;
  if(list.some(r=>['cargo','pod'].includes(r))){
   // Parcels need two tall lanes.
   const lanes=Array.from({length:shape.n},(_,c)=>shape.rows.reduce((n,row)=>n+(row[c]==='1'),0)).filter(n=>n>=6);
   if(lanes.length<4||['shelves','quadrants'].includes(id))return false;
  }
  return true;
 }
 // Whoever has waited longest plays next, as long as they get along.
 function choose(level,count,pool,start=[],land=2){
  const picked=start.slice();
  for(const {rule} of pool.map(rule=>({rule,score:since(rule,level)+roll(level,rule.length*7+rule.charCodeAt(0)*31+rule.charCodeAt(1))%5})).sort((a,b)=>b.score-a.score)){
   const all=closure([...picked,rule]);
   if(picked.includes(rule)||all.length>count)continue;
   if(all.some((a,i)=>all.slice(i+1).some(b=>clash(a,b)||alike(a,b)))||all.filter(r=>terrain[r]).length>land)continue;
   picked.push(rule);
   if(all.length===count)break;
  }
  return picked;
 }
 // From 1,001 on every mix a cast allows is weighed. This stretch's leads count for more, whoever was away a while
 // too, and a pair that already shared a board in these ten levels counts for much less.
 let pairs,shown,previous=[],cleared=[];
 function mix(level,count,known,land){
  // From 2,001 on it also keeps away from what the level before had to clear, and from what the next one is about.
  const lead=leadOn(level,known),near=level<MAIL?[]:[...cleared,...closure([talkerOn(level+1)===level+1?talkers[Math.floor((level+1-BENEFITS)/10)].rules:[],debuts[level+1]||[],practice[level+1]||[]].flat())];let best=[],top=-Infinity;
  for(let bits=1;bits<1<<known.length;bits++){
   const set=known.filter((_,i)=>bits>>i&1),all=closure(set);
   if(all.length>count||set.some(r=>set.some(x=>brings[x]?.includes(r)))||all.filter(r=>terrain[r]).length>land||all.some((a,i)=>all.slice(i+1).some(b=>clash(a,b)||alike(a,b)&&!brings[a]?.includes(b)&&!brings[b]?.includes(a))))continue;
   let score=all.length*9+roll(level,bits)%6-(level<MAIL?0:set.every(r=>terrain[r])?60:Math.max(0,18-holdsOut(all))*2);
   for(const [i,r] of all.entries()){
    score+=Math.min(20,since(r,level))*.4+lead.includes(r)*5-(shown[r]||0)*3-previous.includes(r)*(level<MAIL?3:6)-near.includes(r)*(level<MAIL?9:22);
    for(const x of all.slice(i+1))score-=(pairs[[r,x].sort()]||0)*9;
   }
   if(score>top){top=score;best=set}
  }
  return best;
 }
 // What a case asks for. Never the same job twice running, and the one that has waited longest goes first.
 // From 1,001 on a parcel, a pocket, stitches or a repair always come with pieces to collect. Alone they are over in
 // four to seven moves, and no other deal helps.
 // A letter per goal: c1 to c3 colors, o obstacles, p parcels, m stitches.
 const lastJob={c1o:9};
 // From 1,001 on not three levels in a row of pieces to collect and something to clear either, whatever the number of colors.
 let families=[];
 const family=j=>(j.colors?'c':'')+(j.clear?'o':'')+j.key.replace(/^(c\d)?o?/,'');
 // From 2,001 on obstacles are there to be worked on. At most one board in ten asks for colors alone, and half of
 // those with obstacles end on them: see docs/what-falls-last.md. `stays` says whether this board
 // can, and `alone` whether its obstacles are enough without anything to collect.
 let plainAt=-99,spareAt=-9;const endings=[];
 function askFor(level,kind,types,land,all,set,stays,alone,free=true){
  const extra=(land.includes('cargo')||all.includes('pod')?'p':'')+(land.includes('seams')?'m':''),first=kind==='debut',easy=first||['practice','rest','gift'].includes(kind);
  const fixed=extra.length+land.filter(r=>['flap','restore'].includes(r)).length,jobs=[];
  const add=(colors,clear,wait=0)=>{if(colors+clear+fixed&&colors+clear+fixed<=3)jobs.push({colors,clear,key:(colors?'c'+colors:'')+(clear?'o':'')+extra,wait})};
  // Two boards of pieces and obstacles in a row: now it has to be something else, even if that is not quite by the rules.
  const third=level>=MAIL&&families[level-1]==='co'&&families[level-2]==='co';if(third&&stays)alone=true;
  // A drawing is there to be cleared. One that is gone in six moves asks for some pieces as well.
  if(kind==='talk'){add(1,1);add(2,1);if(level<MAIL?lasting(set,level):stays&&alone)add(0,1,level<MAIL?0:chapter.bare*12)}
  else if(types.length){
   add(1,1);
   // A drawing right before a lesson asks for two colors, so this one does not.
   if(!first&&!fixed&&!(level>=MAIL&&talkerOn(level+1)===level+1&&debuts[level+2]))add(2,1);
   // Nothing but clearing ends in a hunt for the last crate, so it is rare.
   if(level<MAIL){if(!first&&!fixed&&level>14&&!easy)add(0,1,22)}
   else if(!first&&!fixed&&stays&&alone)add(0,1,(easy?10:0)+chapter.bare*25);
   if(fixed&&level<BENEFITS)add(0,1);
   // Obstacles in the way, colors on the order.
   if(!first&&kind!=='practice'&&level>14&&(level<MAIL||fixed||third||!chapter.plain&&level-plainAt>=5)){
    // From 2,001 on it is saved for the place where it breaks up a row of pieces and obstacles.
    const wait=level<MAIL||fixed?6:chapter.plain?130:45;add(2,0,wait);if(!fixed)add(3,0,wait);if(level>40)add(1,0,wait);
   }
  }else{
   if(!fixed||!first)add(2,0);
   if(!fixed){add(3,0);if(level>14)add(1,0)}
   else{add(1,0);if(!easy&&level<BENEFITS)add(0,0)}
  }
  if(!jobs.length)add(1,0);
  const last=Math.max(0,...Object.values(lastJob)),score=j=>Math.min(30,level-(lastJob[j.key]??-30))-j.wait+roll(level,j.key.length*5+j.colors)%4-(lastJob[j.key]===last&&last?100:0)-(level>=BENEFITS&&families[level-1]===family(j)&&(families[level-2]===family(j)||talkerOn(level+1)===level+1||practice[level+1])?level<MAIL?60:300:0)
   -(level>=MAIL&&j.clear&&types.some(r=>cleared.includes(r))?70:0)
   // A drawing right before a lesson has little choice, so the level before it does not collect and clear as well.
   -(level>=MAIL&&j.clear&&talkerOn(level+1)===level+1&&debuts[level+2]?60:0);
  // A first lesson always asks for one color and the newcomer, so the case before it does not.
  const next=debuts[level+1]&&!terrain[debuts[level+1]];
  const pick=jobs.filter((j,_,all)=>!(next&&j.key==='c1o'&&all.length>1)).sort((a,b)=>score(b)-score(a))[0];
  lastJob[pick.key]=level;families[level]=family(pick);cleared=pick.clear?types:[];
  const ask={collect:pick.colors,...types.length&&!pick.clear?{scenery:true}:{}};
  if(level<MAIL)return ask;
  if(!pick.clear){if(!fixed&&!extra){plainAt=level;chapter.plain=1}return ask}
  // Obstacles alone always end on them. The rest takes turns, and the first of ten is now this and now that.
  // Never three of pieces and obstacles in a row with the same end.
  const turn=endings[level-1]===endings[level-2]?endings[level-1]:0,less=chapter.work*2<chapter.cleared+1+(Math.floor(level/10)%2);
  const ends=!pick.colors||!first&&stays&&free&&(turn?turn==='colors':less)?'obstacles':'colors';
  endings[level]=ends;
  chapter.cleared++;if(!pick.colors)chapter.bare++;if(ends==='obstacles')chapter.work++;
  return {...ask,ends};
 }
 for(let level=1;level<=last;level++){
  // 301 starts with a clean memory. What changes in 1–300 later never moves a measured board past it.
  if(level===301){
   for(const o of [lastRule,lastShape,lastScene,lastJob])for(const k in o)delete o[k];
   for(const p of pages)done.delete([p.recipe,p.shape,p.extra].join('/'));
  }
  // So does 1,001, and again at every later release, so that each thousand can go out by itself.
  if(level===BENEFITS){
   for(const o of [lastRule,lastShape,lastScene,lastJob])for(const k in o)delete o[k];
   done.clear();for(const k of [...beyond,...earlyToo,...pages.slice(300).map(p=>[p.recipe,p.shape,p.extra].join('/'))])done.add(k);
  }
  if(level===MAIL){
   for(const o of [lastRule,lastShape,lastScene,lastJob])for(const k in o)delete o[k];
   done.clear();for(const k of [...earlyMail,...pages.slice(300).map(p=>[p.recipe,p.shape,p.extra].join('/'))])done.add(k);
  }
  const unit=level%10||10,era=Math.min(9,Math.floor(level/100)),cap=limit(level),late=level>=BENEFITS,fast=volumeRule(level),talker=late&&talkerOn(level)===level?talkers[Math.floor((level-BENEFITS)/10)]:null;
  if(unit>9||fast)cleared=[];
  if(unit===1){chapter={shapes:new Set(),scenes:new Set(),cleared:0,work:0,bare:0,spare:0};pairs={};shown={}}
  const boss=unit===10,debut=debuts[level],drill=practice[level],show=!late&&showpiece(level);
  const kind=late?partOn(level):debut?'debut':drill?'practice':boss?'boss':show?'show':hardFile(level)?'hard':unit===7?'rest':unit===1?'opener':unit===9||unit===5&&level<=40?'peak':'build';
  const quiet=Object.values(foldLevels).includes(level)||level===AIR||giftLevels[level];
  let sheet,all=[];
  if(level<=OPENING){
   sheet={...classic[level-1]};all=pageRules(sheet,recipes[sheet.recipe]);
  }else if(fast){
   // A short puzzle with one goal. Once the rule is familiar, terrain or a few soft obstacles join it.
   const mixed=volumeReady[fast]<level,mail=byMail(fast),card=mail?volumePractice[level]?'practice':'mailroom':'benefits',known=castOf(level).filter(r=>ready[r]<level),turn=roll(level,3)%3;
   // A lost letter needs its column for itself. Mail has longer ways than a clip, so nothing may lie on them either.
   const lands=known.filter(r=>(fast==='letters'?['seams']:['wind','current','seams','portals']).includes(r)),soft=mail?[]:known.filter(r=>['bubble','crate','tape','ink','slime','paperwork','payroll','glue','wax','ribbon'].includes(r));
   const pool=!mixed||!turn?[]:turn===1&&lands.length?lands:soft.length?soft:lands,guest=pool.sort((a,b)=>since(b,level)-since(a,level))[0];
   all=guest?closure([guest]):[];
   const extra=terrain[guest]||'',cards=guest&&!extra?[solo[guest]]:unit===1?['first',card]:[card,'first'];
   const order=(layouts[level]?[shapes.find(s=>s.id===layouts[level])]:sheetsFor(level).filter(s=>fits(s,all,level,kind)&&s.n===9&&middle.every(i=>s.mask[i])))
    .map(s=>({s,score:(level-(lastShape[s.id]??-60))+roll(level,s.id.length*13+s.id.charCodeAt(0))%14})).sort((a,b)=>b.score-a.score);
   let recipe,found;
   for(recipe of cards)if(found=order.find(({s})=>!chapter.shapes.has(s.id)&&!done.has([recipe,s.id,extra].join('/'))))break;
   if(!found)throw Error('No sheet for level '+level);
   sheet={recipe,shape:found.s.id,moves:12,amount:0,colors:5,extra,seed:0,kind,fastener:fast};
   if(mail){const tier=mailTier(fast,level);Object.assign(sheet,{tier,size:mailSize[fast][tier]})}
   if(guest&&!extra)Object.assign(sheet,{set:{[guest]:6},amount:6,scenery:true});
   // Not a Popper or a Rocket beside the clips. One tap would finish the whole level.
   if(mixed&&!guest&&!mail)sheet.giftPower=(fast==='clips'?['plane','col','kite','fan']:['row','plane','bomb','col','kite','fan'])[Math.floor(level/10)%(fast==='clips'?4:6)];
  }else{
   const known=castOf(level).filter(r=>ready[r]<level),tactic=boss?tacticFor(level):null;
   const mine=boss?closure(bossRules((level/10-1)%BOSSES.length,finale(level),tactic)):[];
   let list;
   if(debut)list=[debut];
   else if(talker)list=talker.rules;
   // The first practice is the rule alone. Later ones may bring one old friend.
   else if(drill){
    const friends=Number(level>40&&level-introduced[drill]>2);
    list=choose(level,closure([drill]).length+friends,known.filter(r=>!terrain[r]||level>100),[drill]);
   }
   else if(boss)list=choose(level,Math.max(0,cap-mine.length),known.filter(r=>!mine.some(m=>m===r||clash(r,m))&&!['cargo','pod','flap','restore'].includes(r)));
   else if(kind==='rest')list=choose(level,Number(level>=MAIL||Math.floor(level/10)%3>0),known.filter(r=>treats.includes(r)));
   else if(late)list=mix(level,{gift:level<MAIL?1:2,build:unit===3||unit===8?3:2}[kind]??3,known,kind==='gift'?1:2);
   else{
    const want=show?castOf(level).length:kind==='hard'?3:quiet?1:level<=18?1:
     level<=60?({1:0,5:2,9:2}[unit]??1):level<=100?({1:0,3:2,5:2,6:2,9:2}[unit]??1):({1:1,4:1,8:3,9:3}[unit]??2);
    list=choose(level,want,known,[],show?1:2);
   }
   all=closure(list);
   // The scene with the most of these rules names the board. Anything left over joins it.
   const land=all.filter(r=>terrain[r]),plain=kind==='debut'||kind==='practice'&&all.length===closure([drill]).length&&!scenes.some(s=>s.rules.join()===drill&&!lastScene[s.id]);
   const tale=s=>({id:s.id,pattern:s.pattern==='show'?['ring','twin','checker','corners'][Math.floor(level/50)%4]:s.pattern,rules:s.rules});
   const options=talker?[{id:talker.id,pattern:talker.id,rules:talker.rules}]:plain?[{id:solo[debut||drill],rules:[debut||drill]}]:
    scenesFor(level).filter(s=>(s.pattern==='show')===show&&s.rules.every(r=>all.includes(r))&&(s.rules.length||show||!all.length)).map(s=>{
     const rest=land.filter(r=>!s.rules.includes(r));
     if(rest.length>1)return null;
     return {...tale(s),score:s.rules.length*40+(level>=MAIL&&!show&&outside.includes(s.pattern)!==s.rules.some(r=>lingers.includes(r))?30:0)+(lastScene[s.id]?Math.min(120,level-lastScene[s.id]):170)-(chapter.scenes.has(s.id)?400:0)+roll(level,s.id.length+s.id.charCodeAt(3))%25};
    }).filter(Boolean).sort((a,b)=>b.score-a.score);
   if(!options.length)options.push({id:all.length?solo[all[0]]:'first',rules:all.slice(0,1)});
   let pick=null;
   for(const strict of [true,false]){
    for(const o of options){
     // A scene lays out its first terrain itself. A second one, its own or the board's, comes as the extra.
     const own=o.rules.filter(r=>terrain[r]).slice(1),rest=[...level>300?own:[],...land.filter(r=>!o.rules.includes(r))],extra=talker?.extra||(rest.length?terrain[rest[0]]:'');
     const order=(layouts[level]?[shapes.find(s=>s.id===layouts[level])]:sheetsFor(level).filter(s=>fits(s,all,level,kind)&&(!talker||holds(s,talker))))
      .map(s=>({s,score:(level-(lastShape[s.id]??-60))+roll(level,s.id.length*13+s.id.charCodeAt(0))%14})).sort((a,b)=>b.score-a.score);
     const found=order.find(({s})=>!(strict&&chapter.shapes.has(s.id))&&!done.has([o.id,s.id,extra].join('/'))&&!(level<=300?before:ahead).has([o.id,s.id,extra].join('/'))&&!(level>300&&early.has([o.id,s.id,extra].join('/'))));
     if(found){pick={...o,shape:found.s.id,extra};break}
    }
    if(pick)break;
   }
   if(!pick)throw Error('No layout for level '+level+' '+list);
   const types=all.filter(r=>!terrain[r]),narrow=space(shapes.find(s=>s.id===pick.shape))<52;
   const easy=['debut','practice','rest','gift'].includes(kind);
   const colors=level<AIR||easy||boss&&roll(level,5)%3||narrow||all.includes('cargo')||all.includes('restore')||level!==AIR&&roll(level,6)%2?5:6;
   const work=({debut:7,practice:8,rest:7,gift:9,climb:12,talk:12,opener:8,build:11,peak:13,show:16,hard:15,boss:6}[kind]+(easy?0:Math.min(3,era*.5)))-land.length*(easy?1:1.5);
   sheet={recipe:pick.id,shape:pick.shape,moves:24,amount:0,colors,extra:pick.extra,seed:0,kind};
   if(pick.pattern)sheet.pattern=pick.pattern;
   if(talker){sheet.set={...talker.set};sheet.amount=setList(sheet.set).length}
   else if(types.length){
    sheet.room=Math.floor(space(shapes.find(s=>s.id===pick.shape))/4)-1;
    sheet.set=trim(stock(types,Math.max(types.length,work),sheet.pattern?9:6),sheet.room);sheet.amount=setList(sheet.set).length;
   }
   if(boss){
    sheet.bossHP=level===3000?460:level===2000?430:late?330+Math.floor((level-BENEFITS)/100)*3:level===300?330:level===LAST?390:Math.min(330,({10:110,20:135,30:150,40:160,50:185}[level]||180+Math.floor(level/10)*3));
    if(tactic)sheet.tactic=tactic;
   }else{
    const wide=Math.floor(space(shapes.find(s=>s.id===pick.shape))*.32)-1;
    const heavy=level<MAIL||talker?sheet.set:types.length?trim(stock(types,Math.max(types.length,work*(easy?2:1.8)),14),wide):null;
    // A few may stay on three boards in ten at most, never on two in a row, and only where there is something to
    // choose from. Only such a board may end on its obstacles. The third is for one that asks for nothing else.
    const choice=chapter.spare<3&&spareAt!==level-1&&!noChoice.has(level)&&setList((talker?sheet.set:heavy)||{}).length>=CHOICE;
    Object.assign(sheet,askFor(level,kind,types,land,all,sheet.set,choice&&canLast(heavy,pick.pattern),load(heavy)>=BARE,chapter.spare<2||chapter.bare>0));
    if(sheet.ends==='obstacles'&&!talker)Object.assign(sheet,{set:heavy,room:wide});
    // Where obstacles fall last, or wait in a corner or for a power, a few of them may stay.
    if(choice&&(sheet.ends==='obstacles'||chapter.spare<2&&setList(sheet.set||{}).length>=CHOICE&&sheet.ends&&types.some(t=>['foil','vault','desk','archivebox'].includes(t)||outside.includes(sheet.pattern)&&lingers.includes(t)))){sheet.spare=true;spareAt=level;chapter.spare++}
    if(sheet.ends&&!talker&&!debut&&!drill){
     const rest=types.filter(t=>!stubborn.includes(t));
     if(!sheet.spare&&rest.length&&rest.length<types.length)sheet.set=trim(stock(rest,Math.max(rest.length,work),sheet.pattern?9:6),sheet.room);
     // Two matches right on them, and hardly any come by: not at the rim.
     if(outside.includes(sheet.pattern)&&Object.keys(sheet.set).some(t=>lingers.includes(t)))sheet.pattern='core';
    }
    if(colorToo.has(level))Object.assign(sheet,{collect:1},colorsToo[level]);
    if(sheet.spare&&Object.keys(sheet.set).length>1){sheet.only=leader(sheet.set);if(!talker)sheet.set=leadBy(sheet.set,sheet.only)}
    // A volume's file knows no empty fields.
    for(const k of ['ends','spare'])if(sheet[k]===undefined)delete sheet[k];
    const many=sheet.collect;
    if(sheet.ends==='obstacles'){
     sheet.collection=(many>1?13:20)-(easy?4:0);sheet.colors=5;
     if(!sheet.pattern&&types.some(t=>lingers.includes(t)))sheet.pattern='core';
    }
    else sheet.collection=(many>2?17:many>1?22:types.length||land.length?28:32)+Math.min(6,Math.floor(era*.7))-(level<=40?4:0)-(easy?4:0);
    const toys=['row','plane','bomb','prism',...Object.entries(giftLevels).filter(([n])=>n<level).map(([,p])=>p)];
    const powerOnly=types.some(t=>t==='foil'||t==='vault'),nth=(Math.floor(level/10)*3+unit)%toys.length;
    if(giftLevels[level])sheet.giftPower=giftLevels[level];
    else if(powerOnly&&(easy||all.length>2))sheet.giftPower=debut?'row':'plane';
    else if(['rest','show','gift'].includes(kind)||(unit===4||unit===8)&&!easy)sheet.giftPower=toys[nth];
    // A breather with nothing in the way starts with two powers to play with.
    if(kind==='gift'||kind==='rest'&&!all.length)sheet.secondGift=toys[(nth+1+Math.floor(level/50)%2)%toys.length];
   }
   lastScene[pick.id]=level;chapter.scenes.add(pick.id);
   for(const r of mine)all.push(r);
  }
  if(fast){chapter.scenes.add(sheet.recipe)}
  for(const r of all)lastRule[r]=level;
  if(late){for(const [i,r] of all.entries()){shown[r]=(shown[r]||0)+1;for(const x of all.slice(i+1)){const k=[r,x].sort();pairs[k]=(pairs[k]||0)+1}}previous=all}
  // From 2,001 on the plan looks at what its neighbours really hold.
  drawn.push({...sheet});if(level<=300||level>LASTING)fit(sheet,level,budgets[level-1]);
  chapter.shapes.add(sheet.shape);lastShape[sheet.shape]=level;
  done.add([sheet.recipe,sheet.shape,sheet.extra].join('/'));
  // The mail's second round of the day has a name of its own.
  if(sheet.recipe==='mailroom'&&unit===7)sheet.recipe='secondpost';
  pages.push(sheet);
 }
 // A level keeps its plan unless its own row asks for the other one, with a fifth number.
 plainPlan.splice(0,Infinity,...drawn);const other=pages.map(p=>({...p}));workForIt(other,recipes);workPlan.splice(0,Infinity,...other.map(p=>({...p})));
 for(let level=301;level<=Math.min(LASTING,last);level++){if(typeof budgets[level-1]?.[4]==='number')pages[level-1]=other[level-1];fit(pages[level-1],level,budgets[level-1])}
 return pages.map((page,i)=>bigPage(i+1,page,setList));
}
