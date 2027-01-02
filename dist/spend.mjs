// The rules for spending coins. catalog.mjs lists the goods, helpers.mjs the single-use help.
// Everything here is optional and nothing is needed to win a level.
// Saves keep ids and counts only, never prices or artwork.
import {isLaterTreasure} from './from-later.mjs';
import {GOODS,findGood,STARTING,HELPERS,OLD_HELPERS,SHELVES,FIRST_MONTH,floorPrice,TOWER_MAX} from './catalog.mjs';
import {restoreStreak} from './ladder.mjs';
export const MOVE_PACK=5;
// The price climbs with each use on the same board, before or after running out.
export const MOVE_PRICES=[40,80,160];
export {PAPERS,OUTFITS} from './catalog.mjs';
// Something the player has. Starting looks cost nothing and belong to everyone.
export const owns=(s,kind,id)=>{const x=findGood(kind,id);return !!x&&(!x.cost||!!s.rewards?.[GOODS[kind].bag]?.[id])};
export const ownsLook=(s,look)=>{const x=GOODS.outfit.list.find(o=>o.look===look);return !!x&&owns(s,'outfit',x.id)};
export const hasUpgrade=(s,id)=>owns(s,'upgrade',id);
// Monthly things arrive with their month and never leave. An owned one stays, whatever the clock says.
export const monthNow=(d=new Date())=>Math.max(FIRST_MONTH,d.getFullYear()*12+d.getMonth());
export const onSale=(x,now=monthNow())=>!x.at||x.at<=now;
// The look in use: paper, effect, show or treasure.
export const using=(s,kind)=>{const id=s.rewards?.[GOODS[kind].pick];return id&&(owns(s,kind,id)||kind==='treasure'&&id==='tower'&&floors(s))?id:STARTING[kind]};
// The treasures on the map, nearest to Pip first: the chosen one, then the rest from new to old. 'none' puts them all away.
export function treasuresOut(s){
 const near=using(s,'treasure'),later=isLaterTreasure(s.rewards?.treasure);if(near==='none'&&!later)return [];
 const all=[...floors(s)?['tower']:[],...Object.keys(s.rewards?.treasures||{}).filter(id=>owns(s,'treasure',id))];
 if(later)return all.reverse();
 return [near,...all.filter(id=>id!==near).reverse()];
}
export const paperOf=s=>using(s,'paper');
export function buy(s,kind,id,now=monthNow()){
 const x=findGood(kind,id);
 if(!x||owns(s,kind,id)||!onSale(x,now)||!(s.coins>=x.cost))return false;
 s.coins-=x.cost;
 const r=s.rewards??={};
 (r[GOODS[kind].bag]??={})[id]=true;
 if(r.goal===kind+':'+id)delete r.goal;
 return true;
}
export function use(s,kind,id){
 const pick=GOODS[kind]?.pick;
 if(!pick||!owns(s,kind,id)&&!(kind==='treasure'&&id==='tower'&&floors(s)))return false;
 if(id===STARTING[kind])delete s.rewards?.[pick];else s.rewards[pick]=id;
 return true;
}
export const usePaper=(s,id)=>use(s,'paper',id);
// The paper tower on the desk. It has no last floor.
export const floors=s=>s.rewards?.tower||0;
export function addFloor(s){
 const n=floors(s),cost=floorPrice(n);
 if(!(s.coins>=cost)||n>=TOWER_MAX)return false;
 s.coins-=cost;(s.rewards??={}).tower=n+1;
 if(!n)s.rewards.treasure='tower';
 return true;
}
// One thing the player has chosen to save for, shown at the front of the shop.
export function saveFor(s,kind,id){
 const x=findGood(kind,id);if(!x?.cost||owns(s,kind,id))return false;
 const r=s.rewards??={},key=kind+':'+id;
 if(r.goal===key)delete r.goal;else r.goal=key;
 return true;
}
export function goalOf(s){
 const [kind,id]=String(s.rewards?.goal||'').split(':'),x=findGood(kind,id);
 return x&&!owns(s,kind,id)?{kind,x}:null;
}

// Only ordinary levels sell moves. Everything scored against others stays fair.
export const ordinary=(s,b)=>['journey','replay'].includes(s.mode)&&!['custom','lab','lesson','shift','bonus','payday','rival','weekEvent','benefitDemo','testId'].some(k=>b[k])&&b.day==null;
// Null once the three packs are used.
export const movePrice=b=>MOVE_PRICES[(b.boughtMoves||0)/MOVE_PACK]??null;
export function offersMoves(s,b){
 const price=b&&ordinary(s,b)?movePrice(b):null;
 return b?.status==='playing'&&b.moves>0&&b.moves<=5&&price!==null&&s.coins>=price?price:null;
}
// `more` turns a lost board back into a playable one. See extendBoard in engine.mjs.
export function buyMoves(s,b,more){
 const price=b&&ordinary(s,b)?movePrice(b):null;
 if(price===null||s.coins<price||!(b.status==='lost'&&more||offersMoves(s,b)!==null))return null;
 const lost=b.status==='lost',next=lost?more(b):b;
 if(lost&&next===b)return null;
 s.coins-=price;if(!lost)next.moves+=MOVE_PACK;
 // Paying to keep going means the level was never lost, so the streak comes back with it.
 if(lost&&s.mode==='journey')restoreStreak(s,next);
 next.boughtMoves=(next.boughtMoves||0)+MOVE_PACK;
 return next;
}
// A player's own moves are always spent first, so bought ones never count as left over.
export const ownMoves=b=>Math.max(0,b.moves-(b.boughtMoves||0));

const plain=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
const owned=(x,list,later=()=>false)=>x===undefined||plain(x)&&Object.entries(x).every(([id,v])=>v===true&&(list.some(y=>y.id===id&&y.cost)||later(id)));
const count=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
const KEPT=Object.keys(GOODS).map(k=>GOODS[k].bag),PICKS=['paper','effect','show','treasure'];
const ITEM=/^(?:medals|lost|gold|rosettes|stamps|seals|races|letters|badges|months|pips|pins)-\d{1,8}$/;
const SET=/^(?:(?:medals|lost|gold|rosettes|races|letters|badges|months|pins)|(?:stamps|seals|pips)-\d{1,7})$/;
export function validRewards(s){
 const r=s.rewards;
 if(r===undefined)return true;
 return plain(r)&&Object.keys(r).every(k=>[...KEPT,...PICKS,'sets','waiting','helpers','rescued','caught','vended','tower','goal','visited','shelves'].includes(k))&&
  Object.values(GOODS).every(g=>owned(r[g.bag],g.list,g===GOODS.treasure?isLaterTreasure:undefined))&&
  PICKS.every(k=>r[k]===undefined||r[k]!==STARTING[k]&&(using(s,k)===r[k]||k==='treasure'&&isLaterTreasure(r[k])&&r.treasures?.[r[k]]===true))&&
  (r.sets===undefined||plain(r.sets)&&Object.entries(r.sets).every(([k,v])=>v===true&&SET.test(k)))&&
  (r.waiting===undefined||Array.isArray(r.waiting)&&r.waiting.length<=12&&r.waiting.every(x=>typeof x==='string'&&ITEM.test(x)))&&
  // Helpers keep two running totals, [bought, used], so what is left can be checked on any device.
  (r.helpers===undefined||plain(r.helpers)&&Object.entries(r.helpers).every(([k,v])=>(HELPERS.some(h=>h.id===k)||Object.hasOwn(OLD_HELPERS,k))&&Array.isArray(v)&&v.length===2&&count(v[0],1e9)&&count(v[1],v[0])))&&
  (r.caught===undefined||count(r.caught,1e9)&&r.caught>0&&r.caught<=s.streak)&&
  (r.rescued===undefined||count(r.rescued,1e8)&&r.rescued>0)&&(r.vended===undefined||count(r.vended,1e6)&&hasUpgrade(s,'vending'))&&
  (r.tower===undefined||count(r.tower,TOWER_MAX)&&r.tower>0)&&
  (r.goal===undefined||typeof r.goal==='string'&&/^[a-z]+:[a-z-]+$/.test(r.goal)&&!!findGood(...r.goal.split(':')))&&
  (r.shelves===undefined||count(r.shelves,SHELVES.length))&&
  (r.visited===undefined||plain(r.visited)&&Object.entries(r.visited).every(([k,v])=>v===true&&SHELVES.some(x=>x.id===k)));
}
// Things bought or claimed can only be added by another device, never lost. Helpers run out, but
// both of their totals only ever grow, so a used one cannot come back and a bought one cannot vanish.
export const keepsRewards=(a,b)=>[...KEPT,'sets'].every(k=>Object.keys(a.rewards?.[k]||{}).every(id=>b.rewards?.[k]?.[id]))&&
 Object.entries(a.rewards?.helpers||{}).every(([id,v])=>v.every((n,i)=>b.rewards?.helpers?.[id]?.[i]>=n))&&
 ['tower','vended'].every(k=>(b.rewards?.[k]||0)>=(a.rewards?.[k]||0));
