// node in-play-test.mjs
// Boards that were open when the Print Shop arrived. Half come from the older endless deals and
// half from the long file. They load, play on and pay exactly as they would have. Only a new
// board gets the new case. docs/boards-in-play.json.gz was made with those two releases.
import {spareMoves} from './dist/spare-coins.mjs';
import {BOUNTY} from './dist/arrivals.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {CAMPAIGN_LENGTH,makeLevel,move,suggest,legalMoves} from './dist/engine.mjs';
import {CAMPAIGN,longPage,endlessPage} from './dist/level-catalog.mjs';
import {init,today,finishBoard,starsFor} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {prepPath} from './dist/stops.mjs';
import {toughPay,toughKind} from './dist/tough.mjs';
import {describeGoals} from './dist/objectives.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
// boards-early, -middle, -second and -third hold boards from levels 15–300, 301–1,000, 1,001–2,000 and 2,001–3,000, made just
// before those were dealt again.
const list=['boards-in-play','boards-early','boards-middle','boards-second','boards-third'].flatMap(f=>JSON.parse(gunzipSync(readFileSync(new URL('./docs/'+f+'.json.gz',import.meta.url)))));
const print=s=>createHash('sha256').update(JSON.stringify(s,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a<b?-1:1)):v)).digest('hex').slice(0,16);
const open=level=>{const s=init({coins:50,highest:level,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1,1:1},equipped:0,boosts:{cut:3,cross:0,prism:0},
 settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null});
 today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepPath(s);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};return s};
const count={},past=new Set();
for(const {from,board,end} of list){
 const {level}=board,s=open(level),what=from+' '+level;
 s.journey={...structuredClone(board),introduced:true};
 const back=await readSave(new Blob([encodeSave(s)]));
 delete back.journey.introduced;
 // A copy drops the words of the last move, as it always has.
 assert.deepEqual(back.journey,{...board,events:[],changedHazards:[]},what);
 assert.ok(describeGoals(board).every(g=>!/undefined|NaN/.test(JSON.stringify(g))),what);
 let b=back.journey;
 while(b.status==='playing'){
  const m=suggest(b);assert.ok(m&&legalMoves(b).some(x=>x.a===m.a&&x.b===m.b),what);
  const r=move(b,m.a,m.b);assert.ok(r.valid,what);b=r.state;
 }
 assert.deepEqual({status:b.status,turn:b.turn,score:b.score,hash:print(b)},end,what);
 back.journey=b;finishBoard(back,b);
 if(b.status==='won'){
  assert.equal(back.highest,level+1,what);assert.equal(back.stars[level],starsFor(b));
  assert.equal(b.reward,25+starsFor(b)*10+(b.boss!==null?45:0)+(b.winBonus||0)+toughPay(level)+spareMoves(b)+(b.boss!==null&&b.unlocked===undefined?BOUNTY:0),what);
 }
 await readSave(new Blob([encodeSave(back)]));
 // Starting the level again brings today's board.
 if(CAMPAIGN_LENGTH>=4000&&level<=4000)assert.notEqual(print(makeLevel(level)),print({...board,moves:board.initialMoves}));
 count[from]=(count[from]||0)+1;if(level>4000)past.add(level);
}
assert.ok(count['first 300']>=40&&count['301 to 1000']>=40&&count['1001 to 2000']>=40&&count['2001 to 3000']>=40&&count.endless>=35&&count['long file']>=35&&past.size>=4);
// The campaign comes first, and the long file carries on behind it.
for(let level=3001;level<=10000;level++){
 const p=level<=CAMPAIGN_LENGTH?CAMPAIGN[level-1]:longPage(level),s=makeLevel(level);
 if(level>CAMPAIGN_LENGTH&&!p.tuned){assert.equal(s.shape,endlessPage(level).shape);continue}
 assert.equal(s.shape,p.shape,'level '+level);assert.equal(s.recipe,p.recipe);assert.equal(s.boss===null?s.moves:makeLevel(level,0,{tune:false}).moves,p.moves);
 if(level>CAMPAIGN_LENGTH)assert.equal(toughKind(level),['peak','hard'].includes(p.part)?p.part:null);
}
console.log(Object.entries(count).map(([k,n])=>n+' '+k).join(' and ')+' boards played on unchanged. The campaign runs to '+CAMPAIGN_LENGTH+' and the long file from there.');
