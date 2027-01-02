// Small signs of life on a resting board: a leaf tip curls, a flame flickers, a moon rocks.
// One piece at a time, now and then two far apart. It never points at a move, and it stops
// for hints, moves, cards, a hidden page, a long rest, a low battery and reduced motion.
// Timers and CSS only. Nothing here reads or writes the game.
const layer=cls=>'<i class="life '+cls+'"></i>';
// The moves each piece can make: [class on the piece, layers laid over it, length in ms].
export const PIECES=[
 ['',layer('l-orange')+layer('l-yellow'),1500],
 ['',layer('l-facet')+layer('l-facet l-late'),1500],
 ['life-cut',layer('l-top')+layer('l-foot'),760],
 ['life-cut',layer('l-body')+layer('l-tip'),1900],
 ['life-rock','',1800],
 ['life-cut',layer('l-curl')+layer('l-tail'),1700]
];
export const SHEEN=['','<i class="life l-grain"><b></b></i>',1500];
// What each obstacle does on its own. Anything not named lifts a corner, like paper.
const KINDS={
 glint:['frost','laminate','bubble','foil','safe','vault','staple','colorlock','spotlight','cabinet'],
 ooze:['slime','glue','ink','pod'],
 hum:['printer','copier','shredder','clock','press','overtime','mailbox','scorch'],
 hop:['crate','archivebox','desk','corrugated','cache'],
 sway:['lanyard','wax','magnet','ribbon','cocoon']
};
const LENGTH={glint:1500,ooze:1900,hum:700,hop:900,sway:1900,lift:1700};
export const obstacleMove=id=>Object.keys(KINDS).find(k=>KINDS[k].includes(id))||'lift';

const FIRST=[1300,2100],GAP=[2400,4300],REST=45000;
const between=([a,b])=>a+Math.random()*(b-a);
const any=list=>list[Math.floor(Math.random()*list.length)];
// A label that points at a piece, or a power being aimed, has the board to itself.
const SPEAKING='.mk-tag,.mk-ring,.mk-note,.fo-tip,.dk-call,.dk-mate.active';
const MARKED='.hint,.quiet-hint,.teacher,.lesson-end,.selected,.inspecting,.refused,.boosttarget,.foldable,.dim,.sk-hit';

export function paperLife({board,quiet}){
 let timer=0,awake=0,last=-1,cells=0,low=()=>false,acts=[];
 if(typeof document==='undefined')return {wake(){},calm(){}};
 try{navigator.getBattery?.().then(b=>{low=()=>!b.charging&&b.level<=.2},()=>{})}catch{}
 const root=document.documentElement,still=window.matchMedia('(prefers-reduced-motion:reduce)');
 const allowed=()=>!still.matches&&!root.classList.contains('still')&&!root.classList.contains('easy')&&!low();
 const calm=()=>{for(const end of acts.splice(0))end()};
 function act(el,cls,html,time){
  if(cls)el.classList.add(cls);
  if(html)el.insertAdjacentHTML('beforeend',html);
  const made=html?[...el.children].filter(x=>x.classList.contains('life')):[];
  const end=()=>{clearTimeout(t);for(const x of made)x.remove();if(cls)el.classList.remove(cls)};
  const t=setTimeout(()=>{acts=acts.filter(x=>x!==end);end()},time);
  acts.push(end);
 }
 // Returns what was played, so a second one can keep its distance and differ.
 function play(b,not){
  const all=[...b.children],cols=Math.round(Math.sqrt(all.length));
  const far=i=>!not||Math.max(Math.abs(i%cols-not.i%cols),Math.abs(Math.floor(i/cols)-Math.floor(not.i/cols)))>2;
  const pool=all.flatMap((cell,i)=>{
   if(i===last||!far(i)||cell.matches('.hole,.cropped,.folded-cell,.special-slot'))return [];
   const mat=cell.querySelector(':scope>.mat'),gem=cell.querySelector(':scope>.piece>.gem');
   const kind=mat?mat.dataset.ob:gem?.className.match(/\bc([0-5])\b/)?.[1];
   return kind===undefined||kind===not?.kind?[]:[{i,cell,mat,gem,kind}];
  });
  // Choose a kind first, so a board full of one colour still shows some variety.
  const kind=any([...new Set(pool.map(x=>x.kind))]),one=any(pool.filter(x=>x.kind===kind));
  if(!one)return null;
  last=one.i;
  if(one.mat){
   const move=obstacleMove(one.kind);
   act(one.mat,'life-'+move,move==='glint'?'<i class="life l-glint"><b></b></i>':'',LENGTH[move]);
  }else act(one.gem,...(Math.random()<.2?SHEEN:PIECES[+one.kind]));
  return one;
 }
 function tick(){
  timer=0;
  if(document.hidden||Date.now()-awake>REST)return;
  const b=board();if(!b?.isConnected)return;
  if(!acts.length&&allowed()&&quiet()&&!b.querySelector(MARKED)&&!document.querySelector(SPEAKING)){
   const one=play(b);if(one&&Math.random()<.25)play(b,one);
  }
  timer=setTimeout(tick,between(GAP));
 }
 // Called when the board comes to rest, and when the player touches anything.
 function wake(){awake=Date.now();clearTimeout(timer);timer=setTimeout(tick,between(FIRST))}
 document.addEventListener('pointerdown',()=>{calm();if(board())wake()},{capture:true,passive:true});
 document.addEventListener('keydown',()=>{calm();if(board())wake()},true);
 document.addEventListener('visibilitychange',()=>{calm();clearTimeout(timer);if(!document.hidden&&board())wake()});
 return {wake,calm};
}
