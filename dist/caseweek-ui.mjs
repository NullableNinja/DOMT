// Everything the Case of the Week shows: the item art, the counter on the board, one line
// on the result sheet and one card on the Events page. The rules are in caseweek.mjs.
import {STEPS,LAST,ITEMS,ROSE_COINS,caseView,caseReceipt,nextRose,prizeName,storyAt,thisWeek} from './caseweek.mjs';
import {lineOf} from './caseweek-story.mjs';
import {coinArt} from './cashart.mjs';
import {icon} from './book.mjs';
import {rosette} from './benefits-ui.mjs';

// Stickers on a 32 x 32 sheet. A cut shape is [path, fill]. A wire is [path, color, width].
// Each is drawn three times, so it keeps a cream edge and a dark line on any piece.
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
 bell:[['M6 22q0-13 10-13t10 13z','#ffc531'],['M4 22h24v5H4z','#d8343c'],['M14 5h4v4h-4z','#d8343c']]
};
const DARK='#2e1d2f';
const draw3=(list,edge)=>list.map(([d,c,w])=>w?'<path d="'+d+'" fill="none" stroke="'+(edge?edge[0]:c)+'" stroke-width="'+(w+(edge?edge[1]:0))+'"/>':'<path d="'+d+'" fill="'+(edge?edge[0]:c)+'"'+(edge?' stroke="'+edge[0]+'" stroke-width="'+edge[1]+'"':'')+'/>').join('');
export function itemArt(id){
 const list=ART[id]||ART.clip;
 return '<svg class="cw-item" viewBox="-2 -2 36 36" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+draw3(list,['#fff8ea',7.5])+draw3(list,[DARK,3])+draw3(list)+'</svg>';
}
export const ITEM_IDS=Object.keys(ART);
const many=(story,n)=>n+' '+(n===1?story.one:story.many);
const a=x=>(/^[aeiou]/.test(x)?'an ':'a ')+x;
const cap=x=>x[0].toUpperCase()+x.slice(1);

/* ---- On the board ---- */
export const pieceItem=s=>'<span class="clue-piece">'+itemArt(caseView(s).story.id)+'</span>';
export const pieceLabel=s=>', carries '+a(caseView(s).story.one);
// Said once a week, on the opening banner of the first board with items.
export function caseNote(s,b){
 const v=caseView(s);
 return !v.n&&b.tiles.some(t=>t?.clue)?'<b>'+cap(v.story.many)+'</b> ride on '+ITEMS+' pieces. Clear them for the Case of the Week.':'';
}
// The counter stays hidden until the first item of this board is found.
export const caseCounter=(s,b)=>b.clues||b.tiles.some(t=>t?.clue)?'<span class="cw-count" id="clues"'+(b.clues?'':' hidden')+' aria-label="'+many(caseView(s).story,b.clues||0)+' found">'+itemArt(caseView(s).story.id)+'<b>'+(b.clues||0)+'</b></span>':'';
export function bumpCounter(el,n,s){
 if(!el)return;
 el.hidden=false;el.querySelector('b').textContent=n;el.setAttribute('aria-label',many(caseView(s).story,n)+' found');
 el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');
}

/* ---- Result sheets: one line, or nothing ---- */
const rosePrize=v=>v.rose===undefined?ROSE_COINS+' coins':'a rosette';
function prizes(v,steps){
 const list=steps.map(i=>STEPS[i][1]),coins=list.reduce((n,p)=>n+(p.coins||0),0);
 return [coins?coins+' coins':'',...list.filter(p=>p.tool).map(prizeName),list.some(p=>p.rose)?rosePrize(v):''].filter(Boolean).map(x=>'+'+x.replace(/^a /,'').replace(/^rosette/,'1 rosette')).join(' · ');
}
const spoken=(story,i)=>{const l=lineOf(story,i);return l.name?'<b>'+l.name+'</b> “'+l.text+'”':l.text};
// On an everyday win it takes the place of the plain sentence, so the sheet gets no longer.
// A loss sheet has more to hold, so there it stays on one line. The story waits on the Events page.
export function caseLine(s,b,how=''){
 const v=caseReceipt(s,b);if(!v)return '';
 const art='<span class="cw-art" aria-hidden="true">'+itemArt(v.story.id)+'</span>';
 const short=how==='short';
 const text=short?v.line>=0?'<b>+'+v.found+'</b> <em>'+prizes(v,v.steps)+'</em>':'<b>+'+many(v.story,v.found)+'</b>'+(v.next?' · '+v.n+' of '+v.next[0]:''):v.line>=0?spoken(v.story,v.line)+' <em>'+prizes(v,v.steps)+'</em>':
  '<b>+'+many(v.story,v.found)+(v.double?', counted double':'')+'.</b> '+(v.next?v.next[0]-v.n+' more for the next page.':'');
 return how===true?'<span class="cw-note">'+art+text+'</span>':'<p class="cw-line'+(short?' short':v.line>=0?' told':'')+'">'+art+'<span>'+text+'</span></p>';
}

/* ---- Events page ---- */
const toolIcon={cut:4,cross:5};
function stepArt(s,v,i){
 const p=STEPS[i][1];
 if(p.coins)return coinArt();
 if(p.tool)return icon(toolIcon[p.tool]);
 const r=v.rose??nextRose(s.benefits,v.week);
 return r<0?coinArt():rosette(r);
}
function bubble(story,i,draw,now=false){
 const l=lineOf(story,i);
 return '<li class="cw-say'+(now?' now':'')+(l.who==='N'?' told':l.who==='R'?'':' pip')+'">'+(l.who==='N'?'':draw(l.who==='R'?24:0))+'<p>'+(l.name?'<b class="sr-only">'+l.name+': </b>':'')+l.text+'</p></li>';
}
export function caseCard(s,draw,day,tone='red'){
 const v=caseView(s,day),{story}=v,last=v.step-1,pct=i=>100*i/LAST;
 const left=v.next?v.next[0]-v.n:0;
 return '<article class="ev-card cw-card" data-event="case"><header><div><small>Case of the Week'+(v.rerun?' · From the archive':'')+'</small><h3>'+story.title+'</h3></div><span class="cw-big" aria-hidden="true">'+itemArt(story.id)+'</span></header>'+
  '<p class="cw-intro">'+story.intro+'</p>'+
  (last>=0?'<ul class="cw-tale">'+bubble(story,last,draw,true)+'</ul>':'')+
  (last>0?'<details class="cw-more"><summary>Story so far</summary><ul class="cw-tale">'+story.lines.slice(0,last).map((_,i)=>bubble(story,i,draw)).join('')+'</ul></details>':'')+
  '<div class="cw-track" role="img" aria-label="'+many(story,Math.min(v.n,LAST))+' of '+LAST+', '+v.step+' of '+STEPS.length+' steps"><i style="width:'+pct(Math.min(LAST,v.n)).toFixed(1)+'%"></i></div>'+
  '<ol class="cw-steps">'+STEPS.map(([n],i)=>'<li class="'+(i<v.step?'got':i===v.step?'next':'')+'"><span aria-hidden="true">'+(i<v.step?'✓':stepArt(s,v,i))+'</span><small>'+n+'</small></li>').join('')+'</ol>'+
  '<p class="cw-status">'+(v.done?'<b>Case closed.</b> A new one opens on Monday.':'<b>'+many(story,left)+' more</b> for the next page'+(v.step===STEPS.length-1?' and '+(nextRose(s.benefits,v.week)<0?ROSE_COINS+' coins':'a rosette'):' and '+prizeName(v.next[1]))+'.')+'</p>'+
  (v.done?'':'<button class="ev-go '+tone+'" data-action="resume">Play level '+s.highest+'</button><p class="ev-fine">Clear pieces carrying '+a(story.one)+' on any numbered level. They count even if you lose. Tough levels count double.</p>')+'</article>';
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
