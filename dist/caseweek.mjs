// Case of the Week: one small story a week on the levels people already play.
// It took over from the Shredder. An item rides on a few pieces of every new or replayed
// level. Clear the piece and the item is yours, win or lose. The items are marks only:
// nothing in the engine reads them, no random number is drawn for them and a board plays
// out the same with or without them. See caseweek-test.mjs.
import {isOpen} from './schedule.mjs';
import {weekOf} from './events.mjs';
import {CAMPAIGN,longPage} from './level-catalog.mjs';
import {STORIES} from './caseweek-story.mjs';

const localDay=(d=new Date())=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
export const thisWeek=(day=localDay())=>weekOf(day);
// The first story starts on Monday, 4 January 2027. After twelve weeks they come round again.
const FIRST=weekOf(Date.UTC(2027,0,4)/86400000);
export const storyAt=week=>STORIES[((week-FIRST)%STORIES.length+STORIES.length)%STORIES.length];
export const isRerun=week=>week>=FIRST+STORIES.length;

export const ITEMS=3;
// Items needed for each step, and what the step pays. About a dozen levels for all six.
export const STEPS=[[3,{coins:15}],[8,{tool:'cut'}],[13,{coins:20}],[18,{tool:'cross'}],[24,{coins:30}],[30,{rose:true}]];
export const LAST=STEPS.at(-1)[0],ROSE_COINS=40;
const TOOL={cut:'Scissors',cross:'Crosscut'};
export const prizeName=p=>p.coins?p.coins+' coins':p.tool?'1 '+TOOL[p.tool]:'a rosette';

// Levels planned to be hard count double. Same rule as toughKind() in tough.mjs (the Tough
// file stamp, built on another branch). Use that one here once both are merged.
export function isTough(level){
 if(!(level>40))return false;
 if(level>1000&&level<=CAMPAIGN.length)return level%10===9||level>2000&&level%50===35;
 const page=level<=1000?CAMPAIGN[level-1]:longPage(level);
 return ['peak','hard'].includes(level<=1000?page.kind:page?.tuned?page.part:'');
}
export const worth=b=>isTough(b.level)?2:1;

// save.benefits.case = {weeks:{week:{n: items counted, p: steps paid, r: rosette paid}}, roses, news}
// roses: one bit for each rosette earned here. The Shredder's own stay in benefits.shreds.
// news: the Shredder prizes paid out when it retired, until the card about it was seen.
const plain=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
const int=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
export function validCase(b){
 const c=b.case;
 return c===undefined||plain(c)&&Object.keys(c).every(k=>['weeks','roses','news'].includes(k))&&int(c.roses,63)&&(c.news===undefined||int(c.news,7))&&
  plain(c.weeks)&&Object.entries(c.weeks).every(([k,w])=>/^(0|[1-9][0-9]{0,5})$/.test(k)&&plain(w)&&Object.keys(w).every(k=>'npr'.includes(k))&&
   int(w.n,1e6)&&int(w.p,STEPS.length)&&(!w.p||w.n>=STEPS[w.p-1][0])&&(w.r===undefined||w.p===STEPS.length&&int(w.r,5)&&!!(c.roses&2**w.r)));
}
export function keepsCase(a,b){
 if(!a.case)return true;
 const now=b.case;
 return !!now&&(a.case.roses&now.roses)===a.case.roses&&Object.entries(a.case.weeks).every(([k,w])=>now.weeks[k]?.n>=w.n&&now.weeks[k].p>=w.p);
}
const shredRose=(b,i)=>Object.entries(b.shreds).some(([k,n])=>+k%6===i&&n>=24);
export const hasRose=(b,i)=>shredRose(b,i)||!!(b.case?.roses&2**i);
// The rosette this week would pay: the next one still missing, or -1 with a full set.
export const nextRose=(b,week=thisWeek())=>{for(let k=0;k<6;k++){const i=(week+k)%6;if(!hasRose(b,i))return i}return -1};

function pay(s,week,w){
 const out=[];
 while(w.p<STEPS.length&&w.n>=STEPS[w.p][0]){
  let prize=STEPS[w.p++][1];
  if(prize.rose){
   const i=nextRose(s.benefits,week);
   if(i<0)prize={coins:ROSE_COINS};
   else{s.benefits.case.roses|=2**i;s.benefits.pin??=i;w.r=i}
  }
  if(prize.coins)s.coins+=prize.coins;
  if(prize.tool)s.boosts[prize.tool]++;
  out.push(prize);
 }
 return out;
}
// Runs at startup. The first time, the Shredder pays out everything on its current shelf
// to anyone who had started it, so nobody is left with half a prize.
export function prepCase(s,period,day=localDay()){
 const b=s.benefits;
 if(!b.case){
  b.case={weeks:{},roses:0};
  const n=b.shreds[period]||0;
  let paid=0;
  if(n>0&&n<24){
   if(n<4){s.coins+=15;paid|=1}
   if(n<12){s.boosts.cut++;paid|=2}
   b.shreds[period]=24;b.pin??=period%6;paid|=4;
  }
  // The news is for people who had met the Shredder. Everyone else gets the normal card.
  if(s.highest>=4&&isOpen(s,'shredder'))b.case.news=paid;
 }
 // Steps are paid as they are reached. This covers a week that closed before it could be.
 for(const [k,w] of Object.entries(b.case.weeks))if(+k<thisWeek(day))pay(s,+k,w);
}
export const caseNews=s=>s.benefits?.case?.news!==undefined&&isOpen(s,'shredder');
export const caseNewsSeen=s=>{delete s.benefits.case.news};

const weekIn=(s,day)=>s.benefits.case.weeks[thisWeek(day)]??={n:0,p:0};
export const caseView=(s,day=localDay())=>{
 const week=thisWeek(day),w=s.benefits?.case?.weeks[week]||{n:0,p:0};
 return {week,story:storyAt(week),n:w.n,step:w.p,next:STEPS[w.p]||null,done:w.p>=STEPS.length,rose:w.r,rerun:isRerun(week)};
};
// Spread over the board, never on a piece that already carries a coin or gold foil.
// Nothing is marked once the week's story is finished.
export function markItems(s,b,day=localDay()){
 if(!['journey','replay'].includes(s.mode)||!isOpen(s,'shredder')||!s.benefits?.case||b.turn||b.custom||b.tiles.some(t=>t?.clue)||caseView(s,day).done)return 0;
 const taken=new Set([...(b.concept?.spots||[]),...(b.reserved||[]),b.opening?.a,b.opening?.b]);
 const free=b.tiles.map((_,i)=>i).filter(i=>{const t=b.tiles[i];return t&&t.c>=0&&!t.p&&!t.cargo&&!t.gilded&&!t.coin&&!b.obstacles[i]&&!taken.has(i)});
 let n=(b.rng^Math.imul(b.level+77,0x85ebca6b))>>>0;
 const roll=k=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/4294967296*k)};
 const spots=[],near=(i,j)=>Math.max(Math.abs(i%b.n-j%b.n),Math.abs(Math.floor(i/b.n)-Math.floor(j/b.n)));
 for(const gap of [3,2,1])for(let tries=0;tries<40&&spots.length<ITEMS&&free.length;tries++){
  const i=free[roll(free.length)];
  if(spots.every(j=>near(i,j)>=gap))spots.push(i);
 }
 for(const i of spots)b.tiles[i].clue=true;
 return spots.length;
}
// Counts what these frames cleared, straight away, so a loss or a closed tab keeps it.
// Each frame learns its running total for the counter. Returns the prizes just paid.
export function collectItems(s,b,frames,day=localDay()){
 let got=0;
 for(const f of frames)if(f.clues?.length){got+=f.clues.length;b.clues=(b.clues||0)+f.clues.length;f.clueCount=b.clues}
 if(!got||!s.benefits?.case||!['journey','replay'].includes(s.mode))return [];
 const w=weekIn(s,day);
 w.n=Math.min(1e6,w.n+got*worth(b));
 return pay(s,thisWeek(day),w);
}
// What one finished board added, for its win or loss sheet. Null when it found nothing.
export function caseReceipt(s,b,day=localDay()){
 if(!b.clues||!['journey','replay'].includes(s.mode)||!isOpen(s,'shredder'))return null;
 const v=caseView(s,day),found=b.clues*worth(b),before=Math.max(0,v.n-found);
 const steps=STEPS.map((x,i)=>i).filter(i=>STEPS[i][0]>before&&i<v.step);
 return {...v,found,double:worth(b)===2,steps,line:steps.length?steps.at(-1):-1};
}
