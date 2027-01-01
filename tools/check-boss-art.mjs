// Run with Node and ImageMagick from a checkout of the art branch.
// This reads only the checklist, the boss roster and the exported PNG masters.
import {readFileSync, readdirSync} from 'node:fs';
import {basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {BOSSES} from '../dist/office.mjs';
const root=new URL('../',import.meta.url);
const sheetDir=new URL('art-source/',root);
const agenda=readFileSync(new URL('docs/boss-art-agenda.md',root),'utf8');
const required=new Set(BOSSES.map(b=>b.sprite));
const entries=agenda.split('\n').filter(line=>/^- \[[ xX]\]/.test(line));
const expected=new Set();
const seen=new Set();
let count=0, next;
let im='magick';
try { execFileSync(im,['-version']); } catch { im='convert'; }
const S=512, W=S*3, H=S*2;

function cell(alpha, index) {
  const offset=(index%3)*S+Math.floor(index/3)*S*W;
  const pixels=new Uint8Array(S*S), queue=new Uint32Array(S*S);
  let l=S, t=S, r=-1, b=-1, solidBottom=-1, opaque=0;
  for (let y=0;y<S;y++) for (let x=0;x<S;x++) {
    const a=alpha.readUInt16BE(2*(offset+y*W+x));
    if (!a) continue;
    pixels[y*S+x]=1;
    l=Math.min(l,x); t=Math.min(t,y); r=Math.max(r,x); b=y;
    if (a>=32768) {solidBottom=y; opaque++;}
  }
  if (!opaque) return {ok:false,line:'empty or entirely faint'};
  // Eight-neighbor flood fill. Each disconnected island of <=16 px is flagged for inspection.
  let specks=0, parts=0, main=0, first='';
  for (let i=0;i<pixels.length;i++) {
    if (!pixels[i]) continue;
    pixels[i]=0; queue[0]=i;
    let size=1;
    for (let j=0;j<size;j++) {
      const n=queue[j], x=n%S, y=(n-x)/S;
      for (let v=Math.max(0,y-1);v<=Math.min(S-1,y+1);v++)
        for (let u=Math.max(0,x-1);u<=Math.min(S-1,x+1);u++) {
          const k=v*S+u;
          if (pixels[k]) {pixels[k]=0; queue[size++]=k;}
        }
    }
    if (size<=16) {specks++; first ||= ' @'+(i%S)+','+Math.floor(i/S);}
    else {parts++; main=Math.max(main,size);}
  }
  const margins=[l,t,S-1-r,S-1-b];
  const ok=main>0 && Math.min(...margins)>=24 && Math.abs(b-471)<=1 && Math.abs(l-(S-1-r))<=2 && Math.abs(solidBottom-471)<=2 && !specks;
  return {ok,line:'LTRB='+margins.join('/')+' base='+b+' (50% '+solidBottom+') parts='+parts+' specks='+specks+first};
}
function check(path) {
  const png=readFileSync(path);
  if(png.toString('hex',0,8)!=='89504e470d0a1a0a' || png.toString('ascii',12,16)!=='IHDR')
    throw Error('Not a PNG');
  const w=png.readUInt32BE(16), h=png.readUInt32BE(20), color=png[25];
  if(w!==W||h!==H||color!==6)
    throw Error('Expected 1536x1024 RGBA PNG, received '+w+'x'+h+' color type '+color);
  const alpha=execFileSync(im,[path,'-alpha','extract','-depth','16','-endian','MSB','gray:-'],{maxBuffer:W*H*4});
  if(alpha.length!==2*W*H) throw Error('Unexpected image count or decoded size');
  const results=Array.from({length:6},(_,i)=>cell(alpha,i));
  const pass=results.every(x=>x.ok);
  console.log(basename(path)+' 1536x1024 RGBA'+png[24]+' '+(pass?'PASS':'CHECK'));
  results.forEach(({ok,line},i)=>console.log('  '+(i+1)+(ok?'  ':'! ')+line));
  if (!pass) process.exitCode=1;
}

for (const line of entries) {
  const row=line.match(/^- \[([ xX])\] \*\*(.+?)\*\* · ID (\d+) · .#test\/boss-(\d+)/);
  assert(row,'Could not read checklist entry '+line);
  const [,mark,name,rawId,level]=row, id=Number(rawId);
  assert(required.has(id)&&!seen.has(id),'Unexpected or repeated sprite '+id);
  assert.equal(Number(level),(BOSSES.findIndex(b=>b.sprite===id)+1)*10,name+' practice route');
  seen.add(id);
  const key=line.match(/boss-([a-z][a-z0-9-]*?)(?:\.png|`)/)?.[1];
  assert(key,'Missing file stem for '+name);
  if(mark===' '){
    next??=name;
    continue;
  }
  assert(!next,'Out-of-order entry before '+name);
  for(const suffix of ['','-portraits']){
    const file='boss-'+key+suffix+'.png';
    assert(line.includes('](../art-source/'+file+')'),'Missing link to '+file);
    assert(!expected.has(file),'Duplicate file '+file);
    expected.add(file);
    check(fileURLToPath(new URL(file,sheetDir)));
  }
  count++;
}
assert.deepEqual(seen,required,'Checklist must cover every distinct boss sprite');
const actual=new Set(readdirSync(sheetDir).filter(f=>/^boss-.*\.png$/i.test(f)));
assert.deepEqual(actual,expected,'Every published master must have a checked entry and matching pair');
if(!process.exitCode) console.log(count+'/'+required.size+' pairs passed. '+(next?'Next up is '+next+'.':'Roster complete.'));
