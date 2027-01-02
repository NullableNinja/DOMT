// The finished level sheets the game reads are exactly the ones catalog-draw.mjs draws.
// volumes-test.mjs compares everything that is built from them.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readSheets,openSheets,first} from './dist/level-sheets.mjs';
import * as drawn from './dist/level-catalog.mjs';
import {volumes,facts,first as written} from './dist/volume-source.mjs';
import {INDEX} from './dist/volume-index.mjs';
const plain=x=>JSON.parse(JSON.stringify(x)),part=n=>drawn.CAMPAIGN.slice(n*1000-1000,n*1000);
const layouts=n=>Object.fromEntries(Object.entries(drawn.NEW_LAYOUTS).filter(([level])=>Math.ceil(level/1000)===n));
const ready=readSheets();
assert.deepStrictEqual(ready.campaign,part(1),'Run node make-worker.mjs');
assert.deepStrictEqual(ready.classic,drawn.CLASSIC);assert.deepStrictEqual(ready.layouts,layouts(1));
assert.deepStrictEqual(plain(first),plain(written));
const {of,...index}=INDEX;assert.deepStrictEqual(index,plain(facts));
let sheets=ready.campaign.length;
for(const {n,rules,titles,...v} of volumes){
 const {sheets:packed,layouts:own,...pack}=JSON.parse(readFileSync(new URL('dist/volume-'+n+'.json',import.meta.url),'utf8'));
 assert.equal(pack.of,of);delete pack.of;
 assert.deepStrictEqual(pack,plain(v),'Volume '+n);
 if(packed){const rows=openSheets(packed);sheets+=rows.length;assert.deepStrictEqual(rows,part(n),'Sheets of volume '+n);assert.deepStrictEqual(own,layouts(n))}
 else assert.ok(!part(n).length);
}
assert.equal(sheets,drawn.CAMPAIGN_LENGTH);
console.log('Level sheets passed: '+sheets+' sheets match the drawn ones.');
