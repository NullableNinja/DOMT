// Everything a season shows: the map's colors and drifting scraps, one card when it opens, one row
// on Events, the story sheet and the shelf in Back issues. The rules are in seasons.mjs.
import {lineOf} from './caseweek-story.mjs';
import {treasureArt} from './treasures.mjs';
import {scrap,garland} from './season-art.mjs';
import {keepId,SEASONS} from './season-data.mjs';
import {using} from './spend.mjs';
import {PAGES,KEEP_AT,ALL_NEW,current,showing,shelf,steps,view,unread,newSeasonPage,seasonNow} from './seasons.mjs';

const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const monthName=month=>MONTHS[month%12];
const WORDS=['No','One','Two','Three','Four','Five','Six','Seven'];
const stories=n=>WORDS[n]+(n===1?' more story':' more stories');
export const seasonStyle=x=>'--se-light:'+x.look.light+';--se-sign:'+x.look.sign+';--se-edge:'+x.look.edge+';--se-sky:'+x.look.sky;

/* ---- On the map ---- */
// Scraps for one storey: [left %, where it rests %, size, seconds, delay, how far it sways].
const DRIFT=[[9,34,1,23,-3,14],[88,12,.8,27,-15,-12],[38,70,.72,21,-9,10],[72,50,.95,25,-20,-15],[15,80,.8,28,-12,12],[93,77,.9,22,-6,-10],[56,8,.66,26,-23,12]];
export const seasonDecor=x=>'<div class="se-drift '+x.look.fall+'" aria-hidden="true">'+DRIFT.map(([l,t,z,s,d,w])=>'<i style="--l:'+l+'%;--t:'+t+'%;--z:'+z+';--s:'+s+'s;--d:'+d+'s;--w:'+w+'px">'+scrap(x)+'</i>').join('')+'</div>'+garland(x);
// Dresses a map that was just drawn. Returns what every storey gets, or nothing.
export function dressMap(root,s,day){
 const x=showing(s,day);if(!x||!root)return '';
 root.classList.add('se-on');root.dataset.season=x.id;
 for(const part of seasonStyle(x).split(';')){const [k,v]=part.split(':');root.style.setProperty(k,v)}
 return seasonDecor(x);
}

/* ---- The opening, once ---- */
export function seasonCard(x,room){
 const back=x.run>0,own=x.pages;
 return '<div class="dk-card in-card se-open" data-intro="season" style="'+room+';'+seasonStyle(x)+'"><span class="dk-tab"><small>'+(back?'Back for ':'')+monthName(x.month)+'</small>'+x.name+'</span><div class="dk-sheet"><div class="dk-exhibit" aria-hidden="true">'+
  [0,1,2,3,4,5].map(()=>scrap(x)).join('')+'<span class="se-big">'+scrap(x)+'</span></div><h2>'+x.hook+'</h2>'+
  '<p class="dk-rule">'+(back?newThisTime(x):own?'You have already found the first page.':'Finish a weekly story to read a page.')+'</p></div><button class="dk-go" data-action="intro-done">'+(back?'Good to see it':'Lovely')+'</button></div>';
}
// What a returning season adds, in one sentence.
const newThisTime=x=>x.n>=ALL_NEW?'An old friend. You have everything it brings.':'New this time: one more line to the story, and '+x.keep.name+' in gold.';

/* ---- On Events ---- */
const spoken=story=>story.map((_,k)=>lineOf({lines:story},k));
const dots=x=>'<span class="se-dots" aria-hidden="true">'+Array.from({length:PAGES},(_,i)=>'<i'+(i<x.pages?' class="on"':'')+'></i>').join('')+'</span>';
const progress=x=>x.n>=(x.run>0?ALL_NEW:PAGES)?'All yours':x.pages?x.pages+' of '+PAGES+' pages':'Finish this week’s story for page 1';
export function seasonRow(s,day){
 const x=showing(s,day);if(!x)return '';
 const fresh=unread(s,x.index);
 return '<button class="se-row" data-action="season" data-id="'+x.index+'" style="'+seasonStyle(x)+'"><span class="se-art" aria-hidden="true">'+scrap(x)+'</span><span><small>'+monthName(x.month)+'</small><b>'+x.name+'</b><em>'+(fresh?'A new page to read':progress(x))+'</em></span>'+dots(x)+'</button>';
}
// The name on the time card, when the card is for the same month.
export const seasonOnCard=(s,month,day)=>{const x=showing(s,day);return x&&x.month===month?'<small class="se-card">'+x.name+'</small>':''};

/* ---- The story ---- */
const bubble=(l,draw)=>'<li class="cw-say'+(l.who==='N'?' told':l.who==='R'?'':' pip')+'">'+(l.who==='N'?'':draw(l.who==='R'?24:0))+'<p>'+(l.name?'<b class="sr-only">'+l.name+': </b>':'')+l.text+'</p></li>';
const page=(x,i,draw)=>'<section class="se-page"><h3>Page '+(i+1)+'</h3><ul class="cw-tale">'+spoken(x.story[i]).map(l=>bubble(l,draw)).join('')+'</ul></section>';
// The sheet for season i. While it is on, the newest page leads. On the shelf it reads from the start.
export function seasonSheet(s,i,draw,day){
 const now=seasonNow(day),on=now?.index===i,x={...view(s,i),run:on?now.run:0},older=!on;
 const last=x.pages-1,fresh=unread(s,i),id=keepId(x.id,x.gold),placed=using(s,'treasure')===id;
 const left=KEEP_AT-x.n,toGold=ALL_NEW-x.n;
 const story=x.extra?'<ul class="cw-tale se-ps"><li class="cw-say told"><p>'+lineOf({lines:[x.ps]},0).text+'</p></li></ul>':'';
 const rest=Array.from({length:Math.max(0,last)},(_,k)=>page(x,k,draw)).join('');
 const body=older?Array.from({length:x.pages},(_,k)=>page(x,k,draw)).join('')+story:
  story+(last>=0?page(x,last,draw):'')+(rest?'<details class="cw-more"'+(fresh&&x.pages===PAGES?' open':'')+'><summary>Story so far</summary>'+rest+'</details>':'');
 const next=x.pages<PAGES?'<p class="se-next">'+(older?'The next weekly story you finish can open page '+(x.pages+1)+'.':x.pages?'Your next weekly story opens page '+(x.pages+1)+'.':'Finish this week’s story for page 1.')+'</p>':'';
 const keep=x.keepsake?'<div class="se-keep"><span aria-hidden="true">'+treasureArt(id)+'</span><div><b>'+x.keep.name+(x.gold?', in gold':'')+'</b><p>'+x.keep.note+'</p>'+(placed?'<small>Standing next to Pip</small>':'')+'</div></div>'+
   (on&&x.run>0&&!x.gold?'<p class="se-next">'+stories(toGold)+' and it turns gold.</p>':'')+
   (placed?'':'<button class="secondary" data-action="use-ware" data-kind="treasure" data-id="'+id+'">Stand it next to Pip</button>'):
  '<div class="se-keep wait"><span aria-hidden="true">'+treasureArt(keepId(x.id))+'</span><div><b>'+x.keep.name+'</b><p>'+stories(left)+' and it is yours.</p></div></div>';
 return '<div class="se-sheet" style="'+seasonStyle(x)+'"><header><span class="se-art" aria-hidden="true">'+scrap(x)+'</span><h2><small>'+monthName(seasonMonth(i))+'</small>'+x.name+'</h2></header>'+
  (last<1||older?'<p class="se-hook">'+x.hook+'</p>':'')+body+next+keep+'<button class="primary" data-action="close">'+(x.pages===PAGES?'The end':'Close')+'</button></div>';
}
const seasonMonth=i=>(i+1)%12;
// The prompt on Home.
export const seasonPrompt=(s,day)=>{const x=newSeasonPage(s,day);return x&&{index:x.index,name:x.name,art:scrap(x)}};

/* ---- The shelf, below the back issues ---- */
export function seasonShelf(s,day){
 if(!showing(s,day)&&!steps(s).some(Boolean))return '';
 const {list,next}=shelf(s,day);if(!list.length)return '';
 const item=x=>'<li><button data-action="season" data-id="'+x.index+'" aria-label="'+monthName(seasonMonth(x.index))+': '+x.name+', '+progress({...x,run:0})+'"><span class="'+(x.keepsake?'':'wait')+'" aria-hidden="true">'+treasureArt(keepId(x.id,x.gold))+'</span><b>'+x.name+'</b><small>'+(x.pages<PAGES?x.pages+' of '+PAGES+' pages':monthName(seasonMonth(x.index)))+'</small></button></li>';
 return '<section class="se-shelf"><h2>Past seasons</h2><ol>'+list.map(item).join('')+('<li class="board" aria-hidden="true"><span>'+treasureArt(keepId(SEASONS[0].id))+'</span></li>').repeat((3-list.length%3)%3)+'</ol>'+
  (next?'<p>Nothing here closes. The next weekly story you finish also opens a page of <b>'+next.name+'</b>.</p>':'')+'</section>';
}
