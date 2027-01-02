// The Super Confetti ball, the collection album, and what coins buy.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {init,prepBoard,starsFor,finishBoard} from './dist/progress.mjs';
import {prepBenefits,dies} from './dist/benefits.mjs';
import {prepEvents} from './dist/events.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule,isOpen,closedFeature} from './dist/schedule.mjs';
import {makeLevel,extendBoard,finale,legalMoves,move} from './dist/engine.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {ballArt,ballButton,ballRow,caughtRow,keepRow} from './dist/ball.mjs';
import {aboutRow} from './dist/streak-ui.mjs';
import {SET_IDS,albumPage,setPage,setTop,parseSet,countSet,rewardState,claimSet,rewardsReady,ownedItems,queueFinds,nextFind,dropFind,foundCard,itemTarget,itemCard,findsUnseen,seeSet,medalSaid,medalsTold} from './dist/collect.mjs';
import {LOST,lostArt} from './dist/lostart.mjs';
import {PAPERS,OUTFITS,MOVE_PRICES,movePrice,offersMoves,buyMoves,buy,usePaper,paperOf,owns,ownMoves,validRewards,keepsRewards} from './dist/spend.mjs';
import {waresPage,wareCard} from './dist/wares.mjs';
import {wear,wears,validStaff} from './dist/staffbenefits.mjs';

const draw=i=>'<i>'+i+'</i>',clean=html=>assert.doesNotMatch(html,/undefined|NaN|\[object/);
const fresh=(highest=1,extra={})=>{
 const s={version:2,mode:'journey',coins:180,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,2])),streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true},seen:{},stamps:{},finds:{},...extra};
 init(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepEvents(s);
 s.journey=makeLevel(highest);Object.assign(s.journey,{partner:0,charge:0,uses:0});prepBoard(s,s.journey);return s;
};
const roundtrip=async s=>readSave(new Blob([encodeSave(s)]));

// Ball: ten tiles, one per win, hidden until the schedule brings it out.
for(let n=0;n<=10;n++)assert.equal((ballArt(n).match(/class="lit/g)||[]).length,n);
assert.equal((ballArt(7,6).match(/fresh/g)||[]).length,1);
assert.match(ballArt(10),/sc-art on/);assert.doesNotMatch(ballArt(9),/sc-rays/);
{const early=fresh(5,{streak:4,schedule:{open:{}}}),s=fresh(147,{streak:4});
 assert.ok(!isOpen(early,'streak'));assert.equal(ballButton(early)+ballRow(early,3)+caughtRow(early,{lostStreak:3})+keepRow(early,{lostStreak:3}),'');
 assert.match(ballButton(s),/data-action="streak"[^>]*4 of 10 tiles lit/);assert.match(ballRow(s,3),/4 of 10 lit/);assert.match(ballRow(s,3),/ fresh/);
 s.streak=10;assert.match(ballRow(s,9),/It’s on!/);s.streak=14;assert.match(ballRow(s,13),/Still on!/);assert.match(ballButton(s),/Super Confetti is on/);
 s.streak=5;assert.match(caughtRow(s,{lostStreak:12}),/Pip caught it at 5[^]*start with a Rocket/);assert.equal(caughtRow(s,{}),'');clean(aboutRow(s));}

// Extra moves: 40, 80, 160, then no more. A board keeps them through a move and a saved file.
{const s=fresh(60,{coins:1000});let b=s.journey;
 b.moves=6;assert.equal(offersMoves(s,b),null);b.moves=5;assert.equal(offersMoves(s,b),40);
 for(const [k,price] of MOVE_PRICES.entries()){const had=s.coins,left=b.moves;assert.equal(movePrice(b),price);
  assert.equal(buyMoves(s,b),b);assert.equal(s.coins,had-price);assert.equal(b.moves,left+5);assert.equal(b.boughtMoves,5*(k+1));
  const back=await roundtrip(s);assert.equal(back.journey.boughtMoves,b.boughtMoves);assert.equal(back.journey.moves,b.moves);b.moves=3}
 assert.equal(movePrice(b),null);assert.equal(buyMoves(s,b),null);
 const [m]=legalMoves(b);assert.equal(move(b,m.a,m.b).state.boughtMoves,15);
 // The pack after a loss climbs the same ladder.
 const lost=makeLevel(60);lost.moves=0;lost.status='lost';lost.boughtMoves=5;s.coins=80;
 const more=buyMoves(s,lost,extendBoard);assert.equal(more.status,'playing');assert.equal(more.moves,5);assert.equal(more.boughtMoves,10);assert.equal(s.coins,0);
 assert.equal(buyMoves(s,lost,extendBoard),null,'no coins, no moves');
 // Never where scores are compared.
 s.coins=999;for(const [mode,mark] of [['trial',{}],['challenge',{day:3}],['bonus',{bonus:1}],['payday',{payday:1}],['jam',{shift:'jam'}],['trial',{rival:2}],['trial',{weekEvent:'employee'}],['journey',{custom:true}]]){
  const x={...makeLevel(60),moves:3,...mark};s.mode=mode;assert.equal(offersMoves(s,x),null,mode);assert.equal(buyMoves(s,x),null);assert.equal(buyMoves(s,{...x,moves:0,status:'lost'},extendBoard),null)}
 assert.equal(s.coins,999);
 const bad=fresh(60);for(const v of [1,20,-5,'5']){bad.journey.boughtMoves=v;assert.throws(()=>encodeSave(bad))}}
// Bought moves buy no stars and no finale.
{const b={...makeLevel(60),initialMoves:20,status:'won'};
 assert.equal(starsFor({...b,moves:5}),3);assert.equal(starsFor({...b,moves:5,boughtMoves:5}),1);assert.equal(starsFor({...b,moves:7,boughtMoves:5}),2);
 assert.equal(ownMoves({moves:3,boughtMoves:5}),0);assert.equal(finale({...b,moves:5,boughtMoves:5}),null);
 const f=finale({...b,moves:8,boughtMoves:5}),g=finale({...b,moves:3});assert.equal(f.moves,3);assert.equal(f.bonus,g.bonus);}

// Papers and outfits: bought once, used freely, saved, and refused when forged.
assert.ok(PAPERS.filter(p=>p.cost).length>=4&&OUTFITS.length>=6);
{const s=fresh(60,{coins:900});
 assert.equal(paperOf(s),'plum');assert.ok(!usePaper(s,'ledger'));assert.ok(!buy(s,'paper','blueprint'));assert.ok(!buy(s,'paper','__proto__'));assert.ok(!buy(s,'paper','plum'));
 assert.ok(buy(s,'paper','ledger'));assert.equal(s.coins,0);assert.ok(!buy(s,'paper','ledger'));assert.ok(usePaper(s,'ledger'));assert.equal(paperOf(s),'ledger');
 assert.equal((await roundtrip(s)).rewards.paper,'ledger');usePaper(s,'plum');assert.equal(s.rewards.paper,undefined);
 s.coins=60000;for(const o of OUTFITS){assert.ok(!wear(s,o.look));assert.ok(buy(s,'outfit',o.id));assert.ok(wear(s,o.look));assert.ok(wears(s,o.look));assert.ok(validStaff(s))}
 const back=await roundtrip(s);assert.equal(back.benefits.staff.suit,OUTFITS.at(-1).look);
 const forged=structuredClone(s);delete forged.rewards.outfits;assert.throws(()=>encodeSave(forged));
 wear(s,0);for(const v of ['papers','outfits'])clean(waresPage(s,draw,v));for(const p of PAPERS)clean(wareCard(s,'paper',p.id,draw));for(const o of OUTFITS)clean(wareCard(s,'outfit',o.id,draw));
 assert.ok(keepsRewards({},s)&&keepsRewards(s,s)&&!keepsRewards(s,{}));}
for(const r of [[],{papers:{plum:true}},{papers:{x:true}},{papers:{kraft:1}},{paper:'kraft'},{outfits:{hat:true}},{sets:{gold:1}},{sets:{stamps:true}},{waiting:['<img>']},{waiting:Array(13).fill('medals-1')},{extra:1}])assert.ok(!validRewards({rewards:r}),JSON.stringify(r));
{const css=readFileSync(new URL('./dist/rewards.css',import.meta.url),'utf8');for(const p of PAPERS)if(p.cost)assert.match(css,new RegExp('data-paper='+p.id+'\\].*data-sheet='+p.id));assert.match(css,/prefers-reduced-motion/)}

// An older save has no rewards field and comes back exactly as it was.
{const s=fresh(120);assert.equal(s.rewards,undefined);const back=await roundtrip(s);assert.equal(back.rewards,undefined);assert.equal(back.journey.boughtMoves,undefined);assert.equal(encodeSave(back),encodeSave(s))}

// Album: every set has a page, every gap a hint, and only what the player owns counts.
assert.equal(LOST.length,18);assert.equal(new Set(LOST.map((_,i)=>lostArt(i))).size,18);
assert.equal(closedFeature(fresh(5,{schedule:{open:{}}}),{action:'collection'})?.id,'gold');
{const s=fresh(330,{coins:0});s.benefits.gold=[1,1,1,1,1,0];s.finds={'0-0':true};s.stamps={1:400,2:400,3:400,4:400,5:400,31:9};s.extras.found={1:true};s.medals={0:true};s.events.cards={24324:{d:16777215,p:31,g:[0,0,0]}};
 const before=JSON.stringify(s),page=albumPage(s,draw);clean(page);
 for(const id of SET_IDS){const key=parseSet(s,id).key,html=setPage(s,key,draw),c=countSet(s,id,parseSet(s,id).v);clean(html);clean(setTop(s,key));
  assert.match(page,new RegExp('data-id="'+id));assert.match(html,new RegExp(c.found+' of '+c.total+' found'));
  const gaps=html.split('<button').filter(x=>x.includes('data-action="item"')&&!x.includes(' has'));for(const g of gaps)assert.match(g,/<small>.{5,}<\/small>/);
  for(const m of html.matchAll(/data-action="item" data-id="([^"]+)"/g)){assert.ok(itemTarget(s,m[1]));const card=itemCard(s,m[1],draw);assert.ok(card);clean(card);clean(foundCard(s,m[1],draw))}}
 assert.equal(JSON.stringify(s),before,'looking changes nothing');
 assert.equal(itemCard(s,'gold-99',draw),'');assert.equal(itemCard(s,'nope-1',draw),'');
 // A finished set pays once.
 assert.equal(countSet(s,'gold').found,5);assert.equal(rewardState(s,'gold'),'open');assert.equal(claimSet(s,'gold'),'');
 assert.equal(rewardState(s,'stamps-0'),'ready');assert.equal(rewardsReady(s),1);const had=s.boosts.prism;
 assert.ok(claimSet(s,'stamps-0'));assert.equal(s.boosts.prism,had+1);assert.equal(claimSet(s,'stamps-0'),'');assert.equal(rewardState(s,'stamps-0'),'paid');assert.equal(rewardsReady(s),0);
 assert.equal(claimSet(s,'__proto__'),'');
 // Finds queue once, in order, and survive a reload.
 let seen=ownedItems(s);assert.equal(nextFind(s),null);
 s.benefits.gold[5]=1;s.medals[4]=true;seen=queueFinds(s,seen);queueFinds(s,seen);
 assert.deepEqual(s.rewards.waiting,['gold-5','medals-4']);assert.deepEqual((await roundtrip(s)).rewards.waiting,s.rewards.waiting);
 assert.match(foundCard(s,'gold-5',draw),/You found this![^]*6 of 6[^]*Set finished!/);assert.ok(claimSet(s,'gold'));
 dropFind(s,'gold-5');assert.equal(nextFind(s),'medals-4');dropFind(s,'medals-4');assert.equal(s.rewards.waiting,undefined);}
// Finds that wait are a dot in their place. Opening their set is looking, and takes nothing away.
{const s=fresh(300);s.stamps={...s.stamps,1:900,12:900};s.medals={...s.medals,1:true,4:true};s.rewards={...s.rewards,waiting:['medals-1','stamps-12','medals-4','stamps-1','gold-77']};
 const owned=[...ownedItems(s)],coins=s.coins,boosts=JSON.stringify(s.boosts);assert.equal(findsUnseen(s),4);
 const tile=(id,html=albumPage(s,draw))=>html.split('<button').find(x=>x.includes('data-id="'+id));
 assert.match(tile('medals'),/cl-dot/);assert.match(tile('stamps-0')||tile('stamps-'),/cl-dot|Reward!/);assert.doesNotMatch(tile('gold'),/cl-dot/);
 seeSet(s,'medals');assert.deepEqual(s.rewards.waiting,['stamps-12','stamps-1','gold-77']);assert.doesNotMatch(tile('medals'),/cl-dot/);
 seeSet(s,'stamps-0');assert.deepEqual(s.rewards.waiting,['stamps-12','gold-77']);seeSet(s,'stamps-2');assert.equal(findsUnseen(s),0);assert.equal(nextFind(s),null,'nothing is shown a second time');
 assert.deepEqual([...ownedItems(s)],owned);assert.equal(s.coins,coins);assert.equal(JSON.stringify(s.boosts),boosts);assert.ok(validRewards(s));
 const q=queueFinds(s,new Set(owned));assert.equal(nextFind(s),null);assert.equal(q.size,owned.length)}
// A medal told on the win sheet is not told again, one without room there waits.
{const s=fresh(300),names=['First fold'],i=(await import('./dist/medals.mjs')).MEDALS.findIndex(m=>m[0]===names[0]);s.rewards={...s.rewards,waiting:['medals-'+i,'medals-'+(i+1)]};
 const chip=(text,shown)=>({textContent:text,getClientRects:()=>shown?[1]:[]}),sheet=(...x)=>({querySelectorAll:()=>x});
 assert.ok(medalSaid(sheet(chip('+1',true),chip('4 new medals',true))));assert.ok(!medalSaid(sheet(chip('4 new medals',false),chip('+1',true))));assert.ok(!medalSaid(sheet()));
 medalsTold(s,names);assert.deepEqual(s.rewards.waiting,['medals-'+(i+1)]);assert.ok(s.medals)}
// Features nobody has met stay quiet.
{const s=fresh(12,{schedule:{open:{}}}),seen=ownedItems(s);s.medals={...s.medals,0:true};queueFinds(s,seen);assert.equal(s.rewards,undefined);assert.equal(dies.length,6)}
// A win with bought moves files one star and still counts toward the ball.
{const s=fresh(60,{streak:2}),b=s.journey;Object.assign(b,{moves:5,boughtMoves:5,status:'won'});finishBoard(s,b);assert.equal(s.stars[60],1);assert.equal(s.streak,3)}
console.log('Ball, album and coin uses passed: 10 tiles, '+SET_IDS.length+' sets, '+PAPERS.length+' papers, '+OUTFITS.length+' outfits, 3 move packs.');

// Paying to keep going brings the whole streak back. Losing again without paying costs one step, not two.
{const {finishBoard:done}=await import('./dist/progress.mjs');
 for(const streak of [4,12]){const s=fresh(60,{streak}),b=s.journey;s.coins=500;b.moves=0;b.status='lost';done(s,b);
  const step=streak===12?5:0;assert.equal(s.streak,step);assert.equal(b.lostStreak,streak);assert.equal((await roundtrip(s)).journey.lostStreak,streak);
  const on=buyMoves(s,b,extendBoard);s.journey=on;assert.equal(s.streak,streak);assert.equal(on.lostStreak,undefined);assert.equal(!!on.superConfetti,streak>=10);await roundtrip(s);
  on.status='lost';on.moves=0;done(s,on);assert.equal(s.streak,step);assert.equal(on.lostStreak,streak);
  const again=buyMoves(s,on,extendBoard);s.journey=again;again.status='won';done(s,again);assert.equal(s.streak,streak+1);assert.equal(again.lostStreak,undefined)}}
