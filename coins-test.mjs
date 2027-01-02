// Coin pieces are marks only. Each level here is played twice, with and without them,
// by the tuning player. Every board, goal, hint and random number has to agree.
// node coins-test.mjs [step] [plays] widens the sample.
import {spareMoves} from './dist/spare-coins.mjs';
import assert from 'node:assert/strict';
import {makeLevel,move,legalMoves,ideas,finale,CAMPAIGN_LENGTH,shuffleBoard,canShuffle,bookFolds} from './dist/engine.mjs';
import {markCoins,collectCoins,COIN_PIECES,COIN_WORTH,PURSE_CAP,FIRST_COINS} from './dist/coins.mjs';
import {init,prepBoard,finishBoard,starsFor} from './dist/progress.mjs';
import {prepBenefits,openCase} from './dist/benefits.mjs';
import {afterConceptMove} from './dist/futures.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {policy} from './play-policy.mjs';
const step=+process.argv[2]||37,plays=+process.argv[3]||1;
const bare=s=>JSON.stringify(s,(k,v)=>k==='coin'||k==='purse'||k==='coins'?undefined:v);
let games=0,wins=0,paid=0,base=0,marked=0,moves=0;
for(let level=FIRST_COINS;level<=CAMPAIGN_LENGTH;level+=step)for(let p=0;p<plays;p++){
 let plain=makeLevel(level),s=makeLevel(level);
 const was=s.rng,n=markCoins(s);
 assert.ok(n>=1&&n<=COIN_PIECES,'level '+level+' has '+n+' coins');assert.equal(markCoins(s),0);
 assert.equal(s.rng,was);assert.equal(bare(s),bare(plain));marked+=n;
 const one=policy(level*7+p),two=policy(level*7+p);
 if(!s.opening&&canShuffle(s)){const a=shuffleBoard(s),b=shuffleBoard(plain);assert.equal(bare(a.state),bare(b.state));assert.equal(a.state.tiles.filter(t=>t?.coin).length,n)}
 while(s.status==='playing'){
  if(moves%5===0){assert.deepEqual(ideas(s),ideas(plain));assert.deepEqual(legalMoves(s),legalMoves(plain));assert.deepEqual(bookFolds(s),bookFolds(plain))}
  const a=one.choose(s),b=two.choose(plain);assert.deepEqual(a,b);
  const r=move(s,a.a,a.b,{measure:true}),q=move(plain,b.a,b.b,{measure:true});
  if(s.concept){afterConceptMove(s,r.state,r.frames);afterConceptMove(plain,q.state,q.frames)}
  assert.equal(bare(r.state),bare(q.state),'level '+level);assert.equal(bare(r.frames),bare(q.frames));
  collectCoins(r.state,r.frames);assert.ok((r.state.purse||0)<=PURSE_CAP);
  s=r.state;plain=q.state;moves++;
 }
 const show=finale(s),other=finale(plain);
 if(show){assert.equal(show.score,other.score);assert.equal(bare(show.state),bare(other.state));collectCoins(s,show.frames)}
 games++;
 if(s.status==='won'){wins++;paid+=s.purse||0;base+=25+starsFor(s)*10+(s.boss!==null?45:0)}
}
const mean=paid/wins,without=base/wins;
console.log(games+' games and '+moves+' moves identical with and without coins. '+(marked/games).toFixed(1)+' coins a level, '+mean.toFixed(1)+' paid per win, +'+(100*mean/without).toFixed(0)+'% on '+without.toFixed(0)+' coins from the win itself.');
assert.ok(mean>=8&&mean<=14);

// Paid on the win, once. Nothing for a loss, a replay or levels before the first coins.
const save=(level,x={})=>{const s={coins:100,highest:level,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:true,sound:true,motion:true,musicVolume:40,soundVolume:72,muted:false},mode:'journey',journey:null,trial:null,seen:{'mark-gold':true,'mark-coin':true,'mark-item':true},...x};init(s);prepBenefits(s);return s};
const deal=(s,level,mode='journey')=>{s.mode=mode;const b=makeLevel(level);b.partner=0;b.charge=b.uses=0;prepBoard(s,b);openCase(s,b);return s[mode]=b};
const count=b=>b.tiles.filter(t=>t?.coin).length;
{const s=save(FIRST_COINS-1);assert.equal(count(deal(s,FIRST_COINS-1)),0)}
{const s=save(40),b=deal(s,40);assert.equal(count(b),COIN_PIECES);
 b.purse=9;b.status='lost';finishBoard(s,b);assert.equal(s.coins,100);
 const again=deal(s,40);assert.equal(again.purse,undefined);assert.equal(count(again),COIN_PIECES);
 again.purse=9;again.status='won';again.boss=null;finishBoard(s,again);
 assert.equal(again.reward,25+starsFor(again)*10+(again.winBonus||0)+9+spareMoves(again));
 const total=s.coins;finishBoard(s,again);assert.equal(s.coins,total);
 assert.equal(count(deal(s,40,'replay')),0);
}
// Coins travel with a saved board and bad ones are refused.
{const s=save(41),b=deal(s,41);b.purse=6;b.introduced=true;b.tiles.filter(t=>t?.coin).slice(0,2).forEach(t=>delete t.coin);
 const raw=encodeSave(s),back=await readSave(new Blob([raw]));
 assert.equal(count(back.journey),COIN_PIECES-2);assert.equal(back.journey.purse,6);
 for(const spoil of [f=>f.journey.purse=PURSE_CAP+1,f=>f.journey.purse=-3,f=>f.journey.purse=4,f=>f.journey.tiles.filter(t=>t&&!t.coin).slice(0,3).forEach(t=>t.coin=true),f=>f.journey.tiles.find(t=>t?.coin).coin=5]){
  const f=JSON.parse(raw);spoil(f);await assert.rejects(readSave(new Blob([JSON.stringify(f)])))}
}
console.log('Coins are paid once, on the first win, and survive a saved board.');
