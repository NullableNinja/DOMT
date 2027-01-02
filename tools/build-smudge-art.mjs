// node tools/build-smudge-art.mjs   (needs ImageMagick) then node make-worker.mjs
// Turns a story character's 1536 x 1024 sheet of six poses into one small game file. These are
// part of the offline download, so only characters the game already shows belong in the list.
import {execFileSync} from 'node:child_process';
import {statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const at=p=>fileURLToPath(new URL('../'+p,import.meta.url)),CAST=['smudge'];
let im='magick';try{execFileSync(im,['-version'],{stdio:'ignore'})}catch{im='convert'}
for(const key of CAST){
 const src=at('art-source/story/'+key+'.png'),out=at('dist/'+key+'.webp');
 const [w,h,channels]=execFileSync(im,[src,'-format','%w %h %[channels]','info:']).toString().split(' ');
 if(w!=='1536'||h!=='1024'||!/a/.test(channels))throw new Error(key+' must be a transparent 1536 x 1024 sheet');
 execFileSync(im,[src,'-resize','768x','-strip','-define','webp:method=6','-define','webp:alpha-quality=90','-quality','78',out]);
 console.log(key+'.webp '+Math.round(statSync(out).size/1024)+' KB');
}
