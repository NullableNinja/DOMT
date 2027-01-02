// How a boss makes his entrance and how he takes it: he leans over his card, the two of you meet on a torn
// sheet, and he has something to say when a strike lands. Only a show. Nothing here reads or changes a rule,
// a board or a save, and nothing makes the next move wait.
import {BOSSES} from './office.mjs';
import {BIG,bigBoss} from './big-bosses.mjs';
import {bossAt} from './boss-order.mjs';
import {stick} from './sticks.mjs';
import {saying} from './quiet.mjs';

/* ---- What each of them looks like ---- */
// trim: the color of his card and its shadow. hand: what he holds on with, its color and the shade of its folds.
// lid: the color of his eyelids. eyes: where his eyes are on the smug portrait, in percent: left, top, width, height.
export const LOOKS={
 1:{trim:['#d94e24','#8f2b12'],hand:['wing','#e0352b','#a51f1a'],lid:'#d32d26',eyes:[[36,49,14,8],[59,43.5,10,8.5]]},
 2:{trim:['#b07035','#70431b'],hand:['mitt','#cf9657','#9a6632'],lid:'#2c1b12',lash:'#ffe066',eyes:[[40.5,51.5,11,9],[60.5,51.5,11,9]]},
 3:{trim:['#7b4526','#472411'],hand:['wing','#8f4f29','#5f3118'],lid:'#efc890',eyes:[[24.5,56.5,21,8],[56,57,21,8]]},
 4:{trim:['#a86d12','#6b4307'],hand:['mitt','#e0a32c','#a8700f'],lid:'#6d3a36',eyes:[[38,42,17.5,12],[60,39.5,16,12]]},
 6:{trim:['#8b3bb4','#551e76'],hand:['mitt','#9f45ca','#6f2893'],lid:'#9138bd',eyes:[[27.5,49.5,21,13.5],[58,45,19,14]]},
 7:{trim:['#7a4a86','#4a2954'],hand:['paw','#f4eaec','#cdb9c4'],lid:'#eadfe3',eyes:[[28.5,47,17.5,8.5],[57,46,18,9]]},
 8:{trim:['#a66f31','#6b4317'],hand:['paw','#cf9f63','#9b6d38'],lid:'#c6955a',eyes:[[33,48,13.5,8.5],[60,47,12,9]]},
 9:{trim:['#3a4778','#1e274a'],hand:['wing','#323a5e','#1c2240'],lid:'#2c3354',eyes:[[32.5,42.5,19,10.5],[63,40,15,11]]},
 10:{trim:['#cf3f67','#87203e'],hand:['paw','#f893ab','#cf5f7e'],lid:'#f48fa7',eyes:[[30,51,14.5,9.5],[56.5,49.5,14.5,9.5]]},
 12:{trim:['#8d2f3c','#561923'],hand:['paw','#efcb8c','#b98f4d'],lid:'#f3cd98',eyes:[[33.5,58.5,9,6.5],[58,56.5,13,7.5]]},
 14:{trim:['#7f6557','#4b3930'],hand:['paw','#cbaea0','#937669'],lid:'#dcc3b3',eyes:[[29.5,50,20,13],[56,49,17,12.5]]},
 15:{trim:['#c8262e','#7d1218'],hand:['mitt','#453a40','#241c21'],lid:'#cf2a31',eyes:[[21,51.5,20,11],[52,50,20.5,11]]},
 16:{trim:['#4a841b','#2b530c'],hand:['claw','#9bcf24','#62911a'],lid:'#93c81f',eyes:[[30.5,51,26.5,14],[73,45,15,14]]},
 18:{trim:['#2f8257','#165032'],hand:['mitt','#8fd6a3','#559c6c'],lid:'#f5e6c6',eyes:[[37,48.5,11,9],[62.5,48,11,9]]},
 19:{trim:['#6b3596','#40195e'],hand:['mitt','#9450c2','#643088'],lid:'#8f49bd',eyes:[[33.5,41.5,13.5,10],[67,42,9.5,10]]},
 20:{trim:['#1f6fc4','#103f77'],hand:['wing','#4db0ec','#2577b4'],lid:'#329fe0',eyes:[[33.5,44,17,10],[61,37,12,11.5]]},
 21:{trim:['#b92a31','#701217'],hand:['claw','#d8383d','#961f25'],lid:'#cf3135',eyes:[[27,27.5,18.5,10],[49.5,20,13.5,10]]},
 23:{trim:['#5a4763','#30243a'],hand:['paw','#3b353b','#1b171b'],lid:'#363134',eyes:[[24.5,49.5,23,9],[55.5,48.5,22.5,9]]},
 24:{trim:['#b92c2b','#741716'],hand:['paw','#dc4540','#9c2724'],lid:'#c83835',eyes:[[29.5,62,17,8.5],[56,61,16,9]]}
};
const PLAIN={trim:['#d8323f','#96202d'],hand:['mitt','#d8323f','#96202d'],lid:'#0000',eyes:[]};
export const lookOf=id=>LOOKS[id]||PLAIN;
export const trimOf=id=>{const [a,b]=lookOf(id).trim;return '--who:'+a+';--whod:'+b};

/* ---- He leans over his card ---- */
// Folded from one sheet like their faces: every finger has a light and a dark side, and the back of the hand
// three planes. The light comes from the upper left. No outline, only the shadow on the card.
const tone=(hex,k)=>'#'+[1,3,5].map(i=>{const v=parseInt(hex.slice(i,i+2),16);return Math.round(k<0?v*(1+k):v+(255-v)*k).toString(16).padStart(2,'0')}).join('');
const poly=(pts,fill)=>'<path d="M'+pts.map(p=>p.map(v=>+v.toFixed(1)).join(' ')).join('L')+'z" fill="'+fill+'" stroke="'+fill+'" stroke-width=".7" stroke-linejoin="round"/>';
// n: how many fingers. tip: how far they narrow. long: how far down they reach, one value each.
const HANDS={paw:{n:4,tip:.3,long:[43,49,49,42]},mitt:{n:3,tip:.24,long:[43,49,43]},wing:{n:4,tip:.5,long:[44,54,52,42]},claw:{n:3,tip:.36,long:[41,46,41],nails:true}};
const drawn=([kind,color,fold])=>{
 const h=HANDS[kind],wide=66/h.n,light=tone(color,.2),dark=tone(fold,.12);
 const fingers=h.long.map((low,k)=>{
  const a=3+k*wide,b=a+wide-1.2,mid=a+wide*.46,y=18,bend=low-9,l=a+wide*h.tip,r=b-wide*h.tip;
  return (h.nails?poly([[l-1,low-2],[r+1,low-2],[(l+r)/2,low+8]],'#fff2d8')+poly([[(l+r)/2,low-2],[r+1,low-2],[(l+r)/2,low+8]],'#d9c19a'):'')+
   poly([[a,y],[mid,y],[mid,low],[l,low],[a,bend]],k%2?color:light)+poly([[mid,y],[b,y],[b,bend],[Math.max(r,mid),low],[mid,low]],k%2?fold:dark);
 }).join('');
 return fingers+poly([[2,21],[13,7],[28,2],[25,25],[6,27]],light)+poly([[28,2],[48,3],[46,24],[25,25]],color)+poly([[48,3],[61,8],[70,21],[66,27],[46,24]],dark);
};
const hand=(h,side)=>'<svg class="bs-hand '+side+'" viewBox="0 0 72 56" aria-hidden="true">'+drawn(h)+'</svg>';
export const hands=id=>{const h=lookOf(id).hand;return hand(h,'l')+hand(h,'r')};
// On a phone held sideways he leans over the sign with the level instead, and holds on there.
export const leaning=(id,art)=>{
 const k=lookOf(id);
 return '<div class="bs-lean">'+art+'<span class="bs-lids" aria-hidden="true">'+k.eyes.map(([x,y,w,h])=>'<i style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%;--lid:'+k.lid+(k.lash?';--lash:'+k.lash:'')+'"></i>').join('')+'</span></div><div class="bs-side">'+hands(id)+'</div>';
};

/* ---- The meeting ---- */
// How long it lasts at most, when the stamp comes down and when the sheet tears apart, in milliseconds.
export const MEET={stamp:400,tear:1080,end:1300,still:1000};
// Who gets one: the thirteen big bosses, and everybody else the first time they sit at the end of a world.
// A first try only. Redline brings a scene of his own, in which the two already stand face to face.
const met=new Set();
const figure=level=>BOSSES[bossAt(level)]?.sprite;
export function meets(save,s){
 if(save.mode!=='journey'||s.boss==null||s.turn||s.introduced||s.level%10||s.level>1000||s.custom||s.testId||s.shift)return false;
 const b=BOSSES[s.boss],help=save.benefits?.help;
 if(b.rival||met.has(s.level)||help?.level===s.level&&help.losses>0)return false;
 if(bigBoss(s))return true;
 for(let l=10;l<s.level;l+=10)if(!BIG[l]&&figure(l)===b.sprite||BIG[l]&&BOSSES[bossAt(l)].sprite===b.sprite)return false;
 return true;
}
// A torn edge from the lower left to the upper right, the same on both halves, in percent of the screen.
const TEAR=[[0.0,64.3],[4.6,60.4],[8.4,59.6],[12.5,58.8],[16.3,59.6],[19.4,56.1],[22.9,54.7],[27.6,53.8],[29.7,54.6],[33.4,52.4],[37.8,50.3],[41.8,49.7],[46.6,49.1],[51.1,46.8],[54.8,47.7],[57.5,45.6],[61.1,44.0],[65.9,43.3],[70.0,44.2],[72.3,43.1],[75.9,39.1],[80.4,39.9],[85.3,39.3],[89.3,37.7],[91.5,35.8],[95.5,35.9],[100.0,35.5]];
const cut=(list,up)=>'polygon('+(up?[[0,0],...list,[100,0]]:[[0,100],...list,[100,100]]).map(([x,y])=>x+'% '+y+'%').join()+')';
const lift=(d,dx=0)=>TEAR.map(([x,y],k)=>[x,y+d+(k%2?dx:-dx)]);
export function meetingArt(id,boss,mate){
 return '<span class="bm-half up"><span class="bm-rim" style="clip-path:'+cut(lift(1.1,.5),true)+'"></span><span class="bm-room" style="clip-path:'+cut(TEAR,true)+'"></span><span class="bm-man">'+stick(boss.art,{kind:'pencil'})+'</span></span>'+
  '<span class="bm-half down"><span class="bm-rim" style="clip-path:'+cut(lift(-.1,.5),false)+'"></span><span class="bm-room" style="clip-path:'+cut(lift(1.1),false)+'"></span><span class="bm-man">'+stick(mate.art)+'</span><span class="bm-name">'+mate.name+'</span></span>'+
  '<span class="bm-name of-boss">'+boss.name+'</span><span class="bm-stamp">VS</span>';
}
// Comes back when it is over. A tap, a key or the clock ends it, whichever is first.
export function meeting({s,boss,mate,root,motion=true,thump=()=>{},wait=(f,ms)=>setTimeout(f,ms)}){
 if(!root)return Promise.resolve();
 met.add(s.level);
 const el=document.createElement('button');
 el.type='button';el.className='bm'+(motion?'':' still');el.style.cssText=trimOf(boss.id);
 el.setAttribute('aria-label',boss.name+' against '+mate.name+'. Start now');el.innerHTML=meetingArt(boss.id,boss,mate);
 root.append(el);
 return new Promise(done=>{
  let over=false;
  const end=()=>{if(over)return;over=true;document.removeEventListener('keydown',end,true);el.remove();done()};
  // The finger that ends it belongs to this screen, not to the piece below.
  el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();end()});el.addEventListener('click',end);
  document.addEventListener('keydown',end,true);
  wait(()=>{if(!over)thump()},motion?MEET.stamp:0);
  if(motion)wait(()=>el.classList.add('tear'),MEET.tear);
  wait(end,motion?MEET.end:MEET.still);
 });
}

/* ---- What he has to say ---- */
const LINES={
 1:['Too hot for you?','Mind the sparks!'],2:['Special delivery!','Sign here, please.'],3:['Take notes.','That was a quiz.'],
 4:['Crunch!','Any leftovers?'],6:['Odd, isn’t it?','Left foot first!'],7:['That will cost you.','Keep the change.'],
 8:['I counted on that.','Carry the one!'],9:['Noted.','I have more forms.'],10:['Isn’t this fun?','Team spirit!'],
 12:['I did warn you.','As per my last memo.'],14:['Achoo. Not sorry.','File that!'],15:['Nom.','Oops. Shredded.'],
 16:['Not a bug. Me!','Try off and on.'],18:['Reopened!','Now serving: me.'],19:['Coming through!','Approved. By me.'],
 20:['You’ve got mail!','Reply to all!'],21:['Ka-chunk!','That will hold.'],23:['Meeting adjourned.','Great teamwork. Mine.'],
 24:['Rules are rules.','Tape fixes everything.']
};
export const linesOf=id=>LINES[id]||[];
let strikes={key:'',n:0},bubble=null;
// The first strike gets a line, then every third. After a meeting the first one is the line his card left out.
export function teaseFor(s,key=s.level+' '+s.boss){
 if(strikes.key!==key||s.turn<strikes.turn)strikes={key,n:0};
 strikes.turn=s.turn;const n=strikes.n++,b=BOSSES[s.boss],own=linesOf(b?.sprite);
 if(n%3||!own.length)return '';
 return !n&&met.has(s.level)?b.intro:own[n/3%own.length];
}
export function hush(){bubble?.remove();bubble=null}
// He speaks above his name, or under his card where that stands beside the board. His health, the score and every
// piece stay in sight, and his next hit cuts him short.
// Beside the board: as far down as `floor` lets it, and never up over `roof`.
export const sayTop=(card,height,floor,roof)=>Math.max(roof,Math.min(card+12,floor-height));
export function say(hud,text){
 const at=hud?.querySelector('.boss-text'),root=hud?.closest('.dk');hush();if(!text||!at||!root||saying())return;
 const r=at.getBoundingClientRect(),bar=(at.querySelector('.hpbar')||at).getBoundingClientRect(),card=hud.getBoundingClientRect(),board=root.querySelector('#board')?.getBoundingClientRect(),desk=root.getBoundingClientRect(),el=bubble=document.createElement('p'),beside=board&&card.right<=board.left+4;
 el.className='bs-say'+(text.length>34?' long':'')+(beside?' beside':'');el.setAttribute('aria-hidden','true');el.textContent='“'+text+'”';
 el.style.cssText=beside?'left:'+(card.left-desk.left+6)+'px;top:'+(card.bottom-desk.top+12)+'px;width:'+(card.width-12)+'px':'left:'+(r.left-desk.left-4)+'px;bottom:'+(desk.bottom-bar.top+5)+'px;width:'+(r.width+8)+'px';
 root.append(el);
 // A very low screen has no room under the card: there he talks over his own next step, which has only just begun to count.
 if(beside){const score=root.querySelector('.dk-line')?.getBoundingClientRect(),under=score&&score.height&&score.left<card.right&&score.top>=card.bottom,
   floor=(under?Math.min(score.top,innerHeight):innerHeight)-6,roof=bar.bottom+6;
  if(el.offsetHeight>floor-roof)el.classList.add('long','tight');
  el.style.top=sayTop(card.bottom,el.offsetHeight,floor,roof)-desk.top+'px'}
 setTimeout(()=>{if(bubble===el)hush()},text.length>34?2800:1500);
}
// A blocked mark annoys him: a scribble over his head, no words.
export function sulk(hud,motion=true){
 const face=hud?.querySelector('.boss-hud .boss-art,.boss-hud .creature'),root=hud?.closest('.dk');if(!face||!root||!motion)return;
 const r=face.getBoundingClientRect(),desk=root.getBoundingClientRect(),el=document.createElement('span');
 el.className='bs-cross';el.setAttribute('aria-hidden','true');el.style.cssText='left:'+(r.right-desk.left-12)+'px;top:'+(r.top-desk.top-4)+'px';
 el.innerHTML='<svg viewBox="0 0 40 40"><path d="M7 21c-2-15 23-18 24-4 1 12-17 15-18 5-1-8 11-10 12-2 0 5-6 6-7 2m8-13 7 9m-4 9 6 7" /></svg>';
 root.append(el);setTimeout(()=>el.remove(),720);
}

/* ---- What a hit knocks off him ---- */
// Hats that come off in one piece, cut out of the picture of him being hit.
const HATS={
 3:[[20,20],[46,7],[73,20],[70,31],[61,31],[58,26.5],[45,25.5],[32,28.5],[30,23]],
 20:[[17.5,32],[27,13],[40,9],[53,10],[63.5,16],[60,24],[43,26.5],[26,41],[19,40]],
 23:[[26,25],[31,25],[35,19.5],[39,23.5],[45,21.5],[43.5,30.5],[28.5,33]]
};
const shape=list=>list.map(([x,y])=>x+'% '+y+'%').join();
export const HARD=.72;
// way: which way the hit pushes him. What comes off flies on in that direction.
export function knockOff(face,root,way,strong){
 if(!face?.animate||!root)return;
 const r=face.getBoundingClientRect(),desk=root.getBoundingClientRect(),hat=HATS[face.dataset.boss],pic=face.querySelector(':scope>i');
 if(hat&&pic&&face.matches('.on[data-pose=hurt]')){
  const el=document.createElement('div');el.className='bs-hat';el.setAttribute('aria-hidden','true');
  el.style.cssText='left:'+(r.left-desk.left)+'px;top:'+(r.top-desk.top)+'px;width:'+r.width+'px;height:'+r.height+'px';
  const copy=face.cloneNode(false),i=pic.cloneNode(false);i.style.clipPath='polygon('+shape(hat)+')';copy.append(i);el.append(copy);root.append(el);
  const off='polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,'+shape([...hat,hat[0]])+',0 0)';
  pic.animate([{clipPath:off},{clipPath:off}],{duration:560});
  const x=way.x*r.width*.55;
  el.animate([{transform:'none',easing:'cubic-bezier(.1,.6,.4,1)'},{transform:'translate('+x+'px,'+-r.height*.5+'px) rotate('+way.x*70+'deg)',offset:.45,easing:'cubic-bezier(.6,0,.9,.5)'},{transform:'translate(0,-6%)',offset:.88},{transform:'none'}],{duration:560}).finished.catch(()=>{}).finally(()=>el.remove());
 }
 for(let k=0;k<(strong?5:3);k++){
  const el=document.createElement('i');el.className='bs-page';el.setAttribute('aria-hidden','true');
  el.style.cssText='left:'+(r.left-desk.left+r.width*(.3+.1*k))+'px;top:'+(r.top-desk.top+r.height*.5)+'px';root.append(el);
  const x=(way.x*.8+(k-2)*.28)*r.width,y=-r.height*(.45+k%3*.16),turn=(k%2?-1:1)*(120+k*50);
  el.animate([{transform:'scale(.6)',opacity:1,easing:'cubic-bezier(.1,.7,.5,1)'},{transform:'translate('+x*.7+'px,'+y+'px) rotate('+turn*.5+'deg)',opacity:1,offset:.38,easing:'ease-in'},{transform:'translate('+x*1.25+'px,'+r.height*.55+'px) rotateX(70deg) rotate('+turn+'deg)',opacity:0}],{duration:620+k*45,fill:'both'}).finished.catch(()=>{}).finally(()=>el.remove());
 }
}
