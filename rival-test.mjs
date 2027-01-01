import assert from 'node:assert/strict';
import {rivalBoard,rivalInfo,rivalWon,rivalOpen,rivalHUD,rivalIntro,rivalMeta,rivalMenu,rivalResult,rivalAnnouncement,fileRival,afterRivalMove} from './dist/rival.mjs';
import {legalMoves,suggest,move,findMatches} from './dist/engine.mjs';
import {policy} from './play-policy.mjs';
const seed=(id,k)=>(Math.imul(k,2654435761)+1103*id)>>>0;
function play(id,choose){
 let s=rivalBoard(id),log=[];
 while(s.moves){
  const {a,b}=choose(s);
  const r=move(s,a,b,{record:false,inPlace:true});assert.ok(r.valid);
  s=r.state;log.push(s.score)
 }
 return log;
}
const trials=320;
const base=(id,k)=>play(id,policy(seed(id,k)).choose);
function calibrate(id){
 const runs=Array.from({length:trials},(_,k)=>({log:base(id,k),k})).sort((a,b)=>a.log.at(-1)-b.log.at(-1));
 const hint=play(id,suggest).at(-1);
 const rand=Array.from({length:100},(_,k)=>{
  let n=seed(id,k);
  return play(id,s=>{const m=legalMoves(s);n=(Math.imul(n,1664525)+1013904223)>>>0;return m[n%m.length]}).at(-1);
 }).sort((a,b)=>a-b);
 const pct=p=>runs[Math.floor(p*runs.length)].log.at(-1);
 const idx=Math.floor((.20+.018*(id-1))*trials);
 const row=runs[idx];
 console.log(id,row.k,JSON.stringify(row.log),'rand',rand[50],'q10/50/90',pct(.10),pct(.50),pct(.90),'win%', Math.round(100*runs.filter(v=>v.log.at(-1)>=row.log.at(-1)).length/trials),'hint',hint);
}
const redSeeds=[57,220,56,294,218,299,179,51,114,58,89,232,78,258,112,206,188,262,91,22];
if(process.argv.includes('--tune'))for(let i=1;i<=20;i++)calibrate(i);

const profile=()=>({mode:'trial',stars:{},coins:50,streak:11,journey:{level:10},stats:{},extras:{rooms:{},rivals:{}}});
const draw=i=>'<i data-sprite="'+i+'"></i>';
const sample=profile();
const menu=rivalMenu(sample,draw);
assert.equal(menu.match(/data-practice="1"/g).length,21);
assert.ok(!menu.includes('data-practice="0"'));
assert.throws(()=>rivalBoard(0),RangeError);
assert.throws(()=>rivalBoard(21),RangeError);

function attempt(id,practice,choose,track){
 let s=rivalBoard(id,practice);
 const card=rivalInfo(id);
 assert.deepEqual(s,rivalBoard(id,practice));
 assert.equal(findMatches(s).length,0);
 assert.equal(s.moves,card.moves);
 assert.ok(!s.obstacles.some(o=>['safe','memo'].includes(o?.type)));
 assert.ok(s.tiles.filter(t=>t?.p).length);
 const i=s.tiles.findIndex(t=>t?.p);
 const j=s.tiles[i+1]?.p?i+1:i;
 assert.ok(move(s,i,j).valid,'Opening power must be legal');
 assert.ok(rivalIntro(s,draw).includes(practice?'Start practice':'Start race'));
 for(let k=0;k<card.moves;k++){
  assert.equal(s.status,'playing');
  assert.equal(s.turn,k);
  const {a,b}=choose(s);
  const {valid,state:next,frames}=move(s,a,b);
  assert.equal(valid,true);
  assert.equal(afterRivalMove(s,next,frames,a,b),true);
  assert.deepEqual(next.raceMoves.at(-1),[a,b]);
  assert.ok(next.redScore>s.redScore);
  if(track)assert.equal(next.redScore,next.score);
  for(const frame of frames.filter(f=>f.kind==='clear')){
   assert.equal(frame.state.redScore,next.redScore);
   assert.ok(rivalHUD(frame.state).includes('Redline'));
   assert.ok(!rivalHUD(frame.state).includes('NaN'));
   assert.ok(rivalMeta(frame.state).includes('Goal '));
  }
  assert.match(rivalAnnouncement(next),/Reach \d+ to win/);
  s=next;
 }
 assert.equal(s.redScore,card.target);
 assert.equal(s.status,s.score>=card.target?'won':'lost');
 assert.equal(s.lapScores.length,card.moves);
 return s;
}
const layouts=new Set();
const observed=[];
for(let id=1;id<=20;id++){
 const r=rivalInfo(id);
 assert.equal(r.level,5+(id-1)*50);
 layouts.add(r.shape);
 const ghost=policy(seed(id,redSeeds[id-1]));
 const game=attempt(id,false,ghost.choose,true);
 assert.equal(game.status,'won');
 assert.equal(game.score,r.target);
 const broken=JSON.parse(JSON.stringify(game));
 const snap=profile();
 snap.stars[r.level]=3;
 broken.score+=1;
 snap.trial=broken;assert.equal(fileRival(snap,broken),false);
 broken.score--;broken.raceMoves[1]=[666,667];assert.equal(fileRival(snap,broken),false);
 assert.deepEqual(snap.extras.rivals,{});
 assert.equal(rivalOpen(sample,id),false);
 sample.trial=JSON.parse(JSON.stringify(game));
 assert.equal(fileRival(sample,sample.trial),true);
 assert.ok(!sample.extras.rivals[id]);assert.equal(sample.trial.rivalGift,false);
 sample.stars[r.level]=3;
 assert.equal(rivalOpen(sample,id),true);
 const practice=attempt(id,true,suggest);
 assert.equal(practice.status,'won','Hint solve '+id);
 sample.trial=practice;assert.equal(fileRival(sample,practice),true);
 assert.ok(!sample.extras.rivals[id]);assert.equal(practice.rivalGift,false);
 assert.match(rivalResult(sample,practice,draw),/Practice/);
 const n=process.argv.includes('--balance')?trials:30;
 const scores=Array.from({length:n},(_,k)=>base(id,k).at(-1));
 const beats=scores.filter(v=>v>=r.target).length;
 if(n===trials){
  assert.ok(beats>=trials*.42&&beats<=trials*.85);
  observed.push(beats);
 }
 let lost=scores.findIndex(v=>v<r.target);
 if(lost<0)for(let k=n;k<trials;k++)if(base(id,k).at(-1)<r.target){lost=k;break}
 assert.ok(lost>=0);
 const loss=attempt(id,false,policy(seed(id,lost)).choose);
 sample.trial=loss;
 assert.equal(fileRival(sample,loss),true);
 assert.equal(sample.extras.rivals[id],loss.score);
 assert.equal(rivalWon(sample,id),false);
 assert.match(rivalResult(sample,loss,draw),/Redline wins/);
 sample.trial=game;assert.equal(fileRival(sample,game),true);
 assert.equal(rivalWon(sample,id),true);assert.equal(game.rivalGift,true);
 assert.ok(rivalResult(sample,game,draw).includes('data-id="r'+id+'"'));
 assert.equal(fileRival(sample,game),false);
 const high=attempt(id,false,suggest);sample.trial=high;
 assert.equal(fileRival(sample,high),true);assert.equal(high.rivalGift,false);
 assert.equal(sample.extras.rivals[id],high.score);
 const replay=attempt(id,false,policy(seed(id,lost)).choose);sample.trial=replay;
 assert.equal(fileRival(sample,replay),true);
 assert.equal(sample.extras.rivals[id],high.score);
}
assert.equal(layouts.size,20);
assert.equal(sample.coins,50);assert.equal(sample.streak,11);assert.deepEqual(sample.journey,{level:10});
assert.equal(rivalMenu(sample,draw).match(/data-action="print-view"/g).length,20);
if(observed.length)console.log('Wins per 320 visible-move bots',observed);
console.log('All 20 Redline ghost routes reproduced. Hint wins, ties, losses, replays, unlocks, practice, invalid scores, rewards and streak isolation passed.');
