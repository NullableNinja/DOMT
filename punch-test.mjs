// The punch clock: one stamp for the first win of a day, a prize on day two, and nothing lost by a day off.
import assert from 'node:assert/strict';
import {punchClock,punchSheet,pipSays,playClock,clockArt} from './dist/punch.mjs';
import {finishLevel,collect,cardView,eventsReady,prepEvents,monthOf,validEvents,keepsEvents,CARD} from './dist/events.mjs';
import {prepSchedule,isOpen,SCHEDULE,dueIntro} from './dist/schedule.mjs';
import {init,today,dayIndex} from './dist/progress.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {thisWeek} from './dist/caseweek.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {homeView} from './dist/home.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';

const draw=i=>'['+i+']',win={status:'won',boss:null,level:5},lost={...win,status:'lost'},date=d=>new Date(2027,0,d,15,20);
const make=(highest,open)=>{const s={coins:0,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1,1:1},equipped:0,boosts:{cut:0,cross:0,prism:0},
 settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null};
 if(open)s.schedule={open};init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepEvents(s,dayIndex(date(4)));for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};return s};
const clean=html=>assert.doesNotMatch(html,/undefined|NaN|null|\bmissed\b|hurry|expires|time left|don’t lose/i);

// Nothing before its card, and no stamps kept in secret.
{const s=make(9,{tools:7});assert.equal(punchClock(s),'');finishLevel(s,win,3,dayIndex(date(4)));assert.deepEqual(s.events.cards,{});}
// The first week.
{const s=make(14,{tools:7,card:13}),say=d=>pipSays(s,dayIndex(date(d))),go=(d,b=win)=>finishLevel(s,b,1,dayIndex(date(d)));
 let html=punchClock(s,{date:date(4)});clean(html);assert.match(html,/^<button class="pc" data-action="punch" aria-label="[^"]*Not stamped yet today/);assert.doesNotMatch(html,/Shredder|pc-fed/);
 assert.match(say(4),/^Win any level/);assert.equal(go(4,lost),'');assert.match(say(4),/^Win any level/);
 assert.equal(go(4),'Clocked in · 1 day');assert.equal(say(4),'Tomorrow: 20 coins.');assert.equal(go(4),'');
 // Two weeks away change nothing: the second stamp is still the one that pays.
 assert.equal(say(19),'Win any level and I’ll stamp us in. Today’s stamp is 20 coins.');assert.equal(go(19),'Clocked in · 2 days');
 assert.ok(cardView(s,dayIndex(date(19))).ready);assert.match(punchClock(s,{date:date(19)}),/pc on ready.*A prize is ready/);assert.match(punchSheet(s,draw,date(19)),/data-action="event-collect" data-id="card"/);
 assert.ok(!eventsReady(s,dayIndex(date(19))),'the Daily tab does not point at a clock that is on Home');
 assert.equal(collect(s,'card',dayIndex(date(19))),'+20 coins');assert.equal(s.coins,20);assert.equal(collect(s,'card',dayIndex(date(19))),'');
 for(const d of [20,21,22,23])go(d);assert.equal(say(23),'Tomorrow: Scissors. Real ones.');assert.equal(say(22),'Tomorrow: Scissors. Real ones.');
 for(const d of [25,26,27,28,29,30,31]){const t=punchSheet(s,draw,date(d));clean(t);assert.equal(t.match(/pc-pip/g).length,1);go(d);clean(punchSheet(s,draw,date(d)));clean(punchClock(s,{date:date(d)}))}
 collect(s,'card',dayIndex(date(31)));assert.match(say(31),/new card/);
 assert.deepEqual((await readSave(new Blob([encodeSave(s)]))).events,JSON.parse(JSON.stringify(s.events)));
}
assert.equal(CARD[0][0],2);
// A full card.
{const s=make(200);for(let d=1;d<=24;d++)finishLevel(s,win,1,dayIndex(date(d)));collect(s,'card',dayIndex(date(24)));assert.match(pipSays(s,dayIndex(date(24))),/full/);clean(punchSheet(s,draw,date(24)));}
// Cards from before the clock keep their stamps and what they already paid.
{const s=make(150),m=monthOf(dayIndex(date(9)));s.events.cards[m]={d:0b111,p:1,g:[0,0,0]};assert.ok(validEvents(s));const before=JSON.parse(JSON.stringify(s));
 assert.equal(cardView(s,dayIndex(date(9))).list.length,3);assert.equal(collect(s,'card',dayIndex(date(9))),'');assert.equal(s.coins,0);
 finishLevel(s,win,1,dayIndex(date(9)));assert.equal(cardView(s,dayIndex(date(9))).list.length,4);assert.ok(keepsEvents(before,s)&&!keepsEvents(s,before));}
// The Case of the Week joins once it has its own card.
{const s=make(34,{tools:7,card:13,staff:19,shredder:29});s.benefits.case={weeks:{[thisWeek(dayIndex(date(5)))]:{n:15,p:3}},roses:0};const html=punchClock(s,{date:date(5)});assert.match(html,/Case of the Week, 15 of 30/);assert.match(html,/width:50%/);const sheet=punchSheet(s,draw,date(5));assert.match(sheet,/class="pc-case" data-action="events"/);assert.match(sheet,/15 of 30 /);assert.doesNotMatch(sheet+html,/[Ss]hredder/);
 const home=homeView(s,3,draw,{clock:html});assert.equal(home.match(/data-action="punch"/g).length,1);assert.equal(homeView(s,3,draw).match(/punch/),null);}
// It takes Payday's turn: no more cards early on than before.
assert.ok(SCHEDULE.find(f=>f.id==='card').at<=14);
// The stamp lands once.
{const s=make(20,{card:13}),heard=[],said=[];finishLevel(s,win,1,dayIndex());
 globalThis.document={createElement:()=>({setAttribute(){},remove(){}})};
 const clock={isConnected:true,classList:{add(){}},after:x=>said.push(x.textContent)},root={querySelector:()=>clock},io={sound:x=>heard.push(x),buzz(){},motion:false};
 assert.ok(!playClock({querySelector:()=>null},s,io),'waits until the clock is there');
 assert.ok(playClock(root,s,io));assert.ok(!playClock(root,s,io));assert.deepEqual(heard,['warning']);assert.equal(said.length,1);assert.equal(said[0],pipSays(s));}
assert.match(clockArt(new Date(2027,0,1,3,0)),/rotate\(90 40 30\).*rotate\(0 40 30\)/);
console.log('First win stamps, day two pays, days off cost nothing, and older cards carry on.');
process.exit(0);
