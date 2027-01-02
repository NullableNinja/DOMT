// A new version: the worker's side and the page's side, without a browser. tools/update-check.cjs does it for real.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createUpdates,HOUR,ask,settingsRow} from './dist/updates.mjs';
const source=readFileSync('dist/sw.js','utf8'),scope='https://example.test/DOMT/',sleep=ms=>new Promise(r=>setTimeout(r,ms));
// ---- the worker
function world({windows=1,waiting=null,old={}}={}){
 const on={},stores=new Map(Object.entries(old).map(([k,v])=>[k,new Map(Object.entries(v))])),did=[];
 const url=x=>typeof x==='string'?x:x.url;
 const ctx={URL,Set,Map,Request,MessageChannel,Response,JSON,Promise,Date:class extends Date{static now(){return ctx.time}},time:1e12,console,setTimeout:(f,ms,...a)=>setTimeout(f,ms/100,...a),
  fetch:async r=>{did.push('net '+url(r));if(ctx.offline)throw new Error('offline');return new Response('net')},
  self:{registration:{scope,waiting,installing:null},clients:{claim:async()=>did.push('claim'),matchAll:async o=>{assert.equal(o.includeUncontrolled,true);return Array.from({length:ctx.windows},(_,i)=>({id:'w'+i}))}},skipWaiting:async()=>did.push('skip'),addEventListener:(k,f)=>on[k]=f},
  caches:{has:async k=>stores.has(k),keys:async()=>[...stores.keys()],delete:async k=>stores.delete(k),open:async k=>{if(!stores.has(k))stores.set(k,new Map());const m=stores.get(k);return {match:async u=>m.has(url(u))?new Response(m.get(url(u))):undefined,put:async(u,r)=>{m.set(url(u),await r.text())},addAll:async list=>{for(const r of list){if(ctx.cut&&r.url.includes(ctx.cut))throw new Error('cut');m.set(url(r),'new '+url(r))}},delete:async u=>m.delete(url(u)),keys:async()=>[...m.keys()].map(u=>({url:u}))}}}};
 ctx.windows=windows;vm.runInNewContext(source,ctx);
 const id=vm.runInNewContext?[...source.matchAll(/cacheID=prefix\+'([a-f0-9]+)'/g)][0][1]:'';
 return {ctx,did,stores,mine:'domt-'+scope+'-'+id,build:/const build='([a-f0-9]{10})'/.exec(source)[1],
  life:k=>new Promise((y,n)=>on[k]({waitUntil:p=>p.then(y,n)})),
  async say(data){const got=[];let job;on.message({data,ports:[{postMessage:x=>got.push(x)}],waitUntil:p=>job=p});await job;return got},
  async get(path,o={}){let r;on.fetch({request:{method:'GET',url:scope+path,mode:o.mode||'no-cors',destination:o.destination||''},clientId:o.from||'',respondWith:p=>r=p});return r===undefined?undefined:(await r).text()}}
}
const page=label=>'<script type="module" src="app.mjs?v='+label+'"></script>',OLD='0123456789',keep='domt-'+scope+'-old';
{const w=world();
 // It waits by itself and goes only when told.
 assert.equal((source.match(/skipWaiting/g)||[]).length,2);assert.match(source,/if\(await silent\(\).catch\(\(\)=>false\)\)await self\.skipWaiting/);
 assert.deepEqual(await w.say({domt:'build'}),[w.build]);assert.deepEqual(w.did,[]);
 for(const x of [null,'take-over',{type:'SKIP_WAITING'},{domt:'x'}])await w.say(x);assert.deepEqual(w.did,[]);
 assert.deepEqual(await w.say({domt:'take-over'}),[w.build]);assert.deepEqual(w.did,['skip'])}
// Nobody there: the old files go at once. Somebody there: they stay, and that page gets its own, with and without a line.
{const w=world({windows:0,old:{[keep]:{},other:{}}});await w.life('activate');assert.ok(!w.stores.has(keep)&&w.stores.has('other'))}
{const w=world({windows:2,old:{[keep]:{[scope+'index.html']:page(OLD),[scope+'progress.mjs']:'their own'}}});w.stores.set(w.mine,new Map([[scope+'progress.mjs','mine']]));
 await w.life('activate');assert.ok(w.stores.has(keep));
 assert.equal(await w.get('progress.mjs?v='+OLD),'their own');assert.equal(await w.get('progress.mjs?v='+w.build),'mine');
 assert.equal(await w.get('engine.mjs?v='+OLD),'net'); // Not in their cache: the line, as before.
 assert.equal(await w.get('progress.mjs?v=9999999999'),'net');
 w.ctx.offline=true;assert.equal(await w.get('progress.mjs?v=9999999999'),'mine');
 await w.say({domt:'alone'});assert.ok(w.stores.has(keep),'two tabs are open');
 w.ctx.windows=1;w.ctx.self.registration.installing={};await w.say({domt:'alone'});assert.ok(w.stores.has(keep),'a download may be using it');
 w.ctx.self.registration.installing=null;
 // A cache that came later belongs to a release on its way.
 w.stores.set('domt-'+scope+'-next',new Map());await w.say({domt:'alone'});assert.ok(!w.stores.has(keep)&&w.stores.has('domt-'+scope+'-next'))}
// The one exception. An older release gives no answer, and everything is there: then it goes by itself.
const sheet=(label,...files)=>'<script type="importmap">'+JSON.stringify({imports:Object.fromEntries(files.map(f=>['./'+f,'./'+f+'?v='+label]))})+'</script>'+page(label),
 shelf=(label,x={})=>({[scope+'index.html']:sheet(label,'app.mjs','progress.mjs'),[scope+'app.mjs']:'old app',[scope+'progress.mjs']:'old progress',[scope+'staff.webp']:'old staff',[scope+'gone.webp']:'only there',...x}),
 quiet={postMessage(){}},install=async(o,f=()=>{})=>{const w=world(o);w.ctx.self.registration.active=o.active;f(w);await w.life('install').catch(e=>w.did.push(e.message));return w};
{const w=await install({active:quiet,windows:2,old:{[keep]:shelf(OLD)}});assert.deepEqual(w.did,['skip']);
 // And every page that is open keeps what its own release had, label or not, line or not.
 await w.life('activate');w.ctx.offline=true;
 for(const from of ['w0','w1'])for(const [f,x] of [['staff.webp','old staff'],['gone.webp','only there'],['progress.mjs?v='+OLD,'old progress'],['progress.mjs','old progress']])assert.equal(await w.get(f,{from}),x,f);
 for(const from of ['','new'])assert.equal(await w.get('staff.webp',{from}),'new '+scope+'staff.webp');
 assert.equal(await w.get('',{from:'w0',mode:'navigate',destination:'document'}),'new '+scope+'index.html');
 // A release after that one: the first page still has its own, the page that came between has the one between.
 const next=world({windows:2,old:Object.fromEntries([...w.stores].map(([k,m])=>[k.replace(w.mine,keep+'2'),Object.fromEntries(m)]))});
 next.stores.get(keep+'2').set(scope+'index.html',sheet('1111111111','app.mjs','progress.mjs'));
 next.ctx.self.clients.matchAll=async()=>[{id:'w0'},{id:'new'}];await next.life('activate');
 assert.equal(await next.get('staff.webp',{from:'w0'}),'old staff');assert.equal(await next.get('staff.webp',{from:'new'}),'new '+scope+'staff.webp')}
const no=async(why,o,f)=>assert.ok(!(await install(o,f)).did.includes('skip'),why),all={[keep]:shelf(OLD)};
await no('first visit',{active:null,old:{}});
await no('it answered',{active:{postMessage(d,p){p[0].postMessage('1111111111')}},old:all});
await no('it has the page for it and was only slow',{active:quiet,old:{[keep]:shelf(OLD,{[scope+'updates.mjs']:''})}});
await no('the download was cut off',{active:quiet,old:all},w=>w.ctx.cut='staff.webp');
await no('no whole release to keep',{active:quiet,old:{[keep]:{[scope+'index.html']:sheet(OLD,'app.mjs')}}});
await no('two it could be',{active:quiet,old:{...all,[keep+'b']:shelf('2222222222')}});
await no('the question went wrong',{active:{postMessage(){throw new Error('x')}},old:all});
// At the door: only a start of the game, only with somebody waiting, once an hour for one release.
{const w=world({waiting:{}});w.stores.set(w.mine,new Map([[scope+'index.html','the game'],[scope+'progress.mjs','mine']]));
 const go=(p='',o={mode:'navigate',destination:'document'})=>w.get(p,o);
 assert.equal(await go('progress.mjs',{}),'mine');assert.equal(await go('',{mode:'navigate',destination:'iframe'}),'the game');
 assert.match(await go('?home=1'),/take-over/);assert.equal(await go(),'the game');w.ctx.time+=HOUR-1;assert.equal(await go(),'the game');
 w.ctx.time+=2;assert.match(await go(),/take-over/);assert.equal(await go(),'the game');
 w.stores.set('domt-'+scope+'-newer',new Map());assert.match(await go(),/take-over/);
 w.ctx.time-=1e9;assert.match(await go(),/take-over/);assert.equal(await go(),'the game'); // A clock set back.
 w.ctx.self.registration.waiting=null;w.ctx.time+=1e10;assert.equal(await go(),'the game');
 // Nothing can be written down: then no door either.
 w.ctx.self.registration.waiting={};w.stores.get(w.mine).set=()=>{throw new Error('full')};assert.equal(await go(),'the game')}
{const door=readFileSync('loading/door.html','utf8');assert.ok(source.includes(JSON.stringify(door.trim())));assert.match(door,/setTimeout\(go,5000\)/);assert.ok(!door.includes('setItem'))}
// ---- the page
const worker=(build,log=[])=>({log,postMessage(d,ports){log.push(d.domt);if(build!==null)ports?.[0]?.postMessage(build)}});
function seat({mine='aaaaaaaaaa',controller=worker('aaaaaaaaaa'),waiting=null,tab='map',saved=true,quiet=true}={}){
 const ear={},hears=new Map(),s={said:[],loads:0,asked:0,time:1e12,saved,quiet,saves:0,online:true,store:new Map()};
 const sw={controller,addEventListener(k,f,o){const g=o?.once?(...a)=>{hears.get(k).delete(g);f(...a)}:f;if(!hears.has(k))hears.set(k,new Set());hears.get(k).add(g)}};
 const doc={hidden:false,addEventListener:(k,f)=>ear[k]=f};
 s.reg={waiting,installing:null,addEventListener(){},update:async()=>{s.asked++}};
 s.u=createUpdates({sw,mine,doc,keep:()=>{s.saves++;return s.saved},quiet:()=>s.quiet,place:()=>({tab,world:3}),changed:x=>s.said.push(x),reload:()=>s.loads++,now:()=>s.time,store:{getItem:k=>s.store.get(k)??null,setItem:(k,v)=>s.store.set(k,v),removeItem:k=>s.store.delete(k)},online:()=>s.online});
 s.take=async w=>{sw.controller=w;for(const f of [...hears.get('controllerchange')||[]])f();await sleep(20)};
 s.see=async on=>{doc.hidden=!on;ear.visibilitychange();await sleep(5)};s.sw=sw;return s}
{const w=worker('bbbbbbbbbb'),s=seat({waiting:w});s.u.on(s.reg);await sleep(20);assert.equal(s.u.state,'ready');assert.ok(s.u.ready);assert.deepEqual(w.log,['build'],'nobody was told to take over');
 assert.ok(s.sw.controller.log.includes('alone'));
 const p=s.u.press();await sleep(10);assert.deepEqual(w.log,['build','take-over']);assert.equal(s.loads,0);s.u.press();await s.take(w);await p;assert.equal(s.loads,1);assert.equal(s.saves,1);
 // The same place, once, for a minute.
 const t=seat({mine:'bbbbbbbbbb'});t.store=s.store;const b=createUpdates({sw:null,mine:'bbbbbbbbbb',doc:null,now:()=>1e12+5000,store:{getItem:k=>s.store.get(k)??null,removeItem:k=>s.store.delete(k)}});
 assert.deepEqual(b.back(),{tab:'map',world:3,updated:true});assert.equal(b.back(),null)}
for(const x of ['{"tab":"evil","t":1000000000000}','{"tab":"map","t":1}','[','null','{"tab":"map"}'])assert.equal(createUpdates({sw:null,doc:null,now:()=>1e12+5,store:{getItem:()=>x,removeItem(){}}}).back(),null);
{const s=seat({waiting:worker('bbbbbbbbbb'),saved:false});s.u.on(s.reg);await sleep(20);assert.equal(await s.u.press(),false);assert.equal(s.loads,0,'not saved, not sent away')}
// Loaded past the worker, the page is the new release already. Nothing to press.
{const w=worker('aaaaaaaaaa'),s=seat({waiting:w,controller:null});s.u.on(s.reg);await sleep(20);assert.deepEqual(w.log,['build','take-over']);assert.equal(s.u.state,'');assert.equal(s.loads,0);await s.take(w);assert.equal(s.loads,0);assert.equal(s.u.state,'')}
// Another tab let it in: nothing while it is looked at or a board is open, then once.
{const s=seat();s.u.on(s.reg);await s.take(worker('bbbbbbbbbb'));assert.equal(s.u.state,'behind');assert.equal(s.loads,0);
 s.quiet=false;await s.see(false);assert.equal(s.loads,0);await s.see(true);s.quiet=true;s.saved=false;await s.see(false);assert.equal(s.loads,0);assert.equal(s.saves,1)}
{const s=seat();s.u.on(s.reg);await s.see(false);await s.take(worker('bbbbbbbbbb'));assert.equal(s.loads,1);
 const t=seat();t.store=s.store;const again=seat();for(const [k,v] of s.store)again.store.set(k,v);again.u.on(again.reg);await again.see(false);await again.take(worker('bbbbbbbbbb'));assert.equal(again.loads,0,'never twice for one release')}
// A release that gives no answer gets no button.
{const s=seat({waiting:worker(null)});s.u.on(s.reg);await sleep(2700);assert.equal(s.u.state,'deaf');assert.equal(s.u.ready,false)}
// Asked for at most once an hour, only when seen and with a line.
{const s=seat();s.u.pulse();s.u.on(s.reg);await s.see(true);assert.equal(s.asked,0);s.time+=HOUR;s.online=false;await s.see(true);assert.equal(s.asked,0);s.online=true;await s.see(false);s.u.pulse();assert.equal(s.asked,0);await s.see(true);assert.equal(s.asked,1);await s.see(true);s.u.pulse();assert.equal(s.asked,1);s.time+=HOUR;s.u.pulse();assert.equal(s.asked,2)}
// A browser with no worker at all, and the single file.
{const u=createUpdates({sw:null,doc:null,store:null});assert.equal(u.ready,false);assert.equal(u.back(),null);u.pulse()}
assert.equal(settingsRow(false),'');assert.match(settingsRow(true),/data-action="update"/);
const app=readFileSync('dist/app.mjs','utf8');assert.ok(!/skipWaiting/.test(app));assert.match(app,/quiet:\(\)=>bootComplete&&tab==='map'&&!busy/);
console.log('Updates: told, never by itself; once at the door; every tab keeps its own release.');
process.exit();
