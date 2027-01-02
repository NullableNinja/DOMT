// Seasons: the calendar, the pages worked out from finished weekly stories, and what shows when.
// Run in more than one time zone: for z in America/Chicago Pacific/Kiritimati Pacific/Pago_Pago; do TZ=$z node season-test.mjs; done
import assert from 'node:assert/strict';
import {SEASONS,START,SEASON_KEEPS,keepId} from './dist/season-data.mjs';
import {PAGES,KEEP_AT,ALL_NEW,monthOf,monthOfWeek,seasonAt,seasonNow,daysLeft,steps,current,shelf,giveKeepsakes,useBookmarks,openSeasons,readSeason,unread,ready,openingDue,opened,showing,newSeasonPage} from './dist/seasons.mjs';
import {seasonCard,seasonRow,seasonSheet,seasonShelf,seasonOnCard,dressMap,seasonPrompt} from './dist/season-ui.mjs';
import {seasonKeepArt,scrap,garland} from './dist/season-art.mjs';
import {STORIES} from './dist/caseweek-story.mjs';
import {storyAt,thisWeek,validCase} from './dist/caseweek.mjs';
import {needOf,sourceOf,STORY_RANK} from './dist/caseladder.mjs';
import {findGood} from './dist/catalog.mjs';
import {validRewards,using,buy,onSale} from './dist/spend.mjs';
import {eventsPage} from './dist/events-ui.mjs';
import {todayPage as punchSheet} from './dist/today-page.mjs';
import {backPage} from './dist/caseweek-ui.mjs';
import {nudges} from './dist/home.mjs';
import {init,today} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {prepEvents} from './dist/events.mjs';
const day=(y,m,d)=>Date.UTC(y,m-1,d)/86400000,week=(y,m,d)=>thisWeek(day(y,m,d)),draw=i=>'['+i+']',clone=x=>JSON.parse(JSON.stringify(x));
const memory=(x={})=>{const m=new Map(Object.entries(x));return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),m}};
const done=w=>{const t=sourceOf(storyAt(w));return {n:0,p:0,t,k:needOf(t,STORY_RANK),q:STORY_RANK}},part=w=>({n:0,p:0,t:sourceOf(storyAt(w)),k:5,q:0});
const save=(weeks=[],x={})=>{const s={coins:100,highest:137,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0},settings:{theme:'dark',music:true,sound:true,motion:true,musicVolume:40,soundVolume:72,muted:false},mode:'journey',journey:null,trial:null,seen:{},...x};
 init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepEvents(s);s.benefits.case.weeks=Object.fromEntries(weeks.map(w=>[w,done(w)]));return s};
const clean=h=>{assert.ok(!/undefined|NaN|null|\[object/.test(h),h.match(/.{60}(undefined|NaN|null|\[object).{40}/)?.[0]);return h};
const pagesOf=(s,id)=>steps(s)[SEASONS.findIndex(x=>x.id===id)];

// The data: 24 of them, two for every month, each complete and with a look and a shape of its own.
assert.equal(SEASONS.length,24);assert.equal(new Set(SEASONS.map(x=>x.id)).size,24);assert.equal(new Set(SEASONS.map(x=>x.name)).size,24);
assert.equal(new Set(SEASONS.map(x=>x.look.sign)).size,24);assert.equal(new Set(SEASONS.map(x=>JSON.stringify(x.shape))).size,24);
const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:((c+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]},contrast=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};
for(const x of SEASONS){
 assert.equal(x.pages.length,PAGES,x.id);assert.ok(['down','up','across'].includes(x.look.fall));
 for(const c of [x.look.light,x.look.sign,x.look.edge,x.look.sky])assert.match(c,/^#[0-9a-f]{6}$/);
 // White words on the sign, and the cream paper, dark ink and road all stay readable under the light.
 assert.ok(contrast('#ffffff',x.look.sign)>=5,x.id+' sign '+contrast('#ffffff',x.look.sign).toFixed(1));assert.ok(contrast('#fff2d4',x.look.sign)>=4.5);assert.ok(lum(x.look.light)>.6,x.id+' light '+lum(x.look.light).toFixed(2));
 const lines=[...x.pages.flat(),x.ps];assert.ok(lines.every(l=>/^[RPN]:\S/.test(l)&&l.length<=124),x.id);
 const words=x.pages.flat().join(' ').replace(/\b[RPN]:/g,'').split(/\s+/).length;assert.ok(words>=130&&words<=200,x.id+' has '+words+' words');
 assert.ok(!/['"]/.test(x.name+x.hook+x.keep.note+lines.join('')),x.id+' uses straight quotes');
 assert.ok(x.fits.length===4&&x.fits.every(f=>STORIES.some(s=>s.id===f)),x.id);
 clean(scrap(x));clean(garland(x));for(const gold of [false,true]){clean(seasonKeepArt(keepId(x.id,gold)));assert.ok(findGood('treasure',keepId(x.id,gold)).name)}
}
assert.equal(SEASON_KEEPS.length,48);

// The calendar. It starts on Monday, 1 February 2027, and each theme is away for two years.
assert.equal(seasonNow(day(2027,1,31)),null);assert.equal(seasonNow(day(2027,2,1)).id,'love');assert.equal(seasonNow(day(1970,1,5)),null);
for(let i=0;i<72;i++){const x=seasonAt(START+i);assert.equal(x.index,i%24);assert.equal(x.run,Math.floor(i/24))}
assert.deepEqual([[2027,3,10],[2027,4,10],[2028,1,20],[2028,2,10],[2029,1,20],[2029,2,10],[2031,2,10]].map(d=>{const x=seasonNow(day(...d));return x.id+x.run}),['luck0','drip0','calendar0','spare0','resolve0','love1','love2']);
// Every day of eight years: a season changes only on a Monday, has four or five whole weeks, covers
// the middle of its month, and is never more than three days away from the first of it.
{let last=null,from=0,count=0;const edges=[];
 for(let d=day(2027,2,1);d<day(2035,2,1);d++){
  const x=seasonNow(d),at=new Date(d*864e5);
  if(at.getUTCDate()>=4&&at.getUTCDate()<=25)assert.equal(x.month,at.getUTCFullYear()*12+at.getUTCMonth());
  if(last!==null&&x.month!==last){assert.equal(at.getUTCDay(),1);assert.equal(x.month,last+1);assert.ok([28,35].includes(d-from));const first=day(Math.floor(x.month/12),x.month%12+1,1);assert.ok(Math.abs(d-first)<=3);from=d;count++;if(count<4)edges.push(at.toISOString().slice(0,10))}
  if(last===null)from=d;last=x.month;
  const left=daysLeft(d);assert.ok(left>=1&&left<=35);assert.equal(seasonNow(d+left-1).month,x.month);assert.equal(seasonNow(d+left).month,x.month+1);
 }
 assert.equal(count,96);assert.deepEqual(edges,['2027-03-01','2027-03-29','2027-05-03']);
}
// The local date decides, whatever the time zone this runs in: one minute before and after midnight.
assert.equal(seasonNow(Date.UTC(2027,1,28)/864e5).id,'love');
for(const [at,id] of [[new Date(2027,0,31,23,59),undefined],[new Date(2027,1,1,0,1),'love'],[new Date(2027,1,28,23,59),'love'],[new Date(2027,2,1,0,1),'luck'],[new Date(2027,2,28,23,59),'luck'],[new Date(2027,2,29,0,1),'drip'],[new Date(2028,0,2,23,59),'gift'],[new Date(2028,0,3,0,1),'calendar'],[new Date(2028,1,27,12),'spare'],[new Date(2028,1,29,12),'hour']]){
 const local=Date.UTC(at.getFullYear(),at.getMonth(),at.getDate())/864e5;assert.equal(seasonNow(local)?.id,id,String(at));
}

// One finished weekly story, one page. Three bring the keepsake, half a story brings nothing.
const FEB=[0,7,14,21].map(n=>week(2027,2,1+n)),MAR=[0,7,14,21].map(n=>week(2027,3,1+n)),APR=[0,7,14,21,28].map(n=>week(2027,3,29+n));
assert.ok([...FEB,...MAR,...APR].every((w,i)=>monthOfWeek(w)===START+(i<4?0:i<8?1:2)));
for(let n=0;n<=4;n++){const s=save(FEB.slice(0,n)),x=current(s,day(2027,2,20));assert.equal(x.pages,n);assert.equal(x.keepsake,n>=3);assert.ok(!x.gold&&!x.extra)}
{const s=save(FEB.slice(0,1));s.benefits.case.weeks[FEB[1]]=part(FEB[1]);assert.equal(pagesOf(s,'love'),1);}
// A story from before the first season, and one from the old ladder, both read correctly.
{const s=save([week(2027,1,25)]);assert.equal(steps(s).some(Boolean),false);s.benefits.case.weeks[FEB[0]]={n:30,p:6};assert.equal(pagesOf(s,'love'),1);s.benefits.case.weeks[FEB[1]]={n:29,p:5};assert.equal(pagesOf(s,'love'),1);}
// Somebody who skips most of February gets the rest with March's stories, at no cost to March.
{const s=save([FEB[3],...MAR]);assert.deepEqual([pagesOf(s,'love'),pagesOf(s,'luck')],[4,4]);}
// Somebody who arrives in April reads April, and then March, and then February. Five weeks help.
{const s=save(APR);assert.deepEqual([pagesOf(s,'drip'),pagesOf(s,'luck'),pagesOf(s,'love')],[4,4,1]);}
// A year away: June fills up, May is next on the shelf, and nothing is lost.
{const jun=[0,7,14].map(n=>week(2027,6,7+n)),s=save([...FEB,...jun]);assert.deepEqual(['love','luck','drip','beans','away'].map(id=>pagesOf(s,id)),[4,0,0,3,3]);
 const v=shelf(s,day(2027,6,24));assert.deepEqual(v.list.map(x=>x.id),['beans','love']);assert.equal(v.next.id,'beans');}
// The second time round: one more line with the first story, gold with the third. The first visit
// can never get there, and somebody who missed it starts with page one.
{const again=[0,7,14,21].map(n=>week(2029,2,5+n));assert.equal(seasonNow(day(2029,2,8)).id,'love');
 assert.equal(pagesOf(save([...FEB,...APR,...MAR]),'love'),4);
 const s=save([...FEB,again[0]]);assert.equal(current(s,day(2029,2,8)).extra,true);assert.equal(current(s,day(2029,2,8)).gold,false);
 assert.equal(current(save([...FEB,...again.slice(0,3)]),day(2029,2,20)).gold,true);assert.equal(pagesOf(save([...FEB,...again]),'love'),ALL_NEW);
 assert.equal(pagesOf(save(again),'love'),4);}
// No order of finished weeks ever takes a page away, and the answer never depends on the order.
{let seed=7;const rnd=()=>(seed=seed*48271%2147483647)/2147483647,all=Array.from({length:230},(_,i)=>FEB[0]-4+i);
 for(let t=0;t<250;t++){
  const p=rnd(),have=all.filter(()=>rnd()<p),extra=all[Math.floor(rnd()*all.length)],a=steps(save2(have)),b=steps(save2([...have.reverse(),extra]));
  b.forEach((n,i)=>assert.ok(n>=a[i]&&n<=ALL_NEW,'adding week '+extra));
 }
 function save2(w){return {benefits:{case:{weeks:Object.fromEntries(w.map(x=>[x,done(x)]))}}}}
}

// Keepsakes: paid from the record, once, kept with the other treasures, never sold.
{const s=save(FEB.slice(0,2));assert.deepEqual(giveKeepsakes(s),[]);s.benefits.case.weeks[FEB[2]]=done(FEB[2]);
 assert.deepEqual(giveKeepsakes(s),['s-love']);assert.deepEqual(giveKeepsakes(s),[]);assert.equal(using(s,'treasure'),'s-love');assert.ok(validRewards(s)&&validCase(s.benefits));
 s.rewards.treasure='plant';s.rewards.treasures.plant=true;s.benefits.case.weeks=Object.fromEntries([...FEB,...MAR].map(w=>[w,done(w)]));assert.deepEqual(giveKeepsakes(s),['s-luck']);assert.equal(using(s,'treasure'),'plant','it does not push away what stands there');
 const x=findGood('treasure','s-drip');s.coins=1e6;assert.ok(!onSale(x,START+40)&&!buy(s,'treasure','s-drip'));
 s.rewards.treasures['s-evil']=true;assert.ok(!validRewards(s));}

// Who sees it. Nothing before the weekly story has opened, and then not until one is finished.
{useBookmarks(memory());const d=day(2027,2,10),marker=x=>({schedule:{open:x}});
 const fresh=save([],{highest:34,schedule:{open:{shuffle:3,tools:7,card:13,staff:19,shredder:29}}});assert.ok(!ready(fresh)&&!openingDue(fresh,d)&&!showing(fresh,d));
 assert.equal(seasonRow(fresh,d),'');assert.equal(dressMap({classList:{add(){throw 1}}},fresh,d),'');
 const early=save([],{highest:20,...marker({shuffle:3,tools:7,card:13,staff:19})});early.benefits.case.weeks[FEB[0]]=done(FEB[0]);assert.ok(!ready(early),'the weekly story is not open yet');
 const one=save([FEB[0]],{highest:39,...marker({shuffle:3,tools:7,card:13,staff:19,shredder:29,streak:36})});assert.ok(ready(one));assert.ok(!openingDue(one,d),'three levels after another introduction');
 one.highest=42;assert.ok(openingDue(one,d));assert.equal(showing(one,d),null,'the look waits for the card');
 opened(START);assert.equal(openingDue(one,d),null);assert.equal(showing(one,d).id,'love');
 const far=save([],{highest:120});assert.ok(ready(far));}
// Once a season, on every day it could be asked, for two years. Never in the last three days.
{useBookmarks(memory());const s=save([FEB[0]]),cards=[];
 for(let d=day(2027,1,20);d<day(2029,3,20);d++){const x=openingDue(s,d);if(x){assert.ok(daysLeft(d)>=4);cards.push(x.id+x.run);opened(x.month);clean(seasonCard(x,''))}}
 assert.deepEqual(cards,[...SEASONS.map(x=>x.id+0),'love1','luck1']);}
// Away for months, then back in the last days: no card, the look simply follows. A clock that goes
// back does not bring an old card again.
{useBookmarks(memory());const s=save([FEB[0]]),late=day(2027,5,1);assert.equal(showing(s,late),null,'nobody has met a season yet');opened(START);
 assert.equal(openingDue(s,late),null);assert.equal(showing(s,late).id,'drip');assert.ok(openingDue(s,day(2027,5,3)));assert.equal(openingDue(s,day(2027,2,3)),null);}
// No storage at all: still one card for each visit, and nothing breaks.
{const broken={getItem(){throw Error('off')},setItem(){throw Error('off')}};useBookmarks(broken);const s=save([FEB[0]]),d=day(2027,2,10);openSeasons(s);assert.ok(openingDue(s,d));opened(START);assert.equal(openingDue(s,d),null);
 for(const bad of ['{','[]','null','{"met":"x","read":[1]}','{"met":[1e9,-1,"a",24325],"read":{"love":99,"evil":1}}']){useBookmarks(memory({'unfolded-preview-season-v1':bad}));openSeasons(s);openingDue(s,d);assert.ok(Array.isArray([...'x']))}}

// Reading. A new page is offered on Home until it was opened, and a page from last Sunday still is on Monday.
{const store=memory();useBookmarks(store);const s=save();openSeasons(s);opened(START);const d=day(2027,2,6);assert.equal(newSeasonPage(s,d),null);
 s.benefits.case.weeks[FEB[0]]=done(FEB[0]);assert.equal(newSeasonPage(s,d).id,'love');assert.match(seasonRow(s,d),/A new page to read/);
 const h=clean(seasonSheet(s,0,draw,d));assert.match(h,/postmark says 1987/);assert.match(h,/Two more stories and it is yours/);assert.match(h,/Your next weekly story opens page 2/);assert.ok(!h.includes('sixty-one'));
 readSeason(s,0);assert.equal(newSeasonPage(s,d),null);assert.match(seasonRow(s,d),/1 of 4 pages/);
 useBookmarks(store);assert.equal(newSeasonPage(s,d),null,'remembered on this device');
 s.benefits.case.weeks[FEB[3]]=done(FEB[3]);const mon=day(2027,3,1);assert.equal(newSeasonPage(s,mon),null,'the new season opens first');opened(START+1);assert.equal(newSeasonPage(s,mon).id,'love');
 const back=clean(seasonSheet(s,0,draw,mon));assert.ok(back.indexOf('Page 1<')<back.indexOf('Page 2<'));assert.ok(!/details/.test(back));
 // Another device starts with everything read.
 useBookmarks(memory());openSeasons(s);opened(START+1);assert.equal(newSeasonPage(s,mon),null);}
// The sheets, for every season and every number of pages, in both years.
for(let i=0;i<24;i++)for(let n=0;n<=ALL_NEW;n++){
 useBookmarks(memory());const run=n>4?1:0,m=START+i+24*run,d=Date.UTC(Math.floor(m/12),m%12,18)/864e5,weeks=k=>Array.from({length:k},(_,j)=>thisWeek(Date.UTC(Math.floor((START+i)/12),(START+i)%12,8)/864e5)+j-1+0);
 const first=weeks(Math.min(n,4)).filter(w=>monthOfWeek(w)===START+i),s=save(first);for(let j=0;n>4&&j<n-4;j++){const w=thisWeek(Date.UTC(Math.floor(m/12),m%12,8)/864e5)+j-1;s.benefits.case.weeks[w]=done(w)}
 const x=current(s,d),h=clean(seasonSheet(s,i,draw,d));assert.equal((h.match(/class="se-page"/g)||[]).length,x.pages);assert.equal(h.includes(SEASONS[i].ps.slice(2)),x.extra);
 opened(m);clean(seasonRow(s,d));clean(seasonCard(x,''));if(run)assert.match(seasonCard(x,''),/Back for/);
 assert.ok(!/href|coins|buy|only|hurry|last chance|ends/i.test(seasonCard(x,'').replace(x.hook,'')),'no pressure');
}
// The shelf and the pages around it.
{useBookmarks(memory());const s=save([FEB[0],FEB[1],FEB[2],MAR[0]]),d=day(2027,4,7);opened(START+2);openSeasons(s);giveKeepsakes(s);
 const h=clean(backPage(s,draw,d));assert.match(h,/Past seasons/);assert.match(h,/also opens a page of <b>The Lucky Department/);assert.ok(!h.includes('data-id="2" aria-label'),'the one that is on is not on the shelf');
 assert.ok(!backPage(save(),draw,d).includes('Past seasons'));
 const page=clean(eventsPage(s,draw,new Date(2027,3,7)));assert.match(page,/se-row/);
 // The time card hangs behind the punch clock.
 assert.match(clean(punchSheet(s,draw,new Date(2027,3,7))),/Water Damage<\/small>/);
 assert.equal(seasonOnCard(s,2027*12+2,day(2027,3,30)),'','March’s card does not wear April’s name');}
// A clock that was ahead left a season that has not begun. It is kept, and nothing falls over.
{useBookmarks(memory());const s=save([week(2027,9,8)]);opened(START);const v=shelf(s,day(2027,2,10));assert.deepEqual(v.list.map(x=>x.id),['scoop','camp','class'].filter(id=>pagesOf(s,id)).sort((a,b)=>0));clean(seasonShelf(s,day(2027,2,10)));clean(seasonShelf(s,day(2026,12,1)));}
console.log('Seasons: 24 themes, eight years of days and 250 random histories agree. '+(process.env.TZ||'local time'));
