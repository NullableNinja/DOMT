import assert from 'node:assert/strict';
import {SCENES,ACTS,sceneById,sceneOf,sceneToShow,metRedline,markScene,sceneKey,lastTime,sceneCard,epilogue,redlineFile,fileEntries,storySoFar} from './dist/redline-story.mjs';
import {CAMPAIGN} from './dist/level-catalog.mjs';
import {BOSSES} from './dist/office.mjs';
import {makeLevel,CAMPAIGN_LENGTH} from './dist/engine.mjs';
import {rivalBoard,rivalInfo,rivalResult} from './dist/rival.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {createVault} from './dist/safekeep.mjs';
import {collection} from './dist/album.mjs';
import {init} from './dist/progress.mjs';

// Every review through level 3,000, every race and every weekend roster has a scene.
const levels=[];
for(let n=10;n<=CAMPAIGN_LENGTH;n+=10)if(BOSSES[(n/10-1)%BOSSES.length].rival&&!CAMPAIGN[n-1].filed)levels.push(n);
assert.equal(levels.length,CAMPAIGN.filter(c=>!c.filed).length*.03);
assert.deepEqual(SCENES.filter(x=>x.id[0]==='b').map(x=>x.level),levels);
for(let id=1;id<=20;id++)assert.equal(sceneById('r'+id).level,rivalInfo(id).level);
for(let w=0;w<12;w++)assert.ok(sceneOf({weekEvent:'revenge',weekId:w,weekStage:0}));
assert.equal(new Set(SCENES.map(x=>x.id)).size,SCENES.length);

// Length, shape and tone.
const used=new Map();
const once=(text,id)=>{const k=text.toLowerCase();assert.ok(!used.has(k),id+' repeats '+used.get(k)+': '+text);used.set(k,id)};
for(const x of SCENES){
 assert.ok(x.before.length>=2&&x.before.length<=4,x.id+' before');
 assert.ok(x.after.length>=1&&x.after.length<=(x.level>4000?4:3),x.id+' after');
 assert.ok(ACTS[x.act]);assert.ok(sceneKey(x.id));
 for(const part of [x.before,x.after])part.forEach((l,i)=>assert.equal(l.who,i%2?'pip':'redline'));
 for(const text of [...x.before,...x.after].map(l=>l.text).concat(x.lose)){
  assert.ok(text.length&&text.length<=(x.level>4000?100:80),x.id+' '+text.length+': '+text);
  assert.ok(!/['"<>&]|—|\.\.\./.test(text),x.id+' typography: '+text);
  // On the Night Train a line may run longer, and a short reply may come back after a long ride.
  if(text.length>(x.level>4000?26:12))once(text,x.id);
 }
 // Twenty characters a second is ordinary silent reading, so ten seconds at most.
 const size=x.before.reduce((n,l)=>n+l.text.length,0);
 assert.ok(size<=200,x.id+' opening runs '+size);
 assert.ok(x.recap.length>=30&&x.recap.length<=130,x.id+' recap '+x.recap.length);once(x.recap,x.id);
}
// First meetings introduce him.
for(const id of ['b30','r1','w0','w1','w2','w3'])assert.match(sceneById(id).before[0].text,/Redline/);
assert.match(sceneById('b30').recap,/compliance hare/);

const fresh=(highest=1)=>{
 const s={highest,coins:0,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:1,cross:1,prism:1},settings:{theme:'dark',music:true,sound:true,muted:false,motion:true,musicVolume:50,soundVolume:50},mode:'journey',seen:{},certified:{},finds:{},records:{},stamps:{}};
 for(let i=1;i<highest;i++)s.stars[i]=3;
 init(s);prepareExtras(s);return s;
};
// Shown once per encounter. Any saved turn, replay or practice run skips it.
const boss=makeLevel(60),s=fresh(60);
assert.equal(boss.boss,5);
assert.equal(sceneToShow(s,boss).id,'b60');
assert.equal(sceneToShow(s,{...boss,turn:1}),undefined);
assert.equal(sceneToShow(s,{...boss,introduced:true}),undefined);
assert.equal(sceneToShow(s,makeLevel(50)),undefined);
assert.equal(sceneToShow(s,{...boss,custom:true}),undefined);
assert.match(lastTime(s,sceneById('b60')),/compliance hare/);
markScene(s,'b60');markScene(s,'nonsense');
assert.deepEqual(s.extras.redline,{b60:true});
assert.equal(sceneToShow(s,boss),undefined);
assert.equal(lastTime(s,sceneById('b90')),'');
assert.equal(sceneToShow(s,rivalBoard(1,true)),undefined);
assert.equal(sceneToShow(s,rivalBoard(1)).id,'r1');
// Three stages share one weekend scene, which opens stage one.
const week=(weekStage,extra)=>({weekEvent:'revenge',weekId:0,weekStage,turn:0,status:'playing',...extra});
assert.equal(sceneToShow(s,week(0)).id,'w0');
assert.equal(sceneToShow(s,week(1)),undefined);
assert.equal(sceneToShow(s,week(0,{practiceWeek:true})),undefined);
// Past the campaign written so far, the ordinary boss card returns.
assert.equal(sceneOf({boss:2,level:CAMPAIGN_LENGTH+30}),undefined);

// Saves from before this existed load unchanged, and count what was already played.
const old=fresh(400);assert.ok(!old.extras.redline);
assert.ok(metRedline(old,'b390')&&!metRedline(old,'b420')&&!metRedline(old,'r1'));
old.extras.rivals[1]=500;assert.ok(metRedline(old,'r1'));
assert.deepEqual(fileEntries(old).map(x=>x.id),['b30','b60','b90','b120','b160','b190','b220','b260','b290','b330','b360','b390',...[1,2,3,4,5,6,7].map(i=>'r'+i)]);
assert.match(storySoFar(old),/Pip saved him a seat/);
const load=text=>readSave({size:text.length,text:async()=>text});
const plain=await load(encodeSave(old));
assert.ok(!('redline' in plain.extras));
markScene(old,'b420');markScene(old,'w3');
const back=await load(encodeSave(old));
assert.deepEqual(back.extras.redline,{b420:true,w3:true});
for(const bad of [{b30:1},{x30:true},{b030:true},{'__x':true},[],'b30']){
 const raw=JSON.parse(encodeSave(old));raw.extras.redline=bad;
 await assert.rejects(load(JSON.stringify(raw)),/Choose an intact/,JSON.stringify(bad));
}
// The marker survives the local recovery ledger when the primary copy is lost.
const disk=new Map(),storage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,String(v)),removeItem:k=>disk.delete(k)};
let vault=createVault('k','1',storage);vault.load();assert.ok(vault.store(old));
disk.set('k','{broken');vault=createVault('k','1',storage);
assert.deepEqual(vault.load().extras.redline,{b420:true,w3:true});

// Markup: a labeled scene, a Skip that starts the board, and every line in the file.
const draw=i=>'<i data-sprite="'+i+'"></i>';
for(const x of SCENES){
 const card=sceneCard({scene:x,level:'Level',title:'Redline',art:{pip:draw(0),redline:draw(24)},go:'Face Redline'});
 assert.equal(card.match(/class="rs-bubble/g).length,x.before.length);
 assert.match(card,/data-action="start-board">Skip</);
 assert.match(card,/role="status"/);
 assert.equal(card.match(/data-pose="idle"/g).length,2);
 assert.equal(epilogue(x).match(/<p /g).length,x.after.length);
}
const file=redlineFile(old,draw);
assert.equal(file.match(/class="rs-entry"/g).length,20);
assert.ok(!file.includes(sceneById('b420').recap),'A review still to be won stays out of the file');
assert.match(redlineFile(fresh(5),draw),/level 30/);
assert.match(collection(old,draw),/data-action="redline-file"/);
const loss={...rivalBoard(3),status:'lost',score:10,lapScores:[10],turn:1};
assert.ok(rivalResult(old,loss,draw).includes(sceneById('r3').lose));
console.log(SCENES.length,'Redline scenes:',levels.length,'reviews, 20 races, 6 weekends. Lengths, repeats, old saves, export and recovery pass.');
