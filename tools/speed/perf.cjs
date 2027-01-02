// usage: perf.cjs <dist> <rate> [reps] [only]
const L=require('./lib.cjs');const [,,root,rate='4',reps='3',only='']=process.argv;
const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];const R={};
(async()=>{const w=await L.start({root});
for(let r=0;r<+reps;r++){const p=await L.page(w,181,{noGoto:true});p.setDefaultTimeout(40000);const cdp=await p.context().newCDPSession(p);await cdp.send('Performance.enable');await cdp.send('Emulation.setCPUThrottlingRate',{rate:+rate});
 await p.addInitScript(()=>{window.LT=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())LT.push([e.startTime,e.duration])}).observe({type:'longtask',buffered:true})}catch{}
  window.FR=[];let t=0;const f=n=>{if(t)FR.push(n-t);t=n;requestAnimationFrame(f)};requestAnimationFrame(f)});
 const met=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
 const measure=async(name,fn,settle=300)=>{if(only&&!name.match(only)&&name!=='startup')return fn();const a=await met();await p.evaluate(()=>{LT.length=0;FR.length=0});const t=Date.now();await fn();await p.waitForTimeout(settle);const z=await met();const d=await p.evaluate(()=>({lt:LT.map(x=>x[1]),fr:FR.slice()}));
  const fr=d.fr.sort((a,b)=>a-b);const o={script:(z.ScriptDuration-a.ScriptDuration)*1e3,style:(z.RecalcStyleDuration-a.RecalcStyleDuration)*1e3,layout:(z.LayoutDuration-a.LayoutDuration)*1e3,task:(z.TaskDuration-a.TaskDuration)*1e3,long:d.lt.length,longest:Math.max(0,...d.lt),blocked:d.lt.reduce((s,x)=>s+x-50,0),p50:fr[fr.length>>1]||0,p95:fr[fr.length*.95|0]||0,slow:100*fr.filter(x=>x>34).length/(fr.length||1),wall:Date.now()-t};
  (R[name]??=[]).push(o)};
 // startup
 const t=Date.now();await p.goto(w.url,{waitUntil:'commit'});await p.waitForSelector('.hm-play');const ready=Date.now()-t;await p.waitForTimeout(1500);const m=await met();const lt=await p.evaluate(()=>({lt:LT.map(x=>x[1]),fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime}));
 (R.startup??=[]).push({ready,fcp:lt.fcp||0,script:m.ScriptDuration*1e3,style:m.RecalcStyleDuration*1e3,layout:m.LayoutDuration*1e3,task:m.TaskDuration*1e3,long:lt.lt.length,longest:Math.max(0,...lt.lt),blocked:lt.lt.reduce((s,x)=>s+x-50,0)});
 await L.clear(p);await p.waitForTimeout(600);
 await measure('mapscroll',async()=>{for(let i=0;i<4;i++)await cdp.send('Input.synthesizeScrollGesture',{x:190,y:300,yDistance:i<3?1400:-1400,speed:3500,gestureSourceType:'touch'})});
 // Tabs that only one of the builds has are left out of the comparison by ab.cjs.
 for(const t of await p.evaluate(()=>[...document.querySelectorAll('.navigation [data-tab]:not([hidden])')].map(b=>b.dataset.tab).filter(t=>t!=='map').concat('map')))await measure('tab-'+t,()=>p.locator('.navigation [data-tab='+t+']').tap(),500);
 await L.clear(p);
 await measure('openlevel',async()=>{await p.locator('.hm-play').tap();await p.waitForSelector('.cell:not(.hole)')},900);await L.clear(p);await p.waitForTimeout(900);
 await measure('onemove',()=>L.move(p),3000);
 // A board full of powers: one swap sets off everything.
 await p.evaluate(()=>{const k='unfolded-save-v1',s=JSON.parse(localStorage[k]),j=s.journey;let n=0;j.tiles.forEach((t,i)=>{if(t&&!t.cargo&&i%3===0)t.p=1+n++%4});const c=j.tiles.findIndex((t,i)=>t&&j.tiles[i+1]&&!j.obstacles[i]&&!j.obstacles[i+1]&&(i+1)%j.n);j.tiles[c].p=1;j.tiles[c+1].p=2;j.moves=30;j.status='playing';sessionStorage.c=c;window.onbeforeunload=null;for(const x of Object.keys(localStorage))if(x!==k)localStorage.removeItem(x);localStorage[k]=JSON.stringify(s)});
 await p.reload();await p.waitForSelector('.hm-play,.cell:not(.hole)');await p.waitForTimeout(1200);await L.clear(p);if(await p.locator('.hm-play').count())await L.play(p);const c=await p.evaluate(()=>+sessionStorage.c);await p.waitForTimeout(600);
 await measure('bigchain',async()=>{await p.locator('.cell[data-i="'+c+'"]').tap();await p.locator('.cell[data-i="'+(c+1)+'"]').tap();await p.waitForTimeout(6000)});
 if(p.err.length)console.log('errors',p.err.slice(0,3));await p.context().close()}
console.log(root,'x'+rate);for(const [n,a] of Object.entries(R))console.log(n.padEnd(15),Object.keys(a[0]).map(k=>k+' '+Math.round(med(a.map(x=>x[k])))).join('  '));
await w.stop()})().catch(e=>{console.log('THREW',e);process.exit(1)})
