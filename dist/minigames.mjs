// Three short paper games. This file holds the start card, the score bar and the results.
// Each game draws itself on the stage and says when it is done. Nobody can lose one.
import {gem} from './art.mjs';
import {coinArt} from './cashart.mjs';
import {stampRush} from './game-stamp.mjs';
import {paperPlane} from './game-plane.mjs';
import {peelMatch} from './game-peel.mjs';
import {GAME_PRIZES} from './events.mjs';

// tiers: points for the second and third prize. calm: the same for the version without moving parts.
export const GAMES={
 rush:{name:'Stamp Rush',how:'Tap the stamp that matches the mark on the letter.',calmHow:'Tap the stamp that matches the mark. Sixteen letters, no clock.',keys:'Keys 1 to 4 work too.',
  art:gem(0,'stamp'),play:stampRush,tiers:[1200,2400],calm:[500,900]},
 plane:{name:'Paper Airplane',how:'Slide your finger to steer. Fly over the targets and land on the last one.',calmHow:'Pick a lane, one step at a time. Land on the last target.',keys:'Arrow keys work too.',
  art:gem(1,'plane'),play:paperPlane,tiers:[700,1400],calm:[700,1100]},
 peel:{name:'Peel & Match',how:'Peek under two notes at a time and find the pairs.',calmHow:'Peek under two notes at a time and find the pairs.',keys:'Arrow keys and Enter work too.',
  art:'<span class="mg-note-art"><i></i><i></i></span>',play:peelMatch,tiers:[1100,1500],calm:[1100,1500]}
};
const fmt=n=>n.toLocaleString('en-US');
export function tierOf(id,score,calm=false){
 const marks=GAMES[id][calm?'calm':'tiers'];
 return marks.filter(n=>score>=n).length;
}
const ladder=(id,calm,tier=-1)=>'<ol class="mg-ladder">'+GAME_PRIZES.map((coins,i)=>'<li class="'+(tier>=i?'on':'')+'">'+coinArt()+'<b>'+coins+'</b><small>'+(i?fmt(GAMES[id][calm?'calm':'tiers'][i-1])+'+':'Any score')+'</small></li>').join('')+'</ol>';
const PRAISE=['Nice work!','Great work!','Top of the office!'];

// ctx: {draw,sound,buzz,calm,friends,pays(),tier(),best(id),finish(id,score,tier),confetti}
export function mountGame(root,id,ctx){
 const g=GAMES[id],calm=ctx.calm;
 root.innerHTML='<section class="mg mg-'+id+(calm?' calm':'')+'"><header class="mg-bar"><button class="dk-round" data-action="events" aria-label="Leave, back to Events"><span aria-hidden="true">‹</span></button><div class="mg-meter" aria-hidden="true"><i></i></div><p class="mg-score"><small>Points</small><b>0</b></p></header>'+
  '<div class="mg-stage"></div><p class="sr-only" aria-live="polite"></p></section>';
 const $=q=>root.querySelector(q),shell=$('.mg'),stage=$('.mg-stage'),say=text=>{$('[aria-live]').textContent=text};
 let score=0,over=false;
 const sheet=html=>{shell.insertAdjacentHTML('beforeend','<div class="mg-cover"><div class="mg-sheet">'+html+'</div></div>');$('.mg-sheet button').focus({preventScroll:true})};
 function start(){
  $('.mg-cover')?.remove();score=0;over=false;$('.mg-score b').textContent='0';$('.mg-meter i').style.width='0%';
  stage.innerHTML='';ctx.sound('unfold');
  g.play(stage,{...ctx,say,
   live:()=>stage.isConnected&&!over,
   add(n){score+=n;const b=$('.mg-score b');b.textContent=fmt(score);if(!calm)b.animate?.([{scale:1.25},{scale:1}],{duration:160});return score},
   meter(part){$('.mg-meter i').style.width=100*Math.min(1,part)+'%'},
   // A slip with points that floats up from a spot on the stage.
   pop(x,y,text,cls=''){
    const el=document.createElement('span');el.className='mg-pop '+cls;el.setAttribute('aria-hidden','true');el.textContent=text;
    stage.append(el);
    const half=el.offsetWidth/2+6;
    el.style.left=Math.max(half,Math.min(stage.clientWidth-half,x))+'px';el.style.top=Math.max(24,y)+'px';
    setTimeout(()=>el.remove(),calm?1100:850);
   },
   loop(step,cap=.05){
    let last=performance.now();
    const tick=now=>{if(!stage.isConnected||over)return;const dt=Math.min(cap,(now-last)/1000);last=now;if(step(dt)!==false)requestAnimationFrame(tick)};
    requestAnimationFrame(tick);
   },
   end
  });
 }
 function end(){
  if(over||!stage.isConnected)return;
  over=true;
  const tier=tierOf(id,score,calm),r=ctx.finish(id,score,tier);
  ctx.sound(tier?'win':'goal');ctx.buzz(tier?[20,30,40]:20);if(tier===2)ctx.confetti();
  sheet('<h2>'+PRAISE[tier]+'</h2><p class="mg-total"><b>'+fmt(score)+'</b><small>'+(r.best?'New best!':'Best '+fmt(ctx.best(id)))+'</small></p>'+
   (r.coins?ladder(id,calm,ctx.tier())+'<p class="mg-won">'+coinArt()+'<b>+'+r.coins+' coins</b></p>':ctx.pays()?ladder(id,calm,ctx.tier())+'<p>A better score still pays more today.</p>':'<p>Just for fun. The next prize is ready tomorrow.</p>')+
   '<button class="tb-go" data-mg="play">Play again</button><button class="tb-plain" data-action="events">Back to Events</button>');
  say(fmt(score)+' points. '+(r.coins?r.coins+' coins earned.':''));
 }
 root.onclick=e=>{if(e.target.closest('[data-mg=play]')&&stage.isConnected){start()}};
 sheet('<div class="mg-hero" aria-hidden="true">'+g.art+'</div><h2>'+g.name+'</h2><p>'+(calm?g.calmHow:g.how)+'</p>'+
  (ctx.pays()?'<p class="mg-first">'+(ctx.tier()<0?'Your best game today pays':'Beat today’s best for more')+'</p>'+ladder(id,calm,ctx.tier()):'<p>'+(ctx.best(id)?'Your best is '+fmt(ctx.best(id))+'.':'This one is just for fun.')+'</p>')+
  '<button class="tb-go" data-mg="play">Play</button><small class="mg-keys">'+g.keys+'</small>');
}
