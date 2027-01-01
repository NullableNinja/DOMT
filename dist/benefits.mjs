// Employee Benefits save extension. No timers run in the background. All dates
// are calendar days on the player's device, including 23- and 25-hour days.
import {dayIndex} from './progress.mjs';
import {COLORS,legalMoves,makeLevel} from './engine.mjs';
import {combinationBoard} from './training.mjs';
import {prepStaff,validStaff} from './staffbenefits.mjs';
import {prepWeek,validWeek} from './weekend.mjs';
import {isOpen} from './schedule.mjs';
import {markCoins} from './coins.mjs';
import {dealLadder} from './ladder.mjs';

export const dies=['Paid in confetti','The missing staple','Recycled memo','Red tape','Carbon copy','Office party'];
export const rewards=[[4,'15 coins'],[12,'1 Scissors'],[24,'Limited rosette']];
export const cycle=(date=new Date())=>Math.floor(dayIndex(date)/3);
const blank=()=>({gold:[0,0,0,0,0,0],shreds:{},pin:null,help:{level:0,losses:0,enabled:true,used:0}});
export function prepBenefits(s){
 s.benefits??=blank();
 prepWeek(s);prepStaff(s);
 return s.benefits;
}
const obj=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
const safe=(x,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
export function hasDie(b,id){
 return Object.entries(b.shreds).some(([k,v])=>+k%dies.length===id&&v>=24);
}
export function validBenefits(s){
 const b=s.benefits;
 if(b===undefined)return true;
 if(!obj(b)||Object.keys(b).some(k=>!['gold','shreds','pin','help','week','runs','staff'].includes(k)))return false;
 const {gold,shreds,pin,help}=b;
 return Array.isArray(gold)&&gold.length===COLORS.length&&gold.every(x=>safe(x))&&
  obj(shreds)&&Object.entries(shreds).every(([k,n])=>/^(0|[1-9]\d{0,5})$/.test(k)&&safe(n))&&
  (pin===null||(safe(pin,5)&&hasDie(b,pin)))&&obj(help)&&Object.keys(help).length===4&&
  safe(help.level,100000000)&&safe(help.losses)&&safe(help.used)&&typeof help.enabled==='boolean'&&
  validStaff(s)&&validWeek(s);
}
// Only allow automatic cloud updates to extend earned progress. Simultaneous
// writes are resolved by the sync revision check before this comparison.
export function keepsBenefits(old,newer){
 const a=old.benefits,b=newer.benefits;
 if(!a)return true;
 if(!b||a.gold.some((n,i)=>b.gold[i]<n)||a.help.used>b.help.used)return false;
 const lost=(map,now)=>Object.entries(map||{}).some(([id,n])=>!(now?.[id]>=n));
 if(lost(a.shreds,b.shreds)||lost(a.staff.field,b.staff.field)||(a.staff.seasons&b.staff.seasons)!==a.staff.seasons)return false;
 const trip=a.staff.trip;
 if(trip&&['start','crew','route'].some(k=>b.staff.trip?.[k]!==trip[k])&&
    (b.staff.field[trip.crew]||0)<=(a.staff.field[trip.crew]||0))return false;
 if(a.help.losses&&a.help.level===newer.highest&&!newer.stars?.[a.help.level]&&
   (a.help.level!==b.help.level||b.help.losses<a.help.losses))return false;
 return !Object.entries(a.week||{}).some(([w,rec])=>lost(rec,b.week?.[w]));
}
export function assistTier(s,level){
 const h=s.benefits.help;
 return h.level!==level||!h.enabled||s.stars[level]?0:h.losses>=4?5:h.losses>=2?3:0;
}
export function closeCase(s,b){
 if(s.mode!=='journey'||!b.rewarded)return;
 const h=s.benefits.help;
 if(b.status==='won'){h.level=0;h.losses=0}
 else if(b.status==='lost'&&!s.stars[b.level]){
  h.losses=h.level===b.level?h.losses+1:1;h.level=b.level;
 }
}
function freeRetry(b,extra){
 if(b.assisted||!extra)return;
 b.assisted=extra;b.moves+=extra;b.initialMoves=b.moves;
 if(extra===5){
  // Never touch a marked tutorial swap or a suspended level.
  const free=i=>b.tiles[i]&&!b.tiles[i].p&&!b.tiles[i].cargo&&!b.obstacles[i]&&
   ![b.opening?.a,b.opening?.b].includes(i)&&!b.reserved.includes(i)&&!b.concept?.spots.includes(i);
  const center=(b.tiles.length-1)/2;
  const i=b.tiles.map((_,i)=>i).filter(free).sort((i,j)=>Math.abs(i-center)-Math.abs(j-center))[0];
  if(i!==undefined)b.tiles[i].p='row';
 }
}
// A film of gold follows the actual element through swaps, falls and shuffles.
// Pick from legal moves without drawing a single random number from the engine.
function gild(b,seed){
 if(b.tiles.some(t=>t?.gilded))return false;
 const eligible=i=>b.tiles[i]&&!b.tiles[i].p&&!b.tiles[i].cargo&&!b.obstacles[i]&&!b.concept?.spots.includes(i);
 const moves=legalMoves(b).flatMap(x=>[x.a,x.b]).filter(eligible);
 if(!moves.length){
  for(let i=0;i<b.tiles.length;i++)if(eligible(i))moves.push(i);
  if(!moves.length)return false;
 }
 b.tiles[moves[seed%moves.length]].gilded=true;
 return true;
}
export function openCase(s,b,assist=false){
 if(s.mode!=='journey'||s.stars[b.level])return;
 if(assist&&!b.assisted){
  const extra=assistTier(s,b.level);
  if(extra){freeRetry(b,extra);s.benefits.help.used++}
 }
 if(b.level>=4&&b.level%4===0)gild(b,b.rng);
 markCoins(b);dealLadder(s,b);
}
export function collectBenefits(s,next,frames,period=cycle()){
 if((s.mode!=='journey'||s.stars[next.level])&&!next.benefitDemo)return '';
 const foil=frames.flatMap(f=>f.gilded||[]),broken=frames.reduce((n,f)=>n+(f.kind==='clear'?f.removedObstacles.length:0),0);
 // A carbon copy may turn a gilded element into a rocket instead of clearing it.
 for(const t of next.tiles)if(t?.p&&t.gilded)delete t.gilded;
 if(next.benefitDemo){next.sampleReceipt={broken,foil};return ''}
 // Prizes always count. Until a feature is introduced it only keeps quiet about them.
 const {shreds,gold}=s.benefits,notes=[],loud=id=>isOpen(s,id);
 if(foil.length){
  for(const c of foil){
   const n=++gold[c];
   if(n===1||n===5||n===12){
    const pay=n===1?5:n===5?15:30;s.coins+=pay;
    if(loud('gold'))notes.push('Golden '+COLORS[c]+' · +'+pay+' coins');
   }else if(loud('gold'))notes.push('Golden '+COLORS[c]+' × '+n);
  }
 }
 if(broken){
  const start=shreds[period]||0,end=shreds[period]=start+broken;
  for(const [n,name] of rewards)if(start<n&&end>=n){
   if(n===4)s.coins+=15;
   if(n===12)s.boosts.cut++;
   if(n===24&&s.benefits.pin==null)s.benefits.pin=period%dies.length;
   if(loud('shredder'))notes.push('Shredder · '+(n===24?dies[period%dies.length]:name));
  }
  if(!notes.length&&start<24&&loud('shredder'))notes.push('Shredder · '+end+' / 24');
 }
 if(!foil.length&&next.level>=4&&next.status==='playing'&&next.turn>0&&frames.some(f=>f.kind==='clear')){
  const seed=(next.rng^Math.imul(next.turn,0x9e3779b1))>>>0;
  if(seed%17===0&&gild(next,seed>>>5)&&loud('gold'))notes.push('Golden Paper! Match the starred shape.');
 }
 return notes.join('  •  ');
}
export const assistName=n=>n===5?'+5 moves & a rocket':'+3 moves';
export const samples=[1001,1251,1501,1751,2000];
export function benefitSample(id,level){
 let b;
 if(id==='campaign'&&samples.includes(level))b=makeLevel(level);
 else if(id==='assist'){b=makeLevel(8);freeRetry(b,5)}
 else if(id==='gold'||id==='shredder'){
  b=combinationBoard(['prism','prism']);
  b.tiles[26].gilded=true;
 }else return null;
 return Object.assign(b,{benefitDemo:id,partner:0,charge:0,uses:0});
}
