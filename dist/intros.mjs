// One friendly card when a feature arrives, and one that says when a closed feature opens.
// Anything a player earned before the introduction is listed on the card.
import {ICON} from './desk.mjs';
import {icon} from './book.mjs';
import {gem} from './art.mjs';
import {coinArt} from './cashart.mjs';
import {ballArt,litTiles} from './ball.mjs';
import {caseExhibit} from './caseweek-ui.mjs';
import {COMP,officeStatus} from './office.mjs';
import {availableSecrets,mailArt} from './overtime.mjs';
import {opensText,SCHEDULE,calmMoment,untold} from './schedule.mjs';
import {newPage} from './pages.mjs';
import {thisWeek} from './caseweek.mjs';
import {clockArt} from './punch.mjs';
import {gems} from './gems.mjs';
import {introArt} from './pets-ui.mjs';
const count=(n,one,many=one+'s')=>n?n+' '+(n===1?one:many):'';
const list=(...x)=>x.filter(Boolean).join(' · ');
const bosses=s=>Object.keys(s.stars).filter(l=>l%10===0).map(l=>l/10);
const CARDS={
 shuffle:{text:'Stuck? Tap Shuffle under the board to mix the loose pieces once per level, no moves spent.',art:()=>ICON.shuffle},
 tools:{text:'Three tools now sit under the board, and using one never costs a move.',art:()=>icon(4)+icon(5)+icon(6),
  label:'In your desk',kept:s=>list(count(s.boosts.cut,'Scissors','Scissors'),count(s.boosts.cross,'Crosscut'),count(s.boosts.prism,'Confetti','Confetti'))},
 staff:{text:'Clear pieces to charge the coworker beside your board. Their skill takes one move and works once per level, so pick your moment.',art:(s,draw)=>draw(hired(s)[0]??0),
  label:'Now on the Staff tab',kept:s=>hired(s).map(i=>COMP[i].name).join(' · ')},
 // Opens quietly, so only its closed door ever shows this.
 file:{text:'One small puzzle a day, the same one for everybody.',art:()=>icon(0)},
 payday:{text:'Six moves, no goals, just coins. A Payday follows every boss on the map.',art:()=>coinArt(),
  label:'Ready for you',kept:s=>count(1+bosses(s).filter(n=>s.paydays[n]==null).length,'room')},
 shredder:{text:'A small story runs every week. Its clues fall out of what you already do, on any level. They win prizes, and the Events tab has the story.',art:caseExhibit},
 streak:{text:'Win new levels in a row to light it.<span class="sl-intro"><b>5</b>Levels start with a Rocket<b>10</b>Plus, Confetti bursts twice</span>Lose at 10 and Pip catches it at 5.',art:s=>ballArt(litTiles(s)||4,0),label:'Already lit',kept:s=>count(litTiles(s),'tile')},
 bring:{text:'Before your first move, put a power-up of your own on the board.',art:()=>gem(0,'row')+gem(1,'bomb')},
 hq:{text:'Your wins have been repairing the office, so stop by the HQ tab to look around and decorate.',art:()=>icon(2),
  label:'Repaired so far',kept:s=>count([0,1,2,3,4,5].reduce((n,i)=>n+officeStatus(s,i).stage,0),'corner')},
 gold:{text:'Match the piece on shiny gold paper to keep it. Everything you find goes in your Collection at HQ.',art:()=>'<span class="eb-foil">'+gem(0)+'<i></i></span>',
  label:'Pip kept these for you',kept:s=>count(s.benefits.gold.reduce((a,b)=>a+b,0),'gold sheet')},
 stamps:{text:'Every world has a bonus stage halfway up, with a stamp to win. Stamps are kept here.',art:()=>icon(7),label:'Ready for you',kept:s=>count(bosses(s).filter(n=>!s.stamps[n]).length,'stage')},
 seals:{text:'Levels marked with a gold seal have an extra goal, and it is always optional.',art:()=>'<b class="in-seal">✪</b>',label:'Already earned',kept:s=>count(Object.keys(s.mastery||{}).length,'seal')},
 trips:{text:'Send a coworker on a trip from the Staff tab and they come back with a prize.',art:(s,draw)=>draw(hired(s).at(-1)??0)},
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
export const keptFor=(s,id)=>CARDS[id].kept?.(s)||'';
export function introCard(s,f,draw,room){
 const c=CARDS[f.id],kept=keptFor(s,f.id);
 return '<div class="dk-card in-card" data-intro="'+f.id+'" style="'+room+'"><span class="dk-tab">'+(untold(s,f.id)?'In case you missed it':'New at the office')+'</span><div class="dk-sheet"><h2>'+f.name+'</h2>'+
  '<div class="dk-exhibit" aria-hidden="true">'+c.art(s,draw)+'</div><p class="dk-rule">'+c.text+'</p>'+
  (kept?'<p class="in-kept"><small>'+c.label+'</small><b>'+kept+'</b></p>':'')+'</div><button class="dk-go" data-action="intro-done">Got it</button></div>';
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
