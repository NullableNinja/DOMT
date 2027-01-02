// The preview can never touch a real game: own names, no network services, and starts that load.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {SPACE,SAVE,CHOSEN,STARTS,startSave,begin,sheet,previewRow} from './dist/preview.mjs';
import {createVault} from './dist/safekeep.mjs';
import {encodeSave,readSave} from './dist/transfer.mjs';
import {BADGES,init,today,dayIndex} from './dist/progress.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {prepEvents} from './dist/events.mjs';
import {prepPets} from './dist/pets.mjs';
// What the game does with a save at the start.
const ready=s=>{s.settings={theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true,haptic:true,training:true};init(s);today(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepEvents(s,dayIndex());prepPets(s);for(const k of ['seen','certified','finds','records','stamps'])s[k]??={};return s};
const memory=data=>{const m=new Map(Object.entries(data));return {m,get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const read=f=>readFileSync(new URL('dist/'+f,import.meta.url),'utf8');
// Nobody reads or writes the names of the real game.
for(const f of readdirSync(new URL('dist/',import.meta.url)).filter(f=>/\.(mjs|js|html)$/.test(f)))for(const m of read(f).matchAll(/unfolded-[a-z0-9-]+/g))assert.ok(m[0].startsWith(SPACE),f+' '+m[0]);
const app=read('app.mjs');
assert.match(app,/^import \{choose,previewRow\} from '\.\/preview\.mjs';/,'the choice comes before the save is opened');
assert.ok(app.includes("const KEY='"+SAVE+"';"));assert.match(app,/const cloudEnabled=false;/);assert.match(app,/const online=false;/);assert.match(app,/<\/b>Preview · /);
const page=read('index.html');assert.ok(!page.includes('rel="manifest"'),'it cannot be installed over the real game');assert.match(page,/data-cloud="disabled"/);assert.equal(page.split("'"+SAVE+"'").length,3);
// A new start clears the preview and nothing else.
const real={'unfolded-save-v1':'{"highest":77}','unfolded-save-v1-recovery':'x','unfolded-save-v1-code-v1':'y','unfolded-season-v1':'z','other':'1'};
for(const x of STARTS){
 const box=memory({...real,[SAVE]:'{}',[SAVE+'-recovery']:'{}',[SPACE+'page-v1']:'{}'});assert.ok(begin(x.id,box));
 for(const k in real)assert.equal(box.m.get(k),real[k]);
 assert.deepEqual([...box.m.keys()].filter(k=>k.startsWith(SPACE)).sort(),x.level>1?[SAVE,CHOSEN].sort():[CHOSEN]);
 if(x.level===1){assert.equal(startSave(1),null);continue}
 const vault=createVault(SAVE,'1',box),s=vault.load();assert.equal(vault.problem,'');assert.equal(s.highest,x.level);assert.equal(Object.keys(s.stars).length,x.level-1);assert.ok(s.coins>1000);
 BADGES.forEach((b,i)=>assert.equal(!!s.medals[i],b[2](ready(s))>=b[3],'medal '+i+' is not handed out again at the first win'));
 const copy=await readSave(new Blob([encodeSave(ready(s))]));assert.equal(copy.highest,x.level);assert.equal(copy.coins,s.coins);assert.deepEqual(copy.schedule,s.schedule);
}
{const box=memory(real);assert.equal(begin('nobody',box),false);assert.deepEqual(Object.fromEntries(box.m),real)}
assert.deepEqual(STARTS.map(x=>x.name),['New player','Level 52','Level 151','Level 1,594 with coins']);
assert.equal(sheet(false).match(/data-start=/g).length,4);assert.match(sheet(true),/Keep playing this one/);assert.match(previewRow(),/>Preview</);
console.log('Preview: four starts load, and a real game on the same address is never touched.');
