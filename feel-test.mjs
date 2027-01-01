// The moments around a move: the spare-move show, the finished-goal stamp, and what comes next.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeLevel,move,suggest,finale} from './dist/engine.mjs';
import {LIMIT,pace,lasts} from './dist/spare-show.mjs';
import {PRAISE} from './dist/points.mjs';
const app=readFileSync(new URL('dist/app.mjs',import.meta.url),'utf8');
export const play=(l,stop=s=>false)=>{let s=makeLevel(l),prior,frames;while(s.status==='playing'&&!stop(s)){const m=suggest(s),r=move(s,m.a,m.b);prior=s;frames=r.frames;s=r.state}return {s,prior,frames}};

// Every show fits its limit, never slows down, and leaves no frame without time on screen.
let shows=0,longest=0;
for(let l=1;l<=600;l+=l<60?2:23){
 const {s}=play(l),f=s.status==='won'&&finale(s);if(!f)continue;
 const p=pace(f.frames),n=f.frames.filter(x=>x.kind==='clear').length,ms=lasts(f.frames,p);
 assert(ms<=LIMIT+1,'Level '+l+' takes '+Math.round(ms));longest=Math.max(longest,ms);shows++;
 for(let k=1;k<n;k++)assert(p.clear(k)<=p.clear(k-1));
 assert(p.gift>=70&&p.clear(n-1)>15,'Level '+l+' is a blur');
}
assert(shows>25);
// The show never borrows a word of praise.
const show=app.slice(app.indexOf('async function playSpare'),app.indexOf('function finalize('));
assert(!/praise/i.test(show));for(const w of PRAISE.flat())assert(!show.includes(w));
console.log(shows,'spare-move shows, the longest',(longest/1000).toFixed(1)+' s.');
