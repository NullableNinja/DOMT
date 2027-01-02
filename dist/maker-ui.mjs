// The drafting table: markup and hands. maker.mjs knows what a drawing may be.
import {OBSTACLES,SHAPES,COLORS} from './engine.mjs';
import {obstacleMarkup,guideIcon,gem} from './art.mjs';
import {titleOf,readLevel,FIRST,SECOND} from './maker-code.mjs';
import {tray,missing} from './maker.mjs';
import {SHELF} from './maker-store.mjs';
import {clockText,tableIcon} from './maker-door.mjs';
import {describeGoals} from './objectives.mjs';
import {pageHead} from './sheets.mjs';
import {rulesMarkup} from './pass.mjs';

const ICON=Object.fromEntries(Object.entries({
 undo:'M9 5 3 11l6 6M4 11h10a6 6 0 0 1 0 12h-3',clear:'M6 9h20M12 9V5h8v4M8 9l2 18h12l2-18M14 14v8M18 14v8',
 cut:'M9 9a4 4 0 1 0 .1 0M9 23a4 4 0 1 0 .1 0M12 11l16 12M12 21 28 9',erase:'M5 21 17 7l10 8-11 13h-6zM11 14l10 9'
}).map(([k,d])=>[k,'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>']));
const DICE='<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="4" width="24" height="24" rx="6" fill="currentColor"/><g fill="var(--mk-pip)"><circle cx="11" cy="11" r="2.6"/><circle cx="21" cy="11" r="2.6"/><circle cx="16" cy="16" r="2.6"/><circle cx="11" cy="21" r="2.6"/><circle cx="21" cy="21" r="2.6"/></g></svg>';
export const FEEL=['Gentle','Just right','Tough','Very tough'];
const shown={turn:0,boss:null};
export function cells(l,bad=[]){
 return l.mask.map((ok,i)=>{
  const o=l.obstacles[i],def=o&&OBSTACLES[o.type],where='row '+(Math.floor(i/l.n)+1)+', column '+(i%l.n+1);
  return '<button class="cell mk-cell'+(ok?'':' mk-hole')+(def?.solid?' solid-cell':'')+(bad.includes(i)?' mk-bad':'')+'" data-i="'+i+'" tabindex="'+(i?-1:0)+'" aria-label="'+(!ok?'Cut out':def?def.name+(o.color===undefined?'':', '+COLORS[o.color]):'Empty')+', '+where+'">'+
   (ok&&!def?.solid?'<i class="mk-sheet"></i>':'')+(o?obstacleMarkup(shown,i,{...o,hp:def.hp,goal:true},!!def.solid):'')+'</button>';
 }).join('');
}
const cutout=x=>'<i class="mk-mini" style="--n:'+x.n+'">'+x.mask.map(ok=>'<i'+(ok?' class="on"':'')+'></i>').join('')+'</i>';
const sheets=SHAPES.filter(x=>x.n<=9).slice(0,48);
const pot=(id,art,name,on)=>'<button class="mk-pot" data-mk="tool" data-id="'+id+'" aria-pressed="'+on+'"><span>'+art+'</span><small>'+name+'</small></button>';
const step=(what,id,value,label)=>'<span class="mk-step"><button data-mk="'+what+'" data-id="'+id+'" data-by="-1" aria-label="Fewer '+label+'">−</button><b>'+value+'</b><button data-mk="'+what+'" data-id="'+id+'" data-by="1" aria-label="More '+label+'">+</button></span>';
const short=t=>t==='bubble'?'Bubbles':t==='ink'?'Ink':OBSTACLES[t].name.replace(/^(Cardboard|Paper|Sealed|Packing|Frozen|Security|Desk|Petty cash) /,'').replace(/^./,c=>c.toUpperCase());
function drawer(save,v){
 const l=v.level;
 if(v.part==='sheet')return '<div class="mk-tray">'+pot('cut',ICON.cut,'Cut',v.tool==='cut')+sheets.map((x,k)=>'<button class="mk-pot" data-mk="sheet" data-id="'+k+'" aria-label="'+x.name+'">'+cutout(x)+'</button>').join('')+'</div>';
 if(v.part==='job')return '<div class="mk-job"><div class="mk-tray">'+COLORS.slice(0,l.colors).map((name,c)=>{const g=l.goals.find(x=>x.c===c);return '<span class="mk-want'+(g?' on':'')+'"><button data-mk="job" data-id="'+c+'" data-by="1" aria-label="Collect more '+name+'">'+gem(c)+'<b>'+(g?g.total:'+')+'</b></button>'+(g?'<button class="mk-less" data-mk="job" data-id="'+c+'" data-by="-1" aria-label="Collect fewer '+name+'">−</button>':'')+'</span>'}).join('')+'</div>'+
  '<div class="mk-steps"><span>Moves'+step('moves','','<i data-moves>'+l.moves+'</i>','moves')+'</span><span>Colors'+step('colors','',l.colors,'colors')+'</span></div></div>';
 return '<div class="mk-tray">'+pot('erase',ICON.erase,'Erase',v.tool==='erase')+tray(save).map(t=>pot(t,guideIcon(t),short(t),v.tool===t)).join('')+'</div>';
}
export function foot(v,need){
 const n=v.feel;
 return '<button class="mk-round mk-dice" data-mk="dice" aria-label="Surprise me">'+DICE+'</button><button class="mk-round" data-mk="clear" aria-label="Clear the sheet">'+ICON.clear+'</button>'+
  (need?'<p class="mk-need" role="status">'+need.text+'</p>':'<p class="mk-gauge" data-feel="'+(n??'')+'" role="status"><span aria-hidden="true">'+FEEL.map((_,k)=>'<i'+(n!=null&&k<=n?' class="on"':'')+'></i>').join('')+'</span>'+(n==null?'Trying it out…':FEEL[n])+'</p>')+
  '<button class="mk-go" data-mk="try"'+(need?' disabled':'')+'>Play it</button>';
}
export const tagline=beaten=>beaten?'Beaten, so you can send it':'Beat it once to send it';
export function tablePage(save,v,won={}){
 const l=v.level,need=missing(l);
 return '<section class="mk'+(won.friend?' mk-gold':'')+'" data-part="'+v.part+'"><header class="mk-top"><button class="mk-round" data-mk="leave" aria-label="Back">‹</button><button class="mk-name" data-mk="title" aria-label="'+titleOf(l)+'. Change the name"><small>'+tagline(v.beaten)+'</small>'+titleOf(l)+'</button>'+
  '<button class="mk-round" data-mk="undo" aria-label="Undo"'+(v.past.length?'':' disabled')+'>'+ICON.undo+'</button></header>'+
  '<div class="mk-paper">'+(won.own?MUG:'')+'<div class="mk-board" role="group" aria-label="Your board. Arrow keys move, Enter paints." style="--n:'+l.n+'">'+cells(l,need?.cells)+'</div></div>'+
  RULER+'<div class="mk-desk"><div class="mk-tabs" role="group" aria-label="What to change">'+[['sheet','Shape'],['things','Obstacles'],['job','Goals']].map(([id,name])=>'<button data-mk="part" data-id="'+id+'" aria-pressed="'+(v.part===id)+'">'+name+'</button>').join('')+'</div>'+
  drawer(save,v)+'<footer class="mk-foot">'+foot(v,need)+'</footer></div></section>';
}
// Lies on free wood only, see maker.css.
const RULER='<svg class="mk-things" viewBox="0 0 340 44" aria-hidden="true"><path d="M8 9h222v26H8z" fill="#b8741a"/><path d="M8 6h222v26H8z" fill="#ffc531"/><path d="'+Array.from({length:21},(_,k)=>'M'+(14+k*10.5)+' 6v'+(k%5?7:13)).join('')+'" stroke="#6f3d2e" stroke-width="1.6"/><g transform="rotate(-7 290 22)"><path d="M250 15h66v13h-66z" fill="#d8343c"/><path d="M250 21.5h66v6.5h-66z" fill="#9f1f2f"/><path d="m250 15-16 6.5 16 6.5z" fill="#f7dca4"/><path d="m239 19.5-5 2 5 2z" fill="#2e1d2f"/><path d="M316 15h9q5 0 5 6.5t-5 6.5h-9z" fill="#fc8fb0"/></g></svg>';
// What stays on the table: a stamp on the plan for the first own level, gold tape for the first friend's.
const MUG='<span class="mk-stamp" role="img" aria-label="Stamp: your first level"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="#ffc531"/><circle cx="30" cy="30" r="22" fill="none" stroke="#b8741a" stroke-width="2.5" stroke-dasharray="4 3"/><path d="M39 12 22 38l-2 10 9-5 17-26z" fill="#d8343c"/><path d="m22 38 7 5-9 5z" fill="#fff2d4"/></svg></span>';

const moves=n=>n+(n===1?' move':' moves'),time=t=>clockText(t*1000);
const plan=l=>'<i class="mk-plan" style="--n:'+l.n+'" aria-hidden="true">'+l.mask.map((ok,i)=>{const o=l.obstacles[i];return '<i'+(ok?' class="on'+(o?' ob':'')+'"':'')+'></i>'}).join('')+'</i>';
const row=(r,own)=>{
 const l=readLevel(r.code),id=' data-id="'+r.code+'"';
 return '<article class="sh-card mk-row">'+plan(l)+'<div><b>'+titleOf(l)+'</b><small>'+(r.m?'Best: '+moves(r.m)+' · '+time(r.t):own?'Beat it once, then you can send it.':'Not beaten yet.')+'</small></div><p class="mk-acts"><button class="mk-small go" data-mk="again"'+id+'>Play</button>'+
  (r.m||own?'<button class="mk-small" data-mk="send"'+id+(r.m?'':' disabled')+'>Send</button>':'')+(own?'<button class="mk-small" data-mk="edit"'+id+'>Change</button><button class="mk-small bin" data-mk="drop"'+id+' aria-label="Throw away '+titleOf(l)+'">'+ICON.clear+'</button>':'')+'</p></article>';
};
export function shelfPage(d){
 return '<section class="sh-page mk-shelf">'+pageHead('Your levels',{back:'things',label:'Back to My things'})+
  '<div class="mk-new"><button class="tb-go" data-mk="fresh">New level</button>'+(d.draft?'<button class="sh-plain" data-action="maker-table">Back to the table</button>':'')+'</div>'+
  (d.own.length?'<div class="sh-list">'+d.own.map(r=>row(r,true)).join('')+'</div>':'<p class="sh-note">Nothing here yet. Draw one and see who can beat it.</p>')+
  (d.own.length>=SHELF?'<p class="sh-note">'+SHELF+' levels. The shelf is full.</p>':'')+
  (d.friends.length?'<h2 class="sh-label">From friends</h2><div class="sh-list">'+d.friends.map(r=>row(r,false)).join('')+'</div>':'')+'</section>';
}
const reel=(k,word,label)=>'<div class="mk-reel"><button data-mk="word" data-id="'+k+'" data-by="-1" aria-label="Previous '+label+' word">‹</button><b>'+word+'</b><button data-mk="word" data-id="'+k+'" data-by="1" aria-label="Next '+label+' word">›</button></div>';
export const titleSheet=l=>'<div class="dk-end pf mk-sheet-end"><h2>What is it called?</h2>'+reel(0,FIRST[l.title[0]],'first')+reel(1,SECOND[l.title[1]],'second')+'<div class="dk-actions"><button class="dk-plain" data-mk="words">Mix</button><button class="dk-go" data-mk="close"><span>That’s it</span></button></div></div>';
export const dropSheet=r=>'<div class="dk-end pf"><h2>Throw away '+titleOf(readLevel(r.code))+'?</h2><p class="pf-job">Links you have sent still work.</p><div class="dk-actions"><button class="dk-plain" data-mk="close">Keep it</button><button class="dk-go" data-mk="dropped" data-id="'+r.code+'"><span>Throw away</span></button></div></div>';
export const introSheet=()=>'<div class="dk-end pf"><div class="mk-hello" aria-hidden="true">'+tableIcon()+'</div><h2>Draw your own level</h2><p class="pf-job">There is a drafting table at HQ now. Paint a board, beat it once, then send it to a friend.</p><div class="dk-actions"><button class="dk-plain" data-mk="close">Later</button><button class="dk-go" data-mk="intro"><span>Show me</span></button></div></div>';
const who=(draw,face,name,a,b,best)=>'<span'+(best?' class="best"':'')+'><i>'+draw(face)+'</i><small>'+name+'</small><b>'+a+'</b><b>'+b+'</b></span>';
// Two records, maybe from two games, so they never read like one.
const bests=(m,t)=>'Best moves: '+m+'. Best time: '+time(t)+'.';
// The words that go along with a link.
export const sendText=(own,name,r)=>own?'I made a level: '+name+'. '+bests(r.m,r.t)+' Can you beat them?':'I played '+name+'. '+bests(r.m,r.t)+' Your turn.';
// A friend's link. Nothing in it can be proved, so it only ever says what to beat.
export function offerSheet(p,link,b,draw,{own,rules,fresh}){
 const c=p.card,name=titleOf(p.level),score=c&&bests(c.moves,c.seconds);
 const head=own?c&&!c.maker?'A friend played your level. '+score:'This one is yours.':c?c.maker?'A friend made this. '+score:score:'A friend made you a level.';
 return '<div class="dk-end pf"><div class="pf-who"><i>'+draw(c?.face??p.level.face)+'</i><h2>'+head+'</h2></div>'+
  '<div class="mk-offer">'+plan(p.level)+'<p><b>'+name+'</b>'+b.moves+' moves. '+describeGoals(b).map(g=>g.text).join(' · ')+(own?.m?'<br>Your best: '+moves(own.m)+' and '+time(own.t):'')+'</p></div>'+rulesMarkup(rules)+
  '<p class="pf-safe">'+(fresh?'Just for fun. Your own game starts at level 1, and it starts easy.':'Just for fun. Your own game stays exactly as it is.')+'</p>'+
  '<div class="dk-actions"><button class="dk-plain" data-mk="'+(fresh?'begin':'home')+'">'+(fresh?'Level 1':'Not now')+'</button><button class="dk-go" data-mk="play" data-id="'+link+'"><span>Play</span></button></div></div>';
}
const prize=text=>'<p class="mk-prize">'+text+'</p>';
export function ownSheet(s,p,you,r,draw){
 const won=s.status==='won',id=' data-id="'+p.code+'"',name=titleOf(p.level);
 if(!won)return '<div class="dk-end pf"><h2>Out of moves</h2><p class="pf-job">Your own level got you. Try again, or make it a little kinder.</p><div class="dk-actions"><button class="dk-plain" data-mk="edit"'+id+'>Change it</button><button class="dk-go" data-action="retry"><span>Try again</span></button></div><button class="dk-link" data-mk="home">Home</button></div>';
 return '<div class="dk-end pf"><h2>'+(r.first?'It works!':r.moves||r.time?'New best!':'Beaten again.')+'</h2><p class="pf-day">'+name+'</p>'+
  '<div class="pf-two mk-score"><span'+(r.moves?' class="best"':'')+'><small>Moves</small><b>'+you.moves+'</b><small>Best '+r.m+'</small></span><span'+(r.time?' class="best"':'')+'><small>Time</small><b>'+time(you.seconds)+'</b><small>Best '+time(r.t)+'</small></span></div>'+
  (r.prize?prize(MUG+'Your first level! The plans on your table now carry a golden stamp.'):'')+
  '<div class="dk-actions"><button class="dk-plain" data-action="retry">Again</button><button class="dk-go" data-mk="send"'+id+'><span>Send it</span></button></div><button class="dk-link" data-mk="table">Back to the table</button></div>';
}
export function friendSheet(s,p,you,r,draw,face,fresh){
 const won=s.status==='won',c=p.card,name=titleOf(p.level),a=c?Math.sign(c.moves-you.moves):0,b=c?Math.sign(c.seconds-you.seconds):0;
 const title=!won?'Out of moves':!c?'You did it!':a>0&&b>0?'Fewer moves, and faster!':a+b>0?'You beat it!':a*b<0?'One each!':a||b?'Finished, but not beaten':'A perfect tie';
 const line=!won?'No hurry. It waits for you.':!c?'They should hear about this.':a*b<0?a>0?'Fewer moves than theirs. They were faster.':'You were faster. They needed fewer moves.':a+b>0?'They should hear about this.':a||b?'So close to smug.':'Same moves, same time. Redline is checking both.';
 const again='<button class="'+(won?'dk-plain':'dk-go')+'" data-action="retry"><span>Try again</span></button>';
 return '<div class="dk-end pf"><h2>'+title+'</h2><p class="pf-day">'+name+'</p><div class="pf-two">'+
  (c?who(draw,c.face,'Their bests',moves(c.moves),time(c.seconds),won&&a+b<0):who(draw,p.level.face,'Made by','a friend','',false))+who(draw,face,'You',won?moves(you.moves):'Not finished',won?time(you.seconds):'',won&&a+b>0)+'</div>'+
  '<p class="pf-job">'+line+'</p>'+(won&&r?.prize?prize('Your first friend’s level! The tape on your drafting table turned to gold.'):'')+
  '<div class="dk-actions">'+(won?again+'<button class="dk-go" data-mk="send" data-id="'+p.code+'"><span>Send one back</span></button>':'<button class="dk-plain" data-mk="home">Home</button>'+again)+'</div>'+
  (won||fresh?'<button class="dk-link" data-mk="'+(fresh?'begin':'home')+'">'+(fresh?'Start from level 1':'Back to my own game')+'</button>':'')+'</div>';
}
export {sheets};
