// The browser fetches each thousand levels when a player comes near. This walks the browser's way in Node
// and compares it with the source files: first with only the start, then volume after volume.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import * as sourceVolumes from './dist/volumes.mjs';
const load=async mark=>{
 const names='engine level-catalog level-numbers office theater bonus redline-story rulebook transfer tough collect map-art shifts payday rival weekend today-file benefits bonus-early progress training drills long-file fun-file boss-budgets curriculum volumes waiting'.split(' ');
 return Object.fromEntries(await Promise.all(names.map(async n=>[n,await import('./dist/'+n+'.mjs'+mark)])));
};
const source=await load('');
// A second copy of every module, each importing second copies, as a browser would see them.
registerHooks({resolve(specifier,context,next){
 const r=next(specifier,context);
 const mark=/\?(?:browser|late|late2|wait)$/.exec(context.parentURL||'')?.[0];
 if(mark&&r.url.startsWith('file:')&&!r.url.includes('?'))r.url+=mark;
 return r;
}});
const asked=[];let broken=0;
globalThis.fetch=async url=>{
 const name=new URL(url).pathname.split('/').pop();asked.push(name);
 if(broken>0){broken--;throw new TypeError('Failed to fetch')}
 return {ok:true,text:async()=>readFileSync(new URL('dist/'+name,import.meta.url),'utf8')};
};
globalThis.playAsBrowser=true;globalThis.volumesAhead={to:1};
const phone=await load('?browser');
const print=x=>createHash('sha256').update(JSON.stringify(x,(k,v)=>v instanceof Set?[...v]:v)).digest('hex');
const same=(f,note)=>assert.equal(print(f(phone)),print(f(source)),note);
const {LAST,CAMPAIGN_LENGTH,here,need}=phone.volumes,CHAPTERS=CAMPAIGN_LENGTH/10;

// 1. The start: the first thousand levels are complete without a single request.
assert.deepEqual(asked,[]);assert.equal(CAMPAIGN_LENGTH,sourceVolumes.CAMPAIGN_LENGTH);assert.ok(here(1000)&&!here(1001));
const board=(level,variant)=>m=>m.engine.makeLevel(level,variant);
for(let l=1;l<=1000;l++){same(board(l,0),'Level '+l);if(l<=300)same(board(l,1),'Level '+l+', dealt again');same(m=>[m['level-numbers'].paceOf(l),m.tough.toughKind(l)],'Numbers of '+l)}
// Modes that build boards of their own do not depend on how far anybody is.
same(m=>Array.from({length:40},(_,k)=>m['today-file'].fileBoard(m['today-file'].FIRST_FILE+k*9)),'Today’s File');
same(m=>['rush','jam','perfect','overtime'].map(id=>m.shifts.shiftBoard(id)),'Shifts');
same(m=>Array.from({length:900},(_,k)=>m.shifts.shiftBoard('overtime',k<600?k+1:k*9,0,7)),'Overtime');
same(m=>Array.from({length:99},(_,k)=>m.payday.paydayBoard(k+1)),'Paydays');
same(m=>Array.from({length:100},(_,k)=>[m.bonus.bonusInfo(k+1),m.bonus.bonusBoard(k+1)]),'Bonus stages');
const lengths=m=>[m.office.REGIONS.length,m.office.NEW_CHAPTERS.length,m.volumes.TITLES.length,m.bonus.CAMPAIGN_BONUSES];
same(lengths,'Counts are right from the start');
// Nobody gets a wrong board. Whoever forgets to wait gets an error.
for(const l of [1001,2500,5300,10001,300001])assert.throws(()=>phone.engine.makeLevel(l),/has not arrived yet/,'Level '+l);
assert.ok(phone.office.REGIONS.every(r=>r.name&&r.landmark));

// 2. A lost connection: three tries, a clear failure, and it works the next time.
broken=3;await assert.rejects(need(1001));assert.ok(!here(1001));assert.equal(asked.length,3);
broken=1;await need(1001);assert.ok(here(2000)&&!here(2001));

// 3. Volume after volume, in order even when asked for out of order.
const old=[...phone['level-catalog'].CAMPAIGN];
const order=[];phone.volumes.onVolume(v=>order.push(v.n));
const check=n=>{
 const first=(n-1)*1000;
 for(let l=first+1;l<=Math.min(first+1000,CAMPAIGN_LENGTH);l+=1)same(board(l,0),'Level '+l);
 for(let l=first+1;l<=first+1000;l+=7)same(m=>[m['level-numbers'].paceOf(l),m.tough.toughKind(l),m.engine.makeLevel(l,2)],'More of '+l);
};
check(2);
await Promise.all([need(5300),need(2100),need(3500)]);assert.deepEqual(order,[2,3,4,5,6]);
assert.ok(old.every((x,i)=>x===phone['level-catalog'].CAMPAIGN[i]),'What was there stays');
for(let n=3;n<=CAMPAIGN_LENGTH/1000;n++){await need(n*1000);check(n)}
await need(1e8);assert.equal(order.at(-1),LAST);assert.equal(new Set(asked).size,LAST-1);
for(let l=CAMPAIGN_LENGTH+1;l<=10300;l+=3)same(board(l,0),'Level '+l);
for(const l of [12345,99999,1e6,1e8])same(board(l,0),'Level '+l);

// 4. Everything that is shown, now that all is here.
for(const k of ['SHAPES','RECIPES','CAMPAIGN','CLASSIC','NEW_LAYOUTS'])same(m=>m['level-catalog'][k],k);
same(m=>[m.office.REGIONS,m.office.NEW_CHAPTERS,m.progress.CHAPTERS],'Chapters');
same(m=>Array.from({length:CHAPTERS},(_,k)=>[m.bonus.bonusInfo(k+1),m.bonus.bonusBoard(k+1)]),'Every bonus stage');
for(const k of Object.keys(source['redline-story']))if(typeof source['redline-story'][k]!=='function')same(m=>m['redline-story'][k],k);

// 5. A save with a half played board at 5,300, opened on a phone that has only the start: the volume comes
// first, then the board is checked with its rules. Without a connection the save is not called damaged.
const {encodeSave}=source.transfer,save=source.progress.init({version:2,coins:180,highest:5300,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:2,cross:1,prism:1},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:source.engine.makeLevel(5299),trial:null});
save.journey.initialMoves=save.journey.moves;Object.assign(save.journey,{partner:0,charge:0,uses:0});
const raw=encodeSave(save),late=await import('./dist/transfer.mjs?late'),lateVolumes=await import('./dist/volumes.mjs?late'),read=m=>m.readSave(new Blob([raw]));
assert.ok(!lateVolumes.here(5299));broken=99;await assert.rejects(read(late),e=>e.away===true);
broken=0;assert.equal(encodeSave(await read(late)),encodeSave(await read(source.transfer)));assert.ok(lateVolumes.here(5299));
await assert.rejects(late.readSave(new Blob([raw.replace('"moves":','"moves":-')])),e=>!e.away);
// 6. Another release's volume is never mixed in.
const fresh=await import('./dist/volumes.mjs?other');
globalThis.fetch=async url=>({ok:true,text:async()=>readFileSync(new URL('dist/volume-2.json',import.meta.url),'utf8').replace(/"of":"\w+"/,'"of":"0000000000"')});
await assert.rejects(fresh.need(1500),e=>e.stale===true&&e instanceof SyntaxError);assert.ok(!fresh.here(1500));
// Waiting: go at once if all is here, later if not, and not at all once the player has gone elsewhere.
globalThis.fetch=async url=>({ok:true,text:async()=>readFileSync(new URL('dist/'+new URL(url).pathname.split('/').pop(),import.meta.url),'utf8')});
const wait=await import('./dist/waiting.mjs?wait'),near=await import('./dist/volumes.mjs?wait'),said=[];let place='map',went=0;
const {bring,bringTests,ahead:next}=wait.createWaiting({say:x=>said.push(x),where:()=>place,pause:()=>new Promise(r=>setTimeout(r,20))});
assert.equal(bring(1000,()=>went++),false);next(940);assert.equal(went,0);
assert.equal(bring(1500,()=>went++),true);assert.equal(went,0);await near.need(1500);await new Promise(setImmediate);assert.equal(went,1);assert.equal(bring(1500,()=>went++),false);
assert.equal(bring(2500,()=>went++),true);place='hq';await near.need(2500);await new Promise(setImmediate);assert.equal(went,1);
next(2941);await new Promise(r=>setTimeout(r,300));assert.ok(near.here(3001)&&!near.here(4001));
assert.ok(!wait.tests.size&&bringTests(()=>went++));await wait.openTests();await new Promise(setImmediate);assert.equal(went,2);assert.ok(wait.tests.size>900);assert.equal(bringTests(()=>0),false);
assert.deepEqual(said,[]);
// A line that stays down: the player is told, and the level opens by itself once it is back. Not after they left.
{const many=await import('./dist/waiting.mjs?late2'),far=await import('./dist/volumes.mjs?late2'),told=[];let opened=0,at='win',down=true;const real=globalThis.fetch;
 globalThis.fetch=async url=>{if(down)throw new TypeError('Failed to fetch');return real(url)};
 const w=many.createWaiting({say:x=>told.push(x),where:()=>at,pause:()=>new Promise(r=>setTimeout(r,20))});
 assert.ok(w.bring(1001,()=>opened++));await new Promise(r=>setTimeout(r,2800));assert.ok(told.includes(far.ON_ITS_WAY));assert.equal(opened,0);
 down=false;await new Promise(r=>setTimeout(r,1800));assert.equal(opened,1);assert.ok(far.here(1001));
 down=true;assert.ok(w.bring(2001,()=>opened++));at='map';await new Promise(r=>setTimeout(r,1500));down=false;await new Promise(r=>setTimeout(r,1500));assert.equal(opened,1);globalThis.fetch=real}
const at0={volume:20,setId:'stamps-19',theaterId:150,bookVolume:3};
assert.deepEqual(['map','album','set','showtime','storybook'].map(p=>wait.pageLevel(p,at0)),[1,1050,1000,1510,200]);assert.equal(wait.pageLevel('set',{...at0,setId:'medals'}),50);
// 7. The start asks for what the save needs, and nothing for a new player.
const page=readFileSync(new URL('dist/index.html',import.meta.url),'utf8'),script=/<script id="ahead">\n([\s\S]*?)<\/script>/.exec(page)[1];
const ahead=(store,hash='')=>{
 const got=[],heads=[],g={};
 new Function('localStorage','location','document','fetch','globalThis',script)({getItem:k=>store[k]??null},{protocol:'https:',hash},{querySelector:()=>1,createElement:()=>({}),head:{append:l=>heads.push(l.href)}},async u=>{got.push(u.split('?')[0]);return {ok:true,text:async()=>''}},g);
 return {...g.volumesAhead,got,heads};
};
const at=(highest,more={})=>({'unfolded-save-v1':JSON.stringify({highest,...more})});
assert.equal(ahead({}).to,1);assert.deepEqual(ahead({}).got,[]);assert.equal(ahead(at(940)).to,1);assert.equal(ahead(at(1000)).to,1);assert.equal(ahead(at(1001)).to,2);
assert.equal(ahead(at(5300)).to,6);assert.equal(ahead(at(5300)).got.length,5);assert.ok(ahead(at(5300)).heads.some(h=>h.startsWith('millroom.mjs?v=')));
assert.equal(ahead(at(30,{trial:{level:4200}})).to,5);assert.equal(ahead(at(1e7)).to,LAST);assert.equal(ahead({},'#file/c/5300/4210/7').to,6);assert.equal(ahead({},'#test/pulp').to,LAST);
assert.ok(ahead(at(5,{trial:{testId:'payday',level:10}})).tests);
// The bonus stage after level 5 carries the highest number there is, and still needs nothing.
assert.equal(ahead(at(6,{bonus:source.bonus.bonusBoard(10000000)})).to,1);assert.equal(ahead(at(6,{trial:{level:1e8}})).to,LAST);
assert.equal(print(phone.bonus.bonusBoard(10000000)),print(source.bonus.bonusBoard(10000000)));
// The newest progress may lie in the recovery copies, one string inside another.
assert.equal(ahead({'unfolded-save-v1-recovery':JSON.stringify({kind:1,best:{raw:JSON.stringify({highest:4001})}})}).to,5);
// 8. What the start loads does not grow with the levels: nothing that belongs to a volume is among it.
const reads=f=>[...readFileSync(new URL('dist/'+f,import.meta.url),'utf8').matchAll(/^\s*(?:import|export)\b[^'"\n]*['"]\.\/([\w-]+\.mjs)['"]/gm)].map(m=>m[1]);
const start=new Set(['app.mjs']);for(const f of start)for(const x of reads(f))start.add(x);
assert.deepEqual([...start].filter(f=>/^(?:mail|press|train|mill|endless|fun)-(?:budgets|story|redline|scenes|bonus)|^(?:mailroom|pressroom|nighttrain|millroom|volume-source|catalog-draw|testroom)\.mjs/.test(f)),[]);
// 9. The rooms of HQ come with the start for whoever is near the end of world 1, and later for somebody new.
// They are in the offline copy, and nothing behind that door leads back to it, or the start would wait for ever.
const ROOMS=['cutouts.mjs','floors.mjs','hq.mjs','rooms.mjs'],wants=(...x)=>ahead(...x).heads.map(h=>h.split('?')[0]).filter(f=>ROOMS.includes(f)).sort();
assert.deepEqual([...start].filter(f=>ROOMS.includes(f)),[]);assert.deepEqual(wants({}),[]);assert.deepEqual(wants(at(8)),[]);assert.deepEqual(wants(at(9)),ROOMS);assert.deepEqual(wants(at(1594)),ROOMS);
{const {paths}=await import('./dist/download.mjs');for(const f of ROOMS)assert.ok(paths.includes(f),f);
 const behind=new Set(['hq.mjs']);for(const f of behind)for(const x of reads(f))behind.add(x);for(const f of ['hq-door.mjs','waiting.mjs','app.mjs'])assert.ok(!behind.has(f),f)}
{globalThis.volumesAhead={far:1};const door=await import('./dist/hq-door.mjs?new');assert.ok(!door.roomsHere());assert.deepEqual([door.spotFace(0),door.mapPiece({},0),door.worldSpot({},0),door.spotOffer(0)],['','',-1,'']);
 await door.fetchRooms();assert.ok(door.roomsHere()&&door.spotFace(0));delete globalThis.volumesAhead}
console.log('Volumes passed: '+(LAST-1)+' volumes match their source. A new player loads '+start.size+' modules.');
