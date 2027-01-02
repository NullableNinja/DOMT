// A coworker's skill opens the same way for everyone: a torn strip of paper in their own color sweeps
// over the board with their picture and the name of the skill, their bar runs empty, and then it happens.
import {skillOf} from './crew.mjs';
import {mateOf} from './boss-order.mjs';
import {bounds} from './pieces.mjs';
export const OPENING=200;
// The color each coworker is made of, deep enough for light letters. The list goes by their number in office.mjs.
const PAPER='#c4501a #c62828 #91602c #7c4a2b #9a6410 #c8322c #7a3fae #7b3f86 #96603a #33446f #c93f6d #2d52b3 #7f2442 #bf6512 #78625a #bf2634 #3c841f #7d48b5 #2b8257 #643a9c #1f6db9 #c42630 #94700f #413a4b'.split(' ');
export const paperOf=partner=>PAPER[partner||0]||PAPER[0];
// Torn by hand along the long sides, cut with pinking shears at the ends. The pale copy is the torn fiber.
const TORN='M5 5L46 3 92 5 141 2 199 4 251 3 300 5 352 2 395 4L391 10 398 16 391 22 398 28 391 34 398 40 391 46 394 51L349 53 322 50 281 54 236 51 190 54 150 51 97 54 61 51 6 53L9 46 2 40 9 34 2 28 9 22 2 16 9 10z';
const SLIP='<svg viewBox="0 0 400 58" preserveAspectRatio="none" aria-hidden="true"><path class="so-edge" d="'+TORN+'"/><path class="so-fiber" d="'+TORN+'"/><path class="so-ink" d="M14 9L92 8 199 7 300 8 386 7 388 46 322 46 236 47 150 47 61 47 12 48z"/></svg>';
// `b` is the board before the skill, `at` the space it goes off on. The strip lies at the far end of the
// board from there, so the marked row stays in sight.
export function skillStrip(b,art,at=0,dye=''){
 const {top,bottom}=bounds(b),low=Math.floor(at/b.n)<(top+bottom+1)/2;
 return '<span class="so-wrap" aria-hidden="true"><span class="so-strip'+(low?' low':'')+'" style="--so:'+paperOf(mateOf(b))+(dye?';--so-dye:'+dye:'')+'">'+SLIP+'<span class="so-face">'+art+'</span><b>'+skillOf(b).name+'</b></span></span>';
}
// The bar empties as the skill leaves, not once everything has landed.
export function drain(button,b){
 if(!button)return;
 button.classList.remove('full','active');button.classList.add('so-empty');
 const gauge=button.querySelector('.dk-gauge i'),name=button.querySelector('b');
 if(gauge)gauge.style.transform='scaleX(0)';
 if(name)name.textContent=skillOf(b).name;
}
export function openSkill({board:b,art,dye,at,shell,button,on,sound,wait}){
 sound('skill');drain(button,b);
 if(!on||!shell)return;
 shell.insertAdjacentHTML('beforeend',skillStrip(b,art,at,dye));
 const el=shell.lastElementChild;setTimeout(()=>el.remove(),540);
 return wait(OPENING);
}
