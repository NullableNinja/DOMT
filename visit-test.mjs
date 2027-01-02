// After an update the first level comes before any news, and then one thing a visit.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createVisit,backlog} from './dist/visit.mjs';
import {SCHEDULE} from './dist/schedule.mjs';
const disk=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
for(const highest of [52,151,320,1594]){
 const store=disk();let t=0;const open=(version='3.0',at=highest)=>createVisit({version,highest:at,store,now:()=>t});
 let v=open();assert(v.fresh&&!v.free());
 // Closed without playing: still nothing said.
 v=open();assert(!v.free());v.played();assert(v.free());v.took();assert(!v.free());v.played();assert(!v.free());
 // The next visit has room for the next thing, and so has a tab that lay aside for hours.
 v=open();assert(v.free());v.took();v.hidden();t+=3600000;v.back();assert(!v.free());v.hidden();t+=5*3600000;v.back();assert(v.free());
 // A small correction is no news, a bigger update is.
 assert(open('3.0.1').free());assert(!open('3.1').free());
}
// News may take the place of a board's note right after the update, and then on every second visit at most.
{
 const store=disk();let t=1;const open=()=>createVisit({version:'3.0',highest:1594,store,now:()=>t});
 let v=open();assert(!v.over());v.played();assert(v.over());v.took(true);assert(!v.over());
 v=open();assert(v.free()&&!v.over());v=open();assert(v.over());v.took();v=open();assert(v.over(),'an ordinary place costs nothing');v.took(true);
 v.hidden();t+=5*3600000;v.back();assert(v.free()&&!v.over());v.hidden();t+=5*3600000;v.back();assert(v.over());
 // What an earlier build of 3.0 wrote, and nonsense, still count as this version.
 for(const x of ['3.0','3.0 x','3.0 9']){store.setItem('k',x);assert(!createVisit({version:'3.0',highest:50,store,key:'k'}).fresh)}
}
// A find from weeks ago: after a level, once, and never on a visit that has shown something else.
{const store=disk();store.setItem('k','3.0');let t=1;const open=()=>createVisit({version:'3.0',highest:322,store,key:'k',now:()=>t});
 let v=open();assert(v.free()&&!v.quiet(),'not when the game opens');v.played();assert(v.quiet());v.took();assert(!v.quiet());v.played();assert(!v.quiet(),'one a visit');
 v=open();v.took();v.played();assert(!v.quiet(),'something new came first');
 v=open();v.played();v.hidden();t+=5*3600000;v.back();assert(!v.quiet(),'a new visit starts with a level again');v.played();assert(v.quiet());
 const u=createVisit({version:'3.1',highest:322,store,key:'k'});assert(!u.quiet());u.played();assert(u.quiet())}
// Somebody new has had no update.
{const store=disk();assert(createVisit({version:'3.0',highest:1,store}).free());assert(createVisit({version:'3.0',highest:9,store}).free())}
// Without storage the game still speaks up after a level.
{const v=createVisit({version:'3.0',highest:40,store:{getItem(){throw 1},setItem(){throw 1}}});v.played();assert(v.free())}
// What opens at its own level keeps its level. What is older has to ask.
for(const f of SCHEDULE){assert(!backlog(f,f.at)&&!backlog(f,f.at+10)&&backlog(f,f.at+11))}
const app=readFileSync(new URL('./dist/app.mjs',import.meta.url),'utf8');
for(const name of ['offerIntro','offerSeason','offerSafe']){const at=app.indexOf('function '+name+'('),body=app.slice(at,app.indexOf('\n}',at));assert(body.includes('sitting.free()')&&body.match(/sitting\.took\(\)|newsShown\(\)/),name)}
// The packs are the first new thing for an older player, and may take the place of a board's note.
assert(/function offerIntro\(then=null\)\{\n if\(packsLate\(\)&&offerCards\(then\)\)return true;/.test(app)&&/offerCards=[^\n]*sitting\.free\(\)[^\n]*boardFirst\(save\.highest,packsLate\(\)\)[^\n]*newsShown\(\)/.test(app));
// Nothing offers an old find by itself but offerKept(), and the start of the game never does.
{const body=app.slice(app.indexOf('function offerKept('),app.indexOf('\n}',app.indexOf('function offerKept(')));assert(/!sitting\.quiet\(\)\|\|newsOwed\(\)/.test(body)&&body.includes('sitting.took()'));
 const bare=app.match(/offerFind\((?:then|openStop)?\)/g);assert.deepEqual(bare,['offerFind(then)'],'one way in: '+bare);
 assert(!/^if\([^\n]*offer(?:Find|Kept)\(/m.test(app),'not at the start')}
console.log('Visit passed: first a level, then one piece of news a visit.');
