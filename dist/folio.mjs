import {plateGuest} from './train-cast.mjs';
import {stage} from './theater.mjs';
import {VOLUMES,REGIONS,BOSSES} from './office.mjs';
import {CHAPTERS,chaptersDone} from './progress.mjs';
import {stampArt} from './album.mjs';
import {worldStyle} from './book.mjs';
import {isOpen} from './schedule.mjs';
import {bossAt} from './boss-order.mjs';
import {backButton} from './caseweek-ui.mjs';

const beats=[[0,'intro'],[3,'third'],[6,'sixth'],[9,'face'],[10,'end']];
const captions=['Pip and the twelve badges','Mail inside a parcel','Professor Hoot’s map','The desk with an appetite','A very unusual laundry day','The invoice tree'];
export function bookSample(){return {highest:14,stamps:{1:1100},paydays:{1:79},stars:Object.fromEntries(Array.from({length:13},(_,i)=>[i+1,3]))}}
export const latestLeaf=s=>Math.min(CHAPTERS.length-1,Math.floor((s.highest-1)/10));

// The illustrated plates use the actual row edges of the handmade sheet.
const edges=[0,177,354,513,672,836,1024];
function volumeArt(v){
 const index=v-2,row=Math.floor(index/3);
 const top=edges[row]+3,h=edges[row+1]-edges[row]-6;
 return '<div class="volume-cut" role="img" aria-label="'+VOLUMES[v]+'" style="--x:'+index%3*50+'%;--y:'+100*top/(1024-h)+'%;--height:'+102400/h+'%;--ratio:'+508/h+'"></div>';
}
export function shelf(s){
 const count=Math.floor(latestLeaf(s)/5)+1;
 return '<h2>Bound volumes</h2><div class="bookcase">'+VOLUMES.slice(0,count).map((title,i)=>
  '<button data-action="open-volume" data-id="'+i+'"><small>Vol. '+(i+1)+'</small><b>'+title+'</b><span>Ch. '+(i*5+1)+'–'+Math.min(latestLeaf(s)+1,i*5+5)+'</span></button>').join('')+'</div>';
}
function leaf(s,i,demo,draw){
 const n=chaptersDone(s,i),chapter=i+1,first=i*10,passage=CHAPTERS[i],boss=BOSSES[bossAt(chapter*10)];
 const next=beats.find(([count])=>n<count)?.[0],bound=n===10;
 const title=REGIONS[i].name;
 const scene=i<6?'<div class="story-cut" role="img" aria-label="'+captions[i]+'" style="--x:'+i%2*100+'%;--y:'+Math.floor(i/2)*50+'%"></div>':
  i<100&&i%5===0?volumeArt(i/5):'<div class="story-scene" style="'+worldStyle(i)+'"><div class="world"></div>'+draw(boss.sprite)+plateGuest(chapter)+'</div>';
 const paragraphs=beats.filter(([count])=>n>=count).map(([count,key])=>{
  if(key==='face')return '<blockquote>'+draw(boss.sprite)+'<div><b>'+boss.name+'</b>'+passage.face+'</div></blockquote>';
  return '<p class="beat-'+key+'">'+passage[key]+'</p>';
 }).join('');
 const paid=s.paydays?.[chapter],postage=s.stamps?.[chapter];
 const keepsakes=bound&&(postage||paid!=null)?'<div class="keepsakes">'+
  (postage?stampArt(chapter,postage):'')+
  (paid!=null?'<div class="pay-stub"><small>Payday &nbsp; / &nbsp; '+String(chapter).padStart(3,'0')+'</small><strong>+'+paid+' coins</strong><b>PAID</b></div>':'')+'</div>':'';
 const action=demo?'':bound?'<div class="leaf-actions"><button data-action="to-chapter" data-page="'+i+'">See the levels</button><button data-action="stamp" data-id="'+chapter+'">Stamp</button><button data-action="payday" data-id="'+chapter+'">'+(s.paydays?.[chapter]!=null?'Paid ✓':'Payday')+'</button></div>':
  '<button class="read-on" data-action="map-level" data-level="'+s.highest+'">Play level '+s.highest+'  ›</button>';
 return '<article class="story-leaf" id="leaf-'+i+'"><div class="page-ruler"><span>Chapter '+chapter+'</span>◆<span>'+n+' / 10 levels</span></div><h2>'+title+'</h2>'+(bound?stage(i,draw,!!s.extras?.found?.[chapter]):'')+'<div class="story-plate">'+scene+'</div>'+
  '<div class="letterpress">'+paragraphs+'</div>'+
  (bound?'<div class="leaf-done">✦ &nbsp; Case closed &nbsp; ✦</div>':'<div class="seal-fold"><i aria-hidden="true">✦</i><span>Next passage<b>Win level '+(first+next)+' to break the seal</b></span></div>')+
  keepsakes+action+'<div class="page-tail">— &nbsp; '+chapter+' &nbsp; —</div></article>';
}
const lastVolume=s=>Math.floor(latestLeaf(s)/5);
function volumeBar(s,shown){
 const end=lastVolume(s);
 if(!end)return '';
 const turn=(id,mark,label,off)=>'<button data-action="open-volume" data-id="'+id+'" aria-label="'+label+'" '+(off?'disabled':'')+'>'+mark+'</button>';
 return '<div class="sh-volume">'+turn(shown-1,'‹','Previous volume',!shown)+'<select id="bookVolume" aria-label="Storybook volume">'+
  VOLUMES.slice(0,end+1).map((title,i)=>'<option value="'+i+'" '+(i===shown?'selected':'')+'>'+(i+1)+' · '+title+'</option>').join('')+'</select>'+
  turn(shown+1,'›','Next volume',shown===end)+'</div>';
}
// One volume (five chapters) is on the page at a time. It opens on the reader's current one.
export function storyScroll(s,demo,draw,shown=lastVolume(s)){
 const last=latestLeaf(s),complete=last===CHAPTERS.length-1&&s.highest>CHAPTERS.length*10;
 shown=Math.max(0,Math.min(shown,lastVolume(s)));
 const from=shown*5,chapters=[];
 for(let i=from;i<=Math.min(last,from+4);i++)chapters.push(leaf(s,i,demo,draw));
 const ending=shown<lastVolume(s)?'<div class="book-end"><button class="read-on" data-action="open-volume" data-id="'+(shown+1)+'">Volume '+(shown+2)+'  ›</button></div>':
  complete?'<div class="book-end">The End<small>The doors are open. Your desk will be here tomorrow.</small></div>':
  '<div class="book-end"><small>'+(demo?'End of the sample':'The rest is under seal')+'</small>'+(demo?'Read your own story':last===CHAPTERS.length-1?'The ending opens after level '+(CHAPTERS.length*10).toLocaleString('en-US'):'Chapter '+(last+2)+' opens after level '+(last+1)*10)+'</div>';
 return '<section class="story-scroll"><div class="binding-tools"><button class="sh-back" data-action="'+(demo?'showtime':isOpen(s,'hq')?'things':'map')+'" aria-label="'+(demo?'Back to the pop-ups':isOpen(s,'hq')?'Back to My things':'Back to the map')+'"><span aria-hidden="true">‹</span></button>'+(last>=5?'<button class="shelf-toggle" data-action="shelf"><b>Storybook ▾</b><small>'+(1+lastVolume(s))+' volumes</small></button>':'<div><b>'+(demo?'Sample book':'Storybook')+'</b><small>'+(demo?'Sample progress only':last+1+(last?' chapters':' chapter')+' open')+'</small></div>')+'<button class="silk-tab" data-action="bookmark" aria-label="Go to latest chapter">Ch. '+(last+1)+' ↓</button></div>'+volumeBar(s,shown)+
 '<div class="book-scroll"><section class="binding" id="vol-'+shown+'"><div><small>Volume '+(shown+1)+' &nbsp; ✦ &nbsp; '+(from<30?'The Missing Office':from<100?'The Missing Thursday':from<200?'Employee Benefits':from<300?'The Mail Room':from<400?'The Print Shop':from<500?'The Night Train':from<600?'The Mill':'First Drafts')+'</small><h1>'+VOLUMES[shown]+'</h1></div></section>'+chapters.join('')+ending+
 '<div class="story-foot"><button data-action="showtime">Try the pop-ups</button>'+(demo?'':backButton(s))+'<button data-action="book-start">↑ First page</button>'+(demo?'<button data-action="journal">My storybook</button>':'')+'</div></div></section>';
}
