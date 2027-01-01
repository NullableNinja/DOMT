import {dies,rewards,cycle,hasDie,assistTier,assistName,samples} from './benefits.mjs';
import {staffPage,staffSummary,dressedPip} from './staffbenefits.mjs';
import {weekPage,weekSummary} from './weekend.mjs';
import {gem} from './art.mjs';
import {coinArt} from './cashart.mjs';
import {icon} from './book.mjs';
import {COLORS} from './engine.mjs';
import {fasteners} from './fasteners.mjs';
import {VIEWS,isOpen,opensText} from './schedule.mjs';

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
const names={employee:'Employee of the Week',revenge:'Redline’s Revenge',shredder:'The Shredder',gold:'Golden Paper',expeditions:'Expeditions',wardrobe:'Pip’s wardrobe',profile:'My profile',assist:'A helping hand',campaign:'The second thousand'};
export const routes=Object.keys(names);
const back='<button class="eb-back" data-action="benefits" aria-label="Back to Employee Benefits">‹</button>';
const toggle=(demo,view='')=>'<div class="eb-tabs"><button data-action="eb-open" data-view="'+view+'" aria-pressed="'+!demo+'">My file</button><button data-action="eb-open" data-view="'+view+'" data-demo="1" aria-pressed="'+demo+'">Practice</button></div>';
function header(view,draw){
 return '<header class="eb-h">'+back+'<div><small>Employee Benefits</small><h1>'+names[view]+'</h1></div>'+draw(view==='assist'?0:3)+'</header>';
}
export function benefitEntry(s){
 const {pin}=s.benefits,trip=staffSummary(s).expeditions;
 return '<button class="eb-entry" data-action="benefits">'+(pin===null?'':rosette(pin))+'<span><small>'+(trip==='Collect your prize'?'Trip complete':'Office perks')+'</small>Employee Benefits</span><b aria-hidden="true">›</b></button>';
}
function hub(s,draw,demo,install){
 const b=s.benefits,n=b.shreds[cycle()]||0,staff=staffSummary(s);
 const hints=demo?{employee:'Nine moves',revenge:'Try all three stages',shredder:'Break three seals',gold:'Find a starred piece',expeditions:'Five-second trips',wardrobe:'Every outfit open',profile:'All portraits',assist:'Rocket & extra moves',campaign:'Four rules & a boss'}:
 {...staff,...weekSummary(s),shredder:n>=24?'Rosette earned':n+' / 24 obstacles',gold:b.gold.filter(Boolean).length+' / 6 elements',assist:b.help.enabled?'Free retry boosts':'Offers off',campaign:'Cases 1,001–2,000'};
 const arts={employee:draw(2)+rosette(3),revenge:draw(24),shredder:shredder(),gold:foil(3),expeditions:gem(1,'plane'),profile:draw(b.staff.badge),wardrobe:dressedPip(s,draw),assist:gem(1,'row'),campaign:icon(0)};
 return '<section class="eb-main" data-benefit="directory"><header class="eb-banner"><button data-action="map" aria-label="Back to cases">‹</button><div><small>Office perks</small><h1>Employee<br>Benefits</h1></div></header>'+
 toggle(demo)+'<p class="eb-sub">'+(demo?'Try every feature here. Practice leaves your case, coins and rewards alone.':'Your office perks, collectibles and next assignments.')+'</p>'+
 '<div class="eb-grid">'+routes.map(id=>{const open=isOpen(s,VIEWS[id]);return '<button class="eb-card eb-'+id+(open?'':' later')+'" data-action="eb-open" data-view="'+id+'" data-demo="'+Number(demo)+'"><span class="eb-art">'+arts[id]+'</span><span><b>'+names[id]+'</b><small>'+(open?hints[id]:opensText(s,VIEWS[id]))+'</small></span></button>'}).join('')+'</div>'+
 '<div class="eb-links">'+install+'<button data-action="testroom">Test room</button><button data-action="saves">My save</button></div></section>';
}
const demoButton=(id,label,level=0)=>'<button class="primary" data-action="eb-test" data-view="'+id+'" data-level="'+level+'">'+label+'</button>';
const playButton='<button class="primary" data-action="resume">Play my case</button>';
function shredPage(b,demo){
 const k=cycle(),chosen=k%dies.length,done=demo?0:b.shreds[k]||0;
 const end=new Date((k+1)*3*86400000).toLocaleDateString(undefined,{month:'short',day:'numeric',timeZone:'UTC'});
 return '<div class="eb-scene">'+shredder()+'<div><small>Resets '+end+' · Local midnight</small><h2>'+Math.min(done,24)+' / 24 destroyed</h2><progress max="24" value="'+done+'"></progress></div></div>'+
 '<p>Break the last layer of any obstacle on a new campaign case. Each counts once, even on a loss. Prizes land automatically. A new rosette rotates in every three days.</p>'+
 '<div class="eb-track">'+rewards.map(([n,name],i)=>'<div class="'+(done>=n?'eb-met':'')+'">'+(i===2?rosette(chosen):i===0?'<span class="eb-coins">'+coinArt()+'</span>':icon(4))+'<b>'+(done>=n?'✓ Filed':n+' breaks')+'</b><small>'+(i===2?dies[chosen]:name)+'</small></div>').join('')+'</div>'+
 (demo?'':playButton)+demoButton('shredder','Practice · Break three seals')+
 '<h2>My rosettes</h2><p>Pick an earned rosette to wear on your Benefits banner.</p><div class="eb-album">'+dies.map((name,i)=>{
 const owned=hasDie(b,i);
 return '<button data-action="eb-pin" data-id="'+i+'" aria-pressed="'+(b.pin===i)+'" '+(!owned||demo?'disabled':'')+'>'+rosette(i,!owned)+'<b>'+name+'</b><small>'+(b.pin===i?'Pinned':owned?'Collected':'Locked')+'</small></button>'
 }).join('')+'</div>';
}
function goldPage(b,demo){
 return '<div class="eb-scene">'+foil(0)+'<div><small>Special editions</small><h2>'+b.gold.filter(Boolean).length+' of 6 discovered</h2><small>'+b.gold.reduce((a,n)=>a+n,0)+' sheets collected</small></div></div>'+
 '<p>From case 4, watch for the star and gold foil. The shape still matches its own element. Clear it with a match or a power to keep it, even on a loss.</p><div class="eb-album">'+
 b.gold.map((n,i)=>'<div class="'+(n?'':'eb-unfound')+'">'+foil(i)+'<b>'+COLORS[i]+' × '+n+'</b><small>'+[1,5,12].map(t=>n>=t?'★':'☆').join(' ')+'</small></div>').join('')+'</div>'+
 '<p>Earn 5, 15 and 30 coins on the first, fifth and twelfth copy of each element. Look for one at the start of cases 4, 8, 12 and every fourth case after that. Replays and practice stay separate.</p>'+
 (demo?'':playButton)+demoButton('gold','Practice · Catch a gold piece');
}
function helpPage(s,draw,demo){
 const h=s.benefits.help,offer=assistTier(s,s.highest);
 return '<div class="eb-scene">'+draw(0)+'<div><small>Notes from Pip</small><h2>“I found some spare moves.”</h2></div></div>'+
 '<p>After two losses on the same campaign case, you can start a free retry with <b>3 extra moves</b>. After four, get <b>5 extra moves and a Paper Rocket</b>. You choose each time. A win clears the tally.</p>'+
 (demo?'':'<div class="eb-slip">Case '+s.highest+' · '+(h.level===s.highest?h.losses:0)+' losses<br>'+h.used+' assisted retries so far</div><button class="secondary" data-action="eb-toggle" aria-pressed="'+h.enabled+'">Free retry offers · '+(h.enabled?'On':'Off')+'</button>'+(offer&&s.journey?.status==='lost'?playButton:''))+
 demoButton('assist','Practice · Try the rocket retry')+'<p>The practice board starts with the full boost. Regular retries and paid continues are unchanged.</p>';
}
function campaignPage(draw){
 return '<div class="eb-scene">'+draw(0)+'<div><small>Volumes 21–40</small><h2>Employee Zero</h2></div></div>'+
 '<p>Someone has requested an afternoon off. According to the signature, it’s the building. Follow Pip through a hundred new chapters to find out why.</p>'+
 '<h2>Try the new cases</h2><p>These are practice copies. Your current level stays put.</p>'+
 samples.map((n,i)=>{
 const rule=Object.values(fasteners)[i];
 return '<button class="eb-case" data-action="eb-test" data-view="campaign" data-level="'+n+'"><span>'+n.toLocaleString('en-US')+'</span><span><b>'+(rule?.name||'The final hearing')+'</b><small>'+(rule?.tip||'Face the last guardian before the Mail Room.')+'</small></span><strong>›</strong></button>'
 }).join('')+'<button class="secondary" data-action="chapters">Open the storybook</button>';
}
export function benefitsPage(s,draw,view,demo,install){
 if(!routes.includes(view))return hub(s,draw,demo,install);
 const banner=demo?'<div class="eb-notice">Practice · No rewards saved <button data-action="eb-open" data-view="'+view+'">My file</button></div>':'';
 const content=['employee','revenge'].includes(view)?weekPage(s,draw,view,demo):
 ['profile','wardrobe','expeditions'].includes(view)?staffPage(s,draw,view,demo):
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
 return '<span class="eyebrow">Practice · '+names[id]+'</span><h2>'+(b.status==='won'?'Filed for practice!':'Out of moves')+'</h2>'+
 (mix?'<div class="eb-track"><div>'+shredder()+'<b>'+b.sampleReceipt.broken+' seals</b></div><div>'+foil(b.sampleReceipt.foil[0])+'<b>'+b.sampleReceipt.foil.length+' Golden Paper</b></div></div>':'<p>Case '+b.level+' · '+b.score.toLocaleString()+' points</p>')+
 '<p>Your campaign, rewards and streak are unchanged.</p><button class="primary" data-action="eb-back">Back to '+(id==='shredder'?'the Shredder':names[id])+'</button><button class="secondary" data-action="retry">Practice again</button>';
}
