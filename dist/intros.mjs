// One friendly card when a feature arrives, and one that says when a closed feature opens.
// Anything a player earned before the introduction is listed on the card.
import {rowTag} from './streak-ui.mjs';
import {ICON} from './desk.mjs';
import {icon} from './book.mjs';
import {gem} from './art.mjs';
import {coinArt} from './cashart.mjs';
import {ballArt,litTiles} from './ball.mjs';
import {caseExhibit} from './caseweek-ui.mjs';
import {COMP} from './office.mjs';
import {onDuty,skillOf} from './crew.mjs';
import {availableSecrets,mailArt} from './overtime.mjs';
import {opensAt,opensText,SCHEDULE,calmMoment,untold} from './schedule.mjs';
import {newPage} from './pages.mjs';
import {thisWeek} from './caseweek.mjs';
import {clockArt} from './punch.mjs';
import {tableIcon} from './maker-door.mjs';
import {gems} from './gems.mjs';
import {introArt} from './pets-ui.mjs';
import {HEART} from './favorites.mjs';
const count=(n,one,many=one+'s')=>n?n+' '+(n===1?one:many):'';
const list=(...x)=>x.filter(Boolean).join(' · ');
const bosses=s=>Object.keys(s.stars).filter(l=>l%10===0).map(l=>l/10);
const CARDS={
 shuffle:{text:'Stuck? Tap Shuffle under the board to mix the loose pieces once per level, no moves spent.',art:()=>ICON.shuffle},
 tools:{text:'They sit under the board, and using one never costs a move.',art:()=>icon(4)+icon(5)+icon(6),rows:s=>[
   [icon(4),'Scissors','Clears one piece, or one layer of an obstacle.',s.boosts.cut],
   [icon(5),'Crosscut','Clears a whole row and a whole column.',s.boosts.cross],
   [icon(6),'Confetti','Clears every piece of one color.',s.boosts.prism]],
  label:'In your desk',kept:s=>list(count(s.boosts.cut,'Scissors','Scissors'),count(s.boosts.cross,'Crosscut'),count(s.boosts.prism,'Confetti','Confetti'))},
 // Whoever this card shows is the one who stands beside the board from now on.
 staff:{text:s=>{const c=COMP[starter(s)];return c.name+' now works beside your board. Clear pieces to fill the bar, then tap. One move, once per level.'},
  art:(s,draw)=>draw(starter(s)),label:s=>COMP[starter(s)].skill,kept:s=>skillOf({partner:starter(s),once:true}).text,
  go:s=>starter(s)===s.equipped?'':'Put '+COMP[starter(s)].name+' on duty'},
 // Opens quietly, so only its closed door ever shows this.
 file:{text:'One small puzzle a day, the same one for everybody.',art:()=>icon(0)},
 payday:{text:'Six moves, no goals, just coins. A Payday follows every boss on the map.',art:()=>coinArt(),
  label:'Ready for you',kept:s=>count(1+bosses(s).filter(n=>s.paydays[n]==null).length,'room')},
 shredder:{text:'Every week there is something new to find, on any level. It wins prizes.',art:caseExhibit},
 streak:{text:'The number counts your wins in a row and brings gifts. The tiles are your head start:<span class="sl-intro"><b>5</b>Levels start with a Rocket<b>10</b>Plus, Confetti bursts twice</span>A loss starts the number again. With 10 lit, Pip catches the tiles at 5.',art:s=>ballArt(litTiles(s)||4,0)+rowTag(s),label:'Already lit',kept:s=>count(litTiles(s),'tile')},
 watch:{text:'Watch a game again, with tips from Pip.',art:()=>'<span class="wt-door">▶</span>'},
 bring:{text:'Before your first move, put a power-up of your own on the board.',art:()=>gem(0,'row')+gem(1,'bomb')},
 // Opens quietly: the first finished world leads there by itself.
 hq:{text:'Every world you finish leaves a bare spot in the office. Coins fill it.',art:()=>icon(2)},
 maker:{text:'Draw a level of your own at HQ, beat it once, then send it to a friend.',art:()=>tableIcon()},
 gold:{text:'Match the piece on shiny gold paper to keep it. Everything you find goes in your Collection at HQ.',art:()=>'<span class="eb-foil">'+gem(0)+'<i></i></span>',
  label:'Pip kept these for you',kept:s=>count(s.benefits.gold.reduce((a,b)=>a+b,0),'gold sheet')},
 stamps:{text:'Every world has a bonus stage halfway up, with a stamp to win. Stamps are kept here.',art:()=>icon(7),label:'Ready for you',kept:s=>count(bosses(s).filter(n=>!s.stamps[n]).length,'stage')},
 seals:{text:'Levels marked with a gold seal have an extra goal, and it is always optional.',art:()=>'<b class="in-seal">✪</b>',label:'Already earned',kept:s=>count(Object.keys(s.mastery||{}).length,'seal')},
 trips:{text:'Send a coworker on a trip from the Staff tab and they come back with a prize.',art:(s,draw)=>draw(hired(s).at(-1)??0)},
 // Opens quietly, so only its closed door ever shows this.
 scrapbook:{text:'A page for the levels you like best.',art:()=>'<span class="fv-still">'+HEART+'</span>'},
 mail:{text:'A small mystery by mail. Letters turn up after closing, and you can read them at HQ, under My things.',art:()=>'<span class="in-mail">'+mailArt(1)+'</span>',label:'Waiting for you',kept:s=>count(availableSecrets(s).filter(i=>!s.extras.read[i]).length,'letter')},
 card:{text:'Your first win each day stamps your card, and every stamp pays. Missing a day costs nothing.',art:()=>clockArt()},
 goals:{text:'Three small goals a day, met by playing your usual levels. Each one pays on the spot.',art:()=>icon(7)},
 pets:{text:'Staff help you, pets keep you company. Adopt one on the new Pets tab, with gems from your wins.',art:s=>introArt(s),label:'Folded gems so far',kept:s=>gems(s).toLocaleString('en-US')}
};
// What Home may offer a player who was never told about it: letters nobody has opened, or a page of a
// weekly story by somebody who has not had one before. It gets its card once, when there is room.
const OFFERED={
 mail:s=>!Object.keys(s.extras.read).length&&availableSecrets(s).length>0,
 shredder:s=>!!newPage(s)&&!Object.entries(s.benefits.case.weeks).some(([w,x])=>+w<thisWeek()&&x.p>0)
};
export const lateIntro=s=>calmMoment(s)&&SCHEDULE.find(f=>OFFERED[f.id]&&untold(s,f.id)&&OFFERED[f.id](s))||null;
const hired=s=>Object.keys(s.companions).map(Number).filter(i=>i);
// The first day at work. Somebody picked earlier keeps the post, otherwise it goes to the first one hired.
const starter=s=>s.equipped||hired(s)[0]||0;
export function firstDay(s){
 const who=starter(s),b=s.journey;s.equipped=who;
 if(b?.level===s.highest&&b.status==='playing'&&!b.turn&&!b.introduced)onDuty(b,who);
}
// On the sheets of a boss who was hired before the Staff tab opens.
export function firstDayNote(s){const n=opensAt(s,'staff');return n?'First day: level '+n+'.':'First day: soon.'}
export const keptFor=(s,id)=>CARDS[id].kept?.(s)||'';
export function introCard(s,f,draw,room){
 const c=CARDS[f.id],kept=c.rows?'':keptFor(s,f.id),say=x=>typeof x==='function'?x(s):x,rows=c.rows?.(s);
 return '<div class="dk-card in-card" data-intro="'+f.id+'" style="'+room+'"><span class="dk-tab">'+(untold(s,f.id)?'In case you missed it':'New at the office')+'</span><div class="dk-sheet"><h2>'+f.name+'</h2>'+
  (rows?'':'<div class="dk-exhibit" aria-hidden="true">'+c.art(s,draw)+'</div>')+'<p class="dk-rule">'+say(c.text)+'</p>'+
  (rows?'<ul class="in-rows">'+rows.map(([art,name,text,n])=>'<li><span aria-hidden="true">'+art+'</span><p><b>'+name+(n?' <i>'+n+'</i>':'')+'</b>'+text+'</p></li>').join('')+'</ul>':'')+
  (kept?'<p class="in-kept"><small>'+say(c.label)+'</small><b>'+kept+'</b></p>':'')+'</div><button class="dk-go'+(c.go?.(s)?' long':'')+'" data-action="intro-done">'+(c.go?.(s)||'Got it')+'</button></div>';
}
// For players who knew the busier office.
export function newsCard(draw,room,portraits=0,errands=0){
 return '<div class="dk-card in-card" data-intro="news" style="'+room+'"><span class="dk-tab">News at the office</span><div class="dk-sheet"><h2>Less paperwork</h2>'+
  '<div class="dk-exhibit" aria-hidden="true">'+clockArt()+'</div><p class="dk-rule">Just play your levels. Three small goals a day pay on the spot, and so does every stamp on your time card. Both are in the punch clock.</p>'+
  (errands?'<p class="in-kept"><small>Your finished errands paid out</small><b>+'+errands+' coins</b></p>':'')+
  (portraits?'<p class="in-kept"><small>New in your Collection</small><b>'+count(portraits,'Redline portrait')+'</b></p>':'')+'</div><button class="dk-go" data-action="intro-done">Got it</button></div>';
}
export function laterCard(s,f,draw,room){
 return '<div class="dk-card in-card later" style="'+room+'"><span class="dk-tab">'+opensText(s,f.id)+'</span><div class="dk-sheet"><h2>'+f.name+'</h2>'+
  '<div class="dk-exhibit" aria-hidden="true">'+CARDS[f.id].art(s,draw)+'</div><p class="dk-rule">Not open yet. Anything you earn before then is kept for you.</p></div><button class="dk-go" data-action="close">Back</button></div>';
}
