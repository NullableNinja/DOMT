// Check installation and a cold start with no network using the exact generated worker.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const handlers={},files=new Map(),scope='https://example.test/DOMT/',cached={},deleted=[];
const local=u=>new URL('./dist/'+u.slice(scope.length),import.meta.url);
let transient=0,blocked=false;
const ctx={
 setTimeout:fn=>fn(),
 self:{registration:{scope},clients:{claim:async()=>{},matchAll:async()=>[]},addEventListener:(k,f)=>handlers[k]=f},
 URL,Set,Request,fetch:()=>{throw new Error('unexpected network')},
 caches:{
  keys:async()=>['domt-'+scope+'-old','other-app'],delete:async k=>deleted.push(k),
  open:async()=>({
   async addAll(batch){for(const req of batch){
    assert.ok(req.url.startsWith(scope));
    if(req.url.endsWith('/app.mjs')&&transient++===0)throw new Error('mobile network interruption');
    if(blocked&&req.url.endsWith('/index.html'))throw new Error('no network');
    files.set(req.url,readFileSync(local(req.url)));
   }},async match(url){return files.get(url)}
  })
 }
};
vm.runInNewContext(readFileSync(new URL('./dist/sw.js',import.meta.url),'utf8'),ctx);
for(const key of ['install','activate'])await new Promise((resolve,reject)=>handlers[key]({waitUntil:p=>p.then(resolve,reject)}));
assert.deepEqual(deleted,['domt-'+scope+'-old']);
for(const path of ['', 'index.html?home=1','#install','#benefits/practice','manifest.webmanifest','icon-512.png','install.mjs','benefits.webp','weekend.mjs','staffbenefits.css','office.css','app.mjs','app.mjs?v=latest','staff.webp','audio/overtime.mp3','sw.js','api/cloud','../other']){
 const url=new URL(path,scope).href;
 let res;handlers.fetch({request:new Request(url),respondWith:p=>res=p});
 if(path==='sw.js'||path==='api/cloud'||path.includes('../'))assert.equal(res,undefined);
 else assert.ok((await res)?.length,path);
}
// A page from another release gets its files from the network, never from this release.
{const ask=async(v,network)=>{ctx.fetch=network;let res;handlers.fetch({request:new Request(scope+'progress.mjs?v='+v),respondWith:p=>res=p});return res};
 const mine=readFileSync(new URL('./dist/sw.js',import.meta.url),'utf8').match(/const build='([a-f0-9]{10})'/)[1];
 const none=()=>{throw new Error('unexpected network')},other=mine==='0123456789'?'9876543210':'0123456789',here=files.get(scope+'progress.mjs');
 assert.equal(await ask(mine,none),here);assert.equal(await ask(other,async()=>'theirs'),'theirs');
 assert.equal(await ask(other,async()=>{throw new Error('offline')}),here);ctx.fetch=none;
 assert.ok(readFileSync(new URL('./dist/index.html',import.meta.url),'utf8').includes('app.mjs?v='+mine));}
for(const [url,content] of files){
 if(!/\.(css|html|mjs)$/.test(url))continue;
 for(const m of content.toString().matchAll(/(?:from\s+['"]|(?:href|src)=['"]|url\(['"]?)(\.\/?[\w./-]+|[\w-]+\.(?:webp|svg|mjs|css|png|webmanifest))/g)){
  const target=new URL(m[1],url).href;
  if(target===scope||target.endsWith('/audio/'))continue;
  assert.ok(files.has(target),'Offline asset missing '+target+' from '+url)
 }
}
const page=files.get(scope+'index.html').toString();
const {imports}=JSON.parse(page.match(/<script type="importmap">(.*)<\/script>/)[1]);
const entry=page.match(/src="app.mjs\?v=([a-f0-9]+)"/)[1];
for(const url of files.keys()){
 if(!url.endsWith('.mjs')||url.endsWith('/app.mjs'))continue;
 const key='./'+url.slice(scope.length);assert.equal(imports[key],key+'?v='+entry);
}
console.log('Offline install, activation, route isolation and local cold-load simulation passed for '+files.size+' resources.');

assert.equal(transient,2);
// A staged game should be usable even when the worker has no network.
blocked=true;
await new Promise((resolve,reject)=>handlers.install({waitUntil:p=>p.then(resolve,reject)}));
files.delete(scope+'index.html');
await assert.rejects(new Promise((resolve,reject)=>handlers.install({waitUntil:p=>p.then(resolve,reject)})),/no network/);
assert.deepEqual(deleted,['domt-'+scope+'-old']);
console.log('Recovered from a transient connection loss and rejected partial installs.');

// Validate the foreground downloader separately, using in-memory browser interfaces.
const script=readFileSync(new URL('./dist/download.mjs',import.meta.url),'utf8')
 .replace('import.meta.url',JSON.stringify(scope+'download.mjs?v=5')).replaceAll('export ','');
let result=[],writes=0;
const stage=vm.runInNewContext(script+';prepare',{
 URL,Response:class{constructor(body){this.content=body}},setTimeout,clearTimeout,navigator:{serviceWorker:{getRegistration:async()=>null}},fetch:async u=>({ok:true,status:200,headers:[],blob:async()=>readFileSync(local(u))}),
 caches:{keys:async()=>['domt-'+scope+'-old','other-app'],delete:async k=>assert.equal(k,'domt-'+scope+'-old'),open:async k=>{
  assert.ok(k.startsWith('domt-'+scope+'-'));
  return {match:async url=>files.get(url),put:async (url,res)=>{writes++;files.set(url,res.content)}}
 }}
});
assert.equal(await stage((n,count)=>result=[n,count]),'');
assert.deepEqual(result,[files.size,files.size]);
assert.equal(writes,1);
await new Promise((resolve,reject)=>handlers.install({waitUntil:p=>p.then(resolve,reject)}));
console.log('Resumed the missing asset in the game and installed without worker network requests.');

// The download runs in a helper outside the page. Without one, or when it breaks off, the page does it.
const through=async Worker=>{
 const kept=new Map(),seen=[];let inPage=0;
 const go=vm.runInNewContext(script+';prepare',{URL,Worker,Response:class{},setTimeout,clearTimeout,navigator:{serviceWorker:{getRegistration:async()=>null}},fetch:async()=>{inPage++;return {ok:true,status:200,headers:[],blob:async()=>''}},
  caches:{keys:async()=>[],delete:async()=>{},open:async()=>({match:async u=>kept.get(u),put:async(u,r)=>{kept.set(u,r)}})}});
 return {failed:await go(n=>seen.push(n)),inPage,last:seen.at(-1)};
};
const acts=play=>class{constructor(url,o){assert.equal(url,scope+'download.mjs?v=5');assert.equal(o.type,'module');setTimeout(()=>play(this))}terminate(){this.ended=true}};
const count=files.size;
assert.deepEqual(await through(acts(w=>{w.onmessage({data:{n:7}});w.onmessage({data:{failed:''}})})),{failed:'',inPage:0,last:7});
assert.deepEqual(await through(acts(w=>w.onmessage({data:{failed:'a.mp3 (HTTP 500)'}}))),{failed:'a.mp3 (HTTP 500)',inPage:0,last:undefined});
for(const broken of [undefined,class{constructor(){throw new Error('no module workers')}},acts(w=>w.onerror()),acts(w=>w.onmessage({data:{failed:null}}))])
 assert.deepEqual(await through(broken),{failed:'',inPage:count,last:count});
console.log('The helper saves the offline copy, and the page takes over where there is none.');

// A cache that fell silent is replaced, and when even that is impossible the page is told so instead of waiting.
const quick=(f,ms,...a)=>setTimeout(f,ms/200,...a),never=new Promise(()=>{});
const silent=async(mends,Worker)=>{
 const kept=new Map();let lost=true,thrown=0;
 const go=vm.runInNewContext(script+';prepare',{URL,Worker,Response:class{},setTimeout:quick,clearTimeout,navigator:{serviceWorker:{getRegistration:async()=>null}},fetch:async()=>({ok:true,status:200,headers:[],blob:async()=>''}),
  caches:{keys:async()=>[],delete:()=>{thrown++;if(mends)lost=false;return mends?Promise.resolve(true):never},open:async()=>({match:async u=>lost?never:kept.get(u),put:async(u,r)=>lost?never:void kept.set(u,r)})}});
 return {end:await go(()=>{}).then(x=>x,e=>e.message),files:kept.size,thrown};
};
assert.deepEqual(await silent(true),{end:'',files:count,thrown:1});
assert.equal((await silent(false)).end,'no answer');
// A helper that says nothing at all is given up after ten seconds.
assert.deepEqual(await silent(true,acts(()=>{})),{end:'',files:count,thrown:1});
// Files are written one at a time.
{let open=0,most=0;const go=vm.runInNewContext(script+';prepare',{URL,Response:class{},setTimeout,clearTimeout,navigator:{serviceWorker:{getRegistration:async()=>null}},fetch:async()=>({ok:true,status:200,headers:[],blob:async()=>''}),
 caches:{keys:async()=>[],delete:async()=>{},open:async()=>({match:async()=>undefined,put:async()=>{most=Math.max(most,++open);await new Promise(r=>setTimeout(r));open--}})}});
 assert.equal(await go(()=>{}),'');assert.equal(most,1)}
// A cache that a worker owns is never thrown away, however silent, and neither is one when that cannot be told.
for(const registration of [{active:{}},{waiting:{}},{installing:{}},'silent']){
 let thrown=0;const go=vm.runInNewContext(script+';prepare',{URL,Response:class{},setTimeout:quick,clearTimeout,navigator:{serviceWorker:{getRegistration:()=>registration==='silent'?never:Promise.resolve(registration)}},fetch:async()=>({ok:true,status:200,headers:[],blob:async()=>''}),
  caches:{keys:async()=>['domt-'+scope+'-old'],delete:async()=>{thrown++},open:async()=>({match:()=>never,put:()=>never})}});
 assert.equal(await go(()=>{}).catch(e=>e.message),'no answer');assert.equal(thrown,0);
}
// Two tabs find the same lost cache. The first replaces it, the second sees the new one and leaves it alone.
{let lost=true,thrown=0,turn=Promise.resolve();const kept=new Map();
 const tab=()=>vm.runInNewContext(script+';prepare',{URL,Response:class{},setTimeout:quick,clearTimeout,navigator:{serviceWorker:{getRegistration:async()=>null},locks:{request:(name,f)=>turn=turn.then(f)}},fetch:async()=>({ok:true,status:200,headers:[],blob:async()=>''}),
  caches:{keys:async()=>[],delete:async()=>{thrown++;lost=false;kept.clear()},open:async()=>({match:async u=>lost?never:kept.get(u),put:async(u,r)=>lost?never:void kept.set(u,r)})}})(()=>{});
 assert.deepEqual(await Promise.all([tab(),tab()]),['','']);assert.equal(thrown,1);assert.equal(kept.size,count)}
console.log('A lost cache is replaced, a silent helper is given up, and nothing waits for ever.');
