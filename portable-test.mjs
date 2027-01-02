import {paths as listed,extras} from './dist/download.mjs';
import {portableHTML} from './dist/portable.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const paths=[...listed,...extras];assert.ok(extras.length>=10&&!extras.some(f=>listed.includes(f)));
const get=path=>readFileSync(new URL('dist/'+path,import.meta.url));
const assets=Object.fromEntries(paths.filter(p=>!['index.html','manifest.webmanifest','phone-preview.html','portable.mjs'].includes(p)).map(p=>[p,get(p).toString('base64')]));
const html=portableHTML(get('index.html').toString(),assets);
assert.doesNotMatch(html,/<link |<script [^>]*src=/);
const style=[...html.matchAll(/<style data-file="(.*?)">/g)].map(m=>({dataset:{file:m[1]}}));
// The privacy policy and the terms have a style sheet of their own. They are packed beside the game.
assert.equal(style.length,paths.filter(p=>p.endsWith('.css')&&p!=='legal.css').length);
assert.ok(paths.includes('legal.css')&&(paths.includes('keeps.html')||paths.includes('privacy.html')&&paths.includes('terms.html')));
const blobs=[],w={},doc={querySelectorAll:()=>style,createElement:()=>({}),head:{append(){}}};
let entry='';
const script=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>')).replace('return import(moduleURL(', 'return checkEntry(moduleURL(');
await vm.runInNewContext(script,{document:doc,window:w,TextDecoder,Uint8Array,Blob,atob,URL:{createObjectURL:blob=>'blob:'+blobs.push(blob)},checkEntry:async i=>{entry=i}});
assert.ok(entry.startsWith('blob:'));
assert.ok(style.every(s=>s.textContent.length>10&&!/url\((?!blob:|"data:)/.test(s.textContent)));
for(const file of Object.keys(assets).filter(p=>p.endsWith('webp')||p.endsWith('mp3'))){
 const url=w.DOMTFiles(file);
 assert.deepEqual(Buffer.from(await blobs[+url.slice(5)-1].arrayBuffer()),get(file));
}
// The map asks for its pages before anything is on screen: all packed, and a missing one is harmless.
const {PAGES}=await import('./dist/map-art.mjs');
assert.ok(Object.keys(PAGES).length>=29);
for(const p of Object.values(PAGES))assert.ok(w.DOMTFiles(p.file),p.file+' is not in the downloaded game');
assert.equal(w.DOMTFiles('map-999.webp'),'');assert.throws(()=>w.DOMTFiles('no-such-file.mjs'));
// What the game fetches while it runs: the volumes as text, and modules that are built when they are asked for.
const late=()=>blobs.filter(b=>b.type==='text/javascript').map(b=>b.text());
for(const source of await Promise.all(late()))for(const [,file] of source.matchAll(/import\(window\.DOMTModule\('([\w-]+\.mjs)'\)\)/g)){
 if(['portable.mjs','volume-source.mjs','catalog-draw.mjs'].includes(file))assert.ok(!Object.hasOwn(assets,file)); // Never asked for in there.
 else assert.match(w.DOMTModule(file),/^blob:/);
}
for(const file of Object.keys(assets).filter(p=>p.endsWith('.json')))assert.deepEqual(JSON.parse(w.DOMTText(file)),JSON.parse(get(file)));
const modules=blobs.filter(b=>b.type==='text/javascript');
assert.equal(modules.length,Object.keys(assets).filter(path=>path.endsWith('.mjs')).length);
for(const obj of modules){
 const source=await obj.text();
 assert.doesNotMatch(source,/(?:from |import\()'\.\//);
 for(const [,id] of source.matchAll(/from 'blob:(\d+)'/g))assert.equal(blobs[id-1].type,'text/javascript');
}
console.log('Standalone file rebuilt all '+modules.length+' modules and '+style.length+' stylesheets. Artwork and audio match the deployed assets.');
