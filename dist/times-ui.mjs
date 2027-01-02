// How a row of wins multiplies the weekly items, as the player sees it: paper tickets on a string, the one that
// counts now large and lit, and the small tag for the event bar. The rules are in times.mjs.
import {TIMES,timesView} from './times.mjs';
const wins=n=>n===1?'1 more win':n+' more wins';
// The tag. Nothing at all while nothing is multiplied.
export const timesTag=(n,cls='')=>n>1?'<em class="tm-tag t'+Math.min(5,n)+(cls?' '+cls:'')+'">x'+n+'</em>':'';
export const timesWords=(s,many)=>{const v=timesView(s);return v.times>1?'Your row of wins finds x'+v.times+' '+many+'.':''};
// On the event's page. Every ticket says what it takes, and the line below says what to do next.
export function timesPart(s,many){
 const v=timesView(s),at=TIMES.findIndex(([,t])=>t===v.times);
 const say=v.times===1?'<b>'+(v.row?wins(v.next.left)+' in a row':'Win 3 levels in a row')+'</b> and you find twice as many '+many+'.':
  '<b>'+v.row+' in a row!</b> '+(v.next?wins(v.next.left)+' for x'+v.next.times+'.':'This is the biggest one.');
 return '<section class="tm" aria-label="Wins in a row find more"><h4>Win in a row, find more</h4><ol class="tm-row">'+TIMES.map(([need,t],k)=>
  '<li class="t'+t+(k===at?' on':k<at?' past':'')+'"'+(k===at?' aria-current="step"':'')+'><b>x'+t+'</b><small>'+(need?need+' wins':'Start')+'</small></li>').join('')+'</ol><p>'+say+'</p></section>';
}
