// Bring along: power-ups a player puts on a level before its first move. Ones they own go first,
// otherwise coins. This replaces the Head start. Rules only, bring-ui.mjs draws it.
//
// Rocket and Popper are kept like every helper, as [got, used] in save.rewards.helpers. Confetti
// is the same Confetti as in the tools under the board, so there is one count and one price.
// board.brought lists what was put down. It is written in one go with what was paid, so a second
// tap or a reload finds it there and never pays again.
import {HELPERS,BRING,TOOL_PRICES} from './catalog.mjs';
import {ordinary} from './spend.mjs';
import {isOpen} from './schedule.mjs';
import {isWarm} from './cocoa.mjs';
import {placePowers,roomFor,startPowers,broughtTo,PLACES} from './ladder.mjs';
const helper=id=>HELPERS.find(h=>h.id===id),inTools=id=>id==='prism';
export const ownedOf=(s,id)=>{if(inTools(id))return s.boosts?.prism||0;const [got,used]=s.rewards?.helpers?.[id]||[0,0];return got-used};
export const priceOf=id=>inTools(id)?TOOL_PRICES.prism:helper(id).cost;
// Every Head start left in the desk becomes the two pieces it was made of. Both old totals are
// kept and only grow, so the swap happens once on every device.
export function prepBring(s){
 const old=s.rewards?.helpers?.start,n=old?old[0]-old[1]:0;
 if(n>0){old[1]=old[0];for(const id of ['row','bomb'])(s.rewards.helpers[id]??=[0,0])[0]+=n}
}
// What is on the next board before the player adds anything, and what they added.
export const onBoard=b=>[...startPowers(b),...broughtTo(b).map(k=>[k,'mine'])];
// Any everyday level, bosses and replays too, before the first move.
// Someone who still had Head starts keeps the use of them before the level it opens at.
export const bringOpen=s=>isOpen(s,'bring')||ownedOf(s,'row')+ownedOf(s,'bomb')>0;
export const canBring=(s,b)=>!!b&&bringOpen(s)&&ordinary(s,b)&&b.status==='playing'&&!b.turn&&roomFor(b)>0;
// After a loss the next try is not dealt yet. This is what it will have.
export const nextTry=(s,b)=>({level:b.level,turn:0,status:'playing',tiles:[],...(isWarm(s)&&s.mode==='journey'?{cocoa:true}:{})});
const within=(s,id,coins)=>ownedOf(s,id)>0||coins>=priceOf(id);
export const canReach=s=>BRING.some(id=>within(s,id,s.coins));
// Coins for these picks. Owned ones are free.
export const costOf=(s,picks)=>picks.reduce((n,id)=>n+(ownedOf(s,id)>0?0:priceOf(id)),0);
export const canPick=(s,b,picks,id)=>BRING.includes(id)&&!picks.includes(id)&&!broughtTo(b).includes(id)&&picks.length<roomFor(b)&&within(s,id,s.coins-costOf(s,picks));
// Puts the picks down and pays, or does neither. Returns the places, or null.
export function bringAlong(s,b,picks){
 if(!canBring(s,b)||!picks.length)return null;
 for(const [k,id] of picks.entries())if(!canPick(s,b,picks.slice(0,k),id))return null;
 const spots=placePowers(b,picks);
 if(!spots)return null;
 const had=broughtTo(b);
 for(const id of picks){
  if(ownedOf(s,id)<1)s.coins-=priceOf(id);
  else if(inTools(id))s.boosts.prism--;
  else s.rewards.helpers[id][1]++;
 }
 delete b.headStart;b.brought=[...had,...picks];
 return spots;
}
// A new board is about to take the place of `was`. Nothing paid for is lost before a first move:
// the same level gets it back in the same places, and for another level it returns to the desk.
export function carryOver(s,was,b){
 const had=was&&was.status==='playing'&&!was.turn?broughtTo(was):[];
 if(!had.length)return;
 if(was.level===b.level&&!b.turn&&!b.brought&&placePowers(b,had)){b.brought=had;return}
 for(const id of had)if(inTools(id))s.boosts.prism++;else (((s.rewards??={}).helpers??={})[id]??=[0,0])[0]++;
}
export const validBrought=b=>b.brought===undefined||Array.isArray(b.brought)&&b.brought.length>0&&!b.headStart&&
 new Set(b.brought).size===b.brought.length&&b.brought.every(id=>BRING.includes(id));
