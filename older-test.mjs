// The way back from 2.9.4: boards begun there are read, copied and finished here. older-boards.json.gz holds
// real ones: the big bosses with marks on the board, and one of each kind of new scene from 1,001 to 2,000.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {move,suggest} from './dist/engine.mjs';
import {older} from './dist/older.mjs';
import {validAims} from './dist/boss-aim.mjs';
import {RECIPE_BY_ID} from './dist/level-catalog.mjs';
import {scenarioName,attackText} from './dist/objectives.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {init,today} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {prepPath} from './dist/stops.mjs';
const boards=JSON.parse(gunzipSync(readFileSync(new URL('./older-boards.json.gz',import.meta.url)))),copy=x=>JSON.parse(JSON.stringify(x));
const saveWith=b=>{
 const s=init({version:2,coins:50,highest:b.level,stars:Object.fromEntries(Array.from({length:b.level-1},(_,i)=>[i+1,3])),streak:0,companions:{0:1,1:1},equipped:1,boosts:{cut:3,cross:0,prism:0},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true},mode:'journey',trial:null});
 today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepPath(s);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};
 s.journey=Object.assign(copy(b),{partner:1,charge:0,uses:0,once:true});return s;
};
// The file as the newer version writes it: this one would not write such a board.
const file=s=>{const plain=copy(s),{journey}=plain;plain.journey=null;return JSON.stringify({...JSON.parse(encodeSave(plain)),journey})};
let parted=0,named=0;
for(const b of boards){
 const s=saveWith(b),back=(await readSave(new Blob([file(s)]))).journey;
 if(b.aims?.length&&!back.aims.length)parted++;if(back.recipe!==b.recipe)named++;
 // Only the marks and the name of the scene may differ.
 const same=x=>{const {aims,recipe,events,changedHazards,...r}=x;return r};assert.deepEqual(same(back),same(s.journey),'Level '+b.level);
 assert.ok(RECIPE_BY_ID[back.recipe]&&scenarioName(back));if(b.boss!==null)assert.doesNotMatch(attackText(back),/undefined|NaN/);
 // What starts the game does the same as what reads a file, and can then be copied.
 assert.equal(JSON.parse(encodeSave(older(saveWith(b)))).journey.recipe,back.recipe);
 assert.deepEqual(older(saveWith(b)).journey.aims,back.aims);
 let g=back;for(let k=0;g.status==='playing'&&k<99;k++){const m=suggest(g);g=move(g,m.a,m.b).state;if(g.aims?.length)assert.ok(validAims(g))}
 assert.equal(g.status,'won','Level '+b.level);
}
assert.ok(parted>=8&&named>=8,parted+' '+named);
// A board of this version is not touched, and damage stays damage.
{const b=boards.find(b=>b.aims?.length),s=saveWith(b);for(const bad of [[{i:-1,type:'ink'}],[{i:0,type:'ink',x:1}],Array(4).fill({i:40,type:'ink'}),[null]]){const t=copy(s);t.journey.aims=bad;assert.deepEqual(older(t).journey.aims,bad);await assert.rejects(readSave(new Blob([file(t)])),/intact/)}
 // Only those fights. A boss of this version with marks nobody throws here is a damaged file.
 {const t=copy(s);t.journey.level=60;assert.deepEqual(older(t).journey.aims,s.journey.aims)}
 const t=copy(s);t.journey.recipe='<b>';assert.equal(older(t).journey.recipe,'<b>');
 const still=copy(s);still.journey.aims=[];const was=JSON.stringify(still);assert.equal(JSON.stringify(older(still)),was)}
for(const x of [null,undefined,3,{},{journey:null}])assert.deepEqual(older(x),x);
console.log('The way back reads '+boards.length+' boards of 2.9.4: '+parted+' fights lost the marks of one strike, '+named+' scenes got a name known here.');
