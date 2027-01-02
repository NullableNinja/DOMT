// Small phones on their side. What belongs to them stays there: upright nothing may change.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('./dist/'+f,import.meta.url),'utf8'),css=read('sideways.css').replace(/\/\*[^]*?\*\//g,'');
// Every rule stands in a block for wide and low screens.
let depth=0,head='',blocks=[];
for(const c of css){if(c==='{'){if(!depth++)blocks.push(head.trim());head=''}else if(c==='}'){depth--;head=''}else head+=c}
assert.equal(depth,0);assert.ok(blocks.length>=3);
for(const b of blocks)assert.match(b,/^@media\(min-aspect-ratio:1\/1\) and \(max-height:520px\) and \((?:max|min)-width:\d+px\)$/,b);
// The two boards meet without a gap or an overlap.
assert.ok(blocks.some(b=>b.endsWith('(max-width:735px)'))&&blocks.some(b=>b.endsWith('(min-width:736px)')));
// The coworker's button has one height, whether the skill is ready or not.
assert.match(css,/>\.dk-mate[^{}]*\{[^}]*[;{]height:72px;min-height:0/);assert.match(css,/>\.dk-mate\{height:60px;min-height:0/);assert.doesNotMatch(css,/\.dk-mate\.full[^{}]*\{[^}]*height/);
// Fingers: no tool is asked to be smaller than 44 pixels.
assert.match(css,/--side:46px/);assert.match(css,/\.dk-tool\{[^}]*min-height:44px/);
// After the styles it changes, before the ink lines and the results.
const order=[...read('index.html').matchAll(/href="([a-z-]+)\.css/g)].map(m=>m[1]),at=n=>order.indexOf(n);
for(const f of ['desk','map','pieces','fit','bring','streak','event-bar','rush'])assert.ok(at(f)<at('sideways'),f);assert.ok(at('sideways')<at('edges')&&at('sideways')<at('crisp'));
// What a lost level still needed is drawn as open, never with its tick.
const app=read('app.mjs');assert.match(app,/art:goalArt\(s,g,true\)/);assert.match(app,/left&&s\.concept\.id==='ticket'\?Math\.min\(g\.done,g\.total-1\):0/);
console.log('Sideways passed: '+blocks.length+' blocks, all for low and wide screens.');
