// The map and the weekly ladder stay light: a drawing that never moves is one picture, not hundreds of shapes.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {flat} from './dist/flat.mjs';
import {coinArt,tillArt} from './dist/cashart.mjs';
import {stageFace} from './dist/side-stage.mjs';
const count=html=>(html.match(/<[a-z]/g)||[]).length;
for(const art of [coinArt(),tillArt()]){
 const img=flat(art);
 assert.equal(count(img),1);assert.equal(flat(art),img);
 assert.match(img,/^<img class="pay-(coin|till)" alt="" aria-hidden="true"/);
 assert.equal(decodeURIComponent(img.match(/src="data:image\/svg\+xml,([^"]+)"/)[1]),art,'the picture is the same drawing');
}
// A picture cannot see the page's colors, so a drawing that needs them is refused, not shown wrong.
for(const bad of ['<svg class="x"><path/></svg>','<svg class="x" xmlns="http://www.w3.org/2000/svg"><path fill="var(--a)"/></svg>','<svg class="x" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor"/></svg>','<i></i>'])assert.throws(()=>flat(bad));
const payday=stageFace({kind:'payday',id:3,state:'open'}),bonus=stageFace({kind:'bonus',id:3,state:'open'});
assert.ok(count(payday)<40,'Payday on the map has '+count(payday)+' elements');assert.ok(count(bonus)<70,'bonus has '+count(bonus));
const ladder=readFileSync(new URL('./dist/caseweek-ui.mjs',import.meta.url),'utf8');assert.match(ladder,/p\.coins\?flat\(coinArt\(\)\)/);
assert.match(readFileSync(new URL('./dist/side-stage.css',import.meta.url),'utf8'),/:is\(\.mp,\.ev,\.tb\) \.die \*\{animation:none/);
console.log('Payday on the map: '+count(payday)+' elements. Bonus: '+count(bonus)+'.');
