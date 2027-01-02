// Cut-paper scenery for the First Drafts pop-ups: five places, eight covers and a shy fox.
// Flat facets, no gradients or document ids.
import {path,dot,box,line,put,repeat} from './mail-scenes.mjs';
import {scribbleBody} from './draftroom.mjs';
const gold='#f2ae32',light='#ffdf72',ivory='#fff1c6',cream='#f7e2b0',red='#d3222b',brick='#8c1320',dark='#22304a',navy='#2f4468',sea='#2a7d94',foam='#a9dcec',sand='#e3c48a',wood='#8a5a34',plank='#b57c48',pencil='#6b6f7c',grid='#c8d6e4',orange='#ee7020';
// Everything here is still on graph paper.
const graph=(x,y,w,h,a=grid)=>box(x,y,w,h,'#f4f3e6')+repeat(Math.ceil(w/14)-1,k=>box(x+14*(k+1),y,.8,h,a))+repeat(Math.ceil(h/14)-1,k=>box(x,y+14*(k+1),w,.8,a));
const beam=(x,y,a='#fff3b0')=>path(a+'5c',x+' '+(y-3)+' 350 '+(y-34)+' 350 '+(y+30)+' '+x+' '+(y+3))+path(a+'38',x+' '+(y-3)+' 0 '+(y-24)+' 0 '+(y+22)+' '+x+' '+(y+3));
const page=(x,y,turn=0,draw=0)=>put(x,y,path(ivory,'-11 -14 11 -14 11 8 5 14 -11 14')+path('#d9c69a','11 8 5 8 5 14')+line(pencil,1.300,['-6 -6h10M-6 -1h8M-6 4h5','-5 6V-6l5 4 5-4V6Z','-6 5q6-16 11 0M-4 -7h8','-6 -5 5 5M5 -5-6 5'][draw%4]),turn);
// The lighthouse from the river mouth, with the office for a boat.
const shore=()=>box(0,0,350,175,'#8fb6c8')+box(0,0,350,52,'#f7c98a')+box(0,40,350,24,'#f3ddb0')+dot(66,58,17,'#ffe9a8')+path('#6f97b4','0 74 60 60 126 74 210 64 350 76 350 100 0 100')+beam(232,26)+
 box(0,88,350,87,sea)+path('#3593aa','0 96 40 92 92 98 160 92 230 99 350 93 350 120 0 120')+repeat(6,k=>line(foam,1.600,(8+k*60)+' '+(112+k%3*14)+'q9-5 18 0t18 0'))+
 path('#54606a','168 130 196 104 268 100 306 128 322 150 158 150')+path('#78858c','178 128 200 108 262 104 292 128')+
 path(dark,'208 112 217 36H249L258 112')+path('#f4f3e6','212 110 220 38H246L254 110')+[[0,0],[1,0],[2,0]].map(([k])=>path(red,(218.800-k*3)+' '+(50+k*22)+' '+(247.200+k*3)+' '+(50+k*22)+' '+(248.400+k*3)+' '+(60+k*22)+' '+(217.600-k*3)+' '+(60+k*22))).join('')+box(214,32,38,6,dark)+box(221,18,24,15,light)+box(232,18,2,15,dark)+path(brick,'216 18 233 4 250 18')+box(228,92,12,18,dark,5)+dot(237,102,1.300,gold)+
 path(brick,'44 124 128 120 114 146 62 146')+path(red,'44 124 86 122 86 146 62 146')+box(64,100,42,22,cream)+box(70,106,9,9,dark)+box(86,106,9,9,dark)+path(dark,'58 102 85 82 112 102')+line(wood,2,'85 84V66')+path(gold,'86 66 102 72 86 78')+repeat(4,k=>line(foam,1.600,(36+k*28)+' 150q7-4 14 0t14 0'));
// The great gallery: drawers up to the ceiling, none of them quite square.
const gallery=()=>graph(0,0,350,175)+box(0,0,350,12,dark)+repeat(4,j=>repeat(9,k=>{const w=33,x=10+k*37.500,y=20+j*27,o=(k*5+j*3)%11===0;
 return put(x+w/2,y+11,box(-w/2,-11,w,22,dark,2)+box(-w/2+2,-9,w-4,18,['#c98b52','#b57c48','#d79f63'][(j+k*2)%3],1)+(o?box(-w/2+2,-9,w-4,7,ivory)+line(pencil,1,'-9 -6h11'):box(-6,-5,12,5,ivory))+dot(0,4,2,gold),[-1.500,0,1,0,2,-1][(j*2+k)%6])}))+
 box(0,130,350,45,wood)+box(0,130,350,5,plank)+repeat(8,k=>box(k*48-10,142,40,2,'#6f4527'))+line(dark,4,'30 138 54 22M48 138 70 22')+repeat(6,k=>line(plank,4,(36+k*3.800)+' '+(120-k*18)+'h15'))+path('#7f2f3a','150 138 322 138 340 164 132 164')+path('#a54350','160 141 314 141 328 160 146 160');
// The winding stair, and the one step that is still being decided.
const stairs=()=>graph(0,0,350,175)+path('#dcd9c4','0 0 64 0 48 175 0 175')+path('#dcd9c4','350 0 286 0 302 175 350 175')+box(168,0,14,175,dark)+box(171,0,4,175,navy)+
 repeat(9,k=>{const y=160-k*18,a=k%2?1:-1,len=92-Math.abs(4-k)*5;return k===5?line(pencil,1.600,'175 '+y+'L'+(175+a*len)+' '+(y-8)+'V'+(y+2)+'L175 '+(y+10)+'Z').replace('fill="none"','fill="none" stroke-dasharray="5 4"'):
  path(dark,'175 '+(y-1)+' '+(175+a*len)+' '+(y-10)+' '+(175+a*len)+' '+(y+2)+' 175 '+(y+12))+path(k%3?'#c98b52':'#d79f63','175 '+(y+1)+' '+(175+a*(len-2))+' '+(y-7)+' '+(175+a*(len-2))+' '+(y-1)+' 175 '+(y+8))})+
 [[40,40],[310,86]].map(([x,y])=>box(x-16,y-22,32,44,dark,15)+box(x-13,y-19,26,38,'#7fb4cf',12)+box(x-1,y-19,2,38,dark)+box(x-13,y-1,26,2,dark)+dot(x+5,y-8,4,'#fff3c8')).join('')+[[92,46,-8],[262,34,6],[76,120,9],[276,132,-7]].map((a,k)=>page(...a,k)).join('');
// The lamp room at night.
const lamproom=()=>box(0,0,350,175,'#1d2b47')+repeat(16,k=>dot((k*67+19)%350,(k*29+8)%86,k%3?1:1.700,'#fff3c8'))+path('#16223a','0 96 70 90 150 98 250 90 350 97 350 130 0 130')+beam(175,64,'#ffe9a0')+repeat(6,k=>box(20+k*62,0,5,132,'#0f182b'))+box(0,0,350,9,'#0f182b')+box(0,60,350,4,'#0f182b')+
 box(140,106,70,34,dark,3)+box(146,110,58,26,navy,2)+repeat(3,k=>dot(158+k*17,123,5,gold)+dot(158+k*17,123,2,dark))+path(gold,'150 106 156 24H194L200 106')+repeat(7,k=>path(k%2?'#fff0b4':'#ffd866',(155.400-k*-.3)+' '+(30+k*10)+' '+(194.600-k*-.5)+' '+(30+k*10)+' '+(195-k*-.5)+' '+(38+k*10)+' '+(155-k*.5)+' '+(38+k*10)))+dot(175,64,13,'#fffdf0')+dot(175,64,7,'#fff')+path(brick,'148 26 175 8 202 26')+
 box(0,138,350,37,wood)+box(0,138,350,5,plank)+line(plank,4,'210 122H236V112')+dot(236,110,4,red)+box(254,116,30,5,plank,2)+line(wood,4,'259 121 255 142M279 121 283 142');
// Washing day for three hundred years of ideas.
const drying=()=>box(0,0,350,175,'#a7d3e6')+path('#fff8',' 20 30q8-14 24-8q10-12 26 0q16 0 12 12H18q-8-2 2-4'.trim())+path('#fff8','240 22q8-12 22-6q12-10 24 2q14 0 10 10H238q-6-2 2-6')+box(0,98,350,40,sea)+repeat(5,k=>line(foam,1.500,(10+k*72)+' '+(108+k%2*12)+'q9-5 18 0t18 0'))+path(sand,'0 134 80 126 190 134 350 126 350 175 0 175')+path('#d1ad6e','0 156 120 148 350 158 350 175 0 175')+
 path(dark,'296 134 301 34H325L330 134')+path('#f4f3e6','300 132 304 36H322L326 132')+path(red,'303.400 52H322.600L323.400 64H302.800')+path(red,'301.800 86H324.400L325.200 98H301')+box(302,22,22,13,light)+path(brick,'298 22 313 9 328 22')+
 [[26,46,62],[26,92,112]].map(([x,a,b],j)=>line(wood,5,x+' '+(a-16)+'V150')+line(dark,1.800,x+' '+a+'Q160 '+b+' 300 '+(a-2))+repeat(8,k=>{const t=(k+.7)/8.400,px=x+t*(300-x),py=(1-t)**2*a+2*t*(1-t)*b+t*t*(a-2);return page(px,py+15,[-7,4,-3,8,-5,3,-8,6][(k+j*3)%8],k+j)+box(px-1.500,py-2,3,7,red)})).join('');
export const draftRooms={shore,gallery,stairs,lamproom,drying};

export const draftProps={
 drawer:path(dark,'4 30 84 22 97 32 97 86 14 95 4 84')+path('#8a5a34','84 24 95 33 95 84 84 78')+path('#c98b52','6 32 84 24 84 80 16 92 6 82')+path('#e0aa70','6 32 84 24 84 32 6 41')+path(ivory,'20 30 24 8 46 4 50 26')+path('#e8d7a8','44 27 52 10 72 12 74 24')+line(pencil,2,'29 14 42 11M28 20 43 17')+box(26,48,36,15,ivory,1)+line(pencil,2,'31 56h24')+dot(44,74,5,gold)+dot(43,73,2,'#fff0b0'),
 spoonbrella:path(dark,'46 30H53V82Q53 92 60 90L62 95Q47 98 46 84')+repeat(7,k=>put(50,26,path('#8d98a8','-4 0 4 0 3 34 -3 34')+'<ellipse cx="0" cy="40" rx="8" ry="11" fill="#6b7686"/><ellipse cx="-1" cy="39" rx="6" ry="9" fill="#dfe6ee"/>'+path('#ffffff','-4 36 -1 31 -1 42'),[-84,-58,-30,0,30,58,84][k]))+dot(50,24,8,dark)+dot(50,24,5,gold),
 lens:path(dark,'30 92 34 78H66L70 92')+path(gold,'34 89 37 80H63L66 89')+path(dark,'20 12H80L84 78H16')+repeat(7,k=>path(k%2?'#fff0b4':'#ffcf55',(23-k*.5)+' '+(15+k*8.700)+' '+(77+k*.5)+' '+(15+k*8.700)+' '+(77.500+k*.5)+' '+(22.500+k*8.700)+' '+(22.500-k*.5)+' '+(22.500+k*8.700)))+dot(50,45,14,'#fffdf0')+dot(50,45,7,'#fff')+box(16,6,68,8,brick,3)+box(14,74,72,7,brick,3),
 card:path(dark,'5 20 90 12 96 78 11 88')+path(ivory,'8 23 88 15 93 76 14 85')+path(red,'8 23 88 15 88.800 24 8.700 32')+line(pencil,2.500,'17 42 52 39M18 50 46 47M18 58 50 55M19 66 42 64')+put(70,54,dot(0,4,9,orange)+path(orange,'-8 0 -12 -22 -1 -6M8 0 12 -22 1 -6')+dot(-3,3,1.800,dark)+dot(4,3,1.800,dark),-6)+line(red,3,'56 74 84 71'),
 paste:path(dark,'20 30H80L86 90H14')+path('#4b86a8','23 33H77L82 87H18')+path('#7db4cf','26 33H40L36 87H21')+box(24,50,52,22,ivory)+line(pencil,2.500,'32 58h36M32 65h22')+path('#fff8e6','18 28Q24 14 42 20Q52 6 66 18Q84 16 82 32Q76 44 70 33Q40 40 32 33Q26 50 18 28')+path(wood,'58 24 84 -2 91 4 68 30')+path(plank,'60 23 84 0 87 2 64 27'),
 biscuits:path(dark,'12 34H88V86Q50 98 12 86')+path('#7a3f6a','15 38H85V83Q50 94 15 83')+path('#a05a8c','15 38H32V87Q22 86 15 83')+box(22,52,56,20,ivory,3)+line(pencil,2.500,'30 62h40')+'<ellipse cx="50" cy="35" rx="40" ry="12" fill="'+dark+'"/><ellipse cx="50" cy="35" rx="35" ry="9" fill="#4c2743"/>'+[[32,26,-12],[52,20,6],[70,27,14]].map(([x,y,a])=>put(x,y,dot(0,0,13,'#a8692c')+dot(0,-1,11,'#e5a957')+repeat(4,k=>dot(-4+k%2*8,-5+(k>>1)*7,1.500,'#8a4f1e')),a)).join(''),
 kite:path(dark,'50 2 88 36 54 84 14 40')+path(red,'50 6 51 38 18 40')+path(gold,'50 6 84 36 51 38')+path('#f7e2b0','18 40 51 38 54 79')+path('#4b86a8','84 36 51 38 54 79')+line(pencil,2.500,'50 6 54 79M18 40 84 36')+line(dark,2,'54 84q-16 2-10 8t-20 4')+path(red,'40 86 48 92 38 97')+path(gold,'22 90 30 96 20 100'),
 crayon:put(50,52,box(-46,-13,74,26,dark,3)+box(-43,-10,68,20,orange,2)+box(-43,-10,68,7,'#ffa04f',2)+box(-28,-13,34,26,ivory)+line(pencil,2.500,'-20 -3q6-6 12 0t12 0M-20 5h22')+path(dark,'26 -13 48 -3 48 4 26 13')+path(orange,'28 -9 45 -2 45 2 28 9'),-32)+line(orange,5,'10 88q10-10 18 0t18 0 18 0')
};
export const draftNames={drawer:'open drawer',spoonbrella:'umbrella made of spoons',lens:'lighthouse lamp',card:'library card',paste:'pot of paste',biscuits:'biscuit tin',kite:'terrible kite',crayon:'orange crayon'};
// Scribble stands in the chapters he is part of. He peeps first, and then he stays.
const shy=new Set([639,643,646,648,649]),here=new Set([650,651,653,654,655,656,657,658,660,671,672,673,674,675,681,691,692,694,698,700]);
export const scribbleGuest=(chapter,left=false)=>shy.has(chapter)||here.has(chapter)?'<i class="draft-guest'+(shy.has(chapter)?' shy':'')+(left?' left':'')+'"><svg aria-hidden="true" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">'+scribbleBody+'</svg></i>':'';
export const draftSets=[
 ['shore','#2c5f86','card spoonbrella biscuits','duck'],['gallery','#8b4a24','drawer card lens','stars'],
 ['gallery','#5b3f7c','spoonbrella drawer biscuits','plane'],['gallery','#a03a34','card drawer crayon','petals'],
 ['stairs','#3c6e58','biscuits card paste','coins'],['lamproom','#7c3a63','lens spoonbrella drawer','stars'],
 ['stairs','#a8702a','paste crayon lens','plane'],['stairs','#305a9a','crayon biscuits card','snow'],
 ['lamproom','#8a2f4d','lens biscuits crayon','stars'],['lamproom','#2b6f7e','paste card lens','petals'],
 ['gallery','#6c5a2c','crayon card biscuits','plane'],['stairs','#99433f','card crayon drawer','coins'],
 ['gallery','#4a5691','drawer lens paste','stars'],['gallery','#2f7050','biscuits drawer spoonbrella','petals'],
 ['stairs','#b05a30','card paste crayon','plane'],['shore','#3a4f78','spoonbrella lens drawer','rain'],
 ['drying','#8c3d7a','paste card crayon','petals'],['lamproom','#566b38','drawer card lens','snow'],
 ['drying','#b23a46','biscuits kite paste','duck'],['drying','#2b5570','kite crayon card','plane']
];
