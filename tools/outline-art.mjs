// node tools/outline-art.mjs   (needs Playwright and ImageMagick)
// Cuts the six pieces out of art-source/reference-pieces.webp and the two parcels out of
// art-source/obstacles.png, draws the dark line from dist/outline.mjs around each, and writes
// them to one sheet, dist/board-pieces.webp. The source pictures are only read.
// The cutting lines are the --ref-cut shapes in dist/reference-pieces.css.
//
// The sheet is four across and two down. Each square holds the piece with a margin of
// 5 percent on every side, so the line is never cut off. CSS shows it at inset:-5%.
import {execFileSync,execSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {mkdtempSync,readFileSync,rmSync,statSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {INK,LINE} from '../dist/outline.mjs';
const need=createRequire(import.meta.url);let pw;
try{pw=need('playwright')}catch{pw=need(execSync('npm root -g').toString().trim()+'/playwright')}
const root=new URL('../',import.meta.url),file=p=>fileURLToPath(new URL(p,root));
const SIZE=224;
const css=readFileSync(file('dist/reference-pieces.css'),'utf8');
const cut=c=>{
 const rule=css.match(new RegExp('\\.gem\\.c'+c+'[^{]*\\{[^}]*--ref-cut:\\s*polygon\\(evenodd,([^)]*)\\)'));
 if(!rule)throw new Error('No --ref-cut for piece '+c);
 return rule[1].split(',').map(p=>p.trim().split(/\s+/).map(parseFloat));
};
// A cut that comes back to the same point has made a loop. Each loop is its own sheet.
export function loops(points){
 const out=[],walk=[];
 for(const p of points){
  const k=walk.findIndex(q=>q[0]===p[0]&&q[1]===p[1]);
  if(k>=0){const loop=walk.splice(k);if(loop.length>2)out.push(loop)}
  walk.push(p);
 }
 if(walk.length>2)out.push(walk);
 return out;
}
const sheet='art-source/reference-pieces.webp',boxes='art-source/obstacles.png';
const items=[
 {from:sheet,x:56,y:201,s:240,cut:cut(0)},{from:sheet,x:333,y:207,s:232,cut:cut(1)},
 {from:sheet,x:1128,y:208,s:233,cut:cut(2)},{from:sheet,x:594,y:213,s:232,cut:cut(3)},
 // The moon was nearly as dark as its square. A paper tint lifts it.
 {from:sheet,x:1396,y:208,s:232,cut:cut(4),tint:'#ffffff3d'},{from:sheet,x:844,y:203,s:242,cut:cut(5)},
 {from:boxes,col:0,row:1},{from:boxes,col:3,row:2}
].map(x=>x.cut?{...x,cut:loops(x.cut)}:x);

async function paint({items,pics,SIZE,INK,LINE,TRIM}){
 const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
 const art={};for(const k in pics)art[k]=await load(pics[k]);
 const out=document.createElement('canvas');out.width=SIZE*4;out.height=SIZE*2;const all=out.getContext('2d');
 const S=3,W=SIZE*S,u=W/110;
 items.forEach((x,k)=>{
  const c=document.createElement('canvas');c.width=c.height=W;const g=c.getContext('2d');g.imageSmoothingQuality='high';
  if(x.cut){
   g.translate(5*u,5*u);
   const way=new Path2D();for(const l of x.cut){l.forEach(([a,b],i)=>i?way.lineTo(a*u,b*u):way.moveTo(a*u,b*u));way.closePath()}
   g.lineJoin='round';g.strokeStyle=g.fillStyle=INK;g.lineWidth=2*LINE*u;g.stroke(way);g.fill(way);
   g.save();g.clip(way);g.drawImage(art[x.from],x.x,x.y,x.s,x.s,0,0,100*u,100*u);
   if(x.tint){g.fillStyle=x.tint;g.fillRect(0,0,100*u,100*u)}g.restore();
   // A hair of ink over the cut hides any of the old card left along it.
   g.lineWidth=1.1*u;g.stroke(way);
  }else{
   // Painted parcels have a soft shadow. Keep the card, drop the shadow, then grow an edge from it.
   const pic=art[x.from],cw=pic.width/4,ch=pic.height/3,m=document.createElement('canvas');m.width=m.height=W;const h=m.getContext('2d');h.imageSmoothingQuality='high';
   h.drawImage(pic,x.col*cw,x.row*ch,cw,ch,5*u,5*u,100*u,100*u);
   const d=h.getImageData(0,0,W,W),p=d.data;let x0=W,x1=0,y0=W,y1=0;
   for(let i=3;i<p.length;i+=4){const a=Math.max(0,Math.min(1,(p[i]/255-.8)/.16));p[i]=a*255;if(a>.5){const q=(i-3)/4,X=q%W,Y=q/W|0;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}}
   h.putImageData(d,0,0);
   // The parcels were cut with a pale border. Trim it, or it would show inside the line.
   const whole=document.createElement('canvas');whole.width=whole.height=W;whole.getContext('2d').drawImage(m,0,0);
   h.globalCompositeOperation='destination-in';for(let a=0;a<36;a++)h.drawImage(whole,TRIM*u*Math.cos(a*Math.PI/18),TRIM*u*Math.sin(a*Math.PI/18));
   x0+=TRIM*u;x1-=TRIM*u;y0+=TRIM*u;y1-=TRIM*u;
   const ink=document.createElement('canvas');ink.width=ink.height=W;const n=ink.getContext('2d');n.drawImage(m,0,0);n.globalCompositeOperation='source-in';n.fillStyle=INK;n.fillRect(0,0,W,W);
   // Centre it, and fill the square like the pieces do.
   const fit=92*u/Math.max(x1-x0,y1-y0);
   g.translate(W/2,W/2);g.scale(fit,fit);g.translate(-(x0+x1)/2,-(y0+y1)/2);
   const r=LINE*u/fit;for(let a=0;a<72;a++)g.drawImage(ink,r*Math.cos(a*Math.PI/36),r*Math.sin(a*Math.PI/36));
   g.drawImage(m,0,0);
  }
  all.imageSmoothingQuality='high';all.drawImage(c,k%4*SIZE,(k>>2)*SIZE,SIZE,SIZE);
 });
 return out.toDataURL('image/png').split(',')[1];
}
const url=p=>'data:image/'+p.split('.').pop()+';base64,'+readFileSync(file(p)).toString('base64');
const browser=await pw.chromium.launch(),page=await browser.newPage();
const png=await page.evaluate(paint,{items,pics:{[sheet]:url(sheet),[boxes]:url(boxes)},SIZE,INK,LINE,TRIM:2.2});
await browser.close();
const dir=mkdtempSync(tmpdir()+'/outline-'),tmp=dir+'/sheet.png';writeFileSync(tmp,Buffer.from(png,'base64'));
let im='magick';try{execFileSync(im,['-version'],{stdio:'ignore'})}catch{im='convert'}
execFileSync(im,[tmp,'-strip','-quality','88','-define','webp:method=6','-define','webp:alpha-quality=95',file('dist/board-pieces.webp')]);
rmSync(dir,{recursive:true});
console.log('dist/board-pieces.webp',Math.round(statSync(file('dist/board-pieces.webp')).size/1024)+' KB, line '+LINE+' of 100, '+INK);
