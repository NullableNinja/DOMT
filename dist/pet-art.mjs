// Pet figures. Each pet is one six-pose sheet that is recoloured on the phone, once per look, and
// kept as a picture. Hats and scarves are small drawings laid on top, so they fit every pet.
// To add or replace a pet's drawing, see tools/build-pet-art.mjs.
import {SHEETS} from './pet-sheets.mjs';
import {recolour} from './recolour.mjs';
export const PET_POSES=['idle','ready','trick','startled','glad','asleep'];
const src=(id,part='')=>{const f='pet-'+id+part+'.webp';return globalThis.window?.DOMTFiles?.(f)||f+'?v='+SHEETS[id].v};
const keyOf=(id,look)=>id+'-'+look[0]+'-'+look[1];

/* ---- Recolouring. One look at a time, and the last few stay in memory. ---- */
const ready=new Map(),busy=new Map(),sources=new Map(),latest=new Map(),KEEP=14,STEP=64;
// Unpacked before anybody draws with it, or the first drawing would have to wait for that.
const breath=()=>new Promise(ok=>setTimeout(ok));
const picture=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>i.decode?i.decode().then(()=>ok(i),()=>ok(i)):ok(i);i.onerror=()=>no('missing');i.src=f});
function pixels(img,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,w,h);return x.getImageData(0,0,w,h)}
function source(id){
 if(!sources.has(id)){
  const job=Promise.all([picture(src(id)),picture(src(id,'-parts'))]).then(async([a,b])=>{const w=a.naturalWidth,h=a.naturalHeight,px=pixels(a,w,h);await breath();return {px,parts:pixels(b,w,h),w,h}});
  job.catch(()=>sources.delete(id));sources.set(id,job);
  while(sources.size>2)sources.delete(sources.keys().next().value);
 }
 return sources.get(id);
}
function show(key,url){for(const el of document.querySelectorAll('.pet[data-key="'+key+'"]>i')){if(!url.startsWith('blob:'))el.parentNode.classList.remove('one');el.style.backgroundImage='url("'+url+'")';el.parentNode.classList.add('on')}}
// A small picture comes first. Those of all pets are two little files that come with the game, so
// they need no download and no turn.
const TINY=80,small=new Map();let strips;
const own=f=>globalThis.window?.DOMTFiles?.(f)||f;
let sketches=Promise.resolve();
function sketch(id,look,key){
 if(small.has(key)||typeof document==='undefined')return;
 small.set(key,'');look=[...look];
 // One after the other and in small steps, so the page they belong to is there first.
 sketches=sketches.then(breath).then(()=>draw(id,look,key));
}
async function draw(id,look,key){
 try{
  const sheets=await (strips??=Promise.all([picture(own('petlets.webp')),picture(own('petlets-parts.webp'))]));
  const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),at=-TINY*Object.keys(SHEETS).indexOf(id);c.width=c.height=TINY;
  const [px,parts]=sheets.map(img=>{x.clearRect(0,0,TINY,TINY);x.drawImage(img,at,0);return x.getImageData(0,0,TINY,TINY).data});
  const wide=d=>{const out=new Uint8ClampedArray(TINY*TINY*24);for(let y=0;y<TINY;y++)out.set(d.subarray(y*TINY*4,(y+1)*TINY*4),y*TINY*12);return out};
  await breath();
  const from=wide(px),by=wide(parts),big=new Uint8ClampedArray(from.length),out=x.createImageData(TINY,TINY);
  for(let y=0;y<TINY;y+=TINY/2){recolour(from,by,TINY*3,TINY*2,SHEETS[id],look[0],look[1],big,y,y+TINY/2,TINY);await breath()}
  for(let y=0;y<TINY;y++)out.data.set(big.subarray(y*TINY*12,y*TINY*12+TINY*4),y*TINY*4);
  x.putImageData(out,0,0);small.set(key,c.toDataURL());
  for(const el of document.querySelectorAll('.pet[data-pet="'+id+'"]:not(.on)'))if(el.dataset.key.startsWith(key))el.style.setProperty('--small','url("'+small.get(key)+'")');
  while(small.size>40)small.delete(small.keys().next().value);
 }catch{strips=undefined;small.delete(key)}
}
// One figure at a time, in the order they were asked for. A figure that only ever sits still is one
// pose, a sixth of the work, so a page full of pets is ready quickly.
let line=Promise.resolve();
async function paint(id,look,key,one){
 try{
  const {px,parts,w,h}=await source(id),c=document.createElement('canvas'),W=one?w/3:w,H=one?h/2:h;c.width=W;c.height=H;
  const x=c.getContext('2d'),out=x.createImageData(w,h);
  for(let y=0;y<H;y+=STEP){recolour(px.data,parts.data,w,h,SHEETS[id],look[0],look[1],out.data,y,Math.min(H,y+STEP),W);await breath()}
  x.putImageData(out,0,0);
  const blob=await new Promise(ok=>c.toBlob(ok));ready.set(key,URL.createObjectURL(blob));
 }catch(e){
  // No drawing yet, for example while offline: the next screen asks again.
  if(e==='missing'){busy.delete(key);return}
  // A browser that will not let the game read pixels still shows the pet, in its own colours.
  ready.set(key,src(id));
 }
 busy.delete(key);latest.set(one?id+'-one':id,key);show(key,ready.get(key));
 for(const old of ready.keys()){if(ready.size<=KEEP)break;if([...latest.values()].includes(old)||document.querySelector('.pet[data-key="'+old+'"]'))continue;const u=ready.get(old);ready.delete(old);if(u.startsWith('blob:'))URL.revokeObjectURL(u)}
}
function prepare(id,look,key,one){
 if(ready.has(key)){const u=ready.get(key);ready.delete(key);ready.set(key,u);return u}
 if(!busy.has(key)&&typeof document!=='undefined'){busy.set(key,1);look=[...look];line=line.then(()=>new Promise(ok=>setTimeout(ok))).then(()=>paint(id,look,key,one))}
 // Until the new colours are ready, keep showing the old ones.
 return ready.get(latest.get(one?id+'-one':id))||'';
}

/* ---- Charms. Drawn around 0,0: hats sit on it, scarves hang from it. ---- */
const cut=(fill,d)=>'<path fill="'+fill+'" d="M'+d+'z"/>',fold=(...x)=>x.map(([f,d])=>cut(f,d)).join('');
const disc=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
const bow=(a,b,c)=>fold([b,'-3 0-34-19-37 1-31 19'],[a,'-3 0-34-19-22 0'],[c,'-3 0-37 1-22 0'],[b,'3 0 34-19 37 1 31 19'],[a,'3 0 31 19 20 2'],[c,'3 0 34-19 20 2'],[a,'-9-9 9-9 10 9-10 9'],[b,'-9-9 9-9 0 3']);
export const CHARMS=[
 {name:'Bow tie',on:'neck',art:bow('#e5484d','#b32a3b','#ff8378')},
 {name:'Party hat',on:'head',art:fold(['#1f9c90','-27 6 2-62 27 4 0 13'],['#5fd6c6','-27 6 2-62 0 13'],['#ffc531','-20-10-14-26 12-24 18-12-1-5'],['#ffe08a','-20-10-14-26 0-24-1-5'])+Array.from({length:9},(_,i)=>{const a=i*.7;return cut(i%2?'#ffc531':'#ff8378','2-62 '+(2+Math.cos(a)*15).toFixed(1)+' '+(-62+Math.sin(a)*15).toFixed(1)+' '+(2+Math.cos(a+.45)*12).toFixed(1)+' '+(-62+Math.sin(a+.45)*12).toFixed(1))}).join('')},
 {name:'Scarf',on:'neck',art:fold(['#b32a3b','-43-11 0 4 43-12 40 6 0 21-40 7'],['#e5484d','-43-11 0 4 0 21-40 7'],['#fff2d4','-31-7-22-4-21 14-30 11'],['#fff2d4','22-5 31-8 30 9 21 13'],['#b32a3b','8 12 27 9 31 49 12 51'],['#e5484d','8 12 18 10 21 50 12 51'],['#fff2d4','11 34 29 31 30 41 12 44'])},
 {name:'Daisy',on:'head',view:'-15 -40 84 84',art:'<g transform="translate(27 2)">'+Array.from({length:8},(_,i)=>'<g transform="rotate('+i*45+')">'+fold(['#e7dcc8','-7-9-8-27 0-31 8-27 7-9'],['#fffdf6','-7-9-8-27 0-31 0-9'])+'</g>').join('')+disc(0,0,11,'#d9921c')+disc(-1.5,-2,8.5,'#ffc531')+'</g>'},
 {name:'Gold star',on:'neck',art:'<g transform="translate(25 27) rotate(8)">'+cut('#b8741a','0-22 6-7 22-6 10 5 14 22 0 12-14 22-10 5-22-6-6-7')+Array.from({length:5},(_,i)=>'<g transform="rotate('+i*72+')">'+fold(['#ffdf7c','0-20 0 0-6-7'],['#f0a92b','0-20 0 0 6-7'])+'</g>').join('')+'</g>'},
 {name:'Paper crown',on:'head',art:fold(['#d08a17','-34-34-17-16 0-41 17-16 34-34 29 9 0 15-29 9'],['#ffc531','-34-34-17-16 0-41 0 15-29 9'],['#ffe58f','-34-34-17-16-15 12-29 9'],['#ffdb66','0-41 17-16 0 15'],['#b8741a','-29 9 0 15 29 9 28 1 0 7-28 1'])+disc(0,-10,5.5,'#d8343c')+disc(-19,-9,4,'#1f9c90')+disc(19,-9,4,'#1f9c90')},
 {name:'Desk bell',on:'neck',art:fold(['#1d5f8f','-41-9 0 5 41-10 39 3 0 18-39 3'],['#3f95cf','-41-9 0 5 0 18-39 3'])+'<g transform="translate(0 25)">'+fold(['#c8861a','-15 9-13-8 0-16 13-8 15 9 0 14'],['#ffd75e','-15 9-13-8 0-16 0 14'])+disc(0,11,5,'#6b3d12')+'</g>'},
 {name:'Top hat',on:'head',art:fold(['#2b2136','-44 2 0-8 44 1 30 13 0 18-30 13'],['#4b3b5e','-44 2 0-8 0 18-30 13'],['#2b2136','-26-4-30-54 0-60 30-55 26-4 0 4'],['#4b3b5e','-26-4-30-54 0-60 0 4'],['#67547c','-26-4-30-54-14-57-13 1'],['#d8343c','-27-16-26-4 0 4 26-4 27-16 0-9'],['#ff7f70','-27-16-26-4 0 4 0-9'])},
 {name:'First prize',on:'neck',art:fold(['#1f5fb0','-34-10-22-14 4 24-6 28'],['#3f8be0','34-11 22-14-4 24 6 28'])+Array.from({length:12},(_,i)=>'<g transform="translate(0 36) rotate('+i*30+')">'+fold(['#ffdf7c','0 0-5.4-19 0-21'],['#e09a20','0 0 0-21 5.4-19'])+'</g>').join('')+disc(0,36,11,'#fff2d4')+cut('#d8343c','-4 31 2 28 2 44-3 44-3 34-5 34')},
 {name:'Paper plane',on:'head',art:'<g transform="translate(4-20) rotate(-14)">'+fold(['#d5dfe8','-40 6 42-20-8 20-16 14'],['#ffffff','-40 6 42-20-16 14'],['#a9b9c8','-16 14 42-20-8 22-14 30'],['#f6fbff','-8 14 42-20 16 24'])+'</g>'}
];
const place=(id,charm,pose)=>{
 const c=CHARMS[charm-1],p=SHEETS[id].pins[Math.max(0,PET_POSES.indexOf(pose))][c.on];
 return p.size?'left:'+p.x+'%;top:'+p.y+'%;transform:rotate('+p.turn+'deg) scale('+p.size+')':'display:none';
};
export const charmIcon=i=>'<svg class="pet-trinket" viewBox="'+(CHARMS[i-1].view||(CHARMS[i-1].on==='head'?'-48 -74 96 96':'-48 -36 96 96'))+'" aria-hidden="true">'+CHARMS[i-1].art+'</svg>';
// look: [paper, pattern, charm or 0, name tag]. mini: a tiny one that never asks for the real picture.
export function petFigure(id,look,{pose='idle',name='',extra='',still=false,mini=false}={}){
 const full=keyOf(id,look),one=still&&!ready.has(full),key=one?full+'-one':full,url=mini?'':prepare(id,look,key,one),charm=look[2];if(!url)sketch(id,[...look],full);
 return '<span class="creature pet '+(url?'on ':'')+(one&&!(url&&!url.startsWith('blob:'))?'one ':'')+extra+'" data-pet="'+id+'" data-key="'+key+'" data-pose="'+pose+'"'+(!url&&small.get(full)?' style="--small:url(&quot;'+small.get(full)+'&quot;)"':'')+' role="img" aria-label="'+name+'"><i'+(url?' style="background-image:url(&quot;'+url+'&quot;)"':'')+'>'+
  (charm?'<svg class="pet-charm" data-charm="'+charm+'" viewBox="-50 -50 100 100" style="'+place(id,charm,pose)+'" aria-hidden="true">'+CHARMS[charm-1].art+'</svg>':'')+'</i></span>';
}
export function setPose(el,pose){
 if(!el||!PET_POSES.includes(pose))return;
 el.dataset.pose=pose;const c=el.querySelector('.pet-charm');
 if(c)c.style.cssText=place(el.dataset.pet,+c.dataset.charm,pose);
}
