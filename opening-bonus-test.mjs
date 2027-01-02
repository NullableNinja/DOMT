// The opening bonus stage after level 5, its place on the map, its save, and the one line about coins.
import assert from 'node:assert/strict';
import {openingBoard,pipJoins,pipSays,OPENING,AFTER,albumStamps,bonusSpot,standsAt} from './dist/opening-bonus.mjs';
import {openingWin} from './dist/opening-win.mjs';
import {bonusBoard,bonusInfo} from './dist/bonus.mjs';
import {fileBonus} from './dist/album.mjs';
import {makeLevel,findMatches,legalMoves,move} from './dist/engine.mjs';
import {policy} from './play-policy.mjs';
import {taughtBy,boardRules,giftLevels} from './dist/curriculum.mjs';
import {describeGoals} from './dist/objectives.mjs';
import {prepPath,nextStop,skipStop,stopsFor} from './dist/stops.mjs';
import {closedFeature,prepSchedule} from './dist/schedule.mjs';
import {stopsHTML} from './dist/map.mjs';
import {nudges,homeView} from './dist/home.mjs';
import {coinNews,coinsTold} from './dist/shopfront.mjs';
import {validRewards} from './dist/spend.mjs';
import {init} from './dist/progress.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
const save=(level,x={})=>{const s={version:2,coins:300,highest:level,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0},
 settings:{theme:'dark',music:true,sound:true,motion:true,musicVolume:40,soundVolume:70},mode:'journey',journey:null,seen:{},certified:{},finds:{},records:{},stamps:{},schedule:{open:{...(level>6?{tools:7}:{})}},path:{from:1,skip:0,world:Math.floor((level-1)/10)},...x};
 init(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepPath(s);return s};
const id=x=>x.kind+x.id;

// Only what level 5 has taught, and a settled start.
{const b=bonusBoard(OPENING),known=new Set(taughtBy(AFTER));
 for(const r of boardRules(b))assert.ok(known.has(r),r);
 assert.equal(findMatches(b).length,0);assert.ok(legalMoves(b,1).length);assert.ok(b.tiles.every(t=>!t?.p&&t?.c!==5));assert.equal(b.colors,5);
 for(const p of ['row','plane'])assert.ok((giftLevels[p]??0)<=AFTER);
 assert.ok(b.moves>=10&&b.moves<=12);assert.deepEqual(describeGoals(b).map(g=>g.label),['Crates','Water']);
 assert.equal(bonusSpot(OPENING),'After level 5');assert.equal(bonusSpot(1),'After level 15');assert.equal(standsAt(b),5);assert.ok(bonusInfo(OPENING).desc.length<45)}
// Played 150 times: always won, never in a flash, and not endless.
{const turns=[];
 for(let k=0;k<150;k++){let s=openingBoard();s.rng=(k*2654435761+17)>>>0;const p=policy(k*97+3);
  while(s.status==='playing'){const m=p.choose(s);s=move(s,m.a,m.b,{measure:true}).state;const was=s.moves,x=pipJoins(s);
   if(x){assert.equal(findMatches(s).length,0);assert.ok(x.spots.every(i=>['row','plane'].includes(s.tiles[i].p)));assert.equal(s.moves,was+x.moves);assert.match(pipSays(x),/^Pip /)}}
  assert.equal(s.status,'won');turns.push(s.turn)}
 turns.sort((a,b)=>a-b);const early=turns.filter(t=>t<=5).length/turns.length;
 assert.ok(early<=.04,'over within five moves: '+early);assert.ok(turns[75]>=9&&turns[75]<=12);assert.ok(turns.at(-1)<=20);
 console.log('The opening stage: '+turns[0]+' to '+turns.at(-1)+' moves, half by '+turns[75]+', '+(early*100).toFixed(1)+'% within five.')}
assert.equal(pipJoins(bonusBoard(1)),null);

// A new player: 1-5, the stage, 6-10, Payday.
{const s=save(6);assert.equal(id(nextStop(s)),'bonus'+OPENING);assert.equal(stopsFor(s,0).length,12);assert.equal(closedFeature(s,{action:'bonus'}),null);
 assert.match(stopsHTML(s,0,()=>''),/data-id="10000000" data-action="path-next"/);assert.match(homeView(s,()=>''),/Play bonus/);
 const t=structuredClone(s);assert.ok(skipStop(t));assert.equal(id(nextStop(t)),'level6');assert.match(stopsHTML(t,0,()=>''),/data-id="10000000" data-action="bonus"/);
 const b=s.bonus=bonusBoard(OPENING);b.status='won';b.score=900;for(const g of b.goals)g.done=g.total;fileBonus(s,b);
 assert.equal(s.coins,350);assert.equal(id(nextStop(s)),'level6');assert.equal(albumStamps(s).length,0);assert.match(stopsHTML(s,0,()=>''),/data-action="bonus"[^>]*won/);
 // Later on it keeps its place, and no second stop appears.
 const u=save(40,{stamps:{[OPENING]:900}});assert.deepEqual(stopsFor(u,0).filter(x=>x.kind!=='level').map(id),['bonus'+OPENING,'payday1']);
 fileBonus(s,{...b,rewarded:false});assert.equal(s.coins,350,'paid once')}
// Players who are further keep the welcome Payday, played or not, and nothing is pushed on them.
{const s=save(40);assert.deepEqual(stopsFor(s,0).filter(x=>x.kind!=='level').map(id),['payday-1','payday1']);
 assert.equal(stopsFor(save(40,{paydays:{'-1':90}}),0)[5].state,'done');
 const t=save(9);assert.equal(id(nextStop(t)),'level9');assert.equal(stopsFor(t,0)[5].state,'skipped');
 const old=save(6,{path:{from:6,skip:0,world:0}});assert.equal(id(nextStop(old)),'level6')}
// A file carries it, half played and won, and the level after it is not disturbed.
{const s=save(6);s.mode='bonus';s.bonus=bonusBoard(OPENING);let b=s.bonus;for(let k=0;k<4;k++){const m=policy(5).choose(b);b=move(b,m.a,m.b).state;pipJoins(b)}s.bonus=b;
 const back=await readSave(new Blob([encodeSave(s)]));assert.equal(back.bonus.turn,4);assert.equal(back.bonus.moves,b.moves);assert.ok(stopsFor(back,0)[5].playing);assert.equal(describeGoals(back.bonus)[0].label,'Crates');
 const won=save(6,{stamps:{[OPENING]:1200}});assert.equal((await readSave(new Blob([encodeSave(won)]))).stamps[OPENING],1200)}
// A finished board remembers what its spare moves were worth. That stays out of files and the cloud, or a
// won board would block both until the next one of its kind.
{const s=save(6),done=b=>{b.status='won';b.score=900;b.introduced=true;for(const g of b.goals)g.done=g.total;b.spare={moves:3,bonus:900};return b};
 s.bonus=done(bonusBoard(OPENING));s.mode='bonus';fileBonus(s,s.bonus);s.journey=Object.assign(done(makeLevel(5)),{rewarded:true,partner:0,charge:0,uses:0});
 const back=await readSave(new Blob([encodeSave(s)]));assert.ok(!('spare' in back.bonus)&&!('spare' in back.journey));assert.equal(s.bonus.spare.moves,3);assert.equal(back.stamps[OPENING],900)}
for(const h of [openingWin({mate:'',coin:50,onward:'Level 6'}),openingWin({mate:'',coin:0,best:900})])assert.doesNotMatch(h,/undefined|NaN|stamp/);

// Coins: once, when they buy the first outfit, and never again after a look at the shop.
{const s=save(10,{coins:599});assert.equal(coinNews(s),null);s.coins=600;assert.equal(coinNews(s).id,'chef');assert.equal(nudges(s,()=>'').filter(x=>x.includes('data-due="coins"')).length,1);
 assert.ok(coinsTold(s));assert.ok(!coinsTold(s));assert.ok(validRewards(s));assert.equal(coinNews(s),null);await readSave(new Blob([encodeSave(s)]));
 assert.equal(coinNews(save(6,{coins:900})),null);assert.equal(coinNews(save(30,{coins:9000})),null);assert.equal(coinNews(save(10,{coins:900,rewards:{papers:{kraft:true}}})),null)}
console.log('Its place, its save and the line about coins hold.');
