// Boss poses, moods, fallbacks and sheet files.
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {bossArt,ATTACKS,POSES,MOODS,restPose,hudPose,wasHit,hasSheet,load} from './dist/boss-art.mjs';
import {lossTalk} from './dist/boss-talk.mjs';
import {SHEETS} from './dist/boss-sheets.mjs';
import {BOSSES} from './dist/office.mjs';
import {SCENES,moodOf} from './dist/redline-story.mjs';
import {makeLevel} from './dist/engine.mjs';
const roster=new Set(BOSSES.map(b=>b.sprite));
assert.equal(roster.size,19);
assert.deepEqual(new Set(Object.keys(ATTACKS).map(Number)),roster,'Every boss needs an attack mark');
const files=new Set(Object.values(SHEETS).flatMap(k=>['boss-'+k+'.webp','boss-'+k+'-portraits.webp']));
for(const id of Object.keys(SHEETS))assert.ok(roster.has(Number(id)));
for(const f of files)assert.ok(existsSync('dist/'+f),f);
assert.deepEqual(new Set(readdirSync('dist').filter(f=>/^boss-.*\.webp$/.test(f))),files,'Stray or missing sheets');
// Checked art in the agenda and the game's list agree.
const agenda=readFileSync('docs/boss-art-agenda.md','utf8').split('\n').filter(l=>/^- \[x\]/i.test(l)).map(l=>l.match(/ID (\d+)/)[1]);
assert.deepEqual(agenda.sort(),Object.keys(SHEETS).sort(),'Run tools/build-boss-art.mjs');
const old='<span class="creature old"></span>';
for(const id of roster)for(const [set,names] of [['combat',POSES],['portrait',MOODS]])for(const pose of names){
 const html=bossArt(id,old,{pose,set,name:'X',state:hasSheet(id)?'ready':'none'});
 if(!hasSheet(id)){assert.equal(html,old);continue}
 assert.match(html,new RegExp('data-pose="'+pose+'"'));assert.match(html,/ on"/);assert.ok(html.includes(old));
 // Until the sheet lands the staff art stays visible.
 assert.doesNotMatch(bossArt(id,old,{pose,set,state:'loading'}),/ on"/);
}
assert.equal(bossArt(99,old),old);assert.equal(bossArt(24,old,{pose:'nonsense',state:'ready'}),old);assert.equal(load(99),'none');
// The css shows cell n for pose n, in the order of the handoff.
const css=readFileSync('dist/boss-art.css','utf8'),cells=['50% 0','100% 0','0 100%','50% 100%','100% 100%'];
cells.forEach((cell,k)=>assert.ok(css.includes('[data-pose='+POSES[k+1]+'],[data-pose='+MOODS[k+1]+'])>i{background-position:'+cell+'}'),cell));
const s=makeLevel(30);
assert.equal(restPose(s),'idle');assert.equal(restPose({...s,phase:2}),'rage');assert.equal(hudPose({...s,phase:2,bossHP:0}),'defeated');assert.equal(restPose({boss:null}),'idle');
assert.ok(wasHit(s,{...s,bossHP:s.bossHP-5}));assert.ok(!wasHit(s,s));assert.ok(!wasHit({boss:null},{boss:null}));
const faces={};for(const x of SCENES)for(const l of x.before)if(l.who==='redline'){const m=moodOf(l,x);assert.ok(MOODS.includes(m));faces[m]=(faces[m]||0)+1}
assert.equal(Object.keys(faces).length,6,JSON.stringify(faces));
// After a lost fight the boss's face follows how close it was.
for(const [hp,phase,mood] of [[100,1,'smug'],[70,1,'thoughtful'],[45,2,'angry'],[10,2,'surprised']]){
 const said=lossTalk({bossHP:hp,maxHP:100,phase});assert.equal(said.mood,mood);assert.ok(MOODS.includes(said.mood)&&said.line.length<60);
}
// The figures add nothing to a save.
assert.doesNotMatch(readFileSync('dist/boss-art.mjs','utf8'),/localStorage|persist|save\./);
console.log('Boss art passed for',Object.keys(SHEETS).length,'of 19 sheets. Redline faces:',JSON.stringify(faces));
// A failed sheet keeps the staff art, and is not requested again on every redraw.
globalThis.document={querySelectorAll:()=>[]};
let asked=0;const broken=()=>{asked++;return {}};let img;
const first=()=>load(24,'combat',()=>img=broken());
assert.equal(first(),'loading');img.onerror();for(let i=0;i<20;i++)assert.equal(first(),'loading');assert.equal(asked,1);
const now=Date.now;Date.now=()=>now()+31000;first();assert.equal(asked,2);img.onload();assert.equal(load(24),'ready');Date.now=now;
console.log('Missing sheets fall back and retry calmly.');
