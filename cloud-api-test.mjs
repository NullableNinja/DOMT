// Exercise the same route logic as the preview, without a server or a user account.
// node:sqlite executes the real statements and unique constraints in memory.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {handleCloud} from './cloud/endpoint.mjs';
import {init,prepBoard,today} from './dist/progress.mjs';
import {makeLevel,legalMoves,move} from './dist/engine.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {paydayBoard,afterPaydayMove} from './dist/payday.mjs';

const sql=new DatabaseSync(':memory:');
sql.exec('CREATE TABLE cloud_saves(owner TEXT NOT NULL, revision INTEGER NOT NULL, saved_at INTEGER NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(owner,revision))');
const total=sql.prepare('SELECT total_changes() AS n');
function prepare(query,values=[]){
 const statement=sql.prepare(query);
 const args=/\?\d/.test(query)?[Object.fromEntries(values.map((v,i)=>[i+1,v]))]:values;
 function execute(){
  const before=total.get().n;
  const results=statement.all(...args).map(r=>({...r}));
  return {success:true,results,meta:{changes:total.get().n-before}};
 }
 return {
  bind:(...v)=>prepare(query,v),
  async first(column){
   const row=execute().results[0];
   return row?(column?row[column]:row):null;
  },
  async run(){return execute()},
  async all(){return execute()},
  execute
 };
}
const db={
 prepare,
 async batch(statements){
  sql.exec('BEGIN');
  try{
   const results=statements.map(s=>s.execute());
   sql.exec('COMMIT');return results;
  }catch(e){sql.exec('ROLLBACK');throw e}
 }
};
const url='https://domt.example.test';
const headers={Origin:url,'X-DOMT':'1','Content-Type':'application/json'};
const call=(user,method='GET',data,query='',h=headers)=>handleCloud(new Request(url+'/api/cloud'+query,{
 method,headers:h,body:data===undefined?undefined:typeof data==='string'?data:JSON.stringify(data)
}),db,user);
const put=(user,base,save)=>call(user,'PUT',{base,save});
const get=(user,revision)=>call(user,'GET',undefined,revision===undefined?'':'?revision='+revision);
async function ok(response){
 assert(response.ok,'Unexpected status '+response.status);
 assert.match(response.headers.get('cache-control')||'',/no-store/i);
 return response.json();
}
const rows=user=>sql.prepare('SELECT revision FROM cloud_saves WHERE owner=? ORDER BY revision').all(user).map(r=>r.revision);
const latest=async user=>ok(await get(user));
const owner='first-player',other='second-player';
const game=init({highest:25,stars:Object.fromEntries(Array.from({length:24},(_,i)=>[i+1,2])),
 mode:'journey',coins:170,boosts:{cut:1,cross:2,prism:3},settings:{theme:'dark',soundVolume:72,musicVolume:40},
 equipped:0,stamps:{1:555},seen:{},certified:{},records:{},finds:{},streak:4});
today(game);
game.journey=prepBoard(game,{...makeLevel(25),partner:0,charge:0,uses:0});
const portable=s=>JSON.parse(encodeSave(s));
const older=portable(game);
prepareExtras(game);
Object.assign(game.extras,{rooms:{0:'100'},found:{1:true},read:{1:true},display:'h1'});
const save=portable(game);
const envelope={base:0,save};
const spoof='?owner='+owner+'&userId='+owner;
// Query values, form data and arbitrary client headers cannot grant access.
for(const guest of [undefined,null,'']){
 const injected={...headers,'oai-authenticated-user-id':owner};
 for(const response of [await call(guest,'GET',undefined,spoof,injected),await call(guest,'PUT',envelope,spoof,injected)])
  assert([401,403].includes(response.status),'Missing identity was not denied');
}
for(const patch of [{Origin:'https://other.example.test'},{Origin:'null'},{'X-DOMT':'0'},{'X-DOMT':undefined}]){
 const h={...headers,...patch};if(h['X-DOMT']===undefined)delete h['X-DOMT'];
 assert.equal((await call(owner,'PUT',envelope,'',h)).status,403);
}
assert([400,403,415].includes((await call(owner,'PUT',envelope,'',{...headers,'Content-Type':'text/plain'})).status));
assert.equal((await call(owner,'POST',envelope)).status,405);
for(const missing of [null,{prepare(){throw Error('unavailable')}}]){
 const response=await handleCloud(new Request(url+'/api/cloud'),missing,owner);
 assert.equal(response.status,503);assert.match(response.headers.get('cache-control')||'',/no-store/i);
}
for(const malformed of [0,'',-1,'2.5','01','bad','9007199254740993']){
 assert.equal((await get(owner,malformed)).status,400);
}
assert.equal((await call(owner,'PUT',{...envelope,owner:other})).status,400);
assert.equal((await call(owner,'PUT',envelope,'',{...headers,'Content-Length':'2000000'})).status,413);
assert.deepEqual(rows(owner),[]);
const blank=await latest(owner);
assert.equal(blank.revision,0);assert.equal(blank.save,null);assert.equal(blank.savedAt,null);
assert.equal((await get(owner,1)).status,404);
assert.equal((await put(owner,5,save)).status,409);
assert.deepEqual(rows(owner),[]);

// A valid older save remains importable. Every read must be a portable file,
// never the enriched local form with transient animation fields or account data.
const starting=await ok(await put(owner,0,older));
assert.equal(starting.revision,1);
assert(Number.isSafeInteger(starting.savedAt)&&starting.savedAt>0);
const initial=await latest(owner);
assert.equal(initial.revision,1);assert.equal(initial.savedAt,starting.savedAt);
assert.deepEqual(initial.save,older);
assert.equal((await latest(other)).save,null);
assert.equal((await get(other,1)).status,404);
const pretend=await call(other,'GET',undefined,spoof);
if(pretend.ok)assert.equal((await ok(pretend)).save,null);
else assert([400,403].includes(pretend.status));
const second=await ok(await put(owner,1,save));
assert.equal(second.revision,2);
assert.deepEqual((await latest(owner)).save,save);
assert.deepEqual((await ok(await get(owner,1))).save,older);
assert.equal((await put(owner,0,older)).status,409);
assert.equal((await put(owner,1,older)).status,409);
assert.equal((await put(owner,100000,older)).status,409);

// Any failed attempt must preserve the last good payload and all its history.
for(const base of [null,undefined,2.5,-1,'2',true,Number.MAX_SAFE_INTEGER+1])
 assert.equal((await put(owner,base,save)).status,400,'Base '+base);
for(const invalid of [undefined,null,[],{},'untrusted',{...save,highest:0},{...save,version:999},
 {...save,coins:-3},{...save,owner:other},{...save,trial:{}},
 {...save,journey:{...save.journey,tiles:[]}},{...save,extras:{...save.extras,display:'h99'}}]){
 assert.equal((await put(owner,2,invalid)).status,400);
}
for(const data of ['{','null','[]','{}'])assert.equal((await call(owner,'PUT',data)).status,400);
const over=JSON.stringify({base:2,save,oversized:'📦'.repeat(420000)});
assert(over.length<1500000&&Buffer.byteLength(over)>1572864);
assert.equal((await call(owner,'PUT',over)).status,413);
assert.deepEqual(rows(owner),[1,2]);assert.deepEqual((await latest(owner)).save,save);

// A first sync and a later same-base multi-device race must each have exactly one winner.
async function contest(user,base){
 const entries=Array.from({length:8},(_,i)=>({...save,coins:(base+1)*1000+i}));
 const receipts=await Promise.all(entries.map(entry=>put(user,base,entry)));
 const index=receipts.findIndex(r=>r.ok);
 assert(index>=0);assert.equal(receipts.filter(r=>r.status===409).length,entries.length-1);
 const receipt=await ok(receipts[index]),current=await latest(user);
 assert.equal(receipt.revision,base+1);assert.equal(current.revision,receipt.revision);
 assert.equal(current.savedAt,receipt.savedAt);assert.deepEqual(current.save,entries[index]);
 return entries[index];
}
const [firstSync,active]=await Promise.all([contest(other,0),contest(owner,2)]);
assert.deepEqual(rows(owner),[1,2,3]);assert.deepEqual(rows(other),[1]);
assert.equal((await get(other,3)).status,404);
assert.notDeepEqual(firstSync,active);
const before=paydayBoard(1),{a,b}=legalMoves(before)[0],turn=move(before,a,b);
assert(turn.valid&&afterPaydayMove(before,turn.state,turn.frames,a,b));
const inProgress=portable({...game,mode:'payday',payday:turn.state});
assert.equal((await ok(await put(owner,3,inProgress))).revision,4);
const resumed=await latest(owner);
assert.deepEqual(resumed.save,inProgress);
const hydrated=await readSave(new Blob([JSON.stringify(resumed.save)]));
assert.equal(hydrated.payday.moves,5);
assert.deepEqual(hydrated.payday.tiles,turn.state.tiles);
assert.deepEqual(hydrated.journey.tiles,game.journey.tiles);
assert.deepEqual(hydrated.extras,game.extras);
assert.deepEqual(rows(owner),[2,3,4]);assert.equal((await get(owner,1)).status,404);
assert.equal((await get(owner,5)).status,404);
// A stale phone cannot destroy any retained version, even using a too-high base.
for(const base of [0,1,3,9999])assert.equal((await put(owner,base,older)).status,409);
assert.deepEqual(rows(owner),[2,3,4]);
// A database error on pruning must also roll back the newly inserted revision.
sql.exec(`CREATE TRIGGER fail_prune BEFORE DELETE ON cloud_saves BEGIN SELECT RAISE(ABORT,'unavailable'); END;`);
assert.equal((await put(owner,4,older)).status,503);
assert.deepEqual(rows(owner),[2,3,4]);assert.deepEqual((await latest(owner)).save,inProgress);
sql.exec('DROP TRIGGER fail_prune');
const restore=await ok(await get(owner,2));
assert.equal(restore.revision,2);assert.deepEqual(restore.save,save);
assert.equal((await ok(await put(owner,4,restore.save))).revision,5);
assert.deepEqual(rows(owner),[3,4,5]);assert.equal((await get(owner,2)).status,404);
assert.deepEqual((await ok(await get(owner,4))).save,inProgress);
assert.deepEqual((await latest(owner)).save,save);
assert.deepEqual((await latest(other)).save,firstSync);
assert.deepEqual(rows(other),[1]);
sql.close();
console.log('Cloud API passed identity and origin checks, pre-2.3 saves, invalid inputs, UTF-8 size limit, concurrent writes, Payday resume, three-version recovery and player isolation.');
