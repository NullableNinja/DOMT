// The dark line on every piece, the charcoal board, and the rules for paper that moves by itself.
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {INK,LINE,outlined,silhouette} from './dist/outline.mjs';
import {OBSTACLES} from './dist/engine.mjs';
import {MATERIALS} from './dist/materials.mjs';
import {gem,guideIcon} from './dist/art.mjs';
const read=f=>readFileSync(new URL('./dist/'+f,import.meta.url),'utf8');

// The line goes under the art, keeps groups, adds to a light edge and not to a dark one.
assert.equal(outlined(''),'');
const red='<path d="M0 0h9v9z" fill="#ff0000"/>',moving='<g class="wing" transform="rotate(9)">'+red+'</g>';
assert(outlined(red+moving).endsWith(red+moving));
assert.match(silhouette(moving),/^<g class="wing" transform="rotate\(9\)"><path[^>]*\/><\/g>$/);
const width=x=>Number(silhouette(x).match(/stroke-width="([\d.]+)"/)[1]);
assert.equal(width(red),2*LINE);
assert.equal(width('<rect x="1" y="1" width="9" height="9" fill="#ff0000" stroke="#291a30" stroke-width="3"/>'),2*LINE);
assert.equal(width('<rect x="1" y="1" width="9" height="9" fill="#ff0000" stroke="#ffffff" stroke-width="3"/>'),2*LINE+3);
assert.equal(silhouette('<rect x="1" y="1" width="9" height="9" fill="#a9dbe833"/>'),'','a clear sheet must not turn black');
assert(!silhouette('<path d="M0 0h9" fill="none" stroke="#fff" stroke-width="2"/>').includes('fill="'+INK));
// Every obstacle at every strength, every power.
for(const [id,o] of Object.entries(OBSTACLES))for(let hp=1;hp<=o.hp;hp++){
 const art=MATERIALS[id](hp,{}).filter(Boolean);
 assert(art.some(a=>silhouette(a).includes(INK)),id+' '+hp+' has no line');
 for(const a of art)assert(!/NaN|undefined/.test(silhouette(a)),id);
 assert(guideIcon(id).includes(INK),id);
}
for(const p of ['row','col','plane','bomb','prism','kite','stamp','fan','crane'])assert(gem(1,p).split('class="die machine"')[1].includes(INK),p);

// One small sheet holds the pieces. The old, larger sheets are sources now.
assert(statSync(new URL('./dist/board-pieces.webp',import.meta.url)).size<70000);
for(const f of ['reference-pieces.webp','obstacles.webp'])assert(!existsSync(new URL('./dist/'+f,import.meta.url)),f);
assert(!/url\(["']?(reference-pieces|obstacles)\.webp/.test(['style.css','pieces.css','reference-pieces.css','crisp.css'].map(read).join('')));
const css=read('crisp.css');
// Idle paper may only change transform and opacity.
for(const [,name,body] of css.matchAll(/@keyframes (life-[\w-]+)\{((?:[^{}]*\{[^{}]*\})*)\}/g))
 for(const [,rule] of body.matchAll(/\{([^{}]*)\}/g))assert.match(rule,/^(transform|opacity):[^;]*$/,name);
// Playable squares stay lighter than dead space.
const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722};
const tone=k=>lum(css.match(new RegExp(k+':(#\\w{6})'))[1]);
for(const k of ['--pp-cell','--pp-cell2'])assert((tone(k)+.05)/(tone('--pp-mat')+.05)>1.25,k);

// Idle life, on a pretend page with a pretend clock.
const mk=(cls,data={},kids=[])=>{const el={className:cls,dataset:data,children:kids,isConnected:true,
 classList:{add:c=>{el.className+=' '+c},remove:c=>{el.className=el.className.split(' ').filter(x=>x!==c).join(' ')},contains:c=>el.className.split(' ').includes(c)},
 matches:q=>q.split(',').some(s=>el.classList.contains(s.slice(1))),
 insertAdjacentHTML:(_,html)=>{for(const [,c] of html.matchAll(/<i class="([^"]*)"/g)){const x=mk(c);x.remove=()=>el.children.splice(el.children.indexOf(x),1);el.children.push(x)}},
 querySelector:q=>q===':scope>.mat'?el.mat||null:q===':scope>.piece>.gem'?el.gem||null:null};return el};
let now=1e6,jobs=[],id=0;const on={};
globalThis.setTimeout=(f,ms)=>{jobs.push({id:++id,at:now+ms,f});return id};globalThis.clearTimeout=n=>{jobs=jobs.filter(j=>j.id!==n)};
Date.now=()=>now;
const run=ms=>{const stop=now+ms;for(;;){const j=jobs.filter(x=>x.at<=stop).sort((a,b)=>a.at-b.at)[0];if(!j)break;jobs=jobs.filter(x=>x!==j);now=j.at;j.f();look()}now=stop};
const root=mk('');let reduced=false;
globalThis.matchMedia=()=>({get matches(){return reduced}});
globalThis.document={hidden:false,querySelector:()=>speaking?{}:null,documentElement:root,addEventListener:(t,f)=>{on[t]=f}};
const cells=Array.from({length:81},(_,i)=>{const c=mk('cell');if(i%9===8)c.mat=mk('mat',{ob:['crate','frost','slime','printer','lanyard','memo'][i%6]});else c.gem=mk('gem c'+i%6);return c});
const plain=JSON.stringify(cells.map(c=>[(c.gem||c.mat).className,(c.gem||c.mat).children.length]));
const state=()=>JSON.stringify(cells.map(c=>[(c.gem||c.mat).className,(c.gem||c.mat).children.length]));
const moving2=()=>cells.filter(c=>{const e=c.gem||c.mat;return /life-/.test(e.className)||e.children.length});
let most=0,seen=new Set(),marked=false,quiet=true,speaking=false;
function look(){const m=moving2();most=Math.max(most,m.length);for(const c of m)seen.add((c.gem||c.mat).className)}
const board={children:cells,isConnected:true,querySelector:()=>marked?{}:null};
const {paperLife,PIECES}=await import('./dist/paper-life.mjs');
assert.equal(PIECES.length,6);
const life=paperLife({board:()=>board,quiet:()=>quiet});
run(5000);assert.equal(state(),plain,'nothing moves before the board rests');
for(let k=0;k<40;k++){life.wake();run(40000)}
assert(most>=1&&most<=2,'one or two at a time, saw '+most);assert(seen.size>=10,'variety');
run(120000);assert.equal(state(),plain,'everything is put back');assert.equal(jobs.length,0,'a long rest stops the clock');
const silent=(why,set,undo)=>{set();seen.clear();life.wake();run(30000);assert.equal(seen.size,0,why);undo()};
silent('hint',()=>marked=true,()=>marked=false);silent('a label or an aimed power',()=>speaking=true,()=>speaking=false);silent('moving',()=>quiet=false,()=>quiet=true);
silent('reduced motion',()=>reduced=true,()=>reduced=false);silent('motion off',()=>root.classList.add('still'),()=>root.classList.remove('still'));
silent('slow phone',()=>root.classList.add('easy'),()=>root.classList.remove('easy'));silent('hidden',()=>document.hidden=true,()=>document.hidden=false);
// A touch puts the board back at once, whatever was playing.
life.wake();seen.clear();while(!seen.size)run(100);on.pointerdown();assert.equal(state(),plain,'touch ends it');

// Cards and buttons: one line round the face and its paper edge, before the soft shadow.
const {withLine,shadows,parts}=await import('./tools/edges.mjs');
assert.equal(withLine('0 4px 0 var(--redd),0 9px 9px #0008'),'0 4px 0 var(--redd),0 0 0 var(--ink-w) var(--ink-line),0 4px 0 var(--ink-w) var(--ink-line),0 9px 9px #0008');
assert.equal(withLine('0 0 0 3px #fff,0 5px 0 3px #000'),'0 0 0 3px #fff,0 5px 0 3px #000,0 0 0 calc(var(--ink-w) + 3px) var(--ink-line),0 5px 0 calc(var(--ink-w) + 3px) var(--ink-line)');
assert.equal(withLine('0 5px 0 red,0 0 0 14px var(--sheet)'),'0 5px 0 red,0 0 0 var(--ink-w) var(--ink-line),0 5px 0 var(--ink-w) var(--ink-line),0 0 0 14px var(--sheet)','a band that hides scrolling text is not an edge');
for(const plain of ['none','inset 0 0 0 2px #fff','0 0 0 2px #fff','0 4px 9px #000'])assert.equal(withLine(plain),null,plain);
assert.deepEqual(parts('0 1px 0 rgba(0,0,0,.5),inset 0 0 0 1px red'),['0 1px 0 rgba(0,0,0,.5)','inset 0 0 0 1px red']);
assert.deepEqual(shadows('@font-face{a:b}@media(x){.a{color:red;box-shadow:0 1px 0 red}}@keyframes k{to{box-shadow:none}}.b{box-shadow:none}'),[{within:'@media(x)',head:'.a',value:'0 1px 0 red'},{within:'',head:'.b',value:'none'}]);
const edges=read('edges.css');assert.equal((edges.match(/\{/g)||[]).length,(edges.match(/\}/g)||[]).length);
for(const c of ['.dk-tool','.dk-hint','#app .dk .dk-hud .moves','#modal .dk-dialog .dk-go','#modal .sh-sheet'])assert(edges.includes('\n'+c+'{'),c);
const order=[...read('index.html').matchAll(/href="([\w-]+\.css)/g)].map(m=>m[1]);// results.css only lays out the win and loss sheets, and it has to follow the sheets it changes.
assert.deepEqual(order.slice(-3),['edges.css','crisp.css','results.css'],'the line comes last');
console.log('crisp ok');
