import {validBenefits} from './benefits.mjs';
import {validSchedule} from './schedule.mjs';
import {validRewards} from './spend.mjs';
import {validEvents} from './events.mjs';
import {COIN_PIECES,COIN_WORTH,PURSE_CAP} from './coins.mjs';
import {MARK_KEYS,validTold} from './marks.mjs';
import {validCocoa} from './cocoa.mjs';
import {validBrought} from './bring.mjs';
import {validCards} from './cards.mjs';
// clues counts what the Case of the Week found on this board. Stickers on tiles (at most three) only
// come from saves older than the weekly ladder; prepCase takes them off.
import {validPath} from './stops.mjs';
import {validPets} from './pets.mjs';
import {validLooks} from './ranks.mjs';
// Portable saves contain game data only. Never restore markup, authored copy,
// modal state, transient animation events or identifiers supplied by the file.
import {validRooms,validFit} from './fitout.mjs';
import {rivalOpen} from './rival.mjs';
import {sceneKey} from './redline-story.mjs';
import {mixes,ownsPrint,secretAt} from './overtime.mjs';
import {init,BADGES,dailyConfig} from './progress.mjs';
import {isFile} from './today-file.mjs';
import {COMP,BOSSES,EQUIPMENT} from './office.mjs';
import {skillOf} from './crew.mjs';
import {SHIFTS,countFor} from './shifts.mjs';
import {conceptRules,isMarked,ruleStart,isLate,validMarks,mendMarks} from './rulebook.mjs';
import {need,here,CAMPAIGN_LENGTH} from './volumes.mjs';
import {shelve,validShelved} from './shelved.mjs';
import {standsAt} from './opening-bonus.mjs';
import {recoverPayday,COIN_CAP} from './payday.mjs';
import {okFavorite,tidyFavorites} from './favorites.mjs';
import {TOLD,LINE} from './stars-left.mjs';
import {PACKS} from './soundpacks.mjs';
import {TUNES} from './band.mjs';
import {validAims} from './boss-aim.mjs';
import {FOLD_MARKS} from './curriculum.mjs';
import {FREE_MOVES,SHAPE_BY_ID,RECIPE_BY_ID,OBSTACLES,POWERS,FOLDS,legalMoves,findMatches,isSolid} from './engine.mjs';

const MAX=4*1024*1024, LEVEL=100000000;
const modes=['journey','replay','challenge','bonus',...Object.keys(SHIFTS)];
const basics=['intro','socket','mix','cargo','current','wind','seams','portals','fold','restore','skill','boss','marks','air','folds','shuffle','coins','bring','crew'];
const lessons=[...Object.keys(POWERS),'slime','foil'];
const learned=new Set([...basics,...MARK_KEYS,...lessons,...Object.keys(OBSTACLES),...Object.keys(FOLDS).flatMap(k=>['fold-'+k,...FOLD_MARKS.map(m=>'fold-'+k+'-'+m)]),'fold-pace',TOLD,LINE,'spare']);
const allowedStats='clears made fired paired bestChain score skills prisms dailies row';
const boardKeys='once free told brought cocoa cup clues purse streakStart lostCaught headStart lostStreak boughtMoves assisted concept superConfetti redline bonus schema level variant n rng colors mask tiles obstacles moves initialMoves goals score turn boss bossHP maxHP combo status shape recipe feature gravity seams portals current patches fold exits cargoStarts reserved phase phaseTurn finale permitFiled opening followUp partner charge uses introduced foldKind foldUsed shuffleUsed masteryCount masteryAward chargeBonus winBonus legacyRecruit day shift round bank seed jamRows rewarded reward personalBest first unlocked streakGift gift medals equipment stampBonus';
// One list for both questions: is this allowed, and has anybody here heard of it. See shelved.mjs.
const TILE='c p cargo gilded coin clue pulp red note',OBSTACLE='type hp goal color phase lastHit exit',TACTIC='hazard late twist',TWISTS=['','sideways','seams','reverse','belt'],
 GOALS=['concept','color','cargo','seams','restore','obstacles','unfold'],WAYS=['left','right','up','down'],BONUS=10000000;
const topKeys='cards shelved fit crewLooks cocoa pets path rewards schedule events benefits extras payday paydays stamps pin mastery version settings mode highest stars streak longest coins boosts companions equipped stats bests medals milestones days day seen certified finds records '+modes.join(' ');
const assert=ok=>{if(!ok)throw new Error('This file is not a valid DOMT save.')};
const isObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>assert(Number.isSafeInteger(x)&&x>=min&&x<=max);
const bool=x=>assert(typeof x==='boolean');
const oneOf=(x,list)=>assert(list.includes(x));
const known=(id,dict)=>assert(typeof id==='string'&&Object.hasOwn(dict,id));
const array=(x,max=81)=>assert(Array.isArray(x)&&x.length<=max);
function shape(x,fields){
 assert(isObject(x));
 const allowed=fields.split(' ');
 for(const k of Object.keys(x))oneOf(k,allowed);
}
function integers(x,fields,min=0,max=Number.MAX_SAFE_INTEGER){
 for(const k of fields.split(' '))if(Object.hasOwn(x,k))int(x[k],min,max);
}
function flags(x,fields){
 for(const k of fields.split(' '))if(Object.hasOwn(x,k))bool(x[k]);
}
function dict(x,keyOk,valueOk){
 assert(isObject(x));
 for(const [k,v] of Object.entries(x)){
  assert(keyOk(k));valueOk(v);
 }
}
const id=(lo,hi)=>k=>/^(0|[1-9][0-9]{0,8})$/.test(k)&&+k>=lo&&+k<=hi;
const member=i=>int(i,0,COMP.length-1);
const power=p=>known(p,POWERS);
const trueValue=v=>assert(v===true);
const empty=()=>({});
function board(b,mode){
 if(b===null)return;
 shape(b,boardKeys+' tactic aims');
 if('assisted' in b){assert(mode==='journey'||mode==='replay');oneOf(b.assisted,[3,5])}
 if('boughtMoves' in b){assert(mode==='journey'||mode==='replay');oneOf(b.boughtMoves,[5,10,15])}
 if('headStart' in b)assert(b.headStart===true&&(mode==='journey'||mode==='replay'));
 if('brought' in b)assert((mode==='journey'||mode==='replay')&&validBrought(b));
 if('streakStart' in b)assert(b.streakStart===true&&(mode==='journey'||mode==='replay'));
 if('cocoa' in b)assert(b.cocoa===true&&(mode==='journey'||mode==='replay'));
 if('cup' in b)assert(b.cup===true&&mode==='journey'&&b.boss!==null&&b.status==='won');
 if('lostCaught' in b){assert('lostStreak' in b);int(b.lostCaught,1,b.lostStreak)}
 if('lostStreak' in b){assert(mode==='journey');int(b.lostStreak,1)}
 if('told' in b)assert((mode==='journey'||mode==='replay')&&validTold(b.told));
 if('purse' in b){assert((mode==='journey'||mode==='replay')&&b.purse%COIN_WORTH===0);int(b.purse,COIN_WORTH,PURSE_CAP)}
 if('clues' in b){assert(mode==='journey'||mode==='replay');int(b.clues,1,1e6)}
 if('superConfetti' in b){assert(mode==='journey');bool(b.superConfetti)}
 assert(b.schema===2);
 int(b.level,1,LEVEL);int(b.variant,0,0xffffffff);int(b.rng,0,0xffffffff);
 known(b.shape,SHAPE_BY_ID);known(b.recipe,RECIPE_BY_ID);
 assert(b.n===SHAPE_BY_ID[b.shape].n&&b.feature===RECIPE_BY_ID[b.recipe].feature);
 int(b.colors,4,6);oneOf(b.status,['playing','won','lost']);
 int(b.moves,0,10000);int(b.initialMoves,1,10000);int(b.score);int(b.turn);int(b.combo);
 member(b.partner);if('once' in b)assert(b.once===true);int(b.charge,0,skillOf(b).cost);int(b.uses,0,b.once?1:undefined);
 if('free' in b){int(b.free,1,FREE_MOVES);assert(b.once===true&&b.uses===1&&b.status==='playing')}
 integers(b,'chargeBonus winBonus reward stampBonus',0,10000);
 flags(b,'introduced foldUsed shuffleUsed rewarded personalBest first streakGift finale permitFiled');
 if(b.shuffleUsed||'masteryCount' in b||'masteryAward' in b)assert(mode==='journey'||mode==='replay');
 integers(b,'masteryCount',0,1000000);flags(b,'masteryAward');
 if('legacyRecruit' in b)int(b.legacyRecruit,1,5);
 if('unlocked' in b)member(b.unlocked);
 if('foldKind' in b)known(b.foldKind,FOLDS);
 if('gift' in b)oneOf(b.gift,['cut','cross','prism']);
 if('medals' in b){array(b.medals,BADGES.length);b.medals.forEach(name=>oneOf(name,BADGES.map(a=>a[0])))}
 if('equipment' in b)oneOf(b.equipment,EQUIPMENT.map(e=>e.name));
 if(mode==='challenge')int(b.day,1,1000000);
 else assert(!('day' in b));
 if(Object.hasOwn(SHIFTS,mode)){
  assert(b.shift===mode);int(b.round,1,Math.min(LEVEL,countFor(mode)));
  int(b.bank,0,10000);int(b.seed);
  integers(b,'jamRows',0,8);
 }else assert(!['shift','round','bank','seed','jamRows'].some(k=>k in b));
 if(b.boss!==null){
  int(b.boss,0,BOSSES.length-1);int(b.maxHP,1,100000);
  if('aims' in b)assert(validAims(b));
  integers(b,'phase',1,2);integers(b,'phaseTurn',0,b.turn);
  if('tactic' in b){
   shape(b.tactic,TACTIC);
   for(const k of ['hazard','late'])if(k in b.tactic)known(b.tactic[k],OBSTACLES);
   if('twist' in b.tactic)oneOf(b.tactic.twist,TWISTS);
  }
 }else assert(b.maxHP===0&&!('aims' in b));
 int(b.bossHP,0,b.maxHP);
 const size=b.n*b.n,cell=i=>int(i,0,size-1);
 const grid=x=>{array(x);assert(x.length===size)};
 grid(b.tiles);grid(b.obstacles);grid(b.mask);b.mask.forEach(bool);
 if(b.patches!==null){grid(b.patches);b.patches.forEach(bool)}
 for(let i=0;i<size;i++){
  const o=b.obstacles[i],t=b.tiles[i];
  if(o!==null){
   shape(o,OBSTACLE);known(o.type,OBSTACLES);
   int(o.hp,1,Math.max(o.type==='clock'?3:1,OBSTACLES[o.type].hp));bool(o.goal);assert(b.mask[i]);
   integers(o,'color',0,b.colors-1);integers(o,'phase',0,1);integers(o,'lastHit',0,b.turn);
   if('exit' in o)cell(o.exit);
   if(['colorlock','elementseal','receipt'].includes(o.type))int(o.color,0,b.colors-1);
  }
  assert((t!==null)===(b.mask[i]&&!isSolid(b,i)));
  if(t!==null){
   shape(t,TILE);flags(t,'cargo');
   // Lumps and red marks belong to the Mill, which checks them itself.
   if('pulp' in t||'red' in t)assert(!('pulp' in t&&'red' in t)&&b.concept?.id===('red' in t?'rejects':'pulp'));
   if('note' in t)assert(b.concept?.id==='behind'&&!('pulp' in t||'red' in t));
   if('gilded' in t)assert((mode==='journey'||mode==='replay')&&t.gilded===true&&!t.cargo&&!t.p);
   if('coin' in t)assert((mode==='journey'||mode==='replay')&&t.coin===true&&!t.cargo);
   if('clue' in t)assert((mode==='journey'||mode==='replay')&&t.clue===true&&!t.cargo);
   if(t.cargo)assert(t.c===-1&&t.p===null);
   else {int(t.c,0,b.colors-1);if(t.p!==null)power(t.p)}
  }
 }
 assert(b.tiles.filter(t=>t?.gilded).length<=1&&b.tiles.filter(t=>t?.coin).length<=COIN_PIECES-(b.purse||0)/COIN_WORTH&&b.tiles.filter(t=>t?.clue).length<=3);
 if(b.fold!==null){
  shape(b.fold,'gate cells opened');cell(b.fold.gate);bool(b.fold.opened);
  array(b.fold.cells);b.fold.cells.forEach(cell);
 }
 if('redline' in b)int(b.redline,0,10000);
 if(mode==='bonus'){int(b.bonus,1,BONUS);assert(b.level===b.bonus*10&&b.boss===null)}else assert(!('bonus' in b));
 if('followUp' in b)cell(b.followUp);
 if(b.opening!==undefined){
  shape(b.opening,'a b pair power');cell(b.opening.a);cell(b.opening.b);
  if('power' in b.opening)power(b.opening.power);
  flags(b.opening,'pair');
 }
 shape(b.gravity,'dir rotates');oneOf(b.gravity.dir,WAYS);bool(b.gravity.rotates);
 for(const k of ['current','exits','reserved','cargoStarts']){
  array(b[k],size*2);b[k].forEach(cell);
 }
 array(b.seams);array(b.portals);
 for(const e of b.seams){shape(e,'a b hp');cell(e.a);cell(e.b);int(e.hp,0,1)}
 for(const e of b.portals){shape(e,'from to');cell(e.from);cell(e.to)}
 array(b.goals,6);assert(b.goals.length>0||b.boss!==null);
 for(const g of b.goals){
  shape(g,'kind total done c');oneOf(g.kind,GOALS);
  int(g.total,1,10000);int(g.done,0,g.total);
  if(g.kind==='color'||'c' in g)int(g.c,0,b.colors-1);
  if(g.kind==='unfold')assert(b.fold!==null);
  if(g.kind==='restore')assert(b.patches!==null);
 }
 if('concept' in b){
  const c=b.concept;
  assert(b.boss===null&&b.level>=1001&&b.level<=10000&&b.goals[0].kind==='concept');
  // First Drafts puts a few obstacles beside an older rule.
  assert(b.goals.length===1||b.goals.length===2&&b.goals[1].kind==='obstacles'&&b.level>6000&&b.level<=7000);
  // Later volumes bring older rules back on their seventh cases, and the long file's varied
  // goals use the mail rules. Only the volumes' own rules stop where the last volume ends.
  if(isMarked(b))assert(b.level>ruleStart(b)&&(!isLate(b)||b.level<=CAMPAIGN_LENGTH)&&validMarks(b));
  else{
   shape(c,'id spots inks single');oneOf(c.id,['clips','ticket','blot','pin']);bool(c.single);
   array(c.spots,5);c.spots.forEach(i=>{cell(i);assert(b.mask[i])});
   assert(new Set(c.spots).size===c.spots.length&&c.spots.length==={clips:2,ticket:3,blot:1,pin:5}[c.id]);
   array(c.inks,3);c.inks.forEach(n=>int(n,0,b.colors-1));
   assert(b.goals[0].total===(c.id==='clips'?1:3)&&new Set(c.inks).size===c.inks.length&&c.inks.length===(c.id==='blot'?b.goals[0].done:0));
  }
 }else assert(!b.goals.some(g=>g.kind==='concept'));
 assert(b.status==='playing'?!b.rewarded&&b.moves>0:b.rewarded===true);
 assert((b.status==='won')===(b.boss!==null?b.bossHP===0:b.goals.every(g=>g.done===g.total)));
 if(b.status==='playing')assert(!findMatches(b).length&&legalMoves(b,1).length>0);
 b.events=[];b.changedHazards=[];
}
function validate(s){
 shape(s,topKeys);assert(s.version===2);assert(validBenefits(s)&&validSchedule(s)&&validRewards(s)&&validEvents(s)&&validPath(s)&&validPets(s)&&validLooks(s)&&validCocoa(s)&&validFit(s)&&validShelved(s)&&validCards(s));
 int(s.highest,1,LEVEL+1);int(s.coins);int(s.streak);if('longest' in s){int(s.longest,1);assert(s.longest>=s.streak)}oneOf(s.mode,[...modes,'payday']);
 dict(s.stars,id(1,LEVEL),v=>int(v,1,3));dict(s.bests,id(1,LEVEL),v=>int(v));
 dict(s.companions,id(0,COMP.length-1),v=>int(v,1));member(s.equipped);assert(s.companions[0]&&s.companions[s.equipped]);
 dict(s.medals,id(0,BADGES.length-1),trueValue);
 dict(s.milestones,k=>/^(?:0|[1-9][0-9]{0,2})-(?:3|6|10)$/.test(k),trueValue);
 if('mastery' in s)dict(s.mastery,id(1,10000),trueValue);
 dict(s.seen,k=>learned.has(k)||okFavorite(s,k),trueValue);
 dict(s.certified,k=>lessons.includes(k),trueValue);
 dict(s.finds,k=>/^[0-5]-[0-2]$/.test(k),trueValue);
 // A room is open after the corresponding boss. The sample needs no stars.
 const open=k=>k==='-1'||id(1,LEVEL/10)(k)&&!!s.stars[k*10];
 if('paydays' in s)dict(s.paydays,open,v=>int(v,0,COIN_CAP));
 if(s.payday!=null){
  const p=s.payday;
  shape(p,'payday history introduced five');flags(p,'introduced five');
  assert(Number.isInteger(p.payday)&&open(String(p.payday))&&!Object.hasOwn(s.paydays||{},p.payday));
  const active=recoverPayday(p);
  assert(active.status==='playing');
  s.payday=active;
 }
 if(s.mode==='payday')assert(s.payday);
 s.stamps??={};
 dict(s.stamps,id(1,10000000),v=>int(v,1));
 if(s.pin!==undefined){int(s.pin,0,10000000);if(s.pin)assert(s.stamps[s.pin])}
 if('extras' in s){
  const x=s.extras;
  shape(x,'rooms found read mixes rivals display redline');
  assert(validRooms(x.rooms));
  // A later version has more worlds. What was found there stays found.
  dict(x.found,k=>id(1,1000)(k)&&!!s.stars[k*10],trueValue);
  dict(x.mixes,k=>mixes.includes(k),trueValue);
  dict(x.rivals,k=>id(1,20)(k)&&rivalOpen(s,+k),v=>int(v,0,1e9));
  if('redline' in x)dict(x.redline,sceneKey,trueValue);
  dict(x.read,id(1,12),trueValue);
  for(const k of Object.keys(x.read))assert(secretAt(s,+k));
  if('display' in x)assert(!s.pin&&ownsPrint(s,x.display));
 }
 dict(s.records,k=>Object.hasOwn(SHIFTS,k),r=>{
  shape(r,'wins best score');int(r.wins);int(r.best);int(r.score);
 });
 shape(s.stats,allowedStats);for(const v of Object.values(s.stats))int(v);
 // The best row of wins, see streak.mjs.
 int(s.stats.row??0,0,1e6);
 shape(s.boosts,'cut cross prism');for(const k of ['cut','cross','prism'])int(s.boosts[k]);
 const p=s.settings;
 shape(p,'theme music sound muted motion musicVolume soundVolume haptic training hints large soundPack musicPack shake');
 oneOf(p.theme,['light','dark']);int(p.musicVolume,0,100);int(p.soundVolume,0,100);
 if('soundPack' in p)known(p.soundPack,PACKS);if('musicPack' in p)known(p.musicPack,TUNES);if('shake' in p)oneOf(p.shake,['gentle','off']);
 flags(p,'music sound muted motion haptic training hints large');
 shape(s.days,'last run best');int(s.days.last,-2,1000000);int(s.days.run);int(s.days.best);
 if(s.day){
  const d=s.day;
  shape(d,'id board variant spare attempts best won claimed pieces made combo wins paired fired stamped');
  int(d.id,1,1000000);int(d.board,1,300);int(d.variant,0,0xffffffff);
  for(const key of ['attempts','best','pieces','made','combo','wins','paired','fired'])int(d[key]);
  bool(d.won);bool(d.stamped);array(d.claimed,5);
  d.claimed.forEach(k=>oneOf(k,['pieces','made','fired','wins','combo']));
  if('spare' in d)int(d.spare,0,99);
  // Only a puzzle from before Today's File has words of its own.
  if(!isFile(d,d.id)){const {subject,bonus}=dailyConfig(d.id);Object.assign(d,{subject,bonus})}
 }
 for(const mode of modes)if(mode in s)board(s[mode],mode);
 if(s.journey)assert(s.journey.level<=s.highest);
 return init(s);
}
// Boards from a later version lie on a shelf, see shelved.mjs. For a save the page opens, and for every file.
// What only practice boards have: a race, a mix, a power to fire, coins to collect, and the sheet of a level somebody
// drew. No file holds such a board, so it is no news there only.
const TRIAL={goals:new Set([...GOALS,'race','mix','fire','coins']),shapes:{...SHAPE_BY_ID,drawn:true},recipes:{...RECIPE_BY_ID,drawn:true}};
const WORDS={board:new Set((boardKeys+' tactic aims events changedHazards spare').split(' ')),tile:new Set(TILE.split(' ')),obstacle:new Set(OBSTACLE.split(' ')),tactic:new Set(TACTIC.split(' ')),
 goals:new Set(GOALS),trial:TRIAL,twists:new Set(TWISTS),ways:new Set(WAYS),shapes:SHAPE_BY_ID,recipes:RECIPE_BY_ID,powers:POWERS,obstacles:OBSTACLES,folds:FOLDS,rules:conceptRules,
 length:CAMPAIGN_LENGTH,beyond:b=>b.goals.length!==1||isLate(b),bonus:BONUS,staff:COMP.length,bosses:BOSSES.length};
const TOP=new Set(topKeys.split(' '));
export const setAside=s=>shelve(s,{modes,keys:TOP,words:WORDS,ready:b=>here(b.level),fits:(b,mode)=>{try{board(structuredClone(b),mode);return true}catch{return false}}});
// What a save may pick up in play and no file needs. It is left out on the way out and on the way in, so one
// small mark can never again keep a player's whole save from being copied.
function tidy(s){
 // Notes the game made for itself, like `fastener` for the card of a new rule.
 if(isObject(s?.seen))for(const k of Object.keys(s.seen))if(!learned.has(k)&&!okFavorite(s,k))delete s.seen[k];
 if(isObject(s?.seen))tidyFavorites(s);
 for(const k of modes){
  const b=s?.[k];
  // Two lost letters on one space, from before they kept apart.
  if(isObject(b)&&isObject(b.concept))mendMarks(b);
  // Coins that went off in the show after a win are in the purse already. The pieces still wear theirs.
  if(isObject(b)&&b.status!=='playing'&&Array.isArray(b.tiles))for(const t of b.tiles)if(t)delete t.coin;
 }
 return s;
}
export function encodeSave(save){
 const file=JSON.parse(JSON.stringify(save));
 // Practice is a disposable sandbox. Campaign, dailies and all shifts continue.
 delete file.trial;
 if(file.mode==='trial')file.mode='journey';
 // A paid room is represented solely by its entry in paydays. Active rooms
 // travel as replayable moves, never as editable coin totals or board cells.
 if(file.payday){
  const {payday,history,introduced,colors}=file.payday,five=colors===5?{five:true}:{};
  if(Object.hasOwn(file.paydays||{},payday)){
   file.payday=null;
   if(file.mode==='payday')file.mode='journey';
  }else file.payday=introduced===undefined?{payday,history,...five}:{payday,history,introduced,...five};
 }
 for(const k of ['seen','certified','finds','records'])file[k]??=empty();
 if(file.day){delete file.day.subject;delete file.day.bonus}
 for(const k of modes){
  const b=file[k];if(!b)continue;
  // `spare` only tells a result on screen what its leftover moves were worth. No version accepts it in a file.
  delete b.events;delete b.changedHazards;delete b.spare;
 }
 tidy(setAside(file));
 const raw=JSON.stringify(file);
 assert(raw.length<=MAX);validate(file);return raw;
}
// `add` may put something in front of the save, see packShelf in maker-store.mjs.
export function exportSave(save,add=raw=>raw){
 const url=URL.createObjectURL(new Blob([add(encodeSave(save))],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='DOMT-level-'+save.highest+'-'+new Date().toISOString().slice(0,10)+'.json';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
export async function readSave(file){
 let away=false;
 try{
  assert(file&&file.size>0&&file.size<=MAX);
  const raw=await file.text();
  assert(raw.length<=MAX);
  const s=JSON.parse(raw);
  // Its boards can only be checked with the rules of their own volumes.
  await need(Math.max(1,...[s?.highest,...modes.map(m=>s?.[m]&&standsAt(s[m]))].filter(Number.isSafeInteger))).catch(e=>{away=true;throw e});
  return validate(tidy(setAside(s)));
 }catch{throw Object.assign(new Error(away?'This save needs levels that are not on this device yet. Connect to the internet and try again.':'Choose an intact DOMT backup under 4 MB.'),{away})}
}
