// The storybook map: geometry, markup, painted pages and the offline worker.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,mkdtempSync,mkdirSync,writeFileSync,rmSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';
import {init} from './dist/progress.mjs';
import {prepareExtras} from './dist/overtime.mjs';
import {prepBenefits} from './dist/benefits.mjs';
import {prepSchedule} from './dist/schedule.mjs';
import {prepPath,stopsFor,nextStop,WORLDS} from './dist/stops.mjs';
import {SLOTS,placeOf,slotOf,worldAt,heightOf,pipAt,spotOf,inkOf,inkEdge,pageFor,floorFor,lightOf,standIn,storeyHTML,roofHTML,stopCard,worldsCard,whyLocked,storeyName} from './dist/map.mjs';
import {homeView} from './dist/home.mjs';
import {build,checkStops} from './tools/build-map-art.mjs';
const draw=i=>'<i>'+i+'</i>';
const at=(highest,x={})=>{const s={coins:0,highest,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:0,cross:0,prism:0},settings:{},...x};for(let l=Math.max(1,highest-400);l<highest;l++)s.stars[l]=l%3+1;init(s);prepareExtras(s);prepBenefits(s);prepSchedule(s);prepPath(s);return s};

// Places never sit on each other, even on the narrowest phone, and stay inside the walls.
for(const width of [320,393,480]){
 const px=SLOTS.map(([x,y])=>[x*width/100,y*width*1.5/100]),size=Math.max(45,Math.min(60,width*.128)),boss=Math.max(76,Math.min(108,width*.235));
 for(let a=0;a<12;a++){assert.ok(px[a][0]>=size/2&&px[a][0]<=width-size/2);
  for(let b=a+1;b<12;b++){const of=k=>k===10?boss:k===5||k===11?Math.max(62,Math.min(94,width*.2)):size,need=(of(a)+of(b))/2;assert.ok(Math.abs(px[a][0]-px[b][0])>=need-2||Math.abs(px[a][1]-px[b][1])>=need-2,width+': '+a+' meets '+b)}}
}
// Every stop has the painted cream road under its middle and both its sides. Needs ImageMagick.
try{
 const row=(page,y)=>{const out=execFileSync('convert',['art-source/map/map-'+String(page).padStart(3,'0')+'.png','-crop','1024x1+0+'+Math.round(y*15.36),'-depth','8','rgb:-'],{stdio:['ignore','pipe','ignore']});return x=>{const i=Math.round(x*10.24)*3;return out[i]>225&&out[i+1]>205&&out[i+2]>170}};
 for(const page of [1,12,22,30,301,302,303,304,305,401,402,403,404,405,501,502,503,504,505])SLOTS.forEach(([x,y],k)=>{const cream=row(page,y);for(const d of [-5,0,5])assert.ok(cream(x+d),'page '+page+' place '+k+' at '+(x+d))});
}catch(e){if(e.code!=='ENOENT')throw e}
// One number per place, always going up in playing order.
for(const highest of [1,37,147,2999,3458]){
 const s=at(highest),seen=[];
 for(let w=Math.max(0,worldAt(placeOf({kind:'level',id:highest}))-3);w<=Math.floor((highest-1)/10);w++)for(const x of stopsFor(s,w)){const p=placeOf(x);seen.push(p);assert.equal(worldAt(p),w);assert.equal(p%12,slotOf(x))}
 for(let i=1;i<seen.length;i++){assert.ok(seen[i]>seen[i-1]);assert.ok(heightOf(seen[i])>heightOf(seen[i-1]))}
 for(const p of seen){const q=pipAt(p);assert.ok(q.x>=11&&q.x<=89)}
}
// Colour rises with every win and finished storeys have no grey left.
{let last=200;for(let h=141;h<=151;h++){const y=inkOf(14,h);assert.ok(y<last,'level '+h);last=y}
 assert.equal(inkOf(14,151),-4);assert.equal(inkOf(15,147),106);assert.equal(inkOf(3,147),-4);
 assert.equal(inkEdge(90).split(',').length,inkEdge(-4).split(',').length)}
// A storey says what is done, what is ready and why the rest waits.
{const s=at(147),html=storeyHTML(s,14,draw),full=storeyHTML(s,13,draw);
 assert.doesNotMatch(html+full,/undefined|NaN/);
 assert.equal((html.match(/data-action="map-stop"/g)||[]).length,6);assert.match(html,/data-level="147" data-action="map-level"/);
 assert.equal((html.match(/data-why="Level 149 opens when you beat level 148\."/g)||[]).length,1);
 assert.match(html,/class="mp-pic grey"/);assert.doesNotMatch(full,/grey|map-locked/);
 assert.equal((html.match(/tabindex="0"/g)||[]).length,1);assert.equal((full.match(/tabindex="0"/g)||[]).length,0);
 assert.match(html,/aria-label="Level 150, Karen, locked"/);assert.match(html,/class="mp-stop side bonus open"[^>]*data-id="14" data-action="bonus"/);assert.match(html,/class="mp-stop side pay lock"/);assert.match(html,/RUSH HOUR/);assert.match(full,/class="mp-stop side pay open"[^>]*data-id="14" data-action="payday"[^]*PAYDAY/);
 {const won=structuredClone(s);won.stamps={14:900};won.paydays={14:88};assert.match(storeyHTML(won,14,draw),/class="mp-stop side bonus done"[^>]*data-action="stamp"[^]*WON/);assert.match(storeyHTML(won,13,draw),/This Payday paid 88 coins[^]*PAID/)}
 assert.match(storeyHTML(s,14,draw),/class="mp-stop tough lock[^>]*aria-label="Level 149, tough file, locked"/);
 assert.match(roofHTML(14),/Beat level 150 to unfold/);assert.match(roofHTML(WORLDS-1),/Volume 1</);assert.equal(storeyName(WORLDS+46),'Volume 47');
 assert.equal(whyLocked({kind:'payday',after:150}),'Payday opens when you beat level 150.');
 const card=stopCard(s,140,draw);assert.match(card,/Play again/);assert.match(card,/Level 140/);assert.doesNotMatch(card,/undefined|NaN/);
 const list=worldsCard(s,12);assert.equal((list.match(/data-action="map-world"/g)||[]).length,15);assert.match(list,/data-world="12" aria-current="true"/);assert.match(list,/you are here/);
 assert.ok(worldsCard(at(99999),0).length<400000)}
// A side stop that is waiting takes Pip and the Play button.
{const s=at(151);s.path={from:100,skip:0,world:14};s.paydays={};const x=nextStop(s);assert.equal(x.kind,'payday');
 assert.match(storeyHTML(s,14,draw),/class="mp-stop side pay now"[^>]*data-action="path-next"/);assert.match(homeView(s,draw),/Play Payday/);assert.match(homeView(s,draw),/Skip to level 151/)}
// Every world has a picture. Own page, then the same room, then the same department.
{const pages=Object.fromEntries([1,2,7,31].map(n=>[n,{file:'map-'+n}]));
 assert.equal(pageFor(0,pages).file,'map-1');assert.equal(pageFor(30,pages).file,'map-31');
 assert.ok(['map-1','map-2','map-31'].includes(pageFor(3,pages).file));assert.equal(pageFor(8,pages).file,'map-7');assert.equal(pageFor(12,pages),null);
 // The Print Shop has its own five, one for each world of a floor. Endless storeys go back to the thirty.
 {const own=Object.fromEntries([...Array.from({length:30},(_,i)=>i+1),301,302,303,304,305,401].map(n=>[n,n]));
  for(let w=300;w<400;w++)assert.equal(pageFor(w,own),301+w%5);assert.equal(pageFor(299,own),floorFor(299)+1);
  if(WORLDS===400)for(const w of [401,404,405,500])assert.equal(pageFor(w,own),floorFor(w)+1);
  assert.match(lightOf(300),/0deg,#(?!ffffff)[0-9a-f]+,#ffffff/);assert.equal(lightOf(301)+lightOf(304),'');assert.match(lightOf(305),/^linear-gradient\(0deg,#ffffff,/)}
 for(const w of [0,4,5,149,299,999])assert.match(standIn(w),/^--x:[\d.]+%;--y:(0|50|100)%$/);
 // With all thirty floors painted, one never comes back within fifteen and every lap has a new order.
 for(let w=0;w<30;w++)assert.equal(floorFor(w),w);
 for(let w=1;w<1200;w++)for(let d=1;d<=15&&d<=w;d++)assert.notEqual(floorFor(w),floorFor(w-d),w+' repeats after '+d);
 for(let lap=0;lap<30;lap++)assert.equal(new Set(Array.from({length:30},(_,i)=>floorFor(lap*30+i))).size,30);
 assert.notEqual(floorFor(31),1);
 // The light changes by volume past the painted building and starts where the last one ended.
 assert.equal(lightOf(0)+lightOf(29),'');assert.match(lightOf(30),/^linear-gradient\(0deg,#ffffff,/);assert.match(lightOf(35),/0deg/);assert.notEqual(lightOf(36),lightOf(41))}
// Dropping pictures in: pages and moved stops land in the manifest, mistakes stop the build.
{const root=mkdtempSync(tmpdir()+'/map-'),source=pathToFileURL(root+'/source/'),dist=pathToFileURL(root+'/dist/');mkdirSync(root+'/source');mkdirSync(root+'/dist');
 let im='magick';try{execFileSync(im,['-version'],{stdio:'ignore'})}catch{im='convert'}
 try{execFileSync(im,['-version'],{stdio:'ignore'})}catch{im=''}
 if(im){
  execFileSync(im,['-size','128x192','gradient:teal-orange',root+'/source/map-003.png']);writeFileSync(root+'/source/stops.json','{"map-003":{"3":[68,72]}}');writeFileSync(root+'/dist/map-009.webp','old');
  const pages=build({source,dist,log(){}});
  assert.deepEqual(pages[3].stops,{3:[68,72]});assert.match(pages[3].v,/^[0-9a-f]{8}$/);assert.ok(existsSync(root+'/dist/map-003.webp')&&!existsSync(root+'/dist/map-009.webp'));
  assert.match(readFileSync(root+'/dist/map-art.mjs','utf8'),/^\/\/ Generated.*\nexport const PAGES=\{"3":/);
  execFileSync(im,['-size','100x100','xc:red',root+'/source/map-004.png']);assert.throws(()=>build({source,dist,log(){}}),/2 wide to 3 tall/);
 }else console.log('ImageMagick is missing, so the picture build was not run.');
 rmSync(root,{recursive:true});
 assert.throws(()=>checkStops({'map-002':{}},['map-001']),/no picture/);assert.throws(()=>checkStops({'map-001':{12:[1,1]}},['map-001']));assert.throws(()=>checkStops({'map-001':{2:[50,120]}},['map-001']))}
// The manifest and the folder agree.
{const {PAGES}=await import('./dist/map-art.mjs'),files=readdirSync('dist').filter(f=>/^map-\d+\.webp$/.test(f));assert.deepEqual(Object.values(PAGES).map(p=>p.file).sort(),files.sort())}
// Offline: pages are stored as they are seen, a repaint replaces the old one, a miss fails cleanly.
{const scope='https://x.test/DOMT/',handlers={},stores={};let net=true,asked=0;
 const keyOf=r=>typeof r==='string'?r:r.url,open=async n=>{const m=stores[n]??=new Map();return {match:async r=>m.get(keyOf(r)),put:async(r,v)=>m.set(keyOf(r),v),keys:async()=>[...m.keys()].map(url=>({url})),delete:async r=>m.delete(keyOf(r)),addAll:async()=>{}}};
 const ctx={self:{registration:{scope},clients:{claim(){}},addEventListener:(k,f)=>handlers[k]=f},URL,Set,Request,setTimeout,fetch:async()=>{asked++;if(!net)throw new Error('offline');return {ok:true,status:200,clone(){return this}}},caches:{open,keys:async()=>Object.keys(stores),delete:async k=>delete stores[k]}};
 vm.runInNewContext(readFileSync('dist/sw.js','utf8'),ctx);
 const get=u=>{let r;handlers.fetch({request:new Request(scope+u),respondWith:p=>r=p});return r};
 assert.ok((await get('map-001.webp?v=a')).ok);net=false;assert.ok((await get('map-001.webp?v=a')).ok);assert.equal(asked,1);
 await assert.rejects(get('map-002.webp?v=a'));net=true;await get('map-001.webp?v=b');
 assert.deepEqual([...stores['domt-map-'+scope].keys()],[scope+'map-001.webp?v=b']);
 await new Promise(r=>handlers.activate({waitUntil:p=>p.then(r)}));assert.ok(stores['domt-map-'+scope],'the next release keeps the pages');
 assert.doesNotMatch(readFileSync('dist/sw.js','utf8'),/"map-\d+\.webp"/)}
console.log('Storybook map: places, colour, storeys, painted pages and offline storage passed.');
// The Night Train: platform, dining car, sleeping car, mail car, cab. They come round for all hundred worlds.
if(WORLDS>=500){const own=Object.fromEntries([...Array.from({length:30},(_,i)=>i+1),401,402,403,404,405].map(n=>[n,n]));
 for(let w=400;w<500;w++)assert.equal(pageFor(w,own),401+w%5);assert.equal(pageFor(500,own),floorFor(500)+1);
 for(const page of [401,402,403,404,405])assert.ok(existsSync('dist/map-'+page+'.webp'))}
// The Mill: yard, pulp room, drying loft, sluice, river bank. They are built when the volume opens.
if(WORLDS>=600){const own=Object.fromEntries([...Array.from({length:30},(_,i)=>i+1),501,502,503,504,505].map(n=>[n,n]));
 for(let w=500;w<600;w++)assert.equal(pageFor(w,own),501+w%5);assert.equal(pageFor(600,own),floorFor(600)+1);
 for(const page of [501,502,503,504,505])assert.ok(existsSync('dist/map-'+page+'.webp'))}
// The map comes to rest. Floors beside the visible ones follow one at a time, and then nothing runs until
// somebody scrolls. It once asked for another frame for ever, which kept the phone busy and warm.
{const frames=[],built=[],timers=[];
 const node=(more={})=>({style:{setProperty(){},cssText:''},dataset:{},classList:{add(){},remove(){},toggle(){},replace(){},contains:()=>false},clientHeight:700,clientWidth:393,offsetHeight:60,offsetWidth:200,scrollTop:0,isConnected:true,
  querySelector(){return node()},querySelectorAll:()=>[],contains:()=>false,addEventListener(){},insertAdjacentHTML(){},insertBefore(el){built.push(el)},append(){},remove(){},get firstChild(){return node()},get content(){return {firstChild:node()}},...more});
 const world={document:{createElement:()=>node(),getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],activeElement:null,documentElement:node(),body:node()},window:{matchMedia:()=>({matches:false}),devicePixelRatio:2,DOMTFiles:()=>''},
  getComputedStyle:()=>({display:'block'}),requestAnimationFrame:f=>frames.push(f),cancelAnimationFrame(){},setTimeout:f=>timers.push(f),clearTimeout(){},Image:class{},ResizeObserver:class{observe(){}disconnect(){}}},old={};
 for(const k in world){old[k]=Object.getOwnPropertyDescriptor(globalThis,k);Object.defineProperty(globalThis,k,{value:world[k],configurable:true,writable:true})}
 try{const {mountMap}=await import('./dist/map-view.mjs'),s=at(300);
  const map=mountMap(node(),s,{draw,calm:true});const first=built.length;let n=0;while((frames.length||timers.length)&&n<40){n++;const was=built.length;for(const f of frames.splice(0))f(n*16);for(const f of timers.splice(0))f();assert.ok(built.length-was<=1,'never more than one floor in a frame')}
  assert.ok(n<10,'the map still asks for frames after '+n);assert.ok(first>=1&&built.length>first,'the neighbor is there before anybody scrolls');map.stop();
 }finally{for(const k in world)old[k]?Object.defineProperty(globalThis,k,old[k]):delete globalThis[k]}
}
