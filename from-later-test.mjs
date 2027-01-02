// The way back from 3.0: what it writes into a save passes through this version and comes out again.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {init} from './dist/progress.mjs';
import {encodeSave,readSave,setAside} from './dist/transfer.mjs';
import {keepsLater,isLaterNote,bareCount,ageRules,actsAs} from './dist/from-later.mjs';
import {prepSchedule,dueIntro} from './dist/schedule.mjs';
import {bonusBoard} from './dist/bonus.mjs';
import {treasuresOut} from './dist/spend.mjs';
import {GOODS} from './dist/catalog.mjs';
import {prepCase,thisWeek,storyAt} from './dist/caseweek.mjs';
import {needOf,sourceOf} from './dist/caseladder.mjs';
import {createStats,VERSION} from './dist/online.mjs';
import {makeLevel,move,suggest,BOSSES} from './dist/engine.mjs';
import {bossPlan} from './dist/curriculum.mjs';
import {blockDamage} from './dist/boss-aim.mjs';
import {marksOf} from './dist/big-bosses.mjs';
import {createHash} from 'node:crypto';
import {describeGoals} from './dist/objectives.mjs';
import {createVault} from './dist/safekeep.mjs';
const at=highest=>init({version:2,coins:900,highest,stars:Object.fromEntries(Array.from({length:highest-1},(_,i)=>[i+1,3])),streak:7,companions:{0:1,1:2},equipped:1,boosts:{cut:2,cross:1,prism:1},
 settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',journey:null});
const copy=x=>structuredClone(x),round=async s=>readSave(new Blob([encodeSave(s)])),hearts=s=>Object.keys(s.seen).filter(k=>k.startsWith('fav-'));
// Star gems and hearts, in the order they were picked.
{const s=at(400);Object.assign(s.seen,{'star-gems':true,'star-line':true,'fav-250':true,'fav-7':true,'fav-12':true});
 let b=await round(s);assert.deepEqual(hearts(b),['fav-250','fav-7','fav-12']);assert.ok(b.seen['star-gems']&&b.seen['star-line']);b=await round(b);assert.equal(hearts(b).length,3);
 // A level nobody won, a strange number and number 201 are left out. The save is never refused for them.
 Object.assign(s.seen,{'fav-400':true,'fav-007':true,'fav-x':true,'moon-note':true});assert.equal(hearts(await round(s)).length,3);assert.ok(!('moon-note' in (await round(s)).seen));
 for(let l=20;l<260;l++)s.seen['fav-'+l]=true;assert.equal(hearts(await round(s)).length,200);
 const file=JSON.parse(encodeSave(s));file.seen['fav-7']='yes';await assert.rejects(readSave(new Blob([JSON.stringify(file)])),/intact/);
 const none=at(400);assert.ok(keepsLater(none,none)&&keepsLater(none,s)&&keepsLater(s,s)&&!keepsLater(s,none));
 assert.ok(isLaterNote('fav-7')&&isLaterNote('star-gems')&&!isLaterNote('slime'));
 assert.match(readFileSync(new URL('./dist/app.mjs',import.meta.url),'utf8'),/reset-tips':save\.seen=[^;]*isLaterNote/);
 // The number is higher than that of 3.0.2, or the phone would take this version for the older one. The server takes
 // three numbers at most. And the version after it, 3.1, is newer than this one.
 const disk=new Map(),box={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},build=/createVault\(KEY,'([\d.]+)'\)/.exec(readFileSync(new URL('./dist/app.mjs',import.meta.url),'utf8'))[1];
 s.seen={'fav-7':true};disk.set('k',JSON.stringify(s));assert.match(build,/^\d+\.\d+(\.\d+)?$/);assert.equal(VERSION,build);const later=createVault('k','3.0.2',box),x=later.load();x.coins++;assert.ok(later.store(x));
 const here=createVault('k',build,box),y=here.load();y.coins++;assert.ok(here.store(y),here.message);assert.equal(JSON.parse(disk.get('k')).coins,902);assert.ok(JSON.parse(disk.get('k')).seen['fav-7']);
 const stale=createVault('k','3.0.2',box),o=stale.load();o.coins=1;assert.ok(!stale.store(o),'3.0.2 may not write over it');
 const next=createVault('k','3.1',box),z=next.load();z.coins++;assert.ok(next.store(z),next.message);assert.equal(JSON.parse(disk.get('k')).coins,903);const back=createVault('k',build,box),w=back.load();w.coins=2;assert.ok(!back.store(w),'nor this one over 3.1');assert.equal(JSON.parse(disk.get('k')).coins,903)}
// What 3.0 has introduced stays written down. Any other strange name is still damage.
{const s=at(160);prepSchedule(s);s.schedule.open.scrapbook=0;s.schedule.open.maker=0;assert.equal((await round(s)).schedule.open.scrapbook,0);prepSchedule(s);assert.equal(s.schedule.open.scrapbook,0);assert.ok(!dueIntro(s)||dueIntro(s).id!=='scrapbook');
 s.schedule.open.watch=0;assert.equal((await round(s)).schedule.open.watch,0);
 for(const bad of ['<b>','__proto__x','Moon','a','x'.repeat(40)]){const x=copy(s);x.schedule.open[bad]=0;assert.throws(()=>encodeSave(x),Error,bad)}
 s.schedule.open.watch='yes';assert.throws(()=>encodeSave(s))}
// Card packs, as 3.0 writes them.
{const s=at(200),cards={at:150,base:9,opened:3,scraps:[14,10],books:{office:{have:'1101'.padEnd(40,'0'),paid:'00000000'}}};s.cards=copy(cards);
 const b=await round(s);assert.deepEqual(b.cards,cards);assert.deepEqual((await round(b)).cards,cards);assert.ok(!('cards' in await round(at(200))));
 for(const f of [c=>{c.opened=-1},c=>{c.scraps=[1,2]},c=>{c.more=1},c=>{delete c.at},c=>{c.books.office.have='12'},c=>{c.books.office.have=''},c=>{c.books['<b>']=c.books.office},c=>{c.books=[]}]){const x=at(200);x.cards=copy(cards);f(x.cards);assert.throws(()=>encodeSave(x),Error,String(f))}
 const more=copy(s),less=copy(s);more.cards.opened=4;less.cards.books.office.have='0'.repeat(40);assert.ok(keepsLater(s,more)&&keepsLater(at(200),s)&&!keepsLater(more,s)&&!keepsLater(s,less)&&!keepsLater(s,at(200)))}
// The treasure of a finished collection: kept, chosen, and not drawn.
{const s=at(200),known=GOODS.treasure.list.find(x=>x.cost).id;s.rewards={treasures:{[known]:true,'c-office':true},treasure:'c-office'};const b=await round(s);assert.deepEqual(b.rewards,s.rewards);assert.ok(!treasuresOut(b).includes('c-office'));assert.ok(treasuresOut(b).includes(known),'the others stay on the map');
 const x=at(200);x.rewards={treasure:'c-office'};assert.throws(()=>encodeSave(x));x.rewards={treasures:{moon:true}};assert.throws(()=>encodeSave(x));x.rewards={papers:{'c-office':true}};assert.throws(()=>encodeSave(x))}
// A Rush Hour half played waits on the shelf. The way home is the same call in 3.0, which knows the stage.
{const s=at(60),b=bonusBoard(4);Object.assign(b,{moves:412,initialMoves:600,partner:0,goals:[{kind:'color',c:1,total:10000,done:83}]});s.bonus=copy(b);s.mode='bonus';
 const page=setAside(copy(s));assert.equal(page.bonus,null);assert.equal(page.mode,'journey');assert.equal(page.shelved.bonus.moves,412);const back=await round(s);assert.equal(back.shelved.bonus.goals[0].done,83);assert.equal((await round(back)).shelved.bonus.moves,412);
 for(const n of [9020,1800,9036]){const r=copy(s);r.bonus.initialMoves=n;assert.ok(setAside(r).shelved.bonus,String(n))}
 const quiet=at(60);quiet.bonus=Object.assign(bonusBoard(4),{partner:0});assert.ok(!setAside(quiet).shelved);
 s.stamps={4:2031201};s.bonus=null;assert.equal((await round(s)).stamps[4],2031201)}
// A week in which wins in a row counted several times. `k` is what was found, 16 in `n` for each item that came from
// the row. Only what was found without the row counts. Ranks that were reached stay.
{const at9=(w,week)=>{const s=at(700);prepSchedule(s);s.benefits={staff:1,shreds:{},case:{weeks:{[week]:w},roses:0}};return s};
 const week=2980,day=Array.from({length:4e4},(_,d)=>d).find(d=>thisWeek(d)===week),t0=sourceOf(storyAt(week)),top=needOf(t0,24);
 const coins=(w,wk=week)=>{const s=at9({...fresh,...w,t:sourceOf(storyAt(wk))},wk),was=s.coins;prepCase(s,0,day+(wk-week)*7+7);return [s.coins-was,s.benefits.case.weeks[wk]?.q]};
 const fresh={n:0,p:0,k:0,q:24,t:t0};
 const many=top*4;assert.ok(coins({k:many})[0]>1000,'found one by one it is paid as ever');
 assert.equal(coins({k:many,n:16*(many-top)+3})[0],0,'nothing for what the row added');assert.equal(coins({k:many,n:16*(many-top)+3,q:36})[0],0);
 // Further down the ladder too: twelve ranks reached, and found enough for twenty only because of the row.
 {const need=r=>needOf(t0,r);assert.deepEqual(coins({q:12,k:need(20),n:16*(need(20)-need(12))}),[0,12]);assert.equal(coins({q:12,k:need(20),n:16*(need(20)-need(15))})[1],15);assert.equal(coins({q:12,k:need(20)})[1],20);assert.equal(coins({q:20,k:need(20),n:16*need(20)})[1],20)}
 assert.equal(bareCount(2974,{k:9,n:1003}),9);assert.equal(bareCount(2980,{k:9,n:0}),9);assert.equal(bareCount(2980,{k:9,n:16*4+15}),5);assert.equal(bareCount(2980,{k:9,n:960015}),0)}
// The age record of 3.0 is read and never written. This version does no more than 3.0 would.
{const disk=new Map(),box={getItem:k=>disk.get(k)??null,setItem:()=>assert.fail('written'),removeItem:()=>assert.fail('removed')};
 const ask=rec=>{disk.clear();if(rec!==undefined)disk.set('k-age-v1',typeof rec==='string'?rec:JSON.stringify(rec));const a=ageRules('k',box);return [a.mayCount(),a.mayUseCloud(),a.mayShare()].map(Number).join('')};
 for(const [rec,is] of [[undefined,'111'],[{group:'grown',met:'x'},'111'],[{group:'teen'},'111'],[{group:'child',ok:[]},'000'],[{group:'child'},'000'],[{group:'child',ok:['cloud']},'010'],[{group:'child',ok:['share'],by:'adult'},'001'],[{met:'keeps-1'},'000'],['{broken','000'],['null','000'],[{group:'king'},'000']])assert.equal(ask(rec),is,JSON.stringify(rec));
 const store=new Map([['k-stats-v1','{"on":true}']]),real={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 assert.ok(createStats({key:'k',storage:real}).on);assert.ok(!createStats({key:'k',storage:real,may:()=>false}).on);
 const src=readFileSync(new URL('./dist/app.mjs',import.meta.url),'utf8');assert.match(src,/createStats\(\{key:DEVICE,may:age\.mayCount/);assert.match(src,/age=ageRules\(KEY\)/);for(const f of ['function openCloud','function offerSafe'])assert.match(src.slice(src.indexOf(f),src.indexOf(f)+260),/age\.mayUseCloud\(\)/);assert.match(src,/'cloud-begin'\)\{openCloud\(\);if\(age\.mayUseCloud/);assert.match(src,/'pass-send':if\(!age\.mayShare/)}
// A backup file of 3.0 may carry home-made levels in front of the save. They are not read here, and not in the way.
{const raw=encodeSave(at(200)),b=await readSave(new Blob(['{"version":"makes1:10 o.Ab3_x-9.12.40 f.Zz9.0.0.card",'+raw.slice(1)]));assert.equal(b.highest,200);assert.equal(b.version,2);assert.equal(encodeSave(b),encodeSave(await readSave(new Blob([raw]))));assert.ok(!encodeSave(b).includes('makes1'))}
// Another person in front of a board changes nothing about the fight. Every boss of this version acts as itself.
{for(let l=10;l<=3000;l+=10){const s=makeLevel(l);assert.equal(BOSSES[actsAs(s,BOSSES)].kind,BOSSES[s.boss].kind,String(l))}
 for(const [level,who] of [[510,12],[780,24],[380,24],[620,12],[910,27]]){let a=makeLevel(level),b={...makeLevel(level),boss:who};const plan=bossPlan(a.boss,a.finale,a.tactic);b.tactic={hazard:plan.hazard,late:plan.late,twist:plan.twist};
  for(let k=0;k<40&&a.status==='playing';k++){const m=suggest(a);a=move(a,m.a,m.b).state;b=move(b,m.a,m.b).state;assert.deepEqual([b.tiles,b.bossHP,b.obstacles,b.moves],[a.tiles,a.bossHP,a.obstacles,a.moves],level+' at '+a.turn)}}}
// 400 got a new rule. A fight that began with it keeps it, and one from here keeps its own.
{const now=makeLevel(400),later={...makeLevel(400),maxHP:450,bossHP:450};assert.equal(blockDamage(now),24);assert.equal(blockDamage(later),54);assert.deepEqual([marksOf(now),marksOf(later)],['opposite','inner'])}
// Levels of 3.0 may ask for fewer obstacles than they hold, or for one kind only. spare-boards.json has eight of them as
// they are dealt there, the moves of a whole game and how it ended. Planes fly to other goals on such a board.
for(const {board,moves,end} of JSON.parse(readFileSync(new URL('./spare-boards.json',import.meta.url),'utf8'))){
 const s=at(board.level);s.journey=Object.assign(copy(board),{partner:0,charge:0,uses:0});const b=(await round(s)).journey;assert.deepEqual(b.goals,board.goals);assert.equal(describeGoals(b).length,board.goals.length);
 let x=copy(board);for(const [a,c] of moves)x=move(x,a,c).state;
 assert.equal(createHash('sha256').update(JSON.stringify([x.tiles,x.obstacles,x.goals,x.status,x.moves,x.score])).digest('hex').slice(0,16),end,'Level '+board.level)}
console.log('The way back from 3.0 keeps star notes, hearts, card packs and a Rush Hour half played.');
