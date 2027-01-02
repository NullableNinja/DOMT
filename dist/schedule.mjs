// When each feature around the board arrives. Every badge, toast, tab and prompt asks isOpen().
// Board rules and paper folds are taught by the levels and are not listed here.
import {quietKey} from './labels.mjs';
// The first hundred levels belong to the board. At most eleven features open in them, see docs/whats-open-when.md.
export const SCHEDULE=[
 ['shuffle',3,'Shuffle'],
 ['tools',7,'Desk tools'],
 ['payday',11,'Payday'],
 // The first finished world leaves a bare spot there, and "World complete" leads straight to it.
 ['hq',11,'Headquarters'],
 ['card',13,'Punch clock'],
 // Where stamps are kept. Bonus stages need no feature to be open. The first follows level 5 and has no stamp.
 ['stamps',16,'Stamps'],
 ['staff',22,'Coworkers'],
 ['goals',31,'Today’s goals'],
 // The Shredder's old place and its old save key. It opens the Case of the Week.
 ['shredder',37,'Case of the Week'],
 ['streak',53,'Super Confetti'],
 // One starting power-up. Hot cocoa is not in this list: the boss of level 80 brings the first cup.
 ['bring',102,'Bring along'],
 ['gold',108,'Golden Paper'],
 // The drafting table at HQ. Opens quietly: older versions refuse a save with a mark they do not know.
 ['maker',114,'Your levels'],
 ['seals',119,'Gold seals'],
 ['trips',122,'Courier trips'],
 // One small board a day. It opened at 45 once: whoever had it by then keeps it, see prepSchedule().
 ['file',128,'Today’s File'],
 ['mail',136,'Night Mail'],
 // Every game is written down from the first one on. From here the results and My things have a way to see it.
 ['watch',142,'Your last games'],
 // Always with its card, however far along the player already is.
 ['pets',154,'Pets'],
 // The heart and the page it fills. Never written to the save, like every quiet start.
 ['scrapbook',160,'Scrapbook']
].map(([id,at,name])=>({id,at,name}));
// Modes that have left the menus. Saves keep their marks, so one could return where it was.
export const RETIRED=['daily','races','events','shifts','games'];
// These explain themselves, so they open at their level without a card of their own.
// Shuffle is a labelled button. The punch clock says "Punch in" and explains itself when tapped, and today's goals are
// three ticks on it. Payday and the bonus stage, which wins a stamp, are stops on the path. Gold seals and Today's File say what they are.
// Watching a game again is one more line on a result.
// Bring along has a small paper label on its button the first time.
export const QUIET_START=['shuffle','payday','hq','card','stamps','goals','file','bring','maker','seals','watch','scrapbook'];
const FILE_ONCE=45;
const BY_ID=Object.fromEntries(SCHEDULE.map(f=>[f.id,f]));
// Levels between two introductions, even when one had to wait.
export const GAP=6;
// Never on a boss, the level after a boss, or a level ending in 5.
export const calmLevel=n=>![0,1,5].includes(n%10);

// The save marker is {open:{feature:level introduced}}. Zero means the player had it before the schedule.
// A save without one follows the old rules: Shuffle from level 3 and the rest of the office from level 4.
// Pets always come with their card. The names of the scrapbook, the drafting table and the last games would make an older version refuse the whole backup.
const UNWRITTEN=['pets','scrapbook','maker','watch'];
export function prepSchedule(s){
 if(s.schedule===undefined||!validSchedule(s))s.schedule={open:Object.fromEntries(SCHEDULE.filter(f=>!UNWRITTEN.includes(f.id)&&s.highest>=(f.id==='shuffle'?3:4)).map(f=>[f.id,0]))};
 const open=s.schedule.open;
 // Errands came with the old daily puzzle, and Today's File took its place for whoever had it.
 if(s.highest>=4&&open.file===0)open.daily??=0;
 if(open.daily!==undefined)open.file??=open.daily;
 // The Events tab used to open with the punch clock. Whoever had it by then keeps it (2). For
 // everybody else (1) it opens with its first event. The mark is set once, at the first start.
 // Older saves have another number here, from the busier office. They keep the tab too.
 open.events??=s.highest>=BY_ID.card.at||open.shredder!==undefined?2:1;
 // Today's File moved from level 45 to past 100. Nothing that was open closes again, so the first start after
 // that writes it down for everybody who had it, and the mark above becomes 3 or 4. An older number counts as 2.
 if(![3,4].includes(open.events)){if(s.highest>=FILE_ONCE)open.file??=FILE_ONCE;open.events=open.events===1?3:4}
}
const plain=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
export function validSchedule(s){
 const x=s.schedule;
 return x===undefined||plain(x)&&Object.keys(x).join()==='open'&&plain(x.open)&&
  Object.entries(x.open).every(([id,n])=>(Object.hasOwn(BY_ID,id)||RETIRED.includes(id))&&Number.isSafeInteger(n)&&n>=0&&n<=100000001);
}
const alone=(s,id)=>QUIET_START.includes(id)&&s.highest>=BY_ID[id].at;
// Whoever has a heart already keeps the book, at any level. That is not written down: an older version would
// refuse a schedule with a name it does not know.
export const isOpen=(s,id)=>!s.schedule||Object.hasOwn(s.schedule.open,id)||alone(s,id)||id==='scrapbook'&&Object.keys(s.seen||{}).some(k=>k.startsWith('fav-'));
const waiting=s=>s.schedule?SCHEDULE.filter(f=>!isOpen(s,f.id)&&!QUIET_START.includes(f.id)):[];
// The first card pack has a card of its own as well (cards.mjs), so the next introduction keeps its distance from it.
const lastIntro=s=>Math.max(-GAP,s.cards?.at||0,...Object.values(s.schedule.open).filter(Boolean));
// Room for a card: a calm level, not too soon after the last one, and no board begun. The gap
// between two levels ends with the first swipe, or with the level's own card.
export function calmMoment(s){
 const n=s.highest,b=s.journey;
 return !!s.schedule&&n>=lastIntro(s)+GAP&&calmLevel(n)&&!(b?.level===n&&(b.introduced||b.turn||b.status!=='playing'));
}
// News about the office may come on any level that had no card yet.
export const roomForNews=s=>!s.schedule||s.highest>lastIntro(s);
// No card is due soon. The drafting table, which leaves no mark here, keeps its distance to the next one.
export const clearAhead=s=>!waiting(s).some(f=>f.at-s.highest<GAP);
// The feature whose turn has come, or null. At most one is ever due.
export function dueIntro(s){const f=waiting(s)[0];return f&&s.highest>=f.at&&calmMoment(s)?f:null}
// Older saves were given everything at once, so some of it was never explained (the mark is 0).
export const untold=(s,id)=>s.schedule?.open[id]===0;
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
 hq:'hq things pictures inspect-room find studio ft-world ft-goto ft-floors ft-fit',stamps:'album volume stamp pin stamp-practice',
 mail:'mail mail-demo letter stamp-letter prints sample-prints print-view',file:'start-daily',
 card:'event-card punch',maker:'maker',pets:'pets pet',watch:'games',scrapbook:'scrapbook'
};
const OWNER=Object.fromEntries(Object.entries(ACTIONS).flatMap(([id,list])=>list.split(' ').map(a=>[a,id])));
export const VIEWS={shredder:'shredder',gold:'gold',expeditions:'trips',wardrobe:'trips',profile:'trips'};
// The Events tab opens with the first thing inside it.
export const DATED=['shredder'];
export function closedFeature(s,{action,view}){
 if(action==='events')return DATED.some(id=>isOpen(s,id))||![1,3].includes(s.schedule?.open.events??1)?null:SCHEDULE.find(f=>DATED.includes(f.id));
 // The card packs live in the Collection too, and come long before Golden Paper.
 if(action==='collection'&&s.cards)return null;
 const id=action==='eb-open'?VIEWS[view]:Object.hasOwn(OWNER,action)?OWNER[action]:null;
 return id&&!isOpen(s,id)?BY_ID[id]:null;
}
