// The kept place, the line to leave on, and the note about Safari.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CAMPAIGN_LENGTH} from './dist/level-catalog.mjs';
import {createBookmark,nextLine,placeWords,placeMark,placeSays,warmUp,askCard,newsFor,lastStamp,GREET} from './dist/bookmark.mjs';
import {TEASERS} from './dist/teasers.mjs';
import {SCENES} from './dist/redline-story.mjs';
import {homeView} from './dist/home.mjs';
import {recapSlip} from './dist/recap.mjs';
import {toughKind} from './dist/tough.mjs';
import {init} from './dist/progress.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepPath} from './dist/stops.mjs';
const memory=(value)=>{const m=new Map();if(value!==undefined)m.set('k-place-v1',value);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),all:m}};
const at=n=>{const s=init({version:2,coins:180,highest:n,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{},mode:'journey',journey:null,trial:null});for(let i=Math.max(1,n-400);i<n;i++)s.stars[i]=2;if(n>400)for(let i=30;i<n;i+=10)s.stars[i]=2;s.paydays={};for(let i=-1;i<=n/10;i++)s.paydays[i]=10;s.stamps={};for(let i=1;i<=n/10;i++)s.stamps[i]=1;prepareExtras(s);prepSchedule(s);prepPath(s);return s};
const draw=i=>'<i class="creature">'+i+'</i>';
const world=(storage=memory(),asked=false)=>{const w={day:20000,storage};w.boot=()=>{const p=createBookmark({key:'k',today:()=>w.day,storage,asked});w.new=p.open();return p};return w};

// Days away. Anything under three is not a return, and a bookmark waits until a board is finished.
for(const [gap,shows] of [[0,0],[1,0],[2,0],[3,1],[7,1],[14,1],[400,1]]){
 const w=world();w.boot();w.day+=gap;let p=w.boot();assert.equal(w.new,!!shows,gap+' days');assert.equal(p.away,shows?gap:0);
 if(!shows)continue;
 p=w.boot();assert.equal(p.away,gap,'a reload keeps it');assert.equal(w.new,false);
 w.day++;p=w.boot();assert.equal(p.away,gap,'still there tomorrow, unplayed');
 p.done();assert.equal(p.away,0);assert.equal(w.boot().away,0);
}
// New, broken, or a clock set back: nothing shows and a fresh note is written.
for(const junk of [undefined,'','{','null','[]','5','{"d":"20000"}','{"d":19000}','{"d":19000,"n":2,"h":0,"g":-4,"a":0,"ad":0}','{"d":19000,"n":2,"h":0,"g":1e99,"a":0,"ad":0}','{"d":19000,"n":2,"h":0,"g":0,"a":9,"ad":0}','{"d":1.5,"n":1,"h":0,"g":0,"a":0,"ad":0}','{"d":99000,"n":2,"h":0,"g":50,"a":0,"ad":0}']){
 const w=world(memory(junk)),p=w.boot();assert.equal(p.away,0,String(junk));assert.equal(JSON.parse(w.storage.getItem('k-place-v1')).d,20000);assert.equal(p.mayAsk(),false);}
{const no={getItem(){throw 1},setItem(){throw 1}},p=createBookmark({key:'k',today:()=>20000,storage:no});p.open();p.done();assert.equal(p.away,0);assert.match(p.next(at(27)),/^Next/);p.said();assert.equal(p.next(at(27)),'')}

// What it says, at every kind of level. Never a word about the time away.
const words=(n,away=3)=>placeWords(at(n),away);
assert.equal(words(1),null);assert.equal(placeMark(at(1),90,draw),'');assert.equal(words(245,2),null);
assert.match(words(29).story,/Professor Hoot/);assert.equal(words(29).who,0);assert.equal(words(29).next,'Next: level 29. The boss is at 30.');
assert.equal(words(245).next,'Next: level 245. The boss is at 250.');assert.match(words(245).story,/^Redline taped his own foot/);assert.equal(words(250).next,'Next: level 250. It’s the boss.');
assert.match(words(64).story,/^Redline says Rule 12/);assert.match(words(525).story,/^Redline’s ears/);
for(const n of [2,9,30,31,99,1000,3000,3001,9999,10001,54321]){const w=words(n,400),all=placeMark(at(n),400,draw);assert(w.story.length>20&&w.story.length<170,n+' '+w.story);assert(!/undefined|NaN|null|\bdays?\b.*away|miss/i.test(w.next+all.replace(w.story,'')),n);assert.match(placeSays(at(n),400),/^Your place is kept\./)}
// A side stop that is waiting goes first, as Play says too.
{const s=at(246);delete s.stamps[24];s.path={from:1,skip:0,world:24};assert.equal(placeWords(s,9).next,'Next: the bonus case. Then level 246.');assert.equal(placeWords(s,9).warm,0)}

// Warm up: after a week, before a boss or a tough one, with the newest plain level behind it.
const tough=[...Array(900)].map((_,i)=>i+100).find(n=>toughKind(n)&&n%10);
assert.equal(words(250,3).warm,0);assert(words(250,7).warm>0);assert(words(tough,7).warm>0);assert.equal(words(245,30).warm,0);
for(const n of [10,250,tough,3000,10000]){const w=warmUp(at(n));assert(w<n&&w%10&&!toughKind(w),n+' '+w)}
assert.equal(warmUp(at(1)),0);assert(placeMark(at(250),8,draw).includes('data-action="map-level"'));

// The line to leave on. Every review has one, it is near, and it gives nothing away.
const reviews=SCENES.filter(x=>x.act<4);assert.deepEqual(reviews.map(x=>x.level),Object.keys(TEASERS).map(Number).sort((a,b)=>a-b));
for(const x of reviews){const t=TEASERS[x.level];assert(/[.]$/.test(t)&&t.length<62&&!t.includes(x.recap),x.level+t);assert.equal(nextLine(at(x.level)).startsWith('Next: '+t),true)}
assert.equal(nextLine(at(26)),'Next: Redline has taped up the professor. 4 levels to go.');assert.match(nextLine(at(29)),/ 1 level to go\.$/);assert.match(nextLine(at(30)),/That’s your next level\.$/);
assert.match(nextLine(at(20)),/professor/);assert.equal(nextLine(at(19)),'Next: World 3, Night School. 2 levels to go.');assert.equal(nextLine(at(1)),'Next: World 2, Handle With Care. 10 levels to go.');
for(const n of [CAMPAIGN_LENGTH+1,CAMPAIGN_LENGTH+999,CAMPAIGN_LENGTH+9999])assert.match(nextLine(at(n)),/^Next: Endless volume [\d,]+\. \d+ levels? to go\.$/);
// Once a day.
{const w=world(),p=w.boot();assert(p.next(at(27)));assert(p.next(at(27)),'not seen yet');p.said();assert.equal(p.next(at(28)),'');w.day++;assert(w.boot().next(at(28)))}
const run={won:1,from:5,stars:3,coins:9,streak:0,was:0,chapter:0};assert(!recapSlip(run).includes('hm-next'));assert(recapSlip(run,'Next: soup.').includes('<p class="hm-next">Next: soup.</p>'));

// One prompt above Play: a Payday left half way, then the bookmark, then everything else.
{const s=at(245),mark=placeMark(s,9,draw),html=homeView(s,draw,{clock:'<button>clock</button>',mark});assert(html.includes('bm-title'));assert(!/hm-due|clock<\/button>/.test(html));
 delete s.extras.read[1];assert(homeView(s,draw).includes('data-due="mail"'));assert(!homeView(s,draw,{mark}).includes('hm-due'));delete s.paydays[-1];
 s.payday={payday:-1,status:'playing',turn:2,loot:5};const half=homeView(s,draw,{mark});assert(half.includes('Half played')&&!half.includes('bm-title'));
 assert((html.match(/class="hm-play"/g)||[]).length===1)}

// Safari: from the second day, twice at most, a week apart, and never on top of a bookmark.
{const w=world();let p=w.boot();assert(!p.mayAsk());w.day++;p=w.boot();assert(p.mayAsk());p.asked();assert(!p.mayAsk());w.day++;p=w.boot();assert(!p.mayAsk());w.day+=7;p=w.boot();assert(p.away&&!p.mayAsk());p.done();assert(p.mayAsk());p.asked();w.day+=90;p=w.boot();p.done();assert(!p.mayAsk())}
// Somebody who said no to the old card hears it once more, a week later.
{const w=world(memory(),true);let p=w.boot();w.day++;p=w.boot();assert(!p.mayAsk());w.day+=2;p=w.boot();w.day+=2;p=w.boot();w.day+=2;p=w.boot();assert(p.mayAsk());p.asked();w.day+=2;w.boot();assert(!p.mayAsk())}
// A clock set back does not buy another question.
{const w=world();w.boot();w.day++;let p=w.boot();p.asked();w.day+=8;p=w.boot();p.done();p.asked();w.day-=50;p=w.boot();w.day++;p=w.boot();assert(!p.mayAsk())}
const ua='Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ';
assert.match(askCard(at(24),ua+'Version/26.0 Mobile/15E148 Safari/604.1'),/<p>Safari can clear this game/);assert.match(askCard(at(24),ua+'CriOS/140.0 Mobile/15E148 Safari/604.1'),/<p>This browser can clear/);assert.match(askCard(at(24),ua+'Mobile/15E148'),/<p>This browser/);
// Who counts as an iPhone or iPad browser tab.
{const tab=async(ua,extra={})=>{globalThis.window={navigator:{userAgent:ua,...extra},matchMedia:()=>({matches:!!extra.app})};const m=await import('./dist/install.mjs?'+Math.random()),r=m.iosTab();delete globalThis.window;return r};
 assert.equal(await tab(ua+'Safari/604.1'),true);assert.equal(await tab(ua+'Safari/604.1',{standalone:true}),false);assert.equal(await tab(ua+'Safari/604.1',{app:true}),false);assert.equal(await tab('Mozilla/5.0 (Linux; Android 16) Chrome/140 Mobile Safari/537.36'),false);assert.equal(await tab('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/26.0 Safari/605.1.15',{maxTouchPoints:5}),true);assert.equal(await tab('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/26.0 Safari/605.1.15',{maxTouchPoints:0}),false)}

// Shared links: a current title and a picture at a full address, outside the offline download.
{const html=readFileSync('dist/index.html','utf8'),meta=k=>html.match(new RegExp('<meta (?:property|name)="'+k+'" content="([^"]+)"'))?.[1],sw=readFileSync('dist/sw.js','utf8');
 assert.match(html,/<title>Dept\. of Matching Things<\/title>/);assert(!/[\d,]+ levels/.test(meta('description')));assert.equal(meta('og:description'),meta('description'));assert.equal(meta('twitter:card'),'summary_large_image');
 const pic=meta('og:image'),home='https://nullableninja.github.io/DOMT/';assert.equal(pic,meta('twitter:image'));assert(pic.startsWith(home));const bytes=readFileSync('dist/'+pic.slice(home.length));assert(bytes.length<200000,'under 200 KB');assert.equal(bytes.readUInt16BE(0),0xffd8);
 let i=2;while(![0xc0,0xc2].includes(bytes[i+1]))i+=2+bytes.readUInt16BE(i+2);assert.deepEqual([bytes.readUInt16BE(i+7),bytes.readUInt16BE(i+5)],[1200,630]);
 assert(!sw.includes('link-card')&&!readFileSync('dist/download.mjs','utf8').includes('link-card'));assert(sw.includes('"bookmark.mjs"')&&sw.includes('"teasers.mjs"'))}
// Five days away or more: one hello from whoever is on duty. It may name one new thing that matters in play.
{const s=at(41);s.equipped=0;s.seen={marks:true};
 assert.equal(GREET,5);for(const d of [3,4]){assert.equal(placeWords(s,d).hello,'');assert(!placeSays(s,d).includes('Welcome back'))}
 for(const d of [5,6,30,400])for(const n of [2,9,12,41,147,300,1500]){const x=at(n);x.seen={marks:true};const w=placeWords(x,d),text=placeMark(x,d,draw)+placeSays(x,d);
  assert(w.hello&&!w.fresh);assert.equal(text.split('Welcome back!').length,3);assert.doesNotMatch(w.hello,/day|miss|finally|coin|reward|gift|hurry/i);assert(text.includes(w.story))}
 delete s.seen.marks;const w=placeWords(s,8);assert.match(w.fresh,/^Bosses show where they strike/);assert.match(placeMark(s,8,draw),/<b>New:<\/b> Bosses/);assert.equal(placeMark(s,8,draw).split('New:').length,2);
 const early=at(8);early.seen={};assert.equal(newsFor(early),'','nobody hears about bosses before one');
 const mate=at(147);mate.equipped=1;assert.equal(placeWords(mate,8).who,1)}
// A player from before the note existed: the punch clock knows the last day. Only on the very first start, and never a guess.
{const s=at(41),d=Math.round(Date.UTC(2026,11,20)/864e5);s.events={cards:{[2026*12+11]:{d:1<<19|1<<3,p:0},[2026*12+10]:{d:1<<29,p:0}}};assert.equal(lastStamp(s),d);s.events.cards={};assert.equal(lastStamp(s),0);
 for(const [gap,shows] of [[0,0],[2,0],[3,3],[8,8]]){const w=world();const p=w.boot();p.since(20000-gap);assert.equal(p.away,shows);p.since(1);assert.equal(p.away,shows);const q=w.boot();q.since(1);assert.equal(q.away,shows,'a later start changes nothing')}
 const w=world(),p=w.boot();p.since(0);assert.equal(p.away,0)}
console.log('Kept place, line to leave on, warm-up, Safari note and link preview passed.');
