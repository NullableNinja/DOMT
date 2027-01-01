// One friendly card when a feature arrives, and one that says when a closed feature opens.
// Anything a player earned before the introduction is listed on the card.
import {ICON} from './desk.mjs';
import {icon} from './book.mjs';
import {gem} from './art.mjs';
import {coinArt} from './cashart.mjs';
import {ballArt,litTiles} from './ball.mjs';
import {shredder} from './benefits-ui.mjs';
import {COMP,officeStatus} from './office.mjs';
import {availableSecrets,mailArt} from './overtime.mjs';
import {rivalOpen} from './rival.mjs';
import {opensText} from './schedule.mjs';
import {clockArt} from './punch.mjs';
const count=(n,one,many=one+'s')=>n?n+' '+(n===1?one:many):'';
const list=(...x)=>x.filter(Boolean).join(' · ');
const bosses=s=>Object.keys(s.stars).filter(l=>l%10===0).map(l=>l/10);
// The Shredder pays as it goes, so the card adds up what it already paid.
const paid=s=>{const n=Object.values(s.benefits.shreds);return list(count(15*n.filter(x=>x>=4).length,'coin'),count(n.filter(x=>x>=12).length,'Scissors','Scissors'),count(n.filter(x=>x>=24).length,'rosette'))};
const CARDS={
 shuffle:{text:'Stuck? Tap Shuffle under the board to mix the loose pieces once per level, no moves spent.',art:()=>ICON.shuffle},
 tools:{text:'Three tools now sit under the board, and using one never costs a move.',art:()=>icon(4)+icon(5)+icon(6),
  label:'In your desk',kept:s=>list(count(s.boosts.cut,'Scissors','Scissors'),count(s.boosts.cross,'Crosscut'),count(s.boosts.prism,'Confetti','Confetti'))},
 staff:{text:'Clear pieces to charge the coworker beside your board, then tap them for a free hand.',art:(s,draw)=>draw(hired(s)[0]??0),
  label:'Now on the Staff tab',kept:s=>hired(s).map(i=>COMP[i].name).join(' · ')},
 payday:{text:'Six moves, no goals, just coins. A Payday now follows every boss, and the Drawer keeps the rest.',art:()=>coinArt(),
  label:'Ready for you',kept:s=>count(1+bosses(s).filter(n=>s.paydays[n]==null).length,'room')},
 shredder:{text:'Every obstacle you destroy feeds the Shredder, and it pays out on its own.',art:()=>shredder(),label:'Already paid',kept:paid},
 streak:{text:'Each new level you win lights one tile. Light all 10 in a row and your first Confetti each turn bursts twice.',art:s=>ballArt(litTiles(s)||4,0),label:'Already lit',kept:s=>count(litTiles(s),'tile')},
 hq:{text:'Your wins have been repairing the office, so stop by the HQ tab to look around and decorate.',art:()=>icon(2),
  label:'Repaired so far',kept:s=>count([0,1,2,3,4,5].reduce((n,i)=>n+officeStatus(s,i).stage,0),'corner')},
 gold:{text:'Match a gold piece with a star to keep it. Everything you find goes in your Collection, in the Drawer.',art:()=>'<span class="eb-foil">'+gem(0)+'<i></i></span>',
  label:'Pip kept these for you',kept:s=>count(s.benefits.gold.reduce((a,b)=>a+b,0),'gold sheet')},
 stamps:{text:'Every boss leaves a bonus puzzle with a stamp to win. It turns up after level 5 of the next world, or in the Drawer.',art:()=>icon(7),label:'Ready for you',kept:s=>count(bosses(s).filter(n=>!s.stamps[n]).length,'puzzle')},
 seals:{text:'Levels marked with a gold seal have an extra goal, and it is always optional.',art:()=>'<b class="in-seal">✪</b>',label:'Already earned',kept:s=>count(Object.keys(s.mastery||{}).length,'seal')},
 trips:{text:'Send a coworker on an errand from Benefits and they come back with a prize.',art:(s,draw)=>draw(hired(s).at(-1)??0)},
 mail:{text:'Strange letters arrive after closing, and After Hours in the Drawer is where to read them.',art:()=>'<span class="in-mail">'+mailArt(1)+'</span>',label:'Waiting for you',kept:s=>count(availableSecrets(s).filter(i=>!s.extras.read[i]).length,'letter')},
 daily:{text:'The Daily tab has a new puzzle and a few paid errands every day.',art:()=>icon(1)},
 races:{text:'Redline thinks he can outscore you, so race him from After Hours in the Drawer.',art:(s,draw)=>draw(24),label:'Open now',kept:s=>count(Array.from({length:20},(_,i)=>i+1).filter(i=>rivalOpen(s,i)).length,'race')},
 events:{text:'The Daily tab is now Events, with a weekly contest and a visit from Redline every weekend.',art:(s,draw)=>draw(24)},
 shifts:{text:'Try the Shifts tab when you want a longer run with its own rules.',art:()=>icon(6)},
 card:{text:'Your first win each day stamps your card, and the second stamp already pays. Missing a day costs nothing.',art:()=>clockArt()},
 games:{text:'Three quick paper games are on the Events tab, and your best game each day pays coins.',art:()=>gem(1,'plane')},
 goals:{text:'Three weekly goals are on the Events tab, and playing your usual levels fills them in.',art:()=>icon(7)}
};
const hired=s=>Object.keys(s.companions).map(Number).filter(i=>i);
export const keptFor=(s,id)=>CARDS[id].kept?.(s)||'';
export function introCard(s,f,draw,room){
 const c=CARDS[f.id],kept=keptFor(s,f.id);
 return '<div class="dk-card in-card" data-intro="'+f.id+'" style="'+room+'"><span class="dk-tab">New at the office</span><div class="dk-sheet"><h2>'+f.name+'</h2>'+
  '<div class="dk-exhibit" aria-hidden="true">'+c.art(s,draw)+'</div><p class="dk-rule">'+c.text+'</p>'+
  (kept?'<p class="in-kept"><small>'+c.label+'</small><b>'+kept+'</b></p>':'')+'</div><button class="dk-go" data-action="intro-done">Got it</button></div>';
}
// For players who were past every level in the table when these arrived.
export function newsCard(draw,room){
 return '<div class="dk-card in-card" data-intro="news" style="'+room+'"><span class="dk-tab">New at the office</span><div class="dk-sheet"><h2>Events</h2>'+
  '<div class="dk-exhibit" aria-hidden="true">'+icon(1)+gem(1,'plane')+icon(7)+'</div><p class="dk-rule">The Daily tab is now Events, with weekly goals and three mini games. Your time card is in the punch clock on Home.</p></div><button class="dk-go" data-action="intro-done">Got it</button></div>';
}
export function laterCard(s,f,draw,room){
 return '<div class="dk-card in-card later" style="'+room+'"><span class="dk-tab">'+opensText(s,f.id)+'</span><div class="dk-sheet"><h2>'+f.name+'</h2>'+
  '<div class="dk-exhibit" aria-hidden="true">'+CARDS[f.id].art(s,draw)+'</div><p class="dk-rule">Not open yet. Anything you earn before then is kept for you.</p></div><button class="dk-go" data-action="close">Back</button></div>';
}
