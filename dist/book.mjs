import {assignments} from './orders.mjs';
import {slipOffer} from './helpers.mjs';
import {DEPARTMENTS,VOLUMES} from './office.mjs';
import {REGIONS,BOSSES,makeLevel} from './engine.mjs';
import {CHAPTERS,chaptersDone,totalStars,today,tasks,BADGES,dayIndex} from './progress.mjs';
import {describeGoals,scenarioName,boardName} from './objectives.mjs';
import {pageHead} from './sheets.mjs';
export const icon=i=>'<i aria-hidden="true" class="folio-icon i'+i+'"></i>';
export const worldStyle=page=>{
 const i=Math.floor(page/5)%6;
 return '--world-x:'+(i%2?100:0)+'%;--world-y:'+([0,49,100][Math.floor(i/2)])+'%'
};
// Twelve paintings. The first four worlds of a floor each turn a page of the storybook,
// and the fifth restores the floor's own office. path.css crops them to any height.
export const worldArt=i=>{
 const floor=Math.floor(i/5),k=i%5,office=k===4,cell=office?floor%6:(floor*4+k)%6;
 return {office,style:'--col:'+cell%2+';--row:'+Math.floor(cell/2)};
};
// Ten jigsaw pieces, five across and two down. Tabs point right and down, and each piece
// leaves a gap for its neighbor's tab until that one is inked too.
const PIECES=Array.from({length:10},(_,k)=>{
 const col=k%5,low=k>4,x=col*20,y=low?50:0,turn=[-130,-95,-60,-25,25,60,95,130].map(a=>a*Math.PI/180),at=(a,b)=>a.toFixed(1)+'% '+b.toFixed(1)+'%';
 const side=X=>turn.map(a=>at(X+2.7+3.4*Math.cos(a),y+25+6.8*Math.sin(a))),down=turn.map(a=>at(x+10+3.4*Math.sin(a),55.4+6.8*Math.cos(a)));
 const pts=[at(x-.05,y),...(low?down:[]),at(x+20.05,y),...(col<4?side(x+20):[]),at(x+20.05,y+50.1),...(low?[]:[...down].reverse()),at(x-.05,y+50.1),...(col?side(x).reverse():[])];
 return 'clip-path:polygon('+pts.join(',')+');transform-origin:'+(x+10)+'% '+(y+25)+'%';
});
// One grey print per world, inked in piece by piece. i counts worlds from 0 and n is how
// many pieces are done. With `animate` the newest piece inks in, and the tenth also
// brings the whole picture to life. Needs nothing but path.css, so any page can use it.
export function pageImage(i,n,animate=false){
 const tiles=[5,0,6,1,7,2,8,3,9,4],art=worldArt(i),name=REGIONS[i]?.landmark||'Endless case';
 return '<div class="print '+(art.office?'office':'story')+'" role="img" aria-label="'+name+', '+n+' of 10 pieces restored" style="'+art.style+'"><div class="world negative"></div>'+
 tiles.slice(0,n===10&&!animate?0:n).map((k,j)=>'<div class="world patch'+(animate&&j===n-1?' inking':'')+'" style="'+PIECES[k]+'"></div>')
 .join('')+(n===10?'<div class="world bound '+(animate?'inked':'')+'"></div>':'')+'</div>'
}
// The picture on a win sheet: the piece this level earned, and how many there are.
export function picture(save,b){
 const i=Math.floor((b.level-1)/10);
 if(i>=REGIONS.length)return '';
 const n=chaptersDone(save,i);
 return '<div class="restoration">'+pageImage(i,n,b.first)+'<b>'+n+' of 10</b></div>';
}
export const pageLine=(i,n)=>i>=REGIONS.length?'The next case file is open. Beat the guardian to unlock another bonus.':CHAPTERS[i][n>=10?'end':n===9?'face':n>=6?'sixth':n>=3?'third':'intro'];
export function bookMap(save,page,creature){
 const i=page%BOSSES.length,r=REGIONS[page]||REGIONS[i],start=page*10+1,guardian=i+1,n=chaptersDone(save,page),stars=Array.from({length:10},(_,k)=>save.stars[start+k]||0).reduce((a,b)=>a+b,0);
 const here=Math.floor((save.highest-1)/10),active=page===here,locked=page>here,
 target=active?save.highest:start+9,cont=save.journey?.status==='playing'&&save.journey?.level===target&&save.journey?.introduced;
 const coords=[[10,26],[29,39],[49,24],[69,37],[89,24],[90,73],[71,85],[51,71],[32,85],[10,72]];
 const trail=coords.map(([x,y],k)=>{
  const l=start+k,earned=save.stars[l]||0,sel=l===save.highest,boss=k===9;
  return '<button class="stop '+(sel?'now':earned?'cleared':'unbound')+(boss?' guardian-stop':'')+'" style="left:'+x+'%;top:'+y+'%" data-action="map-level" data-level="'+l+'" aria-label="Level '+l+(boss?', '+BOSSES[guardian-1].name:'')+(l in assignments?save.mastery?.[l]?', gold seal earned':', optional gold seal':'')+(sel?', ready':earned?', '+earned+' stars':', locked')+'" '+(l>save.highest?'disabled':'')+'>'+(boss?creature(BOSSES[i].sprite):'')+'<b>'+(l>REGIONS.length*10?(l-1)%10+1:l)+'</b>'+(l in assignments?'<em class="map-seal '+(save.mastery?.[l]?'earned':'')+'">✪</em>':'')+(earned?'<small>'+'★'.repeat(earned)+'</small>':sel?'<i></i>':'')+'</button>';
 }).join('');
 return '<section class="journey-view"><div class="chapter-title"><button data-action="map-prev" aria-label="Previous chapter" '+(!page?'disabled':'')+'>‹</button><button class="chapter-pick" data-action="chapters" aria-label="Open storybook"><small>'+(page>=REGIONS.length?'Endless · Volume '+(page-REGIONS.length+1):VOLUMES[Math.floor(page/5)]+' · '+(page+1)+' / '+REGIONS.length)+'</small><h1>'+r.name+'</h1></button><button data-action="map-next" aria-label="Next chapter" '+(page>=Math.max(REGIONS.length-1,here+1)?'disabled':'')+'>›</button></div>'+
 '<article class="theater"><section class="stage"><div class="world" style="'+worldStyle(i)+'" role="img" aria-label="'+r.landmark+'"></div><div class="fireflies" aria-hidden="true">'+Array.from({length:9},(_,k)=>'<i style="--k:'+k+';left:'+(8+k*10)+'%;top:'+(14+(k*19)%58)+'%">✦</i>').join('')+'</div><span class="place">'+DEPARTMENTS[Math.floor(i/5)].landmark+'</span><button class="hq-door" data-action="floor" data-id="'+Math.floor(i/5)+'">Explore HQ ↗</button></section>'+
 '<div class="itinerary"><div class="trail-stats"><span>'+icon(0)+' '+(page>=REGIONS.length?'Levels '+start+'–'+(start+9):n+'/10 restored')+'</span><span>'+icon(7)+' '+stars+'/30</span></div>'+
 '<div class="path"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M10 26 Q20 27 29 39 Q39 39 49 24 Q60 22 69 37 Q80 40 89 24 C99 25 99 66 90 73 Q82 75 71 85 Q62 86 51 71 Q42 72 32 85 Q20 84 10 72"/></svg>'+trail+'</div>'+
 '<div class="pip-talk">'+creature(save.equipped)+'<p>'+ (locked?'Close the previous case file to unlock level '+start+'.':pageLine(page,n))+'</p></div>'+
 '<button class="primary go" data-action="'+(active?'map-level':'current-page')+'" data-level="'+target+'">'+(active?(cont?'Continue':target%10===0?'Face '+BOSSES[guardian-1].name:'Play')+' · Level '+target:'Return to level '+save.highest)+'</button></div></article>'+
 '<div class="understage"><button class="text-btn" data-action="jump">Practice</button><span>✦</span><button class="text-btn" data-action="train">Training</button><span>✦</span><button class="text-btn" data-action="testroom">Test room</button><span>✦</span><button class="text-btn" data-action="album">Stamps</button></div></section>';
}
export function journal(s,awards){
 const restored=CHAPTERS.reduce((n,_,i)=>n+chaptersDone(s,i),0);
 if(awards)return '<section class="sh-page">'+pageHead('Medals',{small:Object.keys(s.medals).length+' of '+BADGES.length,back:'journal',label:'Back to storybook'})+
  '<div class="sh-sums">'+[['Pieces cleared',s.stats.clears],['Powers made',s.stats.made],['Pairs mixed',s.stats.paired],['Best cascade',s.stats.bestChain+'×']].map(([name,value])=>'<div><b>'+value.toLocaleString()+'</b><small>'+name+'</small></div>').join('')+'</div><p class="sh-note">Each new medal pays 30 coins on its own.</p>'+
  '<div class="sh-list">'+BADGES.map(([name,desc,value,n],i)=>'<article class="sh-card award '+(s.medals[i]?'earned':'')+'">'+icon(7)+'<span><b>'+name+'</b><small>'+desc+'</small></span><em>'+(s.medals[i]?'✓':Math.min(value(s),n)+'/'+n)+'</em></article>').join('')+'</div></section>';
 return '<section class="sectionwrap album"><div class="view-head"><div><span class="eyebrow">Office archive</span><h1>Scrapbook</h1><p>'+restored.toLocaleString('en-US')+' of '+(CHAPTERS.length*10).toLocaleString('en-US')+' cases filed · '+totalStars(s)+' stars</p></div><button class="secondary small-btn" data-action="medals">Medals · '+Object.keys(s.medals).length+'/'+BADGES.length+'</button></div>'+
 VOLUMES.map((name,k)=>{
  const entries=CHAPTERS.slice(k*5,k*5+5);
  const count=entries.reduce((sum,_,j)=>sum+chaptersDone(s,k*5+j),0);
  const current=k===Math.min(VOLUMES.length-1,Math.floor((s.highest-1)/50));
  return '<details '+(current?'open':'')+'><summary style="cursor:pointer;padding:14px 0"><b>'+(k+1)+' · '+name+'</b> · '+count+'/50</summary><div class="bookgrid">'+entries.map((_,j)=>{
  const i=k*5+j,n=chaptersDone(s,i),open=s.highest>=i*10+1;
  return '<button class="paper story-card '+(open?'':'shut')+'" data-action="story-page" '+(open?'':'disabled')+' data-page="'+i+'">'+pageImage(i,n)+'<div><span class="eyebrow">'+(open?n===10?'Bound':n+'/10 restored':'Level '+(i*10+1))+'</span><h3>'+REGIONS[i].landmark+'</h3><p>'+(open?pageLine(i,n):'Classified until further notice.')+'</p></div></button>';
 }).join('')+'</div></details>';
 }).join('')+'</section>';
}
export function storyPage(s,i){
 if(!CHAPTERS[i]||s.highest<i*10+1)return '';
 const chapter=CHAPTERS[i],n=chaptersDone(s,i);
 return '<h2><small>Chapter '+(i+1)+' · '+n+' of 10</small>'+REGIONS[i].landmark+'</h2>'+pageImage(i,n)+
 [[0,'intro'],[3,'third'],[6,'sixth'],[9,'face'],[10,'end']].filter(([at])=>at<=n).map(([,key])=>'<p>'+chapter[key]+'</p>').join('')+
 '<div class="gift-line">'+[3,6,10].map((at,k)=>'<span class="'+(n>=at?'obtained':'')+'">'+icon(4+k)+' '+(n>=at?'✓':at+' wins')+'</span>').join('')+'</div>'+
 '<button class="primary" data-action="to-chapter" data-page="'+i+'">View chapter</button>';
}
// A wall calendar: what today pays, today's case, then three errands.
export function dailyView(s){
 const d=today(s),b=makeLevel(d.board,d.variant),canContinue=s.challenge?.status==='playing'&&s.challenge.day===d.id;
 const date=new Date(),part=o=>date.toLocaleDateString('en-US',o),live=s.days.last>=dayIndex()-1?s.days.run:0;
 const step=s.days.last===d.id?s.days.run:s.days.last===d.id-1?s.days.run+1:1,now=Math.min(step,5);
 const pay=[1,2,3,4,5].map(k=>{const done=k<now||k===now&&d.won;return '<li class="'+(done?'done':k===now?'now':'')+'"'+(k===now?' aria-current="step"':'')+'><small>'+(k===5?'Day 5+':'Day '+k)+'</small><b>'+(done?'✓':70+k*10)+'</b></li>'}).join('');
 return '<section class="tb tb-daily" style="'+worldStyle(Math.floor((d.board-1)/10))+'"><div class="hm-room" aria-hidden="true"></div>'+
 '<header class="tb-wall"><div class="tb-cal"><span>'+part({month:'long'})+'</span><b>'+date.getDate()+'</b><small>'+part({weekday:'long'})+'</small></div><div class="tb-hello"><h1 class="tb-sign">Case of the Day</h1><p>'+(live?live+' day streak':'Win today to start a streak')+'</p></div></header>'+
 '<ol class="tb-pay" aria-label="Coins for each day in a row">'+pay+'</ol>'+slipOffer(s)+
 '<article class="tb-sheet tb-case"><div class="tb-moves"><b>'+b.moves+'</b>moves</div><h2>'+d.subject+'</h2><ul>'+describeGoals(b).map(o=>'<li>'+o.text+'</li>').join('')+'</ul>'+
 '<p class="tb-small">'+(d.won?'Best score · '+d.best.toLocaleString():'One free fold. No tools or staff.')+'</p><p class="tb-bonus'+(d.stamped?' got':'')+'">'+(d.stamped?'✓ ':'Bonus · ')+d.bonus+'</p>'+
 '<button class="tb-go" data-action="start-daily">'+(canContinue?'Continue daily':d.won?'Beat your score':'Play daily puzzle')+'</button></article>'+
 '<section class="tb-errands"><h2>Errands</h2>'+tasks(d).map(([key,name,max,reward])=>{const n=Math.min(d[key],max),claimed=d.claimed.includes(key),ready=n>=max&&!claimed;
  return '<div class="tb-errand'+(ready?' ready':claimed?' claimed':'')+'"><div><b>'+name+'</b><span class="tb-bar" aria-hidden="true"><i style="width:'+100*n/max+'%"></i></span><small>'+n+' / '+max+'</small></div>'+
  (claimed?'<span class="tb-done">Claimed</span>':'<button data-action="claim" data-key="'+key+'" '+(ready?'':'disabled')+' aria-label="'+(ready?'Claim '+reward+' coins':reward+' coins when done')+'">'+(ready?'Claim ':'')+'<i class="tb-coin" aria-hidden="true"></i>'+reward+'</button>')+'</div>'}).join('')+
 '<p class="tb-foot">Journey, replays and the daily case all count. New errands at midnight.<br>Best streak '+s.days.best+' · Daily wins '+s.stats.dailies+'</p></section></section>';
}
