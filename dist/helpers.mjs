// Single-use help, the shop's weekly free tool, and the small buttons that offer each of them
// where it is needed. None of it exists in the Daily, races, events, bonus stages or practice.
import {HELPERS,HELPER_MAX,KIT,SHELVES,GOODS} from './catalog.mjs';
import {ordinary,hasUpgrade,movePrice} from './spend.mjs';
import {isOpen} from './schedule.mjs';
import {coinArt} from './cashart.mjs';
import {ballRow,keepRow,caughtRow,litTiles} from './ball.mjs';
import {placePowers,restoreStreak} from './ladder.mjs';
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

/* ---- Head start ---- */
// Before the first move of an everyday level, once per board. With the one power a streak can
// bring, a board never starts with more than three of them.
export const canStart=(s,b)=>!!b&&ordinary(s,b)&&b.status==='playing'&&!b.turn&&!b.headStart&&inDesk(s,'start')>0;
export function headStart(s,b){
 if(!canStart(s,b))return null;
 const spots=placePowers(b,['row','bomb']);
 if(!spots)return null;
 spend(s,'start');
 b.headStart=true;
 return spots;
}

/* ---- Streak saver ---- */
// A loss leaves the old streak on the board. Under three wins there is little to save.
export const canRescue=(s,b)=>!!b&&s.mode==='journey'&&b.status==='lost'&&b.lostStreak>=3&&s.streak<b.lostStreak&&s.rewards?.rescued!==b.level&&isOpen(s,'streak')&&reach(s,'saver');
export function rescueStreak(s,b){
 if(!canRescue(s,b)||!take(s,'saver'))return false;
 restoreStreak(s,b);s.rewards.rescued=b.level;
 return true;
}

/* ---- Excused day ---- */
export const canExcuse=(s,day=s.day?.id)=>isOpen(s,'daily')&&Number.isSafeInteger(day)&&s.days?.run>=2&&s.days.last===day-2&&s.challenge?.day!==day&&reach(s,'slip');
export function excuseDay(s,day=s.day?.id){
 if(!canExcuse(s,day)||!take(s,'slip'))return false;
 s.days.last=day-1;
 return true;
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
// In the tray, in the corner the extra moves use later in the level.
export const startChip=(s,b,busy)=>canStart(s,b)?'<button class="dk-more hp-chip" data-action="head-start" aria-label="Use a Head start. '+inDesk(s,'start')+' left" '+(busy?'disabled':'')+'>'+helperArt('start')+'<small>×'+inDesk(s,'start')+'</small></button>':'';
// On a level card, above Play.
export function offerStart(root,s,b){
 if(!canStart(s,b)||root.querySelector('.hp-offer'))return;
 root.querySelector('.dk-card .dk-go')?.insertAdjacentHTML('beforebegin',offer(s,'start','head-start','Head start','Add a Rocket and a Popper'));
}
// On a loss sheet: the streak comes first, then the next try. One streak message at a time.
// Going on for coins keeps the streak too, so the saver is offered when it is already in the
// desk, when it is the cheaper way, or when going on is out of reach.
function streakHelp(s,b){
 if(!b.lostStreak)return s.streak&&s.rewards?.rescued===b.level?ballRow(s,litTiles(s)):'';
 const price=ordinary(s,b)?movePrice(b):null,stay=price!==null&&s.coins>=price;
 if(canRescue(s,b)&&(inDesk(s,'saver')>0||!stay||price>find('saver').cost))
  return offer(s,'saver','save-streak','Keep your streak of '+b.lostStreak,stay?'Then try again. Keep going saves it too.':'Or try again from '+(s.streak||'zero')+'.');
 return stay?'':caughtRow(s,b);
}
// The quiet line near the top of the sheet: the streak is still there to keep.
export const streakNote=(s,b)=>s.mode==='journey'&&b.lostStreak&&!streakHelp(s,b)?keepRow(s,b):'';
export const lossHelp=(s,b)=>(s.mode==='journey'?streakHelp(s,b):'')+
 (ordinary(s,b)&&inDesk(s,'start')>0?offer(s,'start','head-retry','Retry with a Head start','Starts with a Rocket and a Popper'):'');
export const slipOffer=s=>canExcuse(s)?'<div class="hp-slip">'+offer(s,'slip','excuse-day','Keep your '+s.days.run+' day streak','Use an Excused day for the one you missed')+'</div>':'';
