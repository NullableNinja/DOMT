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
const MARK='<svg class="sg-mark" viewBox="0 0 100 100" aria-hidden="true"><path d="M32 84h36v8H32z" fill="#fff2d4" opacity=".85"/><path d="M27 42q3 7 6 9 5-13 13-20M62 37q9-4 13 1M63 43q7-3 11 0" fill="none" stroke="#4d463f" stroke-width="2.2" stroke-linecap="round"/></svg>';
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
 // A look over the edge first, then all the way, with the head to the side of the button.
 peep:{rise:[[1,0],[.6,.3],[.6,.55],[-.03,.86],[0,1]],ms:900,tilt:[0,4,-10,-6],sway:760}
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
const LEAST=56,MOST=150,AMPLE=184;
// The words stand beside the figure and need this much of the width, on both sides so that it stays in the middle.
const BESIDE=196;
const TWINE=d=>'<path d="'+d+'" stroke="#1d1220" stroke-width="5"/><path d="'+d+'" stroke="#e9d3a4" stroke-width="2.6"/><path d="'+d+'" stroke="#d7434c" stroke-width="2.6" stroke-dasharray="3 6" stroke-linecap="butt"/>';
// The twine from side to side, tied round the pencil, and where the stars hang from it.
function garland(stage,end,wide){
 const low=wideScreen(),knot=low?-48:-57,side=low?-64:-84,mid=wide/2,sag=8,y=x=>{const t=x<mid?x/mid:(wide-x)/mid;return side+(knot-side)*t+sag*4*t*(1-t)};
 const half=(a,b)=>'M'+a+' '+side+'Q'+(a+b)/2+' '+((side+knot)/2+sag*2)+' '+b+' '+knot;
 stage.querySelector('.sg-twine').innerHTML='<svg width="'+wide+'" height="100" viewBox="0 -100 '+wide+' 100" fill="none" stroke-linecap="round">'+TWINE(half(-2,mid))+TWINE(half(wide+2,mid))+'<path d="M'+(mid-3)+' '+knot+'q-13 3-11 13M'+(mid+3)+' '+knot+'q12 2 12 11" stroke="#1d1220" stroke-width="4.6"/><path d="M'+(mid-3)+' '+knot+'q-13 3-11 13M'+(mid+3)+' '+knot+'q12 2 12 11" stroke="#e9d3a4" stroke-width="2.3"/><ellipse cx="'+mid+'" cy="'+knot+'" rx="9" ry="5.5" fill="#e9d3a4" stroke="#1d1220" stroke-width="1.5"/></svg>';
 // All places first, then all changes: the page is laid out once.
 const row=end.querySelector('.dk-stars'),left=row.offsetLeft,over=row.offsetTop,places=[...row.children].map(star=>({star,x:left+star.offsetLeft+star.offsetWidth/2,w:star.offsetWidth,top:over+star.offsetTop+(low?-6:4)}));
 for(const {star,x,w,top} of places){
  let line=star.querySelector('.sg-line');if(!line){line=document.createElement('i');line.className='sg-line';star.prepend(line)}
  const long=Math.max(6,top-y(x)+w*.09);line.style.height=long.toFixed(1)+'px';star.style.transformOrigin='50% '+(w*.09-long).toFixed(1)+'px';
 }
}
// A phone held sideways: little room above the sheet. As in desk.css.
const wideScreen=()=>innerHeight<=520&&innerWidth>=innerHeight;
function mount(root,cls,inside){
 // Another sheet may have taken the place of the one that was meant.
 const end=root.querySelector(cls==='win'?'.dk-end.win:has(.dk-stars)':'.dk-end.loss'),box=end?.parentElement;if(!end||box.querySelector('.sg-stage'))return null;
 const stage=document.createElement('div');stage.className='sg-stage '+cls;stage.setAttribute('aria-hidden','true');stage.innerHTML=inside;box.prepend(stage);
 // No room above the sheet, no stage: then everything is as it was before.
 const lay=()=>{
  if(!stage.isConnected){removeEventListener('resize',later);return false}
  stage.hidden=false;end.classList.add('sg-on');
  // Where the sheet comes to rest. It may still be on its way up, which offsetTop does not see.
  // Large text enlarges the whole dialog, so the screen is measured in its units.
  const at=box.getBoundingClientRect(),room=Math.round((at.top+root.scrollTop)/(at.width/box.offsetWidth||1)+end.offsetTop),foot=cls==='win'?wideScreen()?76:Math.max(98,Math.min(116,Math.round(room*.48))):Math.max(0,Math.min(60,room-112)),size=Math.min(room>330?AMPLE:MOST,stage.querySelector('.sg-say')?end.offsetWidth-BESIDE:AMPLE,Math.floor(room-foot-(wideScreen()?3:8)));
  const fits=size>=LEAST;stage.hidden=!fits;end.classList.toggle('sg-on',fits);if(!fits)return false;
  stage.style.cssText='top:'+end.offsetTop+'px;left:'+end.offsetLeft+'px;width:'+end.offsetWidth+'px;--sg:'+size+'px;--sg-foot:'+foot+'px;--sg-room:'+room+'px';
  if(cls==='win')garland(stage,end,end.offsetWidth);
  // The words stay on the screen and off the twine, or they stay away.
  const words=stage.querySelector('.sg-say');if(words){words.hidden=false;const low=Math.min(foot+28,room-words.offsetHeight-8);words.style.bottom=low+'px';words.hidden=low<(wideScreen()?70:84)}
  return true;
 },later=()=>requestAnimationFrame(lay);
 addEventListener('resize',later);
 // The sheet can grow: a long sum of coins may need a line of its own once it has counted up.
 const fits=lay();let tall=end.offsetHeight;
 if(typeof ResizeObserver!=='undefined')new ResizeObserver((_,o)=>{if(!stage.isConnected)o.disconnect();else if(end.offsetHeight!==tall){tall=end.offsetHeight;later()}}).observe(end);
 return {stage,end,fits};
}
// The sum counts up from nothing. Its full width is kept free, or the sheet would grow in the middle of the show.
// Called before the sheet is fitted to the screen.
export function holdSum(root){
 const sum=root.querySelector('.win .dk-end-head [data-count]');if(!sum)return;
 const now=sum.textContent;sum.textContent='+'+(+sum.dataset.count).toLocaleString('en-US');const wide=sum.offsetWidth;sum.textContent=now;
 sum.style.display='inline-block';sum.style.minWidth=wide+1+'px';
}
// The coworker celebrates, the stars hang on the twine. `own`: the figure beside the words is the same one, so it
// gives up its place there.
export function stageWin(root,{art,say='',own=true,fresh=true,moving=true}){
 if(own)root.querySelector('.dk-end')?.classList.add('sg-own');
 const m=mount(root,'win','<i class="sg-dark"></i>'+stick(art)+'<div class="sg-twine"></div>'+(say?'<b class="sg-say">'+say+'</b>':''));if(!m)return 0;
 if(!m.fits||!fresh)return 0;
 const {stage,end}=m,pup=stage.querySelector('.sg-pup'),words=stage.querySelector('.sg-say');
 if(!moving){fade(stage);return 180}
 fade(stage.querySelector('.sg-dark'));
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

/* ---- The goals of a level hang over the board ---- */
// They come out from under the moves card, like a sign let down on two strings. Below the perforated line is the
// stub: what the level starts with, and the tip. Only places change, the words and the button are those of desk.mjs.
const CLIP='<i class="sg-hook"></i>';
export function hangCall(call,{moving=true}={}){
 const sheet=call?.querySelector('.dk-call-sheet'),desk=call?.parentElement;if(!sheet||call.classList.contains('sg-call'))return;
 const rail=document.createElement('span'),card=document.createElement('span'),stub=document.createElement('span');
 rail.className='sg-rail';card.className='sg-card';stub.className='sg-stub';card.innerHTML=CLIP+CLIP;
 for(const q of ['.tf-stamp','.co-with','.dk-call-tap']){const x=call.querySelector(q);if(x)stub.append(x)}
 const tag=call.querySelector(':scope>.st-tag');card.append(sheet,stub);if(tag)card.append(tag);rail.append(card);call.append(rail);call.classList.add('sg-call');
 const lay=()=>{
  if(!call.isConnected){removeEventListener('resize',lay);return}
  const at=(desk.querySelector('#board')||desk).getBoundingClientRect(),hud=desk.querySelector('#hud')?.getBoundingClientRect(),mid=at.left+at.width/2;
  // Under the goals at the top. Held sideways those are beside the board, and the strings come from the edge of the screen.
  const from=hud&&hud.left<mid&&hud.right>mid&&hud.bottom<at.bottom?hud.bottom-3:0,tall=card.offsetHeight,string=Math.max(18,Math.min(at.top+at.height/2-from-tall/2,innerHeight-from-tall-10));
  rail.style.cssText='top:'+from+'px;left:'+(mid-innerWidth/2)+'px;--sg-string:'+Math.round(string)+'px';
 };
 lay();addEventListener('resize',lay);
 // A stamp may still be put on the stub.
 if(typeof ResizeObserver!=='undefined')new ResizeObserver((_,o)=>{if(card.isConnected&&call.isConnected)lay();else o.disconnect()}).observe(card);
 if(!moving){fade(card);return}
 play(card,[{translate:'0 calc(-100% - var(--sg-string) - 12px)',easing:'cubic-bezier(.3,.2,.3,1)'},{translate:'0 11px',offset:.62,easing:'ease-in-out'},{translate:'0 -4px',offset:.82,easing:'ease-in-out'},{translate:'0 0'}],{duration:420});
 swing(card,{at:190,deg:2.4,ms:600});
}
// Pulled up again. The card itself is gone at once, so the board is free: what goes up is only its picture.
export function liftCall(call,{moving=true}={}){
 const card=call?.querySelector('.sg-card');if(!card){call?.remove();return}
 const host=call.parentElement;call.remove();if(!moving||!card.animate||!host)return;
 const ghost=document.createElement('div');ghost.className='sg-ghost';ghost.setAttribute('aria-hidden','true');ghost.append(call.querySelector('.sg-rail'));host.append(ghost);
 const end=()=>ghost.remove(),a=card.animate([{translate:'0 0'},{translate:'0 9px',offset:.25,easing:'ease-in'},{translate:'0 calc(-100% - var(--sg-string) - 12px)'}],{duration:230,fill:'forwards'});a.finished.then(end,end);
}

/* ---- The card that explains something new: one string and a bulldog clip ---- */
// Its button stays where it is from the first moment. Only the paper above it comes down.
export function hangCard(root,{moving=true}={}){
 const card=root.querySelector('.dk-card:not(.boss)'),sheet=card?.querySelector('.dk-sheet');if(!sheet||sheet.querySelector('.sg-clip'))return;
 const tab=card.querySelector('.dk-tab'),art=card.querySelector('.dk-card-art>*');
 card.classList.add('sg-hung');sheet.insertAdjacentHTML('afterbegin','<i class="sg-clip" aria-hidden="true"><svg viewBox="0 0 56 40"><path d="M21 15V9a7 7 0 0 1 14 0v6" fill="none" stroke="#1d1220" stroke-width="6.5"/><path d="M21 15V9a7 7 0 0 1 14 0v6" fill="none" stroke="#c9d0d5" stroke-width="3.2"/><path d="M10 15h36l6 20q0 3-3 3H7q-3 0-3-3z" fill="#3b4750" stroke="#1d1220" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 18h32l1.400 5H10.600z" fill="#66757f"/></svg></i>');
 const clip=sheet.firstElementChild,lay=()=>{
  if(!clip.isConnected){removeEventListener('resize',lay);return}
  const at=card.offsetTop+card.offsetParent.offsetTop+sheet.offsetTop,wide=sheet.offsetWidth,left=sheet.offsetLeft;
  // Between the name of the level and the coworker.
  const a=tab?tab.offsetLeft+tab.offsetWidth-left:0,box=art?.parentElement,b=box?box.offsetLeft-left:wide,x=Math.round((a+b)/2),free=b-a>=30;
  clip.style.cssText='left:'+(free?x:wide/2)+'px;--sg-string:'+(free?Math.max(0,at):0)+'px';clip.hidden=b-a<62;
  for(const e of [sheet,tab,box])if(e)e.style.transformOrigin=(left+(free?x:wide/2)-e.offsetLeft)+'px '+(sheet.offsetTop-at-e.offsetTop)+'px';
 };
 lay();addEventListener('resize',lay);
 for(const e of [sheet,tab,art?.parentElement])if(e){
  if(!moving){fade(e);continue}
  play(e,[{translate:'0 -115vh',easing:'cubic-bezier(.3,.2,.3,1)'},{translate:'0 10px',offset:.66,easing:'ease-in-out'},{translate:'0 0'}],{duration:400});
  swing(e,{at:200,deg:1.6,ms:600});
 }
}
