// The Super Confetti ball. Ten mirror tiles, one for each new level won in a row.
import {isOpen} from './schedule.mjs';
const COLORS=['#ff5a52','#ffc531','#25c2b0','#f76fa0','#9a6bea','#ffc531','#4fb0f5','#ff5a52','#25c2b0','#f76fa0'];
const wide=y=>Math.sqrt(Math.max(0,1600-(y-54)**2));
// Rows of 3, 4 and 3 that follow the curve of the ball. They light from the bottom up.
const tile=(y1,y2,f1,f2)=>{
 const at=(y,f)=>(50+f*wide(y)).toFixed(1)+' '+y.toFixed(1),steps=[0,1,2,3,4].map(i=>y1+(y2-y1)*i/4);
 return 'M'+[...steps.map(y=>at(y,f2)),...steps.reverse().map(y=>at(y,f1))].join('L')+'z';
};
const row=(y1,y2,n)=>Array.from({length:n},(_,i)=>tile(y1,y2,-1+2*i/n+.03,-1+2*(i+1)/n-.03));
const TILES=[...row(68,92,3),...row(41,66,4),...row(16,39,3)];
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
 return '<button class="sc-ball'+(n>=10?' on':'')+'" data-action="streak" aria-label="Super Confetti ball. '+label(n)+'. Tap to see how it works">'+ballArt(n)+'<b aria-hidden="true">'+(n>=10?'On':n)+'</b></button>';
}
// On the win sheet the newest tile pops in.
export function ballRow(s,was){
 if(!isOpen(s,'streak'))return '';
 const n=litTiles(s),left=10-n;
 const [title,text]=n<10?[n+' of 10',left===1?'One more win turns it on!':'Win '+left+' more in a row to turn it on.']:was<10?['It’s on!','Your first Confetti each turn now bursts twice.']:['Still on!',s.streak+' wins in a row.'];
 return '<button class="sc-row'+(n>=10?' on':'')+'" data-action="streak">'+ballArt(n,Math.min(was,n))+'<span><b>'+title+'</b><small>'+text+'</small></span><i aria-hidden="true">?</i></button>';
}
// A loss empties the ball. Say so once, gently.
export function emptyRow(s,had,canKeep=false){
 if(!had||!isOpen(s,'streak'))return '';
 if(canKeep)return '<button class="sc-row'+(had>=10?' on':'')+'" data-action="streak">'+ballArt(had)+'<span><b>Keep your ball lit</b><small>Keep going and your win streak stays.</small></span><i aria-hidden="true">?</i></button>';
 return '<button class="sc-row empty" data-action="streak">'+ballArt(0)+'<span><b>The ball is empty</b><small>'+(had>=10?'It had a great run.':'It happens.')+' Your next new win lights it again.</small></span><i aria-hidden="true">?</i></button>';
}
export function aboutBall(s){
 const n=litTiles(s);
 return '<div class="sc-about">'+ballArt(n)+'<h2>'+(n>=10?'Super Confetti is on!':'Super Confetti')+'</h2><p class="sc-count">'+(n>=10?s.streak+' wins in a row':n+' of 10 lit')+'</p>'+
  '<ul><li><b>Win a new level</b>One tile lights up.</li><li><b>Light all 10</b>Your first Confetti each turn bursts twice.</li><li><b>Lose or restart</b>It empties. Buy more moves to keep going and it stays lit.</li></ul>'+
  '<p>Leaving a level is safe. Replays, Daily and bonus rooms don’t change it.</p>'+
  '<button class="primary" data-action="close">Got it</button><button class="secondary" data-action="trial" data-id="super-confetti">See it in action</button></div>';
}
