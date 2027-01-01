// Stamp Rush: each letter asks for one to three marks. Tap the matching stamps, in any order.
import {gem} from './art.mjs';
const SECONDS=40,CALM=16,NAMES=['Flame','Water','Lightning','Leaf','Moon','Breeze'];
const handle='<svg viewBox="0 0 100 64" aria-hidden="true"><path d="M33 24Q32 4 50 4T67 24L62 44H38Z" fill="#9f1f2f"/><path d="M33 24Q32 4 50 4L46 44H38Z" fill="#d8343c"/><path d="M34 27h32l-2 8H36z" fill="#ffc531"/><path d="M8 52l20-10h44l20 10v12H8z" fill="#8a4b08"/><path d="M8 52l20-10h44l20 10z" fill="#c7782c"/></svg>';
// Longer requests and a fourth stamp arrive as the pile goes down. Every seventh letter is gold.
export const marksOn=n=>n<6?1:n<14||n%3?2:3;
export function stampRush(stage,api){
 const marks=[0,1,2,3,4,5].sort(()=>Math.random()-.5).slice(0,4);
 let inks=marks.slice(0,3),n=0,chain=0,left=SECONDS,letter,done=false;
 stage.innerHTML='<div class="sr-desk"><p class="sr-chain" aria-hidden="true"></p><div class="sr-pip" aria-hidden="true">'+api.draw(0)+'</div><div class="sr-pile" aria-hidden="true"><i></i><i></i></div><div class="sr-letters"></div></div><div class="sr-pads"></div>';
 const pile=stage.querySelector('.sr-letters'),pads=stage.querySelector('.sr-pads'),streak=stage.querySelector('.sr-chain'),pip=stage.querySelector('.sr-pip');
 const times=()=>Math.min(4,1+Math.floor(chain/8));
 function drawPads(fresh=false){
  pads.innerHTML=inks.map((c,i)=>'<button class="sr-pad'+(fresh&&i===3?' new':'')+'" data-ink="'+c+'" aria-label="'+NAMES[c]+' stamp"><span class="sr-handle">'+handle+'</span><span class="sr-face">'+gem(c)+'</span></button>').join('');
 }
 function next(){
  if(api.calm&&n===CALM)return finish();
  if(n===12){inks=marks;drawPads(true);api.sound('unfold');api.pop(stage.clientWidth/2,stage.clientHeight*.58,'New stamp!','big')}
  const want=Array.from({length:marksOn(n)},()=>inks[Math.floor(Math.random()*inks.length)]),gold=n%7===6;
  const el=document.createElement('div');
  el.className='sr-letter'+(gold?' gold':'');el.style.setProperty('--tilt',(Math.random()*6-3).toFixed(1)+'deg');
  el.innerHTML='<span class="sr-lines" aria-hidden="true"><i></i><i></i><i></i></span>'+(gold?'<em>Express ×2</em>':'')+'<span class="sr-slots">'+want.map(c=>'<span class="sr-slot">'+gem(c)+'</span>').join('')+'</span>';
  pile.append(el);letter={el,want,gold};n++;
  api.say((gold?'Express letter. ':'')+want.map(c=>NAMES[c]).join(', '));
  if(api.calm)api.meter((n-1)/CALM);
 }
 function finish(){if(done)return;done=true;pads.querySelectorAll('button').forEach(b=>{b.disabled=true});setTimeout(api.end,api.calm?0:450)}
 function press(c){
  if(done||!api.live()||!inks.includes(c))return;
  const pad=pads.querySelector('[data-ink="'+c+'"]'),{el,want,gold}=letter;
  if(!api.calm)pad.animate([{transform:'none'},{transform:'translateY(-26px) rotate(-5deg)',offset:.3},{transform:'translateY(7px)',offset:.6},{transform:'none'}],{duration:190});
  const k=want.findIndex((w,i)=>w===c&&!el.querySelectorAll('.sr-slot')[i].classList.contains('on'));
  if(k<0){
   chain=0;streak.textContent='';api.sound('invalid');
   if(!api.calm)el.animate([{translate:'0'},{translate:'-9px'},{translate:'8px'},{translate:'-5px'},{translate:'0'}],{duration:220});
   return;
  }
  const slot=el.querySelectorAll('.sr-slot')[k],box=slot.getBoundingClientRect(),home=stage.getBoundingClientRect();
  slot.classList.add('on');chain++;
  const points=10*times()*(gold?2:1);api.add(points);
  api.sound('match',Math.min(8,1+Math.floor(chain/3)));api.buzz(12);
  api.pop(box.left-home.left+box.width/2,box.top-home.top-6,'+'+points);
  if(!api.calm)el.animate([{scale:1},{scale:.955,offset:.35},{scale:1}],{duration:130});
  streak.textContent=times()>1?'×'+times():'';
  if(el.querySelectorAll('.sr-slot.on').length<want.length)return;
  // The next letter is live at once. The old one leaves on its own time.
  api.add(20*(gold?2:1));api.sound('turn');
  if(!api.calm)pip.animate([{transform:'none'},{transform:'translateY(-14px) rotate('+(n%2?5:-5)+'deg)',offset:.4},{transform:'none'}],{duration:260,easing:'ease-out'});
  el.classList.add('sent');setTimeout(()=>el.remove(),api.calm?0:380);
  next();
 }
 pads.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-ink]');if(b){e.preventDefault();press(+b.dataset.ink)}});
 // Keyboard and switch users press the real button. A pointer has already stamped.
 pads.addEventListener('click',e=>{const b=e.target.closest('[data-ink]');if(b&&e.detail===0)press(+b.dataset.ink)});
 const keys=e=>{if(!stage.isConnected||done)return document.removeEventListener('keydown',keys);const c=inks[+e.key-1];if(c!==undefined&&!e.repeat)press(c)};
 document.addEventListener('keydown',keys);
 drawPads();next();
 if(!api.calm)api.loop(dt=>{left-=dt;api.meter(1-left/SECONDS);if(left<=0){finish();return false}},.5);
}
