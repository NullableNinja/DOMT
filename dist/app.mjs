import {COLORS,OBSTACLES,POWERS,BOSSES,REGIONS,makeLevel,move,legalMoves,suggest,bookFolds,foldMate,extendBoard,neighbors,isSolid,SHAPES,RECIPES,SHAPE_BY_ID,RECIPE_BY_ID} from './engine.mjs';
import {CHAPTERS,init,dayIndex,today,tasks,claim,starsFor,recordMove,finishBoard,GIFTS,MOVES,chaptersDone} from './progress.mjs';
import {icon,worldStyle,pageLine,bookMap,journal,dailyView,storyPage,picture} from './book.mjs';
import {playPowers,playFrame,comboName} from './effects.mjs';
import {createAudio} from './audio.mjs';
import {levelTitle,scenarioName,boardName,progressOf,remaining,describeGoals,obstacleGroups,previews,attackText} from './objectives.mjs';
const $=id=>document.getElementById(id);
const KEY='unfolded-save-v1';
const defaults=()=>({coins:180,highest:1,stars:{},streak:0,companions:{0:1},equipped:0,boosts:{cut:3,cross:3,prism:2},settings:{theme:'dark',music:true,sound:true,muted:false,musicVolume:40,soundVolume:72,motion:true},mode:'journey',journey:null,trial:null});
let save=defaults();try{let s=JSON.parse(localStorage.getItem(KEY));if(s&&s.highest>=1)save={...save,...s,settings:{...save.settings,...s.settings,...(s.settings?.sound===false&&s.settings?.music===undefined?{music:false}:{})},boosts:{...save.boosts,...s.boosts}}}catch{}
let labRecipe='fold',labShape='fold-margin',labSeed=0,labView='scenarios';
let tab='map',selected=null,booster=null,busy=false,down=null,hints=[],toastTimer,mapPage=Math.floor((save.highest-1)/10),returnBrief=false;
const state=()=>save[save.mode];
let unsaved=false;function persist(){try{localStorage.setItem(KEY,JSON.stringify(save))}catch{if(!unsaved){unsaved=true;toast('Storage unavailable. This session will not save.')}};if($('coins'))$('coins').textContent=save.coins.toLocaleString()}
function region(l){return REGIONS[Math.floor((l-1)/10)%REGIONS.length]}
function regionNum(l){return Math.floor((l-1)/10)+1}
const COMP=[{name:'Pip',title:'Trailblazer',desc:'An enthusiastic guide. +2 starting moves.',sprite:0},{name:'Emberfold',title:'Scorched Dragon',desc:'Runs hot. +3 starting moves.',sprite:1},{name:'Boximus',title:'Cardboard Colossus',desc:'Always reinforces the plan. +3 starting moves.',sprite:2},{name:'Professor Hoot',title:'Origami Sorcerer',desc:'Practically a professor. +3 starting moves.',sprite:3},{name:'Nibble',title:'Hungry Mimic',desc:'Eats bad decisions. +10 scraps per win.',sprite:4},{name:'Sporelord',title:'Overgrown',desc:'A little extra room to grow. +4 starting moves.',sprite:5}];
const BOOST=[{id:'cut',icon:'✂',name:'Scissors',desc:'Clear one tile and damage its obstacle.',cost:35},{id:'cross',icon:'✚',name:'Crosscut',desc:'Clear an entire row and column.',cost:60},{id:'prism',icon:'✦',name:'Confetti',desc:'Clear every piece of the selected color.',cost:75}];
const powerIcon={row:'↔',col:'↕',plane:'➤',bomb:'✹',prism:'✦',dragon:'ϟ'};
const music=createAudio(()=>save.settings,msg=>toast(msg));
const sound=(kind='match',chain=1)=>music.cue(kind,chain);
function syncMusic(){music.scene(tab==='play'&&state()?.boss!==null,tab==='play'&&state()?.status!=='playing',tab==='play'?regionNum(state().level)-1:tab==='map'?mapPage:regionNum(save.highest)-1)}
function enterLevel(){
 returnBrief=false;closeModal();render();window.scrollTo(0,0);showGoals(true)
}
function sleep(ms){return new Promise(r=>setTimeout(r,save.settings.motion?ms:Math.min(ms,20)))}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2100)}
function creature(i,extra=''){return '<span class="creature '+extra+'" data-sprite="'+i+'" role="img" aria-label="'+COMP[i].name+'"></span>'}
function gem(c,p){return '<span class="gem c'+c+(p?' special '+p:'')+'" aria-hidden="true"><span class="fold"></span><span class="detail"></span>'+(p?'<span class="power-mark">'+powerIcon[p]+'</span>':'')+'</span>'}
function begin(l,mode='journey',variant=0,options=null){
 if(mode==='journey'&&save.stars[l])mode='replay';
 save.mode=mode;
 let b=makeLevel(l,variant,options||{});
 if(options){b.custom=true;b.labConfig=options}
 b.partner=save.equipped;b.charge=0;b.uses=0;
 if(mode==='challenge'){b.day=today(save).id;save.day.attempts++}
 else b.moves+=MOVES[b.partner];
 b.initialMoves=b.moves;save[mode]=b;openBoard();
}
function openBoard(){
 $('announcer').textContent='';
 selected=booster=down=null;hints=[];tab='play';persist();enterLevel();
}
function playLevel(l){
 if(l>save.highest||l<1)return;
 const mode=save.stars[l]?'replay':'journey';
 if(save[mode]?.level===l&&save[mode].status==='playing'){save.mode=mode;openBoard()}
 else if(save[mode]?.level===l&&save[mode].status==='lost'&&mode==='journey'){
  save.mode=mode;tab='play';closeModal();render();showResult();
 }else begin(l,mode);
}
function daily(retry=false){
 const d=today(save);
 if(!retry&&save.challenge?.day===d.id&&save.challenge.status==='playing'){save.mode='challenge';openBoard()}
 else begin(d.board,'challenge');
}
function headHome(){
 mapPage=Math.floor((save.highest-1)/10);navigate('map')
}
function navigate(next){
 tab=next;selected=booster=down=null;hints=[];closeModal();render();window.scrollTo(0,0)
}
function initialize(){
 init(save);today(save);
 // A player who has never touched the old opening board gets the new lesson.
 if(save.journey?.level===1&&!save.journey.turn&&!save.journey.score&&!save.journey.introduced&&!save.journey.opening)save.journey=null;
 if(!save.journey){
  const b=save.journey=makeLevel(save.highest);
  b.partner=save.equipped;b.charge=b.uses=0;b.moves+=MOVES[b.partner];b.initialMoves=b.moves
 }
 if(save.mode==='journey'&&save.journey.status==='playing'&&save.stars[save.journey.level]){
  save.replay=save.journey;save.mode='replay';
 }
 if(!save[save.mode])save.mode='journey';persist();
}
initialize();
function beginLab(pair=['row','bomb']){
 save.mode='trial';let s=makeLevel(10,0,{shape:'full-sheet',recipe:'first',boss:true});s.lab=true;s.partner=save.equipped;s.charge=0;s.uses=0;s.pair=pair;s.moves=s.initialMoves=99;s.maxHP=s.bossHP=1200;
 for(const [i,p] of [[18,pair[0]],[19,pair[1]],[29,'col'],[43,'plane'],[46,'prism']]){if(s.tiles[i])s.tiles[i].p=p}
 for(const [i,type] of [[9,'slime'],[10,'slime'],[21,'foil'],[45,'foil']]){if(s.tiles[i])s.obstacles[i]={type,hp:OBSTACLES[type].hp,goal:false}}
 save.trial=s;selected=null;booster=null;hints=[];tab='play';persist();enterLevel();
}
let idleTimer;
const flashable=()=>tasks(today(save)).some(([k,,m])=>save.day[k]>=m&&!save.day.claimed.includes(k));
function render(){
 if(!$('main'))return;
 clearTimeout(idleTimer);setAppearance();syncMusic();
 document.body.dataset.page=tab;
 document.querySelectorAll('[data-tab]').forEach(b=>{
  const t=b.dataset.tab,active=t===tab||(t==='map'&&tab==='play')||(t==='journal'&&tab==='medals');
  b.classList.toggle('active',active);
  if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
  if(t==='daily')b.classList.toggle('has-gift',flashable());
 });
 switch(tab){
 case 'play':renderPlay();break;
 case 'map':renderMap();break;
 case 'journal':case 'medals':$('main').innerHTML=journal(save,tab==='medals');break;
 case 'daily':$('main').innerHTML=dailyView(save);break;
 case 'companions':renderCompanions();break;
 case 'boardlab':renderBoardLab();break;
 }
 persist();
}
function renderMap(){$('main').innerHTML=bookMap(save,mapPage,creature)}
function foldButton(s){
 if(save.mode==='challenge'||(!s.custom&&!s.lab&&s.level<5))return '';
 const preview=booster==='book';
 return '<button class="book-fold '+(preview?'lit':'')+'" data-action="book-fold" '+(busy||s.foldUsed||s.status!=='playing'?'disabled':'')+'>'+icon(0)+(preview?'Cancel fold':s.foldUsed?'Fold used':'Book Fold')+'</button>'
}
function updateFold(){
 for(const el of document.querySelectorAll('.fold-place'))el.innerHTML=foldButton(state());
}
function toggleFold(){
 const s=state();
 if(s.status!=='playing'||s.foldUsed||save.mode==='challenge')return;
 clearTimeout(idleTimer);selected=null;hints=[];
 if(booster==='book'){
  booster=null;renderBoard(s);updateBoost();coach(s);return
 }
 const pairs=bookFolds(s);
 if(!pairs.length){
  modal('<span class="eyebrow">A move across the spine</span><h2>Book Fold</h2><p>Fold the page to swap a left piece with its mirror on the right. Make a match or combine two specials. Your first successful fold is free.</p><p>No mirrored pairs work yet. Try another swap first.</p><button class="primary" data-action="close">Back to puzzle</button>');
  return
 }
 booster='book';renderBoard(s);updateBoost();sound('turn');
 $('boardstatus').textContent='Choose a marked piece';
 $('announcer').textContent='Choose a marked piece and then its mirror. One free fold.';
}
function previewFold(i){
 const s=state(),mate=foldMate(s,i),pair=bookFolds(s).find(p=>p.includes(i));
 if(!pair){toast('Choose one of the marked pieces.');return}
 if(selected===mate){attempt(selected,i,'book');return}
 selected=selected===i?null:i;
 renderBoard(s);sound('ui');
 $('boardstatus').textContent=selected===null?'Choose a marked piece':'Tap its mirror to fold';
}
async function foldMotion(a,b){
 const board=$('board'),x=board.children[a],y=board.children[b];sound('turn');
 if(!save.settings.motion||!x.animate)return;
 const dx=y.getBoundingClientRect().left-x.getBoundingClientRect().left;
 const paper=document.createElement('div');
 paper.className='turn-leaf '+(dx<0?'fold-right':'');
 board.append(paper);
 const anim=paper.animate([{transform:'perspective(900px) rotateY(0)',opacity:0},{opacity:.72,offset:.22},{transform:'perspective(900px) rotateY('+(dx>0?90:-90)+'deg)',opacity:.93,offset:.5},{opacity:.64,offset:.75},{transform:'perspective(900px) rotateY('+(dx>0?180:-180)+'deg)',opacity:0}],{duration:580,easing:'ease-in-out',fill:'both'});
 for(const [cell,d] of [[x,dx],[y,-dx]]){
  cell.style.zIndex=10;
  cell.querySelector('.piece')?.animate([{transform:'translateX(0)'},{transform:'translate('+d/2+'px,-18%) scale(1.35) rotate(12deg)'},{transform:'translateX('+d+'px)'}],{duration:580,easing:'ease-in-out',fill:'both'});
 }
 await anim.finished.catch(()=>{});paper.remove();sound('unfold');
}

function skillButton(b){
 if(save.mode==='challenge')return '';
 const id=b.partner||0,[name,tool,need]=GIFTS[id],have=b.charge||0,full=have>=need,desc=BOOST.find(x=>x.id===tool).desc;
 return '<button class="skill '+(full?'charged ':'')+(booster==='skill'?'active':'')+'" data-action="skill" aria-label="'+COMP[id].name+' · '+name+' · '+have+' of '+need+' · '+desc+'" '+(busy?'disabled':'')+'>'+creature(id)+'<span><b>'+name+'</b><small>'+(full?'Ready! Tap to aim':have+'/'+need+' pieces')+'</small><span class="gauge"><i style="width:'+Math.min(100,have/need*100)+'%"></i></span></span>'+icon(BOOST.findIndex(x=>x.id===tool)+4)+'</button>';
}
function boosterButtons(){
 let daily=save.mode==='challenge',practice=save.mode==='trial';
 const tools=daily?'<span class="fair">Daily rules · No tools or extra moves</span>':BOOST.map((b,k)=>'<button class="boost '+(booster===b.id?'active':'')+'" data-action="boost" data-boost="'+b.id+'" title="'+b.desc+'" aria-label="'+b.name+', '+(practice?'unlimited in practice':save.boosts[b.id]+' remaining')+'" '+(busy?'disabled':'')+'>'+icon(4+k)+'<span class="count">'+(practice?'∞':save.boosts[b.id])+'</span><small>'+b.name+'</small></button>').join('');
 return tools+'<button class="boost" data-action="hint" title="Find a useful move" '+(busy?'disabled':'')+'><span class="boosticon">✧</span><small>Hint</small></button>'+skillButton(state());
}
function renderPlay(){
 let s=state(),r=region(s.level),c=COMP[s.partner||0],test=save.mode==='trial',day=save.mode==='challenge',replay=save.mode==='replay',chapter=regionNum(s.level);
 const foldControl='<span class="fold-place">'+foldButton(s)+'</span>';
 const skills=day?'':'<button class="secondary small-btn" data-action="shop">Supply shop</button>';
 const aside=day?'Today’s puzzle':s.level>60?'Endless · '+(chapter-6):'Chapter '+chapter;
 $('main').innerHTML='<div class="main-wrap"><div class="playlayout">'+
 '<aside class="leftstack"><article class="paper scene"><div class="world" style="'+worldStyle(chapter-1)+'"></div><div class="scene-copy"><span class="eyebrow">'+aside+'</span><h2>'+r.name+'</h2><p>'+(day?'Complete today’s puzzle in the given moves for a streak bonus.':r.desc)+'</p></div></article>'+
 '<article class="paper progress-card"><h3 class="small-title">'+(test?'Practice':day?'Daily puzzle':replay?'Replay':'Journey')+' · '+(day?'Same board for everyone':'Level '+s.level)+'</h3>'+(test||day?'':journeyStrip(s.level))+'<p class="progress-note">'+(test?'Explore freely. Your journey is saved.':day?'You can try again for a higher score.':s.boss!==null?'Watch the health bar. The guardian changes tactics at half health.':(10-s.level%10)+' levels until the next guardian.')+'</p>'+foldControl+'</article>'+
 (day?'':'<button class="paper companion-mini" data-action="companions">'+creature(c.sprite)+'<span><strong>'+c.name+'</strong><p>'+c.desc+'</p></span></button>')+'</aside>'+
 '<section class="play"><div class="levelhead"><div><small>'+(test?'PRACTICE · ':replay?'REPLAY · ':s.boss!==null?'GUARDIAN · ':'')+r.name+'</small><h1>'+(day?'Daily puzzle':levelTitle(s))+'</h1></div><button class="levelbtn" data-action="'+(day?'daily':test?'jump':'map')+'">'+(day?'Daily edition':test?'Practice':'Journey')+'</button></div>'+
 '<div class="board-meta" id="boardMeta"></div><div id="hud" class="hud"></div><div class="board-shell" id="boardShell"><div id="board" class="board" role="grid" tabindex="-1" aria-label="Match three puzzle"></div><div id="overlay" class="board-overlay"></div></div>'+
 '<div class="boardfooter"><span>Score <b id="score">'+s.score.toLocaleString()+'</b></span><span id="boardstatus">'+(s.status==='playing'?'Swipe or tap neighbors':s.status==='won'?'Page complete!':'Out of moves')+'</span><button data-action="'+(s.status==='playing'?'pause':'result')+'">'+(s.status==='playing'?'Ⅱ Pause':'Results')+'</button></div>'+
 '<div class="mobileboost"><div class="booster-row" id="mobileboost">'+boosterButtons()+'</div><div class="booster-title"><button class="text-btn" data-action="rules">Field guide</button>'+foldControl+skills+'</div></div></section>'+
 '<aside class="rightstack"><article class="paper info-card"><h3 class="small-title">'+(day?'Daily edition':'Paper tools')+'</h3><div class="booster-row" id="desktopboost">'+boosterButtons()+'</div>'+(day?'':'<p class="tool-note">Tools cost no moves. Clear pieces to charge your companion.</p>'+skills)+'</article>'+
 '<article class="paper info-card"><h3 class="small-title">Make something special</h3><div class="power-list">'+[['row','4 in a line','Paper Rocket',2],['plane','2 × 2 square','Paper Airplane',1],['bomb','T or L match','Paper Popper',0],['prism','5 in a line','Confetti Bomb',4]].map(([p,m,n,c])=>'<div class="power-item">'+gem(c,p)+'<span><b>'+n+'</b><small>'+m+'</small></span></div>').join('')+'</div><p class="tool-note">Tap to fire. Swipe two together to combine.</p></article><button class="secondary" data-action="rules">Field guide</button></aside></div></div>';
 renderHUD(s);renderBoard(s);bindBoard();coach(s)
}
function coach(s){
 clearTimeout(idleTimer);
 for(const el of document.querySelectorAll('#board .teacher,#board .lesson-end,#board .quiet-hint'))el.classList.remove('teacher','lesson-end','quiet-hint');
 if(tab!=='play'||s.status!=='playing'||busy||selected!==null||booster)return;
 const help=save.settings.hints!==false;
 let message='Swipe or tap neighbors';
 if(s.lab&&!s.turn&&s.tiles[18]?.p&&s.tiles[19]?.p){const marker=$('board').children[18];marker.classList.add('teacher');marker.dataset.arrow='→';message='Swipe the pair →'}
 else if(s.opening&&help){
  const {a,b,power}=s.opening;
  const c=$('board').children[a],d=$('board').children[b];
  c.classList.add('teacher');d.classList.add('lesson-end');
  c.dataset.arrow=b-a===1?'→':'↓';message=s.opening.pair?'Swipe the pair →':'Swipe '+COLORS[s.tiles[a].c]+' '+(b-a===1?'right':'down')+' '+c.dataset.arrow;
 }else if(s.followUp!=null&&s.tiles[s.followUp]?.p&&help){
  $('board').children[s.followUp].classList.add('lesson-end');
  message='Tap the '+POWERS[s.tiles[s.followUp].p]+'!';
 }else if(help){
  idleTimer=setTimeout(()=>{
   if(busy||hints.length||s!==state()||tab!=='play'||!$('modal').hidden||document.hidden||down||selected!==null||booster||save.settings.hints===false||s.status!=='playing')return;
   const h=suggest(s);if(!h)return;
   for(const i of [h.a,h.b])$('board').children[i]?.classList.add('quiet-hint')
  },9000);
 }
 if($('boardstatus'))$('boardstatus').textContent=message;
}
function journeyStrip(l){let start=Math.floor((l-1)/10)*10+1;return '<div class="journey-row">'+Array.from({length:10},(_,i)=>{let n=start+i,cls=n===l?'current':save.stars[n]?'past':n%10===0?'boss':'';return '<span class="journey-box '+cls+'" title="Level '+n+'">'+(n===l?n%10||10:save.stars[n]?'✓':n%10===0?'♛':n%10)+'</span>'}).join('')+'</div>'}
const GRAVITY_ICON={down:'↓',up:'↑',left:'←',right:'→'};
function sprite(i,cls=''){return '<span class="tile-art '+cls+'" style="--sx:'+((i%4)*100/3)+'%;--sy:'+Math.floor(i/4)*50+'%" aria-hidden="true"></span>'}
function terrainName(s){return scenarioName(s)}
function featureLabel(s){
 if(s.gravity?.rotates)return 'Gravity '+GRAVITY_ICON[s.gravity.dir]+' · shifts in '+(3-s.turn%3);
 if(s.portals?.length)return s.portals.length+' foldgates';
 if(s.current?.length)return 'Moving strip';
 if(s.fold&&!s.fold.opened)return 'Hidden pocket';
 if(s.seams?.some(e=>e.hp>0))return 'Stitched edges';
 if(s.exits?.length)return 'Delivery exits';
 if(s.patches)return 'Repair the page';
 return boardName(s)+' · '+s.n+'×'+s.n;
}
function renderMeta(s){
 let m=$('boardMeta');if(!m)return;
 m.innerHTML='<div><strong>'+terrainName(s)+'</strong><small>'+featureLabel(s)+'</small></div><button data-action="goals" class="secondary small-btn">Goals</button>';
}
function goalArt(s,g){
 let type=obstacleGroups(s)[0]?.type;
 switch(g.kind){
  case 'color':return gem(g.c);
  case 'boss':return creature(s.boss+1);
  case 'cargo':return sprite(11);
  case 'unfold':return sprite(4);
  case 'seams':return '<span class="stitch-icon" aria-hidden="true"></span>';
  case 'restore':return '<span class="patch-icon" aria-hidden="true"></span>';
  case 'obstacles':return type?guideIcon(type,OBSTACLES[type]):'✓';
 }
 return '✦';
}
function goalRow(s,g){
 let n=remaining(g),done=progressOf(g),pct=100*done/g.total;
 return '<li class="mission-row '+(n===0?'met':'')+'"><span class="mission-art">'+goalArt(s,g)+'</span><div class="mission-body"><strong>'+g.text+'</strong><small>'+g.detail+'</small>'+(done>0?'<span class="meter"><i style="width:'+pct+'%"></i></span>':'')+'</div><b class="completion">'+(n===0?'✓':g.kind==='boss'?n+' HP':done+'/'+g.total)+'</b></li>';
}
function obstacleList(s){
 let groups=obstacleGroups(s);
 if(!groups.length)return '';
 return '<section class="checklist"><h3>Obstacles left</h3>'+groups.map(g=>'<div class="required">'+guideIcon(g.type,OBSTACLES[g.type])+'<span><b>'+g.count+' × '+g.name+'</b>'+g.colors.map(c=>'<span class="seal-mini" title="'+COLORS[c]+'">'+gem(c)+'</span>').join('')+'<small>'+g.rule+'</small></span></div>').join('')+'</section>';
}
function showGoals(initial=false){
 const s=state(),boss=s.boss!==null,advance=initial&&!s.introduced,trial=save.mode==='trial';
 const title=s.lab?'Power practice':s.finale?'The last line':boss?'Guardian battle':scenarioName(s);
 const head=save.mode==='challenge'?'Daily edition':s.custom?boardName(s):levelTitle(s);
 const preview=s.lab?[]:previews(s),goals=describeGoals(s);
 if(s.level===5&&!s.foldUsed&&!s.turn&&save.mode!=='challenge')preview.unshift('Book Fold unlocked! Tap Book Fold, then two mirrored pieces to make one free swap across the spine.');
 const end=s.status!=='playing';
 const extra=s.opening?.pair?'Swipe the Rocket into the Popper. Their barrage cuts three rows and three columns.':s.opening&&save.settings.hints!==false?['','Swipe the marked flame down. Four in a line folds a Paper Rocket.','Swipe the marked flame right. A 2 × 2 square folds a Paper Airplane.','Swipe the marked bolt down. Five in a line makes a Confetti Bomb.','Swipe the marked moon right to form an L. Tap the Paper Popper to burst a 3 × 3 area.'][s.level]:s.lab?'Swipe the two outlined specials together. You have unlimited tools in practice.':s.level===4&&!trial&&!s.turn?'Match a T or L to fold a Paper Popper.':'';
 modal('<div class="brief"><div style="'+worldStyle(regionNum(s.level)-1)+'" class="brief-hero'+(boss?' guardian':'')+'"><div class="brief-title"><span class="cut-ribbon">'+head+'</span><h2>'+title+'</h2><div class="move-budget">'+s.moves+' move'+(s.moves===1?'':'s')+(s.turn?' left':'')+'</div></div>'+creature(boss?s.boss+1:(s.partner||0),'brief-friend')+'</div>'+
 '<div class="mission-content"><h3 class="mission-caption">Level goals</h3><ul class="missions">'+goals.map(g=>goalRow(s,g)).join('')+'</ul>'+
 (preview.length||extra?'<div class="brief-tips">'+[...preview,...(extra?[extra]:[])].map(x=>'<p>'+x+'</p>').join('')+'</div>':'')+
 obstacleList(s)+'</div>'+
 '<div class="brief-actions"><button class="primary" data-action="'+(end?'result':'start-board')+'">'+(end?'Results':advance?(s.lab?'Try the pair':boss?'Face '+BOSSES[s.boss].name:'Play'):'Back to puzzle')+'</button>'+
 '<div class="brief-links"><button class="text-btn" data-action="rules">How to play</button><button class="text-btn" data-action="settings">Settings</button></div></div></div>',true,'brief-dialog');
 const mainAction=$('modal').querySelector('.brief-actions .primary');
 mainAction.focus({preventScroll:true});
}
function startBoard(){let s=state();if(!s.introduced){s.introduced=true;persist();sound('turn')}closeModal();music.scene(s.boss!==null,false,regionNum(s.level)-1);if(s.lab&&!s.turn){hints=[18,19];renderBoard(s)}coach(s);$('board')?.focus({preventScroll:true})}
function renderHUD(s){
 let hud=$('hud');if(!hud)return;
 let boss=s.boss!==null,gs=describeGoals(s);
 const status=g=>remaining(g)?progressOf(g)+'<span class="goal-total"> / '+g.total+'</span>':'✓';
 const summary=gs.map(g=>g.label+' '+remaining(g)+' left').join(', ');
 hud.innerHTML='<div class="moves '+(s.moves<=5?'danger':'')+'"><span>MOVES</span><b>'+s.moves+'</b></div><button class="targets" data-action="goals" aria-label="Review goals. '+summary+'"><div class="goal-title">'+(boss?'Defeat the guardian':'Level goals')+'</div>'+(boss?'<div class="boss-hud">'+creature(s.boss+1)+'<div class="boss-text"><div class="boss-title">'+BOSSES[s.boss].name+'</div><div class="hpbar" role="progressbar" aria-label="Boss health" aria-valuenow="'+s.bossHP+'" aria-valuemax="'+s.maxHP+'"><div style="width:'+(100*s.bossHP/s.maxHP)+'%"></div><span>'+s.bossHP+' / '+s.maxHP+' HP</span></div><div class="boss-caption">'+attackText(s)+'</div></div></div>':'<div class="goals count-'+gs.length+'">'+gs.map(g=>'<div data-goal-kind="'+g.kind+'" class="goal goal-v2 '+(remaining(g)===0?'met':'')+'"><span class="goalicon">'+goalArt(s,g)+'</span><span><b class="'+(remaining(g)===0?'done':'')+'">'+status(g)+'</b><small>'+g.label+'</small><span class="meter"><i style="width:'+(100*progressOf(g)/g.total)+'%"></i></span></span></div>').join('')+'</div>')+'</button>';
 if($('score'))$('score').textContent=s.score.toLocaleString();renderMeta(s);
}
function announceGoals(before,after){
 let previous=describeGoals(before),next=describeGoals(after);
 let changes=next.filter((g,i)=>progressOf(g)>progressOf(previous[i]));
 let met=changes.filter(g=>!remaining(g));
 if(changes.length)$('announcer').textContent=changes.map(g=>g.label+' '+progressOf(g)+' of '+g.total).join('. ')+'. '+after.moves+' moves left.';
 if(after.status!=='playing')return;
 if(met.length){sound('goal');toast('✓ '+met.map(g=>g.label).join(' and ')+' complete')}
 else if(before.moves>5&&after.moves<=5){sound('warning');toast('5 moves left')}
}
function obstacleMarkup(s,i,o,solid){
 if(!o)return '';
 let optional=s.boss===null&&!o.goal&&['ink','scorch'].includes(o.type),def=OBSTACLES[o.type],colored=o.color!==undefined,open=o.type==='shutter'&&s.turn%2===(o.phase||0);
 let art=solid&&def.sprite!==undefined?sprite(def.sprite):'',specialColor=colored?'<span class="ob-color '+(solid?'large-color':'')+'">'+gem(o.color)+'</span>':'';
 if(solid&&!art&&!colored)art='<span class="solid-fallback">'+def.icon+'</span>';
 return '<span class="obstacle '+o.type+(optional?' optional-hazard':'')+(solid?' solid-obstacle':'')+(open?' shutter-open':'')+'" title="'+def.rule+'">'+art+specialColor+(!solid&&!colored?'<span class="ob-icon">'+def.icon+'</span>':'')+(o.hp>1||o.type==='foil'?'<span class="hp">'+(o.type==='foil'?'ϟ':o.hp)+'</span>':'')+(open?'<span class="shutter-tag">OPEN</span>':'')+'</span>';
}
function renderBoard(s,frame=null){
 const oldFocus=document.activeElement?.closest?.('.cell')?.dataset.i;
 const planning=booster==='book'&&!busy,choices=planning?new Set(bookFolds(s).flat()):null;
 let board=$('board');if(!board)return;
 board.classList.toggle('planning',planning);
 board.style.gridTemplateColumns='repeat('+s.n+',1fr)';board.style.gridTemplateRows='repeat('+s.n+',1fr)';
 $('boardShell')?.classList.toggle('shaped',s.mask.some(x=>!x)||s.n===9);
 board.style.setProperty('--board-n',s.n);
 let falling=new Map((frame?.falling||[]).map(x=>[x.i,x])),made=frame?.created||[],opened=new Set((frame?.events||[]).filter(e=>e.type==='unfold').flatMap(e=>e.indices)),affected=new Set((frame?.events||[]).flatMap(e=>e.indices));
 const arrow=(a,b)=>{let d=b-a;return d===1?'→':d===-1?'←':d>0?'↓':'↑'};
 board.innerHTML=s.mask.map((ok,i)=>{
  let t=s.tiles[i],o=s.obstacles[i],solid=isSolid(s,i),f=falling.get(i),closed=!ok&&s.fold&&!s.fold.opened&&s.fold.cells.includes(i);
  let seam=(s.seams||[]).filter(e=>e.hp>0&&e.a===i),portal=(s.portals||[]).map((p,k)=>p.from===i?{kind:'in',k}:p.to===i?{kind:'out',k}:null).find(Boolean),ci=(s.current||[]).indexOf(i),flow=ci>=0,exit=(s.exits||[]).includes(i),restored=s.patches?.[i];
  let label=closed?'Folded hidden pocket':solid?OBSTACLES[o.type].name:t?(t.cargo?'Delivery parcel':t.p?POWERS[t.p]:COLORS[t.c]):'Empty';
  if(planning&&choices.has(i))label+=', fold to row '+(Math.floor(i/s.n)+1)+' column '+(foldMate(s,i)%s.n+1);
  if(o)label+=', '+OBSTACLES[o.type].name+' '+o.hp+(o.color!==undefined?', '+COLORS[o.color]:'');
  if(o&&!o.goal&&s.boss===null&&['ink','scorch'].includes(o.type))label+=', optional';if(portal)label+=', foldgate '+portal.kind+' '+(portal.k+1);
  if(exit)label+=', delivery exit';if(restored)label+=', restored paper';
  let cls=['cell',planning?(choices.has(i)?(selected!=null&&i===foldMate(s,selected)?'mirror':selected===i?'origin':'foldable'):'dim'):'',!ok&&!closed?'hole':'',closed?'folded-cell':'',solid?'solid-cell':'',t?.p?'special-slot':'',selected===i?'selected':'',hints.includes(i)?'hint':'',booster&&!planning?'boosttarget':'',f?'directional-fall':'',made.includes(i)?'born':'',opened.has(i)?'newly-unfolded':'',affected.has(i)?'terrain-pulse':'',flow?'flow-cell':'',portal?'portal-'+portal.kind:'',exit?'exit-cell':'',restored?'restored-cell':''].filter(Boolean).join(' ');
  let piece=t?'<span class="piece" '+(f?'style="--drop-x:'+Math.max(-3,Math.min(3,f.dc??0))+';--drop-y:'+Math.max(-3,Math.min(3,f.dr??f.d??1))+'"':'')+'>'+(t.cargo?sprite(11,'cargo-art'):gem(t.c,t.p))+'</span>':'';
  let marks=(portal?'<span class="portal-label '+portal.kind+'">'+(portal.kind==='in'?'↪':'↳')+(portal.k+1)+'</span>':'')+(flow?'<span class="flow-arrow">'+arrow(i,s.current[(ci+1)%s.current.length])+'</span>':'')+(exit?'<span class="exit-mark">✉↓</span>':'')+seam.map(e=>'<span class="seam-mark '+(e.b-i===1?'seam-right':'seam-bottom')+'"></span>').join('');
  return '<button role="gridcell" class="'+cls+'" data-i="'+i+'" '+(!ok?'tabindex="-1" disabled':'aria-label="'+label+'"')+' title="'+(o?OBSTACLES[o.type].rule:label)+'">'+(closed?'<span class="paper-flap">⌑</span>':'')+piece+(t?.p?'<span class="special-badge" aria-hidden="true">'+powerIcon[t.p]+'</span>':'')+obstacleMarkup(s,i,o,solid)+marks+'</button>';
 }).join('');
 if(oldFocus!=null)board.children[+oldFocus]?.focus({preventScroll:true});
}
function updateBoost(){updateFold();for(let id of ['mobileboost','desktopboost'])if($(id))$(id).innerHTML=boosterButtons()}
function bindBoard(){let board=$('board');if(!board)return;
 board.addEventListener('pointerdown',e=>{let cell=e.target.closest('.cell');if(!cell||cell.disabled||busy||state().status!=='playing')return;down={i:Number(cell.dataset.i),x:e.clientX,y:e.clientY,id:e.pointerId};try{board.setPointerCapture(e.pointerId)}catch{};e.preventDefault()});
 board.addEventListener('pointerup',e=>{if(!down||e.pointerId!==down.id)return;let d=down;down=null;let s=state(),dx=e.clientX-d.x,dy=e.clientY-d.y,threshold=Math.max(12,board.clientWidth/s.n*.27);
 if(Math.max(Math.abs(dx),Math.abs(dy))>threshold&&!booster){let r=Math.floor(d.i/s.n),c=d.i%s.n;if(Math.abs(dx)>Math.abs(dy))c+=dx>0?1:-1;else r+=dy>0?1:-1;if(r>=0&&c>=0&&r<s.n&&c<s.n){attempt(d.i,r*s.n+c);return} }
 tap(d.i);e.preventDefault()});
 board.addEventListener('pointercancel',()=>down=null);
 board.addEventListener('click',e=>{if(e.detail!==0)return;let cell=e.target.closest('.cell');if(cell&&!cell.disabled)tap(Number(cell.dataset.i))});
 board.addEventListener('keydown',e=>{let cell=e.target.closest('.cell');if(!cell)return;let i=+cell.dataset.i,s=state(),d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-s.n,ArrowDown:s.n}[e.key];if(d!==undefined){e.preventDefault();let j=i+d;if(e.shiftKey&&neighbors(s,i).includes(j)&&!booster){attempt(i,j);return}if(neighbors(s,i).includes(j))board.querySelector('[data-i="'+j+'"]')?.focus()}});
}
function tap(i){if(busy||state().status!=='playing')return;if(booster==='book'){previewFold(i);return}if(booster){attempt(i,i,booster);return}let s=state();if(isSolid(s,i)){selected=null;renderBoard(s);toast(OBSTACLES[s.obstacles[i].type].rule);return}if(selected!==null&&selected!==i&&neighbors(s,selected).includes(i)){attempt(selected,i);return}
 if(s.tiles[i]?.p){attempt(i,i);return}
 if(s.tiles[i]?.cargo){toast('Clear spaces below the parcel to deliver it.');return}
 sound('ui');
 selected=selected===i?null:i;hints=[];renderBoard(s);coach(s)}
function comboText(label){if(!save.settings.motion){toast(label);return}let overlay=$('overlay');if(overlay)overlay.innerHTML='<span class="combo-text">'+label+'</span>'}
function combo(chain){if(chain>=3&&save.settings.motion){let board=$('boardShell');board?.classList.remove('cascade-board');requestAnimationFrame(()=>board?.classList.add('cascade-board'));setTimeout(()=>board?.classList.remove('cascade-board'),600)}comboText(chain===2?'Double fold!':chain===3?'Beautiful!':chain===4?'Paper storm!':chain+'× cascade!')}
async function animateSwap(a,b){let cells=[...$('board').querySelectorAll('.cell')],x=cells[a],y=cells[b];if(!x||!y)return;let r1=x.getBoundingClientRect(),r2=y.getBoundingClientRect();let p=x.querySelector('.piece'),q=y.querySelector('.piece');if(p)p.style.transform='translate('+(r2.x-r1.x)+'px,'+(r2.y-r1.y)+'px)';if(q)q.style.transform='translate('+(r1.x-r2.x)+'px,'+(r1.y-r2.y)+'px)';x.style.zIndex=4;y.style.zIndex=4;await sleep(145)}
function chooseSkill(){
 let s=state(),i=s.partner||0,[name,id,need]=GIFTS[i],tool=BOOST.find(x=>x.id===id);
 if(save.mode==='challenge'||s.status!=='playing')return;
 if(s.charge<need){
  modal('<span class="eyebrow">'+COMP[i].name+' · Companion skill</span><h2>'+name+'</h2>'+creature(i)+'<p>'+tool.desc+' Use it for free once charged. Every piece you clear without tools fills the meter, including cascades.</p><div class="gauge"><i style="width:'+100*s.charge/need+'%"></i></div><p>'+s.charge+' / '+need+' pieces</p><button class="primary" data-action="close">Back to puzzle</button>');
  return
 }
 booster=booster==='skill'?null:'skill';selected=null;hints=[];renderBoard(s);updateBoost();
 if(booster)toast(name+' · '+tool.desc+' Tap a target.');
}
async function attempt(a,b,tool=null){
 if(busy||state().status!=='playing')return;
 const book=tool==='book';if(book)tool=null;
 let s=state(),trial=save.mode==='trial',skill=tool==='skill',gift=GIFTS[s.partner||0];
 if(save.mode==='challenge'&&s.day!==dayIndex()){navigate('daily');toast('A new daily edition is ready.');return}
 if(tool&&save.mode==='challenge')return;
 if(skill){if(s.charge<gift[2])return;tool=gift[1]}
 if(tool&&!skill&&!trial&&save.boosts[tool]<=0){openShop();return}
 clearTimeout(idleTimer);hints=[];selected=null;busy=true;updateBoost();
 const res=move(s,a,b,{booster:tool,book});
 if(!res.valid){
  sound('invalid');if(a!==b)await animateSwap(a,b);
  renderBoard(s);$('boardShell')?.classList.add('shake');await sleep(210);$('boardShell')?.classList.remove('shake');
  busy=false;updateBoost();coach(s);
  toast(tool?'Choose an element to target.':s.seams?.some(e=>e.hp>0&&((e.a===a&&e.b===b)||(e.a===b&&e.b===a)))?'Tear the stitched seam before swapping across it.':'That swap needs to create a match.');return
 }
 if(book)booster=null;
 if(tool){if(!trial&&!skill)save.boosts[tool]--;booster=null}
 const next=res.state;
 delete next.followUp;
 if(s.opening?.power&&next.tiles[s.opening.b]?.p===s.opening.power)next.followUp=s.opening.b;
 if(!trial)recordMove(save,next,res.frames,skill,tool);
 else if(skill)next.charge=0;
 else if(!tool)next.charge=Math.min(gift[2],(next.charge||0)+res.frames.reduce((n,f)=>n+(f.indices?.length||0),0));
 save[save.mode]=next;persist();
 let before=s;
 try{
  for(let frame of res.frames){
   let prior=before;before=frame.state;
   const show=()=>playFrame(frame,$('board'),$('boardShell'),gem,save.settings.motion,prior);
   if(frame.kind==='book'){await foldMotion(a,b);renderBoard(frame.state);continue}
   if(frame.kind==='swap'){sound('swap');await animateSwap(a,b);renderBoard(frame.state);continue}
   if(frame.kind==='clear'){
    if(frame.powerFX?.length){
     if(frame.powerFX.some(e=>e.combined)){comboText(comboName(frame.powerFX));$('boardShell')?.classList.add('combo-board')}
     music.powers(frame.powerFX,save.settings.motion);await playPowers(frame.powerFX,$('board'),$('boardShell'),gem,save.settings.motion);$('boardShell')?.classList.remove('combo-board')
    }
    show();if(frame.indices.length)sound('match',frame.chain);
    if(frame.removedObstacles?.length)sound('break');if(frame.chain>1)combo(frame.chain);
    await sleep(200);renderHUD(frame.state);renderBoard(frame.state,frame);showTerrainEvents(frame.events);
    if(frame.events?.some(e=>e.type==='unfold'))await sleep(480);continue
   }
   if(frame.kind==='mechanic'&&frame.events?.some(e=>e.type==='current'))await animateCurrent(frame.events.find(e=>e.type==='current').indices);
   renderBoard(frame.state,frame);renderHUD(frame.state);show();showTerrainEvents(frame.events);
   if(frame.kind==='fall')await sleep(frame.events?.length?420:frame.created?.length?350:175);
   if(frame.kind==='mechanic')await sleep(frame.events?.some(e=>e.type==='phase')?800:250);
   if(frame.kind==='attack'){$('boardShell')?.classList.add('attackfx');sound('attack');toast(BOSSES[frame.state.boss].name+' strikes!');await sleep(430);$('boardShell')?.classList.remove('attackfx')}
   if(frame.kind==='shuffle'){sound('shuffle');toast('No moves left. Reshuffling the paper!');await sleep(300)}
  }
 }finally{
  renderHUD(next);renderBoard(next);announceGoals(s,next);
  if(next.status!=='playing'){syncMusic();await sleep(280);busy=false;finalize()}
  else{
   busy=false;updateBoost();coach(next);
   if(s.charge<gift[2]&&next.charge>=gift[2]){sound('goal');toast(COMP[next.partner||0].name+' is ready! Tap '+gift[0]+'.')}
  }
 }
}
function showTerrainEvents(events=[]){
 if(!events.length)return;
 let e=events.find(e=>['phase','unfold','delivery','wind','restore','portal','press','spread','seam','cache','cargo'].includes(e.type));
 if(!e)return;
 toast(e.detail);if(e.type==='phase'){comboText('Phase two!');sound('attack')}
 if(e.type==='unfold'){comboText('Unfolded!');sound('unfold')}
 if(['wind','portal'].includes(e.type))sound(e.type);if(['press','seam','spread'].includes(e.type))sound('break');
 if(e.type==='delivery'){comboText('Parcel delivered!');sound('match',4)}
 if(e.type==='wind'){$('boardShell')?.classList.add('wind-sweep');setTimeout(()=>$('boardShell')?.classList.remove('wind-sweep'),550)}
}
async function animateCurrent(path=[]){
 if(!save.settings.motion||!path.length)return;
 let board=$('board'),cells=[...board.querySelectorAll('.cell')];
 for(let k=0;k<path.length;k++){let a=cells[path[k]],b=cells[path[(k+1)%path.length]],p=a?.querySelector('.piece');if(!a||!b||!p)continue;let r=a.getBoundingClientRect(),q=b.getBoundingClientRect();p.style.transition='transform 220ms ease';p.style.transform='translate('+(q.x-r.x)+'px,'+(q.y-r.y)+'px)';a.style.zIndex=4}
 await sleep(230)
}
function finalize(){
 const s=state();
 if(finishBoard(save,s)){
  persist();
  if(s.status==='won'){sound('win');confetti()}else sound('loss')
 }
 render();showResult()
}
function confetti(){if(!save.settings.motion)return;for(let i=0;i<40;i++){let el=document.createElement('span');el.className='confetti';el.style.left=(Math.random()*100)+'vw';el.style.background=['#f0bc59','#e37e76','#71bc9e','#7ba7ce','#a884d4'][i%5];el.style.setProperty('--drift',(Math.random()*120-60)+'px');el.style.animationDelay=(Math.random()*.5)+'s';document.body.appendChild(el);setTimeout(()=>el.remove(),2600)}}
function renderCompanions(){let total=Object.keys(save.companions).length;$('main').innerHTML='<div class="sectionwrap"><div class="view-head"><div><span class="eyebrow">The paper menagerie</span><h1>Companions</h1><p>Defeat guardians, befriend them, and bring one along.</p></div><span class="eyebrow">'+total+'/6 found</span></div><div class="collection-grid">'+COMP.map((c,i)=>{let open=save.companions[i],eq=save.equipped===i;return '<article class="paper collection-card '+(!open?'locked ':'')+(eq?'equipped':'')+'">'+creature(c.sprite)+'<span class="eyebrow">'+(open?(eq?'Equipped':'Rank '+open):'Undiscovered')+'</span><h3>'+c.name+'</h3><p>'+c.desc+'</p><div class="gift-tip">'+icon(4+BOOST.findIndex(b=>b.id===GIFTS[i][1]))+'<span><b>'+GIFTS[i][0]+' · '+GIFTS[i][2]+'</b><small>'+BOOST.find(b=>b.id===GIFTS[i][1]).desc+'</small></span></div><button class="'+(open&&!eq?'primary':'secondary')+' small-btn" data-action="equip" data-id="'+i+'" '+(!open||eq?'disabled':'')+'>'+(open?(eq?'Equipped':'Equip'):'Defeat level '+i*10)+'</button></article>'}).join('')+'</div><p class="tool-note">Clear pieces to charge the skill shown on each card. Your choice applies to the next new journey puzzle. Each new guardian victory adds a collection rank.</p></div>'}
function modal(markup,close=true,cls=''){
 let m=$('modal');
 if(cls!=='brief-dialog'&&m.querySelector('.brief-dialog'))returnBrief=true;
 $('app').inert=true;m.hidden=false;
 m.innerHTML='<div class="dialog '+cls+'" role="dialog" aria-modal="true" aria-labelledby="modal-title">'+(close?'<button class="close" data-action="close" aria-label="Close">×</button>':'')+markup+'</div>';
 let heading=m.querySelector('h2');if(heading)heading.id='modal-title';
 m.querySelector('button,input')?.focus({preventScroll:true});
}
function closeModal(){
 let m=$('modal');m.hidden=true;m.innerHTML='';$('app').inert=false;music.pause(false);returnBrief=false;
}
function dismiss(){
 if($('modal').querySelector('.brief-dialog')){startBoard();return}
 let back=returnBrief;closeModal();if(back)showGoals(!state().introduced);else if(tab==='play')coach(state());
}
function showResult(){
 const s=state(),trial=save.mode==='trial',day=save.mode==='challenge',replay=save.mode==='replay',win=s.status==='won',campaign=!trial&&!day&&!replay;
 if(s.status==='playing')return;
 const stars=win?starsFor(s):0,page=Math.floor((s.level-1)/10),finale=campaign&&s.level===60&&win,finished=win&&campaign&&s.level%10===0;
 const summary=win?(trial?'Practice complete. Your journey is saved.':day?s.day!==dayIndex()?'This edition has ended. A new puzzle is ready.':s.reward?'The edition is in print! You’ve won '+save.days.run+' '+(save.days.run===1?'day':'days')+' in a row.':'Your best score today is '+save.day.best.toLocaleString()+'.':replay?'Best score · '+save.bests[s.level]?.toLocaleString()+' · '+save.stars[s.level]+' stars':finished&&page<6?CHAPTERS[page].end:s.level>60?'One more page in your endless volume.':((s.gift||s.level%10===9)?pageLine(page,chaptersDone(save,page)):'Your scrapbook has a little more color.')):'';
 const goodies=[s.unlocked?COMP[s.unlocked].name+(save.companions[s.unlocked]>1?' · Rank '+save.companions[s.unlocked]:' joined you'):null,s.streakGift?'5-win streak · +1 Scissors':null,s.gift?'+1 '+BOOST.find(x=>x.id===s.gift).name:null,...(s.medals||[]).map(v=>v+' · +30 ✦')].filter(Boolean);
 const art=campaign&&win&&page<6?picture(save,s):'';
 const title=win?(finale?'The ending is yours':s.boss!==null?'Guardian defeated!':day?'Hot off the press!':replay&&s.personalBest?'New best!':'Beautiful work!'):'Out of moves';
 const next=day?'Replay daily puzzle':s.custom?'Try another seed':s.lab?'Practice again':replay?'Replay level '+s.level:finale?'Begin endless · Level 61':finished&&page<5?'Next chapter · '+REGIONS[page+1].name:'Play level '+(s.level+1);
 modal('<span class="eyebrow">'+(trial?'Practice':day?'Daily edition':replay?'Replay':finale?'Six chapters restored':finished?'Chapter '+(page+1)+' complete':'Level '+s.level)+'</span><h2>'+title+'</h2>'+
 (win?'<div class="result-stars" aria-label="'+stars+' of 3 stars">'+[1,2,3].map(k=>'<span class="'+(k>stars?'off':'')+'">★</span>').join('')+'</div>'+art+'<p>'+summary+'</p>':'<div class="unfinished">'+describeGoals(s).filter(g=>remaining(g)>0).map(g=>'<span>'+remaining(g)+' '+(g.kind==='boss'?'HP':g.label)+' left</span>').join('')+'</div>')+
 (goodies.length?'<div class="loot">'+goodies.map(v=>'<span>'+v+'</span>').join('')+'</div>':'')+
 '<div class="result-summary"><div><b>'+s.score.toLocaleString()+'</b><small>Score</small></div><div><b>'+s.combo+'×</b><small>Best cascade</small></div><div><b>'+(trial?'—':(s.reward||0)+30*(s.medals?.length||0))+'</b><small>Scraps</small></div></div>'+
 (win?'<button class="primary" data-action="'+(day||s.lab||replay?'retry':'next')+'">'+next+'</button>': '<button class="primary" data-action="retry">Retry for free</button>'+(!day?'<button class="secondary" data-action="continue" '+(!trial&&save.coins<40?'disabled':'')+'>+5 moves · '+(trial?'Free':'40 scraps')+'</button>':''))+
 (day?'<button class="secondary" data-action="daily">Daily edition</button>':trial||replay?'<button class="secondary" data-action="resume">Return to journey</button>':'<button class="secondary" data-action="map">Chapter map</button>')+
 (s.unlocked?'<button class="text-btn" data-action="companions">View companions</button>':'')+(art?'<button class="text-btn" data-action="journal">Open scrapbook</button>':''),true,'reward-dialog');
}
function openJump(){
 modal('<span class="eyebrow">Practice studio</span><h2>Play any level</h2><p>Try all six guardian fights or jump straight into endless play. Tools are free here. Your journey stays saved.</p><label for="levelinput">Level number</label><input id="levelinput" type="number" min="1" max="100000000" inputmode="numeric" value="'+state().level+'"><div class="quicklevels">'+[10,20,30,40,50,60].map(n=>'<button data-action="quicklevel" data-level="'+n+'">'+n+'</button>').join('')+'</div><button class="primary" data-action="start-test">Practice level</button><button class="secondary" data-action="lab">Mix power-ups</button><button class="secondary" data-action="boardlab">Design a board</button><button class="text-btn" data-action="map">Chapter map</button>')
}
function pairGuide(){
 const pairs=[['plane','plane','squadron','Three flights seek separate targets.'],['plane','row','airmail','Deliver a line blast to a target.'],['plane','bomb','airburst','Drop a 5 × 5 blast on a target.'],['row','col','crossfire','Cut a row and column.'],['bomb','row','barrage','Cut three rows and three columns.'],['bomb','bomb','big-pop','Two overlapping 7 × 7 blasts.'],['prism','row','confetti-chain','Copy the other special across its element. Also works with planes and poppers.'],['prism','prism','confetti-storm','Hit every active space.']];
 modal('<span class="eyebrow">Field guide</span><h2>Power pairs</h2><p>Swipe two neighboring contraptions into each other. Tap a pair to try it in practice. Your journey stays saved.</p>'+pairs.map(([a,b,id,desc])=>'<button class="pair" data-action="try-pair" data-a="'+a+'" data-b="'+b+'">'+gem(1,a)+gem(0,b)+'<span><b>'+comboName([{combo:id}])+'</b><small>'+desc+'</small></span></button>').join('')+'<button class="primary" data-action="free-lab">Free practice · All specials</button><button class="text-btn" data-action="close">Done</button>');
}
function shapeMini(shape){return '<span class="shape-mini" style="grid-template-columns:repeat('+shape.n+',1fr)" aria-label="'+shape.name+'">'+shape.mask.map(x=>'<i class="'+(x?'active':'')+'"></i>').join('')+'</span>'}
function startCustom(){let recipe=RECIPE_BY_ID[labRecipe]||RECIPES[0],shape=SHAPE_BY_ID[labShape]||SHAPES[0];begin(27,'trial',labSeed,{recipe:recipe.id,shape:shape.id,boss:false})}
function renderBoardLab(){
 let recipe=RECIPE_BY_ID[labRecipe],shape=SHAPE_BY_ID[labShape];
 $('main').innerHTML='<div class="lab-wrap"><div class="view-head"><div><span class="eyebrow">Board editor</span><h1>Board studio</h1><p>Choose a recipe, cut a shape, and play it immediately.</p></div><button class="secondary small-btn" data-action="resume">Return to journey</button></div>'+
 '<article class="paper lab-config"><div class="lab-preview">'+shapeMini(shape)+'<strong>'+shape.name+'</strong><small>'+shape.n+'×'+shape.n+' · '+shape.mask.filter(Boolean).length+' spaces</small></div><div class="config-fields"><label>Scenario<select id="labRecipe">'+RECIPES.map(r=>'<option value="'+r.id+'" '+(r.id===labRecipe?'selected':'')+'>'+r.name+'</option>').join('')+'</select></label><label>Board shape<select id="labShape">'+SHAPES.map(x=>'<option value="'+x.id+'" '+(x.id===labShape?'selected':'')+'>'+x.name+' ('+x.n+'×'+x.n+')</option>').join('')+'</select></label><label>Seed variation<input id="labSeed" type="number" min="0" max="9999" value="'+labSeed+'"></label><p>'+recipe.description+'</p><button class="primary" data-action="start-custom">Play this board</button></div></article>'+
 '<div class="lab-tabs">'+[['scenarios','Scenarios · '+RECIPES.length],['shapes','Shapes · '+SHAPES.length],['obstacles','Obstacle guide · '+Object.keys(OBSTACLES).length]].map(([k,n])=>'<button class="'+(labView===k?'active':'')+'" data-action="lab-view" data-view="'+k+'">'+n+'</button>').join('')+'</div>'+
 (labView==='scenarios'?'<div class="lab-grid">'+RECIPES.map(r=>{let sh=SHAPE_BY_ID[r.shapes[0]];return '<button class="paper lab-tile" data-action="test-recipe" data-recipe="'+r.id+'">'+shapeMini(sh)+'<span><strong>'+r.name+'</strong><small>'+r.description+'</small><span class="lab-play">Play scenario</span></span></button>'}).join('')+'</div>':labView==='shapes'?'<div class="shape-gallery">'+SHAPES.map(x=>'<button class="paper shape-tile" data-action="test-shape" data-shape="'+x.id+'">'+shapeMini(x)+'<strong>'+x.name+'</strong><small>'+x.n+'×'+x.n+' · '+x.mask.filter(Boolean).length+' spaces</small></button>').join('')+'</div>':'<div class="obstacle-gallery">'+Object.entries(OBSTACLES).map(([id,o])=>'<article class="paper obstacle-guide-card">'+guideIcon(id,o)+'<div><strong>'+o.name+'</strong><p>'+o.rule+'</p><small>'+o.hp+' '+(o.hp===1?'layer':'layers')+(o.solid?' · Blocks space':' · Tile overlay')+'</small></div></article>').join('')+'</div>')+'</div>';
 $('labRecipe').addEventListener('change',e=>{labRecipe=e.target.value;labShape=RECIPE_BY_ID[labRecipe].shapes[0];renderBoardLab()});
 $('labShape').addEventListener('change',e=>{labShape=e.target.value;renderBoardLab()});
 $('labSeed').addEventListener('input',e=>{labSeed=Math.max(0,Math.min(9999,Math.floor(Number(e.target.value)||0)))});
}
function guideIcon(id,o){return '<span class="guide-art '+id+'">'+(o.sprite!==undefined?sprite(o.sprite):'<span>'+o.icon+'</span>')+'</span>'}
function openRules(all=false){
 let s=state(),types=all?Object.keys(OBSTACLES):[...new Set(s.obstacles.filter(Boolean).map(o=>o.type))],feature=s.boss!==null?'Clear pieces to deal damage. Power-ups and tools hit harder. '+attackText(s):RECIPE_BY_ID[s.recipe]?.description||'Match elements and use tools to clear the field.';
 modal('<span class="eyebrow">Field guide</span><h2>'+(all?'All obstacles':terrainName(s))+'</h2><p>'+feature+'</p>'+matchGuide()+(s.gravity?.rotates?'<p>Gravity '+GRAVITY_ICON[s.gravity.dir]+' rotates every third move.</p>':'')+(s.seams?.length?'<p>Stitched edges block swaps across them until a match hits either side.</p>':'')+(s.portals?.length?'<p>Paired foldgates transfer pieces when the outlet space is empty.</p>':'')+(s.current?.length?'<p>The linked strip shifts one position after every move.</p>':'')+(s.exits?.length?'<p>Guide mail parcels to the marked exit by clearing the spaces below.</p>':'')+(types.length?'<div class="rules-grid">'+types.map(id=>{let o=OBSTACLES[id];return '<div class="rule-row">'+guideIcon(id,o)+'<span><strong>'+o.name+'</strong><small>'+o.rule+'</small></span></div>'}).join('')+'</div>':'')+'<button class="primary" data-action="close">Done</button><button class="secondary" data-action="boardlab">Explore board studio</button>');
}
function openShop(){modal('<span class="eyebrow">Spend scraps</span><h2>Supply shop</h2><p>Stock up on tools for difficult puzzles. Current balance: <b>'+save.coins+'</b> scraps.</p>'+BOOST.map(b=>'<div class="shoprow"><span class="boosticon">'+b.icon+'</span><div><b>'+b.name+' · '+save.boosts[b.id]+'</b><small>'+b.desc+'</small></div><button data-action="buy" data-boost="'+b.id+'" '+(save.coins<b.cost?'disabled':'')+'>'+b.cost+' ✦</button></div>').join(''))}
function matchGuide(){
 let a=[['row','4 in a line','Clears a row or column.'],['plane','2 × 2 square','Hits nearby pieces and flies to a target.'],['bomb','T or L','Clears a 3 × 3 area.'],['prism','5 in a line','Swap to clear one element. Tap for the most common element.']];
 return '<p>Swap neighbors to match 3 or more. Tap a special to fire it, or swipe two together to combine them.</p><p>From level 5, use Book Fold once per puzzle to match mirrored pieces across the spine for free. It also combines distant specials. Daily puzzles exclude Book Fold.</p><div class="guide-powers">'+a.map(([p,match,desc])=>'<div class="rule-row">'+gem(0,p)+'<div><strong>'+POWERS[p]+' · '+match+'</strong><small>'+desc+'</small></div></div>').join('')+'</div><button class="secondary" data-action="pairs">Power pairs · Try all 8</button>';
}
function help(){modal('<h2>How to play</h2>'+matchGuide()+'<p>Finish every goal before you run out of moves. Tools cost no moves. Tap Goals for a progress check. Save 15% of your starting moves for two stars or 40% for three. On a keyboard, hold Shift and press an arrow to swap the focused piece.</p><button class="primary" data-action="close">Done</button>')}
function soundButton(){
 const s=save.settings,muted=s.muted||(!(s.music&&s.musicVolume)&&!(s.sound&&s.soundVolume));
 const b=document.querySelector('.quick-audio');if(!b)return;
 b.innerHTML='<span class="speaker '+(muted?'quiet':'')+'" aria-hidden="true"><i></i></span>';
 b.title=muted?'Unmute audio':'Mute audio';b.setAttribute('aria-label',b.title);
}
function setAppearance(){
 const theme=save.settings.theme==='light'?'light':'dark';
 document.documentElement.dataset.theme=theme;
 document.querySelector('meta[name="theme-color"]').content=theme==='dark'?'#231f21':'#254c47';
 document.documentElement.classList.toggle('still',!save.settings.motion);
 soundButton();
}
function setMuted(){
 let p=save.settings,allOff=!(p.music&&p.musicVolume)&&!(p.sound&&p.soundVolume);
 if(allOff){p.music=p.sound=true;p.musicVolume=p.musicVolume||40;p.soundVolume=p.soundVolume||72;p.muted=false}
 else p.muted=!p.muted;
 persist();music.unlock();soundButton();if(!p.muted)sound('ui');
}
function toggle(name,key,value){
 return '<button class="toggle" role="switch" aria-label="'+name+'" aria-checked="'+value+'" data-action="'+key+'">'+(value?'On':'Off')+'</button>';
}
function audioControls(name,key){
 const volume=key+'Volume',v=save.settings[volume];
 return '<div class="mixer"><div class="mix-top"><label for="mix-'+key+'">'+name+'</label>'+toggle(name,key,save.settings[key])+'</div><div class="mix-track"><input id="mix-'+key+'" type="range" aria-label="'+name+' volume" min="0" max="100" step="1" value="'+v+'" data-volume="'+key+'"><output id="out-'+key+'" for="mix-'+key+'">'+v+'%</output></div></div>';
}
function settings(focus=null){
 const p=save.settings;
 modal('<h2>Settings</h2><section class="settings-panel">'+(p.muted?'<button class="secondary" data-action="unmute">Unmute all audio</button>':'')+audioControls('Music','music')+audioControls('Sound effects','sound')+'<div class="setting"><span>Dark mode</span>'+toggle('Dark mode','theme',p.theme==='dark')+'</div><div class="setting"><span>Animations</span>'+toggle('Animations','motion',p.motion)+'</div><div class="setting"><span>Move hints</span>'+toggle('Move hints','hints',p.hints!==false)+'</div></section><button class="primary" data-action="close">Done</button><div class="brief-links"><button class="text-btn" data-action="help">How to play</button><button class="text-btn" data-action="jump">Practice</button></div><button class="text-btn reset-link" data-action="reset-confirm">Reset progress</button><small class="version">DOMT 1.0 · '+(unsaved?'Saving unavailable':'Saved on this browser')+'</small>',true,'settings-dialog');
 if(focus)$('modal').querySelector('[data-action="'+focus+'"]')?.focus({preventScroll:true});
}
document.addEventListener('input',e=>{
 const k=e.target.dataset.volume;if(!['sound','music'].includes(k))return;
 let p=save.settings,v=Number(e.target.value);
 p[k+'Volume']=v;
 if(v>0){p[k]=true;p.muted=false}
 const toggle=$('modal').querySelector('[data-action="'+k+'"]');
 toggle.setAttribute('aria-checked',String(p[k]));toggle.textContent=p[k]?'On':'Off';
 if(!p.muted)$('modal').querySelector('[data-action="unmute"]')?.remove();
 $('out-'+k).value=v+'%';persist();music.unlock();soundButton();
});
document.addEventListener('change',e=>{if(e.target.dataset.volume==='sound')sound('match')});
function takeHint(){if(busy||state().status!=='playing')return;booster=null;selected=null;let s=state();let hint=suggest(s)||legalMoves(s)[0];if(hint){hints=[hint.a,hint.b];renderBoard(s);let cell=$('board').children[hint.a];if(hint.a!==hint.b){cell.classList.add('teacher');cell.dataset.arrow=hint.b-hint.a===1?'→':'↓'}updateBoost();toast(hint.a===hint.b?'Tap this special to fire it.':'Try swapping the outlined pieces.')}else toast('No legal move found.')}
function openPause(){music.pause(true);modal('<span class="eyebrow">'+(save.mode==='challenge'?'Daily edition':levelTitle(state()))+'</span><h2>Take a breath</h2><button class="primary" data-action="close">Resume</button><button class="secondary" data-action="retry">Restart level</button><button class="secondary" data-action="help">How to play</button><button class="secondary" data-action="map">Chapter map</button>')}
document.addEventListener('click',e=>{let b=e.target.closest('[data-action]');if(!b||b.disabled)return;let a=b.dataset.action;if(busy&&!['close','mute'].includes(a))return;
 if(!['sound','music','mute','unmute','start-board'].includes(a))sound('ui');
 if(booster==='book'&&!['book-fold','settings','mute','close','hints','theme','motion','music','sound','unmute'].includes(a)&&tab==='play'){booster=null;selected=null;renderBoard(state());updateBoost();coach(state())}
 switch(a){
  case 'map':headHome();break;
  case 'play':case 'journal':case 'medals':case 'companions':case 'daily':navigate(a);break;
  case 'current-page':headHome();break;
  case 'start-daily':daily();break;
  case 'claim':{let reward=claim(save,b.dataset.key);render();if(reward){sound('goal');toast('+'+reward+' scraps')}break}
  case 'story-page':modal(storyPage(save,+b.dataset.page));break;
  case 'to-chapter':mapPage=+b.dataset.page;navigate('map');break;
  case 'pairs':pairGuide();break;
  case 'free-lab':beginLab();break;
  case 'try-pair':beginLab([b.dataset.a,b.dataset.b]);break;
  case 'skill':chooseSkill();break;
  case 'book-fold':toggleFold();break;
  case 'hints':save.settings.hints=save.settings.hints===false;persist();settings('hints');break;
  case 'jump':openJump();break;
  case 'goals':showGoals();break;
  case 'start-board':startBoard();break;
  case 'mute':setMuted();break;
  case 'unmute':setMuted();settings();break;
  case 'theme':save.settings.theme=save.settings.theme==='dark'?'light':'dark';persist();setAppearance();settings('theme');break;
  case 'lab':pairGuide();break;
  case 'boardlab':closeModal();tab='boardlab';render();break;
  case 'lab-view':labView=b.dataset.view;renderBoardLab();break;
  case 'test-recipe':{labRecipe=b.dataset.recipe;labShape=RECIPE_BY_ID[labRecipe].shapes[0];startCustom();break}
  case 'test-shape':labShape=b.dataset.shape;startCustom();break;
  case 'start-custom':startCustom();break;
  case 'rules':openRules();break;
  case 'all-obstacles':openRules(true);break;
  case 'quicklevel':$('levelinput').value=b.dataset.level;break;
  case 'start-test':begin(+$('levelinput').value,'trial');break;
  case 'resume':playLevel(save.highest);break;
  case 'map-level':playLevel(+b.dataset.level);break;
  case 'map-prev':mapPage=Math.max(0,mapPage-1);syncMusic();renderMap();break;
  case 'map-next':mapPage++;syncMusic();renderMap();break;
  case 'boost':{let k=b.dataset.boost;if(save.mode==='challenge'||state().status!=='playing')return;if(save.mode!=='trial'&&save.boosts[k]<=0){openShop();return}booster=booster===k?null:k;selected=null;hints=[];renderBoard(state());updateBoost();if(booster)toast('Tap a piece to use '+BOOST.find(x=>x.id===k).name+(save.mode==='trial'?' (unlimited in practice).':'.'));break}
  case 'hint':takeHint();break;
  case 'shop':openShop();break;
  case 'buy':{let x=BOOST.find(x=>x.id===b.dataset.boost);if(x&&save.coins>=x.cost){save.coins-=x.cost;save.boosts[x.id]++;persist();updateBoost();openShop();toast(x.name+' added!')}break}
  case 'settings':settings();break;
  case 'sound':case 'music':{let p=save.settings;p[a]=!p[a];if(p[a]){p.muted=false;p[a+'Volume']||=a==='music'?40:72}persist();music.unlock();soundButton();if(a==='sound'&&p.sound)sound('match');settings(a);break}
  case 'motion':save.settings.motion=!save.settings.motion;persist();setAppearance();settings('motion');break;
  case 'help':help();break;
  case 'pause':openPause();break;
  case 'close':dismiss();break;
  case 'result':finalize();break;
  case 'equip':{let i=+b.dataset.id;if(save.companions[i]){save.equipped=i;persist();renderCompanions();toast(COMP[i].name+' equipped for your next puzzle.')}break}
  case 'retry':if(save.mode==='challenge')daily(true);else if(state().lab)beginLab(state().pair);else begin(state().level,save.mode,state().variant,state().labConfig||null);break;
  case 'next':if(save.mode==='journey'&&state().level%10===0&&state().level<60)headHome();else if(state().custom)begin(state().level,save.mode,state().variant+1,state().labConfig);else begin(state().level+1,save.mode);break;
  case 'continue':{let s=state();if(save.mode==='challenge'||s.status!=='lost')break;if(save.mode==='trial'||save.coins>=40){if(save.mode!=='trial')save.coins-=40;save[save.mode]=extendBoard(s);persist();closeModal();render()}else toast('Not enough scraps. Retry the level for free.');break}
  case 'reset-confirm':modal('<h2>Start over?</h2><p>This erases your local journey, companions, and tools on this browser.</p><button class="dangerbtn" data-action="reset">Reset everything</button><button class="secondary" data-action="close">Cancel</button>');break;
  case 'reset':save=defaults();initialize();headHome();toast('A fresh page.');break;
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').hidden)dismiss()});
render();
for(const key of ['journey','challenge','replay','trial']){const b=save[key];if(b&&b.status!=='playing'&&!b.rewarded){save.mode=key;tab='play';finalize();break}}
setInterval(()=>{
 if(save.day?.id===dayIndex()||busy)return;
 today(save);persist();if(tab==='daily')render();
},15000);
