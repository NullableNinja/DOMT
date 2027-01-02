import {pageHead,plain,pair} from './sheets.mjs';
import {concepts,futureBoard} from './futures.mjs';
import {makeLevel,OBSTACLES,POWER_RULES,POWERS,FOLDS,BOSSES,powerLesson,phaseRule,SHAPE_BY_ID} from './engine.mjs';
import {combinationBoard,combinationRule,lesson} from './training.mjs';
import {obstacleDrill,terrainDrill} from './drills.mjs';
import {bonusInfo,bonusBoard,CAMPAIGN_BONUSES} from './bonus.mjs';
import {paydayBoard} from './payday.mjs';
import {shiftBoard,SHIFTS} from './shifts.mjs';
import {gem,guideIcon} from './art.mjs';
import {FOLD_ICON} from './fold-art.mjs';
import {NEW_LAYOUTS,CAMPAIGN,CAMPAIGN_LENGTH} from './level-catalog.mjs';
import {bossPlan} from './curriculum.mjs';
import {COMP} from './office.mjs';
import {SKILLS,onDuty} from './crew.mjs';
import {orders,assignments} from './orders.mjs';

export const trials=[];
const add=(id,group,name,tip,art,build,tag='')=>trials.push({id,group,name,tip,art,build,tag});
const powers=Object.keys(POWER_RULES);
const title=k=>k==='row'?'Row Rocket':k==='col'?'Column Rocket':POWERS[k];
const power=k=>()=>gem(0,k);
const mark=g=>()=>'<strong class="mark">'+g+'</strong>';
const portrait=i=>draw=>draw(i);
const shape=(id)=>()=>'<i class="cutout" style="--n:'+SHAPE_BY_ID[id].n+'">'+SHAPE_BY_ID[id].mask.map(x=>'<i class="'+(x?'tile':'')+'"></i>').join('')+'</i>';
// Campaign spot checks use Pip and no equipment, matching the timing run.
const board=n=>()=>{
 const s=makeLevel(n);s.moves+=COMP[0].moves;return s;
};
add('shuffle','Tools','Shuffle','Tap Shuffle below the board. Loose pieces move. Your moves, powers and obstacles stay put.',mark('⤨'),()=>{
 const s=makeLevel(15);const i=s.tiles.findIndex((t,i)=>t&&!t.p&&!t.cargo&&!s.obstacles[i]);s.tiles[i].p='plane';return s
});
add('super-confetti','Powers','Super Confetti','Swipe the Confetti Bomb right to clear Air. After the refill, it clears the most common other element.',power('prism'),()=>{
 // The marked swipe and a direct tap both clear Air, then Flame without extra cascades.
 const s=makeLevel(10,76,{shape:'full-sheet',recipe:'first',boss:false});
 s.tiles[27].p='prism';
 return Object.assign(s,{custom:true,superConfetti:true,demoType:'power',demoMove:{a:27,b:28,power:'prism'},
  moves:1,goals:[5,0].map(c=>({kind:'color',c,total:14,done:0}))});
},'Win streak');
add('payday','Bonuses','Payday','Mix the Popper and Rocket in the middle. Collect coins in six moves. Practice coins stay here.',mark('◉'),()=>{
 const s=paydayBoard(1),a=s.tiles.findIndex(t=>t?.p==='bomb');
 return Object.assign(s,{demoMove:{a,b:a+1}});
},'Coin room');
for(const {id,name,tip,level} of concepts){
 add('future-'+id,level>6000?'Drafts':level>5000?'Mill':level>4000?'Train':level>3000?'Press':level>2000?'Mail':'Fasteners',name,tip,mark({clips:'∞',ticket:'③',blot:'◒',pin:'↻',address:'➜',postage:'7',express:'⇄',letters:'⤓',roller:'▬',headline:'Aa',lantern:'☀',plate:'▦',quiet:'☾',points:'⇌',timetable:'⏱',tunnel:'◉',sluice:'≈',pulp:'●',rejects:'✗',tracing:'▱',behind:'❧'}[id]),()=>futureBoard(id),'Level '+level)
}
for(const [tool,name,text] of [['cut','Scissors','Cut one tile or damage a layer.'],['cross','Crosscut','Cut a row and column together.'],['prism','Confetti','Clear every piece of a color.']]){
 add('tool-'+tool,'Tools',name,'Tap '+name+', then tap a tile. '+text,mark({cut:'✂',cross:'✚',prism:'✦'}[tool]),board(15));
}
for(const k of powers){
 const r=POWER_RULES[k];
 add('power-'+k,'Powers',title(k),r.make+'. '+r.rule,power(k),()=>powerLesson(k));
}
for(const [k,o] of Object.entries(OBSTACLES)){
 add('obstacle-'+k,'Obstacles',o.name,o.rule,()=>guideIcon(k),()=>obstacleDrill(k));
}
for(const k of ['fold','seams','portals','wind','current','restore','cargo']){
 const [name,tip]=lesson(k);
 add('terrain-'+k,'Terrain',name,tip,mark(({fold:'◩',seams:'┆',portals:'∞',wind:'↻',current:'⟳',restore:'✜',cargo:'✉'})[k]),()=>terrainDrill(k))
}
export function foldingBoard(k,pair=['plane','row']){
 const s=makeLevel(10,0,{shape:'full-sheet',recipe:'first',boss:true});
 Object.assign(s,{lab:true,practiceFold:k,pair,partner:0,charge:0,uses:0,moves:99,initialMoves:99,maxHP:1200,bossHP:1200});
 for(const [i,p] of [[18,pair[0]],[19,pair[1]],[29,'col'],[43,'plane'],[46,'prism'],[12,'stamp'],[36,'kite'],[53,'fan'],[56,'crane']])s.tiles[i].p=p;
 for(const [i,type] of [[9,'slime'],[10,'slime'],...[41,45,47].map(i=>[i,'foil'])])s.obstacles[i]={type,hp:OBSTACLES[type].hp,goal:false};
 return s;
}
for(const [k,o] of Object.entries(FOLDS))add('fold-'+k,'Folds',o.name,o.rule,()=>FOLD_ICON[k],()=>foldingBoard(k));
for(const a of powers)for(const b of powers){
 const pair=[a,b];
 add('mix-'+a+'-'+b,'Mixes',title(a)+' + '+title(b),combinationRule(pair),()=>gem(0,a)+gem(1,b),()=>combinationBoard(pair));
}
for(const [k,v] of Object.entries(SHIFTS))add('shift-'+k,'Shifts',v.name,v.rule,portrait(v.sprite),()=>shiftBoard(k));
for(const [k,o] of orders.entries()){
 const n=Number(Object.keys(assignments).find(i=>assignments[i]===k));
 add('seal-'+n,'Seals',o.name,o.text+' and win the case.',mark('✪'),board(n),'Level '+n);
}
for(const [number,id] of Object.entries(NEW_LAYOUTS)){
 add('layout-'+number,'Layouts',SHAPE_BY_ID[id].name,'Try the first case cut in this shape.',shape(id),board(+number),'Level '+number);
}
for(const [i,c] of COMP.entries()){
 add('staff-'+i,'Staff',c.name+' · '+c.skill,'Tap '+c.skill+'. '+SKILLS[c.tool].text,portrait(i),()=>Object.assign(onDuty(makeLevel(15),i),{charge:c.cost}),c.title);
}
for(const n of [...BOSSES.map((_,i)=>(i+1)*10),1000,2000,3000,...[4000,5000,6000,7000].filter(n=>n<=CAMPAIGN_LENGTH)]){
 const index=(n/10-1)%BOSSES.length,boss=BOSSES[index],{tactic}=CAMPAIGN[n-1];
 const swapped=tactic&&'Strikes with '+OBSTACLES[bossPlan(index,n===300,tactic).hazard].name.toLowerCase()+' every three moves. At half health: '+phaseRule({boss:index,finale:n===300,tactic});
 add('boss-'+n,'Bosses',boss.name,n===3000||n===6000?'The CEO hears one last case. Clear the permit. At half health the wind reverses and frost joins the scorched paper.':n===2000||n===5000?'The Shredder adds ribbons. At half health the wind reverses and frost joins the fight.':n===1000||n===4000||n===7000?'Wax seals arrive every three moves. At half health the wind reverses and frost joins the fight.':(swapped||boss.ability)+' Match on a marked space to block that hit.',portrait(boss.sprite),board(n),'Level '+n);
}
for(let n=1;n<=CAMPAIGN_BONUSES;n++){
 const bonus=bonusInfo(n);
 add('bonus-'+n,'Bonuses',bonus.name,bonus.desc,mark('✦'),()=>Object.assign(bonusBoard(n),{previewBonus:true}),'Chapter '+n);
}
export const tests=new Map(trials.map(t=>[t.id,t]));
export const categories=['All','Drafts','Mill','Train','Press','Mail','Fasteners','Obstacles','Powers','Mixes','Folds','Terrain','Tools','Staff','Seals','Layouts','Bosses','Bonuses','Shifts'];
export function newTrial(id){
 const row=tests.get(id),s=row.build();
 s.testId=id;s.charge??=0;s.uses??=0;s.partner??=0;
 s.initialMoves=s.moves;
 return s
}
export function filterTrials(group,query,status,notes){
 const words=query.toLowerCase().trim().split(/\s+/);
 return trials.filter(t=>{
  if(group!=='All'&&group!==t.group)return false;
  const note=notes[t.id];
  if(status==='unrated'&&note?.fun!=null&&note?.clear!=null)return false;
  if(status==='review'&&note?.fun!==false&&note?.clear!==false)return false;
  const terms=(t.id+' '+t.name+' '+t.tip+' '+t.tag+' '+t.group).toLowerCase();
  return words.every(w=>terms.includes(w))
 });
}
export function testRoom(group,status,notes,guide=true){
 const count=trials.filter(({id})=>notes[id]?.fun!=null&&notes[id]?.clear!=null).length;
 return '<section class="sh-page testroom">'+pageHead('Test room',{small:count+' of '+trials.length+' rated'})+
 '<p class="sh-note">Pick a rule, try it, rate it. Your own case stays safe.</p>'+
 '<div class="room-tools"><input type="search" placeholder="Find slime, rocket…" aria-label="Find a test" id="query"><select id="review" aria-label="Test ratings">'+[['all','Any rating'],['unrated','Unrated'],['review','Needs work']].map(([id,t])=>'<option value="'+id+'" '+(status===id?'selected':'')+'>'+t+'</option>').join('')+'</select></div>'+
 '<div class="groups">'+categories.map(k=>'<button data-action="group" data-id="'+k+'" aria-pressed="'+(k===group)+'">'+k+'</button>').join('')+'</div>'+
 '<div class="test-options"><h2 id="roomCount" aria-live="polite"></h2><button data-action="coaching" aria-pressed="'+guide+'">Show hints · '+(guide?'On':'Off')+'</button></div><div id="testlist"></div>'+
 pair(plain('jump','Play any level'),plain('boardlab','Board studio'),plain('roadmap','10K plan'),plain('report','Export notes'),plain('book-demo','Sample storybook'),plain('things','My things'))+'</section>'
}
export function rows(list,draw,notes){
 return list.map(t=>{
  const n=notes[t.id],status=!n?'':n.fun===false||n.clear===false?'Needs work':n.fun&&n.clear?'✓ Rated':'In progress';
  return '<button class="test-tile" data-action="trial" data-id="'+t.id+'"><span class="specimen '+(t.group==='Mixes'?'double':'')+'">'+t.art(draw)+'</span><span><small>'+t.group+(t.tag?' · '+t.tag:'')+(status?' · '+status:'')+'</small><b>'+t.name+'</b></span><em>Try</em></button>'
 }).join('')||'<p>Nothing found. Try a different word or filter.</p>';
}
