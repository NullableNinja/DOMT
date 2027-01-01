import {bonusInfo} from './bonus.mjs';
import {gem} from './art.mjs';
import {BOSSES,VOLUMES} from './office.mjs';
const tint=['#257764','#9d4d15','#a03256','#703f83','#355792','#5d4762'];
const titles=['First class','Express','Special issue','Gold leaf','Director’s seal'];
// Collector stamps retain the best finish on the existing save. The two
// score targets are based on the 40th and 80th percentiles of bonus wins.
const collectorGoals={40:[1550,1850],50:[2300,2650],60:[1950,2300],70:[1400,1650],80:[1200,1500],90:[1250,1950],100:[1500,2350],
 110:[1550,1850],120:[1200,1350],130:[1250,1700],140:[1300,1450],150:[1200,1400],
 160:[2150,2600],170:[1300,1750],180:[900,1300],190:[1350,2050],200:[1500,2050],
 210:[1900,2500],220:[1200,1450],230:[1900,2300],240:[1300,1650],250:[1350,1600],
 260:[1700,2050],270:[1450,1850],280:[1400,1750],290:[1100,1350],300:[2350,2700]};
function rank(n,score){
 return !score||!collectorGoals[n]?0:1+collectorGoals[n].filter(value=>score>=value).length;
}
export function stampGoal(s,n){
 if(!collectorGoals[n])return '';
 const tier=rank(n,s.stamps[n]);
 const next=collectorGoals[n][Math.max(0,tier-1)];
 return '<p>'+(tier===3?'Three-star stamp complete!':(tier?'Upgrade':'Collect')+' this stamp · '+next.toLocaleString()+' points for '+Math.max(2,tier+1)+' stars.')+'</p>';
}
export function stampArt(n,score=0){
 const tier=rank(n,score);
 const hue=tier===3?'#8d4e12':tier===2?'#475783':tint[Math.floor((n-1)/5)%6];
 const title=tier?'★'.repeat(tier)+'☆'.repeat(3-tier):collectorGoals[n]?'Collector':titles[(n-1)%5];
 const {motif}=bonusInfo(n);
 return '<span class="postage" style="--tint:'+hue+'"><span><small>DOMT · '+String(n).padStart(2,'0')+'</small>'+(typeof motif==='string'?gem(0,motif):gem(motif))+'<strong>'+title+'</strong></span></span>'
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
export const selectedStamp=s=>s.pin&&s.stamps[s.pin]?stampArt(s.pin,s.stamps[s.pin]):'';
export function stampDetail(s,n){
 const info=bonusInfo(n),owned=s.stamps[n],open=s.stars[n*10];
 return '<span class="eyebrow">Chapter '+n+' · Bonus case</span><h2>'+info.name+'</h2><div class="stamp-full '+(owned?'':'unissued')+'">'+stampArt(n,owned)+'</div><h3>'+info.stamp+'</h3><p>'+info.desc+'</p><p>'+(owned?'Best score · '+owned.toLocaleString():'Earn this stamp and 50 coins on your first win.')+'</p>'+
 stampGoal(s,n)+(owned?'<button class="secondary" data-action="pin" data-id="'+n+'">'+(s.pin===n?'Remove from desk':'Pin to desk')+'</button>':'')+
 (open?'<button class="primary" data-action="bonus" data-id="'+n+'">'+(s.bonus?.bonus===n&&s.bonus.status==='playing'?'Resume':owned?'Play again':'Play bonus')+'</button>':'<p>Defeat the boss at level '+n*10+' to open.</p>')+
 '<button class="text-btn" data-action="stamp-practice" data-id="'+n+'">Try in practice · No rewards</button>'
}
const rivals=Array.from({length:VOLUMES.length*5},(_,i)=>i+1).filter(n=>BOSSES[(n-1)%BOSSES.length].rival);
function volumePicker(filter,last){
 const options=VOLUMES.map((name,i)=>[i,(i+1)+' · '+name]);
 // Keep this menu bounded even on saves far into endless mode.
 if(last>=VOLUMES.length){
  for(const i of [...new Set([VOLUMES.length,filter,last])].sort((a,b)=>a-b)){
   if(i>=VOLUMES.length)options.push([i,'Endless · '+(i-VOLUMES.length+1)]);
  }
 }
 return '<select id="stampVolume" aria-label="Stamp volume" style="min-width:0;flex:1;max-width:21em;padding:10px 6px;border-radius:12px;background:var(--paper);border:1px solid var(--frame);color:var(--ink);font:700 16px system-ui">'+
 options.map(([i,name])=>'<option value="'+i+'" '+(i===filter?'selected':'')+'>'+name+'</option>').join('')+'</select>';
}
export function collection(s,creature,filter=0){
 const stamps=Object.keys(s.stamps).length;
 const first=filter*5+1;
 const last=Math.max(VOLUMES.length-1,Math.floor((s.highest-1)/50));
 const found=Object.keys(s.finds).length;
 return '<section class="sectionwrap wing archive"><div class="view-head"><div><span class="eyebrow">The office collection</span><h1>Stamp book</h1><p>'+stamps+' stamps · '+found+'/18 desk finds · '+rivals.filter(n=>s.stars[n*10]).length+'/'+rivals.length+' reviews</p></div><button class="secondary small-btn" data-action="journal">Storybook</button></div>'+
 '<button class="secondary" data-action="prints">Misprints · Open the collection</button>'+
 '<div class="volume"><button data-action="volume" aria-label="Previous volume" data-id="'+(filter-1)+'" '+(!filter?'disabled':'')+'>‹</button>'+volumePicker(filter,last)+'<button data-action="volume" aria-label="Next volume" data-id="'+(filter+1)+'" '+(filter>=last?'disabled':'')+'>›</button></div>'+
 '<p>Each boss unlocks one bonus case. Win it for a limited stamp, then pin your favorite to your desk.</p><div class="stamps">'+Array.from({length:5},(_,i)=>{
 const n=first+i,open=s.stars[10*n],won=s.stamps[n];return '<button class="paper '+(won?'':'unissued')+'" data-action="stamp" data-id="'+n+'">'+stampArt(n,won)+'<b>'+bonusInfo(n).stamp+'</b><small>'+(s.pin===n?'Pinned':won?'Collected':open?'Play bonus →':'Level '+n*10)+'</small></button>'
 }).join('')+'</div><article class="paper reviews">'+creature(24)+'<div><span class="eyebrow">Rival file · Redline</span><h2>The compliance hare</h2><p>He tapes tiles along a diagonal. Match beside the tape before his next inspection. Tap a review to try it in practice.</p><div class="review-ticks">'+rivals.map(n=>'<button data-action="rival-practice" data-id="'+n*10+'" class="'+(s.stars[n*10]?'cleared':'')+'">'+(s.stars[n*10]?'✓ ':'')+n*10+'</button>').join('')+'</div></div></article>'+
 '<article class="paper finds"><span class="eyebrow">Desk finds · '+found+' / 18</span><h2>Lost property</h2><p>Investigate each office as you restore it. Tap a souvenir to visit its floor.</p><div>'+['Phone','Lost key','Lone sock','Abacus','Decimal','Receipt','Chair','Rose','Mug','Shreds','Offcut','Folder','Monitor','Cable','Mouse','Portrait','Quill','Crown'].map((name,i)=>{
 const dept=Math.floor(i/3),k=dept+'-'+i%3;
 return '<button data-action="floor" data-id="'+dept+'" class="'+(s.finds[k]?'cleared':'')+'">'+(s.finds[k]?'✓ '+name:'Floor '+(dept+1)+' · ?')+'</button>'
 }).join('')+'</div></article></section>'
}

