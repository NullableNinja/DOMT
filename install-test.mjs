// Exercise browser states in a controlled host without any real storage request,
// installation or network calls. Worker-level cold starts live in offline-test.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=file=>readFileSync(new URL('./dist/'+file,import.meta.url));
const manifest=JSON.parse(read('manifest.webmanifest'));
for(const field of ['id','scope','start_url'])assert.equal(manifest[field],'./');
assert.equal(manifest.display,'standalone');
for(const size of [192,512]){
 const icon=manifest.icons.find(x=>x.sizes===size+'x'+size);
 assert.equal(icon?.type,'image/png');
 const png=read(icon.src);
 assert.equal(png.toString('ascii',1,4),'PNG');
 assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size);
}
let serial=0;
async function host({ua='Android',secure=true,portable=false,standalone=false,ipad=false,embedded=false,storage}={}){
 const events={},slot={},entry={};
 const w=globalThis.window={
  isSecureContext:secure,DOMTFiles:portable?()=>{}:null,
  navigator:{standalone:embedded,userAgent:ua,maxTouchPoints:ipad?5:0,storage},
  document:{querySelectorAll:()=>[entry],querySelector:q=>q==='[data-install-options]'?slot:null},
  addEventListener:(k,fn)=>events[k]=fn,matchMedia:q=>({matches:standalone&&q==='(display-mode: standalone)'})
 };
 const api=await import('./dist/install.mjs?test='+serial++);
 return {w,events,slot,entry,...api}
}
const save=Object.freeze({highest:147});
const original=globalThis.window;
try{
 let storageCalls=0,prompts=0,refreshes=0;
 const chrome=await host({storage:{persist:async()=>{storageCalls++;return true},persisted:async()=>false}});
 const html=chrome.installSheet(save);
 assert.equal(storageCalls,0);
 assert.match(chrome.installLink(),/data-action="install"/);
 assert.match(html,/Keep level 147/);
 for(const key of ['id="offlineStatus"','id="offlineRetry"','data-action="saves"','data-action="retry-offline"','data-action="install-persist"'])assert.ok(html.includes(key));
 assert.doesNotMatch(html,/data-action="install-now"/);
 assert.match(html,/details open><summary>Android/);
 assert.match(html,/Install and create shortcut/);assert.match(html,/Add to Home screen/);
 const ready=(outcome,legacy=false)=>{
  let prevented=0;
  chrome.events.beforeinstallprompt({
   preventDefault:()=>prevented++,
   prompt:()=>{prompts++;if(outcome==='failed')throw new Error('NotAllowed');return Promise.resolve(legacy?undefined:{outcome})},
   userChoice:Promise.resolve({outcome})
  });
  assert.equal(prevented,1);
  assert.match(chrome.slot.innerHTML,/data-action="install-now"/);
 };
 ready('dismissed');
 assert.equal(prompts,0);
 const task=chrome.promptInstall(()=>refreshes++);
 assert.equal(prompts,1); // browser activation survives
 await Promise.all([task,chrome.promptInstall()]);
 assert.equal(prompts,1);
 assert.equal(refreshes,1);
 assert.match(chrome.installSheet(save),/Installation dismissed/);
 assert.doesNotMatch(chrome.installSheet(save),/data-action="install-now"/);
 ready('failed');
 await chrome.promptInstall();
 assert.match(chrome.slot.innerHTML,/prompt unavailable/);
 ready('accepted',true);
 await chrome.promptInstall();
 assert.match(chrome.slot.innerHTML,/Install requested/);
 chrome.events.appinstalled();
 assert.match(chrome.slot.innerHTML,/Installed/);
 assert.match(chrome.entry.innerHTML,/offline play/);
 assert.doesNotMatch(chrome.installSheet(save),/Install requested|data-action="install-now"/);
 assert.equal(storageCalls,0);
 await Promise.all([chrome.requestPersistence(),chrome.requestPersistence()]);
 assert.equal(storageCalls,1);
 assert.match(chrome.installSheet(save),/Persistent storage is on/);
 assert.doesNotMatch(chrome.installSheet(save),/data-action="install-persist"/);
 const ios=await host({ua:'iPhone'});
 assert.match(ios.installSheet(save),/details open><summary>iPhone/);
 assert.match(ios.installSheet(save),/Add to Home Screen/);
 assert.match(ios.installSheet(save),/Open as Web App/);
 const ipad=await host({ua:'Macintosh',ipad:true});
 assert.match(ipad.installSheet(save),/details open><summary>iPhone/);
 const mac=await host({ua:'Macintosh'});
 assert.match(mac.installSheet(save),/details open><summary>Computer/);
 assert.match(mac.installSheet(save),/Add to Dock/);
 for(const mode of [{standalone:true},{embedded:true}]){
  const installed=await host(mode);
  assert.match(installed.installSheet(save),/playing in the app/);
  assert.doesNotMatch(installed.installSheet(save),/data-action="install-now"|Install and create shortcut/);
 }
 const blocked=await host({secure:false});
 assert.ok(!blocked.events.beforeinstallprompt);
 assert.match(blocked.installSheet(save),/HTTPS/);
 const local=await host({portable:true});
 assert.equal(local.installLink(),'');
 assert.ok(!local.events.beforeinstallprompt);
 for(const persist of [async()=>false,async()=>{throw new Error('SecurityError')}]){
  const denied=await host({storage:{persist}});
  await denied.requestPersistence();
  assert.match(denied.installSheet(save),/default storage policy/);
 }
 const kept=await host({storage:{persist:()=>assert.fail('asked again'),persisted:async()=>true}});
 kept.installSheet(save);
 await Promise.resolve();
 assert.match(kept.installSheet(save),/Persistent storage is on/);
 await kept.requestPersistence();
}finally{
 if(original===undefined)delete globalThis.window;else globalThis.window=original;
}
console.log('Install flow passed · manifest identity and PNG dimensions, deferred and manual prompts, iOS, standalone, backups and optional storage');
