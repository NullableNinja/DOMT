import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CREW,brings,rankOf,looksOpen,linesOf,starsOf,pinsOf,SEASONED,validLooks,prepRanks,wearLook,rankUp,nextRank,soonest,worn,framed,sayBox,colorRow,rankNote,soonRow,rankLine} from './dist/ranks.mjs';
import {bossAt} from './dist/boss-order.mjs';
import {BOSSES,COMP} from './dist/office.mjs';
import {CHARMS} from './dist/pet-art.mjs';
import {staffRoom,staffCard} from './dist/staffroom.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {init,today,finishBoard,prepBoard} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {makeLevel} from './dist/engine.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
const draw=(i,extra='')=>'<span class="creature staff-sprite '+extra+'" data-sprite="'+i+'" style="--cx:0%"></span>';
const base=(highest,companions)=>{const s={coins:180,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1,...companions},equipped:0,boosts:{cut:3,cross:3,prism:2},
 settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null};
 init(s);today(s);prepareExtras(s);prepBenefits(s);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};return s};

// Everybody behind a boss has a row: two colors that differ, a pin, four different lines that fit.
const all=COMP.map(c=>c.sprite).filter(Boolean);
assert.deepEqual(Object.keys(CREW).map(Number),all);
const said=all.flatMap(i=>[CREW[i][3],...CREW[i][4]]);assert.equal(said.length,all.length*4);assert.equal(new Set(said).size,said.length);assert.ok(said.every(l=>l.length<56&&l.length>8));
for(const i of all){assert.notEqual(CREW[i][0],CREW[i][1]);assert.ok(CHARMS[CREW[i][2]-1]);}
// Every rank from 2 to the last level brings something.
for(let n=2;n<80;n++)assert.ok(brings(n));assert.equal(brings(1),'');
// Whatever a rank promises is really there on the day, all the way up, and nothing else changes.
for(const i of all){const s=base(100,{[i]:1});let was=null;for(let n=1;n<=70;n++){s.companions[i]=n;const now={line:linesOf(s,i).length,pin:pinsOf(s,i).length,star:starsOf(n)},got=was?Object.keys(now).filter(k=>now[k]!==was[k]):[];
 if(n>8){const want={'One more star':'star','Another line':'line','Another pin':'pin'}[brings(n)];assert.deepEqual(got,[want],i+' at '+n);assert.equal(now[want],was[want]+1)}was=now;assert.equal(new Set(linesOf(s,i)).size,now.line);assert.equal(new Set(pinsOf(s,i)).size,now.pin)}}
assert.deepEqual([14,15,16,20,25,30].map(brings),['One more star','Another line','One more star','Another pin','Another line','Another pin']);assert.ok(SEASONED.every(l=>l.length<56&&!said.includes(l)));
{const s=base(100,{1:1});assert.deepEqual([1,2,4,5,14].map(n=>{s.companions[1]=n;return linesOf(s,1).length}),[0,1,1,4,4]);
 assert.deepEqual([1,2,3,5,6,40].map(n=>{s.companions[1]=n;return looksOpen(s,1)}),[0,0,1,1,2,2]);
 s.companions[1]=1;assert.equal(sayBox(s,1)+colorRow(s,1,draw),'');assert.doesNotMatch(framed(s,1,''),/rk-pin|rk-ring|bright/);
 s.companions[1]=11;assert.match(framed(s,1,''),/bright gold.*rk-ring.*rk-pin.*★ 3/);assert.equal(looksOpen(s,0),0);assert.equal(framed(s,0,'x'),'<div class="tb-portrait">x</div>');}
// A color is put on when its rank is won, stays a choice, and can never be one that is not open.
{const s=base(100,{1:2,7:6});assert.ok(!wearLook(s,1,1)&&!wearLook(s,0,1)&&!wearLook(s,7,3)&&!wearLook(s,7,-1));assert.equal(s.crewLooks,undefined);
 assert.equal(worn(s,draw)(7),draw(7),'whoever was here before keeps the first color');
 s.companions[1]=3;rankUp(s,1);assert.deepEqual(s.crewLooks,{1:1});assert.match(worn(s,draw)(1),/rk-dyed.*--dyed:hue/);assert.ok(wearLook(s,1,0));assert.deepEqual(s.crewLooks,{});assert.ok(wearLook(s,7,2)&&validLooks(s));
 const back=await readSave(new Blob([encodeSave(s)]));assert.deepEqual(back.crewLooks,{7:2});
 for(const crewLooks of [null,[],{1:2},{2:1},{7:0},{7:'2'},{0:1},{24:1},{'07':1},{x:1},JSON.parse('{"__proto__":1}')]){const t={...clone(s),crewLooks};assert.ok(!validLooks(t),JSON.stringify(crewLooks));assert.throws(()=>encodeSave(t),/not a valid/);prepRanks(t);assert.ok(validLooks(t))}
 const mixed={...clone(s),crewLooks:{7:1,2:1}};prepRanks(mixed);assert.deepEqual(mixed.crewLooks,{7:1});
 const old=clone(s);delete old.crewLooks;assert.equal((await readSave(new Blob([encodeSave(old)]))).crewLooks,undefined);}
// The promised level is the one where it happens, for every boss in turn.
{const s=base(301,Object.fromEntries(all.map(i=>[i,2])));
 for(let l=310;l<=600;l+=10){s.highest=l-3;const next=soonest(s),i=BOSSES[bossAt(l)].recruit;assert.equal(next.level,l);assert.equal(next.i,i);assert.equal(nextRank(s,i).level,l);}
 for(const i of all){const x=nextRank(s,i);assert.ok(x.level>=s.highest&&x.level<s.highest+400);}
 assert.equal(nextRank(s,0),null);assert.equal(soonest(base(5,{})),null,'somebody who is not here yet is no rank');}
// Winning it really gives the rank, and nothing about the board knows.
{const s=base(310,{1:2}),b=makeLevel(310),i=BOSSES[bossAt(310)].recruit;s.companions[i]=2;const twin=clone(s);twin.companions[i]=40;twin.crewLooks={[i]:2};
 const play=t=>{const x=makeLevel(310);prepBoard(t,x);return JSON.stringify(x)};assert.equal(play(s),play(twin),'no power in a rank');
 b.status='won';b.score=5000;b.moves=3;finishBoard(s,b);assert.equal(rankOf(s,i),3);assert.equal(s.crewLooks[i],1);assert.match(rankLine(s,i),/reaches rank 3!.*A new color\. Next: a pin\./);}
// The pages.
{const s=base(1604,Object.fromEntries(all.map((i,k)=>[i,k%12+1])));s.equipped=9;const room=staffRoom(s,draw,[]),cards=COMP.map(c=>staffCard(s,c.sprite,draw,[])).join('');
 assert.match(room,/class="rk-soon" data-action="coworker"/);assert.match(cards,/data-action="crew-say"/);assert.match(cards,/data-action="crew-look"/);assert.match(rankNote(s,9),/Level 1,\d\d\d/);
 assert.doesNotMatch(room+cards,/undefined|NaN|stronger|boost|\bbuy\b/i);assert.doesNotMatch(staffCard(s,0,draw,[]),/rk-/);
 const app=readFileSync('dist/app.mjs','utf8');for(const [,a] of (room+cards).matchAll(/data-action="([\w-]+)"/g))assert.ok(app.includes("case '"+a+"'"),a);
 const fresh=base(3,{});assert.doesNotMatch(staffRoom(fresh,draw,[]),/rk-soon|rk-pin/);assert.equal(soonRow(fresh,draw),'');}
console.log('Ranks: '+all.length+' coworkers, every rank shows, no power, strict saves, right levels.');
