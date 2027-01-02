// The weekly ladder in costume. Some weeks it is an egg that cracks and hatches, some weeks
// something gets built piece by piece. The ranks, the counting and the prizes are always the same
// ones (caseladder.mjs). A shape only draws them, so it needs nothing in the save and no luck.
import {TOP,KEEP_RANK,GOLD_RANK,FIRST_WEEK} from './caseladder.mjs';
import {slot} from './people.mjs';


const p=(fill,d,extra='')=>'<path fill="'+fill+'" d="M'+d+'Z" '+extra+'/>';
const all=(...cuts)=>cuts.map(([c,d])=>p(c,d)).join('');
const line=(d,c,w=2)=>'<path d="M'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const egg=(x,y,rx,ry,c,turn=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" transform="rotate('+turn+' '+x+' '+y+')"/>';
const box=(x,y,w,h,light,dark)=>p(dark,[x,y,x+w,y,x+w,y+h,x,y+h].join(' '))+p(light,[x,y,x+w/2,y,x+w/2,y+h,x,y+h].join(' '));
const peak=(x,y,w,h,light,dark)=>p(dark,[x-w/2,y,x,y-h,x+w/2,y].join(' '))+p(light,[x-w/2,y,x,y-h,x,y].join(' '));
const star=(x,y,r,c)=>p(c,Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,k=i%2?r*.45:r;return (x+Math.sin(a)*k).toFixed(1)+' '+(y-Math.cos(a)*k).toFixed(1)}).join(' '));
const face=(x,y,s=1)=>dot(x-11*s,y,4.6*s,'#2a1a2c')+dot(x+11*s,y,4.6*s,'#2a1a2c')+dot(x-9.6*s,y-1.6*s,1.5*s,'#fff')+dot(x+12.4*s,y-1.6*s,1.5*s,'#fff')+line((x-5*s)+' '+(y+8*s)+'Q'+x+' '+(y+13*s)+' '+(x+5*s)+' '+(y+8*s),'#2a1a2c',2.6*s)+egg(x-19*s,y+7*s,4*s,2.6*s,'#ff8f8a88')+egg(x+19*s,y+7*s,4*s,2.6*s,'#ff8f8a88');

/* ---- Who is in the egg ---- */
// Each one is a keepsake too: it stands beside Pip on the map once it has hatched.
// Drawn standing on y=0, about 86 wide and 100 tall.
const LITTLE={
 dino:()=>all(['#1f7a56','22 -22 62 -12 40 -4 14 -4'],['#2f9c6e','-32 0 -26 -46 0 -60 26 -46 32 0'],['#57c692','-32 0 -26 -46 0 -60 0 0'],['#d9f4c9','-16 0 -14 -32 0 -40 14 -32 16 0'],['#ffb23f','-20 -94 -14 -108 -6 -98'],['#ffb23f','-5 -99 2 -114 9 -98'],['#ffb23f','10 -97 20 -106 22 -92'],['#2f9c6e','-34 -66 -26 -94 0 -102 26 -94 34 -66 20 -50 -20 -50'],['#57c692','-34 -66 -26 -94 0 -102 0 -50 -20 -50'],['#2f9c6e','-30 -34 -42 -24 -34 -18 -24 -24'],['#1f7a56','30 -34 42 -24 34 -18 24 -24'])+face(0,-74)+egg(-16,0,13,5,'#1f7a56')+egg(16,0,13,5,'#1f7a56'),
 dragon:()=>all(['#8a2f6b','-24 -44 -62 -70 -54 -34 -30 -22'],['#b5468e','24 -44 62 -70 54 -34 30 -22'],['#e0759c','-24 -44 -62 -70 -42 -40'],['#a8324b','-30 0 -24 -46 0 -58 24 -46 30 0'],['#d8525f','-30 0 -24 -46 0 -58 0 0'],['#ffe0a8','-14 0 -12 -32 0 -40 12 -32 14 0'],['#ffe0a8','-26 -92 -30 -112 -14 -98'],['#f2c273','26 -92 30 -112 14 -98'],['#a8324b','-34 -66 -26 -94 0 -102 26 -94 34 -66 20 -50 -20 -50'],['#d8525f','-34 -66 -26 -94 0 -102 0 -50 -20 -50'])+face(0,-74)+egg(-15,0,12,5,'#8a2335')+egg(15,0,12,5,'#8a2335'),
 duck:()=>all(['#e8a01c','-44 -30 -30 -52 24 -54 46 -40 30 -4 -24 -4'],['#ffcf45','-44 -30 -30 -52 0 -54 0 -4 -24 -4'],['#d98f12','20 -46 52 -34 30 -18'],['#ffcf45','-30 -68 -22 -96 0 -104 22 -96 30 -68 18 -50 -18 -50'],['#ffe07a','-30 -68 -22 -96 0 -104 0 -50 -18 -50'],['#e8a01c','-4 -102 4 -116 8 -101'])+dot(-11,-80,4.6,'#2a1a2c')+dot(11,-80,4.6,'#2a1a2c')+dot(-9.600,-81.600,1.500,'#fff')+dot(12.400,-81.600,1.500,'#fff')+all(['#e0662a','-14 -70 0 -76 14 -70 0 -60'],['#ff8f4a','-14 -70 0 -76 14 -70 0 -68'])+egg(-14,-1,12,5,'#e0662a')+egg(14,-1,12,5,'#e0662a')
};
const EGGS={
 dino:{shell:['#f4e3bd','#d9bd86','#8fcf9f'],name:'the baby dinosaur',tag:'Small dinosaur',note:'Extinct only on paper.',title:'Something in the nest',intro:'An egg turned up in the mail room. It is warm, and it is addressed to you.'},
 dragon:{shell:['#f3c9d4','#cf8fa6','#a8324b'],name:'the baby dragon',tag:'Small dragon',note:'House-trained. The house is fireproof.',title:'A warm delivery',intro:'This egg set off the smoke alarm twice. Nobody is holding it responsible.'},
 duck:{shell:['#d4ecf5','#9cc4d6','#3f95cf'],name:'the duckling',tag:'Office duckling',note:'Follows you to meetings.',title:'Who ordered an egg?',intro:'The canteen swears it only orders them fried.'}
};
const ORDER=Object.keys(EGGS);
const nest=all(['#8a5a2c','70 168 250 168 232 186 88 186'])+[[78,166,-14],[96,172,8],[120,168,-6],[146,173,5],[172,168,-9],[196,172,10],[220,167,-4],[236,170,14],[108,178,-10],[184,179,7]].map(([x,y,t],i)=>'<rect x="'+(x-22)+'" y="'+y+'" width="46" height="7" fill="'+['#e8c98a','#c79a55','#f6e2b2','#b5834a'][i%4]+'" transform="rotate('+t+' '+x+' '+y+')"/>').join('');
// Nine cracks, in the order they appear. Each grows out of the one before.
const CRACKS=['160 62 152 76 164 86','164 86 156 100 168 108','152 76 138 80 132 94','168 108 184 104 194 114','132 94 120 98 112 112','156 100 146 114 152 126','194 114 204 110 212 120','152 126 138 130 128 124','152 126 168 132 182 128'];
const SHELL='160 34Q212 62 216 118Q212 170 160 174Q108 170 104 118Q108 62 160 34',HALF='160 34Q108 62 104 118Q108 170 160 174';
const ZIG='104 118 116 108 128 122 142 108 156 124 170 110 184 124 198 110 216 118';
function eggScene(kind,q){
 const [a,b,c]=EGGS[kind].shell,spots=[[136,80,9],[184,92,7],[150,148,8],[192,142,10],[120,128,6]].map(([x,y,r])=>egg(x,y,r,r*.8,c+'88',-20)).join('');
 if(q<KEEP_RANK)return nest+'<g class="sh-egg">'+p(b,SHELL)+p(a,HALF)+spots+egg(132,72,10,20,'#ffffff66',24)+CRACKS.slice(0,q).map((d,i)=>'<g class="sh-new" data-r="'+(i+1)+'">'+line(d.replace(/^(\S+ \S+) /,'$1L'),'#4a2c38',4)+'</g>').join('')+'</g>';
 // Hatched. It grows a little with every rank, and the room around it fills up.
 const size=.78+Math.min(14,q-KEEP_RANK)*.026,has=r=>q>=r,thing=(r,art)=>has(r)?'<g class="sh-new" data-r="'+r+'">'+art+'</g>':'';
 const shells='<g class="sh-shell">'+p(b,'74 176 78 150 88 160 98 146 108 160 120 150 122 176')+p(a,'74 176 78 150 88 160 98 146 98 176')+p(b,'214 178 220 156 230 164 240 152 250 178')+'</g>';
 return thing(24,line('20 22Q90 52 160 26T300 22','#fff6e2',2)+[40,78,116,154,192,230,268].map((x,i)=>p(['#d8343c','#ffc531','#25a298','#7ea0ee'][i%4],[x-9,i%2?34:40,x+9,i%2?34:40,x,i%2?52:58].join(' '))).join(''))+
  thing(13,box(252,112,44,62,'#c98f4e','#8a5a2c')+box(257,120,34,12,'#f6e2b2','#d9bd86')+box(257,138,34,12,'#8fd0ff','#3f95cf')+box(257,156,34,12,'#f6a0a8','#d8525f'))+
  thing(16,line('40 174V92','#8a5a2c',5)+p('#ffe79a','22 96 58 96 50 68 30 68')+p('#fff6d0','22 96 40 96 40 68 30 68'))+
  nest+shells+'<g class="sh-baby" transform="translate(160 172) scale('+size.toFixed(3)+')">'+LITTLE[kind]()+
  thing(20,p('#e59f1c','-18 -98 -20 -122 -9 -110 0 -126 9 -110 20 -122 18 -98')+p('#ffd85a','-18 -98 -20 -122 -9 -110 0 -126 0 -98')+dot(0,-106,3.400,'#d8343c'))+'</g>'+
  thing(11,dot(92,166,13,'#d8343c')+p('#fff6e2','80 162Q92 168 104 162L104 168Q92 174 80 168'))+
  thing(18,egg(226,182,24,7,'#3f6fb5')+egg(226,179,24,7,'#6a9be0')+[[216,177],[226,175],[235,178]].map(([x,y])=>dot(x,y,3.600,'#f6e2b2')).join(''))+
  thing(22,star(286,60,11,'#ffd85a')+star(262,42,7,'#fff2a8')+star(34,52,8,'#ffd85a'));
}

/* ---- Something gets built ---- */
// Twenty-four pieces, back to front, one for each rank. The next one waits as an outline.
const tower=(x,y,w,h,l,d)=>box(x,y,w,h,l,d)+[0,1,2].map(i=>box(x-2+i*(w-2)/2.5,y-8,(w+4)/4.2,8,l,d)).join('');
const slit=(x,y,c='#3a2440')=>p(c,(x-4)+' '+(y+14)+' '+(x-4)+' '+(y+3)+'Q'+x+' '+(y-4)+' '+(x+4)+' '+(y+3)+'L'+(x+4)+' '+(y+14));
const flag=(x,y,c)=>line(x+' '+y+'V'+(y-22),'#6b4a2c',2.6)+p(c,(x+1)+' '+(y-22)+' '+(x+19)+' '+(y-16)+' '+(x+1)+' '+(y-9));
const bush=(x,y,s=1)=>egg(x,y,15*s,11*s,'#2f7f4b')+egg(x-4*s,y-2*s,10*s,8*s,'#57b072');
const BUILDS={
 castle:{title:'Castle in the break room',intro:'Pip is building a castle out of expired forms. The permit is part of the wall.',name:'the castle',parts:[
  egg(160,180,138,12,'#3f8a52')+egg(160,177,138,10,'#62b26f'),
  box(118,122,84,54,'#f2e3c4','#d3bb8e'),tower(84,104,38,72,'#ffd7a8','#e0a86a'),tower(198,104,38,72,'#ffd7a8','#e0a86a'),
  p('#6b3f2a','146 176V150Q160 132 174 150V176')+p('#8f5a3c','146 176V150Q150 140 160 139V176'),
  tower(138,72,44,52,'#f8ecd4','#dcc69c'),peak(103,97,50,40,'#e0525c','#a8323f'),peak(217,97,50,40,'#e0525c','#a8323f'),
  slit(103,124)+slit(217,124),peak(160,65,58,48,'#5f8ee0','#3a62ad'),
  box(122,114,76,9,'#c98f4e','#9a6836')+slit(160,88,'#ffd23f'),
  tower(50,128,32,48,'#f2e3c4','#d3bb8e'),tower(238,128,32,48,'#f2e3c4','#d3bb8e'),
  flag(160,23,'#ffc531'),
  slit(66,146,'#ffd23f')+slit(254,146,'#ffd23f'),
  peak(66,121,42,32,'#35b3a4','#1d7f77')+peak(254,121,42,32,'#35b3a4','#1d7f77'),
  p('#4a90c9','30 182Q160 168 290 182L282 190Q160 178 38 190')+p('#8fd0ff','60 181Q160 172 200 175L198 178Q150 176 64 185'),
  p('#8a5a2c','144 174 176 174 184 190 136 190')+line('141 180H179M139 185H181','#5e3a1a',2),
  bush(32,172)+bush(288,172),
  star(160,54,10,'#ffd23f')+star(160,54,5,'#fff6c8'),
  flag(103,58,'#35b3a4')+flag(217,58,'#35b3a4'),
  bush(104,178,.8)+bush(216,178,.8)+dot(98,172,3,'#ff7a90')+dot(110,173,3,'#ffd23f')+dot(212,173,3,'#ffd23f')+dot(222,172,3,'#ff7a90'),
  egg(48,40,24,9,'#ffffffdd')+egg(62,34,16,9,'#ffffffdd')+egg(272,30,22,8,'#ffffffdd')+egg(258,25,14,8,'#ffffffdd'),
  [[110,26,'#ff7a90'],[206,30,'#ffd23f'],[238,62,'#8fd0ff'],[80,62,'#ffd23f']].map(([x,y,c])=>star(x,y,8,c)+dot(x,y,2.500,'#fff')).join('')]},
 fountain:{title:'A fountain for the lobby',intro:'The leak on floor three will not stop, so we are calling it a fountain.',name:'the fountain',parts:[
  egg(160,180,142,12,'#8a7a98')+egg(160,177,142,10,'#b5a8c2'),
  egg(160,170,92,16,'#8296a8')+p('#a9bccb','68 150H252V170Q160 192 68 170')+p('#cbdae5','68 150H160V182Q96 182 68 170'),
  egg(160,150,92,14,'#dfeaf2'),egg(160,151,82,10,'#3f95cf')+egg(150,149,60,6,'#7cc6f0'),
  p('#a9bccb','148 148 150 112H170L172 148')+p('#dfeaf2','148 148 150 112H160V150'),
  p('#a9bccb','108 104H212Q200 122 160 124Q120 122 108 104')+p('#cbdae5','108 104H160V124Q120 122 108 104'),
  egg(160,104,52,8,'#dfeaf2')+egg(160,104.500,45,5.500,'#5fb4e6'),
  p('#a9bccb','153 102 154 76H166L167 102')+p('#dfeaf2','153 102 154 76H160V103'),
  p('#a9bccb','132 70H188Q180 82 160 83Q140 82 132 70')+p('#cbdae5','132 70H160V83Q140 82 132 70')+egg(160,70,28,5,'#dfeaf2')+egg(160,70,23,3.400,'#5fb4e6'),
  p('#e59f1c','148 69Q146 50 160 46Q174 50 172 69')+p('#ffd85a','148 69Q146 50 160 46V69')+dot(160,38,11,'#ffd85a')+p('#ff8f4a','148 38 138 41 148 44')+dot(157,36,2,'#2a1a2c'),
  line('112 108Q96 122 98 146','#8fd8ff',5)+line('208 108Q224 122 222 146','#8fd8ff',5),
  line('136 74Q122 84 124 100','#c4ecff',4)+line('184 74Q198 84 196 100','#c4ecff',4),
  box(52,160,16,18,'#ffd7a8','#e0a86a')+bush(60,154,.9),box(252,160,16,18,'#ffd7a8','#e0a86a')+bush(260,154,.9),
  line('160 27Q160 8 144 14','#8fd8ff',4)+line('160 27Q160 8 176 14','#8fd8ff',4),
  egg(110,153,8,3,'#62b26f')+dot(110,149,4,'#ff7a90')+egg(206,154,8,3,'#62b26f')+dot(206,150,4,'#ffb7c4'),
  p('#8f5a3c','10 168H46V173H10')+line('15 173V182M41 173V182','#5e3a1a',3)+p('#b5784e','10 156H46V163H10'),
  p('#8f5a3c','274 168H310V173H274')+line('279 173V182M305 173V182','#5e3a1a',3)+p('#b5784e','274 156H310V163H274'),
  [[130,152],[146,156],[178,155],[192,151],[166,158]].map(([x,y])=>egg(x,y,4,2,'#ffd23f')).join(''),
  p('#e59f1c','150 30 148 18 155 24 160 14 165 24 172 18 170 30')+p('#ffd85a','150 30 148 18 155 24 160 14V30'),
  line('28 156V104M292 156V104','#4a3a58',4)+dot(28,98,9,'#ffe79a')+dot(292,98,9,'#ffe79a'),
  p('#ff8f4a','120 158Q128 152 136 158L142 153V163L136 159Q128 164 120 158')+p('#ff8f4a','204 160Q196 154 188 160L182 155V165L188 161Q196 166 204 160'),
  '<path d="M64 92A98 98 0 0 1 256 92" fill="none" stroke="#ff7a90" stroke-width="5" opacity=".75"/><path d="M71 92A91 91 0 0 1 249 92" fill="none" stroke="#ffd85a" stroke-width="5" opacity=".75"/><path d="M78 92A84 84 0 0 1 242 92" fill="none" stroke="#7cc6f0" stroke-width="5" opacity=".75"/>',
  [[84,40,'#ffd85a'],[236,36,'#ff7a90'],[46,60,'#8fd8ff'],[272,62,'#ffd85a']].map(([x,y,c])=>star(x,y,8,c)).join('')]}
};
function buildScene(kind,q){
 const parts=BUILDS[kind].parts;
 // The whole thing shows faintly from the first day, so it is clear what it will be.
 return (q<TOP?'<g class="sh-plan">'+parts.slice(0,15).join('')+'</g>':'')+parts.slice(0,Math.min(q,TOP)).map((art,i)=>'<g class="sh-new" data-r="'+(i+1)+'">'+art+'</g>').join('')+(q<TOP?'<g class="sh-ghost">'+parts[q]+'</g>':'');
}

/* ---- Which week wears what ---- */
// Five weeks go round, so a story that comes back in six months meets another shape. null is the
// plain ladder. A holiday or a season can claim a week by putting it in FIXED. Only weeks that
// have not started yet may change, or somebody's half-built castle would turn into an egg.
const ROUND=['egg','castle','egg','fountain',null];
export const FIXED={};
export function shapeOf(week){
 const n=week-FIRST_WEEK,i=((n%5)+5)%5,kind=FIXED[week]!==undefined?FIXED[week]:ROUND[i];
 if(!kind)return null;
 if(kind==='egg'||EGGS[kind]){const turn=Math.floor(n/5)*2+(i>1?1:0),id=EGGS[kind]?kind:ORDER[((turn%3)+3)%3];return {id,egg:true,...EGGS[id]}}
 return {id:kind,egg:false,...BUILDS[kind]};
}
export const HATCHED=ORDER.flatMap(id=>[{id:'k-'+id,name:EGGS[id].tag,note:EGGS[id].note},{id:'k-'+id+'-gold',name:'Golden '+EGGS[id].tag.toLowerCase(),note:EGGS[id].note}]);
// An egg's keepsake is whoever was in it.
export const shapeKeep=(week,gold)=>{const x=shapeOf(week);return x?.egg?'k-'+x.id+(gold?'-gold':''):null};
export const littleArt=id=>'<g transform="translate(50 80) scale(.62)">'+LITTLE[id]()+'</g>';
// What one rank did, in a few words for the result sheet.
export const shapeStep=(x,q)=>!x||q>TOP?'':x.egg?(q<KEEP_RANK?'The egg cracked.':q===KEEP_RANK?'It hatched!':q===GOLD_RANK?'It has a crown now.':'It grew.'):q===TOP?'Finished!':'A new piece.';
export const shapeSays=(x,q)=>x.egg?q<1?x.intro:q<KEEP_RANK?(KEEP_RANK-q===1?'One more rank and it hatches.':KEEP_RANK-q+' more ranks and it hatches.'):q<TOP?'Every rank helps '+x.name+' grow.':'Fully grown. Mostly.':q<1?x.intro:q<TOP?q+' of '+TOP+' pieces of '+x.name+(q===1?' is up.':' are up.'):x.name[0].toUpperCase()+x.name.slice(1)+' is finished.';
export const shapeArt=(x,q)=>'<svg class="sh-art'+(x.egg?' egg':'')+'" viewBox="0 0 320 192" aria-hidden="true">'+(x.egg?eggScene(x.id,q):buildScene(x.id,q))+'</svg>';
export const shapePanel=(x,q)=>'<div class="sh-scene" data-shape="'+x.id+'">'+shapeArt(x,q)+'</div><p class="sh-says">'+shapeSays(x,q)+'</p>';

// What was last seen on this device, so the card can show what happened since. Losing it costs
// nothing: the scene is then simply drawn as it stands.
const KEY=slot('unfolded-shape-v1');
export const usedShapes=store=>({read:()=>{try{const x=JSON.parse((store||localStorage).getItem(KEY));return Number.isSafeInteger(x?.week)&&Number.isSafeInteger(x.q)?x:null}catch{return null}},write:(week,q)=>{try{(store||localStorage).setItem(KEY,JSON.stringify({week,q}))}catch{}}});
// Plays the ranks won since the last look, under three seconds in all. A tap ends it at once.
export function playShape(root,week,q,{moving=true,sound=()=>{},store}={}){
 const el=root.querySelector('.sh-scene'),x=shapeOf(week);if(!el||!x)return 0;
 const seen=usedShapes(store),old=seen.read(),from=old?.week===week?Math.min(old.q,q):0;seen.write(week,q);
 if(!moving||from>=q)return 0;
 const steps=Math.min(TOP,q)-Math.min(TOP,from),gap=Math.min(420,2200/Math.max(1,steps));let n=from,timer;
 if(!steps)return 0;
 const show=k=>{el.innerHTML=shapeArt(x,k);el.querySelector('[data-r="'+k+'"]')?.classList.add('now');el.classList.toggle('hatching',x.egg&&k===KEEP_RANK)};
 const stop=()=>{clearTimeout(timer);el.classList.remove('hatching');if(el.isConnected)el.innerHTML=shapeArt(x,q)};
 const next=()=>{if(!el.isConnected)return;if(n>=Math.min(TOP,q)){el.onclick=null;return}n++;show(n);if(n===q||n===KEEP_RANK)sound('unfold');timer=setTimeout(next,gap)};
 el.innerHTML=shapeArt(x,from);el.onclick=()=>{stop();el.onclick=null;n=q};timer=setTimeout(next,450);
 return steps;
}
