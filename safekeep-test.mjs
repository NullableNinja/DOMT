import assert from 'node:assert/strict';
import {createVault} from './dist/safekeep.mjs';

const key='unfolded-save-v1',ledger=key+'-recovery';
function memory() {
 const map=new Map();
 return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
}
function save(highest=1,coins=180) {
 return {highest,coins,stars:highest>1?{1:3}:{},companions:{0:1},streak:0,version:2,
  journey:null,mode:'journey',settings:{theme:'dark'},boosts:{prism:2},paydays:{},trial:null};
}
const raw=(...args)=>JSON.stringify(save(...args));
const open=(storage,build='2.2')=>createVault(key,build,storage);
const find=(v,label)=>v.copies().find(e=>e.label.includes(label));
{
 const m=memory(),v=open(m);
 assert.equal(v.load(),null);assert.equal(v.problem,'');assert.equal(v.store(save()),true);
 assert.equal(m.getItem(key),raw());
 const snapshot=m.getItem(ledger);assert(v.store(save()));assert.equal(m.getItem(ledger),snapshot);
 for(let n=2;n<=100;n++)assert(v.store(save(n)));
 assert.equal(find(v,'Previous level').highest,99);
 assert(v.store(save(100,240)));
 assert.equal(find(v,'Highest level').coins,180);
 assert(!v.store(save(99)));assert.equal(m.getItem(key),raw(100,240));
 assert(m.getItem(ledger).length<2000);
 const backup=find(v,'Previous level');
 const q=v.read(backup.index);q.highest=1;
 assert.equal(v.read(backup.index).highest,99);
 assert.equal(v.read(-1),null);assert.equal(v.read('0'),null);
}
for(const version of [undefined,1,2]){
 const m=memory(),v=open(m);
 const b={n:2,tiles:[1,4,2,1],mask:[1,1,1,1],obstacles:[null,null,null,null],goals:[],level:24,turn:7};
 const state={...save(24),version,journey:b,trial:{...b,level:1},day:{subject:'shift',bonus:'Win using a fold · +25 coins'}};
 const old=JSON.stringify(state);
 m.setItem(key,old);
 const s=v.load();assert.deepEqual(s,JSON.parse(old));assert.equal(m.getItem(key),old);
 s.version=2;s.journey.turn++;
 assert(v.store(s));
 const reopened=open(m);assert.deepEqual(reopened.load(),s);
 assert.deepEqual(reopened.read(find(reopened,'Before update').index),JSON.parse(old));
 const upgraded=open(m,'2.3');assert.deepEqual(upgraded.load(),s);
 assert(upgraded.store({...s,extras:{rooms:{0:[1]}}}));
 assert.deepEqual(upgraded.read(find(upgraded,'Before update').index),s);
 assert(!reopened.store(save(28)));assert(reopened.stale);assert.match(reopened.problem,/reload/i);
 const older=open(m,'2.2');assert.equal(older.load().highest,24);assert(older.stale);assert(!older.replace(save()));
 const newest=open(m,'2.10');assert.equal(newest.load().highest,24);assert(!newest.stale);
}
{
 const m=memory(),v=open(m),w=open(m);
 v.load();w.load();assert(v.store(save(8)));assert(!w.store(save(1)));assert(w.stale);
 w.load();assert(w.store(save(8,8)));assert(!v.store(save(8,18)));assert(v.stale);
 assert(!v.replace(save(1)));assert.equal(m.getItem(key),raw(8,8));
 // ABA change, identical primary after a reset.
 const t=open(m);t.load();assert(w.replace(save(8,8)));assert(!t.store(save(10)));assert(t.stale);
}
for(const corrupt of [null,'','null','[]','{','{}',raw(2),raw(9,1),raw(29)]){
 const m=memory(),v=open(m);m.setItem(key,raw(7));v.load();v.store(save(8));v.store(save(9,90));
 if(corrupt===null)m.removeItem(key);else m.setItem(key,corrupt);
 const w=open(m),s=w.load();
 if(corrupt===raw(29)) {assert.equal(s.highest,29);assert(!w.message);continue}
 assert.deepEqual(s,save(9,90));assert(w.message);assert(!w.problem);assert.equal(m.getItem(key),raw(9,90));
 if(corrupt===raw(2)||corrupt===raw(9,1))assert.deepEqual(w.read(find(w,'Other browser').index),JSON.parse(corrupt));
 if(corrupt!==null&&corrupt!==raw(2)&&corrupt!==raw(9,1))assert.equal(JSON.parse(m.getItem(ledger)).broken,corrupt);
}
{
 const m=memory(),v=open(m);
 m.setItem(key,raw(44));v.load();v.store(save(45));v.store(save(46));
 assert(v.replace(save()));
 assert.equal(find(v,'Before restore').highest,46);
 assert(!find(v,'Previous level'));
 for(const value of [raw(46),null,'{',raw(51)]){
  if(value===null)m.removeItem(key);else m.setItem(key,value);
  assert.deepEqual(open(m).load(),save());
 }
 const w=open(m);w.load();assert(w.store(save(2)));assert(w.store(save(3)));
 assert(w.replace(w.read(find(w,'Before restore').index)));
 assert.equal(open(m).load().highest,46);assert.equal(find(w,'Before restore').highest,3);
}
for(const corrupt of ['','undefined','[]','null','{','{}','{"highest":"2"}','{"highest":0}','{"highest":2,"stars":false}','{"highest":2,"journey":{}}']){
 const m=memory(),v=open(m);
 m.setItem(key,corrupt);m.setItem(key+'-backup',JSON.stringify({...save(7),payday:{payday:1,history:[]}}));
 assert.equal(v.load(),null);assert(v.problem);assert(!v.store(save()));assert.equal(m.getItem(key),corrupt);
 const manual=find(v,'imported');assert.equal(manual.portable,true);assert.equal(manual.highest,7);
 assert(!v.replace(v.read(manual.index)));assert(v.replace(save(7)));
 assert.equal(JSON.parse(m.getItem(ledger)).broken,corrupt);
}
{
 const m=memory(),v=open(m);v.load();assert(v.store(save(19)));m.setItem(ledger,'?');
 const again=open(m);assert.equal(again.load().highest,19);assert(again.problem);assert(!again.store(save(20)));
 assert.equal(m.getItem(key),raw(19));assert(again.replace(save(15)));assert.equal(find(again,'Before restore').highest,19);
}
{
 const m=memory(),v=open(m);v.load();assert(v.store(save(12)));
 const future=JSON.stringify({...save(13),version:3});
 m.setItem(key,future);
 const old=open(m);assert.equal(old.load(),null);assert(old.stale);assert(!old.store(save(14)));assert(!old.replace(save(12)));assert.equal(m.getItem(key),future);
}
for(const failure of [key,ledger]){
 const m=memory(),v=open(m);m.setItem(key,raw(8));v.load();
 const saved=m.getItem(ledger),writer=m.setItem;
 m.setItem=(k,s)=>{if(k===failure)throw new DOMException('quota','QuotaExceededError');writer(k,s)};
 assert(!v.store(save(9)));assert.match(v.problem,/full/);
 assert(!v.replace(save(1)));assert.equal(m.getItem(key),raw(8));assert.equal(m.getItem(ledger),saved);
 m.setItem=writer;assert.equal(open(m).load().highest,8);assert(v.store(save(10)));assert(!v.problem);
}
{
 const m=memory(),v=open(m);
 m.setItem(key,raw(9));const writer=m.setItem;
 m.setItem=()=>{throw new DOMException('quota','QuotaExceededError')};
 assert.equal(v.load().highest,9);assert(v.problem);assert(!v.store(save(10)));assert.equal(m.getItem(key),raw(9));
 m.setItem=writer;assert(v.store(save(10)));assert(!v.problem);assert.equal(find(v,'Before update').highest,9);
}
{
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 try{
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('disabled')}});
  const v=createVault(key,'2.3');assert.equal(v.load(),null);assert(v.problem);assert(!v.store(save()));assert(!v.replace(save()));assert.deepEqual(v.copies(),[]);
 }finally{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage}
}
console.log('Save vault passed migration, recovery, rollback, tab conflicts, quota, portable backup and reset checks.');
