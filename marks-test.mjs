// Marks on pieces: two kinds at most, one new kind at a time, each explained once, and never
// a change to the board under them. The same levels are dealt with and without marks here;
// coins-test.mjs and caseweek-test.mjs play them through.
import assert from 'node:assert/strict';
import {makeLevel,CAMPAIGN_LENGTH} from './dist/engine.mjs';
import {marksOn,markDue,mayAdd,mayFind,told,untold,seenKey,KINDS,MAX_KINDS,MARK_KEYS} from './dist/marks.mjs';
import {openCase,prepBenefits,collectBenefits} from './dist/benefits.mjs';
import {init,today,prepBoard} from './dist/progress.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepEvents} from './dist/events.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {markInfo,spaceRows,boardList,boardSheet,coinNote,itemNote} from './dist/guide.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
const save=(level,x={})=>{const s={coins:100,highest:level,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0},settings:{theme:'dark',music:true,sound:true,motion:true,musicVolume:40,soundVolume:72,muted:false},mode:'journey',journey:null,trial:null,seen:{},...x};init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepEvents(s);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};return s};
const deal=(s,level,mode='journey')=>{s.mode=mode;const b=makeLevel(level);b.partner=0;b.charge=b.uses=0;prepBoard(s,b);openCase(s,b);return s[mode]=b};
const bare=b=>JSON.stringify(b,(k,v)=>['coin','clue','gilded'].includes(k)?undefined:v);
const all=Object.fromEntries(MARK_KEYS.map(k=>[k,true]));

// The owner's case: level 96, a save from before the schedule, told nothing.
{const s=save(96,{seen:{coins:true}}),order=[];
 assert.ok(Object.entries(s.schedule.open).every(([id,n])=>n===(id==='events'?4:0)));
 for(let level=96;level<=102;level++){
  s.highest=level;const b=deal(s,level),fresh=marksOn(s,b).filter(k=>!s.seen[seenKey(k)]);
  assert.ok(fresh.length<=1,'level '+level+' brings '+fresh);assert.ok(marksOn(s,b).length<=MAX_KINDS);
  const due=markDue(s,b);assert.equal(due?.kind,fresh[0]);
  if(due){told(s,b,due.kind);order.push([level,due.kind]);assert.equal(markDue(s,b),null)}
 }
 assert.deepEqual(order,[[96,'gold'],[97,'coin']]);
}
// A board he was half way through, dealt with both, keeps them and explains one.
{const s=save(97,{seen:{coins:true}}),b=makeLevel(97);b.partner=0;b.charge=b.uses=0;prepBoard(s,b);b.introduced=true;s.journey=b;
 const free=b.tiles.map((t,i)=>t&&t.c>=0&&!t.p&&!b.obstacles[i]?i:-1).filter(i=>i>=0);b.tiles[free[0]].coin=true;b.tiles[free[2]].gilded=true;
 const back=await readSave(new Blob([encodeSave(s)]));assert.equal(marksOn(back,back.journey).length,2);
 const due=markDue(back,back.journey);told(back,back.journey,due.kind);
 assert.equal(markDue(back,back.journey),null);
 const again=await readSave(new Blob([encodeSave(back)]));assert.equal(again.journey.told,due.kind);assert.equal(again.seen[seenKey(due.kind)],true);assert.equal(markDue(again,again.journey),null,'not after a reload either');
 // Swept away before it could be read: the same one comes back, and no other.
 untold(again,due.kind);assert.equal(markDue(again,again.journey).kind,due.kind);
 for(const spoil of [f=>f.journey.told='<b>',f=>f.journey.told=true,f=>f.seen['mark-coin']='yes']){const f=JSON.parse(encodeSave(back));spoil(f);await assert.rejects(readSave(new Blob([JSON.stringify(f)])),spoil.toString())}
 // A mark nobody knows is left out. It never costs the player the whole file.
 const f=JSON.parse(encodeSave(back));f.seen['mark-star']=true;const clean=await readSave(new Blob([JSON.stringify(f)]));assert.ok(!('mark-star' in clean.seen));assert.equal(clean.seen[seenKey(due.kind)],true);
}
// A new player: nothing on the first ten levels, coins at 26, and never two new kinds together.
{const s=save(1),met=[];s.schedule={open:{}};
 for(let level=1;level<=130;level++){
  s.highest=level;if(level===37)s.schedule.open.shredder=37;if(level===108)s.schedule.open.gold=108;
  const b=deal(s,level),due=markDue(s,b);assert.ok(marksOn(s,b).length<=MAX_KINDS);
  if(level<=10)assert.equal(due,null);
  if(due){met.push([level,due.kind]);told(s,b,due.kind)}
  s.stars[level]=3;
 }
 assert.deepEqual(met.map(x=>x[1]),['coin','gold']);assert.equal(met[0][0],26);
 console.log('A new player meets '+met.map(([l,k])=>k+' at '+l).join(', ')+'.');
}
// An old save on an early level, or a replay of one, stays quiet there.
for(const level of [4,8]){const s=save(level);assert.deepEqual(marksOn(s,deal(s,level)),[])}
{const s=save(60);assert.deepEqual(marksOn(s,deal(s,8,'replay')),[]);assert.deepEqual(marksOn(s,deal(s,20,'replay')),[])}
// Marks are paint: the board, its goals and its random number stay byte for byte.
{let n=0;const kinds={};
 for(let level=1;level<=CAMPAIGN_LENGTH;level+=13){
  const s=save(level,{seen:{...all}}),plain=makeLevel(level);plain.partner=0;plain.charge=plain.uses=0;prepBoard(s,plain);
  const b=deal(s,level);assert.equal(bare(b),bare(plain),'level '+level);
  const on=marksOn(s,b);assert.ok(on.length<=MAX_KINDS);kinds[on.join('+')]=(kinds[on.join('+')]||0)+1;n++;
 }
 console.log(n+' deals identical under their marks. Together: '+Object.entries(kinds).map(([k,v])=>(k||'none')+' '+v).join(', ')+'.');
}
// Golden Paper that turns up during play waits for room, and for a player who knows it.
for(const [seen,level,ok] of [[all,41,true],[all,21,true],[{'mark-coin':true},21,false]]){
 const s=save(level,{seen:{...seen}}),b=deal(s,level);b.turn=1;assert.equal(mayFind(s,b),ok);
 for(let k=0;k<400;k++){b.rng=(b.rng+0x9e3779b1)>>>0;collectBenefits(s,b,[{kind:'clear',indices:[]}])}
 assert.equal(b.tiles.some(t=>t?.gilded),ok);assert.ok(marksOn(s,b).length<=MAX_KINDS);
}
// Words: one short sentence each, for every mark, every space and every list.
{const s=save(96,{seen:{...all}});const b=deal(s,96);
 for(const k of KINDS){const x=markInfo(s,b,k);assert.ok(x.name&&x.art);assert.ok(x.text.length<=56,x.text);assert.equal((x.text.match(/[.!?]/g)||[]).length,1,x.text)}
 const gold=b.tiles.findIndex(t=>t?.gilded),coin=b.tiles.findIndex(t=>t?.coin);
 assert.equal(spaceRows(s,b,gold)[0].name,'Golden Paper');assert.equal(spaceRows(s,b,coin)[0].name,'Coin');assert.equal(spaceRows(s,b,gold,{hints:[gold,gold+1]})[0].name,'Hint');
 assert.notEqual(spaceRows(s,b,gold,{gold:false})[0].name,'Golden Paper');
 const list=boardList(s,b);assert.deepEqual(list.marks.map(x=>x.name),['Golden Paper','Coin']);{const on=[...new Set(b.obstacles.filter(Boolean).map(o=>o.type))];assert.ok(on.length&&on.every(k=>list.obstacles.includes(k)))};assert.deepEqual(list.powers,[]);
 assert.equal(coinNote(3),'+3 coins');assert.equal(coinNote(1),'+1 coin');
 const week=s.benefits.case.weeks;s.journey.level=97;for(const k of Object.keys(week))delete week[k];
 const {thisWeek}=await import('./dist/caseweek.mjs');week[thisWeek()]={n:0,p:0,t:0,k:3,q:0};assert.match(itemNote(s),/: 3 of \d+$/);
}
let spaces=0;
for(let level=1;level<=10000;level+=level<3000?29:173){const s=save(Math.min(level,200),{seen:{...all}}),b=makeLevel(level);
 for(let i=0;i<b.tiles.length;i++)if(b.mask[i]){const rows=spaceRows(s,b,i);assert.ok(rows.length>=1&&rows.length<=3,level+' '+i);for(const x of rows)assert.ok(x.name&&x.text&&!/undefined|NaN|  /.test(x.name+x.text+x.art),level+' '+JSON.stringify(x));spaces++}
 assert.ok(!/undefined|NaN/.test(boardSheet(s,b)));
}
console.log(spaces+' spaces explained, one to three lines each. Marks are told once, one new kind a level.');
