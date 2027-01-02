// Levels were dealt anew, but a board somebody had begun keeps its pieces, its goals and its moves to the end.
// begun-boards.json has, for every board that version 2.9.4 had and this one no longer deals: its old row, and
// fingerprints that 2.9.4 itself wrote of the board at its start, after three moves and at the end of a game.
//   FROM=<a 2.9.4 tree> LEVELS=29,33 node begun-boards-test.mjs      writes the file again, for these levels too
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {describeGoals,remaining} from './dist/objectives.mjs';
import {init} from './dist/progress.mjs';
const FILE=new URL('./begun-boards.json',import.meta.url),mark=s=>createHash('sha256').update(JSON.stringify(s)).digest('base64').slice(0,12);
const load=async root=>({...await import(new URL('dist/engine.mjs',root)),...await import(new URL('dist/curriculum-budgets.mjs',root)),later:(await import(new URL('dist/curriculum-budgets-2.mjs',root))).budgets});
// Three moves, a look at the board, then on to the end.
const on=(G,s,n=Infinity)=>{for(let k=0;k<n&&s.status==='playing';k++){const m=G.suggest(s);s=G.move(s,m.a,m.b,{record:false}).state}return s};
if(process.env.FROM){
 const G=await load(pathToFileURL(process.env.FROM+'/')),all=existsSync(FILE)?JSON.parse(readFileSync(FILE)):{};
 for(const l of process.env.LEVELS.split(',').map(Number)){const s=G.makeLevel(l),half=on(G,s,3);all[l]=[[...G.budgets,...G.later][l-1],mark(s),mark(half),mark(on(G,half))]}
 writeFileSync(FILE,'{\n'+Object.entries(all).map(([l,r])=>JSON.stringify(l)+':'+JSON.stringify(r)).join(',\n')+'\n}\n');
}
const G=await load(new URL('./',import.meta.url)),{open}=await import('./tune-ending.mjs'),old=JSON.parse(readFileSync(FILE));let other=0;
for(const [l,[row,first,third,end]] of Object.entries(old)){
 const level=+l,label='Level '+level,s=open(level,row);s.moves=s.initialMoves=row[1];
 // First of all this really is the board of then.
 assert.equal(mark(s),first,label+' is not the board of 2.9.4');
 if(mark({...G.makeLevel(level),moves:0,initialMoves:0})!==mark({...s,moves:0,initialMoves:0}))other++;
 const half=on(G,s,3);assert.equal(mark(half),third,label+' plays differently');if(half.status!=='playing')continue;
 // The game is closed in the middle, updates itself, and opens the save again.
 const save=init({version:2,mode:'journey',coins:180,highest:level,stars:Object.fromEntries(Array.from({length:level-1},(_,i)=>[i+1,2])),streak:0,boosts:{cut:0,cross:0,prism:0},companions:{0:1},equipped:0,
  settings:{theme:'dark',musicVolume:30,soundVolume:50},stamps:{},finds:{},seen:{},records:{},certified:{},journey:{...half,partner:0,charge:0,uses:0}});
 const back=(await readSave(new Blob([encodeSave(save)]))).journey,same=x=>JSON.parse(JSON.stringify(x));
 // The notes of the last move are for that move only. No version saves them.
 for(const k of Object.keys(same(half)))if(!['events','changedHazards'].includes(k))assert.deepEqual(back[k],same(half)[k],label+': '+k+' changed on its way through the save');
 // What is asked is what was asked, whatever the level asks for today.
 assert.deepEqual(describeGoals(back).map(g=>[g.kind,g.total,remaining(g)]),half.goals.map(g=>[g.kind,g.total,g.total-g.done]),label);
 assert.equal(mark(on(G,half)),end,label+' ends differently');
 const last=on(G,back),then=on(G,half);for(const k of ['status','moves','tiles','obstacles','goals','score'])assert.deepEqual(last[k],then[k],label+': '+k);
}
assert.equal(other,Object.keys(old).length,'A board in the list is still dealt today');
console.log(other+' boards of 2.9.4 that are dealt anew play on as they were.');
