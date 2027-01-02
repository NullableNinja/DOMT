// The moment a boss is beaten, the faces on a loss and where board messages sit.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fallOf,fallArt,bossFall,HIT,TIP,GONE,STILL} from './dist/boss-fall.mjs';
import {stampsFor} from './dist/last-stamp.mjs';
import {bossArt,hasSheet} from './dist/boss-art.mjs';
import {BOSSES,COMP} from './dist/office.mjs';
import {glumMate,hasFace,downcast,kindMood} from './dist/glum.mjs';
import {seat} from './dist/desk-note.mjs';
import {makeLevel,move,suggest} from './dist/engine.mjs';
import {weekAction} from './dist/weekend.mjs';
const read=f=>readFileSync(new URL('./dist/'+f,import.meta.url),'utf8');

/* ---- When he falls ---- */
const at=(hp,x={})=>({boss:2,bossHP:hp,maxHP:100,status:'playing',goals:[],moves:5,...x}),frames=(...hp)=>hp.map(n=>({state:at(n)})),won=x=>at(0,{status:'won',...x});
const fall=frame=>[{frame,goals:[],last:true,boss:2}];
assert.deepEqual(fallOf(at(9),frames(5,0,0),won()),fall(1),'at the hit that did it, not at the end of the chain');
assert.deepEqual(fallOf(at(9),[{kind:'swap'},...frames(0)],won()),fall(1));
assert.deepEqual(fallOf(at(9),frames(5,2),at(2)),[]);assert.deepEqual(fallOf(at(9),frames(5,2),at(2,{status:'lost'})),[]);
assert.deepEqual(fallOf(at(9),frames(4),at(4,{status:'won'})),[],'a finished lesson is not a beaten boss');
assert.deepEqual(fallOf({...at(9),boss:null},frames(0),{...won(),boss:null}),[]);assert.deepEqual(fallOf(at(0),frames(0),won()),[]);
// Every boss of the office, ordinary stamps stay away, and looking on changes nothing.
const met=new Set();
for(let n=10;n<=300;n+=10){
 const s=makeLevel(n);s.bossHP=1;if(s.permitFiled===false)s.permitFiled=true;
 const m=suggest(s),r=move(s,m.a,m.b),copy=JSON.stringify([r.frames,r.state]),list=fallOf(s,r.frames,r.state);
 assert.equal(r.state.status,'won','level '+n);assert.equal(list.length,1);assert.deepEqual(stampsFor(s,r.frames,r.state),[]);
 const f=r.frames[list[0].frame];assert.equal(f.state.bossHP,0);assert.ok(r.frames.slice(0,list[0].frame).every(x=>!x.state||x.state.bossHP>0));
 assert.equal(JSON.stringify([r.frames,r.state]),copy);met.add(BOSSES[list[0].boss].sprite);
}
assert.deepEqual(met,new Set(BOSSES.map(b=>b.sprite)));assert.equal(met.size,19);
// Redline's weekend fights have no spare moves, but he falls there too.
for(const stage of [0,1,2]){
 const s=weekAction({},'revenge',true,{action:'week-start',stage,practice:'1'}).board;assert.ok(s.boss!==null);s.bossHP=1;
 const m=suggest(s),r=move(s,m.a,m.b);assert.equal(fallOf(s,r.frames,r.state).length,1,'weekend stage '+stage);
}

/* ---- What is shown ---- */
const old='<span class="creature old"></span>';
for(const id of met){assert.ok(hasSheet(id));assert.doesNotMatch(fallArt(id,bossArt(id,old,{pose:'hurt',state:'ready'})),/plain/)}
assert.match(fallArt(99,bossArt(99,old,{pose:'hurt'})),/bf-man plain.*class="creature old"/,'no sheet: the staff picture lies down');
assert.doesNotMatch(fallArt(1,old,false),/--k/,'no flying paper without motion');
// A page small enough for one show: elements keep their classes and timers wait to be called.
function stage(){
 const clocks=[],make=()=>{const names=new Set(),el={kids:[],style:{},dataset:{},on:{},gone:false,setAttribute(){},append(...x){el.kids.push(...x)},remove(){el.gone=true},
  addEventListener(k,f){el.on[k]=f},querySelector:q=>q==='.boss-art'?el.art||=({dataset:{pose:'hurt'}}):{setAttribute(){}},
  classList:{add:(...x)=>x.forEach(n=>names.add(n)),remove:x=>names.delete(x),contains:x=>names.has(x)},set className(v){names.clear();v.split(' ').forEach(x=>names.add(x))},get className(){return [...names].join(' ')}};return el};
 globalThis.document={createElement:make,querySelectorAll:()=>[]};
 const shell=make(),log=[];
 return {shell,log,clocks,wait:(f,ms)=>clocks.push([ms,f]),run:ms=>clocks.filter(c=>c[0]===ms).forEach(c=>c[1]()),show:motion=>bossFall({id:2,shell,figure:pose=>{log.push(pose);return old},hit:()=>log.push('thump'),after:()=>log.push('after'),motion,wait:(f,ms)=>clocks.push([ms,f])}).then(()=>log.push('over'))};
}
const settle=()=>new Promise(r=>setTimeout(r));
{const t=stage();t.show(true);const el=t.shell.kids[0];assert.deepEqual(t.log,['hurt']);assert.ok(!el.classList.contains('down'));
 t.run(HIT);assert.deepEqual(t.log,['hurt','thump']);assert.equal(el.art.dataset.pose,'defeated');assert.ok(el.classList.contains('down'));
 t.run(TIP);await settle();assert.deepEqual(t.log,['hurt','thump','after','over']);assert.ok(el.classList.contains('leave')&&!el.gone);t.run(GONE-TIP);assert.ok(el.gone)}
// A tap ends it at once. The thump still comes, and only once.
for(const early of [true,false]){const t=stage();t.show(true);const el=t.shell.kids[0];if(!early)t.run(HIT);el.kids[0].on.click();await settle();
 assert.deepEqual(t.log,['hurt','thump','after','over']);assert.ok(el.gone);t.run(HIT);t.run(TIP);await settle();assert.equal(t.log.length,4)}
// Without motion it is one still picture.
{const t=stage();t.show(false);const el=t.shell.kids[0];assert.deepEqual(t.log,['defeated','thump']);assert.ok(el.classList.contains('still')&&el.classList.contains('down'));t.run(STILL);await settle();assert.ok(el.gone&&t.log.at(-1)==='over')}
{let n=0;await bossFall({id:1,shell:null,hit:()=>n++,after:()=>n++});assert.equal(n,2)}
delete globalThis.document;
// About a second in all, and the picture is held for more than half of it.
assert.ok(TIP<=1000&&TIP-HIT>=600&&TIP-HIT<=900&&STILL>=600&&STILL<=900);
const css=read('boss-fall.css');assert.ok(css.includes('bf-reel .33s')&&css.includes('bf-stamp .15s .18s')&&HIT===330,'the stamp lands with the thump');
for(const rule of css.match(/^[^@\n]*\{[^}]*animation:bf[^}]*\}/gm))assert.ok(rule.includes(':not(.still)'),rule);
const app=read('app.mjs');
assert.doesNotMatch(app,/bossScene\(next/,'one celebration, not two');
assert.match(app,/s\.status==='won'&&s\.spare\)s=\{\.\.\.s,moves:0\}/,'spent moves do not come back behind the sheet');
assert.doesNotMatch(read('boss-fall.mjs')+read('glum.mjs')+read('desk-note.mjs'),/localStorage|persist|save\./);

/* ---- Faces on a loss ---- */
const draw=i=>'<span class="creature staff-sprite" data-sprite="'+i+'"></span>';
for(let id=0;id<COMP.length;id++){
 const art=glumMate(id,draw,{dress:d=>'<span class="sb-pip">'+d(0)+'<svg></svg></span>',name:COMP[id][0]});
 assert.ok(hasFace(id),'coworker '+id);assert.notEqual(art,draw(id));assert.match(art,hasSheet(id)?new RegExp('data-pose="'+kindMood(id)+'"'):/gl-patch/);assert.ok(!/undefined|NaN/.test(art));
}
assert.match(glumMate(0,draw,{dress:d=>'<b>'+d(0)+'</b>'}),/^<b><span class="creature gl-face.*gl-patch.*<\/svg><\/span><\/b>$/,'his hat still goes on top');
assert.equal(downcast(1,draw),draw(1));

/* ---- Messages on the board ---- */
// Real measurements of five screens.
const r=(left,top,right,bottom)=>({left,top,right,bottom});
for(const [name,h,shell,line,next,note,strip] of [
 ['320x568',568,r(5,116,315,426),r(12,433,308,457),r(8,459,312,563),26,false],['360x640',640,r(14,137,346,470),r(12,483,348,507),r(8,510,352,632),26,false],
 ['393x852',852,r(4,219,389,604),r(12,648,381,672),r(8,680,385,838),33,true],['412x915',915,r(4,235,408,639),r(12,711,400,735),r(8,743,404,901),33,true],
 ['393x852, two lines',852,r(4,219,389,604),r(12,648,381,672),r(8,680,385,838),51,false]]){
 const at=seat({view:{height:h},shell,line,side:null,note:{height:note}});
 // Without an empty strip it goes on the sign with the level, never on the score or the board. See quiet-test.mjs.
 assert.equal(!!at,strip,name);if(at)assert.ok(at.top>shell.bottom&&at.top+note+3<line.top,name+' in the empty strip');
}
const wide=seat({view:{height:393},shell:r(241,9,616,384),line:r(640,33,844,69),next:r(636,77,848,362),side:{left:4,right:216,bottom:289},note:{height:51}});
assert.ok(wide.top>289&&wide.top+51<393&&wide.left===110);
console.log('Boss falls passed for',met.size,'bosses; faces for',COMP.length,'coworkers; messages clear of the score on five screens.');
