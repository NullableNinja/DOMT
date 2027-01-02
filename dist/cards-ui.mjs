// Everything the card packs show: one card, the opening, the part at the top of the Collection, the sheets behind
// it, the line on the map and the news slip. The rules are in cards.mjs, and so is the promise: packs are earned by
// playing and never sold, so no text here may suggest buying one.
import {guideIcon} from './art.mjs';
import {comma} from './numbers.mjs';
import {bossArt} from './boss-art.mjs';
import {coinArt} from './cashart.mjs';
import {cupArt} from './cocoa-ui.mjs';
import {icon} from './book.mjs';
import {lostArt} from './lostart.mjs';
import {treasureArt,helperArt} from './treasures.mjs';
import {packArt,scrapArt,backArt} from './card-art.mjs';
import {BOOKS,SIZE} from './card-data.mjs';
import {PACK,ODDS,WAYS,cardsIn,has,countOf,isFull,running,shownBook,packs,scraps,welcomeDue,welcome,openPack,canPick,pick,priceOf,setCount,setState,keepState,prizesReady,bookReady,startedBooks,claim} from './cards.mjs';

const TOOLS={cut:['Scissors',4],cross:['Crosscut',5],prism:['Confetti',6]};
const payName=pay=>Object.entries(pay).map(([k,n])=>k==='coins'?n+' coins':n+' '+TOOLS[k][0]).join(' + ');
const payArt=pay=>pay.coins?coinArt():icon(TOOLS[Object.keys(pay)[0]][1]);
const many=(n,one,more=one+'s')=>comma(n)+' '+(n===1?one:more);
const bar=(n,total)=>'<span class="cl-bar" aria-hidden="true"><i style="width:'+100*n/total+'%"></i></span>';

/* ---- One card ---- */
// The furniture of HQ is not part of the start (see hq-door.mjs), and neither are the drawings of later collections.
// A card that shows one leaves its place open until it is here.
let furniture=null,drawings=null,coming=null;
const fill=el=>{const [id,colors]=el.dataset.cut.split(':');if(colors)el.style.cssText=furniture.colorsOf(+colors);el.innerHTML=colors?furniture.cutout(id):drawings.drawing(id)};
const fetched=()=>Promise.all([import('./cutouts.mjs'),import('./card-draw.mjs')]);
export const fetchFurniture=()=>coming??=fetched().then(([a,b])=>{furniture=a;drawings=b;if(typeof document!=='undefined')document.querySelectorAll('.cp-cut:empty').forEach(fill)},()=>{coming=null});
const drawn=id=>{if(!drawings)fetchFurniture();return '<span class="cp-cut" data-cut="'+id+'">'+(drawings?drawings.drawing(id):'')+'</span>'};
// Paintings the game has: [file, columns, rows, shape of one]. A card shows the middle of it, or `at` percent from the left.
const SHEETS={worlds:['worlds.webp',2,3,1.5,{0:34}],volumes:['pip-volumes.webp',3,6,3,{6:44,17:50}],night:['night-shift.webp',3,4,2,{}]};
function painting(sheet,k){
 const [file,w,h,shape,middle]=SHEETS[sheet],src=globalThis.window?.DOMTFiles?.(file)||file;
 return '<span class="cp-pic" style="--a:'+shape+';--m:'+(middle[k]??50)+'%"><i style="background:url('+src+') '+(k%w)*100/(w-1)+'% '+Math.floor(k/w)*100/(h-1)+'%/'+w*100+'% '+h*100+'%"></i></span>';
}
function cut(id,colors){
 if(!furniture)fetchFurniture();
 return '<span class="cp-cut" data-cut="'+id+':'+colors+'"'+(furniture?' style="'+furniture.colorsOf(+colors)+'">'+furniture.cutout(id):'>')+'</span>';
}
// kind:name, from art the game has. `img` is the place for a painted picture of its own.
export function artOf(art,draw){
 const [kind,a,b,c]=art.split(':');
 return {
  ob:()=>guideIcon(a),tr:()=>treasureArt(a),lost:()=>lostArt(+a),help:()=>helperArt(a),cup:()=>cupArt(1),
  cut:()=>cut(a,b),draw:()=>drawn(a),pic:()=>painting(a,+b),
  // A holiday photo: somebody from the office in front of a painted place.
  photo:()=>'<span class="cp-photo">'+painting('worlds',+a)+bossArt(+b,draw(+b),{pose:c})+'</span>',
  boss:()=>bossArt(+a,draw(+a),{pose:b}),img:()=>'<img src="'+(globalThis.window?.DOMTFiles?.(a)||a)+'" alt="">'
 }[kind]();
}
const star='<svg viewBox="0 0 24 24"><path d="M12 2l3 6.400 7 .9-5.100 4.900 1.300 6.900L12 17.700l-6.200 3.400 1.300-6.900L2 9.300l7-.9z" fill="#ffc531" stroke="#6b3a08" stroke-width="2.200" stroke-linejoin="round"/></svg>';
const stars=n=>'<span class="cp-stars" aria-hidden="true">'+star.repeat(n)+'</span>';
const starWords=n=>many(n,'star');
export const cardFace=(c,draw,own=true)=>'<span class="cp-card s'+c.stars+(own?'':' none')+'" style="--cp:'+c.set.color+'"><span class="cp-art k-'+c.art.split(':')[0]+'" aria-hidden="true">'+artOf(c.art,draw)+'</span>'+stars(c.stars)+'<b>'+c.name+'</b></span>';

/* ---- Opening ---- */
// Scraps of the torn strip: [left %, turn, delay in ms, color].
const BITS=[[12,-70,60,'#f0c27c'],[24,120,140,'#d79a4c'],[37,-150,90,'#fff2d4'],[48,80,200,'#f0c27c'],[60,-110,120,'#d8343c'],[71,160,170,'#d79a4c'],[83,-60,240,'#f0c27c'],[92,130,210,'#fff2d4']].map(([x,r,d,c])=>'<i style="left:'+x+'%;--r:'+r+'deg;--d:'+d+'ms;background:'+c+'"></i>').join('');
// Milliseconds after the tap. Everything is over 1.9 seconds later, and any tap ends it at once.
export const SHOW={tear:380,first:620,each:230,turn:260,scraps:1580,end:1850};
export const packCard=(first,{name,color}=BOOKS[0],fresh=first)=>'<div class="dk-card cp-open" style="--ray:'+color+'" data-pack="closed"'+(first?' data-intro="cards"':'')+'><span class="dk-tab">'+(fresh?'<small>New collection</small>':'')+name+'</span>'+
 '<h2>'+(first?'Your first card pack!':'A card pack!')+'</h2><div class="cp-stage"><button class="cp-pack" data-action="cards-tear" aria-label="Open the card pack">'+packArt()+'</button><div class="cp-bitsfall" aria-hidden="true">'+BITS+'</div><div class="cp-hand"></div></div>'+
 '<div class="cp-foot"><p class="cp-tap">Tap to open</p></div></div>';
const faceUp=(g,i,draw)=>'<button class="cp-slot'+(g.fresh?' fresh':' double')+(g.card.stars===3?' rare':'')+'" data-action="cards-line" style="--i:'+i+'"><span class="cp-turn"><span class="cp-back" aria-hidden="true">'+backArt()+'</span>'+cardFace(g.card,draw)+'<span class="cp-line">'+g.card.line+'</span></span>'+
 (g.fresh?'<em class="cp-new">New</em>':'<em class="cp-plus">'+scrapArt()+'+'+g.scraps+'</em>')+'<span class="sr-only">'+g.card.name+', '+starWords(g.card.stars)+', '+(g.fresh?'new':'a double, '+many(g.scraps,'scrap'))+'</span></button>';
const sayPack=got=>{
 const fresh=got.cards.filter(g=>g.fresh).length,bits=got.cards.reduce((n,g)=>n+(g.scraps||0),0);
 return got.done?'That was the last one. All '+cardsIn(got.book.id).length+'!':got.sets.length?got.sets.map(x=>x.name).join(' and ')+' finished! A prize is waiting.':
  (fresh?many(fresh,'new card')+'.':'All doubles.')+(bits?' '+many(bits,'paper scrap')+(fresh?'.':' for a card you choose.'):'');
};

/* ---- The top of the Collection ---- */
export function cardsTop(s,draw,month,view){
 if(!s.cards)return '';
 const started=startedBooks(s),b=started.find(b=>b.id===view)||shownBook(s,month),all=cardsIn(b.id),n=countOf(s,b.id),wait=running(s,month)===b?packs(s,month):0,bits=scraps(s),keep=keepState(s,b),can=all.some(c=>canPick(s,b.id,c.n)),full=isFull(s,b.id),busy=!!running(s,month);
 // Every collection that has begun stays here. The running one is open first.
 return (started.length>1?'<div class="sh-tabs cp-books">'+started.map(x=>'<button data-action="cards-book" data-id="'+x.id+'" aria-pressed="'+(x===b)+'">'+x.name+(x!==b&&bookReady(s,x)?'<i class="cp-dot"></i><span class="sr-only">, a prize is waiting</span>':'')+'</button>').join('')+'</div>':'')+'<article class="sh-card cp-top"><header><span class="cp-mini" aria-hidden="true">'+(full?treasureArt(b.keep.id):packArt())+'</span><div><h2>'+b.name+'</h2><p>'+n+' of '+all.length+' cards</p>'+bar(n,all.length)+'</div></header>'+
  (wait?'<button class="tb-go" data-action="cards-open">Open a pack'+(wait>1?' · '+wait:'')+'</button>':'')+
  (keep==='ready'?'<button class="tb-go" data-action="cards-claim" data-id="'+b.id+'" data-set="keep">Collect the '+b.keep.name.toLowerCase()+'</button>':'')+
  '<div class="cp-row"><span class="cp-bits">'+scrapArt()+'<b>'+bits+'</b> paper '+(bits===1?'scrap':'scraps')+'</span>'+(full?'':'<button class="sh-plain" data-action="cards-pick"'+(can?'':' disabled')+'>Choose a card</button>')+'</div>'+
  (full?'<p class="cp-prize">'+(keep==='paid'?'✓ The '+b.keep.name.toLowerCase()+' is yours. ':'')+(busy?'':'The next collection comes with a later season.')+'</p>':'<p class="cp-prize">'+treasureArt(b.keep.id)+'<span>All '+all.length+' cards: <b>'+b.keep.name+'</b> for the office</span></p>')+'</article>'+
  '<div class="cl-sets cp-sets">'+b.sets.map((x,k)=>{const c=setCount(s,b.id,k),state=setState(s,b.id,k),face=all.slice(k*SIZE,k*SIZE+SIZE),top=face.filter(y=>has(s,b.id,y.n)&&!y.art.startsWith('boss')).at(-1)||face[0];
   return '<button class="sh-card cl-set'+(c?'':' none')+(state==='ready'?' ready':'')+'" data-action="cards-set" data-id="'+b.id+'" data-set="'+k+'"><span class="cl-art cp-art k-'+top.art.split(':')[0]+'" aria-hidden="true">'+artOf(top.art,draw)+'</span><b>'+x.name+'</b><small>'+(state==='paid'?'✓ Finished':c+' of '+SIZE)+'</small>'+bar(c,SIZE)+(state==='ready'?'<em>Prize!</em>':'')+'</button>'}).join('')+'</div>'+
  aboutCards();
}
// The chances and where packs come from, in plain words and always in sight.
const aboutCards=()=>'<article class="sh-card cp-about"><h2>How packs work</h2><p>You earn packs by playing. They are never for sale.</p><ul>'+WAYS.map(w=>'<li>'+w.name+'</li>').join('')+'</ul>'+
 '<p>A pack has '+PACK+' different cards. Out of 10 cards, about '+ODDS[0]+' have one star, '+ODDS[1]+' have two and '+ODDS[2]+' has three. Cards with the same stars are equally likely.</p><p>A double turns into paper scraps, one for each star. A card you choose costs 10 scraps for each star.</p></article>';

/* ---- Sheets ---- */
const row=(s,b,c,draw,now)=>{
 const own=has(s,b.id,c.n),price=priceOf(c);
 return '<li class="'+(own?'':'none')+(now===c.n?' now':'')+'">'+cardFace(c,draw,own)+'<div><b>'+c.name+'</b><small>'+starWords(c.stars)+'</small><p>'+(own?c.line:'Not found yet')+'</p>'+
  (own?'':'<button class="sh-plain" data-action="cards-take" data-id="'+b.id+'" data-card="'+c.n+'" '+(canPick(s,b.id,c.n)?'':'disabled')+'>'+scrapArt()+(canPick(s,b.id,c.n)?'Choose for '+price:scraps(s)+' of '+price+' scraps')+'</button>')+'</div></li>';
};
export function setSheet(s,id,k,draw,now=-1){
 const b=BOOKS.find(b=>b.id===id)||BOOKS[0],x=b.sets[k]||b.sets[0],at=b.sets.indexOf(x),state=setState(s,b.id,at);
 return '<div class="cp-sheet" data-cards="'+at+'"><h2>'+x.name+'</h2>'+
  (state==='ready'?'<button class="primary" data-action="cards-claim" data-id="'+b.id+'" data-set="'+at+'">Collect '+payName(x.pay)+'</button>':'<p class="cp-prize">'+payArt(x.pay)+'<span>'+(state==='paid'?'✓ Prize collected':'All five: <b>'+payName(x.pay)+'</b>')+'</span></p>')+
  '<ul>'+cardsIn(b.id).filter(c=>c.set===x).map(c=>row(s,b,c,draw,now)).join('')+'</ul></div>';
}
export function pickSheet(s,draw,month){
 const b=shownBook(s,month),list=cardsIn(b.id).filter(c=>!has(s,b.id,c.n)).sort((x,y)=>canPick(s,b.id,y.n)-canPick(s,b.id,x.n)||y.stars-x.stars);
 return '<div class="cp-sheet"><h2>Choose a card</h2><p class="cp-prize">'+scrapArt()+'<span>You have <b>'+many(scraps(s),'paper scrap')+'</b></span></p><ul>'+list.map(c=>row(s,b,c,draw)).join('')+'</ul></div>';
}
const keepSheet=keep=>'<div class="cp-sheet cp-won"><h2>'+keep.name+'</h2><span class="cp-big">'+treasureArt(keep.id)+'</span><p>'+keep.note+'</p><p>It stands on your map from now on.</p><button class="primary" data-action="close">Lovely</button></div>';

/* ---- On the map ---- */
// For the one place above Play, after everything else that could stand there.
export const packPrompt=(s,month)=>{const n=packs(s,month);return n?{art:packArt(),name:n>1?n+' card packs':'A card pack',note:'Tap to open'}:null};
// What My things says about the Collection, or null for the usual line.
export const cardsNote=(s,month)=>{const n=packs(s,month);return !s.cards?null:n?many(n,'pack')+' to open':prizesReady(s)?'Prize to collect!':null};
export const cardsGain=(s,month)=>packs(s,month)?{art:'<span class="cp-gain">'+packArt()+'</span>',text:'Card pack'}:null;
// Falls in from above when nothing else is going on. later.mjs says when it comes and goes.
export function packSlip(n,{moving=true}={}){
 const el=document.createElement('button');el.className='cp-slip'+(moving?'':' calm');el.dataset.action='cards-open';
 el.innerHTML=packArt()+'<span><b>'+(n>1?n+' card packs':'A card pack')+'</b><small>Tap to open</small></span>';
 document.body.append(el);return {el,ms:5200};
}

/* ---- Doing it ---- */
// After a finished world the map still moves, and a cup or a letter may come first. Those have the screen.
const SETTLE=2200;
export function createCards({save,draw,modal,closeModal,render,persist,sound,buzz,toast,moving,tab,done,later}){
 let told=false,asked=false,view,timers=[],last=null;
 const $=q=>document.querySelector('#modal '+q),stop=()=>{timers.forEach(clearTimeout);timers=[]};
 const at=(ms,f)=>timers.push(setTimeout(()=>{if($('.cp-open'))f()},ms));
 function show(first){stop();fetchFurniture();last=null;const book=running(save());modal(packCard(first,book,!countOf(save(),book.id)),false,'dk-dialog cp-dialog');if(!moving())$('.cp-open').classList.add('calm');sound('turn')}
 function finish(){
  const root=$('.cp-open');if(!root||root.dataset.pack==='done')return;
  stop();root.dataset.pack='done';const left=packs(save()),{book,sets,done}=last;
  $('.cp-foot').innerHTML='<p class="cp-tap" role="status">'+sayPack(last)+'</p><div class="cp-go">'+
   (done||sets.length?'<button class="dk-go" data-action="cards-prize" data-id="'+book.id+'" data-set="'+(done?'keep':book.sets.indexOf(sets[0]))+'">See the prize</button>':left?'<button class="dk-go" data-action="cards-next">Next pack · '+left+'</button>':'<button class="dk-go" data-action="cards-done">Lovely</button>')+
   (done||sets.length||left?'<button class="dk-plain" data-action="cards-done">Close</button>':'')+'</div>';
  root.querySelector('.dk-go').focus({preventScroll:true});
  if(done)sound('win');else if(sets.length)sound('goal');
 }
 function tear(){
  const root=$('.cp-open');if(!root)return;
  if(root.dataset.pack!=='closed'){finish();return}
  // The cards are in the save before the paper moves.
  const s=save();last=openPack(s);if(!last){leave();return}persist();
  // The rarest turn last.
  last.cards.sort((a,b)=>a.card.stars-b.card.stars);
  $('.cp-hand').innerHTML=last.cards.map((g,i)=>faceUp(g,i,draw)).join('');
  $('.cp-foot').innerHTML='<p class="cp-tap">&nbsp;</p>';root.dataset.pack='open';sound('unfold');buzz(15);
  if(!moving()){finish();return}
  last.cards.forEach((g,i)=>at(SHOW.first+i*SHOW.each,()=>{sound(g.fresh&&g.card.stars===3?'goal':'turn');if(g.fresh)buzz(8)}));
  if(last.cards.some(g=>!g.fresh))at(SHOW.scraps,()=>sound('gift'));
  at(SHOW.end,finish);
 }
 function leave(){stop();const first=!!$('[data-intro]');if(first)done();else closeModal();if(tab()!=='play')render()}
 const sheet=html=>modal(html,true);
 return {
  // The first one is a card of its own, between two levels. True when it is on the screen.
  offer(level,then){const s=save();if(!welcomeDue(s)||level())return false;welcome(s);persist();then?.();told=true;show(true);return true},
  // Once a visit, when a pack is waiting and the place above Play is busy with something else. It takes its turn
  // in the news queue. On a board it is dropped, and the next map asks again.
  // Something that covers it too soon only puts it off: later.mjs brings back what nobody could read.
  tell(){const n=packs(save());if(n&&!told&&!asked){asked=true;setTimeout(()=>{const n=packs(save());if(n&&!told)later().add({kind:'pack',n})},SETTLE)}},
  slip(){const n=packs(save());if(tab()!=='map'){asked=false;return null}if(!n||told||document.querySelector('[data-due=pack]'))return null;sound('unfold');return packSlip(n,{moving:moving()})},
  // A tap outside the buttons tears the paper or ends the show.
  tap(e){const root=e.target.closest?.('.cp-open');if(!root||e.target.closest(root.dataset.pack==='done'?'button':'button:not(.cp-pack,.cp-slot)'))return false;if(root.dataset.pack!=='done')tear();return true},
  get view(){return view},
  close(){if(!$('.cp-open'))return false;if(last&&$('.cp-open').dataset.pack!=='done')finish();else leave();return true},
  act(a,d,b){
   const s=save();
   if(a==='cards-open'){later().told('pack');if(packs(s)){told=true;show(false)}}
   else if(a==='cards-tear')return true; // tap() has done it.
   // A card that is tapped tells its line, and a second tap puts it away.
   else if(a==='cards-line'){for(const x of document.querySelectorAll('#modal .cp-slot'))x.classList.toggle('told',x===b&&!x.classList.contains('told'))}
   else if(a==='cards-book'){view=d.id;render()}
   else if(a==='cards-next')show(false);
   else if(a==='cards-done')leave();
   else if(a==='cards-set')sheet(setSheet(s,d.id,+d.set,draw));
   else if(a==='cards-prize'){const first=!!$('[data-intro]');stop();if(first)done();if(d.set==='keep'){const won=claim(s,d.id,'keep');persist();if(won)sheet(keepSheet(won.keep))}else sheet(setSheet(s,d.id,+d.set,draw));if(tab()!=='play')render()}
   else if(a==='cards-pick')sheet(pickSheet(s,draw));
   else if(a==='cards-take'){
    const c=pick(s,d.id,+d.card);if(!c)return true;view=d.id;
    persist();render();sound('goal');buzz(20);sheet(setSheet(s,d.id,Math.floor(c.n/SIZE),draw,c.n));document.querySelector('#modal .now')?.scrollIntoView({block:'nearest'});
   }else if(a==='cards-claim'){
    const won=claim(s,d.id,d.set==='keep'?'keep':+d.set);if(!won)return true;
    persist();render();sound('gift');buzz(20);
    if(won.keep)sheet(keepSheet(won.keep));else{if($('.cp-sheet'))sheet(setSheet(s,d.id,+d.set,draw));toast('Set finished · +'+payName(won))}
   }else return false;
   return true;
  }
 };
}
