// Only in the preview build. It has its own storage names, so a real game on the same address is
// never read or written. It asks where to start, and sends nothing.
export const SPACE='unfolded-preview-',SAVE=SPACE+'save-v1',CHOSEN=SPACE+'start';
export const STARTS=[
 {id:'new',level:1,name:'New player',text:'From the very first level.'},
 {id:'l52',level:52,name:'Level 52',text:'Five worlds done, and a floor at HQ with one spot left.'},
 {id:'l151',level:151,name:'Level 151',text:'Fifteen worlds done, and most things are open.'},
 {id:'l1594',level:1594,name:'Level 1,594 with coins',text:'A long career, 23,800 coins, and HQ to fit out.'}
];
const SEEN='air archivebox audit blackout bomb boss bubble cabinet cache carbon cargo clock cocoon coins col colorlock contract copier corrugated crane crate crease crew current desk docket dragon elementseal envelope fan flap foil fold fold-accordion fold-book fold-copy fold-fusion fold-tear folds frost glue ink intro kite laminate lanyard magnet mailbox memo mix overtime paperwork payroll permit plane pod portals press printer prism receipt restore ribbon row safe scorch seams shredder shuffle shutter skill slime socket spotlight stamp staple tape vault wax wind'.split(' ');
// When things opened for people who played the busier office before this one.
const OPENED={shuffle:3,tools:7,card:13,staff:19,payday:21,shredder:29,streak:36,hq:43,gold:49,stamps:57,seals:64,trips:72,mail:78,daily:86,races:93,events:102,shifts:109,games:123,goals:129};
const MORE={
 52:{coins:1250,streak:3,staff:[0,1,2,3,4],equipped:1,tools:[6,3,2],medals:8,rooms:{0:'112'},fit:{spots:'0002'}},
 151:{coins:13800,streak:6,staff:[0,1,2,3,4,5,6,7,8,9,10,11,19,20,21],equipped:11,tools:[48,18,18],medals:12},
 1594:{coins:23800,streak:37,staff:[...Array(24).keys()],equipped:22,tools:[38,21,17],medals:16}
};
const to=(n,f,from=1)=>Object.fromEntries(Array.from({length:Math.max(0,n-from+1)},(_,i)=>f(i+from)));
// An office like one that was really played: every level won, each Payday paid, all tips seen.
export function startSave(level){
 const m=MORE[level];if(!m)return null;
 const wins=level-1,worlds=Math.floor(wins/10),[cut,cross,prism]=m.tools;
 return {version:2,mode:'journey',coins:m.coins,highest:level,stars:to(wins,l=>[l,l%5?3:2]),streak:m.streak,
  companions:Object.fromEntries(m.staff.map(i=>[i,level>1000?5+i%3:1])),equipped:m.equipped,boosts:{cut,cross,prism},journey:null,
  bests:to(wins,l=>[l,3000+l%7*140+Math.min(l,900)]),medals:to(m.medals,i=>[i-1,true]),seen:Object.fromEntries(SEEN.map(k=>[k,true])),
  milestones:Object.fromEntries(Array.from({length:worlds},(_,w)=>[3,6,10].map(k=>[w+'-'+k,true])).flat()),
  stamps:to(worlds-1,w=>[w,5000],6),paydays:{...to(worlds,w=>[w,110]),'-1':100},
  stats:{clears:wins*160,made:wins*8,fired:wins*7,paired:wins*2,bestChain:8,score:wins*4000,skills:wins,prisms:wins,dailies:Math.min(40,Math.floor(wins/10))},
  schedule:{open:Object.fromEntries(Object.entries(OPENED).filter(([,at])=>at<=level))},path:{from:1,skip:0,world:worlds},
  events:{cards:{},weeks:{},best:{},met:2},extras:{found:{},rooms:m.rooms||{},rivals:{},mixes:{},read:{}},...(m.fit?{fit:m.fit}:{})};
}
const store=()=>globalThis.localStorage;
// Clears this preview's own names and nothing else, then leaves the chosen office ready to open.
export function begin(id,box=store()){
 const x=STARTS.find(x=>x.id===id);if(!x)return false;
 const old=[];for(let i=0;i<box.length;i++){const k=box.key(i);if(k.startsWith(SPACE))old.push(k)}
 for(const k of old)box.removeItem(k);
 if(x.level>1)box.setItem(SAVE,JSON.stringify(startSave(x.level)));
 box.setItem(CHOSEN,id);
 return true;
}
export const sheet=back=>'<div class="pv-paper" role="dialog" aria-modal="true" aria-labelledby="pv-title"><small>Preview</small><h1 id="pv-title">Where do you want to start?</h1><p>This is a separate copy. Your real game stays as it is.</p>'+
 STARTS.map(x=>'<button type="button" data-start="'+x.id+'"><b>'+x.name+'</b><span>'+x.text+'</span></button>').join('')+
 (back?'<p>Another start replaces this preview game.</p><button type="button" class="pv-back" data-start="">Keep playing this one</button>':'')+'</div>';
// Shows the choice and waits for it. True when a new office was picked.
export function choose(back=false){
 return new Promise(done=>{
  const was=document.activeElement,box=document.createElement('div');box.className='pv-start';box.innerHTML=sheet(back);document.body.append(box);
  const app=document.getElementById('app');if(app)app.inert=true;
  const end=id=>{const ok=!!id&&begin(id);if(id&&!ok)return;box.remove();if(app)app.inert=false;if(!ok)was?.focus?.();done(ok)};
  box.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-start]');if(b)end(b.dataset.start)});
  box.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'&&back)end('')});
  box.querySelector('button').focus({preventScroll:true});
 });
}
export const previewRow=()=>'<div class="setting pv-row"><span>Preview<small>A separate copy. Nothing is sent, and your real game stays as it is.</small></span><button type="button" class="secondary" data-action="preview-start">New start</button></div>';
// The game imports this first, so it only opens its save once a start was chosen. Then the page loads
// again, because a far office needs more levels than a new one (see `ahead` in index.html).
let asked=true;try{asked=typeof document==='undefined'||!!store().getItem(CHOSEN)}catch{}
if(!asked){await choose();location.reload();await new Promise(()=>{})}
