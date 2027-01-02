// The full-screen celebration when a world's tenth piece is in place. Every fifth world
// also finishes a floor and gets the bigger version. Nothing is paid here: the boss win
// already banked it all, so closing the app in the middle loses nothing.
import {comma} from './numbers.mjs';
import {pageImage} from './book.mjs';
import {scraps} from './desk.mjs';
import {stageOffer} from './side-stage.mjs';
import {spotOffer} from './hq-door.mjs';
import {REGIONS,VOLUMES} from './office.mjs';
import {CHAPTERS} from './progress.mjs';
import {lookOf} from './lights.mjs';
import {WORLDS,FLOOR,finishesFloor,starsIn} from './stops.mjs';
const count=comma;
const star='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.4 7 .9-5.1 4.9 1.3 6.9L12 17.7l-6.2 3.4 1.3-6.9L2 9.3l7-.9z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
export function worldName(i){return REGIONS[i]?.name||'Endless volume '+count(i-WORLDS+1)}
// gains: [{art,text}] from the boss win. go: what the button says. side: the Payday that
// waits behind this boss. It is offered right here, so it costs no extra page. spot: the bare
// spot coins can fill now. It is offered first, and Later shows the rest in its place.
export function worldScreen(save,i,{gains=[],go='Continue',action='world-done',side=null,spot=-1}={}){
 const floor=Math.floor(i/FLOOR),big=finishesFloor(i),campaign=i<WORLDS,last=i===WORLDS-1,from=floor*FLOOR,stars=big?starsIn(save,from,FLOOR):starsIn(save,i),max=big?150:30;
 const next=campaign&&!last?REGIONS[i+1].name:'';
 const title=last?'Every world complete!':big?'Floor finished!':'World complete!';
 const look=big?null:lookOf(i);
 return '<div class="wc'+(big?' big':'')+'"'+(look?' style="--wall:'+look.wall+';--wall2:'+look.edge+'"':'')+' data-world="'+i+'"><div class="wc-stage"><span class="wc-rays" aria-hidden="true"></span>'+
  '<header><small>'+(big?VOLUMES[floor]||'Endless':campaign?'World '+count(i+1):'Endless')+'</small><h2>'+title+'</h2></header>'+
  '<div class="wc-frame">'+pageImage(i,10,true)+'<b>'+worldName(i)+'</b></div>'+scraps(big?60:36)+'</div>'+
  (big?'<div class="wc-strip" aria-label="All five worlds of this floor">'+Array.from({length:FLOOR},(_,k)=>'<span style="--k:'+k+'">'+pageImage(from+k,10)+'</span>').join('')+'</div>':'')+
  '<p class="wc-stars" aria-label="'+stars+' of '+max+' stars">'+star+'<b>'+stars+'</b><span>of '+max+'</span></p>'+
  (campaign?'<p class="wc-story">'+CHAPTERS[i].end+'</p>':'')+
  (gains.length?'<div class="wc-gains">'+gains.map(g=>'<span>'+g.art+'<b>'+g.text+'</b></span>').join('')+'</div>':'')+
  (campaign?'<div class="wc-way"><p><b>World '+count(i+1)+'</b> of '+count(WORLDS)+'</p><span class="wc-floor" aria-hidden="true">'+Array.from({length:FLOOR},(_,k)=>'<i class="'+(k<i%FLOOR?'on':k===i%FLOOR?'on now':'')+'"></i>').join('')+'</span><small>'+(i%FLOOR+1)+' of '+FLOOR+' on this floor</small></div>':'')+
  '<div class="wc-foot">'+(spot>=0?spotOffer(spot):side?stageOffer(side):(next?'<div class="wc-next">'+pageImage(i+1,0)+'<p><small>'+(big?'A new floor':'Up next')+'</small><b>'+next+'</b></p></div>':'')+
  '<button class="dk-go" data-action="'+action+'"><span>'+go+'</span></button>')+'</div></div>';
}
