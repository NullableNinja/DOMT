// Modes that left the menus: nothing they gave is out of reach, and nobody loses a run or a prize.
import assert from 'node:assert/strict';
import {retired,unfinished,closeDoors} from './dist/retired.mjs';
import {ownsPrint,secretAt,availableSecrets,prepareExtras} from './dist/overtime.mjs';
import {pinsWon,pinNext} from './dist/pins.mjs';
import {ownedItems,queueFinds,nextFind,foundCard,SET_IDS,countSet,claimSet,queueKept,newPortraits} from './dist/collect.mjs';
import {SCENES,sceneById,talkCard,fileEntries,redlineFile,markScene} from './dist/redline-story.mjs';
import {rivalBoard,rivalInfo,afterRivalMove,fileRival,rivalResult} from './dist/rival.mjs';
import {shiftBoard,fileShift} from './dist/shifts.mjs';
import {countGoals} from './dist/daygoals.mjs';
import {todayPage} from './dist/today-page.mjs';
import {prepEvents,weekOf} from './dist/events.mjs';
import {prepSchedule,validSchedule,SCHEDULE,RETIRED,dueIntro,introduce} from './dist/schedule.mjs';
import {newsCard} from './dist/intros.mjs';
import {init,today,dayIndex} from './dist/progress.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {weekAction,trackWeek,afterWeekMove} from './dist/weekend.mjs';
import {suggest,move,CAMPAIGN_LENGTH} from './dist/engine.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
const clone=x=>JSON.parse(JSON.stringify(x)),draw=i=>'['+i+']',day=dayIndex();
const make=(highest,extra={})=>{const s={coins:0,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1,1:1},equipped:0,boosts:{cut:0,cross:0,prism:0},
 settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null,...extra};
 init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepEvents(s);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};return s};

// Old marks stay valid and change nothing.
{const s=make(200);s.schedule.open=Object.fromEntries([...SCHEDULE.map(f=>f.id),...RETIRED].map(id=>[id,0]));assert.ok(validSchedule(s));const open=clone(s.schedule.open);prepSchedule(s);assert.deepEqual(s.schedule.open,{...open,events:4});
 assert.deepEqual((await readSave(new Blob([encodeSave(s)]))).schedule,s.schedule);}
// Everything collectable can be had from normal levels: 20 portraits, the letter, 6 pins and all 26 scenes.
{const s=make(1006);for(let i=1;i<=20;i++)assert.ok(ownsPrint(s,'r'+i),'portrait '+i);assert.ok(ownsPrint({...make(40),extras:{...s.extras,rivals:{3:99999}}},'r3'),'a race won before counts');
 assert.ok(!ownsPrint(make(55),'r1'));assert.ok(ownsPrint(make(56),'r1'));
 assert.ok(!secretAt(make(30),6));assert.ok(secretAt(make(31),6));assert.ok(availableSecrets(make(31)).includes(6));
 assert.equal(claimSet(s,'races'),'300 coins');assert.equal(claimSet(s,'races'),'');
 const all={wins:9,spare:1,stars:99,rockets:99,planes:99,poppers:99,fired:99,pairs:99,pieces:999,skills:99,cascade:1,color0:99,color1:99,color2:99,color3:99,color4:99};
 const p=make(300);p.benefits.week={[6*400+2]:{best:0,cleared:3}};prepEvents(p);assert.deepEqual([...pinsWon(p)],[2]);assert.equal(pinNext(p),0);
 let owned=ownedItems(p),seen=[];for(let d=0;d<30;d++){countGoals(p,all,day+d);owned=queueFinds(p,owned);if(p.rewards?.waiting){seen.push([d+1,p.rewards.waiting[0]]);p.rewards={}}}
 assert.deepEqual(seen,[[5,'pins-0'],[10,'pins-1'],[15,'pins-3'],[20,'pins-4'],[25,'pins-5']]);assert.equal(countSet(p,'pins').found,6);assert.equal(claimSet(p,'pins'),'1 Crosscut');
 const ids=fileEntries({...p,stars:make(CAMPAIGN_LENGTH+1).stars}).map(x=>x.id);assert.equal(ids.length,SCENES.length);assert.match(redlineFile(p,()=>''),/Weekends/);
}
// A find from Redline offers his scene once, then stays a plain find.
{const s=make(56),now=ownedItems(s),before=new Set(now);before.delete('races-1');queueFinds(s,before,now);assert.equal(nextFind(s),'races-1');
 let html=foundCard(s,'races-1',draw);assert.match(html,/found-talk" data-id="r1"/);assert.match(html,/found-done">Keep it/);
 const talk=talkCard(sceneById('r1'),{art:{pip:'',redline:''},key:'races-1'});assert.equal(talk.match(/rs-bubble/g).length,sceneById('r1').before.length+sceneById('r1').after.length);assert.match(talk,/data-found="races-1"/);
 markScene(s,'r1');html=foundCard(s,'races-1',draw);assert.doesNotMatch(html,/found-talk/);assert.ok((await readSave(new Blob([encodeSave(s)]))).rewards.waiting.includes('races-1'));
 const t=make(300);t.rewards={waiting:['pins-0'],sets:{pins:true}};assert.ok(SET_IDS.includes('pins'));assert.deepEqual((await readSave(new Blob([encodeSave(t)]))).rewards,t.rewards);
}
// Won before the Collection opened: kept, then shown one by one when it does. Veterans hear about theirs once.
{const s=make(109);s.schedule={open:{shuffle:3,tools:7,staff:22,shredder:37,streak:53,hq:68}};assert.deepEqual([...queueFinds(s,new Set())].filter(k=>k.startsWith('races')),['races-1','races-2']);assert.ok(!s.rewards?.waiting);
 assert.equal(dueIntro(s).id,'gold');introduce(s,'gold');markScene(s,'r1');queueKept(s,'gold');assert.deepEqual(s.rewards.waiting,['races-2']);assert.ok((await readSave(new Blob([encodeSave(s)]))).rewards.waiting);
 const t=make(1500);t.extras.rivals[1]=500;assert.equal(newPortraits(t),19);assert.match(newsCard(draw,'',19),/19 Redline portraits/);assert.doesNotMatch(newsCard(draw,''),/portrait/)}
// Doors. Without a run going, every old button leads to Events.
{const s=make(200),b=(action,x={})=>({action,...x});
 for(const x of [b('game',{id:'rush'}),b('rivals'),b('rival',{id:'2'}),b('quick-race'),b('resume-rival'),b('shifts'),b('shift',{id:'rush'}),b('new-shift'),b('shift-reset'),b('week-start',{view:'employee'}),b('week-view'),b('week-resume',{view:'revenge'}),b('eb-open',{view:'employee'}),b('eb-open',{view:'revenge'})])assert.ok(retired(s,x),x.action);
 for(const x of [b('map'),b('events'),b('paydays'),b('eb-open',{view:'gold'}),b('jump'),b('boardlab'),b('start-daily')])assert.ok(!retired(s,x),x.action);
 assert.deepEqual(unfinished(s),[]);assert.doesNotMatch(todayPage(s,draw),/unfinished/);
 // A shift part way through: one row, and it goes away when it is over.
 s.rush=shiftBoard('rush',2,3,0);assert.ok(!retired(s,b('shift',{id:'rush'})));assert.ok(retired(s,b('shift',{id:'jam'})));const html=todayPage(s,draw);assert.match(html,/in the middle of this/);assert.ok((html.match(/ev-go red/g)||[]).length<=1);
 s.rush.status='lost';fileShift(s,s.rush);assert.ok(retired(s,b('shift',{id:'rush'})));assert.deepEqual(unfinished(s),[]);
 s.jam=shiftBoard('jam',1,0,0);assert.deepEqual(unfinished(s),[],'a shift that was only opened is not a run');
}
// A race and a contest under way still finish, with their prize.
{const s=make(200);let r=s.trial=rivalBoard(1,false);s.mode='trial';
 const step=b=>{const m=suggest(b),x=move(b,m.a,m.b);return [x.state,x.frames,m]};
 let [n,f,m]=step(r);afterRivalMove(r,n,f,m.a,m.b);s.trial=n;assert.equal(unfinished(s)[0][0],rivalInfo(1).name);assert.ok(!retired(s,{action:'resume-rival'}));
 while(s.trial.status==='playing'){const b=s.trial,[n,f,m]=step(b);afterRivalMove(b,n,f,m.a,m.b);s.trial=n}
 assert.ok(fileRival(s,s.trial));assert.deepEqual(unfinished(s),[]);
 const end=closeDoors(s,rivalResult(s,s.trial,draw));assert.doesNotMatch(end,/Rematch|All races/);assert.match(end,/Back to Events/);
 let w=weekAction(s,'employee',false,{action:'week-start',view:'employee'}).board;s.trial=w;
 {const [n,f,m]=step(w);assert.ok(afterWeekMove(w,n,f,m.a,m.b));s.trial=n;trackWeek(s,n)}
 assert.equal(unfinished(s)[0][0],'Employee of the Week');const go={action:'week-resume',view:'employee',practice:'0'};assert.ok(!retired(s,go));assert.equal(weekAction(s,'',false,go).board.turn,1);
 assert.deepEqual(unfinished(s,day+7),[],'it ends with its week');assert.equal(s.benefits.runs.employee.w,weekOf(day));
}
console.log('Retired modes: no doors, no lost runs, and everything they gave comes from normal levels.');
process.exit(0);
