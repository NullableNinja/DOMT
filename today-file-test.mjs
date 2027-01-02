// Today's File: the same board for everybody, solvable without help, paid once, and strict links.
// node today-file-test.mjs [days] checks that many days of the table (all 400 by default).
// Set TZ to try another part of the world.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {LEVELS,TABLE} from './dist/today-table.mjs';
import {FIRST_FILE,FILES,FILE_PAY,FILE_FOLDS,fileOn,fileBoard,isFile,fileName,fileDate,beats,toSpare,oldCase} from './dist/today-file.mjs';
import {fileCard,fileWin,fileView,fileStars} from './dist/today-card.mjs';
import {readPass,writePass,passFor,passBoard,passText,passTitle,passOffer,passResult,tooEarly} from './dist/pass.mjs';
import {init,today,finishBoard,dayIndex,dailyConfig,starsFor,medals} from './dist/progress.mjs';
import {makeLevel,move,suggest} from './dist/engine.mjs';
import {boardRules,taughtBy} from './dist/curriculum.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepSchedule,isOpen,closedFeature,dueIntro} from './dist/schedule.mjs';
import {prepEvents} from './dist/events.mjs';
import {refundSlips} from './dist/helpers.mjs';
import {eventsPage} from './dist/events-ui.mjs';
import {todayPage} from './dist/today-page.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
const draw=i=>'['+i+']',clone=x=>JSON.parse(JSON.stringify(x)),DAY=FIRST_FILE+11;
const save=(highest=60,x={})=>{const s=init({version:2,coins:0,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,3])),streak:3,companions:{0:1,5:2},equipped:5,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true},mode:'journey',journey:null,stamps:{},finds:{},seen:{},records:{},certified:{},schedule:{open:{}},...x});prepareExtras(s);prepBenefits(s);prepSchedule(s);return s};
const solve=b=>{while(b.status==='playing'){const m=suggest(b);b=move(b,m.a,m.b,{record:false}).state}return b};
// Coins from files alone: a test save also collects medals, 30 each.
const files=s=>s.coins-30*Object.keys(s.medals).length;
// Starts the day's file the way the game does.
const begin=(s,day)=>{const d=today(s,day),b=makeLevel(d.board,d.variant);b.partner=b.charge=b.uses=0;b.day=day;b.initialMoves=b.moves;s.mode='challenge';return s.challenge=b};

// The table: 400 days or more, every level within what level 20 knows, and no level twice in ten days.
assert.ok(FILES>=400&&TABLE.length===2*FILES&&/^[0-9a-z]+$/.test(TABLE));
// The table was made when level 18 still taught the mailbox. Published days keep it.
{const known=new Set([...taughtBy(20),'mailbox']),days=Math.min(FILES,+process.argv[2]||FILES);let low=99,high=0;
 for(let k=0;k<FILES;k++){const f=fileOn(FIRST_FILE+k);assert.ok(LEVELS.includes(f.board)&&f.board<=300,'day '+k);for(let j=1;j<10&&j<=k;j++)assert.notEqual(fileOn(FIRST_FILE+k-j).board,f.board,'day '+k)}
 for(let k=0;k<days;k++){const b=fileBoard(FIRST_FILE+k);
  assert.ok(b.boss==null&&b.colors<=5&&[...boardRules(b)].every(r=>known.has(r)),'day '+k);
  const end=solve(b);assert.ok(end.status==='won'&&end.moves>=3,'day '+k+' is won with moves to spare');low=Math.min(low,b.moves);high=Math.max(high,b.moves)}
 console.log(days+' days solved without help. '+low+' to '+high+' moves each.')}
// A day keeps its board for good. This is the first year as it was published.
if(globalThis.process.env.PRINT)console.log(createHash('sha256').update(JSON.stringify(LEVELS)+TABLE.slice(0,800)).digest('hex').slice(0,16));
assert.ok(LEVELS.length<=36&&/^([0-9a-z][0-5])+$/.test(TABLE),'two characters for each day');
assert.equal(createHash('sha256').update(JSON.stringify(LEVELS)+TABLE.slice(0,800)).digest('hex').slice(0,16),'89365753575d3b17','days that are already out may not change');
// Nobody gets an error from a clock far away.
for(const d of [1,100,FIRST_FILE-1,FIRST_FILE+FILES,FIRST_FILE+5*FILES+3,99999])assert.ok(fileBoard(d).tiles.length);

// New player, level 20, level 300 and level 9,999: the same tiles, goals, moves and refills.
for(let d=DAY;d<DAY+30;d++){const plain=JSON.stringify(makeLevel(fileOn(d).board,fileOn(d).variant));let game;
 for(const n of [1,20,300,9999]){const s=save(n,{seen:n>1?{crate:true}:{}}),b=begin(s,d);
  const {day,partner,charge,uses,...rest}=b;assert.equal(JSON.stringify({...JSON.parse(plain),...rest}),plain,'level '+n);
  if(d<DAY+3){const end=JSON.stringify(solve(b));game??=end;assert.equal(end,game,'the same refills at level '+n)}
  const link=passBoard('#file/t'+d+'/900/1/0');for(const k of ['tiles','mask','obstacles','goals','rng','moves','initialMoves'])assert.deepEqual(link[k],b[k],k)}}
assert.ok(FILE_FOLDS.every(f=>['book','tear'].includes(f)));

// The first win pays once. The best result stands. No run of days, and a missed day costs nothing.
{const s=save(60);s.days={last:DAY-5,run:9,best:12};let b=solve(begin(s,DAY));b.moves=2;b.score=900;
 assert.match(fileCard(s,DAY),/80 coins/);assert.ok(finishBoard(s,b,DAY));assert.equal(b.reward,FILE_PAY);assert.equal(files(s),80);assert.ok(!finishBoard(s,b,DAY));
 assert.deepEqual([s.day.won,s.day.best,s.day.spare],[true,900,2]);assert.deepEqual([s.days.run,s.days.best,s.stats.dailies],[9,12,1]);
 const again=(moves,score)=>{const x=solve(begin(s,DAY));Object.assign(x,{moves,score});finishBoard(s,x,DAY);assert.equal(x.reward,0);return [s.day.spare,s.day.best,x.personalBest]};
 assert.deepEqual(again(1,5000),[2,900,false]);assert.deepEqual(again(2,950),[2,950,true]);assert.deepEqual(again(6,100),[6,100,true]);
 assert.equal(files(s),80);assert.equal(s.stats.dailies,1);assert.equal(s.streak,3);assert.equal(s.highest,60);
 const lost=begin(s,DAY);lost.status='lost';finishBoard(s,lost,DAY);assert.equal(s.streak,3);assert.equal(s.day.spare,6);
 assert.match(fileCard(s,DAY),/6 moves to spare.*1 file solved.*Play again/s);assert.match(fileCard(s,DAY),/data-action="pass-send"/);
 assert.match(fileWin(s,{...b,medals:[],personalBest:false},'',''),/File 12, filed\..*2 moves to spare\. Your best today is 6/s);
 for(const h of [fileCard(s,DAY),fileWin(s,b,'','')])assert.ok(!/undefined|NaN|null/.test(h));}
// Midnight passes during a board: it may be finished, pays for its own day once, and leaves the new day alone.
{const s=save(60);begin(s,DAY);const b=solve(s.challenge),next=clone(today(s,DAY+1));finishBoard(s,b,DAY+1);assert.equal(b.reward,80);assert.equal(s.days.last,DAY);
 assert.deepEqual({...s.day,wins:0},{...next,wins:0});const c=solve(begin(s,DAY+1));finishBoard(s,c,DAY+1);assert.equal(c.reward,80);assert.equal(files(s),160);
 // Already solved before midnight: no second prize. Two days late: nothing.
 const t=save(60);finishBoard(t,solve(begin(t,DAY)),DAY);const d=solve(begin(t,DAY));finishBoard(t,d,DAY+1);assert.equal(d.reward,0);
 const u=save(60),e=solve(begin(u,DAY));finishBoard(u,e,DAY+2);assert.equal(e.reward,0);assert.equal(u.coins,0);assert.ok(!u.day.won)}

// The day of the update. A Case of the Day that was begun is finished for what it promised, and then
// today's file is there too. One that was not begun makes room at once. Errands keep their counts.
{const old=dailyConfig(DAY),was=x=>({id:DAY,...old,attempts:1,best:0,won:false,stamped:false,claimed:['pieces'],pieces:80,made:3,combo:2,wins:1,paired:0,fired:4,...x});
 const s=save(120,{days:{last:DAY-1,run:4,best:6},day:was({})}),b={...makeLevel(old.board,old.variant),day:DAY,partner:0,charge:0,uses:0,turn:3};s.challenge=b;s.mode='challenge';
 assert.ok(oldCase(s,DAY));assert.equal(today(s,DAY).board,old.board);assert.match(fileCard(s,DAY),/Finish that first.*Continue/s);
 const back=await readSave(new Blob([encodeSave({...s,journey:{...makeLevel(120),partner:0,charge:0,uses:0}})]));assert.equal(back.day.subject,old.subject);assert.equal(back.challenge.day,DAY);
 Object.assign(b,{status:'won',score:700,foldUsed:true});finishBoard(s,b,DAY);assert.equal(b.reward,70+50+25);assert.deepEqual([s.days.run,s.days.last,s.stats.dailies],[5,DAY,1]);
 assert.ok(isFile(s.day,DAY)&&!s.day.won);assert.deepEqual([s.day.pieces,s.day.claimed],[80,['pieces']]);assert.equal(s.day.subject,undefined);
 const c=solve(begin(s,DAY));finishBoard(s,c,DAY);assert.equal(c.reward,80);assert.equal(s.stats.dailies,2);
 const t=save(120,{day:was({won:true,best:4000})});assert.ok(isFile(today(t,DAY),DAY)&&!t.day.won&&t.day.pieces===80);
 const u=save(120,{day:{id:DAY,board:33,variant:5,attempts:0,best:0,won:true,claimed:[],pieces:0,made:0,combo:0,wins:0,paired:0,fired:0}});assert.ok(isFile(today(u,DAY),DAY)&&!u.day.won,'a day from the save is checked against the table');}
// Excused days are bought back in full, once.
{const s=save(120,{rewards:{helpers:{slip:[4,1],start:[2,0]}}});assert.match(refundSlips(s),/\+240 coins/);assert.equal(s.coins,240);assert.deepEqual(s.rewards.helpers.slip,[4,4]);assert.equal(refundSlips(s),'');assert.equal(s.coins,240);assert.equal(refundSlips(save(9)),'')}
// The medal for three of them still comes, and wins from before count.
{const s=save(60,{stats:{dailies:2},medals:{}});medals(s);finishBoard(s,solve(begin(s,DAY)),DAY);assert.equal(s.stats.dailies,3);assert.ok(s.medals[6])}

// It opens at level 128 without a card of its own: one more card on the page for today. Nothing asks for it.
{const s=save(127,{schedule:{open:{tools:7,staff:22,shredder:37,events:4}}});assert.ok(!isOpen(s,'file'));assert.equal(closedFeature(s,{action:'start-daily'}).id,'file');s.highest=128;assert.ok(isOpen(s,'file'));assert.equal(closedFeature(s,{action:'start-daily'}),null);assert.notEqual(dueIntro(s)?.id,'file');assert.ok(!JSON.stringify(s.schedule).includes('file'));
 prepEvents(s);today(s);assert.match(todayPage(s,draw),/tf-card/);assert.doesNotMatch(eventsPage(s,draw),/tf-card/);assert.doesNotMatch(eventsPage(s,draw),/Case of the Day/);
 for(let w=0;w<80;w++){const t=save(400);prepEvents(t,DAY+7*w);assert.ok(Object.values(t.events.weeks).every(x=>!x.g.includes('dailies')))}}
// The result travels with the save. Bad ones are refused.
{const s=save(60);s.journey={...makeLevel(60),partner:0,charge:0,uses:0};finishBoard(s,solve(begin(s,DAY)),DAY);const raw=encodeSave(s),back=await readSave(new Blob([raw]));assert.deepEqual([back.day.spare,back.day.won],[s.day.spare,true]);assert.equal(back.day.subject,undefined);
 for(const spoil of [f=>f.day.spare=-1,f=>f.day.spare=1.5,f=>f.day.spare=100,f=>f.day.spare='3',f=>f.day.html='x']){const f=JSON.parse(raw);spoil(f);await assert.rejects(readSave(new Blob([JSON.stringify(f)])))}}

// Links. Only whole numbers inside their limits, and the day alone decides the board.
const moves=fileBoard(DAY).moves,good='#file/t'+DAY+'/4210/4/7';
{const p=readPass(good),f=fileOn(DAY);assert.deepEqual(p,{file:true,day:DAY,deal:0,variant:f.variant,level:f.board,score:4210,spare:4,face:7});assert.equal(writePass(p),good);
 const t='#file/t'+DAY;for(const bad of ['#file/t','#file/t/1/1/1',t,t+'/4210/4',t+'/4210/4/7/',t+'/4210/4/7/1',t+'/0/4/7',t+'/04210/4/7',t+'/4210/04/7',t+'/4210/-1/7',t+'/4210/4.0/7',t+'/4210/'+moves+'/7',t+'/4210/99/7',t+'/99999999/4/7',t+'/4210/4/24',t+'/4210/4/7?x',t+'/4210/4/7\n',' '+good,t+'/4210/4/<b>','#file/T'+DAY+'/4210/4/7','#file/t'+(FIRST_FILE-1)+'/4210/4/7','#file/t99999/4210/4/7','#file/t2083/4210/4/7','#file/t'+DAY+'.0/4210/4/7','#file/t２０８３０/4210/4/7'])assert.equal(readPass(bad),null,bad);
 // The old kinds still open.
 const shared=dailyConfig(20820);assert.ok(passBoard('#file/c/62/4210/7').tiles.length);assert.equal(passBoard('#file/d20820.0/'+shared.board+'/500/0').variant,shared.variant);assert.ok(passBoard('#file/d20820.5/147/4210/7').tiles.length)}
assert.equal(passText(good),'DOMT file 12 · '+'★'.repeat(fileStars(DAY,4))+'☆'.repeat(3-fileStars(DAY,4))+' · 4 moves to spare. Your turn.');assert.match(passText('#file/t'+DAY+'/10/1/0'),/1 move to spare/);assert.match(passText('#file/t'+DAY+'/10/0/0'),/not a move to spare/);
assert.equal(passTitle({pass:good}),'File 12');assert.equal(fileName(DAY),'File 12');assert.equal(fileDate(DAY),'Tuesday, January 12');
assert.equal(tooEarly(good,DAY),'');assert.equal(tooEarly(good,DAY+300),'');assert.match(tooEarly(good,DAY-1),/midnight/);assert.match(tooEarly(good,DAY-9),/January 12/);assert.equal(tooEarly('#file/c/62/4210/7',1),'');
{const s=save(60),b=solve(begin(s,DAY));finishBoard(s,b,DAY);const link=passFor(s,b),p=readPass(link);assert.deepEqual([p.day,p.spare,p.score,p.face],[DAY,b.moves,b.score,5]);assert.ok(fileCard(s,DAY).includes(link));}
// What a friend reads before, and both results after.
{const s=save(60);assert.match(passOffer(s,good,draw,false,DAY),/Same file, same pieces\..*first win pays 80 coins/s);assert.match(passOffer(s,good,draw,false,DAY+4),/From Tuesday, January 12.*Just for fun/s);
 const young=save(1,{stars:{},schedule:{open:{}}}),offer=passOffer(young,good,draw,false,DAY);assert.match(offer,/Swap two neighbors/);assert.match(offer,/Just for fun/);
 const end=(spare,score,who=s,status='won')=>passResult({...who,mode:'trial'},{...passBoard(good),moves:spare,score,status},draw);
 assert.match(end(6,10),/You beat it!.*2 moves better/s);assert.match(end(1,99999),/not beaten.*3 moves short/s);assert.match(end(4,5000),/You beat it!.*790 more points/s);assert.match(end(4,4210),/perfect tie/);assert.match(end(0,1,s,'lost'),/Not filed/);
 assert.match(end(6,10),/Send one back/);assert.match(end(6,10,young),/class="dk-go" data-action="pass-start"><span>Start from level 1/);
 // Their own copy of today's file, met through a link, counts and compares.
 const b=solve(begin(s,DAY));finishBoard(s,b,DAY);assert.match(passResult(s,b,draw,good),/\+80 coins/);assert.match(passOffer(s,good,draw,false,DAY),/Another go is free.*Play again/s);
 for(const h of [end(6,10),end(0,1,s,'lost'),offer,passResult(s,b,draw,good)])assert.ok(!/undefined|NaN|null/.test(h))}
// Played from a link on another day: practice. It pays nothing and the save does not notice.
{const s=save(60);today(s,DAY);const before=clone(s);s.trial=solve(passBoard(good));s.mode='trial';finishBoard(s,s.trial,DAY+40);assert.equal(s.trial.reward,0);delete s.trial;s.mode='journey';assert.deepEqual(clone(s),before)}
assert.ok(beats({spare:1,score:1},null)&&!beats({spare:1,score:1},{spare:1,score:1}));assert.equal(toSpare(1),'1 move to spare');

// One file for each local day: around midnight and both clock changes, and on both sides of the date line.
for(const [y,m,d] of [[2027,2,8],[2027,9,25],[2027,10,1],[2027,11,25]])for(let k=0,prev=null;k<14;k++)for(const h of [0,3,12,23]){const day=dayIndex(new Date(y,m,d+k,h,30));assert.ok(prev===null||day-prev===0||day-prev===1&&h===0);prev=day}
console.log('Same board and refills for everybody, paid once, old puzzle finished fairly, strict links and friends’ results passed.');
