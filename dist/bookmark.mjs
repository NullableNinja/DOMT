// Leave with a question, come back to a kept place. Three small things live here: the "Next" line on
// Home's recap, the bookmark after a few days away, and the note about Safari's storage.
//
// What it remembers is not game progress, so it has its own key beside the save:
//   {d: last day here, n: days here (2 is "more than one"), h: day the Next line was last shown,
//    g: days away when a bookmark is waiting, a: times asked about Safari, ad: day it last asked}
// If it is missing, broken or from the future, nothing shows and a fresh one is written.
import {comma} from './numbers.mjs';
import {storySoFar} from './redline-story.mjs';
import {chaptersDone} from './progress.mjs';
import {pageLine} from './book.mjs';
import {nextStop,worldOf,WORLD} from './stops.mjs';
import {worldName} from './world.mjs';
import {toughKind} from './tough.mjs';
import {TEASERS} from './teasers.mjs';
import {isOpen} from './schedule.mjs';

export const AWAY=3,GREET=5,LONG=7,ASKS=2,REST=7;
const count=comma;
const levels=n=>count(n)+(n===1?' level':' levels');
const whole=(n,hi=1e6)=>Number.isSafeInteger(n)&&n>=0&&n<=hi;
const valid=r=>!!r&&typeof r==='object'&&!Array.isArray(r)&&whole(r.d)&&r.d>0&&whole(r.n,2)&&r.n>0&&whole(r.h)&&whole(r.g)&&whole(r.a,ASKS)&&whole(r.ad);

// asked: this player already turned down the older card about cloud saves. That counts as once.
export function createBookmark({key,today,asked=false,storage=globalThis.localStorage}){
 const slot=key+'-place-v1';
 let mem=null,first=false;
 const read=()=>{try{const r=JSON.parse(storage.getItem(slot));if(valid(r))return r}catch{}return null};
 const keep=r=>{mem=r;try{storage.setItem(slot,JSON.stringify(r))}catch{}};
 const now=()=>read()||mem;
 // Call when the game opens or comes back to the front. True when a bookmark has just appeared.
 function open(){
  const day=today(),r=now();
  if(!r||r.d>day){first=!r;keep({d:day,n:1,h:0,g:0,a:r?r.a:asked?1:0,ad:r?Math.min(r.ad,day):asked?day:0});return false}
  if(r.d===day)return false;
  const gap=day-r.d;
  keep({...r,d:day,n:2,g:gap>=AWAY?gap:r.g});
  return gap>=AWAY
 }
 return {
  open,
  get away(){return now()?.g||0},
  // Somebody whose last visit was before this note existed: the stamps on the punch clock know the day.
  since(day){const r=now(),gap=today()-day;if(first&&r&&day>0&&gap>=AWAY)keep({...r,n:2,g:gap});first=false},
  // A board was finished, or the bookmark was closed.
  done(){const r=now();if(r?.g)keep({...r,g:0})},
  // The line for today's first recap, until said() notes that it was really on screen.
  next(save){const r=now();return !r||r.h===today()?'':nextLine(save)},
  said(){const r=now();if(r)keep({...r,h:today()})},
  mayAsk(){const r=now();return !!r&&r.n>1&&!r.g&&r.a<ASKS&&(!r.a||today()-r.ad>=REST)},
  asked(){const r=now();if(r)keep({...r,a:Math.min(ASKS,r.a+1),ad:today()})}
 }
}

// The next Redline scene if it is near, otherwise the next world. Never what happens there.
export function nextLine(save){
 const at=save.highest;
 for(let level=at;level<=at+10;level++)if(TEASERS[level])return 'Next: '+TEASERS[level]+' '+(level===at?'That’s your next level.':levels(level-at)+' to go.');
 const world=worldOf(at)+1;
 return 'Next: '+(worldName(world).startsWith('Endless')?'':'World '+count(world+1)+', ')+worldName(world)+'. '+levels(world*WORLD+1-at)+' to go.'
}

// The newest beaten level that is neither tough nor a boss. Zero when there is none.
export function warmUp(save){
 for(let n=save.highest-1;n>0;n--)if(n%WORLD&&save.stars?.[n]&&!toughKind(n))return n;
 return 0
}
// After five days somebody says hello, whoever is on duty. Never a word about how long it was.
const HELLO=['Your mug is where you left it.','The kettle is on.','I kept your chair warm.','Your desk says hi.'];
// The one thing since the last visit that changes how a level is played. Only for players it is new to.
const NEWS=[[s=>s.highest>10&&!s.seen?.marks,'Bosses show where they strike. Match there to block it.']];
export const newsFor=save=>NEWS.find(([when])=>when(save))?.[1]||'';
// The newest day with a stamp on the punch clock, or 0.
export function lastStamp(save){
 const [month,card]=Object.entries(save.events?.cards||{}).filter(([,c])=>c?.d>0).sort((a,b)=>b[0]-a[0])[0]||[];
 return card?Math.round(Date.UTC(Math.floor(month/12),month%12,32-Math.clz32(card.d))/864e5):0;
}
// Everything the bookmark says. Null when there is no place to keep yet.
export function placeWords(save,away){
 const at=save.highest;
 if(!(away>=AWAY)||!(at>1))return null;
 // Redline's picture stands beside the line, but a line that starts with "He" still needs a name.
 const redline=storySoFar(save),page=worldOf(at);
 const story=redline?redline.replace(/^He /,'Redline ').replace(/^His /,'Redline’s '):pageLine(page,chaptersDone(save,page),save);
 const stop=nextStop(save),boss=at%WORLD===0,side=stop.kind!=='level';
 const next=side?'Next: '+(stop.kind==='payday'?'Payday':stop.rush?'Rush Hour':stop.rescue?'the rescue':'the bonus case')+'. Then level '+count(at)+'.':
  'Next: level '+count(at)+'. '+(boss?'It’s the boss.':'The boss is at '+count(Math.ceil(at/WORLD)*WORLD)+'.');
 const mate=isOpen(save,'staff')?save.equipped||0:0,hello=away>=GREET?HELLO[(at+mate)%HELLO.length]:'',fresh=hello?newsFor(save):'';
 return {who:hello?mate:redline?24:0,hello,fresh,story,next,warm:away>=LONG&&!side&&(boss||toughKind(at))?warmUp(save):0}
}
export function placeMark(save,away,draw){
 const w=placeWords(save,away);
 return w?'<section class="bm" aria-labelledby="bm-title"><button class="bm-close" data-action="place-close" aria-label="Close">×</button><h2 id="bm-title">Your place is kept.</h2>'+
  '<div class="bm-story"><i aria-hidden="true">'+draw(w.who)+'</i><p>'+(w.hello?'“Welcome back! '+w.hello+'” ':'')+(w.fresh?'<b>New:</b> '+w.fresh:w.story)+'</p></div><p class="bm-next">'+w.next+'</p>'+
  (w.warm?'<button class="bm-warm" data-action="map-level" data-level="'+w.warm+'">Warm up first<span class="sr-only">. Play level '+count(w.warm)+' again</span></button>':'')+'</section>':''
}
export const placeSays=(save,away)=>{const w=placeWords(save,away);return w?'Your place is kept. '+(w.hello?'Welcome back! '+w.hello+' ':'')+(w.fresh?'New: '+w.fresh:w.story)+' '+w.next:''};

// WebKit deletes what a page has stored after seven days of browser use without a tap on that page.
// Home Screen apps are left out of it: https://webkit.org/tracking-prevention/ (read 1 January 2027).
// Every browser on an iPhone uses WebKit, so others get the same note without Safari's name.
export const askCard=(save,ua='')=>'<h2>Keep your place?</h2><p>'+(/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo|GSA\/|FBA[NV]|Instagram/.test(ua)||!/Safari\//.test(ua)?'This browser':'Safari')+
 ' can clear this game if you don’t visit for a while. Cloud saves keep a copy of level '+count(save.highest)+'. Free, with no account or email.</p><button class="primary" data-action="cloud-begin">Turn on cloud saves</button><button class="secondary" data-action="close">Not now</button>';
