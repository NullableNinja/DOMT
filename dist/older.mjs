// This build is an older game under a newer number: the way back from 2.9. A save may hold boards and marks
// from 2.9 that this game cannot play. They are put right here, before anything reads them.
// Coins, stars, levels, gems and everything owned are never touched. At most one half-played board starts over.
import {conceptRules,isPress} from './rulebook.mjs';
import {SHAPE_BY_ID,RECIPE_BY_ID} from './engine.mjs';
const rules=new Set(['clips','ticket','blot','pin',...Object.keys(conceptRules)]);
// A rule, a piece or a level number that arrived with 2.9.
const unknown=b=>!!(b.concept&&(!rules.has(b.concept.id)||isPress(b)&&!(b.level>3000&&b.level<=4000))||
 Array.isArray(b.tiles)&&b.tiles.some(t=>t&&('pulp' in t||'red' in t)));
export function soften(s){
 if(!s||typeof s!=='object')return s;
 for(const mode of ['journey','replay','challenge','bonus','trial']){
  const b=s[mode];if(!b||typeof b!=='object')continue;
  // Marked spaces are only a promise about the next strike. Here bosses strike without one.
  delete b.aims;
  // A level's name and page shape are only words here: the board itself is in the save. Take one of the same kind.
  if(!Object.hasOwn(RECIPE_BY_ID,b.recipe)){const r=Object.values(RECIPE_BY_ID).find(r=>r.feature===b.feature);if(r)b.recipe=r.id}
  if(!Object.hasOwn(SHAPE_BY_ID,b.shape)){const p=Object.values(SHAPE_BY_ID).find(p=>p.n===b.n);if(p)b.shape=p.id}
  if(unknown(b)||!Object.hasOwn(RECIPE_BY_ID,b.recipe)||!Object.hasOwn(SHAPE_BY_ID,b.shape)){s[mode]=null;if(s.mode===mode)s.mode='journey'}
 }
 // An open Payday with five colors would be replayed on another board. It waits on the map, unpaid.
 if(s.payday&&(s.payday.five===true||s.payday.colors===5)){s.payday=null;if(s.mode==='payday')s.mode='journey'}
 return s;
}
