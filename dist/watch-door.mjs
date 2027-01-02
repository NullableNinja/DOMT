// The way to "Watch it again". Writing down is always on and small; the player and Pip's thinking are fetched
// when somebody opens a game. app.mjs calls note() after every action and act() for every button.
import {createRecorder} from './recorder.mjs';
import {levelOfBase,readGame,replay,core} from './replay.mjs';
import {need,ON_ITS_WAY} from './volumes.mjs';
import {remaining,counted,describeGoals} from './objectives.mjs';
import {pageHead} from './sheets.mjs';
import {door} from './places.mjs';
import {isOpen} from './schedule.mjs';

const FILM='Back to the film';
let room=null;const fetchRoom=()=>import('./watch.mjs').then(m=>room=m);
// g: what the desk draws with and what the page can do. See createWatch() in app.mjs.
export function createDoor(g,version){
 const book=createRecorder({version});
 let back=null,film=null,asked=0;const due=()=>isOpen(g.save(),'watch');
 // `to` is the way back from a practice: the move the film stood at, and where somebody had come from.
 async function open(game,from,to=null){
  const id=++asked;
  try{await Promise.all([fetchRoom(),need(Math.max(1,levelOfBase(readGame(game.text).base)))])}catch{g.say(ON_ITS_WAY.replace('Your level','This game'));return}
  // Somebody who has gone somewhere else meanwhile is left alone.
  if(id!==asked||g.busy()||g.where()!==from)return;
  const sorry=room.openWatch(game.text,host,to?.at??null);if(sorry){g.say(sorry);return}
  // Practice is over. The game that was watched is the one on the table again.
  if(to){g.save().mode=to.mode;g.keep()}
  film=game;back=to?to.from:from;g.go('watch');
 }
 // What a practice board knows about its film, if that is still on the list. Only numbers and two names in it.
 function filmOf(s){
  const f=s?.fromGame,x=f&&typeof f==='object'&&book.find(f.id);
  return x&&Number.isSafeInteger(f.at)&&f.at>=0?{game:x,at:f.at,from:f.from==='games'?'games':'play',mode:x.mode}:null;
 }
 const host={...g,close(){
   room.stopWatch();
   // Its result is only there as long as its board is.
   if(back==='play'&&film&&book.of(g.save().mode,g.save()[g.save().mode])?.id===film.id)g.result();else g.go(back==='map'?'map':'games');
  },
  missing:s=>describeGoals(s).filter(x=>remaining(x)>0).map(x=>({art:g.goalArt(s,x),n:remaining(x),label:x.kind==='boss'?'HP':counted(x.label,remaining(x))})),
  // Today's File pays, and a Payday is over in six moves: no rehearsals for those. A bonus stage has its own practice.
  canTry:s=>s.status==='playing'&&s.day==null&&!s.payday&&!s.bonus,
  tryFrom(s,at){const mark={id:film.id,at,from:back};room.stopWatch();again(s,mark)}};
 // A practice board from that very moment. It lives where practice lives, so it pays nothing and touches nothing.
 function again(s,mark){const b=core(s);Object.assign(b,{introduced:true,fromGame:mark,events:[],changedHazards:[]});g.practice(b)}
 return {
  note:(...x)=>book.note(...x),clear:()=>book.clear(),
  // The button on a result. Nothing is shown when there is nothing to watch.
  button:(mode,s)=>s.fromGame?filmOf(s)?'<button class="dk-link wt-link" data-action="film">'+FILM+'</button>':'':due()&&book.of(mode,s)?'<button class="dk-link wt-link" data-action="watch" data-id="'+book.of(mode,s).id+'">Watch again</button>':'',
  // On the pause sheet of a practice that came from a film, and as the way on after it was won.
  pause:s=>filmOf(s)?'<button class="secondary wt-film" data-action="film">'+FILM+'</button>':'',
  onward:s=>filmOf(s)?{action:'film',label:FILM}:null,
  // While a loss is on the screen Pip starts to look, so that his first tip is there in time. He stops when the
  // sheet goes: whoever plays on needs the phone for that.
  ahead(mode,s){
   const x=due()&&s.status==='lost'&&book.of(mode,s);if(!x)return;
   const id=asked,still=()=>id===asked&&g.where()==='play'&&!!document.querySelector('#modal .loss [data-action=watch][data-id="'+x.id+'"]');
   setTimeout(()=>{if(still())fetchRoom().then(()=>{if(still())room.thinkAhead(x.text,still)},()=>{})},700);
  },
  // On a win sheet it is behind the picture, so the sheet does not get longer.
  picture(root,mode,s){
   // After a boss there is no picture yet, so it stands at the edge of his rosette.
   const pic=root.querySelector('.pictured .restoration,.dk-closed-stage'),x=pic&&due()&&book.of(mode,s);if(!x)return;
   // It lies over the picture and under whatever else has its place on it.
   const b=document.createElement('button');b.className=pic.matches('.dk-closed-stage')?'wt-pic wt-boss':'wt-pic';b.dataset.action='watch';b.dataset.id=x.id;b.setAttribute('aria-label','Watch this game again');
   b.innerHTML='<i aria-hidden="true">▶</i>';pic.append(b);
  },
  shelf:s=>door(s,{action:'games',feature:'watch',art:'<span class="wt-door">▶</span>',name:'Your last games',note:book.list().length?'Watch '+(book.list().length===1?'it':'them')+' again':'Nothing here yet'}),
  // True when the button was one of ours.
  act(a,data){
   if(a==='watch'){const x=book.find(data.id);if(x)open(x,g.where());else g.say('This game is not here any more.');return true}
   if(a==='games'){g.go('games');return true}
   if(a==='watch-keep'){const x=book.find(data.id);if(x&&!book.keep(x.id,!x.kept))g.say('You can keep 20 games. Let one go first.');g.redraw();return true}
   if(a==='film'){const f=filmOf(g.fromGame());if(f)open(f.game,g.where(),f);else g.say('This game is not here any more.');return true}
   // The same moment once more. It comes out of the recording, so it is there after a fresh start too.
   if(a==='retry'){const f=filmOf(g.fromGame()),r=f&&replay(f.game.text),s=r?.ok&&r.states[f.at];if(s){again(s,g.fromGame().fromGame);return true}}
   return false;
  },
  page(tab){
   if(tab==='games'){
    if(!room){fetchRoom().then(()=>{if(g.where()==='games')g.redraw()},()=>g.say(ON_ITS_WAY.replace('Your level','This page')));return '<section class="sh-page">'+pageHead('Your last games',{back:'things',label:'Back to My things'})+'</section>'}
    return room.gamesPage(book.list(),{head:pageHead('Your last games',{back:'things',label:'Back to My things'}),name:g.nameOf});
   }
   return room?.watching()?room.watchPage():'';
  },
  mount(){room?.mountWatch()},
  left(){room?.stopWatch()},
 };
}
