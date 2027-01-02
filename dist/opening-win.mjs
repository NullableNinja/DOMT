// The sheet after the opening bonus stage.
import {scraps,ICON} from './desk.mjs';
// The box gets the joke. Shown in place of the stars, because this stage has none.
const box='<svg viewBox="0 0 200 170" aria-hidden="true"><g stroke="#17101b" stroke-width="5" stroke-linejoin="round"><path class="ob-flap" d="M34 52 8 22l60-10 32 30z" fill="#e0a45c"/><path class="ob-flap r" d="M166 52l26-30-60-10-32 30z" fill="#e0a45c"/><path d="M30 50h140v98q0 10-10 10H40q-10 0-10-10z" fill="#c98442"/><path d="M88 50h24v28l-12-8-12 8z" fill="#f6dcae"/></g><g fill="none" stroke="#17101b" stroke-width="8" stroke-linecap="round"><path d="M50 96q11-15 22 0M128 96q11-15 22 0"/></g><path d="M62 110h76q-4 36-38 36t-38-36z" fill="#5c1022" stroke="#17101b" stroke-width="5" stroke-linejoin="round"/><path d="M79 137q21-16 42 0-8 9-21 9t-21-9z" fill="#f0616d"/><path d="M70 112h60v8H70z" fill="#fff6e2"/></svg>';
export function openingWin({mate,coin,onward='',best=0}){
 return '<div class="dk-end win ob-win"><div class="ob-box">'+box+'</div>'+scraps(34)+'<div class="dk-end-head"><h2>Good one!</h2>'+(coin?'<span class="dk-earned" aria-label="'+coin+' coins earned">'+ICON.coin+'<b data-count="'+coin+'">+'+coin+'</b></span>':'')+'</div>'+
  '<div class="dk-said">'+mate+'<p>'+(coin?'The boxes are still giggling.':'Best score · '+best.toLocaleString('en-US'))+'</p></div>'+
  '<div class="dk-actions">'+(onward?'<button class="dk-plain" data-action="map">Map</button><button class="dk-go" data-action="path-next"><span>'+onward+'</span></button>':'<button class="dk-go" data-action="map"><span>Back to the map</span></button>')+'</div></div>';
}
