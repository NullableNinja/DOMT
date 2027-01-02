// Packs the downloadable game, opens it from disk in a real browser and plays a move.
// node tools/portable-check.cjs <dist> <scratch folder>
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const D=path.resolve(process.argv[2]||'dist'),O=path.resolve(process.argv[3]||'.');
(async()=>{
 const {paths,extras=[]}=await import(pathToFileURL(D+'/download.mjs')),{portableHTML}=await import(pathToFileURL(D+'/portable.mjs'));
 const skip=['index.html','manifest.webmanifest','phone-preview.html','portable.mjs'],assets={};
 for(const p of [...paths,...extras])if(!skip.includes(p))assets[p]=fs.readFileSync(D+'/'+p).toString('base64');
 const file=O+'/DOMT-offline.html';fs.writeFileSync(file,portableHTML(fs.readFileSync(D+'/index.html','utf8'),assets));
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:393,height:852}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text().slice(0,160)));
 await p.goto(pathToFileURL(file).href);
 const play=p.locator('.hm-play,.sm-play,[data-action=play]').first();await play.waitFor({timeout:25000});
 await p.screenshot({path:O+'/portable-1.png'});
 // The first question is packed too, and so are the pages it leads to.
 const ask=p.locator('.ag-ok');if(await ask.count()){
  const read=async()=>{const [page]=await Promise.all([p.waitForEvent('popup'),p.locator('#modal a[data-age-page]').last().click()]);
   await page.waitForSelector('h1');if(await page.evaluate(()=>getComputedStyle(document.querySelector('h1')).backgroundColor)!=='rgb(216, 52, 60)')errors.push('The page about privacy has lost its style');await page.close()};
  const early=await p.locator('#modal a[data-age-page]').count();if(early)await read();
  await p.click('[data-action=age][data-id=n9]');await ask.click();if(!early){await read();await p.click('[data-id=later]')}
 }
 const close=async()=>{for(let i=0;i<6&&!await p.locator('#modal').isHidden();i++){await p.locator('#modal button').last().click().catch(()=>{});await p.waitForTimeout(400)}};
 await close();if(!await p.locator('#board .cell').count())await play.click();await p.waitForTimeout(900);await close();
 const cells=await p.locator('#board .cell').count();await p.screenshot({path:O+'/portable-2.png'});
 const painted=await p.evaluate(()=>!!window.DOMTFiles&&window.DOMTFiles('map-002.webp').startsWith('blob:'));
 console.log(JSON.stringify({mb:+(fs.statSync(file).size/1e6).toFixed(1),cells,painted,errors}));await b.close();process.exit(cells&&!errors.length?0:1)
})().catch(e=>{console.error('FAIL',e.message.slice(0,300));process.exit(1)});
