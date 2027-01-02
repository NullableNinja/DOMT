// Cut paper for the seasons: the scrap that drifts over the map, a string of them for the ceiling,
// and the keepsakes. Only the first three keepsakes have a drawing of their own. The others stand
// in as the season's own scrap, large, on the same stand, until they get one.
import {SEASONS} from './season-data.mjs';
const paths=(list,color='',more=0)=>list.map(([d,c,w])=>w?'<path d="'+d+'" fill="none" stroke="'+(color||c)+'" stroke-width="'+(w+more)+'"/>':'<path d="'+d+'" fill="'+(color||c)+'"'+(more?' stroke="'+color+'" stroke-width="'+more+'"':'')+'/>').join('');
// A torn cream edge and a soft shadow, so it reads on any painting.
const cutout=shape=>'<g transform="translate(1 2)" opacity=".28">'+paths(shape,'#2b1233',3)+'</g>'+paths(shape,'#fff8ea',3.4)+paths(shape);
export const scrap=(season,cls='')=>'<svg class="se-scrap '+cls+'" viewBox="-3 -3 38 38" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">'+cutout(season.shape)+'</svg>';
// Two swags along the ceiling beam. The middle stays free for the sign of the world above.
const HANG=[[7,13.500,-8],[24,18.500,5],[43,17,-4],[157,17,6],[176,18.500,-6],[193,13.500,8]];
export const garland=season=>'<svg class="se-garland" viewBox="0 0 200 40" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><path d="M-2 5Q27 21 56 5M144 5Q173 21 202 5" fill="none" stroke="#5b3a1f" stroke-width="1.100"/>'+
 HANG.map(([x,y,r])=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale(.39) translate(-16 -6)">'+cutout(season.shape)+'</g>').join('')+'</svg>';

/* ---- Keepsakes, 100 x 100 like keepsakes.mjs, on a round paper stand ---- */
const p=(fill,d)=>'<path fill="'+fill+'" d="M'+d+'Z"/>';
const all=(...cuts)=>cuts.map(([c,d])=>p(c,d)).join('');
const line=(d,c,w=2,dash='')=>'<path d="M'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const egg=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
const spark=(x,y,r,c)=>p(c,[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4,k=i%2?r*.36:r;return (x+Math.sin(a)*k).toFixed(1)+' '+(y-Math.cos(a)*k).toFixed(1)}).join(' '));
const KEEP={
 // Two layers of felt paper, stitched by somebody patient, with a patch and a button.
 love:()=>p('#7d1638','50 84C10 58 5 34 15 19C26 5 43 10 50 25C57 10 74 5 85 19C95 34 90 58 50 84')+p('#d8344f','50 79C15 55 10 34 19 22C29 10 43 15 50 30C57 15 71 10 81 22C90 34 85 55 50 79')+p('#f0657c','50 79C15 55 10 34 19 22C29 10 43 15 50 30')+p('#ff9aa9','21 27C27 17 38 18 44 29C34 24 27 28 24 40Q18 34 21 27')+
  line('50 73C21 52 16 36 23 26C31 17 43 21 50 36C57 21 69 17 77 26C84 36 79 52 50 73','#fff2d4',2.200,'4.600 4.200')+
  '<g transform="rotate(-10 65 50)">'+p('#f2cf7a','56 42 75 42 75 59 56 59')+p('#ffe6a8','56 42 75 42 56 59')+line('58.500 44.500H72.500V56.500H58.500Z','#a8502c',1.500,'2.600 2.400')+'</g>'+dot(37,43,6.500,'#7d1638')+dot(37,42,6,'#fff2d4')+[[35,40],[39,40],[35,44],[39,44]].map(([x,y])=>dot(x,y,1,'#7d1638')).join('')+
  line('50 82Q52 90 62 86','#fff2d4',1.800),
 // One wire bent into four loops. Each loop is a clip, and each holds a slip.
 luck:()=>line('50 48Q54 68 51 84','#14532f',5.500)+line('50 48Q54 68 51 84','#3fae69',3)+
  [0,90,180,270].map((a,i)=>'<g transform="rotate('+(a+45)+' 50 40)">'+p(['#dff3c4','#c8ecd2','#eaf6b8','#d2efdd'][i],'42.500 33 57.500 33 60 8 50 2 40 8')+line('50 38C37 27 36 5 50 5C64 5 63 27 50 38','#14532f',6.400)+line('50 38C37 27 36 5 50 5C64 5 63 27 50 38','#3fae69',4)+line('50 31C43.500 24 44 12.500 50 12.500C56 12.500 56.500 24 50 31','#14532f',5)+line('50 31C43.500 24 44 12.500 50 12.500C56 12.500 56.500 24 50 31','#7fd497',3)+line('42 20Q41 9 48 6.500','#d9ffe2',1.600)+'</g>').join('')+
  dot(50,40,5,'#14532f')+dot(50,40,3.400,'#ffd23f')+line('52 70Q62 66 65 58','#14532f',4)+line('52 70Q62 66 65 58','#3fae69',2.200)+spark(82,70,5,'#ffd23f')+spark(17,68,4,'#fff2a8'),
 // A mug that stays dry, and one drip that came to say hello.
 drip:()=>line('50 52V30','#7a4a12',3.200)+p('#245a87','10 35Q16 6 50 5T90 35L77 30 63.500 35 50 30 36.500 35 23 30')+p('#4f9fdb','10 35Q16 6 50 5L36.500 35 23 30')+p('#fff6e2','36.500 35Q38 12 50 5Q62 12 63.500 35L50 30')+p('#e6d4ac','50 5Q62 12 63.500 35L50 30')+p('#7cc0ee','10 35Q16 6 50 5Q24 14 23 30')+dot(50,4,2.600,'#ffc531')+
  line('72 55Q88 53 86 65T71 74','#8a1d2c',7.500)+line('72 55Q88 53 86 65T71 74','#d8343c',4.400)+p('#a82631','28 48 72 48 69 82Q68 84 65 84H35Q32 84 31 82')+p('#d8343c','28 48 50 48 50 84H35Q32 84 31 82')+p('#ff8a7a','28 48 34 48 37 84H35Q32 84 31 82')+egg(50,48,22,5,'#ffb9a6')+egg(50,48.500,18.500,3.600,'#7a3d1c')+
  p('#fff6e2','41 60 60 60 60 74 41 74')+line('44.500 65H56.500M44.500 69.500H53','#8fa6bd',1.700)+p('#4f9fdb','89 39Q95 48 92.500 52A4.700 4.300 0 0 1 84.500 50Q84 46 89 39')+p('#a8e0ff','89 39Q89 48 88 53.500A4.700 4.300 0 0 1 84.500 50Q84 46 89 39')+dot(87.200,48.600,1,'#123754')+dot(90.600,48.600,1,'#123754')
};
const BASE={wood:['#4a2415','#a35a45','#7d3f38','#c67a58'],gold:['#9a5f12','#ffc531','#e59f1c','#ffe79a']};
const stand=([deep,lit,dark,top])=>all([deep,'18 84 82 84 86 97 14 97'],[lit,'18 84 50 84 50 97 14 97'],[dark,'50 84 82 84 86 97 50 97'],[top,'14 82 86 82 86 87 14 87']);
const BY_ID=Object.fromEntries(SEASONS.map(x=>[x.id,x]));
export const ownDrawing=id=>Object.hasOwn(KEEP,id);
export const isSeasonKeep=id=>/^s-/.test(id)&&Object.hasOwn(BY_ID,id.slice(2).replace('-gold',''));
export function seasonKeepArt(id){
 const gold=id.endsWith('-gold'),name=id.slice(2).replace('-gold',''),x=BY_ID[name];
 // The stand-in: the scrap cut out of card, held up by two folded feet.
 const body=ownDrawing(name)?KEEP[name]():all(['#8d7a93','40 52 47 52 42 84 34 84'],['#8d7a93','53 52 60 52 66 84 58 84'])+'<g transform="translate(8 1) scale(2.300)" stroke-linejoin="round" stroke-linecap="round">'+cutout(x.shape)+'</g>';
 return '<svg class="tr-art tr-keep tr-season'+(gold?' gold':'')+'" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+egg(50,97,40,3,'#140c1955')+stand(gold?BASE.gold:BASE.wood)+body+(gold?spark(50,91.500,4.500,'#fff8dc')+spark(12,18,6.500,'#ffd23f')+spark(90,70,5,'#fff2a8'):'')+'</svg>';
}
