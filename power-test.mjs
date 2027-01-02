// A power at the start must never be bad news. Some deals win by luck, and one changed piece spoils it: a
// level can then be won 92 times in a hundred without the free power of a streak and 53 times with it.
// Each power is judged on its own, where the game puts it. An average would hide a bad Rocket.
//
//   node power-test.mjs              the check: a Rocket and a Popper on levels 21-300 and on some that name a
//                                    space for one, and all three powers together on every third level up to 300
//   node power-test.mjs 301 6000     plays every power on a whole stretch, lists such levels and never fails
//   WORKERS=8 node power-test.mjs    threads
import assert from 'node:assert/strict';
import {players,LIMIT} from './tune-rocket.mjs';
import {ROCKET_SPOTS,POPPER_SPOTS} from './dist/rocket-spots.mjs';

// What a streak, a cup of cocoa or a player can lay out, one at a time.
const POWERS=['row','bomb','prism'];
const [first,last]=process.argv.slice(2).map(Number),from=first||21,to=last||(first?first:300),list=[];
for(let l=from;l<=to;l++)if(l%10)list.push(l);
if(!first)list.push(...[...new Set([ROCKET_SPOTS,POPPER_SPOTS].flatMap(t=>Object.keys(t).map(Number).filter(l=>l>to)))].filter((_,i,a)=>i%Math.ceil(a.length/24)===0));
const {ask,stop}=players(),bad=[],todo=[...list],POINTS=x=>Math.round(x)+'%';
const all=l=>first||l<=to&&l%3===0;
const look=async(level,n,from)=>{
 const [plain,...rates]=await Promise.all([[],...POWERS.slice(0,all(level)?3:2).map(p=>[p])].map(powers=>ask({level,powers,n,from})));
 const cost=rates.map(r=>r===null?0:plain-r);
 return {level,plain,rates,cost,mean:cost.reduce((a,b)=>a+b,0)/cost.length};
};
// The check is about the two gifts, one by one, and about all three together. A stretch lists each one.
const worst=r=>Math.max(r.mean,...first?r.cost:r.cost.slice(0,2));
await Promise.all(Array.from({length:12},async()=>{for(let l;(l=todo.shift())!==undefined;){
 // A few plays clear most levels. The rest are played again by others, and 480 plays can still be four points off.
 if(worst(await look(l,48,4100001))<LIMIT-2)continue;
 if(worst(await look(l,480,5100001))<=LIMIT)continue;
 const r=await look(l,1440,6100001);if(worst(r)>LIMIT)bad.push(r);
}}));
stop();
bad.sort((a,b)=>worst(b)-worst(a));
console.log(list.length+' levels'+(first?' from '+from+' to '+to:'')+'. A starting power costs more than '+LIMIT+' points on '+bad.length+(bad.length?': '+bad.map(r=>r.level+' ('+POINTS(r.plain)+' without, '+r.rates.map((x,i)=>POWERS[i]+' '+(x===null?'-':POINTS(x))).join(', ')+')').join('; '):'')+'.');
if(!first)assert.equal(bad.length,0,'A free power makes these levels harder. Run tune-rocket.mjs for them');
