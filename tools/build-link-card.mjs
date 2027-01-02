// Draws the picture that shared links show: art-source/link-card.html becomes dist/link-card.jpg.
// Needs Playwright. Apps keep these pictures for weeks, so give a new drawing a new file name.
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(process.env.PLAYWRIGHT||import.meta.url),{chromium}=require('playwright');
const at=p=>fileURLToPath(new URL('../'+p,import.meta.url));
const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:1200,height:630}});
await page.goto('file://'+at('art-source/link-card.html'));
await page.evaluate(()=>document.fonts.ready);
await page.screenshot({path:at('dist/link-card.jpg'),type:'jpeg',quality:82});
await browser.close();
