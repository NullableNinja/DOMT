import {caseOf} from './boss-order.mjs';
import {orderFor,trackOrder} from './orders.mjs';
import {ownMoves} from './spend.mjs';
import {pursePay} from './coins.mjs';
import {sparePay} from './spare-coins.mjs';
import {toughPay} from './tough.mjs';
import {BOUNTY} from './arrivals.mjs';
import {dropStep,keepLongest} from './ladder.mjs';
import {runPay,startRow,endRow,inARow} from './streak.mjs';
import {timesItems} from './caseweek.mjs';
import {payErrands} from './events.mjs';
import {countGoals,tallyMove} from './daygoals.mjs';
import {FILE_PAY,fileOn,isFile,oldCase,beats} from './today-file.mjs';
import {giveCup,countWin} from './cocoa.mjs';
import {isOpen} from './schedule.mjs';
// Save data and rewards stay independent of the view and the animation loop.
import {NEW_CHAPTERS,BOSSES,COMP,officeStatus,EQUIPMENT} from './office.mjs';
import {helpFor,onDuty,useSkill,chargeUp} from './crew.mjs';
import {CLASSIC,CAMPAIGN_LENGTH} from './level-catalog.mjs';
import {keepFolds,rememberFolds} from './curriculum.mjs';
import {rankUp} from './ranks.mjs';
import {makeLevel,suggest,move,bookFolds,REDEAL} from './engine.mjs';
const memos=[
 ['Welcome to Lost & Found. Your first assignment is to find the rest of the office.','Pip dives into the returns bin and comes up wearing twelve identification badges.','Someone filed the fire exit under F. Something filed under F is smoking.'],
 ['Pip crawls through the sign and finds a box on the other side.','The box has a smaller box and two weeks of unopened mail inside.','Knocking from inside the mail gets louder every time Pip stamps a letter.'],
 ['The map is upside down. Professor Hoot insists the building is.','Pip rotates the map. A floor falls out of the margin.','A note reads “Attendance mandatory. Bring a spare pencil and a spare floor.”'],
 ['The desk is licking its lips. There is a tiny trail of crumbs on the blotter.','Pip baits the trap with a sandwich labeled Confidential.','The trap disappears. The label comes back with a little tooth mark.'],
 ['The address on the sock leads to a locked laundry basket.','The basket rattles. A second sock knocks back.','A form slides out. Defeating the occupant requires written permission.'],
 ['The invoice has roots. Pip plants it in the tip jar.','A leaf shaped like a dollar sign unfolds over the desk.','Each leaf has earned interest. Someone is going to have to prune it.'],
 ['Pip follows a trail of coins to a till behind the stairs.','The drawer is full of crumbs. One has an invoice for lunch.','A pearl clicks into the lock and the drawer meows.'],
 ['A number one is wandering the hall with a tiny suitcase.','Pip finds the other digits sitting in numerical order.','Every time the count gets to nine, a mouse starts over.'],
 ['The mileage claim has been stapled to the carpet.','The staple goes through three floors and a wedding invitation.','Pip gets a pair of pliers. The staple gets a lawyer.'],
 ['Pip submits every bill. A raven eyes the grand total.','One cent is missing. Everyone holds very still.','A shiny copper penny drops out of the raven’s hat.'],
 ['The receipt leads to a room full of balloons and filing cabinets.','A form asks Pip to rate the party on a scale from ten to ten.','The balloons deflate. A whistle demands more enthusiasm.'],
 ['The rota has Pip down for Monday, every Monday, twice.','Tuesday is on vacation. Wednesday has called in sick.','Someone has scheduled an extra Monday during lunch.'],
 ['A change of job title requires the right stamp.','Pip is promoted from pencil to mechanical pencil.','The stamp is the size of a sofa. The sofa is marked Approved.'],
 ['The mail team would also like to be people again.','A pigeon from Legal drops off seven copies of the same feather.','Someone clicks Reply All. The windows go dark.'],
 ['Pip brings the signed releases to the head of HR.','The waiting room chairs have all been placed on probation.','A sign says “My door is always open.” The handle is on the inside.'],
 ['The archive is arranged by the sound a drawer makes.','Pip starts with the squeaks and works up to the bangs.','One drawer purrs. That seems promising.'],
 ['The label marked Original has a bite out of the O.','Pip follows a fine powder of punctuation into the stacks.','The night light clicks on. Two huge wings blot it out.'],
 ['The floor plan is printed on the back of a postage stamp.','A tiny door in a footnote opens onto a tiny lecture hall.','The professor peers through the glass from the other side.'],
 ['The conveyor leads into a cold room stacked with boxes.','A very small iceberg floats past with a very large invoice.','The boxes have elected a larger box to speak for them.'],
 ['The paper teeth start moving. Pip grabs the nearest loose thread.','Long ribbons of meeting minutes flutter out of a slot.','A shred of evidence reads “Do not feed after midnight.” It is midnight.'],
 ['The help desk number is missing a digit. Something ate it.','Pip sets a trap with a sugar cube and a shift key.','A tongue darts out. The shift key disappears.'],
 ['A long cable leads back to a ringing phone.','Pip answers. A string quartet starts warming up.','After half an hour a bat taps the glass, holding a tiny baton.'],
 ['The password works. The pointer makes a beeline for the fridge.','Pip follows the crumbs across a giant mouse pad.','The arrow disappears down a hole under the server rack.'],
 ['The ceiling fan is plugged into the entire city.','Pip finds the power button underneath a safety cover.','A sticker on the cover asks whether Pip has tried a restart.'],
 ['The ancient ticket scrolls over the desk and down the hall.','At the bottom, Pip finds a status field reading Almost.','The ticket changes its own priority from Low to Enormous.'],
 ['The executive elevator wants an authorization stamp.','The first stamp lands on the floor. The second lands on the ceiling.','Pip notices a tiny elevator button on the back of the stamp.'],
 ['A van circles the roof like a very heavy pigeon.','Pip makes a landing strip out of canceled flight vouchers.','The van signals left. The pigeon signals straight down.'],
 ['An expensive stapler is guarding the minutes of the last meeting.','The guest list consists of the stapler and seventeen empty chairs.','A metal jaw snaps shut on the only page with a signature.'],
 ['A corner office has appeared where two corridors used to meet.','Pip knocks. A goose asks to see the deputy.','The deputy asks to see the goose. There is only one chair.'],
 ['The warm photocopier is printing one final assignment.','It reads “Locate the person responsible.” A tail curls around the tray.','The CEO slides over a permission slip and rests one paw on the signature line.']
];
const reviews=[
 'A hare in a green visor has wrapped Professor Hoot in red tape. Meet Redline, the department’s correction officer.',
 'Sporelord sneezes beneath a strip of red tape. Redline has discovered a rounding error in a mushroom.',
 'Stapleton snaps at the tape. Redline has attached a nine-page objection to the pliers.',
 'Rota is stuck to the calendar. Redline has declared Monday a protected species.',
 'Every squeaking drawer is taped shut. Redline has impounded Tabby for unauthorized napping.',
 'Redline has frozen the shipment. Even Boximus Prime is tangled in red tape.',
 'Redline catches the wireless mouse. This time a piece of the tape is stuck to the hare’s own foot.',
 'The rubber stamp is missing. Redline has taped it to Stampede Jr. for safekeeping.',
 'Vice whispers that Redline has been keeping everyone away from the last office. The hare looks terrified.'
];
export const CHAPTERS=memos.map(([intro,third,sixth],i)=>{
 const boss=BOSSES[i];
 if(boss.rival)sixth=reviews[BOSSES.slice(0,i).filter(b=>b.rival).length];
 return {intro,third,sixth,face:'“'+boss.intro+'”',end:boss.defeat};
}).concat(NEW_CHAPTERS);
export const GIFTS=COMP.map(c=>[c.skill,c.tool,c.cost]);
export const MOVES=COMP.map(c=>c.moves);
// The tool a world pays at its third, sixth and tenth win.
export const TOOL_WINS={3:'cut',6:'cross',10:'prism'};
// The first thirty levels are won with the board, so the free tools start slowly.
const SETTLING=30;
export const toolFor=(level,wins)=>level>SETTLING||wins===10?TOOL_WINS[wins]:undefined;
export const chaptersDone=(s,id)=>Array.from({length:10},(_,n)=>s.stars[10*id+1+n]?1:0).reduce((a,b)=>a+b,0);
export const totalStars=s=>Object.values(s.stars).reduce((a,b)=>a+b,0);
export const dayIndex=(date=new Date())=>Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
export function init(s){
 s.paydays??={};s.streak??=0;
 const migrated=s.version===1||s.version==null&&s.highest>1;
 s.version=2;s.mastery??={};keepFolds(s);rememberFolds(s);
 s.stats={clears:0,made:0,fired:0,paired:0,bestChain:0,score:0,skills:0,prisms:0,dailies:0,...s.stats};
 s.bests??={};s.medals??={};s.milestones??={};s.days??={last:-2,run:0,best:0};
 s.companions??={0:1};s.companions[0]??=1;
 if(migrated)for(const c of COMP)if(s.stars[c.first])s.companions[c.sprite]??=1;
 if(!s.companions[s.equipped])s.equipped=0;
 for(const key of ['journey','trial','challenge','replay']){
  const b=s[key];if(!b)continue;
  b.partner??=s.equipped;b.charge??=0;b.uses??=0;
  // Preserve recruit credit on the original five boss patterns for pending v1 boards.
  if(migrated&&b.boss!=null&&!b.rewarded&&b.boss<5)b.legacyRecruit=b.boss+1;
 }
 return s;
}
export function prepBoard(s,b){
 if(b!==s.journey)endRow(s);
 if(s.mode==='journey'&&s.streak>=10&&isOpen(s,'streak')&&!s.stars[b.level])b.superConfetti=true;
 const help=helpFor(s,onDuty(b,b.partner||0));
 b.moves+=help.moves+help.again;b.initialMoves=b.moves;
 b.charge=help.charge;b.chargeBonus=help.perMove;b.winBonus=help.coins;
 return b;
}
const requests=[
 'Please find the original copy of this duplicate.',
 'A stamp has approved itself. We need a second opinion.',
 'Return all borrowed Tuesdays before the weekend.',
 'Someone has been eating the evidence alphabetically.',
 'The outgoing mail is coming back in.',
 'Recover one lunch marked Missing, possibly delicious.',
 'The waiting list is asking for a chair.',
 'Please investigate an unauthorized use of glitter.',
 'Relocate the emergency exit to this building.',
 'The copier has submitted a complaint in triplicate.',
 'Match the lost gloves. A handshake depends on it.',
 'Locate the employee who keeps clocking in as Tomorrow.',
 'The ink department has run out of the letter I.'
];
const dailyPool=CLASSIC.slice(0,300).flatMap((p,i)=>p.colors===5&&i>4&&i!==7&&(i+1)%10!==0?[i+1]:[]);
// Prevalidated dates use tiny base-20 offsets to keep startup cheap on mobile.
// Each day has a unique variant, a legal initial Book Fold and a no-tool win
// with >=3 moves to spare. Outside this range use the local solver at launch.
const offsets=
 '0000000000010000000000000000000010000000000000100000000004000000000010002000010000000000010000000000'+
 '0000010000000000000000100000200000000000000000000000000000000000000000000000000000000000000000001000'+
 '0000000010000000000000000000020000020000000000000000000000000000000000000000000000000000000000100000'+
 '0000000000000000001000000000000000000000000000000300000000000000000000000000000000000000000000000000'+
 '0000000000000000000000000000001000000000000000000010000000000100000000000000000000000000001000000001'+
 '0000000000000000000000000000000000000000000000000010000000001000000000000000000000000000000000000010'+
 '0000000000002000100000000001000000000000000000000000010000000000000000000000010000000000000001000000'+
 '0000000000010000000000000000000000000010001000000000000000000010000000000000000000000000000000000100'+
 '0000000000000000000000000000000020300010000000000000000000000000000000000000000000000000000000000000'+
 '0000010000000000000010000000000000100000000000000000000000000000000000000000000000000000000000000000'+
 '0000000000100000300000000000000000000000000000000000002130000000000000000000000000000000000000000000'+
 '0000000000000000000000000020000001000000000000000000000000000000000100000000000000100000000000000000'+
 '0000200000000000000000000000100000001010000000000000100000000000000000000000000000200000000001000000'+
 '0000000100000000000000000010000000000003000000000010000000000000000000000000001000000002000000000000'+
 '0000200000020000001000000000000000000000000000000110010000000000000000100000010000000000000000000020'+
 '0000000000000001000000000000000000000102000000000000000000000000000100100000000000000000000000000000'+
 '1000000000000000000000000000000003000000000100000000000000000000000001001000000000000000000000000000'+
 '0000000000040000000000000000000000000200000000000001000000000000100000000000000000000000000000000000'+
 '0000000000000000000001000000000002000000000000000000001000000000000000000000000000000000000000001000'+
 '1001000000000000000000000000000000000000000000000000000000100000100000010000000001010000000000000000'+
 '0000000001010002000000000000000000000000000200000000000000000000000000100000000000010000000100010000'+
 '0000000000000000200020000000000000000000000000000000000000000000000100000000000000000000000000000000'+
 '0000010000000000000010000000000011001000000000020000000000000000000000000000030001000000000020000000'+
 '0000000000000000000000000100000000000030000000001000001000000000000000100000000000000000300000000000'+
 '0000000000100000000000000100000000001000000000000000000000100000000000000000000000000000100000000403'+
 '000000000000000000000000000000000000000000000001000000000000';
export function dailyConfig(index){
 const board=dailyPool[((index*47)%dailyPool.length+dailyPool.length)%dailyPool.length];
 const subject=requests[Math.abs(index)%requests.length],meta={subject,stamped:false,bonus:'Win using a fold · +25 coins'};
 const slot=index-20454;
 if(slot>=0&&slot<offsets.length)return {board,variant:index*20+parseInt(offsets[slot],20),...meta};
 let variant=(Math.imul(index,0x45d9f3b)>>>0)||1;
 let s=makeLevel(board,variant);
 if(bookFolds(s).length){
  while(s.status==='playing'){
   const m=suggest(s);
   if(!m)break;
   const r=move(s,m.a,m.b,{record:false});
   if(!r.valid)break;
   s=r.state;
  }
 }
 if(s.status!=='won')variant=0;
 return {board,variant,...meta};
}
export const redealSeed=(index,k)=>REDEAL+((Math.imul(index*31+k,0x9e3779b1)>>>5));
// The day's counters, and how Today's File went. The table decides the board, never the save.
export function today(s,index=dayIndex()){
 const f=fileOn(index);
 if(s.day?.id!==index){
  payErrands(s);
  return s.day={id:index,...f,attempts:0,best:0,spare:0,won:false,stamped:false,claimed:[],pieces:0,made:0,combo:0,wins:0,paired:0,fired:0};
 }
 // A daily puzzle from before Today's File steps aside, unless it is half played.
 if(!isFile(s.day,index)&&!oldCase(s,index)){Object.assign(s.day,f,{attempts:0,best:0,spare:0,won:false});delete s.day.subject;delete s.day.bonus}
 return s.day;
}
export const BADGES=[
 ['First fold','Win one level',s=>Object.keys(s.stars).length,1],
 ['Paper engineer','Make 25 powers',s=>s.stats.made,25],
 ['Double trouble','Combine 5 pairs',s=>s.stats.paired,5],
 ['Full of confetti','Make 5 Confetti',s=>s.stats.prisms,5],
 ['Paper storm','Reach a 5× cascade',s=>s.stats.bestChain,5],
 ['Fold together','Use 10 coworker skills',s=>s.stats.skills,10],
 ['Morning editions','Solve Today’s File 3 times',s=>s.stats.dailies,3],
 ['Paper parade','Clear 2,500 pieces',s=>s.stats.clears,2500],
 ['Friends in folds','Have six coworkers',s=>Object.keys(s.companions).length,6],
 ['Master binder','Earn 150 stars',totalStars,150],
 ['The last line','Finish world 6',s=>+!!s.stars[60],1],
 ['A new volume','Beat level 100',s=>+!!s.stars[100],1],
 ['All hands','Hire all 24 coworkers',s=>Object.keys(s.companions).length,24],
 ['Signed and filed','Defeat the CEO',s=>+!!s.stars[300],1],
 ['Office manager','Win every level on floors 1 to 6',s=>EQUIPMENT.filter((_,i)=>officeStatus(s,i).equipped).length,6],
 ['Gold standard','Earn 600 stars',totalStars,600]
];
export function medals(s){
 const earned=[];
 BADGES.forEach(([name,,measure,goal],i)=>{if(!s.medals[i]&&measure(s)>=goal){s.medals[i]=true;s.coins+=30;earned.push(name)}});
 return earned;
}
export function recordMove(s,board,frames,skill=false,tool=false,index=dayIndex()){
 const d=today(s,index),st=s.stats,before=s[s.mode];
 if(s.mode==='trial'||(s.mode==='challenge'&&board.day!==index))return;
 if(s.mode!=='challenge')trackOrder(board,frames);
 let count=0,made=0,fired=0,paired=0,prisms=0,chain=0;
 for(const f of frames)if(f.kind==='clear'){
  count+=f.indices.length;chain=Math.max(chain,f.chain||0);made+=f.created?.filter(i=>f.state.tiles[i]?.p).length||0;
  prisms+=f.created?.filter(i=>f.state.tiles[i]?.p==='prism').length||0;
  if(f.powerFX?.some(p=>p.combined)){paired++;fired+=2}
  fired+=f.powerFX?.filter(p=>!p.combined&&!p.skill).length||0;
 }
 // Scissors, Crosscut and Confetti draw their own effects. Those are not powers that went off.
 fired=Math.max(0,fired-({cut:1,cross:2,prism:1}[tool]||0));
 if(skill){useSkill(board);st.skills++}
 else if(!tool&&s.mode!=='challenge')chargeUp(board,count);
 st.clears+=count;st.prisms+=prisms;st.bestChain=Math.max(st.bestChain,board.combo);
 d.pieces+=count;d.combo=Math.max(d.combo,chain);
 for(const [k,n] of Object.entries({made,fired,paired})){st[k]+=n;d[k]+=n}
 countGoals(s,{...tallyMove(before,frames),fired,pairs:paired,skills:+skill},index);
}
// Bought moves never earn stars.
export function starsFor(b){const left=ownMoves(b);return left>=Math.ceil(b.initialMoves*.25)?3:left>=Math.ceil(b.initialMoves*.1)?2:1}
export function finishBoard(s,b,index=dayIndex()){
 if(b.rewarded||b.status==='playing')return false;
 b.rewarded=true;b.reward=0;
 if(s.mode==='trial')return true;
 if(b.status==='lost'){if(s.mode==='journey'){dropStep(s,b);delete b.superConfetti}return true}
 delete b.lostStreak;delete b.lostCaught;
 const d=today(s,index),file=s.mode==='challenge'&&isFile(b,b.day);
 // Midnight can pass during a file. The board in hand still counts for the day it belongs to.
 if(s.mode==='challenge'&&b.day!==index&&!(file&&b.day===index-1))return true;
 d.wins++;s.stats.score+=b.score;
 if(file){
  const now=b.day===d.id,spare=ownMoves(b),first=now?!d.won:s.days.last<b.day;
  if(now){
   b.personalBest=beats({spare,score:b.score},d.won?{spare:d.spare||0,score:d.best}:null);
   if(b.personalBest){d.best=b.score;d.spare=spare}
   d.won=true;
  }
  if(first){s.stats.dailies++;s.days.last=b.day;b.reward=FILE_PAY}
 }else if(s.mode==='challenge'){
  // The last Case of the Day, begun before Today's File replaced it. It pays what it promised.
  if(!d.stamped&&b.foldUsed){b.stampBonus=25;d.stamped=true}
  if(s.days.last!==index){
   s.stats.dailies++;
   s.days.run=s.days.last===index-1?s.days.run+1:1;
   s.days.last=index;s.days.best=Math.max(s.days.best,s.days.run);
   b.reward=70+Math.min(5,s.days.run)*10;
  }
  b.reward+=b.stampBonus||0;
 }else{
  const n=b.level,old=s.stars[n]||0,stars=starsFor(b),spare=sparePay(s,b);
  b.first=!old;
  b.personalBest=b.score>(s.bests[n]||0);
  s.bests[n]=Math.max(s.bests[n]||0,b.score);
  s.stars[n]=Math.max(old,stars);
  b.reward=old?Math.max(0,stars-old)*10:25+stars*10+(b.boss!==null?45:0)+(b.winBonus??(b.partner===4?10:0))+pursePay(b)+(old?0:toughPay(n))+spare;
  const order=orderFor(b);
  if(order&&b.masteryCount>=order.target&&!s.mastery[n]){
   s.mastery[n]=true;b.masteryAward=true;b.reward+=20;
  }
  if(b.first){
   s.highest=Math.max(s.highest,n+1);startRow(s);timesItems(s,b,inARow(s),index);s.streak++;keepLongest(s);giveCup(s,b,index);countWin(s,b);
   if(b.boss!==null){
    // They join at their own level, gain a rank if they are already here, and otherwise leave a bounty.
    const who=b.legacyRecruit||BOSSES[caseOf(b)].recruit;
    if(b.legacyRecruit||s.companions[who]||COMP[who].unlock===n){b.unlocked=who;s.companions[who]=(s.companions[who]||0)+1;rankUp(s,who)}
    else b.reward+=BOUNTY;
    if(b.legacyRecruit&&n<=CAMPAIGN_LENGTH)s.companions[BOSSES[(n/10-1)%BOSSES.length].recruit]??=1;
   }
   const row=runPay(s,n);b.reward+=row.coins;
   for(const k of ['cut','cross','prism'])if(row[k]){s.boosts[k]+=row[k];b.streakGift=true}
   if(n<=CAMPAIGN_LENGTH){
    if(n<=300&&n%50===0&&officeStatus(s,n/50-1).equipped)b.equipment=EQUIPMENT[n/50-1].name;
    let chapter=Math.floor((n-1)/10),progress=chaptersDone(s,chapter),gift=TOOL_WINS[progress],key=chapter+'-'+progress;
     if(gift&&!s.milestones[key]){s.milestones[key]=true;if(toolFor(n,progress)){s.boosts[gift]++;b.gift=gift}}
   }
  }
 }
 s.coins+=b.reward;b.medals=medals(s);
 return true;
}
