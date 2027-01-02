// node tools/build-pet-art.mjs   (needs ImageMagick) then node make-worker.mjs
// Turns each pet's 1536 x 1024 sheet into game files: dist/pet-<key>.webp, its colour parts in
// dist/pet-<key>-parts.webp, small ones of all pets in dist/petlets*.webp, and dist/pet-sheets.mjs.
// A drawing goes in as art-source/pets/<key>.png, and its key in KEYS below.
// Optional helpers beside it: <key>-parts.png (red body, green second colour) if the parts
// were painted by hand, and <key>.json with {"main":"#..","second":"#..","keep":["#.."],"pins":[...]}.
// <key>.json may also hold, per pose and as [x, y, rx, ry]: "cheeks" with a "blush" colour, where pink is
// rubbed into the paper, and "bare", where the second colour's hue is a tongue or painted cheek to
// leave alone. "solid" turns on crease filling for a yellow or orange body and marks its beak. "patch":"second" puts the pattern on the second colour, such as a pale belly.
// "off" marks props that share a colour, "area" limits the body to one place, "dark" finds a grey second
// colour, "belly" limits the second, "lean" above 1 helps very pale papers, "floor" says how dark each part may get, and "patch":"prop" puts the pattern on a prop.
// Without them the two colours are found here, and hats and patches use pins guessed from the outline.
// Each pin is in percent of its cell. Look at the result before shipping it: --look writes a picture.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync,readFileSync,writeFileSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {findParts,findHues} from './pet-parts.mjs';
import {recolour,light,PAPERS,PATTERNS} from '../dist/recolour.mjs';
const at=p=>fileURLToPath(new URL('../'+p,import.meta.url)),KEYS=['crumple','snippet','tack','inkling','greg','quire','glimmer','tome','mochi','vellum','thunderclip','ninethirty'],W=1152,H=768;
let im='magick';try{execFileSync(im,['-version'],{stdio:'ignore'})}catch{im='convert'}
const run=(a,o={})=>execFileSync(im,a,{maxBuffer:1e8,...o});
const pixels=f=>new Uint8ClampedArray(run([f,'-resize',W+'x'+H+'!','-depth','8','rgba:-']));
const write=(px,f,...more)=>run(['-size',W+'x'+H,'-depth','8','rgba:-',...more,f],{input:Buffer.from(px.buffer)});
function check(file){
 const [w,h,alpha]=run([file,'-format','%w %h %[channels]','info:']).toString().split(' ');
 if(w!=='1536'||h!=='1024'||!/a/.test(alpha))throw new Error(file+' must be a transparent 1536 x 1024 sheet');
}
// Where a hat, a scarf and the pattern would sit, from nothing but the outline.
function guess(px){
 return Array.from({length:6},(_,i)=>{
  const ox=i%3*384,oy=i<3?0:384;let top=384,low=0;const rows=[];
  for(let y=0;y<384;y++){let a=-1,b=-1;for(let x=0;x<384;x++)if(px[((oy+y)*W+ox+x)*4+3]>128){if(a<0)a=x;b=x}rows.push([a,b]);if(a>=0){top=Math.min(top,y);low=y}}
  const tall=low-top,mid=f=>{const [a,b]=rows[Math.round(top+tall*f)];return [(a+b)/2/3.84,(b-a)/3.84]},r=n=>+n.toFixed(1),at=f=>({x:r(mid(f)[0]),y:r((top+tall*f)/3.84),turn:0});
  return {patch:{...at(.78),rx:r(Math.min(15,mid(.78)[1]*.28)),ry:9},head:{...at(.1),size:1},neck:{...at(.6),size:1}};
 });
}
// --only mochi,tome builds just those and keeps the rest of dist/pet-sheets.mjs as it is.
const only=process.argv.indexOf('--only'),pick=only>0?process.argv[only+1].split(','):KEYS;
const sheets={};
if(only>0)Object.assign(sheets,(await import('../dist/pet-sheets.mjs')).SHEETS);
for(const key of pick){
 const name='art-source/pets/'+key,src=at(name+'.png');
 check(src);const px=pixels(src),own=existsSync(at(name+'.json'))?JSON.parse(readFileSync(at(name+'.json'))):{},info=Array.isArray(own)?{pins:own}:own;
 const parts=existsSync(at(name+'-parts.png'))?pixels(at(name+'-parts.png')):findParts(px,W,H,info);
 // Where nothing is drawn, carry the nearest part outward so soft edges do not pick up a dark line.
 const level=k=>{let a=0,n=0;for(let i=0;i<px.length;i+=4)if(parts[i+k]>200&&px[i+3]>250){a+=light(px[i],px[i+1],px[i+2]);n++}if(n<4000)throw new Error(key+': the '+(k?'second':'main')+' colour was not found. Name it in '+name+'.json');return +(a/n).toFixed(1)};
 sheets[key]={main:level(0),second:level(1),pins:info.pins||guess(px),...(info.blush&&{blush:info.blush}),...(info.patch&&{patch:info.patch})};
 run([src,'-resize',W+'x'+H+'!','-strip','-define','webp:method=6','-define','webp:alpha-quality=92','-quality','84',at('dist/pet-'+key+'.webp')]);
 write(parts,at('dist/pet-'+key+'-parts.webp'),'-alpha','off','-resize','576x384!','-strip','-define','webp:lossless=true','-define','webp:method=6');
 // The label in the address changes with the picture, so a phone fetches a redrawn pet once.
 sheets[key].v=createHash('sha256').update(readFileSync(at('dist/pet-'+key+'.webp'))).update(readFileSync(at('dist/pet-'+key+'-parts.webp'))).digest('hex').slice(0,8);
 console.log(key+' · '+[key,key+'-parts'].map(f=>Math.round(statSync(at('dist/pet-'+f+'.webp')).size/1024)+' KB').join(' + ')+(info.main||info.pins?'':' · colours found: '+findHues(px).map(c=>c.map(v=>v.toFixed(2))).join(' and ')));
 const look=process.argv.indexOf('--look');
 if(look>0)PAPERS.forEach((p,i)=>write(recolour(px,parts,W,H,sheets[key],i,i%PATTERNS.length),process.argv[look+1]+'/'+key+'-'+p.name.replace(' ','-')+'.png'));
}
const inOrder=Object.fromEntries(KEYS.filter(k=>sheets[k]).map(k=>[k,sheets[k]]));
writeFileSync(at('dist/pet-sheets.mjs'),'// Generated by tools/build-pet-art.mjs. Brightness of each part, and where things sit in each pose.\nexport const SHEETS='+JSON.stringify(inOrder)+';\n');
// Every first pose at 80 pixels, side by side in the order above, and their parts. Two small files
// that come with the game: they hold each pet's place while the real picture is on its way.
const strip=(part,...more)=>run([...Object.keys(inOrder).flatMap(k=>{const f=at('dist/pet-'+k+part+'.webp');return ['(',f,'-resize',W+'x'+H+'!','-crop','384x384+0+0','+repage','-resize','80x80',')']}),'+append','-strip','-define','webp:method=6',...more,at('dist/petlets'+part+'.webp')]);
strip('','-define','webp:alpha-quality=60','-quality','60');strip('-parts','-alpha','off','-define','webp:lossless=true');
