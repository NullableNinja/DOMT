// Draws one floor of the office as a small paper stage: a painted wall, boards to stand on and
// whatever has been bought for it. Everything stands on the boards or hangs from the frame.
import {cutout,garland,isCharm,colorsOf,pot,kit} from './cutouts.mjs';
import {floorPlan,pieceOf,crewOf,PAINTS} from './floors.mjs';
const {paper,pad,dot,line,at,repeat,rivet,star,leaf,balloon,cream,light,gold,lemon,brass,choc,ink}=kit;
const A='var(--rn-a)',B='var(--rn-b)',C='var(--rn-c)',D='var(--rn-d)',E='var(--rn-e)',F='var(--rn-f)';
const svg=(box,cls,art,fit='')=>'<svg aria-hidden="true" focusable="false" class="'+cls+'" viewBox="'+box+'"'+(fit?' preserveAspectRatio="'+fit+'"':'')+'>'+art+'</svg>';

/* The boards. They are paper too, so paint colors them along with the wall. */
const P='var(--f1)',Q='var(--f2)';
const BOARDS=[
 // Planks running to the back.
 pad(P,0,0,300,70)+repeat(13,k=>k%2?'':paper(Q,(150+(k-6.5)*21)+' 0 '+(150+(k-5.5)*21)+' 0 '+(150+(k-5.5)*34)+' 70 '+(150+(k-6.5)*34)+' 70')),
 // Tiles.
 pad(P,0,0,300,70)+[[0,10],[10,15],[25,20],[45,25]].map(([y,h],r)=>repeat(12,k=>(k+r)%2?'':paper(Q,(150+(k-6)*(24+y*.42))+' '+y+' '+(150+(k-5)*(24+y*.42))+' '+y+' '+(150+(k-5)*(24+(y+h)*.42))+' '+(y+h)+' '+(150+(k-6)*(24+(y+h)*.42))+' '+(y+h)))).join(''),
 // Long planks.
 pad(P,0,0,300,70)+[[0,9],[21,13],[49,21]].map(([y,h])=>pad(Q,0,y,300,h)).join('')+[[62,0,9],[214,0,9],[120,9,12],[268,9,12],[40,21,13],[190,21,13],[100,34,15],[238,34,15],[150,49,21]].map(([x,y,h])=>pad('#0003',x,y,1.6,h)).join(''),
 // Confetti stone.
 pad(P,0,0,300,70)+repeat(46,k=>at((k*67+11)%300,4+(k*29)%62,1,k*47,paper([Q,cream,Q][k%3],'-4 -1.6 1 -2.6 4 .6 -1 2.4'))),
 // A big round rug.
 pad(P,0,0,300,70)+dot(Q,150,36,122,28)+dot(P,150,36,111,24)+dot(Q,150,36,104,21.5)
];
const boards=k=>svg('0 0 300 70','ft-boards',BOARDS[k]+'<rect width="300" height="9" fill="#0003"/>'+pad(cream,0,0,300,2.4)+pad('#b98d57',0,2.4,300,2),'none');

/* Three desks. Whatever is bought for the desk stands on one. */
const TABLES=[
 pad(C,6,14,88,40,3)+pad(A,6,14,86,36,3)+pad(B,10,20,26,11,2)+pad(B,10,35,26,11,2)+pad(B,64,20,26,26,2)+pad(C,39,20,22,32,2)+rivet(23,25.5,2.4)+rivet(23,40.5,2.4)+rivet(69,33,2.4)+pad(D,1,8,98,8,3)+pad(cream,1,8,98,2,1),
 paper(C,'18 14 26 14 16 56 8 56')+paper(C,'74 14 82 14 92 56 84 56')+paper(A,'14 14 22 14 12 54 5 54')+paper(A,'78 14 86 14 95 54 88 54')+pad(A,14,34,72,5,2)+pad(E,26,15,48,11,2)+pad(F,26,15,48,3,1)+rivet(50,21,2.2)+pad(D,1,8,98,8,3)+pad(cream,1,8,98,2,1),
 paper(C,'10 14H90L82 54H18')+paper(E,'8 12H88L80 50H18')+repeat(5,k=>paper(F,(14+k*16)+' 12 '+(22+k*16)+' 12 '+(24+k*13.4)+' 50 '+(18+k*13.4)+' 50'))+dot(brass,50,12,49,6)+dot(D,50,10,49,6)+dot(cream,50,9,45,4.4)
];
const shade='<i class="ft-shade"></i>';

/* The reopening. Each party has something at the sides and leaves the middle to the staff. */
const bunch=k=>line(cream,1.3,'50 96 L24 44 M50 96 L50 28 M50 96 L78 50 M50 96 L38 66 M50 96 L66 72')+
 at(24,34,1.35,-14,balloon)+at(50,18,1.45,4,balloon)+at(78,40,1.3,15,'<g style="--rn-a:var(--rn-e);--rn-b:var(--rn-f)">'+balloon+'</g>')+at(37,56,1.1,-6,'<g style="--rn-a:var(--rn-e);--rn-b:var(--rn-f)">'+balloon+'</g>')+at(65,62,1,8,'<g style="--rn-a:#d98a1f;--rn-b:#ffcc4d">'+balloon+'</g>')+
 pad(brass,42,92,17,7,2)+pad(gold,42,91,17,4,2);
const palm=()=>line('#8a5a33',5,'50 76 Q46 48 52 30')+repeat(7,k=>at(52,30,1.45,k*48+18,leaf))+repeat(4,k=>at(52,28,1.05,k*80+40,leaf))+paper(C,'32 72H70L64 98H38')+paper(A,'34 74H62L57 98H38')+pad(D,29,68,44,8,3)+pad(cream,29,68,44,2,1);
const bloom=(c,d)=>repeat(6,k=>at(0,0,1,k*60,dot(c,0,-6,4,5.4)))+dot(d,0,0,3.6);
const drape=()=>paper(E,'0 0H70Q66 40 30 62Q22 80 24 150H0')+paper(F,'0 0H16Q20 40 12 64Q8 90 10 150H0')+paper(F,'30 0H44Q44 34 22 58Q26 30 30 0')+paper(F,'58 0H66Q60 38 30 60Q54 34 58 0')+
 line(gold,5,'0 68 Q16 72 32 60')+at(31,64,1,0,paper(gold,'-5 0H5L7 18H-7')+dot(lemon,0,0,5))+pad('#0002',0,150,24,2);
const PARTY={
 balloons:svg('0 0 100 100','ft-side left',bunch())+svg('0 0 100 100','ft-side right',bunch()),
 palms:svg('0 0 100 100','ft-side left',palm())+svg('0 0 100 100','ft-side right',palm()),
 drapes:svg('0 0 70 150','ft-drape left',drape(),'none')+svg('0 0 70 150','ft-drape right',drape(),'none'),
 carpet:svg('0 0 200 70','ft-carpet',paper(C,'72 2H128L176 70H24')+paper(E,'75 2H125L170 70H30')+paper(F,'80 2H86L48 70H36')+paper(F,'114 2H120L164 70H152')+repeat(9,k=>pad(gold,34+k*15,66,9,4,1)))+
  svg('0 0 200 60','ft-ropes',[[22,10],[62,0],[138,0],[178,10]].map(([x,y])=>pad(brass,x-2,y+10,5,38,2)+pad(gold,x-2,y+10,3,38,1)+dot(gold,x,y+9,5)+dot(light,x-1.5,y+7,1.6)+dot(brass,x,y+49,9,3)+dot(gold,x,y+47,8,2.6)).join('')+line(F,4,'22 22 Q40 42 62 13')+line(F,4,'138 13 Q160 42 178 22')),
 flowers:svg('0 0 300 40','ft-front',pad(C,0,24,300,16)+pad(A,0,22,300,13)+pad(D,0,20,300,4)+repeat(20,k=>at(8+k*15,16-(k%3)*3,.9,k*50,leaf))+repeat(15,k=>at(11+k*20,12+(k%2)*5,1,k*23,bloom([F,cream,lemon,B][k%4],k%4===2?brass:gold)))),
 mirror:svg('0 0 100 100','ft-ball',line(cream,2,'50 -4V26')+dot('#6b7aa8',50,57,31)+dot('#c6d2f2',49,55,29)+repeat(7,k=>line('#8f9dc9',1.3,(21+1.4*Math.abs(k-3)**2)+' '+(34+k*7.2)+' H'+(77-1.4*Math.abs(k-3)**2)))+repeat(5,k=>line('#8f9dc9',1.3,'49 26 Q'+(19+k*15)+' 55 49 84'))+[[36,42,lemon],[55,38,'#fff'],[63,56,F],[42,62,B],[53,70,lemon],[32,55,'#fff']].map(([x,y,c])=>pad(c,x,y,7,5.4,1)).join('')+pad(gold,43,22,14,6,2))+
  '<i class="ft-dots"></i>'
};
// A small version for buttons and for the map.
export function pieceArt(f,spot,design){
 const id=pieceOf(f,spot,design);
 if(spot===3)return pot(PAINTS[id][5]);
 if(spot<3)return cutout(id);
 const x={balloons:bunch(),palms:palm(),
  drapes:at(4,8,.62,0,drape())+'<g transform="translate(96 8) scale(-.62 .62)">'+drape()+'</g>'+pad(gold,2,4,96,6,3)+at(50,58,2,0,star),
  carpet:paper(C,'34 30H66L96 92H4')+paper(E,'36 30H64L91 90H9')+paper(F,'40 30H45L26 90H16')+paper(F,'55 30H60L84 90H74')+repeat(6,k=>pad(gold,14+k*13,88,8,5,1)),
  flowers:at(50,62,2.1,-60,leaf)+at(52,62,2.1,110,leaf)+at(34,42,2,10,bloom(F,gold))+at(66,38,2,30,bloom(cream,gold))+at(50,62,2.2,0,bloom(lemon,brass))+paper(C,'28 74H72L66 96H34')+paper(A,'28 74H64L59 96H34')+pad(D,25,70,50,7,2),
  mirror:null}[id];
 return x?svg('0 0 100 100','ft-art',x):PARTY.mirror.slice(0,PARTY.mirror.indexOf('<i')).replace('ft-ball','ft-art');
}
// What a spot looks like while it is bare.
const tape=(x,y,r)=>at(x,y,1,r,pad('#f6d98a',-9,-3.5,18,7,1)+pad('#fff3',-9,-3.5,18,2.4,1));
const MARK=svg('0 0 100 40','ft-tape',dot('#fff2',50,22,40,13)+'<ellipse cx="50" cy="22" rx="43" ry="14" fill="none" stroke="#fff6dc" stroke-width="2.6" stroke-dasharray="8 6"/>'+tape(12,11,-38)+tape(88,11,38)+tape(12,33,38)+tape(88,33,-38));
const HOOKS=svg('0 0 300 96','ft-hooks','<path d="M0 3 Q62 64 130 4 Q201 57 300 6" fill="none" stroke="#fff6dc" stroke-width="2.6" stroke-dasharray="8 6"/>'+[[40,27],[73,31],[164,17],[199,26],[239,28]].map(([x,y])=>line('#fff6dc',2,x+' '+y+' v7 a3 3 0 1 0 5 2')).join(''));
const RIBBON=svg('0 0 300 60','ft-ribbon',paper('#8f1f2c','0 27H300V43H0')+paper('#d8323c','0 24H300V40H0')+paper('#f2606a','0 24H300V28H0')+at(150,32,1,0,paper('#a92732','-4 4 -22 30 -12 28 -8 36 4 8')+paper('#a92732','4 4 22 30 12 28 8 36 -4 8')+paper('#d8323c','0 0Q-30 -26 -34 -4Q-34 16 0 2')+paper('#e84550','0 0Q30 -26 34 -4Q34 16 0 2')+paper('#a92732','-6 -1Q-22 -10 -24 -2Q-22 5 -6 2')+paper('#a92732','6 -1Q22 -10 24 -2Q22 5 6 2')+pad('#f2606a',-7,-7,14,14,4)));

// have: what is bought, one digit per spot. show: {spot,design} tried on over it.
// bare: spots that are empty and open. fresh: the spot that was just bought.
export function roomScene(f,have,{show=null,bare=[],fresh=-1,draw=null}={}){
 const p=floorPlan(f),now=have.slice(),ghost=k=>show?.spot===k&&have[k]!==show.design;
 if(show)now[show.spot]=show.design;
 const look=now[3]?PAINTS[p.options[3][now[3]-1]]:null,on=k=>(fresh===k?' new':'')+(ghost(k)?' ghost':''),id=k=>p.options[k][now[k]-1];
 const bold=look?'--look:'+look[3]+';--f1:'+look[4][0]+';--f2:'+look[4][1]:'';
 const crew=now[4]&&draw?crewOf(f):[];
 return '<div class="ft-stage'+(look?'':' pale')+(now[1]?' lit':'')+(p.flip?' flip':'')+'" style="'+colorsOf(p.scheme)+';'+bold+'">'+
  '<div class="ft-wall'+on(3)+(p.mirror?' turned':'')+'" style="--wx:'+(p.room%2)+';--wy:'+Math.floor(p.room/2)+';--pan:'+p.crop/100+'"><i></i></div>'+
  boards(p.boards)+(now[1]?'<i class="ft-glow'+on(1)+'"></i>':'')+
  (now[4]?'<div class="ft-party'+on(4)+'">'+PARTY[id(4)]+'</div>':'')+
  (now[1]?'<div class="ft-lights'+on(1)+'">'+garland(id(1),p.mates[now[1]-1],p.how,p.right)+'</div>':bare.includes(1)?HOOKS:'')+
  (now[2]?'<div class="ft-show'+on(2)+' s-'+id(2)+'">'+shade+cutout(id(2))+'</div>':bare.includes(2)?'<div class="ft-show bare">'+MARK+'</div>':'')+
  (now[0]?'<div class="ft-desk'+on(0)+' d-'+id(0)+'">'+shade+cutout(id(0))+svg('0 0 100 58','ft-table',TABLES[p.table])+'</div>':bare.includes(0)?'<div class="ft-desk bare">'+MARK+'</div>':'')+
  crew.map((c,k)=>'<div class="ft-crew c'+k+(fresh===4?' new':'')+'">'+shade+draw(c)+'</div>').join('')+
  (bare.includes(4)&&!now[4]?RIBBON:'')+'</div>';
}
