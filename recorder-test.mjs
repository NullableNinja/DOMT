// Games are written down beside the save: small, limited, and never in the way.
import assert from 'node:assert/strict';
import {makeLevel,legalMoves,extendBoard} from './dist/engine.mjs';
import {onDuty} from './dist/crew.mjs';
import {createRecorder,KEY,RECENT,KEPT,records} from './dist/recorder.mjs';
import {act,replay} from './dist/replay.mjs';
const disk=(max=Infinity)=>{const m=new Map();return {m,getItem:k=>m.get(k)??null,setItem(k,v){if(v.length>max)throw Error('full');m.set(k,v)},removeItem:k=>m.delete(k)}};
const copy=x=>JSON.parse(JSON.stringify(x));
let clock=1e12;const make=(storage,o={})=>createRecorder({version:'2.9.3',storage,now:()=>++clock,...o});
function play(r,level,{mode='journey',stop=99,reopen=null}={}){
 let s=onDuty(makeLevel(level),1);
 for(let k=0;s.status==='playing'&&k<stop;k++){
  if(reopen&&k%5===4)r=reopen();
  const all=legalMoves(s),m=all[(k*7)%all.length],x={k:'swap',a:m.a,b:m.b},next=act(s,x).state;
  r.note(mode,s,next,x);s=copy(next);
 }
 return {s,r};
}
{ // A game is there when it is over, and only then. It survives the page being closed in between.
 const d=disk();let r=make(d);
 assert.equal(play(r,90,{stop:3}).r.list().length,0);
 const g=play(r,90,{reopen:()=>make(d)});r=g.r;
 assert.equal(r.list().length,1);const x=r.of('journey',g.s);assert.ok(x);assert.equal(x.level,90);assert.equal(x.won,g.s.status==='won');
 assert.ok(replay(x.text).ok);assert.equal(r.of('replay',g.s),null);assert.equal(r.of('journey',makeLevel(90)),null);
}
{ // Five more moves after a loss: one game, not two.
 const d=disk(),r=make(d);let g;for(let l=61;;l++){g=play(r,l);if(g.s.status==='lost')break}
 const n=r.list().length,more=extendBoard(g.s);more.boughtMoves=5;
 r.note('journey',g.s,more,{k:'on'});assert.equal(r.list().length,n-1);
 let s=more;while(s.status==='playing'){const m=legalMoves(s)[0],x={k:'swap',a:m.a,b:m.b},next=act(s,x).state;r.note('journey',s,next,x);s=next}
 assert.equal(r.list().length,n);assert.ok(replay(r.list()[0].text).ok);assert.ok(r.list()[0].text.length<300);
}
{ // The limits. Kept games stay, the rest make room.
 const d=disk(),r=make(d);play(r,12);const first=r.list()[0].id;assert.ok(r.keep(first,true));
 for(let k=0;k<RECENT+5;k++)play(r,20+k);
 assert.equal(r.list().length,RECENT+1);assert.ok(r.find(first).kept);
 for(const g of r.list().filter(g=>!g.kept).slice(0,KEPT-1))assert.ok(r.keep(g.id,true));
 play(r,50);assert.equal(r.keep(r.list()[0].id,true),false);
 assert.ok(d.m.get(KEY).length<20000);assert.deepEqual(make(d).list(),r.list());
 r.keep(first,false);r.drop(first);assert.equal(r.find(first),null);r.clear();assert.equal(d.m.has(KEY),false);
}
{ // A board that was changed elsewhere, or came from another device, is left alone.
 const r=make(disk()),s=play(r,40,{stop:4}).s;s.moves+=3;
 const m=legalMoves(s)[0],x={k:'swap',a:m.a,b:m.b};r.note('journey',s,act(s,x).state,x);
 let t=act(s,x).state;while(t.status==='playing'){const m=legalMoves(t)[0],x={k:'swap',a:m.a,b:m.b},n=act(t,x).state;r.note('journey',t,n,x);t=n}
 assert.equal(r.list().length,0);
}
// No room, no storage and rubbish in it never reach the game.
for(const d of [disk(40),{getItem(){throw Error()},setItem(){throw Error()},removeItem(){throw Error()}}]){const r=make(d);play(r,15);play(r,16);r.clear()}
for(const text of ['','null','[]','{"games":5}','{"games":[{"id":1}],"drafts":{"journey":{"id":"x"}}}','{"games":[null],"drafts":null}']){const d=disk();d.m.set(KEY,text);const r=make(d);assert.deepEqual(r.list(),[]);play(r,15);assert.equal(r.list().length,1)}
// What is not written down.
const b=makeLevel(5);for(const o of [{lesson:'row'},{testId:'x'},{lab:true},{fromGame:true},{shift:'rush'}])assert.equal(records('journey',{...b,...o}),false);
assert.equal(records('trial',b),false);assert.ok(records('trial',{...b,pass:'#file/c/5/1/0'}));
{const r=make(disk()),t=performance.now();play(r,300);assert.ok(r.list().length===1);console.log('Recorder fine.',r.list()[0].text.length,'letters,',Math.round(performance.now()-t)+' ms for a whole game with its play.')}
