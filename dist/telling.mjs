// What a win says out loud. Everything here is already paid and saved: this only decides how little
// of it is worth a word. Coins of every kind become one number, tools one quiet chip, and the sheet
// has one line to read. What is really new keeps its name.
import {caseWin,rankNews} from './caseweek-ui.mjs';
import {calm} from './win-row.mjs';
import {nextLine} from './next-line.mjs';
import {pageLine} from './book.mjs';
import {CHAPTERS,chaptersDone} from './progress.mjs';
import {runPay} from './streak.mjs';
import {spareMoves,spareWords} from './spare-coins.mjs';
import {isOpen} from './schedule.mjs';
import {REGIONS,BOSSES} from './engine.mjs';
import {whoAt} from './boss-order.mjs';

const TOOLS={cut:'Scissors',cross:'Crosscut',prism:'Confetti'};

// The tools one win brought: {cut, cross, prism}. Those of a part of the office nobody has met yet
// are banked quietly and told on its own card.
export function toolsWon(s,b,tale=caseWin(s,b)){
 const n={cut:0,cross:0,prism:0},fresh=b.first&&s.mode==='journey';
 if(isOpen(s,'tools')){
  // Since the ball is there, the row of wins shows its own gift. Before that it is one of the tools.
  if(fresh&&b.streakGift&&!isOpen(s,'streak')){const g=runPay(s,b.level);for(const k in n)n[k]+=g[k]}
  if(b.gift)n[b.gift]++;
 }
 for(const t of tale?.tools||[])n[t]++;
 return n;
}
const toolWords=n=>Object.keys(TOOLS).filter(k=>n[k]).map(k=>'+'+n[k]+' '+TOOLS[k]).join(', ');
// idle: nothing happened that this line has to tell, so a pet may take its place.
const idle=x=>'<span class="wt-idle">'+x+'</span>';
export function tellWin(s,b){
 const few=calm(s,b),tale=caseWin(s,b,undefined,few),medals=b.medals||[],replay=s.mode==='replay',page=Math.floor((b.level-1)/10),stepped=b.level%10===0||b.gift,won=chaptersDone(s,page);
 const story=replay||b.level>REGIONS.length*10?'':b.level%10===0?CHAPTERS[page].end:stepped?pageLine(page,won,s):'',boss=story&&!tale?.page&&!replay&&b.level%10&&won===9?BOSSES[whoAt(s,page*10+10)].sprite:null;
 const line=tale?.page?tale.html:story||tale?.rank&&!(few&&rankNews(s,b))&&tale.html||
  (replay||!b.first?'Best score · '+(s.bests[b.level]||0).toLocaleString()+' · '+s.stars[b.level]+' stars':
   // A new rank comes as a ticket after this sheet, so it is not told twice.
   tale&&!(few&&tale.rank)?idle(tale.html):idle(nextLine(s)));
 const loot=[b.equipment&&isOpen(s,'hq')?'New: '+b.equipment:'',...(few?[]:tale?.keeps||[]).map(x=>'New: '+x),
   medals.length>1?medals.length+' new medals':medals.length?'Medal: '+medals[0]:'',toolWords(toolsWon(s,b,tale))].filter(Boolean),spare=spareMoves(b);
 // Spare moves are named while there is nothing else to name, and while it is still news.
 if(!few&&!loot.length&&spare&&b.first&&s.mode==='journey'&&b.boss===null)loot.push(spareWords(spare));
 return {
  coins:(b.reward||0)+30*medals.length+(tale?.coins||0),line,
  // A page of the weekly story counts as read only where it was really shown.
  page:tale?.page?tale.told:-1,
  // Whose words they are: R Redline, P Pip. Empty when nobody in particular speaks.
  who:tale?.page?tale.who:'',
  // The boss calls out after the ninth win of a world. That is their picture, not the coworker's.
  boss,
  loot
 };
}
