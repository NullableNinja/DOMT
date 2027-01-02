// A browser, a second device and a revisioned cloud. All identities and
// snapshots in this test are synthetic. Exercise the production sync client.
import {welcome,prepCards} from './dist/cards.mjs';
import assert from 'node:assert/strict';
import {createSync} from './dist/cloud.mjs';
import {encodeSave} from './dist/transfer.mjs';
import {init,prepBoard,today} from './dist/progress.mjs';
import {makeLevel} from './dist/engine.mjs';
import {prepareExtras} from './dist/overtime.mjs';

function profile(level,coins){
 const save=init({highest:level,mode:'journey',coins,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,2])),
  boosts:{cut:3,cross:2,prism:1},equipped:0,settings:{theme:'dark',musicVolume:30,soundVolume:50},stamps:{},finds:{},seen:{},records:{},certified:{}});
 today(save);prepareExtras(save);
 save.journey=prepBoard(save,{...makeLevel(level),partner:0,charge:0,uses:0});
 return save;
}
const error=code=>Object.assign(new Error(code),{code});
function memory(){
 const map=new Map();
 return {getItem:key=>map.get(key)??null,setItem:(key,text)=>map.set(key,String(text)),removeItem:key=>map.delete(key)};
}
const account='a'.repeat(64);
function remote(){
 const records=[],calls=[];
 return {
  records,calls,
  async request(input){
   calls.push(structuredClone(input));
   if(input.account!==undefined&&input.account!==account)throw error('account');
   if(input.save){
    assert.equal(input.account,account);
    if(input.base!==records.length)throw error('changed');
    const revision=records.length+1;
    const receipt={account,revision,savedAt:1800000000000+revision};
    records.push({...receipt,save:structuredClone(input.save)});
    return receipt;
   }
   if(!input.revision&&!records.length)return {revision:0,account,savedAt:null,save:null};
   const result=records[(input.revision||records.length)-1];
   if(!result||result.revision<=records.length-3)throw error('missing');
   return structuredClone(result);
  }
 };
}
function device(server,save=profile(1,180),storage=memory()){
 const d={save,storage,notices:[],replaced:0,available:true,safe:true,online:true,account,failReplace:false};
 d.sync=createSync({key:'device',storage,snapshot:()=>encodeSave(d.save),available:()=>d.available,
  safeToApply:()=>d.safe,notify:({stage})=>d.notices.push(stage),
  replace:s=>{if(d.failReplace)return false;d.save=s;d.replaced++;return true},
  request:async input=>{
   if(!d.online)throw error('offline');
   if(input.account&&input.account!==d.account)throw error('account');
   if(d.onRequest)await d.onRequest(input);
   return server.request(input);
  }
 });
 d.view=d.sync.view;
 d.check=stage=>{assert.equal(d.view().stage,stage);assert.equal(d.view().working,false)};
 return d;
}
async function link(d,action='pull'){
 await d.sync.run('inspect');d.check('compare');assert.equal(d.view().linked,false);
 await d.sync.run(action);assert.equal(d.view().linked,true);
}

const server=remote(),a=device(server,profile(25,350));
a.sync.changed();await a.sync.run();a.check('off');assert.equal(server.calls.length,0);
await a.sync.run('inspect');a.check('compare');assert.equal(a.view().linked,false);
assert.equal(server.records.length,0);
await a.sync.run('push');a.check('synced');assert.equal(a.view().revision,1);
assert.equal(a.replaced,0);assert.equal(server.records[0].save.coins,350);
const slot=a.sync.slot;
assert.equal(JSON.parse(a.storage.getItem(slot)).revision,1);
assert(!a.storage.getItem(slot).includes('coins'));
// A new device requires a deliberate first download, then advances safely.
const b=device(server);
await link(b);b.check('restored');assert.equal(b.replaced,1);
assert.equal(encodeSave(a.save),encodeSave(b.save));
await b.sync.run();b.check('synced');assert.equal(server.records.length,1);
const reopened=device(server,b.save,b.storage);
assert(reopened.view().linked);await reopened.sync.run();reopened.check('synced');
a.save=profile(26,420);a.save.extras.found[1]=true;
a.sync.changed();a.check('pending');await a.sync.run();a.check('synced');
assert.equal(a.view().revision,2);
await reopened.sync.run();reopened.check('restored');
assert.equal(reopened.save.highest,26);assert(reopened.save.extras.found[1]);
assert.equal(encodeSave(a.save),encodeSave(reopened.save));
// A stale tab shares the browser's link slot but cannot change it.
b.save=profile(27,500);await b.sync.run();b.check('stale');
assert.equal(server.records.length,2);
// Coins may be spent without counting as a rollback.
a.save.coins=355;a.save.extras.rooms[0]='100';await a.sync.run();a.check('synced');
await reopened.sync.run();reopened.check('restored');
assert.equal(reopened.save.coins,355);assert.equal(reopened.save.extras.rooms[0],'100');
// Offline divergence requires an explicit choice. A later change on the
// server between review and acceptance must abort even a manual replacement.
reopened.online=false;reopened.save.coins=400;await reopened.sync.run();reopened.check('offline');
a.save.coins=390;await a.sync.run();assert.equal(server.records.length,4);
reopened.online=true;await reopened.sync.run();reopened.check('conflict');
assert.equal(reopened.save.coins,400);assert.equal(server.records.at(-1).save.coins,390);
a.save.coins=395;await a.sync.run();a.check('synced');
await reopened.sync.run('push');reopened.check('conflict');
assert.equal(reopened.save.coins,400);assert.equal(server.records.at(-1).save.coins,395);
await reopened.sync.run('pull');reopened.check('restored');assert.equal(reopened.save.coins,395);
// A historical restore never silently changes the shared cloud.
await reopened.sync.run('history',3);reopened.check('compare');assert.equal(reopened.view().pick.revision,3);
await reopened.sync.run('pull');reopened.check('off');assert.equal(reopened.save.coins,355);
assert.equal(reopened.storage.getItem(slot),null);assert.equal(server.records.length,5);
assert.equal(server.records.at(-1).save.coins,395);
// Older progress, unsafe screens and a blocked local vault must not auto-restore.
const c=device(server);await link(c);
c.save=profile(2,0);await c.sync.run();c.check('conflict');
assert.equal(server.records.length,5);assert.equal(c.save.highest,2);
const busy=device(server),blocked=device(server);await link(busy);await link(blocked);
busy.safe=false;blocked.available=false;a.save.coins=425;await a.sync.run();
const calls=server.calls.length;await blocked.sync.run();blocked.check('local');
assert.equal(server.calls.length,calls);assert.equal(blocked.save.coins,395);
await busy.sync.run();busy.check('conflict');assert.equal(busy.save.coins,395);
// A user switch or lost connection must not send a pending local change.
a.account='b'.repeat(64);a.save.coins=445;await a.sync.run();a.check('account');
assert.equal(server.records.at(-1).save.coins,425);
a.sync.unlink();a.check('off');assert.equal(a.storage.getItem(slot),null);
// A stale request cannot apply after disconnect or an availability change.
const offline=device(server);offline.available=false;
await offline.sync.run('inspect');offline.check('local');assert(!offline.view().linked);
offline.available=true;await link(offline);
const interrupted=device(server);await link(interrupted);
const detached=device(server);await link(detached);
offline.save.coins+=70;await offline.sync.run();offline.check('synced');
interrupted.onRequest=()=>{interrupted.available=false};
await interrupted.sync.run();interrupted.check('local');assert.equal(interrupted.save.coins,425);
detached.onRequest=()=>detached.sync.unlink();
await detached.sync.run();detached.check('off');assert.equal(detached.save.coins,425);
// A failed local replacement cannot acknowledge the remote revision.
const fail=device(server);await link(fail);
offline.save.coins+=10;await offline.sync.run();
const previous=fail.view().revision;
fail.failReplace=true;await fail.sync.run();fail.check('local');
assert.equal(fail.view().revision,previous);assert.equal(fail.save.coins,495);
// A compare-and-swap conflict is recoverable, without a blind retry.
const race=device(server);await link(race);race.save.coins+=50;
race.onRequest=arg=>{if(arg.save)throw error('changed')};
await race.sync.run();race.check('conflict');assert.equal(server.records.at(-1).save.coins,505);
const broken=device(server);server.records.at(-1).save.highest=-1;
await broken.sync.run('inspect');broken.check('invalid');
assert.equal(broken.save.highest,1);assert.equal(broken.replaced,0);
console.log('Cloud client passed opt-in, second device, restart, auto-sync, divergence, stale tab, historical recovery, account changes, local failures and invalid data checks.');

// A device at the same level must preserve achievements from a newer build.
const separate=remote(),first=device(separate,profile(62,500));
first.save.extras.rooms[0]='111';first.save.extras.rivals[1]=800;first.save.fit={spots:'0001'};first.save.stats.row=12;
// Two collections of cards, the second from a later version.
welcome(first.save);Object.assign(first.save.cards,{base:0,opened:18});first.save.cards.books.office.have='1'.repeat(40);first.save.cards.books.away={have:'11110'.repeat(4)+'0'.repeat(20),paid:'0'.repeat(8)};
{const two=structuredClone(first.save.cards);prepCards(first.save);assert.deepEqual(first.save.cards,two,'kept at the start');assert.deepEqual((await readSave(new Blob([encodeSave(first.save)]))).cards,two,'kept in a backup')}
await link(first,'push');
for(const field of ['rooms','rivals','fit','row','cards']){
 const behind=device(separate);await link(behind);
 if(field==='rooms')behind.save.extras.rooms[0]='010';
 else if(field==='fit')delete behind.save.fit;
 else if(field==='cards'){assert.deepEqual(behind.save.cards,first.save.cards,'kept online');delete behind.save.cards.books.away}
 else if(field==='row')behind.save.stats.row=11;
 else behind.save.extras.rivals[1]=100;
 await behind.sync.run();behind.check('conflict');
 assert.equal(separate.records.length,1);
}
const shared=device(separate);await link(shared);
const stale=device(separate,structuredClone(shared.save),shared.storage);
shared.save.coins--;await shared.sync.run();shared.check('synced');
stale.sync.unlink();assert.equal(JSON.parse(shared.storage.getItem(slot)).revision,2);
await shared.sync.run('history',1);await shared.sync.run();
assert.equal(shared.view().pick.revision,1);await shared.sync.run('history',88);
assert.equal(shared.view().pick,null);
console.log('Collectible rollback, stale disconnection and historical confirmation guards passed.');
