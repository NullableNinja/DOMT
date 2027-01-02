// Pause and Home while the pieces move: kept, done once at rest, and never over the card of a finished level.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createAfterMove} from './dist/after-move.mjs';
let busy=true,playing=true,tick=null,log=[];
const m=createAfterMove({busy:()=>busy,ready:()=>playing,hurry:()=>log.push('hurry'),acts:{pause:()=>log.push('pause'),leave:()=>log.push('leave')},start:f=>(assert.equal(tick,null),tick=f,1),stop:()=>tick=null});
assert.equal(m.ask('hint'),false);assert.equal(m.ask('toString'),false);assert.equal(m.waiting,false);assert.equal(tick,null);
assert(m.ask('pause'));assert(m.ask('pause'));assert(m.waiting,'clocks stand from the tap');tick();tick();assert.deepEqual(log,['hurry','hurry'],'nothing while it moves');
busy=false;tick();assert.deepEqual(log.slice(2),['pause'],'once');assert.equal(m.waiting,false);assert.equal(tick,null);
log=[];busy=true;m.ask('pause');m.ask('leave');busy=false;tick();assert.deepEqual(log.slice(2),['leave'],'the last tap counts');
log=[];busy=true;m.ask('pause');playing=false;busy=false;tick();assert.deepEqual(log,['hurry'],'the level ended: its own card comes');assert.equal(m.waiting,false);
// Both clocks ask, and so does a swipe that was noted for later.
const app=readFileSync('dist/app.mjs','utf8');
assert.equal(app.match(/free:\(\)=>tab==='play'&&\$\('modal'\)\.hidden&&!afterMove\.waiting/g).length,2);
assert.match(app,/!booster&&!afterMove\.waiting&&\$\('modal'\)\.hidden\)\{ahead=null;return swipe\}/);
assert.match(app,/if\(afterMove\.ask\(a\)\)b\.classList\.add\('on'\);return\}/);
// A new sheet begins at its title.
assert.match(app,/heading\?\.textContent!==told\)m\.scrollTop=0/);
assert.doesNotMatch(app,/case 'map-worlds':.*scrollIntoView/);
console.log('after-move: ok');
// Side stages are no level numbers: in large text their signs grow a little and their pictures do not shrink.
assert(!/\.large \.mp-stop:not\(\.now,\.boss\)(?:\{| b)/.test(readFileSync('dist/pieces.css','utf8')));
// "+5" beside the coworker: the words get the place of the full bar.
assert.match(readFileSync('dist/rewards.css','utf8'),/max-aspect-ratio:1\/1\)\{\.with-more>\.dk-mate\.full \.dk-gauge\{display:none\}/);
