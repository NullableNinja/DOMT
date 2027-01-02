// The way back. What a later version may leave on a board that this one cannot read. Nothing the player has
// is touched: pieces, goals, moves and health stay as they lie, and the save stays whole.
import {validAims} from './boss-aim.mjs';
import {RECIPES,RECIPE_BY_ID} from './level-catalog.mjs';
import {here} from './volumes.mjs';
// The fights that have a beat of their own there, by level and board. All others are checked as strictly as ever.
const BIG={50:'left-sock',100:'double-page',150:'keyhole',200:'tall-stacks',250:'ticket',300:'crown',400:'butterfold',500:'binding-press',600:'chair-back',700:'ring',800:'staff-lift',900:'red-carpet',1000:'book-stand'};
const keys=['i','type','blocked'];
// Only marks that could stand in a save at all. A damaged file is still refused.
const marks=b=>b.aims.length<=3&&b.aims.every(a=>a&&typeof a==='object'&&Object.keys(a).every(k=>keys.includes(k))&&b.mask[a.i]===true&&typeof a.type==='string'&&(!('blocked' in a)||a.blocked===true));
const fits=b=>{try{return validAims(b)}catch{return false}};
// The scene with the same terrain and most of the same obstacles.
function scene(b){
 const on=new Set((Array.isArray(b.obstacles)?b.obstacles:[]).map(o=>o?.type)),same=r=>(r.types||[]).filter(t=>on.has(t)).length;
 return RECIPES.filter(r=>r.feature===b.feature).sort((x,y)=>same(y)-same(x))[0];
}
export function older(save){
 if(save&&typeof save==='object')for(const b of Object.values(save)){
  if(!b||typeof b!=='object'||!Array.isArray(b.mask))continue;
  // The big bosses got a beat of their own. Their fight goes on here with the beat of this version.
  if(BIG[b.level]===b.shape&&Array.isArray(b.aims)&&b.aims.length&&!fits(b)&&marks(b))b.aims=[];
  // Levels 1,001 to 2,000 got new scenes. This version only needs the name, for the files it writes.
  if(typeof b.recipe==='string'&&/^(b|s|only)-[a-z0-9-]{1,60}$/.test(b.recipe)&&!Object.hasOwn(RECIPE_BY_ID,b.recipe)&&Number.isSafeInteger(b.level)&&here(b.level))b.recipe=scene(b)?.id??b.recipe;
 }
 return save;
}
