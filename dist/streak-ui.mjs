// Wins in a row, as the player sees them: a paper chain that gets a link with every win, and the number.
// The rules are in streak.mjs. The ball beside it shows something else: what the next level starts with.
import {coinArt} from './cashart.mjs';
import {isOpen} from './schedule.mjs';
import {inARow,shownRow,heatOf,nextGift,giftAt,coinsFor,isBest,bestRow,MILESTONES,MOST} from './streak.mjs';
const PAPER=[['#ff5a52','#b92a2f'],['#ffc531','#c07f12'],['#25c2b0','#107a70'],['#f76fa0','#b23668'],['#9a6bea','#5d3aa6'],['#4fb0f5','#2569a8']];
// A garland from corner to corner. Every win is one loop, up to MANY. Later ones are folded into the rest.
const MANY=24;
export function chainArt(n,{wide=340,tall=46,fresh=false}={}){
 const k=Math.max(1,Math.min(MANY,n)),step=Math.min(20,(wide-26)/Math.max(k,1)),r=Math.max(7.5,Math.min(11,step*.62)),span=step*(k-1),sag=Math.min(tall-r*2-8,span*.085+2);
 const at=i=>{const u=k<2?.5:i/(k-1);return [wide/2-span/2+i*step,r+4+sag*(1-(2*u-1)**2),(2*u-1)*-Math.atan(sag*4/Math.max(span,1))*180/Math.PI]};
 const loop=i=>{const [x,y,turn]=at(i),[c,d]=PAPER[(n-k+i)%PAPER.length],side=i%2,w=side?r*1.02:r,h=side?r*.42:r*.92;
  const ring=(color,line)=>'<ellipse rx="'+w.toFixed(1)+'" ry="'+h.toFixed(1)+'" fill="none" stroke="'+color+'" stroke-width="'+line.toFixed(1)+'"/>';
  return '<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+turn.toFixed(1)+')"><g class="st-link'+(fresh&&i===k-1?' new':'')+'">'+ring('#1d1220',r*.62)+ring(side?d:c,r*.4)+'</g></g>'};
 // Links seen from the side lie behind the round ones, so the chain holds together.
 const all=Array.from({length:k},(_,i)=>i);
 return '<svg class="st-chain" viewBox="0 0 '+wide+' '+tall+'" aria-hidden="true" focusable="false">'+[...all.filter(i=>i%2),...all.filter(i=>!(i%2))].map(loop).join('')+'</svg>';
}
const TWO='<svg class="st-two" viewBox="0 0 34 22" aria-hidden="true"><g fill="none"><ellipse cx="12" cy="11" rx="8" ry="7.5" stroke="#1d1220" stroke-width="7"/><ellipse cx="12" cy="11" rx="8" ry="7.5" stroke="currentColor" stroke-width="4"/><ellipse cx="23" cy="11" rx="8" ry="7.5" stroke="#1d1220" stroke-width="7"/><ellipse cx="23" cy="11" rx="8" ry="7.5" stroke="#fff2d4" stroke-width="4"/></g></svg>';
// The small tag: on Play, on the goals of a level and beside the board.
export const rowTag=(s,cls='')=>{const n=shownRow(s);return n?'<span class="st-tag h'+heatOf(n)+(cls?' '+cls:'')+'">'+TWO+'<b>'+n+'</b><span> in a row</span></span>':''};
/* ---- Gifts in words and pictures ---- */
const NAMES={cut:['Scissors',4],cross:['Crosscut',5],prism:['Confetti',6]};
export const giftWords=g=>[g.coins?g.coins+' coins':'',...Object.keys(NAMES).filter(k=>g[k]).map(k=>NAMES[k][0])].filter(Boolean).join(', ');
export const giftArt=g=>(g.coins?'<i class="st-coins">'+coinArt()+'<b>'+g.coins+'</b></i>':'')+Object.keys(NAMES).filter(k=>g[k]).map(k=>'<i><span class="folio-icon i'+NAMES[k][1]+'"></span></i>').join('');
const wins=n=>n===1?'1 more win':n+' more wins';
// On the win sheet. It takes the place of the ball, which keeps to the top of the level.
export function winRow(s){
 const n=shownRow(s);if(!n)return '';
 const open=isOpen(s,'streak'),got=open&&giftAt(n),next=nextGift(n),best=isBest(s,n);
 const title='<b><span data-row="'+n+'">'+n+'</span> in a row!</b>';
 const line=got?'<small class="st-got">Gift: '+giftWords(got)+'</small>':open?'<small>'+wins(next.left)+': '+giftWords(next.gift)+'</small>':best?'<small>Your longest yet</small>':'';
 return '<button class="sc-row st-row h'+heatOf(n)+(got?' gift':'')+'" data-action="streak" aria-label="'+n+' wins in a row.'+(got?' Gift: '+giftWords(got)+'.':open?' '+wins(next.left)+' for '+giftWords(next.gift)+'.':'')+(best?' Your longest yet.':'')+'">'+chainArt(n,{fresh:true})+'<span>'+title+line+'</span>'+
  '<em class="st-gift" aria-hidden="true">'+giftArt(got||(open?next.gift:{}))+'</em>'+(best?'<strong class="st-best">New best!</strong>':'')+'</button>';
}
