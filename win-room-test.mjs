import assert from 'node:assert/strict';
import fs from 'node:fs';
import {inOrder,saidLater,SMALL,WON,WEEK,MEDALS,STARS,REST} from './dist/win-room.mjs';
// What was won comes first, then the week, medals, the line about stars. Equals keep their order.
assert.deepEqual(inOrder([{rank:STARS},{rank:WEEK},{rank:WON,n:1},{rank:REST},{rank:MEDALS},{rank:WON,n:2}]).map(x=>x.n||x.rank),[1,2,WEEK,MEDALS,STARS,REST]);
// The sheet and the script agree on what a small screen is.
assert.ok(fs.readFileSync('dist/results.css','utf8').includes('@media'+SMALL));
// What had no room is said in words. Gems have a moment of their own.
const chip=(text,labels=[],gem=false)=>({textContent:text,querySelector:q=>q==='.fg'&&gem?{}:null,querySelectorAll:()=>labels.map(l=>({getAttribute:()=>l}))});
assert.equal(saidLater([chip('+1',['+1 Scissors']),chip('+5 gems',[],true),chip('New: Turbo modem')]),'+1 Scissors, Turbo modem');
assert.equal(saidLater([]),'');
// The rule itself: two places, one where it is small.
const css=fs.readFileSync('dist/results.css','utf8');
assert.match(css,/\[data-place=more\].*display:none/);assert.match(css,/\[data-place="2"\].*display:none/);
console.log('A win sheet: the fixed parts, and two more things at the most.');
