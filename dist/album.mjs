import {bonusInfo} from './bonus.mjs';
import {albumStamps} from './opening-bonus.mjs';
import {rushHere,rushInfo,bestOf} from './rush.mjs';
import {rescueHere,sceneOf,PRIZE,bestOf as savedOf} from './rescue.mjs';
import {bestLine} from './rush-ui.mjs';
import {gem} from './art.mjs';
import {BOSSES,VOLUMES} from './office.mjs';
import {storySoFar} from './redline-story.mjs';
import {pageHead,plain,pair} from './sheets.mjs';
const tint=['#257764','#9d4d15','#a03256','#703f83','#355792','#5d4762'];
const titles=['First class','Express','Special issue','Gold leaf','Director’s seal'];
// Collector stamps retain the best finish on the existing save. The two
// score targets are based on the 40th and 80th percentiles of bonus wins.
const collectorGoals={40:[1300,1650],50:[2300,2650],60:[1950,2300],70:[1400,1650],80:[1200,1500],90:[1250,1950],100:[1500,2350],
 110:[1550,1850],120:[1200,1350],130:[1250,1700],140:[1300,1450],150:[1200,1400],
 160:[2150,2600],170:[1300,1750],180:[900,1300],190:[1350,2050],200:[1500,2050],
 210:[1900,2500],220:[1200,1450],230:[1900,2300],240:[1300,1650],250:[1350,1600],
 260:[1700,2050],270:[1450,1850],280:[1400,1750],290:[1100,1350],300:[2350,2700],
 310:[1550,1800],320:[950,1200],330:[1550,2000],340:[1250,1450],350:[1300,1850],
 360:[1850,2100],370:[1100,1400],380:[1200,1450],390:[1000,1350],400:[1250,1550],
 410:[1750,2450],420:[1750,2000],430:[1500,2150],440:[1100,1500],450:[1400,1750],
 460:[1650,2150],470:[1800,1950],480:[1950,2500],490:[1650,2350],500:[1500,1700],
 510:[1350,1750],520:[2000,2500],530:[1450,1600],540:[1650,1750],550:[1450,1800],
 560:[1850,2250],570:[1850,2100],580:[1650,1950],590:[1850,2300],600:[1700,2100],
 610:[2700,3150],620:[2750,3150],630:[2850,3350],640:[1550,1900],650:[3600,4150],660:[2200,2550],670:[3950,4500],680:[2600,3150],690:[2600,3050],700:[1750,2150]};
function rank(n,score){
 return !score||!collectorGoals[n]||bestOf({stamps:{[n]:score}},n)?0:1+collectorGoals[n].filter(value=>score>=value).length;
}
export function stampGoal(s,n){
 if(!collectorGoals[n]||rushHere(s,n))return '';
 const tier=rank(n,s.stamps[n]);
 const next=collectorGoals[n][Math.max(0,tier-1)];
 return '<p>'+(tier===3?'Three-star stamp complete!':(tier?'Upgrade':'Collect')+' this stamp · '+next.toLocaleString()+' points for '+Math.max(2,tier+1)+' stars.')+'</p>';
}
export function stampArt(n,score=0){
 const tier=score%10===2?0:rank(n,score); // A rescue has no stars.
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
 const info=bonusInfo(n),owned=s.stamps[n],open=s.stars[n*10],rush=rushHere(s,n),best=bestOf(s,n),rescue=rescueHere(s,n)?sceneOf(n):null,saved=savedOf(s,n);
 return '<h2><small>'+(rush?'Rush Hour':rescue?'Rescue':'Bonus')+' · After level '+(n*10+5)+'</small>'+(rescue?rescue.name:info.name)+'</h2><div class="stamp-full '+(owned?'':'unissued')+'">'+stampArt(n,owned)+'</div><h3>'+info.stamp+'</h3><p>'+(rush?rushInfo(n).name+'. '+rushInfo(n).desc:rescue?rescue.stuck:info.desc)+'</p><p>'+(best?bestLine(best):saved?rescue.friend+' got out with '+saved.seconds+' seconds to spare.':rescue?'Help '+rescue.friend+' out for this stamp and '+PRIZE+' coins.':owned?'Best score · '+owned.toLocaleString():rush?'Play it once to earn this stamp.':'Earn this stamp and 50 coins on your first win.')+'</p>'+
 (rescue?'':stampGoal(s,n))+
 (open?'<button class="primary" data-action="bonus" data-id="'+n+'">'+(s.bonus?.bonus===n&&s.bonus.status==='playing'?'Resume':owned?'Play again':rush?'Play Rush Hour':rescue?'Play the rescue':'Play bonus')+'</button>':'<p class="sh-locked">Defeat the boss at level '+n*10+' to open.</p>')+
 (owned?plain('pin',s.pin===n?'Take off the map':'Pin on the map',n):'')+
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
 return '<select id="stampVolume" aria-label="Stamp volume">'+
 options.map(([i,name])=>'<option value="'+i+'" '+(i===filter?'selected':'')+'>'+name+'</option>').join('')+'</select>';
}
// `top` is the album strip from collect.mjs: how to find stamps, how many, and the reward.
export function collection(s,creature,filter=0,top=''){
 const stamps=albumStamps(s).length;
 const first=filter*5+1;
 const last=Math.max(VOLUMES.length-1,Math.floor((s.highest-1)/50));
 const won=rivals.filter(n=>s.stars[n*10]).length,story=storySoFar(s);
 return '<section class="sh-page">'+pageHead('Stamps',{small:top?'Collection':stamps+(stamps===1?' stamp':' stamps'),...(top?{back:'collection',label:'Back to the collection'}:{back:'things',label:'Back to My things'})})+top+
 '<div class="sh-volume"><button data-action="volume" aria-label="Previous volume" data-id="'+(filter-1)+'" '+(!filter?'disabled':'')+'>‹</button>'+volumePicker(filter,last)+'<button data-action="volume" aria-label="Next volume" data-id="'+(filter+1)+'" '+(filter>=last?'disabled':'')+'>›</button></div>'+
 '<div class="sh-stamps">'+Array.from({length:5},(_,i)=>{
 const n=first+i,open=s.stars[10*n],won=s.stamps[n];return '<button class="sh-card '+(won?'':open?'unissued ready':'unissued')+'" data-action="stamp" data-id="'+n+'">'+stampArt(n,won)+'<b>'+bonusInfo(n).stamp+'</b><small>'+(s.pin===n?'Pinned':won?'Collected':open?'Play bonus':'Level '+n*10)+'</small></button>'
 }).join('')+(top?'':'<p class="sh-note">Win the bonus stages on the map to keep their stamps.</p>')+'</div>'+
 pair(plain('collection','Whole collection'),plain('journal','Storybook'))+
 '<article class="sh-card sh-finds sh-rival">'+creature(24)+'<h2>Redline’s reviews</h2><p>He tapes pieces in a slanted line. Match beside the tape before he comes back. '+won+' of '+rivals.length+' beaten.</p>'+(story?'<p><b>The story so far</b> '+story+'</p>':'')+'<button data-action="redline-file">Open Redline’s file</button><details><summary>Practice a review</summary><div>'+rivals.map(n=>'<button data-action="rival-practice" data-id="'+n*10+'" class="'+(s.stars[n*10]?'cleared':'')+'">'+(s.stars[n*10]?'✓ ':'')+n*10+'</button>').join('')+'</div></details></article></section>'
}

