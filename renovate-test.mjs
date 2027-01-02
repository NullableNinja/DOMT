import assert from 'node:assert/strict';
import {validFit,keepsFit,resetStudio,roomTier,roomCount,validRooms,roomDressing,renovate,studio} from './dist/renovate.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {createVault} from './dist/safekeep.mjs';
import {init,today} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';

const save=(wins=0,coins=180)=>({
 highest:wins+1,coins,stars:Object.fromEntries(Array.from({length:wins},(_,k)=>[k+1,k%3+1])),
 streak:7,boosts:{prism:2},journey:{turn:6},extras:{found:{1:true}}
});
const screen=(s,i,demo=false)=>studio(s,i,demo,id=>'<b>'+id+'</b>');
const act=(s,i,action,id,demo=false)=>renovate(s,i,demo,{action:'ren-'+action,id:String(id)});
const choose=(s,i,k,n,demo=false)=>{
 act(s,i,'slot',k,demo);act(s,i,'pick',n,demo);
 const html=screen(s,i,demo);
 assert.doesNotMatch(html,/undefined|NaN|<script/);
 assert.match(html,/data-action="ren-compare"/);
 assert.match(html,/data-action="ren-exit"/);
 assert.match(html,/<div class="rn-prop rn-prop-[012]/);
 return html;
};
const fit=(s,i,k,n,demo=false)=>act(s,i,'fit',[i,k,n].join('-'),demo);
for(const bad of [0,null,'',undefined,[],true,{6:'111'},{'00':'111'},{0:111},{0:'0012'},{1:'1'},{2:'003'},{0:'<i>'},{constructor:'001'},JSON.parse('{"__proto__":"123"}')]){
 assert.equal(validRooms(bad),false);
}
assert.ok(validRooms({}));assert.ok(validRooms({0:'120',1:'002',5:'222'}));
const fresh=save();
assert.equal(roomCount(fresh),0);assert.equal(roomDressing(fresh,0),'');
assert.match(screen(fresh,0),/Parcel express/);
assert.ok(!fit(fresh,0,0,2).changed); // stale button
assert.equal(fresh.coins,180);
assert.ok(fit(fresh,0,0,1).changed);
assert.equal(fresh.coins,115);assert.equal(roomTier(fresh,0),1);
assert.ok(!fit(fresh,0,0,1).changed);assert.equal(fresh.coins,115);
assert.match(roomDressing(fresh,0),/rn-prop-0/);
assert.match(screen(fresh,0),/rn-shower/);
const installed=structuredClone(fresh);
act(fresh,0,'compare',0);
assert.match(screen(fresh,0),/rn-before/);
assert.doesNotMatch(screen(fresh,0),/class="rn-prop rn-prop-/);
assert.deepEqual(fresh,installed);
for(const i of [0,1,2,3,4,5])for(let k=0;k<3;k++){
 const threshold=i*50+[0,10,30][k],price=[65,120,200][k];
 if(threshold){
  const locked=save(threshold-1,10000);
  assert.match(choose(locked,i,k,2),/disabled/);assert.ok(!fit(locked,i,k,2).changed);
  assert.equal(locked.coins,10000);assert.equal(roomCount(locked),0);
 }
 const short=save(threshold,price-1);
 assert.match(choose(short,i,k,2),/Need 1 more/);
 assert.ok(!fit(short,i,k,2).changed);assert.equal(short.coins,price-1);
 const unlocked=save(threshold,price);
 choose(unlocked,i,k,2);assert.ok(fit(unlocked,i,k,2).changed);
 assert.equal(unlocked.coins,0);assert.equal(unlocked.extras.rooms[i][k],'2');
 choose(unlocked,i,k,1);assert.ok(fit(unlocked,i,k,1).changed);
 assert.equal(unlocked.coins,0);assert.equal(unlocked.extras.rooms[i][k],'1');
 assert.ok(validRooms(unlocked.extras.rooms));assert.equal(unlocked.streak,7);
 assert.equal(roomTier(unlocked,i),1);
}
const all=save(300,2310),names=new Set();
for(let i=0;i<6;i++)for(let k=0;k<3;k++)for(let n=1;n<=2;n++){
 const text=choose(all,i,k,n);
 names.add(text.match(/<strong>(.*?)<\/strong>/)[1]);
 assert.equal(fit(all,i,k,n).changed,true);
 assert.equal(roomTier(all,i),k+1);
 assert.equal(roomCount(all),i*3+k+1);
}
assert.equal(names.size,36);assert.equal(all.coins,0);assert.equal(roomCount(all),18);
assert.equal(roomCount(JSON.parse(JSON.stringify(all))),18);
assert.equal(act(all,0,'floor',5).dept,5);
assert.equal(act(all,3,'floor',6).dept,3);
assert.ok(validRooms(all.extras.rooms));assert.deepEqual(all.extras.found,{1:true});

resetStudio();
const sample=save(0,0),before=structuredClone(sample);
for(let i=0;i<6;i++)for(let k=0;k<3;k++){
 assert.match(choose(sample,i,k,1,true),/Try this design/);
 assert.ok(!fit(sample,i,k,1,true).changed);
}
assert.match(screen(sample,5,true),/18 of 18/);
assert.deepEqual(sample,before);
resetStudio();
assert.match(screen(sample,5,true),/0 of 18/);
assert.match(screen(sample,5,false),/Open this floor/);
assert.deepEqual(sample,before);
console.log('Renovations passed all 36 design previews, 18 unlocks and purchases, free refits, before/after, save validation and isolated demo.');

// Furniture from a newer office only travels along: known, checked, never changed, never lost.
{
 for(const fit of [undefined,{spots:''},{spots:'0001'},{spots:'00012000210001',day:20824},{spots:'0'.repeat(30)+'12'.repeat(285),day:20824}])assert.ok(validFit({fit}));
 for(const fit of [null,[],'0001',7,{},{day:5},{spots:3},{spots:'0003'},{spots:'0001\n'},{spots:'<b>'},{spots:'1'.repeat(1001)},{spots:'1',day:0},{spots:'1',day:1.5},{spots:'1',day:'5'},{spots:'1',more:1}])assert.ok(!validFit({fit}),JSON.stringify(fit));
 const s=init({highest:62,mode:'journey',coins:900,stars:Object.fromEntries(Array.from({length:61},(_,i)=>[i+1,3])),boosts:{cut:3,cross:2,prism:1},equipped:0,settings:{theme:'dark',musicVolume:30,soundVolume:50},stamps:{},finds:{},seen:{},records:{},certified:{}});
 today(s);prepareExtras(s);s.extras.rooms[0]='112';
 const plain=encodeSave(s);assert.ok(!plain.includes('"fit"'),'nobody gets the field from here');
 s.fit={spots:'00012',day:20824};
 const back=await readSave(new Blob([encodeSave(s)]));assert.deepEqual(back.fit,s.fit);assert.deepEqual(back.extras.rooms,s.extras.rooms);
 for(const bad of [{spots:'9'},{spots:'1',x:1},null]){const file=JSON.parse(encodeSave(s));file.fit=bad;await assert.rejects(readSave(new Blob([JSON.stringify(file)])),/intact/)}
 const disk=new Map(),box={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
 disk.set('k',JSON.stringify(s));const vault=createVault('k','9.0.1',box),kept=vault.load();kept.coins++;assert.ok(vault.store(kept));assert.deepEqual(JSON.parse(disk.get('k')).fit,s.fit);
 // The same for the count of won levels in a row, which also comes from a later version.
 assert.ok(!plain.includes('"row"'));s.stats.row=0;
 for(const row of [0,1,412,1e6]){s.stats.row=row;assert.equal((await readSave(new Blob([encodeSave(s)]))).stats.row,row)}
 for(const row of [-1,1.5,'3',null,1e6+1,[],true]){const file=JSON.parse(encodeSave(s));file.stats.row=row;await assert.rejects(readSave(new Blob([JSON.stringify(file)])),/intact/,String(row))}
 s.stats.row=7;disk.clear();disk.set('k',JSON.stringify(s));{const again=createVault('k','9.0.1',box),open=again.load();open.coins++;assert.ok(again.store(open));assert.equal(JSON.parse(disk.get('k')).stats.row,7)}
 assert.ok(keepsFit({},{})&&keepsFit({},s)&&keepsFit(s,s)&&keepsFit(s,{fit:{spots:'00021'}})&&keepsFit({fit:{spots:''}},{}));
 assert.ok(!keepsFit(s,{})&&!keepsFit(s,{fit:{spots:'0001'}})&&!keepsFit(s,{fit:{spots:'00002'}}));
}
console.log('Furniture from a newer office is kept in the save, in backups and in the cloud.');
