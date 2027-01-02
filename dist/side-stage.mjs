// What the two side stages look like outside their boards. Bonus is a big stamp, Payday is
// the till. Both stand on the map at full size, and Payday is offered under a finished world.
import {bonusInfo} from './bonus.mjs';
import {paydayInfo,COIN_CAP} from './payday.mjs';
import {gem} from './art.mjs';
import {coinArt,tillArt} from './cashart.mjs';
import {flat} from './flat.mjs';
import {rushInfo,PRIZES} from './rush.mjs';
import {rushClock} from './rush-ui.mjs';
import {sceneOf,PRIZE} from './rescue.mjs';
import {bossArt} from './boss-art.mjs';
const MOST=PRIZES.reduce((a,b)=>a+b,0);
const TINT=['#257764','#9d4d15','#a03256','#703f83','#355792','#5d4762'];
const NAME={bonus:'BONUS',payday:'PAYDAY'},STAMP=50;
function picture(x){
 if(x.kind==='payday')return '<span class="bs-till">'+flat(tillArt())+'</span>';
 if(x.rush)return '<span class="bs-clock">'+rushClock(.72)+'</span>';
 if(x.rescue){const t=sceneOf(x.id);return '<span class="bs-clock bs-friend">'+bossArt(t.who,'<span class="creature"></span>',{pose:x.state==='done'?'happy':'surprised',set:'portrait',name:t.friend})+'</span>'}
 const {motif}=bonusInfo(x.id);
 return '<span class="bs-stamp" style="--tint:'+TINT[Math.floor((x.id-1)/5)%6]+'"><span>'+(typeof motif==='string'?gem(0,motif):gem(motif))+'</span></span>';
}
const pay=x=>'<span class="bs-pay">'+coinArt()+(x.kind==='payday'?'<i>to </i>'+COIN_CAP:x.rush?'<i>to </i>'+MOST:x.rescue?'+'+PRIZE:'+'+STAMP)+'</span>';
// The stop on the map. A played one carries a postmark in place of the reward.
export function stageFace(x){
 return picture(x)+'<b class="bs-name">'+(x.rush?'RUSH HOUR':x.rescue?'RESCUE':NAME[x.kind])+'</b>'+(x.state==='done'?'<u class="bs-mark">'+(x.kind==='payday'?'PAID':x.rush?'DONE':x.rescue?'FREE':'WON')+'</u>':x.playing?'<span class="bs-pay">Half played</span>':pay(x));
}
// Under "World complete". Yes goes straight to the board, no goes to the map.
export function stageOffer(x){
 const payday=x.kind==='payday';
 return '<div class="bs-offer">'+picture(x)+'<p><small>'+(payday?'Payday':x.rush?'Rush Hour':x.rescue?'Rescue':'Bonus stage')+'</small><b>'+(payday?'The coin stage':x.rush?rushInfo(x.id).name:x.rescue?'Help '+sceneOf(x.id).friend+'!':bonusInfo(x.id).name)+'</b></p>'+pay(x)+'</div>'+
  '<div class="bs-go"><button class="bs-skip" data-action="path-later">Skip</button><button class="dk-go" data-action="world-stage"><span>Play '+(payday?'Payday':x.rush?'Rush Hour':x.rescue?'the rescue':'bonus')+'</span></button></div>';
}
export const skipLine=x=>x.kind==='level'?'':'<button class="bs-pass" data-action="path-later">Skip to level '+(x.after+1).toLocaleString('en-US')+'</button>';
// Payday opens on its board, like any level.
export function paydayCall(s){
 const {desc}=paydayInfo(s.payday),n=s.moves;
 return '<button class="dk-call" data-action="start-board" aria-label="Payday. Clear pieces on gold spots in '+n+' moves. Start now"><span class="dk-call-sheet"><span class="dk-call-art">'+coinArt()+'</span><span class="dk-call-copy"><b>Clear gold spots</b><b>in '+n+(n===1?' move':' moves')+'</b></span></span><span class="dk-call-tap"><b>Every spot pays.</b> '+desc+'</span></button>';
}
