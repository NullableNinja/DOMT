// Run with node theater-test.mjs. Use a minimal DOM fixture so the production
import {CAMPAIGN} from './dist/level-catalog.mjs';
// animation hooks can be exercised on an offline machine without a browser.
import assert from 'node:assert/strict';
import {stage,playStage,observeStages} from './dist/theater.mjs';
import {COMP,REGIONS} from './dist/office.mjs';
import {CHAPTERS} from './dist/progress.mjs';
import {readFileSync} from 'node:fs';
const actor=i=>{
 assert.ok(COMP[i]||i===24);
 return '<span class="creature" data-sprite="'+i+'"></span>';
};
globalThis.document={createElement(){return {setAttribute(){}}}};
const part=()=>({innerHTML:'',replaceChildren(){this.innerHTML=''}});
function scene(i){
 const html=stage(i,actor);
 assert.equal(html.match(/data-action="theater"/g).length,4);
 assert.ok(!html.includes('undefined')&&!html.includes('NaN'));
 assert.equal(html.match(/aria-expanded="false"/g).length,3);
 assert.doesNotMatch(html,/aria-expanded="true"|Pip found|onclick|onload/);
 const parts=new Map(['.pt-note','.pt-fall','.pt-curtains','.pt-backdrop'].map(key=>[key,part()]));
 const covers=[part(),part(),part()];
 const classes=new Set();
 const node={
  dataset:{chapter:String(i+1)},
  classList:{
   contains:key=>classes.has(key),
   add:key=>classes.add(key),
   remove:(...keys)=>keys.forEach(k=>classes.delete(k)),
   toggle:(key,value)=>value?classes.add(key):classes.delete(key)
  },
  querySelector:q=>parts.get(q),
  querySelectorAll:q=>q==='.pt-fold'?buttons:q==='.pt-cover'?covers:[...covers,parts.get('.pt-fall'),parts.get('.pt-curtains'),parts.get('.pt-backdrop')]
 };
 const buttons=Array.from(html.matchAll(/data-flap="(\d+)" aria-label="([^"]+)"[^>]+><span [^>]+data-part="(\d+)"/g),([,flap,label,idx])=>{
  const attributes={'aria-expanded':'false','aria-label':label};
  return {
   dataset:{flap},
   puppet:{dataset:{part:idx},append(el){assert.equal(el.className,'pt-sparkle')}},
   closest:()=>node,
   hasAttribute:k=>k in attributes,
   getAttribute:k=>attributes[k],
   setAttribute:(k,v)=>attributes[k]=v,
   querySelector(){return this.puppet},
   prepend(p){this.puppet=p}
  }
 });
 assert.equal(buttons.length,3);
 return {node,html,covers,buttons,rewind:{closest:()=>node,hasAttribute:k=>k==='data-rewind'},note:parts.get('.pt-note')};
}
const all=Array.from({length:REGIONS.length},(_,i)=>scene(i));
// A curtain color may come back a thousand levels later, never sooner.
const wins=new Set(),volumes=new Set(),props=new Set();
assert.equal(stage(-1,actor),'');
assert.equal(stage(REGIONS.length,actor),'');
assert.equal(stage(NaN,actor),'');
assert.equal(playStage({closest:()=>null}),0);
assert.equal(all[0].buttons[1].puppet.dataset.part,'0');
assert.equal(all[0].buttons[1].getAttribute('aria-label'),'Lift the stack of papers');
for(const [i,{node,html,covers,buttons,rewind,note}] of all.entries()){
 if(i%5===0)volumes.add(Math.floor(i/100)+html.match(/--pt-dye:([^"]+)/)[1]);
 const poses=new Set();
 for(let r=0;r<3;r++){
  const hit=buttons.find(b=>b.puppet.dataset.part==='0');
  poses.add(hit.dataset.flap);
  for(const b of buttons.filter(b=>b!==hit)){
   assert.equal(playStage(b),0);
   assert.equal(b.getAttribute('aria-expanded'),'true');
   assert.doesNotMatch(note.textContent,/undefined/);
   assert.equal(playStage(b),0);
   assert.equal(b.getAttribute('aria-expanded'),'false');
  }
  assert.equal(playStage(hit),i+1);
  assert.equal(playStage(hit),0);
  wins.add(note.textContent);
  assert.ok(node.classList.contains('pt-found'));
  const saved=stage(i,actor,true);
  assert.ok(saved.includes(note.textContent));
  assert.equal((saved.match(/aria-expanded="true"/g)||[]).length,1);
  assert.equal(playStage(rewind),0);
  assert.equal(node.classList.contains('pt-found'),false);
  assert.equal(node.classList.contains('pt-on'),true);
  assert.ok(buttons.every(b=>b.getAttribute('aria-expanded')==='false'));
 }
 assert.equal(poses.size,3);
 covers.forEach(c=>{
   assert.ok(c.innerHTML.startsWith('<svg ')&&c.innerHTML.endsWith('</svg>'));
   assert.doesNotMatch(c.innerHTML,/undefined|NaN|onclick/);
   props.add(c.innerHTML);
 });
}
// A volume that is still on the long file borrows its curtains.
assert.equal(volumes.size,REGIONS.filter((_,i)=>i%5===0&&!CAMPAIGN[i*10].filed).length);
assert.equal(wins.size,new Set(CHAPTERS.map(c=>c.intro)).size);
assert.equal(props.size,REGIONS.length>500?45:REGIONS.length>400?37:REGIONS.length>300?28:20);
// Offscreen pausing must not reset an open flap.
const {node,buttons,covers}=all[0];
document.querySelectorAll=()=>[node];
let calls=0,disconnects=0,callback;
globalThis.IntersectionObserver=class {
 constructor(fn){callback=on=>fn([{target:node,isIntersecting:on}],this)}
 observe(which){assert.equal(which,node);calls++}
 disconnect(){disconnects++}
};
observeStages();
assert.equal(calls,1);
const ask=buttons.find(b=>b.puppet.dataset.part==='0');
playStage(ask);
callback(false);
assert.ok(covers.every(c=>!c.innerHTML));
callback(true);
assert.ok(covers.every(c=>c.innerHTML));
assert.equal(ask.getAttribute('aria-expanded'),'true');
document.querySelectorAll=()=>[];
observeStages();
assert.equal(disconnects,1);
callback(false);
assert.ok(covers.every(c=>c.innerHTML)); // stale observer ignored
delete globalThis.document;
delete globalThis.IntersectionObserver;
const css=readFileSync('dist/theater.css','utf8');
assert.match(css,/@media \(prefers-reduced-motion:no-preference\)/);
assert.ok(css.match(/@keyframes pt/g).length>=12);
assert.ok(!css.split('@media')[0].includes(' infinite'));
console.log(wins.size+' scenes, '+volumes.size+' curtain palettes, '+props.size+' hinged props and all '+wins.size*3+' hiding positions passed. Offscreen teardown and reduced-motion rules checked.');
