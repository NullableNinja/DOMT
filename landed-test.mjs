// The first swipe goes through the goal card, labels keep off the pieces, and a hit on a boss waits for its pieces.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openThrough,inSight} from './dist/call.mjs';
import {loudness,LOUD,BIG,onBurst,praiseTier} from './dist/points.mjs';
import {STEPS,gradeOf,bornOn,topGrade,quietRow} from './dist/births.mjs';
import {force,sizeOfHit,arrival,expectHit,shownHP,clearHits,landHits} from './dist/boss-hit.mjs';
import {createToasts} from './dist/toasts.mjs';

// ---- The goal card. A 5 by 5 board with spaces of 40, and a sheet over its top two rows. ----
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function scene(age=1000){
 const on={},log=[];let clock=0;
 const sheet={name:'sheet'};
 const card={isConnected:true,contains:x=>x===card||x===sheet,addEventListener:(k,f)=>on[k]=f};
 const cells=Array.from({length:25},(_,i)=>({dataset:{i:String(i)},closest:()=>cells[i],getBoundingClientRect:()=>({left:i%5*40,top:Math.floor(i/5)*40,width:40,height:40})}));
 const board={children:cells,contains:x=>cells.includes(x)};
 const hit=(x,y)=>{const c=x>=0&&y>=0&&x<200&&y<200?[cells[Math.floor(y/40)*5+Math.floor(x/40)]]:[];return card.isConnected?[...(y<80?[sheet]:[]),card,...c]:c};
 globalThis.document={elementsFromPoint:hit,elementFromPoint:(x,y)=>hit(x,y)[0]};
 openThrough(card,board,{now:()=>clock,start(){log.push('start');card.isConnected=false},through:(cell,seen)=>log.push(['through',+cell.dataset.i,[...seen].sort((a,b)=>a-b)])});
 clock=age;
 const at=(i,x={})=>({pointerId:1,isPrimary:true,button:0,clientX:i%5*40+20,clientY:Math.floor(i/5)*40+20,preventDefault(){},...x});
 return {on,log,at,card};
}
{// On a piece in sight: the card goes first, once, and the same finger reaches the board.
 const s=scene();s.on.pointerdown(s.at(12));
 assert.deepEqual(s.log,['start',['through',12,[11,12,13,17]]],'the space above lies under the sheet');
 s.on.pointerup(s.at(12));await wait(120);assert.equal(s.log.length,2,'no second start');
}
{// On the sheet: nothing plays, the card closes at once when the finger moves or leaves.
 const s=scene();s.on.pointerdown(s.at(7));assert.deepEqual(s.log,[]);
 s.on.pointermove(s.at(7,{clientX:104}));assert.deepEqual(s.log,[],'a shaking finger is no swipe');
 s.on.pointermove(s.at(8));assert.deepEqual(s.log,['start']);
 s.on.pointerup(s.at(8));await wait(120);assert.deepEqual(s.log,['start']);
 const t=scene();t.on.pointerdown(t.at(2));t.on.pointerup(t.at(2));await wait(120);assert.deepEqual(t.log,['start']);
}
{// The second half of a double tap on Play, a second finger and a right click play nothing.
 const s=scene(100);s.on.pointerdown(s.at(12));assert.deepEqual(s.log,[]);
 const t=scene();t.on.pointerdown(t.at(12,{isPrimary:false}));t.on.pointerdown(t.at(12,{button:2}));assert.deepEqual(t.log,[]);
}
assert.deepEqual([...inSight([{i:1,x:0,y:0},{i:2,x:1,y:0},{i:3,x:2,y:0}],{contains:x=>x==='sheet'},x=>x===0?'sheet':x===1?'board':null)],[2]);
const app=readFileSync('dist/app.mjs','utf8'),css=readFileSync('dist/landed.css','utf8');
assert.match(app,/meant=\(d,to\)=>\(!d\.seen\|\|d\.seen\.has\(to\)\)/,'no swap with a piece the card was hiding');
assert.match(css,/\.dk-call\{touch-action:none\}/,'the browser must not take the swipe for a scroll');

// ---- Labels ----
const tiles=p=>{const t=Array(81).fill({c:1});if(p)t[40]={c:1,p};return t};
const clear=(chain,x={})=>({kind:'clear',chain,indices:[39,40,41],created:x.p?[40]:[],powerFX:x.fx||[],state:{boss:x.boss??null,tiles:tiles(x.p)}});
assert.equal(loudness(clear(1),30),0,'a plain three says nothing');
for(const p of ['row','col','plane','bomb','prism'])assert.equal(loudness(clear(1,{p}),60),1,p);
assert.equal(loudness(clear(3,{boss:2}),400),0,'the number over the boss is the one that counts');
assert.equal(loudness(clear(1,{p:'row',boss:0}),60),0);
assert(loudness(clear(1,{fx:[{}]}),700)>=BIG);
// Wave after wave it never gets smaller, whatever the points do.
for(const points of [[30,60,90,120,150,180,210],[30,900,60,60,60,2000,60],[30,60,700,100,100,100,100]]){
 let last=0;const seen=points.map((n,k)=>last=Math.max(k?last:0,loudness(clear(k+1),n,{last})));
 assert.deepEqual(seen,[...seen].sort((a,b)=>a-b));assert(seen[5]>seen[1]);
}
assert(loudness(clear(6),60)>loudness(clear(3),60));
assert(LOUD.every((x,k)=>!k||x>LOUD[k-1]));
assert.equal(loudness(clear(1),0),0);assert(loudness(clear(1),30,{show:true}),'the spare moves still count out loud');
// It lies on the spaces that have burst. In the open it hides no neighbor.
const w=32,at=i=>({i,x:(i%9)*w+w/2,y:Math.floor(i/9)*w+w/2,w}),field={width:288,height:288};
for(const hit of [[39,40,41],[0,1,2],[78,79,80],[22,31,40],[8,17,26]]){
 const rest=Array.from({length:81},(_,i)=>i).filter(i=>!hit.includes(i)).map(at),q=onBurst(hit.map(at),rest,field,w*.43,w*.2);
 for(const c of rest)assert(Math.abs(q.x-c.x)>=w/2+w*.43-.01||Math.abs(q.y-c.y)>=w/2+w*.2-.01,hit+' hides '+c.i);
}
assert.equal(praiseTier(4,0),0);assert(praiseTier(5,0)>0);

// ---- Four, a corner, five ----
assert(gradeOf('row')<gradeOf('bomb')&&gradeOf('bomb')<gradeOf('prism'));
for(const k of ['swell','scraps','far','rings','pop','rest','bounce','settle'])assert(STEPS[1][k]<STEPS[2][k]&&STEPS[2][k]<STEPS[3][k],k);
assert.equal(STEPS[1].knock,0);assert(STEPS[2].knock<STEPS[3].knock);
assert.deepEqual(bornOn(clear(1,{p:'bomb'})),[[40,2]]);assert.equal(topGrade(clear(1)),0);assert.deepEqual(bornOn(undefined),[]);
// The name of a pair keeps off the rows that are hit.
const rows=[0,1,2,3,4,5,6,7,8];assert.equal(quietRow([],rows,9),1);assert.equal(quietRow([0,9,18,20],rows,9),7);assert.equal(quietRow([0,9,18,27,54,63,72],rows,9),5);assert.equal(quietRow([5],[4],9),4);

// ---- A hit on a boss ----
assert(force(3,60)<force(8,60));assert.equal(force(600,60),1);assert(sizeOfHit(force(3,90))<sizeOfHit(force(12,90)));
assert(arrival()<300,'sooner than the pieces used to be');
const a={boss:3,bossHP:60,maxHP:60},b={...a,bossHP:55},c={...a,bossHP:40},landed=[];
expectHit(a,b,20,x=>landed.push(x));assert.equal(shownHP(b),60,'his health waits for the pieces');
expectHit(b,c,50,x=>landed.push(x));await wait(35);assert.equal(shownHP(c),55);assert.equal(landed.length,1);
await wait(40);assert.equal(shownHP(c),40);assert.deepEqual(landed.map(x=>x.damage),[5,15]);assert(landed[1].force>landed[0].force);
expectHit(c,{...c,bossHP:30},20,x=>landed.push(x));clearHits();assert.equal(shownHP({...c,bossHP:30}),30);await wait(40);assert.equal(landed.length,2);
// A move that ends before the last pieces arrive: they land together, and the numbers add up to what he lost.
{const got=[],at=hp=>({...c,bossHP:hp});expectHit(at(236),at(230),5,x=>got.push(x));await wait(15);expectHit(at(230),at(224),60,x=>got.push(x));expectHit(at(224),at(215),90,x=>got.push(x));landHits();
 assert.deepEqual(got.map(x=>[x.damage,x.from,x.to]),[[6,236,230],[15,230,215]]);assert.equal(shownHP(at(215)),215);await wait(110);assert.equal(got.length,2);landHits();assert.equal(got.length,2)}

// ---- One message at a time ----
{let free=false;const said=[],q=[];const t=createToasts({show:m=>said.push(m),hide(){},covered:()=>false,free:()=>free,wait:(f,ms)=>q.push(f)&&q.length});
 t.toast('ready');assert.deepEqual(said,[]);free=true;q.shift()();assert.deepEqual(said,['ready']);
 free=false;t.toast('late');t.drop();free=true;q.splice(0).forEach(f=>f());assert.deepEqual(said,['ready'],'what was dropped is not said later');}
console.log('First swipes, labels, births and hits verified');
