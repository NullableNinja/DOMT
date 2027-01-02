// One picture per fold and the small boards that act each fold out. Pure markup and frames.
import {gem} from './art.mjs';

const line='#2e1d2f',cream='#fff2d4',shade='#e3c993',gold='#ffc531',red='#e0453c',teal='#5fe3d4';
const pic=body=>'<svg class="fo-icon" viewBox="0 0 48 48" aria-hidden="true"><g stroke="'+line+'" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">'+body+'</g></svg>';
const arrow=(d,c)=>'<path d="'+d+'" fill="none" stroke="'+line+'" stroke-width="6.4"/><path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="3.4"/>';
const star=(x,y,r,c)=>'<path d="'+Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,q=i%2?r*.42:r;return (i?'L':'M')+(x+q*Math.sin(a)).toFixed(1)+' '+(y-q*Math.cos(a)).toFixed(1)}).join('')+'z" fill="'+c+'"/>';
export const FOLD_ICON={
 // Two pages trade places across the spine.
 book:pic('<path d="M2 22l22 5v19L2 41z" fill="'+cream+'"/><path d="M46 22l-22 5v19l22-5z" fill="'+shade+'"/>'+arrow('M9 17C14 2 34 2 39 15M31 13l8.500 3 3-8.500',teal)),
 // One strip ripped out of the sheet.
 tear:pic('<path d="M3 4h13l-3 7 4 7-4 7 4 7-3 7H3z" fill="'+cream+'"/><path d="M45 4H32l3 7-4 7 4 7-4 7 3 7h11z" fill="'+shade+'"/><path d="M19 12h10l3 7-4 7 4 7-4 7 2 6H18l2-6-4-7 4-7-4-7z" fill="'+red+'"/>'),
 // Pleats pushed together from both sides.
 accordion:pic('<path d="M11 6l6.500 5v32L11 38z" fill="'+cream+'"/><path d="M17.500 11L24 6v32l-6.500 5z" fill="'+shade+'"/><path d="M24 6l6.500 5v32L24 38z" fill="'+cream+'"/><path d="M30.500 11L37 6v32l-6.500 5z" fill="'+shade+'"/><path d="M1 16l8 8.500-8 8.500zM47 16l-8 8.500 8 8.500z" fill="'+gold+'"/>'),
 // Two far corners folded into one burst.
 fusion:pic('<path d="M3 3h17L3 20z" fill="'+red+'"/><path d="M45 45H28l17-17z" fill="'+teal+'"/>'+star(24,24,15,gold)),
 // The same star on both sides of the crease.
 copy:pic('<path d="M3 9h19v31H3z" fill="'+cream+'"/><path d="M26 9h19v31H26z" fill="#b9cdf0"/>'+star(12.5,24.500,8,red)+star(35.5,24.500,8,red))
};

/* ---- The small boards ---- */
// Every board is replayed on the real engine in folds-test.mjs: same pieces, same result.
// `gone` is what the fold clears. `then` is a match that the fold sets up.
const _=null;
export const DEMOS={
 book:{cols:6,rows:3,tiles:[2,0,3,4,1,2, 3,1,4,2,0,3, 4,0,2,3,1,4],a:7,b:10,gone:[1,7,13,4,10,16],fresh:[4,2,3,3,4,2],spine:true},
 tear:{cols:5,rows:4,tiles:[0,3,2,1,4, 2,4,0,3,1, 1,0,4,2,3, 3,2,1,4,0],a:2,b:2,gone:[2,7,12,17],fresh:[3,1,0,2]},
 accordion:{cols:6,rows:3,tiles:[2,4,3,0,1,2, 3,0,1,4,0,0, 4,2,3,2,4,1],a:6,b:6,gone:[8,9],after:[2,4,3,0,1,2, 1,3,0,0,0,4, 4,2,3,2,4,1],then:[8,9,10],fresh:[1,4,2]},
 fusion:{cols:5,rows:4,tiles:[2,0,3,1,4, 0,3,2,4,1, 1,4,0,2,3, 3,2,4,0,1],powers:{5:'row',13:'col'},a:5,b:13,gone:[5,10,11,12,13,14,3,8,18],fresh:[4,2,0,3,1,2,4,3,0]},
 copy:{cols:6,rows:3,tiles:[2,0,3,4,1,2, 3,4,1,2,0,3, 4,2,0,3,1,4],powers:{7:'row'},a:7,b:10,gone:[],spine:true}
};
const at=(d,i)=>[i%d.cols,Math.floor(i/d.cols)];
const cells=(d,tiles,{powers=d.powers||{},hit=[],lit=[],from={},fly={},fresh=[],out='',blast=[]}={})=>tiles.map((c,i)=>{
 const [x,y]=from[i]||fly[i]||[0,0];
 const cls=['dk-mini',lit.includes(i)?'fo-lit':'',hit.includes(i)?(out||'clearing'):'',from[i]?'fo-from':'',fly[i]?'fo-fly':'',fresh.includes(i)?'fresh':'',blast.includes(i)?'fo-blast':''].filter(Boolean).join(' ');
 return '<span class="'+cls+'" style="--i:'+i+';--y:'+at(d,i)[1]+(from[i]||fly[i]?';--fx:'+x+';--fy:'+y:'')+'">'+(c===null?'':'<span class="piece">'+gem(c,powers[i])+'</span>')+'</span>';
}).join('');
const swapIn=(d,t,list,to)=>{const u=[...t];list.forEach((i,k)=>{u[i]=to[k]});return u};
// What to show, how long, and where the finger goes. `act` names the paper effect on top.
export function foldFrames(id){
 const d=DEMOS[id],t=d.tiles,[ax,ay]=at(d,d.a),[bx,by]=at(d,d.b),out=[];
 const add=(ms,html,x={})=>out.push({ms,html,...x});
 const end=(tiles,x)=>add(1300,cells(d,tiles,x),{last:true});
 if(id==='book'){
  const u=[...t];[u[d.a],u[d.b]]=[u[d.b],u[d.a]];
  add(850,cells(d,t,{lit:[d.a,d.b]}),{hand:[ax,ay,bx,by],act:'pair'});
  add(560,cells(d,u,{lit:[d.a,d.b],from:{[d.a]:[bx-ax,0],[d.b]:[ax-bx,0]}}),{act:'leaf'});
  add(360,cells(d,u,{hit:d.gone}));
  end(swapIn(d,u,d.gone,d.fresh),{fresh:d.gone});
 }else if(id==='tear'){
  add(850,cells(d,t,{lit:d.gone}),{hand:[ax,0,ax,d.rows-1],act:'column'});
  add(560,cells(d,t,{hit:d.gone,out:'fo-rip'}),{act:'rip'});
  add(300,cells(d,swapIn(d,t,d.gone,d.gone.map(()=>_))));
  end(swapIn(d,t,d.gone,d.fresh),{fresh:d.gone});
 }else if(id==='accordion'){
  const row=[6,7,8,9,10,11];
  add(850,cells(d,t,{lit:row}),{act:'row'});
  add(420,cells(d,t,{lit:row,hit:d.gone,out:'fo-crush'}),{act:'squeeze'});
  add(420,cells(d,d.after,{lit:row,from:{7:[-1,0],8:[-1,0],9:[1,0],10:[1,0]},fresh:[6,11]}));
  add(360,cells(d,d.after,{hit:d.then}));
  end(swapIn(d,d.after,d.then,d.fresh),{fresh:d.then});
 }else if(id==='fusion'){
  add(850,cells(d,t,{lit:[d.a,d.b]}),{hand:[ax,ay,bx,by],act:'join'});
  add(430,cells(d,t,{lit:[d.b],fly:{[d.a]:[bx-ax,by-ay]}}),{act:'join'});
  add(480,cells(d,t,{hit:d.gone,blast:d.gone}),{act:'burst'});
  end(swapIn(d,t,d.gone,d.fresh),{powers:{},fresh:d.gone});
 }else{
  const both={...d.powers,[d.b]:d.powers[d.a]};
  add(850,cells(d,t,{lit:[d.a,d.b]}),{hand:[ax,ay,bx,by],act:'pair'});
  add(560,cells(d,t,{lit:[d.a,d.b],powers:both,from:{[d.b]:[ax-bx,0]}}),{act:'leaf'});
  end(t,{powers:both,lit:[d.a,d.b]});
 }
 return out;
}
const SAY={book:['pair'],copy:['pair'],tear:['column'],accordion:['row'],fusion:['join']};
// The line down the middle, the column, the row or the thread between two powers.
function guide(id){
 const d=DEMOS[id],[ax,ay]=at(d,d.a),[bx,by]=at(d,d.b),w=d.cols*10,h=d.rows*10,mid=n=>n*10+5;
 const body=id==='tear'?'<path class="fo-band" d="M'+ax*10+' 0h10v'+h+'h-10z"/>':
  id==='accordion'?'<path class="fo-band" d="M0 10h'+w+'v10H0z"/><path class="fo-push" d="M2 12.500l4 2.500-4 2.500zM'+(w-2)+' 12.500l-4 2.500 4 2.500z"/>':
  id==='fusion'?'<path class="fo-thread" d="M'+mid(ax)+' '+mid(ay)+'L'+mid(bx)+' '+mid(by)+'"/>':
  '<path class="fo-arc" d="M'+mid(ax)+' '+(mid(ay)-4)+'Q'+w/2+' '+(mid(ay)-15)+' '+mid(bx)+' '+(mid(by)-4)+'"/>';
 return '<svg class="fo-marks" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none">'+body+'</svg>'+(d.spine?'<i class="fo-spine"></i><i class="fo-leaf"></i>':'');
}
const grid=(id,html,act='')=>{const d=DEMOS[id];return '<span class="fo-stage" style="--cols:'+d.cols+';--rows:'+d.rows+'" data-act="'+act+'"><span class="dk-mini-board">'+html+'</span><span class="fo-over">'+guide(id)+'<i class="fo-hand"></i></span></span>'};
export const foldDemo=id=>'<div class="fo-demo" data-fold="'+id+'" aria-hidden="true">'+grid(id,foldFrames(id)[0].html,SAY[id][0])+'</div>';
// Loops until the card closes. With motion off it shows before and after, side by side.
export function playFoldDemo(root,motion){
 const box=root?.querySelector('.fo-demo'),id=box?.dataset.fold;if(!id)return;
 const frames=foldFrames(id);
 if(!motion){box.classList.add('calm');box.innerHTML=grid(id,frames[0].html,SAY[id][0])+'<b class="fo-so">→</b>'+grid(id,frames.at(-1).html);return}
 const stage=box.querySelector('.fo-stage'),board=stage.querySelector('.dk-mini-board'),hand=stage.querySelector('.fo-hand');
 let i=0;
 const tick=()=>{
  if(!box.isConnected)return;
  const f=frames[i++%frames.length];
  board.innerHTML=f.html;stage.dataset.act=f.act||'';hand.className='fo-hand';
  if(f.hand){const [x,y,u,v]=f.hand;hand.style.cssText='--hx:'+x+';--hy:'+y+';--mx:'+(u-x)+';--my:'+(v-y);void hand.offsetWidth;hand.classList.add('on')}
  setTimeout(tick,f.ms);
 };
 tick();
}
