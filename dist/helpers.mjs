// Single-use help, the shop's weekly free tool, and the small buttons that offer each of them
// where it is needed. None of it exists in the Daily, races, events, bonus cases or practice.
import {HELPERS,HELPER_MAX,KIT,SHELVES,GOODS} from './catalog.mjs';
import {ordinary,hasUpgrade} from './spend.mjs';
import {isOpen} from './schedule.mjs';
import {coinArt} from './cashart.mjs';
import {ballRow,litTiles} from './ball.mjs';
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
// Before the first move of an everyday level, once per board.
export const canStart=(s,b)=>!!b&&ordinary(s,b)&&b.status==='playing'&&!b.turn&&!b.headStart&&inDesk(s,'start')>0;
export function headStart(s,b){
 if(!canStart(s,b))return null;
 // Never on a guided swap, a marked tile, a parcel, gold paper or anything under an obstacle.
 const free=b.tiles.flatMap((t,i)=>t&&t.c>=0&&!t.p&&!t.cargo&&!t.gilded&&!b.obstacles[i]&&![b.opening?.a,b.opening?.b].includes(i)&&!b.reserved?.includes(i)&&!b.concept?.spots?.includes(i)?[i]:[]);
 const xy=i=>[i%b.n,Math.floor(i/b.n)],mid=(b.n-1)/2;
 const far=(i,x,y)=>{const [u,v]=xy(i);return Math.abs(u-x)+Math.abs(v-y)};
 const near=(x,y,list)=>list.sort((i,j)=>far(i,x,y)-far(j,x,y)||i-j)[0];
 // Kept apart, so a ready-made pair is never part of the deal.
 const first=near(mid-1.5,mid,[...free]),second=first===undefined?undefined:near(mid+1.5,mid,free.filter(i=>far(i,...xy(first))>1));
 if(second===undefined)return null;
 spend(s,'start');
 b.tiles[first].p='row';b.tiles[second].p='bomb';b.headStart=true;
 return [first,second];
}

/* ---- Streak saver ---- */
// A loss leaves the old streak on the board. Short streaks are not worth the question.
export const canRescue=(s,b)=>!!b&&s.mode==='journey'&&b.status==='lost'&&b.lostStreak>=3&&!s.streak&&s.rewards?.rescued!==b.level&&isOpen(s,'streak')&&reach(s,'saver');
export function rescueStreak(s,b){
 if(!canRescue(s,b)||!take(s,'saver'))return false;
 s.streak=b.lostStreak;s.rewards.rescued=b.level;
 delete b.lostStreak;if(s.streak>=10)b.superConfetti=true;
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
// On a loss sheet: the streak comes first, then the next try.
export function lossHelp(s,b,empty=''){
 const row=s.mode==='journey'&&s.streak&&s.rewards?.rescued===b.level?ballRow(s,litTiles(s)):canRescue(s,b)?offer(s,'saver','save-streak','Keep your streak of '+b.lostStreak,'Use a Streak saver'):empty;
 return row+(ordinary(s,b)&&inDesk(s,'start')>0?offer(s,'start','head-retry','Retry with a Head start','Starts with a Rocket and a Popper'):'');
}
export const slipOffer=s=>canExcuse(s)?'<div class="hp-slip">'+offer(s,'slip','excuse-day','Keep your '+s.days.run+' day streak','Use an Excused day for the one you missed')+'</div>':'';
