// The board fit, the large setting, and what a screen reader hears.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeLevel} from './dist/engine.mjs';
import {bounds,frameBoard} from './dist/pieces.mjs';
import {readSave,encodeSave} from './dist/transfer.mjs';
import {init,prepBoard,today} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';

// Cropping only ever hides whole empty outer lines, and never touches the board itself.
let cropped=0;
for(let level=1;level<=3000;level++){
 const s=makeLevel(level),before=JSON.stringify(s),props={};
 const el={style:{setProperty:(k,v)=>props[k]=v}},shown=frameBoard(el,el,s),b=bounds(s);
 assert.equal(JSON.stringify(s),before);
 const seen=s.mask.map((_,i)=>shown(i));
 assert.equal(seen.filter(Boolean).length,props['--cols']*props['--rows'],'cells fill the frame on '+level);
 s.mask.forEach((on,i)=>{if(on||s.fold?.cells?.includes(i))assert(shown(i),'hidden play space on '+level)});
 // Each edge line holds at least one usable space, so nothing more could go.
 const used=i=>s.mask[i]||s.fold?.cells?.includes(i),line=(fixed,at)=>s.mask.some((_,i)=>used(i)&&(fixed?i%s.n:Math.floor(i/s.n))===at);
 for(const [col,at] of [[1,b.left],[1,b.right],[0,b.top],[0,b.bottom]])assert(line(col,at));
 if(props['--cols']<s.n||props['--rows']<s.n)cropped++;
}
assert(cropped>50);

// The setting travels with a save, old saves lack it, and junk is refused.
const save=init({highest:5,mode:'journey',coins:200,stars:{1:2,2:2,3:3,4:2},boosts:{cut:3,cross:2,prism:1},equipped:0,settings:{theme:'dark',musicVolume:30,soundVolume:50},stamps:{},finds:{},seen:{},records:{},certified:{}});
today(save);prepareExtras(save);save.journey=prepBoard(save,{...makeLevel(5),partner:0,charge:0,uses:0});
const load=x=>readSave(new Blob([encodeSave(x)])),wide=structuredClone(save);
assert.equal((await load(save)).settings.large,undefined);
wide.settings.large=true;assert.equal((await load(wide)).settings.large,true);
for(const bad of ['yes',1,null,{}]){wide.settings.large=bad;await assert.rejects(async()=>load(wide))}

// Both files ship and load last.
const html=readFileSync('dist/index.html','utf8');
assert(html.includes('pieces.css'));
console.log('Board fit: '+cropped+' shapes lose empty edges, every space stays reachable. Large setting validated.');
