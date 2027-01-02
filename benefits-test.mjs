// End-to-end save format for the additive v2.4 extension, independent of a browser.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {init,prepBoard,finishBoard,today} from './dist/progress.mjs';
import {makeLevel,move,legalMoves,shuffleBoard,COLORS} from './dist/engine.mjs';
import {prepBenefits,keepsBenefits,assistTier,collectBenefits,openCase,cycle,closeCase,hasDie,benefitSample,samples} from './dist/benefits.mjs';
import {benefitsPage,routes} from './dist/benefits-ui.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {createVault} from './dist/safekeep.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {staffAction} from './dist/staffbenefits.mjs';
import {weekAction,afterWeekMove,trackWeek} from './dist/weekend.mjs';
const save=init({highest:98,mode:'journey',coins:245,stars:{1:2,2:3,5:2,10:1,90:3},streak:11,boosts:{cut:3,cross:2,prism:1},equipped:0,
 settings:{theme:'dark',musicVolume:30,soundVolume:50},stamps:{1:510},finds:{},seen:{},records:{},certified:{},companions:{0:1,1:1}});
today(save);prepareExtras(save);
function deal(n){return prepBoard(save,{...makeLevel(n),partner:0,charge:0,uses:0})}
const old=deal(98),m=legalMoves(old)[0];save.journey=move(old,m.a,m.b).state;
assert.equal(save.journey.status,'playing');
const raw=encodeSave(save);
const decode=s=>readSave(new Blob([s]));
const storage=new Map(),disk={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
const app=readFileSync('dist/app.mjs','utf8');
const key=(await import('./dist/who.mjs')).DEVICE,build=app.match(/createVault\(KEY,'([^']+)'/)[1];
assert.ok(readFileSync('dist/index.html','utf8').includes(key));
for(const prior of ['2.3','2.4']){
 storage.clear();
 const v=createVault(key,prior,disk);v.load();assert(v.store(save));
 const upgrade=createVault(key,build,disk),phone=upgrade.load();prepBenefits(phone);assert(upgrade.store(phone));
 assert.deepEqual(upgrade.read(upgrade.copies().find(x=>x.label==='Before update').index),save);
 assert(!v.store(save));assert(v.stale);
 const copy=await decode(encodeSave(phone));
 for(const k of ['streak','coins','stars','companions','stamps','highest','boosts','settings','extras'])assert.deepEqual(copy[k],save[k]);
 assert.deepEqual(copy.journey.tiles,save.journey.tiles);assert.equal(copy.journey.turn,1);
 assert(keepsBenefits(save,copy));
}
const s=await decode(raw);prepBenefits(s);
assert.equal(routes.length,9);
for(const demo of [true,false])for(const view of routes){
 const html=benefitsPage(s,id=>'<i>'+id+'</i>',view,demo);
 assert(!/NaN|undefined|\[object Object\]/.test(html),view);assert(html.includes('data-benefit='));
}
const before=encodeSave(s);
for(const id of ['gold']){
 const start=benefitSample(id),r=move(start,18,19);
 s.mode='trial';s.trial=r.state;
 assert.equal(r.state.status,'won');assert.equal(collectBenefits(s,r.state,r.frames),'');
 assert.deepEqual(r.state.sampleReceipt,{foil:[start.tiles[26].c]});
 assert.equal(encodeSave(s),before);
}
for(const n of samples){
 const board=benefitSample('campaign',n);assert.equal(board.level,n);assert(legalMoves(board).length);
}
assert.equal(benefitSample('campaign',55),null);
assert.equal(benefitSample('assist').assisted,5);
s.mode='journey';
const b=s.benefits;
// The Shredder no longer counts obstacles. What it gave away is still owned. See caseweek-test.mjs.
{const was=JSON.stringify(b.shreds);assert.equal(collectBenefits(s,{level:98,turn:0,tiles:[]},[{kind:'clear',removedObstacles:Array(30).fill(0)}]),'');assert.equal(JSON.stringify(b.shreds),was)}
b.shreds={4000:24,4001:25};
const time=new Date(2027,2,12,0,1),after=new Date(2027,2,15,0,1);
assert.equal(cycle(after)-cycle(time),1);assert(hasDie(b,4001%6)&&hasDie(b,4000%6)&&!hasDie(b,0));
s.seen={...s.seen,'mark-gold':true};const real=deal(4);openCase(s,real);assert(real.tiles.some(t=>t?.gilded));
const sh=shuffleBoard(real);assert(sh.valid);assert.equal(sh.state.tiles.filter(t=>t?.gilded).length,1);
const i=real.tiles.findIndex(t=>t?.gilded);
const shot=move(real,i,i,{booster:'cut'});assert(shot.valid);
collectBenefits(s,shot.state,shot.frames);assert.equal(b.gold[real.tiles[i].c],1);
const start=s.coins;
for(let c=0;c<6;c++)for(let n=b.gold[c];n<13;n++)
 collectBenefits(s,{level:98,tiles:[]},[{kind:'clear',removedObstacles:[],gilded:[c]}]);
assert.equal(s.coins,start+6*50-5);assert.equal(b.gold.length,COLORS.length);
s.mode='replay';const copy=structuredClone(b);
collectBenefits(s,{level:98,tiles:[]},[{kind:"clear",removedObstacles:[],gilded:[1]}]);assert.deepEqual(copy,b);s.mode='journey';
for(let j=1;j<=4;j++){
 const loss=s.journey=deal(98);loss.moves=0;loss.status='lost';
 assert(finishBoard(s,loss));closeCase(s,loss);assert(!finishBoard(s,loss));
 const n=j<2?0:j<4?3:5;assert.equal(assistTier(s,98),n);assert.equal(assistTier(s,99),0);
 const next=deal(98),base=next.moves;
 openCase(s,next);assert.equal(next.moves,base);
 openCase(s,next,true);assert.equal(next.moves,base+n);
 openCase(s,next,true);assert.equal(next.initialMoves,base+n);
 if(n===5)assert(next.tiles.some(t=>t?.p==='row'));
 s.journey=next;
 assert.equal((await decode(encodeSave(s))).benefits.help.losses,j);
}
b.help.enabled=false;assert.equal(assistTier(s,98),0);b.help.enabled=true;
assert(staffAction(s,'expeditions',false,{action:'staff-send'}).changed);
const race=weekAction(s,'employee',false,{action:'week-start'}).board;
const play=legalMoves(race)[0],next=move(race,play.a,play.b);
afterWeekMove(race,next.state,next.frames,play.a,play.b);trackWeek(s,next.state);
assert.equal(s.benefits.runs.employee.moves.length,1);
s.trial=benefitSample('gold');s.mode='trial';
const restored=await decode(encodeSave(s));
assert.equal(restored.mode,'journey');
assert.deepEqual(restored.benefits,s.benefits);
assert.deepEqual(weekAction(restored,'employee',false,{action:'week-resume'}).board.tiles,next.state.tiles);
assert(!keepsBenefits(restored,save));assert(keepsBenefits(restored,s));
for(const f of [b=>b.gold[0]--,b=>b.shreds={},b=>b.help.used=0,b=>b.staff.trip=null]){
 const fork=structuredClone(restored);f(fork.benefits);assert(!keepsBenefits(restored,fork));
}
for(const f of [b=>b.gold=[1],b=>b.pin=77,b=>b.help.used=-1,b=>b.shreds.bad=4,b=>b.staff.trip.crew=98,b=>b.runs.employee.moves[0][0]=500,b=>b.html='<b>']){
 const fork=JSON.parse(encodeSave(restored));f(fork.benefits);await assert.rejects(decode(JSON.stringify(fork)));
}
closeCase(restored,{level:98,status:'won',rewarded:true});assert.equal(restored.benefits.help.losses,0);
console.log('Nine desks, both upgrade checkpoints, cloud and JSON transfer, weekly resume, assistance, six gold editions, demos and invalid saves passed.');
