// The Case of the Week's items are marks only. Each level here is dealt twice and played
// twice by the tuning player, once with items and once without. Every board, goal, hint,
// score and random number has to agree. Then: what it pays, when, and only once.
// node caseweek-test.mjs [step] widens the sample.
import assert from 'node:assert/strict';
import {makeLevel,move,legalMoves,ideas,finale,CAMPAIGN_LENGTH,shuffleBoard,canShuffle,bookFolds} from './dist/engine.mjs';
import {markItems,collectItems,caseReceipt,caseView,prepCase,caseNews,caseNewsSeen,validCase,keepsCase,nextRose,hasRose,isTough,worth,storyAt,isRerun,thisWeek,ITEMS,STEPS,LAST,ROSE_COINS} from './dist/caseweek.mjs';
import {STORIES,lineOf} from './dist/caseweek-story.mjs';
import {ITEM_IDS,caseCard,caseLine,caseNote,caseCounter,caseNewsCard} from './dist/caseweek-ui.mjs';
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
const bare=s=>JSON.stringify(s,(k,v)=>['clue','clues','clueCount','coin','coins','purse'].includes(k)?undefined:v);

// Same board, same game.
{const s=save(3000);let games=0,moves=0,found=0,levels=0;
 for(let level=1;level<=CAMPAIGN_LENGTH;level+=step){
  let plain=makeLevel(level),b=makeLevel(level);
  const n=markItems(s,b,DAY);assert.ok(n>=1&&n<=ITEMS,level+' has '+n);assert.equal(markItems(s,b,DAY),0);assert.equal(bare(b),bare(plain));
  const one=policy(level*7),two=policy(level*7);
  if(!b.opening&&canShuffle(b)){const x=shuffleBoard(b),y=shuffleBoard(plain);assert.equal(bare(x.state),bare(y.state));assert.equal(x.state.tiles.filter(t=>t?.clue).length,n)}
  while(b.status==='playing'){
   if(moves%5===0){assert.deepEqual(ideas(b),ideas(plain));assert.deepEqual(legalMoves(b),legalMoves(plain));assert.deepEqual(bookFolds(b),bookFolds(plain))}
   const x=one.choose(b),y=two.choose(plain);assert.deepEqual(x,y);
   const r=move(b,x.a,x.b,{measure:true}),q=move(plain,y.a,y.b,{measure:true});
   if(b.concept){afterConceptMove(b,r.state,r.frames);afterConceptMove(plain,q.state,q.frames)}
   assert.equal(bare(r.state),bare(q.state),'level '+level);assert.equal(bare(r.frames),bare(q.frames));
   collectItems(s,r.state,r.frames,DAY);assert.ok((r.state.clues||0)+r.state.tiles.filter(t=>t?.clue).length<=n);
   b=r.state;plain=q.state;moves++;
  }
  const show=finale(b),other=finale(plain);
  if(show){assert.equal(show.score,other.score);assert.equal(bare(show.state),bare(other.state));collectItems(s,b,show.frames,DAY)}
  games++;found+=(b.clues||0)*worth(b);
  // Start the next one with an unfinished week, so the whole sample gets items.
  s.benefits.case.weeks={};
 }
 const mean=found/games;levels=LAST/mean;
 console.log(games+' games and '+moves+' moves identical with and without items. '+mean.toFixed(2)+' items a level, so the whole story takes about '+Math.ceil(levels)+' levels.');
 assert.ok(levels>=8&&levels<=15);
}
// Never on a coin, foil, power or parcel, and never on a second mark of their own.
// Every fourth level has Golden Paper and coins. That is enough marks, so the items wait. See marks-test.mjs.
const metMarks={'mark-gold':true,'mark-coin':true,'mark-item':true};
for(const level of [40,64,128,500]){const s=save(level,{seen:{...metMarks}}),b=makeLevel(level);prepBoard(s,b);openCase(s,b);assert.ok(!b.tiles.some(t=>t?.clue))}
for(const level of [29,41,65,129,501,1501,2501,3101]){const s=save(level,{seen:{...metMarks}}),b=makeLevel(level);prepBoard(s,b);openCase(s,b);
 assert.equal(b.tiles.filter(t=>t?.clue).length,ITEMS);assert.ok(!b.tiles.some(t=>t?.clue&&(t.coin||t.gilded||t.p||t.cargo)));
 // Gold found during play keeps off the marked pieces too.
 for(let k=0;k<400;k++){b.rng=(b.rng+0x9e3779b1)>>>0;b.turn=1;collectBenefits(s,b,[{kind:'clear',indices:[]}])}
 assert.ok(!b.tiles.some(t=>t?.clue&&t.gilded));
}
// Journey and replays carry items. Practice, the Daily and levels before the case opens do not.
{const s=save(61,{seen:{...metMarks}});
 for(const [mode,level,n] of [['journey',61,ITEMS],['replay',12,ITEMS],['trial',60,0],['challenge',20,0]]){s.mode=mode;const b=makeLevel(level);openCase(s,b);assert.equal(b.tiles.filter(t=>t?.clue).length,n,mode)}
 const early=save(20,{schedule:{open:{shuffle:3,tools:9,staff:16}}});early.mode='journey';const b=makeLevel(20);openCase(early,b);assert.ok(!b.tiles.some(t=>t?.clue));assert.ok(!caseNews(early));
}
const hit=(s,b,n,day=DAY)=>collectItems(s,b,[{kind:'clear',clues:Array(n).fill(1)}],day);
const wealth=s=>[s.coins,s.boosts.cut,s.boosts.cross];
// Six steps, each paid once, as soon as it is reached. Losing keeps everything.
{const s=save(200,{coins:0});caseNewsSeen(s);const b={level:132,status:'playing'};assert.ok(!isTough(132));
 const paid=[];for(let k=0;k<LAST;k++){const got=hit(s,b,1);if(got.length)paid.push(caseView(s,DAY).n)}
 assert.deepEqual(paid,STEPS.map(x=>x[0]));assert.deepEqual(wealth(s),[65,1,1]);
 assert.equal(caseView(s,DAY).rose,WEEK%6);assert.ok(hasDie(s.benefits,WEEK%6));assert.equal(s.benefits.pin,WEEK%6);assert.ok(validBenefits(s));
 assert.deepEqual(hit(s,b,3),[]);assert.deepEqual(wealth(s),[65,1,1]);
 const next=makeLevel(200);assert.equal(markItems(s,next,DAY),0);assert.equal(markItems(s,next,DAY+7),ITEMS);
}
// Tough levels count double. Practice counts nothing.
{assert.ok(isTough(129)&&isTough(126)&&!isTough(127)&&!isTough(130)&&!isTough(39)&&isTough(1129)&&isTough(2035)&&isTough(3029)&&!isTough(10029)&&!isTough(99999));
 const s=save(200),b={level:129};hit(s,b,2);assert.equal(caseView(s,DAY).n,4);assert.equal(caseReceipt(s,b,DAY).found,4);assert.match(caseLine(s,{level:129}),/^$/);
 s.mode='trial';hit(s,{level:129},2);assert.equal(caseView(s,DAY).n,4);
}
// With all six rosettes the last step pays coins. Otherwise always a missing one.
{const s=save(200,{coins:0});for(let w=0;w<6;w++){const day=DAY+7*w;const gift=nextRose(s.benefits,WEEK+w);assert.ok(gift>=0&&!hasRose(s.benefits,gift));hit(s,{level:132},LAST,day);assert.equal(caseView(s,day).rose,gift);assert.ok(validBenefits(s))}
 const before=s.coins;hit(s,{level:132},LAST,DAY+42);assert.equal(s.coins-before,65+ROSE_COINS);assert.equal(caseView(s,DAY+42).rose,undefined);assert.ok(validBenefits(s));
}
// Anything a closed week still owes is paid at the next start, once, whatever the clock does.
{const s=save(200,{coins:0});s.benefits.case.weeks[WEEK]={n:14,p:0};
 prepCase(s,cycle(),DAY);assert.deepEqual(wealth(s),[0,0,0]);prepCase(s,cycle(),DAY+7);assert.deepEqual(wealth(s),[35,1,0]);
 for(const d of [DAY,DAY+7,DAY+400,DAY-30,DAY+7])prepCase(s,cycle(),d);assert.deepEqual(wealth(s),[35,1,0]);
}
// The Shredder retires: a shelf that was started is paid in full, once. Old rosettes stay.
for(const [n,coins,cut,rose] of [[0,0,0,false],[1,15,1,true],[5,0,1,true],[13,0,0,true],[24,0,0,true],[60,0,0,true]]){
 const old={gold:[1,0,0,0,0,0],shreds:{[cycle()-4]:30,...(n?{[cycle()]:n}:{})},pin:null,help:{level:0,losses:0,enabled:true,used:0}},before=clone(old);
 const s=save(140,{coins:0,benefits:old});assert.deepEqual(wealth(s),[coins,cut,0],'shelf at '+n);
 assert.equal(hasDie(s.benefits,cycle()%6),rose);assert.ok(hasDie(s.benefits,(cycle()-4)%6));assert.ok(validBenefits(s)&&keepsBenefits({benefits:{...before,staff:s.benefits.staff}},s));
 assert.ok(caseNews(s));assert.equal(/paid what it owed/.test(caseNewsCard(s,'')),n>0&&n<24);
 const again=clone(s);prepBenefits(again);assert.deepEqual(wealth(again),wealth(s));caseNewsSeen(again);prepBenefits(again);assert.ok(!caseNews(again));
}
// A new player meets it as a normal introduction at level 29, without the Shredder's news.
{const s=save(1);assert.ok(!caseNews(s));s.highest=29;s.schedule.open={shuffle:3,tools:9,staff:16,payday:23,card:13};s.journey=null;
 assert.equal(dueIntro({...s,highest:37})?.id,'shredder');s.highest=37;introduce(s,'shredder');assert.ok(!caseNews(s));assert.equal(markItems(s,makeLevel(37),DAY),ITEMS);
}
// Bad records are refused, and a cloud copy may never take anything away.
{const s=save(200);hit(s,{level:132},9);const good=s.benefits;
 for(const f of [c=>c.roses=64,c=>c.roses=-1,c=>c.news=9,c=>c.html='<b>',c=>c.weeks.x={n:1,p:0},c=>c.weeks[WEEK].p=5,c=>c.weeks[WEEK].n=-1,c=>c.weeks[WEEK].n=1.5,c=>c.weeks[WEEK].r=2,c=>c.weeks=[],c=>delete c.weeks])
  {const b=clone(good);f(b.case);assert.ok(!validCase(b),f.toString())}
 assert.ok(keepsCase(good,good)&&keepsCase({},good)&&!keepsCase(good,{}));
 for(const f of [c=>c.weeks[WEEK].n--,c=>c.weeks[WEEK].p--,c=>c.weeks={}]){const b=clone(good);f(b.case);assert.ok(!keepsCase(good,b))}
}
// Items travel with a saved board. Bad ones are refused.
{const s=save(133,{seen:{...metMarks}});s.journey=makeLevel(133);s.journey.partner=0;s.journey.charge=s.journey.uses=0;prepBoard(s,s.journey);openCase(s,s.journey);delete s.journey.tiles.find(t=>t?.clue).clue;s.journey.clues=1;
 const raw=encodeSave(s),back=await readSave(new Blob([raw]));assert.equal(back.journey.clues,1);assert.equal(back.journey.tiles.filter(t=>t?.clue).length,ITEMS-1);
 for(const spoil of [f=>f.journey.clues=ITEMS+1,f=>f.journey.clues=0,f=>f.journey.tiles.find(t=>t&&!t.clue).clue=true,f=>f.journey.tiles.find(t=>t?.clue).clue='x',f=>f.benefits.case.weeks.evil={n:1,p:1}]){const f=JSON.parse(raw);spoil(f);await assert.rejects(readSave(new Blob([JSON.stringify(f)])))}
}
// Twenty-four stories, ISO weeks, reruns after that.
{const N=STORIES.length;assert.equal(N,24);assert.equal(new Set(STORIES.map(x=>x.id)).size,N);assert.equal(new Set(STORIES.map(x=>x.title)).size,N);assert.equal(STORIES.slice(0,12).map(x=>x.id).join(),'clip,milk,note,mug,candle,sock,band,key,cookie,leaf,button,bell','the first twelve keep their weeks');
 assert.equal(storyAt(thisWeek(at(2026,12,30))).id,'bell','the week before the first keeps its story too');assert.deepEqual([...ITEM_IDS].sort(),STORIES.map(x=>x.id).sort());
 const monday=at(2027,1,4);for(let w=0;w<55;w++){const ids=new Set(Array.from({length:7},(_,d)=>storyAt(thisWeek(monday+w*7+d)).id));assert.equal(ids.size,1);assert.equal([...ids][0],STORIES[w%N].id);assert.equal(isRerun(thisWeek(monday+w*7)),w>=N)}
 assert.ok(storyAt(thisWeek(at(2026,3,3))));
 for(const x of STORIES){assert.equal(x.lines.length,STEPS.length);for(const [i,l] of x.lines.entries()){assert.ok(l.length<=92,l);assert.ok(lineOf(x,i).text)}assert.match(x.lines.join(),/R:.*P:/s);assert.ok(!/[<>—]/.test(JSON.stringify(x)),x.id)}
}
// What a player sees: nothing until something is found, then one line.
{const s=save(150,{seen:{...metMarks}}),real=thisWeek(),b=makeLevel(147);s.stars={};openCase(s,b);
 assert.match(caseNote(s,b),/Case of the Week/);assert.match(caseCounter(s,b),/ hidden/);assert.equal(caseLine(s,b),'');
 b.clues=2;s.benefits.case.weeks[real]={n:2,p:0};assert.equal(caseNote(s,b),'');assert.doesNotMatch(caseCounter(s,b),/ hidden/);assert.match(caseLine(s,b),/\+2 .*1 more for the next prize/);
 s.benefits.case.weeks[real]={n:4,p:1};assert.match(caseLine(s,b),/told.*\+15 coins/);
 const draw=i=>'['+i+']';for(const [n,p] of [[0,0],[4,1],[26,5],[31,6]]){s.benefits.case.weeks[real]={n,p};const h=caseCard(s,draw,thisWeek()*7+2);assert.equal((h.match(/cw-say/g)||[]).length,p);assert.ok(!/undefined|NaN/.test(h));assert.equal(/Case closed/.test(h),p===6)}
 // One headline, with today below it. One closed feature at most is announced.
 const page=eventsPage(s,draw);assert.ok(page.indexOf('data-event="case"')<page.indexOf('id="ev-today"'));assert.doesNotMatch(page,/<details class="cw-extras|[Cc]ontest/);assert.ok((page.match(/ev-item later/g)||[]).length<=1);assert.ok((page.match(/ev-go red/g)||[]).length<=1);
 s.schedule.open={shuffle:3,tools:9,staff:16,payday:23,shredder:29};s.highest=40;const small=eventsPage(s,draw);assert.doesNotMatch(small,/ev-jump|ev-week|ev-month/);assert.match(small,/Today’s goals/);
}
console.log('Six steps paid once, doubles on tough levels, Shredder progress paid out, 24 stories, hostile saves refused.');
