// A coworker's skill opens the same way for everyone: a strip in their own color sweeps over the
// board with their picture and the name of the skill, their bar runs empty, and then it happens.
import {skillOf} from './crew.mjs';
export const OPENING=200;
const TINTS=['#c8434f','#2f7fb8','#b8791b','#4c8a3c','#7d52ad','#a8553a','#23786f','#a33d78'];
export const tintOf=partner=>TINTS[(partner||0)%TINTS.length];
// `b` is the board before the skill, `at` the space it goes off on.
export function skillStrip(b,art,at=0){
 const low=Math.floor(at/b.n)<b.n/2;
 return '<span class="so-wrap" aria-hidden="true"><span class="so-strip'+(low?' low':'')+'" style="--so:'+tintOf(b.partner)+'"><span class="so-face">'+art+'</span><b>'+skillOf(b).name+'</b></span></span>';
}
// The bar empties as the skill leaves, not once everything has landed.
export function drain(button,b){
 if(!button)return;
 button.classList.remove('full','active');button.classList.add('so-empty');
 const gauge=button.querySelector('.dk-gauge i'),name=button.querySelector('b');
 if(gauge)gauge.style.transform='scaleX(0)';
 if(name)name.textContent=skillOf(b).name;
}
export function openSkill({board:b,art,at,shell,button,on,sound,wait}){
 sound('skill');drain(button,b);
 if(!on||!shell)return;
 shell.insertAdjacentHTML('beforeend',skillStrip(b,art,at));
 const el=shell.lastElementChild;setTimeout(()=>el.remove(),520);
 return wait(OPENING);
}
