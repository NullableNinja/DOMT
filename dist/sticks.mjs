// The paper theater: what is alive comes up on a stick, what is a sign hangs on a string.
// Markup and motion only. Nothing here reads or changes a board or a save, nothing waits for it, and it never
// catches a tap. Only transform, rotate, translate, scale and opacity move, and nothing moves at rest.
// Every function takes `moving`: false (calm mode) leaves a plain fade.
// (theater.mjs is something else: the pop-up sample book.)

/* ---- Skipping ---- */
// Everything that plays for one element. Any tap or key puts all of it at its end at once.
const playing=new Set();
const skipAll=()=>{for(const a of [...playing])try{a.finish()}catch{a.cancel()}playing.clear()};
let listening=false;
function play(el,frames,options){
 if(!el?.animate)return null;
 if(!listening){listening=true;for(const t of ['pointerdown','keydown'])addEventListener(t,skipAll,{capture:true,passive:true})}
 const a=el.animate(frames,{fill:'backwards',...options});playing.add(a);
 const end=()=>playing.delete(a);a.finished.then(end,end);return a;
}
const fade=(el,at=0)=>play(el,[{opacity:0},{opacity:1}],{duration:180,delay:at});

/* ---- On a stick ---- */
// `art` is any figure of the game. The back is the same outline in plain cardboard, with a pencil mark and the
// tape that holds the stick. Size: --sg, the width of the figure.
const MARK='<svg class="sg-mark" viewBox="0 0 100 100" aria-hidden="true"><path d="M39 53h22v9H39zM39 70h22v9H39z" fill="#fff2d4" opacity=".85"/><path d="M27 42q3 7 6 9 5-13 13-20M62 37q9-4 13 1M63 43q7-3 11 0" fill="none" stroke="#4d463f" stroke-width="2.2" stroke-linecap="round"/></svg>';
export const stick=(art,{kind='pencil',cls=''}={})=>'<div class="sg-pup'+(cls?' '+cls:'')+'" aria-hidden="true"><div class="sg-tilt"><div class="sg-back">'+art+MARK+'</div><i class="sg-stick '+kind+'"></i><div class="sg-front">'+art+'</div></div></div>';
// Turns to its back and round again. Front and back change places while the cut-out is seen from its edge.
const turned=(pup,at,ms)=>{
 const front=pup.querySelector('.sg-front'),back=pup.querySelector('.sg-back'),o={duration:ms,delay:at};
 play(front,[{scale:'1 1',opacity:1,easing:'ease-in'},{scale:'.04 1',opacity:1,offset:.25},{scale:'.04 1',opacity:0,offset:.251},{scale:'.04 1',opacity:0,offset:.749},{scale:'.04 1',opacity:1,offset:.75,easing:'ease-out'},{scale:'1 1',opacity:1}],o);
 play(back,[{scale:'.04 1',opacity:0},{scale:'.04 1',opacity:0,offset:.25},{scale:'.04 1',opacity:1,offset:.251,easing:'ease-out'},{scale:'1 1',opacity:1,offset:.5,easing:'ease-in'},{scale:'.04 1',opacity:1,offset:.749},{scale:'.04 1',opacity:0,offset:.75},{scale:'.04 1',opacity:0}],o);
};
const ACTS={
 // Up with a jump, two nods to the sides, once round.
 cheer:{rise:[[1,0],[-.11,.5],[.04,.74],[0,1]],ms:430,tilt:[0,-9,8,-5,3,0],sway:880,turn:470},
 // Up and there.
 up:{rise:[[1,0],[-.05,.7],[0,1]],ms:360,tilt:[0,-4,3,0],sway:520},
 // A look over the edge first, then all the way.
 peep:{rise:[[1,0],[.6,.3],[.6,.55],[-.03,.86],[0,1]],ms:900,tilt:[0,5,-3,0],sway:760}
};
// Comes up from behind whatever stands in front of it. Gives back how long it takes.
export function onStick(pup,{act='up',at=0,moving=true}={}){
 if(!pup)return 0;
 if(!moving){fade(pup,0);return 180}
 const a=ACTS[act]||ACTS.up,tilt=pup.querySelector('.sg-tilt'),down=v=>'0 calc((var(--sg) + var(--sg-foot,70px))*'+v+')';
 play(pup,a.rise.map(([v,offset])=>({translate:down(v),offset,easing:'cubic-bezier(.3,.1,.4,1)'})),{duration:a.ms,delay:at});
 play(tilt,a.tilt.map(v=>({rotate:v+'deg',easing:'ease-in-out'})),{duration:a.sway,delay:at+a.ms*.6});
 if(a.turn)turned(pup,at+a.ms+a.sway*.62,a.turn);
 return at+a.ms+Math.max(a.sway*.4,a.turn?a.sway*.62+a.turn:0);
}
// Dips out. The element is gone afterwards.
export function offStick(pup,{moving=true}={}){
 const end=()=>pup.remove();if(!moving||!pup.animate){end();return}
 play(pup,[{translate:'0 0'},{translate:'0 -7%',offset:.3},{translate:'0 calc(var(--sg) + var(--sg-foot,70px))'}],{duration:240,easing:'ease-in',fill:'both'})?.finished.then(end,end);
}

/* ---- On a string ---- */
// One pendulum, at most 3 degrees for a card. `el` turns round its transform-origin, which is where it is tied.
export const swing=(el,{at=0,deg=3,ms=600,moving=true}={})=>{if(moving)play(el,[deg,-deg*.62,deg*.34,-deg*.14,0].map((v,i)=>({rotate:v+'deg',offset:i/4,easing:'ease-in-out'})),{duration:ms,delay:at})};

/* ---- The sheet of a level that is over: its upper edge is the front of the stage ---- */
// What is true for this win, in a few words. `losses` are those before it, `row` the wins one after the other.
export function winCall({first,losses=0,row=0,spare=0,bought=0,best=false,replay=false}={}){
 if(replay)return best?'Better than last time!':'Still got it!';
 if(losses)return 'You found the way!';
 if(spare>=5)return 'With '+spare+' moves to spare!';
 // Two wins one after the other: this level was neither lost nor started again.
 if(first&&row>1&&!bought)return 'First try!';
 if(spare>1)return 'With '+spare+' moves to spare!';
 return spare===1?'With a move to spare!':'Just made it!';
}
const LEAST=70,MOST=176;
const TWINE=d=>'<path d="'+d+'" stroke="#1d1220" stroke-width="5"/><path d="'+d+'" stroke="#e9d3a4" stroke-width="2.6"/><path d="'+d+'" stroke="#d7434c" stroke-width="2.6" stroke-dasharray="3 6" stroke-linecap="butt"/>';
// The twine from side to side, tied round the pencil, and where the stars hang from it.
function garland(stage,end,wide){
 const low=wideScreen(),knot=low?-48:-62,side=low?-64:-90,mid=wide/2,sag=8,y=x=>{const t=x<mid?x/mid:(wide-x)/mid;return side+(knot-side)*t+sag*4*t*(1-t)};
 const half=(a,b)=>'M'+a+' '+side+'Q'+(a+b)/2+' '+((side+knot)/2+sag*2)+' '+b+' '+knot;
 stage.querySelector('.sg-twine').innerHTML='<svg width="'+wide+'" height="100" viewBox="0 -100 '+wide+' 100" fill="none" stroke-linecap="round">'+TWINE(half(-2,mid))+TWINE(half(wide+2,mid))+'<path d="M'+(mid-3)+' '+knot+'q-13 3-11 13M'+(mid+3)+' '+knot+'q12 2 12 11" stroke="#1d1220" stroke-width="4.6"/><path d="M'+(mid-3)+' '+knot+'q-13 3-11 13M'+(mid+3)+' '+knot+'q12 2 12 11" stroke="#e9d3a4" stroke-width="2.3"/><ellipse cx="'+mid+'" cy="'+knot+'" rx="9" ry="5.5" fill="#e9d3a4" stroke="#1d1220" stroke-width="1.5"/></svg>';
 const row=end.querySelector('.dk-stars');
 for(const star of row.children){
  const x=row.offsetLeft+star.offsetLeft+star.offsetWidth/2,top=row.offsetTop+star.offsetTop+(star.matches('.s2')?LOW:HIGH)+star.offsetWidth*.03;
  let line=star.querySelector('.sg-line');if(!line){line=document.createElement('i');line.className='sg-line';star.prepend(line)}
  const long=Math.max(6,top-y(x)+star.offsetWidth*.06);line.style.height=long+'px';star.style.transformOrigin='50% '+-(long-star.offsetWidth*.09).toFixed(1)+'px';
 }
}
// How far the stars stand from where desk.css puts them: the middle one hangs lowest.
const LOW=-6,HIGH=-6;
// A phone held sideways: little room above the sheet. As in desk.css.
const wideScreen=()=>innerHeight<=520&&innerWidth>=innerHeight;
function mount(root,cls,inside){
 const end=root.querySelector('.dk-end'),box=end?.parentElement;if(!end||box.querySelector('.sg-stage'))return null;
 const stage=document.createElement('div');stage.className='sg-stage '+cls;stage.setAttribute('aria-hidden','true');stage.innerHTML=inside;box.prepend(stage);
 // No room above the sheet, no stage: then everything is as it was before.
 const lay=()=>{
  if(!stage.isConnected){removeEventListener('resize',later);return false}
  stage.hidden=false;end.classList.add('sg-on');
  // Where the sheet comes to rest. It may still be on its way up, which offsetTop does not see.
  const room=box.offsetTop+end.offsetTop,foot=cls==='win'?wideScreen()?58:78:0,size=Math.min(MOST,Math.floor(room-foot-(wideScreen()?3:8)));
  const fits=size>=LEAST;stage.hidden=!fits;end.classList.toggle('sg-on',fits);if(!fits)return false;
  stage.style.cssText='top:'+end.offsetTop+'px;left:'+end.offsetLeft+'px;width:'+end.offsetWidth+'px;--sg:'+size+'px;--sg-foot:'+foot+'px';
  if(cls==='win')garland(stage,end,end.offsetWidth);
  return true;
 },later=()=>requestAnimationFrame(lay);
 addEventListener('resize',later);
 return {stage,end,fits:lay()};
}
// The coworker celebrates, the stars hang on the twine. `own`: the figure beside the words is the same one, so it
// gives up its place there.
export function stageWin(root,{art,say='',own=true,fresh=true,moving=true}){
 if(own)root.querySelector('.dk-end')?.classList.add('sg-own');
 const m=mount(root,'win',stick(art)+'<div class="sg-twine"></div>'+(say?'<b class="sg-say">'+say+'</b>':''));if(!m)return 0;
 if(!m.fits||!fresh)return 0;
 const {stage,end}=m,pup=stage.querySelector('.sg-pup'),words=stage.querySelector('.sg-say');
 if(!moving){fade(stage);return 180}
 play(stage.querySelector('.sg-twine'),[{opacity:0,translate:'0 -26px'},{opacity:1,translate:'0 0'}],{duration:260,delay:120,easing:'ease-out'});
 [...end.querySelectorAll('.dk-star')].forEach((x,k)=>swing(x,{at:500+k*230,deg:k===1?-7:7,ms:760}));
 if(words)play(words,[{opacity:0,scale:.5,rotate:'-12deg'},{opacity:1,scale:1.08,offset:.6},{opacity:1,scale:1,rotate:'0deg'}],{duration:260,delay:620,easing:'ease-out'});
 return onStick(pup,{act:'cheer',at:200});
}
// After a loss the same coworker looks over the edge. Kind, and quiet.
export function stageLoss(root,{art,fresh=true,moving=true}){
 root.querySelector('.dk-end')?.classList.add('sg-own');
 const m=mount(root,'loss',stick(art));if(!m)return 0;
 return m.fits&&fresh?onStick(m.stage.querySelector('.sg-pup'),{act:'peep',at:260,moving}):0;
}
