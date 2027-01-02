// Rush Hour: where it stands, its board, its count, its prizes, its save, and what older boards keep.
import assert from 'node:assert/strict';
import {THEMES,PRIZES,TENTHS,CALM,MOVES,rushStage,rushHere,rushBoard,themeOf,isRush,clocked,cleared,stepsOf,stepsDone,bestOf,closeRush,fileRush,playRush,resultOf} from './dist/rush.mjs';
import {createRush,rushIntro,rushResult,rushClock} from './dist/rush-ui.mjs';
import {bonusBoard,CAMPAIGN_BONUSES} from './dist/bonus.mjs';
import {aheadFits} from './dist/pieces.mjs';
import {fileBonus,stampDetail,stampArt} from './dist/album.mjs';
import {findMatches,legalMoves,POWERS} from './dist/engine.mjs';
import {giftLevels,taughtBy,boardRules,AIR} from './dist/curriculum.mjs';
import {prepPath,nextStop,skipStop,stopsFor} from './dist/stops.mjs';
import {stopsHTML} from './dist/map.mjs';
import {stageOffer} from './dist/side-stage.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {init} from './dist/progress.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
const save=(level,x={})=>{const s={version:2,coins:300,highest:level,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0},
 settings:{theme:'dark',music:true,sound:true,motion:true,musicVolume:40,soundVolume:70},mode:'journey',journey:null,seen:{},certified:{},finds:{},records:{},stamps:{},schedule:{open:{}},path:{from:1,skip:0,world:Math.floor((level-1)/10)},...x};
 init(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepPath(s);return s};
const round=async s=>readSave(new Blob([encodeSave(s)]));
let seed=7;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const any=s=>{const m=legalMoves(s);return m[Math.floor(rand()*m.length)]};

// Every second ten from the fifth on. The first three bonus stages stay quiet.
assert.deepEqual([1,2,3,4,5,6,7,8].filter(rushStage),[4,6,8]);assert.ok(!rushStage(10000000)&&!rushStage(2)&&!rushHere(save(26),2));
// Every board is settled and uses only what its level has taught.
for(let n=4;n<=CAMPAIGN_BONUSES;n+=2)for(const clock of [true,false]){
 const b=rushBoard(n,{clock}),t=themeOf(n);assert.equal(findMatches(b).length,0);assert.ok(legalMoves(b,1).length);assert.ok(isRush(b));assert.equal(clocked(b),clock);assert.equal(b.moves,clock?TENTHS:MOVES);assert.equal(b.level,n*10);
 if(n*10+5<1000)for(const r of boardRules(b))assert.ok(taughtBy(n*10+5).includes(r)||r==='air'&&n*10>=AIR,n+' '+r);
 for(const p of t.falls){assert.ok(POWERS[p]);assert.ok((giftLevels[p]??0)<=n*10+5,n+' '+p)}
}
for(const t of THEMES){assert.ok(t.desc.length<48,t.desc);for(const list of [t.steps,t.calm])assert.ok(list[0]<list[1]&&list[1]<list[2])}
assert.equal(PRIZES.reduce((a,b)=>a+b),60);
// No quiet stage is ever taken for one.
for(let n=1;n<=CAMPAIGN_BONUSES;n++)assert.ok(!isRush(bonusBoard(n)),n);

// Played out both ways. The count only grows, presents fall in, and the board stays settled.
for(const n of [4,6,8,10,12])for(const clock of [true,false]){
 let s=rushBoard(n,{clock}),left=TENTHS,gifts=0,turns=0;
 while(clock?left>0:s.moves>0){
  const before=s,m=any(s);left-=27;const r=playRush(s,m.a,m.b,left);assert.ok(r.valid);s=r.state;turns++;
  assert.equal(s.status,'playing');assert.ok(cleared(s)>=cleared(before)+1);assert.equal(findMatches(s).length,0);assert.ok(legalMoves(s,1).length);
  assert.equal(s.moves,clock?Math.max(1,left):before.moves-1);assert.equal(cleared(r.frames.at(-1).state),cleared(s));
  if(s.turn%themeOf(n).every===0){gifts++;assert.deepEqual(r.frames.findLast(f=>f.kind==='fall').state.tiles,s.tiles,'the present is there when it falls')}
 }
 if(!clock)assert.equal(turns,MOVES);assert.ok(gifts>1);
 const was=structuredClone(s),end=closeRush(s);assert.ok(end.total>was.goals[0].done);assert.ok(end.frames.filter(f=>f.kind==='clear').length);assert.deepEqual(s.tiles,was.tiles);
 assert.equal(s.status,'won');assert.equal(cleared(s),end.total);assert.equal(closeRush(s),null,'only once');
 const sv=save(n*10+6,{mode:'bonus'});sv.bonus=s;assert.ok(fileRush(sv,s));assert.ok(!fileRush(sv,s));const back=await round(sv);assert.ok(isRush(back.bonus)&&bestOf(back,n).count===end.total);
}

// Prizes: a step pays once, whatever way it was reached, and the best result never goes down.
{const sv=save(46),n=4,play=(count,clock=true)=>{const s=rushBoard(n,{clock});Object.assign(s,{status:'won',moves:0,turn:9});s.goals[0].total=s.goals[0].done=count;const c=sv.coins,old=sv.stamps[n]||0;assert.ok(fileRush(sv,s));assert.ok(sv.stamps[n]>=old);return [sv.coins-c,s.personalBest]};
 const [a,b,c]=stepsOf(n),calm=stepsOf(n,false);
 assert.deepEqual(play(a-1),[0,false]);assert.equal(bestOf(sv,n).count,a-1);assert.ok(stopsFor(sv,4).find(x=>x.kind==='bonus').state==='done','the stamp is always earned');
 assert.deepEqual(play(a),[30,true]);assert.deepEqual(play(a),[0,false]);assert.deepEqual(play(calm[1],false),[15,true]);assert.equal(bestOf(sv,n).clock,false);assert.deepEqual(play(b+1),[0,true]);assert.deepEqual(play(c+900),[15,true]);assert.deepEqual(play(c),[0,false]);
 assert.deepEqual(bestOf(sv,n),{steps:3,count:c+900,clock:true});await round(sv);assert.doesNotMatch(stampDetail(sv,n)+stampArt(n,sv.stamps[n]),/undefined|NaN|★|Best score/)}

// What was won or begun before the update stays what it was.
{const sv=save(46);assert.ok(rushHere(sv,4));assert.ok(nextStop(sv).rush);
 const old=bonusBoard(4);old.turn=2;sv.bonus=old;assert.ok(!rushHere(sv,4));assert.ok(!nextStop(sv).rush);old.turn=0;assert.ok(rushHere(sv,4));
 for(const score of [5,1200,2335])assert.ok(!rushHere(save(46,{stamps:{4:score}}),4));
 const won=save(46);old.status='won';old.score=1200;for(const g of old.goals)g.done=g.total;won.bonus=old;fileBonus(won,old);assert.equal(won.coins,350);assert.ok(!rushHere(won,4));assert.match(stampDetail(won,4),/Best score · 1,200/);assert.doesNotMatch(stampDetail(won,4),/Rush/)}
// On the map and under a finished world. It can be skipped, and played later.
{const sv=save(46);assert.match(stopsHTML(sv,4,()=>''),/aria-label="Rush Hour after level 45, ready"/);assert.match(stageOffer(nextStop(sv)),/Rush Hour/);assert.ok(skipStop(sv));assert.equal(nextStop(sv).id,46);assert.match(stopsHTML(sv,4,()=>''),/data-id="4" data-action="bonus"/);
 assert.doesNotMatch(stopsHTML(save(26),2,()=>''),/Rush/)}
// A file carries it half played, with the time that was left.
{const sv=save(46,{mode:'bonus'});let s=rushBoard(4);for(let k=0;k<5;k++){const m=any(s);s=playRush(s,m.a,m.b,500-k*30).state}s.introduced=true;sv.bonus=s;const back=await round(sv);assert.equal(back.bonus.moves,380);assert.ok(clocked(back.bonus));assert.ok(nextStop(back).playing&&nextStop(back).rush)}

// The clock, with a pretended page.
{let now=0,tick;const real={p:performance.now,i:globalThis.setInterval,c:globalThis.clearInterval,d:globalThis.document};
 performance.now=()=>now;globalThis.setInterval=f=>{tick=f;return 1};globalThis.clearInterval=()=>{tick=null};globalThis.document={hidden:false,addEventListener(k,f){this.seen=f},querySelector:()=>null};
 let s=rushBoard(4),free=true,busy=false,over=0,ticks=0,away=0;
 const r=createRush({state:()=>s,busy:()=>busy,free:()=>free,motion:()=>true,tick:()=>ticks++,over:()=>{over++},away:()=>away++,save(){}}),pass=ms=>{for(let t=0;t<ms;t+=100){now+=100;tick?.()}};
 r.open(s);pass(5000);assert.equal(r.tenths(),600,'waits for the first swipe');
 r.swipe();pass(10000);assert.equal(r.tenths(),500);assert.equal(s.moves,500);
 r.hold(true);pass(5000);assert.equal(r.tenths(),500,'a long chain is free');r.hold(false);
 free=false;pass(9000);free=true;assert.equal(r.tenths(),500,'so is a pause');
 now+=600000;tick();assert.ok(r.tenths()>=497,'a phone call costs a moment at most');
 document.hidden=true;document.seen();assert.equal(away,1);now+=5000;tick();document.hidden=false;
 const left=s.moves;r.open(s);pass(1000);assert.equal(r.tenths(),left);s.turn=3;r.resume(s);pass(1000);assert.equal(r.tenths(),left-10,'after a reload it goes on with the card, not with a swipe');
 busy=true;pass(60000);assert.equal(over,0,'the move in hand still counts');assert.ok(r.due());assert.equal(s.moves,1);assert.equal(ticks,10);busy=false;pass(200);assert.equal(over,1);pass(1000);assert.equal(over,1);
 r.open(s=rushBoard(4,{clock:false}));r.swipe();assert.equal(tick,null,'no clock, no time');
 performance.now=real.p;globalThis.setInterval=real.i;globalThis.clearInterval=real.c;globalThis.document=real.d}
// A child that swipes anything, every three seconds: nearly always the first prize, often the second. With and without the clock.
for(const [k,t] of THEMES.entries())for(const clock of [true,false]){
 const n=2*k+(k?2:12),got=[0,0,0,0],games=40;
 for(let g=0;g<games;g++){let s=rushBoard(n,{clock,seed:g*7919+5}),left=TENTHS;while(clock?left>0:s.moves>0){const m=any(s);left-=27.5;s=playRush(s,m.a,m.b,Math.ceil(left)).state}closeRush(s);for(let j=1;j<=resultOf(s).steps;j++)got[j]++}
 console.log(t.name+(clock?'':' without the clock')+': '+got.slice(1).map(x=>Math.round(100*x/games)+'%').join(' '));assert.ok(got[1]>=games*.85,t.name+' '+got);assert.ok(got[2]>=games*.3,t.name+' '+got)}
// A swipe while pieces still fall waits for its turn here, if the same two lie there again at rest. On a level it is lost.
{const s=rushBoard(4),m=any(s),r=playRush(s,m.a,m.b),fall=r.frames.findLast(f=>f.kind==='fall'),[x]=fall.falling.map(f=>f.i).filter(i=>r.state.tiles[i]),y=x%s.n?x-1:x+1,turn={frames:r.frames,next:r.state},shown={state:fall.state,frame:fall,at:0,drops:{by:new Map([[x,{near:900}]])}};
 if(r.state.tiles[y]){assert.ok(!aheadFits(turn,shown,x,y,{now:10}));assert.ok(aheadFits(turn,shown,x,y,{now:10,loose:true}));assert.ok(!aheadFits(turn,shown,x,y,{now:10,loose:true,legal:()=>false}));
  const other=structuredClone(r.state);other.tiles[x].c=(other.tiles[x].c+1)%5;assert.ok(!aheadFits({...turn,next:other},shown,x,y,{now:10,loose:true}),'another piece would be swiped')}else assert.fail('choose another seed')}
// Words.
{const sv=save(46);for(const clock of [true,false])for(const turn of [0,4]){const s=rushBoard(4,{clock});s.turn=turn;const h=rushIntro(s,sv);assert.doesNotMatch(h,/undefined|NaN/);assert.match(h,turn?/Keep going/:/Start/)}
 const s=rushBoard(4);s.goals[0].total=s.goals[0].done=250;s.status='won';fileRush(sv,s);assert.match(rushResult(s,sv,'Level 46'),/Only \d+ more for the next prize/);assert.match(rushClock(.5),/ru-pie/)}
console.log('Rush Hour holds.');
