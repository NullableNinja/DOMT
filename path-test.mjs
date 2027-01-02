// The order of the campaign: levels, bonus cases and Paydays as stops, the picture on
// win sheets and the world-complete screen.
import assert from 'node:assert/strict';
import {init} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {WORLDS,prepPath,validPath,nextStop,skipStop,stopHere,stopsFor,worldDue,worldSeen,finishesFloor,starsIn,missed,paydayWorld} from './dist/stops.mjs';
import {worldScreen} from './dist/world.mjs';
import {pageImage,picture} from './dist/book.mjs';
import {homeView} from './dist/home.mjs';
const save=(level,x={})=>{const s={coins:100,highest:level,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:true,sound:true,motion:true,musicVolume:40,soundVolume:72,muted:false},mode:'journey',journey:null,trial:null,seen:{},...x};init(s);prepareExtras(s);prepBenefits(s);return s};
const on=(level,path={from:1,skip:0,world:0})=>{const s=save(level);s.path=path;return s};
const id=x=>x.kind+x.id;

// An older save gets no backlog and no old celebrations.
for(const n of [1,2,11,41,66,131,2999,3001,3050]){const s=save(n);delete s.path;prepPath(s);assert.equal(id(nextStop(s)),'level'+n);assert.equal(worldDue(s),-1);assert.ok(validPath(s));const was=JSON.stringify(s.path);prepPath(s);assert.equal(JSON.stringify(s.path),was)}
// ... its unplayed bonus stages wait in place, won ones stay won, and the next stop is offered.
{const s=save(700);s.stamps={4:900};s.paydays={4:90};delete s.path;prepPath(s);assert.equal(id(nextStop(s)),'level700');
 assert.equal(stopsFor(s,3).at(-1).state,'done');assert.equal(stopsFor(s,4)[5].state,'done');assert.equal(stopsFor(s,0).at(-1).state,'skipped');assert.equal(stopsFor(s,1)[5].state,'skipped');
 assert.equal(missed(s,3),1);assert.equal(paydayWorld(s),68);
 // Every room and every bonus stage a boss has opened has a place. Nothing needs a list.
 const all=[];for(let w=0;w<70;w++)all.push(...stopsFor(s,w).filter(x=>x.kind!=='level'&&x.state!=='locked').map(id));
 assert.deepEqual(all.filter(x=>x.startsWith('payday')).sort(),['payday-1',...Array.from({length:69},(_,i)=>'payday'+(i+1))].sort());assert.equal(all.filter(x=>x.startsWith('bonus')).length,69)}
// Half played rounds wait where they stand.
{const s=on(63,{from:28,skip:55,world:6});s.bonus={bonus:5,status:'playing',turn:4};assert.equal(id(nextStop(s)),'level63');const x=stopsFor(s,5)[5];assert.equal(id(x),'bonus5');assert.ok(x.playing);assert.equal(x.state,'skipped')}
{const s=save(40);delete s.path;prepPath(s);s.highest=41;s.stars[40]=2;assert.equal(id(nextStop(s)),'payday4');assert.equal(worldDue(s),3);worldSeen(s);assert.equal(worldDue(s),-1);assert.ok(validPath(s))}

// A world in order: five levels, the bonus stage, five levels with the boss, Payday.
{const s=on(131),all=stopsFor(s,12);
 assert.deepEqual(all.map(id),[121,122,123,124,125].map(n=>'level'+n).concat('bonus12',[126,127,128,129,130].map(n=>'level'+n),'payday13'));
 assert.equal(all.at(-1).state,'ready');assert.equal(all[5].state,'skipped');assert.equal(all[10].boss,true);
 const next=stopsFor(s,13);assert.equal(next[0].state,'ready');assert.ok(next.slice(1).every(x=>x.state==='locked'))}
// Saying no moves on for good, without losing the stop.
{const s=on(131);assert.equal(id(nextStop(s)),'payday13');assert.ok(skipStop(s));assert.equal(id(nextStop(s)),'level131');assert.equal(stopsFor(s,12).at(-1).state,'skipped');assert.ok(validPath(s));
 s.highest=136;for(let i=131;i<136;i++)s.stars[i]=1;assert.equal(id(nextStop(s)),'bonus13');
 s.stamps={...s.stamps,13:900};assert.equal(id(nextStop(s)),'level136');assert.equal(stopsFor(s,13)[5].state,'done')}
{const s=on(131);s.paydays={...s.paydays,13:90};assert.equal(id(nextStop(s)),'level131');assert.equal(stopsFor(s,12).at(-1).state,'done')}
// A started level is never interrupted, and there is no stop behind an ordinary level.
{const s=on(131);s.journey={level:131,turn:2,status:'playing'};assert.equal(id(nextStop(s)),'level131')}
{const s=on(133);assert.equal(stopHere(s),null);assert.equal(skipStop(s),false)}
// Payday follows the very first boss, and the first bonus stage comes halfway up world 2.
{const s=on(11);s.schedule={open:{shuffle:3,tools:7}};assert.equal(id(nextStop(s)),'payday1');assert.ok(stopsFor(s,0).some(x=>id(x)==='payday-1'&&x.state==='skipped'));
 s.highest=6;for(const l of [6,7,8,9,10])delete s.stars[l];assert.equal(id(nextStop(s)),'bonus10000000');assert.ok(!stopsFor(s,0).some(x=>x.id===-1));assert.equal(stopsFor(s,0).length,12);assert.equal(stopsFor(s,0).at(-1).state,'locked');
 const t=on(16);t.schedule={open:{shuffle:3,tools:7}};assert.equal(id(nextStop(t)),'bonus1')}
// A finished world offers Payday: play and skip sit on the same page.
{const s=on(11),h=worldScreen(s,0,{side:nextStop(s)});assert.match(h,/data-action="world-stage"/);assert.match(h,/data-action="path-later"/);assert.match(h,/Payday/);assert.doesNotMatch(h,/world-done|undefined/)}

// Saved and checked.
{const s=on(66,{from:28,skip:60,world:6}),raw=encodeSave(s);assert.deepEqual((await readSave(new Blob([raw]))).path,s.path);
 await readSave(new Blob([JSON.stringify(JSON.parse(raw))]));
 for(const bad of [null,[],5,{},{from:1,skip:0},{from:0,skip:0,world:0},{from:67,skip:0,world:0},{from:1,skip:66,world:0},{from:1,skip:-1,world:0},{from:1,skip:0,world:7},{from:1,skip:0,world:1.5},{from:1,skip:0,world:0,x:1}]){const f=JSON.parse(raw);f.path=bad;await assert.rejects(readSave(new Blob([JSON.stringify(f)])),JSON.stringify(bad))}
 const old=JSON.parse(raw);delete old.path;await readSave(new Blob([JSON.stringify(old)]))}

// Pictures and celebrations for every world.
const clean=(h,w)=>assert.ok(!/undefined|NaN|\[object/.test(h),w);
for(let i=0;i<WORLDS+12;i++){const s=on(Math.min(i*10+11,WORLDS*10+121));s.stars={};for(let n=i*10+1;n<=i*10+10;n++)s.stars[n]=3;
 const h=worldScreen(s,i,{gains:[{art:'',text:'+112 coins'}]});clean(h,'world '+i);assert.equal(h.includes('wc big'),finishesFloor(i));assert.equal((h.match(/<button/g)||[]).length,1);assert.equal(starsIn(s,i),30)}
for(let n=0;n<=10;n++){clean(pageImage(3,n));assert.equal((pageImage(3,n).match(/world patch/g)||[]).length,n%10)}
assert.equal(picture(on(WORLDS*10+5),{level:WORLDS*10+4,first:true}),'');
for(const level of [1,10,33,2995,3000,WORLDS*10]){const h=picture(on(level+1),{level,first:true});clean(h);assert.ok(h.includes(((level-1)%10+1)+' of 10'))}
clean(homeView(on(131),()=>''));clean(homeView(on(66),()=>''));
console.log('Stops, skips, old saves, pictures and world screens hold for '+WORLDS+' worlds.');
