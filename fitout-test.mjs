// Fitting out the office: what opens when, what it costs, and that nothing paid for is ever lost.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {init} from './dist/progress.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {createSync} from './dist/cloud.mjs';
import {createVault} from './dist/safekeep.mjs';
import {FLOORS,floorPlan,pieceInfo,floorName,crewOf,PAINTS} from './dist/floors.mjs';
import {roomScene,pieceArt} from './dist/rooms.mjs';
import {priceOf,designAt,roomOf,tierOf,spotState,nextSpot,standingOn,floorsToDo,floorsOpen,fitOut,fitAndKeep,validFit,validRooms,prepFit,keepsFit,worldsDone,visitOffice,oldCount} from './dist/fitout.mjs';
import {headquarters,openOffice,officeAct,worldSpot,spotOffer,floorsCard,mapPiece,hotspot,findReady,officeFloor} from './dist/hq.mjs';
import {worldScreen} from './dist/world.mjs';
import {isOpen} from './dist/schedule.mjs';
import {prepareExtras} from './dist/overtime.mjs';
const make=(level,coins=0,more={})=>{const s=init({version:2,highest:level,coins,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,3])),companions:{0:1},equipped:0,streak:0,boosts:{cut:1,cross:1,prism:1},settings:{theme:'dark',musicVolume:50,soundVolume:50},mode:'journey',journey:null,finds:{},seen:{},certified:{},records:{},...more});s.stamps??={};prepareExtras(s);return s};
const round=async s=>readSave(new Blob([encodeSave(s)])),draw=i=>'<b data-s="'+i+'"></b>',DAY=20000;

// Prices, as the critics worked them out.
assert.deepEqual([0,1,2,3,4,5,6,7,8,9,14,999].map(priceOf),[200,300,450,600,800,500,600,700,800,900,900,900]);
{let n=0;for(let w=0;w<5;w++)n+=priceOf(w);assert.equal(n,2350);n=0;for(let w=0;w<FLOORS*5;w++)n+=priceOf(w);assert.equal(n,2350+199*3500)}
// One spot for each finished world, and the party last, once a day.
{const s=make(10,9999);assert.equal(worldsDone(s),0);assert.equal(nextSpot(s,DAY),-1);assert.equal(fitOut(s,0,1,DAY),null);assert.equal(floorsOpen(s),1);
 s.highest=11;assert.equal(spotState(s,0,DAY),'open');assert.equal(spotState(s,1,DAY),'locked');assert.equal(nextSpot(s,DAY),0);
 for(const bad of [[0,0],[0,3],[0,'1'],[-1,1],[1,1],[NaN,1],[1000,1],['0',1]])assert.equal(fitOut(s,...bad,DAY),null);
 assert.deepEqual(fitOut(s,0,2,DAY),{paid:200});assert.equal(s.coins,9799);assert.equal(designAt(s,0),2);assert.equal(fitOut(s,0,2,DAY),null);
 assert.deepEqual(fitOut(s,0,1,DAY),{paid:0});assert.equal(s.coins,9799);assert.equal(s.fit,undefined,'the first pieces stay where they always were');assert.deepEqual(s.extras.rooms,{0:'100'});
 s.highest=51;assert.equal(spotState(s,4,DAY),'rest');fitOut(s,1,1,DAY);fitOut(s,3,2,DAY);assert.deepEqual(s.fit,{spots:'0002'});fitOut(s,2,2,DAY);
 assert.equal(spotState(s,4,DAY),'open');assert.deepEqual(fitOut(s,4,1,DAY),{paid:800});assert.deepEqual(s.fit,{spots:'00021',day:DAY});assert.equal(s.coins,9999-2350);
 s.highest=101;for(let w=5;w<9;w++)assert.ok(fitOut(s,w,1,DAY));assert.equal(spotState(s,9,DAY),'tomorrow');assert.equal(fitOut(s,9,1,DAY),null);assert.equal(nextSpot(s,DAY),-1);
 assert.equal(spotState(s,9,DAY+1),'open');assert.equal(spotState(s,9,DAY-3),'open','a clock that was wrong never locks anybody out');assert.ok(fitOut(s,9,2,DAY+1));
 assert.deepEqual(floorsToDo(s),[]);assert.ok(validFit(s));assert.deepEqual((await round(s)).fit,s.fit);
}
// The floor the player has got to comes first, then begun ones, then the bottom. What is offered can be paid, if anything can.
{const s=make(1594,620);assert.equal(worldsDone(s),159);assert.equal(standingOn(s),31);assert.equal(floorsToDo(s).length,32);assert.equal(nextSpot(s,DAY),155);fitOut(s,155,1,DAY);assert.equal(nextSpot(s,DAY),0,'120 coins: the cheapest one open');
 s.coins=620;assert.equal(nextSpot(s,DAY),156);assert.equal(nextSpot(s,DAY,3),15,'the floor on the screen goes first');s.coins=450;assert.equal(nextSpot(s,DAY),0,'too dear there, so the first one that is not');
 s.coins=23000;for(const w of [156,157,158])fitOut(s,w,2,DAY);assert.equal(nextSpot(s,DAY),0);fitOut(s,40,1,DAY);assert.equal(nextSpot(s,DAY),41,'a begun floor before a bare one');
 let n=0,w,party=0;while((w=nextSpot(s,DAY))>=0&&s.coins>=priceOf(w)){assert.ok(fitOut(s,w,1,DAY));n++;party+=w%5===4}assert.equal(party,1);assert.ok(n>25);assert.ok(validFit(s));await round(s)}
// Saves that bought renovations: 0, 7 and 18 of them, by the old rules.
for(const [n,rooms,level] of [[0,{},400],[7,{0:'121',1:'210',3:'001',4:'100'},301],[18,{0:'111',1:'222',2:'121',3:'212',4:'112',5:'221'},1594]]){
 const s=make(level,5000);s.extras.rooms=structuredClone(rooms);const raw=encodeSave(s),back=await readSave(new Blob([raw]));prepFit(back);
 assert.ok(encodeSave(back)===raw,'carried over to the letter');assert.equal(oldCount(back),n);assert.equal(back.coins,5000);assert.equal(back.fit,undefined);
 for(const [f,code] of Object.entries(rooms)){assert.deepEqual(roomOf(back,+f).slice(0,3),[...code].map(Number));for(let k=0;k<3;k++)if(code[k]!=='0'){assert.equal(spotState(back,f*5+k,DAY),'done');assert.deepEqual(fitOut(back,f*5+k,code[k]==='1'?2:1,DAY),{paid:0});fitOut(back,f*5+k,+code[k],DAY)}}
 assert.ok(encodeSave(back)===raw);
 const had=JSON.stringify(rooms);for(let w;(w=nextSpot(back,DAY))>=0&&back.coins>=priceOf(w);)fitOut(back,w,1,DAY);
 for(const [f,code] of Object.entries(JSON.parse(had)))[...code].forEach((d,k)=>{if(d!=='0')assert.equal(back.extras.rooms[f][k],d)});
}
// A desk could be bought before its floor had a finished world. Its floor still shows.
{const s=make(52,10);s.extras.rooms={1:'200'};assert.equal(floorsOpen(s),2);openOffice(s,{floor:1,today:DAY});assert.match(headquarters(s,draw,DAY),/Petty vault/)}
// Strict, and a damaged field keeps what makes sense.
{const s=make(301);for(const bad of [null,[],'1',{},{spots:1},{spots:'0001000'},{spots:'3'},{spots:'1'},{spots:'0'.repeat(30)+'1'},{spots:'0001',day:0},{spots:'0001',day:1.5},{spots:'0001',day:DAY},{spots:'',day:DAY},{spots:'0001',more:1}]){s.fit=bad;assert.ok(!validFit(s),JSON.stringify(bad));await assert.rejects(round(s).then(x=>x),/./)}
 s.fit={spots:'1102x21'+'0'.repeat(40)+'1',day:-4};prepFit(s);assert.ok(validFit(s));assert.deepEqual(s.fit,{spots:'0002001'.replace(/.$/,'0').replace(/0+$/,'')});
 s.fit={spots:''};assert.ok(validFit(s));prepFit(s);assert.deepEqual(s.fit,{spots:''});delete s.fit;assert.ok(visitOffice(s));assert.ok(!visitOffice(s));await round(s);
 assert.ok(!validRooms({0:'0012'})&&!validRooms({6:'111'})&&!validRooms(null)&&validRooms({0:'120'}))}
// The cloud: furniture may be added or changed, never lost.
{const a={fit:{spots:'00010212'}};assert.ok(keepsFit({},{}));assert.ok(keepsFit({},a));assert.ok(keepsFit(a,{fit:{spots:'000202211'}}));assert.ok(!keepsFit(a,{}));assert.ok(!keepsFit(a,{fit:{spots:'0001021'}}));assert.ok(!keepsFit(a,{fit:{spots:'00010012'}}));
 assert.match(readFileSync('./dist/cloud.mjs','utf8'),/!keepsFit\(a,b\)/)}
// Coins and furniture in one write. A full or overtaken storage buys nothing.
{const disk={},storage={getItem:k=>disk[k]??null,setItem(k,v){if(storage.full)throw Object.assign(new Error('quota'),{name:'QuotaExceededError'});disk[k]=String(v)},removeItem(k){delete disk[k]}};
 const KEY='unfolded-save-v1',s=make(61,1000);disk[KEY]=JSON.stringify(s);
 const one=createVault(KEY,'1',storage),two=createVault(KEY,'1',storage),a=one.load(),b=two.load();prepareExtras(a);prepareExtras(b);
 assert.deepEqual(fitAndKeep(a,5,1,()=>one.store(a),DAY),{paid:500});let kept=JSON.parse(disk[KEY]);assert.equal(kept.coins,500);assert.equal(kept.extras.rooms[1],'100');
 const was=JSON.stringify(b);assert.deepEqual(fitAndKeep(b,0,1,()=>two.store(b),DAY),{failed:true},'the other tab is behind');assert.equal(JSON.stringify(b),was);assert.deepEqual(JSON.parse(disk[KEY]),kept);
 storage.full=true;const mem=JSON.stringify(a);assert.deepEqual(fitAndKeep(a,0,2,()=>one.store(a),DAY),{failed:true});assert.equal(JSON.stringify(a),mem);assert.equal(JSON.parse(disk[KEY]).coins,500)}

// The floors. Each is the same every time, and no two neighbors share a room or a piece.
{const twin=(a,b)=>a.some(x=>b.includes(x)),seen=new Set();
 for(let f=0;f<FLOORS;f++){
  const p=floorPlan(f),q=f?floorPlan(f-1):null;
  for(const o of p.options)assert.equal(new Set(o).size,2);
  assert.ok(p.options[3].every(i=>PAINTS[i][2]===p.room));if(q){assert.notEqual(p.room,q.room);for(const k of [0,1,2])assert.ok(!twin(p.options[k],q.options[k]),'floor '+(f+1)+' repeats spot '+k)}
  assert.ok(!p.options[1].some(x=>p.mates.includes(x)),'two alike on one string');
  seen.add(JSON.stringify([p.room,p.options.map(o=>o[0]),p.crop,p.mirror]));
  for(const k of [0,1,2,3,4])for(const d of [1,2]){const x=pieceInfo(f,k,d);assert.ok(x.name&&x.line&&pieceArt(f,k,d).startsWith('<svg'));assert.doesNotMatch(pieceArt(f,k,d),/undefined|NaN/)}
  assert.ok(floorName(f));assert.ok(crewOf(f).length>=2&&!crewOf(f).includes(24));
 }
 assert.equal(seen.size,FLOORS);
 // Players have paid for these. If this line fails, rooms people own would change.
 let h=0;for(const c of JSON.stringify(Array.from({length:FLOORS},(_,f)=>floorPlan(f))))h=(h*31+c.charCodeAt(0))|0;
 assert.equal(h,RECIPE());}
function RECIPE(){return Number(readFileSync('./fitout-test.mjs','utf8').match(/\/\/ recipe (-?\d+)/)[1])}
// recipe 1459915335
// Every look of a room can be drawn.
for(const code of ['00000','11111','22222','10101','01210'])for(const f of [0,7,31,199]){const html=roomScene(f,[...code].map(Number),{bare:[0,1,2,3,4].filter(k=>code[k]==='0'),draw});assert.doesNotMatch(html,/undefined|NaN/);assert.equal(html.includes(' pale'),code[3]==='0');assert.equal((html.match(/ft-crew/g)||[]).length,code[4]==='0'?0:crewOf(f).length)}

// The page. First visit: one room, one bare spot, one button.
{const s=make(11,260);s.schedule={open:{}};assert.ok(isOpen(s,'hq'));openOffice(s,{today:DAY});let html=headquarters(s,draw,DAY);
 assert.equal((html.match(/class="tb-go"/g)||[]).length,1);assert.doesNotMatch(html,/ft-spots|sh-tabs|ft-floors|ft-see/);assert.match(html,/data-action="ft-fit" data-id="0-1"/);
 const store=()=>true;officeAct(s,{action:'ft-pick',id:'2'},store,DAY);assert.ok(!officeAct(s,{action:'ft-fit',id:'0-1'},store,DAY).fitted,'a stale button buys nothing');
 const r=officeAct(s,{action:'ft-fit',id:'0-2'},store,DAY);assert.equal(r.paid,200);assert.equal(s.coins,60);html=headquarters(s,draw,DAY);assert.match(html,/ft-shower/);assert.match(html,/Every world you finish/);assert.match(html,/data-action="map"/);
 assert.ok(findReady(s,0,0));assert.doesNotMatch(html,/inspect-room/,'not on top of the big moment');openOffice(s,{w:0,today:DAY});assert.match(headquarters(s,draw,DAY),/inspect-room/);assert.match(hotspot(s,0,0),/15 coins/);s.finds['0-0']=true;assert.doesNotMatch(headquarters(s,draw,DAY),/inspect-room/);
 const bad=officeAct(make(11,260),{action:'ft-before'},store,DAY);assert.ok(bad.draw)}
{const s=make(1594,23800);openOffice(s,{today:DAY});const html=headquarters(s,draw,DAY);assert.match(html,/Floor 32 · 0 of 5/);assert.match(html,/data-id="155-1"/);
 {const list=floorsCard(s,DAY);assert.match(list,/All floors/);assert.match(list,/Brass key: Start with/);assert.ok(list.indexOf('You are here')<list.indexOf('>Next<')&&list.indexOf('>Next<')<list.indexOf('The other floors'));assert.equal((list.match(/ft-goto/g)||[]).length,32);assert.doesNotMatch(list,/to fit out/)}
 officeAct(s,{action:'ft-floor',id:31},()=>true,DAY);assert.equal(officeFloor(),31);officeAct(s,{action:'ft-floor',id:32},()=>true,DAY);assert.equal(officeFloor(),31);
 const src=readFileSync('./dist/app.mjs','utf8');for(const a of new Set([...(html+floorsCard(s,DAY)+headquarters(s,draw,DAY)+spotOffer(4)).matchAll(/data-action="([\w-]+)"/g)].map(m=>m[1])))assert.ok(src.includes("case '"+a+"'"),a)}
// Under a finished world: its own spot, or the next one there are coins for, or nothing at all.
{const s=make(21,300);assert.equal(worldSpot(s,1,DAY),1);s.coins=299;assert.equal(worldSpot(s,1,DAY),0);s.coins=199;assert.equal(worldSpot(s,1,DAY),-1);
 const html=worldScreen(s,1,{spot:1});assert.match(html,/data-action="ft-world" data-id="1"/);assert.equal((html.match(/class="dk-go"/g)||[]).length,1);assert.doesNotMatch(html,/world-done/);
 // The red button under the picture only leads there. Coins are spent in the office, with a tap of its own.
 assert.match(html,/<span>See the spot<\/span>/);assert.doesNotMatch(html,/Fit it out/);s.coins=900;openOffice(s,{w:1,from:'world',today:DAY});let page=headquarters(s,draw,DAY);assert.match(page,/ft-fit" data-id="1-1"/);assert.equal(s.coins,900);
 const t=structuredClone(s);officeAct(t,{action:'ft-fit',id:'1-1'},()=>true,DAY);page=headquarters(t,draw,DAY);assert.equal((page.match(/Back to the map/g)||[]).length,1);openOffice(s,{w:1,today:DAY});s.coins=199;
assert.match(worldScreen(s,1,{}),/world-done/);
 assert.equal(mapPiece(s,0),'');s.coins=900;fitOut(s,0,1,DAY);assert.match(mapPiece(s,0),/mp-piece/)}
// Somebody with many finished worlds is told what the page wants, until the first spot is filled.
{const s=make(1594,9000);openOffice(s);assert.match(headquarters(s,()=>''),/left a bare spot\. Pick a look/);officeAct(s,{action:'ft-fit',id:standingOn(s)*5+'-1'},()=>true);assert.equal(s.coins,8500);assert.doesNotMatch(headquarters(s,()=>''),/Pick a look/)}
console.log('Fit-out passed: '+FLOORS+' floors, three kinds of old saves, one write per purchase.');
