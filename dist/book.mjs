import {assignments} from './orders.mjs';
import {DEPARTMENTS,VOLUMES,bossFor} from './office.mjs';
import {bossAt,whoAt} from './boss-order.mjs';
import {REGIONS,BOSSES} from './engine.mjs';
import {CHAPTERS,chaptersDone,totalStars} from './progress.mjs';
import {MEDALS,isTrip,hasMedal,medalCount,medalSteps} from './medals.mjs';
import {pageHead} from './sheets.mjs';
import {lookOf,roomLight} from './lights.mjs';
import {pictureOf,cutOut} from './pictures.mjs';
export const icon=i=>'<i aria-hidden="true" class="folio-icon i'+i+'"></i>';
// A page past level 300 gets one of the same six rooms, in the light of its own floor.
export const worldStyle=page=>{
 const i=lookOf(page)?.room??Math.floor(page/5)%6;
 return '--world-x:'+(i%2?100:0)+'%;--world-y:'+([0,49,100][Math.floor(i/2)])+'%'+roomLight(page)
};
// Which painting a world restores is dealt in pictures.mjs. path.css crops the twelve old ones to
// any height, lights.css the pieces of the map.
export const worldArt=i=>{
 const p=pictureOf(i);
 return {office:!!p.office,kind:p.page?'floor':p.office?'office':'story',style:(p.page?cutOut(p):'--col:'+p.cell%2+';--row:'+Math.floor(p.cell/2))+(p.flip?';--turn:-1':'')+(p.look?';--print-tone:'+p.look.tone.slice(0,7)+'4d;--print-light:'+p.look.light:''),lit:!!p.look};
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
 return '<div class="print '+art.kind+(art.lit?' relit':'')+'" role="img" aria-label="'+name+', '+n+' of 10 pieces restored" style="'+art.style+'"><div class="world negative"></div>'+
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
// What the boss of a world calls out before the fight, in the words of whoever will be there.
const faceLine=(i,s)=>{const level=i*10+10,who=s?whoAt(s,level):bossAt(level);return who===bossAt(level)?CHAPTERS[i].face:'“'+bossFor({boss:who,level,partner:s.equipped}).intro+'”'};
export const pageLine=(i,n,s)=>n===9&&i<REGIONS.length?faceLine(i,s):i>=REGIONS.length?'The next world is open. Beat the boss to unlock another bonus.':CHAPTERS[i][n>=10?'end':n===9?'face':n>=6?'sixth':n>=3?'third':'intro'];
export function journal(s,awards){
 const restored=CHAPTERS.reduce((n,_,i)=>n+chaptersDone(s,i),0);
 if(awards)return '<section class="sh-page">'+pageHead('Medals',{small:medalCount(s)+' of '+MEDALS.length,back:'things',label:'Back to My things'})+
  '<div class="sh-sums">'+[['Pieces cleared',s.stats.clears],['Powers made',s.stats.made],['Pairs mixed',s.stats.paired],['Best cascade',s.stats.bestChain+'×']].map(([name,value])=>'<div><b>'+value.toLocaleString()+'</b><small>'+name+'</small></div>').join('')+'</div><p class="sh-note">Each new medal pays 30 coins on its own. The three for trips are just for show.</p>'+
  '<div class="sh-list">'+MEDALS.map(([name,desc],i)=>'<article class="sh-card award '+(hasMedal(s,i)?'earned':'')+'">'+icon(7)+'<span><b>'+name+'</b><small>'+desc+'</small></span><em>'+(hasMedal(s,i)?'✓':medalSteps(s,i).join('/'))+'</em></article>').join('')+'</div></section>';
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
