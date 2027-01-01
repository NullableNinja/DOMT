// What coins can buy besides tools: extra moves, board papers and outfits for Pip.
// Everything here is optional and nothing is needed to win a level. A typical player earns
// 80 to 95 coins a level, so the shelf lasts until about level 660 to 850.
// Saves keep ids only, never prices or artwork.
export const MOVE_PACK=5;
// The price climbs with each use on the same board, before or after running out.
export const MOVE_PRICES=[40,80,160];
export const PAPERS=[
 ['plum','Night desk',0,'The one you started with.'],
 ['kraft','Brown parcel',400,'Stitched with real string.'],
 ['ledger','Green ledger',900,'Every square adds up.'],
 ['blueprint','Blueprint',2000,'The plans for a much bigger desk.'],
 ['party','Office party',4000,'Nobody swept up. Good.'],
 ['news','Morning edition',6500,'Extra! Extra! Three in a row!'],
 ['gold','Director’s gold',10000,'The CEO would like it back.']
].map(([id,name,cost,note])=>({id,name,cost,note}));
// look is the matching costume and hat in staffbenefits.mjs.
export const OUTFITS=[
 ['chef','Lunch chef',600,8,'Soup of the day: paper.'],
 ['detective','Night detective',1500,9,'On the trail of the missing stapler.'],
 ['pirate','Mail pirate',3000,10,'Return to sender, or walk the plank.'],
 ['wizard','Filing wizard',5500,11,'One wave and it is all in order.'],
 ['astronaut','Moon courier',9000,12,'Delivers anywhere. Slowly.'],
 ['confetti','Super Confetti suit',15000,13,'Three hundred tiny mirrors. One fox.']
].map(([id,name,cost,look,note])=>({id,name,cost,look,note}));
const GOODS={paper:['papers',PAPERS],outfit:['outfits',OUTFITS]};
const find=(kind,id)=>GOODS[kind]?.[1].find(x=>x.id===id);
export const owns=(s,kind,id)=>{const x=find(kind,id);return !!x&&(!x.cost||!!s.rewards?.[GOODS[kind][0]]?.[id])};
export const ownsLook=(s,look)=>{const x=OUTFITS.find(o=>o.look===look);return !!x&&owns(s,'outfit',x.id)};
export const paperOf=s=>owns(s,'paper',s.rewards?.paper)?s.rewards.paper:'plum';
export function buy(s,kind,id){
 const x=find(kind,id);
 if(!x||owns(s,kind,id)||!(s.coins>=x.cost))return false;
 s.coins-=x.cost;
 ((s.rewards??={})[GOODS[kind][0]]??={})[id]=true;
 return true;
}
export function usePaper(s,id){
 if(!owns(s,'paper',id))return false;
 if(id==='plum')delete s.rewards?.paper;else s.rewards.paper=id;
 return true;
}

// Only ordinary levels sell moves. Everything scored against others stays fair.
const ordinary=(s,b)=>['journey','replay'].includes(s.mode)&&!['custom','lab','lesson','shift','bonus','payday','rival','weekEvent','benefitDemo','testId'].some(k=>b[k])&&b.day==null;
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
 if(lost&&s.mode==='journey'&&next.lostStreak){
  s.streak||=next.lostStreak;
  if(s.streak>=10&&!s.stars[next.level])next.superConfetti=true;
 }
 delete next.lostStreak;
 next.boughtMoves=(next.boughtMoves||0)+MOVE_PACK;
 return next;
}
// A player's own moves are always spent first, so bought ones never count as left over.
export const ownMoves=b=>Math.max(0,b.moves-(b.boughtMoves||0));

const plain=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
const owned=(x,list)=>x===undefined||plain(x)&&Object.entries(x).every(([id,v])=>v===true&&list.some(y=>y.id===id&&y.cost));
const ITEM=/^(?:medals|lost|gold|rosettes|stamps|seals|races|letters|badges|months|pips)-\d{1,8}$/;
const SET=/^(?:(?:medals|lost|gold|rosettes|races|letters|badges|months)|(?:stamps|seals|pips)-\d{1,7})$/;
export function validRewards(s){
 const r=s.rewards;
 if(r===undefined)return true;
 return plain(r)&&Object.keys(r).every(k=>['papers','outfits','paper','sets','waiting'].includes(k))&&
  owned(r.papers,PAPERS)&&owned(r.outfits,OUTFITS)&&(r.paper===undefined||r.paper!=='plum'&&owns(s,'paper',r.paper))&&
  (r.sets===undefined||plain(r.sets)&&Object.entries(r.sets).every(([k,v])=>v===true&&SET.test(k)))&&
  (r.waiting===undefined||Array.isArray(r.waiting)&&r.waiting.length<=12&&r.waiting.every(x=>typeof x==='string'&&ITEM.test(x)));
}
// Things bought or claimed can only be added by another device, never lost.
export const keepsRewards=(a,b)=>['papers','outfits','sets'].every(k=>Object.keys(a.rewards?.[k]||{}).every(id=>b.rewards?.[k]?.[id]));
