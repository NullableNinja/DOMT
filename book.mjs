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
export const pageLine=(i,n)=>i>=REGIONS.length?'The next world is open. Beat the boss to unlock another bonus.':CHAPTERS[i][n>=10?'end':n===9?'face':n>=6?'sixth':n>=3?'third':'intro'];
export function journal(s,awards){
 const restored=CHAPTERS.reduce((n,_,i)=>n+chaptersDone(s,i),0);
 if(awards)return '<section class="sh-page">'+pageHead('Medals',{small:Object.keys(s.medals).length+' of '+BADGES.length,back:'things',label:'Back to My things'})+
  '<div class="sh-sums">'+[['Pieces cleared',s.stats.clears],['Powers made',s.stats.made],['Pairs mixed',s.stats.paired],['Best cascade',s.stats.bestChain+'×']].map(([name,value])=>'<div><b>'+value.toLocaleString()+'</b><small>'+name+'</small></div>').join('')+'</div><p class="sh-note">Each new medal pays 30 coins on its own.</p>'+
  '<div class="sh-list">'+BADGES.map(([name,desc,value,n],i)=>'<article class="sh-card award '+(s.medals[i]?'earned':'')+'">'+icon(7)+'<span><b>'+name+'</b><small>'+desc+'</small></span><em>'+(s.medals[i]?'✓':Math.min(value(s),n)+'/'+n)+'</em></article>').join('')+'</div></section>';
 // Only volumes the player has reached. The newest one is open and comes first.
 const reached=Math.min(VOLUMES.length,Math.floor((s.highest-1)/50)+1),finished=CHAPTERS.filter((_,i)=>chaptersDone(s,i)===10).length;
 return '<section class="sh-page">'+pageHead('Finished pictures',{small:finished.toLocaleString('en-US')+' of '+CHAPTERS.length,back:'things',label:'Back to My things'})+'<p class="sh-note">Each win colors in a little more. '+restored.toLocaleString('en-US')+' levels won, '+totalStars(s).toLocaleString('en-US')+' stars.</p>'+
 VOLUMES.slice(0,reached).map((name,k)=>{
  const entries=CHAPTERS.slice(k*5,k*5+5),count=entries.reduce((sum,_,j)=>sum+(chaptersDone(s,k*5+j)===10),0);
  return '<details class="dr-volume" '+(k===reached-1?'open':'')+'><summary><b>'+(k+1)+' · '+name+'</b><small>'+count+' of 5</small></summary><div class="bookgrid">'+entries.map((_,j)=>{
   const i=k*5+j,n=chaptersDone(s,i),open=s.highest>=i*10+1;
   return '<button class="paper story-card '+(open?'':'shut')+'" data-action="story-page" '+(open?'':'disabled')+' data-page="'+i+'">'+pageImage(i,n)+'<div><h3>'+REGIONS[i].name+'</h3><p>'+(open?n===10?'Finished':n+' of 10 levels':'Starts at level '+(i*10+1))+'</p></div></button>';
  }).join('')+'</div></details>';
 }).reverse().join('')+'</section>';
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
