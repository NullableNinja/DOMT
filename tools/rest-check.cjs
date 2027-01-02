// Leaves the map alone for 20 seconds and reads the console: node tools/rest-check.cjs [level] [width] [height]
// Nothing may go wrong while nobody touches anything, and the glint on the purse has to come by at least once.
const {chromium}=require('playwright'),fs=require('fs'),R=(process.env.BUILD||__dirname+'/../dist').replace(/\/?$/,'/');
const T={html:'text/html',css:'text/css',mjs:'text/javascript',json:'application/json',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',webmanifest:'application/json'};
const [level,w,h]=[process.argv[2]||62,process.argv[3]||393,process.argv[4]||852].map(Number);
(async()=>{
 const b=await chromium.launch(),c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'}),bad=[];
 await c.route('http://x.test/**',r=>{const f=new URL(r.request().url()).pathname.slice(1)||'index.html';try{r.fulfill({body:fs.readFileSync(R+f),contentType:T[f.split('.').pop()]})}catch{r.fulfill({status:404,body:''})}});
 const stars={};for(let i=1;i<level;i++)stars[i]=3;
 await c.addInitScript(s=>{localStorage['unfolded-save-v1']??=s;localStorage['unfolded-save-v1-age-v1']??='{"group":"grown","by":"self","terms":"2027-01","ok":[],"met":"2027-01"}';globalThis.glints=0;new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.classList?.contains('cs-shine'))glints++}).observe(document,{childList:true,subtree:true})},
  JSON.stringify({coins:1240,highest:level,stars,streak:2,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:false,sound:false},mode:'journey'}));
 const p=await c.newPage();p.on('pageerror',e=>bad.push(e.message));p.on('console',m=>m.type()==='error'&&!/404|vibrate/.test(m.text())&&bad.push(m.text()));
 await p.goto('http://x.test/');await p.waitForTimeout(3000);
 // Whatever greets the player goes away first.
 for(let i=0;i<8&&await p.evaluate(()=>!document.getElementById('modal').hidden);i++){await p.evaluate(()=>[...document.querySelectorAll('#modal button')].filter(e=>e.getClientRects().length).pop()?.click());await p.waitForTimeout(700)}
 await p.waitForTimeout(20000);
 const seen=await p.evaluate(()=>({glints,open:!document.getElementById('modal').hidden}));await b.close();
 const ok=!bad.length&&seen.glints>0&&!seen.open;console.log(ok?'Map at rest passed:':'FAILED:',JSON.stringify({level,w,h,...seen,errors:bad}));process.exit(ok?0:1);
})().catch(e=>{console.log('FAILED',e.message);process.exit(1)});
