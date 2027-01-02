// Single-use help, the shop's weekly free tool, and the small buttons that offer each of them
// where it is needed. None of it exists in Today's File, bonus stages or practice.
import {HELPERS,HELPER_MAX,OLD_HELPERS,KIT,SHELVES,GOODS} from './catalog.mjs';
import {ordinary,hasUpgrade,movePrice,MOVE_PACK} from './spend.mjs';
import {canFinish} from './worth-it.mjs';
import {isOpen} from './schedule.mjs';
import {coinArt} from './cashart.mjs';
import {ballRow,keepRow,caughtRow,litTiles} from './ball.mjs';
import {restoreStreak} from './ladder.mjs';
import {SHOWN} from './streak.mjs';
import {helperArt} from './treasures.mjs';

const find=id=>HELPERS.find(h=>h.id===id);
const totals=(s,id)=>s.rewards?.helpers?.[id]||[0,0];
export const inDesk=(s,id)=>{const [got,used]=totals(s,id);return got-used};
export function shelfOpen(s,id){
 const x=SHELVES.find(v=>v.id===id);
 return !!x&&(s.highest>=x.at||id==='helpers'&&!!s.rewards?.helpers||Object.values(GOODS).some(g=>g.bag===id&&s.rewards?.[g.bag]))&&(!x.needs||isOpen(s,x.needs));
}
export function buyHelper(s,id){
 const x=find(id);
 if(!x||!(s.coins>=x.cost)||inDesk(s,id)>=HELPER_MAX)return false;
 s.coins-=x.cost;const h=(s.rewards??={}).helpers??={};
 (h[id]??=[0,0])[0]++;
 return true;
}
function spend(s,id){if(inDesk(s,id)<1)return false;s.rewards.helpers[id][1]++;return true}
// Have one, or the coins for one.
const reach=(s,id)=>inDesk(s,id)>0||shelfOpen(s,'helpers')&&s.coins>=find(id).cost;
const take=(s,id)=>inDesk(s,id)>0?spend(s,id):buyHelper(s,id)&&spend(s,id);
export function buyKit(s){
 if(!(s.coins>=KIT.cost))return false;
 s.coins-=KIT.cost;for(const k of KIT.tools)s.boosts[k]++;
 return true;
}

/* ---- Streak saver ---- */
// A loss leaves the old streak on the board. Under three wins there is little to save.
export const canRescue=(s,b)=>!!b&&s.mode==='journey'&&b.status==='lost'&&b.lostStreak>=3&&s.streak<b.lostStreak&&s.rewards?.rescued!==b.level&&isOpen(s,'streak')&&reach(s,'saver');
export function rescueStreak(s,b){
 if(!canRescue(s,b)||!take(s,'saver'))return false;
 restoreStreak(s,b);s.rewards.rescued=b.level;
 return true;
}

/* ---- Excused day, retired ---- */
// There is no run of days to keep any more, so the ones left in the desk are bought back in full.
export function refundSlips(s){
 const n=inDesk(s,'slip');if(!(n>0))return '';
 s.rewards.helpers.slip[1]+=n;s.coins+=n*OLD_HELPERS.slip;
 return 'Excused days have retired. +'+n*OLD_HELPERS.slip+' coins back.';
}

/* ---- Vending machine ---- */
const weekNow=(d=new Date())=>Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000+3)/7);
const NAMES={cut:'Scissors',cross:'Crosscut',prism:'Confetti'};
// One tool for each new week, handed over the first time the game is open in it.
export function vend(s,week=weekNow()){
 if(!hasUpgrade(s,'vending')||(s.rewards.vended||0)>=week)return '';
 s.rewards.vended=week;
 const k=KIT.tools[week%3];s.boosts[k]++;
 return 'Vending machine · +1 '+NAMES[k];
}

/* ---- Buttons ---- */
const cost=(s,id)=>inDesk(s,id)>0?'<em>×'+inDesk(s,id)+'</em>':'<em class="buy">'+coinArt()+find(id).cost+'</em>';
const offer=(s,id,action,title,text)=>'<button class="hp-offer" data-action="'+action+'">'+helperArt(id)+'<span><b>'+title+'</b><small>'+text+'</small></span>'+cost(s,id)+'</button>';
// What five more moves cost now, or null: not on this level, too few coins, or too far to go for them to help.
const going=(s,b)=>{const price=ordinary(s,b)&&canFinish(b,MOVE_PACK)?movePrice(b):null;return price!==null&&s.coins>=price?price:null};
// On a loss sheet: the streak comes first, then the next try. One streak message at a time.
// Going on for coins keeps the streak too, so the saver is offered when it is already in the
// desk, when it is the cheaper way, or when going on is out of reach.
function streakHelp(s,b){
 const row=(b.lostStreak||0)-(b.lostCaught||0);
 if(!b.lostStreak)return s.streak&&s.rewards?.rescued===b.level?ballRow(s,litTiles(s)):'';
 const price=going(s,b),stay=price!==null;
 if(canRescue(s,b)&&(inDesk(s,'saver')>0||!stay||price>find('saver').cost))
  return offer(s,'saver','save-streak',row>=SHOWN?'Keep your '+row+' in a row':'Keep your lit tiles',stay?'Then try again. Keep going does it too.':'Then try again.');
 return stay?'':caughtRow(s,b);
}
// The quiet line near the top of the sheet: the streak is still there to keep.
// Said once. Whoever has already paid to go on knows it, and only hears what the next moves cost.
export const streakNote=(s,b)=>s.mode==='journey'&&b.lostStreak&&!b.boughtMoves&&!streakHelp(s,b)?keepRow(s,b):'';
export const lossHelp=(s,b)=>s.mode==='journey'?streakHelp(s,b):'';
// The loss sheet offers one thing for coins at a time. A saver that would have to be bought waits behind
// "More help" while going on is possible, and also when five moves are too few: nothing dearer takes their place. One in the desk is already the player's, so it is shown.
export function lossOffers(s,b){
 const price=going(s,b),help=lossHelp(s,b),later=(price!==null||!canFinish(b,MOVE_PACK))&&canRescue(s,b)&&inDesk(s,'saver')<1;
 return {price,again:!!b.boughtMoves,front:later?'':help,later:later?help:''};
}
