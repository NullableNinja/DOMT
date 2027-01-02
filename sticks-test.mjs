// Run with node sticks-test.mjs. What the coworker says after a win is true, and the motion keeps its promises.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {winCall,stick,onStick,offStick,swing} from './dist/sticks.mjs';
// Lost before: never "first try", however many moves are left.
for(const spare of [0,1,9])assert.equal(winCall({first:true,losses:2,row:1,spare}),'You found the way!');
assert.equal(winCall({first:true,row:4,spare:9}),'With 9 moves to spare!');
assert.equal(winCall({first:true,row:4,spare:3}),'First try!');
// Alone in its row: the level may have been started again, so nothing is claimed.
assert.equal(winCall({first:true,row:1,spare:3}),'With 3 moves to spare!');
assert.equal(winCall({first:true,row:4,bought:5,spare:0}),'Just made it!');
assert.equal(winCall({first:true,row:1,spare:1}),'With a move to spare!');
assert.equal(winCall({replay:true,losses:3}),'Still got it!');assert.equal(winCall({replay:true,best:true}),'Better than last time!');
assert.ok(!JSON.stringify(Array.from({length:60},(_,i)=>winCall({first:true,row:i%3,spare:i%9,losses:i%2}))).includes('undefined'));
const html=stick('<span class="creature"></span>');assert.equal(html.match(/class="creature"/g).length,2,'a front and a back');assert.match(html,/aria-hidden="true"/);
// A figure that plays into a list, without a browser.
const acts=[];globalThis.addEventListener=()=>{};
const el=name=>({name,parts:{},removed:false,remove(){this.removed=true},querySelector(q){return this.parts[q]??=el(q)},animate(frames,o={}){acts.push({name,frames,o});return {finished:new Promise(()=>{}),finish(){}}}});
for(const act of ['up','cheer','peep']){
 acts.length=0;const ms=onStick(el('pup'),{act,at:200});
 assert.ok(ms<=1700,act+' is over soon: '+ms);
 for(const {frames} of acts)for(const f of frames)for(const k of Object.keys(f))assert.ok(['translate','rotate','scale','opacity','transform','offset','easing'].includes(k),act+' moves '+k);
 for(const {o} of acts)assert.ok(!(o.iterations>1),'nothing goes on for ever');
}
acts.length=0;onStick(el('pup'),{act:'cheer',moving:false});
assert.ok(acts.length===1&&acts[0].frames.every(f=>Object.keys(f).join()==='opacity'),'calm mode only fades');
acts.length=0;swing(el('card'),{moving:false});assert.equal(acts.length,0);
swing(el('card'));assert.ok(acts[0].o.duration<=600&&acts[0].frames.every(f=>Math.abs(parseFloat(f.rotate))<=3),'a card swings 3 degrees at most, for 0.6 s');
const p=el('pup');offStick(p,{moving:false});assert.ok(p.removed);
// Nothing of it catches a tap, and nothing of it runs in a loop.
const css=readFileSync(new URL('./dist/sticks.css',import.meta.url),'utf8');
assert.match(css,/\.sg-stage\{[^}]*pointer-events:none/);assert.doesNotMatch(css,/infinite|@keyframes/);
// What is pulled up again is out of the way at once.
const {liftCall}=await import('./dist/sticks.mjs');
const kids=[],host={append:x=>kids.push(x)},card=el('card'),call={gone:false,parentElement:host,remove(){this.gone=true},querySelector:q=>q==='.sg-card'?card:el(q)};
globalThis.document={createElement:()=>({setAttribute(){},append(){},remove(){}})};
liftCall(call,{moving:true});assert.ok(call.gone&&kids.length===1);assert.ok(acts.at(-1).o.duration<=250);
call.gone=false;kids.length=0;liftCall(call,{moving:false});assert.ok(call.gone&&!kids.length,'calm mode just puts it away');
assert.match(css,/\.sg-ghost\{[^}]*pointer-events:none/);
console.log('sticks and string: ok');
