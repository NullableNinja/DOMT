// A game can be played again from its text, move for move, to the very same board.
import assert from 'node:assert/strict';
import {makeLevel,legalMoves,bookFolds,canShuffle,FOLDS} from './dist/engine.mjs';
import {bonusBoard} from './dist/bonus.mjs';
import {paydayBoard} from './dist/payday.mjs';
import {OPENING} from './dist/opening-bonus.mjs';
import {onDuty,ready} from './dist/crew.mjs';
import {act,core,printOf,headOf,textOf,packActions,replay,readGame} from './dist/replay.mjs';
import {fileBoard,FIRST_FILE} from './dist/today-file.mjs';
let seed=20270102;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
const counts={games:0,actions:0,won:0,lost:0,longest:0,kinds:{},ms:0};
function choose(s){
 if(s.status==='lost')return s.day==null&&!s.payday&&!s.bonus&&rnd(3)===0?{k:'on',...(rnd(2)?{party:true}:{})}:null;
 const plain=!s.payday&&!s.bonus,r=rnd(100);
 if(plain&&r<3&&canShuffle(s))return {k:'shuffle'};
 if(plain&&r<4)return {k:'more'};
 if(!s.payday){
  const any=()=>{let i;do i=rnd(s.mask.length);while(!s.mask[i]);return i};
  if(r<12&&s.day==null&&ready(s))return {k:'skill',a:any()};
  if(r<17)return {k:'tool',id:['cut','cross','prism'][rnd(3)],a:any()};
  if(r<26){const id=Object.keys(FOLDS)[rnd(5)],all=bookFolds(s,id);if(all.length){const [a,b]=all[rnd(all.length)];return {k:'fold',id,a,b}}}
 }
 const all=legalMoves(s);if(!all.length)return null;
 const m=all[rnd(all.length)];return rnd(2)?{k:'swap',a:m.a,b:m.b}:{k:'swap',a:m.b,b:m.a};
}
export function playOne(start){
 let s=start;const head=headOf(s,'2.9.3'),list=[];
 for(let tries=0;tries<400&&list.length<90;tries++){
  const x=choose(s);if(!x)break;
  const r=act(s,x,{record:list.length%2===0});if(!r)continue;
  list.push(x);counts.kinds[x.id||x.k]=(counts.kinds[x.id||x.k]||0)+1;s=r.state;
 }
 return {s,list,text:textOf(head,packActions(list,s.n),printOf(s))};
}
function check(start,name){
 const g=playOne(start),t=performance.now(),again=replay(g.text);counts.ms+=performance.now()-t;
 assert.ok(again.ok,name+': '+again.why);
 assert.deepEqual(again.actions.map(x=>x.b===undefined?{...x}:x),g.list,name);
 const sort=x=>JSON.parse(JSON.stringify(core(x)));
 assert.deepEqual(sort(again.states.at(-1)),sort(g.s),name);
 counts.games++;counts.actions+=g.list.length;counts.won+=g.s.status==='won';counts.lost+=g.s.status==='lost';
 if(g.text.length>counts.longest){counts.longest=g.text.length;counts.text=name+' '+g.text}
 (counts.sizes??=[]).push(g.text.length);
 return g;
}
const levels=[];
for(let l=1;l<=6000;l+=37)levels.push(l);
for(let l=10;l<=6000;l+=130)levels.push(l);            // bosses, in every volume
levels.push(6001,6500,7777,9999,12345);
for(const l of levels){
 const b=onDuty(makeLevel(l),l%24);b.moves+=2;b.initialMoves=b.moves;b.charge=l%9;if(l%5===0)b.superConfetti=true;
 if(l%3===0){const i=b.tiles.findIndex((t,i)=>t&&t.c>=0&&!t.p&&!t.cargo&&!t.red&&!b.obstacles[i]);if(i>=0)b.tiles[i].p='row'}
 check(b,'Level '+l);
}
const bonus=[OPENING];for(let n=1;n<=600;n+=17)bonus.push(n);
for(const n of bonus)check(bonusBoard(n),'Bonus '+n);
for(let n=1;n<=600;n+=29)check(paydayBoard(n),'Payday '+n);
for(let d=0;d<30;d++){const b=onDuty(fileBoard(FIRST_FILE+d),0);b.day=FIRST_FILE+d;check(b,'File '+d)}
// Nothing odd gets in, and a board that changed says so.
const g=check(onDuty(makeLevel(62),3),'Level 62'),parts=g.text.split('!');
for(const bad of ['',null,'x',parts.slice(0,6).join('!'),g.text+'!1',g.text.replace('g1','g9'),g.text+'x'.repeat(3000)])assert.equal(replay(bad).ok,false);
assert.equal(replay([...parts.slice(0,4),'zzz',...parts.slice(5)].join('!')).why,'changed');
assert.equal(replay([...parts.slice(0,6),'zzz'].join('!')).why,'changed');
assert.equal(readGame(g.text).version,'2.9.3');
counts.sizes.sort((a,b)=>a-b);counts.middle=counts.sizes[counts.sizes.length>>1];delete counts.sizes;
console.log(counts.games,'games with',counts.actions,'actions end on the same board.',counts);
