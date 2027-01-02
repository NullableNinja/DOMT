// Everything the Case of the Week shows: the item art, the counter on the board, one line
// on the result sheet and one card on the Events page. The rules are in caseweek.mjs.
import {comma} from './numbers.mjs';
import {again} from './notice.mjs';
import {foundHere,caseView,caseReceipt,counting,lastWeek,nextRose,prizeFor,prizeName,storyAt,thisWeek} from './caseweek.mjs';
import {shapePanel,shapeStep,playShape} from './caseshape.mjs';
import {TOP,LAST_RANK,KEEP_RANK,GOLD_RANK,needOf,ranksAt,keepId,canFind} from './caseladder.mjs';
import {eventBar,timeLeft} from './event-bar.mjs';
import {timesNow,timesOpen} from './times.mjs';
import {timesTag,timesPart,timesWords} from './times-ui.mjs';
import {racePart,lastRace} from './race-ui.mjs';
import {treasureArt} from './treasures.mjs';
import {gemArt} from './gems.mjs';
import {lineOf} from './caseweek-story.mjs';
import {PAGES,pagesFound,foundIn,pagesOpen,pagesRead,pageDay,weekday,backIssues} from './pages.mjs';
import {isOpen} from './schedule.mjs';
import {coinArt} from './cashart.mjs';
import {flat} from './flat.mjs';
import {icon} from './book.mjs';
import {pageHead} from './sheets.mjs';
import {rosette} from './benefits-ui.mjs';
import {INK,LINE} from './outline.mjs';
import {seasonShelf} from './season-ui.mjs';

// Stickers on a 32 x 32 sheet. A cut shape is [path, fill]. A wire is [path, color, width].
// Each is drawn twice, so it carries the same dark line as the pieces.
const ART={
 clip:[['M12 21V10a4 4 0 0 1 8 0v13a6.5 6.5 0 0 1-13 0V11','#4f86d9',3.4]],
 milk:[['M9 12h14v16H9z','#fffdf3'],['M9 12l4-7h6l4 7z','#4f86d9'],['M9 18h14v6H9z','#4f86d9']],
 note:[['M5 6h22v14l-7 7H5z','#ffd23f'],['M27 20h-7v7z','#d99a16'],['M10 12h12M10 17h8','#7a4a12',2]],
 mug:[['M22 12q7-1 6 5t-7 5','#d8343c',3.6],['M6 9h17v17a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z','#d8343c'],['M6 9h17v4H6z','#ff9a8a']],
 candle:[['M12 14h8v14h-8z','#f08bb4'],['M12 18l8-3v4l-8 3zM12 25l8-3v4l-8 3z','#fffdf3'],['M16 3q5 5 0 9-5-4 0-9z','#ffae1f']],
 sock:[['M12 5h10v13q0 3-3 5l-4 4q-4 3-7 0t0-7l4-3z','#12a396'],['M12 5h10v4H12z','#fffdf3'],['M12 12h10v3H12z','#ffd23f']],
 band:[['M16 7c9 0 11 5 10 10s-6 9-12 8S5 20 6 14s5-7 10-7z','#d8343c',3.8]],
 key:[['M14 16 27 27M22 23l4-4','#e2a21b',4],['M10 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14z','#ffd23f'],['M10 8.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z','#7a4a12']],
 cookie:[['M16 4a12 12 0 1 1 0 24 12 12 0 0 1 0-24z','#d9954a'],['M10 11h4v4h-4zM18 8h4v4h-4zM19 18h4v4h-4zM11 20h4v4h-4z','#5f3217']],
 leaf:[['M26 5Q8 4 6 17q-1 7 4 9Q27 27 26 5z','#f08a35'],['M7 28Q12 17 21 11','#8a3a12',2.4]],
 button:[['M16 4a12 12 0 1 1 0 24 12 12 0 0 1 0-24z','#7d68c9'],['M11 11h4v4h-4zM17 11h4v4h-4zM11 17h4v4h-4zM17 17h4v4h-4z','#fffdf3']],
 bell:[['M6 22q0-13 10-13t10 13z','#ffc531'],['M4 22h24v5H4z','#d8343c'],['M14 5h4v4h-4z','#d8343c']],
 spoon:[['M16 15v13','#9fb0c2',3.8],['M16 2c5 0 6.500 4 6 8s-3 6-6 6-5.500-2-6-6 1-8 6-8z','#dfe8f0'],['M13.500 6q-1 3 .5 6','#ffffff',1.8]],
 duck:[['M3 15q6 4 11 0 5 3 12 0 2 12-10 12T3 15z','#ffd23f'],['M20 4a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13z','#ffd23f'],['M25 9h6q0 5-6 4.500z','#f0782a'],['M21.500 9v.1','#2e1d2f',3]],
 bulb:[['M16 2a9.500 9.500 0 0 1 5.500 17v4h-11v-4A9.500 9.500 0 0 1 16 2z','#ffe27a'],['M10.500 22h11v5l-2.500 2.500h-6L10.500 27z','#7f8a9b'],['M12.500 12l3.500 3.500 3.500-3.500M16 15.500V21','#c9781a',2]],
 hat:[['M5 21Q5 8 16 8t11 13z','#d8343c'],['M4 20h24v7H4z','#fff2d4'],['M16 1a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9z','#fff2d4'],['M9 16l3.500-3.500L16 16l3.500-3.500L23 16','#ffd23f',2.2]],
 umbrella:[['M16 14v11q0 4 4.500 2.500','#7a4a12',2.8],['M2 17Q3 4 16 4t14 13l-4.500-2.500L21 17l-5-2.500L11 17l-4.500-2.500z','#4f86d9'],['M11 17Q11.500 8 16 4q4.500 4 5 13l-5-2.500z','#ffd23f']],
 acorn:[['M7 12h18q1 10-9 17Q6 22 7 12z','#d9954a'],['M4.500 13q0-9 11.500-9t11.500 9q-11.500 4-23 0z','#7a4a12'],['M16 4V1.500','#7a4a12',3]],
 pin:[['M16 17v12','#9fb0c2',3],['M16 2a8.500 8.500 0 1 1 0 17 8.500 8.500 0 0 1 0-17z','#d8343c'],['M12.500 9.500q0-3 3-3.500','#ffc4b8',2.4]],
 teabag:[['M17 7q4-6 9 4','#7a4a12',2],['M7 11l4.500-5h6L22 11v17H7z','#fff2d4'],['M7 19h15v9H7z','#b86a34'],['M22.500 11h7.500v8h-7.500z','#2f9c4c']],
 sandwich:[['M4 12L16 4l12 8v4H4z','#e8b866'],['M3 15q3 3 6.500 1.500T16 17t6.500-.5T29 15v5H3z','#4aa84a'],['M4 19h24v4H4z','#ffd23f'],['M4 22.500h24V28H4z','#e8b866']],
 pencil:[['M21 3l8 8-16 16-8-8z','#d8343c'],['M5 19l8 8-10 2.500z','#f4d9a8'],['M3.700 25.500l3 3-4 1z','#2e1d2f'],['M21 3l8 8-3.500 3.500-8-8z','#ffb0a0']],
 glove:[['M8 22V9q0-6 6.500-6T21 9v4q2-5 5.500-2.500T26 18l-5 6H8z','#12a396'],['M7 21.500h15V28H7z','#fff2d4']],
 snail:[['M4 26h19q5 0 5-6v-5','#e8b866',5],['M28 14l-2.500-5M28 14l3-4.500','#c98f3c',2],['M13 5a9.500 9.500 0 1 1 0 19 9.500 9.500 0 0 1 0-19z','#7d68c9'],['M12.500 19q-4-1-3-5t5-3.500 3.500 5-3 2','#fffdf3',2.2]]
};
const draw3=(list,edge)=>list.map(([d,c,w])=>w?'<path d="'+d+'" fill="none" stroke="'+(edge?edge[0]:c)+'" stroke-width="'+(w+(edge?edge[1]:0))+'"/>':'<path d="'+d+'" fill="'+(edge?edge[0]:c)+'"'+(edge?' stroke="'+edge[0]+'" stroke-width="'+edge[1]+'"':'')+'/>').join('');
export function itemArt(id){
 const list=ART[id]||ART.clip;
 return '<svg class="cw-item" viewBox="-2 -2 36 36" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+draw3(list,[INK,LINE*1.5])+draw3(list)+'</svg>';
}
export const ITEM_IDS=Object.keys(ART);
const thisDay=(d=new Date())=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
const many=(story,n)=>comma(n)+' '+(n===1?story.one:story.many);

/* ---- The next prize, drawn the same way everywhere ---- */
const toolIcon={cut:4,cross:5,prism:6};
function prizeArt(s,v,p){
 return p.coins?coinArt():p.tool?icon(toolIcon[p.tool]):p.gems?gemArt():p.keep?treasureArt(p.id):rosette(Math.max(0,v.rose??nextRose(s.benefits,v.week)));
}
const fmt=comma;
const share=(v,n=v.n)=>v.done?100:Math.max(0,Math.min(100,100*(n-v.from)/(v.need-v.from)));
// Filled from the last rank to the next, with that prize at the end. `was` is where it starts moving.
const rail=(s,v,was)=>v.done?'<span class="cw-rail full"><i style="width:100%"></i></span>':'<span class="cw-rail" aria-hidden="true"><i style="--was:'+share(v,was??v.n).toFixed(1)+'%;width:'+share(v).toFixed(1)+'%"></i></span><span class="cw-next" aria-hidden="true">'+prizeArt(s,v,v.prize)+'</span>';
const toNext=v=>v.done?'Every prize is yours':many(v.story,v.need-v.n)+' more for '+prizeName(v.prize);
/* ---- The bar: under the top row of the map, and small on a win sheet ---- */
// Every source has its color: [frame, edge].
const DYES={fire:['#e0483f','#8f1f22'],water:['#2f86d8','#174f8c'],bolt:['#d98a12','#8a4f05'],leaf:['#2f9350','#15552b'],moon:['#7a58c8','#472c87'],rocket:['#d8344a','#85182c'],plane:['#12897f','#07524c'],popper:['#cf3f85','#7f1d4d'],fired:['#e2622a','#8f3410'],broken:['#a5683a','#623717']};
const dye=v=>DYES[v.source.id]||DYES.fire;
// The count starts again with each prize, like the bar.
const stepOf=(v,n=v.n)=>[Math.max(0,Math.min(v.need-v.from,n-v.from)),v.need-v.from];
const amountOf=p=>String(p.coins||p.gems||'x1');
// The week ends with Sunday, where the player is.
const weekEnd=(d=new Date())=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+7-weekday(thisDay(d)));
const open=s=>!!s.benefits?.case&&isOpen(s,'shredder')&&s.highest>=4;
// tag: see eventBar. It is a word on the item for whatever makes the collecting count more.
export function weekBar(s,now=new Date(),{tag=''}={}){
 if(!open(s))return '';
 const v=caseView(s,thisDay(now)),[n,goal]=v.done?[1,1]:stepOf(v),time=timeLeft(weekEnd(now),now);
 return eventBar({color:dye(v),item:itemArt(v.story.id),n,goal,full:v.done,prize:v.done?'':prizeArt(s,v,v.prize),amount:v.done?'':amountOf(v.prize),time,tag:tag||timesTag(timesNow(s)),label:'Case of the Week. '+(timesNow(s)>1?timesWords(s,v.story.many)+' ':'')+toNext(v)+'. '+time+' left.',attrs:'data-action="events"'});
}
// The same bar on the event's page. It is where it leads, so there it is a picture.
function pageBar(s,v){
 const [n,goal]=v.done?[1,1]:stepOf(v);
 return '<div class="cw-bar">'+eventBar({still:true,color:dye(v),item:itemArt(v.story.id),n,goal,full:v.done,prize:v.done?'':prizeArt(s,v,v.prize),amount:v.done?'':amountOf(v.prize),label:toNext(v)+'.'})+'<p>'+(v.done?'Every prize is yours.':'<b>'+many(v.story,v.need-v.n)+' more</b> for '+prizeName(v.prize)+'.')+'</p></div>';
}
// What the map last showed, so that it can play what came since. Not saved: after a fresh start the bar just stands there.
let told=null;
export function barSteps(s,day){
 if(!open(s))return [];
 const v=caseView(s,day),was=told;told={week:v.week,n:v.n,extra:v.extra};
 if(!was||was.week!==v.week||was.n>=v.n||v.done)return [];
 const out=[];let n=was.n,r=ranksAt(v.t,n,was.extra),start=n-(r?needOf(v.t,r,was.extra):0);
 for(;;r++){
  const from=r?needOf(v.t,r,v.extra):0,need=needOf(v.t,r+1,v.extra),p=prizeFor(s,v.t,v.week,r+1,v.w),to=Math.min(v.n,need);
  out.push({from:Math.min(start,to-from),to:to-from,goal:need-from,prize:prizeArt(s,v,p),amount:amountOf(p),coins:p.coins||0});
  if(v.n<need)break;n=need;start=0;
 }
 // After a very long run only the last ones are played.
 return out.slice(-3);
}
// What a win brought before and after its row of wins. Noted as the win is filed, because the next level can be
// dealt before the map is seen, and played there once, if nothing else came since (part of the level may have been seen already). Ask before barSteps.
let jump=null;
export function noteGain(s,b,day){const v=caseReceipt(s,b,day);jump=v&&v.times>1&&{week:v.week,from:v.before,n:v.n,gain:{found:v.here,tag:timesTag(v.times),total:v.found}}}
export function barGain(s,day){
 const x=jump;jump=null;if(!x||!open(s)||told?.week!==x.week||told.n<x.from||told.n>=x.n)return null;
 return caseView(s,day).n===x.n?x.gain:null;
}
export const barItem=s=>itemArt(caseView(s).story.id);
// The small one. A prize that was just won stands at the end of a full bar.
const smallBar=(s,v,p)=>{
 const r=p?v.was+1:0,from=p?v.was?needOf(v.t,v.was,v.extra):0:v.from,need=p?needOf(v.t,r,v.extra):v.need,goal=need-from,at=(n,x=v.extra)=>Math.max(0,Math.min(goal,n-(v.was?needOf(v.t,v.was,x):0)));
 return eventBar({small:true,color:dye(v),item:itemArt(v.story.id),n:p?goal:at(v.n),was:at(v.before,v.extraBefore),goal,prize:prizeArt(s,v,p||v.prize),amount:amountOf(p||v.prize),plus:v.found,tag:timesTag(v.times),label:many(v.story,v.found)+' found'+(v.times>1?', times '+v.times+' for your row of wins':v.double?', counted double':'')+'. '+toNext(v)+'.'});
};

/* ---- On the board ---- */
// Said once a week, on the opening banner of the first board that has what the week asks for.
export function caseNote(s,b){
 const v=caseView(s);
 return counting(s)&&!b.custom&&!v.n&&!b.turn&&canFind(v.t,b)?'<b>'+v.source.do+'</b> to find '+v.story.many+' for the Case of the Week.':'';
}
// The counter stays hidden until this board's first item is found.
export const caseCounter=(s,b,n=foundHere(s,b))=>n||counting(s)&&!b.custom?'<span class="cw-count" id="clues"'+(n?'':' hidden')+' aria-label="'+many(caseView(s).story,n)+' found">'+itemArt(caseView(s).story.id)+'<b>'+n+'</b></span>':'';
export function bumpCounter(el,n,s){
 if(!el)return;
 el.hidden=false;el.querySelector('b').textContent=n;el.setAttribute('aria-label',many(caseView(s).story,n)+' found');
 again(el,'bump');
}

/* ---- Result sheets: one line, or nothing ---- */
function prizes(s,v){
 const list=v.ranks.map(r=>prizeFor(s,v.t,v.week,r,v.w)),sum=k=>list.reduce((n,p)=>n+(p[k]||0),0),coins=sum('coins'),gems=sum('gems');
 return [coins?coins+' coins':'',gems?gems+' gems':'',...list.filter(p=>!p.coins&&!p.gems).map(p=>p.keep?prizeName(p):prizeName(p).replace(/^a /,'1 '))].filter(Boolean).map(x=>'+'+x).join(' · ');
}
const spoken=(story,i)=>{const l=lineOf(story,i);return l.name?'<b>'+l.name+'</b> “'+l.text+'”':l.text};
// On an everyday win it takes the place of the plain sentence, so the sheet gets no longer.
// A loss sheet has more to hold, so there it stays on one line. The story waits on the Events page.
// A page earned before its day keeps its prize here and its words for later.
const atPrinter=i=>'<b>Page '+(i+1)+' is at the printer.</b> It opens '+pageDay(i)+'.';
// The pages one board found, newest last.
const newPages=v=>{const from=pagesFound(v.before,v.total);return Array.from({length:foundIn(v)-from},(_,i)=>from+i)};
// The page this board's sheet reads out: the newest one it found that is already out, or -1.
export function pageTold(s,b,day){
 const v=caseReceipt(s,b,day);if(!v)return -1;
 const open=pagesOpen(v,day);return newPages(v).filter(i=>i<open).at(-1)??-1;
}
// News of a page or a rank says whose it is. On a win sheet nothing else around it does.
const from=v=>'<b class="cw-of">Case of the Week'+(v.ranks.length?' · Rank '+v.q+'!':'')+'</b> ';
export function caseLine(s,b,how='',day){
 const v=caseReceipt(s,b,day);if(!v)return '';
 const told=pageTold(s,b,day),page=newPages(v).at(-1),up=v.ranks.length,paid=up?' <em>'+prizes(s,v)+'</em>':'';
 const words=told>=0?spoken(v.story,told):page!==undefined?atPrinter(page):'',step=up?shapeStep(v.shape,v.q):'';
 const art='<span class="cw-art" aria-hidden="true">'+itemArt(v.story.id)+'</span>',found='<b>+'+many(v.story,v.found)+'</b>';
 const says='<span class="sr-only"> '+toNext(v)+'.</span>';
 // A loss sheet has no room for a count. A new rank is worth its line.
 if(how==='short')return up?'<p class="cw-line short two">'+art+'<span>'+from(v)+prizes(s,v)+says+'</span></p>':'';
 const text=(words?from(v)+words+paid:up?from(v)+step+paid:found+(v.times>1?' <strong class="wb-tag">'+timesTag(v.times)+'</strong>':v.double?', counted double':''))+says,bar='<span class="cw-row'+(up?' up':'')+'">'+rail(s,v,v.before)+'</span>';
 return how===true?'<span class="cw-note">'+art+text+bar+'</span>':'<p class="cw-line'+(words||up?' told':'')+'">'+art+'<span>'+text+bar+'</span></p>';
}
// The same news for a win sheet, which adds coins and tools to its own totals. `page` is a page of
// the story, `rank` a new rank, and with neither it only counts. Gems fold up on their own.
// brief: a long page waits on the Events page, and so does one that comes with a new rank.
const LONG=14;
export function caseWin(s,b,day,brief=false){
 const v=caseReceipt(s,b,day);if(!v)return null;
 const due=pageTold(s,b,day),told=brief&&due>=0&&(v.ranks.length||lineOf(v.story,due).text.split(' ').length>LONG)?-1:due,list=v.ranks.map(r=>prizeFor(s,v.t,v.week,r,v.w)),rank=list.length>0,step=rank?shapeStep(v.shape,v.q):'';
 const words=told>=0?from(v)+spoken(v.story,told):rank?from(v)+step:'<b>+'+many(v.story,v.found)+'</b>'+(v.times>1?' <strong class="wb-tag">'+timesTag(v.times)+'</strong>':v.double?', counted double':'');
 return {page:told>=0,told,who:told>=0?lineOf(v.story,told).who:'',rank,coins:list.reduce((n,p)=>n+(p.coins||0),0),tools:list.flatMap(p=>p.tool?[p.tool]:[]),
  keeps:list.flatMap(p=>p.keep||p.rose?[prizeName(p).replace(/^an? /,'')]:[]),
  html:'<span class="cw-note">'+(told>=0||rank?'<span class="cw-art" aria-hidden="true">'+itemArt(v.story.id)+'</span>'+words+'<span class="sr-only"> '+toNext(v)+'.</span>':'')+(told>=0||v.done?'':'<span class="cw-row'+(rank?' up':'')+'">'+smallBar(s,v,list[0])+'</span>')+'</span>'};
}
/* ---- Events page ---- */
function bubble(story,i,draw,now=false){
 const l=lineOf(story,i);
 return '<li class="cw-say'+(now?' now':'')+(l.who==='N'?' told':l.who==='R'?'':' pip')+'">'+(l.who==='N'?'':draw(l.who==='R'?24:0))+'<p>'+(l.name?'<b class="sr-only">'+l.name+': </b>':'')+l.text+'</p></li>';
}
/* The story and the prizes are two separate parts. Either can change without the other. */
// Six small pages: read or ready, waiting for its day, or still to be found.
function pageStrip(v,open){
 const found=foundIn(v);
 return '<ol class="cw-pages">'+Array.from({length:PAGES},(_,i)=>{const day=pageDay(i).slice(0,3),out=i<open;
  return '<li class="'+(out?'out':i<found?'wait':'')+'"><span class="sr-only">Page '+(i+1)+(out?', out':i<found?' found, opens '+pageDay(i):', not found yet')+'</span><i aria-hidden="true">'+(i+1)+'</i>'+(i<found&&!out?'<small aria-hidden="true">'+day+'</small>':'')+'</li>'}).join('')+'</ol>';
}
// The newest page, the older ones folded away, and where the rest is.
export function storyPart(s,draw,day=thisDay()){
 const v=caseView(s,day),{story}=v,open=pagesOpen(v,day),last=open-1,found=foundIn(v),sunday=weekday(day)===6;
 const title=storyAt(v.week+1).title,next='Tomorrow: '+title+(/\?$/.test(title)?'':'.');
 const note=found>open?'Page '+(open+1)+' opens '+pageDay(open)+'.':found===PAGES?'<b>Case closed.</b> '+(sunday?next:'A new one opens on Monday.'):sunday?next+(found?' The pages you found stay in Back issues.':''):'';
 return '<p class="cw-intro">'+story.intro+'</p>'+
  (last>=0?'<ul class="cw-tale">'+bubble(story,last,draw,true)+'</ul>':'')+
  (last>0?'<details class="cw-more"'+(last>pagesRead(v)?' open':'')+'><summary>Story so far</summary><ul class="cw-tale">'+story.lines.slice(0,last).map((_,i)=>bubble(story,i,draw)).join('')+'</ul></details>':'')+
  (found?pageStrip(v,open):'')+(note?'<p class="cw-status">'+note+'</p>':'');
}
// The ranks above 24 are for long rows of wins. Nobody sees them before they are near.
const HIGH=20;
// The ladder: the next prize large, then every rank in a strip that opens at the next one.
function prizePart(s,v){
 // How many from one rank to the next, as the bar counts them.
 const more=r=>needOf(v.t,r,v.extra)-(r>1?needOf(v.t,r-1,v.extra):0);
 const cell=r=>{
  const p=prizeFor(s,v.t,v.week,r,v.w),got=r<=v.q,big=r===KEEP_RANK||r===GOLD_RANK;
  return '<li class="'+(got?'got':r===v.q+1?'next':'')+(big?' big':'')+'"><b aria-hidden="true">'+r+'</b><span aria-hidden="true">'+(p.coins?flat(coinArt()):prizeArt(s,v,p))+(p.coins||p.gems?'<em>'+(p.coins||p.gems)+'</em>':'')+'</span><small aria-hidden="true">'+(got?'✓':fmt(more(r)))+'</small><span class="sr-only">Rank '+r+': '+prizeName(p)+(got?', yours':', '+fmt(more(r))+' '+v.story.many+(r>1?' after rank '+(r-1):''))+'</span></li>';
 };
 const last=lastWeek(s,v.week*7-3);
 return (v.shape?shapePanel(v.shape,v.q):'')+(v.q>=LAST_RANK?'<p class="cw-status"><b>Every rank is yours.</b></p>':'')+
  '<ol class="cw-ranks" data-track tabindex="0" aria-label="'+v.q+(v.q>LAST_RANK?'':' of '+(v.q>=HIGH?LAST_RANK:TOP))+' ranks reached">'+Array.from({length:Math.max(v.q>=HIGH?LAST_RANK:TOP,v.q)+(v.q>=LAST_RANK&&!v.done?1:0)},(_,i)=>i+1).filter(r=>r<=LAST_RANK||r>=v.q).map(cell).join('')+'</ol>'+
  (last&&!v.n&&!last.place&&last.q?'<p class="ev-fine">Last week you reached rank '+last.q+'. Everything was paid as you earned it.</p>':'');
}
// Plays what the shape did since the last look.
export const playWeek=(root,s,how)=>{const v=caseView(s);return v.shape?playShape(root,v.week,v.q,how):0};
// The strip starts where the player is.
export function showRank(root=document){const t=root.querySelector('[data-track]'),li=t?.querySelector('.next')||t?.lastElementChild;if(li)t.scrollLeft=li.offsetLeft-t.clientWidth/2+li.offsetWidth/2}
// The whole week on one card: what to do, how far it is, what a row of wins makes of it, the race, then the
// prizes and the story. It stands alone, so it fits on any page.
export function caseCard(s,draw,day=thisDay()){
 const v=caseView(s,day),{story}=v,unread=pagesOpen(v,day)>pagesRead(v);
 return '<article class="ev-card cw-card" data-event="case"><header><div><small>Case of the Week'+(v.rerun?' · From the archive':'')+'</small><h3>'+story.title+'</h3></div><span class="cw-big" aria-hidden="true">'+itemArt(story.id)+'</span></header>'+
  '<p class="cw-how"><b>'+v.source.do+'</b> to find '+story.many+'. Tough levels count double.</p>'+pageBar(s,v)+(timesOpen(s)?timesPart(s,story.many)+racePart(s,v,draw,itemArt(story.id))+lastRace(lastWeek(s,day)):'')+
  '<h4 class="cw-part">Prizes</h4>'+prizePart(s,v)+'<details class="cw-tell"'+(unread?' open':'')+'><summary>The story</summary>'+storyPart(s,draw,day)+'</details></article>';
}
// A few words for a small row somewhere else.
export function caseShort(s,day=thisDay()){
 const v=caseView(s,day),open=pagesOpen(v,day);
 return open>pagesRead(v)?'A new page to read':v.done?'Case closed':toNext(v);
}

/* ---- A new rank ---- */
// A ticket along the top edge, with the prize beside it. It never takes a tap. Gems have their own
// fold-up moment, and coins are already in the total on the sheet, so a rank of those needs no ticket.
export function rankNews(s,b){
 const v=caseReceipt(s,b);if(!v?.ranks.length)return null;
 const list=v.ranks.map(r=>prizeFor(s,v.t,v.week,r,v.w)),prize=list.find(x=>x.keep)||list.find(x=>x.rose)||list.filter(x=>!x.gems).at(-1);
 return prize&&!prize.coins?{kind:'rank',week:v.week,q:v.q,prize}:null;
}
export function rankMoment(s,{week,q,prize:p},{moving=true}={}){
 const el=document.createElement('div');el.className='cw-moment'+(moving?'':' calm')+(p.keep?' keep':'');el.setAttribute('role','status');
 el.innerHTML='<span class="cw-name">Case of the Week</span><span class="cw-stub"><small>Rank</small><b>'+q+'</b></span><span class="cw-prize" aria-hidden="true">'+prizeArt(s,{rose:s.benefits?.case?.weeks[week]?.r,week},p)+'</span>'+(p.keep?'<strong>'+prizeName(p)+'</strong>':'');
 document.body.append(el);
 return {el,ms:p.keep?3400:2300};
}

/* ---- Back issues, in the Storybook ---- */
export const backButton=s=>backIssues(s).length?'<button data-action="back-issues">Back issues</button>':'';
export function backPage(s,draw,day){
 return '<section class="sh-page cw-back">'+pageHead('Back issues',{small:'Weekly stories you have read',back:'storybook',label:'Back to the Storybook'})+
  (backIssues(s,day).map(({story,pages},i)=>'<details class="cw-issue"'+(i?'':' open')+'><summary><span class="cw-art" aria-hidden="true">'+itemArt(story.id)+'</span><span><b>'+story.title+'</b><small>'+(pages===PAGES?'Case closed':pages+' of '+PAGES+' pages')+'</small></span></summary>'+
   '<p>'+story.intro+'</p><ul class="cw-tale">'+story.lines.slice(0,pages).map((_,k)=>bubble(story,k,draw)).join('')+'</ul>'+(pages<PAGES?'<p class="cw-later">The rest turns up when this story runs again.</p>':'')+'</details>').join('')||'<p class="sh-note">Nothing here yet.</p>')+seasonShelf(s,day)+'</section>';
}

/* ---- Cards on Home ---- */
export const caseExhibit=()=>'<span class="cw-exhibit">'+itemArt(storyAt(thisWeek()).id)+'</span>';
// For players who knew the Shredder.
export function caseNewsCard(s,room){
 const paid=s.benefits.case.news||0,list=[paid&1?'15 coins':'',paid&2?'1 Scissors':'',paid&4?'rosette':''].filter(Boolean).join(' · ');
 return '<div class="dk-card in-card" data-intro="case" style="'+room+'"><span class="dk-tab">New at the office</span><div class="dk-sheet"><h2>Case of the Week</h2>'+
  '<div class="dk-exhibit" aria-hidden="true">'+caseExhibit()+'</div><p class="dk-rule">The Shredder has retired. Now a small story runs each week on the levels you already play. It lives on the Events tab.</p>'+
  (list?'<p class="in-kept"><small>The Shredder paid what it owed</small><b>'+list+'</b></p>':'')+'</div><button class="dk-go" data-action="intro-done">Got it</button></div>';
}
