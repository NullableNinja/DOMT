// Redline's meetings on every kind of screen, and what a boss calls out beside the board held sideways.
//   NODE_PATH=$(npm root -g) node tools/redline-check.cjs [dist] [folder for screenshots]
// A meeting: every line, the rules and the numbers can be read, and the button lies on none of them.
// A call: it covers no piece, not the score, not his health and not the moves.
const L=require('./speed/lib.cjs'),path=require('path'),root=path.resolve(process.argv[2]||path.join(__dirname,'../dist')),out=process.argv[3];
const SIZES=[[568,320],[667,375],[740,360],[852,393],[932,430],[320,568],[393,852]],LEVELS=[30,60,90,300,660];
const open=async(w,n,W,H,large)=>{const p=await L.page(w,n,{w:W,h:H,dpr:1,settings:{large},motion:false});
 for(let i=0;i<6&&await p.locator('#modal').isVisible();i++){await p.locator('#modal button').last().click({timeout:1500}).catch(()=>{});await p.waitForTimeout(350)}
 await p.locator('.hm-play').click();await p.waitForSelector('.cell:not(.hole)');await p.waitForTimeout(700);return p};
(async()=>{const w=await L.start({root});let bad=0,seen=0;const fault=x=>{bad++;console.log('FAIL',x)};
 for(const [W,H] of SIZES)for(const large of [false,true]){const name=W+'x'+H+(large?' large':'');
  for(const n of LEVELS){const p=await open(w,n,W,H,large);
   if(!await p.locator('.rs-card').count()){await p.context().close();continue}seen++;
   const r=await p.evaluate(()=>{const o=[],c=document.querySelector('.rs-card'),d=c.closest('.dialog'),go=c.querySelector('.rs-actions').getBoundingClientRect(),sheet=c.querySelector('.dk-sheet'),box=e=>e.getBoundingClientRect(),over=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
    for(const e of sheet.children)if(e.checkVisibility()){const q=box(e);if(over(q,go))o.push('the button lies on '+(e.className||e.tagName));if(q.bottom>innerHeight||q.top<0)o.push((e.className||e.tagName)+' is off the screen '+Math.round(q.top)+'-'+Math.round(q.bottom))}
    for(const b of c.querySelectorAll('.rs-bubble')){const q=box(b);if(q.top<0||over(q,go)||over(q,box(sheet))||over(q,box(c.querySelector('.dk-tab'))))o.push('line in the way: '+b.textContent.slice(0,40))}
    if(go.bottom>innerHeight)o.push('button off the screen');if(d.scrollWidth>d.clientWidth+1)o.push('too wide: '+[...c.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>d.getBoundingClientRect().left+d.clientWidth*(d.getBoundingClientRect().width/d.offsetWidth)+1).slice(0,3).map(e=>e.className));return o});
   for(const x of new Set(r))fault(name+' level '+n+': '+x);
   if(out)await p.screenshot({path:path.join(out,'meeting-'+n+'-'+W+(large?'-large':'')+'.png')});await p.context().close()}
  if(H<520){const p=await open(w,150,W,H,large);for(let i=0;i<4&&await p.locator('#modal').isVisible();i++){await p.locator('#modal .dk-go').first().click({timeout:1500}).catch(()=>{});await p.waitForTimeout(400)}
   await p.waitForFunction(()=>!document.querySelector('.bm'));await p.waitForTimeout(1500);
   const r=await p.evaluate(async()=>{const v=new URL(document.querySelector('script[type=module][src]').src).search,at=n=>import(new URL(n+'.mjs'+v,document.querySelector('script[type=module][src]').src)),b=await at('boss-show'),{BOSSES}=await at('engine'),lines=new Set(),o=[];
    document.querySelectorAll('.mk-tag,.mk-ring,.mk-note').forEach(e=>e.remove());for(const x of Object.values(BOSSES)){lines.add(x.intro);for(const l of b.linesOf(x.sprite))lines.add(l)}
    for(const t of lines){b.say(document.getElementById('hud'),t);const el=document.querySelector('.bs-say');if(!el){o.push('silent: '+t);continue}el.style.animation='none';const q=el.getBoundingClientRect();
     for(const s of ['.dk-line','.hpbar','#hud .moves','.cell:not(.hole)'])for(const c of document.querySelectorAll(s)){const z=c.getBoundingClientRect();if(z.width&&q.left<z.right-1&&q.right>z.left+1&&q.top<z.bottom-1&&q.bottom>z.top+1){o.push(s+' covered: '+t);break}}
     if(q.bottom>innerHeight||el.scrollWidth>el.clientWidth+1)o.push('does not fit: '+t)}
    b.say(document.getElementById('hud'),BOSSES[Object.keys(BOSSES)[0]].intro);return [lines.size,o]});
   if(r[0]<40)fault(name+': only '+r[0]+' lines');for(const x of r[1])fault(name+' '+x);if(out)await p.screenshot({path:path.join(out,'call-'+W+(large?'-large':'')+'.png')});await p.context().close()}
  console.log('seen',name)}
 if(!seen)fault('no meeting at all');
 await w.b.close();console.log(bad?'redline: '+bad+' failed':'redline ok, '+seen+' meetings');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
