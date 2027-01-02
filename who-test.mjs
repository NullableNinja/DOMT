// Several people on one device, from 3.0: this version opens the game of whoever played last and nobody else's.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {tailOf,slot,DEVICE,LIST} from './dist/who.mjs';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8'),html=read('./dist/index.html');
const first=/<script>(saveKey='unfolded-save-v1';[^\n]*)\n/.exec(html)?.[1];assert.ok(first,'index.html asks before any module runs');
const ask=text=>{const g={localStorage:{getItem:k=>k===LIST?text:null}};runInNewContext(first,g);return g.saveKey};
const p=(id,x={})=>({id,face:1,name:'',at:1,...x}),list=(on,people)=>JSON.stringify({v:1,on,seen:1,people});
for(const [text,tail] of [[null,''],['',''],['{broken',''],['null',''],['[]',''],[list('first',[p('first'),p('k3f09xqa')]),''],[list('k3f09xqa',[p('first'),p('k3f09xqa')]),'~k3f09xqa'],
 // Somebody who was removed, who is not on the list, or whose id is none.
 [list('k3f09xqa',[p('first'),p('k3f09xqa',{gone:5})]),''],[list('k3f09xqb',[p('first'),p('k3f09xqa')]),''],[list('../../x',[p('../../x')]),''],[list('K3F09XQA',[p('K3F09XQA')]),''],[list('k3f09xqa',null),'']]){
 assert.equal(tailOf(text),tail,String(text));assert.equal(ask(text),DEVICE+tail,String(text))}
assert.equal(slot('unfolded-page-v1'),'unfolded-page-v1');
// Every key of a person goes through slot(). The two totals belong to the device.
const app=read('./dist/app.mjs');assert.match(app,/const KEY=slot\(DEVICE\)/);assert.match(app,/createStats\(\{key:DEVICE/);assert.match(app,/createTally\(\{key:DEVICE/);
for(const f of ['caseshape','pages','seasons'])assert.match(read('./dist/'+f+'.mjs'),/const KEY=slot\('unfolded-[a-z]+-v1'\)/);
assert.match(html,/typeof saveKey==='string'\?saveKey/);
console.log('Whoever played last finds their own game. Nobody else is touched.');
