// Levels that players draw: the link, the rules of the table, a fair game, the gauge and the shelf.
import assert from 'node:assert/strict';
import {TYPES,TINTED,FIRST,SECOND,LONGEST,KINDS,writeLevel,readLevel,writeCard,readCard,readMade,madeLink,sound,formed,isNewer,unknownType,titleOf} from './dist/maker-code.mjs';
import {newDraft,missing,stuck,madeBoard,surprise,paint,setJob,setColors,tray,STARTERS} from './dist/maker.mjs';
import {games,sofa,feel,fitting,measure,visibleIdeas,GAMES} from './dist/maker-sim.mjs';
import {clean,openShelf,packShelf,unpackShelf,joinShelf,SHELF,KEY} from './dist/maker-store.mjs';
import {move,legalMoves,findMatches,OBSTACLES} from './dist/engine.mjs';
import {offerSheet,friendSheet,sendText} from './dist/maker-ui.mjs';
import {readPass} from './dist/pass.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {init} from './dist/progress.mjs';
import {isOpen,prepSchedule,clearAhead,introduce,SCHEDULE,QUIET_START,GAP} from './dist/schedule.mjs';
import {casual} from './casual-player.mjs';
let n=20270102;const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296},rnd=k=>Math.floor(rand()*k);
const veteran={highest:6000,seen:{}},beginner={highest:60,seen:{}};
const defaults=()=>({coins:180,highest:1,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:2,cross:1,prism:1},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null,trial:null});
let checks=0;const ok=(x,m)=>{assert.ok(x,m);checks++},eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++};

// ---- The list in the link may only grow at its end. ----
eq(TYPES.slice(0,44).join(),'crate,bubble,tape,slime,ink,glue,envelope,frost,laminate,staple,wax,cocoon,ribbon,scorch,foil,corrugated,elementseal,press,shutter,cache,crease,colorlock,safe,cabinet,copier,shredder,mailbox,archivebox,desk,vault,memo,payroll,spotlight,carbon,paperwork,blackout,lanyard,clock,magnet,contract,overtime,docket,audit,receipt');
ok(!TYPES.some(unknownType));eq([FIRST.length,SECOND.length,new Set(FIRST).size,new Set(SECOND).size],[32,32,32,32]);
ok(!TYPES.some(t=>['flap','pod','permit','printer'].includes(t)));
const wild=(dense,kinds,n)=>{
 const l={n,colors:4+rnd(3),moves:5+rnd(56),seed:rnd(65536),face:rnd(24),title:[rnd(32),rnd(32)],goals:[]},ks=[...TYPES].sort(()=>rand()-.5).slice(0,kinds);let tints=0;
 for(const c of [0,1,2].slice(0,1+rnd(3)))l.goals.push({c,total:5*(1+rnd(12))});
 l.mask=Array.from({length:n*n},()=>rand()<.9);
 l.obstacles=l.mask.map(x=>{if(!x||rand()>dense)return null;const type=ks[rnd(ks.length)];if(!TINTED.includes(type))return {type};return tints++<12?{type,color:rnd(l.colors)}:null});return l;
};
// A level of today, for good: links that are out there must always open.
const KEPT='MwCEkGe0lfv________9ABgAAAACqAAAAAAFUAAAAAAKc2';
{const l=readLevel(KEPT);ok(l);eq([l.n,l.colors,l.moves,titleOf(l),l.goals,l.obstacles.filter(Boolean).length],[8,5,32,'The Frozen Rocket',[{c:1,total:10}],8]);eq(writeLevel(l),KEPT)}
for(let k=0;k<1500;k++){const l=wild(rand(),1+rnd(KINDS),6+rnd(4)),code=writeLevel(l);ok(code.length<=LONGEST);eq(readLevel(code),l)}
ok(('https://nullableninja.github.io/DOMT/'+madeLink('x'.repeat(LONGEST))+'/12345').length<=134);
// ---- Anything else is refused, and quickly. ----
const sample=writeLevel(wild(.3,3,8)),abc='ABCXYZabcxyz0189-_';
for(let k=0;k<20000;k++){const i=rnd(sample.length),x=sample.slice(0,i)+abc[rnd(abc.length)]+sample.slice(i+1);if(x!==sample)assert.equal(readLevel(x),null)}checks++;
for(let k=0;k<20000;k++){const x=Array.from({length:10+rnd(75)},()=>abc[rnd(abc.length)]).join(''),l=readLevel(x);if(l){assert.ok(sound(l));madeBoard(l)}}checks++;
for(const x of [null,undefined,7,{},'','x',sample+'A',sample.slice(0,-1),'A'.repeat(5000),sample+'\n','<script>'])eq(readLevel(x),null);
for(const x of ['#file/m1/'+sample+'/','#file/m1/'+sample+'/AAAAA','#file/m1/'+sample+'/12','#file/m1/'+sample+'/12345/'+'x'.repeat(601),'#file/m1/../'+sample,'#file/m1/'+sample+'?a=1',' #file/m1/'+sample,'#file/m1/'+'A'.repeat(1e6)])eq(readMade(x),null);
eq(readPass('#file/m1/'+sample),null,'an older game calls it damaged');
for(const c of [{maker:true,face:23,moves:127,seconds:3599},{maker:false,face:0,moves:1,seconds:1}]){const t=writeCard(c);eq([t.length,readCard(t)],[5,c])}
for(const c of [{maker:true,face:24,moves:5,seconds:5},{maker:true,face:1,moves:0,seconds:5},{maker:true,face:1,moves:128,seconds:5},{maker:true,face:1,moves:5,seconds:3600},{maker:1,face:1,moves:5,seconds:5}])eq(writeCard(c),null);
{const c=writeCard({maker:true,face:3,moves:7,seconds:48}),p=readMade('#file/m1/'+sample+'/'+c+'/a-recording_1');eq([p.code,p.card.moves,p.recording],[sample,7,'a-recording_1']);eq(readMade('#file/m1/'+sample).card,null)}

ok(isNewer('#file/m2/whatever!')&&isNewer('#file/m12/'+sample)&&!isNewer('#file/m1/'+sample)&&!isNewer('#file/m0/x')&&!isNewer(null));eq(readMade('#file/m2/'+sample),null);
// ---- The table. ----
const empty=newDraft();ok(formed(empty)&&!sound(empty));ok(missing(empty).job);
const put=(cells,type,l=empty)=>{for(const i of cells)l=paint(l,i,type);return l};
ok(!missing(put([27,28],'crate')));eq(put([27],'crate').obstacles[27],{type:'crate'});
ok(missing(put(empty.mask.flatMap((_,i)=>i<50?[i]:[]),'cut',put([60],'crate'))).text.startsWith('Too tight'));
{ // A crate alone in a far corner, behind a cut, can never be reached. The table shows which one it is.
 const l=put([1,8,9],'cut',put([0],'crate',put([40],'slime')));eq(missing(l).cells,[0]);
 eq(stuck(put([1,8,9],'cut',put([0],'receipt',put([40],'slime')))),[],'a receipt is filled from anywhere')}
eq(missing(put([3],'desk',put([11],'cut'))).cells,[3],'a desk opens from above or below');ok(!missing(put([3],'archivebox',put([11],'cut'))));
eq(stuck(put([9,10,11,17,18,19,25,26,27],'corrugated')),[],'the middle one comes free in the end');
ok(missing(put(empty.mask.map((_,i)=>i),'staple')),'everything stapled has no first move');
ok(typeof put(TYPES.slice(0,KINDS).map((_,i)=>i),'crate')==='object');
{let l=empty;TYPES.slice(0,KINDS).forEach((t,i)=>{l=paint(l,i,t)});eq(typeof paint(l,20,TYPES[KINDS]),'string');eq(typeof paint(l,0,TYPES[KINDS]),'object')}
{let l=paint(empty,5,'receipt');const c=l.obstacles[5].color;l=paint(l,5,'receipt');eq(l.obstacles[5].color,(c+1)%5);l=setColors({...l,obstacles:l.obstacles.map(o=>o&&{...o,color:4})},4);ok(l.obstacles[5].color<4);ok(formed(l))}
{let l=empty;for(const c of [0,1,2])l=setJob(l,c,1);eq(typeof setJob(l,3,1),'string');eq(setJob(l,0,-1).goals.length,2);for(let k=0;k<20;k++)l=setJob(l,1,1);eq(l.goals[1].total,60)}
eq(tray({highest:1,seen:{}}),STARTERS);ok(tray(veteran).length>35);ok(tray({highest:1,seen:{safe:true}}).includes('safe'));
for(let k=0;k<400;k++){const save=k%2?veteran:beginner,l=surprise(save,rand);assert.equal(missing(l),null);assert.ok(sound(l)&&l.obstacles.every(o=>!o||tray(save).includes(o.type)))}checks++;

// ---- The same board and the same refills for everybody, and nothing a link can do breaks the game. ----
const same=s=>JSON.stringify(s);
for(let k=0;k<40;k++){
 const l=surprise(veteran,rand),a=madeBoard(l),b=madeBoard(readLevel(writeLevel(l)));eq(same(a),same(b));ok(!findMatches(a).length&&a.tiles.every(t=>!t?.p));
 for(let t=0;t<12&&a.status==='playing';t++){const m=legalMoves(a)[t%legalMoves(a).length];move(a,m.a,m.b,{inPlace:true,record:false});move(b,m.a,m.b,{inPlace:true,record:false})}
 eq(same(a),same(b));
}
let played=0,longest=0;
for(let k=0;k<250;k++){ // the strangest levels that pass the checks
 const l=wild(rand()*.7,1+rnd(KINDS),6+rnd(4));if(missing(l))continue;played++;
 const s=madeBoard(l);ok(s.goals.length<=4);
 for(const me=sofa(k);s.status==='playing';){const at=performance.now(),m=me(s);assert.ok(m,'always a move');assert.ok(move(s,m.a,m.b,{inPlace:true}).valid);longest=Math.max(longest,performance.now()-at)}
}
ok(played>80,'enough strange levels, '+played);ok(longest<400,'no move takes long, '+longest);

// ---- Best moves and best time may come from two games, so no text makes them one. ----
{
 const code=KEPT,at=(maker,own)=>{const link=madeLink(code,{maker,face:3,moves:7,seconds:48}),p=readMade(link);return offerSheet(p,link,madeBoard(p.level),()=>'',{own,rules:[],fresh:false})};
 ok(at(true).includes('A friend made this. Best moves: 7. Best time: 0:48.'));ok(at(false).includes('<h2>Best moves: 7. Best time: 0:48.</h2>'));
 ok(at(false,{m:9,t:60}).includes('A friend played your level. Best moves: 7. Best time: 0:48.'));
 const p=readMade(madeLink(code,{maker:true,face:3,moves:7,seconds:48})),sheet=friendSheet({status:'won'},p,{moves:6,seconds:50},{m:6,t:50},()=>'',0,false);
 ok(sheet.includes('<small>Their bests</small>')&&sheet.includes('<small>You</small>')&&!sheet.includes('>Them<'));
 eq(sendText(true,'The Frozen Cookie',{m:7,t:48}),'I made a level: The Frozen Cookie. Best moves: 7. Best time: 0:48. Can you beat them?');
 eq(sendText(false,'The Frozen Cookie',{m:7,t:48}),'I played The Frozen Cookie. Best moves: 7. Best time: 0:48. Your turn.');
 for(const t of [at(true),at(false),sheet,sendText(true,'x',{m:7,t:48}),sendText(false,'x',{m:7,t:48})])ok(!/moves and \d/.test(t));
}

// ---- The gauge plays like the player the rest of the game is measured with. ----
for(let k=0;k<30;k++){const s=madeBoard(surprise(k%2?veteran:beginner,rand)),a=sofa(k),b=casual(k);while(s.status==='playing'){const x=a(s);assert.deepEqual(x,b.choose(s));move(s,x.a,x.b,{inPlace:true,record:false})}}checks++;
{
 const l=put([27,28,35,36],'crate'),hard=put([18,19,20,21,26,27,28,29,34,35,36,37],'corrugated');
 const all=l=>{const g=games(madeBoard(l));let r;do r=g.next();while(!r.done);return r.value},easy=all(l),tough=all(hard);
 eq(easy.length,GAMES);eq(feel(easy,60),0);eq(feel(tough,6),3);ok(fitting(easy)<fitting(tough));ok(feel(tough,fitting(tough))===1||fitting(tough)===60);
 let steps=0;await new Promise(go=>measure(madeBoard(l),t=>{eq(t,easy);go()},f=>{steps++;setImmediate(()=>f({timeRemaining:()=>3}))}));ok(steps>1);
 let called=false;const stop=measure(madeBoard(l),()=>{called=true},f=>setImmediate(()=>f()));stop();await new Promise(go=>setTimeout(go,60));ok(!called);
 // A hint may not know what falls in next.
 const a=madeBoard(hard),b=structuredClone(a);b.rng^=12345;eq(visibleIdeas(a),visibleIdeas(b));ok(visibleIdeas(a).every(m=>move(a,m.a,m.b).valid));
}

// ---- The shelf. ----
const box=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),m}};
const code=k=>writeLevel({...put([27],'crate'),seed:k});
{
 const store=box(),s=openShelf(store);ok(s.put(code(1)));ok(s.put(code(2),code(1)));eq(s.data.own.map(r=>r.code),[code(2)],'a try that nobody beat is replaced');
 let r=s.beat(code(2),true,14,61);eq([r.m,r.t,r.first,r.prize],[14,61,true,true]);r=s.beat(code(2),true,16,40);eq([r.m,r.t,r.moves,r.time,r.prize],[14,40,false,true,false]);
 s.put(code(3),code(2));eq(s.data.own.length,2,'a beaten one stays');
 for(let k=10;k<60;k++)s.put(code(k));eq(s.data.own.length,SHELF);ok(s.full&&!s.put(code(99)));s.drop(code(3));ok(s.put(code(99)));
 s.meet(code(500),{maker:true,face:3,moves:7,seconds:48});eq(s.beat(code(500),false,9,30).prize,true);
 for(let k=600;k<630;k++)s.meet(code(k),null);eq(s.data.friends.length,20);
 eq(clean(JSON.parse(store.getItem(KEY))),s.data);
}
for(const junk of [null,7,[],{v:2},{v:1,own:'x',friends:{},draft:4,won:null},{v:1,own:[null,{code:'<b>'},{code:code(1),m:-4,t:'9'},{code:code(1)}],draft:{level:{n:99}}}]){const s=clean(junk);ok(s.own.every(r=>readLevel(r.code)));eq(s.draft,null)}
eq(clean({v:1,own:[{code:code(1),m:-4,t:'9',evil:1}]}).own,[{code:code(1)}]);
{const s=openShelf({getItem(){throw Error()},setItem(){throw Error()}});ok(s.put(code(1)));ok(!s.keep(),'without storage it still draws')}

// ---- Backup: the shelf rides in front, and a game that does not know it reads the same save. ----
{
 const save=init(defaults()),raw=encodeSave(save),s=openShelf(box());s.put(code(1));s.beat(code(1),true,14,61);s.put(code(2));s.meet(code(3),{maker:true,face:3,moves:7,seconds:48});
 eq(packShelf(raw,openShelf(box()).data),raw,'an empty shelf changes nothing');
 const file=packShelf(raw,s.data);ok(file!==raw);eq(JSON.parse(file),JSON.parse(raw));ok(await readSave(new Blob([file])));
 const back=unpackShelf(file);eq([back.own,back.friends,back.won],[s.data.own,s.data.friends,s.data.won]);
 eq(unpackShelf(raw),null);eq(unpackShelf('{"version":"makes1:11 o.'+'x'.repeat(50000)+'",'),null);
 const mixed=joinShelf({...s.data,own:[{code:code(1),m:20,t:9},{code:code(7)}]},back);eq(mixed.own.find(r=>r.code===code(1)),{code:code(1),m:14,t:9});eq(mixed.own.length,3);
 // The fullest shelf still comes back whole.
 const full=openShelf(box());for(let k=0;k<SHELF;k++){let l;do l=wild(.9,7,9);while(!sound(l));full.put(writeLevel(l));full.beat(full.data.own[0].code,true,100,3000)}
 for(let k=0;k<20;k++)full.meet(writeLevel(wild(.9,7,9)),{maker:true,face:3,moves:7,seconds:48});
 const big=unpackShelf(packShelf(raw,full.data));eq([big.own.length,big.friends.length],[SHELF,20]);
}
{const s=init(defaults());s.schedule={open:{}};for(const f of SCHEDULE)if(!QUIET_START.includes(f.id)&&f.at<114){s.highest=f.at;introduce(s,f.id)}eq([114,116,117,121].map(n=>{s.highest=n;return clearAhead(s)}),[true,true,false,false]);
 for(const f of SCHEDULE)if(!QUIET_START.includes(f.id))ok(Math.abs(f.at-114)>=GAP,f.id)}
// ---- The opening leaves no mark in the save, because older versions refuse marks they do not know. ----
{const s=init(defaults());s.highest=113;prepSchedule(s);ok(!isOpen(s,'maker'));s.highest=114;ok(isOpen(s,'maker'));const old={...init(defaults()),highest:200,schedule:undefined};prepSchedule(old);ok(!('maker' in old.schedule.open)&&isOpen(old,'maker'));ok(SCHEDULE.find(f=>f.id==='maker').at===114)}
console.log('Level maker: '+checks+' checks, '+played+' strange levels played, slowest move '+longest.toFixed(1)+' ms');
