// node rocket-spot-test.mjs
// On some levels the free Rocket of a streak, the Popper of a cup of cocoa or a Super Confetti spoils a good deal when it lies
// nearest the middle. Those levels name another free space in dist/rocket-spots.mjs. Nothing else about a
// starting power may change.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {makeLevel,findMatches,legalMoves,move,suggest} from './dist/engine.mjs';
import {placePowers,dealLadder,namedSpot} from './dist/ladder.mjs';
import {ROCKET_SPOTS,POPPER_SPOTS,CONFETTI_SPOTS} from './dist/rocket-spots.mjs';
import {init,prepBoard} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepBenefits,openCase} from './dist/benefits.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {drink,serve} from './dist/cocoa.mjs';
import {bringAlong} from './dist/bring.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {boardMark,wins,laid} from './tune-rocket.mjs';
import {rocketSpoils,rocketMiss,withRocket,ROOM} from './rocket-cost.mjs';

const SPOTS={row:ROCKET_SPOTS,bomb:POPPER_SPOTS,prism:CONFETTI_SPOTS},levels=spots=>Object.keys(spots).map(Number),listed=levels(ROCKET_SPOTS),put=(b,powers,...named)=>{const c=structuredClone(b);return {at:placePowers(c,powers,...named),b:c}};
assert.ok(listed.length>100&&levels(POPPER_SPOTS).length>10);

// A lone power goes to the named space, on the board as a player gets it: with coins and gold paper on it.
for(const [power,spots] of Object.entries(SPOTS))for(const l of levels(spots)){
 const b=laid(l),i=spots[l],{at,b:c}=put(b,[power]);
 assert.ok(l%10&&l>20,'Level '+l);assert.deepEqual(at,[i],'Level '+l);
 assert.deepEqual(put(makeLevel(l),[power]).at,[i]);assert.notDeepEqual(put(b,[power],null).at,[i],'Level '+l+' stays in the middle');
 // An ordinary free piece became a power, and not one thing more.
 const t=b.tiles[i];assert.ok(t.c>=0&&!t.p&&!t.cargo&&!t.red&&!t.coin&&!t.gilded&&!b.obstacles[i]&&!b.concept?.spots?.includes(i),'Level '+l);
 assert.equal(c.tiles[i].p,power);c.tiles[i].p=t.p;assert.deepEqual(c,b);
 // Not beside another power, where it would be a ready-made pair, and no match or dead board at the start.
 b.tiles.forEach((o,j)=>{if(o?.p)assert.ok(Math.abs(i%b.n-j%b.n)+Math.abs(Math.floor(i/b.n)-Math.floor(j/b.n))>1,'Pair on '+l)});
 const d=put(b,[power]).b;assert.equal(findMatches(d).length,0);assert.ok(legalMoves(d).length);
 if(b.concept?.id==='clips')for(const j of b.concept.spots)assert.ok(Math.abs(Math.floor(i/b.n)-Math.floor(j/b.n))>2,'Clip near '+l);
 // Other gifts and every set of two or three keep their places.
 for(const powers of [['row','bomb'],['row','prism'],['row','bomb','prism']])assert.deepEqual(put(b,powers).at,put(b,powers,null).at,powers+' on '+l);
}
// Levels without an entry, bosses and other deals of a listed level are as they were.
for(let l=21;l<=10000;l+=l%10===9?2:1){const b=makeLevel(l);for(const [power,spots] of Object.entries(SPOTS))if(!spots[l]){assert.equal(namedSpot(b,[power]),undefined);assert.deepEqual(put(b,[power]).at,put(b,[power],null).at,'Level '+l)}}
for(const l of listed.slice(0,20))assert.equal(namedSpot(makeLevel(l,3),['row']),undefined);
// A power that joins another gift keeps the usual place, and a taken space gives way to the nearest free one.
for(const [power,spots] of Object.entries(SPOTS)){const b=makeLevel(levels(spots)[0]);assert.ok(namedSpot(b,[power])>=0);for(const more of [{cocoa:true},{streakStart:true},{brought:['row']}])assert.equal(namedSpot({...b,...more},[power]),undefined)}
{const b=makeLevel(listed[0]),one=b.tiles.findIndex((t,i)=>t&&t.c>=0&&!t.p&&!b.obstacles[i]&&!b.concept?.spots?.includes(i)),c={...b,tiles:b.tiles.map((t,i)=>i===one?{...t}:t&&{...t,cargo:true})};assert.deepEqual(placePowers(c,['row']),[one])}

// A board dealt before this rule keeps its Rocket where it lies: after a reload, and when it is opened again.
const fresh=level=>{const s=init({coins:50,highest:level,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1,1:1},equipped:0,boosts:{cut:3,cross:0,prism:0},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null});
 prepareExtras(s);prepBenefits(s);prepSchedule(s);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};return s};
for(const l of listed.filter((_,i)=>i%9===0)){
 const s=fresh(l),b=prepBoard(s,Object.assign(makeLevel(l),{partner:0,charge:0,uses:0})),_=openCase(s,b,false),old=placePowers(b,['row'],null)[0];
 Object.assign(b,{streakStart:true,introduced:true});s.journey=b;
 const was=structuredClone(b.tiles);assert.equal(dealLadder(s,b),null);openCase(s,b,false);assert.deepEqual(b.tiles,was,'Level '+l);
 const back=(await readSave(new Blob([encodeSave(s)]))).journey;assert.deepEqual(back.tiles,was);assert.equal(back.tiles[old].p,'row');
 const end=b=>{while(b.status==='playing'){const m=suggest(b);b=move(b,m.a,m.b).state}return [b.status,b.turn,b.score,b.tiles]};
 assert.deepEqual(end(back),end({...b,tiles:was}),'Level '+l+' goes on as it lay');
 // A new board of the same level, in the same save, gets the better space.
 const t=fresh(l),n=prepBoard(t,Object.assign(makeLevel(l),{partner:0,charge:0,uses:0}));t.streak=6;openCase(t,n,false);assert.equal(n.streakStart,true);assert.equal(n.tiles[ROCKET_SPOTS[l]].p,'row','Level '+l);
}

// A cup of cocoa without a streak puts its Popper on the named space. A Popper already dealt stays.
for(const l of levels(POPPER_SPOTS).filter((_,i)=>i%5===0)){
 const s=fresh(l),b=prepBoard(s,Object.assign(makeLevel(l),{partner:0,charge:0,uses:0}));s.cocoa={got:1,used:0,left:0,day:1,run:-1};
 openCase(s,b,false);s.journey=b;assert.ok(drink(s));const old=structuredClone(b);serve(s,b);assert.equal(b.tiles[POPPER_SPOTS[l]].p,'bomb','Level '+l);
 const at=placePowers(old,['bomb'],null)[0];old.cocoa=true;s.journey=old;const was=structuredClone(old.tiles);assert.equal(serve(s,old),null);
 const back=(await readSave(new Blob([encodeSave(s)]))).journey;assert.deepEqual(back.tiles,was);assert.equal(back.tiles[at].p,'bomb');
}
// So does a Super Confetti that a player brings along.
for(const l of levels(CONFETTI_SPOTS)){
 const s=fresh(l),b=prepBoard(s,Object.assign(makeLevel(l),{partner:0,charge:0,uses:0}));openCase(s,b,false);s.journey=b;s.boosts.prism=1;
 assert.deepEqual(bringAlong(s,b,['prism']),[CONFETTI_SPOTS[l]]);assert.equal(s.boosts.prism,0);
}
// Only a fresh deal puts powers down. Payday and event runs are rebuilt from their moves and never ask for a space.
assert.deepEqual(readdirSync(new URL('./dist/',import.meta.url)).filter(f=>f.endsWith('.mjs')&&/\bplacePowers\(/.test(readFileSync(new URL('./dist/'+f,import.meta.url),'utf8'))),['bring.mjs','cocoa.mjs','ladder.mjs']);

// The spaces were measured on these very boards. A new deal needs a new look.
const rows=readFileSync(new URL('./docs/rocket-spots.csv',import.meta.url),'utf8').trim().split('\n').slice(1).map(r=>r.split(','));
for(const [power,spots] of Object.entries(SPOTS))assert.deepEqual(rows.filter(r=>r[1]===power).map(r=>+r[0]),levels(spots));
for(const [l,power,mark,spot,plain,middle,moved] of rows){
 assert.equal(mark,boardMark(makeLevel(+l)),'Level '+l+' was dealt again. Run LEVELS='+l+' node tune-rocket.mjs');
 assert.equal(+spot,SPOTS[power][l]);assert.ok(+moved>+middle&&+plain-moved<=12,'Level '+l);
}

// The tuners play every candidate with the Rocket in the middle too, and count what it costs.
assert.equal(rocketMiss(.9,.9),0);assert.equal(rocketMiss(.7,.9),0);assert.equal(Math.round(rocketMiss(.9,.6)),30-ROOM);
{const b=makeLevel(9523),was=structuredClone(b),c=withRocket(b);assert.deepEqual(b,was);assert.deepEqual(c.tiles,put(b,['row'],null).b.tiles);
 // 9523 wins by luck and the Rocket breaks it. 9522 does not care.
 const lost=l=>rocketSpoils(makeLevel(l),(b,plain)=>wins({level:l,powers:plain?[]:['row'],named:null,n:96,from:9100001})/96);
 assert.ok(lost(9523)>20);assert.ok(lost(9522)<8);
 assert.equal(rocketSpoils({...b,tiles:b.tiles.map(t=>t&&{...t,cargo:true})},()=>assert.fail('No room, nothing to play')),0);}
for(const tool of ['tune-levels','tune-curve','calibrate-mill','calibrate-train'])assert.match(readFileSync(new URL('./'+tool+'.mjs',import.meta.url),'utf8'),/rocketSpoils\(/,tool+' forgets the Rocket');
console.log(listed.length+' levels name a better space for the free Rocket and '+levels(POPPER_SPOTS).length+' for a Popper, '+levels(CONFETTI_SPOTS).length+' for a Super Confetti. Other gifts, other levels and boards in play are as they were.');
