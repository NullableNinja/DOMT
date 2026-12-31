import {bonusInfo} from './bonus.mjs';
import {gem} from './art.mjs';
import {COMP,BOSSES,DEPARTMENTS} from './office.mjs';
const tint=['#257764','#9d4d15','#a03256','#703f83','#355792','#5d4762'];
const titles=['First class','Express','Special issue','Gold leaf','Director’s seal'];
export function stampArt(n){
 const {motif}=bonusInfo(n);
 return '<span class="postage" style="--tint:'+tint[Math.floor((n-1)/5)%6]+'"><span><small>DOMT · '+String(n).padStart(2,'0')+'</small>'+(typeof motif==='string'?gem(0,motif):gem(motif))+'<strong>'+titles[(n-1)%5]+'</strong></span></span>'
}
export function fileBonus(save,s){
 if(s.rewarded||s.status==='playing')return false;
 s.rewarded=true;s.reward=0;
 if(s.status==='won'){
  const n=s.bonus;
  if(!save.stamps[n]){s.reward=50;save.coins+=50}
  save.stamps[n]=Math.max(save.stamps[n]||0,s.score,1);
 }
 return true
}
export const selectedStamp=s=>s.pin&&s.stamps[s.pin]?stampArt(s.pin):'';
export function stampDetail(s,n){
 const info=bonusInfo(n),owned=s.stamps[n],open=s.stars[n*10];
 return '<span class="eyebrow">Chapter '+n+' · Bonus case</span><h2>'+info.name+'</h2><div class="stamp-full '+(owned?'':'unissued')+'">'+stampArt(n)+'</div><h3>'+info.stamp+'</h3><p>'+info.desc+'</p><p>'+(owned?'Best score · '+owned.toLocaleString():'Earn this stamp and 50 scraps on your first win.')+'</p>'+
 (owned?'<button class="secondary" data-action="pin" data-id="'+n+'">'+(s.pin===n?'Remove from desk':'Pin to desk')+'</button>':'')+
 (open?'<button class="primary" data-action="bonus" data-id="'+n+'">'+(s.bonus?.bonus===n&&s.bonus.status==='playing'?'Resume':owned?'Play again':'Play bonus')+'</button>':'<p>Defeat the boss at level '+n*10+' to open.</p>')+
 '<button class="text-btn" data-action="stamp-practice" data-id="'+n+'">Try in practice · No rewards</button>'
}
export function collection(s,creature,filter){
 const stamps=Object.keys(s.stamps).length;
 const first=filter*5+1;
 const rivals=BOSSES.flatMap((b,i)=>b.rival?[i+1]:[]);
 const found=Object.keys(s.finds).length;
 return '<section class="sectionwrap wing archive"><div class="view-head"><div><span class="eyebrow">The office collection</span><h1>Stamp book</h1><p>'+stamps+' stamps · '+found+'/18 desk finds · '+rivals.filter(n=>s.stars[n*10]).length+'/9 reviews</p></div><button class="secondary small-btn" data-action="journal">Files</button></div>'+
 '<div class="volume"><button data-action="volume" data-id="'+(filter-1)+'" '+(!filter?'disabled':'')+'>‹</button><h2>'+(filter<6?DEPARTMENTS[filter].name:'Endless · '+(filter-5))+'</h2><button data-action="volume" data-id="'+(filter+1)+'" '+(filter>=Math.max(5,Math.floor((s.highest-1)/50))?'disabled':'')+'>›</button></div>'+
 '<p>Each boss unlocks one bonus case. Win it for a limited stamp, then pin your favorite to your desk.</p><div class="stamps">'+Array.from({length:5},(_,i)=>{
 const n=first+i,open=s.stars[10*n],won=s.stamps[n];return '<button class="paper '+(won?'':'unissued')+'" data-action="stamp" data-id="'+n+'">'+stampArt(n)+'<b>'+bonusInfo(n).stamp+'</b><small>'+(s.pin===n?'Pinned':won?'Collected':open?'Play bonus →':'Level '+n*10)+'</small></button>'
 }).join('')+'</div><article class="paper reviews">'+creature(24)+'<div><span class="eyebrow">Rival file · Redline</span><h2>The compliance hare</h2><p>He tapes tiles along a diagonal. Match beside the tape before his next inspection. Tap a review to try it in practice.</p><div class="review-ticks">'+rivals.map(n=>'<button data-action="rival-practice" data-id="'+n*10+'" class="'+(s.stars[n*10]?'cleared':'')+'">'+(s.stars[n*10]?'✓ ':'')+n*10+'</button>').join('')+'</div></div></article>'+
 '<article class="paper finds"><span class="eyebrow">Desk finds · '+found+' / 18</span><h2>Lost property</h2><p>Investigate each office as you restore it. Tap a souvenir to visit its floor.</p><div>'+['Phone','Lost key','Lone sock','Abacus','Decimal','Receipt','Chair','Rose','Mug','Shreds','Offcut','Folder','Monitor','Cable','Mouse','Portrait','Quill','Crown'].map((name,i)=>{
 const dept=Math.floor(i/3),k=dept+'-'+i%3;
 return '<button data-action="floor" data-id="'+dept+'" class="'+(s.finds[k]?'cleared':'')+'">'+(s.finds[k]?'✓ '+name:'Floor '+(dept+1)+' · ?')+'</button>'
 }).join('')+'</div></article></section>'
}

