// One page of the weekly story a day. Prizes never wait, words already read never close, and what
// was found stays in Back issues. Run in more than one time zone: TZ=America/Chicago node pages-test.mjs
import assert from 'node:assert/strict';
import {STEPS,LAST,storyAt,thisWeek,caseView,collectItems} from './dist/caseweek.mjs';
import {needOf,sourceOf,SOURCES,STORY_RANK,ranksAt,TOP} from './dist/caseladder.mjs';
import {STORIES,lineOf} from './dist/caseweek-story.mjs';
import {pagesFound,usePages,openPages,pagesOpen,pagesRead,readPages,readPage,newPage,backIssues,pageDay,weekday} from './dist/pages.mjs';
import {caseCard,caseLine,caseShort,pageTold,backPage,backButton} from './dist/caseweek-ui.mjs';
import {nudges} from './dist/home.mjs';
const memory=(x={})=>{const m=new Map(Object.entries(x));return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),m}};
const MONDAY=Date.UTC(2027,0,11)/86400000,W=thisWeek(MONDAY),draw=i=>'['+i+']';
// A week's record with this many pages found, or with k items.
const T=week=>sourceOf(storyAt(week)),ALL=week=>needOf(T(week),STORY_RANK),at=(k,week=W)=>({n:0,p:0,t:T(week),k,q:ranksAt(T(week),k)});
const pages=(p,week=W)=>{let k=0;while(pagesFound(k,ALL(week))<p)k++;return at(k,week)};
const save=(p=0,week=W)=>({highest:132,coins:0,stars:{},streak:0,mode:'journey',boosts:{cut:0,cross:0,prism:0},extras:{read:{},found:{}},paydays:{[-1]:1},
 schedule:{open:{shuffle:3,tools:9,payday:23,shredder:29}},benefits:{gold:[0,0,0,0,0,0],shreds:{},pin:null,case:{weeks:p?{[week]:pages(p,week)}:{},roses:0}}});
// Pages follow overall progress, not prize steps. At thirty items they land where the steps are, so
// nothing moved for anybody, and a longer week spreads them out.
assert.deepEqual(Array.from({length:31},(_,n)=>pagesFound(n,30)),Array.from({length:31},(_,n)=>STEPS.filter(x=>x[0]<=n).length));
assert.deepEqual([0,11,12,120,500].map(n=>pagesFound(n,120)),[0,0,1,6,6]);
assert.equal(weekday(MONDAY),0);assert.equal(pageDay(0),'Monday');assert.equal(pageDay(5),'Saturday');

// Every weekday with every number of pages earned, by somebody who was here when the week began.
for(let d=0;d<7;d++)for(let p=0;p<=6;p++){
 usePages(memory());openPages(save(),MONDAY);const s=save(p),day=MONDAY+d,v=caseView(s,day),open=pagesOpen(v,day),want=Math.min(p,d+1);
 assert.equal(open,want);assert.equal(!!newPage(s,day),want>0);assert.equal(!!nudges(s).length&&/A new page/.test(nudges(s)[0]),thisWeek()===W&&want>0);
 const h=caseCard(s,draw,day);assert.ok(!/undefined|NaN/.test(h));assert.equal((h.match(/cw-say/g)||[]).length,want);
 assert.equal((h.match(/class="wait"/g)||[]).length,p-want);assert.equal(/Case closed/.test(h),p===6&&want===6);
 for(let i=want;i<6;i++)assert.ok(!h.includes(lineOf(v.story,i).text),'page '+(i+1)+' stays shut on day '+d);
 if(p>want)assert.ok(h.includes('Page '+(want+1)+' opens '+pageDay(want)));
 assert.equal(h.includes('Tomorrow: '+storyAt(W+1).title),d===6);
 readPages(s,day);assert.equal(newPage(s,day),null);assert.equal(pagesRead(v),want);
 // The clock going back does not take a page away.
 assert.equal(pagesOpen(v,MONDAY),want);
}
// Prizes are paid on the spot, whatever the day, and the win sheet says so beside the page.
const find=(s,b,n,day)=>{const x=SOURCES[T(W)],all=Array.from({length:n},(_,i)=>i);return collectItems(s,all.map(()=>({c:x.c??0,...(x.fired?{p:'row'}:{})})),b,[{kind:'clear',indices:all,created:all,removedObstacles:all,state:{tiles:all.map(()=>({c:0,p:x.made?.[0]}))}}],day)};
{usePages(memory());const s=save();openPages(s,MONDAY);const b={level:132};
 const got=find(s,b,needOf(T(W),4),MONDAY);assert.equal(got.length,4);assert.deepEqual([s.coins,s.boosts.cut],[120,1]);
 const line=caseLine(s,b,true,MONDAY);assert.equal(pageTold(s,b,MONDAY),0);assert.ok(line.includes(lineOf(storyAt(W),0).text));assert.match(line,/\+120 coins · \+1 Scissors/);}
// A page found early names the day. One that is out reads its line, and then it has been read.
{usePages(memory());const s=save(2);openPages(save(),MONDAY);const b={level:132};
 readPages(s,MONDAY);find(s,b,pages(3).k-pages(2).k,MONDAY);
 assert.match(caseLine(s,b,true,MONDAY),/Page 3 is at the printer\.<\/b> It opens Wednesday\./);assert.equal(pageTold(s,b,MONDAY),-1);
 assert.ok(caseLine(s,b,true,MONDAY+2).includes(lineOf(storyAt(W),2).text));
 readPage(s,2,MONDAY+2);assert.ok(newPage(s,MONDAY+2),'page two was skipped, so there is still something to read');
 readPage(s,1,MONDAY+2);readPage(s,2,MONDAY+2);assert.equal(newPage(s,MONDAY+2),null);
 assert.match(caseShort(s,MONDAY+2),/ more for /);}
// The day this arrives: whatever is earned was already read, and stays open. The next ones wait their turn.
{const m=memory();usePages(m);const s=save(5);openPages(s,MONDAY+1);assert.equal(pagesOpen(caseView(s,MONDAY+1),MONDAY+1),5);assert.equal(newPage(s,MONDAY+1),null);
 s.benefits.case.weeks[W]=pages(6);assert.equal(pagesOpen(caseView(s,MONDAY+1),MONDAY+1),5);assert.equal(pagesOpen(caseView(s,MONDAY+5),MONDAY+5),6);
 usePages(m);assert.equal(pagesOpen(caseView(s,MONDAY+1),MONDAY+1),5,'kept over a restart');
 // Monday starts clean.
 s.benefits.case.weeks[W+1]=pages(1,W+1);assert.ok(newPage(s,MONDAY+7));assert.equal(pagesRead(caseView(s,MONDAY+7)),0);}
// Broken, missing or forbidden storage reads as "everything is read".
for(const bad of ['{','null','{"week":-1,"page":2}','{"week":"x","page":2}','{"week":2900,"page":99}'])
 {usePages(memory({'unfolded-preview-page-v1':bad}));const s=save(4);openPages(s,MONDAY);assert.equal(pagesOpen(caseView(s,MONDAY),MONDAY),4)}
{usePages({getItem(){throw 1},setItem(){throw 1}});const s=save(4);openPages(s,MONDAY);assert.equal(pagesOpen(caseView(s,MONDAY),MONDAY),4);assert.equal(newPage(s,MONDAY),null)}
// Closed until its feature opens.
{usePages(memory());const s=save(3);openPages(save(),MONDAY);delete s.schedule.open.shredder;s.highest=20;assert.equal(newPage(s,MONDAY),null)}

// Back issues: weeks that are over, newest first, one entry a story with the better result.
{usePages(memory());const s=save();openPages(s,MONDAY);const N=STORIES.length;
 s.benefits.case.weeks={[W]:{n:30,p:6},[W-1]:{n:9,p:2},[W+N-1]:{n:20,p:4},[W+1]:{n:1,p:0},[W+2]:at(ALL(W+2)*3,W+2)};
 assert.deepEqual(backIssues(s,MONDAY).map(x=>[x.story.id,x.pages]),[[storyAt(W-1).id,2]]);
 const later=MONDAY+7*(N+3);assert.deepEqual(backIssues(s,later).map(x=>[x.story.id,x.pages]),[[storyAt(W-1).id,4],[storyAt(W+2).id,6],[storyAt(W).id,6]]);
 const h=backPage(s,draw,later);assert.equal((h.match(/cw-issue/g)||[]).length,3);assert.ok(!h.includes(lineOf(storyAt(W-1),4).text));assert.equal((h.match(/cw-later/g)||[]).length,1);
 for(let w=0;w<200;w++)s.benefits.case.weeks[W+w]={n:30,p:6};assert.equal(backIssues(s,MONDAY+7*300).length,N);
 assert.equal(backButton(save()),'');}
// Midnight, and the two nights the clocks change: one page a local day, never two and never none.
for(const [y,m,d] of [[2027,2,8],[2027,9,25],[2027,10,1]]){let prev=null;for(let k=0;k<14;k++)for(const [h,min] of [[0,0],[1,30],[3,0],[23,59]]){
 const t=new Date(y,m,d+k,h,min),day=Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/86400000;if(prev!=null)assert.ok(day-prev===0||day-prev===1);prev=day;assert.equal(weekday(day),(t.getDay()+6)%7)}}
// The same in a few words.
{usePages(memory());const s=save(4);openPages(save(),MONDAY);assert.equal(caseShort(s,MONDAY),'A new page to read');readPages(s,MONDAY);assert.match(caseShort(s,MONDAY),/^\d+ .* more for /);
 s.benefits.case.weeks[W]=at(needOf(T(W),TOP));readPages(s,MONDAY+5);assert.match(caseShort(s,MONDAY+5),/ more for 60 coins/)}
console.log('A page a day on all 49 combinations, prizes on the spot, '+STORIES.length+' stories kept in Back issues.');
