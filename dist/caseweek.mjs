// Case of the Week: one small story a week on the levels people already play.
// It took over from the Shredder. Each week the story's item falls out of one thing you do on
// every new or replayed level: candles from flames, sticky notes from Rockets. It is yours win or
// lose, and it climbs a ladder of ranks (caseladder.mjs). This only reads what a move did, so a
// board plays out the same with or without it. See caseweek-test.mjs.
import {isOpen} from './schedule.mjs';
import {weekOf} from './events.mjs';
import {toughKind} from './tough.mjs';
import {STORIES} from './caseweek-story.mjs';
import {shapeOf,shapeKeep,HATCHED} from './caseshape.mjs';
import {FIRST_WEEK,RANKS,TOP,MOST,rankPrize,ranksAt,thirdKeep,STORY_RANK,KEEP_RANK,GOLD_RANK,KEEP_COINS,EARLY_COINS,ROSE_COINS as NO_ROSE,KEEPSAKES,SOURCES,sourceAt,sourceOf,needOf,fromOld,keepId,spotsIn} from './caseladder.mjs';
import {timesAt,timesFor,timesOpen,OPENS} from './times.mjs';
import {inARow} from './streak.mjs';
import {placeOf,mondayCoins} from './race.mjs';

const localDay=(d=new Date())=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
export const thisWeek=(day=localDay())=>weekOf(day);
// The first story starts on Monday, 4 January 2027. After the last one they come round again.
// Weeks before that ran when there were twelve, and keep the story they had.
const FIRST=FIRST_WEEK;
export const storyAt=week=>{const n=week<FIRST?12:STORIES.length;return STORIES[((week-FIRST)%n+n)%n]};
export const isRerun=week=>week>=FIRST+STORIES.length;

// The steps of weeks that ran before the ladder (2.7 and older): three items rode on every board.
// Kept so an old record can be read, and a week that still owes something is paid.
export const STEPS=[[3,{coins:15}],[8,{tool:'cut'}],[13,{coins:20}],[18,{tool:'cross'}],[24,{coins:30}],[30,{rose:true}]];
export const LAST=STEPS.at(-1)[0],ROSE_COINS=40;
const TOOL={cut:'Scissors',cross:'Crosscut',prism:'Confetti'};
export const prizeName=p=>p.coins?p.coins+' coins':p.tool?'1 '+TOOL[p.tool]:p.gems?p.gems+' gems':p.keep?[...KEEPSAKES,...HATCHED].find(x=>x.id===p.id)?.name||'a keepsake':'a rosette';

// Tough files count double.
export const isTough=level=>!!toughKind(level);
export const worth=b=>isTough(b.level)?2:1;

// save.benefits.case = {weeks:{week:{n, p, r?, t?, k?, q?}}, roses, news}
// t: where the item came from that week, k: items found, q: ranks reached and paid, r: rosette paid.
// n and p are the items and steps of a week from before the ladder. A week of the ladder has p 0 and keeps
// two small things in n, so that it needs no name an older version would refuse: see noted. A week that
// was under way when the ladder arrived has both. Everything else is worked out from these, so a
// month or a season can add up its weeks without a new field.
// roses: one bit for each rosette earned here. The Shredder's own stay in benefits.shreds.
// news: the Shredder prizes paid out when it retired, until the card about it was seen.
// What n keeps in a week of the ladder: how many of k came from winning in a row, 16 for each, and on top of
// it the place in the race, from 1, once the week is over and Monday's prize is paid. It only ever grows.
// The week in which the race began may hold an older, small number there. It keeps the place alone, over a
// thousand. Weeks before it have neither.
const PLACES=15,MOST_EXTRA=6e4,BEGAN=FIRST-1,OVER=1000;
export const noted=(week,w)=>week<FIRST?{extra:0,place:week===BEGAN&&w.n>OVER?Math.min(PLACES,w.n-OVER):0}:{extra:Math.floor(w.n/(PLACES+1)),place:w.n%(PLACES+1)};
// An older number makes room for it: the next one that says nothing.
const clear=w=>{w.n=Math.ceil(w.n/(PLACES+1))*(PLACES+1)};
const plain=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
const int=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
const isNew=w=>w.q!==undefined;
const ROSE_RANK=RANKS.findIndex(x=>x[1].rose)+1;
export function validCase(b){
 const c=b.case;
 return c===undefined||plain(c)&&Object.keys(c).every(k=>['weeks','roses','news'].includes(k))&&int(c.roses,63)&&(c.news===undefined||int(c.news,7))&&
  plain(c.weeks)&&Object.entries(c.weeks).every(([k,w])=>/^(0|[1-9][0-9]{0,5})$/.test(k)&&plain(w)&&Object.keys(w).every(k=>'nprtkq'.includes(k))&&
   int(w.n,1e6)&&int(w.p,STEPS.length)&&(!w.p||w.n>=STEPS[w.p-1][0])&&
   (isNew(w)?int(w.t,SOURCES.length-1)&&int(w.k,1e7)&&int(w.q,MOST)&&w.k>=w.q:w.t===undefined&&w.k===undefined)&&
   (w.r===undefined||(w.p===STEPS.length||w.q>=ROSE_RANK)&&int(w.r,5)&&!!(c.roses&2**w.r)));
}
export function keepsCase(a,b){
 if(!a.case)return true;
 const now=b.case;
 return !!now&&(a.case.roses&now.roses)===a.case.roses&&Object.entries(a.case.weeks).every(([k,w])=>now.weeks[k]?.n>=w.n&&now.weeks[k].p>=w.p&&(!isNew(w)||now.weeks[k].k>=w.k&&now.weeks[k].q>=w.q));
}
const shredRose=(b,i)=>Object.entries(b.shreds).some(([k,n])=>+k%6===i&&n>=24);
export const hasRose=(b,i)=>shredRose(b,i)||!!(b.case?.roses&2**i);
// The rosette this week would pay: the next one still missing, or -1 with a full set.
export const nextRose=(b,week=thisWeek())=>{for(let k=0;k<6;k++){const i=(week+k)%6;if(!hasRose(b,i))return i}return -1};

// What a prize really is for this player: coins when the keepsake or every rosette is already owned.
const owned=(s,id)=>!!s.rewards?.treasures?.[id];
export function prizeFor(s,t,week,r,w={}){
 const p=rankPrize(r);
 if(p.keep){const gold=p.keep===2,id=p.keep===3?thirdKeep(t,week,!!shapeKeep(week,gold)):shapeKeep(week,gold)||keepId(t,gold);return owned(s,id)&&!(w.q>=r)?{coins:KEEP_COINS}:{...p,id}}
 if(p.rose)return w.r===undefined&&nextRose(s.benefits,week)<0||w.p>=STEPS.length?{coins:NO_ROSE}:p;
 return p.gems&&!isOpen(s,'pets')?{coins:EARLY_COINS}:p;
}
// Each rank is paid once, the moment it is reached.
function pay(s,week,w){
 const out=[];
 const reached=ranksAt(w.t,w.k,noted(week,w).extra);
 while(w.q<reached){
  const r=w.q+1,prize=prizeFor(s,w.t,week,r,w);w.q=r;
  give(s,week,w,prize);out.push({...prize,rank:r});
 }
 return out;
}
function give(s,week,w,prize){
 if(prize.coins)s.coins+=prize.coins;
 if(prize.tool)s.boosts[prize.tool]++;
 if(prize.keep){const r=s.rewards??={};(r.treasures??={})[prize.id]=true;r.treasure??=prize.id}
 if(prize.rose){const i=nextRose(s.benefits,week);s.benefits.case.roses|=2**i;s.benefits.pin??=i;w.r=i}
}
// A week from before the ladder that closed while it still owed something.
function payOld(s,week,w){
 while(w.p<STEPS.length&&w.n>=STEPS[w.p][0]){
  let prize=STEPS[w.p++][1];
  if(prize.rose&&nextRose(s.benefits,week)<0)prize={coins:ROSE_COINS};
  give(s,week,w,prize);
 }
}
// The week is over: its place is written down, and everybody who found something gets coins for how far they
// came. Said once by weekOver.
let over=null;
function closeWeek(s,week,w){
 if(week<BEGAN||!timesOpen(s)||!w.k||noted(week,w).place)return;
 const place=Math.min(PLACES,placeOf(s,week,w.t));w.n=(week<FIRST?OVER:w.n)+place;const coins=mondayCoins(w.q);s.coins+=coins;
 if(!over||over.week<week)over={week,place,coins};
}
export const weekOver=()=>{const x=over;over=null;return x};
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
 const now=thisWeek(day);
 for(const [k,w] of Object.entries(b.case.weeks))if(!isNew(w))payOld(s,+k,w);else if(+k<now){pay(s,+k,w);closeWeek(s,+k,w)}
 // Half way through an older week: what was found becomes the same share of the new ladder. Ranks
 // it has already passed were paid as steps, so they are not paid again.
 const w=b.case.weeks[now];
 if(w&&!isNew(w)){w.t=sourceOf(storyAt(now));Object.assign(w,fromOld(w.t,w.n));if(now>=FIRST)clear(w)}
 // Items no longer ride on pieces. A board that was under way loses only the stickers.
 for(const m of ['journey','replay'])for(const t of s[m]?.tiles||[])if(t?.clue)delete t.clue;
}
export const caseNews=s=>s.benefits?.case?.news!==undefined&&isOpen(s,'shredder');
export const caseNewsSeen=s=>{delete s.benefits.case.news};

const fresh=week=>({n:0,p:0,t:sourceOf(storyAt(week)),k:0,q:0});
const weekIn=(s,day)=>{const week=thisWeek(day),w=s.benefits.case.weeks[week]??=fresh(week);if(!isNew(w)){Object.assign(w,{t:sourceOf(storyAt(week))},fromOld(sourceOf(storyAt(week)),w.n));if(week>=FIRST)clear(w)}return w};
// How far a week's story got, as [found, all of it]. Pages follow this and not the ranks.
export const storyOf=w=>isNew(w)?w.q>=STORY_RANK?[1,1]:[w.k,needOf(w.t,STORY_RANK)]:[w.n,LAST];
export const storyDone=w=>{const [n,all]=storyOf(w);return n>=all};
export const storyHalf=w=>isNew(w)?w.q>=5:w.n>=18;
// n: found, total: the story's share, q: ranks reached, need: items for the next one, prize: what it is.
export const caseView=(s,day=localDay())=>{
 const week=thisWeek(day),w=s.benefits?.case?.weeks[week],x=w&&isNew(w)?w:{...fresh(week),...(w?fromOld(sourceOf(storyAt(week)),w.n):{})};
 const q=x.q,done=q>=MOST;
 return {week,story:storyAt(week),t:x.t,source:sourceAt(x.t),shape:shapeOf(week),n:x.k,total:needOf(x.t,STORY_RANK),q,extra:noted(week,x).extra,from:q?needOf(x.t,q,noted(week,x).extra):0,need:done?0:needOf(x.t,q+1,noted(week,x).extra),
  prize:done?null:prizeFor(s,x.t,week,q+1,x),done,rose:x.r,w:x,rerun:isRerun(week)};
};
export const counting=s=>['journey','replay'].includes(s.mode)&&!!s.benefits?.case&&isOpen(s,'shredder');
// What this board found this week. A board left open over Sunday night carries last week's count,
// and that must not be shown as this week's.
export const foundHere=(s,b,day=localDay())=>Math.min(b.clues||0,Math.floor(caseView(s,day).n/worth(b)));
// What the wins before it made of a new level that is won. Worked out again whenever it is shown: the row is
// one longer now than it was on Play.
const helpedBy=(s,b,t,n)=>s.mode==='journey'&&b.status==='won'&&b.rewarded&&b.first&&b.level>=OPENS?timesFor(t,n,worth(b),timesAt(inARow(s)-1)):{all:worth(b),extra:0};
// Counts what a move did, straight away, so a loss or a closed tab keeps it. `tiles` is the board
// before the move. Each frame learns where its items came out and the running total for the
// counter. Returns the prizes just paid.
export function collectItems(s,tiles,b,frames,day=localDay()){
 if(!counting(s)||b.custom)return [];
 const week=thisWeek(day),t=caseView(s,day).t;
 let got=0,had=foundHere(s,b,day);
 for(const f of frames){
  const spots=spotsIn(t,tiles,f);
  if(spots.length){got+=spots.length;b.clues=had+got;f.items=spots;f.itemCount=b.clues}
  tiles=f.state?.tiles||tiles;
 }
 if(!got)return [];
 const w=weekIn(s,day);
 w.k=Math.min(1e7,w.k+got*worth(b));
 return pay(s,week,w);
}
// A new level is won, and this is what the wins before it make of its items. `row` is the count that stood on
// Play. Called once, by the win itself. Returns the prizes just paid.
export function timesItems(s,b,row,day=localDay()){
 if(s.mode!=='journey'||!counting(s)||b.custom||b.level<OPENS)return [];
 const n=foundHere(s,b,day),week=thisWeek(day);if(!n||timesAt(row)<2)return [];
 const w=weekIn(s,day),{extra}=timesFor(w.t,n,worth(b),timesAt(row));if(!extra)return [];
 // What an open board found before Sunday night belongs to last week.
 b.clues=n;w.k=Math.min(1e7,w.k+extra);
 if(week>=FIRST&&noted(week,w).extra+extra<=MOST_EXTRA)w.n+=extra*(PLACES+1);
 return pay(s,week,w);
}
// What one finished board added, for its win or loss sheet. Null when it found nothing.
export function caseReceipt(s,b,day=localDay()){
 if(!counting(s)||!foundHere(s,b,day))return null;
 const v=caseView(s,day),here=foundHere(s,b,day),told=helpedBy(s,b,v.t,here),help=v.week<FIRST||noted(v.week,v.w).extra>=told.extra?told:{all:1,extra:0},found=here*worth(b)+help.extra,before=Math.max(0,v.n-found),was=Math.min(v.q,ranksAt(v.t,before,Math.max(0,v.extra-help.extra)));
 return {...v,before,extraBefore:Math.max(0,v.extra-help.extra),found,here,times:help.extra?help.all:1,double:!help.extra&&worth(b)===2,was,ranks:Array.from({length:v.q-was},(_,i)=>was+1+i)};
}
// Did a row of wins help for the first time ever with this board? Known from the weeks themselves. In the week
// the race began, which keeps no such number, nobody is told.
export function firstTimes(s,b,day=localDay()){
 const v=caseReceipt(s,b,day);if(!v||v.times<2||v.week<FIRST)return 0;
 return Object.entries(s.benefits.case.weeks).reduce((n,[k,w])=>n+(isNew(w)?noted(+k,w).extra:0),0)===v.found-v.here*worth(b)?v.times:0;
}
// The week before this one, for one line on Monday. Everything it reached was paid as it came.
export function lastWeek(s,day=localDay()){
 const week=thisWeek(day)-1,w=s.benefits?.case?.weeks[week];
 return w&&isNew(w)&&w.k?{story:storyAt(week),q:w.q,n:w.k,...(noted(week,w).place?{place:noted(week,w).place,coins:mondayCoins(w.q)}:{})}:null;
}
