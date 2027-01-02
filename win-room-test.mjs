import assert from 'node:assert/strict';
import fs from 'node:fs';
import {inOrder,chosen,saidLater,SMALL,WORLD,ROW,WON,WEEK,MEDALS,STARS,AHEAD,BLOCKS} from './dist/win-room.mjs';
// What was won comes first, then the week, medals, the line about stars. Equals keep their order.
assert.deepEqual(inOrder([{rank:STARS},{rank:WEEK},{rank:WON,n:1},{rank:AHEAD},{rank:MEDALS},{rank:WON,n:2}]).map(x=>x.n||x.rank),[1,2,WEEK,MEDALS,STARS,AHEAD]);
// The sheet and the script agree on what a small screen is.
assert.ok(fs.readFileSync('dist/results.css','utf8').includes('@media'+SMALL));
// What had no room is said in words. Gems have a moment of their own.
const chip=(text,labels=[],gem=false)=>({textContent:text,querySelector:q=>q==='.fg'&&gem?{}:null,querySelectorAll:()=>labels.map(l=>({getAttribute:()=>l}))});
assert.equal(saidLater([chip('+1',['+1 Scissors']),chip('+5 gems',[],true),chip('New: Turbo modem')]),'+1 Scissors, Turbo modem');
assert.equal(saidLater([]),'');
// Everything at once: the two most important. An ordinary win: one.
const u=(rank,quiet=false)=>({rank,quiet}),ranks=l=>chosen(l).map(x=>x.rank);
assert.equal(BLOCKS,2);
assert.deepEqual(ranks([u(AHEAD,true),u(STARS,true),u(MEDALS),u(WEEK),u(WON),u(ROW),u(WORLD)]),[WORLD,ROW]);
assert.deepEqual(ranks([u(ROW),u(WEEK,true),u(STARS,true),u(AHEAD,true)]),[ROW],'quiet things do not stand beside the row');
assert.deepEqual(ranks([u(ROW),u(WEEK,true),u(MEDALS)]),[ROW,MEDALS],'a quiet thing does not keep news out');
assert.deepEqual(ranks([u(ROW),u(MEDALS)]),[ROW,MEDALS]);assert.deepEqual(ranks([u(AHEAD,true)]),[AHEAD]);assert.deepEqual(ranks([]),[]);
const css=fs.readFileSync('dist/results.css','utf8');
assert.match(css,/\[data-out\].*display:none!important/);
console.log('A win sheet: the fixed parts, and two blocks under the picture at the most.');
