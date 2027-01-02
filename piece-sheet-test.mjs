// The board is never empty: plain shapes stand in until the picture of the pieces is ready.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {watchPieces} from './dist/piece-sheet.mjs';
const settle=()=>new Promise(r=>setImmediate(r));
function setup(ready=false){
 const made=[],jobs=[],on={},classes=new Set();
 watchPieces({root:{classList:{add:c=>classes.add(c),remove:c=>classes.delete(c)}},
  make:()=>{const img={complete:ready,naturalWidth:ready?896:0,decode:async()=>{}};made.push(img);return img},
  win:{addEventListener:(n,f)=>on[n]=f},wait:(f,ms)=>jobs.push([f,ms])});
 return {made,jobs,on,plain:()=>classes.has('plain-pieces')}
}
// Already on the phone: no plain shapes at all.
assert.equal(setup(true).plain(),false);
// Late: plain until it is decoded.
{const t=setup();assert(t.plain());assert.equal(t.made[0].src,'board-pieces.webp');t.made[0].onload();assert(t.plain(),'not before it is decoded');await settle();assert(!t.plain());t.on.online();assert.equal(t.made.length,1)}
// A picture that cannot be decoded still ends the wait.
{const t=setup();t.made[0].decode=async()=>{throw Error('no')};t.made[0].onload();await settle();assert(!t.plain())}
// Missing: a few more tries, then quiet, and once more when the line comes back.
{const t=setup();for(let i=0;i<12;i++){t.made.at(-1).onerror();t.jobs.splice(0).forEach(([f])=>f())}
 assert.equal(t.made.length,8);assert(t.plain());
 t.on.online();assert.equal(t.made.length,9);t.made.at(-1).onload();await settle();assert(!t.plain())}
// Every color has a shape and a color of its own.
const css=readFileSync(new URL('./dist/reference-pieces.css',import.meta.url),'utf8');
for(let c=0;c<6;c++){assert(css.includes('.gem.c'+c+' {--plain: #'));assert(new RegExp('\\.gem\\.c'+c+':not\\(\\.special\\) \\{\\s+--ref-cut: polygon').test(css))}
console.log('Pieces passed: plain shapes at once, the picture when it comes.');
