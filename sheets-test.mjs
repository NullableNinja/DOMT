// The finished level sheets the game reads are exactly the ones level-catalog.mjs draws.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readSheets} from './dist/level-sheets.mjs';
import * as drawn from './dist/level-catalog.mjs';
const print=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const ready=readSheets();
assert.deepStrictEqual(ready.campaign,drawn.CAMPAIGN,'Run node make-worker.mjs');
assert.deepStrictEqual(ready.classic,drawn.CLASSIC);assert.deepStrictEqual(ready.layouts,{...drawn.NEW_LAYOUTS});
// The same module again, the way a browser runs it.
globalThis.document={};
const read=await import('./dist/level-catalog.mjs?browser');
delete globalThis.document;
for(const k of Object.keys(drawn))if(typeof drawn[k]!=='function')assert.equal(print(read[k]),print(drawn[k]),k);
assert.notEqual(read.CAMPAIGN,drawn.CAMPAIGN);
for(let level=1;level<=4200;level++)for(const variant of [0,1,5]){
 assert.deepStrictEqual(read.recipeForLevel(level,variant),drawn.recipeForLevel(level,variant),'Level '+level);
 if(level<=3000||level%10===0)assert.deepStrictEqual(read.endlessPage(level+1000,variant),drawn.endlessPage(level+1000,variant));
}
console.log('Level sheets passed: '+ready.campaign.length+' sheets match the drawn ones.');
