import {dies,rewards,cycle,hasDie,assistTier,assistName,samples} from './benefits.mjs';
import {staffPage} from './staffbenefits.mjs';
import {weekPage} from './weekend.mjs';
import {gem} from './art.mjs';
import {coinArt} from './cashart.mjs';
import {icon} from './book.mjs';
import {COLORS} from './engine.mjs';
import {fasteners} from './fasteners.mjs';

const palette=['#d14b46','#278b80','#7965ac','#de6627','#4478b3','#9c3769'];
export function rosette(i,locked=false){
 return '<i aria-hidden="true" class="eb-rose'+(locked?' eb-locked':'')+'" style="--r:'+palette[i]+'"><b>'+['✦','♣','✿','♥','◆','★'][i]+'</b></i>';
}
export function shredder(){
 return '<i class="eb-machine" aria-hidden="true"><b></b><i></i><span></span></i>';
}
export function foil(i){
 return '<span class="eb-foil">'+gem(i)+'<i></i></span>';
}
const names={employee:'Employee of the Week',revenge:'Redline’s Revenge',shredder:'The Shredder',gold:'Golden Paper',expeditions:'Trips',wardrobe:'Pip’s wardrobe',profile:'My badge',assist:'Pip’s help',campaign:'The second thousand'};
export const routes=Object.keys(names);
const back='<button class="eb-back" data-action="benefits" aria-label="Back">‹</button>';
function header(view,draw){
 return '<header class="eb-h">'+back+'<div><h1>'+names[view]+'</h1></div>'+draw(view==='assist'?0:3)+'</header>';
}
const demoButton=(id,label,level=0)=>'<button class="primary" data-action="eb-test" data-view="'+id+'" data-level="'+level+'">'+label+'</button>';
const playButton='<button class="primary" data-action="resume">Play my level</button>';
function shredPage(b,demo){
 const k=cycle(),chosen=k%dies.length,done=demo?0:b.shreds[k]||0;
 const end=new Date((k+1)*3*86400000).toLocaleDateString(undefined,{month:'short',day:'numeric',timeZone:'UTC'});
 return '<div class="eb-scene">'+shredder()+'<div><small>Resets '+end+' · Local midnight</small><h2>'+Math.min(done,24)+' / 24 destroyed</h2><progress max="24" value="'+done+'"></progress></div></div>'+
 '<p>Break the last layer of any obstacle on a new level. Each counts once, even on a loss. Prizes land automatically. A new rosette rotates in every three days.</p>'+
 '<div class="eb-track">'+rewards.map(([n,name],i)=>'<div class="'+(done>=n?'eb-met':'')+'">'+(i===2?rosette(chosen):i===0?'<span class="eb-coins">'+coinArt()+'</span>':icon(4))+'<b>'+(done>=n?'✓ Paid':n+' breaks')+'</b><small>'+(i===2?dies[chosen]:name)+'</small></div>').join('')+'</div>'+
 (demo?'':playButton)+demoButton('shredder','Practice · Break three seals')+
 '<h2>My rosettes</h2><p>Pick an earned rosette to wear on your employee badge, on the Staff tab.</p><div class="eb-album">'+dies.map((name,i)=>{
 const owned=hasDie(b,i);
 return '<button data-action="eb-pin" data-id="'+i+'" aria-pressed="'+(b.pin===i)+'" '+(!owned||demo?'disabled':'')+'>'+rosette(i,!owned)+'<b>'+name+'</b><small>'+(b.pin===i?'Pinned':owned?'Collected':'Locked')+'</small></button>'
 }).join('')+'</div>';
}
function goldPage(b,demo){
 return '<div class="eb-scene">'+foil(0)+'<div><small>Special editions</small><h2>'+b.gold.filter(Boolean).length+' of 6 discovered</h2><small>'+b.gold.reduce((a,n)=>a+n,0)+' sheets collected</small></div></div>'+
 '<p>From level 4, watch for the star and gold foil. The shape still matches its own element. Clear it with a match or a power to keep it, even on a loss.</p><div class="eb-album">'+
 b.gold.map((n,i)=>'<div class="'+(n?'':'eb-unfound')+'">'+foil(i)+'<b>'+COLORS[i]+' × '+n+'</b><small>'+[1,5,12].map(t=>n>=t?'★':'☆').join(' ')+'</small></div>').join('')+'</div>'+
 '<p>Earn 5, 15 and 30 coins on the first, fifth and twelfth copy of each element. Look for one at the start of levels 4, 8, 12 and every fourth level after that. Replays and practice stay separate.</p>'+
 (demo?'':playButton)+demoButton('gold','Practice · Catch a gold piece');
}
function helpPage(s,draw,demo){
 const h=s.benefits.help,offer=assistTier(s,s.highest);
 return '<div class="eb-scene">'+draw(0)+'<div><small>Notes from Pip</small><h2>“I found some spare moves.”</h2></div></div>'+
 '<p>After two losses on the same level, you can start a free retry with <b>3 extra moves</b>. After four, get <b>5 extra moves and a Paper Rocket</b>. You choose each time. A win clears the tally.</p>'+
 (demo?'':'<div class="eb-slip">Level '+s.highest+' · '+(h.level===s.highest?h.losses:0)+' losses<br>'+h.used+' assisted retries so far</div><button class="secondary" data-action="eb-toggle" aria-pressed="'+h.enabled+'">Free retry offers · '+(h.enabled?'On':'Off')+'</button>'+(offer&&s.journey?.status==='lost'?playButton:''))+
 demoButton('assist','Practice · Try the rocket retry')+'<p>The practice board starts with the full boost. Regular retries and paid continues are unchanged.</p>';
}
function campaignPage(draw){
 return '<div class="eb-scene">'+draw(0)+'<div><small>Volumes 21–40</small><h2>Employee Zero</h2></div></div>'+
 '<p>Someone has requested an afternoon off. According to the signature, it’s the building. Follow Pip through a hundred new chapters to find out why.</p>'+
 '<h2>Try the later levels</h2><p>These are practice copies. Your current level stays put.</p>'+
 samples.map((n,i)=>{
 const rule=Object.values(fasteners)[i];
 return '<button class="eb-case" data-action="eb-test" data-view="campaign" data-level="'+n+'"><span>'+n.toLocaleString('en-US')+'</span><span><b>'+(rule?.name||'The final hearing')+'</b><small>'+(rule?.tip||'Face the last guardian before the Mail Room.')+'</small></span><strong>›</strong></button>'
 }).join('')+'<button class="secondary" data-action="chapters">Open the storybook</button>';
}
export function benefitsPage(s,draw,view,demo){
 if(!routes.includes(view))return '';
 const banner=demo?'<div class="eb-notice">Practice · No rewards saved <button data-action="eb-open" data-view="'+view+'">Leave practice</button></div>':'';
 const content=['employee','revenge'].includes(view)?weekPage(s,draw,view,demo):
 ['profile','wardrobe','expeditions'].includes(view)?staffPage(s,draw,view,demo,s.benefits.pin===null?'':rosette(s.benefits.pin))+(demo?'':'<button class="text-btn eb-practice" data-action="eb-open" data-view="'+view+'" data-demo="1">Try it in practice</button>'):
 '<section class="eb-main eb-detail">'+header(view,draw)+(view==='campaign'?campaignPage(draw):view==='shredder'?shredPage(s.benefits,demo):view==='gold'?goldPage(s.benefits,demo):helpPage(s,draw,demo))+'</section>';
 return '<div data-benefit="'+view+'">'+banner+content+'</div>';
}
export function assistance(s,b){
 const n=assistTier(s,b.level);
 if(!n)return '';
 return '<button class="eb-aid" data-action="eb-aid">'+gem(0,n===5?'row':'plane')+'<span>Free retry · '+assistName(n)+'<small>Pip’s offer after '+s.benefits.help.losses+' losses</small></span></button>';
}
export function demoReceipt(b){
 const mix=b.combinationDemo,id=b.benefitDemo;
 return '<span class="eyebrow">Practice · '+names[id]+'</span><h2>'+(b.status==='won'?'Practice, filed.':'Out of moves')+'</h2>'+
 (mix?'<div class="eb-track"><div>'+shredder()+'<b>'+b.sampleReceipt.broken+' seals</b></div><div>'+foil(b.sampleReceipt.foil[0])+'<b>'+b.sampleReceipt.foil.length+' Golden Paper</b></div></div>':'<p>Level '+b.level+' · '+b.score.toLocaleString()+' points</p>')+
 '<p>Your campaign, rewards and streak are unchanged.</p><button class="primary" data-action="eb-back">Back to '+(id==='shredder'?'the Shredder':names[id])+'</button><button class="secondary" data-action="retry">Practice again</button>';
}
