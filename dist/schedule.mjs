// When each feature around the board arrives. Every badge, toast, tab and prompt asks isOpen().
// Board rules and paper folds are taught by the levels and are not listed here.
import {quietKey} from './labels.mjs';
export const SCHEDULE=[
 ['shuffle',3,'Shuffle'],
 ['tools',7,'Desk tools'],
 ['card',13,'Punch clock'],
 ['staff',19,'Coworkers'],
 ['file',20,'Today’s File'],
 ['payday',21,'Payday'],
 // The Shredder's old place and its old save key. It opens the Case of the Week.
 ['shredder',29,'Case of the Week'],
 ['streak',36,'Super Confetti'],
 ['hq',43,'Headquarters'],
 ['gold',49,'Golden Paper'],
 ['stamps',57,'Bonus cases'],
 ['seals',64,'Gold seals'],
 ['trips',72,'Courier trips'],
 ['mail',78,'Night Mail'],
 ['daily',86,'Errands'],
 ['races',93,'Redline’s races'],
 ['events',102,'Weekly events'],
 ['shifts',109,'Extra shifts'],
 ['games',123,'Mini games'],
 ['goals',129,'Weekly goals'],
 // Late on purpose, and always with its card, however far along the player already is.
 ['pets',152,'Pets']
].map(([id,at,name])=>({id,at,name}));
// These explain themselves, so they open at their level without a card of their own.
// Shuffle is a labelled button. Today's File is a row on the punch clock and on Events.
// The first Payday is the next stop on the path after the second boss.
export const QUIET_START=['shuffle','file','payday'];
const BY_ID=Object.fromEntries(SCHEDULE.map(f=>[f.id,f]));
// Levels between two introductions, even when one had to wait.
export const GAP=6;
// Never on a boss, the level after a boss, or a level ending in 5.
export const calmLevel=n=>![0,1,5].includes(n%10);

// The save marker is {open:{feature:level introduced}}. Zero means the player had it before the schedule.
// A save without one follows the old rules: Shuffle from level 3 and the rest of the office from level 4.
export function prepSchedule(s){
 if(s.schedule===undefined||!validSchedule(s))s.schedule={open:Object.fromEntries(SCHEDULE.filter(f=>f.id!=='pets'&&s.highest>=(f.id==='shuffle'?3:4)).map(f=>[f.id,0]))};
 catchUp(s);
}
// Events added after the first schedule. Anyone with the whole old office, or far past
// these levels, gets them at once. newsDue() in events.mjs shows them a single card.
const ADDED=['card','games','goals'],PAST=200;
function catchUp(s){
 const open=s.schedule.open,old=SCHEDULE.filter(f=>!ADDED.includes(f.id)&&!['pets','file'].includes(f.id));
 if(s.highest>PAST&&open.shifts!==undefined||old.every(f=>open[f.id]===0))for(const id of ADDED)open[id]??=0;
}
const plain=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
export function validSchedule(s){
 const x=s.schedule;
 return x===undefined||plain(x)&&Object.keys(x).join()==='open'&&plain(x.open)&&
  Object.entries(x.open).every(([id,n])=>Object.hasOwn(BY_ID,id)&&Number.isSafeInteger(n)&&n>=0&&n<=100000001);
}
const alone=(s,id)=>QUIET_START.includes(id)&&s.highest>=BY_ID[id].at;
export const isOpen=(s,id)=>!s.schedule||Object.hasOwn(s.schedule.open,id)||alone(s,id);
const waiting=s=>s.schedule?SCHEDULE.filter(f=>!isOpen(s,f.id)&&!QUIET_START.includes(f.id)):[];
const lastIntro=s=>Math.max(-GAP,...Object.values(s.schedule.open).filter(Boolean));
// The feature whose turn has come, or null. At most one is ever due.
export function dueIntro(s){
 const f=waiting(s)[0],n=s.highest,b=s.journey;
 if(!f||n<f.at||n<lastIntro(s)+GAP||!calmLevel(n))return null;
 // The gap between two levels ends with the first swipe, or with the level's own card.
 return b?.level===n&&(b.introduced||b.turn||b.status!=='playing')?null:f;
}
export function introduce(s,id){s.schedule.open[id]=s.highest}
// Where a closed feature is expected to open. Null once it is due and only waiting for a quiet moment.
export function opensAt(s,id){
 if(QUIET_START.includes(id))return isOpen(s,id)?null:BY_ID[id].at;
 let n=s.schedule?Math.max(1,lastIntro(s)+GAP):1;
 for(const f of waiting(s)){
  n=Math.max(n,f.at,s.highest);
  while(!calmLevel(n))n++;
  if(f.id===id)return n>s.highest?n:null;
  n+=GAP;
 }
 return null;
}
export const opensText=(s,id)=>{const n=opensAt(s,id);return n?'Opens at level '+n:'Opens soon'};
// Level 11 explained the coworker gauge before the schedule did.
export const lessonDue=(s,k)=>!s.seen?.[k]&&k!=='intro'&&!(k==='skill'&&s.schedule&&s.schedule.open.staff!==0);

// Whether a level opens with a card of its own. An introduction waits for one that does not.
export const hasCard=(s,b,keys,newFold=false)=>b.boss!==null||newFold||!!b.concept&&b.level%250===1||s.settings?.training!==false&&keys.some(k=>lessonDue(s,k)&&!quietKey(b.level,k));

// Which feature a button belongs to. Practice boards and test links stay free.
const ACTIONS={
 tools:'shop buy window ware tower',staff:'companions coworker equip',payday:'paydays payday try-payday',gold:'collection set item claim-set',streak:'streak',
 hq:'hq things pictures floor inspect-room find studio studio-demo',stamps:'album volume stamp pin bonus stamp-practice',
 mail:'mail mail-demo letter stamp-letter prints sample-prints print-view',daily:'daily claim',file:'start-daily',
 races:'rivals rival quick-race resume-rival',shifts:'shifts shift new-shift shift-reset',
 card:'event-card punch',goals:'event-goals',games:'game',pets:'pets pet'
};
const OWNER=Object.fromEntries(Object.entries(ACTIONS).flatMap(([id,list])=>list.split(' ').map(a=>[a,id])));
export const VIEWS={shredder:'shredder',gold:'gold',expeditions:'trips',wardrobe:'trips',profile:'trips',employee:'events',revenge:'events',campaign:'events'};
// The Events tab opens with the first thing inside it.
export const DATED=['card','file','payday','shredder','daily','races','events','games','goals'];
export function closedFeature(s,{action,view}){
 if(action==='events')return DATED.some(id=>isOpen(s,id))?null:SCHEDULE.find(f=>DATED.includes(f.id));
 const id=action==='eb-open'?VIEWS[view]:Object.hasOwn(OWNER,action)?OWNER[action]:null;
 return id&&!isOpen(s,id)?BY_ID[id]:null;
}
