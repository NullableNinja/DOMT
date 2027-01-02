// The Super Confetti ball. Ten mirror tiles, one for each new level won in a row.
import {isOpen} from './schedule.mjs';
import {shownRow,heatOf} from './streak.mjs';
import {gem} from './art.mjs';
import {STEPS,stepOf,longestStreak} from './ladder.mjs';
const COLORS=['#ff5a52','#ffc531','#25c2b0','#f76fa0','#9a6bea','#ffc531','#4fb0f5','#ff5a52','#25c2b0','#f76fa0'];
const wide=y=>Math.sqrt(Math.max(0,1600-(y-54)**2));
// Rows of 2, 3, 3 and 2 that follow the curve of the ball. They light from the bottom up, so
// the steps of the ladder are half a ball and a whole one: 5 and 10.
const tile=(y1,y2,f1,f2)=>{
 const at=(y,f)=>(50+f*wide(y)).toFixed(1)+' '+y.toFixed(1),steps=[0,1,2,3,4].map(i=>y1+(y2-y1)*i/4);
 return 'M'+[...steps.map(y=>at(y,f2)),...steps.reverse().map(y=>at(y,f1))].join('L')+'z';
};
const arc=(y1,y2,n)=>Array.from({length:n},(_,i)=>tile(y1,y2,-1+2*i/n+.03,-1+2*(i+1)/n-.03));
const TILES=[...arc(74,92,2),...arc(55,72,3),...arc(36,53,3),...arc(16,34,2)];
const shine='<path d="M30 30q6-8 15-10l-2 7q-7 2-10 7z" fill="#fff" opacity=".75"/>';
const rays=Array.from({length:12},(_,i)=>'<path d="M46 54L50 -6L54 54z" fill="'+(i%2?'#ffc531':'#ff8a3c')+'" transform="rotate('+i*30+' 50 54)"/>').join('');
export const litTiles=s=>Math.min(10,s.streak||0);
// `was` is how many tiles were already lit before the newest wins.
export function ballArt(n,was=n){
 n=Math.max(0,Math.min(10,n));const on=n>=10;
 return '<svg class="sc-art'+(on?' on':'')+'" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+(on?'<g class="sc-rays">'+rays+'</g>':'')+
  '<path d="M50 0V13" stroke="#8d7a93" stroke-width="3"/><circle cx="50" cy="55" r="44" fill="#1a1120"/><circle cx="50" cy="54" r="42" fill="'+(on?'#ffdf7c':'#8d7a93')+'"/><circle cx="50" cy="54" r="40.5" fill="#2b1c33"/><rect x="42" y="8" width="16" height="9" rx="3" fill="#ffc531"/>'+
  TILES.map((d,k)=>'<path d="'+d+'" class="'+(k<n?'lit'+(k>=was?' fresh':''):'')+'" style="--k:'+Math.max(0,k-was)+'" fill="'+(k<n?COLORS[k]:'#57455f')+'"/>').join('')+shine+'</svg>';
}
// The finished ball as a plain group, for Pip's hat.
export const tinyBall='<circle cx="50" cy="54" r="44" fill="#3a2440"/>'+TILES.map((d,k)=>'<path d="'+d+'" fill="'+COLORS[k]+'"/>').join('')+shine;
const label=n=>n>=10?'Super Confetti is on':n+' of 10 wins in a row';
// A small ball that is always there once the schedule has introduced it.
export function ballButton(s){
 if(!isOpen(s,'streak'))return '';
 const n=litTiles(s);
 return '<button class="sc-ball'+(n>=10?' on':'')+'" data-action="streak" aria-label="Super Confetti ball. '+label(n)+'. Tap to see how it works">'+ballArt(n)+(shownRow(s)?'<b class="h'+heatOf(shownRow(s))+'" aria-hidden="true">'+shownRow(s)+'</b>':'')+'</button>';
}
// What the streak brings now, or how far the next step is.
export function nextText(n){
 const k=stepOf(n),step=STEPS[k];
 if(!step)return 'Super Confetti is on.';
 const left=step[0]-n,more=left===1?'One more win':left+' more wins';
 return STEPS.some(([at])=>at===n)?'New levels start with a Rocket.':more+' for '+['a Rocket at the start','Super Confetti'][k]+'.';
}
// The same without a button: on a loss sheet there is enough to press.
const note=(n,cls,title,text)=>'<p class="sc-row sc-note'+cls+'">'+ballArt(n)+'<span><b>'+title+'</b><small>'+text+'</small></span></p>';
const row=(n,was,cls,title,text)=>'<button class="sc-row'+cls+'" data-action="streak">'+ballArt(n,was)+'<span><b>'+title+'</b><small>'+text+'</small></span><i aria-hidden="true">?</i></button>';
// On the win sheet the newest tile pops in.
export function ballRow(s,was){
 if(!isOpen(s,'streak'))return '';
 const n=litTiles(s),on=n>=10?' on':'';
 return n<10?row(n,Math.min(was,n),on,n+' of 10',nextText(n)):was<10?row(n,was,on,'It’s on!','Your first Confetti each turn now bursts twice.'):row(n,n,on,'Still on!',s.streak+' wins in a row.');
}
// A loss costs one step. Say where Pip caught the ball, once, gently.
export function caughtRow(s,b){
 if(!b.lostStreak||!isOpen(s,'streak'))return '';
 const n=s.streak,k=stepOf(n);
 return row(n,n,' empty',k?'Pip caught it at '+n:'Back to the first tile',k?'New levels start with a Rocket.':'Five wins in a row bring a Rocket.');
}
// The same loss while the coins for more moves are there. Going on keeps every tile. It sits near
// the top of the sheet, well away from the price, and says what is true of both choices.
export function keepRow(s,b){
 if(!b.lostStreak||!isOpen(s,'streak'))return '';
 const n=Math.min(10,b.lostStreak);
 return note(n,n>=10?' on':'',n>=10?'Super Confetti can stay on':n===1?'Your lit tile can stay':'Your '+n+' lit tiles can stay','Add moves to keep '+(n===1||n>=10?'it':'them')+'. A fresh try starts '+(s.streak?'from '+s.streak:'over')+'.');
}
export function aboutBall(s){
 const n=litTiles(s),at=stepOf(n),pieces=[gem(0,'row'),gem(0,'row')+gem(0,'prism')];
 const gives=['New levels start with a Rocket','Plus, your first Confetti each turn bursts twice'];
 return '<div class="sc-about">'+ballArt(n)+'<h2>'+(n>=10?'Super Confetti is on!':'Super Confetti')+'</h2><p class="sc-count">'+(n>=10?s.streak+' wins in a row':n+' of 10 lit')+'</p>'+(longestStreak(s)>(n>=10?s.streak:0)?'<p class="sc-longest">Longest streak: '+longestStreak(s).toLocaleString('en-US')+'</p>':'')+
  '<ol class="sl-steps">'+STEPS.map(([wins],k)=>'<li'+(at===k+1?' class="on" aria-current="step"':'')+'><b>'+wins+'<small>wins</small></b><span>'+gives[k]+'</span><i aria-hidden="true">'+pieces[k]+'</i></li>').join('')+'</ol>'+
  '<p>'+'Lose or restart at 10 and Pip catches it at 5. Before that, it starts over.'+' Retries start plain. Leaving a level is safe. Replays, Today’s File and bonus stages don’t count.</p>'+
  '<button class="primary" data-action="close">Got it</button><button class="secondary" data-action="trial" data-id="super-confetti">See Super Confetti</button></div>';
}
