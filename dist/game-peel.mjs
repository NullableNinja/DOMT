// Peel & Match: eight pairs hide under sixteen sticky notes. Take all the time you like.
import {gem} from './art.mjs';
import {COMP} from './office.mjs';
const NAMES=['a flame','a water drop','a lightning bolt','a leaf','a moon','a breeze'],PADS=['#ffc531','#ff9d8a','#7fd8c4','#c9a8ec'];
const shuffle=list=>{for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list};
export function peelMatch(stage,api){
 // Coworkers this player has met, topped up with the six pieces for a short staff list.
 const friends=shuffle(api.friends.filter(i=>COMP[i])).slice(0,8).map(i=>({art:api.draw(i),name:COMP[i].name}));
 const cast=friends.concat(shuffle([0,1,2,3,4,5]).map(c=>({art:gem(c),name:NAMES[c]}))).slice(0,8);
 const deck=shuffle(cast.concat(cast).map(x=>({...x})));
 let open=[],found=0,run=0,misses=0,ready=false,focus=0;
 stage.innerHTML='<p class="pm-line"></p><div class="pm-grid" role="group" aria-label="Sixteen sticky notes">'+deck.map((x,i)=>'<button class="pm-note" data-i="'+i+'" tabindex="'+(i?-1:0)+'" style="--pad:'+PADS[(i*5+Math.floor(i/4))%4]+';--tilt:'+((i*7)%5-2)+'deg;--k:'+i+'"><span class="pm-under">'+x.art+'</span><span class="pm-flap" aria-hidden="true"><i></i><i></i></span></button>').join('')+'</div>';
 const line=stage.querySelector('.pm-line'),notes=[...stage.querySelectorAll('.pm-note')],wait=ms=>new Promise(r=>setTimeout(r,ms));
 const show=(i,on)=>{notes[i].classList.toggle('up',on);label(i)};
 const label=i=>notes[i].setAttribute('aria-label','Note '+(i+1)+(notes[i].classList.contains('up')||deck[i].done?', '+deck[i].name:'')+(deck[i].done?', matched':''));
 notes.forEach((_,i)=>label(i));
 const tell=text=>{line.textContent=text};
 async function peek(){
  tell('Have a quick look…');
  if(api.calm){
   // No timing: the notes stay up until the player is ready.
   notes.forEach((_,i)=>show(i,true));
   const b=document.createElement('button');b.className='tb-go';b.textContent='Ready';stage.append(b);
   await new Promise(r=>{b.onclick=r});b.remove();
  }else{await wait(350);notes.forEach((_,i)=>show(i,true));api.sound('shuffle');await wait(2300)}
  if(!stage.isConnected)return;
  notes.forEach((_,i)=>show(i,false));api.sound('turn');tell('Find the eight pairs');
  await wait(api.calm?0:450);ready=true;notes[0].focus({preventScroll:true});
 }
 async function peel(i){
  if(!ready||!api.live()||deck[i].done||open.includes(i))return;
  // A third tap closes an unmatched pair early, so quick fingers never wait.
  if(open.length===2)settle();
  open.push(i);show(i,true);api.sound('turn');api.buzz(8);
  if(open.length<2){api.say(deck[i].name);return}
  const [a,b]=open,same=deck[a].name===deck[b].name;
  if(!same){
   misses++;run=0;api.say(deck[b].name+'. Not a pair.');
   await wait(api.calm?1300:850);if(open[0]===a&&open[1]===b)settle();
   return;
  }
  open=[];deck[a].done=deck[b].done=true;found++;run++;
  const points=100+25*Math.min(4,run-1),box=notes[b].getBoundingClientRect(),home=stage.getBoundingClientRect();
  api.add(points);api.meter(found/8);label(a);label(b);tell(deck[a].name.replace(/^a /,'').replace(/^./,c=>c.toUpperCase())+'!');
  await wait(api.calm?0:240);if(!stage.isConnected)return;
  notes[a].classList.add('done');notes[b].classList.add('done');api.sound('match',Math.min(8,1+run*2));api.buzz([10,16,18]);
  api.pop(box.left-home.left+box.width/2,box.top-home.top,(run>1?run+' in a row +':'+')+points,run>2?'big':'');
  api.say('A pair. '+deck[a].name);
  if(found<8)return;
  ready=false;await wait(api.calm?200:650);
  const bonus=Math.max(0,600-40*misses);
  if(bonus){api.add(bonus);api.pop(stage.clientWidth/2,stage.clientHeight*.45,'Sharp memory +'+bonus,'big');api.sound('coin',6)}
  setTimeout(api.end,1100);
 }
 function settle(){for(const i of open)show(i,false);open=[];api.sound('swap')}
 const grid=stage.querySelector('.pm-grid');
 grid.addEventListener('click',e=>{const b=e.target.closest('.pm-note');if(b)peel(+b.dataset.i)});
 grid.addEventListener('keydown',e=>{
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.key];if(!step)return;
  e.preventDefault();const to=focus+step;
  if(to<0||to>15||Math.abs(step)===1&&Math.floor(to/4)!==Math.floor(focus/4))return;
  notes[to].focus();
 });
 grid.addEventListener('focusin',e=>{const i=+e.target.dataset.i;notes[focus].tabIndex=-1;focus=i;notes[i].tabIndex=0});
 peek();
}
