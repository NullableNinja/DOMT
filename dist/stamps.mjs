// What each stamp on the month's time card pays. A month is worth what it always was: about 475 coins,
// counted at shop prices. It used to be 26 tens and five surprises. Now most days bring something else.
// The five big prizes stay where they were, because saves remember each of them by its place.
// Only things that exist already: coins, tools, Rockets and Poppers from the desk, wins with a pet,
// and little pictures that stay on the card. Never gems.
import {TOOL_PRICES,HELPERS,HELPER_MAX} from './catalog.mjs';
import {isOpen} from './schedule.mjs';

export const SMALL={coins:10};
export const CARD=[[2,{coins:20}],[7,{tool:'cut'}],[12,{coins:40}],[18,{tool:'cross'}],[24,{coins:60,seal:true}]];
export const TREAT=2;
const ten=SMALL,sticker={coins:5,sticker:true},treat={coins:5,treat:true},row={help:'row'},bomb={help:'bomb'},some={coins:15},more={coins:20};
// The days between the big ones, 1 to 31. Zero stands for a big prize.
const DAYS=[ten,0,sticker,some,treat,bomb,0,ten,sticker,treat,some,0,sticker,some,treat,sticker,row,0,sticker,ten,treat,some,sticker,0,treat,more,sticker,ten,sticker,ten,some];
const has=(s,kind)=>kind==='treat'?!!s?.pets?.on&&Object.hasOwn(s.pets.own,s.pets.on):isOpen(s,'bring')&&desk(s,kind)<HELPER_MAX;
const desk=(s,id)=>{const [got,used]=s.rewards?.helpers?.[id]||[0,0];return got-used};
// The plan for one place on the card, the same for everybody.
export const stampPrize=at=>CARD.find(([n])=>n===at)?.[1]||DAYS[at-1]||SMALL;
// What this player gets there. Nobody is handed a thing they have not met or cannot hold: then it is coins.
export function prizeFor(s,at){
 const p=stampPrize(at);
 return p.help&&!has(s,p.help)?{coins:HELPERS.find(h=>h.id===p.help).cost}:p.treat&&!has(s,'treat')?SMALL:p;
}
// Shop value in coins. A sticker and a treat are not for sale and count as nothing.
export const worth=p=>(p.coins||0)+(p.tool?TOOL_PRICES[p.tool]:0)+(p.help?HELPERS.find(h=>h.id===p.help).cost:0);
export const isBig=at=>CARD.some(([n])=>n===at);
export function givePrize(s,p){
 if(p.coins)s.coins+=p.coins;
 if(p.tool)s.boosts[p.tool]++;
 if(p.help)(((s.rewards??={}).helpers??={})[p.help]??=[0,0])[0]++;
 if(p.treat){const w=s.pets.wins;w[s.pets.on]=Math.min(1e9,(w[s.pets.on]||0)+TREAT)}
}

/* ---- Stickers ---- */
// Which picture a sticker shows follows from its month and place, so nothing is stored for it.
// A card holds eight, and three months in a row show all twenty-four.
const PLACES=DAYS.flatMap((p,i)=>p===sticker?[i+1]:[]);
export const STICKERS=24;
export const stickerAt=(month,at)=>{const k=PLACES.indexOf(at);return k<0?-1:(month*8+k)%STICKERS};
