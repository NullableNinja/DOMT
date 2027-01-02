// Build one independent HTML document with the same modules, artwork and audio.
// No player data is included. Saves can be imported using the normal settings.
function startPortable(assets){
 const urls=new Map(),text=path=>new TextDecoder().decode(bytes(path));
 function bytes(path){
  if(!Object.hasOwn(assets,path))throw new Error('Missing file '+path);
  return Uint8Array.from(atob(assets[path]),ch=>ch.charCodeAt(0))
 }
 function object(path,blob){
  if(!urls.has(path))urls.set(path,URL.createObjectURL(blob));
  return urls.get(path)
 }
 function asset(path){
  if(urls.has(path))return urls.get(path);
  // A picture that was not packed must never stop the game. Callers have a stand-in.
  if(path.endsWith('.webp')&&!Object.hasOwn(assets,path))return '';
  const type={mp3:'audio/mpeg',svg:'image/svg+xml',webp:'image/webp',png:'image/png',woff2:'font/woff2'}[path.split('.').pop()];
  return object(path,new Blob([bytes(path)],{type}))
 }
 function moduleURL(path){
  if(urls.has(path))return urls.get(path);
  // What the game fetches while it runs is built when it is asked for.
  const src=text(path).replace(/from '\.\/([\w-]+\.mjs)'/g,(_,dep)=>"from '"+moduleURL(dep)+"'")
   .replace(/import\('\.\/([\w-]+\.mjs)'\)/g,(_,dep)=>"import(window.DOMTModule('"+dep+"'))");
  return object(path,new Blob([src],{type:'text/javascript'}))
 }
 window.DOMTFiles=asset;window.DOMTText=text;window.DOMTModule=moduleURL;
 for(const marker of document.querySelectorAll('style[data-file]')){
  marker.textContent=text(marker.dataset.file).replace(/url\(["']?([\w.-]+)["']?\)/g,(_,img)=>'url('+asset(img)+')');
 }
 const favicon=document.createElement('link');favicon.rel='icon';favicon.href=asset('domt.svg');document.head.append(favicon);
 return import(moduleURL('app.mjs')).catch(()=>{
  document.getElementById('fold')?.remove();
  document.getElementById('main').textContent='Open this file in a browser that supports JavaScript modules to play DOMT.'
 });
}
export function portableHTML(index,assets){
 const out=index.replace(/<link rel="stylesheet" href="([\w-]+\.css)[^"]*">/g,'<style data-file="$1"></style>')
  .replace(/<link [^>]*>/g,'').replace(/<script type="importmap">.*?<\/script>/,'')
  .replace(/<script type="module"[^>]*><\/script>/,'');
 return out.replace('</body>',()=>'<script>('+startPortable.toString()+')('+JSON.stringify(assets)+')</script></body>');
}
export async function downloadGame(paths,update){
 const files=paths.filter(p=>!['manifest.webmanifest','phone-preview.html','portable.mjs'].includes(p));
 const assets={};let index='',n=0;
 async function download(){
  while(files.length){
   const file=files.shift(),res=await fetch(new URL(file,import.meta.url),{cache:'reload'});
   if(!res.ok)throw new Error(file);
   if(file==='index.html')index=await res.text();
   else{
    const bytes=new Uint8Array(await res.arrayBuffer());let str='';
    for(let i=0;i<bytes.length;i+=8192)str+=String.fromCharCode(...bytes.subarray(i,i+8192));
    assets[file]=btoa(str)
   }
   update(++n);
  }
 }
 await Promise.all(Array.from({length:4},download));
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([portableHTML(index,assets)],{type:'text/html;charset=utf-8'}));
 a.download='DOMT-offline.html';document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
