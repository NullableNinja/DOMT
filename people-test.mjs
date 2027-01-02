// Several people on one device: names of the keys, the list, removing, and a lost list.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createPeople,cleanName,makeId,keyOf,FIRST,LIST,MOST,KEEP,AGAIN,FACES} from './dist/people.mjs';
import {createVault} from './dist/safekeep.mjs';
const disk=(start={})=>{const m=new Map(Object.entries(start));let cap=Infinity;return {getItem:k=>m.get(k)??null,removeItem:k=>m.delete(k),key:i=>[...m.keys()][i]??null,get length(){return m.size},
 setItem(k,v){if([...m].reduce((n,[a,b])=>n+(a===k?0:a.length+b.length),0)+k.length+String(v).length>cap)throw Object.assign(Error('full'),{name:'QuotaExceededError'});m.set(k,String(v))},cap:n=>{cap=n},all:()=>Object.fromEntries(m)}};
const save=(highest,more={})=>JSON.stringify({highest,coins:5,...more});
let t=1800000000000;const now=()=>t;

// Somebody alone: the key that always was, and nothing written.
const s=disk({[FIRST]:save(45),[FIRST+'-recovery']:'x','unfolded-news-v1':'[]'}),before=JSON.stringify(s.all());
let p=createPeople({storage:s,now});
assert.equal(p.key,'unfolded-save-v1');assert.equal(p.slot('unfolded-news-v1'),'unfolded-news-v1');
assert.equal(p.several,false);assert.equal(p.asks,false);p.tidy();p.rest();assert.equal(JSON.stringify(s.all()),before);
assert.equal(createPeople({storage:disk(),now}).key,FIRST,'A new device starts with the same key');
assert.equal(createPeople({storage:{getItem(){throw Error('off')},get length(){throw Error('off')}},now}).key,FIRST,'Storage switched off');

// A second person. The first save is not touched.
assert.equal(p.add({face:0,name:'x'}),false,'That face is taken');assert.equal(p.add({face:7,name:'x'}),false,'Not a face to pick');
const mia=p.add({face:13,name:' Mia\u202e<b>\n '});
assert.match(mia,/^[a-z0-9]{8}$/);assert.equal(s.getItem(FIRST),save(45));assert.equal(s.getItem(FIRST+'-recovery'),'x');
assert.equal(p.key,FIRST,'This page stays with its save until it loads again');assert(p.turn(mia));
p=createPeople({storage:s,now});
assert.equal(p.on,mia);assert.equal(p.key,FIRST+'~'+mia);assert.equal(p.me.name,'Miab');assert.equal(p.slot('unfolded-news-v1'),'unfolded-news-v1~'+mia);
// Each has a journal of their own.
const vault=createVault(p.key,'2.9.3',s);assert.equal(vault.load(),null);assert(vault.store({highest:3,coins:1,version:2}));
assert.equal(s.getItem(FIRST),save(45));assert(s.getItem(p.key+'-recovery'));

// The question comes after a while, never to one player, and a clock set back asks too.
assert.equal(p.asks,false);t+=AGAIN+1;assert.equal(p.asks,true);p.rest();assert.equal(p.asks,false);t-=5000;assert.equal(p.asks,true);t+=5000;
// Six at most, each with a face of their own.
for(const f of FACES.filter(f=>![0,13].includes(f)).slice(0,4))assert(p.add({face:f,name:''}));
assert.equal(p.list.length,MOST);assert.equal(p.add({face:20,name:''}),false);
assert.equal(p.edit(mia,{face:0,name:'Mia'}),false);assert(p.edit(mia,{face:20,name:'Mia'}));assert.equal(p.me.face,20);

// Removing keeps everything for 30 days.
const ben=p.list[2].id;s.setItem(keyOf(ben),save(7));s.setItem(keyOf(ben)+'-code-v1','c');s.setItem('unfolded-news-v1~'+ben,'n');
assert(p.remove(ben));assert.equal(p.turn(ben),false,'A removed player cannot be switched to');assert.equal(p.list.length,5);assert.equal(s.getItem(keyOf(ben)),save(7));
t+=KEEP-1;p.tidy();assert.equal(p.gone.length,1);assert(p.restore(ben));assert.equal(p.gone.length,0);
// Somebody else took the face in the meantime.
p.remove(ben);const face=p.gone[0].face;p.edit(mia,{face,name:'Mia'});p.restore(ben);assert.notEqual(p.list.find(x=>x.id===ben).face,face);assert.equal(new Set(p.list.map(x=>x.face)).size,MOST);
p.remove(ben);t+=KEEP;p.tidy();
assert(!Object.keys(s.all()).some(k=>k.includes(ben)),'Gone for good, every key');assert(!s.getItem(LIST).includes(ben));
assert.equal(s.getItem(FIRST),save(45));assert(s.getItem(p.key),'Nobody else lost anything');
// The first player can go too. The totals belong to the device and stay.
s.setItem(FIRST+'-age-v1','{}');s.setItem(FIRST+'-stats-v1','keep');s.setItem(FIRST+'-tally-v1','keep');
p.remove('first');t+=KEEP+1;p.tidy();
assert.equal(s.getItem(FIRST),null);assert.equal(s.getItem(FIRST+'-recovery'),null);assert.equal(s.getItem(FIRST+'-age-v1'),null);assert.equal(s.getItem(FIRST+'-stats-v1'),'keep');assert.equal(s.getItem(FIRST+'-tally-v1'),'keep');
assert(!p.list.some(x=>x.id==='first'));
// An older version started a game there. It shows up as somebody.
s.setItem(FIRST,save(2));assert(p.list.some(x=>x.id==='first'));
// The last one stays.
for(const x of p.list)if(x.id!==mia)assert(p.remove(x.id));
assert.equal(p.remove(mia),false);assert.equal(p.list.length,1);
// Whoever this page plays for is never cleared away under it.
{const d=disk({[FIRST]:save(9)}),q=createPeople({storage:d,now}),id=q.add({face:2,name:''});d.setItem(keyOf(id),save(3));q.turn(id);const r=createPeople({storage:d,now});r.remove(id);t+=KEEP+1;r.tidy();assert.equal(d.getItem(keyOf(id)),save(3))}

// The list is lost, broken or nonsense: everybody is found by their saves.
for(const bad of [null,'{','[]','{"people":5}','{"people":[{"id":"../../x"},null,{"id":"first","face":"<b>","name":7}],"on":"nobody"}']){
 const d=disk({[FIRST]:save(45),[FIRST+'~aaaaaaaa']:save(8),[FIRST+'~bbbbbbbb-recovery']:'{}',[FIRST+'~aaaaaaaa-code-v1']:'c',...(bad?{[LIST]:bad}:{})}),q=createPeople({storage:d,now});
 assert.deepEqual(q.list.map(x=>x.id),['first','aaaaaaaa','bbbbbbbb'],bad);assert.equal(q.on,'first');assert.equal(new Set(q.list.map(x=>x.face)).size,3)
}
assert.equal(createPeople({storage:disk({[LIST]:JSON.stringify({people:[{id:'first',gone:5}]})}),now}).list.length,1,'Somebody can always play');
// No room: nothing changes.
{const d=disk({[FIRST]:save(45)}),q=createPeople({storage:d,now}),was=JSON.stringify(d.all());d.cap(300);assert.equal(q.room(),false);d.cap(90);assert.equal(q.add({face:2,name:'Ben'}),false);assert.equal(JSON.stringify(d.all()),was)}
// For the week's race: read only, everybody who is here, and a broken save is no reason to stop.
{const d=disk({[FIRST]:save(9,{got:4}),[FIRST+'~aaaaaaaa']:'{',[FIRST+'~bbbbbbbb']:save(2,{got:0})}),q=createPeople({storage:d,now}),was=JSON.stringify(d.all());
 assert.deepEqual(q.family(x=>x.got).map(x=>[x.id,x.on,x.got]),[['first',true,4],['aaaaaaaa',false,null],['bbbbbbbb',false,0]]);assert.deepEqual(q.family(()=>{throw 1}).map(x=>x.got),[null,null,null]);assert.equal(JSON.stringify(d.all()),was)}
// Names
assert.equal(cleanName('  Zoë   B  '),'Zoë B');assert.equal(cleanName('abcdefghijklmnop'),'abcdefghijkl');assert.equal(cleanName('👨‍👩‍👧‍👦'.repeat(20)).length<=40,true);assert.equal(cleanName(null),'');
for(let i=0;i<500;i++)assert.match(makeId(),/^[a-z0-9]{8}$/);
// Every key the game writes has to be one person's or known to be the device's.
// unfolded-games-v1 (recorder.mjs) takes what stands behind the name of the save along by itself, see keyBeside().
const shared=new Set(['unfolded-people-v1','unfolded-family-v1','unfolded-games-v1']);
for(const f of readdirSync(new URL('./dist/',import.meta.url)).filter(f=>f.endsWith('.mjs')&&f!=='people.mjs')){
 const text=readFileSync(new URL('./dist/'+f,import.meta.url),'utf8');
 for(const m of text.matchAll(/(.{0,5})'(unfolded-[\w-]+)'/g))assert(m[1].endsWith('slot(')||shared.has(m[2]),f+' keeps '+m[2]+' for everybody');
}
// The head of the page reads the save of whoever is playing, before any module has loaded.
{const head=readFileSync(new URL('./dist/index.html',import.meta.url),'utf8').split('</head>')[0];assert(head.includes("saveKey+='~'+on")&&head.includes('localStorage.getItem(saveKey)')&&!/getItem\('unfolded-save-v1'\)/.test(head),'the head reads the save of the player whose turn it is')}
console.log('People passed: first key untouched, own journals, six faces, 30 days to undo, a lost list finds everybody.');
