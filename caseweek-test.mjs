// The Case of the Week only counts what a move did. Each level here is played twice by the tuning
// player, once counted and once not. Every board, goal, hint, score and random number has to
// agree. Then: what the ladder pays, when, and only once. Old weeks and boards are carried over.
// node caseweek-test.mjs [step] widens the sample.
import assert from 'node:assert/strict';
import {makeLevel,move,legalMoves,ideas,finale,CAMPAIGN_LENGTH,shuffleBoard,canShuffle,bookFolds} from './dist/engine.mjs';
import {SOURCES,RANKS,TOP,LAST_RANK,rankPrize,needOf,ranksAt,sourceOf,spotsIn,keepId,extraGems,fromOld,STORY_RANK,GOLD_RANK,KEEP_RANK,KEEP_COINS,ROSE_COINS,EARLY_COINS,canFind} from './dist/caseladder.mjs';
import {shapeKeep} from './dist/caseshape.mjs';
import {earned,keepsGems} from './dist/gems.mjs';
import {pagesFound} from './dist/pages.mjs';
import {TREASURES} from './dist/catalog.mjs';
import {buy,onSale} from './dist/spend.mjs';
import {collectItems,caseReceipt,caseView,prepCase,caseNews,caseNewsSeen,validCase,keepsCase,nextRose,hasRose,isTough,worth,storyAt,isRerun,thisWeek,storyOf,lastWeek,STEPS,LAST} from './dist/caseweek.mjs';
import {STORIES,lineOf} from './dist/caseweek-story.mjs';
import {ITEM_IDS,caseCard,caseLine,caseNote,caseCounter,caseNewsCard,weekBar,caseWin,pageTold} from './dist/caseweek-ui.mjs';
import {eventsPage} from './dist/events-ui.mjs';
import {prepBenefits,openCase,collectBenefits,validBenefits,keepsBenefits,hasDie,cycle} from './dist/benefits.mjs';
import {init,prepBoard,finishBoard,today} from './dist/progress.mjs';
import {prepSchedule,introduce,dueIntro} from './dist/schedule.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepEvents} from './dist/events.mjs';
import {afterConceptMove} from './dist/futures.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {policy} from './play-policy.mjs';
const clone=x=>JSON.parse(JSON.stringify(x)),step=+process.argv[2]||41;
const at=(y,m,d)=>Date.UTC(y,m-1,d)/86400000,DAY=at(2027,1,6),WEEK=thisWeek(DAY);
const save=(level,x={})=>{const s={coins:100,highest:level,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0},settings:{theme:'dark',music:true,sound:true,motion:true,musicVolume:40,soundVolume:72,muted:false},mode:'journey',journey:null,trial:null,seen:{},...x};init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepEvents(s,DAY);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};return s};
const bare=s=>JSON.stringify(s,(k,v)=>['clues','items','itemCount'].includes(k)?undefined:v);

// Same board, same game, and no source is ever dry for a whole week.
{const s=save(3000);let games=0,moves=0;const sum=SOURCES.map(()=>0);
 for(let level=1;level<=CAMPAIGN_LENGTH;level+=step){
  let plain=makeLevel(level),b=makeLevel(level);
  const one=policy(level*7),two=policy(level*7);
  while(b.status==='playing'){
   if(moves%5===0){assert.deepEqual(ideas(b),ideas(plain));assert.deepEqual(legalMoves(b),legalMoves(plain));assert.deepEqual(bookFolds(b),bookFolds(plain))}
   const x=one.choose(b),y=two.choose(plain);assert.deepEqual(x,y);
   const before=b.tiles,r=move(b,x.a,x.b),q=move(plain,y.a,y.b);
   if(b.concept){afterConceptMove(b,r.state,r.frames);afterConceptMove(plain,q.state,q.frames)}
   SOURCES.forEach((_,t)=>{let tiles=before;for(const f of r.frames){const spots=spotsIn(t,tiles,f);assert.ok(spots.every(i=>i>=0&&i<b.tiles.length));sum[t]+=spots.length;tiles=f.state?.tiles||tiles}});
   collectItems(s,before,r.state,r.frames,DAY);
   assert.equal(bare(r.state),bare(q.state),'level '+level);assert.equal(bare(r.frames),bare(q.frames));
   b=r.state;plain=q.state;moves++;
  }
  const show=finale(b),other=finale(plain);
  if(show){assert.equal(show.score,other.score);collectItems(s,b.tiles,b,show.frames,DAY);assert.equal(bare(show.state),bare(other.state))}
  games++;s.benefits.case.weeks={};
 }
 console.log(games+' games and '+moves+' moves identical with and without the count. Found a level: '+SOURCES.map((x,t)=>x.id+' '+(sum[t]/games).toFixed(1)).join(', '));
 assert.ok(sum.every(n=>n/games>=1));
}
// The ladder itself: it always climbs, no rank is more than about a sixth of it, and each big
// rank is followed by an easier one. Every source asks for the same number of levels.
SOURCES.forEach((x,t)=>{const need=RANKS.map((_,i)=>needOf(t,i+1));
 need.forEach((n,i)=>{assert.ok(Number.isInteger(n)&&n>(need[i-1]||0));assert.ok(n-(need[i-1]||0)<=need.at(-1)*.185,x.id+' rank '+(i+1));assert.equal(ranksAt(t,n),i+1);assert.equal(ranksAt(t,n-1),i)});
 assert.ok(Math.abs(need.at(-1)/x.rate-RANKS.at(-1)[0])<=RANKS.at(-1)[0]*.06,x.id);
});
assert.equal(RANKS[4][1].gems+RANKS[STORY_RANK-1][1].gems,10,'the promised weekly gems');
for(let w=0;w<STORIES.length*2;w++)assert.notEqual(sourceOf(storyAt(2900+w)),sourceOf(storyAt(2901+w)),'two weeks running count different things');
// What each source counts.
{const T=id=>SOURCES.findIndex(x=>x.id===id),tiles=[{c:0},{c:1},{c:0,p:'row'},{c:-1,p:'prism'},null,{c:3}],f={kind:'clear',indices:[0,1,2,3,4,5],created:[0,1,5],removedObstacles:[4,5],state:{tiles:[{c:0,p:'col'},{c:0,p:'plane'},null,null,null,{c:0,p:'bomb'}]}};
 const see=id=>spotsIn(T(id),tiles,f).join();
 assert.deepEqual(['fire','water','leaf','moon','rocket','plane','popper','fired','broken'].map(see),['0,2','1','5','','0','1','5','2,3','4,5']);
 assert.deepEqual(spotsIn(0,tiles,{kind:'fall',indices:[0]}),[]);}
// Journey and replays count. Practice, other modes and levels before the case opens do not.
const weekT=day=>sourceOf(storyAt(thisWeek(day)));
const frames=(t,n)=>{const x=SOURCES[t],all=Array.from({length:n},(_,i)=>i);return {tiles:all.map(()=>({c:x.c??0,...(x.fired?{p:'row'}:{})})),list:[{kind:'clear',indices:all,created:all,removedObstacles:all,state:{tiles:all.map(()=>({c:0,p:x.made?.[0]||'row'}))}}]}};
const hit=(s,b,n,day=DAY)=>{const f=frames(weekT(day),n);return collectItems(s,f.tiles,b,f.list,day)};
{const s=save(60);for(const [mode,n] of [['journey',3],['replay',3],['trial',0],['challenge',0]]){s.mode=mode;s.benefits.case.weeks={};const b={level:61};hit(s,b,3);assert.equal(caseView(s,DAY).n,n,mode);assert.equal(b.clues||0,n)}
 s.mode='journey';hit(s,{level:61,custom:{}},3);assert.deepEqual(s.benefits.case.weeks,{});
 const early=save(20,{schedule:{open:{shuffle:3,tools:9,staff:16}}});early.mode='journey';hit(early,{level:20},3);assert.deepEqual(early.benefits.case.weeks,{});assert.ok(!caseNews(early));
}
// Every rank is paid once, the moment it is reached. The numbers here are the whole ladder.
const T=weekT(DAY),top=needOf(T,TOP),tools=s=>[s.boosts.cut,s.boosts.cross,s.boosts.prism];
const KEEP=gold=>shapeKeep(WEEK,gold)||keepId(T,gold);
const wealth=s=>[s.coins,s.boosts.cut,s.boosts.cross];
const COINS=RANKS.reduce((n,[,p])=>n+(p.coins||0),0),GEMS=RANKS.reduce((n,[,p])=>n+(p.gems||0),0);
for(const chunk of [1,7,top-1]){const s=save(200,{coins:0});s.schedule={open:{...s.schedule?.open,shredder:0,pets:0}};caseNewsSeen(s);const b={level:132},was=earned(s),paid=[];assert.ok(!isTough(132));
 for(let k=0,n;k<top;k+=n){n=Math.min(chunk,top-k);for(const p of hit(s,b,n))paid.push(p.rank)}
 assert.deepEqual(paid,RANKS.map((_,i)=>i+1));assert.equal(s.coins,COINS);assert.deepEqual(tools(s),[1,1,1]);assert.equal(earned(s)-was,GEMS);
 assert.deepEqual(Object.keys(s.rewards.treasures),[KEEP(false),KEEP(true)]);assert.equal(s.rewards.treasure,KEEP(false));
 const v=caseView(s,DAY);assert.equal(v.q,TOP);assert.equal(v.rose,WEEK%6);assert.ok(hasDie(s.benefits,WEEK%6));assert.equal(s.benefits.pin,WEEK%6);assert.ok(validBenefits(s));
 // After rank 24 every eight boards pay coins, and nothing else, as long as no row of wins helps.
 const now=caseView(s,DAY);assert.equal(now.prize.coins,rankPrize(25).coins);const before=s.coins;assert.equal(hit(s,b,2*8*SOURCES[T].rate).length,2);assert.equal(s.coins-before,rankPrize(25).coins+rankPrize(26).coins);assert.ok(s.coins-before>=120);assert.equal(earned(s)-was,GEMS);assert.ok(validBenefits(s));
 const coins=s.coins;
 // A second top week pays coins for what is already owned, and a new rosette.
 const again=DAY+7*120;hit(s,{level:132},top,again);assert.equal(s.coins-coins,COINS+2*KEEP_COINS);assert.ok(validBenefits(s));
}
// Before the pets are met a gem rank pays coins as well.
{const s=save(200,{coins:0});delete s.schedule;s.schedule={open:{shuffle:3,tools:9,staff:16,shredder:29}};s.highest=60;hit(s,{level:132},needOf(T,5));assert.equal(s.coins,120+EARLY_COINS)}
// Rosettes: always a missing one, and coins once all six are owned.
{const s=save(200,{coins:0}),need=day=>needOf(weekT(day),14);for(let w=0;w<6;w++){const day=DAY+7*w,gift=nextRose(s.benefits,WEEK+w);assert.ok(gift>=0&&!hasRose(s.benefits,gift));hit(s,{level:132},need(day),day);assert.equal(caseView(s,day).rose,gift)}
 const d=DAY+42;hit(s,{level:132},needOf(weekT(d),13),d);const c=s.coins;hit(s,{level:132},need(d),d);assert.ok(s.coins-c>=ROSE_COINS);assert.equal(caseView(s,d).rose,undefined);assert.ok(validBenefits(s));
}
// Keepsakes are never sold.
{const s=save(200,{coins:1e6});for(const x of TREASURES.filter(x=>x.won)){assert.ok(!onSale(x,new Date(2030,5,1)));assert.ok(!buy(s,'treasure',x.id));}assert.equal(TREASURES.filter(x=>x.won&&!x.id.startsWith("s-")&&!x.id.startsWith("c-")).length,26)}
// Tough levels count double. Practice counts nothing.
{assert.ok(isTough(129)&&isTough(126)&&!isTough(127)&&!isTough(130)&&!isTough(39)&&isTough(1129)&&isTough(2026)&&isTough(3029)&&!isTough(10029)&&!isTough(99999));
 const s=save(200),b={level:129};hit(s,b,2);assert.equal(caseView(s,DAY).n,4);assert.equal(caseReceipt(s,b,DAY).found,4);assert.equal(caseLine(s,{level:129}),'');
}
// The result sheet: what this board added and every rank it passed.
// A board left open over Sunday night: last week's items are not called this week's.
{const s=save(200),b={level:132};hit(s,b,5);assert.equal(caseReceipt(s,b,DAY+7),null);hit(s,b,2,DAY+7);assert.equal(b.clues,2);assert.equal(caseReceipt(s,b,DAY+7).found,2);hit(s,b,1,DAY+7);assert.equal(b.clues,3);assert.equal(caseView(s,DAY+7).n,3)}
{const s=save(200),b={level:132};hit(s,b,needOf(T,1)-1);let r=caseReceipt(s,b,DAY);assert.deepEqual([r.before,r.ranks],[0,[]]);hit(s,b,needOf(T,3)-r.n);r=caseReceipt(s,b,DAY);assert.deepEqual(r.ranks,[1,2,3]);
 const c={level:133};hit(s,c,1);r=caseReceipt(s,c,DAY);assert.deepEqual([r.before,r.ranks],[needOf(T,3),[]]);assert.deepEqual(lastWeek(s,DAY+7),{story:storyAt(WEEK),q:3,n:r.n});assert.equal(lastWeek(s,DAY),null)}
// A week half way through on the old rules: same share, same pages, same gems, nothing paid twice
// or taken back. Every number of items, every story.
for(let w=0;w<STORIES.length;w++)for(let n=0;n<=35;n++){const week=WEEK+w,day=DAY+7*w,p=STEPS.filter(x=>x[0]<=n).length,t=sourceOf(storyAt(week)),s=save(200,{coins:0});
 s.benefits.case.weeks={[week]:{n,p,...(p===6?{r:0}:{})}};if(p===6)s.benefits.case.roses=1;const old=clone(s),coins=s.coins;prepCase(s,cycle(),day);
 const x=s.benefits.case.weeks[week];assert.equal(s.coins,coins);assert.deepEqual(tools(s),tools(old));assert.ok(validBenefits(s));assert.ok(keepsGems(old,s)&&keepsBenefits(old,s)&&keepsCase(old.benefits,s.benefits));
 assert.ok(x.q<=9);assert.equal(earned(s),earned(old),'n '+n);assert.ok(x.k<needOf(t,x.q+1)&&(!x.q||x.k>=needOf(t,x.q)));
 assert.ok(pagesFound(...storyOf(x))>=pagesFound(n,LAST),storyAt(week).id+' pages at '+n);
 const once=clone(s);prepCase(s,cycle(),day);assert.deepEqual(s,once);
 const q=x.q,got=hit(s,{level:132},needOf(t,TOP),day);assert.equal(got[0].rank,q+1);assert.ok(validBenefits(s));
}
// Older weeks stay as they are, and one that still owes something is paid once, whatever the clock does.
{const s=save(200,{coins:0});s.benefits.case.weeks={[WEEK-1]:{n:14,p:0}};prepCase(s,cycle(),DAY);assert.deepEqual([s.coins,...tools(s)],[35,1,0,0]);
 for(const d of [DAY,DAY+7,DAY+400,DAY-30,DAY+7])prepCase(s,cycle(),d);assert.deepEqual([s.coins,...tools(s)],[35,1,0,0]);assert.deepEqual(s.benefits.case.weeks[WEEK-1],{n:14,p:3})
}
// The stickers of older boards come off, and the board is otherwise the same.
{const s=save(132);s.journey=makeLevel(132);const plain=clone(s.journey);for(const i of [3,9,20])s.journey.tiles[i].clue=true;prepCase(s,cycle(),DAY);assert.deepEqual(s.journey,plain)}
// The Shredder retires: a shelf that was started is paid in full, once. Old rosettes stay.
for(const [n,coins,cut,rose] of [[0,0,0,false],[1,15,1,true],[5,0,1,true],[13,0,0,true],[24,0,0,true],[60,0,0,true]]){
 const old={gold:[1,0,0,0,0,0],shreds:{[cycle()-4]:30,...(n?{[cycle()]:n}:{})},pin:null,help:{level:0,losses:0,enabled:true,used:0}},before=clone(old);
 const s=save(140,{coins:0,benefits:old});assert.deepEqual(wealth(s),[coins,cut,0],'shelf at '+n);
 assert.equal(hasDie(s.benefits,cycle()%6),rose);assert.ok(hasDie(s.benefits,(cycle()-4)%6));assert.ok(validBenefits(s)&&keepsBenefits({benefits:{...before,staff:s.benefits.staff}},s));
 assert.ok(caseNews(s));assert.equal(/paid what it owed/.test(caseNewsCard(s,'')),n>0&&n<24);
 const again=clone(s);prepBenefits(again);assert.deepEqual(wealth(again),wealth(s));caseNewsSeen(again);prepBenefits(again);assert.ok(!caseNews(again));
}
// A new player meets it as a normal introduction at level 37, without the Shredder's news.
{const s=save(1);assert.ok(!caseNews(s));s.highest=36;s.schedule.open={shuffle:3,tools:9,staff:16,payday:23,card:13};s.journey=null;
 assert.equal(dueIntro({...s,highest:37})?.id,'shredder');s.highest=37;introduce(s,'shredder');assert.ok(!caseNews(s));s.mode='journey';hit(s,{level:37},2);assert.equal(caseView(s,DAY).n,2);
}
// Bad records are refused, and a cloud copy may never take anything away.
{const s=save(200);hit(s,{level:132},needOf(T,2)+1);const good=s.benefits;assert.ok(validCase(good));
 for(const f of [c=>c.roses=64,c=>c.roses=-1,c=>c.news=9,c=>c.html='<b>',c=>c.weeks.x={n:1,p:0},c=>c.weeks[WEEK].p=5,c=>c.weeks[WEEK].n=-1,c=>c.weeks[WEEK].k=1.5,c=>c.weeks[WEEK].q=1000,c=>c.weeks[WEEK].k=1,c=>c.weeks[WEEK].t=10,c=>delete c.weeks[WEEK].t,c=>delete c.weeks[WEEK].k,c=>delete c.weeks[WEEK].q,c=>c.weeks[WEEK].r=2,c=>c.weeks=[],c=>delete c.weeks])
  {const b=clone(good);f(b.case);assert.ok(!validCase(b),f.toString())}
 assert.ok(keepsCase(good,good)&&keepsCase({},good)&&!keepsCase(good,{}));
 for(const f of [c=>c.weeks[WEEK].k--,c=>c.weeks[WEEK].q--,c=>c.weeks={}]){const b=clone(good);f(b.case);assert.ok(!keepsCase(good,b))}
}
// The count travels with a saved board. Bad ones are refused. A file from before the ladder loads.
{const s=save(132);s.journey=makeLevel(132);s.journey.partner=0;s.journey.charge=s.journey.uses=0;prepBoard(s,s.journey);openCase(s,s.journey);s.journey.clues=240;hit(s,{level:132},needOf(T,KEEP_RANK));
 const raw=encodeSave(s),back=await readSave(new Blob([raw]));assert.equal(back.journey.clues,240);assert.deepEqual(back.rewards.treasures,{[KEEP(false)]:true});
 const old=JSON.parse(raw);old.journey.clues=1;old.journey.tiles.filter(t=>t&&!t.p&&!t.cargo).slice(0,2).forEach(t=>t.clue=true);old.benefits.case.weeks={[WEEK]:{n:9,p:2}};await readSave(new Blob([JSON.stringify(old)]));
 for(const spoil of [f=>f.journey.clues=0,f=>f.journey.clues=2e6,f=>f.journey.tiles.find(t=>t).clue='x',f=>f.benefits.case.weeks.evil={n:1,p:1},f=>f.rewards.treasures['k-evil']=true]){const f=JSON.parse(raw);spoil(f);await assert.rejects(readSave(new Blob([JSON.stringify(f)])))}
}
// Twenty-four stories, ISO weeks, reruns after that.
{const N=STORIES.length;assert.equal(N,24);assert.equal(new Set(STORIES.map(x=>x.id)).size,N);assert.equal(new Set(STORIES.map(x=>x.title)).size,N);assert.equal(STORIES.slice(0,12).map(x=>x.id).join(),'clip,milk,note,mug,candle,sock,band,key,cookie,leaf,button,bell','the first twelve keep their weeks');
 assert.equal(storyAt(thisWeek(at(2026,12,30))).id,'bell','the week before the first keeps its story too');assert.deepEqual([...ITEM_IDS].sort(),STORIES.map(x=>x.id).sort());
 const monday=at(2027,1,4);for(let w=0;w<55;w++){const ids=new Set(Array.from({length:7},(_,d)=>storyAt(thisWeek(monday+w*7+d)).id));assert.equal(ids.size,1);assert.equal([...ids][0],STORIES[w%N].id);assert.equal(isRerun(thisWeek(monday+w*7)),w>=N)}
 assert.ok(storyAt(thisWeek(at(2026,3,3))));
 for(const x of STORIES){assert.equal(x.lines.length,STEPS.length);for(const [i,l] of x.lines.entries()){assert.ok(l.length<=92,l);assert.ok(lineOf(x,i).text)}assert.match(x.lines.join(),/R:.*P:/s);assert.ok(!/[<>—]/.test(JSON.stringify(x)),x.id)}
}
// What a player sees: nothing until something is found, then one line.
{const s=save(150,{}),real=thisWeek(),b=makeLevel(147);s.stars={};openCase(s,b);
 assert.match(caseNote(s,b),/Case of the Week/);assert.match(caseCounter(s,b),/ hidden/);assert.equal(caseLine(s,b),'');
 const t=sourceOf(storyAt(real)),w=(k,q)=>({n:0,p:0,t,k,q}),draw=i=>'['+i+']';
 b.clues=2;s.benefits.case.weeks[real]=w(2,0);assert.equal(caseNote(s,b),'');assert.doesNotMatch(caseCounter(s,b),/ hidden/);assert.match(caseLine(s,b),/\+2 .*more for 30 coins/);
 b.clues=needOf(t,1);s.benefits.case.weeks[real]=w(needOf(t,1),1);assert.match(caseLine(s,b),/Rank 1!.*\+30 coins/);
 for(const q of [...Array(TOP+1).keys(),TOP+1,TOP+9,LAST_RANK,LAST_RANK+1,LAST_RANK+9]){s.benefits.case.weeks[real]=w(q?needOf(t,q):0,q);const h=caseCard(s,draw,thisWeek()*7+2);assert.ok(!/undefined|NaN/.test(h));assert.equal(/Case closed/.test(h),q>=STORY_RANK);assert.equal((h.match(/class="got/g)||[]).length,Math.min(q,LAST_RANK+1));assert.equal(/Every rank is yours/.test(h),q>=LAST_RANK);assert.ok(!/undefined|NaN/.test(caseLine(s,b)+weekBar(s)))}
 assert.ok(ITEM_IDS.length);
 // One headline, and the way to today below it. One closed feature at most is announced.
 const page=eventsPage(s,draw);assert.ok(page.indexOf('data-event="case"')<page.indexOf('class="ev-today"'));assert.doesNotMatch(page,/<details class="cw-extras|[Cc]ontest/);assert.ok((page.match(/ev-item later/g)||[]).length<=1);assert.ok((page.match(/ev-go red/g)||[]).length<=1);
 s.schedule.open={shuffle:3,tools:9,staff:16,payday:23,shredder:29};s.highest=40;const small=eventsPage(s,draw);assert.doesNotMatch(small,/ev-jump|ev-week|ev-month/);assert.match(small,/Today’s stamp, goals</);
}
// The note about the week waits for a board that has what the week asks for, whichever week it is.
{const bare=makeLevel(41),full=makeLevel(47);assert(!bare.obstacles.some(Boolean)&&full.obstacles.some(Boolean));
 for(let t=0;t<SOURCES.length;t++){
  const x=SOURCES[t];assert.equal(canFind(t,full),true,x.id);assert.equal(canFind(t,bare),!x.broken,x.id);
  if(x.c!==undefined)assert.equal(canFind(t,{...full,tiles:full.tiles.map(y=>y&&y.c===x.c?{...y,c:(x.c+1)%5}:y)}),false,x.id+' without its color');
  const s=save(60);s.mode='journey';s.benefits.case.weeks[thisWeek()]={n:0,p:0,t,k:0,q:0};
  assert.equal(!!caseNote(s,bare),!x.broken,x.id);assert.match(caseNote(s,full),new RegExp(x.do));assert.equal(caseNote(s,{...full,turn:1}),'')}
}
// A page on the win sheet says whose words it reads out, so the right face can stand beside them. News names the event.
{const s=save(60);s.mode='journey';let pages=0;const b={...makeLevel(47),clues:6},sunday=thisWeek()*7+2;
 for(let d=sunday;d<sunday+7;d++)for(let k=6;k<700;k++){s.benefits.case.weeks[thisWeek()]={n:0,p:0,t:9,k,q:ranksAt(9,k)};const v=caseReceipt(s,b,d);if(!v)continue;const w=caseWin(s,b,d),i=pageTold(s,b,d);
  assert.equal(w.who,i<0?'':lineOf(v.story,i).who);if(i>=0)pages++;if(i>=0||v.ranks.length)assert.match(w.html,/Case of the Week/)}
 assert(pages>0)}
console.log('Twenty-four ranks paid once, half-finished weeks carried over, doubles on tough levels, 24 stories, hostile saves refused.');
