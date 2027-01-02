// Boards from a later version: put away whole, never judged, never lost, and back on the table when a version
// that knows them opens the save. later-boards.json holds three unfinished boards of levels 6,001 to 7,000 as
// the version after this one writes them: its two new rules, and an old rule with obstacles beside it.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {init,prepBoard} from './dist/progress.mjs';
import {makeLevel,move,suggest} from './dist/engine.mjs';
import {bonusBoard} from './dist/bonus.mjs';
import {encodeSave,readSave,setAside} from './dist/transfer.mjs';
import {shelve,isBoard,keepsShelf} from './dist/shelved.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {createVault} from './dist/safekeep.mjs';
const LATER=JSON.parse(readFileSync(new URL('./later-boards.json',import.meta.url),'utf8')),copy=x=>structuredClone(x);
const at=(highest,x={})=>({...init({version:2,coins:900,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,3])),streak:7,companions:{0:1,1:2},equipped:1,boosts:{cut:2,cross:1,prism:1},
 settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null}),...x});
const read=text=>readSave(new Blob([text])),refused=(s,why)=>{assert.throws(()=>encodeSave(s),Error,why);return assert.rejects(read(written(s)))};
// The file as the later version writes it: its own encodeSave, which lets the board through as it is.
const written=s=>{const own=structuredClone(s),put={};for(const k of ['journey','bonus','sprint','shelved'])if(own[k]){put[k]=own[k];for(const x of ['events','changedHazards','spare'])delete put[k][x];if(k in {sprint:1,shelved:1})delete own[k];else own[k]=null}
 const mode=own.mode;own.mode='journey';return JSON.stringify({...JSON.parse(encodeSave(own)),...put,mode})};
const rest=({journey,shelved,bonus,mode,...s})=>s;
for(const [name,b] of Object.entries(LATER)){
 const s=at(b.level,{journey:copy(b)}),file=written(s);
 // The page: no board, the map, and everything else as it was.
 const page=setAside(copy(s));assert.equal(page.journey,null,name);assert.equal(page.mode,'journey');assert.deepEqual(page.shelved,{journey:b});assert.deepEqual(rest(page),rest(s));
 // A backup from the later version can be read here, and a backup made here still carries the board.
 const back=await read(file);assert.deepEqual(back.shelved.journey,b);assert.equal(back.coins,900);assert.equal(back.highest,b.level);
 const again=await read(encodeSave(page));assert.deepEqual(again.shelved,page.shelved);const twice=encodeSave(again);assert.equal(encodeSave(await read(twice)),twice);
 // The level is dealt again and played. The old board stays on the shelf until the level is won.
 let d=makeLevel(b.level);prepBoard(page,d);page.journey=d;const m=suggest(d);page.journey=d=move(d,m.a,m.b).state;
 const on=setAside(copy(page));assert.equal(on.journey.turn,1);assert.deepEqual(on.shelved.journey,b);await read(encodeSave(on));
 page.highest=b.level+1;page.stars[b.level]=2;page.journey=null;assert.equal(setAside(page).shelved,undefined);
 // Only the later version's own words bring it back, and not over a board somebody is playing.
 const all=new Set;all.has=()=>true;
 const knows={modes:['journey'],keys:new Set(Object.keys(s)),ready:()=>true,fits:()=>true,words:{board:all,tile:all,obstacle:all,tactic:all,goals:all,twists:all,ways:all,shapes:all,recipes:all,powers:all,obstacles:all,folds:all,rules:all,length:7000,beyond:()=>true,bonus:1e7,staff:99,bosses:99}};
 const home=shelve(setAside(copy(s)),knows);assert.deepEqual(home.journey,b);assert.ok(!('shelved' in home));
 assert.equal(shelve(copy(on),knows).journey.turn,1);assert.ok(shelve(copy(on),knows).shelved);
}
// Any other thing nobody here has heard of: a shape, a piece, a new name on the board, a boss, a mode, a bonus stage.
const plain=()=>{const s=at(34);s.journey=makeLevel(34);prepBoard(s,s.journey);s.journey.partner=1;return s};
encodeSave(plain());assert.ok(!('shelved' in setAside(plain())));
// Without news or damage the file is taken as it is, so what is refused below is refused for its damage.
assert.ok((await read(written(plain()))).journey);
for(const [what,f] of Object.entries({
 shape:b=>{b.shape='moon-base'},recipe:b=>{b.recipe='firsttry'},obstacle:b=>{const i=b.obstacles.findIndex(o=>o);if(i<0){const k=b.tiles.findIndex(t=>t);b.obstacles[k]={type:'fog',hp:1,goal:false}}else b.obstacles[i].type='fog'},power:b=>{b.tiles.find(t=>t&&!t.cargo).p='comet'},
 piece:b=>{b.tiles.find(t=>t).note=true},field:b=>{b.clock=90},goal:b=>{b.goals.push({kind:'beat',total:3,done:0})},rule:b=>{b.concept={id:'tracing',spots:[1]}},coworker:b=>{b.partner=77},schema:b=>{b.schema=3},tactic:b=>{b.tactic={hazard:'fog',late:'ink',twist:''}}})){
 const s=plain();f(s.journey);const set=setAside(copy(s));assert.equal(set.journey,null,what);assert.equal(set.shelved.journey.level,34);
 const back=await read(written(s));assert.equal(back.journey,null,what);assert.ok(back.shelved.journey,what);assert.ok(encodeSave(set).includes('"shelved"'),what)}
{const s=plain(),b={...copy(s.journey),clock:90};s.sprint=b;s.mode='sprint';const set=setAside(copy(s));assert.equal(set.mode,'journey');assert.ok(!('sprint' in set));assert.deepEqual(set.shelved.sprint,b);assert.deepEqual(set.journey,s.journey);
 assert.equal((await read(encodeSave(set))).shelved.sprint.clock,90);
 // An empty place for a new mode holds nothing. Anything else unknown is refused as before.
 assert.ok(!('sprint' in await read(JSON.stringify({...JSON.parse(written(plain())),sprint:null}))));await refused({...plain(),sprint:{wins:3}})}
{const s=at(311),b={...bonusBoard(30),clock:60};s.bonus=b;s.mode='bonus';const set=setAside(copy(s));assert.equal(set.bonus,null);assert.equal(set.mode,'journey');assert.equal(set.shelved.bonus.clock,60);await read(encodeSave(set));
 // A timed stage that was won and paid leaves nothing behind.
 s.bonus={...b,status:'won',rewarded:true};assert.ok(!('shelved' in setAside(copy(s))))}
// Practice is never kept, and its own names do not count as news.
{const s=plain();s.trial={...makeLevel(50),testId:'plane',lab:true,custom:true};assert.ok(setAside(copy(s)).trial);s.trial.concept={id:'behind'};const set=setAside(copy(s));assert.equal(set.trial,null);assert.ok(!('shelved' in set))}
// A board that went on the shelf in the middle of a game comes home on the same phone, with the notes of its last move.
{const s=at(34);let b=makeLevel(34);prepBoard(s,b);b.partner=1;const m=suggest(b);b=copy(move(b,m.a,m.b).state);assert.ok('events' in b);
 const home=setAside({...at(34),shelved:{journey:copy(b)}});assert.ok(home.journey,'still on the shelf');assert.deepEqual(home.journey,b);assert.ok(!('shelved' in home));await read(encodeSave(home))}
// Damage is no news: refused as ever, and not put on the shelf.
for(const f of [b=>{b.moves=-1},b=>{b.tiles.pop()},b=>{b.score='many'},b=>{b.goals[0].done=b.goals[0].total+5},b=>{b.mask[0]=3},b=>{b.colors=40},b=>{b.status='paused'},b=>{b.tiles.find(t=>t).c=55},b=>{b.shape='<b>x</b>'},b=>{b.schema=1}]){
 const s=plain();f(s.journey);assert.ok(!('shelved' in setAside(copy(s))),String(f));await refused(s,String(f))}
// The cloud asks before a board on the shelf would go.
{const b=LATER.tracing,a={highest:6001,shelved:{journey:b}};assert.ok(keepsShelf(a,a));assert.ok(!keepsShelf(a,{highest:6001,journey:null}));assert.ok(keepsShelf(a,{highest:6001,journey:b}));assert.ok(keepsShelf(a,{highest:6002,journey:null}));assert.ok(keepsShelf({highest:1},a));
 const c={highest:9,bonus:null,shelved:{sprint:b,bonus:b}};assert.ok(!keepsShelf(c,{highest:9,bonus:null,sprint:null}));assert.ok(keepsShelf(c,{highest:9,bonus:b,sprint:null}))}
// A boss with half a plan is damaged, one with a whole new plan is news. And no name from the language itself is a rule.
{const boss=()=>{const s=at(20);s.journey=makeLevel(20);prepBoard(s,s.journey);s.journey.partner=0;return s};
 const a=boss();a.journey.tactic={hazard:'fog'};await refused(a);const c=boss();c.journey.tactic={hazard:'fog',late:'ink',twist:''};assert.ok(setAside(c).shelved);
 const d=plain();d.journey.concept={id:'constructor'};await refused(d)}
{const s=plain();for(const mode of ['__proto__','nowhere','settings',7])assert.equal(setAside({...copy(s),mode}).mode,mode)}
// Nobody can use the shelf to carry other things.
for(const shelved of [{journey:{a:1}},{'<b>':LATER.tracing},{journey:{...LATER.tracing,more:'x'.repeat(70000)}}])await refused({...plain(),shelved});
// Every board of this version is at home, bosses and bonus stages too.
for(let l=1;l<=6400;l+=l<400?7:83){const b=makeLevel(l);b.partner=0;b.charge=b.uses=0;const s=setAside({journey:copy(b),highest:l,mode:'journey'});assert.ok(!('shelved' in s),'level '+l);assert.ok(isBoard(JSON.parse(JSON.stringify(b))))}
for(let n=1;n<=640;n+=9)assert.ok(!('shelved' in setAside({bonus:bonusBoard(n),highest:n*10+1,mode:'bonus'})),'bonus '+n);
// More worlds than there are here: their gifts and finds stay in the save.
{const s=at(6620);s.milestones={'640-3':true};prepareExtras(s).found[650]=true;const back=await read(encodeSave(s));assert.ok(back.milestones['640-3']&&back.extras.found[650])}
// The copies on the phone keep the save as it came, and the next one carries the shelf.
{const store=new Map(),box={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},s=at(6001,{journey:copy(LATER.tracing)});store.set('k',JSON.stringify(s));
 const v=createVault('k','9.9.9',box),page=setAside(v.load());assert.ok(v.store(page));assert.deepEqual(JSON.parse(store.get('k')).shelved.journey,LATER.tracing)}
console.log('Shelved passed: three boards of a later version, and every other kind of news, kept and given back.');
