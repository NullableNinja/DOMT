// Bring along: what a level can start with, who pays, and that nothing is paid twice or lost.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ownedOf,priceOf,prepBring,onBoard,canBring,canPick,canReach,costOf,nextTry,bringAlong,carryOver,validBrought} from './dist/bring.mjs';
import {bringSheet,bringChip,bringRow} from './dist/bring-ui.mjs';
import {BRING,HELPERS,TOOL_PRICES,KIT} from './dist/catalog.mjs';
import {validRewards,keepsRewards,buyMoves} from './dist/spend.mjs';
import {PLACES,UPGRADE,roomFor} from './dist/ladder.mjs';
import {FULL,serve} from './dist/cocoa.mjs';
import {shopPage} from './dist/shopfront.mjs';
import {init,prepBoard,finishBoard} from './dist/progress.mjs';
import {prepBenefits,openCase} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {prepPath} from './dist/stops.mjs';
import {makeLevel,move,suggest,extendBoard} from './dist/engine.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
const fresh=(highest=147,x={})=>{
 const s={version:2,mode:'journey',coins:180,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,2])),streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true},seen:{},...x};
 init(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepPath(s);prepBring(s);return s;
};
const deal=(s,l=s.highest)=>{const was=s[s.mode],b=makeLevel(l);Object.assign(b,{partner:0,charge:0,uses:0});prepBoard(s,b);openCase(s,b);carryOver(s,was,b);s[s.mode]=b;serve(s,b);return b};
const end=(s,status)=>{const b=s.journey;b.status=status;if(status==='lost')b.moves=0;finishBoard(s,b);return b};
const trip=async s=>readSave(new Blob([encodeSave(s)]));
const WARM={got:1,used:1,left:FULL,day:3,run:0},have=(row,bomb)=>({helpers:{row:[row,0],bomb:[bomb,0]}});

// Owned ones go first and cost nothing. The rest is coins, once.
{const s=fresh(147,{coins:200,rewards:have(1,0)}),b=deal(s),popper=priceOf('bomb');
 assert.equal(costOf(s,['row','bomb','prism']),popper);assert.equal(s.coins,200,'looking is free');
 assert.equal(bringAlong(s,b,['row','bomb']).length,2);assert.equal(s.coins,200-popper);assert.equal(ownedOf(s,'row'),0);assert.deepEqual(s.rewards.helpers.row,[1,1]);
 // A second tap, a reload, or another try on the same board.
 for(const t of [s,await trip(s)]){const coins=t.coins;assert.equal(bringAlong(t,t.journey,['row','bomb']),null);assert.equal(bringAlong(t,t.journey,['prism']),null);assert.equal(t.coins,coins);assert.equal(t.boosts.prism,2)}
 const m=suggest(b);assert.ok(move(b,m.a,m.b).valid)}
// All or nothing: too poor, too many, twice the same, made up, or no room on the board.
{const s=fresh(147,{coins:priceOf('bomb')+priceOf('row')-1,boosts:{cut:0,cross:0,prism:0}}),b=deal(s),was=JSON.stringify([s.coins,s.rewards,s.boosts,b]);
 for(const bad of [['row','bomb','prism'],['row','bomb'],['prism'],['row','row'],['plane'],[],['row','toString']])assert.equal(bringAlong(s,b,bad),null,bad.join());
 const full={...b,tiles:b.tiles.map(()=>null)};s.coins=900;assert.equal(bringAlong(s,full,['row']),null);assert.equal(s.coins,900);assert.equal(full.brought,undefined);s.coins=JSON.parse(was)[0];
 assert.equal(JSON.stringify([s.coins,s.rewards,s.boosts,b]),was);
 assert.ok(!canPick(s,b,['row'],'bomb')&&canPick(s,b,[],'bomb')&&canReach(s));assert.ok(!canReach({...s,coins:5}))}
// Two places. Anything free takes one, a lit ball takes another.
{const room=(streak,warm)=>{const s=fresh(147,{coins:900,streak,...(warm?{cocoa:{...WARM}}:{})});return [s,deal(s)]};
 for(const [streak,warm,n] of [[0,false,2],[0,true,1],[6,false,1],[6,true,1],[12,false,0],[12,true,0]])assert.equal(roomFor(room(streak,warm)[1]),n,streak+' '+warm);
 const [s,b]=room(6,true);assert.equal(bringAlong(s,b,['bomb','prism']),null);assert.ok(bringAlong(s,b,['prism']));assert.deepEqual(onBoard(b),[[UPGRADE,'both'],['prism','mine']]);assert.ok(!canBring(s,b));assert.equal(bringChip(s,b,true),'');
 assert.deepEqual((await trip(s)).journey.brought,['prism']);
 const [t,c]=room(0,false);bringAlong(t,c,['row','bomb']);t.cocoa={...WARM};assert.equal(serve(t,c),null,'a cup finds no room, and takes none');await trip(t)}
// Every everyday level has room, and nothing but the three pieces changes.
let boards=0;
for(let l=56;l<=10000;l+=l<400?1:97){const two=BRING.filter((_,k)=>k!==l%3),s=fresh(l,{coins:900}),b=deal(s),p=makeLevel(l);if(!canBring(s,b))continue;
 const spots=bringAlong(s,b,two);if(!spots)continue;boards++;
 assert.equal(b.rng,p.rng);assert.deepEqual(b.obstacles,p.obstacles);assert.equal(new Set(spots).size,2);b.tiles.forEach((t,i)=>{if(!spots.includes(i))assert.equal(t?.p,p.tiles[i]?.p);else assert.ok(!b.obstacles[i]&&!t.cargo&&!t.gilded&&!t.coin&&i!==b.opening?.a&&i!==b.opening?.b)});
 if(l%40===16){assert.ok((await trip(s)).journey.brought);const m=suggest(b);assert.ok(move(b,m.a,m.b,{record:false}).valid)}}
assert.ok(boards>430,boards+' boards');
// Paid for, then the level is started over before a move: it comes back in the same places, for free.
// Another level instead: it goes back to the desk. After a move it is used up.
{const s=fresh(147,{coins:200,rewards:have(1,0)});let b=deal(s);bringAlong(s,b,['row','bomb']);const coins=s.coins,tiles=structuredClone(b.tiles);b=deal(s);assert.deepEqual(b.tiles,tiles);assert.equal(s.coins,coins);assert.deepEqual(b.brought,['row','bomb']);
 s.mode='replay';b=deal(s,30);assert.equal(b.brought,undefined);bringAlong(s,b,['bomb']);assert.equal(s.coins,coins-priceOf('bomb'));deal(s,31);assert.equal(ownedOf(s,'bomb'),1);assert.equal(s.replay.brought,undefined);await trip(s);
 s.mode='journey';assert.deepEqual(s.journey.brought,['row','bomb']);s.journey.turn=1;end(s,'lost');const had=JSON.stringify([s.rewards.helpers,s.boosts]);deal(s);assert.equal(s.journey.brought,undefined);assert.equal(JSON.stringify([s.rewards.helpers,s.boosts]),had);
 const t=fresh(147,{coins:900});b=deal(t);bringAlong(t,b,['row']);b.turn=4;end(t,'lost');t.journey=buyMoves(t,b,extendBoard);assert.deepEqual(t.journey.brought,['row']);await trip(t)}
// Never in practice, a race, the Daily, a bonus case, a Payday, a shift, or once a move is made.
{const s=fresh(147,{coins:900});for(const mark of ['custom','lab','lesson','shift','bonus','payday','rival','weekEvent','benefitDemo','testId'])assert.ok(!canBring(s,{...s.journey,...deal(s),[mark]:1}),mark);
 const b=deal(s);assert.ok(canBring(s,b)&&!canBring(s,{...b,day:3})&&!canBring(s,{...b,turn:1})&&!canBring(s,{...b,status:'lost'}));
 for(const mode of ['challenge','trial','bonus','rush','jam','payday'])assert.ok(!canBring({...s,mode},b),mode);
 assert.ok(canBring(fresh(150),makeLevel(150)),'bosses too');
 const early=fresh(101,{schedule:{open:{}}});assert.ok(!canBring(early,deal(early)));early.highest=102;assert.ok(canBring(early,deal(early)));
 const kept=fresh(40,{schedule:{open:{}},rewards:{helpers:{start:[1,0]}}});assert.ok(canBring(kept,deal(kept)),'an owned Head start works before the tray opens');}
// The next try after a loss: a warm cup counts, a streak does not.
{const s=fresh(147,{streak:12,cocoa:{...WARM}});deal(s);const b=end(s,'lost');assert.equal(roomFor(nextTry(s,b)),1);s.cocoa.left=0;assert.equal(roomFor(nextTry(s,b)),2);assert.match(bringRow(s,nextTry(s,b)),/Bring along/)}
// Head starts from before: each becomes a Rocket and a Popper, once, on this device and any other.
{const s=fresh(147,{rewards:{helpers:{start:[5,2],saver:[1,0]}}});assert.deepEqual(s.rewards.helpers,{start:[5,5],saver:[1,0],row:[3,0],bomb:[3,0]});prepBring(s);assert.equal(ownedOf(s,'row'),3);assert.ok(validRewards(s));await trip(s);
 const old={rewards:{helpers:{start:[5,2],saver:[1,0]}}};assert.ok(keepsRewards(old,s));assert.ok(!keepsRewards(s,old),'an older copy cannot bring them back');
 assert.ok(priceOf('row')+priceOf('bomb')>=60,'worth what was paid');
 // One already put down on an unplayed board fills both places and comes back after a restart.
 let b=deal(s);b.headStart=true;assert.equal(roomFor(b),0);await trip(s);assert.equal(bringAlong(s,b,['prism']),null);b=deal(s);assert.deepEqual(b.brought,['row','bomb']);await trip(s);}
// Made-up boards are refused.
{const s=fresh(147);for(const bad of [[],['row','row'],['plane'],['row','bomb','prism','row'],'row',{0:'row'},[1]]){s.journey=null;const b=deal(s);b.brought=bad;assert.ok(!validBrought(b));await assert.rejects(trip(s))}}
// One price for Confetti everywhere, and the tray shows a price or a count, never both.
{const app=readFileSync('dist/app.mjs','utf8');assert.equal(priceOf('prism'),TOOL_PRICES.prism);assert.equal(app.match(/cost:TOOL_PRICES\./g).length,3);assert.ok(KIT.cost<TOOL_PRICES.cut+TOOL_PRICES.cross+TOOL_PRICES.prism);
 const s=fresh(147,{coins:900,rewards:have(2,0),streak:6,cocoa:{...WARM}}),b=deal(s),clean=x=>assert.doesNotMatch(x,/undefined|NaN|hurry/i);
 for(const picks of [[],['prism']]){const html=bringSheet(s,b,picks);clean(html);assert.equal((html.match(/class="br-pick/g)||[]).length,3);assert.equal((html.match(/<li/g)||[]).length,PLACES)}
 assert.match(bringSheet(s,b),/You have 2/);assert.match(bringSheet(s,b),/Cocoa · 10 min left/);assert.match(bringSheet(s,b),/Not this time/);assert.match(bringSheet(s,b,['bomb']),/bring-go[^]*30/);
 assert.match(bringChip(s,b,true),/br-tip/);assert.equal((bringChip(s,b,false)+bringRow(s,b)).match(/data-action="bring"/g).length,2);
 clean(shopPage(s,()=>'',['cut','cross','prism'].map(id=>({id,name:id,desc:'',cost:TOOL_PRICES[id]})),()=>'','helpers'));assert.ok(HELPERS.every(h=>h.id!=='start'));}
console.log('Bring along passed: '+boards+' boards with two of them, prices '+BRING.map(priceOf).join(', ')+', never paid twice, never lost before a move.');
// The game notes the card of a new rule as `fastener`. No note may ever keep a save from being copied.
{const s=fresh(147,{}),b=deal(s);s.seen.fastener=true;s.seen['a-note-of-tomorrow']=true;s.seen.crate=true;
 const back=await trip(s);assert.ok(back.seen.crate&&!('fastener' in back.seen)&&!('a-note-of-tomorrow' in back.seen));assert.ok(s.seen.fastener,'the save on the device keeps it');
 const raw=JSON.parse(encodeSave(s));raw.seen.fastener=true;assert.equal((await readSave(new Blob([JSON.stringify(raw)]))).journey.level,b.level)}
// Coins that go off in the show after a win are paid, and their pieces still stand on the saved board.
{const s=fresh(147,{}),b=deal(s);for(const g of b.goals)g.done=g.total;b.introduced=true;end(s,'won');b.purse=12;
 const worn=b.tiles.filter(t=>t&&!t.cargo&&!t.p).slice(0,3);for(const t of worn)t.coin=true;
 const back=await trip(s);assert.equal(back.coins,s.coins);assert.equal(back.journey.purse,12);assert.ok(!back.journey.tiles.some(t=>t?.coin));assert.ok(worn.every(t=>t.coin))}
// A win remembers what its spare moves were worth. That stays on the device: a file and the cloud must work right after a win.
{const s=fresh(147,{}),b=deal(s);b.score=900;for(const g of b.goals)g.done=g.total;b.introduced=true;end(s,'won');b.spare={moves:3,bonus:900};
 const back=await trip(s);assert.equal(back.journey.status,'won');assert.ok(!('spare' in back.journey));assert.deepEqual(s.journey.spare,{moves:3,bonus:900})}
